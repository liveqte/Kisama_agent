#!/usr/bin/env python3
"""GitHub Actions e2e 作业执行器 —— .github/workflows/agent-e2e.yml 的每个矩阵作业只调本脚本。

测试工具与被测 agent 在同一台 runner 上运行 (ubuntu / windows 宿主, 或 docker 容器内的非 root
Linux), 本机不参与; 按端 × 操作系统 × 运行形态自适应, 仅依赖标准库, 一份实现三种形态。

用法 (仓库根目录):
  python tests/online/matrix_job.py all  --end py                   # deps → unit → e2e → probe → func
  python tests/online/matrix_job.py func --end java --tunnel-scope all

阶段:
  deps   依赖安装 (pip / npm / 技能 zip 解压);  unit  各端单测;  e2e  管理器 e2e (tests/manager/e2e_manager.py);
  probe  容器形态探针 (仅 KISAMA_E2E_RUNTIME=container);  func  全接口验收 (tools/verify_all.py)

环境变量:
  KISAMA_E2E_RUNTIME       host (缺省) | container —— container 时追加容器探针, 并跳过 pip (镜像构建期已装)
  KISAMA_E2E_TUNNEL_SCOPE  隧道全量场景范围, 等价 --tunnel-scope (缺省 host)
  KISAMA_E2E_KEEP          =1 时核心全过也保留 verify_all 运行目录

隧道全量 (--kmode-full: verify_all 场景 2/3/5/6/7, 真实 trycloudflare 注册 + shz.al 上报) 的结果与核心
用例分开判读: 核心失败 → 退出 1 (阻断); 仅隧道失败 → 命中限流日志特征记 RATE_LIMITED, 否则 TUNNEL_FAIL,
advisory 期退出 0 并发 ::warning:: (稳定后加 --tunnel-blocking 改阻断)。

退出码: 0 通过 / 1 核心失败 / 2 用法错误。结果落 tests/online/results/<端>-<os>-<形态>.json 与同名 summary-*.md
(工作流末步把 summary 拼进 $GITHUB_STEP_SUMMARY)。
"""
import argparse
import glob
import json
import os
import platform
import re
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.request
import zipfile
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]
# 本进程自身先切到 UTF-8 输出: Windows runner 的控制台编码是 cp1252, 打印中文阶段名会 UnicodeEncodeError
# (base_env 的 PYTHONUTF8 只管子进程)。子进程编码沿用 errors="replace", 不因个别字符中断。
for _stream in (sys.stdout, sys.stderr):
    if hasattr(_stream, "reconfigure"):
        _stream.reconfigure(encoding="utf-8", errors="replace")
os.environ.setdefault("PYTHONUTF8", "1")
os.environ.setdefault("PYTHONIOENCODING", "utf-8")
ONLINE_DIR = REPO_ROOT / "tests" / "online"
RESULTS_DIR = ONLINE_DIR / "results"
E2E_MANAGER = REPO_ROOT / "tests" / "manager" / "e2e_manager.py"
VERIFY_ALL = REPO_ROOT / "tools" / "verify_all.py"
PY = sys.executable
IS_WIN = os.name == "nt"
RUNTIME = os.environ.get("KISAMA_E2E_RUNTIME", "host")
OS_TAG = "windows" if IS_WIN else "linux"
EXE = ".exe" if IS_WIN else ""

