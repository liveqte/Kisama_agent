#!/usr/bin/env python3
"""跨端管理器 e2e 驱动 (0.7.3 起, docs/API.MD 十五) —— 五端共用, 只依赖标准库。

管理器协议 (文件名 / 退出码 / 环境变量) 在 py/js/go/java/java11 五端完全一致, 所以用同一个
驱动按端参数跑同一组场景。被测的启动文件一律先复制进临时目录再运行 —— py/js 升级会原地
覆盖启动文件, 绝不能把 --source 指向仓库里的 agent.py / agent.js 之后再让本驱动去跑。

用法 (--exec 里写启动文件的 basename, 驱动会替换成临时目录里的绝对路径):
  python tests/manager/e2e_manager.py --end python --source py/agent.py --exec "python agent.py" --bad bad.py
  python tests/manager/e2e_manager.py --end node --source js/agent.js --exec "node agent.js" --bad bad.js
  python tests/manager/e2e_manager.py --end go --source go/agent.exe --exec "agent.exe" --bad bad.exe
  python tests/manager/e2e_manager.py --end java --source app.jar --exec "java -jar app.jar" --bad bad.jar

--bad 是"坏版本"载荷 (启动即退出, 用来验证回滚): 各端自备, 如 python 写一行 sys.exit(3)、
go/java 用随手编译的立即退出程序。缺省用当前载荷充当"好版本", 目标版本号取比当前大的值。

临时目录取系统缺省 (tempfile, 即 $TMPDIR 或 /tmp)。go/java/java11 的载荷在数据目录内各留一份
完整副本 (启动文件 + 三个数据目录 + 切换期间的 .new/.bak), java 的 fat jar 约 18 MB, 所以这几端
要给临时目录留出至少 150 MB —— 容器里 /tmp 常是几十 MB 的 tmpfs, 不够时管理器会以
"No space left on device" 拒绝准备载荷 (行为正确, 但会让冷启动用例失败); 此时设 TMPDIR 指向磁盘目录。
"""
import argparse
import hashlib
import http.client
import json
import os
import re
import shlex
import shutil
import signal
import subprocess
import sys
import tempfile
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

END_TAG = {"python": "python", "node": "node", "go": "go", "java": "java", "java11": "java11"}
TEXT_ENDS = ("python", "node")
HEADER_MARKER_KEY = "KNAME"                 # panel PERSIST_ENV_KEYS 之一; KMODE=0 下无副作用, 仅用于验证文件头
HEADER_MARKER = "e2e-header-marker"
HEADER_OVERRIDE = "e2e-header-override"
HIGH = 9                                    # "好/坏版本"的目标版本号段, 恒高于真实版本
WAIT = 150                                  # 协议 READY_TIMEOUT=120s + 余量
# 固定测试公钥 (33 字节压缩点 Base64, 五端通吃的短格式): DEBUG 模式免签名, 但各端启动时仍要求
# 公钥可解析, 否则 init_crypto 直接失败。公钥非机密; 对应私钥不进仓库。
TEST_ECDSA_PUBKEY = "AxLjwYMr0CZ1W5HkfakURXdgpUVqbgJUirB4ZkRZu7k3"   # P-256
TEST_ECIES_PUBKEY = "AkzSFrPA272c3/mnqbiG8lyIGeyZ0SUddNf6kyrguP2v"   # secp256k1


def payload_name(end):
    """go/java/java11 载荷在数据目录子目录内的固定文件名 (与各端管理器实现一致)"""
    if end == "go":
        return "agent.exe" if os.name == "nt" else "agent"
    return "agent.jar"


class Check:
    def __init__(self):
        self.results = []

    def ok(self, name, cond, detail=""):
        self.results.append((name, bool(cond), detail))
        print(f"  [{'PASS' if cond else 'FAIL'}] {name}{(' — ' + detail) if detail else ''}", flush=True)
        return bool(cond)

    def failed(self):
        return [r for r in self.results if not r[1]]


