#!/usr/bin/env python3
"""
verify_all.py - 全语言版本自动化验收工具
==========================================

对 Python / Node.js / Go / Java / Java11 五个代理端实现，在生产模式
(DEBUG=false，即签名认证 + 响应加密 + AES 请求加密全部开启；0.5.6 起响应加密为
baseinfo ECIES + 其余端点 session_key AES-256-GCM，见 docs/API.MD 2.4) 下，
调用 tools/generate_keys.py 生成密钥、tools/control.py 的全接口测试套件
(覆盖 docs/API.MD 模块 1~24)，校验所有功能模块是否正常工作。

流程 (每个版本):
  1. 独立工作目录 (密钥 keys/ + FILE_ROOT 文件根隔离，互不污染)
  2. 按需构建 (Go: go build; Java/Java11: mvn package)
  3. 以 DEBUG=false 启动，轮询 /api/baseinfo 就绪
  4. 运行 control.py --test (加密链路全开)
  5. 运行 MCP Streamable HTTP 场景验收 (Bearer 轮换 / CORS / JSON-RPC / 工具与资源)
  6. 解析测试报告，杀掉进程树，输出汇总矩阵

用法:
  python tools/verify_all.py              # 全部 5 个版本
  python tools/verify_all.py python go    # 只测指定版本
  python tools/verify_all.py --keep       # 保留运行目录便于排查
  python tools/verify_all.py --kmode-full # 追加 KMODE 隧道场景 (依赖 trycloudflare 外网, 无外网环境默认跳过)
  python tools/verify_all.py --json OUT   # 各端结果字典落盘为 JSON (供 tests/online/matrix_job.py 判读)

依赖: 各版本自身的运行依赖 + control.py 的依赖 (ecdsa/ecies/coincurve/pycryptodome/noise)

入库说明 (GitHub Actions e2e 工作流 .github/workflows/agent-e2e.yml 在干净 checkout 上直接调用本文件):
本文件不涉及 php 端, 也不读取本机 keys/ 目录 —— 测试密钥每轮由 tools/generate_keys.py 在运行
根目录现场生成; 唯一固定值 KSTORE_KEY="7"*64 是持久化场景的测试假值。
"""

import base64
import json
import os
import re
import sys
import glob
import shutil
import socket
import subprocess
import tempfile
import threading
import time
import urllib.request
import urllib.error

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOOLS_DIR = os.path.join(REPO_ROOT, "tools")
IS_WINDOWS = os.name == "nt"

BASE_PORT = 18101          # 依次分配: python=18101, nodejs=18102, go=18103, java=18104, java11=18105
READY_TIMEOUT = 120        # 代理端启动就绪超时 (Java 首次启动较慢)
TEST_TIMEOUT = 420         # 单版本全量测试超时

# KMODE 启动模式验收 (docs/API.MD 第九节)
KMODE_VERSIONS = {"python", "nodejs", "java", "java11"}   # go 版未实现 KMODE, 自动跳过
KMODE_TUNNEL_TIMEOUT = 180  # 等待临时隧道注册 (依赖 trycloudflare 外网连通性)
KMODE_STDIN_TIMEOUT = 25    # stdin /domain 指令响应超时
KMODE_GUARD_TIMEOUT = 90    # 场景 6: 守护连续失败→重新注册→再上报 的窗口
KMODE_FULL = False          # --kmode-full: 追加依赖外网的隧道场景 (本地默认跳过, 提速)


# ============================================================================
# 版本定义: name -> 启动描述
# ============================================================================
def _java_jar(version_dir):
    jars = glob.glob(os.path.join(version_dir, "target", "*jar-with-dependencies.jar"))
    return jars[0] if jars else None


def _resolve_cmd(cmd_name: str) -> str:
    """Windows 下 mvn 实为 mvn.cmd，CreateProcess 无法直接解析，需经 which 取完整路径"""
    resolved = shutil.which(cmd_name)
    if not resolved:
        raise RuntimeError(f"未找到 {cmd_name} 可执行文件")
    return resolved


def build_python(ctx):
    # 注意: py/agent.py 才是源码; py/kisama/src/kisama/agent.py 是混淆构建产物副本
    # 可用环境变量 KISAMA_PY_AGENT 指定其他待验变体 (如 py/agent_obs.py 混淆产物)
    return [sys.executable, os.environ.get("KISAMA_PY_AGENT") or os.path.join(REPO_ROOT, "py", "agent.py")]


def build_nodejs(ctx):
    # 可用环境变量 KISAMA_JS_AGENT 指定待验变体 (如 js/index.js 混淆产物)
    return [_resolve_cmd("node"), os.environ.get("KISAMA_JS_AGENT") or os.path.join(REPO_ROOT, "js", "agent.js")]


def build_go(ctx):
    exe = os.path.join(ctx["workspace"], "kisama-go.exe" if IS_WINDOWS else "kisama-go")
    cmd = [_resolve_cmd("go"), "build", "-o", exe, "."]
    subprocess.run(cmd, cwd=os.path.join(REPO_ROOT, "go"), check=True,
                   capture_output=True, encoding="utf-8", errors="replace")
    return [exe]


def build_java_common(ctx, sub_dir):
    jar = _java_jar(os.path.join(REPO_ROOT, sub_dir))
    # KISAMA_PREBUILT=1: 跳过 mvn, 直接复用已打包的 jar (无 mvn 的环境跑 KMODE 隧道场景用)
    if os.environ.get("KISAMA_PREBUILT") == "1" and jar:
        return [_resolve_cmd("java"), "-jar", jar]
    subprocess.run(
        [_resolve_cmd("mvn"), "-q", "-f", pom_path(sub_dir), "package", "-DskipTests", "-Dproguard.skip=true"],
        check=True, capture_output=True, encoding="utf-8", errors="replace", timeout=600,
    )
    jar = _java_jar(os.path.join(REPO_ROOT, sub_dir))
    if not jar:
        raise RuntimeError("mvn package 后未找到 *jar-with-dependencies.jar")
    return [_resolve_cmd("java"), "-jar", jar]


def pom_path(sub_dir):
    return os.path.join(REPO_ROOT, sub_dir, "pom.xml")


def build_java(ctx):
    return build_java_common(ctx, "java")


def build_java11(ctx):
    return build_java_common(ctx, "java11")


VERSIONS = [
    {"name": "python", "port": BASE_PORT,     "build": build_python},
    {"name": "nodejs", "port": BASE_PORT + 1, "build": build_nodejs},
    {"name": "go",     "port": BASE_PORT + 2, "build": build_go},
    {"name": "java",   "port": BASE_PORT + 3, "build": build_java},
    {"name": "java11", "port": BASE_PORT + 4, "build": build_java11},
]


# ============================================================================
# 基础设施
# ============================================================================
def log(msg: str):
    print(msg, flush=True)


def generate_keys(run_root: str) -> str:
    """调用 tools/generate_keys.py 在 run_root 下生成 keys/ 目录，返回其路径"""
    keys_dir = os.path.join(run_root, "keys")
    if not all(os.path.exists(os.path.join(keys_dir, f)) for f in
               ("control_ecdsa.pem", "control_ecies.hex", "agent_ecdsa_pub.pem", "agent_ecies_pub.b64")):
        os.makedirs(run_root, exist_ok=True)
        result = subprocess.run(
            [sys.executable, os.path.join(TOOLS_DIR, "generate_keys.py")],
            cwd=run_root, capture_output=True, encoding="utf-8", errors="replace", timeout=120,
        )
        if result.returncode != 0:
            raise RuntimeError(f"generate_keys.py 失败: {result.stderr[-500:]}")
    return keys_dir


def wait_ready(port: int, timeout: float) -> bool:
    """轮询匿名白名单接口 /api/baseinfo 直到代理端就绪"""
    return wait_endpoint(port, "/api/baseinfo", timeout)


def wait_endpoint(port: int, path: str, timeout: float) -> bool:
    """轮询指定匿名接口直到代理端就绪"""
    url = f"http://127.0.0.1:{port}{path}"
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=3) as resp:
                if resp.status == 200:
                    return True
        except Exception:
            time.sleep(1.0)
    return False


def kill_process_tree(proc: subprocess.Popen):
    """终止进程及其全部子进程 (PTY/ConPTY 会派生子进程)"""
    if proc.poll() is not None:
        return
    if IS_WINDOWS:
        subprocess.run(["taskkill", "/PID", str(proc.pid), "/T", "/F"],
                       capture_output=True)
    else:
        try:
            proc.terminate()
            proc.wait(timeout=5)
        except Exception:
            proc.kill()


def parse_test_report(output: str):
    """解析 control.py --test 输出: 返回 (passed, failed, 失败项列表)"""
    m = re.search(r"总计:\s*(\d+)\s*项\s*\|\s*✅ 通过:\s*(\d+)\s*\|\s*❌ 失败:\s*(\d+)", output)
    if not m:
        return None, None, ["未解析到测试汇总行 (套件可能异常退出)"]
    failed_items = [line.strip() for line in output.splitlines() if "❌ FAIL" in line]
    return int(m.group(2)), int(m.group(3)), failed_items


# ============================================================================
# KMODE 启动模式验收 (docs/API.MD 第九节)
# 场景 1/4 (KMODE=0 与 KMODE=2 退化) 不依赖外网, 默认执行;
# 场景 2/3 依赖 trycloudflare 隧道注册, 场景 5 另需 shz.al 可达, 场景 6 为守护自愈
# (trycloudflare + shz.al), 场景 7 为 KMODE=1q QUIC 边缘传输实网 (trycloudflare + UDP 出网),
# 均仅 --kmode-full 时执行。外网场景在结果里单独计数 (kmode_net_*), e2e 执行器据此区分
# "核心失败" 与 "仅隧道环境失败"。
# ============================================================================
def _start_agent(cmd, env, workspace, log_name, capture=False):
    """启动代理端进程; capture=True 时 stdin/stdout 走管道, 后台线程把 stdout 汇入日志并缓存行列表"""
    logf = open(os.path.join(workspace, log_name), "w", encoding="utf-8", errors="replace")
    if not capture:
        proc = subprocess.Popen(cmd, cwd=workspace, env=env, stdin=subprocess.DEVNULL,
                                stdout=logf, stderr=subprocess.STDOUT)
        return proc, None
    lines = []
    proc = subprocess.Popen(cmd, cwd=workspace, env=env, stdin=subprocess.PIPE,
                            stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                            text=True, encoding="utf-8", errors="replace", bufsize=1)

    def _pump():
        try:
            for line in iter(proc.stdout.readline, ""):
                lines.append(line)
                logf.write(line)
                logf.flush()
        except Exception:
            pass

    threading.Thread(target=_pump, daemon=True).start()
    return proc, lines


def _tunnel_state(port: int, keys_dir: str, timeout: float = 30.0):
    """读取代理端当前临时隧道列表 (GET /api/argo, 经 control.py --argo-list 签名访问), 返回
    [(hostname, transport, status, last_error)] 列表; 读不到返回 []。
    生产模式下代理端 LOG_LEVEL 缺省 3, info / warning (含 QUIC 建连与回退 h2 的日志行) 均被过滤,
    日志不是可靠的传输层观测手段; 本接口的 transport (quic|h2) / status (alive|reconnecting|failed)
    不受日志级别影响。"""
    env = os.environ.copy()
    env.update({"PROXY_URL": f"http://127.0.0.1:{port}", "KEYS_DIR": keys_dir})
    try:
        r = subprocess.run([sys.executable, os.path.join(TOOLS_DIR, "control.py"), "--argo-list"],
                           env=env, capture_output=True, encoding="utf-8", errors="replace", timeout=timeout)
        data = json.loads(r.stdout)
        return [(t.get("tunnel_domain"), t.get("transport"), t.get("status"), t.get("last_error"))
                for t in (data.get("tunnels") or []) if isinstance(t, dict)]
    except Exception:
        return []