VERIFY_NAME = {"py": "python", "js": "nodejs", "go": "go", "java": "java", "java11": "java11"}
ENDS = tuple(VERIFY_NAME)
KMODE_ENDS = ("py", "js", "java", "java11")     # go 未实现 KMODE (verify_all 自动跳过)
# tests/py 里 POSIX-only 的终端 WS 原型用例 (termios/pty): Windows 既有环境限制, 与任务手册 2.2 一致
POSIX_ONLY_PY_TESTS = ("test_ws.py", "test_ws_client.py", "test_ws_client_noise.py", "test_ws_noise.py")
# tests/js 里不自退出的原型脚本 (app.listen 常驻供手工演示/抓包, 无退出路径), 不能当单测跑: 仅记录跳过
JS_UNIT_EXCLUDE = {"test_ws_noise.js": "原型服务 (app.listen 常驻, 无退出路径; 首跑实证 900s 不退出)"}
# tests/manager/e2e_manager.py 同款固定测试公钥 (非机密): DEBUG 模式免签名, 但各端启动仍要求公钥可解析
TEST_ECDSA_PUBKEY = "AxLjwYMr0CZ1W5HkfakURXdgpUVqbgJUirB4ZkRZu7k3"
TEST_ECIES_PUBKEY = "AkzSFrPA272c3/mnqbiG8lyIGeyZ0SUddNf6kyrguP2v"
# 容器形态 (非 root、无 systemd) 下不应出现的特权标记
PRIVILEGED_MARKS = {"root", "systemd", "fuse", "netadmin", "pterodactyl"}
# baseinfo.os 里可判定为 Linux 系的内核名 / 发行版名片段
LINUX_OS_HINTS = ("linux", "debian", "ubuntu", "alpine", "centos", "fedora", "rocky", "alma", "amzn",
                  "arch", "suse", "nixos", "busybox", "raspbian", "linuxmint", "oracle", "photon", "deepin", "openwrt")
# trycloudflare 按 IP 限流的日志特征 (HTTP 429 / code 1015 / code 10000 / too many requests)
RATE_LIMIT_RE = re.compile(r"(?i)\b429\b|\b1015\b|code[\"' :=]+10000|too\s+many\s+requests|rate[\s_-]?limit")

# 跨阶段共享的状态 (verify_all 运行目录等), 失败时也进结果 JSON 供工作流上传产物
STATE = {}


class StageFail(Exception):
    """核心失败 (阻断); info 携带阶段性数据 (计数 / 运行目录等), 失败时也进结果 JSON"""

    def __init__(self, msg, info=None):
        super().__init__(msg)
        self.info = info or {}


class TunnelAdvisory(Exception):
    """仅隧道场景失败, advisory 期不阻断; info 同 StageFail"""

    def __init__(self, msg, info=None):
        super().__init__(msg)
        self.info = info or {}


class CmdError(StageFail):
    """外部命令失败 / 超时"""


def log(msg=""):
    print(msg, flush=True)


def base_env() -> dict:
    env = os.environ.copy()
    env.setdefault("PYTHONUTF8", "1")
    env.setdefault("PYTHONIOENCODING", "utf-8")
    env["PYTHONDONTWRITEBYTECODE"] = "1"
    env.setdefault("npm_config_update_notifier", "false")
    env.setdefault("npm_config_fund", "false")
    env.setdefault("npm_config_audit", "false")
    return env


def ensure_openssl_on_path():
    """Windows runner 的 PowerShell 环境里 openssl 不在 PATH: tools/generate_keys.py 的 PKCS#8 转换
    依赖 openssl 命令, 前置 Git for Windows 自带的 usr/bin"""
    if not IS_WIN or shutil.which("openssl"):
        return
    for cand in (Path(r"C:\Program Files\Git\usr\bin"), Path(r"C:\Program Files (x86)\Git\usr\bin")):
        if (cand / "openssl.exe").exists():
            os.environ["PATH"] = str(cand) + os.pathsep + os.environ.get("PATH", "")
            log(f"openssl: 已前置 {cand}")
            return


def use_long_name_temp_on_windows():
    """GitHub Windows runner 的系统临时目录是 8.3 短名路径 (C:\\Users\\RUNNER~1\\...), Python 的
    Path.resolve() / realpath 对含短名的路径会返回 \\\\?\\ 前缀形式, tests/py/test_file_api.py 的路径
    断言因此不等 (首跑实证; 本机用户名目录是长名, 从未遇到)。RUNNER_TEMP (D:\\a\\_temp) 无短名,
    Windows 上把子进程与自身的临时目录都指过去。"""
    runner_temp = os.environ.get("RUNNER_TEMP")
    if not IS_WIN or not runner_temp or not Path(runner_temp).is_dir():
        return
    for key in ("TMPDIR", "TEMP", "TMP"):
        os.environ[key] = runner_temp
    tempfile.tempdir = None            # 让 tempfile.gettempdir() 重新探测
    log(f"temp: 临时目录改用 {runner_temp}")