def pid_alive(pid):
    if not pid:
        return False
    if os.name == "nt":
        import ctypes
        k32 = ctypes.windll.kernel32
        k32.OpenProcess.restype = ctypes.c_void_p
        h = k32.OpenProcess(0x1000, False, int(pid))  # PROCESS_QUERY_LIMITED_INFORMATION
        if not h:
            return False
        try:
            code = ctypes.c_ulong()
            return not k32.GetExitCodeProcess(ctypes.c_void_p(h), ctypes.byref(code)) or code.value == 259
        finally:
            k32.CloseHandle(ctypes.c_void_p(h))
    try:
        os.kill(int(pid), 0)
    except ProcessLookupError:
        return False
    except PermissionError:
        return True
    # 类 Unix: 已退出但父进程尚未回收的僵尸, kill(pid, 0) 仍然成功。被杀掉的孤儿子进程会被 PID 1 收养,
    # PID 1 若不 wait() (容器的入口是普通程序时很常见) 它就永远停在僵尸态 —— 对"旧子进程是否还在运行"
    # 这个问题而言它已经不在了, 按已结束处理, 否则"清理遗留子进程"场景在 Linux 上恒为假阴性
    try:
        with open(f"/proc/{int(pid)}/stat", "r", encoding="utf-8") as f:
            state = f.read().rpartition(")")[2].split()[0]
        if state == "Z":
            return False
    except (OSError, ValueError, IndexError):
        pass
    return True


def kill_pid(pid):
    try:
        os.kill(int(pid), signal.SIGKILL if os.name != "nt" else signal.SIGTERM)
    except OSError:
        pass


def http_json(port, method, path, body=None, timeout=15, raw=None):
    conn = http.client.HTTPConnection("127.0.0.1", port, timeout=timeout)
    data = raw if raw is not None else (json.dumps(body).encode("utf-8") if body is not None else None)
    conn.request(method, path, body=data, headers={"Content-Type": "application/json"} if data else {})
    resp = conn.getresponse()
    raw = resp.read()
    conn.close()
    try:
        return resp.status, json.loads(raw.decode("utf-8"))
    except ValueError:
        return resp.status, raw.decode("utf-8", "replace")


def wait_for(fn, timeout, interval=0.2):
    """轮询到 fn() 返回真值为止; 超时返回 None (fn 抛 OSError 视同未就绪)"""
    end = time.time() + timeout
    while time.time() < end:
        try:
            value = fn()
        except OSError:
            value = None
        if value:
            return value
        time.sleep(interval)
    return None


def digest(path, algo="sha256"):
    with open(path, "rb") as f:
        return hashlib.new(algo, f.read()).hexdigest()


def inject_header(end, content):
    """按 panel buildJsEnvHeader / buildPyEnvHeader 的格式给载荷加文件头 (模拟 panel 部署定制包)"""
    if end == "node":
        shebang = "#!/usr/bin/env node"
        body = content.replace(shebang, "", 1)
        return shebang + "\n" + f'process.env["{HEADER_MARKER_KEY}"]="{HEADER_MARKER}";\n' + body.lstrip("\n")
    block = f'import os as _os\n_os.environ["{HEADER_MARKER_KEY}"] = "{HEADER_MARKER}"\n'
    if content.startswith("#!"):
        nl = content.index("\n")
        return content[:nl + 1] + block + content[nl + 1:]
    return block + content


def header_values(end, content):
    """提取载荷文件头里 HEADER_MARKER_KEY 的全部取值 (出现次数用于判断是否被二次注入)"""
    pattern = (r'^process\.env\["KNAME"\]="([^"]*)";?$' if end == "node"
               else r'^_os\.environ\["KNAME"\] = "([^"]*)";?$')
    return re.findall(pattern, content, flags=re.MULTILINE)