def _fetch_via_live_tunnel(port: int, keys_dir: str, retries: int = 30, interval: float = 4.0,
                           fallback_domain: str = None):
    """跟随代理端守护循环取回 /api/baseinfo: 每轮重读 /api/argo, 只对"当前在役且 status == alive"的隧道
    域名发起一次 HTTPS 取回 (带 DNS 预检); 没有 alive 隧道 (reconnecting / 守护重注册中 / 尚未建连) 则
    等下一轮。守护循环在 QUIC 建连失败后会重注册换域名并回退 h2, 期间旧域名隧道不复存在 —— 跟随
    在役域名才能覆盖这一过程, 不依赖固定等待窗口。
    返回 (version 或 None, 最后一次错误描述, 最后一次读到的隧道状态列表)。"""
    err, state = "", []
    for attempt in range(max(1, retries)):
        if attempt:
            time.sleep(interval)
        state = _tunnel_state(port, keys_dir)
        live = [s[0] for s in state if s[0] and s[2] == "alive"]
        target = live[0] if live else (fallback_domain if not state and not keys_dir else None)
        if not target:
            err = err or "无在役 alive 隧道 (守护重注册 / 建连中)"
            continue
        if not _dns_resolves(target.split("://", 1)[-1].split("/", 1)[0].split(":", 1)[0]):
            err = "DNS 未生效"
            continue
        try:
            url = target if "://" in target else "https://" + target
            req = urllib.request.Request(url.rstrip("/") + "/api/baseinfo",
                                         headers={"User-Agent": "kisama-verify/1.0", "Accept": "application/json"})
            with urllib.request.urlopen(req, timeout=25) as resp:
                data = json.loads(resp.read().decode("utf-8", errors="replace"))
                return (data.get("version") if isinstance(data, dict) else None), "", state
        except urllib.error.HTTPError as e:
            err = f"HTTP {e.code}"
        except Exception as e:
            err = f"{type(e).__name__}: {e}"[:160]
    return None, f"{err} ({retries} 轮跟随 / 最长约 {int(retries * interval)}s)", state


def _wait_domain_file(path: str, timeout: float):
    """轮询域名文件生成, 成功返回文件内容 (隧道域名), 超时返回 None"""
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            if os.path.isfile(path):
                with open(path, encoding="utf-8") as f:
                    content = f.read().strip()
                if content:
                    return content
        except OSError:
            pass
        time.sleep(1.5)
    return None


def _stdin_domain_check(proc, lines, domain, timeout) -> bool:
    """向 stdin 发送 /domain 指令, 在 stdout 行缓存中等待域名输出"""
    if not domain:
        return False
    deadline = time.time() + timeout
    sent = False
    while time.time() < deadline:
        if not sent:
            try:
                proc.stdin.write("/domain\n")
                proc.stdin.flush()
            except Exception:
                return False
            sent = True
        if any(domain in line for line in lines):
            return True
        time.sleep(0.5)
    return any(domain in line for line in lines)


def _get_baseinfo_ok(port) -> bool:
    try:
        with urllib.request.urlopen(f"http://127.0.0.1:{port}/api/baseinfo", timeout=10) as resp:
            return resp.status == 200
    except Exception:
        return False


def _local_baseinfo_version(port) -> str:
    """本地回环取 /api/baseinfo 的 version (匿名 baseinfo 为明文 JSON), 取不到返回空串"""
    try:
        with urllib.request.urlopen(f"http://127.0.0.1:{port}/api/baseinfo", timeout=10) as resp:
            data = json.loads(resp.read().decode("utf-8", errors="replace"))
            return str(data.get("version") or "") if isinstance(data, dict) else ""
    except Exception:
        return ""


def _dns_resolves(host: str, timeout: float = 3.0) -> bool:
    """域名当前是否可解析 (getaddrinfo 走系统解析器)。隧道域名刚注册时权威 DNS 尚未发布,
    此时对域名的 HTTPS 请求会在解析阶段阻塞十余秒才失败 (实测约 11.5s/次), 白耗重试预算;
    先做一次短超时预检, 不可解析直接进入下一轮等待。"""
    try:
        socket.getaddrinfo(host, 443, type=socket.SOCK_STREAM)
        return True
    except socket.gaierror:
        return False
    except Exception:
        return True   # 解析器异常时按可解析处理, 交给后续请求给出真实错误


def _fetch_tunnel_baseinfo(domain: str, timeout: float = 25, retries: int = 20, interval: float = 4.0,
                           wait_dns: bool = False):
    """经隧道公网域名取 /api/baseinfo: 隧道传输层 (HTTP/2 或 QUIC) 由代理端与 Cloudflare edge
    协商, 控制侧只需普通 HTTPS, 无需 HTTP/3 能力。匿名 baseinfo 为明文 JSON, 可直接读 version。
    域名文件刚写出时隧道未必已在 Cloudflare 侧完成路由, 取不到则间隔 interval 重试至多 retries 次。
    wait_dns=True 时每轮先做 DNS 预检 (见 _dns_resolves), 不可解析不计入 HTTPS 尝试的等待。
    返回 (version 或 None, 最后一次的错误描述)"""
    url = domain if "://" in domain else "https://" + domain
    host = url.split("://", 1)[1].split("/", 1)[0].split(":", 1)[0]
    req = urllib.request.Request(url.rstrip("/") + "/api/baseinfo",
                                 headers={"User-Agent": "kisama-verify/1.0", "Accept": "application/json"})
    err = ""
    for attempt in range(max(1, retries)):
        if attempt:
            time.sleep(interval)
        if wait_dns and not _dns_resolves(host):
            err = "DNS 未生效"
            continue
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                data = json.loads(resp.read().decode("utf-8", errors="replace"))
                return (data.get("version") if isinstance(data, dict) else None), ""
        except urllib.error.HTTPError as e:
            err = f"HTTP {e.code}"
        except Exception as e:
            err = f"{type(e).__name__}: {e}"[:160]
    return None, f"{err} ({retries} 次重试 / 最长约 {int(retries * interval)}s)"


def _raw_request(port: int, method: str, path: str, headers: dict = None, body: bytes = None):
    """裸 HTTP 请求 (供 C4 回归等直接断言用), 返回 (status, body_bytes); 网络异常返回 (None, b"")"""
    req = urllib.request.Request(f"http://127.0.0.1:{port}{path}", data=body, method=method)
    for k, v in (headers or {}).items():
        req.add_header(k, v)
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            return resp.status, resp.read()
    except urllib.error.HTTPError as e:
        return e.code, e.read()
    except Exception:
        return None, b""


def _raw_request_full(port: int, method: str, path: str, headers: dict = None,
                      body: bytes = None, timeout: float = 20):
    """裸 HTTP 请求 (供 MCP 场景断言响应头/状态码/原始体用), 返回
    (status, 小写响应头 dict, body_bytes); 网络异常返回 (None, {}, b"")"""
    req = urllib.request.Request(f"http://127.0.0.1:{port}{path}", data=body, method=method)
    for k, v in (headers or {}).items():
        req.add_header(k, v)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            hdrs = {k.lower(): v for k, v in resp.headers.items()}
            return resp.status, hdrs, resp.read()
    except urllib.error.HTTPError as e:
        hdrs = {k.lower(): v for k, v in e.headers.items()}
        return e.code, hdrs, e.read()
    except Exception:
        return None, {}, b""