def run(cmd, cwd=None, env=None, timeout=1800, check=True, capture=False):
    cmd = [str(c) for c in cmd]
    printable = " ".join(cmd)
    log(f"$ {printable}")
    t0 = time.time()
    try:
        proc = subprocess.run(cmd, cwd=str(cwd) if cwd else None, env=env, timeout=timeout,
                              stdout=subprocess.PIPE if capture else None,
                              stderr=subprocess.STDOUT if capture else None,
                              text=True, encoding="utf-8", errors="replace")
    except subprocess.TimeoutExpired:
        raise CmdError(f"{timeout}s 超时: {printable}")
    except FileNotFoundError as exc:
        raise CmdError(f"找不到可执行文件: {exc}")
    log(f"  (退出码 {proc.returncode}, {time.time() - t0:.0f}s)")
    if check and proc.returncode != 0:
        raise CmdError(f"退出码 {proc.returncode}: {printable}")
    return proc


def tail(text, n=60):
    lines = [ln for ln in (text or "").splitlines() if ln.strip()]
    return "\n".join(lines[-n:])


def free_port() -> int:
    import socket
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def kill_tree(proc):
    if proc is None or proc.poll() is not None:
        return
    if IS_WIN:
        subprocess.run(["taskkill", "/PID", str(proc.pid), "/T", "/F"], capture_output=True)
    else:
        proc.terminate()
        try:
            proc.wait(timeout=15)
        except subprocess.TimeoutExpired:
            proc.kill()
            proc.wait(timeout=15)


def resolve_maven() -> str:
    found = shutil.which("mvn")
    if not found:
        raise CmdError("未找到 mvn (Windows 下为 mvn.cmd): 宿主作业需 setup-java, 容器用 maven 基础镜像")
    return found


# ============================================================================
# 阶段: deps
# ============================================================================
def extract_skill_zip():
    """tests/py/test_skill_*.py 从 <仓库>/kisama-skill/scripts 导入 kisama_control; 该目录不入库,
    干净 checkout 上从仓根已跟踪的 kisama-skill.zip (扁平布局: scripts/ docs/ SKILL.md) 解压还原"""
    target = REPO_ROOT / "kisama-skill"
    if (target / "scripts" / "kisama_control.py").exists():
        log("kisama-skill/scripts 已存在, 跳过解压")
        return
    zpath = REPO_ROOT / "kisama-skill.zip"
    if not zpath.exists():
        raise StageFail("kisama-skill.zip 缺失: tests/py/test_skill_*.py 依赖其中的 scripts/kisama_control.py")
    target.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(zpath) as zf:
        zf.extractall(target)
    log(f"已解压 {zpath.name} → {target}")


def stage_deps(end, work, artifacts):
    if RUNTIME == "container":
        log("容器镜像构建期已把 py/requirements.txt 与 requirements-ci.txt 装进 /opt/venv, 跳过 pip")
    else:
        # 控制端 (control.py / generate_keys.py) 依赖与 py 端运行依赖同在 py/requirements.txt, 各端统一安装
        run([PY, "-m", "pip", "install", "-q", "-r", "py/requirements.txt",
             "-r", "tests/online/requirements-ci.txt"], timeout=1500)
    if end == "py":
        extract_skill_zip()
    if end == "js":
        # Windows 上 npm 是 npm.cmd, subprocess 不经 shell 时按 PATHEXT 解析不到 "npm" (首跑实证 WinError 2)
        npm = shutil.which("npm") or shutil.which("npm.cmd")
        if not npm:
            raise CmdError("未找到 npm: 宿主作业需 setup-node, 容器用 node 基础镜像")
        install = [npm, "install", "--no-package-lock", "--no-audit", "--no-fund"]
        run(install, cwd=REPO_ROOT / "js", timeout=1200)
        run(install, cwd=REPO_ROOT / "tests" / "js", timeout=1200)   # 原型用例 (node-pty / express-ws) 的依赖
    return {}