class FileServer:
    """url 模式用的本地源站: /raw 直出载荷, /redirect 302 → /raw (验证跟随跳转)"""

    def __init__(self, payload):
        class Handler(BaseHTTPRequestHandler):
            def do_GET(self):
                if self.path == "/redirect":
                    self.send_response(302)
                    self.send_header("Location", "/raw")
                    self.end_headers()
                    return
                self.send_response(200)
                self.send_header("Content-Length", str(len(payload)))
                self.end_headers()
                self.wfile.write(payload)

            def log_message(self, *_args):
                pass

        self.httpd = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        self.url = f"http://127.0.0.1:{self.httpd.server_address[1]}"
        threading.Thread(target=self.httpd.serve_forever, daemon=True).start()

    def close(self):
        self.httpd.shutdown()
        self.httpd.server_close()


class Ctx:
    def __init__(self, args):
        self.args = args
        self.tmp = tempfile.mkdtemp(prefix="kisama-mgr-e2e-")
        self.cwd = os.path.join(self.tmp, "app")
        self.data = os.path.join(self.tmp, "data")
        os.makedirs(self.cwd)
        os.makedirs(self.data)
        self.link = None
        if getattr(args, "node_modules", None):
            # js 的 @noble/curves 走动态 import(), ESM 解析不认 NODE_PATH —— 临时目录里需要一个
            # 真实的 node_modules 入口。只建链接不复制; 收尾先单独摘掉链接, 绝不删到真实依赖目录。
            self.link = os.path.join(self.cwd, "node_modules")
            if os.name == "nt":
                import _winapi
                _winapi.CreateJunction(os.path.abspath(args.node_modules), self.link)
            else:
                os.symlink(os.path.abspath(args.node_modules), self.link)
        with __import__("socket").socket() as s:          # 任取一个空闲端口
            s.bind(("127.0.0.1", 0))
            self.port = s.getsockname()[1]
        self.name = os.path.basename(args.source)
        self.launch = os.path.join(self.cwd, self.name)
        self.base = os.path.join(self.data, f"kisama-agent-{END_TAG[args.end]}")
        self.check = Check()
        self.procs = []
        self.log = open(os.path.join(self.tmp, "process.log"), "wb")

    # ---- 协议文件 ----
    def read(self, suffix, base=None):
        try:
            with open((base or self.base) + suffix, "r", encoding="utf-8") as f:
                return json.loads(f.read() or "null")
        except (OSError, ValueError):
            return None

    def exists(self, suffix):
        return os.path.isfile(self.base + suffix)

    def payload(self):
        """管理器实际执行的载荷: py/js 是启动文件本身, go/java/java11 在数据目录的子目录里"""
        if self.args.end in TEXT_ENDS:
            return self.launch
        return os.path.join(self.data, f"kisama-agent-{END_TAG[self.args.end]}", payload_name(self.args.end))

    # ---- 进程 ----
    def start(self, alone=False, drop_env=(), env=None):
        cmd = [self.launch if tok == self.name else tok for tok in shlex.split(self.args.exec)]
        cmd += ["--alone"] if alone else []
        proc_env = {k: v for k, v in os.environ.items()
                    if k not in ("KISAMA_MANAGED", "KISAMA_HOME", "PORT", "SERVER_PORT", "KSTORE", "KISAMA_DNS")}
        proc_env.update(DEBUG="true", KPORT=str(self.port), KSTORE=os.path.join(self.data, "store.enc"), LOG_LEVEL="3",
                        ECDSA_PUBKEY=TEST_ECDSA_PUBKEY, ECIES_PUBKEY=TEST_ECIES_PUBKEY)
        for key in drop_env:                                # 场景需要"某变量没设"时从这里摘掉
            proc_env.pop(key, None)
        proc_env.update(env or {})
        proc = subprocess.Popen(cmd, cwd=self.cwd, env=proc_env, stdin=subprocess.DEVNULL,
                                stdout=self.log, stderr=subprocess.STDOUT)
        self.procs.append(proc)
        return proc

    def ready_pid(self, not_in=()):
        """等待出现新的就绪记录 (排除 not_in 里的旧 pid); 返回子进程 pid"""
        def fresh():
            info = self.read(".ready")
            return info.get("pid") if info and info.get("pid") and info["pid"] not in not_in else None
        return wait_for(fresh, WAIT)

    def next_last(self, previous):
        """等待 .last 相对 previous 发生变化; 返回新的 result"""
        def changed():
            info = self.read(".last")
            return info.get("result") if info and info != previous else None
        return wait_for(changed, WAIT)

    def stop_all(self, *extra_pids):
        """收尾: 结束全部管理器与子进程, 不留残留"""
        for proc in self.procs:
            if proc.poll() is None:
                proc.kill()
        info = self.read(".pid") or {}
        for pid in [info.get("manager_pid"), info.get("agent_pid"), *extra_pids]:
            if pid and pid_alive(pid):
                kill_pid(pid)
        for proc in self.procs:
            try:
                proc.wait(timeout=10)
            except Exception:
                pass