def verify_mcp(version_name: str, port: int, keys_dir: str, workspace: str) -> list:
    """MCP Streamable HTTP 场景验收 (docs/API.MD 第十四节 / docs/mcp.MD),
    返回 [(用例名, 是否通过, 失败详情)]"""
    checks = []

    def record(title, ok, detail=""):
        checks.append((title, bool(ok), detail))
        log(f"      {'✅' if ok else '❌'} {title}" + (f": {detail}" if detail and not ok else ""))

    exchanges = []

    def raw_call(method, path, headers=None, body=None, timeout=20):
        st, hd, raw = _raw_request_full(port, method, path, headers=headers, body=body, timeout=timeout)
        exchanges.append((method, path, st, hd))
        return st, hd, raw

    def post_mcp(payload=None, token=None, headers=None, path="/mcp", raw_body=None,
                 auth=None, timeout=20):
        hdrs = {"Content-Type": "application/json"}
        if auth is not None:
            hdrs["Authorization"] = auth
        elif token is not None:
            hdrs["Authorization"] = f"Bearer {token}"
        hdrs.update(headers or {})
        if raw_body is not None:
            data = raw_body if isinstance(raw_body, bytes) else str(raw_body).encode("utf-8")
        elif payload is not None:
            data = json.dumps(payload).encode("utf-8")
        else:
            data = b""
        st, hd, raw = raw_call("POST", path, hdrs, data, timeout=timeout)
        try:
            parsed = json.loads(raw.decode("utf-8")) if raw else None
        except Exception:
            parsed = None
        return st, hd, parsed, raw

    def err_code(obj):
        return obj.get("error", {}).get("code") if isinstance(obj, dict) and isinstance(obj.get("error"), dict) else None

    def err_msg(obj):
        return obj.get("error", {}).get("message") if isinstance(obj, dict) and isinstance(obj.get("error"), dict) else None

    def body_preview(raw):
        return raw[:160].decode("utf-8", errors="replace") if isinstance(raw, (bytes, bytearray)) else str(raw)[:160]

    # ── /api/tempkey 扁平 mcp 字段 + ttl 轮换 ──
    if TOOLS_DIR not in sys.path:
        sys.path.insert(0, TOOLS_DIR)
    import control
    control.CONFIG["keys_dir"] = keys_dir
    control.CONFIG["proxy_url"] = f"http://127.0.0.1:{port}"
    control.CONFIG["timeout"] = 20.0
    def resync_session():
        """ttl 变更会触发 SESSION_KEY 轮换, 本次响应可能按新密钥加密而不可读;
        忽略该响应并重新 fetch baseinfo 取回新 SESSION_KEY。"""
        control.SESSION_KEY = None
        control.AGENT_VERSION = None
        bi = control.fetch_baseinfo(skip_print=True)
        bi = bi if isinstance(bi, dict) else {}
        new_session = bi.get("session_key")
        if isinstance(new_session, str) and new_session:
            try:
                control.SESSION_KEY = base64.b64decode(new_session)
            except Exception:
                control.SESSION_KEY = None
        return bi

    # 前置对齐: 上一阶段 control.py --test 等可能以其他 ttl 触发过轮换, 先固定到 ttl=48
    resync_session()
    control._make_request("GET", "/api/tempkey?ttl=48&format=full", skip_print=True)
    resync_session()

    full = control._make_request("GET", "/api/tempkey?ttl=48&format=full", skip_print=True)
    full = full if isinstance(full, dict) else {}
    old_token = full.get("mcp_token")
    token_ok = isinstance(old_token, str) and bool(re.fullmatch(r"[A-Za-z0-9_-]{43}", old_token))
    record("tempkey 扁平 mcp 字段 (43 位 base64url / 同 expires_at / 无嵌套 mcp)",
           full.get("status") == "ok" and "mcp_token" in full and "mcp_expires_at" in full
           and token_ok and full.get("mcp_expires_at") == full.get("expires_at")
           and "mcp" not in full,
           f"status={full.get('status')!r} keys={sorted(full.keys())} token={old_token!r} "
           f"mcp_expires_at={full.get('mcp_expires_at')!r} expires_at={full.get('expires_at')!r}")

    short = control._make_request("GET", "/api/tempkey?ttl=48&format=short", skip_print=True)
    short = short if isinstance(short, dict) else {}
    record("tempkey format=short 同 ttl 幂等返回同一 mcp_token",
           token_ok and short.get("mcp_token") == old_token
           and short.get("mcp_expires_at") == full.get("expires_at"),
           f"short_token={short.get('mcp_token')!r} full_token={old_token!r} "
           f"short_exp={short.get('mcp_expires_at')!r} full_exp={full.get('expires_at')!r}")

    # ttl 变更触发轮换: 先发变更请求 (响应可能不可读, 忽略), 重新握手后再查询新 token
    control._make_request("GET", "/api/tempkey?ttl=72&format=short", skip_print=True)
    resync_session()
    changed = control._make_request("GET", "/api/tempkey?ttl=72&format=short", skip_print=True)
    changed = changed if isinstance(changed, dict) else {}
    new_token = changed.get("mcp_token")
    new_token_ok = isinstance(new_token, str) and bool(re.fullmatch(r"[A-Za-z0-9_-]{43}", new_token))
    record("tempkey ttl 变更轮换 mcp_token",
           token_ok and new_token_ok and new_token != old_token
           and changed.get("mcp_expires_at") == changed.get("expires_at"),
           f"old={old_token!r} new={new_token!r} status={changed.get('status')!r} "
           f"exp={changed.get('expires_at')!r} mcp_exp={changed.get('mcp_expires_at')!r}")
    token = new_token if isinstance(new_token, str) else ""

    ping_req = {"jsonrpc": "2.0", "id": 100, "method": "ping"}
    st, hd, j, raw = post_mcp(ping_req, token=old_token)
    record("旧 mcp_token 在 ttl 变更后立即 401",
           token_ok and isinstance(old_token, str) and old_token != token and st == 401,
           f"status={st} body={body_preview(raw)}")

    # ── 认证与作用域 ──
    st, hd, j, raw = post_mcp(ping_req)
    record("缺失 Bearer 返回 401 + WWW-Authenticate + 统一 JSON 错误",
           st == 401 and hd.get("www-authenticate") == 'Bearer realm="kisama-mcp"'
           and j == {"error": "Unauthorized: invalid or expired MCP bearer token"},
           f"status={st} hdr={hd.get('www-authenticate')!r} body={body_preview(raw)}")

    st, hd, j, raw = post_mcp(ping_req, token="wrong-token")
    record("错误 Bearer 返回 401 + WWW-Authenticate + 统一 JSON 错误",
           st == 401 and hd.get("www-authenticate") == 'Bearer realm="kisama-mcp"'
           and j == {"error": "Unauthorized: invalid or expired MCP bearer token"},
           f"status={st} hdr={hd.get('www-authenticate')!r} body={body_preview(raw)}")

    exec_body = json.dumps({"cmd": "echo mcp-forbidden"}).encode("utf-8")
    st, hd, raw = _raw_request_full(
        port, "POST", "/api/exec",
        headers={"Content-Type": "application/json", "Authorization": f"Bearer {token}"},
        body=exec_body, timeout=20)
    record("同一 Bearer 对普通 /api/exec 无效 (401)", st == 401,
           f"status={st} body={body_preview(raw)}")

    st, hd, j, raw = post_mcp(ping_req, token=token)
    record("有效 Bearer ping 返回 200 result={} 且无 Mcp-Session-Id",
           st == 200 and isinstance(j, dict) and j.get("jsonrpc") == "2.0"
           and j.get("id") == 100 and j.get("result") == {} and "error" not in j
           and "mcp-session-id" not in hd,
           f"status={st} body={body_preview(raw)} session_id={hd.get('mcp-session-id')!r}")

    st, hd, j, raw = post_mcp(ping_req, auth=f"bearer {token}")
    record("小写 bearer scheme 被接受",
           st == 200 and isinstance(j, dict) and j.get("result") == {},
           f"status={st} body={body_preview(raw)}")

    st, hd, j, raw = post_mcp({"jsonrpc": "2.0", "id": 101, "method": "ping"}, token=token, path="/api/mcp")
    record("/api/mcp 别名等价可用 (POST ping -> result={})",
           st == 200 and isinstance(j, dict) and j.get("result") == {},
           f"status={st} body={body_preview(raw)}")

    for method, path in (("GET", "/mcp"), ("DELETE", "/api/mcp")):
        st, hd, raw = raw_call(method, path)
        try:
            parsed = json.loads(raw.decode("utf-8")) if raw else None
        except Exception:
            parsed = None
        record(f"{method} {path} 返回 405 + Allow: POST, OPTIONS + JSON 错误",
               st == 405 and hd.get("allow") == "POST, OPTIONS"
               and parsed == {"error": "Method Not Allowed"},
               f"status={st} allow={hd.get('allow')!r} body={body_preview(raw)}")

    for path in ("/mcp", "/api/mcp"):
        st, hd, raw = raw_call("OPTIONS", path, headers={
            "Origin": "http://example.test",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "authorization,content-type",
        })
        record(f"OPTIONS {path} 返回 204 + 精确 MCP CORS 头 (无凭证/Expose)",
               st == 204 and raw == b""
               and hd.get("access-control-allow-origin") == "*"
               and hd.get("access-control-allow-methods") == "POST, OPTIONS"
               and hd.get("access-control-allow-headers") ==
                   "Authorization, Content-Type, MCP-Protocol-Version, Mcp-Method, Mcp-Name, X-Target-Host"
               and hd.get("access-control-max-age") == "600"
               and "access-control-allow-credentials" not in hd
               and "access-control-expose-headers" not in hd,
               f"status={st} headers={ {k: v for k, v in hd.items() if k.startswith('access-control') or k == 'allow'} }")

    # ── 协议版本与错误矩阵 ──
    expected_caps = {
        "tools": {"listChanged": False},
        "resources": {"subscribe": False, "listChanged": False},
    }

    def server_info_ok(info):
        return (isinstance(info, dict) and info.get("name") == "kisama-agent"
                and isinstance(info.get("version"), str) and bool(info.get("version")))

    st, hd, j, raw = post_mcp({
        "jsonrpc": "2.0", "id": 102, "method": "initialize",
        "params": {"protocolVersion": "2025-11-25"},
    }, token=token)
    res = j.get("result") if isinstance(j, dict) else None
    record("旧版 initialize (2025-11-25) 协商/能力/serverInfo 且无 resultType/session-id",
           st == 200 and isinstance(res, dict)
           and res.get("protocolVersion") == "2025-11-25"
           and res.get("capabilities") == expected_caps
           and server_info_ok(res.get("serverInfo"))
           and "resultType" not in res and "mcp-session-id" not in hd,
           f"status={st} body={body_preview(raw)}")

    st, hd, j, raw = post_mcp({"jsonrpc": "2.0", "method": "notifications/initialized"}, token=token,
                              headers={"MCP-Protocol-Version": "1999-01-01", "Mcp-Method": "bogus/method"})
    record("通知返回 202 空体 (跳过非法协议版本与 Mcp-Method 校验)",
           st == 202 and raw == b"",
           f"status={st} body={body_preview(raw)}")

    st, hd, j, raw = post_mcp({"jsonrpc": "2.0", "id": 103, "method": "server/discover"}, token=token,
                              headers={"MCP-Protocol-Version": "2026-07-28",
                                       "Mcp-Method": "server/discover"})
    res = j.get("result") if isinstance(j, dict) else None
    record("现代 server/discover resultType=complete + protocolVersions/capabilities/serverInfo",
           st == 200 and isinstance(res, dict) and res.get("resultType") == "complete"
           and res.get("protocolVersions") == ["2026-07-28", "2025-11-25"]
           and res.get("capabilities") == expected_caps
           and server_info_ok(res.get("serverInfo")),
           f"status={st} body={body_preview(raw)}")

    st, hd, j, raw = post_mcp(raw_body=b"", token=token)
    record("空请求体返回 400 -32600 Invalid Request",
           st == 400 and err_code(j) == -32600 and err_msg(j) == "Invalid Request",
           f"status={st} body={body_preview(raw)}")

    st, hd, j, raw = post_mcp(raw_body=b"{bad", token=token)
    record("非空非法 JSON 返回 400 -32700 Parse error",
           st == 400 and err_code(j) == -32700 and err_msg(j) == "Parse error",
           f"status={st} body={body_preview(raw)}")

    st, hd, j, raw = post_mcp([{"jsonrpc": "2.0", "id": 1, "method": "ping"}], token=token)
    record("JSON 数组批处理返回 400 -32600 Batch requests are not supported",
           st == 400 and err_code(j) == -32600 and err_msg(j) == "Batch requests are not supported",
           f"status={st} body={body_preview(raw)}")

    st, hd, j, raw = post_mcp(ping_req, token=token,
                              headers={"MCP-Protocol-Version": "1999-01-01"})
    record("不支持的 MCP-Protocol-Version 返回 400 -32000",
           st == 400 and err_code(j) == -32000
           and err_msg(j) == "Unsupported protocol version: 1999-01-01",
           f"status={st} body={body_preview(raw)}")

    st, hd, j, raw = post_mcp(ping_req, token=token, headers={"Mcp-Method": "tools/list"})
    record("Mcp-Method 与 JSON-RPC method 不一致返回 400 -32020 HeaderMismatch",
           st == 400 and err_code(j) == -32020 and err_msg(j) == "HeaderMismatch",
           f"status={st} body={body_preview(raw)}")

    st, hd, j, raw = post_mcp({
        "jsonrpc": "2.0", "id": 104, "method": "tools/call",
        "params": {"name": "kisama_baseinfo", "arguments": {}},
    }, token=token, headers={"Mcp-Name": "kisama_status"})
    record("Mcp-Name 与工具名不一致返回 400 -32020 HeaderMismatch",
           st == 400 and err_code(j) == -32020 and err_msg(j) == "HeaderMismatch",
           f"status={st} body={body_preview(raw)}")

    st, hd, j, raw = post_mcp({"jsonrpc": "2.0", "id": 105, "method": "foo/bar"}, token=token)
    record("未知 RPC 方法返回 200 -32601 Method not found",
           st == 200 and err_code(j) == -32601 and err_msg(j) == "Method not found: foo/bar",
           f"status={st} body={body_preview(raw)}")

    st, hd, j, raw = post_mcp({
        "jsonrpc": "2.0", "id": 106, "method": "tools/call",
        "params": {"name": "kisama_tempkey", "arguments": {}},
    }, token=token)
    record("未知工具 (kisama_tempkey 不暴露) 返回 200 -32602",
           st == 200 and err_code(j) == -32602 and err_msg(j) == "Unknown tool: kisama_tempkey",
           f"status={st} body={body_preview(raw)}")

    st, hd, j, raw = post_mcp({
        "jsonrpc": "2.0", "id": 107, "method": "tools/call",
        "params": {"name": "kisama_exec", "arguments": {}},
    }, token=token)
    record("缺失必填参数返回 200 -32602 Missing required argument",
           st == 200 and err_code(j) == -32602 and err_msg(j) == "Missing required argument: cmd",
           f"status={st} body={body_preview(raw)}")

    # ── tools/list ──
    st, hd, j, raw = post_mcp({"jsonrpc": "2.0", "id": 110, "method": "tools/list"}, token=token,
                              headers={"MCP-Protocol-Version": "2026-07-28",
                                       "Mcp-Method": "tools/list"})
    res = j.get("result") if isinstance(j, dict) else None
    tools = res.get("tools") if isinstance(res, dict) else None

    readonly_tools = {
        "kisama_baseinfo", "kisama_status", "kisama_file_list", "kisama_file_cat",
        "kisama_file_authority_get", "kisama_file_download", "kisama_task_onetime_get",
        "kisama_task_cron_get", "kisama_task_status", "kisama_task_log_get",
        "kisama_task_log_summary", "kisama_argo_list", "kisama_hub_status",
        "kisama_proxy_config_get",
    }
    base_tools = {
        "kisama_baseinfo", "kisama_status", "kisama_exec",
        "kisama_file_list", "kisama_file_cat", "kisama_file_authority_get",
        "kisama_file_authority_set", "kisama_file_mkdir", "kisama_file_move",
        "kisama_file_copy", "kisama_file_delete", "kisama_file_upload",
        "kisama_file_download", "kisama_file_zip", "kisama_file_unzip",
        "kisama_task_onetime_get", "kisama_task_onetime_set", "kisama_task_onetime_execute",
        "kisama_task_cron_get", "kisama_task_cron_set", "kisama_task_status",
        "kisama_task_log_get", "kisama_task_log_clear", "kisama_task_log_summary",
    }
    extra_tools = {
        "kisama_argo_list", "kisama_argo_create", "kisama_argo_delete",
        "kisama_argo_bind", "kisama_argo_unbind",
        "kisama_hub_status", "kisama_hub_register", "kisama_hub_unregister",
        "kisama_proxy_config_get", "kisama_proxy_config_set", "kisama_proxy_config_clear",
    }
    expected_tools = base_tools if version_name == "go" else (base_tools | extra_tools)
    tool_names = {t.get("name") for t in tools if isinstance(t, dict)} if isinstance(tools, list) else set()
    record(f"tools/list 工具集合精确匹配 ({len(expected_tools)} 个, 无 tempkey)",
           st == 200 and isinstance(tools, list) and len(tools) == len(expected_tools)
           and tool_names == expected_tools
           and "kisama_tempkey" not in tool_names
           and "tempkey" not in " ".join(sorted(str(x) for x in tool_names)).lower(),
           f"status={st} count={len(tools) if isinstance(tools, list) else None} "
           f"missing={sorted(expected_tools - tool_names)} "
           f"extra={sorted(str(x) for x in (tool_names - expected_tools))}")

    record("tools/list 现代结果元数据 (resultType=complete / ttlMs=0 / cacheScope=private)",
           st == 200 and isinstance(res, dict) and res.get("resultType") == "complete"
           and res.get("ttlMs") == 0 and res.get("cacheScope") == "private",
           f"status={st} result_keys={sorted(res.keys()) if isinstance(res, dict) else None} "
           f"resultType={res.get('resultType') if isinstance(res, dict) else None!r}")

    schema_problem = ""
    if not isinstance(tools, list) or len(tools) != len(expected_tools):
        schema_problem = "tools 列表缺失或数量不符"
    else:
        for t in tools:
            if not isinstance(t, dict) or set(t.keys()) != {"name", "description", "inputSchema", "annotations"}:
                schema_problem = f"工具字段集合异常: {sorted(t.keys()) if isinstance(t, dict) else type(t).__name__}"
                break
            name = t.get("name")
            desc = t.get("description")
            sch = t.get("inputSchema")
            ann = t.get("annotations")
            if not isinstance(desc, str) or not desc:
                schema_problem = f"{name}: description 为空"
                break
            if (not isinstance(sch, dict) or sch.get("type") != "object"
                    or not isinstance(sch.get("properties"), dict)):
                schema_problem = f"{name}: inputSchema 非 object 或缺 properties"
                break
            req = sch.get("required")
            if req is not None and (not isinstance(req, list)
                                    or any(not isinstance(x, str) for x in req)
                                    or not set(req) <= set(sch["properties"])):
                schema_problem = f"{name}: inputSchema.required 非法"
                break
            expected_ro = name in readonly_tools
            expected_destr = name in expected_tools and not expected_ro
            if (not isinstance(ann, dict)
                    or set(ann.keys()) != {"title", "readOnlyHint", "destructiveHint", "openWorldHint"}):
                schema_problem = f"{name}: annotations 字段集合异常"
                break
            if (ann.get("title") != name or ann.get("openWorldHint") is not False
                    or not isinstance(ann.get("readOnlyHint"), bool)
                    or ann.get("readOnlyHint") != expected_ro
                    or not isinstance(ann.get("destructiveHint"), bool)
                    or ann.get("destructiveHint") != expected_destr):
                schema_problem = f"{name}: annotations={ann}"
                break
    record("tools/list 工具 schema 与 annotations 规格 (title/openWorldHint/读破坏标志)",
           not schema_problem, schema_problem)

    # ── resources/list ──
    st, hd, j, raw = post_mcp({"jsonrpc": "2.0", "id": 111, "method": "resources/list"}, token=token,
                              headers={"MCP-Protocol-Version": "2026-07-28",
                                       "Mcp-Method": "resources/list"})
    res = j.get("result") if isinstance(j, dict) else None
    resources = res.get("resources") if isinstance(res, dict) else None
    resource_names = {
        "kisama-agent://baseinfo": "baseinfo",
        "kisama-agent://status": "status",
        "kisama-agent://task/log/summary": "task-log-summary",
        "kisama-agent://argo": "argo",
        "kisama-agent://hub": "hub",
        "kisama-agent://proxy/config": "proxy-config",
    }
    expected_resources = {u: n for u, n in resource_names.items()
                          if version_name != "go" or u in {
                              "kisama-agent://baseinfo",
                              "kisama-agent://status",
                              "kisama-agent://task/log/summary",
                          }}
    res_uris = {r.get("uri") for r in resources if isinstance(r, dict)} if isinstance(resources, list) else set()
    res_problem = ""
    if not isinstance(resources, list) or len(resources) != len(expected_resources):
        res_problem = f"资源数量不符: {len(resources) if isinstance(resources, list) else None} != {len(expected_resources)}"
    elif res_uris != set(expected_resources):
        res_problem = f"URI 集合不符: missing={sorted(set(expected_resources) - res_uris)} extra={sorted(str(x) for x in (res_uris - set(expected_resources)))}"
    else:
        for r in resources:
            if not isinstance(r, dict) or set(r.keys()) != {"uri", "name", "description", "mimeType"}:
                res_problem = f"资源字段集合异常: {sorted(r.keys()) if isinstance(r, dict) else type(r).__name__}"
                break
            uri = r.get("uri")
            if (r.get("name") != expected_resources.get(uri)
                    or not isinstance(r.get("description"), str) or not r.get("description")
                    or r.get("mimeType") != "application/json"):
                res_problem = f"{uri}: resource={r}"
                break
    record(f"resources/list 资源集合精确匹配 ({len(expected_resources)} 个 + URI/name/mimeType)",
           st == 200 and not res_problem, res_problem or f"status={st}")

    record("resources/list 现代结果元数据 (resultType=complete / ttlMs=0 / cacheScope=private)",
           st == 200 and isinstance(res, dict) and res.get("resultType") == "complete"
           and res.get("ttlMs") == 0 and res.get("cacheScope") == "private",
           f"status={st} result_keys={sorted(res.keys()) if isinstance(res, dict) else None} "
           f"resultType={res.get('resultType') if isinstance(res, dict) else None!r}")

    # ── tools/call 文件/执行/脱敏/截断 ──
    def call_tool(name, args=None, req_id=200, timeout=20):
        payload = {
            "jsonrpc": "2.0", "id": req_id, "method": "tools/call",
            "params": {"name": name, "arguments": args if args is not None else {}},
        }
        return post_mcp(payload, token=token, timeout=timeout)

    def get_tool_result(st, j, raw):
        if st != 200 or not isinstance(j, dict) or not isinstance(j.get("result"), dict):
            return None, f"status={st} body={body_preview(raw)}"
        res = j["result"]
        content = res.get("content")
        if (not isinstance(content, list) or len(content) != 1
                or not isinstance(content[0], dict) or content[0].get("type") != "text"
                or not isinstance(content[0].get("text"), str)):
            return None, f"content 结构异常: {str(content)[:160]}"
        if not isinstance(res.get("isError"), bool):
            return None, f"isError 非 bool: {res.get('isError')!r}"
        if "structuredContent" not in res:
            return None, "缺 structuredContent"
        return res, ""

    def tool_post(name, args=None, req_id=200, timeout=20):
        st, hd, j, raw = call_tool(name, args=args, req_id=req_id, timeout=timeout)
        res, problem = get_tool_result(st, j, raw)
        return st, j, raw, res, problem

    st, j, raw, res, problem = tool_post("kisama_baseinfo", req_id=200)
    base_ok = False
    if res is not None:
        sc = res.get("structuredContent")
        text = res["content"][0]["text"]
        base_ok = (res.get("isError") is False and isinstance(sc, dict)
                   and "session_key" not in sc and "noise_key" not in sc
                   and "session_key" not in text and "noise_key" not in text)
    record("tools/call baseinfo 脱敏 (structuredContent/content 均无 session_key/noise_key)",
           base_ok, problem or f"isError={res.get('isError') if res else None!r} body={body_preview(raw)}")

    st, j, raw, res, problem = tool_post("kisama_status", req_id=201)
    status_ok = (res is not None and res.get("isError") is False
                 and isinstance(res.get("structuredContent"), dict)
                 and len(res.get("structuredContent")) > 0)
    record("tools/call status 成功返回非空结构化对象",
           status_ok, problem or f"body={body_preview(raw)}")

    exec_marker = "mcp-verify-ok"
    st, j, raw, res, problem = tool_post("kisama_exec", {"cmd": f"echo {exec_marker}"}, req_id=202)
    exec_ok = False
    if res is not None:
        sc = res.get("structuredContent")
        exec_ok = (res.get("isError") is False and isinstance(sc, dict)
                   and sc.get("exitcode") == 0
                   and exec_marker in str(sc.get("result", "")))
    record("tools/call exec 执行命令并回显输出 (exitcode=0)",
           exec_ok, problem or f"body={body_preview(raw)}")

    case_dir = "mcp_case"
    case_path = os.path.join(workspace, "files", case_dir)
    hello_text = "mcp-hello-verify"
    hello_bytes = hello_text.encode("utf-8")

    st, j, raw, res, problem = tool_post("kisama_file_mkdir", {"path": case_dir}, req_id=203)
    record("tools/call file_mkdir 创建目录成功",
           res is not None and res.get("isError") is False and os.path.isdir(case_path),
           problem or f"isError={res.get('isError') if res else None!r} dir_exists={os.path.isdir(case_path)} body={body_preview(raw)}")

    st, j, raw, res, problem = tool_post("kisama_file_upload", {
        "path": case_dir,
        "filename": "hello.txt",
        "content": base64.b64encode(hello_bytes).decode("ascii"),
    }, req_id=204)
    hello_path = os.path.join(case_path, "hello.txt")
    disk_match = False
    if os.path.isfile(hello_path):
        try:
            with open(hello_path, "rb") as f:
                disk_match = f.read() == hello_bytes
        except OSError:
            disk_match = False
    record("tools/call file_upload 上传成功且落盘内容一致",
           res is not None and res.get("isError") is False and disk_match,
           problem or f"isError={res.get('isError') if res else None!r} disk_match={disk_match} body={body_preview(raw)}")

    st, j, raw, res, problem = tool_post("kisama_file_list", {"path": case_dir}, req_id=205)
    list_ok = False
    if res is not None and res.get("isError") is False:
        sc = res.get("structuredContent")
        files = sc.get("files") if isinstance(sc, dict) else None
        list_ok = (isinstance(files, list)
                   and any(isinstance(f, dict) and f.get("name") == "hello.txt" for f in files))
    record("tools/call file_list 列表包含上传文件",
           list_ok, problem or f"body={body_preview(raw)}")

    st, j, raw, res, problem = tool_post("kisama_file_cat", {"path": f"{case_dir}/hello.txt"}, req_id=206)
    cat_ok = False
    if res is not None and res.get("isError") is False:
        sc = res.get("structuredContent")
        cat_ok = isinstance(sc, dict) and sc.get("content") == hello_text
    record("tools/call file_cat 读取内容与上传一致",
           cat_ok, problem or f"body={body_preview(raw)}")

    st, j, raw, res, problem = tool_post("kisama_file_download", {"path": f"{case_dir}/hello.txt"}, req_id=207)
    dl_ok = False
    if res is not None and res.get("isError") is False:
        sc = res.get("structuredContent")
        if isinstance(sc, dict) and isinstance(sc.get("content"), str):
            try:
                decoded = base64.b64decode(sc["content"], validate=True)
            except Exception:
                decoded = None
            dl_ok = (sc.get("status") == "ok" and sc.get("http_status") == 200
                     and sc.get("encoding") == "base64"
                     and isinstance(sc.get("content_type"), str) and bool(sc.get("content_type"))
                     and decoded == hello_bytes
                     and sc.get("size") == len(hello_bytes))
    record("tools/call file_download 小文件 base64 包装与内容一致",
           dl_ok, problem or f"body={body_preview(raw)}")

    # 大文件 (>1 MiB 工具输出截断)
    big_path = os.path.join(workspace, "files", "mcp_big.bin")
    big_bytes = b"a" * (1024 * 1024 * 3 // 4 + 1000)
    big_ok = False
    big_detail = ""
    try:
        with open(big_path, "wb") as f:
            f.write(big_bytes)
        st, j, raw, res, problem = tool_post("kisama_file_download", {"path": "mcp_big.bin"},
                                             req_id=208, timeout=60)
        if res is None:
            big_detail = problem or f"body={body_preview(raw)}"
        else:
            text = res["content"][0]["text"]
            text_len = len(text.encode("utf-8"))
            big_ok = (res.get("isError") is False
                      and res.get("truncated") is True
                      and res.get("structuredContent") == {"truncated": True}
                      and text.endswith("\n...[truncated]")
                      and text_len <= 1024 * 1024 + 32
                      and text_len >= 900 * 1024)
            if not big_ok:
                big_detail = (f"truncated={res.get('truncated')!r} "
                              f"structuredContent={res.get('structuredContent')!r} "
                              f"text_len={text_len} tail={text[-32:]!r}")
    finally:
        try:
            os.remove(big_path)
        except OSError:
            pass
    record("tools/call file_download >1MiB 输出截断 (truncated/占位 structuredContent/文本后缀)",
           big_ok, big_detail)

    st, j, raw, res, problem = tool_post("kisama_file_delete", {"paths": [case_dir]}, req_id=209)
    record("tools/call file_delete 删除目录成功",
           res is not None and res.get("isError") is False and not os.path.exists(case_path),
           problem or f"isError={res.get('isError') if res else None!r} exists={os.path.exists(case_path)} body={body_preview(raw)}")

    st, j, raw, res, problem = tool_post("kisama_file_cat", {"path": f"{case_dir}/hello.txt"}, req_id=210)
    missing_ok = (res is not None and res.get("isError") is True
                  and isinstance(res.get("structuredContent"), dict))
    record("tools/call 缺失文件 cat 返回 result.isError=true (非 JSON-RPC error)",
           missing_ok, problem or f"body={body_preview(raw)}")

    # ── resources/read ──
    st, hd, j, raw = post_mcp({
        "jsonrpc": "2.0", "id": 211, "method": "resources/read",
        "params": {"uri": "kisama-agent://baseinfo"},
    }, token=token)
    res = j.get("result") if isinstance(j, dict) else None
    contents = res.get("contents") if isinstance(res, dict) else None
    c0 = contents[0] if isinstance(contents, list) and len(contents) == 1 and isinstance(contents[0], dict) else {}
    text = c0.get("text")
    text_obj_ok = False
    if isinstance(text, str):
        try:
            parsed_text = json.loads(text)
            text_obj_ok = (isinstance(parsed_text, dict)
                           and "session_key" not in parsed_text and "noise_key" not in parsed_text)
        except Exception:
            text_obj_ok = False
    record("resources/read baseinfo 脱敏 (contents text 无 session_key/noise_key)",
           st == 200 and c0.get("uri") == "kisama-agent://baseinfo"
           and c0.get("mimeType") == "application/json"
           and isinstance(text, str) and "session_key" not in text and "noise_key" not in text
           and text_obj_ok,
           f"status={st} contents={str(contents)[:160]}")

    st, hd, j, raw = post_mcp({
        "jsonrpc": "2.0", "id": 212, "method": "resources/read",
        "params": {"uri": "kisama-agent://does-not-exist"},
    }, token=token)
    record("resources/read 未知 URI 返回 200 -32602",
           st == 200 and err_code(j) == -32602
           and "Unknown resource" in str(err_msg(j) or ""),
           f"status={st} body={body_preview(raw)}")

    # ── 8 MiB 请求体上限 ──
    big_body = b"{" + b'"x":"' + b"a" * (8 * 1024 * 1024) + b'"}'
    st, hd, j, raw = post_mcp(raw_body=big_body, token=token, timeout=90)
    record("POST /mcp 请求体 >8MiB 返回 413 -32600 Request body too large",
           st == 413 and err_code(j) == -32600 and err_msg(j) == "Request body too large",
           f"status={st} body={body_preview(raw)}")

    # ── 全量响应头明文/无会话头聚合断言 ──
    leaks = []
    for method, path, st, hd in exchanges:
        for hname in ("x-encrypted", "x-agent-version", "mcp-session-id"):
            if hname in hd:
                leaks.append(f"{method} {path} -> {hname}={hd[hname]!r}")
    record("所有 MCP 响应恒明文且无状态会话头 (无 x-encrypted/x-agent-version/Mcp-Session-Id)",
           len(exchanges) > 0 and not leaks, "; ".join(leaks[:6]))

    return checks


def verify_no_method_override(port) -> list:
    """场景9: C4 方法覆盖头回归 (0.6.1, SECURITY-AUDIT 第十四节 14.1)。
    X-HTTP-Method-Override 不属于本协议; java/java11 (spark-core 路由采信该头) 已在认证过滤器
    携带即 400, py/js/go 框架不采信。五端统一断言: 覆盖头不得换来任何越权执行/取钥。"""
    checks = []
    st, body = _raw_request(port, "OPTIONS", "/api/tempkey",
                            {"X-HTTP-Method-Override": "GET"})
    ok = st is not None and b"private_key" not in body
    checks.append(("9a: OPTIONS+Override 匿名 tempkey 不泄露私钥",
                   ok, f"status={st} len={len(body)}" if not ok else f"status={st}"))
    st2, body2 = _raw_request(port, "POST", "/api/exec",
                              {"X-HTTP-Method-Override": "GET", "Content-Type": "application/json"},
                              b'{"cmd":"id"}')
    ok2 = st2 is not None and st2 != 200
    checks.append(("9b: POST+Override 未签名 exec 不执行(非200)", ok2, f"status={st2}" if not ok2 else f"status={st2}"))
    return checks


def _wait_shzal(kname: str, timeout: float, changed_from: str = None):
    """轮询 shz.al 预测 URL (KMODE=2 上报值), 返回 (响应体, 错误信息)。
    changed_from 非空时要求读到的值与其不同 (用于重启后 409→PUT 覆盖验收)"""
    url = f"https://shz.al/~{kname}"
    deadline = time.time() + timeout
    body, err = "", ""
    while time.time() < deadline:
        try:
            req = urllib.request.Request(url)   # shz.al 的 Cloudflare 拦截默认 Python-urllib UA
            req.add_header("User-Agent", "curl/8.5.0")
            with urllib.request.urlopen(req, timeout=15) as resp:
                body = resp.read().decode("utf-8", "replace").strip()
                if body and (changed_from is None or body != changed_from):
                    return body, ""
                err = "内容未变化"
        except Exception as exc:
            err = f"HTTP {getattr(exc, 'code', '')} {exc}".strip()
        time.sleep(2.0)
    return "", err


def _delete_shzal(kname: str, key: str):
    """测试收尾: 删除本用例在 shz.al 上创建的粘贴 (失败忽略)"""
    try:
        req = urllib.request.Request(f"https://shz.al/~{kname}:{key}", method="DELETE")
        req.add_header("User-Agent", "curl/8.5.0")
        urllib.request.urlopen(req, timeout=15)
    except Exception:
        pass


def verify_kmode(version, port, workspace, base_env, cmd=None, keys_dir=None):
    """KMODE 启动模式验收, 返回 [(用例名, 是否通过, 失败详情, 是否外网场景)]
    第 4 项为 True 的是依赖 trycloudflare / shz.al 的隧道场景 (2/3/5/6/7), 单独计数"""
    if cmd is None:
        cmd = version["build"]({"workspace": workspace})
    checks = []

    def start(kpath=None, kmode=False, capture=False, tag="x", extra_env=None):
        env = os.environ.copy()
        env.update(base_env)
        env["KMODE"] = "1" if kmode else "0"
        if kpath is not None:
            env["KPATH"] = kpath
        if extra_env:
            env.update(extra_env)
        return _start_agent(cmd, env, workspace, f"agent_{tag}.log", capture=capture)

    def record(title, ok, detail="", net=False):
        # net=True: 依赖 trycloudflare / shz.al 外网的隧道场景, 结果里单独计数 (kmode_net_*),
        # e2e 执行器 (tests/online/matrix_job.py) 据此区分"核心失败"与"仅隧道环境失败"
        checks.append((title, bool(ok), detail, bool(net)))
        log(f"        {'✅' if ok else '❌'} {title}" + (f"  ← {detail}" if detail and not ok else ""))

    # ── 场景 1: KMODE=0 (默认值) — 与正常启动无区别, 不创建隧道不写域名文件 ──
    log("      场景 1: KMODE=0 (默认)")
    kpath_c = os.path.join(workspace, "kmode_c", "domain.txt")
    proc, _ = start(kpath=kpath_c, kmode=False, tag="kmode0")
    try:
        ready = wait_endpoint(port, "/api/baseinfo", READY_TIMEOUT)
        record("KMODE=0 正常启动", ready, "代理端未就绪")
        record("KMODE=0 不创建域名文件", ready and not os.path.exists(kpath_c),
               f"意外生成了 {kpath_c}" if os.path.exists(kpath_c) else "")
    finally:
        kill_process_tree(proc)
    time.sleep(1.0)

    # ── 场景 4: KMODE=2 + 非法 KNAME — 退化为普通启动 (离线安全, 默认执行) ──
    log("      场景 4: KMODE=2 + 非法 KNAME 退化 (离线)")
    proc, lines = start(capture=True, tag="kmode2bad",
                        extra_env={"KMODE": "2", "KNAME": "a", "KNAME_KEY": ""})
    try:
        ready = wait_endpoint(port, "/api/baseinfo", READY_TIMEOUT)
        record("KMODE=2 无合法 KNAME 退化为普通启动", ready, "代理端未就绪")
        leaked = [ln.strip() for ln in (lines or []) if "shz.al" in ln]
        record("KMODE=2 退化启动无外部平台输出", not leaked, "; ".join(leaked[:3]))
    finally:
        kill_process_tree(proc)
    time.sleep(1.0)

    if not KMODE_FULL:
        log("      ⏭️  场景 2/3/5/6 (隧道相关) 已跳过 — 追加 --kmode-full 在有外网的环境执行")
        return checks

    # ── 场景 2: KMODE=1 + KPATH 绝对路径 — 写文件 / stdin /domain / baseinfo 后删除 ──
    log("      场景 2: KMODE=1 + KPATH 绝对路径 (依赖 trycloudflare)")
    kpath_a = os.path.join(workspace, "kmode_a", "domain.txt")
    proc, lines = start(kpath=kpath_a, kmode=True, capture=True, tag="kmode1")
    try:
        # 用 /api/status 探就绪: /api/baseinfo 会触发域名文件删除, 破坏后续用例
        ready = wait_endpoint(port, "/api/status", READY_TIMEOUT)
        record("KMODE=1 启动就绪 (经 /api/status 探测)", ready, "代理端未就绪", net=True)
        domain = _wait_domain_file(kpath_a, KMODE_TUNNEL_TIMEOUT) if ready else None
        record("启动即写入域名文件 (trycloudflare 域名)", bool(domain) and "trycloudflare.com" in domain,
               "" if domain else f"未在 {KMODE_TUNNEL_TIMEOUT}s 内生成 {kpath_a}, 请检查外网连通性", net=True)
        record("stdin /domain 指令输出隧道域名",
               _stdin_domain_check(proc, lines, domain, KMODE_STDIN_TIMEOUT),
               "" if domain else "前置: 域名文件未生成", net=True)
        if ready and domain and _get_baseinfo_ok(port):
            time.sleep(2.0)
            record("首次 /api/baseinfo 成功响应后域名文件被删除", not os.path.exists(kpath_a),
                   "baseinfo 后文件仍存在", net=True)
        else:
            record("首次 /api/baseinfo 成功响应后域名文件被删除", False, "前置: 域名文件未生成或 baseinfo 失败", net=True)
        # 经隧道公网域名取回 baseinfo (隧道在域名文件删除后仍存活): 证明 HTTP/2 传输链路端到端可用
        if ready and domain:
            t_ver, t_err = _fetch_tunnel_baseinfo(domain, wait_dns=True)
            l_ver = _local_baseinfo_version(port)
            record("经隧道公网取回 baseinfo, version 与本地一致 (HTTP/2 传输)",
                   bool(t_ver) and t_ver == l_ver, t_err or f"隧道 {t_ver!r} vs 本地 {l_ver!r}", net=True)
    finally:
        try:
            proc.stdin.close()
        except Exception:
            pass
        kill_process_tree(proc)
    time.sleep(1.0)

    # ── 场景 3: KMODE=1 + KPATH=$HOME/.cache/... — $HOME 前缀展开 ──
    log("      场景 3: KMODE=1 + KPATH=$HOME 展开 (依赖 trycloudflare)")
    kpath_b = "$HOME/.cache/kisama_kmode_test_%d/domain.txt" % port
    expanded = os.path.join(os.path.expanduser("~"), ".cache", "kisama_kmode_test_%d" % port, "domain.txt")
    proc, _ = start(kpath=kpath_b, kmode=True, tag="kmodehome")
    try:
        ready = wait_endpoint(port, "/api/status", READY_TIMEOUT)
        domain_b = _wait_domain_file(expanded, KMODE_TUNNEL_TIMEOUT) if ready else None
        record("KPATH=$HOME/... 展开写入 $HOME/.cache 下", bool(domain_b),
               "" if domain_b else f"未在 {KMODE_TUNNEL_TIMEOUT}s 内生成 {expanded}", net=True)
        if domain_b and _get_baseinfo_ok(port):
            time.sleep(2.0)
            record("$HOME 展开文件在 baseinfo 后被删除", not os.path.exists(expanded),
                   "baseinfo 后文件仍存在", net=True)
        else:
            record("$HOME 展开文件在 baseinfo 后被删除", False, "前置: 域名文件未生成或 baseinfo 失败", net=True)
    finally:
        kill_process_tree(proc)
    time.sleep(1.0)

    # ── 场景 5: KMODE=2 — shz.al 静默上报 + 重启 409→PUT 覆盖 (依赖 trycloudflare 与 shz.al) ──
    log("      场景 5: KMODE=2 shz.al 静默上报 (依赖 trycloudflare)")
    kname = "kisamavt%d%d" % (port, int(time.time()))
    kmode2_env = {"KMODE": "2", "KNAME": kname,
                  "KPATH": os.path.join(workspace, "kmode2", "domain.txt")}
    domains = []
    for attempt in (1, 2):
        proc, lines = start(capture=True, tag="kmode2r%d" % attempt, extra_env=kmode2_env)
        try:
            # 用 /api/status 探就绪, 避免触碰 baseinfo 钩子
            ready = wait_endpoint(port, "/api/status", READY_TIMEOUT)
            if attempt == 1:
                body, err = _wait_shzal(kname, KMODE_TUNNEL_TIMEOUT) if ready else ("", "代理端未就绪")
                domains.append(body)
                record("KMODE=2 预测 URL 读到上报域名", "trycloudflare.com" in body,
                       "" if body else f"未在 {KMODE_TUNNEL_TIMEOUT}s 内读到上报值: {err}", net=True)
                record("KMODE=2 不写域名文件", not os.path.exists(kmode2_env["KPATH"]),
                       "意外生成了域名文件", net=True)
            else:
                # 同 KNAME 重启: 上次的粘贴仍存在 → 代理端 POST 得 409 → PUT 覆盖
                body, err = (_wait_shzal(kname, KMODE_TUNNEL_TIMEOUT, changed_from=domains[0])
                             if ready else ("", "代理端未就绪"))
                domains.append(body)
                record("重启后 409→PUT 覆盖, 预测 URL 读到新域名",
                       "trycloudflare.com" in body and bool(domains[0]) and body != domains[0],
                       "" if body else f"未在 {KMODE_TUNNEL_TIMEOUT}s 内读到更新: {err}", net=True)
            leaked = [ln.strip() for ln in (lines or [])
                      if "shz.al/" in ln or "trycloudflare.com" in ln]
            record("全程静默: stdout 无域名/平台 URL", not leaked, "; ".join(leaked[:3]), net=True)
        finally:
            kill_process_tree(proc)
        time.sleep(1.0)
    _delete_shzal(kname, kname)   # KNAME_KEY 缺省复用 KNAME, 用它清理测试粘贴

    # ── 场景 6: 守护自愈 — 连续失败后自动重新注册换新域名 + KMODE=2 自动再上报 (0.5.2) ──
    # KISAMA_EDGE_HOSTS=127.0.0.1 使 edge 连接必然被拒 → 连续失败达阈值 (KISAMA_ARGO_REREGISTER_AFTER)
    # → 重新注册 (api.trycloudflare.com 仍可达) → 新域名 → on_domain_change 回调自动再上报 shz.al。
    # 注: 换域名事件经 argo logger 输出 WARN (面板/排查用); KMODE=2 静默承诺的核心是
    # "不主动打印域名行/上报结果/平台 URL", 此处断言平台 URL 不泄漏。
    log("      场景 6: 守护自愈 — 连续失败自动重新注册 + 再上报 (依赖 trycloudflare 与 shz.al)")
    kname_guard = "kisamaguard%d%d" % (port, int(time.time()))
    guard_env = {
        "KMODE": "2",
        "KNAME": kname_guard,
        "KISAMA_EDGE_HOSTS": "127.0.0.1",        # edge 必然连接失败, 触发守护重新注册
        "KISAMA_ARGO_REREGISTER_AFTER": "3",     # 加速: 3 次连续失败即重新注册
    }
    proc, lines = start(capture=True, tag="kmodeguard", extra_env=guard_env)
    try:
        ready = wait_endpoint(port, "/api/status", READY_TIMEOUT)
        first, err = _wait_shzal(kname_guard, KMODE_TUNNEL_TIMEOUT) if ready else ("", "代理端未就绪")
        record("守护场景: 首次注册域名已上报 (trycloudflare 域名)", "trycloudflare.com" in first,
               "" if first else f"未在 {KMODE_TUNNEL_TIMEOUT}s 内读到上报值: {err}", net=True)
        second, err = (_wait_shzal(kname_guard, KMODE_GUARD_TIMEOUT, changed_from=first)
                       if first else ("", "前置: 首次上报未读到"))
        record("守护自愈: 连续失败后重新注册, 预测 URL 读到新域名",
               "trycloudflare.com" in second and second != first,
               "" if second else f"未在 {KMODE_GUARD_TIMEOUT}s 内读到新域名: {err}", net=True)
        leaked = [ln.strip() for ln in (lines or []) if "shz.al/" in ln]
        record("守护场景 KMODE=2 静默: stdout 无平台 URL", not leaked, "; ".join(leaked[:3]), net=True)
    finally:
        kill_process_tree(proc)
    _delete_shzal(kname_guard, kname_guard)
    time.sleep(1.0)

    # ── 场景 7: KMODE=1q — QUIC 边缘传输实网 (依赖 trycloudflare 注册与 UDP 7844 出网) ──
    # 代理端先经 HTTPS 注册隧道 (注册与传输无关), 再与 Cloudflare edge 建 QUIC 连接 (UDP/7844);
    # QUIC 连续建连失败达 KISAMA_ARGO_REREGISTER_AFTER 轮后产品自动回退 h2 (同一注册凭据, 无需重注册)。
    # 控制侧经隧道域名取回 baseinfo 即证明传输链路端到端可用 —— UDP 放行时为 QUIC, 受限时为回退后的 h2。
    # KISAMA_ARGO_REREGISTER_AFTER=2 (代码下限) 加速回退; 取回前以 /api/argo 的隧道状态为准等待就绪
    # (见 _wait_tunnel_ready)。生产模式下代理端 info / warning 日志被过滤, 日志不能作为传输层观测手段。
    # 本机网络 (TUN 类中间盒) 对 QUIC 不可信, 本场景面向 GitHub Actions 等干净网络执行。
    log("      场景 7: KMODE=1q QUIC 边缘传输 (依赖 trycloudflare 与 UDP 出网; UDP 受限时验证自动回退 h2)")
    kpath_q = os.path.join(workspace, "kmode_q", "domain.txt")
    proc, lines = start(kpath=kpath_q, kmode=True, capture=True, tag="kmode1q",
                        extra_env={"KMODE": "1q", "KISAMA_ARGO_REREGISTER_AFTER": "2"})
    try:
        ready = wait_endpoint(port, "/api/status", READY_TIMEOUT)
        record("KMODE=1q 启动就绪 (经 /api/status 探测)", ready, "代理端未就绪", net=True)
        domain_q = _wait_domain_file(kpath_q, KMODE_TUNNEL_TIMEOUT) if ready else None
        record("KMODE=1q 注册隧道并写入域名文件",
               bool(domain_q) and "trycloudflare.com" in domain_q,
               "" if domain_q else f"未在 {KMODE_TUNNEL_TIMEOUT}s 内生成 {kpath_q}, "
                                   f"请检查外网连通性", net=True)
        if domain_q:
            # 取回跟随代理端守护循环的真实状态, 不猜时间窗口 (run 53138781124 四端实证):
            # 1) status 在注册成功时即置 alive, 此刻传输层尚未建连, 不能当就绪信号; 真正建连失败的轮次
            #    会把它改成 reconnecting;
            # 2) QUIC 建连失败的轮次同时计入 consecutive_failures, 达阈值即守护重注册 —— 换新域名并回退 h2;
            #    域名文件里的旧域名隧道不复存在, 对其取回恒为 530;
            # 3) 回退 + 重注册 + h2 建连全程可达 60~100s (退避 + 握手超时), 固定等待要么过早放弃、要么白等。
            # 故每轮重试前重读 /api/argo: 只对"当前在役且 alive"的域名取回; 没有 alive 隧道就等下一轮。
            fmt = lambda s: f"{(s[0] or '?')[:38]} status={s[2]}" + (f" transport={s[1]}" if s[1] else "") + (f" last_error={str(s[3])[:70]}" if s[3] else "")
            if keys_dir:
                state = _tunnel_state(port, keys_dir)
                log(f"        ℹ️  隧道状态 (取回前): {'; '.join(fmt(s) for s in state) if state else '读不到隧道列表'}")
                t_ver, t_err, final = _fetch_via_live_tunnel(port, keys_dir, retries=30, interval=4.0)
            else:
                t_ver, t_err, final = (*_fetch_tunnel_baseinfo(domain_q, wait_dns=True), None)
            if final is not None:
                log(f"        ℹ️  隧道状态 (取回结束): {'; '.join(fmt(s) for s in final) if final else '读不到隧道列表'}")
            l_ver = _local_baseinfo_version(port)
            record("KMODE=1q 经隧道公网取回 baseinfo, version 与本地一致",
                   bool(t_ver) and t_ver == l_ver, t_err or f"隧道 {t_ver!r} vs 本地 {l_ver!r}", net=True)
        else:
            record("KMODE=1q 经隧道公网取回 baseinfo, version 与本地一致", False, "前置: 域名文件未生成", net=True)
    finally:
        try:
            proc.stdin.close()
        except Exception:
            pass
        kill_process_tree(proc)
    time.sleep(1.0)
    return checks


# ============================================================================
# 单版本验收流程
# ============================================================================
def verify_one(version: dict, run_root: str, keys_dir: str, keep: bool) -> dict:
    name, port = version["name"], version["port"]
    result = {"name": name, "status": "SKIP", "passed": None, "failed": None,
              "kmode_total": None, "kmode_failed": None,
              "kmode_net_total": None, "kmode_net_failed": None,
              "store_total": None, "store_failed": None,
              "mcp_total": None, "mcp_failed": None,
              "detail": "", "workspace": ""}
    workspace = os.path.join(run_root, f"ws_{name}")
    if os.path.exists(workspace):
        shutil.rmtree(workspace, ignore_errors=True)
    os.makedirs(os.path.join(workspace, "keys"), exist_ok=True)
    os.makedirs(os.path.join(workspace, "files"), exist_ok=True)
    result["workspace"] = workspace

    log(f"\n{'═' * 62}")
    log(f"▶ 版本 [{name}]  端口 {port}")
    log(f"{'═' * 62}")

    proc = None
    try:
        # 1. 构建获取启动命令
        log("  [1/5] 构建...")
        try:
            cmd = version["build"]({"workspace": workspace})
        except Exception as e:
            result["status"] = "BUILD_FAIL"
            result["detail"] = str(e)[:300]
            log(f"  ❌ 构建失败: {e}")
            return result

        # 2. 准备密钥 (env 优先 + keys/ 文件兜底，双保险)
        with open(os.path.join(keys_dir, "agent_ecdsa_pub.pem"), encoding="utf-8") as f:
            ecdsa_pub = f.read().strip()
        with open(os.path.join(keys_dir, "agent_ecies_pub.b64"), encoding="utf-8") as f:
            ecies_pub = f.read().strip()
        for fname in ("agent_ecdsa_pub.pem", "agent_ecies_pub.b64"):
            shutil.copy(os.path.join(keys_dir, fname), os.path.join(workspace, "keys", fname))

        # 3. 启动代理端 (DEBUG=false → 认证+加密全开)
        log("  [2/6] 启动代理端 (DEBUG=false, 加密链路全开)...")
        base_env = {
            "DEBUG": "false",
            "HOST": "127.0.0.1",
            "KPORT": str(port),
            "PORT": str(port),          # 部分版本兜底读 PORT
            "ECDSA_PUBKEY": ecdsa_pub,
            "ECIES_PUBKEY": ecies_pub,
            "FILE_ROOT": os.path.join(workspace, "files"),
            "KEYS_DIR": os.path.join(workspace, "keys"),
            # 💾 任务持久化 (0.5.7, docs/API.MD 7.1): 隔离 KSTORE 路径 + 固定测试密钥
            "KSTORE": os.path.join(workspace, "store.enc"),
            "KSTORE_KEY": "7" * 64,
            # 📡 本地端口反代路由 (0.6.7 续批六分组口径, docs/API.MD 11.2): 场景 11 本地组白名单
            # (go 版未实现该特性, 收到此 env 无影响; 续批六起本地组 env 下限为 KPROXY_PORTS)
            "KPROXY_PORTS": "58088,58089",
        }
        env = os.environ.copy()
        env.update(base_env)
        agent_log = open(os.path.join(workspace, "agent.log"), "w", encoding="utf-8", errors="replace")
        proc = subprocess.Popen(cmd, cwd=workspace, env=env,
                                stdout=agent_log, stderr=subprocess.STDOUT)

        # 4. 等待就绪
        log(f"  [3/6] 等待就绪 (最长 {READY_TIMEOUT}s)...")
        if not wait_ready(port, READY_TIMEOUT):
            result["status"] = "START_FAIL"
            result["detail"] = "代理端未在超时内就绪, 详见 agent.log"
            log("  ❌ 启动失败")
            return result
        log("  ✅ 就绪")

        test_env = os.environ.copy()
        test_env.update({
            "PROXY_URL": f"http://127.0.0.1:{port}",
            "KEYS_DIR": keys_dir,
        })

        def run_control(args, timeout=TEST_TIMEOUT):
            return subprocess.run(
                [sys.executable, os.path.join(TOOLS_DIR, "control.py")] + args,
                env=test_env, cwd=run_root, capture_output=True,
                encoding="utf-8", errors="replace", timeout=timeout)

        def restart_agent(tag):
            nonlocal proc
            kill_process_tree(proc)
            time.sleep(1.0)
            logf = open(os.path.join(workspace, f"agent_{tag}.log"), "w", encoding="utf-8", errors="replace")
            proc = subprocess.Popen(cmd, cwd=workspace, env=env, stdout=logf, stderr=subprocess.STDOUT)
            return wait_ready(port, READY_TIMEOUT)

        # 💾 任务持久化跨重启验收 (0.5.7, docs/API.MD 7.1, 场景 7)
        # 生命周期①: 写入标记任务 → 生命周期②: 重启后校验恢复/boot 本地执行/变更触发执行语义
        # (同表幂等/新身份整表执行/仅删除不触发/POST [] 清空) → 删除 store 文件
        # → 生命周期③: 干净状态下运行常规全接口套件
        log("  [3.5/6] 任务持久化跨重启验收...")
        schecks = []
        store_path = os.path.join(workspace, "store.enc")

        def srecord(name, ok, detail=""):
            schecks.append((name, bool(ok), detail))
            log(f"      {'✅' if ok else '❌'} {name}" + (f": {detail}" if detail and not ok else ""))

        setp = run_control(["--task-persist-set"])
        set_out = (setp.stdout or "") + "\n" + (setp.stderr or "")
        srecord("场景7a: 标记任务写入 (onetime+cron)",
                setp.returncode == 0 and "TASK_PERSIST_SET_OK" in set_out,
                "; ".join(ln.strip() for ln in set_out.splitlines() if "❌ FAIL" in ln))

        ready2 = restart_agent("persist")
        srecord("场景7: 重启后代理端就绪", ready2, "代理端未在超时内就绪")

        verifyp = run_control(["--task-persist-verify"])
        verify_out = (verifyp.stdout or "") + "\n" + (verifyp.stderr or "")
        srecord("场景7b: 恢复一致性 + boot 本地执行 + 变更触发执行语义 + /execute",
                verifyp.returncode == 0 and "TASK_PERSIST_VERIFY_OK" in verify_out,
                "; ".join(ln.strip() for ln in verify_out.splitlines() if "❌ FAIL" in ln))

        if os.path.exists(store_path):
            try:
                os.remove(store_path)
            except OSError as e:
                log(f"      ⚠️ store 清理失败: {e}")
        ready3 = restart_agent("clean")
        srecord("场景7: 删除 store 后干净重启 (供常规套件)", ready3, "代理端未在超时内就绪")
        # 🔑 tempkey 短格式验收 (0.5.8, docs/API.MD 9.1, 场景 8)
        log("  [3.6/6] tempkey format=short 短格式 + 短私钥端到端验收...")
        tchecks = []

        def trecord(name, ok, detail=""):
            tchecks.append((name, bool(ok), detail))
            log(f"      {'✅' if ok else '❌'} {name}" + (f": {detail}" if detail and not ok else ""))

        shortp = run_control(["--tempkey-short"])
        short_out = (shortp.stdout or "") + chr(10) + (shortp.stderr or "")
        trecord("场景8: tempkey format=short 下发 + 短私钥端到端握手",
                shortp.returncode == 0 and "TEMPKEY_SHORT_OK" in short_out,
                "; ".join(ln.strip() for ln in short_out.splitlines() if "❌" in ln))

        t_failed = [c for c in tchecks if not c[1]]
        result["tempkey_total"] = len(tchecks)
        result["tempkey_failed"] = len(t_failed)
        if t_failed:
            result["status"] = "FAIL"
            extra = "; ".join(f"[TEMPKEY] {t}" for t, _, _ in t_failed)
            result["detail"] = f"{result['detail']}; {extra}" if result["detail"] else extra

        s_failed = [c for c in schecks if not c[1]]
        result["store_total"] = len(schecks)
        result["store_failed"] = len(s_failed)
        if s_failed:
            result["status"] = "FAIL"
            extra = "; ".join(f"[PERSIST] {t}" for t, _, _ in s_failed)
            result["detail"] = f"{result['detail']}; {extra}" if result["detail"] else extra

        # 🔐 C4 方法覆盖头回归 (0.6.1, 场景 9, SECURITY-AUDIT 第十四节 14.1)
        log("  [3.7/6] C4 方法覆盖头回归 (X-HTTP-Method-Override)...")
        c4checks = []
        for cname, cok, cdetail in verify_no_method_override(port):
            c4checks.append((cname, cok, cdetail))
            log(f"      {'✅' if cok else '❌'} {cname}" + (f": {cdetail}" if cdetail and not cok else ""))
        c4_failed = [c for c in c4checks if not c[1]]
        result["c4_total"] = len(c4checks)
        result["c4_failed"] = len(c4_failed)
        if c4_failed:
            result["status"] = "FAIL"
            extra = "; ".join(f"[C4] {t}" for t, _, _ in c4_failed)
            result["detail"] = f"{result['detail']}; {extra}" if result["detail"] else extra

        # 🔐 下载加密契约回归 (0.6.1, 场景 10, docs/API.MD 端点 9 下载加密契约)
        log("  [3.8/6] 下载加密契约回归 (x-dl-enc opt-in + 4MiB 阈值)...")
        dlp = run_control(["--download-enc"], timeout=TEST_TIMEOUT + 120)
        dl_out = (dlp.stdout or "") + "\n" + (dlp.stderr or "")
        dl_ok = dlp.returncode == 0 and "DOWNLOAD_ENC_OK" in dl_out
        result["dlenc_total"] = 1
        result["dlenc_failed"] = 0 if dl_ok else 1
        log(f"      {'✅' if dl_ok else '❌'} 10: 小文件密文+解密一致 / 5MiB 明文 / 旧客户端明文"
            + ("" if dl_ok else " :: " + "; ".join(ln.strip() for ln in dl_out.splitlines() if "❌" in ln)[:300]))
        if not dl_ok:
            result["status"] = "FAIL"
            extra = "[DLENC] 下载加密契约三断言未全过"
            result["detail"] = f"{result['detail']}; {extra}" if result["detail"] else extra

        # 📡 本地端口反代路由验收 (0.6.7 续批六, 场景 11, docs/API.MD 11.2; go 版未实现,
        # KPROXY_PORTS 已下发但 go 端无该路由 → 场景必然失败, 故 go 跳过本场景)
        if name != "go":
            log("  [3.9/6] 本地端口反代路由验收 (/api/proxy/{port})...")
            prp = run_control(["--proxy-route"], timeout=TEST_TIMEOUT)
            pr_out = (prp.stdout or "") + "\n" + (prp.stderr or "")
            pr_ok = prp.returncode == 0 and "PROXY_ROUTE_OK" in pr_out
            result["proxy_total"] = 1
            result["proxy_failed"] = 0 if pr_ok else 1
            log(f"      {'✅' if pr_ok else '❌'} 11: 放行转发/query保真/二进制保真/403/404/502/认证头剥离"
                + ("" if pr_ok else " :: " + "; ".join(ln.strip() for ln in pr_out.splitlines() if "❌" in ln)[:300]))
            if not pr_ok:
                result["status"] = "FAIL"
                extra = "[PROXY] 本地端口反代路由断言未全过"
                result["detail"] = f"{result['detail']}; {extra}" if result["detail"] else extra

        # 5. 运行全接口测试套件
        log("  [4/6] 运行 control.py --test (模块 1~24)...")
        t0 = time.time()
        test_proc = subprocess.run(
            [sys.executable, os.path.join(TOOLS_DIR, "control.py"), "--test"],
            env=test_env, cwd=run_root, capture_output=True,
            encoding="utf-8", errors="replace", timeout=TEST_TIMEOUT,
        )
        elapsed = time.time() - t0
        output = (test_proc.stdout or "") + "\n" + (test_proc.stderr or "")

        passed, failed, failed_items = parse_test_report(output)
        result["passed"], result["failed"] = passed, failed
        result["detail"] = "; ".join(failed_items)[:400] if failed_items else ""
        if passed is None:
            result["status"] = "TEST_ERROR"
            with open(os.path.join(workspace, "test_output.log"), "w", encoding="utf-8") as f:
                f.write(output)
        else:
            result["status"] = "PASS" if failed == 0 else "FAIL"
        log(f"  [4/6] 结果: ✅ {passed} / ❌ {failed}  (耗时 {elapsed:.0f}s)")
        for item in failed_items:
            log(f"      {item}")
        with open(os.path.join(workspace, "test_output.log"), "w", encoding="utf-8") as f:
            f.write(output)

        # 🔌 MCP Streamable HTTP 场景验收 (0.7.3, docs/API.MD 第十四节 / docs/mcp.MD)
        # 放在 control.py --test 之后、KMODE 重启之前: 既不覆盖其 passed/failed/detail,
        # 又能复用当前 DEBUG=false 的同一代理进程。
        log("  [4.5/6] MCP Streamable HTTP 场景验收 (tempkey Bearer / CORS / JSON-RPC / 工具 / 资源)...")
        try:
            mchecks = verify_mcp(name, port, keys_dir, workspace)
        except Exception as e:
            mchecks = [("MCP 场景执行未抛异常", False, f"{type(e).__name__}: {e}")]
        m_failed = [c for c in mchecks if not c[1]]
        result["mcp_total"] = len(mchecks)
        result["mcp_failed"] = len(m_failed)
        log(f"  [4.5/6] 结果: ✅ {len(mchecks) - len(m_failed)} / ❌ {len(m_failed)}")
        with open(os.path.join(workspace, "mcp_output.log"), "w", encoding="utf-8") as f:
            for t, ok, d in mchecks:
                f.write(f"{'PASS' if ok else 'FAIL'}\t{t}\t{d}\n")
        if m_failed:
            result["status"] = "FAIL"
            extra = "; ".join(f"[MCP] {t}" for t, _, _ in m_failed)
            result["detail"] = f"{result['detail']}; {extra}" if result["detail"] else extra

        # 6. KMODE 启动模式验收 (独立重启代理端, 多场景)
        if name in KMODE_VERSIONS:
            log(f"  [5/6] KMODE 启动模式验收{' (--kmode-full 含隧道场景)' if KMODE_FULL else ' (仅 KMODE=0 场景)'}...")
            kill_process_tree(proc)
            proc = None
            time.sleep(1.0)
            kchecks = verify_kmode(version, port, workspace, base_env, cmd=cmd, keys_dir=keys_dir)
            k_failed = [c for c in kchecks if not c[1]]
            result["kmode_total"] = len(kchecks)
            result["kmode_failed"] = len(k_failed)
            # 外网隧道场景 (2/3/5/6/7) 单独计数: e2e 执行器据此区分核心失败与仅隧道环境失败
            result["kmode_net_total"] = sum(1 for c in kchecks if c[3])
            result["kmode_net_failed"] = sum(1 for c in kchecks if c[3] and not c[1])
            if k_failed:
                result["status"] = "FAIL"
                # 带上失败详情 (如经隧道取回的 HTTP 错误码 / 重试次数), --json 的消费方 (e2e 执行器) 据此判读
                extra = "; ".join(f"[KMODE] {c[0]}" + (f" — {c[2]}" if c[2] else "") for c in k_failed)
                result["detail"] = f"{result['detail']}; {extra}" if result["detail"] else extra
        else:
            log("  [5/6] KMODE 启动模式验收: ⏭️  跳过 (go 版未实现 KMODE)")
            result["kmode_total"] = -1
        return result

    except subprocess.TimeoutExpired:
        result["status"] = "TIMEOUT"
        result["detail"] = "control.py 测试超时"
        log("  ❌ 测试超时")
        return result
    except Exception as e:
        result["status"] = "ERROR"
        result["detail"] = f"{type(e).__name__}: {e}"[:300]
        log(f"  ❌ 异常: {e}")
        return result
    finally:
        if proc is not None:
            kill_process_tree(proc)
        if not keep and result["status"] in ("PASS",):
            shutil.rmtree(workspace, ignore_errors=True)
            result["workspace"] = ""


# ============================================================================
# 主入口
# ============================================================================
def main():
    global KMODE_FULL
    args = [a for a in sys.argv[1:]]
    keep = "--keep" in args
    if "--kmode-full" in args:
        KMODE_FULL = True
    # --json <path>: 各端结果字典落盘供 e2e 执行器判读 (其取值不能混进下面的版本名筛选)
    json_path = None
    selected = []
    i = 0
    while i < len(args):
        a = args[i]
        if a == "--json" and i + 1 < len(args):
            json_path = args[i + 1]
            i += 2
            continue
        if a.startswith("--json="):
            json_path = a[len("--json="):]
            i += 1
            continue
        if not a.startswith("--"):
            selected.append(a)
        i += 1
    versions = [v for v in VERSIONS if not selected or v["name"] in selected]
    if not versions:
        log(f"❌ 未匹配到版本, 可选: {[v['name'] for v in VERSIONS]}")
        sys.exit(2)

    log("╔══════════════════════════════════════════════════════════════════╗")
    log("║  🧪 Kisama Agent 自动化验收 (加密模式, 模块 1~24 + MCP + KMODE) ║")
    log(f"║  KMODE 隧道场景: {'✅ 启用 (--kmode-full)' if KMODE_FULL else '⏭️  跳过 (追加 --kmode-full 启用)'}{' ' * 20}║")
    log("╚══════════════════════════════════════════════════════════════════╝")

    run_root = tempfile.mkdtemp(prefix="kisama_verify_")
    log(f"📁 运行根目录: {run_root}")

    try:
        log("\n🔑 生成测试密钥 (tools/generate_keys.py)...")
        keys_dir = generate_keys(run_root)
        log(f"   密钥目录: {keys_dir}")

        results = [verify_one(v, run_root, keys_dir, keep) for v in versions]
    finally:
        pass

    # ── 汇总矩阵 ──
    log("\n" + "═" * 62)
    log("📊 验收汇总矩阵")
    log("═" * 62)
    icon = {"PASS": "✅", "FAIL": "❌", "SKIP": "⏭️ ",
            "BUILD_FAIL": "🧱", "START_FAIL": "🚫", "TEST_ERROR": "💥", "TIMEOUT": "⏱️ ", "ERROR": "💥"}
    all_ok = True
    for r in results:
        ok = r["status"] == "PASS"
        all_ok = all_ok and ok
        stat = f"{icon.get(r['status'], '❓')} {r['status']}"
        count = f"通过 {r['passed']} / 失败 {r['failed']}" if r["passed"] is not None else ""
        kt = r.get("kmode_total")
        if kt is None or kt == -1:
            kmode = " | KMODE ⏭️ 跳过" if kt == -1 else ""
        else:
            kmode = f" | KMODE ✅{kt - r['kmode_failed']}/❌{r['kmode_failed']}"
        st = r.get("store_total")
        store_col = f" | PERSIST ✅{st - r['store_failed']}/❌{r['store_failed']}" if st is not None else ""
        tt = r.get("tempkey_total")
        tk_col = f" | TEMPKEY ✅{tt - r['tempkey_failed']}/❌{r['tempkey_failed']}" if tt is not None else ""
        c4t = r.get("c4_total")
        c4_col = f" | C4 ✅{c4t - r['c4_failed']}/❌{r['c4_failed']}" if c4t is not None else ""
        dlt = r.get("dlenc_total")
        dl_col = f" | DLENC ✅{dlt - r['dlenc_failed']}/❌{r['dlenc_failed']}" if dlt is not None else ""
        prt = r.get("proxy_total")
        pr_col = f" | PROXY ✅{prt - r['proxy_failed']}/❌{r['proxy_failed']}" if prt is not None else " | PROXY ⏭️" if r["name"] == "go" else ""
        mt = r.get("mcp_total")
        mcp_col = f" | MCP ✅{mt - r['mcp_failed']}/❌{r['mcp_failed']}" if mt is not None else ""
        log(f"  {stat:<14} {r['name']:<8} {count}{kmode}{store_col}{tk_col}{c4_col}{dl_col}{pr_col}{mcp_col}")
        if r["detail"]:
            log(f"      └─ {r['detail']}")
    log("═" * 62)
    if json_path:
        # 结果落盘供 e2e 执行器判读 (核心 / 隧道分开看); run_root 仅在失败或 --keep 时保留
        try:
            os.makedirs(os.path.dirname(os.path.abspath(json_path)), exist_ok=True)
            with open(json_path, "w", encoding="utf-8") as f:
                json.dump({"run_root": run_root, "kmode_full": KMODE_FULL, "all_ok": all_ok,
                           "results": results}, f, ensure_ascii=False, indent=2, default=str)
        except OSError as e:
            log(f"⚠️  --json 落盘失败: {e}")
    if all_ok:
        log("🎉 全部版本验收通过, 功能未因安全加固受损")
    else:
        log("⚠️  存在失败项, 排查目录保留在: " + run_root)
        return 1
    if not keep:
        shutil.rmtree(run_root, ignore_errors=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