# ============================================================================
# 阶段: unit
# ============================================================================
def stage_unit(end, work, artifacts):
    env = base_env()
    if end == "py":
        cmd = [PY, "-m", "pytest", "tests/py", "-q", "-p", "no:cacheprovider"]
        if IS_WIN:
            for name in POSIX_ONLY_PY_TESTS:
                cmd += ["--ignore", f"tests/py/{name}"]
        run(cmd, env=env, timeout=2700)
        return {"detail": "pytest tests/py" + (" (Windows: 排除 4 个 POSIX-only 文件)" if IS_WIN else " (全量)")}
    if end == "js":
        env["NODE_PATH"] = str(REPO_ROOT / "js" / "node_modules")
        files = sorted(glob.glob(str(REPO_ROOT / "tests" / "js" / "test_*.js")))
        failed = []
        for path in files:
            reason = JS_UNIT_EXCLUDE.get(Path(path).name)
            if reason:
                log(f"  {Path(path).name}: ⏭ 跳过 — {reason}")
                continue
            proc = run(["node", path], env=env, timeout=900, check=False, capture=True)
            out = proc.stdout or ""
            last = [ln for ln in out.splitlines() if ln.strip()]
            log(f"  {Path(path).name}: {last[-1] if last else '(无输出)'}")
            if proc.returncode != 0:
                failed.append(Path(path).name)
                log(tail(out, 80))
        if failed:
            raise StageFail(f"js 单测失败 {len(failed)}/{len(files)}: {', '.join(failed)}")
        return {"detail": f"{len(files)} 个测试文件全部通过"}
    if end == "go":
        run(["go", "vet", "./..."], cwd=REPO_ROOT / "go", env=env, timeout=900)
        proc = run(["go", "test", "-count=1", "./..."], cwd=REPO_ROOT / "go", env=env,
                   timeout=2700, check=False, capture=True)
        if proc.returncode != 0:
            out = proc.stdout or ""
            fail_lines = [line for line in out.splitlines() if line.startswith("--- FAIL")]
            only_pty = bool(fail_lines) and all("TestWindowsTerminal" in line for line in fail_lines)
            # Windows ConPTY 用例 (TestWindowsTerminal*) 在负载 / PowerShell 冷启动下等 "PTYOK" 超时是已知抖动
            # (手册 2.2 与 0.7.4 发布记录: 空闲单独重跑通过): 仅这类失败时把 handlers 包单独重跑一次
            if IS_WIN and only_pty:
                log("  ⚠ go test 仅 TestWindowsTerminal* 失败 (ConPTY 抖动), 单独重跑 handlers 包一次")
                log(tail(out, 30))
                retry = run(["go", "test", "-count=1", "./handlers"], cwd=REPO_ROOT / "go", env=env,
                             timeout=1200, check=False, capture=True)
                if retry.returncode == 0:
                    log("  ✅ handlers 重跑通过")
                    return {"detail": "go vet + go test ./... (TestWindowsTerminal* 首跑超时, handlers 单独重跑通过)"}
                out = (out or "") + "\n--- 重跑 handlers 仍失败 ---\n" + (retry.stdout or "")
            log(tail(out, 60))
            raise StageFail("go test ./... 失败 (输出尾部见上)")
        return {"detail": "go vet + go test ./..."}
    return {"skip": True, "detail": "该端无单测, 由 e2e 与 func 覆盖"}


# ============================================================================
# 阶段: e2e (管理器协议, 五端共用驱动)
# ============================================================================
def build_go_agent(work: Path) -> Path:
    exe = work / f"agent{EXE}"
    env = base_env()
    env["CGO_ENABLED"] = "0"      # 与 CI 发布二进制同口径 (go/build.sh 的静态构建)
    run(["go", "build", "-trimpath", "-buildvcs=false", "-ldflags=-s -w", "-o", exe, "."],
        cwd=REPO_ROOT / "go", env=env, timeout=900)
    return exe


def build_go_bad(work: Path) -> Path:
    bad = work / f"bad{EXE}"
    run(["go", "build", "-o", bad, "."], cwd=ONLINE_DIR / "badpayload", timeout=600)
    return bad


def build_jar(sub: str) -> Path:
    run([resolve_maven(), "-q", "-f", REPO_ROOT / sub / "pom.xml", "package",
         "-DskipTests", "-Dproguard.skip=true"], timeout=1500)
    jars = glob.glob(str(REPO_ROOT / sub / "target" / "*jar-with-dependencies.jar"))
    if not jars:
        raise CmdError(f"mvn package 后未找到 {sub}/target/*jar-with-dependencies.jar")
    return Path(jars[0])