def run_data_dir(ctx):
    """数据目录口径: <DATA> = KSTORE 文件所在目录, 且 KSTORE 可以只写在启动文件同目录的 .env 里。
    go/java/java11 的子进程是从数据目录里的载荷副本启动的, 能找回那份 .env 全靠管理器注入的 KISAMA_HOME ——
    这里连 KPORT 都不给环境变量 (只写进 .env): 子进程监听到了预期端口, 整条链路就通了"""
    args, ck, port = ctx.args, ctx.check, ctx.port
    tag = f"kisama-agent-{END_TAG[args.end]}"
    dotenv = os.path.join(ctx.cwd, ".env")
    print(f"== 数据目录口径: {args.end} ==", flush=True)

    def run_case(label, text, expect_dir, env=None):
        """写 .env → 拉起管理器 → 等就绪 → 对账 GET 的 data_dir → 收尾并等端口让出 (目录由管理器自己建, 不预建)"""
        with open(dotenv, "w", encoding="utf-8", newline="\n") as f:
            f.write(text)
        base = os.path.join(expect_dir, tag)
        ctx.start(drop_env=("KSTORE", "KPORT"), env=env)
        pid = wait_for(lambda: (ctx.read(".ready", base) or {}).get("pid") or None, WAIT)
        status, body = http_json(port, "GET", "/api/upgrade")
        ck.ok(f"{label}: 管理器在预期目录写协议文件并拉起子进程", pid is not None, f"子进程 pid={pid}, 目录={expect_dir}")
        ck.ok(f"{label}: 子进程监听到 .env 里的端口, GET 如实回报数据目录",
              status == 200 and isinstance(body, dict) and body.get("mode") == "managed"
              and os.path.normcase(body.get("data_dir") or "") == os.path.normcase(expect_dir), f"{status} {body}")
        pids = [(ctx.read(".ready", base) or {}).get("pid"), (ctx.read(".pid", base) or {}).get("agent_pid")]
        ctx.stop_all(*pids)
        wait_for(lambda: not any(p and pid_alive(p) for p in pids), 15)

    envdata = os.path.join(ctx.tmp, "envdata")
    run_case("D1 KSTORE 仅写在启动文件同目录的 .env", f"KSTORE={os.path.join(envdata, 'store.enc')}\nKPORT={port}\n",
             envdata)
    home = os.path.join(ctx.tmp, "home")                    # HOME 指进临时目录: 缺省目录落在沙盒内, 不碰真实用户目录
    os.makedirs(home)                                      # HOME 本身要存在 (各端找不到存在的 HOME 会回退 cwd/.tmp)
    run_case("D2 .env 里 KSTORE=off (等价未设置) → 缺省 $HOME/.tmp", f"KSTORE=off\nKPORT={port}\n",
             os.path.join(home, ".tmp"), env={"USERPROFILE": home, "HOME": home})
    os.remove(dotenv)