def build_bad_jar(work: Path) -> Path:
    cls = work / "badcls"
    cls.mkdir(exist_ok=True)
    # javac 在 Windows 上默认按 cp1252 读源码, 带中文注释的 Bad.java 会报 unmappable character (首跑实证)
    run(["javac", "-encoding", "UTF-8", "-d", cls, ONLINE_DIR / "badpayload" / "Bad.java"], timeout=300)
    bad = work / "bad.jar"
    run(["jar", "cfe", bad, "Bad", "-C", cls, "Bad.class"], timeout=300)
    return bad


def stage_e2e(end, work, artifacts):
    before = e2e_temp_dirs()                  # 本轮新建的 e2e_manager 目录 (带 --keep) 结束后由此收日志并删除
    bad = work / ("bad.py" if end == "py" else "bad.js")
    if end == "py":
        bad.write_text("import sys\nsys.exit(3)\n", encoding="utf-8")
        cmd = [PY, E2E_MANAGER, "--end", "python", "--source", "py/agent.py",
               "--exec", "python agent.py", "--bad", bad, "--keep"]
    elif end == "js":
        bad.write_text("process.exit(3);\n", encoding="utf-8")
        cmd = [PY, E2E_MANAGER, "--end", "node", "--source", "js/agent.js",
               "--exec", "node agent.js", "--bad", bad, "--node-modules", "js/node_modules", "--keep"]
    elif end == "go":
        artifacts["go_exe"] = build_go_agent(work)
        cmd = [PY, E2E_MANAGER, "--end", "go", "--source", artifacts["go_exe"],
               "--exec", f"agent{EXE}", "--bad", build_go_bad(work), "--keep"]
    else:
        sub = "java" if end == "java" else "java11"
        artifacts["jar"] = build_jar(sub)
        # e2e_manager 只把 --exec 里等于 --source 文件名 (basename) 的那个 token 换成临时目录里的绝对路径,
        # 所以这里必须写 jar 的真实文件名, 不能写别名 agent.jar (首跑实证: java -jar agent.jar 找不到文件即退)
        cmd = [PY, E2E_MANAGER, "--end", end, "--source", artifacts["jar"],
               "--exec", f"java -jar {Path(artifacts['jar']).name}", "--bad", build_bad_jar(work), "--keep"]
    try:
        run(cmd, env=base_env(), timeout=2700)
    except CmdError:
        collect_e2e_logs(end, before)
        raise
    collect_e2e_logs(end, before)
    return {"detail": "tests/manager/e2e_manager.py"}


def e2e_temp_dirs() -> set:
    """e2e_manager (带 --keep) 留在系统临时目录的 kisama-mgr-e2e-* 目录集合"""
    tmp = Path(tempfile.gettempdir())
    return {p for p in tmp.glob("kisama-mgr-e2e-*") if p.is_dir()} if tmp.exists() else set()


def collect_e2e_logs(end, before: set):
    """e2e 失败时把本轮新建的 e2e_manager 目录里的日志收进 results (载荷副本不收, 随后整目录删除)"""
    for path in sorted(e2e_temp_dirs() - before):
        logs = sorted(path.glob("*.log"))
        if logs:
            dest = RESULTS_DIR / "e2e-logs" / end
            dest.mkdir(parents=True, exist_ok=True)
            for log in logs:
                shutil.copy(log, dest / f"{path.name}-{log.name}")
        shutil.rmtree(path, ignore_errors=True)


# ============================================================================
# 阶段: probe (容器形态: 非 root / 无 systemd / 无 fuse)
# ============================================================================
def wait_baseinfo(port: int, timeout: float):
    deadline = time.time() + timeout
    url = f"http://127.0.0.1:{port}/api/baseinfo"
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=10) as resp:
                return json.loads(resp.read().decode("utf-8", errors="replace"))
        except Exception:
            time.sleep(1.0)
    return None


def stage_probe(end, work, artifacts):
    if RUNTIME != "container" or IS_WIN:
        return {"skip": True, "detail": "仅容器形态执行"}
    if os.geteuid() == 0:
        raise StageFail("容器内以 root 运行, 探针前提 (非 root) 不成立: 检查 docker run --user")
    built = artifacts.get("go_exe" if end == "go" else "jar")
    if end == "py":
        cmd = [PY, REPO_ROOT / "py" / "agent.py"]
    elif end == "js":
        cmd = ["node", REPO_ROOT / "js" / "agent.js"]
    elif built and Path(built).exists():
        cmd = [built] if end == "go" else ["java", "-jar", built]
    else:
        raise StageFail("探针依赖 e2e 阶段的构建产物 (go 二进制 / jar), 请经 all 执行或先跑 e2e")
    port = free_port()
    probe_dir = work / "probe"
    (probe_dir / "files").mkdir(parents=True, exist_ok=True)
    env = base_env()
    env.update({"DEBUG": "true", "HOST": "127.0.0.1", "KPORT": str(port), "PORT": str(port),
                "ECDSA_PUBKEY": TEST_ECDSA_PUBKEY, "ECIES_PUBKEY": TEST_ECIES_PUBKEY,
                "FILE_ROOT": str(probe_dir / "files"), "KSTORE": "off", "LOG_LEVEL": "3"})
    for key in ("KISAMA_MANAGED", "KISAMA_HOME", "SERVER_PORT"):    # 管理器注入项不得手设
        env.pop(key, None)
    logf = open(probe_dir / "agent.log", "w", encoding="utf-8", errors="replace")
    proc = subprocess.Popen([str(c) for c in cmd] + ["--alone"], cwd=str(probe_dir), env=env,
                            stdin=subprocess.DEVNULL, stdout=logf, stderr=subprocess.STDOUT)
    try:
        data = wait_baseinfo(port, 150)
    finally:
        kill_tree(proc)
        logf.close()
    if not isinstance(data, dict):
        shutil.copy(probe_dir / "agent.log", RESULTS_DIR / f"probe-{end}-{OS_TAG}-{RUNTIME}.log")
        raise StageFail("容器探针: 被测端未在 150s 内就绪, 日志已存 results/probe-*.log")
    marks = data.get("marks") if isinstance(data.get("marks"), list) else []
    os_name = str(data.get("os") or "")
    # 各端 baseinfo.os 口径不同: py 报 "Linux …" 内核名, go/java 在容器里报发行版名 ("debian 12.15" /
    # "Ubuntu 24.04.5 LTS", 首跑实证)——两者都说明是 Linux 系, 按"内核名或发行版名"判定
    os_lower = os_name.lower()
    looks_linux = any(hint in os_lower for hint in LINUX_OS_HINTS)
    bad_marks = sorted(set(str(m) for m in marks) & PRIVILEGED_MARKS)
    checks = [
        ("进程 uid 非 root", True, f"uid={os.geteuid()}"),
        ("baseinfo.os 为 Linux 系 (内核名或发行版名)", looks_linux, os_name),
        ("baseinfo.marks 无特权标记", not bad_marks, f"marks={marks}" + (f" 不应含 {bad_marks}" if bad_marks else "")),
    ]
    for title, ok, detail in checks:
        log(f"  [{'PASS' if ok else 'FAIL'}] {title} — {detail}")
    STATE["probe"] = {"uid": os.geteuid(), "os": os_name, "marks": marks, "version": data.get("version")}
    failed = [t for t, ok, _ in checks if not ok]
    if failed:
        raise StageFail(f"容器探针断言未全过: {', '.join(failed)}")
    return {"detail": f"uid={os.geteuid()} os={os_name[:40]!r} marks={marks}"}


# ============================================================================
# 阶段: func (tools/verify_all.py 全接口验收; 隧道全量按 scope 追加)
# ============================================================================
def classify_verify(result: dict):
    """返回 (核心失败, 隧道失败): control.py 套件 / MCP / 持久化 / 各场景与 KMODE 离线场景 (1/4)
    任一失败属核心; 只有依赖外网的 KMODE 场景 (2/3/5/6/7) 失败算隧道"""
    core_failed = result.get("status") in ("BUILD_FAIL", "START_FAIL", "TEST_ERROR", "TIMEOUT", "ERROR")
    if result.get("passed") is None:
        core_failed = True                      # control.py 套件没跑出汇总行
    for key in ("failed", "mcp_failed", "store_failed", "tempkey_failed", "c4_failed", "dlenc_failed", "proxy_failed"):
        count = result.get(key)
        if isinstance(count, int) and count > 0:
            core_failed = True
    net_failed = result.get("kmode_net_failed") or 0
    if (result.get("kmode_failed") or 0) - net_failed > 0:
        core_failed = True                      # KMODE 离线场景 (1/4) 失败属核心
    return core_failed, net_failed > 0