def run_alone(ctx):
    args, ck, port = ctx.args, ctx.check, ctx.port
    print(f"== alone 模式: {args.end} (端口 {port}) ==", flush=True)
    ctx.start(alone=True)
    if not ck.ok("A1 --alone 启动并监听", wait_for(lambda: http_json(port, "GET", "/api/upgrade")[0] == 200, 120)):
        return
    status, body = http_json(port, "GET", "/api/upgrade")
    ck.ok("A1 GET /api/upgrade: mode=alone, 不暴露协议目录",
          status == 200 and isinstance(body, dict) and body.get("mode") == "alone" and not body.get("staging"),
          f"{status} {body}")
    ck.ok("A1 alone 模式不产生协议文件", not ctx.exists(".pid") and not ctx.exists(".ready"))
    status, body = http_json(port, "POST", "/api/restart")
    ck.ok("A2 POST /api/restart → 409 unsupported_mode",
          status == 409 and isinstance(body, dict) and body.get("code") == "unsupported_mode", f"{status} {body}")
    status, body = http_json(port, "POST", "/api/upgrade",
                             {"version": f"{HIGH}.0.9", "url": "http://127.0.0.1/1", "sha256": "0" * 64})
    ck.ok("A3 POST /api/upgrade → 409 unsupported_mode",
          status == 409 and isinstance(body, dict) and body.get("code") == "unsupported_mode", f"{status} {body}")
    status, body = http_json(port, "POST", "/api/upgrade", raw=b"{not json")
    ck.ok("A3 alone 模式下畸形请求体同样是 409 (门禁次序: 静态密钥 → 模式 → 入参)",
          status == 409 and isinstance(body, dict) and body.get("code") == "unsupported_mode", f"{status} {body}")
    time.sleep(2.5)                                      # 越过 1.5s 的延迟退出窗口
    ck.ok("A4 被拒的请求不会导致进程退出", http_json(port, "GET", "/api/upgrade")[0] == 200)
    ck.ok("A4 alone 模式自始至终不产生协议文件", not ctx.exists(".pid") and not ctx.exists(".ready"))
    ctx.stop_all()