def scan_rate_limited(run_root: str) -> list:
    hits = []
    root = Path(run_root)
    if not run_root or not root.exists():
        return hits
    for path in sorted(root.rglob("*.log")):
        try:
            if path.stat().st_size > 8 * 1024 * 1024:
                continue
            text = path.read_text(encoding="utf-8", errors="replace")
        except OSError:
            continue
        for line in text.splitlines():
            if RATE_LIMIT_RE.search(line):
                hits.append(f"{path.name}: {line.strip()[:160]}")
                break
    return hits


def stage_func(end, work, artifacts, tunnel_scope, tunnel_blocking):
    results_json = work / "verify_result.json"
    full = end in KMODE_ENDS and (tunnel_scope == "all" or (tunnel_scope == "host" and RUNTIME == "host"))
    cmd = [PY, VERIFY_ALL, VERIFY_NAME[end], "--keep", "--json", results_json]
    if full:
        cmd.append("--kmode-full")
    env = base_env()
    if end in ("java", "java11") and artifacts.get("jar") and Path(artifacts["jar"]).exists():
        env["KISAMA_PREBUILT"] = "1"             # e2e 阶段已构建 fat jar, 不再重复 mvn package
    try:
        run(cmd, env=env, timeout=5400, check=False)
    except CmdError as exc:
        raise StageFail(f"verify_all 未能完成: {exc}")
    try:
        payload = json.loads(results_json.read_text(encoding="utf-8"))
    except (OSError, ValueError) as exc:
        raise StageFail(f"verify_all 未产出结果 JSON ({exc})")
    result = (payload.get("results") or [{}])[0]
    run_root = payload.get("run_root") or ""
    STATE["run_root"] = run_root
    info = {"kmode_full": full, "run_root": run_root,
            "counts": {k: result.get(k) for k in ("status", "passed", "failed", "kmode_total", "kmode_failed",
                                                   "kmode_net_total", "kmode_net_failed", "mcp_failed",
                                                   "store_failed", "tempkey_failed", "c4_failed",
                                                   "dlenc_failed", "proxy_failed")}}
    core_failed, tunnel_failed = classify_verify(result)
    net_total, net_failed = result.get("kmode_net_total") or 0, result.get("kmode_net_failed") or 0
    info["detail"] = (f"control.py 通过 {result.get('passed')} / 失败 {result.get('failed')}"
                      + (f"; KMODE 外网场景 {net_total - net_failed}/{net_total}" if net_total else ""))
    if core_failed:
        raise StageFail(f"核心用例失败: status={result.get('status')} {str(result.get('detail', ''))[:300]}"
                        f" (运行目录 {run_root})", info)
    if tunnel_failed:
        hits = scan_rate_limited(run_root)
        kind = "RATE_LIMITED" if hits else "TUNNEL_FAIL"
        info["tunnel"] = kind
        info["rate_limit_evidence"] = hits[:5]
        msg = (f"隧道场景 {net_failed}/{net_total} 失败 → {kind}: "
               f"{str(result.get('detail', ''))[:300]}")
        if tunnel_blocking:
            raise StageFail(msg, info)
        raise TunnelAdvisory(msg, info)
    if run_root and Path(run_root).exists() and os.environ.get("KISAMA_E2E_KEEP") != "1":
        shutil.rmtree(run_root, ignore_errors=True)    # 核心全过才清理; 失败目录留给工作流上传
    return info


STAGES = {"deps": stage_deps, "unit": stage_unit, "e2e": stage_e2e, "probe": stage_probe, "func": stage_func}


# ============================================================================
# 结果落盘
# ============================================================================
def md_escape(text) -> str:
    return str(text).replace("|", "\\|").replace("\n", " ")


def write_results(end, stages, verdict):
    RESULTS_DIR.mkdir(parents=True, exist_ok=True)
    name = f"{end}-{OS_TAG}-{RUNTIME}"
    icon = {"PASS": "✅", "FAIL": "❌", "WARN": "⚠️", "SKIP": "⏭️"}
    payload = {"end": end, "os": OS_TAG, "runtime": RUNTIME, "verdict": verdict,
               "python": platform.python_version(), "platform": platform.platform(),
               "stages": stages, "state": STATE}
    (RESULTS_DIR / f"{name}.json").write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    lines = [f"### {end} @ {OS_TAG} ({RUNTIME}) — {icon.get(verdict, '')} {verdict}", "",
             "| 阶段 | 结果 | 耗时 | 说明 |", "| --- | --- | --- | --- |"]
    for s in stages:
        detail = s.get("detail") or ""
        if s.get("tunnel"):
            detail = f"隧道 → {s['tunnel']}; {detail}"
        lines.append(f"| {s['name']} | {icon.get(s['status'], '')} {s['status']} | {s.get('seconds', 0):.0f}s | {md_escape(detail)[:240]} |")
    if STATE.get("run_root") and Path(STATE["run_root"]).exists():   # 核心全过时已清理, 不再列路径
        lines += ["", f"verify_all 运行目录: `{STATE['run_root']}`"]
    (RESULTS_DIR / f"summary-{name}.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    return name


def main():
    ensure_openssl_on_path()
    use_long_name_temp_on_windows()
    parser = argparse.ArgumentParser(description="GitHub Actions e2e 单作业执行器 (见文件头)")
    parser.add_argument("stage", choices=["deps", "unit", "e2e", "probe", "func", "all"])
    parser.add_argument("--end", required=True, choices=ENDS)
    parser.add_argument("--tunnel-scope", choices=["off", "host", "all"],
                        default=os.environ.get("KISAMA_E2E_TUNNEL_SCOPE") or "host",
                        help="隧道全量场景: off 不跑 / host 仅宿主作业 (缺省) / all 含容器作业")
    parser.add_argument("--tunnel-blocking", action="store_true", help="隧道场景失败也阻断 (缺省 advisory)")
    args = parser.parse_args()

    os.chdir(REPO_ROOT)
    home = os.environ.get("HOME")
    if home:   # 容器形态以非 root 跑且 HOME=/tmp/home 由 docker run 指定, 目录需自建 (go / npm 缓存都落在这)
        try:
            os.makedirs(home, exist_ok=True)
        except OSError:
            pass
    log(f"== Kisama e2e: {args.end} @ {OS_TAG} ({RUNTIME}) | python {platform.python_version()} | "
        f"tunnel_scope={args.tunnel_scope}{' (blocking)' if args.tunnel_blocking else ''}")
    work = Path(tempfile.mkdtemp(prefix="kisama_e2e_"))
    artifacts = {}
    stages, advisory, core_failed = [], [], False
    order = ["deps", "unit", "e2e", "probe", "func"] if args.stage == "all" else [args.stage]

    for name in order:
        log(f"\n── 阶段 {name} ──")
        t0 = time.time()
        record = {"name": name, "status": "PASS", "detail": ""}
        try:
            if name == "func":
                info = stage_func(args.end, work, artifacts, args.tunnel_scope, args.tunnel_blocking) or {}
            else:
                info = STAGES[name](args.end, work, artifacts) or {}
            if info.get("skip"):
                record["status"] = "SKIP"
            record.update({k: v for k, v in info.items() if k != "skip"})
        except TunnelAdvisory as exc:
            record.update({k: v for k, v in exc.info.items() if k != "detail"})
            record["status"], record["detail"] = "WARN", str(exc)
            advisory.append(str(exc))
            log(f"::warning:: [{args.end}@{OS_TAG}/{RUNTIME}] {exc}")
        except StageFail as exc:
            record.update({k: v for k, v in exc.info.items() if k != "detail"})
            record["status"], record["detail"] = "FAIL", str(exc)
            core_failed = True
            log(f"::error:: [{args.end}@{OS_TAG}/{RUNTIME}] {exc}")
            if name == "deps":
                break
        record["seconds"] = round(time.time() - t0, 1)
        stages.append(record)

    verdict = "FAIL" if core_failed else ("WARN" if advisory else "PASS")
    name = write_results(args.end, stages, verdict)
    log(f"\n== 结果 {verdict}: {args.end} @ {OS_TAG} ({RUNTIME}) → tests/online/results/{name}.json")
    if verdict != "PASS" or os.environ.get("KISAMA_E2E_KEEP") == "1":
        log(f"   临时目录保留: {work}")
    else:
        shutil.rmtree(work, ignore_errors=True)
    return 1 if core_failed else 0


if __name__ == "__main__":
    sys.exit(main())