def run_managed(ctx):
    args, ck, port = ctx.args, ctx.check, ctx.port
    print(f"== 管理器模式: {args.end} (端口 {port}, 数据目录 {ctx.data}) ==", flush=True)
    with open(args.source, "rb") as f:
        raw_source = f.read()
    payload = ctx.payload()
    ctx.start()
    pid1 = ctx.ready_pid()
    if not ck.ok("S1 冷启动: 管理器拉起子进程并识别就绪", pid1, f"子进程 pid={pid1}"):
        return
    status, body = http_json(port, "GET", "/api/upgrade")
    ck.ok("S1 GET /api/upgrade: mode=managed, 数据目录与 KSTORE 目录一致, 暴露暂存路径",
          status == 200 and isinstance(body, dict) and body.get("mode") == "managed"
          and os.path.normcase(body.get("data_dir") or "") == os.path.normcase(ctx.data)
          and (body.get("staging") or "").endswith(".new"), f"{status} {body}")
    cur_num = ((body or {}).get("version") or "").split("-")[0] if isinstance(body, dict) else ""
    ck.ok("S1 载荷就位且字节未被管理器改写", os.path.isfile(payload) and digest(payload) == digest(ctx.launch),
          payload)
    ck.ok("S1 启动文件原样保留", digest(ctx.launch) == hashlib.sha256(
        inject_header(args.end, raw_source.decode("utf-8")).encode("utf-8") if args.end in TEXT_ENDS else raw_source
    ).hexdigest())

    status, body = http_json(port, "POST", "/api/restart")
    ck.ok("S2 POST /api/restart: 受理", status == 200 and isinstance(body, dict)
          and body.get("result") == "restarting", f"{status} {body}")
    pid2 = ctx.ready_pid(not_in=(pid1,))
    ck.ok("S2 重启: 新子进程就绪且 pid 变化", pid2 and pid2 != pid1, f"{pid1} → {pid2}")
    if not pid2:
        return

    kill_pid(pid2)
    pid3 = ctx.ready_pid(not_in=(pid1, pid2))
    ck.ok("S3 子进程被强杀后管理器自愈", pid3 and pid3 not in (pid1, pid2), f"{pid2} → {pid3}")
    if not pid3:
        return

    # S4 path 模式 → 坏版本 (启动即退) → 自动回滚
    staged_bad = ctx.base + ".in-bad"
    shutil.copyfile(args.bad, staged_bad)
    before = digest(payload)
    prev = ctx.read(".last")
    status, body = http_json(port, "POST", "/api/upgrade", {
        "version": f"{HIGH}.0.1", "path": staged_bad, "sha256": digest(staged_bad)})
    ck.ok("S4 POST /api/upgrade (path, 坏版本): 受理为 switching",
          status == 200 and isinstance(body, dict) and body.get("result") == "switching", f"{status} {body}")
    result = ctx.next_last(prev)
    pid4 = ctx.ready_pid(not_in=(pid1, pid2, pid3))
    ck.ok("S4 坏版本启动即退 → 自动回滚", result == "rolled_back", f"last={ctx.read('.last')}")
    ck.ok("S4 回滚后原版本重新就绪", pid4, f"子进程 pid={pid4}")
    ck.ok("S4 回滚后载荷字节与升级前一致", digest(payload) == before)
    ck.ok("S4 切换标记已清除", not ctx.exists(".switch"))

    # S5 path 模式 → 好版本 (py/js 取自已带文件头的启动文件: 不得二次注入)
    staged_good = ctx.base + ".in-good"
    shutil.copyfile(ctx.launch, staged_good)
    prev = ctx.read(".last")
    status, body = http_json(port, "POST", "/api/upgrade", {
        "version": f"{HIGH}.0.2", "path": staged_good, "sha256": digest(staged_good)})
    ck.ok("S5 POST /api/upgrade (path, 好版本): 受理", status == 200 and isinstance(body, dict)
          and body.get("result") == "switching", f"{status} {body}")
    result = ctx.next_last(prev)
    ck.ok("S5 好版本就绪并稳定 → 切换成功", result == "ok", f"last={ctx.read('.last')}")
    ck.ok("S5 切换后载荷 = 上传的好版本字节", digest(payload) == digest(staged_good))
    ck.ok("S5 留有上一版备份, 暂存文件已被消费", ctx.exists(".bak") and not ctx.exists(".new"))
    ck.ok("S5 切换标记已清除", not ctx.exists(".switch"))
    if args.end in TEXT_ENDS:
        with open(payload, "r", encoding="utf-8") as f:
            values = header_values(args.end, f.read())
        ck.ok("S5 已含文件头的载荷不被二次注入", values == [HEADER_MARKER], f"文件头条目={values}")

    # S6 url 模式: 原始产物 (无文件头) + 跟随 302 + 请求 env 覆盖
    srv = FileServer(raw_source)
    prev = ctx.read(".last")
    status, body = http_json(port, "POST", "/api/upgrade", {
        "version": f"{HIGH}.0.3", "url": srv.url + "/redirect",
        "sha256": hashlib.sha256(raw_source).hexdigest(), "env": {HEADER_MARKER_KEY: HEADER_OVERRIDE}})
    ck.ok("S6 POST /api/upgrade (url, 经 302 跳转): 受理", status == 200 and isinstance(body, dict)
          and body.get("result") == "switching", f"{status} {body}")
    result = ctx.next_last(prev)
    srv.close()
    ck.ok("S6 url 模式切换成功", result == "ok", f"last={ctx.read('.last')}")
    if args.end in TEXT_ENDS:
        with open(payload, "r", encoding="utf-8") as f:
            text = f.read()
        values = header_values(args.end, text)
        ck.ok("S6 url 模式给原始产物补了文件头, 请求 env 覆盖继承的同名条目", values == [HEADER_OVERRIDE],
              f"文件头条目={values}")
        offset = text.find('["%s"]' % HEADER_MARKER_KEY)
        ck.ok("S6 文件头位于文件顶部 (早于 agent 代码)", 0 <= offset < 16 * 1024, f"偏移={offset}")
    else:
        ck.ok("S6 url 模式载荷 = 下载字节", digest(payload) == hashlib.sha256(raw_source).hexdigest())

    # S7 入参校验: 全部同步拒绝, 不改变运行状态
    outside = os.path.join(ctx.tmp, "outside.bin")
    with open(outside, "wb") as f:
        f.write(b"x")
    good_hash = digest(staged_good)
    cases = [
        ("非法版本号 (路径穿越)", {"version": "../x", "url": "http://127.0.0.1/1", "sha256": "0" * 64},
         422, "invalid_version"),
        ("降级未授权", {"version": "0.0.1", "url": "http://127.0.0.1/1", "sha256": "0" * 64},
         422, "downgrade_not_allowed"),
        ("sha256 格式非法", {"version": f"{HIGH}.0.5", "url": "http://127.0.0.1/1", "sha256": "zz"},
         422, "invalid_sha256"),
        ("path 与 url 同时给出", {"version": f"{HIGH}.0.5", "url": "http://127.0.0.1/1", "sha256": "0" * 64,
                              "path": staged_good}, 422, "invalid_request"),
        ("path 不在数据目录内", {"version": f"{HIGH}.0.5", "path": outside, "sha256": "0" * 64},
         422, "invalid_path"),
        ("url 协议非法", {"version": f"{HIGH}.0.5", "url": "ftp://127.0.0.1/1", "sha256": "0" * 64},
         422, "invalid_url"),
    ]
    if args.end in TEXT_ENDS:                            # env (文件头注入) 只有 py/js 认, go/java 端忽略该字段
        cases.append(("env 含非白名单键", {"version": f"{HIGH}.0.5", "url": "http://127.0.0.1/1", "sha256": "0" * 64,
                                 "env": {"PATH": "/x"}}, 422, "invalid_env"))
    for label, req, want_status, want_code in cases:
        status, body = http_json(port, "POST", "/api/upgrade", req)
        ck.ok(f"S7 {label} → {want_status} {want_code}",
              status == want_status and isinstance(body, dict) and body.get("code") == want_code, f"{status} {body}")
    for label, raw in (("畸形 JSON", b"{not json"), ("JSON 数组", b'["not", "an", "object"]')):
        status, body = http_json(port, "POST", "/api/upgrade", raw=raw)
        ck.ok(f"S7 请求体是{label} → 422 invalid_request",
              status == 422 and isinstance(body, dict) and body.get("code") == "invalid_request", f"{status} {body}")
    status, body = http_json(port, "POST", "/api/upgrade", {
        "version": f"{HIGH}.0.6", "path": staged_good, "sha256": "0" * 64})
    ck.ok("S7 sha256 不符 → 422 sha256_mismatch",
          status == 422 and isinstance(body, dict) and body.get("code") == "sha256_mismatch", f"{status} {body}")
    status, body = http_json(port, "POST", "/api/upgrade", {"version": cur_num, "path": staged_good, "sha256": good_hash})
    ck.ok("S7 目标等于当前版本 → 200 already_current (空操作)",
          status == 200 and isinstance(body, dict) and body.get("result") == "already_current", f"{status} {body}")
    status, body = http_json(port, "GET", "/api/upgrade")
    ck.ok("S7 校验失败不留切换标记", isinstance(body, dict) and body.get("pending") is None
          and (ctx.read(".ready") or {}).get("pid") is not None, f"pending={body.get('pending') if isinstance(body, dict) else body}")

    # S8 管理器被强杀 → 子进程的去向有两种, 都是正确的: Windows 上 Node 的 spawn 会把子进程放进
    # kill-on-close 的 Job Object, 管理器一死子进程随之结束 (无孤儿); 其余情况子进程成孤儿,
    # 由下一任管理器识别并清理。两种情况下都必须重新拉起一个新的子进程。
    orphan = (ctx.read(".ready") or {}).get("pid")
    ctx.procs[-1].kill()
    ctx.procs[-1].wait(timeout=10)
    orphan_alive = pid_alive(orphan)
    print(f"  [INFO] 管理器被强杀后子进程{'仍在 (孤儿, 待清理)' if orphan_alive else '已随之结束 (无孤儿)'} — pid={orphan}")
    ctx.start()
    pid8 = ctx.ready_pid(not_in=(orphan,))
    ck.ok("S8 新管理器重新拉起子进程, 旧子进程不复存在", pid8 and pid8 != orphan and not pid_alive(orphan),
          f"旧 {orphan} → 新 {pid8}")
    ck.ok("S8 孤儿场景下残留子进程已被清理" if orphan_alive else "S8 (本端无孤儿场景, 清理路径由其余端覆盖)",
          not pid_alive(orphan), f"pid={orphan}")
    if not pid8:
        return

    # S9 单实例
    second = ctx.start()
    try:
        code = second.wait(timeout=20)
    except subprocess.TimeoutExpired:
        second.kill()
        code = None
    ck.ok("S9 第二个管理器立即退出 (退出码 2)", code == 2, f"退出码={code}")
    ck.ok("S9 原管理器与子进程不受影响", pid_alive(pid8) and (ctx.read(".ready") or {}).get("pid") == pid8)

    ctx.stop_all(pid8)
    time.sleep(0.5)
    ck.ok("S10 收尾: 子进程已结束", not pid_alive(pid8))


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--end", required=True, choices=sorted(END_TAG))
    parser.add_argument("--source", required=True, help="启动文件 (会被复制进临时目录, 不改动原文件)")
    parser.add_argument("--exec", required=True, help='启动命令, 启动文件以 basename 形式出现, 如 "python agent.py"')
    parser.add_argument("--bad", required=True, help="坏版本载荷 (启动即退出的同类产物)")
    parser.add_argument("--node-modules", help="node 端: 仓库 js/node_modules 路径, 在临时目录内建链接供其解析依赖")
    parser.add_argument("--keep", action="store_true", help="结束后保留临时目录")
    args = parser.parse_args()
    args.source, args.bad = os.path.abspath(args.source), os.path.abspath(args.bad)
    if getattr(args, "node_modules", None):
        args.node_modules = os.path.abspath(args.node_modules)
    ctx = Ctx(args)
    if args.end in TEXT_ENDS:
        with open(args.source, "r", encoding="utf-8", newline="") as f:
            text = inject_header(args.end, f.read())      # 模拟 panel 部署定制包: 启动文件自带文件头
        with open(ctx.launch, "w", encoding="utf-8", newline="") as f:
            f.write(text)
    else:
        shutil.copyfile(args.source, ctx.launch)
    code = 0
    try:
        run_alone(ctx)
        run_data_dir(ctx)
        run_managed(ctx)
    finally:
        ctx.stop_all()
        if ctx.link:
            # 无论成败都先摘掉链接 (Windows junction): 留在临时目录里的话, 事后清理临时目录的工具
            # 一旦顺着链接走进去, 删掉的就是仓库里真实的 node_modules
            if os.name == "nt":
                os.rmdir(ctx.link)          # junction: 只摘链接本身
            else:
                os.unlink(ctx.link)
        ctx.log.close()
        failed = ctx.check.failed()
        total = len(ctx.check.results)
        print(f"== {args.end}: {total - len(failed)}/{total} 通过 ==", flush=True)
        if failed:
            print(f"   日志: {os.path.join(ctx.tmp, 'process.log')}")
            code = 1
        elif not args.keep:
            shutil.rmtree(ctx.tmp, ignore_errors=True)
    return code


if __name__ == "__main__":
    sys.exit(main())
