#!/usr/bin/env python3
# ============================================================================
# 📦 依赖导入
# ============================================================================
import os
import sys
import errno
import posixpath
import json
import time
import re
import unicodedata
import base64
import hashlib
import hmac
import secrets
import threading
from datetime import datetime, timezone
from typing import Union,List, Dict, Any, Optional

# ============================================================================
# 🧭 管理器 · 管理器协议 v1 (0.7.3 起, docs/API.MD 十五)
# ----------------------------------------------------------------------------
# 单文件双模式: `python agent.py --alone` = 既有单进程启动 (本段只定义不执行);
# 不带 --alone = 本进程作为管理器常驻, 只做三件事 —— 看护 agent 子进程 (崩溃退避
# 重启)、健康门控的版本切换与回滚、停止时回收子进程。业务逻辑一律在子进程里,
# 子进程怎么坏都连累不到管理器。
# ⚠️ 约束: 本段只允许标准库, 必须位于一切第三方依赖导入之前; 位于 panel 文件头
#    注入行之下 (文件头紧跟 shebang, 其环境变量赋值由本进程继承给子进程)。
#    文件名 / 退出码 / 环境变量即协议, 对 go/js/java 同名实现对齐; 改动即协议变更。
# ============================================================================
import shutil
import signal
import stat
import subprocess
import tempfile
import traceback
import importlib.util

_MGR_END = "python"          # 协议文件名的端后缀 (同机多端共存时互不冲突)
_MGR_EXIT_RESTART = 80       # 子进程退出码: 请求重启
_MGR_EXIT_SWITCH = 81        # 子进程退出码: 请求切换版本 (已写 .new 与 .switch)
_MGR_READY_TIMEOUT = 120     # 秒: 拉起后多久没写 .ready 视为启动失败
_MGR_STABLE_WINDOW = 30      # 秒: 切换后新版本需就绪并存活多久才算切换成功
_MGR_STABLE_RESET = 60       # 秒: 子进程就绪并存活多久后清零崩溃计数
_MGR_BACKOFF_MAX = 60        # 秒: 崩溃重启退避上限 (1s 起倍增)
_MGR_STOP_GRACE = 10         # 秒: 停止时给子进程的退出宽限, 超时强杀

_MGR_CHILD_HOME = None       # 数据目录回退后给子进程用的 HOME (None = 不改写)
_MGR_LAST_DIR_REASON = None  # KSTORE 未设置时, 缺省数据目录 ($HOME/.tmp) 不可用的原因 (None = 可用)
_DOTENV_INJECTED_KEYS = set()  # _load_dotenv 实际填入 os.environ 的键 (管理器拉子进程时需剔除, 让子进程重读 .env)

# 文件头注入键白名单 (同 panel PERSIST_ENV_KEYS + 公钥键): 升级接口 env / 文件头提取共用
_MGR_HEADER_KEYS = ("ECDSA_PUBKEY", "ECIES_PUBKEY", "KPORT", "KMODE", "KPATH", "KNAME", "KNAME_KEY",
                    "KHUB", "KHUB_PORTS", "KHUB_GROUP", "KSTORE_KEY", "KSTORE")
# 整行形态 (panel PY_ENV_LINE_RE 同款): 整行仅由注入赋值构成, agent 体内夹杂的同名键读写不会命中
_MGR_PY_ENV_LINE_RE = re.compile(
    r'^[\t ]*(?:_os\.environ\["(?:[^"\\]|\\.)*"\]\s*=\s*"(?:[^"\\]|\\.)*"\s*;?[\t ]*)+$')
_MGR_PY_ENV_PAIR_RE = re.compile(r'_os\.environ\["((?:[^"\\]|\\.)*)"\]\s*=\s*"((?:[^"\\]|\\.)*)"\s*;?')

# ---- 运行期预检常量 (P0-1, 仅标准库; 管理器与子进程共用口径) ----
_REQUIRED_DEPENDENCIES = (
    "fastapi", "uvicorn", "starlette", "pydantic", "ecdsa",
    "cryptography", "psutil", "aiohttp", "croniter", "noise", "websockets",
)
# noise 包的发行名是 noiseprotocol, 导入名是 noise; 报错时给用户可安装的名称
_DEPENDENCY_INSTALL_NAMES = {"noise": "noiseprotocol"}
_OPTIONAL_DEPENDENCIES = ("ecies", "Crypto")   # eciespy / pycryptodome 加速, 缺失只 WARN


class _StartupError(Exception):
    """启动期可读错误 (预检失败 / 配置校验失败 / crypto 初始化失败)。
    独立进程入口转成 [FATAL] + 退出 1; 嵌入式 main(blocking=False) 原样抛出, 绝不杀宿主。"""
    pass


def _fatal_write(msg, exc=None):
    """无条件写 stderr 的结构化致命输出 (不受 LOG_LEVEL 控制; 不含密钥/请求体/认证头)"""
    try:
        text = f"[FATAL] {msg}\n"
        sys.stderr.write(text)
        if exc is not None:
            if isinstance(exc, BaseException):
                tb = exc.__traceback__
                sys.stderr.write("".join(traceback.format_exception(type(exc), exc, tb)))
            else:
                sys.stderr.write(f"{exc}\n")
        sys.stderr.flush()
    except Exception:
        pass


def _preflight_runtime(version_info=None, find_spec=None):
    """运行时与第三方依赖只读预检 (P0-1)。

    返回 {ok, version_ok, missing, optional_missing, warnings, message}。
    只读 importlib.util.find_spec, 不执行包代码、不自动安装、不修改进程状态。
    """
    if version_info is None:
        version_info = sys.version_info
    vi = tuple(int(x) for x in tuple(version_info)[:3])
    version_ok = vi >= (3, 10)
    if find_spec is None:
        find_spec = importlib.util.find_spec
    missing, optional_missing = [], []
    for name in _REQUIRED_DEPENDENCIES:
        try:
            spec = find_spec(name)
        except Exception:
            spec = None
        if spec is None:
            missing.append(_DEPENDENCY_INSTALL_NAMES.get(name, name))
    for name in _OPTIONAL_DEPENDENCIES:
        try:
            spec = find_spec(name)
        except Exception:
            spec = None
        if spec is None:
            optional_missing.append(name)
    warnings = []
    if optional_missing:
        warnings.append("可选依赖缺失 (不影响启动): " + ", ".join(optional_missing))
    ok = version_ok and not missing
    message = ""
    if not version_ok:
        message = f"Python >= 3.10 必需，当前 {vi[0]}.{vi[1]}.{vi[2]}"
    elif missing:
        message = ("缺少必需依赖: " + ", ".join(missing) +
                   "；请安装 py/requirements.txt 或 pyproject.toml 中的依赖（本程序不自动安装）")
    return {
        "ok": ok, "version_ok": version_ok, "missing": missing,
        "optional_missing": optional_missing, "warnings": warnings, "message": message,
    }


# ---- 外部命令诊断: shutil.which 一次缓存 (P1-5, 零探测子进程) ----
_EXT_CMD_CACHE = {}


def _which_cached(name):
    """外部命令存在性检查 (每进程只查一次; 调用方负责 fail-soft)"""
    if name not in _EXT_CMD_CACHE:
        try:
            _EXT_CMD_CACHE[name] = shutil.which(name)
        except Exception:
            _EXT_CMD_CACHE[name] = None
    return _EXT_CMD_CACHE[name]


_EXT_CMD_DIAGNOSTICS = (
    # (命令名, 缺失时的能力后果与提示)
    ("ps", "进程启动标识与命令行降级为空 (安装 procps / busybox 可恢复)"),
    ("netstat", "Windows 连接数统计回退到 psutil (缺失仅影响 Windows 分支)"),
    ("taskkill", "Windows 终端进程树强杀跳过 (正常退出仍生效)"),
    ("powershell.exe", "Windows 终端回退 COMSPEC / cmd.exe"),
)
_EXT_DIAG_LOGGED = False


def _ext_cmd_summary_once(log_fn=None):
    """P1-5: 启动时汇总一次缺失外部命令 (命令名 + 后果), 每进程只试一次; 不暴露 PATH/环境值"""
    global _EXT_DIAG_LOGGED
    if _EXT_DIAG_LOGGED:
        return []
    _EXT_DIAG_LOGGED = True
    missing = []
    # 仅在对应平台检查相关命令: POSIX 用 ps; Windows 用 netstat/taskkill/powershell
    checks = _EXT_CMD_DIAGNOSTICS if os.name == "nt" else _EXT_CMD_DIAGNOSTICS[:1]
    for name, consequence in checks:
        if _which_cached(name) is None:
            missing.append((name, consequence))
    if missing and log_fn is not None:
        for name, consequence in missing:
            log_fn(f"⚠️ 外部命令缺失: {name} — {consequence}")
    return missing


_MGR_LOG_DEBUG = 0
_MGR_LOG_INFO = 1
_MGR_LOG_WARN = 2
_MGR_LOG_ERROR = 3


def _mgr_log(msg, level=_MGR_LOG_INFO, self_path=None):
    """管理器日志: 按 LOG_LEVEL 阈值过滤后输出到 stderr, 前缀 [kisama-manager]。
    INFO=正常生命周期 / WARN=可继续的降级 / ERROR=启动与看护故障; 缺省阈值 3 仅输出 ERROR"""
    if level < _mgr_log_level(self_path):
        return
    print(f"[kisama-manager] {msg}", file=sys.stderr, flush=True)


def _mgr_read_text(path):
    try:
        with open(path, "r", encoding="utf-8") as f:
            return f.read()
    except OSError:
        return ""


def _mgr_extract_env_header(text):
    """提取 py 文件头部的环境变量注入行 (口径同 panel extractPersistEnvEntries: 整行形态 + 键限白名单, 首次出现优先)"""
    entries = {}
    for line in text.split("\n"):
        if not _MGR_PY_ENV_LINE_RE.match(line):
            continue
        for m in _MGR_PY_ENV_PAIR_RE.finditer(line):
            key = json.loads(f'"{m.group(1)}"')
            if key in _MGR_HEADER_KEYS and key not in entries:
                entries[key] = json.loads(f'"{m.group(2)}"')
    return entries


def _mgr_header_keys(self_path):
    """启动文件头部注入键集合 (只看前 16 KiB); 管理器启动时用来剥离自身被文件头覆写的环境变量"""
    try:
        with open(self_path, "r", encoding="utf-8", errors="replace") as f:
            return set(_mgr_extract_env_header(f.read(16 * 1024)).keys())
    except OSError:
        return set()


def _mgr_child_env_base(self_path):
    """子进程基础环境: 剔除启动文件头部注入键 —— 管理器进程启动时同样执行文件头 (_os.environ[...] = ...),
    会把同名环境变量写成文件头值; 若把这份快照固化给子进程, 之后删改文件头或改 .env 时旧值会一直压住
    子进程的重新求值, 只能重启管理器才摆脱。剔除后子进程启动时按当前文件头与当下 .env 重新求值"""
    drop = _mgr_header_keys(self_path) | _DOTENV_INJECTED_KEYS
    return {k: v for k, v in os.environ.items() if k not in drop}


def _mgr_copy_beside(src, dst):
    """把 src 复制成 dst 的同目录临时文件 (供随后 rename 覆盖 dst; 跨文件系统 EXDEV 回退用)。
    保留源权限位但不放大 (不自动加 SUID/SGID); 0600 之外的位以源文件为准。"""
    tmp = f"{dst}.{os.getpid()}.xdev.tmp"
    try:
        with open(src, "rb") as fsrc, os.fdopen(os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), "wb") as fdst:
            while True:
                block = fsrc.read(256 * 1024)
                if not block:
                    break
                fdst.write(block)
            fdst.flush()
            os.fsync(fdst.fileno())
        try:
            mode = stat.S_IMODE(os.stat(src).st_mode)
            os.chmod(tmp, mode)
        except OSError:
            pass
    except BaseException:
        _mgr_remove(tmp)
        raise
    return tmp


def _mgr_replace(src, dst):
    """rename 覆盖。Windows 上目标文件正被别的进程打开读取时 (panel 轮询状态, agent 就在读这些协议文件)
    os.replace 报 PermissionError, 属瞬时冲突: 退避重试约 1s, 用尽仍失败才抛出。
    src 与 dst 不在同一文件系统时 rename 必然 EXDEV (数据目录在 /tmp、载荷在应用卷的容器平台):
    回落为"目标目录内复制 + rename", 落位仍是原子的, 失败不留半截文件 (js copyBeside 同构);
    内层 rename 复用同一重试循环 (目标被读方占用的瞬时冲突同样要退避), 仅落位成功后才清理源文件"""
    for attempt in range(13):
        try:
            return os.replace(src, dst)
        except OSError as exc:
            if getattr(exc, "errno", None) == errno.EXDEV:
                tmp = _mgr_copy_beside(src, dst)
                try:
                    result = _mgr_replace(tmp, dst)
                except BaseException:
                    _mgr_remove(tmp)
                    raise
                _mgr_remove(src)
                return result
            if not isinstance(exc, PermissionError) or attempt == 12:
                raise
            time.sleep(min(0.025 * (attempt + 1), 0.1))


def _mgr_write_json(path, obj):
    """协议文件原子写 (同目录临时文件 + os.replace), 0600"""
    tmp = f"{path}.{os.getpid()}.tmp"
    fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "w", encoding="utf-8") as f:
        json.dump(obj, f)
    try:
        _mgr_replace(tmp, path)
    except OSError:
        _mgr_remove(tmp)
        raise


def _mgr_read_json(path):
    try:
        return json.loads(_mgr_read_text(path) or "null")
    except ValueError:
        return None


def _mgr_remove(path):
    try:
        os.remove(path)
    except OSError:
        pass


def _mgr_dotenv_value(self_path, key):
    """只读启动文件同目录 .env 的单个键 (解析口径同 _load_dotenv), 供管理器定位 KSTORE 目录"""
    try:
        with open(os.path.join(os.path.dirname(self_path), ".env"), "r", encoding="utf-8") as f:
            for raw in f:
                line = raw.strip()
                if not line or line.startswith("#"):
                    continue
                if line.startswith("export "):
                    line = line[len("export "):].lstrip()
                if "=" not in line:
                    continue
                k, _, v = line.partition("=")
                if k.strip() == key:
                    v = v.strip()
                    if len(v) >= 2 and v[0] == v[-1] and v[0] in ('"', "'"):
                        v = v[1:-1]
                    return v
    except OSError:
        pass
    return ""


def _mgr_env_value(self_path, key):
    """管理器配置取值: 真实环境变量存在即以其为准 (含空值, 此时 .env 不填补), 否则读启动文件同目录 .env"""
    if key in os.environ:
        return os.environ[key]
    return _mgr_dotenv_value(self_path, key)


def _mgr_log_level(self_path=None):
    """管理器日志阈值 (对齐 3.4 / Logger): LOG_LEVEL 显式 0~3 优先, 高位频道 11~15 按 INFO 处理,
    非法/越界回退 3 (仅 ERROR); 未设置时 DEBUG=true 接管为 0, 否则缺省 3"""
    path = self_path or __file__
    raw = _mgr_env_value(path, "LOG_LEVEL").strip()
    if raw:
        try:
            level = int(raw)
        except ValueError:
            return _MGR_LOG_ERROR
        if 0 <= level <= 3:
            return level
        if 11 <= level <= 15:
            return _MGR_LOG_INFO
        return _MGR_LOG_ERROR
    debug = _mgr_env_value(path, "DEBUG").strip().lower() == "true"
    return _MGR_LOG_DEBUG if debug else _MGR_LOG_ERROR


def _mgr_kstore_raw(self_path):
    """KSTORE 原始取值: 真实环境变量存在即以其为准 (哪怕为空, 不再读 .env), 否则读启动文件同目录 .env"""
    return (os.environ["KSTORE"] if "KSTORE" in os.environ
            else _mgr_dotenv_value(self_path, "KSTORE"))


def _mgr_dir_usable(dir_path):
    """目录可用性: 可建、是目录、属主为当前用户 (POSIX)、真实可写 (O_EXCL 探针)。返回 None 表示可用,
    否则返回原因文本 (js dirUsable 同构 —— 公共临时目录下固定名字的目录可能被他人预建或做成符号链接,
    而协议文件里有热升级载荷)"""
    try:
        os.makedirs(dir_path, exist_ok=True)
    except OSError as exc:
        return str(exc)
    try:
        st = os.stat(dir_path)
        if not stat.S_ISDIR(st.st_mode):
            return "not a directory"
        geteuid = getattr(os, "geteuid", None)
        if geteuid is not None and st.st_uid != geteuid():
            return f"owned by uid {st.st_uid}"
    except OSError as exc:
        return str(exc)
    probe = os.path.join(dir_path, f".probe-{os.getpid()}")
    try:
        fd = os.open(probe, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        os.close(fd)
        os.remove(probe)
    except OSError as exc:
        return str(exc)
    return None


def _kstore_root_dir(raw):
    """KSTORE 取值 → 数据根目录: 新语义 KSTORE 即根目录 (任务库 <root>/store.enc、管理器协议文件
    与载荷目录均在 <root> 下); 兼容旧语义 (以 store.enc 结尾的文件路径) 取所在目录, 既有部署不变"""
    path = os.path.abspath(str(raw).strip())
    if os.path.basename(path).lower() == "store.enc":
        return os.path.dirname(path)
    return path


def _mgr_data_dir_for(raw):
    """由 KSTORE 原始取值定缺省数据目录: off/0/none/false 或未设置时取 $HOME/.tmp (USERPROFILE → HOME
    → ~ 按既有优先级; 全不可用降级 cwd)。显式取值即数据根目录 (兼容旧语义 store.enc 路径取所在目录;
    口径同 TaskStore._resolve_config)"""
    raw = "" if raw is None else str(raw).strip()
    if raw and raw.lower() not in ("off", "0", "none", "false"):
        return _kstore_root_dir(raw)
    for d in (os.environ.get("USERPROFILE"), os.environ.get("HOME"), os.path.expanduser("~")):
        if d and os.path.isdir(d):
            return os.path.join(d, ".tmp")
    return os.path.join(os.getcwd(), ".tmp")


def _mgr_data_dir_candidates(raw):
    """候选链 (命名沿用既有 .tmp 口径): 缺省目录 ($HOME/.tmp) → $XDG_RUNTIME_DIR/.tmp → 系统临时目录/.tmp
    → 启动目录/.tmp (js dataDirCandidates 同构, 顺序去重)"""
    out = [_mgr_data_dir_for(raw)]
    xdg = os.environ.get("XDG_RUNTIME_DIR")
    if xdg:
        out.append(os.path.join(xdg, ".tmp"))
    try:
        tmp = tempfile.gettempdir()
    except Exception:
        tmp = ""
    if tmp:
        out.append(os.path.join(tmp, ".tmp"))
    out.append(os.path.join(os.getcwd(), ".tmp"))
    return [d for i, d in enumerate(out) if d and out.index(d) == i]


def _mgr_data_dir(self_path):
    """管理器数据目录 = KSTORE 根目录 (默认 $HOME/.tmp; 兼容旧语义 store.enc 路径取所在目录;
    口径同 TaskStore._resolve_config)。

    KSTORE 显式指定 (含 off 类之外的非空取值) → 权威, 不替用户换位置 (不可用时 _manager_main 按协议
    以退出码 2 结束并提示, 不回落候选链); 未设置 / 空值 / off 类取值 (distroless 类容器平台上 $HOME
    常常不可写) → 沿候选链以真实写探测选第一个可用目录。发生回退时记录原因并设置 _MGR_CHILD_HOME,
    供 run_child 把子进程的 HOME/USERPROFILE 指到回退目录的父目录 —— 子进程的任务库 / domain.txt /
    tempkey 状态都按 $HOME 定位, 不改写就会与协议目录分家 (js dataDir 同构)"""
    global _MGR_CHILD_HOME, _MGR_LAST_DIR_REASON
    raw = _mgr_kstore_raw(self_path).strip()
    explicit = bool(raw) and raw.lower() not in ("off", "0", "none", "false")
    primary = _mgr_data_dir_for(raw)
    if explicit:
        _MGR_CHILD_HOME = None
        return primary
    reason = None
    for cand in _mgr_data_dir_candidates(raw):
        reason = _mgr_dir_usable(cand)
        if reason is None:
            if cand != primary:
                _MGR_CHILD_HOME = os.path.dirname(cand)
                _mgr_log(f"数据目录 {primary} 不可用 ({_MGR_LAST_DIR_REASON}), 回退到 {cand} (子进程 HOME={_MGR_CHILD_HOME})", _MGR_LOG_WARN)
            else:
                _MGR_CHILD_HOME = None
            return cand
        if cand == primary:
            _MGR_LAST_DIR_REASON = reason
    _mgr_log(f"数据目录候选全部不可用, 按协议尝试缺省目录 {primary} ({reason})", _MGR_LOG_WARN)
    _MGR_CHILD_HOME = None
    return primary


def _mgr_payload_switchable(launch=None):
    """载荷可替换性预检 (P1-4, js payloadSwitchable 同构): 切换 = 把 .new 以 rename 换到启动文件上,
    需要启动目录可写; 目录带粘滞位时 (公共临时目录、平台托管的应用目录) 还要求启动文件属于当前用户。
    不可替换就在进入切换窗口之前如实报告 (控制端改走 restart), 而不是安装失败后白白重启一次。
    只读探测 + 同目录 O_EXCL 临时写探针 (创建后必清理, 不留痕迹)。返回 {switchable, switch_reason}"""
    file = launch if launch is not None else os.path.abspath(__file__)
    try:
        st = os.stat(file)
    except OSError:
        return {"switchable": False, "switch_reason": "payload_missing"}
    dir_path = os.path.dirname(file)
    try:
        dst = os.stat(dir_path)
    except OSError:
        return {"switchable": False, "switch_reason": "payload_dir_missing"}
    geteuid = getattr(os, "geteuid", None)
    if os.name != "nt" and geteuid is not None:
        # 粘滞位目录 + 文件不属于当前用户 → 内核会拒绝 rename 替换
        if (dst.st_mode & 0o1000) and st.st_uid != geteuid():
            return {"switchable": False, "switch_reason": "payload_readonly"}
    # 真实写探测: 同目录建临时文件再删 (os.access 对 root 恒真, 探测才作数; 这也正是 EXDEV 回落所需的能力)
    probe = os.path.join(dir_path, f".switch-probe-{os.getpid()}")
    try:
        fd = os.open(probe, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        os.close(fd)
        os.remove(probe)
    except OSError:
        return {"switchable": False, "switch_reason": "payload_dir_unwritable"}
    return {"switchable": True, "switch_reason": None}


def _mgr_proc_start(pid):
    """进程创建标识, 用于识别 pid 是否已被复用: Windows 取创建时间 (FILETIME), Linux 取
    boot_id+启动滴答数, 其余类 Unix 取 ps 启动时刻; 取不到返回 0"""
    pid = int(pid)
    if os.name == "nt":
        import ctypes
        from ctypes import wintypes
        k32 = ctypes.windll.kernel32
        k32.OpenProcess.restype = wintypes.HANDLE
        k32.OpenProcess.argtypes = [wintypes.DWORD, wintypes.BOOL, wintypes.DWORD]
        h = k32.OpenProcess(0x1000, False, pid)  # PROCESS_QUERY_LIMITED_INFORMATION
        if not h:
            return 0
        try:
            times = [wintypes.FILETIME() for _ in range(4)]
            if k32.GetProcessTimes(h, *(ctypes.byref(t) for t in times)):
                return (times[0].dwHighDateTime << 32) | times[0].dwLowDateTime
            return 0
        finally:
            k32.CloseHandle(h)
    try:
        with open(f"/proc/{pid}/stat", "rb") as f:
            # comm 可能含空格与括号: 从最后一个 ")" 起按空白切分, 下标 19 即第 22 字段 starttime
            fields = f.read().rpartition(b")")[2].split()
        with open("/proc/sys/kernel/random/boot_id", "rb") as f:
            boot = f.read().strip().decode("ascii", "replace")
        return f"{boot}:{int(fields[19])}"
    except (OSError, ValueError, IndexError):
        pass
    # 外部命令缺失诊断 (P1-5): 仅启动时用 shutil.which 查一次 (缓存), 不启动探测子进程;
    # 缺失时 fail-soft: 进程启动标识降级返回 0 / 命令行为空, 其它功能照常
    if _which_cached("ps") is None:
        return 0
    try:
        return subprocess.run(["ps", "-o", "lstart=", "-p", str(pid)],
                              capture_output=True, text=True, timeout=5).stdout.strip() or 0
    except Exception:
        return 0


def _mgr_cmdline(pid):
    try:
        with open(f"/proc/{pid}/cmdline", "rb") as f:
            return f.read().replace(b"\0", b" ").decode("utf-8", "replace")
    except OSError:
        pass
    if _which_cached("ps") is None:
        return ""
    try:
        return subprocess.run(["ps", "-o", "args=", "-p", str(pid)],
                              capture_output=True, text=True, timeout=5).stdout
    except Exception:
        return ""


def _mgr_kill(pid, sig):
    """向进程发信号的唯一出口 (子进程自身的终止走 Popen 方法, 不经这里)。pid <= 1 一律拒绝:
    POSIX kill(-1/0, sig) 是"发给本进程有权限发送的 (同组) 全部进程", 一个算错的 pid 就等于向整机发信号
    (go 端在 2026-12 的远程实测中就因 child.pid 为 -1 踩过); pid 1 永远不是管理器该杀的对象"""
    pid = int(pid)
    if pid <= 1:
        _mgr_log(f"拒绝向 pid {pid} 发送信号 {sig}", _MGR_LOG_WARN)
        return
    try:
        os.kill(pid, sig)
    except ProcessLookupError:
        pass


def _mgr_same_process(pid, path_hint, start):
    """pid 是否仍是登记时的那个进程 (防 pid 复用误杀/误判): 比对创建标识, 取不到时退回比对命令行"""
    pid = int(pid)
    if start:
        current = _mgr_proc_start(pid)
        return bool(current) and str(current) == str(start)
    return os.path.basename(path_hint) in _mgr_cmdline(pid)


def _mgr_pid_alive(pid):
    if not pid or int(pid) <= 0:
        return False
    pid = int(pid)
    if os.name == "nt":
        # Windows 的 os.kill(pid, 0) 实为 TerminateProcess(pid, 0), 绝不能用来探测
        import ctypes
        k32 = ctypes.windll.kernel32
        k32.OpenProcess.restype = ctypes.c_void_p
        h = k32.OpenProcess(0x00100000, False, pid)  # SYNCHRONIZE
        if not h:
            return False
        try:
            return k32.WaitForSingleObject(ctypes.c_void_p(h), 0) == 0x102  # WAIT_TIMEOUT = 仍在运行
        finally:
            k32.CloseHandle(ctypes.c_void_p(h))
    try:
        os.kill(pid, 0)
    except ProcessLookupError:
        return False
    except PermissionError:
        return True
    return True


def _mgr_reap_all():
    """类 Unix: 回收一切已退出的子进程 (含被托管到本进程的孤儿, 容器 PID 1 场景不积压僵尸)"""
    reaped = {}
    if os.name == "nt":
        return reaped
    while True:
        try:
            pid, status = os.waitpid(-1, os.WNOHANG)
        except OSError:
            break
        if pid == 0:
            break
        reaped[pid] = os.waitstatus_to_exitcode(status)
    return reaped


def _mgr_poll(child):
    """子进程是否退出: 返回 None 表示仍在运行, 否则为退出码"""
    if os.name == "nt":
        return child.poll()
    if child.returncode is None:
        reaped = _mgr_reap_all()
        if child.pid in reaped:
            child.returncode = reaped[child.pid]
    return child.returncode


def _mgr_switch_fail_reason(code, detail):
    """切换窗口内失败时写进 .last.reason 的文案 (go switchFailReason / js switchFailReason / java 同构)。
    控制端 (面板 / 技能) 只能读到协议文件, 管理器 stderr 在容器平台上通常拿不到, 所以原因必须自带诊断信息:
    拉起即败带 OS 错误原文 ("无法拉起: [Errno 8] Exec format error"), 未就绪写超时秒数, 被信号杀死写信号号
    (类 Unix 上 waitstatus_to_exitcode 对信号致死返回负的信号号), 普通退出写退出码。
    此前三种结局共用一句"未能在 N 秒内稳定运行", 与事实不符 (2026-12-31 arm64 节点实测: 安装到回滚不到 1 秒)"""
    if detail:
        return f"新版本{detail}"
    if code is not None and code < 0:
        signum = -code
        try:
            name = f" {signal.Signals(signum).name}"
        except ValueError:
            name = ""
        return f"新版本被信号终止 (signal {signum}{name})"
    return f"新版本启动后退出 (code={code})"


def _manager_main(user_args):
    """管理器主循环; 返回进程退出码"""
    self_path = os.path.abspath(__file__)
    data = _mgr_data_dir(self_path)
    base = os.path.join(data, f"kisama-agent-{_MGR_END}")
    pidfile, ready, switch = base + ".pid", base + ".ready", base + ".switch"
    last, new, bak = base + ".last", base + ".new", base + ".bak"
    # 显式 KSTORE = 操作者指定即权威: 数据目录必须可建/可写, 失败即按协议退出 2, 不回落候选链
    # (js dataDir 同语义); 未显式时 _mgr_data_dir 已沿候选链挑过可用目录, 这里统一做一次写预检兜底
    raw_kstore = _mgr_kstore_raw(self_path).strip()
    kstore_explicit = bool(raw_kstore) and raw_kstore.lower() not in ("off", "0", "none", "false")
    usable = _mgr_dir_usable(data)
    if usable is not None:
        if kstore_explicit:
            _mgr_log(f"显式 KSTORE 指定的数据目录不可用: {data} ({usable}); 请修正 KSTORE 目录, 或改用 --alone 启动", _MGR_LOG_ERROR)
        else:
            _mgr_log(f"数据目录不可用: {data} ({usable}); 请检查 KSTORE 目录, 或改用 --alone 启动", _MGR_LOG_ERROR)
        return 2

    # ---- 单实例 + 清理上一任管理器遗留的子进程 ----
    my_start = _mgr_proc_start(os.getpid())
    st = _mgr_read_json(pidfile) or {}
    other = st.get("manager_pid")
    if other and other != os.getpid() and _mgr_pid_alive(other) \
            and _mgr_same_process(other, self_path, st.get("manager_start")):
        _mgr_log(f"已有管理器在运行 (pid {other}), 本次退出; 多实例请为各实例指定不同的 KSTORE 目录", _MGR_LOG_ERROR)
        return 2
    stale = st.get("agent_pid")
    if stale and _mgr_pid_alive(stale):
        if _mgr_same_process(stale, self_path, st.get("agent_start")):
            _mgr_log(f"清理上一任管理器遗留的子进程 (pid {stale})")
            _mgr_kill(stale, signal.SIGTERM)
            for _ in range(20):
                if not _mgr_pid_alive(stale):
                    break
                time.sleep(0.25)
            if _mgr_pid_alive(stale):
                _mgr_kill(stale, getattr(signal, "SIGKILL", signal.SIGTERM))
        else:
            _mgr_log(f"登记的子进程 pid {stale} 已被其他进程复用, 不做清理", _MGR_LOG_WARN)

    payload = self_path
    cmd = [sys.executable, payload, "--alone", *user_args]
    env_base = _mgr_child_env_base(self_path)

    def build_child_env():
        # 每次拉起子进程前重新组装: 基础环境只留真实环境变量 (剔除文件头在管理器启动时留下的旧值),
        # 当前文件头与 .env 由子进程启动时自行读取 —— 改 .env / 改文件头后重启子进程即可生效
        env = dict(env_base)
        env["KISAMA_HOME"] = os.path.dirname(self_path)   # 启动文件所在目录 (配置基准)
        env["KISAMA_MANAGED"] = data                      # 协议目录: 子进程据此进入 managed 语义
        if _MGR_CHILD_HOME:
            # 数据目录已回退 (缺省 $HOME 不可写): 子进程按 $HOME 定位的任务库 / domain.txt / tempkey 状态
            # 随之迁移。agent 的 TaskStore._home_dir 先看 USERPROFILE 再看 HOME, 两个都改写才不出现协议
            # 目录与任务库分家 (js childHome 同语义); 只改子进程 env 副本, 管理器自身 os.environ 不动
            env["HOME"] = _MGR_CHILD_HOME
            if "USERPROFILE" in os.environ or os.name == "nt":
                env["USERPROFILE"] = _MGR_CHILD_HOME
        return env

    state = {"fails": 0, "stopping": False, "switch_ok": False, "fail_detail": ""}
    child = None

    def on_signal(signum, _frame):
        state["stopping"] = True

    for sig in (signal.SIGTERM, getattr(signal, "SIGHUP", None)):
        if sig is not None:
            try:
                signal.signal(sig, on_signal)
            except (OSError, ValueError):
                pass

    def pause(seconds):
        end = time.monotonic() + seconds
        while not state["stopping"] and time.monotonic() < end:
            time.sleep(0.25)

    def kill_child():
        nonlocal child
        if child is None:
            return
        try:
            if _mgr_poll(child) is None:
                child.terminate()
                try:
                    child.wait(timeout=_MGR_STOP_GRACE)
                except subprocess.TimeoutExpired:
                    child.kill()
                    child.wait()
        except Exception:
            pass

    def install_new():
        """现文件 → .bak, .new → 现文件 (原子); 失败返回原因"""
        try:
            shutil.copyfile(payload, bak + f".{os.getpid()}.tmp")
            _mgr_replace(bak + f".{os.getpid()}.tmp", bak)
            _mgr_replace(new, payload)
            return None
        except PermissionError:
            return "新版本无法落位 (原文件被占用?)"
        except OSError as exc:
            return str(exc)

    def rollback(reason):
        try:
            info = _mgr_read_json(switch) or {}
            _mgr_write_json(last, {"result": "rolled_back", "from": info.get("from"),
                                   "to": info.get("to"), "reason": reason, "at": int(time.time())})
            if os.path.isfile(bak):
                try:
                    _mgr_replace(bak, payload)
                except OSError as exc:
                    _mgr_log(f"⚠️ 回滚失败, 无法还原上一版: {exc}", _MGR_LOG_ERROR)
            _mgr_remove(switch)
            _mgr_log(f"⏪ 切换到 {info.get('to')} 失败 ({reason}), 已回滚到 {info.get('from')}", _MGR_LOG_ERROR)
        except Exception as exc:
            _mgr_log(f"⚠️ 回滚过程出错: {exc}", _MGR_LOG_ERROR)

    def run_child(gated):
        """拉起并看护一次; 返回 (outcome, 退出码), outcome ∈ exit / not_ready / rollback / stop / protocol_fail"""
        nonlocal child
        state["switch_ok"] = False
        state["fail_detail"] = ""
        _mgr_remove(ready)
        try:
            child = subprocess.Popen(cmd, env=build_child_env())   # stdio 全继承: 日志照旧, KMODE=1 的 stdin 照旧
        except OSError as exc:
            _mgr_log(f"无法拉起子进程: {exc}", _MGR_LOG_ERROR)
            state["fail_detail"] = f"无法拉起: {exc}"   # 原因留给切换窗口写进 .last.reason (控制端读不到管理器 stderr)
            return "not_ready", None
        try:
            _mgr_write_json(pidfile, {"manager_pid": os.getpid(), "manager_start": my_start,
                                      "agent_pid": child.pid, "agent_start": _mgr_proc_start(child.pid)})
        except OSError as exc:
            # pidfile 写不进去 = 协议登记失败 (数据目录被中途抽走等): 杀掉刚拉起的子进程并按协议退出 2,
            # 不得落入外层"看护循环异常"的无限退避 (坏环境下每轮都会在这里失败, 退避重启只是空转)
            _mgr_log(f"协议登记失败 (无法写 {pidfile}): {exc}; 管理器按协议退出", _MGR_LOG_ERROR)
            try:
                if _mgr_poll(child) is None:
                    child.terminate()
                    try:
                        child.wait(timeout=_MGR_STOP_GRACE)
                    except subprocess.TimeoutExpired:
                        child.kill()
                        child.wait()
            except Exception:
                pass
            child = None
            return "protocol_fail", 2
        started = time.monotonic()
        ready_at = None
        while not state["stopping"]:
            code = _mgr_poll(child)
            if code is not None:
                if ready_at is None:
                    _mgr_log(f"子进程启动失败 (未就绪即退出, code={code})", _MGR_LOG_ERROR)
                    return "not_ready", code
                if gated and not state["switch_ok"]:
                    return "rollback", code
                return "exit", code
            now = time.monotonic()
            if ready_at is None:
                if (_mgr_read_json(ready) or {}).get("pid") == child.pid:
                    ready_at = now
                elif now - started > _MGR_READY_TIMEOUT:
                    _mgr_log(f"子进程 {int(now - started)}s 内未就绪, 终止后重试", _MGR_LOG_ERROR)
                    state["fail_detail"] = f"未能在 {_MGR_READY_TIMEOUT}s 内就绪"
                    kill_child()
                    return "not_ready", None
            else:
                if gated and not state["switch_ok"] and now - ready_at >= _MGR_STABLE_WINDOW:
                    state["switch_ok"] = True
                    info = _mgr_read_json(switch) or {}
                    _mgr_remove(switch)
                    _mgr_write_json(last, {"result": "ok", "from": info.get("from"),
                                           "to": info.get("to"), "at": int(time.time())})
                    state["fails"] = 0
                    _mgr_log(f"✅ 已切换到 {info.get('to')} (原 {info.get('from')})")
                if now - ready_at >= _MGR_STABLE_RESET:
                    state["fails"] = 0
            time.sleep(0.25)
        kill_child()
        return "stop", None

    def iteration():
        """一轮看护: 落位 → 拉起 → 按结果处置; 返回 True 表示应当停止"""
        gated = os.path.isfile(switch)
        if gated:
            # 切换窗口: 新版本落位后拉起, 由下方 run_child 做健康门控。暂存文件缺失同样按安装失败处理 ——
            # 否则本轮会带着切换标记启动旧文件, 稳定后被误记成一次成功的切换
            info = _mgr_read_json(switch) or {}
            reason = None if os.path.isfile(new) else "暂存文件 .new 缺失"
            if reason is None:
                reason = install_new()
            if reason:
                _mgr_write_json(last, {"result": "failed", "from": info.get("from"),
                                       "to": info.get("to"), "reason": reason, "at": int(time.time())})
                _mgr_remove(switch)
                _mgr_log(f"❌ 安装 {info.get('to')} 失败: {reason}", _MGR_LOG_ERROR)
            else:
                _mgr_log(f"⬆️ 安装新版本 {info.get('to')} (原 {info.get('from')} 已备份)")
        gated = os.path.isfile(switch)   # 安装失败时标记已清除, 本轮按普通启动处理
        outcome, code = run_child(gated)
        if outcome == "stop":
            return True
        if outcome == "protocol_fail":
            return True                     # 协议登记失败: run_child 已回收子进程, 管理器以退出码 2 结束
        if gated and not state["switch_ok"]:
            rollback(_mgr_switch_fail_reason(code, state["fail_detail"]))
            state["fails"] = 0
            pause(1)
            return False
        if code == _MGR_EXIT_SWITCH:
            return False                                 # 子进程已备好 .new: 下一轮安装并门控
        if code == _MGR_EXIT_RESTART:
            state["fails"] = 0
            pause(0.3)
            return False
        state["fails"] += 1
        delay = min(_MGR_BACKOFF_MAX, 2 ** min(state["fails"] - 1, 6))
        _mgr_log(f"子进程已退出 (code={code}), {delay}s 后重启", _MGR_LOG_ERROR)
        pause(delay)
        return False

    _mgr_log(f"管理模式启动: 子进程 = {payload}; 数据目录 = {data}; 单进程启动请加 --alone")
    try:
        while not state["stopping"]:
            gated = os.path.isfile(switch)
            try:
                if iteration():
                    break
            except Exception as exc:
                # 看护循环不能被单次异常打断 (否则子进程失去看护): 收回可能在跑的子进程; 切换窗口内出错一律
                # 回滚, 保证在役的仍是经过验证的版本; 随后按崩溃退避重来
                _mgr_log(f"管理器异常: {exc}", _MGR_LOG_ERROR)
                kill_child()
                if gated and not state["switch_ok"]:
                    rollback(f"管理器异常: {exc}")
                state["fails"] += 1
                pause(min(_MGR_BACKOFF_MAX, 2 ** min(state["fails"] - 1, 6)))
    except KeyboardInterrupt:
        state["stopping"] = True
        kill_child()
    finally:
        state["stopping"] = True
        kill_child()
        _mgr_remove(pidfile)
        _mgr_log("管理器已停止")
    return 0


if __name__ == "__main__" and "--alone" not in sys.argv[1:]:
    # 管理器模式: 到此为止, 不再向下加载 agent (第三方依赖 / 配置 / 路由一概不执行)。
    # 管理器入口同样先跑运行时/依赖预检 (P0-1): 缺依赖立即 [FATAL] 退出 1, 而不是拉起子进程
    # 反复失败退避 —— 子进程缺依赖时会以退出码 1 死亡, 管理器不预检就会无限重启循环
    _pf = _preflight_runtime()
    for _w in _pf["warnings"]:
        _mgr_log(f"⚠️ {_w}", _MGR_LOG_WARN)
    if not _pf["ok"]:
        _fatal_write(_pf["message"])
        sys.exit(1)
    # 管理器模式: 到此为止, 不再向下加载 agent (第三方依赖 / 配置 / 路由一概不执行)
    sys.exit(_manager_main([a for a in sys.argv[1:] if a != "--alone"]))

# ---- 第三方导入区 (P0-1: 预检用 find_spec 只读探测过依赖; 这里兜"版本不兼容 / 部分安装损坏"类
#      ImportError, 转结构化 [FATAL] 退出 1, 不输出无边界原始栈 —— DEBUG 下保留 traceback 到 stderr) ----
try:
    # FastAPI 相关
    from fastapi import FastAPI, Request, Response, HTTPException, status
    from fastapi.responses import JSONResponse, StreamingResponse
    from starlette.middleware.base import BaseHTTPMiddleware
    from urllib.parse import unquote, urlsplit, urlencode
    # 加密相关
    from ecdsa import SigningKey, VerifyingKey, BadSignatureError, NIST256p
    from ecdsa.util import sigdecode_der, sigdecode_string
    import binascii

    # ============================================================================
    # 🔐 原生加密库兼容层 (Python 3.14 等无 wheel 环境自动回退, 无需编译工具链)
    #    原生优先: eciespy(coincurve/libsecp256k1) + pycryptodome —— 快
    #    自动回退: ecdsa(纯Python 点运算) + cryptography(abi3 wheel) —— 全平台可装
    #    回退实现与 eciespy 线上格式逐字节兼容: eph_pub(65)+nonce(16)+tag(16)+ct
    # ============================================================================
    try:
        from ecies import encrypt as ecies_encrypt
    except Exception:
        # 回退实现 (模块级下划线 def 不参与混淆重命名; 规范名经赋值绑定, 与 import 路径同名)
        import hmac as _hmac_mod

        _SECP_P = 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEFFFFFC2F
        _SECP_N = 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141

        def _secp_decompress_pub(pub: bytes):
            from ecdsa import SECP256k1, VerifyingKey
            from ecdsa.ellipticcurve import Point
            if len(pub) == 65 and pub[0] == 0x04:
                return VerifyingKey.from_string(pub[1:], curve=SECP256k1).pubkey.point
            if len(pub) == 33 and pub[0] in (0x02, 0x03):
                x = int.from_bytes(pub[1:], "big")
                y_sq = (pow(x, 3, _SECP_P) + 7) % _SECP_P
                y = pow(y_sq, (_SECP_P + 1) // 4, _SECP_P)
                if y * y % _SECP_P != y_sq:
                    raise ValueError("invalid compressed public key")
                if (y & 1) != (pub[0] - 0x02):
                    y = _SECP_P - y
                return Point(SECP256k1.curve, x, y)
            raise ValueError("unsupported public key format")

        def _secp_point_bytes(point) -> bytes:
            return b"\x04" + point.x().to_bytes(32, "big") + point.y().to_bytes(32, "big")

        def _kisama_hkdf_sha256(master: bytes, length: int = 32) -> bytes:
            # 与 pycryptodome HKDF(master, len, salt=b"", SHA256) 一致 (info=空)
            prk = _hmac_mod.new(b"", master, hashlib.sha256).digest()
            okm = b""
            block = b""
            counter = 1
            while len(okm) < length:
                block = _hmac_mod.new(prk, block + bytes([counter]), hashlib.sha256).digest()
                okm += block
                counter += 1
            return okm[:length]

        def _kisama_ecies_encrypt_fallback(receiver_pk: bytes, data: bytes) -> bytes:
            from cryptography.hazmat.primitives.ciphers.aead import AESGCM
            from ecdsa import SECP256k1, SigningKey as _EcdsaSigningKey
            peer_point = _secp_decompress_pub(receiver_pk)
            while True:
                eph = secrets.token_bytes(32)
                if 0 < int.from_bytes(eph, "big") < _SECP_N:
                    break
            eph_pub = b"\x04" + _EcdsaSigningKey.from_string(eph, curve=SECP256k1).get_verifying_key().to_string()
            shared = _secp_point_bytes(peer_point * int.from_bytes(eph, "big"))
            key = _kisama_hkdf_sha256(eph_pub + shared)
            nonce = secrets.token_bytes(16)
            sealed = AESGCM(key).encrypt(nonce, data, None)
            # 线上格式: eph_pub + nonce + tag + ciphertext
            return eph_pub + nonce + sealed[-16:] + sealed[:-16]

        ecies_encrypt = _kisama_ecies_encrypt_fallback

    # 服务启动
    import uvicorn

    # 系统收集器相关
    import asyncio
    import platform
    import psutil
    import aiohttp
    import socket
    import ipaddress
    ## 执行模块
    import subprocess
    import shlex
    from fastapi import BackgroundTasks
    ## 任务模块
    from croniter import croniter
    from collections import deque
    ## 路由生命周期
    from contextlib import asynccontextmanager
    ## 数据类型
    from pydantic import BaseModel, Field, RootModel, ConfigDict, ValidationError
    from fastapi import Body,Depends,Query
    ## AES有关库 (pycryptodome 优先, 缺失时回退 cryptography 的 AES-GCM 兼容垫片;
    ## 回退 def/class 均以下划线命名, 规范名经赋值绑定, 与 import 路径同名 —— 混淆器两条路径一致)
    try:
        from Crypto.Cipher import AES
        from Crypto.Random import get_random_bytes
    except Exception:
        def _kisama_get_random_bytes(n: int) -> bytes:
            return os.urandom(n)

        class _KisamaAESGCMFallback:
            def __init__(self, key: bytes, nonce: bytes):
                from cryptography.hazmat.primitives.ciphers.aead import AESGCM
                self._aesgcm = AESGCM(key)
                self._nonce = nonce

            def encrypt_and_digest(self, plaintext: bytes):
                sealed = self._aesgcm.encrypt(self._nonce, plaintext, None)  # ct||tag
                return sealed[:-16], sealed[-16:]

            def decrypt_and_verify(self, ciphertext: bytes, tag: bytes) -> bytes:
                return self._aesgcm.decrypt(self._nonce, ciphertext + tag, None)

        class _KisamaAESFallback:
            MODE_GCM = "gcm"

            @staticmethod
            def new(key: bytes, mode, nonce: bytes = None):
                if nonce is None:
                    raise ValueError("兼容垫片仅支持 AES-GCM 且必须提供 nonce")
                return _KisamaAESGCMFallback(key, nonce)

        AES = _KisamaAESFallback
        get_random_bytes = _kisama_get_random_bytes
    ## noise和超级终端相关库
    from noise.connection import NoiseConnection, Keypair
    from fastapi import WebSocket , WebSocketDisconnect
    import shutil
    import struct
    import select
    import signal
    if os.name == 'nt':
        # Windows 无 POSIX PTY 模块，超级终端由 ConPTY/管道回退实现提供（见「1.5 Windows 终端后端」）
        termios = None
        fcntl = None
        pty = None
    else:
        import termios
        import fcntl
        import pty

    ## Argo 临时隧道 (cftunnel 标准库实现) 所需的额外标准库
    import http.client
    import queue
    import ssl
    import urllib.error
    import urllib.parse
    import urllib.request
    import uuid
    ## 生成noise密钥相关
    from dataclasses import dataclass, asdict
    from cryptography.hazmat.primitives.asymmetric import x25519
    from cryptography.hazmat.primitives import serialization
    from typing import Tuple
except ImportError as _import_error:
    # 预检 (find_spec) 只探测"包在不在"; 版本不兼容 / 部分安装损坏在这里兜底:
    # 结构化 [FATAL] + 退出 1, DEBUG 下保留完整 traceback 到 stderr 便于排障
    _fatal_write(f"第三方依赖导入失败: {_import_error}", _import_error if os.getenv("DEBUG", "").strip().lower() == "true" else None)
    sys.exit(1)


def _load_dotenv():
    """加载脚本同目录下的 .env (与 keys/ 回退文件同路径约定)，真实环境变量优先，.env 只填补空缺。

    不处理行内注释 (保护含 # 的值，如域名 x-target-host 反代语法)；文件不存在或解析异常时静默跳过。
    必须在本模块任何环境变量求值 (Config 类体等) 之前调用。
    """
    try:
        env_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), '.env')
        if not os.path.isfile(env_path):
            return
        with open(env_path, 'r', encoding='utf-8') as f:
            for raw in f:
                line = raw.strip()
                if not line or line.startswith('#'):
                    continue
                if line.startswith('export '):
                    line = line[len('export '):].lstrip()
                if '=' not in line:
                    continue
                key, _, value = line.partition('=')
                key = key.strip()
                value = value.strip()
                if len(value) >= 2 and value[0] == value[-1] and value[0] in ('"', "'"):
                    value = value[1:-1]
                if key and key not in os.environ:
                    os.environ[key] = value
                    _DOTENV_INJECTED_KEYS.add(key)
    except Exception:
        pass


_load_dotenv()


def _resolve_safe_cwd():
    """选择真实存在的目录作为终端工作目录，避免 HOME 等环境变量指向不存在路径时 chdir 失败 (如 Git Bash 下的 /home/kis)"""
    for d in (os.environ.get('USERPROFILE'), os.environ.get('HOME'), os.path.expanduser('~')):
        if d and os.path.isdir(d):
            return d
    return '.'


def _resolve_safe_file_root():
    """FILE_ROOT 校验: 候选目录必须真实存在，全部无效时降级到当前工作目录 (不自动创建，避免文件接口逐请求报错)"""
    for d in (os.getenv('FILE_ROOT'), os.path.expanduser('~')):
        if d and os.path.isdir(d):
            return d
        if d:
            print(f'[WARN] FILE_ROOT 候选目录不存在, 已跳过: {d}')
    print(f'[WARN] FILE_ROOT 全部候选无效, 降级到当前工作目录: {os.getcwd()}')
    return os.getcwd()

# ============================================================================
# 📦 Pydantic 响应模型定义 (用于生成文档示例和数据验证)
# ============================================================================
class SResponse(BaseModel):
    """通用状态响应"""
    status: str = Field("ok", examples=["ok", "error"])

class CountResponse(SResponse):
    """带计数的通用响应"""
    count: int = Field(..., examples=[0])

class BaseInfoResponse(BaseModel):
    """代理基础信息响应模型"""
    arch: str = Field(..., description="CPU架构", examples=["x86_64"])
    cpu_cores: int = Field(..., description="CPU核心数", examples=[4])
    cpu_name: str = Field(..., description="CPU型号", examples=["Intel(R) Xeon(R) CPU @ 2.20GHz"])
    disk_total: int = Field(..., description="磁盘总容量(字节)", examples=[48360738816])
    gpu_name: str = Field("", description="GPU型号", examples=["NVIDIA GeForce RTX 3090"])
    ipv4: Optional[str] = Field(None, description="IPv4地址", examples=["192.168.1.100"])
    ipv6: Optional[str] = Field(None, description="IPv6地址", examples=["2001:db8::1"])
    mem_total: int = Field(..., description="内存总量(字节)", examples=[8589934592])
    os: str = Field(..., description="操作系统名称", examples=["Ubuntu 22.04"])
    kernel_version: str = Field(..., description="内核版本", examples=["5.15.0-76-generic"])
    swap_total: int = Field(..., description="交换分区总量(字节)", examples=[0])
    version: str = Field(..., description="代理版本", examples=["0.0.1"])
    virtualization: str = Field(..., description="虚拟化环境", examples=["None"])
    marks: List[str] = Field(default_factory=list, description="主机标记 (root/kvm/pterodactyl/systemd/fuse + 配置类 kstore/kmode1/kmode2, 顺序固定)", examples=[["root", "kvm", "systemd", "fuse"]])
    session_key: Optional[bytes] = Field(None, description="本次会话的动态 AES-256 密钥 (明文，由中间件负责加密)", examples=["k7Bv9...32位密钥字符串或Base64"] )
    noise_key: Optional[Dict[str, Any]] = Field(
        None, 
        description="Noise 密钥配置，接收任意字典结构"
    )
    # 环境能力 (P1-2, additive, docs/API.MD 4.1): 仅已认证响应下发; 未认证时由端点级
    # response_model_exclude_unset=True 令该键完全不出现在 JSON 中 (不是 null)
    caps: Optional[Dict[str, Any]] = Field(None, description="环境能力快照 (仅已认证下发)")

class StatusResponse(BaseModel):
    """实时监控信息响应模型"""
    cpu: Dict[str, float] = Field(..., description="CPU使用率", examples=[{"usage": 12.5}])
    ram: Dict[str, int] = Field(..., description="内存信息", examples=[{"total": 8589934592, "used": 4000000000}])
    swap: Dict[str, int] = Field(..., description="交换分区信息", examples=[{"total": 0, "used": 0}])
    load: Dict[str, float] = Field(..., description="系统负载", examples=[{"load1": 0.5, "load5": 0.4, "load15": 0.3}])
    disk: Dict[str, int] = Field(..., description="磁盘信息", examples=[{"total": 48360738816, "used": 30000000000}])
    network: Dict[str, int] = Field(..., description="网络统计", examples=[{"up": 1024, "down": 2048, "totalUp": 1000000, "totalDown": 2000000}])
    connections: Dict[str, int] = Field(..., description="连接数", examples=[{"tcp": 20, "udp": 5}])
    uptime: int = Field(..., description="运行时间(秒)", examples=[3600])
    process: int = Field(..., description="进程数量", examples=[150])
    message: str = Field("", description="附加消息", examples=[""])
# --- 响应模型 ---
class ExecResponse(BaseModel):
    result: str = Field(..., description="命令输出(stdout+stderr)", examples=["total 4\ndrwxr-xr-x..."])
    exitcode: int = Field(..., description="退出码 (0=成功, 124=超时, 127=未找到)", examples=[0])
    timeout: bool = Field(..., description="是否因超时被终止", examples=[False])
    cmd: str = Field(..., description="实际执行的命令", examples=["ls -la /tmp"])

# --- 临时密钥响应模型 ---
class TempKeyEcdsaPair(BaseModel):
    """临时 ECDSA 密钥对 (缺省 PEM; format=short 时私钥为 64位hex 标量、公钥为 33字节压缩点 Base64, 0.5.8)"""
    private_key: str = Field(..., description="临时 ECDSA 私钥 (缺省 PEM / short 格式 64位hex, 用于签名请求)", examples=["-----BEGIN PRIVATE KEY-----..."])
    public_key: str = Field(..., description="临时 ECDSA 公钥 (缺省 PEM / short 格式压缩点 Base64)", examples=["-----BEGIN PUBLIC KEY-----..."])

class TempKeyEciesPair(BaseModel):
    """临时 ECIES 密钥对 (十六进制格式; format=short 时仅公钥换为 33字节压缩点 Base64)"""
    private_key: str = Field(..., description="临时 ECIES 私钥 (hex, 64字符=32字节, 用于解密响应)", examples=["ae68d0ec83e7ea0d47434a59c42656d30e6ebe1c92976b571859c8fcbdd04870"])
    public_key: str = Field(..., description="临时 ECIES 公钥 (缺省 hex 130字符 / short 格式压缩点 Base64, 供代理端加密响应)", examples=["04bcf71c67b9f36725f54c41f9652acf..."])

class TempKeyResponse(BaseModel):
    """获取临时密钥响应模型"""
    status: str = Field("ok", examples=["ok"])
    key_id: str = Field(..., description="临时密钥标识", examples=["3f9a0b2c4d5e6f78"])
    ttl_seconds: int = Field(..., description="有效期(秒)", examples=[31536000])
    created_at: str = Field(..., description="生成时间 (UTC ISO8601)", examples=["2026-08-08T10:00:00Z"])
    expires_at: str = Field(..., description="过期时间 (UTC ISO8601)", examples=["2026-08-09T10:00:00Z"])
    ecdsa: TempKeyEcdsaPair
    ecies: TempKeyEciesPair
    mcp_token: str = Field(..., description="MCP Streamable HTTP Bearer Token (仅 /mcp 与 /api/mcp 有效)", examples=["<base64url 43 chars>"])
    mcp_expires_at: str = Field(..., description="MCP Token 过期时间 (与 expires_at 同值, UTC ISO8601)", examples=["2026-08-09T10:00:00Z"])

# --- 请求模型 (兼容 JSON 和 纯文本) ---
class ExecRequestJSON(BaseModel):
    cmd: str = Field(..., description="要执行的命令", examples=["ls -la /tmp", "python --version"])
    cwd: Optional[str] = Field(None, description="工作目录", examples=["/tmp", "/var/log"])
    env: Optional[Dict[str, str]] = Field(None, description="额外环境变量", examples=[{"PATH": "/usr/bin", "DEBUG": "true"}])

# --- 文件列表 ---
class FileListRequest(BaseModel):
    path: str = Field(".", description="要列出的目录路径", examples=["/tmp", ".", "/var/log"])
    recursive: bool = Field(False, description="是否递归列出子目录", examples=[True, False])

class FileInfo(BaseModel):
    name: str
    path: str
    type: str
    size: int
    mtime: str
    mode: str
    mode_octal: str
    owner: str

class FileListResponse(CountResponse):
    files: List[FileInfo]

# --- 权限查询 ---
class AuthorityQueryRequest(BaseModel):
    paths: List[str] = Field(..., description="要查询权限的文件/目录路径列表", examples=[["/tmp/test.txt", "/var/log"]])

class AuthorityInfo(BaseModel):
    path: str
    name: str
    mode: str
    mode_octal: str
    type: str
    readable: bool
    writable: bool
    executable: bool
    mount_readonly: Optional[bool] = None

class AuthorityQueryResponse(SResponse):
    files: List[AuthorityInfo]

# --- 权限设置 ---
class AuthoritySetRequest(BaseModel):
    # ✅ 修正：examples 必须是列表
    permissions: Dict[str, str] = Field(
        ..., 
        description="路径到权限模式的映射", 
        examples=[{"/tmp/test.txt": "644", "/opt/scripts": "755"}] # 👈 加上方括号
    )
    recursive: bool = Field(False, description="是否递归应用到子目录", examples=[True, False])

class AuthorityResult(BaseModel):
    path: str
    requested: str
    applied: str
    mode_octal: str
    status: str

class AuthoritySetResponse(SResponse):
    total: int
    success: int
    results: List[AuthorityResult]

# --- 查看文件内容 ---
class FileCatRequest(BaseModel):
    path: str = Field(..., description="要查看的文件路径", examples=["/tmp/config.json", "/var/log/syslog"])

class FileCatResponse(SResponse):
    path: str
    content: str
    encoding: str
    is_binary: bool
    size: int

# --- 上传文件 ---
class FileUploadRequest(BaseModel):
    path: str = Field(..., description="上传目标目录或文件路径", examples=["/tmp/uploads", "/tmp/newfile.txt"])
    filename: Optional[str] = Field(None, description="文件名 (当path是目录时必填)", examples=["backup.tar.gz"])
    content: str = Field(..., description="文件内容的Base64编码", examples=["SGVsbG8gV29ybGQh"]) # "Hello World!"
    chunk_id: Optional[int] = Field(None, description="分块索引 (0-based)", examples=[0])
    total_chunks: Optional[int] = Field(None, description="总分块数", examples=[3])
    
class FileUploadRawResponse(SResponse):
    """裸二进制流上传接口的标准化结构体返回体"""
    path: Optional[str] = Field(None, description="文件在服务器端的保存路径")
    chunk_id: Optional[int] = Field(None, description="当前上传的分片索引")
    completed: bool = Field(..., description="指示该文件是否已全部传输并合并完成")
    message: str = Field("", description="状态提示消息")

class FileUploadResponse(SResponse):
    path: Optional[str] = None
    received: Optional[int] = None
    total: Optional[int] = None
    chunked: Optional[bool] = None

# --- 下载文件 ---
class FileDownloadRequest(BaseModel):
    path: str = Field(..., description="要下载的文件路径", examples=["/tmp/backup.tar.gz"])

# --- 批量删除 ---
class FileDeleteRequest(BaseModel):
    paths: List[str] = Field(..., description="要删除的文件/目录路径列表", examples=[["/tmp/old.log", "/tmp/cache"]])
    # 兼容旧格式的单一路径字段 (在逻辑中处理)
    path: Optional[str] = Field(None, exclude=True) 
    path2: Optional[str] = Field(None, exclude=True)

class FileDeleteResult(BaseModel):
    path: str
    status: str

class FileDeleteResponse(BaseModel):
    status: str
    results: List[FileDeleteResult]

# --- 批量移动 ---
class FileMoveRequest(BaseModel):
    # ✅ 修正：examples 必须是列表
    move_map: Dict[str, str] = Field(
        ..., 
        description="源路径到目标路径的映射", 
        examples=[{"/tmp/old.txt": "/archive/old.txt", "/tmp/logs": "/backup/logs"}] # 👈 加上方括号
    )
    # 兼容单对格式
    path: Optional[str] = Field(None, exclude=True)
    mvpath: Optional[str] = Field(None, exclude=True)

class FileMoveResult(BaseModel):
    from_field: str = Field(..., alias="from") # 使用 alias 兼容 Python 关键字 from
    to: str
    status: str
    error: Optional[str] = None

    model_config = ConfigDict(populate_by_name=True)

class FileMoveResponse(BaseModel):
    status: str
    total: int
    success: int
    message: Optional[str] = None
    results: List[Dict[str, str]] # 或者使用 FileMoveResult

# --- 新建目录 ---
class FileMkdirRequest(BaseModel):
    path: str = Field(..., description="要创建的新目录路径", examples=["/tmp/new/project/logs"])

class FileMkdirResponse(BaseModel):
    status: str
    path: str

# --- ZIP 压缩/解压 (0.5.4, docs/API.MD 端点 12.1/12.2) ---
class FileZipRequest(BaseModel):
    path: str = Field(..., description="目标 zip 路径; 父目录自动创建, 已存在时覆盖重建")
    items: Optional[List[str]] = Field(None, description="待压缩文件/目录列表; 目录递归打包; 单项失败不中断")
    flat: bool = Field(False, description="True 时目录内容不带顶层目录名前缀")

class FileZipItemResult(BaseModel):
    item: str
    status: str
    added: int = 0
    error: Optional[str] = None
    reason: Optional[str] = None

class FileZipResponse(BaseModel):
    status: str
    path: str
    entries: int
    size: int
    results: List[FileZipItemResult]

class FileUnzipRequest(BaseModel):
    path: str = Field(..., description="zip 压缩包路径 (安全沙箱内)")
    dest_path: Optional[str] = Field(None, description="解压目标目录, 缺省为 zip 所在目录; 目录不存在自动创建")
    overwrite: bool = Field(True, description="目标文件已存在时是否覆盖, 默认 true; false 时跳过并计入 skipped")
    entries: Optional[List[str]] = Field(None, description="仅解压匹配条目 (精确名或不带路径匹配), 缺省解压全部")

class FileUnzipResponse(BaseModel):
    status: str
    path: str
    dest: str
    extracted: int
    skipped: int
    files: List[str]
    files_truncated: bool

class OneTimeTaskGetResponse(BaseModel):
    status: str = Field("ok", description="请求状态", examples=["ok"])
    count: int = Field(..., description="待执行任务的数量", examples=[2])
    tasks: List[str] = Field(
        ..., 
        description="待执行的任务命令列表", 
        examples=[["echo 'init'", "/opt/scripts/setup.sh"]]
    )

# --- 请求模型：仅支持 ["cmd1", "cmd2"] ---
class OneTimeTaskRequest(RootModel):
    root: List[str]

# --- 响应模型 ---
class OneTimeTaskResponse(CountResponse):
    tasks: List[str]
    executed: List[Any] = Field(default_factory=list, description="本次触发执行的结果；未触发时为 []")
    persisted: Optional[bool] = Field(None, description="是否已持久化落盘 (docs/API.MD 7.1)", examples=[True])

# --- 响应模型 (GET/POST 共用) ---
class CronTasksResponse(CountResponse):
    tasks: Dict[str, str] = Field(
        ..., 
        description="Cron表达式与命令的映射字典",
        examples=[{"*/10 * * * *": "python /opt/scripts/health_check.py"}]
    )
    persisted: Optional[bool] = Field(None, description="是否已持久化落盘 (docs/API.MD 7.1)", examples=[True])
# --- 日志条目基础模型 ---
class BaseLogEntry(BaseModel):
    ts: str = Field(..., description="执行时间戳", examples=["2024-01-15T10:30:45Z"])
    cmd: str = Field(..., description="执行的命令")
    output: str = Field(..., description="命令输出内容")
    exitcode: int = Field(..., description="退出码")
    type: str = Field(..., description="日志类型")
    formatted: Optional[str] = Field(None, description="格式化后的摘要")

class CronLogEntry(BaseLogEntry):
    cron: str = Field(..., description="Cron 表达式", examples=["*/5 * * * *"])

class TaskLogResponse(CountResponse):
    logs: List[Any]  # 实际使用时会根据路由返回具体子类

class LogClearResponse(SResponse):
    cleared: str = Field(..., description="被清空的日志类型", examples=["onetime", "cron"])

class LogStats(BaseModel):
    total_logged: int
    max_capacity: int
    recent_success: int
    recent_failed: int

class LogSummaryResponse(BaseModel):
    onetime: LogStats
    cron: LogStats

# --- 子模型：启动任务状态 ---
class OnetimeStatus(BaseModel):
    pending: bool = Field(..., description="启动任务当前是否正在执行", examples=[False])
    count: int = Field(..., description="当前配置的启动任务数量", examples=[3])

# --- 子模型：定时任务状态 ---
class CronStatus(BaseModel):
    active: bool = Field(..., description="定时任务调度器是否处于活跃状态", examples=[True])
    count: int = Field(..., description="当前配置的定时任务数量", examples=[2])
    check_interval: int = Field(..., description="检查间隔(秒)", examples=[30])

# --- 子模型：任务持久化状态 (0.5.7, docs/API.MD 7.1) ---
class TaskPersistenceStatus(BaseModel):
    enabled: bool = Field(..., description="任务持久化是否启用 (KSTORE_KEY/KSTORE)", examples=[True])
    store_path: Optional[str] = Field(None, description="加密存储文件路径", examples=["/root/.tmp/store.enc"])
    last_saved_at: Optional[str] = Field(None, description="最近一次成功落盘时间 (UTC)", examples=["2026-09-25T10:30:45Z"])

# --- 主响应模型 ---
class TaskStatusResponse(BaseModel):
    onetime: OnetimeStatus
    cron: CronStatus
    persistence: TaskPersistenceStatus

class OnetimeExecuteResponse(BaseModel):
    status: str = Field("ok", examples=["ok"])
    message: Optional[str] = Field(None, description="状态说明")
    executed: int = Field(..., description="成功触发的任务数量", examples=[2])
    results: List[Dict[str, Any]] = Field(
        ..., 
        description="每个任务的详细执行结果",
        examples=[[{
            "cmd": "echo 'hello'",
            "exitcode": 0,
            "stdout": "hello\n",
            "stderr": ""
        }]]
    )
##超级终端

# ============================================================================
# ⚙️ 全局配置辅助函数 (模块级，避免类定义时引用问题)
# ============================================================================
_BASE_DIR = os.path.dirname(os.path.abspath(__file__))


def _get_config_value(key: str, default: str = "", file_path: str = None) -> str:
    """
    通用配置获取函数 (模块级)
    优先级: 环境变量 > 本地文件 > 默认值
    :param key: 环境变量名
    :param default: 默认值
    :param file_path: 备选文件路径 (相对于 _BASE_DIR)
    :return: 配置值 (已 strip)
    """
    # 1. 优先读取环境变量
    env_value = os.getenv(key)
    if env_value is not None:
        return env_value.strip()
    
    # 2. 尝试读取本地文件
    if file_path:
        full_path = os.path.join(_BASE_DIR, file_path)
        if os.path.exists(full_path):
            try:
                with open(full_path, 'r', encoding='utf-8') as f:
                    file_value = f.read().strip()
                    if file_value:  # 非空才使用
                        return file_value
            except Exception:
                pass  # 文件读取失败则降级
    
    # 3. 返回默认值
    return default.strip() if default else ""

#===============================================
# noise生成类和数据类
#===============================================
@dataclass
class NoiseKeypair:
    """Noise 协议密钥对数据类"""
    role: str
    private_b64: str
    public_b64: str
    
    def to_dict(self) -> Dict[str, str]:
        return asdict(self)
    
    @property
    def private_bytes(self) -> bytes:
        """解码获取 32 字节原始私钥"""
        return base64.b64decode(self.private_b64)
    
    @property
    def public_bytes(self) -> bytes:
        """解码获取 32 字节原始公钥"""
        return base64.b64decode(self.public_b64)

class NoiseKeyGenerator:
    """
    Noise Protocol X25519 密钥对生成器
    
    生成符合 noise-c / noiseprotocol 标准的 32 字节 Raw 格式密钥
    """
    
    # 常量配置
    KEY_SIZE = 32  # X25519 固定 32 字节
    ENCODING = serialization.Encoding.Raw
    PRIVATE_FORMAT = serialization.PrivateFormat.Raw
    PUBLIC_FORMAT = serialization.PublicFormat.Raw
    
    @staticmethod
    def _generate_raw_keypair() -> Tuple[bytes, bytes]:
        """内部方法：生成原始字节格式的 X25519 密钥对"""
        priv_key = x25519.X25519PrivateKey.generate()
        pub_key = priv_key.public_key()
        
        priv_bytes = priv_key.private_bytes(
            encoding=NoiseKeyGenerator.ENCODING,
            format=NoiseKeyGenerator.PRIVATE_FORMAT,
            encryption_algorithm=serialization.NoEncryption()
        )
        pub_bytes = pub_key.public_bytes(
            encoding=NoiseKeyGenerator.ENCODING,
            format=NoiseKeyGenerator.PUBLIC_FORMAT
        )
        
        assert len(priv_bytes) == NoiseKeyGenerator.KEY_SIZE
        assert len(pub_bytes) == NoiseKeyGenerator.KEY_SIZE
        
        return priv_bytes, pub_bytes
    
    @classmethod
    def generate_single(cls, role_name: str) -> NoiseKeypair:
        """
        生成单个角色的密钥对
        
        Args:
            role_name: 角色标识，如 "Controller", "Agent"
            
        Returns:
            NoiseKeypair 数据类实例
        """
        priv_bytes, pub_bytes = cls._generate_raw_keypair()
        
        return NoiseKeypair(
            role=role_name,
            private_b64=base64.b64encode(priv_bytes).decode('utf-8'),
            public_b64=base64.b64encode(pub_bytes).decode('utf-8')
        )
    
    @classmethod
    def generate_pair(cls, 
                      control_role: str = "Controller",
                      agent_role: str = "Agent"
                     ) -> Dict[str, NoiseKeypair]:
        """
        🔥 核心方法：一次性生成通信双方的密钥对
        
        Args:
            control_role: 发起方角色名（默认: Controller/控制端）
            agent_role: 响应方角色名（默认: Agent/代理端）
            
        Returns:
            dict: {
                'control': NoiseKeypair,  # 发起方密钥
                'agent': NoiseKeypair,  # 响应方密钥
            }
        """
        return {
            'control': cls.generate_single(control_role),
            'agent': cls.generate_single(agent_role)
        }
# ============================================================================
# ⚙️ 全局配置类
# ============================================================================
def is_shzal_hub_alias(url):
    raw = (url or "").strip()
    lexical = raw.replace("\t", "").replace("\r", "").replace("\n", "")
    match = re.match(r"^[A-Za-z][A-Za-z0-9+.-]*:(.*)$", lexical, re.DOTALL)
    if not match:
        return False
    rest = match.group(1)
    if rest.startswith("//"):
        rest = rest[2:]
    authority_match = re.match(r"([^/?#\\]*)(.*)$", rest, re.DOTALL)
    if not authority_match:
        return False
    authority, tail = authority_match.groups()
    host_port = authority.rsplit("@", 1)[-1]
    host = host_port.split(":", 1)[0].strip().lower()
    if host != "shz.al":
        return False
    return tail.startswith("/~") or ("\\" in tail and "/~" in tail)


class Config:
    """
    配置中心 - 支持多级配置源
    优先级: 环境变量 > 本地文件 > 默认值
    """
    
    # ================= 核心配置 =================
    # 命令执行超时时间(秒): 防止阻塞命令耗尽资源
    Rtimeout = int(os.getenv("EXEC_TIMEOUT", "30"))
    # EXEC_SHELL 三态 (P0-4, 对齐 js): 见 _shell_parse_setting; EXEC_SHELL_MODE 保留为兼容别名
    # (= mode != 'direct'), 既有消费点应迁移到 _shell_command_argv
    EXEC_SHELL_MODE = os.getenv("EXEC_SHELL", "true").strip().lower() not in ("false", "0", "off")
    # 调试模式: 开启后跳过认证和加密
    DEBUG = os.getenv("DEBUG", "false").lower() == "true"
    # 签名时间窗口(秒)
    TIMESTAMP_WINDOW = int(os.getenv("TIMESTAMP_WINDOW", "3600"))
    
    # ECDSA公钥: 环境变量 或 keys/agent_ecdsa_pub.pem
    ECDSA_PUBLIC_KEY_PEM = _get_config_value(
        key="ECDSA_PUBKEY",
        file_path="keys/agent_ecdsa_pub.pem"
    ) or "ECDSA公钥内容"
    
    # ECIES公钥: 环境变量 或 keys/agent_ecies_pub.b64
    ECIES_PUBLIC_KEY_PEM = _get_config_value(
        key="ECIES_PUBKEY", 
        file_path="keys/agent_ecies_pub.b64"
    ) or "ECIES公钥内容"

    ##AES-256
    _raw_key = get_random_bytes(32)
    SESSION_KEY = base64.b64encode(_raw_key).decode('utf-8')
    ##noise-key
    keys = NoiseKeyGenerator.generate_pair()
    NOISE_KEY= {
        'controller': {
            'private': keys['control'].private_b64
        },
        'agent': {
            'public': keys['agent'].public_b64
        }
    }

    # 🔐 终端 WS 明文降级模式令牌: Base64(HMAC-SHA256(SESSION_KEY, "kisama-ws-token-v1"))。
    # 仅已认证客户端能从 baseinfo 取得 SESSION_KEY; 旧方案 token=agent 公钥可被任意 Noise
    # 握手发起方从 msg2 解出（XX 模式 msg2 的 s 仅用临时密钥 DH 加密），等于公开值。
    @staticmethod
    def ws_downgrade_token() -> str:
        raw_key = base64.b64decode(Config.SESSION_KEY)
        digest = hmac.new(raw_key, b'kisama-ws-token-v1', hashlib.sha256).digest()
        return base64.b64encode(digest).decode('utf-8')

    # 🔐 凭证生命周期：tempkey 过期后轮换会话级长期密钥。仅轮换 SESSION_KEY 与控制端 Noise
    # 密钥对 (终端身份校验的预期对端)；agent Noise 密钥对保持稳定, 客户端缓存的 agent 公钥
    # 继续有效。临时授权有效期内经 baseinfo 下发到外部的长期凭据由此全部失效。
    @classmethod
    def rotate_operational_secrets(cls):
        fresh = NoiseKeyGenerator.generate_pair()
        cls.keys['control'] = fresh['control']
        cls.NOISE_KEY['controller']['private'] = fresh['control'].private_b64
        cls._raw_key = get_random_bytes(32)
        cls.SESSION_KEY = base64.b64encode(cls._raw_key).decode('utf-8')
        # status 有缓存且含动态数据, 必须同步失效; baseinfo 系统快照 (P/T) 不含凭证,
        # 轮换只换响应阶段装配的凭证, 不再清空 (docs/API.MD 4.4.3 第 4 条)
        cls._status_cache = None
        cls._status_cache_time = 0.0
        Logger.warning('🔄 [SECURITY] 临时密钥过期, 已轮换 SESSION_KEY 与控制端 Noise 密钥对 (合法控制端需重新认证获取 baseinfo 新密钥)')

    # ================= 新增：文件模块配置 =================
    
    # 文件操作根目录: 限制代理端只能访问此目录及其子目录 (防止路径遍历); 候选目录不存在时降级到当前工作目录
    FILE_ROOT = _resolve_safe_file_root()
    
    # 单文件上传大小限制 (字节): 默认 100MB
    MAX_UPLOAD_SIZE = int(os.getenv("MAX_UPLOAD_SIZE", "104857600"))
    
    # 是否允许操作符号链接
    FOLLOW_SYMLINKS = os.getenv("FOLLOW_SYMLINKS", "false").lower() == "true"

    # 🔐 0.6.1 M10 下载加密契约 (docs/API.MD 端点 9 下载加密契约): 请求带 x-dl-enc:1 且文件大小
    # ≤ 此值(字节) 时, /api/file/download 响应改走 0.5.6 AES-256-GCM(session_key) 容器并盖
    # x-encrypted: true; 其余情形 (无 opt-in 头 / 超阈值) 保持原始字节流——旧客户端零适配,
    # 大文件不付 Base64(+33%) 与整读内存的代价。0 = 关闭加密 (恒明文)。
    DOWNLOAD_ENCRYPT_MAX = int(os.getenv("DOWNLOAD_ENCRYPT_MAX", "4194304"))

    # 是否记录文件操作审计日志
    FILE_AUDIT_LOG = os.getenv("FILE_AUDIT_LOG", "true").lower() == "true"
    # ================= 新增：任务模块配置 =================
    
    # 启动任务列表 (内存存储)
    onetasks: List[str] = []
    
    # 定时任务字典 {cron_expr: command} (内存存储)
    crontasks: Dict[str, str] = {}
    
    # 定时任务循环开关
    cronloop: bool = False
    
    # 任务执行超时时间(秒)
    TASK_TIMEOUT = int(os.getenv("TASK_TIMEOUT", "300"))  # 默认5分钟
    
    # 定时任务检查间隔(秒)
    CRON_CHECK_INTERVAL = int(os.getenv("CRON_INTERVAL", "30"))
    # 启动任务日志 (直接初始化为空列表，TaskManager 中会转为 deque)
    onetimetasks_log: List[Dict[str, Any]] = []
    
    # 定时任务日志 (直接初始化为空列表，TaskManager 中会转为 deque)
    crontasks_log: List[Dict[str, Any]] = []

    # 日志最大条数限制
    MAX_TASK_LOG_SIZE = int(os.getenv("MAX_TASK_LOG", "100"))
    # ================= 新增：临时密钥模块配置 =================
    # 临时密钥默认有效期(小时) —— 0.6.9 起 24 → 8760 (365 天, docs/API.MD 端点 25):
    # 进程不重启且请求 ttl 不变即长期持有同一密钥, 幂等/ttl 变更轮换语义不变
    TEMPKEY_DEFAULT_TTL_HOURS = int(os.getenv("TEMPKEY_TTL", "8760"))
    # 临时密钥最大有效期(小时), 防止无期限授权 (上限随默认值放宽到 365 天)
    TEMPKEY_MAX_TTL_HOURS = int(os.getenv("TEMPKEY_MAX_TTL", "8760"))
    # ================= 🚀 新增：缓存模块配置 =================
    # BaseInfo P 级: 进程生命周期内只探测一次 (arch/cpu/os/marks 等静态字段)
    # BaseInfo T 级: local 组 30s (disk/mem/swap), net 组 3600s (ipv4/ipv6)
    BASEINFO_CACHE_TTL = 3600      # 基础信息 net 组缓存 1 小时 (单位: 秒, 沿用旧常量名)
    BASEINFO_LOCAL_TTL = 30        # 基础信息 local 组缓存 30 秒 (单位: 秒)
    BASEINFO_FAIL_BACKOFF = 60     # T 组探测失败退避 60 秒 (单位: 秒)
    STATUS_CACHE_TTL = 30          # 实时状态缓存 30 秒 (单位: 秒)

    # 基础信息 P 级快照 (纯系统字段, 不含任何凭证)
    _baseinfo_p_snapshot: Optional[Dict[str, Any]] = None
    # 基础信息 T 级 local 组快照 (disk_total/mem_total/swap_total)
    _baseinfo_local_snapshot: Optional[Dict[str, Any]] = None
    _baseinfo_local_at: float = 0.0
    _baseinfo_local_fail_at: float = 0.0
    # 基础信息 T 级 net 组快照 (ipv4/ipv6)
    _baseinfo_net_snapshot: Optional[Dict[str, Any]] = None
    _baseinfo_net_at: float = 0.0
    _baseinfo_net_fail_at: float = 0.0
    # P/local/net 三组各自 single-flight (延迟创建, 规避异步 Loop 错配风险)
    _baseinfo_p_lock: Optional[asyncio.Lock] = None
    _baseinfo_local_lock: Optional[asyncio.Lock] = None
    _baseinfo_net_lock: Optional[asyncio.Lock] = None

    # 实时监控缓存槽
    _status_cache: Optional[Dict[str, Any]] = None
    _status_cache_time: float = 0.0
    _status_lock: Optional[asyncio.Lock] = None    # 采用延迟加载
    # =========================================================

    # ---------------- BaseInfo 分级缓存访问器 ----------------
    # 说明: P 级只构建一次且失败不重试; T 组各自 single-flight, 失败保留上次成功值并退避 60s.
    @classmethod
    async def get_baseinfo_p_snapshot(cls) -> Dict[str, Any]:
        """取 P 级快照 (进程生命周期内只构建一次, 不随轮换/TTL 失效)"""
        if cls._baseinfo_p_snapshot is not None:
            return dict(cls._baseinfo_p_snapshot)
        if cls._baseinfo_p_lock is None:
            cls._baseinfo_p_lock = asyncio.Lock()
        async with cls._baseinfo_p_lock:
            if cls._baseinfo_p_snapshot is None:
                try:
                    cls._baseinfo_p_snapshot = SystemInfoCollector().collect_p_fields()
                except Exception as e:
                    Logger.debug(f"BaseInfo P 级探测失败, 使用兜底值且不再重试: {e}", 11)
                    cls._baseinfo_p_snapshot = SystemInfoCollector.p_fallback_fields()
        return dict(cls._baseinfo_p_snapshot)

    @classmethod
    async def get_baseinfo_local_snapshot(cls, virtualization: str) -> Dict[str, Any]:
        """取 T 级 local 组快照 (30s TTL), 探测时复用 P 级 virtualization, 不重复探测"""
        if cls._baseinfo_local_lock is None:
            cls._baseinfo_local_lock = asyncio.Lock()
        now = time.monotonic()
        async with cls._baseinfo_local_lock:
            snapshot = cls._baseinfo_local_snapshot
            if snapshot is not None and (now - cls._baseinfo_local_at) < cls.BASEINFO_LOCAL_TTL:
                return dict(snapshot)
            if cls._baseinfo_local_fail_at and (now - cls._baseinfo_local_fail_at) < cls.BASEINFO_FAIL_BACKOFF:
                return dict(snapshot) if snapshot is not None else SystemInfoCollector.local_fallback_fields()
            try:
                snapshot = await SystemInfoCollector().collect_local_fields(virtualization)
                cls._baseinfo_local_snapshot = snapshot
                cls._baseinfo_local_at = now
                cls._baseinfo_local_fail_at = 0.0
            except Exception as e:
                Logger.debug(f"BaseInfo local 组探测失败, 沿用上次成功值: {e}", 11)
                cls._baseinfo_local_fail_at = now
                if snapshot is None:
                    snapshot = SystemInfoCollector.local_fallback_fields()
            return dict(snapshot)

    @classmethod
    async def get_baseinfo_net_snapshot(cls) -> Dict[str, Any]:
        """取 T 级 net 组快照 (3600s TTL), 失败保留上次成功值并退避 60s"""
        if cls._baseinfo_net_lock is None:
            cls._baseinfo_net_lock = asyncio.Lock()
        now = time.monotonic()
        async with cls._baseinfo_net_lock:
            snapshot = cls._baseinfo_net_snapshot
            if snapshot is not None and (now - cls._baseinfo_net_at) < cls.BASEINFO_CACHE_TTL:
                return dict(snapshot)
            if cls._baseinfo_net_fail_at and (now - cls._baseinfo_net_fail_at) < cls.BASEINFO_FAIL_BACKOFF:
                return dict(snapshot) if snapshot is not None else SystemInfoCollector.net_fallback_fields()
            try:
                snapshot = await SystemInfoCollector().collect_net_fields()
                cls._baseinfo_net_snapshot = snapshot
                cls._baseinfo_net_at = now
                cls._baseinfo_net_fail_at = 0.0
            except Exception as e:
                Logger.debug(f"BaseInfo net 组探测失败, 沿用上次成功值: {e}", 11)
                cls._baseinfo_net_fail_at = now
                if snapshot is None:
                    snapshot = SystemInfoCollector.net_fallback_fields()
            return dict(snapshot)

    # 服务监听配置
    HOST = os.getenv("HOST", "0.0.0.0")
    PORT = int(os.getenv("KPORT") or os.getenv("PORT") or os.environ.get('SERVER_PORT') or 8000)

    # KMODE 启动模式: 1=启动时自动创建临时隧道并开启 stdin /domain 指令监听;
    # 2=启动时自动创建临时隧道并把域名上报至 shz.al (全程静默);
    # 1q/1quic、2q/2quic=对应数字模式且启动隧道走 QUIC (UDP/7844) 边缘传输 (详见 docs/API.MD 第九节)。
    # KMODE 归一化为数字 ('1q'→'1', '2q'→'2'), KMODE_QUIC 是其后缀派生的内部开关 —— KMODE 只影响
    # 启动行为; /api/argo 创建隧道时经请求体 quic 字段独立选择传输; '0q'/'3q' 等组合不存在
    # (按非法值处理, 消费点等值比较落回 0)
    KMODE_QUIC = bool(re.match(r"^[12]q(?:uic)?$", os.getenv("KMODE", "").strip(), re.IGNORECASE))
    KMODE = os.getenv("KMODE", "0").strip() or "0"
    KMODE = KMODE[0] if KMODE_QUIC else KMODE
    # KMODE=2: shz.al 自定义名 (可预测 URL 的组成部分); KNAME_KEY 缺省复用 KNAME
    KNAME = os.getenv("KNAME", "").strip()
    KNAME_KEY = os.getenv("KNAME_KEY", "").strip()
    # 域名文件路径, 缺省 $HOME/domain.txt, 支持 $HOME / ~ 前缀
    KPATH = os.getenv("KPATH", "")

    # KMODE=3 kisama-hub 中继 (docs/API.MD 十二): KHUB=hub 基址 (ws/wss 由 scheme 推导),
    # KNAME 复用为 hub 注册名 (独立于 shz.al 的校验, hub_kname_error 判定);
    # KHUB_PORTS=HUB 组反代白名单 env 下限 (逗号分隔, 缺省空=禁用; 非法条目忽略, activate 时提示),
    # 只约束 hub 链路端口反代 (/{KNAME}/{PORT}/*);
    # KPROXY_PORTS=本地组反代白名单 env 下限 (0.6.7 续批六分组口径), 只约束本地路由
    # /api/proxy/{port} 与 /api/proxyws/{port}; 两组互不影响 (docs/API.MD 11.2.2);
    # 重试/心跳/限额与 argo 同风格 env 可调
    KHUB = os.getenv("KHUB", "").strip()
    KHUB = KHUB if is_shzal_hub_alias(KHUB) else KHUB.rstrip("/")
    # KHUB_PUBLIC_URL=hub 对面板/客户端暴露的公网基址覆盖值 (可选, 0.6.6 续批二): 注册时经 public_url 字段
    # 上报给 hub, hub 拼订阅/页面/ack url 时优先用它; 未配置时缺省自动上报本轮实际 Hub 基址, 本变量
    # 用于内网 KHUB 等派生值 ≠ 公网地址的部署; 非法值告警并回退本轮实际 Hub 基址
    KHUB_PUBLIC_URL = os.getenv("KHUB_PUBLIC_URL", "").strip().rstrip("/")
    # KHUB_GROUP=节点分组 (可选, 0.6.10 起): 注册时经 group 字段上报, hub /sub 可按组过滤订阅
    # (docs/API.MD 12.2/12.3); 空缺省=根组 (无组, 行为与不配置完全一致); 与 11.2.8 反代白名单
    # 分组无关; 非法值在 HubTunnelManager 构造时告警回退根组, 不阻断注册
    KHUB_GROUP = os.getenv("KHUB_GROUP", "").strip().lower()
    KHUB_PORTS = tuple(sorted({
        int(p.strip()) for p in os.getenv("KHUB_PORTS", "").split(",")
        if p.strip().isdigit() and 1 <= int(p.strip()) <= 65535
    }))
    KPROXY_PORTS = tuple(sorted({
        int(p.strip()) for p in os.getenv("KPROXY_PORTS", "").split(",")
        if p.strip().isdigit() and 1 <= int(p.strip()) <= 65535
    }))
    KISAMA_HUB_RETRY_BASE_SECONDS = float(os.getenv("KISAMA_HUB_RETRY_BASE_SECONDS", "2") or 2)
    KISAMA_HUB_RETRY_MAX_SECONDS = float(os.getenv("KISAMA_HUB_RETRY_MAX_SECONDS", "60") or 60)
    KISAMA_HUB_PING_INTERVAL = float(os.getenv("KISAMA_HUB_PING_INTERVAL", "20") or 20)
    KISAMA_HUB_RELAY_TIMEOUT = float(os.getenv("KISAMA_HUB_RELAY_TIMEOUT", "60") or 60)
    KISAMA_HUB_MAX_BODY = int(os.getenv("KISAMA_HUB_MAX_BODY", str(64 * 1024 * 1024)) or 64 * 1024 * 1024)

    # 内置加密 DNS (DoH, docs/API.MD 3.5): off=系统解析 (默认, 零行为变化);
    # on=全部出站域名解析走 DoH JSON API 防污染。KISAMA_DOH_SERVERS 逗号分隔自定义
    # DoH 服务器链, 缺省 阿里 223.5.5.5 → Cloudflare 1.1.1.1 → Google 8.8.8.8
    DNS_MODE = os.getenv("KISAMA_DNS", "off").strip().lower()
    DOH_SERVERS = os.getenv("KISAMA_DOH_SERVERS", "").strip()

    # 代理版本信息
    AGENT_VERSION = os.getenv("AGENT_VERSION", "0.7.5-python")
    
    # ================= 启动校验 =================
    
    @classmethod
    def validate(cls, raise_error: bool = False):
        """启动前校验关键配置。

        非 DEBUG 下密钥缺失/非法必须 fail-closed (拒绝启动, 绝不降级明文/免签)。独立进程入口
        (lifespan / main) 默认把错误转成 [FATAL] + 退出 1; 嵌入式宿主 (raise_error=True) 改抛
        _StartupError 可读异常, 绝不 sys.exit/os._exit 杀宿主 (P0-7)。"""
        if not cls.DEBUG:
            errors = []

            if not cls.ECDSA_PUBLIC_KEY_PEM:
                errors.append("ECDSA_PUBKEY: 未设置环境变量且文件 keys/agent_ecdsa_pub.pem 不存在")
            else:
                try:
                    CryptoManager._load_ecdsa_pubkey(cls.ECDSA_PUBLIC_KEY_PEM)
                except Exception as e:
                    errors.append(f"ECDSA_PUBKEY invalid: {e}")

            if not cls.ECIES_PUBLIC_KEY_PEM:
                errors.append("ECIES_PUBKEY: 未设置环境变量且文件 keys/agent_ecies_pub.b64 不存在")
            else:
                try:
                    CryptoManager.validate_ecies_pubkey(cls.ECIES_PUBLIC_KEY_PEM)
                except Exception as e:
                    errors.append(f"ECIES_PUBKEY invalid: {e}")

            if errors:
                if raise_error:
                    raise _StartupError("配置校验失败 (非DEBUG模式必须配置密钥): " + "; ".join(errors)
                                        + "; 解决方法: 设置环境变量 ECDSA_PUBKEY/ECIES_PUBKEY, 或将密钥文件放入 ./keys/")
                Logger.error("❌ 配置校验失败 (非DEBUG模式必须配置密钥):")
                for err in errors:
                    Logger.error(f"   • {err}")
                Logger.info("\n💡 解决方法:")
                Logger.info("   1. 设置环境变量: export ECDSA_PUBKEY='-----BEGIN PUBLIC KEY-----...'")
                Logger.info("   2. 或将密钥文件放入 ./keys/ 目录 (运行 generate_keys.py 生成)")
                _fatal_write("配置校验失败 (非DEBUG模式必须配置密钥); 详见上方日志")
                sys.exit(1)

# ============================================================================
# 🐚 统一 Shell 解析 (P0-4, js Shell 同构): exec / 终端 / 任务 / cron 共用一份结论
# ----------------------------------------------------------------------------
# 约定: 本文件任何位置不得再写死 "/bin/sh" —— distroless 类平台 (如 Prisma Compute) 的 /bin 与
# /usr/bin 是空的, 写死的路径要到 spawn 时才以 ENOENT 失败。统一从这里取 shell 规格:
#   { file, prefix_args }  启动命令前缀: exec → [file, *prefix_args, "-c", cmd]; 终端 → [file, *prefix_args]
#   source  'exec_shell' (EXEC_SHELL 显式指定) | 'path' (系统自带) | 'rootfs' (P1-1 自举) | 'none'
#   reason  source === 'none' 时的原因码 (caps 上报用)
# EXEC_SHELL 三态 (对齐 js): 未设置 / true / 1 / on → shell 模式 + 自动解析; false / 0 / off → direct
# (仅影响 exec, 终端仍需 shell); 其余取值 → 显式程序, 可带参数 ("操作者指定即权威", 缺失不回落不自举)
# ============================================================================
SHELL_WAIT_MS = 60 * 1000            # exec / 终端等待解析结论的上限 (首次自举要下载解包)
ROOTFS_RETRY_MS = 5 * 60 * 1000      # "无 shell" 结论的重试冷却 (容器启动初期网络未就绪时自愈)
_ROOTFS_MUSL_ARCH = {"x64": "x86_64", "amd64": "x86_64", "x86_64": "x86_64",
                     "arm64": "aarch64", "arm64v8": "aarch64", "aarch64": "aarch64"}


def _kisama_split_argv(s):
    """POSIX 风格切分 (单双引号与反斜杠转义), 供 EXEC_SHELL 取值与 direct 模式使用。
    未闭合的引号宽容处理到行尾 (js splitArgv 同语义; shlex 对该形态抛异常)"""
    out, cur, has, quote = [], "", False, None
    for i, c in enumerate(s):
        if quote:
            if c == quote:
                quote = None
                continue
            if c == "\\" and quote == '"' and i + 1 < len(s) and s[i + 1] in '"\\$`':
                cur += s[i + 1]
                continue
            cur += c
        elif c in ("'", '"'):
            quote = c
            has = True
        elif c == "\\" and i + 1 < len(s):
            cur += s[i + 1]
            has = True
        elif c.isspace():
            if has:
                out.append(cur)
                cur, has = "", False
        else:
            cur += c
            has = True
    if has:
        out.append(cur)
    return out


def _kisama_shell_quote(s):
    """写进 ash 脚本的路径一律加单引号 (内部单引号按 POSIX 惯例拆分转义)"""
    return "'" + str(s).replace("'", "'\\''") + "'"


def _kisama_is_executable_file(p):
    """可执行判定: 普通文件 + os.access(X_OK); 不使用子进程探测"""
    try:
        st = os.stat(p)
    except OSError:
        return False
    if not stat.S_ISREG(st.st_mode):
        return False
    try:
        return os.access(p, os.X_OK)
    except OSError:
        return False


class _Shell:
    """Shell 解析结论容器 (js Shell 同构)。所有状态由 _ShellResolver 写入; snapshot 供 caps 零探测读取"""
    def __init__(self):
        self.mode = None          # 'shell' | 'direct' (EXEC_SHELL=false)
        self.explicit = None      # EXEC_SHELL 显式指定: { file, prefix_args }
        self.exec = None          # exec / 任务 / cron 用的 shell 规格
        self.terminal = None      # 终端交互 shell 规格
        self.source = "none"
        self.reason = None
        self.resolved_at = None   # 最近一次解析结论的 monotonic 时间; None = 尚无结论或正在解析

    def snapshot(self):
        spec = self.terminal
        return {
            "mode": self.mode if self.mode == "direct" else "shell",
            "shell": " ".join([spec["file"], *spec.get("prefix_args", [])]) if spec else None,
            "source": self.source,
            "reason": self.reason,
        }


_SHELL = _Shell()
_SHELL_LOCK = threading.Lock()
_SHELL_PROMISE = None                # single-flight: 首次解析 (含可能的自举等待) 共用同一次
_SHELL_BOOTSTRAP_FN = None           # P1-1 自举函数 (缺省 None = 不自举); 单测可注入


def _shell_parse_setting(raw):
    """EXEC_SHELL 原始取值 → { mode, explicit? }"""
    v = ("" if raw is None else str(raw)).strip()
    if not v or v.lower() in ("true", "1", "on"):
        return {"mode": "shell"}
    if v.lower() in ("false", "0", "off"):
        return {"mode": "direct"}
    argv = _kisama_split_argv(v)
    return {"mode": "shell", "explicit": {"file": argv[0], "prefix_args": argv[1:]} if argv else None}


def _shell_find_on_path(name, env, is_exec):
    sep = ";" if os.name == "nt" else ":"
    for dir_path in str(env.get("PATH") or "").split(sep):
        if not dir_path:
            continue
        p = os.path.join(dir_path, name)
        if is_exec(p):
            return p
    return None


def _shell_resolve_sync(deps=None):
    """同步解析系统自带 shell (纯只读探测, 无子进程)。返回是否找到可用 shell; 结论写入 _SHELL。
    deps 仅供单测注入: { env, is_executable, platform }"""
    d = deps or {}
    env = d.get("env") or os.environ
    is_exec = d.get("is_executable") or _kisama_is_executable_file
    platform_name = d.get("platform") or platform.system()
    sh = _SHELL
    sh.exec = None
    sh.terminal = None
    sh.source = "none"
    sh.reason = None

    # 显式 EXEC_SHELL: 操作者指定即权威 —— 不存在时如实报错, 不回落系统 shell、不触发自举 (P0-4/D8)
    if sh.explicit:
        if is_exec(sh.explicit["file"]):
            sh.exec = sh.explicit
            sh.terminal = sh.explicit
            sh.source = "exec_shell"
            return True
        sh.reason = "exec_shell_missing: " + sh.explicit["file"]
        return False

    if platform_name == "Windows":
        # Windows: exec 保持既有 ComSpec 语义, 此处只为终端与 caps 记录 (PowerShell → COMSPEC → cmd.exe)
        comspec = env.get("COMSPEC") or "cmd.exe"
        system_root = env.get("SystemRoot") or r"C:\Windows"
        candidates = [
            os.path.join(system_root, "System32", "WindowsPowerShell", "v1.0", "powershell.exe"),
            comspec,
            os.path.join(system_root, "System32", "cmd.exe"),
        ]
        term = next((c for c in candidates if c and is_exec(c)), None)
        sh.exec = {"file": comspec, "prefix_args": []}
        sh.terminal = {"file": term or "cmd.exe", "prefix_args": []}
        sh.source = "path"
        return True

    # Unix: exec 维持 /bin/sh 优先; 终端维持 bash → zsh → ash → $SHELL → sh 的既有偏好
    sh_path = next((p for p in ("/bin/sh", "/usr/bin/sh") if is_exec(p)), None) \
        or _shell_find_on_path("sh", env, is_exec)
    advanced = next((p for p in ("/bin/bash", "/bin/zsh", "/bin/ash") if is_exec(p)), None)
    env_shell = env.get("SHELL")
    env_shell = env_shell if env_shell and is_exec(env_shell) else None
    if sh_path or advanced or env_shell:
        sh.exec = {"file": sh_path or advanced or env_shell, "prefix_args": []}
        sh.terminal = {"file": advanced or env_shell or sh_path, "prefix_args": []}
        sh.source = "path"
        return True
    sh.reason = "no_system_shell"
    return False


def _shell_apply_rootfs(spec):
    """P1-1 自举成功后由 RootfsBootstrap 调用: 整个进程的 shell 换成 rootfs 里的 busybox sh"""
    _SHELL.exec = spec
    _SHELL.terminal = spec
    _SHELL.source = "rootfs"
    _SHELL.reason = None


def _shell_command_argv(cmd):
    """exec / 任务 / cron 的启动参数: direct 模式把命令切成 argv; shell 模式 [file, *prefix, '-c', cmd]"""
    if _SHELL.mode == "direct":
        return _kisama_split_argv(cmd)
    if not _SHELL.exec:
        return None
    return [_SHELL.exec["file"], *_SHELL.exec.get("prefix_args", []), "-c", cmd]


def _shell_ensure_once(deps=None):
    """single-flight 解析 (在工作线程执行, 不阻塞事件循环)。返回是否找到可用 shell。
    上次"无 shell"的结论已过冷却期 → 丢弃缓存重新解析 (给自举一次重试机会; 显式 EXEC_SHELL 与
    direct 模式不在此列 —— 前者错误必须立即可见, 后者的 exec 本就不需要 shell)"""
    global _SHELL_PROMISE
    with _SHELL_LOCK:
        if _SHELL.mode is None:
            setting = _shell_parse_setting((deps or {}).get("raw_exec_shell", os.getenv("EXEC_SHELL")))
            _SHELL.mode = setting["mode"]
            _SHELL.explicit = setting.get("explicit")
        now = time.monotonic()
        if _SHELL_PROMISE is not None and _SHELL.resolved_at is not None \
                and _SHELL.source == "none" and not _SHELL.explicit \
                and (now - _SHELL.resolved_at) * 1000 > ROOTFS_RETRY_MS:
            _SHELL_PROMISE = None
        if _SHELL_PROMISE is not None:
            return _SHELL_PROMISE
        promise = {"event": threading.Event(), "result": None}

    def _run():
        global _SHELL_PROMISE
        try:
            found = _shell_resolve_sync(deps)
            if not found and not _SHELL.explicit:
                # 系统里没有任何 shell: 终端仍然需要一个 (direct 只影响 exec) → 尝试 P1-1 自举
                bootstrap = _SHELL_BOOTSTRAP_FN
                if bootstrap is not None:
                    try:
                        bootstrap()
                    except Exception as exc:
                        Logger.error(f"[Shell] 环境自举异常: {exc}")
            _SHELL.resolved_at = time.monotonic()
            promise["result"] = _SHELL.terminal is not None
        except Exception as exc:
            _SHELL.source = "none"
            _SHELL.reason = "shell_resolve_error: " + str(exc)
            _SHELL.resolved_at = time.monotonic()
            Logger.error(f"[Shell] 解析异常: {exc}")
            promise["result"] = False
        finally:
            promise["event"].set()
            # 不在这里清空 _SHELL_PROMISE —— 已得出结论的 promise 保留为缓存 (single-flight 的
            # 结论复用; 只有"无 shell"结论冷却到期才由 _shell_ensure_once 丢弃重解析)

    with _SHELL_LOCK:
        _SHELL_PROMISE = promise
        _SHELL.resolved_at = None      # 标记进行中
    threading.Thread(target=_run, daemon=True, name="kisama-shell-resolve").start()
    return promise


def _shell_ensure_bounded(timeout_ms=None, deps=None):
    """有上限地等待解析结论 (异步安全: 阻塞等待在工作线程上完成)。返回 True/False (已得出结论)
    或 None (仍在自举, 调用方按"环境尚未就绪"提示)"""
    if timeout_ms is None:
        timeout_ms = SHELL_WAIT_MS
    promise = _shell_ensure_once(deps)
    if promise["event"].wait(max(0.001, timeout_ms / 1000.0)):
        return promise["result"]
    return None


def _shell_ensure_sync(timeout_ms=None, deps=None):
    """同步入口 (工作线程/启动期): 有界等待并返回结论 (None = 超时仍无结论)"""
    return _shell_ensure_bounded(timeout_ms, deps)


def _host_capabilities():
    """环境能力快照 (baseinfo.caps, docs/API.MD 4.1 / 4.4.2, P1-2): 全部是进程内状态的一次读取,
    零探测 —— shell / 自举 / PTY 的结论一经得出就缓存在各自模块里, 这里只是拼装; 不进入 P/T 快照缓存"""
    sh = _SHELL.snapshot()
    # Python 终端用标准库 pty (POSIX) / ConPTY (Windows), 不涉及第三方 PTY 依赖
    pty_state = "ready" if (not _IS_WINDOWS or _KERNEL32 is not None) else "unavailable"
    return {
        "runtime": "python",
        "runtime_version": platform.python_version(),
        "shell": sh["shell"],
        "shell_mode": sh["mode"],
        "shell_source": sh["source"],
        "shell_reason": sh["reason"],
        "pty": "stdlib" if not _IS_WINDOWS else ("conpty" if _KERNEL32 is not None else "pipe"),
        "pty_state": pty_state,
        "pty_reason": None if pty_state == "ready" else "pty_unavailable",
        "rootfs": _ROOTFS.caps(),
        "pty_deps": {"state": "skipped", "dir": None},
        "managed": bool(_mgr_dir()),
        "persistent": bool(_PERSISTENT_ENABLED),
    }


_PERSISTENT_ENABLED = False   # TaskStore 启用快照 (TaskStore._resolve_config 更新; caps 零探测读取)


# ============================================================================
# 🏔️ 环境自举: Alpine minirootfs (P1-1, 仅补 shell; js RootfsBootstrap 同构)
# ----------------------------------------------------------------------------
# 系统里找不到任何 shell 时 (distroless 类平台的 /bin 与 /usr/bin 全空), exec 与终端无从谈起。
# 按需从 Alpine 官方 CDN 下载 minirootfs 到本进程专属目录, 解包后经 musl loader 启动其中的 busybox,
# 为每个 applet 生成包装脚本并前置到 PATH —— 之后 exec / 终端 / 任务都能照常执行命令。
#   * 不内嵌任何二进制: 源码保持干净, 依赖互联网; KISAMA_ROOTFS=off 关闭, 也可填整包 URL 覆盖缺省源
#   * 完整性: 仅 HTTPS (证书校验保持运行时缺省, 不提供关闭开关; 非 https 源直接拒绝 rootfs_source_insecure)
#     + 官方同名 .sha256 旁证文件, KISAMA_ROOTFS_SHA256 可指定必须匹配的校验值; 两者都没有则拒绝
#   * 仅补 shell (busybox applets): 绝不补 Python 或第三方依赖
#   * 任何一步失败都只降级为"无 shell + 原因码", 绝不阻塞启动; 失败后 ROOTFS_RETRY_MS 冷却后重试
# ============================================================================
ROOTFS_VERSION = "3.22.8"
ROOTFS_BASE_URL = "https://dl-cdn.alpinelinux.org/alpine/v3.22/releases"
ROOTFS_MAX_BYTES = 64 * 1024 * 1024
ROOTFS_MAX_TAR_BYTES = 512 * 1024 * 1024
ROOTFS_TIMEOUT_S = 180
ROOTFS_REDIRECTS = 3
ROOTFS_MARKER = ".agent-rootfs.json"
ROOTFS_CA_BUNDLES = (
    "/etc/ssl/certs/ca-certificates.crt",
    "/etc/pki/tls/certs/ca-bundle.crt",
    "/etc/ssl/ca-bundle.pem",
    "/etc/pki/ca-trust/extracted/pem/tls-ca-bundle.pem",
    "/etc/ssl/cert.pem",
)
_ROOTFS_MAX_PATH_BYTES = 127    # shebang 解释器路径内核上限
_ROOTFS_MAX_LINE_BYTES = 200    # shebang 整行内核上限


class _Rootfs:
    """rootfs 自举状态机 (js RootfsBootstrap 同构)。所有状态进程内缓存; caps 零探测读取"""
    def __init__(self):
        self.state = "idle"       # idle | disabled | pending | ready | failed
        self.reason = None
        self.detail = None
        self.dir = None
        self.bin_dir = None
        self.loader = None
        self.busybox = None
        self.version = None
        self.sha256 = None
        self.failed_at = None     # 最近一次失败结论的 monotonic 时间 (冷却只对已有结论计时)
        self._lock = threading.Lock()
        self._busy = False

    def caps(self):
        return {"state": self.state, "version": self.version,
                "reason": None if self.state == "ready" else self.reason, "dir": self.dir}

    def shell_spec(self):
        return ({"file": self.loader, "prefix_args": [self.busybox, "sh"]}
                if self.loader and self.busybox else None)


_ROOTFS = _Rootfs()


def _rootfs_enabled(env=None):
    env = env if env is not None else os.environ
    return (env.get("KISAMA_ROOTFS") or "").strip().lower() != "off"


def _rootfs_source_url(env=None):
    """缺省源随架构推导; KISAMA_ROOTFS 填 https URL 时整包覆盖; 明文源一律拒绝 (D3: rootfs_source_insecure)"""
    env = env if env is not None else os.environ
    custom = (env.get("KISAMA_ROOTFS") or "").strip()
    if custom:
        if not custom.lower().startswith("https://"):
            raise _RootfsError("rootfs_source_insecure", f"只允许 https 源, 拒绝明文: {custom}")
        return {"url": custom, "version": "custom"}
    arch = _ROOTFS_MUSL_ARCH.get(platform.machine()) or _ROOTFS_MUSL_ARCH.get(platform.machine().lower())
    if not arch:
        raise _RootfsError("rootfs_arch_unsupported", f"架构 {platform.machine()} 无对应 minirootfs")
    return {"url": f"{ROOTFS_BASE_URL}/{arch}/alpine-minirootfs-{ROOTFS_VERSION}-{arch}.tar.gz",
            "version": ROOTFS_VERSION}


class _RootfsError(Exception):
    def __init__(self, code, message):
        super().__init__(message)
        self.code = code
        self.message = message


def _rootfs_https_fetch(url, max_bytes=ROOTFS_MAX_BYTES, timeout_s=ROOTFS_TIMEOUT_S,
                        redirects=ROOTFS_REDIRECTS):
    """HTTPS 取回内存 (大小上限 + 总超时, 跟随 ≤3 次跳转且每跳仍须 https)。只允许 https —— 不给明文源留口子"""
    parsed = urlsplit(url)
    if parsed.scheme != "https":
        raise _RootfsError("rootfs_source_insecure", f"只允许 https 源: {url}")
    import http.client
    import ssl as _ssl
    last_err = None
    for _hop in range(redirects + 1):
        parsed = urlsplit(url)
        if parsed.scheme != "https":
            raise _RootfsError("rootfs_source_insecure", f"跳转后仍必须是 https: {url}")
        conn = None
        try:
            ctx = _ssl.create_default_context()   # 系统缺省证书校验, 不提供关闭开关
            conn = http.client.HTTPSConnection(parsed.hostname, parsed.port or 443,
                                               timeout=timeout_s, context=ctx)
            path = parsed.path or "/"
            if parsed.query:
                path += "?" + parsed.query
            conn.request("GET", path, headers={"accept": "*/*",
                                               "user-agent": f"kisama-agent/{Config.AGENT_VERSION}"})
            resp = conn.getresponse()
            if resp.status in (301, 302, 303, 307, 308):
                location = resp.getheader("Location")
                resp.read()
                if not location:
                    raise _RootfsError("rootfs_download_failed", f"跳转缺少 Location: HTTP {resp.status}")
                url = urllib.parse.urljoin(url, location)
                continue
            if resp.status != 200:
                raise _RootfsError("rootfs_download_failed", f"下载失败: HTTP {resp.status}")
            data = resp.read(max_bytes + 1)
            if len(data) > max_bytes:
                raise _RootfsError("rootfs_download_failed", f"响应超过大小上限 ({max_bytes} 字节)")
            return data
        except _RootfsError:
            raise
        except OSError as exc:
            last_err = exc
            raise _RootfsError("rootfs_download_failed", f"下载失败: {exc}") from exc
        finally:
            if conn is not None:
                try:
                    conn.close()
                except Exception:
                    pass
    raise _RootfsError("rootfs_download_failed", f"跳转超过上限 ({redirects}); 最后错误: {last_err}")


def _rootfs_parse_sha256_file(text):
    m = re.match(r"^\s*([0-9a-fA-F]{64})\b", str(text or "").strip())
    return m.group(1).lower() if m else None


def _rootfs_inflate(buf):
    """.tar.gz → tar: 带解压输出上限 (gzip 炸弹防线)。已是裸 tar 则原样返回"""
    if len(buf) < 2 or buf[0] != 0x1F or buf[1] != 0x8B:
        return buf
    import zlib
    try:
        decomp = zlib.decompressobj(16 + zlib.MAX_WBITS)   # gzip 容器
        out = decomp.decompress(buf, ROOTFS_MAX_TAR_BYTES + 1)
        if len(out) > ROOTFS_MAX_TAR_BYTES:
            raise _RootfsError("rootfs_extract_failed", "解压输出超过上限")
        # 未消费完说明输出会超过上限 (或流截断), 直接按超限处理
        if not decomp.eof:
            more = decomp.decompress(b"", 1)
            if more:
                raise _RootfsError("rootfs_extract_failed", "解压输出超过上限")
            raise _RootfsError("rootfs_extract_failed", "gzip 数据截断")
        return out
    except _RootfsError:
        raise
    except Exception as exc:
        raise _RootfsError("rootfs_extract_failed", f"gzip 解压失败: {exc}") from exc


def _rootfs_extract_tar(buf, dest):
    """最小 tar 解包 (ustar / GNU 长文件名 / pax 头跳过): 只创建普通文件、目录与符号链接;
    拒绝 .. 与绝对路径落点逃逸, 绝对链接目标重写为根内相对, 权限去掉 setuid/setgid/sticky 位。
    返回统计 { files, dirs, links, skipped }"""
    stats = {"files": 0, "dirs": 0, "links": 0, "skipped": 0}
    dest_abs = os.path.abspath(dest)
    total_written = 0

    def target_of(name):
        parts = []
        for seg in str(name or "").replace("\\", "/").split("/"):
            if not seg or seg == ".":
                continue
            if seg == "..":
                return None
            parts.append(seg)
        if not parts:
            return None
        abs_path = os.path.join(dest_abs, *parts)
        rel = os.path.relpath(abs_path, dest_abs)
        if rel == ".." or rel.startswith(".." + os.sep) or os.path.isabs(rel):
            return None
        return abs_path

    field = lambda h, start, ln: h[start:start + ln].split(b"\0")[0].decode("utf-8", "replace")
    off = 0
    long_name = None
    long_link = None
    while off + 512 <= len(buf):
        h = buf[off:off + 512]
        if h.count(0) == 512:
            break
        try:
            size = int(field(h, 124, 12).strip() or "0", 8) or 0
        except ValueError:
            size = 0
        type_flag = chr(h[156]) if h[156] else "0"
        data_off = off + 512
        padded = ((size + 511) // 512) * 512
        data = lambda: buf[data_off:data_off + size].split(b"\0")[0].decode("utf-8", "replace")
        if type_flag == "L":
            long_name = data()
        elif type_flag == "K":
            long_link = data()
        elif type_flag not in ("x", "g"):
            prefix = field(h, 345, 155)
            name = long_name or ((prefix.rstrip("/") + "/" + field(h, 0, 100)) if prefix else field(h, 0, 100))
            linkname = long_link or field(h, 157, 100)
            target = target_of(name)
            if target is None:
                if type_flag != "5":
                    stats["skipped"] += 1
            elif type_flag == "5":
                os.makedirs(target, exist_ok=True)
                stats["dirs"] += 1
            elif type_flag == "2":
                lt = linkname
                if linkname.startswith("/"):
                    abs_target = target_of(linkname)
                    if abs_target is None:
                        stats["skipped"] += 1
                        lt = None
                    else:
                        lt = os.path.relpath(abs_target, os.path.dirname(target))
                elif lt:
                    resolved = os.path.abspath(os.path.join(os.path.dirname(target), lt))
                    rel = os.path.relpath(resolved, dest_abs)
                    if rel == ".." or rel.startswith(".." + os.sep):
                        stats["skipped"] += 1
                        lt = None
                if lt:
                    os.makedirs(os.path.dirname(target), exist_ok=True)
                    try:
                        os.remove(target)
                    except OSError:
                        pass
                    try:
                        os.symlink(lt, target)
                        stats["links"] += 1
                    except OSError:
                        # Windows 无特权时以占位文件落地 (内容为目标路径), 语义由单测另行注入验证
                        try:
                            with open(target, "w", encoding="utf-8") as f:
                                f.write(lt)
                            stats["links"] += 1
                        except OSError:
                            stats["skipped"] += 1
            elif type_flag in ("0", "\0", "7"):
                os.makedirs(os.path.dirname(target), exist_ok=True)
                try:
                    mode = int(field(h, 100, 8).strip() or "644", 8)
                except ValueError:
                    mode = 0o644
                payload = buf[data_off:data_off + size]
                total_written += len(payload)
                if total_written > ROOTFS_MAX_TAR_BYTES:
                    raise _RootfsError("rootfs_extract_failed", "解压输出超过上限")
                with open(target, "wb") as f:
                    f.write(payload)
                os.chmod(target, 0o755 if mode & 0o111 else 0o644)   # 剥离 setuid/setgid/sticky
                stats["files"] += 1
            elif type_flag == "1" and linkname:
                src = target_of(linkname)
                if not src or not os.path.isfile(src):
                    stats["skipped"] += 1
                else:
                    os.makedirs(os.path.dirname(target), exist_ok=True)
                    shutil.copyfile(src, target)
                    stats["files"] += 1
            else:
                stats["skipped"] += 1
            long_name = None
            long_link = None
        off = data_off + padded
    return stats


def _rootfs_candidate_dirs(env=None):
    """候选自举目录: KISAMA_ROOTFS_DIR 指定 → <DATA>/kisama-rootfs → $XDG_CACHE_HOME/kisama-rootfs
    → $HOME/.cache/kisama-rootfs → 系统临时目录/kisama-rootfs (js candidateDirs 同构)"""
    env = env if env is not None else os.environ
    explicit = (env.get("KISAMA_ROOTFS_DIR") or "").strip()
    if explicit:
        return [os.path.abspath(explicit)]
    bases = []
    managed = env.get("KISAMA_MANAGED")
    if managed:
        bases.append(managed)
    xdg = env.get("XDG_CACHE_HOME")
    if xdg:
        bases.append(xdg)
    home = env.get("HOME") or env.get("USERPROFILE")
    if home:
        bases.append(os.path.join(home, ".cache"))
    bases.append(tempfile.gettempdir())
    seen, out = set(), []
    for b in bases:
        if b and b not in seen:
            seen.add(b)
            out.append(os.path.join(b, "kisama-rootfs"))
    return out


def _rootfs_prepare_dir(dir_path):
    """目录可建、可写且属于当前用户 → None; 否则返回原因文本"""
    try:
        os.makedirs(dir_path, exist_ok=True)
    except OSError as exc:
        return f"mkdir {exc}"
    try:
        st = os.stat(dir_path)
        if not stat.S_ISDIR(st.st_mode):
            return "not a directory"
        geteuid = getattr(os, "geteuid", None)
        if geteuid is not None and st.st_uid != geteuid():
            return f"owned by uid {st.st_uid}"
    except OSError as exc:
        return f"stat {exc}"
    probe = os.path.join(dir_path, f".probe-{os.getpid()}")
    try:
        fd = os.open(probe, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        os.close(fd)
        os.remove(probe)
    except OSError as exc:
        return f"write {exc}"
    return None


def _rootfs_path_problem(dir_path):
    """目录形态是否容得下 shebang 包装: 内核对解释器路径与整行都有上限, 含空白的路径直接不可用。
    可用返回 None, 否则返回原因码"""
    arch = _ROOTFS_MUSL_ARCH.get(platform.machine()) or _ROOTFS_MUSL_ARCH.get(platform.machine().lower())
    rootfs = os.path.join(dir_path, "rootfs")
    loader = os.path.join(rootfs, "lib", f"ld-musl-{arch}.so.1")

    def fits(arg):
        return (len(loader.encode("utf-8")) <= _ROOTFS_MAX_PATH_BYTES
                and len(f"#!{loader} {arg}".encode("utf-8")) <= _ROOTFS_MAX_LINE_BYTES)

    if re.search(r"\s", dir_path):
        return "rootfs_path_invalid"
    if not fits(os.path.join(rootfs, "bin", "busybox")) or not fits(os.path.join(dir_path, "sh")):
        return "rootfs_path_too_long"
    return None


def _rootfs_run(loader, busybox, args, timeout=20):
    """试跑 / busybox --list (subprocess.run, 不经 shell)。返回 {status, stdout, stderr, error_code}"""
    try:
        res = subprocess.run([loader, busybox, *args], capture_output=True, timeout=timeout)
        return {"status": res.returncode,
                "stdout": res.stdout.decode("utf-8", "replace"),
                "stderr": res.stderr.decode("utf-8", "replace"),
                "error_code": None}
    except PermissionError as exc:
        return {"status": None, "stdout": "", "stderr": "", "error_code": "EACCES"}
    except FileNotFoundError as exc:
        return {"status": None, "stdout": "", "stderr": "", "error_code": "ENOENT"}
    except subprocess.TimeoutExpired:
        return {"status": None, "stdout": "", "stderr": "", "error_code": "ETIMEDOUT"}
    except OSError as exc:
        code = getattr(exc, "errno", None)
        return {"status": None, "stdout": "", "stderr": "",
                "error_code": "EACCES" if code == errno.EACCES else str(code)}


def _rootfs_write_wrappers(rootfs_dir, applets):
    """包装: bin/ 下每个 applet 一个单行 shebang 脚本 + sh 垫片 (符号链接, Windows 无特权时普通文件占位)"""
    bin_dir = os.path.join(rootfs_dir, "bin")
    shim = os.path.join(rootfs_dir, "sh")
    line = f"#!{_ROOTFS.loader} {_ROOTFS.busybox}"
    os.makedirs(bin_dir, exist_ok=True)
    try:
        os.remove(shim)
    except OSError:
        pass
    try:
        os.symlink(_ROOTFS.busybox, shim)
    except OSError:
        with open(shim, "w", encoding="utf-8") as f:
            f.write(_ROOTFS.busybox)
    for a in applets:
        wrapper = os.path.join(bin_dir, a)
        with open(wrapper, "w", encoding="utf-8") as f:
            f.write(line + "\n")
        os.chmod(wrapper, 0o755)
    _ROOTFS.bin_dir = bin_dir
    return len(applets)


def _rootfs_apply_env(env=None):
    """自举结果对整个进程生效: 包装目录前置到 PATH, SHELL 指向其中的 sh (之后的子进程都按名字找得到命令)"""
    env = env if env is not None else os.environ
    bin_dir = _ROOTFS.bin_dir
    sep = ";" if os.name == "nt" else ":"
    current = env.get("PATH") or ""
    if bin_dir not in current.split(sep):
        env["PATH"] = bin_dir + sep + (current or "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin")
    env["SHELL"] = os.path.join(bin_dir, "sh")


def _rootfs_bootstrap_once(env=None):
    """单次自举流程 (下载 → 校验 → 解包 → 试跑 → 包装 → PATH/SHELL → marker)。失败抛 _RootfsError"""
    env = env if env is not None else os.environ
    arch = _ROOTFS_MUSL_ARCH.get(platform.machine()) or _ROOTFS_MUSL_ARCH.get(platform.machine().lower())
    pin = (env.get("KISAMA_ROOTFS_SHA256") or "").strip().lower()
    source = _rootfs_source_url(env)
    candidates = _rootfs_candidate_dirs(env)
    rejected = []
    download = None   # 惰性下载: 首个需要解包的候选目录触发, 各候选共用同一份

    for dir_path in candidates:
        problem = _rootfs_path_problem(dir_path) or _rootfs_prepare_dir(dir_path)
        if problem:
            rejected.append((dir_path, problem, ""))
            continue
        rootfs = os.path.join(dir_path, "rootfs")
        marker_path = os.path.join(dir_path, ROOTFS_MARKER)
        marker = None
        try:
            with open(marker_path, "r", encoding="utf-8") as f:
                marker = json.loads(f.read())
        except (OSError, ValueError):
            marker = None
        reusable = bool(marker and marker.get("url") == source["url"]
                        and (not pin or marker.get("sha256") == pin)
                        and os.path.isdir(rootfs))
        if reusable:
            sha256 = marker.get("sha256")
        else:
            if download is None:
                tarball = _rootfs_https_fetch(source["url"])
                sha256 = hashlib.sha256(tarball).hexdigest()
                sidecar = None
                try:
                    sidecar = _rootfs_parse_sha256_file(
                        _rootfs_https_fetch(source["url"] + ".sha256").decode("utf-8", "replace"))
                except _RootfsError:
                    sidecar = None
                if pin and pin != sha256:
                    raise _RootfsError("rootfs_checksum_mismatch",
                                       f"sha256 {sha256} 与 KISAMA_ROOTFS_SHA256 不符")
                if not sidecar and not pin:
                    raise _RootfsError("rootfs_checksum_unavailable",
                                       "官方 .sha256 旁证文件无法获取或解析 (自定义源可设 KISAMA_ROOTFS_SHA256)")
                if sidecar and sidecar != sha256:
                    raise _RootfsError("rootfs_checksum_mismatch",
                                       f"sha256 {sha256} 与官方旁证 {sidecar} 不符")
                download = (tarball, sha256)
            tarball, sha256 = download
            staging = os.path.join(dir_path, f"rootfs.staging-{os.getpid()}")
            try:
                shutil.rmtree(staging, ignore_errors=True)
                stats = _rootfs_extract_tar(_rootfs_inflate(tarball), staging)
                if not stats["files"]:
                    raise _RootfsError("rootfs_extract_failed", "解包结果不含任何文件")
                shutil.rmtree(rootfs, ignore_errors=True)
                os.replace(staging, rootfs)
            except _RootfsError:
                shutil.rmtree(staging, ignore_errors=True)
                rejected.append((dir_path, "rootfs_extract_failed", ""))
                continue
            except OSError as exc:
                shutil.rmtree(staging, ignore_errors=True)
                rejected.append((dir_path, "rootfs_extract_failed", str(exc)))
                continue

        loader = os.path.join(rootfs, "lib", f"ld-musl-{arch}.so.1")
        busybox = os.path.join(rootfs, "bin", "busybox")
        if not (os.path.isfile(loader) and os.path.isfile(busybox)):
            rejected.append((dir_path, "rootfs_incomplete", ""))
            continue
        trial = _rootfs_run(loader, busybox, ["sh", "-c", "exit 0"])
        if trial["error_code"] == "EACCES" or (trial["status"] is not None and trial["status"] == 126):
            rejected.append((dir_path, "rootfs_noexec", ""))
            continue
        if trial["status"] != 0:
            rejected.append((dir_path, "rootfs_exec_failed",
                             f"exit {trial['status']} {trial['stderr'].strip()}"))
            continue
        _ROOTFS.dir = dir_path
        _ROOTFS.loader = loader
        _ROOTFS.busybox = busybox
        _ROOTFS.sha256 = sha256
        _ROOTFS.version = source["version"]
        break

    if not _ROOTFS.loader:
        codes = [c for _, c, _ in rejected]
        if codes and all(not c.startswith("rootfs_") for c in codes):
            reason = "rootfs_no_writable_dir"
        elif "rootfs_noexec" in codes:
            reason = "rootfs_noexec"
        else:
            reason = next((c for c in codes if c.startswith("rootfs_")), "rootfs_no_writable_dir")
        detail = "; ".join(f"{d} ({c})" for d, c, _ in rejected) or "没有候选自举目录"
        raise _RootfsError(reason, f"没有可用的自举目录: {detail}")

    listed = _rootfs_run(_ROOTFS.loader, _ROOTFS.busybox, ["--list"])
    applets = [s.strip() for s in (listed.get("stdout") or "").split("\n") if s.strip()]
    applets = [a for a in applets if re.fullmatch(r"[\w.+-]+", a)]
    if not applets:
        raise _RootfsError("rootfs_applets_unavailable", "busybox --list 无输出")
    _rootfs_write_wrappers(_ROOTFS.dir, applets)
    _rootfs_apply_env(env)
    try:
        with open(os.path.join(_ROOTFS.dir, ROOTFS_MARKER), "w", encoding="utf-8") as f:
            json.dump({"url": source["url"], "sha256": _ROOTFS.sha256, "arch": arch,
                       "at": int(time.time())}, f)
    except OSError:
        pass   # marker 写失败不阻断: 下次启动会重新下载
    return True


def _rootfs_ensure(env=None):
    """触发自举 (single-flight, 成败都缓存在进程内)。成功时 shell 已切换为 rootfs 的 busybox sh。
    失败不是永久判死: 冷却 ROOTFS_RETRY_MS 之后的下一次调用重试; KISAMA_ROOTFS=off 恒 disabled"""
    if _ROOTFS.state == "ready":
        return True
    now = time.monotonic()
    if _ROOTFS.failed_at is not None and _ROOTFS.state != "disabled" \
            and (now - _ROOTFS.failed_at) * 1000 > ROOTFS_RETRY_MS:
        _ROOTFS.failed_at = None
        with _ROOTFS._lock:
            _ROOTFS._busy = False
    with _ROOTFS._lock:
        if _ROOTFS._busy:
            return _ROOTFS.state == "ready"   # single-flight: 并发调用直接取当前结论
        _ROOTFS._busy = True
    try:
        if not _rootfs_enabled(env):
            _ROOTFS.state = "disabled"
            _ROOTFS.reason = "rootfs_disabled"
            Logger.info("[Rootfs] KISAMA_ROOTFS=off, 环境自举已关闭")
            return False
        _ROOTFS.state = "pending"
        _ROOTFS.reason = None
        _ROOTFS.detail = None
        try:
            _rootfs_bootstrap_once(env)
        except _RootfsError as exc:
            _ROOTFS.state = "failed"
            _ROOTFS.reason = exc.code
            _ROOTFS.detail = exc.message
            _ROOTFS.failed_at = time.monotonic()
            Logger.error(f"[Rootfs] 自举失败 ({exc.code}): {exc.message}")
            return False
        except Exception as exc:
            _ROOTFS.state = "failed"
            _ROOTFS.reason = "rootfs_error"
            _ROOTFS.detail = str(exc)
            _ROOTFS.failed_at = time.monotonic()
            Logger.error(f"[Rootfs] 自举异常: {exc}")
            return False
        _ROOTFS.state = "ready"
        _ROOTFS.reason = None
        Logger.info(f"[Rootfs] 自举完成: {_ROOTFS.dir} (Alpine {_ROOTFS.version})")
        _shell_apply_rootfs(_ROOTFS.shell_spec())
        return True
    finally:
        with _ROOTFS._lock:
            _ROOTFS._busy = False


def _rootfs_bootstrap_hook():
    """P0-4 resolver 的自举入口 (系统无 shell 且未显式 EXEC_SHELL 时调用)"""
    try:
        _rootfs_ensure()
    except Exception as exc:
        Logger.error(f"[Shell] 环境自举异常: {exc}")


# 接线: Shell resolver 无系统 shell 时触发 rootfs 自举 (P1-1; 仅补 shell, 绝不补 Python/依赖)
_SHELL_BOOTSTRAP_FN = _rootfs_bootstrap_hook


# ============================================================================
#  日志类
# ============================================================================
def _resolve_log_level():
    # 日志阈值解析 (对齐 js/go): LOG_LEVEL 环境变量显式设置时优先生效 (0~3 标准四级,
    # 11~15 细分调试频道, 非法/越界回退 3); 未设置时 DEBUG=true 接管为 0 (调试全量),
    # 否则缺省 3 (生产只输出错误日志)
    raw = os.getenv("LOG_LEVEL", "").strip()
    if raw:
        try:
            level = int(raw)
        except ValueError:
            return 3
        return level if (0 <= level <= 3 or 11 <= level <= 15) else 3
    return 0 if Config.DEBUG else 3


class Logger:
    """日志处理器

    四级阈值体系 (对齐 js/go): DEBUG=0 / INFO=1 / WARN=2 / ERROR=3, 级别 >= 阈值才输出。
    细分调试频道占用高位 11~15 (与标准四级互不干扰):
    11=基本信息 12=WebSocket传输 13=终端日志 14=网络统计 15=磁盘统计。
    阈值语义: 0=全量(含全部调试频道); 1~3=标准四级; 11~15=常规日志全出 + 精确打开对应调试频道。
    """

    LEVEL_DEBUG, LEVEL_INFO, LEVEL_WARN, LEVEL_ERROR = 0, 1, 2, 3
    CHANNEL_BASE = 10                 # >=10 的级别视为细分调试频道
    _log_level = _resolve_log_level()

    @classmethod
    def set_log_level(cls, level: int):
        """设置日志级别 (0~3 标准四级, 11~15 细分调试频道)"""
        cls._log_level = level

    @classmethod
    def _enabled(cls, level: int) -> bool:
        # 统一输出判定: 标准四级用阈值比较 (级别 >= 阈值; 阈值 >=11 视为 1, 常规日志全出);
        # 调试频道 (11~15) 仅在阈值=0 (全量) 或阈值==频道 (精确打开) 时输出
        if level >= cls.CHANNEL_BASE:
            return cls._log_level == 0 or cls._log_level == level
        effective = cls._log_level if cls._log_level <= 3 else cls.LEVEL_INFO
        return level >= effective

    @classmethod
    def _log(cls, message: str, level: str = "INFO"):
        """基础日志方法"""
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        log_message = f"[{timestamp}] [{level}] {message}"
        if level == "ERROR":
            print(log_message, file=sys.stderr)
        else:
            print(log_message)

    @classmethod
    def debug(cls, message: str, channel: int = 11):
        """调试日志 (频道: 11=基本信息 12=WebSocket传输 13=终端日志 14=网络统计 15=磁盘统计)"""
        if cls._enabled(channel):
            cls._log(message, "DEBUG")

    @classmethod
    def info(cls, message: str):
        """信息日志"""
        if cls._enabled(cls.LEVEL_INFO):
            cls._log(message, "INFO")

    @classmethod
    def warning(cls, message: str):
        """警告日志"""
        if cls._enabled(cls.LEVEL_WARN):
            cls._log(message, "WARNING")

    @classmethod
    def error(cls, message: str):
        """错误日志"""
        if cls._enabled(cls.LEVEL_ERROR):
            cls._log(message, "ERROR")

    @classmethod
    def fatal(cls, message: str, exc=None):
        """致命错误 (P0-7): 无条件写 stderr, 不受 LOG_LEVEL 限制; 不抛出"""
        _fatal_write(message, exc)

# ============================================================================
# 🌐 内置加密 DNS (DoH): KISAMA_DNS=on 启用 (docs/API.MD 3.5)
# ============================================================================
# 出站域名解析统一走 DNS-over-HTTPS JSON API, 防御本地 DNS 污染/劫持:
# - 覆盖面: 包装 socket.getaddrinfo 即覆盖 aiohttp/urllib/http.client/socket 全部
#   进程内出站解析 (含 argo edge 连接与 KMODE 上报), IP 字面量与 AI_NUMERICHOST 直通;
# - 服务器链: 223.5.5.5(阿里) → 1.1.1.1(Cloudflare) → 8.8.8.8(Google), 可用
#   KISAMA_DOH_SERVERS 覆盖; 全部失败回落系统解析并限频告警 (可用性优先);
# - 缓存: 按 (主机, 地址族) 记忆应答, TTL 取应答值截断 [30,600]s, NXDOMAIN 负缓存 60s,
#   单服务器请求失败退避 60s; 解析期间持锁 (single-flight, agent 出站 QPS 低可接受)。
# - 安全: DoH 请求直连字面量 IP (空 ProxyHandler 不经环境代理), TLS 证书校验不降级;
#   不新增监听面/端点, 默认关闭。

DOH_SERVERS_DEFAULT = (
    "https://223.5.5.5/resolve",      # 阿里 DoH (国内直连快)
    "https://1.1.1.1/dns-query",      # Cloudflare DoH
    "https://8.8.8.8/resolve",        # Google DoH
)

_IPV6_USABLE = None


def _ipv6_usable():
    """本机 IPv6 可用性探测 (懒缓存): 建一次 AF_INET6 UDP 套接字即可, 仅供双栈排序参考。"""
    global _IPV6_USABLE
    if _IPV6_USABLE is None:
        try:
            s = socket.socket(socket.AF_INET6, socket.SOCK_DGRAM)
            s.close()
            _IPV6_USABLE = True
        except OSError:
            _IPV6_USABLE = False
    return _IPV6_USABLE


def _is_ip_literal(host):
    """IP 字面量判定 (容忍 [::1] 方括号形式): 字面量直通, 不触发 DoH (防递归)。"""
    if not isinstance(host, str) or not host:
        return False
    try:
        ipaddress.ip_address(host.strip().strip('[]'))
        return True
    except ValueError:
        return False


class SecureDns:
    """内置 DoH 解析器 (纯标准库, JSON API)。

    resolve() 返回 None 表示 DoH 服务器全部失败 (调用方应回落系统解析);
    返回 [] 表示 DoH 明确无记录 (NXDOMAIN/NODATA, 不回落以免被污染解析"复活")。
    """

    QUERY_TIMEOUT = 3.0     # 单 DoH 请求超时(秒)
    TTL_MIN = 30            # 应答 TTL 截断下限(秒)
    TTL_MAX = 600           # 应答 TTL 截断上限(秒)
    NEGATIVE_TTL = 60       # NXDOMAIN 负缓存(秒)
    SERVER_BACKOFF = 60     # 单服务器请求失败退避(秒)
    WARN_INTERVAL = 300     # 回落系统解析的告警限频(秒)

    def __init__(self, servers=None, query_fn=None):
        parsed = [s.strip().rstrip('/') for s in (servers or DOH_SERVERS_DEFAULT) if s and s.strip()]
        self.servers = parsed or list(DOH_SERVERS_DEFAULT)
        self._fail_until = [0.0] * len(self.servers)
        self._cache = {}                     # (host, af) -> (ips, expire_at)
        self._lock = threading.Lock()
        self._last_fallback_warn = 0.0
        self._query_fn = query_fn or self._doh_query

    # ---------------- 对外: 语义对齐 socket.getaddrinfo ----------------
    def getaddrinfo(self, host, port, family=0, type=0, proto=0, flags=0, orig=None):
        """域名经 DoH 解析后, 用原版 getaddrinfo 对 IP 生成规范结果元组 (完整保留
        family/type/proto/flags 语义); 字面量/直通情形原样转发。"""
        if orig is None:
            orig = _original_getaddrinfo
        if ((not isinstance(host, str)) or (not host) or _is_ip_literal(host)
                or (flags & getattr(socket, 'AI_NUMERICHOST', 0))):
            return orig(host, port, family, type, proto, flags)
        af = family or socket.AF_UNSPEC
        if af not in (socket.AF_INET, socket.AF_INET6, socket.AF_UNSPEC):
            return orig(host, port, family, type, proto, flags)
        ips = self.resolve(host, af)
        if ips is None:
            # DoH 全部服务器失败 → 回落系统解析 (可用性优先, 限频告警)
            self._warn_fallback(host)
            return orig(host, port, family, type, proto, flags)
        if not ips:
            # DoH 明确无记录: 不回落系统, 避免被污染解析复活
            raise socket.gaierror(getattr(socket, 'EAI_NONAME', -2),
                                  f'DNS: no record for {host} (secure dns)')
        results = []
        for ip in ips:
            try:
                results.extend(orig(ip, port, family, type, proto, flags))
            except socket.gaierror:
                continue
        if results:
            return results
        # 解析出的 IP 组不出规范结果 (极罕见) → 交回系统按原语义兜底
        return orig(host, port, family, type, proto, flags)

    # ---------------- 解析 + 缓存 ----------------
    def resolve(self, host, af):
        """返回按优先级排序的 IP 列表; None=DoH 全失败, []=明确无记录。"""
        key = (host, af)
        now = time.monotonic()
        with self._lock:
            ent = self._cache.get(key)
            if ent is not None and ent[1] > now:
                return list(ent[0])
        status, ips, ttl = self._query_all(host, af)
        with self._lock:
            if status == 'ok' and ips:
                self._cache[key] = (list(ips), now + min(max(ttl, self.TTL_MIN), self.TTL_MAX))
            elif status == 'nxdomain':
                self._cache[key] = ([], now + self.NEGATIVE_TTL)
            # 'error' 不缓存: 单服务器退避已防抖, 下次解析立即重试
            if status == 'error':
                return None
            return list(ips)

    def _query_all(self, host, af):
        """按地址族查询 A/AAAA。返回 (status, ips, min_ttl), status ∈ ok/nxdomain/error。"""
        want = []
        if af in (socket.AF_INET, socket.AF_UNSPEC):
            want.append((1, 4))      # A
        if af in (socket.AF_INET6, socket.AF_UNSPEC):
            want.append((28, 6))     # AAAA
        collected = {4: [], 6: []}
        ok_any = nxdomain_any = errored = False
        min_ttl = self.TTL_MAX
        for rtype, ver in want:
            st, ips, ttl = self._query_one(host, rtype)
            if st == 'ok' and ips:
                ok_any = True
                collected[ver] = ips
                min_ttl = min(min_ttl, ttl)
            elif st == 'nxdomain':
                nxdomain_any = True
            else:
                errored = True
        if ok_any:
            return ('ok', self._order_addresses(collected[6], collected[4]), min_ttl)
        if nxdomain_any and not errored:
            return ('nxdomain', [], 0)
        return ('error', [], 0)

    def _query_one(self, host, rtype):
        """按服务器链顺序查询单记录类型, 失败换下一台 (网络级失败退避 60s)。"""
        name = self._to_ascii(host)
        for idx, server in enumerate(self.servers):
            with self._lock:
                if time.monotonic() < self._fail_until[idx]:
                    continue
            try:
                data = self._query_fn(server, name, rtype)
            except Exception:
                self._mark_fail(idx)
                continue
            status = data.get('Status', 0) if isinstance(data, dict) else 1
            if status == 3:
                return ('nxdomain', [], 0)
            if status != 0:
                continue    # SERVFAIL 等服务端错误: 换下一台, 不退避
            ips, ttl = [], self.TTL_MAX
            for ans in (data.get('Answer') or []):
                if not isinstance(ans, dict) or ans.get('type') != rtype:
                    continue    # CNAME 链等无关记录
                ip = ans.get('data')
                if not isinstance(ip, str) or not self._valid_literal(ip, rtype):
                    continue
                ips.append(ip)
                try:
                    ttl = min(ttl, int(ans.get('TTL', self.TTL_MAX)))
                except (TypeError, ValueError):
                    pass
            if ips:
                # 去重保序
                return ('ok', list(dict.fromkeys(ips)), ttl)
            return ('nxdomain', [], 0)     # 应答成功但无该类型记录 (NODATA)
        return ('error', [], 0)

    def _mark_fail(self, idx):
        with self._lock:
            self._fail_until[idx] = time.monotonic() + self.SERVER_BACKOFF

    def _warn_fallback(self, host):
        now = time.monotonic()
        if now - self._last_fallback_warn >= self.WARN_INTERVAL:
            self._last_fallback_warn = now
            Logger.warning(f'🌐 KISAMA_DNS=on: 全部 DoH 服务器不可达, {host!r} 本次回落系统解析 (可用性优先)')

    @staticmethod
    def _order_addresses(v6, v4):
        """双栈排序: 对齐系统 RFC6724 惯例 v6 优先; IPv6 不可用时 v4 优先减少无谓尝试。"""
        v6, v4 = list(dict.fromkeys(v6)), list(dict.fromkeys(v4))
        if not v6:
            return v4
        if not v4:
            return v6
        return (v6 + v4) if _ipv6_usable() else (v4 + v6)

    @staticmethod
    def _valid_literal(data, rtype):
        try:
            ip = ipaddress.ip_address(data)
        except ValueError:
            return False
        return ip.version == (4 if rtype == 1 else 6)

    @staticmethod
    def _to_ascii(host):
        if host.isascii():
            return host
        try:
            return host.encode('idna').decode('ascii')
        except (UnicodeError, UnicodeDecodeError):
            return host

    @staticmethod
    def _doh_url(server, name, rtype):
        return f"{server}?name={urllib.parse.quote(name, safe='')}&type={rtype}"

    def _doh_query(self, server, name, rtype):
        """请求单个 DoH 服务器 (JSON API), 返回解析后的 dict; 网络/格式错误抛异常。"""
        url = self._doh_url(server, name, rtype)
        req = urllib.request.Request(url, headers={
            'accept': 'application/dns-json',
            'user-agent': f'kisama-agent/{Config.AGENT_VERSION}',
        })
        opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))   # 直连, 不经环境代理
        with opener.open(req, timeout=self.QUERY_TIMEOUT) as resp:
            if getattr(resp, 'status', 200) != 200:
                raise OSError(f'doh http status {resp.status}')
            return json.loads(resp.read().decode('utf-8'))


# ---------- 全局安装 (KISAMA_DNS=on 时生效, import 期一次性执行) ----------
_original_getaddrinfo = socket.getaddrinfo
_dns_hook = None   # 当前全局 SecureDns 实例 (None=未安装)


def install_dns_hook(force=None):
    """按 KISAMA_DNS/KISAMA_DOH_SERVERS 安装全局 getaddrinfo 钩子。

    off (默认): 不做任何事, 行为与系统解析完全一致; on: 包装 socket.getaddrinfo,
    全部进程内出站域名解析 (aiohttp/urllib/http.client/socket) 改走 DoH。
    幂等: 已安装时直接返回现有实例。返回 SecureDns 实例或 None。
    """
    global _dns_hook
    if _dns_hook is not None:
        return _dns_hook
    mode = Config.DNS_MODE if force is None else str(force).strip().lower()
    if mode != 'on':
        return None
    servers = None
    if Config.DOH_SERVERS:
        servers = [s.strip() for s in re.split(r'[,\s]+', Config.DOH_SERVERS) if s.strip()]
    _dns_hook = SecureDns(servers=servers)
    _dns = _dns_hook

    def _patched_getaddrinfo(host, port, family=0, type=0, proto=0, flags=0):
        return _dns.getaddrinfo(host, port, family, type, proto, flags,
                                orig=_original_getaddrinfo)

    socket.getaddrinfo = _patched_getaddrinfo
    Logger.info(f'🌐 内置加密 DNS 已启用 (DoH): {", ".join(_dns.servers)}')
    return _dns_hook


install_dns_hook()
# ============================================================================
# 🔐 加密模块: ECDSA签名验证 + ECIES加密
# ============================================================================
def build_signature_message(method: str, path: str, body_hash: str,
                            nonce: str, timestamp: str) -> str:
    """组装签名消息 (五版本统一): method\\npath\\nsha256hex(body)\\nnonce\\ntimestamp

    🔐 签名绑定 method/path/body 摘要，捕获的签名头无法改换请求体后重放。
    空请求体使用 sha256("")；/api/fileraw (大文件裸流) 客户端与服务端统一按空 body 计算。
    """
    if not body_hash:
        body_hash = hashlib.sha256(b"").hexdigest()
    return f"{method}\n{path}\n{body_hash}\n{nonce}\n{timestamp}"


class CryptoManager:
    """
    加密管理器 - 代理端专用
    - 只持有公钥，不存储任何私钥/敏感信息
    - 提供签名验证和响应加密能力
    """
    
    def __init__(self, ecdsa_pubkey_pem: str, ecies_pubkey_b64: str):
        # 1. 加载 ECDSA 公钥 (PEM格式)
        self.ecdsa_vk = self._load_ecdsa_pubkey(ecdsa_pubkey_pem)
        
        # 2. 加载 ECIES 公钥 (Base64/Hex/Raw Bytes 自动兼容)
        self.ecies_pubkey = None
        if ecies_pubkey_b64 and ecies_pubkey_b64.strip():
            raw = ecies_pubkey_b64.strip()
            try:
                # 尝试 Base64 解码 (推荐)
                if len(raw) > 32 and not all(c in '0123456789abcdefABCDEF' for c in raw):
                    self.ecies_pubkey = base64.b64decode(raw)
                else:
                    # 兼容 Hex 格式
                    self.ecies_pubkey = bytes.fromhex(raw)
            except Exception:
                # 兼容直接传入原始字节字符串
                self.ecies_pubkey = raw.encode('utf-8') if isinstance(raw, str) else raw
                
            if len(self.ecies_pubkey) not in (33, 65):
                Logger.warning(f"⚠️  警告: ECIES公钥长度异常 ({len(self.ecies_pubkey)}字节), 加密可能失败")

    @staticmethod
    def _load_ecdsa_pubkey(pem_or_der: str) -> VerifyingKey:
        """
        加载ECDSA公钥，支持PEM、DER(X.509)以及纯SEC1压缩/非SEC1压缩格式
        """
        pubkey_str = pem_or_der.strip()

        # 尝试1: PEM格式
        if "-----BEGIN PUBLIC KEY-----" in pubkey_str:
            try:
                return VerifyingKey.from_pem(pubkey_str)
            except Exception as e:
                raise ValueError(f"Invalid PEM public key: {e}")

        # 将无标头的数据统一提取出 bytes 供后续判断
        # 占位/非 latin1 内容 (如缺省 "ECDSA公钥内容") 的 encode('latin1') 会抛 UnicodeEncodeError ——
        # 转为可读的 ValueError (提示公钥缺失/非法), 不再让原始编码栈冒出来 (P0-7)
        try:
            clean_str = "".join(pubkey_str.split())
            key_bytes = base64.b64decode(clean_str, validate=True)
        except (binascii.Error, ValueError):
            try:
                key_bytes = pubkey_str.encode('latin1')
            except UnicodeEncodeError:
                raise ValueError(
                    "ECDSA 公钥缺失或非法 (内容不是 PEM / Base64 / DER / SEC1, "
                    "疑似未配置的占位值); 请设置 ECDSA_PUBKEY 或提供 keys/agent_ecdsa_pub.pem")

        # 尝试2: 标准 DER (X.509 ASN.1) 格式
        try:
            return VerifyingKey.from_der(key_bytes)
        except Exception:
            pass  # 不是标准的复合 DER 结构，继续向下

        # 🚀 尝试 3: 纯 SEC1 编码（包含 33字节压缩公钥 和 65字节未压缩公钥）
        # 压缩公钥通常以 \x02 或 \x03 开头，长度为 33 字节 (对于 P-256)
        # 未压缩公钥通常以 \x04 开头，长度为 65 字节
        if len(key_bytes) in (33, 65) and key_bytes[0] in (2, 3, 4):
            try:
                # 注意：此处必须明确指定你的项目用的曲线是什么 (P-256)
                return VerifyingKey.from_string(key_bytes, curve=TEMP_ECDSA_CURVE)
            except Exception as e:
                raise ValueError(f"Invalid raw SEC1/Compressed public key: {e}")

        # 全部失败
        raise ValueError(
            "Failed to load ECDSA public key. Please check:\n"
            "1. PEM format (starts with '-----BEGIN PUBLIC KEY-----')\n"
            "2. Standard X.509 DER in Base64\n"
            "3. Raw SEC1 Compressed (33 bytes) or Uncompressed (65 bytes) in Base64\n"
            f"Provided key length (decoded): {len(key_bytes)} bytes."
        )

    @staticmethod
    def validate_ecies_pubkey(pubkey_b64: str) -> bytes:
        """
        校验 ECIES 公钥格式，支持 Base64 或 Hex 编码。
        :param pubkey_b64: ECIES 公钥字符串
        :return: 解码后的公钥字节
        """
        if not pubkey_b64 or not pubkey_b64.strip():
            raise ValueError("ECIES public key is empty")

        raw = pubkey_b64.strip()
        try:
            if len(raw) > 32 and not all(c in '0123456789abcdefABCDEF' for c in raw):
                candidate = "".join(raw.split())
                key_bytes = base64.b64decode(candidate, validate=True)
            else:
                key_bytes = bytes.fromhex(raw)
        except Exception as e:
            raise ValueError(f"Invalid ECIES public key: {e}")

        if len(key_bytes) not in (33, 65):
            raise ValueError(
                f"Invalid ECIES public key length {len(key_bytes)} bytes; expected 33 or 65 bytes"
            )

        return key_bytes

    def verify_signature(self, method: str, path: str, body_hash: str,
                         nonce: str, timestamp: str, auth_token: str) -> bool:
        """
        验证请求签名
        :param method: HTTP 方法
        :param path: 请求路径 (不含 query)
        :param body_hash: 请求体 SHA256 hex (空请求体用 sha256("")；/api/fileraw 统一按空 body)
        :param nonce: 单次随机值 (防重放)
        :param timestamp: UTC时间戳字符串
        :param auth_token: Base64编码的ECDSA签名
        :return: 验证通过返回True，否则抛出异常
        """
        # 1. 时间窗口校验
        try:
            ts = int(timestamp)
            now = int(time.time())
            if abs(now - ts) > Config.TIMESTAMP_WINDOW:
                raise ValueError(f"Timestamp expired: diff={abs(now-ts)}s > {Config.TIMESTAMP_WINDOW}s")
        except ValueError as e:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail=f"Invalid timestamp: {str(e)}"
            )


        # 2. 签名校验: message = method\npath\nsha256hex(body)\nnonce\ntimestamp
        # 🔐 安全修复：签名绑定 method/path/body 摘要，捕获的签名头无法改换请求体后重放
        message = build_signature_message(method, path, body_hash, nonce, timestamp).encode('utf-8')
        #测试
        hash_obj = hashlib.sha256(message)
        Logger.debug(f"[Backend] message: {message!r}")
        Logger.debug(f"[Backend] SHA256: {hash_obj.hexdigest()}")
        try:
            # 将 Base64 字符串解码为原始字节
            signature = base64.b64decode(auth_token)
            
            # 🔥 核心增强：智能识别签名格式
            sig_length = len(signature)
            
            if sig_length == 64:
                # 命中：Web Crypto API 标准的 Raw 格式 (r + s)
                decode_method = sigdecode_string
                Logger.debug("[Auth] 侦测到 Raw 格式签名")
                
            elif sig_length > 64 and signature[0] == 0x30:
                # 命中：Python/OpenSSL 标准的 DER 格式 (以 0x30 开头)
                decode_method = sigdecode_der
                Logger.debug("[Auth] 侦测到 DER 格式签名")
                
            else:
                # 如果都不符合，可以兜底使用 DER 或者直接拒绝
                decode_method = sigdecode_der
            
            # 使用动态匹配到的解码器进行验签
            self.ecdsa_vk.verify(
                signature, 
                message, 
                hashfunc=hashlib.sha256, 
                sigdecode=decode_method
            )
        except BadSignatureError:
            Logger.info("❌ 签名验证失败: 坏签名")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Signature verification failed: bad signature"
            )
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail=f"Signature error: {str(e)}"
            )
        
        return True

    def identify_signer(self, method: str, path: str, body_hash: str,
                        nonce: str, timestamp: str, auth_token: str,
                        temp_vk: Optional[VerifyingKey] = None) -> str:
        """
        验证请求签名并识别密钥来源
        优先级: 控制端静态密钥 > 有效期内临时密钥
        :param method: HTTP 方法
        :param path: 请求路径 (不含 query)
        :param body_hash: 请求体 SHA256 hex (空请求体用 sha256("")；/api/fileraw 统一按空 body)
        :param temp_vk: 当前有效临时密钥的 ECDSA 公钥 (无则跳过临时校验)
        :return: "static" (静态密钥) 或 "temp" (临时密钥)
        :raises HTTPException 401: 时间戳非法或签名均不匹配
        """
        # 1. 时间窗口校验
        try:
            ts = int(timestamp)
            now = int(time.time())
            if abs(now - ts) > Config.TIMESTAMP_WINDOW:
                raise ValueError(f"Timestamp expired: diff={abs(now-ts)}s > {Config.TIMESTAMP_WINDOW}s")
        except ValueError as e:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail=f"Invalid timestamp: {str(e)}"
            )

        # 2. 签名校验: message = method\npath\nsha256hex(body)\nnonce\ntimestamp
        # 🔐 安全修复：签名绑定 method/path/body 摘要，捕获的签名头无法改换请求体后重放
        message = build_signature_message(method, path, body_hash, nonce, timestamp).encode('utf-8')
        hash_obj = hashlib.sha256(message)
        Logger.debug(f"[Backend] message: {message!r}")
        Logger.debug(f"[Backend] SHA256: {hash_obj.hexdigest()}")

        # 3. 依次尝试静态密钥 → 临时密钥
        if self._verify_with(self.ecdsa_vk, auth_token, message):
            Logger.debug("[Auth] 签名来源: static (控制端静态密钥)")
            return "static"
        if temp_vk is not None and self._verify_with(temp_vk, auth_token, message):
            Logger.debug("[Auth] 签名来源: temp (临时密钥)")
            return "temp"

        Logger.info("❌ 签名验证失败: 静态密钥与临时密钥均不匹配")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Signature verification failed: bad signature"
        )

    @staticmethod
    def _verify_with(vk: VerifyingKey, auth_token: str, message: bytes) -> bool:
        """
        使用指定公钥验签 (兼容 Raw 64字节 与 DER 两种签名格式)
        :return: True=验签通过, False=任何失败 (不抛异常)
        """
        try:
            signature = base64.b64decode(auth_token)
            sig_length = len(signature)

            if sig_length == 64:
                # 命中：Web Crypto API 标准的 Raw 格式 (r + s)
                decode_method = sigdecode_string
            elif sig_length > 64 and signature[0] == 0x30:
                # 命中：Python/OpenSSL 标准的 DER 格式 (以 0x30 开头)
                decode_method = sigdecode_der
            else:
                decode_method = sigdecode_der

            vk.verify(
                signature,
                message,
                hashfunc=hashlib.sha256,
                sigdecode=decode_method
            )
            return True
        except BadSignatureError:
            return False
        except Exception:
            return False
    
    def encrypt_response(self, data: Dict[str, Any], pubkey: Optional[bytes] = None) -> str:
        """
        加密响应数据
        :param data: 待加密的字典数据
        :param pubkey: 目标公钥字节 (临时密钥请求时传入临时 ECIES 公钥; None 时用控制端静态公钥)
        :return: DEBUG模式返回明文JSON，否则返回Base64编码的ECIES密文
        """
        target_pubkey = pubkey or self.ecies_pubkey

        if Config.DEBUG:
            # 调试模式: 明文返回 (模式头由中间件出口统一盖 x-encrypted: false)
            return json.dumps(data, ensure_ascii=False, default=str)
        if not target_pubkey:
            # 🌟 x-encrypted 模式位规范：生产模式禁止明文回退（防明文 body + true 出门），抛错转 500
            raise RuntimeError("ECIES public key not initialized, cannot encrypt response")
        
        try:
            # ECIES加密: 自动协商临时AES密钥加密数据
            plaintext = json.dumps(data, ensure_ascii=False, default=str).encode('utf-8')
            ciphertext = ecies_encrypt(target_pubkey, plaintext)
            return base64.b64encode(ciphertext).decode('ascii')
        except Exception as e:
            # 🌟 模式位规范：生产加密失败禁止明文回退，向上抛错由服务端转为 500（不发送 x-encrypted）
            raise RuntimeError(f"ECIES response encryption failed: {e}") from e
    def decrypt_data(combined_payload: str, key: bytes):
        """
        使用 AES-256-GCM 解密
        :param combined_payload: 加密函数返回的打包数据
        :param key: 32字节密钥
        :return: 解密后的明文字符串
        """
        try:
            # 1. 解码并提取参数
            raw_data = json.loads(base64.b64decode(combined_payload).decode('utf-8'))
            nonce = base64.b64decode(raw_data['nonce'])
            tag = base64.b64decode(raw_data['tag'])
            ciphertext = base64.b64decode(raw_data['ciphertext'])
            
            # 2. 创建解密器并验证
            cipher = AES.new(key, AES.MODE_GCM, nonce=nonce)
            
            # 3. 解密同时校验完整性
            # 如果密文或 tag 被篡改，这里会抛出 ValueError
            plaintext = cipher.decrypt_and_verify(ciphertext, tag)
            return plaintext.decode('utf-8')
        
        except ValueError:
            Logger.error("❌ 解密失败：数据可能被篡改或密钥错误")
            return None
        except Exception as e:
            Logger.error(f"❌ 异常: {e}")
            return None

    @staticmethod
    def encrypt_data(plaintext: bytes, key: bytes) -> str:
        """
        使用 AES-256-GCM 加密 (decrypt_data 的对称操作, 0.5.6 响应加密用, docs/API.MD 2.4)
        :param plaintext: 明文字节
        :param key: 32字节密钥
        :return: Base64(JSON{nonce, tag, ciphertext}) 密文字符串, nonce 每次随机 12 字节
        """
        nonce = get_random_bytes(12)
        cipher = AES.new(key, AES.MODE_GCM, nonce=nonce)
        ciphertext, tag = cipher.encrypt_and_digest(plaintext)
        payload = {
            "nonce": base64.b64encode(nonce).decode('ascii'),
            "tag": base64.b64encode(tag).decode('ascii'),
            "ciphertext": base64.b64encode(ciphertext).decode('ascii'),
        }
        return base64.b64encode(json.dumps(payload, separators=(',', ':')).encode('utf-8')).decode('ascii')


# 全局加密管理器实例
crypto = None


def init_crypto(raise_error: bool = False):
    """初始化全局加密管理器。

    非 DEBUG 下密钥缺失/非法 → 抛 _StartupError (独立入口转 [FATAL] + 退出 1, fail-closed 绝不降级明文);
    仅 DEBUG=true 时, 占位/非法公钥记录 WARN 并保持 crypto=None (既有免签明文行为, P0-7 明确化)。"""
    global crypto
    if crypto is not None:
        return crypto
    if Config.DEBUG:
        try:
            crypto = CryptoManager(Config.ECDSA_PUBLIC_KEY_PEM, Config.ECIES_PUBLIC_KEY_PEM)
        except Exception as exc:
            # DEBUG 降级: 占位/非法公钥不阻断启动 (认证整体豁免, 明文响应由中间件盖 x-encrypted: false);
            # 所有 crypto 调用点必须对 None 防护
            Logger.warning(f"⚠️ DEBUG 模式: 公钥加载失败, 加密管理器保持未初始化 (明文降级): {exc}")
            crypto = None
        return crypto
    try:
        crypto = CryptoManager(Config.ECDSA_PUBLIC_KEY_PEM, Config.ECIES_PUBLIC_KEY_PEM)
    except Exception as exc:
        crypto = None
        if raise_error:
            raise _StartupError(f"加密管理器初始化失败 (非DEBUG模式必须配置有效密钥): {exc}") from exc
        _fatal_write(f"加密管理器初始化失败 (非DEBUG模式必须配置有效密钥): {exc}")
        sys.exit(1)
    return crypto


def _generate_ecies_keypair() -> Tuple[bytes, bytes]:
    """
    生成 secp256k1 ECIES 密钥对，兼容 eciespy 各版本 API
    :return: (私钥 32 字节, 未压缩公钥 65 字节)
    """
    try:
        # 纯 Python 兜底 (ecdsa 库, 无需 coincurve/pycryptodome, 全平台可装)
        from ecdsa import SECP256k1, SigningKey as _EcdsaSigningKey
        _order = SECP256k1.order
        while True:
            secret = secrets.token_bytes(32)
            if 0 < int.from_bytes(secret, "big") < _order:
                pub = b"\x04" + _EcdsaSigningKey.from_string(secret, curve=SECP256k1).get_verifying_key().to_string()
                return secret, pub
    except Exception:
        pass
    try:
        # eciespy >= 0.4.5 新 API
        from ecies.keys import PrivateKey as EciesPrivateKey
        sk = EciesPrivateKey("secp256k1")
        return sk.secret, sk.public_key.to_bytes()
    except Exception:
        pass
    try:
        # eciespy 旧版 API: generate_keypair / generate_eth_key
        try:
            from ecies.utils import generate_keypair
            pub_hex, priv_hex = generate_keypair()
        except Exception:
            from ecies.utils import generate_eth_key
            eth_key = generate_eth_key()
            pub_hex, priv_hex = eth_key.public_key.to_hex(), eth_key.to_hex()
        pub = bytes.fromhex(pub_hex[2:] if pub_hex.startswith("0x") else pub_hex)
        priv = bytes.fromhex(priv_hex[2:] if priv_hex.startswith("0x") else priv_hex)
        return priv, pub
    except Exception as e:
        raise RuntimeError(f"eciespy 密钥生成失败: {e}")


# ============================================================================
# 🔑 临时密钥管理器: 单一活跃临时密钥 (ECDSA + ECIES)
# ============================================================================
# 临时密钥 ECDSA 曲线: 固定为 ECDSA P-256 (secp256r1 / prime256v1, OID 1.2.840.10045.3.1.7)
TEMP_ECDSA_CURVE = NIST256p


def _ecdsa_private_pkcs8_pem(sk: "SigningKey") -> str:
    """将 ECDSA 私钥渲染为 PKCS#8 PEM（-----BEGIN PRIVATE KEY-----）。

    python-ecdsa 的 to_pem() 默认输出 SEC1 格式（-----BEGIN EC PRIVATE KEY-----），
    为与交付约定一致 (PKCS#8) 显式转换；极旧版本不支持 pkcs8 时回退 SEC1，
    两种 PEM 控制端均可解析。
    """
    try:
        der = sk.to_der(format="pkcs8")
    except (TypeError, ValueError):
        return sk.to_pem().decode("utf-8")
    b64 = base64.b64encode(der).decode("ascii")
    wrapped = "\n".join(b64[i:i + 64] for i in range(0, len(b64), 64))
    return f"-----BEGIN PRIVATE KEY-----\n{wrapped}\n-----END PRIVATE KEY-----"


def _compress_point65(pub65: bytes) -> bytes:
    """将 65 字节未压缩点 (04||X||Y) 转为 33 字节 SEC1 压缩点 (02/03||X)。

    适用于任意短 Weierstrass 曲线 (P-256 / secp256k1), 前缀奇偶取 Y 坐标末字节;
    与 tools/kisama_crypto.py 的 pub_to_compressed 同逻辑 (0.5.8 短格式下发用)。
    """
    if len(pub65) != 65 or pub65[0] != 0x04:
        raise ValueError("需要 65 字节未压缩点 (04||X||Y)")
    prefix = b"\x03" if (pub65[64] & 1) else b"\x02"
    return prefix + pub65[1:33]


class TempKeyManager:
    """
    临时密钥管理器 (线程安全)
    - 同一时刻仅维护一份有效临时密钥对，避免内部多头密钥管理负担
    - 有效期内且 ttl 与当前密钥一致时重复查询返回同一密钥对；
      ttl 变更或过期后自动生成新的密钥对，旧密钥立即作废
    - 临时持有者: 用临时 ECDSA P-256 私钥签名请求, 用临时 ECIES 私钥解密响应
    """

    def __init__(self):
        self._lock = threading.Lock()
        self._key: Optional[Dict[str, Any]] = None
        # 🔐 凭证生命周期钩子: tempkey 过期被检测到时触发一次长期密钥轮换
        self.on_expired = None

    # ================= 对外接口 =================

    def get_or_create(self, ttl_hours: int) -> Dict[str, Any]:
        """获取临时密钥: 有效期内且 ttl 与当前密钥一致时幂等返回同一密钥,
        ttl 变更或过期/不存在则重新生成 (旧密钥立即作废)"""
        with self._lock:
            self._expire_current_locked()
            if self._key:
                if int(self._key["ttl_seconds"]) == int(ttl_hours) * 3600:
                    return self._key
                # 🔐 ttl 变更: 旧密钥提前作废, 与自然过期同一安全依据触发长期凭据轮换
                changed_id = self._key["key_id"]
                self._key = None
                Logger.warning(f"🔄 [TempKey] 请求 ttl 变更, 旧临时密钥提前作废: key_id={changed_id}")
                cb = self.on_expired
                if cb:
                    try:
                        cb()
                    except Exception as e:
                        Logger.error(f"💥 [TempKey] ttl 变更轮换失败: {e}")
            self._key = self._generate(ttl_hours)
            Logger.info(
                f"🔑 [TempKey] 新临时密钥已生成: key_id={self._key['key_id']}, "
                f"有效期 {ttl_hours} 小时"
            )
            return self._key

    def get_active_ecdsa_vk(self) -> Optional[VerifyingKey]:
        """当前有效临时密钥的 ECDSA 验签公钥 (供中间件验签, 无密钥时返回 None)"""
        with self._lock:
            self._expire_current_locked()
            if self._key:
                return self._key.get("ecdsa_vk")
            return None

    def get_active_ecies_pub(self) -> Optional[bytes]:
        """当前有效临时密钥的 ECIES 公钥 (供中间件加密响应, 无密钥时返回 None)"""
        with self._lock:
            self._expire_current_locked()
            if self._key:
                return self._key.get("ecies_pub")
            return None

    def validate_mcp_token(self, token: str) -> bool:
        """校验 MCP Bearer Token (与临时密钥共用生命周期, 常量时间比较)。
        过期时走与临时密钥相同的过期处理 (触发 on_expired 轮换)。"""
        if not token or not isinstance(token, str):
            return False
        with self._lock:
            self._expire_current_locked()
            if not self._key:
                return False
            expected = self._key.get("mcp_token") or ""
            return bool(expected) and hmac.compare_digest(expected, token)

    # ================= 内部实现 =================

    def _expire_current_locked(self):
        """🔐 tempkey 过期即作废, 并触发一次长期密钥轮换 (SESSION_KEY + 控制端 Noise 密钥对)。

        使临时授权有效期内经 baseinfo 下发到外部的长期凭据立即失效。仅在过期后触发一次。
        调用方必须已持有 self._lock; 回调不得再回头调用本管理器 (避免死锁)。
        """
        if self._key and self._is_expired(self._key):
            expired_id = self._key["key_id"]
            self._key = None
            Logger.warning(f"🔄 [TempKey] 临时密钥已过期: key_id={expired_id}")
            cb = self.on_expired
            if cb:
                try:
                    cb()
                except Exception as e:
                    Logger.error(f"💥 [TempKey] 过期轮换失败: {e}")

    def _is_expired(self, key: Dict[str, Any]) -> bool:
        return int(time.time()) >= key["expires_at"]

    def _generate(self, ttl_hours: int) -> Dict[str, Any]:
        """生成一对临时密钥 (ECDSA P-256 + ECIES secp256k1)"""
        # 1. ECDSA 临时密钥对 (P-256 / prime256v1, PEM 格式下发, 供临时持有者签名请求)
        sk = SigningKey.generate(curve=TEMP_ECDSA_CURVE)
        ecdsa_priv_pem = _ecdsa_private_pkcs8_pem(sk)
        ecdsa_pub_pem = sk.get_verifying_key().to_pem().decode('utf-8')

        # 2. ECIES 临时密钥对 (32字节私钥 + 65字节未压缩公钥, 十六进制下发)
        ecies_priv, ecies_pub = _generate_ecies_keypair()

        now = int(time.time())
        ttl_seconds = int(ttl_hours) * 3600
        # 短格式下发字段 (0.5.8, docs/API.MD 9.1): ECDSA 私钥标量 hex + 双曲线压缩公钥 Base64
        ecdsa_pub65 = b"\x04" + sk.get_verifying_key().to_string()
        return {
            "key_id": secrets.token_hex(8),
            "created_at": now,
            "expires_at": now + ttl_seconds,
            "ttl_seconds": ttl_seconds,
            # 下发字段 (缺省全格式)
            "ecdsa_private_key": ecdsa_priv_pem,
            "ecdsa_public_key": ecdsa_pub_pem,
            "ecies_private_key": ecies_priv.hex(),
            "ecies_public_key": ecies_pub.hex(),
            # 下发字段 (format=short 短格式)
            "ecdsa_private_hex": sk.to_string().hex(),
            "ecdsa_public_b64": base64.b64encode(_compress_point65(ecdsa_pub65)).decode("ascii"),
            "ecies_public_b64": base64.b64encode(_compress_point65(ecies_pub)).decode("ascii"),
            # MCP Streamable HTTP Bearer Token (与临时密钥共用 TTL/生命周期; 扁平字段下发)
            "mcp_token": secrets.token_urlsafe(32),
            # 内存字段 (不下发)
            "ecdsa_vk": sk.get_verifying_key(),
            "ecies_pub": ecies_pub,
        }


# ============================================================================
# 🛡️ 认证中间件: 请求签名验证 + 响应加密 (逻辑解耦修复版)
# ============================================================================
# 🔌 MCP 专用 CORS 响应头 (docs/API.MD 14.1): 精确四头, 不含凭证/Expose 语义
_MCP_CORS_HEADERS = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type, MCP-Protocol-Version, Mcp-Method, Mcp-Name, X-Target-Host",
    "Access-Control-Max-Age": "600",
}


class AuthEncryptMiddleware(BaseHTTPMiddleware):
    """
    认证 + 加密中间件
    1. 请求进入: 验证签名 -> 解密 Body (如果标记了 AES)
    2. 响应返回: 加密 Response Body
    """
    
    async def dispatch(self, request: Request, call_next):
        headers = request.headers
        path = request.url.path  # 获取当前请求路径
        bypass_paths = ["/api/baseinfo", "/api/status"]

        # 🔌 MCP 内部工具调用 (进程内 ASGI 重入, 外部无法构造 scope 内的内部标记):
        # 复用原有路由处理函数/校验逻辑, 响应保持明文由 MCP 层包装。
        if request.scope.get("kisama_internal_mcp") is True:
            request.state.is_authenticated = True
            request.state.key_source = "temp"
            return await call_next(request)

        # 🔌 MCP Streamable HTTP (docs/mcp.MD): Bearer Token 仅在 /mcp 与 /api/mcp 有效。
        # 不进入原有 ECDSA 验签 / AES 请求解密 / 响应加密链路; DEBUG 下同样要求有效 Token。
        if path in ("/mcp", "/api/mcp"):
            if request.method == "OPTIONS":
                return Response(status_code=204, headers=dict(_MCP_CORS_HEADERS))
            if request.method != "POST":
                return JSONResponse(
                    status_code=405,
                    content={"error": "Method Not Allowed"},
                    headers={"Allow": "POST, OPTIONS", **_MCP_CORS_HEADERS},
                )
            auth_header = headers.get("authorization", "")
            scheme, _, bearer_token = auth_header.partition(" ")
            tkm = getattr(request.app.state, "temp_key_manager", None)
            valid = (scheme.lower() == "bearer" and tkm is not None
                     and tkm.validate_mcp_token(bearer_token.strip()))
            if not valid:
                return JSONResponse(
                    status_code=401,
                    content={"error": "Unauthorized: invalid or expired MCP bearer token"},
                    headers={"WWW-Authenticate": 'Bearer realm="kisama-mcp"', **_MCP_CORS_HEADERS},
                )
            request.state.is_authenticated = True
            request.state.key_source = "temp"
            request.state.mcp_authenticated = True
            response = await call_next(request)
            for k, v in _MCP_CORS_HEADERS.items():
                response.headers[k] = v
            return response

        # 📡 /api/proxy/* 本地端口反代 (0.6.7): 白名单唯一门禁 (Owner 拍板 2026-11-18,
        # 与 hub 公开模型一致) —— 匿名放行不验签; 端口白名单校验在路由/共享核心内
        # (拒绝 403 port_not_allowed 且不发起连接, 无扫描侧信道); 认证头剥离在路由
        # handler 内保留 (携带签名头也不透传上游); 响应字节保真 (不进加密阶段)。
        # /api/proxy/config 管理端点不在此列 (控制暴露面, 必须验签)
        if path.startswith("/api/proxy/") and not path.startswith("/api/proxy/config"):
            return await call_next(request)

        # 🌟 核心修复 1：零信任原则，默认初始化认证状态为 False
        request.state.is_authenticated = False  
        
        # 🌟 核心修复 2：优先判断 DEBUG 模式，如果为 True 直接拉满权限并放行
        # 🌟 x-encrypted 模式位规范 (docs/API.MD 2.3)：DEBUG 模式一切响应恒为 false
        if Config.DEBUG:
            request.state.is_authenticated = True
            response = await call_next(request)
            response.headers["x-encrypted"] = "false"
            return response
            
        # 放行预检请求和轻量探测
        if request.method in ["OPTIONS", "HEAD"]:
            return await call_next(request)

        # 🔐 安全修复：提前读取请求体，将 method/path/body 摘要纳入签名消息，
        # 防止捕获的签名头被改换请求体后重放。/api/fileraw (大文件裸流) 与 /api/proxy
        # 数据面 (反代透传体, 任意二进制, docs/API.MD 11.2) 统一按空 body 计算摘要;
        # /api/proxy/config 管理端点无特例 (0.6.7 续批四: 按十二节 v2 规范签真实 body,
        # 与其他路由同管线 —— 空体特例曾使按规范签名的面板 401)。
        raw_request_body = await request.body()
        body_hash = ""
        if raw_request_body and path != "/api/fileraw" \
                and not (path.startswith("/api/proxy/") and path != "/api/proxy/config"):
            body_hash = hashlib.sha256(raw_request_body).hexdigest()

        # 生产环境：强制执行严格签名校验
        nonce = headers.get("x-nonce")
        timestamp = headers.get("x-timestamp")
        auth_token = headers.get("x-auth-token")

        # 检查是否缺失认证头
        if not all([nonce, timestamp, auth_token]):
            if path in bypass_paths:
                return await call_next(request)  # 白名单允许匿名放行，身份保持最初的 False
            else:
                return JSONResponse(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    content={"error": "Missing auth headers"}
                )

        # 🌟 核心修复 3：直接进行密码学签名校验，剥离原先导致死锁的 if 判断外壳
        try:
            # 🔑 组合验签: 优先静态密钥, 无果再尝试当前有效临时密钥
            temp_vk = None
            tkm = getattr(request.app.state, "temp_key_manager", None)
            if tkm is not None:
                temp_vk = tkm.get_active_ecdsa_vk()

            if crypto is None:
                # 🔐 DEBUG 降级 (crypto=None, P0-7): 认证整体豁免是 DEBUG 既有语义, 静态视同
                # DEBUG 不标 key_source 的口径一致; 非 DEBUG 永远到不了这里 (fail-closed 拒启)
                key_source = "static"
            else:
                key_source = await asyncio.to_thread(
                    crypto.identify_signer, request.method, path, body_hash,
                    nonce, timestamp, auth_token, temp_vk)

            # ✨ 唯一步骤：只有当椭圆曲线点乘验签彻底通过时，才在此处将身份显式改为 True
            request.state.is_authenticated = True
            request.state.key_source = key_source  # "static" | "temp"
            
        except Exception as e:
            if path in bypass_paths:
                return await call_next(request)  # 验签失败但如果是白名单路由，保留其 False 标签匿名放行
            else:
                return JSONResponse(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    content={"error": f"Signature verification failed: {str(e)}"}
                )

        # === 阶段 1.5: AES 请求体解密 ===
        decrypted_body_bytes = None
        if headers.get("x-aes-encrypted") == "true":
            # 🌟 安全边界：只有通过认证(True)的请求才允许解密，防止未授权恶意探测
            if request.state.is_authenticated:
                # raw_request_body 已在签名校验前读取，无需再次 await request.body()
                if raw_request_body:
                    try:
                        encrypted_str = raw_request_body.decode('utf-8')
                        decrypted_json_str = CryptoManager.decrypt_data(encrypted_str, Config._raw_key)
                        if Config.DEBUG:
                            Logger.debug(f" [AES Decrypt] Success: {decrypted_json_str[:100]}...")
                        json.loads(decrypted_json_str) 
                        decrypted_body_bytes = decrypted_json_str.encode('utf-8')
                        request._body = decrypted_body_bytes
                    except Exception as e:
                        Logger.error(f"💥 [AES Decrypt] Failed: {str(e)}")
                        return JSONResponse(
                            status_code=status.HTTP_400_BAD_REQUEST,
                            content={"error": f"AES Decrypt failed: {str(e)}"}
                        )
            else:
                return JSONResponse(
                    status_code=status.HTTP_403_FORBIDDEN,
                    content={"error": "Decryption rejected for unauthenticated requests"}
                )

        # 🔐 请求体已在签名校验阶段 `await request.body()` 预读, starlette 的 _CachedRequest 自带
        # 请求体缓存, 下游路由经其 wrapped_receive 拿到的就是这份缓存; AES 解密路径在上方直接改写
        # request._body 即可让下游读到解密后的字节。
        # ⚠️ 这里不得重写 request._receive (2027-01-01 E2E 首跑 DLENC 场景实证, starlette 1.11):
        # 此前把 _receive 换成"回放一次 body、其后恒回空 http.request"的包装, 而 FileResponse 的
        # 流式分支发完文件后会 await receive() 等断连 —— _CachedRequest.wrapped_receive 在已消费
        # 分支里 await self.receive() 落到该包装, 拿到 http.request 即抛 Unexpected message,
        # 文件体一帧未发即被取消, h11 报 "Too little data for declared Content-Length"。
        # 六变体最小复现结论: 凡重写 _receive (恒回 http.request / 委托原始 receive) 必败,
        # 不重写 (_CachedRequest 缓存 + 改 _body) 则下载与解密路径均正常。

        # === 阶段 2: 处理业务逻辑 ===
        try:
            response = await call_next(request)
        except Exception as exc:
            raise exc

        # 📡 /api/proxy/* 本地端口反代 (0.6.7, docs/API.MD 11.2): 响应原样透传 ——
        # 不缓冲、不加密、不改写头, 上游 content-type 与字节保真 (请求侧验签照常)
        if path.startswith("/api/proxy/"):
            return response

        # === 阶段 3: 响应加密 ===
        if response.headers.get("content-type", "").startswith("application/json"):
            body_parts = []
            async for chunk in response.body_iterator:
                body_parts.append(chunk)
            original_body = b"".join(body_parts)
            
            try:
                # 根据中间件最终确立的真伪身份标签，决定是否在出口裹上密文外衣
                if getattr(request.state, "is_authenticated", False):
                    if crypto is None:
                        # 🔐 DEBUG 降级 (crypto=None, P0-7): 明文直出, 中间件入口已盖 x-encrypted: false
                        encoded = original_body
                        response.body_iterator = self._async_iter([encoded])
                        response.headers["content-length"] = str(len(encoded))
                        return response
                    # 🔐 0.5.6 响应加密分流 (docs/API.MD 2.4): /api/baseinfo 恒走 ECIES
                    # (密钥分发握手, 静态签名->静态公钥 / 临时签名->临时公钥); 其余认证端点
                    # 用 session_key 对原始响应字节做 AES-256-GCM 加密 (省一次 parse/stringify)
                    if path == "/api/baseinfo" or Config.DEBUG:
                        original_data = json.loads(original_body.decode('utf-8'))
                        # 🔑 按验签来源选择对应 ECIES 公钥: 静态密钥->静态公钥, 临时密钥->临时公钥
                        response_pubkey = crypto.ecies_pubkey
                        if getattr(request.state, "key_source", "static") == "temp":
                            tkm = getattr(request.app.state, "temp_key_manager", None)
                            if tkm is not None:
                                response_pubkey = tkm.get_active_ecies_pub() or response_pubkey
                        encrypted_content = crypto.encrypt_response(original_data, response_pubkey)
                        encoded = encrypted_content.encode('utf-8')
                        if not Config.DEBUG:
                            response.headers["x-encrypted"] = "true"
                            response.headers["x-agent-version"] = Config.AGENT_VERSION
                    else:
                        encoded = CryptoManager.encrypt_data(original_body, Config._raw_key).encode('utf-8')
                        response.headers["x-encrypted"] = "true"
                        response.headers["x-agent-version"] = Config.AGENT_VERSION
                else:
                    # 匿名放行路径（如未登录访问 baseinfo）直接透传明文 JSON 字符串
                    # 🌟 x-encrypted 模式位规范：生产模式未加密响应不发送该头（false 仅属于 DEBUG 模式）
                    encoded = original_body
                    if "x-encrypted" in response.headers:
                        del response.headers["x-encrypted"]
                
                response.body_iterator = self._async_iter([encoded])
                response.headers["content-length"] = str(len(encoded))
                
            except (json.JSONDecodeError, UnicodeDecodeError):
                # ⚠️ 响应体不是合法 JSON（上游错误页/调试输出被标成 application/json）：
                # 上面已把 body_iterator 消费空，必须把原始字节原样回放。否则响应仍带着
                # 原 content-length 却没有 body，h11 报 "Too little data for declared
                # Content-Length" 并断开（2026-12 复现，与下载截断同一条报错路径）。
                response.body_iterator = self._async_iter(body_parts)
        return response
    
    @staticmethod
    async def _async_iter(items):
        for item in items:
            yield item
# ============================================================================
#  主机标记 (marks) 探测常量与只读工具 (docs/API.MD 4.3)
#  所有根路径集中为模块级变量, 便于离线单测注入临时夹具目录;
#  探测只读本地文件/系统调用, 零子进程、零网络, 日志不得输出文件原文.
# ============================================================================
MARKS_PROC_ROOT = "/proc"
MARKS_DEV_ROOT = "/dev"
MARKS_ETC_ROOT = "/etc"
MARKS_RUN_ROOT = "/run"
MARKS_ROOT = "/"

_MARKS_READ_LIMIT = 1024 * 1024
_MARKS_CHUNK = 8192
_UUID_RE = re.compile(r'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$')


def _marks_read_text(path: str, limit: int = _MARKS_READ_LIMIT) -> Optional[str]:
    """限长读取文本; 读取失败返回 None (调用方按"无法确认"处理)"""
    try:
        with open(path, 'rb') as f:
            return f.read(limit).decode('utf-8', errors='ignore')
    except Exception:
        return None


def _marks_file_contains(path: str, needle: bytes, limit: int = _MARKS_READ_LIMIT,
                         chunk: int = _MARKS_CHUNK) -> bool:
    """分块查找关键词, 保留 len(needle)-1 重叠防跨块漏判, 单文件上限 1 MiB"""
    overlap = max(0, len(needle) - 1)
    try:
        with open(path, 'rb') as f:
            previous = b''
            remaining = limit
            while remaining > 0:
                block = f.read(min(chunk, remaining))
                if not block:
                    break
                remaining -= len(block)
                if needle in previous + block:
                    return True
                previous = (previous + block)[-overlap:] if overlap else b''
    except Exception:
        return False
    return False


def _marks_char_device_rw(path: str, major: int, minor: int) -> bool:
    """字符设备 + 设备号校验 + O_RDWR 实际可打开 (失败即未命中)"""
    try:
        st = os.stat(path)
    except OSError:
        return False
    if not stat.S_ISCHR(st.st_mode):
        return False
    try:
        if os.major(st.st_rdev) != major or os.minor(st.st_rdev) != minor:
            return False
    except Exception:
        return False
    try:
        fd = os.open(path, os.O_RDWR)
        try:
            return True
        finally:
            os.close(fd)
    except OSError:
        return False


def _marks_cap_eff_bit(bit: int) -> bool:
    """读取 /proc/self/status 的 CapEff, 判断指定 capability 位"""
    raw = _marks_read_text(os.path.join(MARKS_PROC_ROOT, "self", "status"))
    if not raw:
        return False
    for line in raw.splitlines():
        if line.startswith("CapEff:"):
            try:
                return bool((int(line.split()[1], 16) >> bit) & 1)
            except (IndexError, ValueError):
                return False
    return False


def _marks_executable(path: str) -> bool:
    """只 stat 不执行: 普通文件且带可执行位"""
    try:
        st = os.stat(path)
    except OSError:
        return False
    return stat.S_ISREG(st.st_mode) and bool(st.st_mode & 0o111)


def _marks_systemctl_locatable() -> bool:
    """固定 3 路径 + PATH 各目录探测 systemctl (不执行)"""
    for relative in ("usr/bin/systemctl", "bin/systemctl", "usr/local/bin/systemctl"):
        if _marks_executable(os.path.join(MARKS_ROOT, relative)):
            return True
    for directory in os.environ.get("PATH", "").split(os.pathsep):
        if not directory:
            continue
        if _marks_executable(os.path.join(directory, "systemctl")):
            return True
    return False

# ============================================================================
#  获取系统信息类
# ============================================================================
class SystemInfoCollector:
    """系统信息收集器 (已修复跨请求实例化生命周期导致的 0% 状态 Bug)"""
    
    # 🌟 核心修复：将增量统计状态提升为类变量，使跨请求创建的瞬时实例能持久共享历史上下文
    _last_cpu_times = None
    _last_network_stats = {'rx': 0, 'tx': 0}
    _total_network_up = 0
    _total_network_down = 0
    _last_network_time = time.time()
    _cpu_init_lock = asyncio.Lock()
    
    def __init__(self):
        # 保持空的构造函数，完美兼容原路由层 SystemInfoCollector() 的瞬时调用方式
        pass
    
    async def get_basic_info(self) -> Dict[str, Any]:
        """获取基础系统信息 (三组一次性探测, 不读写缓存; 路由层负责 P/T 分级缓存)"""
        p_fields = self.collect_p_fields()
        local_fields = await self.collect_local_fields(p_fields["virtualization"])
        net_fields = await self.collect_net_fields()
        info = self.assemble_base_info(p_fields, local_fields, net_fields)
        Logger.debug(f"基础信息数据: {json.dumps(info, indent=2)}", 11)
        return info

    @staticmethod
    def assemble_base_info(p_fields: Dict[str, Any],
                           local_fields: Dict[str, Any],
                           net_fields: Dict[str, Any]) -> Dict[str, Any]:
        """按固定字段顺序合并 P/local/net 快照 (响应稳定性, 便于面板 diff)"""
        return {
            "arch": p_fields.get("arch", ""),
            "cpu_cores": p_fields.get("cpu_cores", 0),
            "cpu_name": p_fields.get("cpu_name", ""),
            "disk_total": local_fields.get("disk_total", 0),
            "gpu_name": p_fields.get("gpu_name", ""),
            "ipv4": net_fields.get("ipv4"),
            "ipv6": net_fields.get("ipv6"),
            "mem_total": local_fields.get("mem_total", 0),
            "os": p_fields.get("os", ""),
            "kernel_version": p_fields.get("kernel_version", ""),
            "swap_total": local_fields.get("swap_total", 0),
            "version": p_fields.get("version", Config.AGENT_VERSION),
            "virtualization": p_fields.get("virtualization", ""),
            "marks": list(p_fields.get("marks") or []),
        }

    @staticmethod
    def p_fallback_fields() -> Dict[str, Any]:
        """P 级探测整体失败时的类型兜底 (进程内不再重试)"""
        return {
            "arch": "", "cpu_cores": 0, "cpu_name": "", "gpu_name": "",
            "os": "", "kernel_version": "", "version": Config.AGENT_VERSION,
            "virtualization": "", "marks": [],
        }

    @staticmethod
    def local_fallback_fields() -> Dict[str, Any]:
        """local 组无历史成功值时的类型兜底"""
        return {"disk_total": 0, "mem_total": 0, "swap_total": 0}

    @staticmethod
    def net_fallback_fields() -> Dict[str, Any]:
        """net 组无历史成功值时的类型兜底 (IP 为 null)"""
        return {"ipv4": None, "ipv6": None}

    def collect_p_fields(self) -> Dict[str, Any]:
        """P 级字段: 进程生命周期内只探测一次 (不含凭证/不含 TTL 字段)"""
        dist_info = self._safe_p(self._get_linux_distribution, {'name': 'Unknown', 'version': 'Unknown'})
        os_name = f"{dist_info['name']} {dist_info['version']}" if dist_info.get('name') != 'Unknown' else self._safe_p(platform.system, "")
        return {
            "arch": self._safe_p(platform.machine, ""),
            "cpu_cores": self._safe_p(lambda: psutil.cpu_count() or 0, 0),
            "cpu_name": self._safe_p(self._get_cpu_name, ""),
            "gpu_name": "",
            "os": os_name,
            "kernel_version": self._safe_p(platform.release, ""),
            "version": Config.AGENT_VERSION,
            "virtualization": self._safe_p(self._get_virtualization, ""),
            "marks": self._safe_p(self._detect_marks, []),
        }

    async def collect_local_fields(self, virtualization: str) -> Dict[str, Any]:
        """T 级 local 组 (30s): disk/mem/swap; 复用 P 级 virtualization, 不得重探"""
        disk_total = 0
        try:
            disk_info = await self._get_disk_info(virtualization)
            disk_total = int(disk_info.get("total", 0))
        except Exception as e:
            Logger.debug(f"获取磁盘总容量失败: {e}", 15)
        return {
            "disk_total": disk_total,
            "mem_total": self._safe_p(self._get_container_mem_limit, 0),
            "swap_total": self._safe_p(lambda: psutil.swap_memory().total, 0),
        }

    async def collect_net_fields(self) -> Dict[str, Any]:
        """T 级 net 组 (3600s): 公网 IPv4/IPv6, 失败按族回退 null"""
        ipv4, ipv6 = await asyncio.gather(
            self._get_public_ip_v4(),
            self._get_public_ip_v6(),
            return_exceptions=True
        )
        if isinstance(ipv4, Exception):
            Logger.debug(f"获取 IPv4 失败: {ipv4}", 11)
            ipv4 = None
        if isinstance(ipv6, Exception):
            Logger.debug(f"获取 IPv6 失败: {ipv6}", 11)
            ipv6 = None
        return {"ipv4": ipv4 if isinstance(ipv4, str) else None,
                "ipv6": ipv6 if isinstance(ipv6, str) else None}

    @staticmethod
    def _safe_p(func, fallback):
        """单字段探测隔离: 任一 P/local 字段失败只回退该字段"""
        try:
            return func()
        except Exception as e:
            Logger.debug(f"系统信息字段探测失败(非致命): {e}", 11)
            return fallback

    # ---------------- 主机标记 marks 探测 (只读/无子进程/无网络, 见 API.MD 4.3) ----------------
    def _detect_marks(self) -> List[str]:
        """主机探测标记 (仅 Linux) 与配置类标记 (全平台) 按固定顺序探测; 单个标记异常只丢弃该项"""
        marks: List[str] = []
        if platform.system() == "Linux":
            for name, probe in (
                ("root", self._mark_root),
                ("kvm", self._mark_kvm),
                ("pterodactyl", self._mark_pterodactyl),
                ("systemd", self._mark_systemd),
                ("fuse", self._mark_fuse),
                ("netadmin", self._mark_netadmin),
            ):
                try:
                    if probe():
                        marks.append(name)
                except Exception as e:
                    Logger.debug(f"marks 探测失败 [{name}]: {e}", 11)
        # 配置类标记 (kstore/kmode1/kmode2/kmode3, docs/API.MD 4.3.8-4.3.16): agent 自身配置事实,
        # 与平台无关 (非 Linux 同样输出); KMODE 已在 Config 归一化 (1q/1quic → "1", 2q/2quic → "2")
        for name, probe in (
            ("kstore", self._mark_kstore),
            ("kmode1", self._mark_kmode1),
            ("kmode2", self._mark_kmode2),
            ("kmode3", self._mark_kmode3),
        ):
            try:
                if probe():
                    marks.append(name)
            except Exception as e:
                Logger.debug(f"marks 探测失败 [{name}]: {e}", 11)
        # 仅输出标记名, 禁止打印 environ/mountinfo/passwd 原文
        Logger.debug(f"marks 命中: {','.join(marks) if marks else '(none)'}", 11)
        return marks

    def _mark_kstore(self) -> bool:
        """任务持久化已启用 (KSTORE/KSTORE_KEY 环境变量判定, 与 TaskStore._resolve_config 同口径)"""
        return TaskStore.is_env_enabled()

    def _mark_kmode1(self) -> bool:
        """KMODE 配置为 1 (含 1q/1quic, Config 归一化后为 "1"; 隧道 + 域名文件 + stdin)"""
        return Config.KMODE == "1"

    def _mark_kmode2(self) -> bool:
        """KMODE 配置为 2 (含 2q/2quic, Config 归一化后为 "2"; 按配置值判定, 不校验 KNAME 生效条件)"""
        return Config.KMODE == "2"

    def _mark_kmode3(self) -> bool:
        """KMODE 配置为 3 (kisama-hub 出站隧道中继, docs/API.MD 十二)"""
        return Config.KMODE == "3"

    def _mark_root(self) -> bool:
        """effective uid 与 gid 均为 0; 无 POSIX API 的平台不报"""
        geteuid = getattr(os, "geteuid", None)
        getegid = getattr(os, "getegid", None)
        if geteuid is None or getegid is None:
            return False
        return geteuid() == 0 and getegid() == 0

    def _mark_kvm(self) -> bool:
        """ /dev/kvm 为字符设备 10:232 且 O_RDWR 可打开 """
        return _marks_char_device_rw(os.path.join(MARKS_DEV_ROOT, "kvm"), 10, 232)

    def _mark_pterodactyl(self) -> bool:
        """强特征: mountinfo 源路径 / environ 双键; 弱特征: 四项同时满足 """
        if _marks_file_contains(os.path.join(MARKS_PROC_ROOT, "self", "mountinfo"),
                                b"/var/lib/pterodactyl/"):
            return True
        for pid in ("self", "1"):
            raw = _marks_read_text(os.path.join(MARKS_PROC_ROOT, pid, "environ"))
            if not raw:
                continue
            parts = raw.split('\0')
            has_uuid = any(p.startswith("P_SERVER_UUID=") for p in parts)
            has_location = any(p.startswith("P_SERVER_LOCATION=") for p in parts)
            if has_uuid and has_location:
                return True
        # 弱特征四条件: UUID hostname + /home/container + passwd 无 euid 条目 + 容器标记
        hostname = (_marks_read_text(os.path.join(MARKS_ETC_ROOT, "hostname")) or "").strip().lower()
        if not _UUID_RE.match(hostname):
            return False
        if not os.path.isdir(os.path.join(MARKS_ROOT, "home", "container")):
            return False
        geteuid = getattr(os, "geteuid", None)
        if geteuid is None:
            return False
        euid = geteuid()
        passwd = _marks_read_text(os.path.join(MARKS_ETC_ROOT, "passwd"))
        if passwd is None:
            return False
        for line in passwd.splitlines():
            fields = line.split(':')
            if len(fields) > 2 and fields[2].isdigit() and int(fields[2]) == euid:
                return False
        return (os.path.exists(os.path.join(MARKS_ROOT, ".dockerenv"))
                or os.path.exists(os.path.join(MARKS_RUN_ROOT, ".containerenv")))

    def _mark_systemd(self) -> bool:
        """ /run/systemd/system 目录 + 控制通道 + systemctl 可定位; PID1 明确非 systemd 否决 """
        if not os.path.isdir(os.path.join(MARKS_RUN_ROOT, "systemd", "system")):
            return False
        if not (os.path.exists(os.path.join(MARKS_RUN_ROOT, "systemd", "private"))
                or os.path.exists(os.path.join(MARKS_RUN_ROOT, "dbus", "system_bus_socket"))):
            return False
        if not _marks_systemctl_locatable():
            return False
        comm = _marks_read_text(os.path.join(MARKS_PROC_ROOT, "1", "comm"))
        if comm and comm.strip() and "systemd" not in comm.strip().lower():
            return False
        if not comm:
            try:
                exe = os.readlink(os.path.join(MARKS_PROC_ROOT, "1", "exe"))
            except OSError:
                exe = ""
            if exe and "systemd" not in os.path.basename(exe).lower():
                return False
        return True

    def _mark_fuse(self) -> bool:
        """ /dev/fuse 10:229 可读写, 且 CapEff bit21 或 setuid fusermount 助手可用 """
        if not _marks_char_device_rw(os.path.join(MARKS_DEV_ROOT, "fuse"), 10, 229):
            return False
        if _marks_cap_eff_bit(21):
            return True
        for relative in ("usr/bin/fusermount3", "bin/fusermount3",
                         "usr/bin/fusermount", "bin/fusermount"):
            path = os.path.join(MARKS_ROOT, relative)
            try:
                st = os.stat(path)
            except OSError:
                continue
            if stat.S_ISREG(st.st_mode) and (st.st_mode & stat.S_ISUID) and os.access(path, os.X_OK):
                return True
        return False

    def _mark_netadmin(self) -> bool:
        """ CapEff bit12 (CAP_NET_ADMIN): 可创建/配置网络接口并重定向流量; 不依据 root 推断 """
        return _marks_cap_eff_bit(12)

    async def get_realtime_info(self) -> Dict[str, Any]:
        """获取实时监控信息 (P1-3: 逐采集器兜底 —— 任一失败只降级该字段并记日志, 其余照常返回,
        整体恒返回完整固定骨架、不抛异常; HTTP 层因此不会 500)"""
        async def _safe(coro_fn, fallback, label):
            try:
                return await coro_fn()
            except Exception as exc:
                Logger.debug(f"status 采集失败 [{label}]: {exc}", 12)
                return fallback

        cpu_usage = await _safe(self._get_cpu_usage, 0.0, "cpu")
        network_stats = await _safe(self._get_network_stats,
                                    {"up": 0, "down": 0, "total_up": 0, "total_down": 0}, "network")
        memory_info = await _safe(self._get_memory_info,
                                  {"ram_total": 0, "ram_used": 0, "swap_total": 0, "swap_used": 0}, "ram")
        disk_info = await _safe(self._get_disk_info, {"total": 0, "used": 0}, "disk")

        # load: 只调用一次 psutil.getloadavg(); 捕获异常/不可用返回 0 (原实现每字段各调一次共 3 次)
        load1 = load5 = load15 = 0.0
        try:
            la = psutil.getloadavg() if hasattr(psutil, "getloadavg") else None
            if la:
                load1, load5, load15 = (round(float(la[0]), 2), round(float(la[1]), 2), round(float(la[2]), 2))
        except Exception as exc:
            Logger.debug(f"status 采集失败 [load]: {exc}", 12)

        try:
            process_count = len(psutil.pids())
        except Exception as exc:
            process_count = 0
            Logger.debug(f"获取进程数失败：{exc}", 11)

        try:
            uptime = int(time.time() - psutil.boot_time())
        except Exception as exc:
            uptime = 0
            Logger.debug(f"status 采集失败 [uptime]: {exc}", 12)

        connections = {
            "tcp": await _safe(self._get_tcp_connections, 0, "connections.tcp"),
            "udp": await _safe(self._get_udp_connections, 0, "connections.udp"),
        }

        info = {
            "cpu": {
                "usage": cpu_usage
            },
            "ram": {
                "total": memory_info["ram_total"],
                "used": memory_info["ram_used"]
            },
            "swap": {
                "total": memory_info["swap_total"],
                "used": memory_info["swap_used"]
            },
            "load": {
                "load1": load1,
                "load5": load5,
                "load15": load15
            },
            "disk": {
                "total": disk_info["total"],
                "used": disk_info["used"]
            },
            "network": {
                "up": network_stats["up"],
                "down": network_stats["down"],
                "totalUp": network_stats["total_up"],
                "totalDown": network_stats["total_down"]
            },
            "connections": connections,
            "uptime": uptime,
            "process": process_count,
            "message": ""
        }

        Logger.debug(f"实时监控数据: {json.dumps(info, indent=2)}", 12)
        return info
    
    def _get_cpu_name(self) -> str:
        """获取 CPU 名称"""
        try:
            if platform.system() == "Windows":
                import winreg
                key = winreg.OpenKey(winreg.HKEY_LOCAL_MACHINE, r"HARDWARE\DESCRIPTION\System\CentralProcessor\0")
                cpu_name = winreg.QueryValueEx(key, "ProcessorNameString")[0]
                winreg.CloseKey(key)
                return cpu_name.strip()
            else:
                with open('/proc/cpuinfo', 'r') as f:
                    for line in f:
                        if line.strip().startswith('model name'):
                            return line.split(':')[1].strip()
        except Exception as e:
            Logger.debug(f"获取CPU名称失败: {e}", 11)
        return "Unknown CPU"
    
    async def _get_cpu_usage(self) -> float:
        """🌟 升级：获取 CPU 使用率 (通过手动计算 cpu_times 差值，百分百规避缓存失效与生命周期问题)"""
        try:
            current_times = psutil.cpu_times()
            
            async with SystemInfoCollector._cpu_init_lock:
                if SystemInfoCollector._last_cpu_times is None:
                    # 第一次冷启动：建立初始快照基准
                    SystemInfoCollector._last_cpu_times = current_times
                    # 微阻塞 0.1 秒提供初次请求的有效值，防止控制端面板第一次加载刷出 0
                    await asyncio.sleep(0.1)
                    current_times = psutil.cpu_times()
                
                last_times = SystemInfoCollector._last_cpu_times
                SystemInfoCollector._last_cpu_times = current_times
            
            # 计算系统总时间差 (所有 CPU 状态时间片求和)
            delta_total = sum(current_times) - sum(last_times)
            # 计算纯空闲时间差
            delta_idle = current_times.idle - last_times.idle
            
            if delta_total <= 0:
                return 0.0
                
            # CPU 使用率 = (总运行时间 - 空闲时间) / 总运行时间 * 100
            usage = ((delta_total - delta_idle) / delta_total) * 100
            return round(max(0.0, min(100.0, usage)), 2)
        except Exception as e:
            Logger.debug(f"获取CPU使用率失败: {e}", 12)
            return 0.0
    
    def _get_container_mem_limit(self) -> int:
        """获取容器内存限制（字节），兼容 cgroup v1/v2，无限制时回退 psutil"""
        try:
            if os.path.exists("/sys/fs/cgroup/memory.max"):
                with open("/sys/fs/cgroup/memory.max", "r") as f:
                    val = f.read().strip()
                    if val != "max": return int(val)
        except (OSError, ValueError): pass
        try:
            if os.path.exists("/sys/fs/cgroup/memory/memory.limit_in_bytes"):
                with open("/sys/fs/cgroup/memory/memory.limit_in_bytes", "r") as f:
                    val = int(f.read().strip())
                    if val < 9223372036854771712: return val
        except (OSError, ValueError): pass
        return psutil.virtual_memory().total

    def _get_container_mem_usage(self) -> int:
        """获取容器当前内存使用量（字节），严格排除 Cache 缓存"""
        if os.path.exists("/sys/fs/cgroup/memory.current") and os.path.exists("/sys/fs/cgroup/memory.stat"):
            try:
                with open("/sys/fs/cgroup/memory.current", "r") as f:
                    current_raw = int(f.read().strip())
                file_cache = 0
                with open("/sys/fs/cgroup/memory.stat", "r") as f:
                    for line in f:
                        parts = line.strip().split()
                        if len(parts) == 2 and parts[0] == "file":
                            file_cache = int(parts[1])
                            break
                return max(0, current_raw - file_cache)
            except (OSError, ValueError): pass
        if os.path.exists("/sys/fs/cgroup/memory/memory.usage_in_bytes") and os.path.exists("/sys/fs/cgroup/memory/memory.stat"):
            try:
                with open("/sys/fs/cgroup/memory/memory.usage_in_bytes", "r") as f:
                    current_raw = int(f.read().strip())
                cache = 0
                with open("/sys/fs/cgroup/memory/memory.stat", "r") as f:
                    for line in f:
                        parts = line.strip().split()
                        if len(parts) == 2 and parts[0] == "cache":
                            cache = int(parts[1])
                            break
                return max(0, current_raw - cache)
            except (OSError, ValueError): pass
        return psutil.virtual_memory().used

    async def _get_memory_info(self) -> Dict[str, int]:
        """获取内存信息（字节单位）"""
        try:
            ram_total = self._get_container_mem_limit()
            ram_used = self._get_container_mem_usage()
            swap = psutil.swap_memory()
            return {
                "ram_total": ram_total,
                "ram_used": ram_used,
                "swap_total": swap.total,
                "swap_used": swap.used
            }
        except Exception as e:
            Logger.debug(f"获取内存信息失败: {e}", 12)
            return {"ram_total": 0, "ram_used": 0, "swap_total": 0, "swap_used": 0}
    
    def _get_physical_disk_device(self, device_path: str) -> Optional[str]:
        if platform.system() != "Linux":
            return device_path
        import re
        dev_name = device_path.replace("/dev/", "")
        if not dev_name: return None
        if re.match(r'^[a-zA-Z0-9\.\-_]+:', dev_name) or dev_name.startswith('//'):
            return device_path
        DEVICE_PATTERNS = [
            r'^(md[0-9]+)$',
            r'^(sd[a-z]+)\d*$',
            r'^(vd[a-z]+)\d*$',
            r'^(xvd[a-z]+)\d*$',
            r'^(mmcblk\d+)p?\d*$',
            r'^(nvme\d+n\d+)p?\d*$',
        ]
        for pattern in DEVICE_PATTERNS:
            m = re.match(pattern, dev_name)
            if m: return f"/dev/{m.group(1)}"
        if not re.search(r'\d', dev_name): return device_path
        sys_block_path = f"/sys/block/{dev_name}"
        if os.path.exists(sys_block_path):
            real_parent = os.path.realpath(os.path.dirname(sys_block_path))
            real_path = os.path.realpath(sys_block_path)
            if not os.path.isdir(real_path):
                real_grandparent = os.path.dirname(real_parent)
                if real_grandparent.endswith('/sys/block'):
                    physical_name = os.path.basename(real_parent)
                    if self._is_physical_disk(f"/dev/{physical_name}"):
                        return f"/dev/{physical_name}"
        return None

    def _get_container_disk_info(self) -> Dict[str, int]:
        try:
            usage = psutil.disk_usage('/')
            return {"total": int(usage.total), "used": int(usage.used)}
        except Exception as e:
            Logger.debug(f"[容器模式] 获取磁盘信息失败: {e}", 15)
            return {"total": 0, "used": 0}
    
    async def _get_host_disk_info(self) -> Dict[str, int]:
        try:
            total_bytes = 0
            used_bytes = 0
            seen_physical_devices = set()
            partitions = psutil.disk_partitions(all=True)
            for partition in partitions:
                device = partition.device
                mountpoint = partition.mountpoint
                fstype = partition.fstype
                if fstype in {'tmpfs', 'devtmpfs', 'overlay', 'squashfs', 'proc', 'sysfs', 'debugfs', 'configfs', 'cgroup', 'cgroup2', 'pstore', 'bpf', 'tracefs', 'securityfs', 'efivarfs'}:
                    continue
                physical_device = self._get_physical_disk_device(device)
                if not physical_device or physical_device in seen_physical_devices:
                    continue
                if not self._is_physical_disk(physical_device):
                    continue
                try:
                    usage = psutil.disk_usage(mountpoint)
                    total_bytes += usage.total
                    used_bytes += usage.used
                    seen_physical_devices.add(physical_device)
                except (PermissionError, OSError):
                    continue
            return {"total": total_bytes, "used": used_bytes}
        except Exception as e:
            Logger.debug(f"获取磁盘信息失败: {e}", 15)
            return {"total": 0, "used": 0}

    async def _get_disk_info(self, virtualization: Optional[str] = None) -> Dict[str, int]:
        if virtualization is None:
            virtualization = self._get_virtualization()
        if virtualization in ['Docker', 'Lxc', 'Podman']:
            return self._get_container_disk_info()
        return await self._get_host_disk_info()

    async def _get_disk_total(self, virtualization: Optional[str] = None) -> int:
        disk_info = await self._get_disk_info(virtualization)
        return disk_info["total"]
    
    def _is_physical_disk(self, device: str) -> bool:
        if platform.system() == "Windows":
            return any(device.lower().startswith(drive) for drive in ['c:', 'd:', 'e:', 'f:', 'g:', 'h:'])
        import re
        if re.match(r'^[a-zA-Z0-9\.\-_]+:', device) or device.startswith('//'):
            return True
        physical_patterns = [
            r'^/dev/sd[a-z]+$', r'^/dev/vd[a-z]+$', r'^/dev/xvd[a-z]+$',
            r'^/dev/nvme[0-9]+n[0-9]+$', r'^/dev/mmcblk[0-9]+$',
            r'^/dev/md[0-9]+$', r'^zroot/.*$',
        ]
        return any(re.match(pattern, device) for pattern in physical_patterns)
    
    async def _get_network_stats(self) -> Dict[str, int]:
        """🌟 升级：按网卡获取网络统计（通过类变量维持上一秒的状态快照）"""
        try:
            net_io = psutil.net_io_counters(pernic=True)
            current_time = time.time()
            
            total_current_rx = 0
            total_current_tx = 0
            exclude_patterns = ['lo', 'docker', 'veth', 'br-', 'tun', 'virbr']
            
            for interface, stats in net_io.items():
                if any(pattern in interface for pattern in exclude_patterns):
                    continue
                total_current_rx += stats.bytes_recv
                total_current_tx += stats.bytes_sent
            
            # 第一轮请求初始化
            if SystemInfoCollector._last_network_stats['rx'] == 0:
                SystemInfoCollector._total_network_down = total_current_rx
                SystemInfoCollector._total_network_up = total_current_tx
                SystemInfoCollector._last_network_stats = {'rx': total_current_rx, 'tx': total_current_tx}
                SystemInfoCollector._last_network_time = current_time
                return {
                    "up": 0, "down": 0,
                    "total_up": SystemInfoCollector._total_network_up,
                    "total_down": SystemInfoCollector._total_network_down
                }
            
            # 跨请求计算瞬时速率
            time_diff = current_time - SystemInfoCollector._last_network_time
            up_speed = 0
            down_speed = 0
            if time_diff > 0:
                down_speed = (total_current_rx - SystemInfoCollector._last_network_stats['rx']) / time_diff
                up_speed = (total_current_tx - SystemInfoCollector._last_network_stats['tx']) / time_diff
                down_speed = max(0, down_speed)
                up_speed = max(0, up_speed)
                
                SystemInfoCollector._total_network_down = total_current_rx
                SystemInfoCollector._total_network_up = total_current_tx
            
            SystemInfoCollector._last_network_stats = {'rx': total_current_rx, 'tx': total_current_tx}
            SystemInfoCollector._last_network_time = current_time
            
            return {
                "up": int(up_speed),
                "down": int(down_speed),
                "total_up": SystemInfoCollector._total_network_up,
                "total_down": SystemInfoCollector._total_network_down
            }
        except Exception as e:
            Logger.debug(f"psutil 按网卡统计失败: {e}", 14)
            return {"up": 0, "down": 0, "total_up": 0, "total_down": 0}
    
    async def _get_tcp_connections(self) -> int:
        try:
            if platform.system() == "Windows":
                if _which_cached("netstat") is None:
                    return 0   # P1-5 fail-soft: 外部命令缺失时降级
                # 🚀 性能: netstat 子进程移入线程池, 不阻塞事件循环
                result = await asyncio.to_thread(
                    subprocess.run, ['netstat', '-n', '-p', 'tcp'],
                    capture_output=True, text=True, timeout=5)
                return len([line for line in result.stdout.split('\n') if 'ESTABLISHED' in line])
            connections = psutil.net_connections(kind='tcp')
            return len([conn for conn in connections if conn.status == 'ESTABLISHED'])
        except Exception as e:
            Logger.debug(f"获取TCP连接数失败: {e}", 12)
            return 0

    async def _get_udp_connections(self) -> int:
        try:
            if platform.system() == "Windows":
                if _which_cached("netstat") is None:
                    return 0   # P1-5 fail-soft
                # 🚀 性能: netstat 子进程移入线程池, 不阻塞事件循环
                result = await asyncio.to_thread(
                    subprocess.run, ['netstat', '-n', '-p', 'udp'],
                    capture_output=True, text=True, timeout=5)
                return len([line for line in result.stdout.split('\n') if 'UDP' in line and line.strip()])
            return len(psutil.net_connections(kind='udp'))
        except Exception as e:
            Logger.debug(f"获取UDP连接数失败: {e}", 12)
            return 0
    
    def _get_linux_distribution(self) -> Dict[str, str]:
        try:
            if platform.system() == "Linux" and os.path.exists('/etc/os-release'):
                with open('/etc/os-release', 'r') as f: content = f.read()
                name, version = 'Unknown', 'Unknown'
                for line in content.split('\n'):
                    if line.startswith('ID='): name = line.replace('ID=', '').replace('"', '').strip()
                    elif line.startswith('VERSION_ID='): version = line.replace('VERSION_ID=', '').replace('"', '').strip()
                return {'name': name, 'version': version}
        except Exception: pass
        return {'name': 'Unknown', 'version': 'Unknown'}
    
    def _get_virtualization(self) -> str:
        def try_read(p: str) -> str:
            """安全读取文件内容, 不存在的路径/读取失败一律返回空串, 不做 ERROR 报错"""
            try:
                if os.path.exists(p):
                    with open(p, 'r', encoding='utf-8', errors='ignore') as f:
                        return f.read()
            except Exception:
                pass
            return ""

        if platform.system() != "Linux":
            return 'None'
        try:
            if os.path.exists('//.dockerenv'): return 'Docker'
            if os.path.exists('/run/.containerenv'): return 'Podman'

            content = try_read('/proc/1/cgroup').lower()
            if 'docker' in content or 'containerd' in content: return 'Docker'
            elif 'kubepods' in content: return 'Kubernetes'
            elif 'lxc' in content: return 'LXC'

            content = try_read('/proc/self/mountinfo')
            if '/docker/containers/' in content or 'workdir=/var/lib/docker' in content: return 'Docker'
            elif '/pods/' in content or 'kubelet' in content: return 'Kubernetes'

            if 'container=lxc' in try_read('/proc/1/environ'): return 'LXC'

            content = try_read('/proc/cpuinfo')
            if 'QEMU' in content or 'KVM' in content: return 'QEMU'
        except Exception as e:
            Logger.debug(f"获取虚拟化信息失败(非致命): {e}", 11)
        return 'None'
    
    # 常规回显服务全失败后的兜底: Cloudflare /cdn-cgi/trace 大厂域名 (响应为 key=value 多行文本, 取 ip= 行)
    _PUBLIC_IP_FALLBACK_SERVICES = [
        'https://api.openai.com/cdn-cgi/trace',
        'https://api.anthropic.com/cdn-cgi/trace',
        'https://api.groq.com/cdn-cgi/trace',
        'https://api.mistral.ai/cdn-cgi/trace',
        'https://gateway.discord.gg/cdn-cgi/trace',
    ]

    async def _get_public_ip_v4(self) -> Optional[str]:
        services = [
            'https://api.ipify.org', 'https://icanhazip.com', 'https://checkip.amazonaws.com', 'https://ifconfig.me/ip',
            *self._PUBLIC_IP_FALLBACK_SERVICES,
        ]
        for service in services:
            try:
                ip = await self._fetch_ip(service, socket.AF_INET)
                if ip and self._is_valid_ipv4(ip): return ip
            except Exception: continue
        return None
    
    async def _get_public_ip_v6(self) -> Optional[str]:
        services = [
            'https://api6.ipify.org', 'https://icanhazip.com',
            *self._PUBLIC_IP_FALLBACK_SERVICES,
        ]
        for service in services:
            try:
                ip = await self._fetch_ip(service, socket.AF_INET6)
                if ip and self._is_valid_ipv6(ip): return ip
            except Exception: continue
        return None
    
    @staticmethod
    def _extract_ip_from_body(body: str) -> str:
        """从回显响应提取 IP: /cdn-cgi/trace 取 ip= 行, 普通纯文本响应原样返回"""
        text = (body or '').strip()
        for line in text.splitlines():
            line = line.strip()
            if line.startswith('ip='):
                return line[3:].strip()
        return text

    async def _fetch_ip(self, url: str, family: int = 0) -> str:
        timeout = aiohttp.ClientTimeout(total=5)
        connector = aiohttp.TCPConnector(family=family) if family else None
        async with aiohttp.ClientSession(timeout=timeout, connector=connector) as session:
            async with session.get(url, headers={'user-agent': Config.AGENT_VERSION}) as response:
                if response.status == 200: return self._extract_ip_from_body(await response.text())
                raise Exception(f"HTTP {response.status}")
    
    def _is_valid_ipv4(self, ip: str) -> bool:
        try:
            socket.inet_pton(socket.AF_INET, ip)
            return True
        except socket.error: return False
    
    def _is_valid_ipv6(self, ip: str) -> bool:
        # 仅公网全局单播 (2000::/3): ULA(fc00::/7)/链路本地/回环/多播/IPv4-mapped 一律拒报
        # (对齐 go isValidIPv6 与 java isGlobalUnicastIpv6Text; 0.6.0 实测线上 java 曾把 docker ULA 冒充公网上报)
        try:
            a = ipaddress.IPv6Address(ip.split('%')[0])
        except (ipaddress.AddressValueError, ValueError):
            return False
        if a.ipv4_mapped is not None:
            return False
        return a.is_global and not a.is_multicast
# ============================================================================
# 📁 文件模块: FileManager 类 (面向对象封装)
# ============================================================================

import shutil
import stat
import hashlib
import mimetypes
import base64
import json
import zipfile
from pathlib import Path, PurePosixPath
from datetime import datetime, timezone
from typing import List, Dict, Optional, Union
from fastapi import HTTPException, status, UploadFile
from croniter import croniter


_FILE_ERROR_REASONS = {
    errno.EROFS: "read_only_file_system",
    errno.EACCES: "permission_denied",
    errno.EPERM: "permission_denied",
    errno.ENOTDIR: "not_a_directory",
    errno.EEXIST: "file_exists",
    errno.ENOENT: "not_found",
    errno.ENOSPC: "no_space",
}


def _file_error_reason(error) -> str:
    """把文件系统 errno 映射为稳定的跨端错误语义。"""
    seen = set()
    while error is not None and id(error) not in seen:
        seen.add(id(error))
        reason = _FILE_ERROR_REASONS.get(getattr(error, "errno", None))
        if reason:
            return reason
        error = error.__cause__ or error.__context__
    return "unknown"


def _file_batch_result(total: int, success: int, results: List[Dict[str, str]]) -> dict:
    if total > 0 and success == total:
        status, message = "ok", ""
    elif total == 0:
        status, message = "error", "No operations requested"
    elif success == 0:
        status, message = "error", f"All {total} operations failed"
    else:
        status, message = "partial", f"{total - success} of {total} operations failed"
    result = {"status": status, "total": total, "success": success}
    if message:
        result["message"] = message
    result["results"] = results
    return result


class FileOperationError(HTTPException):
    """文件写入失败; 独立异常处理器保留 errno 语义, 不改变其他 HTTPException。"""

    def __init__(self, message: str, error: Exception, status_code: int = 500):
        super().__init__(status_code=status_code, detail=message)
        self.reason = _file_error_reason(error)


class _ZipSourceReadError(Exception):
    pass


class FileManager:
    """
    文件管理器 - 封装所有文件/目录操作
    安全特性: 路径校验、权限检查、审计日志、分块上传
    """
    
    def __init__(self, root: str, max_upload: int = 104857600, 
                 chunk_size: int = 20971520, audit: bool = True):
        """
        :param root: 文件操作根目录 (限制访问范围)
        :param max_upload: 单文件上传大小限制 (字节)
        :param chunk_size: 分块上传阈值 (默认 20MB)
        :param audit: 是否启用审计日志
        """
        self.root = Path(root).resolve()
        self.max_upload = max_upload
        self.chunk_size = chunk_size  # 20MB 阈值
        self.audit = audit
        self.chunk_dir = self.root / ".proxy_chunks"  # 临时分块目录
        self.chunk_dir.mkdir(exist_ok=True)
    
    # ================= 内部工具方法 =================
    
    def _audit(self, action: str, path: str, result: str, meta: dict = None):
        """审计日志"""
        if self.audit:
            entry = {
                "ts": datetime.now(timezone.utc).replace(tzinfo=None).isoformat(),
                "action": action,
                "path": path,
                "result": result,
                **(meta or {})
            }
            if os.getenv("DEBUG", "false").lower() == "true":
                Logger.debug(f"📝 [AUDIT] {json.dumps(entry, ensure_ascii=False)}")
    
    def _safe_path(self, user_path: str) -> Path:
        """路径解析与标准化（FILE_ROOT 仅作相对路径基准，允许 ../ 访问上级目录）"""
        user_path = (user_path or ".").strip()
        target = Path(user_path)
        
        # 相对路径以 FILE_ROOT 为基准; 绝对路径沿用系统绝对路径语义
        if not target.is_absolute():
            target = self.root / target
        return target.resolve()

    def _validate_parent_directory(self, target: Path):
        """父链中间存在普通文件时显式映射 ENOTDIR (Windows 否则可能报 ENOENT)。"""
        parent = target.parent
        while parent != self.root and not parent.exists() and parent.parent != parent:
            parent = parent.parent
        if parent.exists() and not parent.is_dir():
            raise NotADirectoryError(
                errno.ENOTDIR, "Parent path is not a directory", str(parent)
            )
    
    def _replace_file_atomic(self, target: Path, write_body):
        """把 write_body(outf) 写入同目录临时文件，再原子顶替 target。

        下载接口 FileResponse 按 stat 结果声明 Content-Length；若这里原地
        open(target, 'wb') 截断文件，正在流式读取的下载会读到半截内容，h11 报
        "Too little data for declared Content-Length"（2026-12 面板升级探测复现）。
        os.replace 换 inode 后，已打开的旧读句柄继续读旧 inode，长度与声明一致。
        """
        tmp = target.with_name(f".{target.name}.{secrets.token_hex(8)}.upload")
        try:
            try:
                # O_EXCL + 0600：数据落盘前不对同机其他用户开放（umask 为 0 的容器尤其重要）
                fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
            except OSError as exc:
                if exc.errno not in (errno.EACCES, errno.EPERM):
                    raise
                # 目录不可写（仅文件本身可写）等极端权限场景：退回原地写入，保持上传可用
                with open(target, 'wb') as fallback:
                    write_body(fallback)
                return
            with os.fdopen(fd, 'wb') as outf:
                write_body(outf)
            if target.exists():
                try:
                    # 仅保留普通读写执行位；刻意不复制 setuid/setgid（写入不应赋予特权位）
                    os.chmod(tmp, target.stat().st_mode & 0o777)
                except OSError:
                    pass
            else:
                # 新建文件沿用常规默认权限（旧实现为 umask 结果，常见 0644）
                try:
                    os.chmod(tmp, 0o644)
                except OSError:
                    pass
            try:
                os.replace(tmp, target)
            except PermissionError:
                # Windows: 目标被不共享删除的读句柄占用时 replace 失败；
                # 短暂重试后仍失败则退化为原地覆盖，保证上传本身可用
                for _ in range(3):
                    time.sleep(0.15)
                    try:
                        os.replace(tmp, target)
                        break
                    except PermissionError:
                        continue
                else:
                    with open(target, 'wb') as dst, open(tmp, 'rb') as src:
                        shutil.copyfileobj(src, dst, 1024 * 1024)
        finally:
            if tmp.exists():
                try:
                    tmp.unlink()
                except OSError:
                    pass

    def _format_info(self, path: Path) -> dict:
        """格式化文件信息"""
        try:
            st = path.lstat() if path.is_symlink() else path.stat()
            return {
                "name": path.name,
                "path": self._display_path(path),
                "type": "directory" if path.is_dir() else "symlink" if path.is_symlink() else "file",
                "size": st.st_size,
                "mtime": datetime.fromtimestamp(st.st_mtime).isoformat(),
                "mode": stat.filemode(st.st_mode),
                "mode_octal": oct(stat.S_IMODE(st.st_mode)),
                "owner": f"{st.st_uid}:{st.st_gid}"
            }
        except Exception as e:
            return {"name": path.name, "path": str(path), "error": str(e)}
    
    # ================= 核心功能方法 =================
    
    def list_files(self, base_path: str, recursive: bool = False) -> dict:
        """列出文件/目录"""
        target = self._safe_path(base_path)
        if not target.exists():
            raise HTTPException(404, f"Not found: {base_path}")
        if not target.is_dir():
            raise HTTPException(400, f"Not a directory: {base_path}")
        
        files = []
        try:
            items = target.rglob("*") if recursive else target.iterdir()
            for item in items:
                if not recursive and item.parent != target:
                    continue
                files.append(self._format_info(item))
        except PermissionError:
            raise HTTPException(403, f"Permission denied: {base_path}")
        
        files.sort(key=lambda x: (x.get("type") != "directory", x.get("name", "").lower()))
        self._audit("list", base_path, "ok", {"count": len(files)})
        return {"status": "ok", "count": len(files), "files": files}
    
    @staticmethod
    def _mount_readonly_from_mountinfo(target: str, data: Union[bytes, str]) -> Optional[bool]:
        """从可注入的 mountinfo 数据中取 realpath 的最长边界匹配挂载项。"""
        target = posixpath.normpath(target or "")
        if not posixpath.isabs(target):
            return None
        try:
            if isinstance(data, bytes):
                text = data.decode("utf-8", errors="surrogateescape")
            elif isinstance(data, str):
                text = data
            else:
                return None
        except UnicodeError:
            return None

        escapes = {"040": " ", "011": "\t", "012": "\n", "134": "\\"}
        best_length = -1
        result = None
        for line in text.splitlines():
            fields = line.split()
            if len(fields) < 6:
                continue
            mount_point = posixpath.normpath(re.sub(
                r"\\(040|011|012|134)",
                lambda match: escapes[match.group(1)],
                fields[4],
            ))
            if not posixpath.isabs(mount_point):
                continue
            if target != mount_point and not target.startswith(mount_point.rstrip("/") + "/"):
                continue
            if len(mount_point) <= best_length:
                continue
            result = "ro" in fields[5].split(",")
            best_length = len(mount_point)
        return result

    def get_authority(self, paths: List[str]) -> dict:
        """批量查询文件权限; writable 保留 os.access 语义, 只读挂载单独表达。"""
        mount_info = None
        if sys.platform.startswith("linux"):
            try:
                with open("/proc/self/mountinfo", "rb") as mount_file:
                    mount_info = mount_file.read()
            except OSError:
                pass

        results = []
        for p in paths:
            try:
                target = self._safe_path(p)
                if not target.exists():
                    results.append({"path": p, "error": "Not found"})
                    continue
                info = self._format_info(target)
                entry = {
                    "path": info["path"],
                    "name": info["name"],
                    "mode": info.get("mode"),
                    "mode_octal": info.get("mode_octal"),
                    "type": info.get("type"),
                    "readable": os.access(target, os.R_OK),
                    "writable": os.access(target, os.W_OK),
                    "executable": os.access(target, os.X_OK)
                }
                if mount_info is not None:
                    real_path = os.path.realpath(target)
                    mount_readonly = self._mount_readonly_from_mountinfo(real_path, mount_info)
                    if mount_readonly is not None:
                        entry["mount_readonly"] = mount_readonly
                results.append(entry)
            except HTTPException as e:
                results.append({"path": p, "error": str(e.detail)})
            except Exception as e:
                results.append({"path": p, "error": str(e)})
        
        self._audit("authority", str(paths), "ok", {"queried": len(paths)})
        return {"status": "ok", "files": results}
    
    def cat_file(self, file_path: str, max_size: int = 1048576) -> dict:
        """查看文件文本内容 (限制大小防大文件)"""
        target = self._safe_path(file_path)
        if not target.exists():
            raise HTTPException(404, f"Not found: {file_path}")
        if not target.is_file():
            raise HTTPException(400, f"Not a file: {file_path}")
        if target.stat().st_size > max_size:
            raise HTTPException(413, f"File too large for cat (>1MB): {file_path}")
        
        try:
            # 尝试 UTF-8 解码，失败则返回 Base64
            content = target.read_text(encoding='utf-8', errors='replace')
            encoding = "utf-8"
            is_binary = False
        except:
            content = base64.b64encode(target.read_bytes()).decode()
            encoding = "base64"
            is_binary = True
        
        self._audit("cat", file_path, "ok", {"size": target.stat().st_size, "encoding": encoding})
        return {
            "status": "ok",
            "path": self._display_path(target),
            "content": content,
            "encoding": encoding,
            "is_binary": is_binary,
            "size": target.stat().st_size
        }
    
    def upload_file(self, file_content: bytes, target_path: str, 
                filename: str = None, chunk_id: int = None,
                total_chunks: int = None) -> dict:
        """
        上传文件 (支持分块)
        :param chunk_id: 分块索引 (0~N-1), None 表示完整上传
        :param total_chunks: 总分块数
        """
        target = self._safe_path(target_path)
        if target.is_dir():
            if not filename:
                raise HTTPException(400, "filename required for directory upload")
            target = target / filename
        # 🔐 A-1: filename 可能携带 ../ 或绝对路径, 拼接后统一以 FILE_ROOT 为基准解析
        # (绝对路径保持绝对语义; Path / "/etc/x" 会直接得到 "/etc/x")
        target = self._safe_path(str(target))
        
        # 完整上传模式的大小检查
        if len(file_content) > self.max_upload and chunk_id is None:
            raise HTTPException(413, f"File too large: use chunked upload")
        
        try:
            self._validate_parent_directory(target)
            target.parent.mkdir(parents=True, exist_ok=True)
            
            if chunk_id is not None and total_chunks is not None:
                # 【优化1】将路径扁平化并哈希，防止子目录导致的 FileNotFoundError
                safe_prefix = hashlib.md5(target.as_posix().encode()).hexdigest()
                
                # 确保临时分块目录存在
                self.chunk_dir.mkdir(parents=True, exist_ok=True)
                chunk_file = self.chunk_dir / f"{safe_prefix}.chunk.{chunk_id}"
                
                with open(chunk_file, 'wb') as f:
                    f.write(file_content)
                
                # 检查是否所有分块已到达
                received = list(self.chunk_dir.glob(f"{safe_prefix}.chunk.*"))
                if len(received) == total_chunks:
                    # 【优化2】防并发冲突：通过创建锁文件来确保只有一个请求能执行合并
                    lock_file = self.chunk_dir / f"{safe_prefix}.lock"
                    try:
                        # 尝试独占创建锁文件 (如果文件已存在会抛出 FileExistsError)
                        with open(lock_file, 'x'):
                            pass
                    except FileExistsError:
                        # 锁已存在，说明其他线程正在合并，当前线程直接返回 pending
                        return {"status": "pending", "received": len(received), "total": total_chunks, "msg": "merging in progress"}

                    try:
                        # 开始安全合并：先写临时文件再原子替换（不原地截断正在被下载的文件）
                        def _write_chunks(outf):
                            for i in range(total_chunks):
                                cf = self.chunk_dir / f"{safe_prefix}.chunk.{i}"
                                with open(cf, 'rb') as inf:
                                    shutil.copyfileobj(inf, outf, 1024 * 1024)
                                cf.unlink()  # 清理临时分块

                        self._replace_file_atomic(target, _write_chunks)
                                
                        self._audit("upload_chunked", str(target), "merged", 
                                   {"chunks": total_chunks, "size": target.stat().st_size})
                        return {"status": "ok", "path": self._display_path(target), "chunked": True}
                    finally:
                        # 确保合并完成后清理锁文件
                        if lock_file.exists():
                            lock_file.unlink()
                else:
                    return {"status": "pending", "received": len(received), "total": total_chunks}
                    
            else:
                # 完整上传模式（同样走临时文件 + 原子替换，避免下载读句柄看到半截文件）
                self._replace_file_atomic(target, lambda outf: outf.write(file_content))
                self._audit("upload", str(target), "ok", {"size": len(file_content)})
                return {"status": "ok", "path": self._display_path(target)}
                
        except Exception as e:
            raise FileOperationError(f"Upload failed: {e}", e) from e
    
    def download_file(self, file_path: str) -> tuple:
        """准备下载: 返回 (Path, MIME类型, 大小)"""
        target = self._safe_path(file_path)
        if not target.exists():
            raise HTTPException(404, f"Not found: {file_path}")
        if not target.is_file():
            raise HTTPException(400, f"Not a file: {file_path}")
        
        mime, _ = mimetypes.guess_type(str(target))
        self._audit("download", str(target), "ok", {"size": target.stat().st_size})
        return target, mime or "application/octet-stream", target.stat().st_size
    
    def delete_paths(self, paths: List[str]) -> dict:
        """批量删除文件/目录"""
        results = []
        for p in paths:
            try:
                target = self._safe_path(p)
                if not target.exists():
                    results.append({"path": p, "status": "not_found"})
                    continue
                # 🛡️ Windows 上新建文件/目录可能被杀软/索引器短暂占用句柄, 立即
                # unlink/rmtree 会偶发 PermissionError; 短延迟重试一次吸收瞬态锁
                # (仅重试一次, 持续锁定仍按 error 返回, 不改变原有语义)
                try:
                    self._delete_target(target)
                except (PermissionError, OSError):
                    time.sleep(0.3)
                    self._delete_target(target)
                results.append({"path": p, "status": "deleted"})
                self._audit("delete", p, "ok")
            except HTTPException as e:
                results.append({"path": p, "status": "error", "error": str(e.detail)})
            except Exception as e:
                results.append({"path": p, "status": "error", "error": str(e)})

        return {"status": "ok", "results": results}

    @staticmethod
    def _delete_target(target):
        if target.is_dir():
            shutil.rmtree(target)
        else:
            target.unlink()
    
    # 在 FileManager 类中添加:

    def move_paths(self, move_map: Dict[str, str]) -> dict:
        """
        批量移动/重命名文件/目录
        :return: status = ok/partial/error; 逐项 status = ok/skipped/denied/failed
        """
        results = []
        
        for src, dst in move_map.items():
            try:
                src_path = self._safe_path(src)
                dst_path = self._safe_path(dst)
                
                if not src_path.exists():
                    results.append({"from": src, "to": dst, "status": "skipped", "error": "source not found"})
                    continue
                if dst_path.exists():
                    results.append({"from": src, "to": dst, "status": "failed", "error": "Destination exists"})
                    continue
                
                self._validate_parent_directory(dst_path)
                dst_path.parent.mkdir(parents=True, exist_ok=True)
                shutil.move(str(src_path), str(dst_path))
                
                results.append({
                    "from": self._display_path(src_path),
                    "to": self._display_path(dst_path),
                    "status": "ok"
                })
                self._audit("move_batch", f"{src} -> {dst}", "ok")
                
            except HTTPException as e:
                results.append({
                    "from": src, "to": dst,
                    "status": "denied" if e.status_code == 403 else "failed",
                    "error": "path outside file root" if e.status_code == 403 else str(e.detail),
                })
            except NotADirectoryError:
                results.append({
                    "from": src, "to": dst, "status": "denied",
                    "error": "destination parent is not a directory",
                })
            except Exception as e:
                results.append({"from": src, "to": dst, "status": "failed", "error": str(e)})
        
        success_count = sum(1 for r in results if r["status"] == "ok")
        total = len(move_map)
        self._audit("move_batch", str(list(move_map.keys())), "completed", 
                   {"total": total, "success": success_count})
        
        return _file_batch_result(total, success_count, results)
    # 在 FileManager 类中添加:
    def copy_paths(self, copy_map: Dict[str, str]) -> dict:
        """
        批量复制文件/目录
        :return: status = ok/partial/error; 逐项 status = ok/skipped/denied/failed
        """
        results = []
        
        for src, dst in copy_map.items():
            try:
                src_path = self._safe_path(src)
                dst_path = self._safe_path(dst)
                
                if not src_path.exists():
                    results.append({"from": src, "to": dst, "status": "skipped", "error": "source not found"})
                    continue
                
                # 如果目标是目录，则复制到该目录下 (保持原文件名)
                if dst_path.is_dir():
                    dst_path = dst_path / src_path.name
                
                if dst_path.exists():
                    results.append({"from": src, "to": dst, "status": "failed", "error": "Destination exists"})
                    continue
                
                self._validate_parent_directory(dst_path)
                dst_path.parent.mkdir(parents=True, exist_ok=True)
                
                # 执行复制: 文件用 copy2 (保留元数据), 目录用 copytree 且不跟随嵌套符号链接。
                if src_path.is_file():
                    shutil.copy2(str(src_path), str(dst_path))
                else:
                    try:
                        dst_path.relative_to(src_path)
                    except ValueError:
                        pass
                    else:
                        results.append({
                            "from": src, "to": dst, "status": "failed",
                            "error": "destination is inside source directory",
                        })
                        continue
                    shutil.copytree(str(src_path), str(dst_path), symlinks=True)
                
                results.append({
                    "from": self._display_path(src_path),
                    "to": self._display_path(dst_path),
                    "status": "ok"
                })
                self._audit("copy_batch", f"{src} -> {dst}", "ok")
                
            except HTTPException as e:
                results.append({
                    "from": src, "to": dst,
                    "status": "denied" if e.status_code == 403 else "failed",
                    "error": "path outside file root" if e.status_code == 403 else str(e.detail),
                })
            except NotADirectoryError:
                results.append({
                    "from": src, "to": dst, "status": "denied",
                    "error": "destination parent is not a directory",
                })
            except Exception as e:
                results.append({"from": src, "to": dst, "status": "failed", "error": str(e)})
        
        success_count = sum(1 for r in results if r["status"] == "ok")
        total = len(copy_map)
        self._audit("copy_batch", str(list(copy_map.keys())), "completed", 
                   {"total": total, "success": success_count})
        
        return _file_batch_result(total, success_count, results)

    def _parse_mode(self, mode_str: str) -> int:
        """
        解析权限模式字符串为 octal int
        支持: "755", "0755", "rwxr-xr-x", "u+x", "a-w"
        """
        mode_str = mode_str.strip()
        
        # 1. 纯数字模式 (八进制)
        if mode_str.isdigit() or (mode_str.startswith('0') and mode_str[1:].isdigit()):
            return int(mode_str, 8)
        
        # 2. 符号模式 (rwxr-xr-x)
        if len(mode_str) == 9 and all(c in 'rwxStT-' for c in mode_str):
            mode = 0
            perm_map = {'r': 4, 'w': 2, 'x': 1, 'S': 0, 's': 1, 'T': 0, 't': 1, '-': 0}
            for i, c in enumerate(mode_str):
                if c in perm_map:
                    shift = 2 - (i % 3)
                    mode |= perm_map[c] << (6 - i // 3 * 3 + shift)
            return mode
        
        # 3. 符号操作模式 (u+x, g-w, o=r, a+rwx)
        if any(op in mode_str for op in ['=', '+', '-']) and any(who in mode_str for who in ['u', 'g', 'o', 'a']):
            # 简化实现: 先获取当前权限，再应用操作
            # 生产环境建议使用 `stat` 模块完整解析
            raise ValueError(f"Symbolic mode '{mode_str}' not fully supported yet, use octal like '755'")
        
        raise ValueError(f"Invalid mode format: '{mode_str}'. Use '755', '0644', or 'rwxr-xr-x'")

    def set_authority(self, perm_map: Dict[str, str], recursive: bool = False) -> dict:
        """
        批量设置文件/目录权限
        :param perm_map: {"path1": "755", "path2": "644", ...}
        :param recursive: 是否递归应用到子目录
        :return: {"status": "ok", "results": [{"path": "...", "mode": "755", "status": "ok/error"}]}
        """
        results = []
        
        for path, mode_str in perm_map.items():
            try:
                target = self._safe_path(path)
                if not target.exists():
                    results.append({"path": path, "status": "error", "error": "Not found"})
                    continue
                
                # 解析权限模式
                mode = self._parse_mode(mode_str)
                
                # 设置权限
                if recursive and target.is_dir():
                    for root, dirs, files in os.walk(target):
                        os.chmod(root, mode)
                        for d in dirs:
                            os.chmod(os.path.join(root, d), mode)
                        for f in files:
                            os.chmod(os.path.join(root, f), mode)
                else:
                    os.chmod(target, mode)
                
                # 获取设置后的实际权限
                new_mode = stat.filemode(target.stat().st_mode)
                results.append({
                    "path": self._display_path(target),
                    "requested": mode_str,
                    "applied": new_mode,
                    "mode_octal": oct(stat.S_IMODE(target.stat().st_mode)),
                    "status": "ok"
                })
                self._audit("chmod", path, "ok", {"mode": mode_str, "recursive": recursive})
                
            except HTTPException as e:
                results.append({"path": path, "status": "error", "error": str(e.detail)})
            except ValueError as e:
                results.append({"path": path, "status": "error", "error": str(e)})
            except PermissionError:
                results.append({"path": path, "status": "error", "error": "Permission denied"})
            except Exception as e:
                results.append({"path": path, "status": "error", "error": f"{type(e).__name__}: {e}"})
        
        success_count = sum(1 for r in results if r["status"] == "ok")
        return {
            "status": "ok" if success_count > 0 else "failed",
            "total": len(perm_map),
            "success": success_count,
            "results": results
        }
    def create_directory(self, dir_path: str) -> dict:
        """新建目录"""
        target = self._safe_path(dir_path)
        if target.exists():
            raise HTTPException(409, f"Exists: {dir_path}")
        
        try:
            self._validate_parent_directory(target)
            target.mkdir(parents=True)
            self._audit("mkdir", str(target), "ok")
            return {"status": "ok", "path": self._display_path(target)}
        except Exception as e:
            raise FileOperationError(f"Mkdir failed: {e}", e) from e
    
    # ================= ZIP 压缩/解压 (0.5.4, docs/API.MD 端点 12.1/12.2) =================
    
    # 限额: 条目数 / 解压总 uncompressed 字节 (docs/API.MD 端点 12.1)
    ZIP_MAX_ENTRIES = 20000
    ZIP_MAX_TOTAL_BYTES = 512 * 1024 * 1024
    # 响应 files 列表最多返回条数, 超出置 files_truncated=true
    ZIP_MAX_LISTED_FILES = 500
    
    def _display_path(self, path: Path) -> str:
        """以 FILE_ROOT 为基准的相对显示路径 (根外带 ../, 跨盘符回退绝对路径; 根显示为 '.')"""
        try:
            return os.path.relpath(str(path), str(self.root))
        except ValueError:
            return str(path)
    
    def zip_items(self, zip_path: str, items: List[str], flat: bool = False) -> dict:
        """
        将文件/目录(递归)打包为 zip (等价 zip -r, 已存在时覆盖重建)
        :param flat: True 时目录内容不带顶层目录名前缀
        :return: {"status": "ok", "path", "entries", "size", "results": [{"item", "status", "added"}]}
        """
        target = self._safe_path(zip_path)
        if target.exists() and target.is_dir():
            raise HTTPException(400, f"Target is a directory: {zip_path}")
        if not items:
            raise HTTPException(400, "items required (non-empty array)")
        
        results = []
        added_total = 0
        truncated = False  # 超过条目上限后, 余下 item 整体跳过
        try:
            self._validate_parent_directory(target)
            target.parent.mkdir(parents=True, exist_ok=True)
            if target.exists():
                target.unlink()
            with zipfile.ZipFile(target, "w", zipfile.ZIP_DEFLATED) as zf:
                entry_count = 0
                
                def add_entry(write_fn) -> bool:
                    """写入单条目; 超上限返回 False, 真实写错误上抛 500。"""
                    nonlocal entry_count
                    if entry_count >= self.ZIP_MAX_ENTRIES:
                        return False
                    try:
                        write_fn()
                    except (FileOperationError, _ZipSourceReadError):
                        raise
                    except Exception as e:
                        raise FileOperationError(f"Zip failed: {e}", e) from e
                    entry_count += 1
                    return True

                def add_file(path: Path, arcname: str) -> bool:
                    if entry_count >= self.ZIP_MAX_ENTRIES:
                        return False
                    with path.open("rb") as source:
                        def write_source():
                            with zf.open(arcname, "w") as target:
                                while True:
                                    try:
                                        chunk = source.read(1024 * 1024)
                                    except Exception as e:
                                        raise _ZipSourceReadError(str(e)) from e
                                    if not chunk:
                                        break
                                    target.write(chunk)
                        return add_entry(write_source)
                
                for item in items:
                    if truncated:
                        results.append({"item": item, "status": "skipped", "added": 0})
                        continue
                    try:
                        src = self._safe_path(item)
                        if not src.exists():
                            results.append({"item": item, "status": "not_found", "added": 0})
                            continue
                        top_name = PurePosixPath(item.replace("\\", "/").strip("/")).name or "item"
                        added = 0
                        if src.is_file():
                            if not add_file(src, top_name):
                                truncated = True
                                results.append({"item": item, "status": "skipped", "added": 0})
                                continue
                            added = 1
                        elif src.is_dir():
                            base = "" if flat else top_name
                            partial = False
                            # 按路径深度排序保证父目录条目先于子内容; 目录本身也写入 (带尾 /) 保留空目录
                            paths = sorted(src.rglob("*"), key=lambda x: len(x.parts))
                            if any(p.is_symlink() for p in paths):
                                raise OSError("symbolic link not supported in recursive zip")
                            for p in paths:
                                arc = "/".join(([base] if base else []) + list(p.relative_to(src).parts))
                                if p.is_dir():
                                    if not add_entry(lambda a=arc: zf.writestr(zipfile.ZipInfo(a + "/"), b"")):
                                        partial = True
                                        break
                                else:
                                    if not add_file(p, arc):
                                        partial = True
                                        break
                                    added += 1
                            if partial:
                                truncated = True
                                added_total += added
                                results.append({"item": item, "status": "partial", "added": added})
                                continue
                        else:
                            results.append({
                                "item": item, "status": "error", "added": 0,
                                "error": "Unsupported file type", "reason": "unknown",
                            })
                            continue
                        added_total += added
                        results.append({"item": item, "status": "ok", "added": added})
                        self._audit("zip", item, "ok")
                    except FileOperationError:
                        raise
                    except HTTPException as e:
                        results.append({
                            "item": item, "status": "error", "added": 0,
                            "error": "path outside file root" if e.status_code == 403 else str(e.detail),
                            "reason": _file_error_reason(e),
                        })
                    except Exception as e:
                        results.append({
                            "item": item, "status": "error", "added": 0,
                            "error": str(e), "reason": _file_error_reason(e),
                        })
            size = target.stat().st_size
        except HTTPException:
            raise
        except Exception as e:
            raise FileOperationError(f"Zip failed: {e}", e) from e

        failed_items = sum(1 for result in results if result["status"] == "error")
        successful_items = sum(1 for result in results if result["status"] in ("ok", "partial"))
        batch_status = "ok"
        if failed_items:
            batch_status = "partial" if successful_items else "error"
        response = {
            "status": batch_status,
            "path": self._display_path(target),
            "entries": added_total,
            "size": size,
            "results": results,
        }
        if failed_items:
            response["message"] = f"{failed_items} of {len(results)} items failed"
        return response
    
    def unzip_archive(self, zip_path: str, dest_path: Optional[str] = None,
                      overwrite: bool = True, entries: Optional[List[str]] = None) -> dict:
        """
        解压 zip 到指定目录 (缺省解压到 zip 所在目录)
        防 zip-slip: 归一化后逃出目标目录的条目不计入 extracted, 计入 skipped; 限额 20000 条目 / 512MB
        :return: {"status": "ok", "path", "dest", "extracted", "skipped", "files", "files_truncated"}
        """
        target = self._safe_path(zip_path)
        if not target.exists():
            raise HTTPException(400, f"Zip not found: {zip_path}")
        if target.is_dir():
            raise HTTPException(400, f"Path is a directory: {zip_path}")
        
        if dest_path:
            dest = self._safe_path(dest_path)
            if dest.exists() and not dest.is_dir():
                raise HTTPException(400, f"Destination is a file: {dest_path}")
        else:
            dest = target.parent
        
        filters = [e for e in (entries or []) if e] if entries else None
        dest_real = dest.resolve()
        extracted = 0
        skipped = 0
        files: List[str] = []
        files_truncated = False
        total_bytes = 0
        try:
            self._validate_parent_directory(dest)
            dest.mkdir(parents=True, exist_ok=True)
            with zipfile.ZipFile(target) as zf:
                for info in zf.infolist():
                    if info.filename.endswith("/"):
                        continue  # 目录条目: 按需由父级 mkdir 创建
                    if extracted + skipped >= self.ZIP_MAX_ENTRIES or total_bytes >= self.ZIP_MAX_TOTAL_BYTES:
                        skipped += 1
                        continue
                    if filters:
                        name = info.filename.replace("\\", "/")
                        base = name.rsplit("/", 1)[-1]
                        if name not in filters and base not in filters:
                            skipped += 1
                            continue
                    if info.flag_bits & 0x1:
                        skipped += 1
                        continue
                    out = (dest / info.filename).resolve()
                    try:
                        out.relative_to(dest_real)
                    except ValueError:
                        skipped += 1  # zip-slip: 逃出目标目录
                        continue
                    if not overwrite and out.exists():
                        skipped += 1
                        continue
                    if total_bytes + info.file_size > self.ZIP_MAX_TOTAL_BYTES:
                        skipped += 1
                        continue
                    out_opened = False
                    try:
                        self._validate_parent_directory(out)
                        out.parent.mkdir(parents=True, exist_ok=True)
                        with zf.open(info) as src_fh:
                            dst_fh = open(out, "wb")
                            out_opened = True
                            with dst_fh:
                                remaining = self.ZIP_MAX_TOTAL_BYTES - total_bytes
                                written = 0
                                while True:
                                    chunk = src_fh.read(min(1024 * 1024, remaining + 1))
                                    if not chunk:
                                        break
                                    if len(chunk) > remaining:
                                        raise OSError("zip entry exceeds total extraction limit")
                                    dst_fh.write(chunk)
                                    written += len(chunk)
                                    remaining -= len(chunk)
                        extracted += 1
                        total_bytes += written
                        if len(files) < self.ZIP_MAX_LISTED_FILES:
                            files.append(self._display_path(out))
                        else:
                            files_truncated = True
                        self._audit("unzip", info.filename, "ok")
                    except Exception as e:
                        if out_opened:
                            try:
                                out.unlink()
                            except OSError:
                                pass
                        raise FileOperationError(f"Unzip failed: {e}", e) from e
        except FileOperationError:
            raise
        except zipfile.BadZipFile:
            raise HTTPException(400, f"Not a zip file: {zip_path}")
        except HTTPException:
            raise
        except Exception as e:
            raise FileOperationError(f"Unzip failed: {e}", e) from e
        
        return {
            "status": "ok",
            "path": self._display_path(target),
            "dest": self._display_path(dest),
            "extracted": extracted,
            "skipped": skipped,
            "files": files,
            "files_truncated": files_truncated,
        }
# ==================== 1. 解耦的 Noise 加密封装类 ====================
class NoiseSessionWrapper:
    """
    Noise Protocol 封装类 (黑盒状态机)
    业务层无需关心底层的握手细节，直接调用对应方法即可。
    """
    def __init__(self, is_initiator: bool, local_priv_b64: str, expected_remote_pub_b64: str = None):
        # 使用你指定的 XX 模式
        self.noise = NoiseConnection.from_name(b"Noise_XX_25519_ChaChaPoly_BLAKE2s")
        
        # 服务端是被动响应方 (Responder)，客户端是主动发起方 (Initiator)
        if is_initiator:
            self.noise.set_as_initiator()
        else:
            self.noise.set_as_responder()

        # 配置本地私钥 (32 bytes Raw)
        if local_priv_b64:
            priv_bytes = base64.b64decode(local_priv_b64)
            self.noise.set_keypair_from_private_bytes(Keypair.STATIC, priv_bytes)

        if expected_remote_pub_b64:
            pub_bytes = base64.b64decode(expected_remote_pub_b64)
            # This tells the library: "I expect the remote party to have this static key"
            # It will automatically fail the handshake if it doesn't match.
            self.noise.set_keypair_from_public_bytes(Keypair.REMOTE_STATIC, pub_bytes)
            # 🔐 安全修复：库本身不会用预置的 REMOTE_STATIC 校验对端（msg3 处理时直接覆写 rs），
            # 这里保存预期值，握手完成后由 _do_noise_handshake 显式比对。
            self.expected_remote_pub = pub_bytes
        else:
            self.expected_remote_pub = None
        # 握手处理期间从 keypair_class.from_public_bytes 截获的对端静态公钥
        self.captured_remote_pub: Optional[bytes] = None
        
        # 可选：设置序言，防止跨协议重放攻击
        self.noise.set_prologue(b"kisama_terminal_v1")
        self.noise.start_handshake()

    @property
    def is_established(self) -> bool:
        return self.noise.handshake_finished

    def process_handshake(self, payload: bytes) -> bytes:
        """
        处理握手包。
        传入收到的 payload，返回需要发送给对方的回包。
        如果返回空 bytes (b'')，说明不需要回包。
        """
        if payload:
            self._read_message_capture_rs(payload)

        if not self.noise.handshake_finished:
            # 必须写出回包
            return self.noise.write_message(b'')
        else:
            # 握手完成，验证客户端身份 (XX 模式下，客户端会在最后一步发来它的公钥)
            return b''

    def _read_message_capture_rs(self, payload: bytes) -> None:
        """读取握手消息并截获对端静态公钥。

        noiseprotocol 在握手完成时直接删除内部握手状态机 (NoiseProtocol.handshake_done 中
        `del self.handshake_state`)，预置的 REMOTE_STATIC 也不参与任何比对；因此只能在
        msg3 处理期间通过 keypair_class.from_public_bytes 截获对端静态公钥，
        供握手完成后显式校验（见 _do_noise_handshake）。
        """
        proto = self.noise.noise_protocol
        orig_cls = proto.keypair_class
        captured: Dict[str, bytes] = {}

        class _CapturingKeyPair(orig_cls):
            @classmethod
            def from_public_bytes(cls, data):
                captured['pub'] = bytes(data)
                return super().from_public_bytes(data)

        proto.keypair_class = _CapturingKeyPair
        try:
            self.noise.read_message(payload)
        finally:
            # handshake_done 会删除 keypair_class 属性，恢复前先探测
            if hasattr(proto, 'keypair_class'):
                proto.keypair_class = orig_cls
        self.captured_remote_pub = captured.get('pub')

    def encrypt(self, plaintext: bytes) -> bytes:
        if not self.is_established:
            raise RuntimeError("握手未完成，无法加密数据")
        return self.noise.encrypt(plaintext)

    def decrypt(self, ciphertext: bytes) -> bytes:
        if not self.is_established:
            raise RuntimeError("握手未完成，无法解密数据")
        return self.noise.decrypt(ciphertext)


# ============================================================================
# 1.5 Windows 终端后端 (ConPTY 伪控制台 + 旧系统管道回退)
# ============================================================================
# 与 Go 版 go/handlers/terminal_windows.go 行为对齐:
#   - 运行时探测 kernel32 的 ConPTY 函数是否导出 (等价 Go conpty.IsConPtyAvailable)，
#     可用则使用 ConPTY (真实终端语义: 提示符/CRLF/光标与 Unix PTY 对齐)；
#   - 不可用 (Windows < 10.0.17763/1809) 回退管道实现 (无真实终端, resize 为 no-op)。
# 后端接口对齐 Go terminalSession: start/set_size/read/write/close/kill_tree/pid。
_IS_WINDOWS = (os.name == 'nt')

if _IS_WINDOWS:
    import ctypes
    import msvcrt
    from ctypes import wintypes

    _PROC_THREAD_ATTRIBUTE_PSEUDOCONSOLE = 0x00020016
    _EXTENDED_STARTUPINFO_PRESENT = 0x00080000
    _CREATE_UNICODE_ENVIRONMENT = 0x00000400
    _CREATE_NO_WINDOW_FLAG = getattr(subprocess, 'CREATE_NO_WINDOW', 0)
    _STARTF_USESTDHANDLES = 0x00000100

    class _COORD(ctypes.Structure):
        _fields_ = [("X", ctypes.c_short), ("Y", ctypes.c_short)]

    class _PROCESS_INFORMATION(ctypes.Structure):
        _fields_ = [
            ("hProcess", wintypes.HANDLE),
            ("hThread", wintypes.HANDLE),
            ("dwProcessId", wintypes.DWORD),
            ("dwThreadId", wintypes.DWORD),
        ]

    class _STARTUPINFOEX(ctypes.Structure):
        _fields_ = [
            ("cb", wintypes.DWORD),
            ("lpReserved", wintypes.LPWSTR),
            ("lpDesktop", wintypes.LPWSTR),
            ("lpTitle", wintypes.LPWSTR),
            ("dwX", wintypes.DWORD),
            ("dwY", wintypes.DWORD),
            ("dwXSize", wintypes.DWORD),
            ("dwYSize", wintypes.DWORD),
            ("dwXCountChars", wintypes.DWORD),
            ("dwYCountChars", wintypes.DWORD),
            ("dwFillAttribute", wintypes.DWORD),
            ("dwFlags", wintypes.DWORD),
            ("wShowWindow", wintypes.WORD),
            ("cbReserved2", wintypes.WORD),
            ("lpReserved2", ctypes.c_void_p),
            ("hStdInput", wintypes.HANDLE),
            ("hStdOutput", wintypes.HANDLE),
            ("hStdError", wintypes.HANDLE),
            ("lpAttributeList", ctypes.c_void_p),
        ]

    def _probe_conpty():
        """探测 kernel32 是否导出全部 ConPTY 所需函数 (等价 Go conpty.IsConPtyAvailable)"""
        try:
            k = ctypes.WinDLL('kernel32', use_last_error=True)
        except Exception:
            return None
        for name in ('CreatePseudoConsole', 'ResizePseudoConsole', 'ClosePseudoConsole',
                     'InitializeProcThreadAttributeList', 'UpdateProcThreadAttribute'):
            if not hasattr(k, name):
                return None
        # 绑定函数签名，避免 64 位下句柄/指针被默认按 32 位 int 截断
        k.CreatePseudoConsole.restype = ctypes.c_long  # HRESULT
        k.CreatePseudoConsole.argtypes = [_COORD, wintypes.HANDLE, wintypes.HANDLE,
                                          wintypes.DWORD, ctypes.POINTER(wintypes.HANDLE)]
        k.ResizePseudoConsole.restype = ctypes.c_long
        k.ResizePseudoConsole.argtypes = [wintypes.HANDLE, _COORD]
        k.ClosePseudoConsole.restype = None
        k.ClosePseudoConsole.argtypes = [wintypes.HANDLE]
        k.InitializeProcThreadAttributeList.restype = wintypes.BOOL
        k.InitializeProcThreadAttributeList.argtypes = [ctypes.c_void_p, wintypes.DWORD,
                                                        wintypes.DWORD, ctypes.POINTER(ctypes.c_size_t)]
        k.UpdateProcThreadAttribute.restype = wintypes.BOOL
        k.UpdateProcThreadAttribute.argtypes = [ctypes.c_void_p, wintypes.DWORD, ctypes.c_void_p,
                                                ctypes.c_void_p, ctypes.c_size_t,
                                                ctypes.c_void_p, ctypes.POINTER(ctypes.c_size_t)]
        k.DeleteProcThreadAttributeList.restype = None
        k.DeleteProcThreadAttributeList.argtypes = [ctypes.c_void_p]
        k.CreateProcessW.restype = wintypes.BOOL
        k.CreateProcessW.argtypes = [wintypes.LPCWSTR, wintypes.LPWSTR,
                                     wintypes.LPVOID, wintypes.LPVOID, wintypes.BOOL,
                                     wintypes.DWORD, wintypes.LPVOID, wintypes.LPCWSTR,
                                     ctypes.POINTER(_STARTUPINFOEX),
                                     ctypes.POINTER(_PROCESS_INFORMATION)]
        k.CloseHandle.restype = wintypes.BOOL
        k.CloseHandle.argtypes = [wintypes.HANDLE]
        return k

    _KERNEL32 = _probe_conpty()

    def _windows_env_block(env: Dict[str, str]):
        """构造 CreateProcessW 需要的 UTF-16LE 双 null 结尾环境块"""
        block = "\0".join(f"{k}={v}" for k, v in env.items()) + "\0"
        return ctypes.create_unicode_buffer(block)

    def _taskkill(pid: int):
        """taskkill 强制结束整个进程树 (等价于 Unix 的进程组击杀); P1-5: 命令缺失时跳过并记录"""
        if not pid:
            return
        if _which_cached("taskkill") is None:
            Logger.debug("[终端] taskkill 缺失, 跳过进程树强杀", 13)
            return
        try:
            subprocess.run(['taskkill', '/F', '/T', '/PID', str(pid)],
                           creationflags=_CREATE_NO_WINDOW_FLAG,
                           stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL,
                           stderr=subprocess.DEVNULL, timeout=10)
        except Exception:
            pass

    class _ConPtyTerminal:
        """基于 Windows Pseudo Console (ConPTY) 的真实终端实现"""

        def __init__(self, shell: str, env: Dict[str, str], rows: int, cols: int, cwd: str = None, args: list = None):
            self.shell = shell
            self.env = env
            self.rows = rows
            self.cols = cols
            self.cwd = cwd
            self.args = list(args or [])
            self._hpc = None          # HPCON 句柄
            self._attr_list = None    # PROC_THREAD_ATTRIBUTE_LIST 缓冲区
            self._in_r = self._in_w = None   # 输入管道: ConPTY 读端 + 本进程写端
            self._out_r = self._out_w = None # 输出管道: 本进程读端 + ConPTY 写端
            self._h_process = None
            self.pid = 0

        def start(self):
            if _KERNEL32 is None:
                raise RuntimeError("ConPTY 不可用")
            in_r, in_w = os.pipe()
            out_r, out_w = os.pipe()
            try:
                # CreatePseudoConsole 直接消费 hInput/hOutput 句柄
                h_input = msvcrt.get_osfhandle(in_r)
                h_output = msvcrt.get_osfhandle(out_w)
                hpc = wintypes.HANDLE()
                ret = _KERNEL32.CreatePseudoConsole(
                    _COORD(self.cols, self.rows), h_input, h_output, 0, ctypes.byref(hpc))
                if ret != 0:
                    raise OSError(f"CreatePseudoConsole 失败 (HRESULT=0x{ret & 0xffffffff:x})")
                self._hpc = hpc.value
                self._in_r, self._in_w = in_r, in_w
                self._out_r, self._out_w = out_r, out_w
                # 输出管道非阻塞读, 避免关闭句柄与阻塞读线程互相死锁
                os.set_blocking(self._out_r, False)

                # 通过 STARTUPINFOEX 属性列表把伪控制台挂到子进程
                cmdline = f'"{self.shell}"' if ' ' in self.shell else self.shell
                for _arg in self.args:
                    cmdline += ' ' + (f'"{_arg}"' if ' ' in _arg else _arg)
                env_block = _windows_env_block(self.env)
                si = _STARTUPINFOEX()
                si.cb = ctypes.sizeof(_STARTUPINFOEX)
                # STARTF_USESTDHANDLES 必须设置, 否则客户端控制台输入未接入伪控制台 (Go 库同样设置)
                si.dwFlags = _STARTF_USESTDHANDLES
                size = ctypes.c_size_t(0)
                # 首次调用必然返回 FALSE + ERROR_INSUFFICIENT_BUFFER(122)，仅用于查询所需尺寸（与 Go 版一致，忽略返回值）
                _KERNEL32.InitializeProcThreadAttributeList(None, 1, 0, ctypes.byref(size))
                attr = ctypes.create_string_buffer(size.value)
                if not _KERNEL32.InitializeProcThreadAttributeList(attr, 1, 0, ctypes.byref(size)):
                    raise OSError(f"InitializeProcThreadAttributeList 失败: {ctypes.get_last_error()}")
                # 该属性把 HPCON 值本身作为负载 (与官方样例/Go 版一致)
                if not _KERNEL32.UpdateProcThreadAttribute(
                        attr, 0, _PROC_THREAD_ATTRIBUTE_PSEUDOCONSOLE,
                        self._hpc, ctypes.sizeof(wintypes.HANDLE), None, None):
                    raise OSError(f"UpdateProcThreadAttribute 失败: {ctypes.get_last_error()}")
                self._attr_list = attr
                si.lpAttributeList = ctypes.cast(attr, ctypes.c_void_p)

                pi = _PROCESS_INFORMATION()
                flags = _EXTENDED_STARTUPINFO_PRESENT | _CREATE_UNICODE_ENVIRONMENT
                ok = _KERNEL32.CreateProcessW(
                    None, cmdline, None, None, False, flags,
                    ctypes.cast(env_block, ctypes.c_void_p), self.cwd,
                    ctypes.byref(si), ctypes.byref(pi))
                if not ok:
                    raise OSError(f"CreateProcessW 失败: {ctypes.get_last_error()}")
                self._h_process = pi.hProcess
                self.pid = pi.dwProcessId
                if pi.hThread:
                    _KERNEL32.CloseHandle(pi.hThread)
            except Exception:
                self.close()
                raise

        def set_size(self, rows: int, cols: int):
            if self._hpc is None or _KERNEL32 is None:
                return
            try:
                _KERNEL32.ResizePseudoConsole(self._hpc, _COORD(cols, rows))
            except Exception:
                pass

        def read(self, size: int) -> bytes:
            if self._out_r is None:
                return b''
            try:
                return os.read(self._out_r, size)
            except BlockingIOError:
                return None  # 暂无数据 (非阻塞读), 由调用方稍后重试

        def write(self, data: bytes) -> int:
            if self._in_w is None:
                return 0
            return os.write(self._in_w, data)

        def close(self):
            # ClosePseudoConsole 会连带终止其绑定的客户端进程
            if self._hpc is not None and _KERNEL32 is not None:
                try:
                    _KERNEL32.ClosePseudoConsole(self._hpc)
                except Exception:
                    pass
                self._hpc = None
            if self._attr_list is not None and _KERNEL32 is not None:
                try:
                    _KERNEL32.DeleteProcThreadAttributeList(self._attr_list)
                except Exception:
                    pass
                self._attr_list = None
            if self._h_process is not None and _KERNEL32 is not None:
                try:
                    _KERNEL32.CloseHandle(self._h_process)
                except Exception:
                    pass
                self._h_process = None
            for fd in (self._in_r, self._in_w, self._out_r, self._out_w):
                if fd is not None:
                    try:
                        os.close(fd)
                    except Exception:
                        pass
            self._in_r = self._in_w = self._out_r = self._out_w = None

        def kill_tree(self):
            _taskkill(self.pid)

    class _PipeTerminal:
        """旧版 Windows 管道回退实现 (无 ConPTY): 无真实终端, resize 为 no-op"""

        def __init__(self, shell: str, env: Dict[str, str], rows: int, cols: int, cwd: str = None, args: list = None):
            self.shell = shell
            self.env = env
            self.cwd = cwd
            self.args = list(args or [])
            self._in_w = self._out_r = None
            self._proc = None
            self.pid = 0

        def start(self):
            in_r, in_w = os.pipe()
            out_r, out_w = os.pipe()
            self._proc = subprocess.Popen(
                [self.shell] + self.args, stdin=in_r, stdout=out_w, stderr=out_w,
                env=self.env, cwd=self.cwd, creationflags=_CREATE_NO_WINDOW_FLAG)
            os.close(in_r)
            os.close(out_w)
            self._in_w = in_w
            self._out_r = out_r
            os.set_blocking(self._out_r, False)
            self.pid = self._proc.pid

        def set_size(self, rows: int, cols: int):
            return None

        def read(self, size: int) -> bytes:
            if self._out_r is None:
                return b''
            try:
                return os.read(self._out_r, size)
            except BlockingIOError:
                return None  # 暂无数据 (非阻塞读), 由调用方稍后重试

        def write(self, data: bytes) -> int:
            if self._in_w is None:
                return 0
            return os.write(self._in_w, data)

        def close(self):
            for fd in (self._in_w, self._out_r):
                if fd is not None:
                    try:
                        os.close(fd)
                    except Exception:
                        pass
            self._in_w = self._out_r = None
            if self._proc is not None:
                try:
                    if self._proc.poll() is None:
                        self._proc.terminate()
                except Exception:
                    pass
                self._proc = None

        def kill_tree(self):
            _taskkill(self.pid)

    def _create_windows_backend(shell: str, env: Dict[str, str], rows: int, cols: int, cwd: str = None, args: list = None):
        """与 Go newTerminalSession 一致: ConPTY 可用优先, 否则管道回退"""
        if _KERNEL32 is not None:
            return _ConPtyTerminal(shell, env, rows, cols, cwd, args)
        return _PipeTerminal(shell, env, rows, cols, cwd, args)

    def _windows_default_shell() -> str:
        """优先 PowerShell, 退而求其次使用系统默认 cmd.exe (对齐 Go defaultTerminalShell; P1-5 缓存查询)"""
        ps = _which_cached('powershell.exe')
        if ps:
            return ps
        comspec = os.environ.get('COMSPEC')
        if comspec and os.path.exists(comspec):
            return comspec
        return 'cmd.exe'

else:
    def _windows_default_shell() -> str:
        return ''

    def _create_windows_backend(*args, **kwargs):
        raise RuntimeError("Windows 终端后端仅支持 Windows 平台")


# ==================== 2. 终端会话处理器 ====================
# P0-6 (对齐 js): 终端不可用时的 WS close reason (1011) —— 带错误码便于日志检索与报障归类
# (真实 reason 全文走 ERROR 日志); close reason 上限 123 字节, 只放短码不放全文。
# PTY 不可用本身不再导致拒绝 (会话回落管道模式), 只有连 shell 都没有时才以固定原因码拒绝
SHELL_CLOSE_REASON = "terminal unavailable: no usable shell [shell_unavailable]"
SPAWN_CLOSE_REASON = "terminal unavailable: shell spawn failed [shell_spawn_failed]"
BOOTSTRAP_CLOSE_REASON = "terminal unavailable: environment bootstrap pending [shell_pending]"
PTY_CLOSE_REASON = "terminal unavailable: pty probe failed [pty_unavailable]"

# Unix 管道回退后端 (无 PTY 实现 / PTY 探测失败时): 与 Windows _PipeTerminal 同构,
# 输入归一 CR/CRLF → LF (真实终端里这一步由内核行规程完成, 管道没有), resize 为 no-op
if not _IS_WINDOWS:
    class _UnixPipeTerminal:
        def __init__(self, shell_spec, env, cwd=None):
            self.shell_spec = shell_spec
            self.env = env
            self.cwd = cwd
            self._proc = None
            self._out_r = None
            self._in_w = None
            self.pid = 0
            self._cr_pending = False    # 跨帧 CR 拆分状态: 上一帧以 \r 结尾、下一帧以 \n 开头不产生双 LF

        def start(self):
            argv = [self.shell_spec["file"], *self.shell_spec.get("prefix_args", [])]
            in_r, in_w = os.pipe()
            out_r, out_w = os.pipe()
            self._proc = subprocess.Popen(
                argv, stdin=in_r, stdout=out_w, stderr=out_w,
                env=self.env, cwd=self.cwd)
            os.close(in_r)
            os.close(out_w)
            self._in_w = in_w
            self._out_r = out_r
            os.set_blocking(self._out_r, False)
            self.pid = self._proc.pid
            return self

        def _normalize_input(self, data: bytes) -> bytes:
            # 仅归一 CR/CRLF → LF (二进制安全: 不破坏其它字节)。帧尾的孤立 CR 立即输出 LF
            # (面板单独按回车会被切成只含 CR 的一帧, 挂起等待下一帧会让输入卡住), 同时记住本帧
            # 以 CR 结束; 下一帧若以 LF 开头则丢弃该 LF, 不产生双 LF (跨帧 CRLF 拆分)
            out = bytearray()
            i = 0
            if self._cr_pending and data[:1] == bytes([10]):
                i = 1
            self._cr_pending = False
            n = len(data)
            while i < n:
                b = data[i]
                if b == 0x0D:
                    if i + 1 < n and data[i + 1] == 0x0A:
                        out.append(0x0A)
                        i += 2
                        continue
                    out.append(0x0A)
                    if i + 1 == n:
                        self._cr_pending = True
                    i += 1
                    continue
                out.append(b)
                i += 1
            return bytes(out)

        def read(self, size: int):
            try:
                return os.read(self._out_r, size)
            except BlockingIOError:
                return None
            except OSError:
                return b''

        def write(self, data: bytes):
            if self._in_w is None:
                return 0
            try:
                return os.write(self._in_w, self._normalize_input(data))
            except OSError:
                return 0

        def set_size(self, rows, cols):
            return None   # 管道回退无真实终端, resize 为 no-op

        def close(self):
            for fd in (self._in_w, self._out_r):
                if fd is not None:
                    try:
                        os.close(fd)
                    except Exception:
                        pass
            self._in_w = self._out_r = None
            if self._proc is not None:
                try:
                    if self._proc.poll() is None:
                        self._proc.terminate()
                except Exception:
                    pass
                self._proc = None

        def kill_tree(self):
            if self._proc is not None and self._proc.poll() is None:
                try:
                    if hasattr(os, "killpg"):
                        os.killpg(os.getpgid(self._proc.pid), signal.SIGKILL)
                    else:
                        self._proc.kill()
                except Exception:
                    pass


class TerminalSessionHandler:
    def __init__(self):
        self.process = None
        self.master_fd = None
        self.slave_fd = None
        self.terminal = None  # Windows 终端后端 (ConPTY/管道回退)
        self.pipe_backend = None   # Unix 管道回退后端 (无 PTY 时)
        self.pty_mode = "pty"      # 本次会话后端: 'pty' | 'pipe' (welcome 帧上报)
        self.close_sent = False    # P0-6 关闭状态守卫: 1011 已发后 cleanup 不得再发 1000 覆盖
        self.meta_requested = False        # 面板请求 welcome 元数据帧 (meta=1)
        self.incognito_requested = False   # 面板请求原生无痕会话 (incognito=1)
        self.websocket: WebSocket = None
        self.request_id: str = None
        
        # 实例化 Noise 管道 (⚠️ 替换为你用脚本生成的真实密钥)
        # self.AGENT_PRIVATE_KEY = self._read_key_file("noise_keys/agent_private.key")
        # self.CONTROL_PUBLIC_KEY = self._read_key_file("noise_keys/control_public.key")
        self.AGENT_PRIVATE_KEY=Config.keys['agent'].private_b64
        self.CONTROL_PUBLIC_KEY=Config.keys['control'].public_b64
        # 🔐 A-5: 密钥材料不再落入 DEBUG 日志
        self.cipher = NoiseSessionWrapper(
            is_initiator=False,  # 服务端是 Responder
            local_priv_b64=self.AGENT_PRIVATE_KEY,
            expected_remote_pub_b64=self.CONTROL_PUBLIC_KEY
        )

    def _read_key_file(self, filepath: str) -> str:
        try:
            if os.path.exists(filepath):
                with open(filepath, 'r') as f:
                    # 读取内容并去除首尾空白字符(如换行符)
                    return f.read().strip()
            return None
        except Exception as e:
            Logger.error(f"读取密钥文件 {filepath} 失败: {e}")
            return None

    async def cleanup(self, close_code: int = 1000, close_reason: str = "Cleanly closed"):
        """彻底清理终端资源。close_code/close_reason 缺省为"正常清理"; 终端基础设施不可用时
        由调用方给 1011 + 固定原因码。close_sent 守卫: 已发过非正常关闭后不得用 1000 覆盖 (P0-6)"""
        if self.request_id:
            Logger.info(f"[{self.request_id}] 执行终端资源清理...")

        # Windows 后端: taskkill 进程树 + 关闭 ConPTY/管道
        backend = getattr(self, 'terminal', None)
        if backend is not None:
            backend.kill_tree()
            backend.close()
            self.terminal = None

        # Unix 管道回退后端
        pipe = getattr(self, 'pipe_backend', None)
        if pipe is not None:
            pipe.close()
            self.pipe_backend = None

        if self.process:
            try:
                if hasattr(os, 'killpg'):
                    os.killpg(os.getpgid(self.process.pid), signal.SIGTERM)
                else:
                    self.process.terminate()
                try:
                    await asyncio.wait_for(self.process.wait(), timeout=2.0)
                except asyncio.TimeoutError:
                    self.process.kill()
            except Exception:
                pass
            self.process = None

        for fd_name in ['master_fd', 'slave_fd']:
            fd = getattr(self, fd_name)
            if fd is not None:
                try:
                    os.close(fd)
                except Exception:
                    pass
                setattr(self, fd_name, None)

        if self.websocket:
            try:
                if close_code != 1000 and not self.close_sent:
                    self.close_sent = True
                    reason = (close_reason or "")[:123]
                    await self.websocket.close(code=close_code, reason=reason)
                elif not self.close_sent:
                    self.close_sent = True
                    await self.websocket.close(code=1000, reason=close_reason)
            except Exception:
                pass
            finally:
                self.websocket = None

    async def _do_noise_handshake(self, websocket: WebSocket, log):
        """执行 Noise_XX 的严格 3 步握手"""
        log("🤝 开始 Noise 加密握手...")
        
        try:
            # 1. 接收客户端的第一个握手包 (-> e)
            msg1 = await websocket.receive_bytes()
            
            # 2. 🔥 修复：消费 msg1，并直接获取生成的服务端握手回包 msg2
            msg2 = self.cipher.process_handshake(msg1)
            await websocket.send_bytes(msg2)
            
            # 3. 接收客户端的最后一个握手包 (-> s, se)
            msg3 = await websocket.receive_bytes()
            self.cipher.process_handshake(msg3)

            # 🔐 安全修复：显式校验对端静态公钥 == 预期控制端公钥 (fail-closed)。
            # XX 模式下任何随机密钥的客户端都能完成握手，库不会比对预置的 REMOTE_STATIC。
            expected_pub = self.cipher.expected_remote_pub
            remote_pub = self.cipher.captured_remote_pub
            if not expected_pub or not remote_pub or not hmac.compare_digest(remote_pub, expected_pub):
                log("🚨 终端 Noise 握手对端身份校验失败, 拒绝会话")
                try:
                    await websocket.close(code=1008, reason="Noise peer verification failed")
                except Exception:
                    pass
                raise PermissionError("Noise peer static key verification failed")

            log("✅ Noise 握手完成，端到端加密通道已建立！")
        except PermissionError as e:
            log(f"🚨 拒绝访问: {e}")
            raise
        except Exception as e:
            log(f"💥 握手失败: {e}")
            raise RuntimeError("加密握手失败")

    async def start_session(self, websocket: WebSocket, request_id: str, use_noise: bool = True,
                            meta_requested: bool = False, incognito_requested: bool = False):
        self.websocket = websocket
        self.request_id = request_id
        self.use_noise = use_noise
        self.meta_requested = meta_requested
        self.incognito_requested = incognito_requested
        log = lambda msg: Logger.info(f"[终端会话 {request_id}] {msg}")
        
        log("终端会话已建立，等待接受连接...")
        
        try:
            await websocket.accept()
            log("✅ WebSocket 连接已接受")
            
            # 🔥 分流：如果是 Noise 模式，才强制要求密码学握手
            if self.use_noise:
                await self._do_noise_handshake(websocket, log)
            else:
                log("⚡ 走 HTTPS 明文降级通道，跳过 Noise 握手。")
            # 握手成功后，正常拉起 PTY
            await self._run_terminal(websocket, request_id, log)
            
        except WebSocketDisconnect:
            log("🔌 客户端主动断开连接")
        except Exception as e:
            log(f"❌ 终端会话异常: {type(e).__name__} - {e}")
        finally:
            await self.cleanup() 
            log(f"✅ 资源清理完毕: {request_id}")

    @staticmethod
    def get_available_shell():
        # 兼容保留 (P0-4): 统一结论取自 _Shell resolver —— 已解析时直接复用, 否则即时同步解析。
        # 既有单测以 monkeypatch 覆盖本方法的路径不受影响 (本方法不再被 _run_terminal 消费)
        if _SHELL.terminal is not None:
            return _SHELL.terminal["file"]
        if _shell_resolve_sync():
            return _SHELL.terminal["file"]
        return None

    @staticmethod
    def _normalize_shell_name(shell_path: str) -> str:
        """welcome 帧用的 shell 归一化名: 取 basename, 去掉 .exe 后缀 (powershell.exe -> powershell)"""
        name = os.path.basename(shell_path or '').strip()
        if name.lower().endswith('.exe'):
            name = name[:-4]
        return (name or 'sh').lower()

    @staticmethod
    def _incognito_native_applied(shell_path: str) -> bool:
        """本次 spawn 的 shell 是否已满足无痕要求 (面板据此决定是否退回命令注入 hack)。
        Unix: HISTFILE=/dev/null 已注入 -> True; Windows: powershell 已带 SaveNothing 启动参数,
        cmd.exe 本身无持久历史 -> True; 其余未知 shell (可能落盘历史) -> False"""
        if _IS_WINDOWS:
            return os.path.basename(shell_path or '').lower() in ('powershell.exe', 'cmd.exe')
        return True

    async def _send_welcome(self, websocket: WebSocket, shell_path: str):
        """meta=1 时在 PTY 输出泵启动前主动推 welcome 元数据帧 (复刻心跳回包的加密发送路径)。
        WS 帧有序: 面板保证先收到本帧再见到首字节 shell 回显。管道回退模式同样发送 (mode: "pipe"),
        面板据此禁用依赖 TTY 的操作 (P0-6)"""
        if not self.meta_requested:
            return
        payload = json.dumps({
            "type": "welcome",
            "shell": self._normalize_shell_name(shell_path),
            "path": shell_path,
            "incognito": bool(self.incognito_requested and self._incognito_native_applied(shell_path)),
            "mode": self.pty_mode or "pty",
        }).encode('utf-8')
        await self._send_ws_bytes(websocket, payload)

    def set_pty_size(self, rows: int, cols: int):
        backend = getattr(self, 'terminal', None)
        if backend is not None:
            backend.set_size(rows, cols)
            return
        if self.master_fd is not None:
            try:
                winsz = struct.pack("HHHH", rows, cols, 0, 0)
                fcntl.ioctl(self.master_fd, termios.TIOCSWINSZ, winsz)
            except Exception as e:
                Logger.warning(f"设置 PTY 尺寸失败: {e}")

    async def _run_terminal(self, websocket: WebSocket, request_id: str, log):
        self.master_fd = None
        self.slave_fd = None
        self.pipe_backend = None
        self.pty_mode = "pty"
        self.close_sent = False

        try:
            env = os.environ.copy()
            env.pop('PROMPT_COMMAND', None)
            env.setdefault('TERM', 'xterm-256color')
            if 'LANG' not in env:
                env['LANG'] = 'C.UTF-8'

            if _IS_WINDOWS:
                await self._run_terminal_windows(websocket, request_id, log, env)
                return

            # 🐚 shell 规格统一取自 _Shell (P0-4/P0-6), 有上限地等待其结论 (首次自举可达分钟级);
            #    超时按"环境仍在自举"以固定原因码 1011 关闭, 如实告知 (不再无 welcome 直接 1000 关闭)
            shell_ready = await asyncio.to_thread(_shell_ensure_sync)
            if shell_ready is None:
                reason = '环境自举尚未完成 (shell 仍不可用)'
                log(f"❌ 终端暂不可用: {reason}")
                self.close_sent = True
                try:
                    await websocket.close(code=1011, reason=BOOTSTRAP_CLOSE_REASON)
                except Exception:
                    pass
                raise RuntimeError(reason)
            shell_spec = _SHELL.terminal
            if not shell_spec:
                reason = _SHELL.reason or 'no usable shell'
                log(f"❌ 终端不可用: 没有可用的 shell ({reason})")
                self.close_sent = True
                try:
                    await websocket.close(code=1011, reason=SHELL_CLOSE_REASON)
                except Exception:
                    pass
                raise RuntimeError(reason)

            shell = shell_spec["file"]
            log(f"🐚 使用 Shell 路径: {shell}")

            # 🕶️ 原生无痕模式 (0.5.5): 面板经 WS query incognito=1 请求后，在 spawn 现场
            # 注入 HISTFILE=/dev/null —— bash/zsh/ash 均认该变量，退出时历史写往 /dev/null，
            # 内存内 ↑↑ 历史保留；替代旧版面板的命令注入 hack
            if self.incognito_requested:
                env['HISTFILE'] = '/dev/null'

            # 逐级降级 (P0-6): PTY → 管道模式 (不要求 PTY) → 拒绝。PTY 探测/启动失败回落管道,
            # 只有连管道都无法建立 (无 shell / spawn 失败) 才以 1011 [shell_spawn_failed] 关闭
            spawn_argv = [shell_spec["file"], *shell_spec.get("prefix_args", [])]
            try:
                self.master_fd, self.slave_fd = pty.openpty()
                self.set_pty_size(24, 80)

                def pty_preexec():
                    import termios, fcntl
                    os.setsid()
                    try:
                        fcntl.ioctl(0, termios.TIOCSCTTY, 0)
                    except Exception:
                        pass

                self.process = await asyncio.create_subprocess_exec(
                    *spawn_argv, stdin=self.slave_fd, stdout=self.slave_fd, stderr=self.slave_fd,
                    env=env, preexec_fn=pty_preexec
                )
                log(f"🚀 终端进程已启动 (PID: {self.process.pid}, PTY 模式)")
            except (OSError, RuntimeError) as exc:
                # PTY 探测/启动失败 → 管道模式回退 (真实原因记 ERROR 日志一次, 不进关闭帧)
                log(f"⚠️ PTY 启动失败, 回退管道模式: {type(exc).__name__} - {exc}")
                Logger.error(f"[终端会话 {request_id}] PTY 不可用, 会话以管道模式运行: {exc}")
                self._cleanup_pty_fds()
                self.pty_mode = "pipe"
                cwd = _resolve_safe_cwd()
                self.pipe_backend = _UnixPipeTerminal(shell_spec, env, cwd).start()
                self.process = None
                log(f"🚀 终端进程已启动 (PID: {self.pipe_backend.pid}, 管道模式)")

            # welcome 帧先于输出泵: 面板永远先拿到 shell 元数据 (含 mode) 再见到首字节回显
            await self._send_welcome(websocket, shell)

            if self.pty_mode == "pipe":
                tasks = [
                    asyncio.create_task(self._handle_pipe_output(websocket, self.pipe_backend, log)),
                    asyncio.create_task(self._handle_pipe_input(websocket, self.pipe_backend, log)),
                ]
            else:
                if self.slave_fd is not None:
                    os.close(self.slave_fd)
                    self.slave_fd = None

                fl = fcntl.fcntl(self.master_fd, fcntl.F_GETFL)
                fcntl.fcntl(self.master_fd, fcntl.F_SETFL, fl | os.O_NONBLOCK)

                tasks = [
                    asyncio.create_task(self._handle_pty_output(websocket, self.master_fd, log)),
                    asyncio.create_task(self._handle_websocket_input(websocket, self.master_fd, log)),
                    asyncio.create_task(self._monitor_process(self.process, log)),
                ]

            done, pending = await asyncio.wait(tasks, return_when=asyncio.FIRST_COMPLETED)
            for t in pending:
                t.cancel()
            # 正常退出以 1000 关闭; close_sent (1011 已发) 时不覆盖
            if not self.close_sent:
                self.close_sent = True
                try:
                    await websocket.close(code=1000, reason="Terminal exited normally")
                except Exception:
                    pass

        except RuntimeError as e:
            # 固定原因码路径 (shell_pending / shell_unavailable): 上报日志并向上传播, cleanup 由 start_session 兜底
            log(f"💥 终端会话不可用: {str(e)}")
            raise
        except Exception as e:
            log(f"💥 启动终端失败: {type(e).__name__} - {str(e)}")
            Logger.error(f"[终端会话 {request_id}] 启动终端失败: {e}")
            # 真实异常不以全文进关闭帧 (避免泄密/超长); spawn 类失败以固定原因码关闭
            if not self.close_sent:
                self.close_sent = True
                try:
                    await websocket.close(code=1011, reason=SPAWN_CLOSE_REASON)
                except Exception:
                    pass
            await self.cleanup()
            raise

    def _cleanup_pty_fds(self):
        """PTY 回退管道时回收半开的 fd (异常路径不泄漏)"""
        for fd_name in ['master_fd', 'slave_fd']:
            fd = getattr(self, fd_name)
            if fd is not None:
                try:
                    os.close(fd)
                except Exception:
                    pass
                setattr(self, fd_name, None)

    async def _handle_pipe_output(self, websocket: WebSocket, backend, log):
        """管道模式输出泵: 非阻塞轮询 (与 PTY 输出泵同风格), 经 _send_ws_bytes 加密发送"""
        try:
            while backend._out_r is not None:
                data = backend.read(8192)
                if data is None:
                    await asyncio.sleep(0.01)
                    continue
                if not data:
                    break
                await self._send_ws_bytes(websocket, data)
        except (OSError, WebSocketDisconnect, ConnectionResetError):
            pass

    async def _handle_pipe_input(self, websocket: WebSocket, backend, log):
        """管道模式输入泵: 解密后的字节经 backend.write (CR/CRLF 归一在 backend 内完成)"""
        try:
            async for payload in websocket.iter_bytes():
                if backend._in_w is None:
                    break
                if self.use_noise:
                    try:
                        decrypted = self.cipher.decrypt(payload)
                    except Exception as e:
                        log(f"⚠️ 解密失败，收到非法包: {e}")
                        break
                else:
                    decrypted = payload
                try:
                    text_msg = decrypted.decode('utf-8')
                    if text_msg.strip().startswith('{'):
                        data = json.loads(text_msg)
                        msg_type = data.get('type') if isinstance(data, dict) else None
                        if msg_type == 'heartbeat':
                            reply = json.dumps({"type": "heartbeat"}).encode()
                            await self._send_ws_bytes(websocket, reply)
                            continue
                        if msg_type == 'resize':
                            continue   # 管道无终端语义, resize 为 no-op
                        if msg_type == 'input' and 'data' in data:
                            input_data = data['data']
                            if data.get('encoding') == 'base64':
                                input_bytes = base64.b64decode(input_data)
                            else:
                                input_bytes = input_data.encode('utf-8')
                            backend.write(input_bytes)
                            continue
                except (UnicodeDecodeError, json.JSONDecodeError):
                    pass
                backend.write(decrypted)
        except WebSocketDisconnect:
            log("🔌 客户端断开，停止接收输入")
        except OSError:
            pass

    async def _run_terminal_windows(self, websocket: WebSocket, request_id: str, log, env: dict):
        """Windows 分支: ConPTY 优先 / 管道回退, 输出经工作线程桥接 (select 不支持管道 fd)。
        shell 规格统一取自 _Shell resolver (P0-4); 有界等待 + 固定 1011 原因码 (P0-6)"""
        self.close_sent = False
        try:
            shell_ready = await asyncio.to_thread(_shell_ensure_sync)
            if shell_ready is None:
                reason = '环境自举尚未完成 (shell 仍不可用)'
                log(f"❌ 终端暂不可用: {reason}")
                self.close_sent = True
                try:
                    await websocket.close(code=1011, reason=BOOTSTRAP_CLOSE_REASON)
                except Exception:
                    pass
                raise RuntimeError(reason)
            shell_spec = _SHELL.terminal
            if not shell_spec:
                reason = _SHELL.reason or 'no usable shell'
                log(f"❌ 终端不可用: 没有可用的 shell ({reason})")
                self.close_sent = True
                try:
                    await websocket.close(code=1011, reason=SHELL_CLOSE_REASON)
                except Exception:
                    pass
                raise RuntimeError(reason)
            shell = shell_spec["file"]
            log(f"🐚 使用 Shell 路径: {shell}")

            # 🕶️ 原生无痕 (0.5.5): PowerShell 经启动参数禁用 PSReadLine 历史落盘
            # (-Command 在 profile 之后执行, 可覆盖用户配置); cmd.exe 无持久历史, 无需处理
            shell_args = list(shell_spec.get("prefix_args", []))
            if self.incognito_requested and os.path.basename(shell).lower() == 'powershell.exe':
                shell_args += ['-NoExit', '-Command', 'Set-PSReadLineOption -HistorySaveStyle SaveNothing']

            cwd = _resolve_safe_cwd()
            backend = _create_windows_backend(shell, env, 24, 80, cwd, shell_args)
            try:
                backend.start()
            except Exception as exc:
                log(f"❌ shell 启动失败: {type(exc).__name__} - {exc}")
                Logger.error(f"[终端会话 {request_id}] Windows shell 启动失败: {exc}")
                self.close_sent = True
                try:
                    await websocket.close(code=1011, reason=SPAWN_CLOSE_REASON)
                except Exception:
                    pass
                raise RuntimeError(f"shell spawn failed: {exc}") from exc
            self.terminal = backend
            self.process = None
            self.pty_mode = "pty" if isinstance(backend, _ConPtyTerminal) else "pipe"
            log(f"🚀 终端进程已启动 (PID: {backend.pid}, {self.pty_mode} 模式)")

            # welcome 帧先于输出泵: 面板永远先拿到 shell 元数据再见到首字节回显
            await self._send_welcome(websocket, shell)

            tasks = [
                asyncio.create_task(self._handle_windows_output(websocket, backend, log)),
                asyncio.create_task(self._handle_websocket_input(websocket, backend, log)),
            ]

            done, pending = await asyncio.wait(tasks, return_when=asyncio.FIRST_COMPLETED)
            for t in pending:
                t.cancel()
            if not self.close_sent:
                self.close_sent = True
                try:
                    await websocket.close(code=1000, reason="Terminal exited normally")
                except Exception:
                    pass

        except RuntimeError:
            raise
        except Exception as e:
            log(f"💥 启动终端失败: {type(e).__name__} - {str(e)}")
            Logger.error(f"[终端会话 {request_id}] 启动终端失败: {e}")
            if not self.close_sent:
                self.close_sent = True
                try:
                    await websocket.close(code=1011, reason=SPAWN_CLOSE_REASON)
                except Exception:
                    pass
            await self.cleanup()
            raise

    @staticmethod
    def _write_terminal(target, data: bytes):
        """向终端写入: POSIX 传 master fd(int), Windows 传后端对象; Unix 管道回退传 _UnixPipeTerminal"""
        if isinstance(target, int):
            os.write(target, data)
        else:
            target.write(data)

    async def _send_ws_bytes(self, websocket: WebSocket, data: bytes):
        """串行化终端帧发送：Noise 加密（消耗发送 nonce）与写 socket 必须原子完成。

        PTY 输出任务与心跳回包任务并发时，若先加密再 await 发送，帧的
        nonce 顺序与线路顺序可能颠倒（send_bytes 背压挂起时尤其如此），
        客户端解密将永久失序 (NOISE_ERROR_MAC_FAILURE，超级终端假死)。
        与 Go 版 writeMu 语义对齐；asyncio.Lock 惰性创建以绑定运行中的事件循环。
        """
        lock = getattr(self, '_ws_send_lock', None)
        if lock is None:
            lock = self._ws_send_lock = asyncio.Lock()
        async with lock:
            if self.use_noise:
                data = self.cipher.encrypt(data)
            await websocket.send_bytes(data)

    async def _handle_windows_output(self, websocket: WebSocket, backend, log):
        """Windows 输出循环: 阻塞读在工作线程, 数据经 asyncio 队列转发 WebSocket"""
        loop = asyncio.get_running_loop()
        queue = asyncio.Queue()
        stop = threading.Event()

        def reader():
            while not stop.is_set():
                try:
                    data = backend.read(8192)
                except OSError:
                    break
                if data is None:
                    # 非阻塞读暂无数据, 稍后重试
                    time.sleep(0.01)
                    continue
                if not data:
                    break
                loop.call_soon_threadsafe(queue.put_nowait, data)
            loop.call_soon_threadsafe(queue.put_nowait, None)

        thread = threading.Thread(target=reader, daemon=True,
                                  name=f"conpty-reader-{self.request_id}")
        thread.start()
        try:
            while True:
                data = await queue.get()
                if data is None:
                    break
                # 加密与发送原子化，防止与心跳回包任务竞争导致 nonce 失序
                await self._send_ws_bytes(websocket, data)
        except (WebSocketDisconnect, ConnectionResetError, OSError):
            pass
        finally:
            stop.set()
            log("🔌 Windows 终端输出循环结束")

    async def _handle_pty_output(self, websocket: WebSocket, master: int, log):
        try:
            while True:
                if master is None: break
                rlist, _, _ = select.select([master], [], [], 0.1)
                if master in rlist:
                    try:
                        data = os.read(master, 8192)
                        if not data: break

                        # 🔥 发送前经 _send_ws_bytes 加密：加密与发送原子化，
                        # 防止与心跳回包任务竞争导致客户端 nonce 失序
                        await self._send_ws_bytes(websocket, data)

                    except BlockingIOError:
                        await asyncio.sleep(0.01)
                    except OSError as e:
                        if e.errno == 5: break
                        raise
                else:
                    await asyncio.sleep(0.01)
        except (OSError, WebSocketDisconnect, ConnectionResetError):
            pass
    
    async def _handle_websocket_input(self, websocket: WebSocket, master: int, log):
        try:
            # 🔥 必须使用 iter_bytes，因为密文是纯二进制数据
            async for payload in websocket.iter_bytes():
                if master is None: break
                
                # 🔥 接收后：使用 Noise 管道解密
                if self.use_noise:
                    try:
                        decrypted = self.cipher.decrypt(payload)
                    except Exception as e:
                        log(f"⚠️ 解密失败，收到非法包: {e}")
                        break
                else:
                    # HTTPS 降级模式，收到的直接就是明文二进制
                    decrypted = payload

                # 尝试解析是否是前端发来的 JSON 控制指令
                try:
                    text_msg = decrypted.decode('utf-8')
                    if text_msg.strip().startswith('{'):
                        data = json.loads(text_msg)
                        msg_type = data.get('type')
                        
                        if msg_type == 'heartbeat':
                            # 回包经 _send_ws_bytes：与 PTY 输出任务竞争时保持 nonce 顺序 == 线路顺序
                            reply = json.dumps({"type": "heartbeat"}).encode()
                            await self._send_ws_bytes(websocket, reply)
                            continue
                            
                        if msg_type == 'resize':
                            rows, cols = data.get('rows', 24), data.get('cols', 80)
                            self.set_pty_size(rows, cols)
                            continue
                        if msg_type == 'input' and 'data' in data:
                            input_data = data['data']
                            if data.get('encoding') == 'base64':
                                input_bytes = base64.b64decode(input_data)
                            else:
                                input_bytes = input_data.encode('utf-8')
                            self._write_terminal(master, input_bytes)
                            continue
                except (UnicodeDecodeError, json.JSONDecodeError):
                    pass # 解析 JSON 失败，说明是普通的键盘敲击输入
                
                # 默认当作普通键盘输入写入 PTY
                self._write_terminal(master, decrypted)
                
        except WebSocketDisconnect:
            log("🔌 客户端断开，停止接收输入")
        except OSError:
            pass

    async def _monitor_process(self, process, log):
        try:
            await process.wait()
        except Exception:
            pass

# ============================================================================
# 🌐 Argo 临时隧道模块 (Cloudflare Quick Tunnel, 纯 Python 标准库实现)
# ============================================================================
# 实现源自 tests/py/cftunnel-product.py, 去掉 CLI / 测试服务器部分后整体内嵌:
#   - HTTP/2 (RFC 7540) + HPACK (RFC 7541) 手写编解码
#   - Cap'n Proto RPC (bootstrap / register) 快速隧道注册协议
#   - WebSocket 双向隧道 (HTTP/1.1 Upgrade -> HTTP/2)
# 上层通过 CloudflareQuickTunnel(单隧道) 与 ArgoTunnelManager(多隧道注册表) 驱动,
# 对外暴露 GET/POST /api/argo 两个接口 (见「Argo 临时隧道模块: RESTful 路由」)。
# ============================================================================
QUICK_SERVICE = "https://api.trycloudflare.com"


def _edge_hosts():
    # edge 入口可用 KISAMA_EDGE_HOSTS 覆盖 (逗号分隔); 守护自愈测试借此模拟"连续连不上 edge"
    custom = [h.strip() for h in os.getenv("KISAMA_EDGE_HOSTS", "").split(",") if h.strip()]
    return tuple(custom) if custom else ("region1.v2.argotunnel.com", "region2.v2.argotunnel.com")


EDGE_HOSTS = _edge_hosts()
EDGE_PORT = 7844
CONTROL_HEADER = "cf-cloudflared-proxy-connection-upgrade"
CONTROL_STREAM = "control-stream"
UPDATE_CONFIGURATION = "update-configuration"
MAX_FRAME_SIZE = 16384


def _argo_env_int(name, fallback, minimum):
    # 隧道守护自愈参数解析: 非法/低于下限时回退默认值
    try:
        value = int(os.getenv(name, "").strip())
    except ValueError:
        return fallback
    if value < minimum:
        return fallback
    return value


# 🛡️ 守护自愈: trycloudflare 临时资源在 edge 连接全断后会被 Cloudflare 回收, 旧凭据重连
# 注册永远失败 (域名永久失效, 即"ECONNRESET 后连不上"的根因)。连续失败 N 次后重新注册
# 换取新域名并回调通知 (KMODE=2 自动再上报 / KMODE=1 自动重写域名文件)。
ARGO_REREGISTER_AFTER = _argo_env_int("KISAMA_ARGO_REREGISTER_AFTER", 5, 2)  # 连续失败阈值
ARGO_REREGISTER_RETRY_SECONDS = 30.0                                         # 重新注册失败后的退避 (兼容保留, 退避序列中会被指数公式覆盖)
# 🛡️ 指数退避 + 封顶低频巡检: 短失败 2s 起、指数增长封顶 300s, 失败越久等越久, 成功清零
ARGO_RETRY_BASE_SECONDS = float(_argo_env_int("KISAMA_ARGO_RETRY_BASE_SECONDS", 2, 1))
ARGO_RETRY_MAX_SECONDS = float(_argo_env_int("KISAMA_ARGO_RETRY_MAX_SECONDS", 300, 60))


def _argo_backoff_seconds(failures):
    # 指数退避: min(BASE * 2^(failures-1), MAX), failures 钳制防溢出
    if failures <= 0:
        return ARGO_RETRY_BASE_SECONDS
    exp = min(failures - 1, 10)
    return min(ARGO_RETRY_BASE_SECONDS * (2 ** exp), ARGO_RETRY_MAX_SECONDS)


def _argo_truncate_error(message, limit=300):
    # last_error 截断防响应体膨胀
    if message is None:
        return None
    return str(message)[:limit]


def _argo_iso(ts):
    # epoch → ISO8601 UTC (Z 结尾); None (待注册条目尚无 created_at) 原样返回 None
    if ts is None:
        return None
    return datetime.fromtimestamp(ts, timezone.utc).isoformat().replace("+00:00", "Z")


def _argo_idle_timeout():
    # 读空闲超时 (秒): edge 有周期 PING, 长时间无任何入站数据 = 半开假死, 主动断开走重连。
    # 0=禁用; 未设置/非法回退 300; 生效值最小 10 秒 (过小会把正常空闲误判为断线)。
    raw = os.getenv("KISAMA_ARGO_IDLE_TIMEOUT", "").strip()
    if raw == "0":
        return 0
    try:
        value = int(raw)
    except ValueError:
        return 300
    return value if value >= 10 else 300


ARGO_IDLE_TIMEOUT = _argo_idle_timeout()

STATIC_TABLE = (
    (":authority", ""), (":method", "GET"), (":method", "POST"),
    (":path", "/"), (":path", "/index.html"), (":scheme", "http"),
    (":scheme", "https"), (":status", "200"), (":status", "204"),
    (":status", "206"), (":status", "304"), (":status", "400"),
    (":status", "404"), (":status", "500"), ("accept-charset", ""),
    ("accept-encoding", "gzip, deflate"), ("accept-language", ""),
    ("accept-ranges", ""), ("accept", ""), ("access-control-allow-origin", ""),
    ("age", ""), ("allow", ""), ("authorization", ""), ("cache-control", ""),
    ("content-disposition", ""), ("content-encoding", ""),
    ("content-language", ""), ("content-length", ""), ("content-location", ""),
    ("content-range", ""), ("content-type", ""), ("cookie", ""),
    ("date", ""), ("etag", ""), ("expect", ""), ("expires", ""),
    ("from", ""), ("host", ""), ("if-match", ""), ("if-modified-since", ""),
    ("if-none-match", ""), ("if-range", ""), ("if-unmodified-since", ""),
    ("last-modified", ""), ("link", ""), ("location", ""), ("max-forwards", ""),
    ("proxy-authenticate", ""), ("proxy-authorization", ""), ("range", ""),
    ("referer", ""), ("refresh", ""), ("retry-after", ""), ("server", ""),
    ("set-cookie", ""), ("strict-transport-security", ""), ("transfer-encoding", ""),
    ("user-agent", ""), ("vary", ""), ("via", ""), ("www-authenticate", ""),
)

HUFFMAN_CODES = (8184, 8388568, 268435426, 268435427, 268435428, 268435429, 268435430, 268435431, 268435432, 16777194, 1073741820, 268435433, 268435434, 1073741821, 268435435, 268435436, 268435437, 268435438, 268435439, 268435440, 268435441, 268435442, 1073741822, 268435443, 268435444, 268435445, 268435446, 268435447, 268435448, 268435449, 268435450, 268435451, 20, 1016, 1017, 4090, 8185, 21, 248, 2042, 1018, 1019, 249, 2043, 250, 22, 23, 24, 0, 1, 2, 25, 26, 27, 28, 29, 30, 31, 92, 251, 32764, 32, 4091, 1020, 8186, 33, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 252, 115, 253, 8187, 524272, 8188, 16380, 34, 32765, 3, 35, 4, 36, 5, 37, 38, 39, 6, 116, 117, 40, 41, 42, 7, 43, 118, 44, 8, 9, 45, 119, 120, 121, 122, 123, 32766, 2044, 16381, 8189, 268435452, 1048550, 4194258, 1048551, 1048552, 4194259, 4194260, 4194261, 8388569, 4194262, 8388570, 8388571, 8388572, 8388573, 8388574, 16777195, 8388575, 16777196, 16777197, 4194263, 8388576, 16777198, 8388577, 8388578, 8388579, 8388580, 2097116, 4194264, 8388581, 4194265, 8388582, 8388583, 16777199, 4194266, 2097117, 1048553, 4194267, 4194268, 8388584, 8388585, 2097118, 8388586, 4194269, 4194270, 16777200, 2097119, 4194271, 8388587, 8388588, 2097120, 2097121, 4194272, 2097122, 8388589, 4194273, 8388590, 8388591, 1048554, 4194274, 4194275, 4194276, 8388592, 4194277, 4194278, 8388593, 67108832, 67108833, 1048555, 524273, 4194279, 8388594, 4194280, 33554412, 67108834, 67108835, 67108836, 134217694, 134217695, 67108837, 16777201, 33554413, 524274, 2097123, 67108838, 134217696, 134217697, 67108839, 134217698, 16777202, 2097124, 2097125, 67108840, 67108841, 268435453, 134217699, 134217700, 134217701, 1048556, 16777203, 1048557, 2097126, 4194281, 2097127, 2097128, 8388595, 4194282, 4194283, 33554414, 33554415, 16777204, 16777205, 67108842, 8388596, 67108843, 134217702, 67108844, 67108845, 134217703, 134217704, 134217705, 134217706, 134217707, 268435454, 134217708, 134217709, 134217710, 134217711, 134217712, 67108846, 1073741823)
HUFFMAN_LENGTHS = (13, 23, 28, 28, 28, 28, 28, 28, 28, 24, 30, 28, 28, 30, 28, 28, 28, 28, 28, 28, 28, 28, 30, 28, 28, 28, 28, 28, 28, 28, 28, 28, 6, 10, 10, 12, 13, 6, 8, 11, 10, 10, 8, 11, 8, 6, 6, 6, 5, 5, 5, 6, 6, 6, 6, 6, 6, 6, 7, 8, 15, 6, 12, 10, 13, 6, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 8, 7, 8, 13, 19, 13, 14, 6, 15, 5, 6, 5, 6, 5, 6, 6, 6, 5, 7, 7, 6, 6, 6, 5, 6, 7, 6, 5, 5, 6, 7, 7, 7, 7, 7, 15, 11, 14, 13, 28, 20, 22, 20, 20, 22, 22, 22, 23, 22, 23, 23, 23, 23, 23, 24, 23, 24, 24, 22, 23, 24, 23, 23, 23, 23, 21, 22, 23, 22, 23, 23, 24, 22, 21, 20, 22, 22, 23, 23, 21, 23, 22, 22, 24, 21, 22, 23, 23, 21, 21, 22, 21, 23, 22, 23, 23, 20, 22, 22, 22, 23, 22, 22, 23, 26, 26, 20, 19, 22, 23, 22, 25, 26, 26, 26, 27, 27, 26, 24, 25, 19, 21, 26, 27, 27, 26, 27, 24, 21, 21, 26, 26, 28, 27, 27, 27, 20, 24, 20, 21, 22, 21, 21, 23, 22, 22, 25, 25, 24, 24, 26, 23, 26, 27, 26, 26, 27, 27, 27, 27, 27, 28, 27, 27, 27, 27, 27, 26, 30)


def huffman_tree():
    root = [None, None, -1, 0]
    for symbol, (code, length) in enumerate(zip(HUFFMAN_CODES, HUFFMAN_LENGTHS)):
        node = root
        for shift in range(length - 1, -1, -1):
            bit = (code >> shift) & 1
            if node[bit] is None:
                node[bit] = [None, None, -1, node[3] + 1]
            node = node[bit]
        node[2] = symbol
    return root

HUFFMAN_TREE = huffman_tree()


def decode_huffman(data):
    out = bytearray()
    node = HUFFMAN_TREE
    pending_bits = 0
    pending_length = 0
    for byte in data:
        for shift in range(7, -1, -1):
            bit = (byte >> shift) & 1
            pending_bits = (pending_bits << 1) | bit
            pending_length += 1
            node = node[bit]
            if node is None:
                raise ValueError("invalid HPACK Huffman string")
            if node[2] >= 0:
                if node[2] == 256:
                    raise ValueError("HPACK Huffman EOS inside string")
                out.append(node[2])
                node = HUFFMAN_TREE
                pending_bits = 0
                pending_length = 0
    if pending_length > 7 or pending_bits != (1 << pending_length) - 1:
        raise ValueError("invalid HPACK Huffman padding")
    return bytes(out)


def read_integer(data, pos, prefix_bits):
    if pos >= len(data):
        raise ValueError("truncated HPACK integer")
    first = data[pos]
    pos += 1
    mask = (1 << prefix_bits) - 1
    value = first & mask
    if value < mask:
        return value, pos
    shift = 0
    while True:
        if pos >= len(data):
            raise ValueError("truncated HPACK integer")
        byte = data[pos]
        pos += 1
        value += (byte & 127) << shift
        if byte & 128 == 0:
            return value, pos
        shift += 7
        if shift > 28:
            raise ValueError("HPACK integer too large")


def read_string(data, pos):
    if pos >= len(data):
        raise ValueError("truncated HPACK string")
    huffman = bool(data[pos] & 128)
    length, pos = read_integer(data, pos, 7)
    end = pos + length
    if end > len(data):
        raise ValueError("truncated HPACK string data")
    value = data[pos:end]
    return (decode_huffman(value) if huffman else value), end


class HpackDecoder:
    def __init__(self):
        self.dynamic = deque()
        self.dynamic_size = 0
        self.max_size = 4096

    def table_entry(self, index):
        if index <= 0:
            raise ValueError("invalid HPACK index")
        if index <= len(STATIC_TABLE):
            return STATIC_TABLE[index - 1]
        dynamic_index = index - len(STATIC_TABLE) - 1
        if dynamic_index < 0 or dynamic_index >= len(self.dynamic):
            raise ValueError("HPACK dynamic index out of range")
        return self.dynamic[dynamic_index]

    def add(self, name, value):
        size = 32 + len(name) + len(value)
        if size > self.max_size:
            self.dynamic.clear()
            self.dynamic_size = 0
            return
        while self.dynamic and self.dynamic_size + size > self.max_size:
            old_name, old_value = self.dynamic.pop()
            self.dynamic_size -= 32 + len(old_name) + len(old_value)
        self.dynamic.appendleft((name, value))
        self.dynamic_size += size

    def decode(self, data):
        result = []
        pos = 0
        while pos < len(data):
            first = data[pos]
            if first & 128:
                index, pos = read_integer(data, pos, 7)
                result.append(self.table_entry(index))
                continue
            if first & 64:
                index, pos = read_integer(data, pos, 6)
                if index:
                    name = self.table_entry(index)[0]
                else:
                    name_bytes, pos = read_string(data, pos)
                    name = name_bytes.decode("utf-8", "replace").lower()
                value_bytes, pos = read_string(data, pos)
                value = value_bytes.decode("utf-8", "replace")
                self.add(name, value)
                result.append((name, value))
                continue
            if first & 32:
                size, pos = read_integer(data, pos, 5)
                if size > 4096:
                    raise ValueError("HPACK table size exceeds limit")
                self.max_size = size
                while self.dynamic and self.dynamic_size > size:
                    old_name, old_value = self.dynamic.pop()
                    self.dynamic_size -= 32 + len(old_name) + len(old_value)
                continue
            index, pos = read_integer(data, pos, 4)
            if index:
                name = self.table_entry(index)[0]
            else:
                name_bytes, pos = read_string(data, pos)
                name = name_bytes.decode("utf-8", "replace").lower()
            value_bytes, pos = read_string(data, pos)
            result.append((name, value_bytes.decode("utf-8", "replace")))
        return result


def encode_integer(value, prefix_bits, prefix):
    limit = (1 << prefix_bits) - 1
    if value < limit:
        return bytes((prefix | value,))
    out = bytearray((prefix | limit,))
    value -= limit
    while value >= 128:
        out.append((value & 127) | 128)
        value >>= 7
    out.append(value)
    return bytes(out)


def encode_string(value):
    raw = value.encode("utf-8") if isinstance(value, str) else value
    return encode_integer(len(raw), 7, 0) + raw


def encode_headers(headers):
    out = bytearray()
    for name, value in headers:
        if name == ":status" and value == "200":
            out.append(0x88)
        elif name == ":status" and value == "204":
            out.append(0x89)
        elif name == ":status" and value == "206":
            out.append(0x8A)
        elif name == ":status" and value == "304":
            out.append(0x8B)
        elif name == ":status" and value == "400":
            out.append(0x8C)
        elif name == ":status" and value == "404":
            out.append(0x8D)
        elif name == ":status" and value == "500":
            out.append(0x8E)
        else:
            out.extend(encode_integer(0, 4, 0))
            out.extend(encode_string(name))
            out.extend(encode_string(value))
    return bytes(out)


class CapnpBuilder:
    def __init__(self):
        self.words = []

    def alloc(self, count):
        offset = len(self.words)
        self.words.extend([0] * count)
        return offset

    def struct_ptr(self, ptr_word, target_word, data_words, pointer_words):
        offset = target_word - ptr_word - 1
        low = ((offset << 2) & 0xFFFFFFFC)
        high = (data_words & 0xFFFF) | ((pointer_words & 0xFFFF) << 16)
        self.words[ptr_word] = low | (high << 32)

    def set_u8(self, word, byte, value):
        mask = 0xFF << (byte * 8)
        self.words[word] = (self.words[word] & ~mask) | ((value & 0xFF) << (byte * 8))

    def set_u16(self, word, byte, value):
        mask = 0xFFFF << (byte * 8)
        self.words[word] = (self.words[word] & ~mask) | ((value & 0xFFFF) << (byte * 8))

    def set_u32(self, word, byte, value):
        mask = 0xFFFFFFFF << (byte * 8)
        self.words[word] = (self.words[word] & ~mask) | ((value & 0xFFFFFFFF) << (byte * 8))

    def set_u64(self, word, value):
        self.words[word] = value & 0xFFFFFFFFFFFFFFFF

    def write_bytes(self, ptr_word, value, text=False):
        raw = value.encode() if isinstance(value, str) else bytes(value)
        count = len(raw) + 1 if text else len(raw)
        content = self.alloc((count + 7) // 8)
        for i, byte in enumerate(raw):
            self.set_u8(content + i // 8, i % 8, byte)
        offset = content - ptr_word - 1
        low = ((offset << 2) | 1) & 0xFFFFFFFF
        high = 2 | ((count & 0x1FFFFFFF) << 3)
        self.words[ptr_word] = low | (high << 32)

    def write_text_list(self, ptr_word, values):
        if not values:
            self.words[ptr_word] = 0
            return
        items = self.alloc(len(values))
        offset = items - ptr_word - 1
        self.words[ptr_word] = (((offset << 2) | 1) & 0xFFFFFFFF) | ((6 | (len(values) << 3)) << 32)
        for i, value in enumerate(values):
            self.write_bytes(items + i, value, True)

    def write_struct_list(self, ptr_word, count, data_words, pointer_words, fill):
        # Composite struct list (list type 7): 指针 offset 字段存元素数, size 字段存
        # 每元素 data/pointer 字数; 目标处 tag 字重复元素数与布局供读取方解析
        tag = self.alloc(1)
        stride = data_words + pointer_words
        items = self.alloc(count * stride)
        offset = tag - ptr_word - 1
        self.words[ptr_word] = (((offset << 2) | 1) & 0xFFFFFFFF) | (((count * stride) << 3 | 7) << 32)
        self.words[tag] = (count << 2) | (data_words << 32) | (pointer_words << 48)
        for index in range(count):
            fill(index, items + index * stride)

    def finish(self):
        return struct.pack("<II", 0, len(self.words)) + b"".join(struct.pack("<Q", word) for word in self.words)


def capnp_bootstrap(question_id):
    msg = CapnpBuilder()
    root, msg_data, msg_ptr = msg.alloc(1), msg.alloc(1), msg.alloc(1)
    msg.struct_ptr(root, msg_data, 1, 1)
    msg.set_u16(msg_data, 0, 8)
    bootstrap_data = msg.alloc(1)
    msg.alloc(1)
    msg.struct_ptr(msg_ptr, bootstrap_data, 1, 1)
    msg.set_u32(bootstrap_data, 0, question_id)
    return msg.finish()


def capnp_register(question_id, bootstrap_question_id, account_tag, tunnel_secret, tunnel_id, conn_index):
    msg = CapnpBuilder()
    root, msg_data, msg_ptr = msg.alloc(1), msg.alloc(1), msg.alloc(1)
    msg.struct_ptr(root, msg_data, 1, 1)
    msg.set_u16(msg_data, 0, 2)
    call_data0, call_data1, _ = msg.alloc(1), msg.alloc(1), msg.alloc(1)
    call_ptr0, call_ptr1, _ = msg.alloc(1), msg.alloc(1), msg.alloc(1)
    msg.struct_ptr(msg_ptr, call_data0, 3, 3)
    msg.set_u32(call_data0, 0, question_id)
    msg.set_u64(call_data1, 0xF71695EC7FE85497)
    mt_data, mt_ptr = msg.alloc(1), msg.alloc(1)
    msg.struct_ptr(call_ptr0, mt_data, 1, 1)
    msg.set_u16(mt_data, 4, 1)
    pa_data = msg.alloc(1)
    msg.alloc(1)
    msg.struct_ptr(mt_ptr, pa_data, 1, 1)
    msg.set_u32(pa_data, 0, bootstrap_question_id)
    payload_ptr0, _ = msg.alloc(1), msg.alloc(1)
    msg.struct_ptr(call_ptr1, payload_ptr0, 0, 2)
    params_data, params_ptr0, params_ptr1, params_ptr2 = msg.alloc(1), msg.alloc(1), msg.alloc(1), msg.alloc(1)
    msg.struct_ptr(payload_ptr0, params_data, 1, 3)
    msg.set_u8(params_data, 0, conn_index)
    auth_ptr0, auth_ptr1 = msg.alloc(1), msg.alloc(1)
    msg.struct_ptr(params_ptr0, auth_ptr0, 0, 2)
    msg.write_bytes(auth_ptr0, account_tag, True)
    msg.write_bytes(auth_ptr1, tunnel_secret)
    msg.write_bytes(params_ptr1, tunnel_id)
    opt_data, opt_ptr0, _ = msg.alloc(1), msg.alloc(1), msg.alloc(1)
    msg.struct_ptr(params_ptr2, opt_data, 1, 2)
    client_ptr0, client_ptr1, client_ptr2, client_ptr3 = msg.alloc(1), msg.alloc(1), msg.alloc(1), msg.alloc(1)
    msg.struct_ptr(opt_ptr0, client_ptr0, 0, 4)
    msg.write_bytes(client_ptr0, uuid.uuid4().bytes)
    msg.write_text_list(client_ptr1, ["serialized_headers", "allow_remote_config"])
    msg.write_bytes(client_ptr2, "2024.10.0-Nexus", True)
    msg.write_bytes(client_ptr3, "Nexus-Python", True)
    return msg.finish()


def capnp_messages(buffer):
    messages = []
    pos = 0
    while len(buffer) - pos >= 8:
        segments_minus_one, first_words = struct.unpack_from("<II", buffer, pos)
        segments = segments_minus_one + 1
        # 标准 Cap'n Proto 流分帧: 段表 = 4B 段数-1 + 4B*段数, 8 字节对齐 —
        # 单段消息表长 8B (曾误作 16B: 单段消息整体被多剥 8B, root 指针丢失导致
        # QUIC 边缘注册应答永远解析失败; 双段消息两种算法同为 16B, h2 路径未暴露)
        header_words = segments + 1
        header_size = header_words * 4
        if header_size % 8:
            header_size += 4
        if len(buffer) - pos < header_size:
            break
        counts = [first_words]
        for index in range(1, segments):
            counts.append(struct.unpack_from("<I", buffer, pos + 4 + index * 4)[0])
        total = header_size + sum(counts) * 8
        if len(buffer) - pos < total:
            break
        if segments != 1:
            raise ValueError("multi-segment Cap'n Proto message is not supported")
        messages.append(buffer[pos + header_size:pos + total])
        pos += total
    return messages, buffer[pos:]


def capnp_struct(words, pointer_word):
    pointer = words[pointer_word]
    if pointer & 3 != 0:
        raise ValueError("expected Cap'n Proto struct pointer")
    offset = (pointer >> 2) & 0x3FFFFFFF
    if offset & 0x20000000:
        offset -= 0x40000000
    target = pointer_word + 1 + offset
    data_words = (pointer >> 32) & 0xFFFF
    pointer_words = (pointer >> 48) & 0xFFFF
    if target < 0 or target + data_words + pointer_words > len(words):
        raise ValueError("Cap'n Proto pointer out of bounds")
    return target, data_words, pointer_words


def capnp_text(words, pointer_word):
    pointer = words[pointer_word]
    if pointer & 3 != 1:
        return ""
    offset = (pointer >> 2) & 0x3FFFFFFF
    if offset & 0x20000000:
        offset -= 0x40000000
    target = pointer_word + 1 + offset
    element_size = (pointer >> 32) & 7
    count = pointer >> 35
    if element_size != 2 or target < 0 or target + (count + 7) // 8 > len(words):
        return ""
    raw = b"".join(struct.pack("<Q", word) for word in words[target:target + (count + 7) // 8])[:count]
    return raw.rstrip(b"\0").decode("utf-8", "replace")


def capnp_return_result(data):
    if len(data) % 8 or len(data) < 16:
        raise ValueError("short Cap'n Proto return")
    words = list(struct.unpack("<" + "Q" * (len(data) // 8), data))
    msg_target, msg_data, msg_ptrs = capnp_struct(words, 0)
    if msg_data < 1 or words[msg_target] & 0xFFFF != 3:
        raise ValueError("not an RPC return message")
    # 标准 capnp RPC: Message{union: return@3} →
    # Return{answerId:u32 @data0, releaseParamCaps:bool @data0.b4, union tag @data0.b6-7, ptr0}
    ret_target, ret_data, ret_ptrs = capnp_struct(words, msg_target + msg_data)
    which = (words[ret_target] >> 48) & 0xFFFF
    if which == 4:
        # exception@6: Exception{reason@0:Text, ...}
        exc_target, exc_data, _ = capnp_struct(words, ret_target + ret_data)
        return {"ok": False, "error": capnp_text(words, exc_target + exc_data) or "unknown error"}
    if which != 0:
        return {"ok": False, "error": "RPC return union %d" % which}
    # results@0: Payload{content@ptr0, capTable@ptr1}
    payload_target, payload_data, payload_ptrs = capnp_struct(words, ret_target + ret_data)
    if not payload_ptrs:
        return {"ok": False, "error": "empty RPC payload"}
    content_ptr = words[payload_target + payload_data]
    if content_ptr & 3 == 3:
        # bootstrap 应答: content = CapDescriptor (capability 指针), 非注册结果
        return {"ok": False, "bootstrap": True}
    node, node_data, node_ptrs = capnp_struct(words, payload_target + payload_data)
    # 边缘实机取证 (2026-10-31, QUIC 注册应答): content 外多一层信封 (data=0, ptrs=1),
    # ConnectionResponse 在其 ptr0 — 信封存在时剥一层; h2 应答无信封 (data>=1) 不受影响
    if node_data == 0 and node_ptrs == 1:
        node, node_data, node_ptrs = capnp_struct(words, node + node_data)
    # ConnectionResponse{result:union{error@0:ConnectionError, connectionDetails@1:ConnectionDetails}}
    union_which = words[node] & 0xFFFF if node_data > 0 else 0
    if union_which == 1:
        # ConnectionDetails{uuid@0:Data, locationName@1:Text, tunnelIsRemotelyManaged@2:Bool}
        details_target, details_data, _ = capnp_struct(words, node + node_data)
        location = capnp_text(words, details_target + details_data + 1)
        return {"ok": True, "location": location}
    error = capnp_text(words, node + node_data)
    return {"ok": False, "error": error or "unknown error"}


def capnp_words(data):
    return list(struct.unpack("<" + "Q" * (len(data) // 8), data))


def capnp_struct_list(words, pointer_word):
    # Composite struct list: list type 7 — 指针 offset 字段存元素数, size 字段存每元素
    # data/pointer 字数; 目标处 tag 字重复元素数与布局
    if pointer_word >= len(words):
        return None
    pointer = words[pointer_word]
    if pointer & 3 != 1 or (pointer >> 32) & 7 != 7:
        return None
    offset = (pointer >> 2) & 0x3FFFFFFF
    if offset & 0x20000000:
        offset -= 0x40000000
    target = pointer_word + 1 + offset
    element_words = pointer >> 35
    if target < 0 or target >= len(words):
        return None
    tag = words[target]
    if tag & 3 != 0:
        return None
    data_words = (tag >> 32) & 0xFFFF
    pointer_words = (tag >> 48) & 0xFFFF
    count = (tag >> 2) & 0x3FFFFFFF
    stride = data_words + pointer_words
    if pointer_words < 2 or stride == 0 or stride * count != element_words:
        return None
    if target + 1 + stride * count > len(words):
        return None
    elements = []
    for index in range(count):
        base = target + 1 + index * stride
        elements.append([capnp_text(words, base + data_words), capnp_text(words, base + data_words + 1)])
    return elements


# QUIC 数据流的 ConnectRequest: 前导之后的首个 capnp 消息, dest 携带完整请求 URL,
# type 区分 http(0)/websocket(1)/tcp(2), metadata 以 (Key, Value) 文本对携带请求头。
def capnp_connect_request(data):
    words = capnp_words(data)
    if not words:
        raise ValueError("empty Cap'n Proto ConnectRequest")
    target, data_words, pointer_words = capnp_struct(words, 0)
    if data_words < 1 or pointer_words < 2:
        raise ValueError("unexpected ConnectRequest layout")
    return {
        "dest": capnp_text(words, target + data_words),
        "type": words[target] & 0xFFFF,
        "metadata": capnp_struct_list(words, target + data_words + 1) or [],
    }


# ConnectResponse: errorText 非空表示该流被拒绝; metadata 携带 (HttpStatus, HttpHeader:name)
# 响应头, 之后同流继续写原始响应体 (websocket 类型随后进入裸字节双向转发)。
def capnp_connect_response(error_text, metadata):
    msg = CapnpBuilder()
    root = msg.alloc(1)
    body = msg.alloc(2)
    msg.struct_ptr(root, body, 0, 2)
    msg.write_bytes(body, error_text or "", True)
    msg.write_struct_list(body + 1, len(metadata), 0, 2, lambda index, base: (
        msg.write_bytes(base, metadata[index][0], True),
        msg.write_bytes(base + 1, metadata[index][1], True),
    ))
    return msg.finish()


def infer_content_type(path):
    suffix = os.path.splitext(path.rstrip("/"))[1].lower()
    return {
        ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8",
        ".map": "application/json; charset=utf-8", ".wasm": "application/wasm",
        ".html": "text/html; charset=utf-8", ".htm": "text/html; charset=utf-8",
        ".svg": "image/svg+xml", ".xml": "application/xml", ".woff": "font/woff2",
        ".woff2": "font/woff2", ".png": "image/png", ".jpg": "image/jpeg",
        ".jpeg": "image/jpeg", ".gif": "image/gif", ".ico": "image/x-icon",
    }.get(suffix, "")


def b64_secret(value):
    if isinstance(value, list):
        return bytes(value)
    if not isinstance(value, str):
        raise ValueError("quick tunnel secret has an unexpected type")
    return base64.b64decode(value + "=" * (-len(value) % 4))


def request_quick_tunnel(service):
    request = urllib.request.Request(
        service.rstrip("/") + "/tunnel",
        data=b"",
        method="POST",
        headers={"Content-Type": "application/json", "User-Agent": "cftunnel.py/1.0"},
    )
    try:
        with urllib.request.urlopen(request, timeout=15) as response:
            body = response.read()
            status = response.status
    except urllib.error.URLError as exc:
        raise RuntimeError("requesting quick tunnel failed: %s" % exc) from exc
    try:
        data = json.loads(body)
    except json.JSONDecodeError as exc:
        raise RuntimeError("quick tunnel returned non-JSON (%s): %s" % (status, body[:300].decode("utf-8", "replace"))) from exc
    result = data.get("result") or {}
    if not data.get("success", True) or not result:
        raise RuntimeError("quick tunnel request was rejected: %s" % json.dumps(data.get("errors"), ensure_ascii=False))
    try:
        tunnel_id = uuid.UUID(result["id"])
        account_tag = result["account_tag"]
        secret = b64_secret(result["secret"])
        hostname = result["hostname"]
    except (KeyError, ValueError, binascii.Error, TypeError) as exc:
        raise RuntimeError("invalid quick tunnel response: %s" % exc) from exc
    return hostname, account_tag, secret, tunnel_id.bytes


class H2Connection:
    def __init__(self, sock, origin, account_tag, tunnel_secret, tunnel_id, conn_index, logger, tunnel_url=None, show_tunnel=False, tunnel_state=None):
        self.sock = sock
        self.origin = origin
        self.account_tag = account_tag
        self.tunnel_secret = tunnel_secret
        self.tunnel_id = tunnel_id
        self.conn_index = conn_index
        self.log = logger
        self.tunnel_url = tunnel_url
        self.show_tunnel = show_tunnel
        self.tunnel_state = tunnel_state if tunnel_state is not None else {"printed": False}
        self.decoder = HpackDecoder()
        self.encoder_lock = threading.Lock()
        self.window_condition = threading.Condition()
        self.connection_window = 65535
        self.stream_windows = {}
        self.peer_max_frame = MAX_FRAME_SIZE
        self.streams = {}
        self.control = None
        self.stopped = False
        self.registered = False
        self.registration_failed = False

    def send_frame(self, frame_type, flags, stream_id, payload=b""):
        if len(payload) > 0xFFFFFF:
            raise ValueError("HTTP/2 frame too large")
        header = struct.pack(">I", len(payload))[1:] + bytes((frame_type, flags)) + struct.pack(">I", stream_id & 0x7FFFFFFF)
        with self.encoder_lock:
            self.sock.sendall(header + payload)

    def send_headers(self, stream_id, headers, end_stream=False):
        payload = encode_headers(headers)
        flags = 4 | (1 if end_stream else 0)
        self.send_frame(1, flags, stream_id, payload)

    def send_data(self, stream_id, payload, end_stream=False):
        view = memoryview(payload)
        offset = 0
        while offset < len(view) or (len(view) == 0 and offset == 0):
            with self.window_condition:
                while self.connection_window <= 0 or self.stream_windows.get(stream_id, 65535) <= 0:
                    if self.stopped:
                        return
                    self.window_condition.wait(1)
                amount = min(len(view) - offset, self.connection_window, self.stream_windows.get(stream_id, 65535), self.peer_max_frame)
                if len(view) == 0:
                    amount = 0
                chunk = bytes(view[offset:offset + amount])
                self.connection_window -= amount
                self.stream_windows[stream_id] = self.stream_windows.get(stream_id, 65535) - amount
            flags = 1 if end_stream and offset + amount >= len(view) else 0
            self.send_frame(0, flags, stream_id, chunk)
            offset += amount
            if len(view) == 0:
                break

    def send_window_update(self, stream_id, increment):
        if increment > 0:
            self.send_frame(8, 0, stream_id, struct.pack(">I", increment & 0x7FFFFFFF))

    def read_frame(self):
        header = read_exact(self.sock, 9)
        length = int.from_bytes(header[:3], "big")
        frame_type, flags = header[3], header[4]
        stream_id = struct.unpack(">I", header[5:])[0] & 0x7FFFFFFF
        payload = read_exact(self.sock, length)
        return frame_type, flags, stream_id, payload

    def read_headers(self, flags, stream_id, payload):
        if flags & 8:
            pad_length = payload[0]
            payload = payload[1:]
            if pad_length > len(payload):
                raise ValueError("invalid HTTP/2 padding")
            payload = payload[:-pad_length] if pad_length else payload
        if flags & 32:
            payload = payload[5:]
        blocks = [payload]
        while not flags & 4:
            frame_type, next_flags, next_stream, next_payload = self.read_frame()
            if frame_type != 9 or next_stream != stream_id:
                raise ValueError("expected CONTINUATION frame")
            blocks.append(next_payload)
            flags = next_flags
        return self.decoder.decode(b"".join(blocks))

    def open_control(self, stream_id):
        if self.control is not None:
            return
        self.control = ControlStream(self, stream_id, self.log)
        self.send_headers(stream_id, [(":status", "200")])
        self.control.start(self.account_tag, self.tunnel_secret, self.tunnel_id, self.conn_index)

    def update_config(self, stream_id, body):
        version = 0
        try:
            version = int(json.loads(body or b"{}").get("version", 0))
        except (ValueError, TypeError, json.JSONDecodeError):
            pass
        response = json.dumps({"latestAppliedVersion": version}, separators=(",", ":")).encode()
        self.send_headers(stream_id, [(":status", "200"), ("content-type", "application/json"), ("content-length", str(len(response)))])
        self.send_data(stream_id, response, True)

    def request_finished(self, stream_id, request):
        if request.get("upgrade") == "update-configuration":
            self.update_config(stream_id, bytes(request["body"]))
            return
        if request.get("websocket"):
            return
        if request.get("finished"):
            return
        request["finished"] = True
        threading.Thread(target=self.proxy_request, args=(stream_id, request), daemon=True).start()

    def proxy_request(self, stream_id, request):
        try:
            response = proxy_to_origin(self.origin, request["method"], request["path"], request["headers"], bytes(request["body"]))
            response_headers = response["headers"]
            user_headers = []
            direct_headers = []
            for name, value in response_headers:
                lower = name.lower()
                if lower == "content-length":
                    direct_headers.append((lower, value))
                if not (lower.startswith("cf-int-") or lower.startswith("cf-cloudflared-") or lower.startswith("cf-proxy-") or lower.startswith(":")) or lower in {"connection", "upgrade", "sec-websocket-accept"}:
                    user_headers.append((lower, value))
            if not any(name == "content-type" for name, _ in user_headers):
                inferred = infer_content_type(request["path"])
                if inferred:
                    user_headers.append(("content-type", inferred))
            serialized = serialize_headers(user_headers)
            status = 200 if response["status"] == 101 else response["status"]
            out_headers = [(":status", str(status))]
            out_headers.extend(direct_headers)
            out_headers.append(("cf-cloudflared-response-headers", serialized))
            out_headers.append(("cf-cloudflared-response-meta", '{"src":"origin","flow_rate_limited":false}'))
            self.send_headers(stream_id, out_headers)
            while True:
                chunk = response["body"].read(65536)
                if not chunk:
                    self.send_data(stream_id, b"", True)
                    break
                self.send_data(stream_id, chunk, False)
        except Exception as exc:
            self.log.warning("stream %s proxy failed: %s", stream_id, exc)
            try:
                self.send_headers(stream_id, [(":status", "502")], True)
            except OSError:
                pass

    def run(self):
        preface = read_exact(self.sock, 24)
        if preface != b"PRI * HTTP/2.0\r\n\r\nSM\r\n\r\n":
            raise ValueError("edge did not send the HTTP/2 client preface")
        self.send_frame(4, 0, 0, struct.pack(">HI", 3, 100))
        if self.show_tunnel and not self.tunnel_state["printed"]:
            print(self.tunnel_url, flush=True)
            self.tunnel_state["printed"] = True
        while not self.stopped:
            frame_type, flags, stream_id, payload = self.read_frame()
            if frame_type == 4:
                if not flags & 1:
                    if len(payload) % 6:
                        raise ValueError("invalid SETTINGS payload")
                    for pos in range(0, len(payload), 6):
                        setting, value = struct.unpack_from(">HI", payload, pos)
                        if setting == 4:
                            delta = value - 65535
                            for key in self.stream_windows:
                                self.stream_windows[key] = max(0, self.stream_windows[key] + delta)
                        elif setting == 5 and 16384 <= value <= 16777215:
                            self.peer_max_frame = value
                    self.send_frame(4, 1, 0)
                continue
            if frame_type == 6:
                if not flags & 1:
                    self.send_frame(6, 1, 0, payload)
                continue
            if frame_type == 8:
                if len(payload) != 4:
                    continue
                increment = struct.unpack(">I", payload)[0] & 0x7FFFFFFF
                if stream_id == 0:
                    with self.window_condition:
                        self.connection_window += increment
                        self.window_condition.notify_all()
                else:
                    with self.window_condition:
                        self.stream_windows[stream_id] = self.stream_windows.get(stream_id, 65535) + increment
                        self.window_condition.notify_all()
                continue
            if frame_type == 3:
                self.streams.pop(stream_id, None)
                continue
            if frame_type == 7:
                break
            if frame_type == 1:
                headers = self.read_headers(flags, stream_id, payload)
                self.stream_windows.setdefault(stream_id, 65535)
                self.handle_headers(stream_id, flags, headers)
                continue
            if frame_type == 0:
                self.handle_data(stream_id, flags, payload)
                continue

    def handle_headers(self, stream_id, flags, headers):
        header_map = {}
        for name, value in headers:
            if name.startswith(":"):
                header_map[name] = value
            else:
                header_map[name.lower()] = value
        upgrade = header_map.get(CONTROL_HEADER, "").strip().lower()
        if upgrade == CONTROL_STREAM:
            self.open_control(stream_id)
            if flags & 1:
                self.control.finished = True
            return
        request = {
            "method": header_map.get(":method", "GET"),
            "path": header_map.get(":path", "/"),
            "authority": header_map.get(":authority", ""),
            "headers": [(name, value) for name, value in headers if not name.startswith(":")],
            "body": bytearray(), "upgrade": upgrade,
            "websocket": upgrade == "websocket" or header_map.get(":protocol", "").lower() == "websocket",
            "ended": bool(flags & 1), "finished": False,
        }
        self.streams[stream_id] = request
        if request["websocket"]:
            request["websocket_proxy"] = WebSocketProxy(self, stream_id, request, self.origin, self.log)
            request["websocket_proxy"].start()
        elif request["ended"]:
            self.request_finished(stream_id, request)

    def handle_data(self, stream_id, flags, payload):
        self.send_window_update(0, len(payload))
        self.send_window_update(stream_id, len(payload))
        if self.control is not None and self.control.stream_id == stream_id:
            self.control.feed(payload)
            if flags & 1:
                self.control.finished = True
            return
        request = self.streams.get(stream_id)
        if request is None:
            return
        if request.get("websocket_proxy") is not None:
            request["websocket_proxy"].feed(payload, bool(flags & 1))
            return
        request["body"].extend(payload)
        if flags & 1:
            request["ended"] = True
            self.request_finished(stream_id, request)


class WebSocketProxy:
    def __init__(self, connection, stream_id, request, origin, logger):
        self.connection = connection
        self.stream_id = stream_id
        self.request = request
        self.origin = origin
        self.log = logger
        self.incoming = queue.Queue()
        self.stopped = threading.Event()
        self.sock = None

    def start(self):
        threading.Thread(target=self.run, daemon=True).start()

    def feed(self, payload, end_stream=False):
        if payload:
            self.incoming.put(payload)
        if end_stream:
            self.incoming.put(None)

    def run(self):
        writer = None
        try:
            self.sock = open_origin_socket(self.origin)
            self.send_handshake()
            response = http.client.HTTPResponse(self.sock, method="GET")
            response.begin()
            response_headers = response.getheaders()
            user_headers = []
            direct_headers = []
            for name, value in response_headers:
                lower = name.lower()
                if lower == "content-length":
                    direct_headers.append((lower, value))
                if not (lower.startswith("cf-int-") or lower.startswith("cf-cloudflared-") or lower.startswith("cf-proxy-") or lower.startswith(":")) or lower in {"connection", "upgrade", "sec-websocket-accept"}:
                    user_headers.append((lower, value))
            serialized = serialize_headers(user_headers)
            status = 200 if response.status == 101 else response.status
            out_headers = [(":status", str(status))]
            out_headers.extend(direct_headers)
            out_headers.append(("cf-cloudflared-response-headers", serialized))
            out_headers.append(("cf-cloudflared-response-meta", '{"src":"origin","flow_rate_limited":false}'))
            self.connection.send_headers(self.stream_id, out_headers)
            writer = threading.Thread(target=self.write_to_origin, daemon=True)
            writer.start()
            while not self.stopped.is_set():
                payload = self.sock.recv(65536)
                if not payload:
                    break
                self.connection.send_data(self.stream_id, payload, False)
            self.connection.send_data(self.stream_id, b"", True)
        except Exception as exc:
            self.log.warning("websocket stream %s failed: %s", self.stream_id, exc)
            try:
                self.connection.send_headers(self.stream_id, [(":status", "502")], True)
            except OSError:
                pass
        finally:
            self.stopped.set()
            self.incoming.put(None)
            if self.sock is not None:
                try:
                    self.sock.shutdown(socket.SHUT_RDWR)
                except OSError:
                    pass
                try:
                    self.sock.close()
                except OSError:
                    pass

    def send_handshake(self):
        parsed = urlsplit(self.origin)
        target = self.request["path"] if self.request["path"].startswith("/") else "/" + self.request["path"]
        lines = ["GET %s HTTP/1.1" % target]
        has_key = False
        has_version = False
        has_origin = False
        for name, value in self.request["headers"]:
            lower = name.lower()
            if lower in {"host", "connection", "upgrade", "content-length", "transfer-encoding"}:
                continue
            if lower == "sec-websocket-key":
                has_key = True
            elif lower == "sec-websocket-version":
                has_version = True
            elif lower == "origin":
                has_origin = True
            lines.append("%s: %s" % (name, value))
        host = parsed.netloc
        lines.append("Host: %s" % host)
        if not has_origin and self.request.get("authority"):
            lines.append("Origin: https://%s" % self.request["authority"])
        if not has_key:
            lines.append("Sec-WebSocket-Key: %s" % base64.b64encode(secrets.token_bytes(16)).decode())
        if not has_version:
            lines.append("Sec-WebSocket-Version: 13")
        lines.append("Connection: Upgrade")
        lines.append("Upgrade: websocket")
        self.sock.sendall(("\r\n".join(lines) + "\r\n\r\n").encode("iso-8859-1"))

    def write_to_origin(self):
        while not self.stopped.is_set():
            payload = self.incoming.get()
            if payload is None:
                return
            try:
                self.sock.sendall(payload)
            except OSError:
                self.stopped.set()
                return


class ControlStream:
    def __init__(self, connection, stream_id, logger):
        self.connection = connection
        self.stream_id = stream_id
        self.log = logger
        self.buffer = b""
        self.finished = False

    def start(self, account_tag, secret, tunnel_id, conn_index):
        self.connection.send_data(self.stream_id, capnp_bootstrap(0), False)
        self.connection.send_data(self.stream_id, capnp_register(1, 0, account_tag, secret, tunnel_id, conn_index), False)

    def feed(self, payload):
        self.buffer += payload
        messages, self.buffer = capnp_messages(self.buffer)
        for message in messages:
            try:
                result = capnp_return_result(message)
                if result.get("bootstrap"):
                    # bootstrap 应答 (Payload.content = capability): 非注册结果, 静默跳过
                    continue
                if result["ok"]:
                    self.log.info("tunnel connection registered at %s", result.get("location", "unknown"))
                    self.connection.registered = True
                else:
                    self.log.warning("tunnel registration failed: %s", result.get("error", "unknown error"))
                    # 🛡️ 注册失败: 结束本轮连接, 由守护线程计数, 连续失败达阈值后自动重新注册换新域名
                    self.connection.registration_failed = True
                    self.connection.stopped = True
            except Exception as exc:
                self.log.debug("ignoring control RPC message: %s", exc)


def serialize_headers(headers):
    encoded = []
    for name, value in headers:
        name_bytes = base64.b64encode(name.encode()).decode().rstrip("=")
        value_bytes = base64.b64encode(value.encode()).decode().rstrip("=")
        encoded.append(name_bytes + ":" + value_bytes)
    return ";".join(encoded)


def open_origin_socket(origin):
    parsed = urlsplit(origin)
    if parsed.scheme not in {"http", "https"} or not parsed.hostname:
        raise ValueError("origin must be an http:// or https:// URL")
    port = parsed.port or (443 if parsed.scheme == "https" else 80)
    sock = socket.create_connection((parsed.hostname, port), timeout=30)
    if parsed.scheme == "https":
        context = ssl.create_default_context()
        sock = context.wrap_socket(sock, server_hostname=parsed.hostname)
    sock.settimeout(None)
    return sock


def proxy_to_origin(origin, method, request_path, incoming_headers, body):
    parsed = urlsplit(origin)
    if parsed.scheme not in {"http", "https"} or not parsed.hostname:
        raise ValueError("origin must be an http:// or https:// URL")
    port = parsed.port or (443 if parsed.scheme == "https" else 80)
    connection = http.client.HTTPConnection(parsed.hostname, port, timeout=30)
    if parsed.scheme == "https":
        connection = http.client.HTTPSConnection(parsed.hostname, port, timeout=30)
    headers = {}
    for name, value in incoming_headers:
        lower = name.lower()
        if lower in {"host", "connection", "transfer-encoding", "content-length"}:
            continue
        headers[name] = value
    headers["Host"] = parsed.netloc
    if body:
        headers["Content-Length"] = str(len(body))
    target = request_path if request_path.startswith("/") else "/" + request_path
    connection.request(method, target, body=body or None, headers=headers)
    response = connection.getresponse()
    return {"status": response.status, "headers": response.getheaders(), "body": response}


def read_exact(sock, count):
    chunks = []
    remaining = count
    while remaining:
        chunk = sock.recv(remaining)
        if not chunk:
            raise EOFError("connection closed")
        chunks.append(chunk)
        remaining -= len(chunk)
    return b"".join(chunks)


def _edge_san_covers_h2(dns_names):
    # SAN 需覆盖 SNI 名 h2.cftunnel.com (精确名或 *.cftunnel.com 通配)
    for name in dns_names:
        name = str(name).lower()
        if name in {"h2.cftunnel.com", "cftunnel.com"}:
            return True
        if name.startswith("*.") and "h2.cftunnel.com".endswith(name[1:]):
            return True
    return False


def verify_edge_certificate(sock):
    # 🔐 A-2 折中校验: Cloudflare edge (7844) 的证书由其私有 "CloudFlare Origin SSL" CA 签发,
    # 不在公共信任库 (cf. cloudflared tlsconfig/cloudflare_ca.go 内置固定根), 系统根证书永远验不过。
    # 因此不固定证书, 握手后校验对端确为 Cloudflare Origin SSL 体系签发且域名匹配, 失败即断开。
    der = sock.getpeercert(binary_form=True)
    if not der:
        raise OSError("edge certificate verification failed: no peer certificate")
    from cryptography import x509

    cert = x509.load_der_x509_certificate(der)

    def _attr(name, oid):
        attrs = name.get_attributes_for_oid(oid)
        return attrs[0].value if attrs else None

    issuer_o = _attr(cert.issuer, x509.oid.NameOID.ORGANIZATION_NAME)
    issuer_ou = _attr(cert.issuer, x509.oid.NameOID.ORGANIZATIONAL_UNIT_NAME)
    subject_cn = _attr(cert.subject, x509.oid.NameOID.COMMON_NAME)
    if issuer_o != "CloudFlare, Inc.":
        raise OSError("edge certificate verification failed: issuer O mismatch: %r" % issuer_o)
    if not str(issuer_ou or "").startswith("CloudFlare Origin SSL"):
        raise OSError("edge certificate verification failed: issuer OU mismatch: %r" % issuer_ou)
    if subject_cn != "CloudFlare Origin Certificate":
        raise OSError("edge certificate verification failed: subject CN mismatch: %r" % subject_cn)
    try:
        san = cert.extensions.get_extension_for_class(x509.SubjectAlternativeName).value
        dns_names = san.get_values_for_type(x509.DNSName)
    except x509.ExtensionNotFound:
        dns_names = []
    if not _edge_san_covers_h2(dns_names):
        raise OSError("edge certificate verification failed: SAN does not cover h2.cftunnel.com")


def connect_edge(verify_certificate, logger):
    candidates = list(EDGE_HOSTS)
    secrets.SystemRandom().shuffle(candidates)
    last_error = None
    for host in candidates:
        raw = None
        sock = None
        try:
            raw = socket.create_connection((host, EDGE_PORT), timeout=10)
            # edge 证书是 Cloudflare 私有 CA 签发, 走系统信任库必然失败, 统一由
            # verify_edge_certificate 在握手后做签发方校验 (KISAMA_EDGE_INSECURE=true 时跳过)
            context = ssl._create_unverified_context()
            context.set_alpn_protocols(["h2"])
            sock = context.wrap_socket(raw, server_hostname="h2.cftunnel.com")
            if verify_certificate:
                verify_edge_certificate(sock)
            if sock.selected_alpn_protocol() not in {None, "h2"}:
                raise OSError("edge did not negotiate h2")
            # 🛡️ 空闲超时防半开假死: 超时从 read_exact 以 socket.timeout 冒泡, 整条连接作废走重连
            sock.settimeout(ARGO_IDLE_TIMEOUT if ARGO_IDLE_TIMEOUT > 0 else None)
            logger.info("connected to %s:%d", host, EDGE_PORT)
            return sock
        except (OSError, ssl.SSLError) as exc:
            last_error = exc
            if sock is not None:
                sock.close()
            elif raw is not None:
                raw.close()
            logger.warning("edge %s failed: %s", host, exc)
    raise OSError("all Cloudflare edges failed: %s" % last_error)


# ----------------------------------------------------------------------------
# 🚀 QUIC 边缘传输 (移植自 cftunnel-product.js, 纯 Python 标准库 + cryptography)
# 与 h2 路径同端口 7844, 但走 UDP: SNI 固定 quic.cftunnel.com, ALPN argotunnel。
# 注册协议 (Cap'n Proto bootstrap/register) 与 h2 完全共用, 传输可按隧道独立选择。
# 实机协议取证 (2026-10-31, AWS 干净网络, 与 js 端同源):
#   - 传输参数整数值按 varint 变长编码 (边缘 quic-go 校验声明长度与 varint 自带长度一致)
#   - 客户端所有 Initial 包必须填充至 1200 字节 (RFC 9000 §14.1), 否则 ServerHello 被
#     PTO 无限重传 (过小的客户端 Initial 被 quic-go 丢弃)
#   - 控制流 (流 0) 直接承载 capnp RPC, 不写 rpcStreamProtocolSignature 前导
#   - websocket 类型响应经 ConnectResponse metadata 上报真实 101 (边缘字面转发)
# ----------------------------------------------------------------------------
QUIC_DATA_STREAM_SIGNATURE = bytes.fromhex("0a36cd12a13e")
QUIC_RPC_STREAM_SIGNATURE = bytes.fromhex("52bb825cdb65")
QUIC_DATA_STREAM_PREAMBLE = QUIC_DATA_STREAM_SIGNATURE + b"01"
QUIC_RPC_STREAM_PREAMBLE = QUIC_RPC_STREAM_SIGNATURE + b"01"   # 仅 UDP session 等附加 RPC 流使用
QUIC_CONNECTION_TYPE = {"http": 0, "websocket": 1, "tcp": 2}
QUIC_META_METHOD = "HttpMethod"
QUIC_META_HOST = "HttpHost"
QUIC_META_STATUS = "HttpStatus"
QUIC_META_HEADER = "HttpHeader"

QUIC_VERSION = 0x00000001
QUIC_ALPN = "argotunnel"
# 边缘按该固定 SNI 选择证书与 QUIC 协议栈; 切勿改用 region 主机名 (边缘走另一套入口,
# 1280B 填充 ServerHello 后停滞永不下发 flight — 实机确认)
QUIC_SERVER_NAME = "quic.cftunnel.com"
QUIC_INITIAL_SALT = bytes.fromhex("38762cf7f55934b34d179ae6a4c80cadccbb7f0a")
QUIC_HRR_RANDOM = bytes.fromhex("cf21ad74e59a6111be1d8c021e65b891c2a211167abb8c5e079e09e2c8a8339c")
QUIC_SAMPLE_SIZE = 16
QUIC_PN_LEN = 4
QUIC_MAX_PACKET = 1232
QUIC_MIN_INITIAL = 1200
QUIC_EPOCH_INITIAL, QUIC_EPOCH_HANDSHAKE, QUIC_EPOCH_APPLICATION = 0, 1, 2
QUIC_EPOCH_NAMES = ("initial", "handshake", "one-rtt")
QUIC_FRAME = {
    "padding": 0x00, "ping": 0x01, "ack": 0x02, "ack_ecn": 0x03, "reset_stream": 0x04,
    "stop_sending": 0x05, "crypto": 0x06, "new_token": 0x07, "stream": 0x08,
    "max_data": 0x10, "max_stream_data": 0x11, "max_streams_bidi": 0x12,
    "max_streams_uni": 0x13, "new_connection_id": 0x18, "retire_connection_id": 0x19,
    "path_challenge": 0x1A, "path_response": 0x1B, "transport_close": 0x1C,
    "application_close": 0x1D, "handshake_done": 0x1E, "datagram": 0x30, "datagram_len": 0x31,
}
QUIC_PARAM = {
    "original_destination_connection_id": 0x00, "max_idle_timeout": 0x01,
    "stateless_reset_token": 0x02, "max_udp_payload_size": 0x03,
    "initial_max_data": 0x04, "initial_max_stream_data_bidi_local": 0x05,
    "initial_max_stream_data_bidi_remote": 0x06, "initial_max_stream_data_uni": 0x07,
    "initial_max_streams_bidi": 0x08, "initial_max_streams_uni": 0x09,
    "ack_delay_exponent": 0x0A, "max_ack_delay": 0x0B, "disable_active_migration": 0x0C,
    "active_connection_id_limit": 0x0E, "initial_source_connection_id": 0x0F,
    "retry_source_connection_id": 0x10, "max_datagram_frame_size": 0x20,
}


def quic_varint_size(value):
    v = int(value)
    if v < 0x40:
        return 1
    if v < 0x4000:
        return 2
    if v < 0x40000000:
        return 4
    return 8


def quic_write_varint(value):
    v = int(value)
    if v < 0x40:
        return bytes([v])
    if v < 0x4000:
        return bytes([0x40 | (v >> 8), v & 0xFF])
    if v < 0x40000000:
        return bytes([0x80 | ((v >> 24) & 0x3F), (v >> 16) & 0xFF, (v >> 8) & 0xFF, v & 0xFF])
    return bytes([0xC0 | ((v >> 56) & 0x3F)]) + v.to_bytes(8, "big")[1:]


def quic_read_varint(buffer, offset):
    # 缓冲不足以容纳完整 varint 时返回 None
    if len(buffer) - offset < 1:
        return None
    first = buffer[offset]
    size = 1 << (first >> 6)
    if len(buffer) - offset < size:
        return None
    v = first & 0x3F
    for i in range(1, size):
        v = (v << 8) | buffer[offset + i]
    return v, size


def _ranges_remove(ranges, start, end):
    out = []
    for item in ranges:
        item_start, item_end = item["start"], item["start"] + item["length"]
        if item_end <= start or item_start >= end:
            out.append(item)
            continue
        if item_start < start:
            out.append({"start": item_start, "length": start - item_start})
        if item_end > end:
            out.append({"start": end, "length": item_end - end})
    return out


def _ranges_union(a, b):
    merged = sorted(a + b, key=lambda item: item["start"])
    out = []
    for item in merged:
        item_end = item["start"] + item["length"]
        if out and item["start"] <= out[-1]["start"] + out[-1]["length"]:
            last = out[-1]
            last["length"] = max(last["length"], item_end - last["start"])
        else:
            out.append({"start": item["start"], "length": item["length"]})
    return out


def _hkdf_extract(hash_name, salt, ikm):
    return hmac.new(salt, ikm, hash_name).digest()


def _hkdf_expand(hash_name, prk, info, length):
    out = b""
    previous = b""
    counter = 1
    while len(out) < length:
        previous = hmac.new(prk, previous + info + bytes([counter]), hash_name).digest()
        out += previous
        counter += 1
    return out[:length]


def hkdf_expand_label(hash_name, secret, label, context, length):
    full_label = b"tls13 " + (label.encode() if isinstance(label, str) else label)
    ctx = context or b""
    info = (
        bytes([(length >> 8) & 0xFF, length & 0xFF])
        + bytes([len(full_label)]) + full_label
        + bytes([len(ctx)]) + ctx
    )
    return _hkdf_expand(hash_name, secret, info, length)


class QuicKeys:
    # 单向密钥: key/iv/hp 由 secret 经 HKDF-Expand-Label 派生 (RFC 9001 §5.1)
    def __init__(self, hash_name, cipher_name, secret):
        self.hash = hash_name
        self.cipher_name = cipher_name
        self.secret = secret
        key_length = 32 if cipher_name == "aes-256-gcm" else 16
        self.key = hkdf_expand_label(hash_name, secret, "quic key", b"", key_length)
        self.iv = hkdf_expand_label(hash_name, secret, "quic iv", b"", 12)
        self.hp_key = hkdf_expand_label(hash_name, secret, "quic hp", b"", key_length)
        self.tag_size = 16

    def _nonce(self, packet_number):
        nonce = bytearray(self.iv)
        rest = int(packet_number)
        for i in range(8):
            nonce[11 - i] ^= rest & 0xFF
            rest >>= 8
        return bytes(nonce)

    def mask(self, sample):
        from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes

        encryptor = Cipher(algorithms.AES(self.hp_key), modes.ECB()).encryptor()
        return (encryptor.update(sample) + encryptor.finalize())[:5]

    def seal(self, packet_number, plain_header, payload):
        from cryptography.hazmat.primitives.ciphers.aead import AESGCM

        return AESGCM(self.key).encrypt(self._nonce(packet_number), payload, plain_header)

    def open(self, packet_number, plain_header, ciphertext):
        from cryptography.hazmat.primitives.ciphers.aead import AESGCM

        return AESGCM(self.key).decrypt(self._nonce(packet_number), ciphertext, plain_header)


def quic_next_keys(keys, keep_header_protection=False):
    # RFC 9001 §5.3: key update 派生下一 packet protection secret;
    # argo 边缘跨 key update 保留原 header protection key, 需沿用保持互通
    nxt = QuicKeys(keys.hash, keys.cipher_name, hkdf_expand_label(keys.hash, keys.secret, "quic ku", b"", len(keys.secret)))
    if keep_header_protection:
        nxt.hp_key = keys.hp_key
    return nxt


def quic_initial_keys(cid, is_client):
    initial = _hkdf_extract("sha256", QUIC_INITIAL_SALT, cid)
    send_label = b"client in" if is_client else b"server in"
    recv_label = b"server in" if is_client else b"client in"
    return {
        "send": QuicKeys("sha256", "aes-128-gcm", hkdf_expand_label("sha256", initial, send_label, b"", 32)),
        "recv": QuicKeys("sha256", "aes-128-gcm", hkdf_expand_label("sha256", initial, recv_label, b"", 32)),
    }


class QuicByteSender:
    # 流/加密帧字节发送器: 待发区 + 未确认区 + Karn 规则的重传frontier
    def __init__(self, connection):
        self.connection = connection
        self.data = b""
        self.pending = []
        self.unacked = []
        self.frontier = 0
        self.fin = False
        self.fin_unacked = False

    @property
    def sent_end(self):
        return len(self.data)

    def append(self, payload, fin):
        if payload:
            self.data += payload
            self.pending.append({"start": len(self.data) - len(payload), "length": len(payload)})
        if fin:
            self.fin = True
            self.fin_unacked = True

    def take(self, budget):
        if not self.pending or budget <= 0:
            return None
        chunk_range = self.pending[0]
        length = min(chunk_range["length"], budget)
        chunk = {"start": chunk_range["start"], "length": length}
        chunk_range["start"] += length
        chunk_range["length"] -= length
        if not chunk_range["length"]:
            self.pending.pop(0)
        chunk["bytes"] = self.data[chunk["start"]:chunk["start"] + length]
        # frontier 以下的字节是重传 (Karn 规则: 其 ACK 不参与 RTT 采样)
        chunk["retransmitted"] = chunk["start"] < self.frontier
        self.frontier = max(self.frontier, chunk["start"] + length)
        self.unacked = _ranges_union(self.unacked, [{"start": chunk["start"], "length": length}])
        return chunk

    def take_fin(self):
        # 零长 FIN 需等全部字节确认后才能上路
        if not self.fin or not self.fin_unacked or self.pending or self.unacked:
            return False
        self.fin_unacked = False
        return True

    def ack(self, start, length, include_fin):
        self.unacked = _ranges_remove(self.unacked, start, start + length)
        if include_fin and self.fin and start + length >= len(self.data):
            self.fin_unacked = False
        self.connection.on_send_progress()

    def loss(self):
        if self.unacked:
            self.frontier = self.unacked[0]["start"]
            self.pending = _ranges_union(self.pending, self.unacked)
            self.pending.sort(key=lambda item: item["start"])
            self.unacked = []
        if self.fin:
            self.fin_unacked = True

    def loss_ranges(self, items):
        for item in items:
            if not item["length"]:
                if item.get("fin") and self.fin:
                    self.fin_unacked = True
                continue
            self.unacked = _ranges_remove(self.unacked, item["start"], item["start"] + item["length"])
            self.pending = _ranges_union(self.pending, [{"start": item["start"], "length": item["length"]}])
            self.pending.sort(key=lambda item: item["start"])

    def idle(self):
        return not self.pending and not self.unacked and not self.fin_unacked


class QuicOffsetBuffer:
    # 乱序偏移帧重组: 按偏移寻址重排为连续字节流 (重传是重复内容)
    def __init__(self):
        self.contiguous = 0
        self.pending = []

    def accept(self, start, payload):
        if start > self.contiguous + 1048576:
            return b""
        if start < self.contiguous:
            drop = self.contiguous - start
            if drop >= len(payload):
                return b""
            payload = payload[drop:]
            start = self.contiguous
        if not payload:
            return b""
        if start != self.contiguous:
            self.pending.append({"start": start, "bytes": bytes(payload)})
            return b""
        out = [payload]
        self.contiguous += len(payload)
        progress = True
        while progress:
            progress = False
            for i, item in enumerate(self.pending):
                if item["start"] == self.contiguous:
                    out.append(item["bytes"])
                    self.contiguous += len(item["bytes"])
                    self.pending.pop(i)
                    progress = True
                    break
        return b"".join(out)


def _quic_apply_protection(keys, packet, pn_offset, is_long):
    if len(packet) < pn_offset + 4 + QUIC_SAMPLE_SIZE:
        return None
    mask = keys.mask(packet[pn_offset + 4:pn_offset + 4 + QUIC_SAMPLE_SIZE])
    out = bytearray(packet)
    out[0] ^= mask[0] & (0x0F if is_long else 0x1F)
    for i in range(QUIC_PN_LEN):
        out[pn_offset + i] ^= mask[1 + i]
    return bytes(out)


def _quic_remove_protection(keys, packet, pn_offset, is_long):
    if len(packet) < pn_offset + 4 + QUIC_SAMPLE_SIZE:
        return None
    mask = keys.mask(packet[pn_offset + 4:pn_offset + 4 + QUIC_SAMPLE_SIZE])
    copy = bytearray(packet)
    copy[0] ^= mask[0] & (0x0F if is_long else 0x1F)
    pn_length = (copy[0] & 0x03) + 1
    for i in range(pn_length):
        copy[pn_offset + i] ^= mask[1 + i]
    packet_number = 0
    for i in range(pn_length):
        packet_number = packet_number * 256 + copy[pn_offset + i]
    return bytes(copy[:pn_offset + pn_length]), packet_number


def _quic_decode_packet_number(largest, bits, truncated):
    expected = largest + 1
    mask = (1 << bits) - 1
    candidate = (expected & ~mask) | truncated
    half = 1 << (bits - 1)
    if candidate + half <= expected:
        candidate += 1 << bits
    elif candidate > expected + half and candidate >= (1 << bits):
        candidate -= 1 << bits
    return candidate


def _quic_encode_ack(ranges):
    out = bytearray([QUIC_FRAME["ack"]])
    sorted_ranges = sorted(ranges, key=lambda item: item["start"])
    last = sorted_ranges[-1]
    largest = last["start"] + last["length"] - 1

    def varint(value):
        return quic_write_varint(value)

    out += varint(largest)
    out += varint(0)
    out += varint(len(sorted_ranges) - 1)
    out += varint(largest - last["start"])
    smallest = last["start"]
    for r in reversed(sorted_ranges[:-1]):
        end = r["start"] + r["length"] - 1
        out += varint(smallest - end - 2)
        out += varint(end - r["start"])
        smallest = r["start"]
    return bytes(out)


def _quic_ranges_from_ack(reader):
    largest = reader["number"](reader)
    ack_delay = reader["number"](reader)
    range_count = reader["number"](reader)
    first = reader["number"](reader)
    out = [{"start": largest - first, "length": first + 1}]
    smallest = largest - first
    for _ in range(range_count):
        gap = reader["number"](reader)
        length = reader["number"](reader)
        end = smallest - gap - 2
        out.append({"start": end - length, "length": length + 1})
        smallest = end - length
    out.append({"ack_delay": ack_delay / 1000})
    return out


def _quic_decode_transport_parameters(buffer):
    out = {}
    pos = 0
    while pos < len(buffer):
        parsed = quic_read_varint(buffer, pos)
        if parsed is None:
            break
        param_id, pos = parsed[0], pos + parsed[1]
        parsed = quic_read_varint(buffer, pos)
        if parsed is None:
            break
        length, pos = parsed[0], pos + parsed[1]
        if len(buffer) - pos < length:
            break
        value = buffer[pos:pos + length]
        pos += length
        if length in (1, 2, 4, 8):
            parsed = 0
            for byte in value:
                parsed = parsed * 256 + byte
            out[param_id] = parsed
        else:
            out[param_id] = bytes(value)
    return out


def _quic_encode_transport_parameters(entries):
    # RFC 9000 §16: 整数传输参数按 varint 变长编码 — 边缘 quic-go 校验声明长度与
    # varint 自带长度一致, 不一致即 TRANSPORT_PARAMETER_ERROR (实机确认)
    out = bytearray()
    for param_id, value in entries:
        if isinstance(value, (bytes, bytearray)):
            body = bytes(value)
        elif value is True:
            body = b""
        else:
            body = quic_write_varint(value)
        out += quic_write_varint(param_id)
        out += quic_write_varint(len(body))
        out += body
    return bytes(out)


class QuicTlsClient:
    # 手写 TLS 1.3 握手 (QUIC-TLS): ClientHello/ServerHello/EncryptedExtensions/
    # Certificate/CertificateVerify/Finished, 密钥调度按 RFC 8446 §7.1
    def __init__(self, server_name, alpn, parameters):
        from cryptography.hazmat.primitives.asymmetric import ec
        from cryptography.hazmat.primitives.asymmetric.x25519 import X25519PrivateKey
        from cryptography.hazmat.primitives.serialization import Encoding, PublicFormat

        self.server_name = server_name
        self.alpn = alpn
        self.parameters = parameters
        self.key_pair = X25519PrivateKey.generate()
        self.public_key = self.key_pair.public_key().public_bytes(Encoding.Raw, PublicFormat.Raw)
        # 🚦 P-256 (secp256r1) 第二路密钥交换: 边缘现在按服务端偏好选中 P-256 —— 实机取证 (2026-12-05)
        # ClientHello 只带 x25519 key share 时边缘回 HelloRetryRequest(selectedGroup=0x0017), supported_groups
        # 仅宣告 x25519 时直接 handshake_failure (CRYPTO_ERROR 296)。故 ClientHello 同时携带两路 key share,
        # 服务端在 ServerHello 里选哪一组就用哪一组算 ECDH (同组共享密钥恒为 32 字节)
        self.p256_key_pair = ec.generate_private_key(ec.SECP256R1())
        self.p256_public_key = self.p256_key_pair.public_key().public_bytes(Encoding.X962, PublicFormat.UncompressedPoint)
        self.hash = "sha256"
        self.hash_length = 32
        self.cipher = "aes-128-gcm"
        self.messages = []
        self.state = "start"
        self.remote_parameters = None
        self.negotiated_alpn = None
        self.leaf_cert = None   # Certificate 消息中的叶子证书 DER, 供边缘软校验

    def transcript(self, limit=None):
        digest = hashlib.new(self.hash)
        for message in (self.messages if limit is None else self.messages[:limit]):
            digest.update(message)
        return digest.digest()

    def build_client_hello(self):
        name = self.server_name.encode()
        server_name_body = (
            len(name) + 3
        ).to_bytes(2, "big") + b"\x00" + len(name).to_bytes(2, "big") + name
        groups = (4).to_bytes(2, "big") + (0x001D).to_bytes(2, "big") + (0x0017).to_bytes(2, "big")
        signatures = (
            (8).to_bytes(2, "big")
            + (0x0403).to_bytes(2, "big") + (0x0804).to_bytes(2, "big")
            + (0x0401).to_bytes(2, "big") + (0x0807).to_bytes(2, "big")
        )
        versions = b"\x02" + (0x0304).to_bytes(2, "big")
        key_share = (
            ((4 + len(self.public_key)) + (4 + len(self.p256_public_key))).to_bytes(2, "big")
            + (0x001D).to_bytes(2, "big")
            + len(self.public_key).to_bytes(2, "big")
            + self.public_key
            + (0x0017).to_bytes(2, "big")
            + len(self.p256_public_key).to_bytes(2, "big")
            + self.p256_public_key
        )
        alpn_list = bytes([len(self.alpn)]) + self.alpn.encode()
        alpn = len(alpn_list).to_bytes(2, "big") + alpn_list
        psk_modes = b"\x01\x01"

        def ext(ext_type, body):
            return ext_type.to_bytes(2, "big") + len(body).to_bytes(2, "big") + body

        extensions = b"".join([
            ext(0x0000, server_name_body),
            ext(0x000A, groups),
            ext(0x000D, signatures),
            ext(0x002B, versions),
            ext(0x0033, key_share),
            ext(0x0010, alpn),
            ext(0x002D, psk_modes),
            ext(0xFF01, b"\x00"),
            ext(0x0039, self.parameters),
        ])
        suites = bytes([0x00, 0x04, 0x13, 0x01, 0x13, 0x02])
        body = (
            bytes([0x03, 0x03])
            + secrets.token_bytes(32)
            + b"\x00"
            + suites
            + bytes([0x01, 0x00])
            + len(extensions).to_bytes(2, "big")
            + extensions
        )
        message = bytes([1]) + len(body).to_bytes(3, "big") + body
        self.messages.append(message)
        self.state = "awaiting-server-hello"
        return message

    def server_hello_complete(self, buffer):
        if len(buffer) < 4:
            return None
        if buffer[0] != 2:
            raise ValueError("expected TLS ServerHello")
        length = int.from_bytes(buffer[1:4], "big")
        if len(buffer) < 4 + length:
            return None
        return buffer[:4 + length]

    def handle_server_hello(self, message):
        body = message[4:]
        pos = 2
        random = body[pos:pos + 32]
        pos += 32
        session_len = body[pos]
        pos += 1 + session_len
        cipher_suite = int.from_bytes(body[pos:pos + 2], "big")
        pos += 2
        pos += 1   # compression method
        ext_count = int.from_bytes(body[pos:pos + 2], "big")
        pos += 2
        server_key = None
        seen = 0
        while seen < ext_count and len(body) - pos >= 4:
            ext_type = int.from_bytes(body[pos:pos + 2], "big")
            ext_len = int.from_bytes(body[pos + 2:pos + 4], "big")
            value = body[pos + 4:pos + 4 + ext_len]
            pos += 4 + ext_len
            seen += 1
            if ext_type == 0x0033 and len(value) >= 2:
                group = int.from_bytes(value[:2], "big")
                # 完整 ServerHello: 组 + 长度 + 密钥; HelloRetryRequest 的 key_share 只有选中的组 (2 字节, 无密钥)
                key_len = int.from_bytes(value[2:4], "big") if len(value) >= 4 else 0
                server_key = {"group": group, "key": value[4:4 + key_len] if key_len > 0 else b""}
            elif ext_type == 0x002B and len(value) >= 2:
                if int.from_bytes(value[:2], "big") != 0x0304:
                    raise ValueError("edge selected an unsupported TLS version")
        if random == QUIC_HRR_RANDOM:
            # HRR 不做二次握手; 报错带上边缘选中的组, 便于定位服务端偏好变化 (两路 key share 已覆盖时不应再触发)
            selected = "unknown" if server_key is None else "0x%x" % server_key["group"]
            raise ValueError("edge requested a HelloRetryRequest (selected group %s), which is not supported" % selected)
        if server_key is None:
            raise ValueError("ServerHello has no key_share")
        if cipher_suite == 0x1301:
            self.hash, self.hash_length, self.cipher = "sha256", 32, "aes-128-gcm"
        elif cipher_suite == 0x1302:
            self.hash, self.hash_length, self.cipher = "sha384", 48, "aes-256-gcm"
        else:
            raise ValueError("edge selected unsupported cipher suite %04x" % cipher_suite)
        self.messages.append(message)
        shared = self._compute_shared_secret(server_key)
        zeros = bytes(self.hash_length)
        early = _hkdf_extract(self.hash, zeros, zeros)
        derived = hkdf_expand_label(self.hash, early, "derived", hashlib.new(self.hash).digest(), self.hash_length)
        self.handshake_secret = _hkdf_extract(self.hash, derived, shared)
        sh_hash = self.transcript()
        self.client_handshake_secret = hkdf_expand_label(self.hash, self.handshake_secret, "c hs traffic", sh_hash, self.hash_length)
        self.server_handshake_secret = hkdf_expand_label(self.hash, self.handshake_secret, "s hs traffic", sh_hash, self.hash_length)
        self.state = "awaiting-handshake"
        return {
            "send": QuicKeys(self.hash, self.cipher, self.client_handshake_secret),
            "recv": QuicKeys(self.hash, self.cipher, self.server_handshake_secret),
        }

    def _compute_shared_secret(self, server_key):
        # 按服务端在 ServerHello 选中的 key share 组计算 ECDH 共享密钥:
        # 0x001D = x25519 (32 字节), 0x0017 = secp256r1 (65 字节非压缩点 04||X||Y); 其余组或长度不符一律拒绝
        # (from_encoded_point 同时校验点在曲线上); cryptography 对两组都输出 32 字节
        from cryptography.hazmat.primitives.asymmetric import ec
        from cryptography.hazmat.primitives.asymmetric.x25519 import X25519PublicKey

        group, key = server_key["group"], server_key["key"]
        if group == 0x001D and len(key) == 32:
            return self.key_pair.exchange(X25519PublicKey.from_public_bytes(key))
        if group == 0x0017 and len(key) == 65 and key[0] == 4:
            peer = ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), key)
            return self.p256_key_pair.exchange(ec.ECDH(), peer)
        raise ValueError("edge selected unsupported key share group %d (%d bytes)" % (group, len(key)))

    def handle_handshake_message(self, message):
        self.messages.append(message)
        msg_type = message[0]
        if msg_type == 8:   # EncryptedExtensions
            body = message[4:]
            pos = 2
            count = int.from_bytes(body[:2], "big")
            seen = 0
            while seen < count and len(body) - pos >= 4:
                ext_type = int.from_bytes(body[pos:pos + 2], "big")
                ext_len = int.from_bytes(body[pos + 2:pos + 4], "big")
                value = body[pos + 4:pos + 4 + ext_len]
                pos += 4 + ext_len
                seen += 1
                if ext_type == 0x0039:
                    self.remote_parameters = _quic_decode_transport_parameters(value)
                elif ext_type == 0x0010 and len(value) >= 3:
                    self.negotiated_alpn = value[3:].decode("utf-8", "replace")
            return None
        if msg_type == 11:
            # Certificate: 提取第一个条目 (叶子证书 DER) 供连接级软校验
            body = message[4:]
            if len(body) >= 4:
                pos = 1 + body[0]
                if pos + 3 <= len(body):
                    list_len = int.from_bytes(body[pos:pos + 3], "big")
                    if pos + 3 + list_len <= len(body) and list_len >= 3:
                        cert_len = int.from_bytes(body[pos + 3:pos + 6], "big")
                        if cert_len > 0 and pos + 6 + cert_len <= len(body):
                            self.leaf_cert = bytes(body[pos + 6:pos + 6 + cert_len])
            return None
        if msg_type in (15, 4):
            return None
        if msg_type != 20:
            return None
        # Finished: 校验服务器 Finished, 生成客户端 Finished 与应用密钥
        server_finished = self.messages[-1]
        verify_data = server_finished[4:]
        hash_before = self.transcript(len(self.messages) - 1)
        server_finished_key = hkdf_expand_label(self.hash, self.server_handshake_secret, "finished", b"", self.hash_length)
        expected = hmac.new(server_finished_key, hash_before, self.hash).digest()
        verified = len(expected) == len(verify_data) and hmac.compare_digest(expected, verify_data)
        client_finished_key = hkdf_expand_label(self.hash, self.client_handshake_secret, "finished", b"", self.hash_length)
        client_verify = hmac.new(client_finished_key, self.transcript(), self.hash).digest()
        finished = bytes([20]) + len(client_verify).to_bytes(3, "big") + client_verify
        zeros = bytes(self.hash_length)
        derived = hkdf_expand_label(self.hash, self.handshake_secret, "derived", hashlib.new(self.hash).digest(), self.hash_length)
        master = _hkdf_extract(self.hash, derived, zeros)
        app_hash = self.transcript()
        self.messages.append(finished)
        client_app = hkdf_expand_label(self.hash, master, "c ap traffic", app_hash, self.hash_length)
        server_app = hkdf_expand_label(self.hash, master, "s ap traffic", app_hash, self.hash_length)
        self.state = "complete"
        return {
            "verified": verified,
            "finished": finished,
            "send": QuicKeys(self.hash, self.cipher, client_app),
            "recv": QuicKeys(self.hash, self.cipher, server_app),
        }


def verify_edge_quic_certificate(der):
    # 🔐 QUIC 模式边缘证书软校验: 与 h2 路径 verify_edge_certificate 同级 (issuer O/OU/CN +
    # SAN, 非链式验证 — Cloudflare 私有 CA 不在公共信任库)。SAN 期望 quic.cftunnel.com。
    if not der:
        return "no edge certificate in TLS handshake"
    from cryptography import x509

    cert = x509.load_der_x509_certificate(der)

    def _attr(name, oid):
        attrs = name.get_attributes_for_oid(oid)
        return attrs[0].value if attrs else None

    issuer_o = _attr(cert.issuer, x509.oid.NameOID.ORGANIZATION_NAME)
    issuer_ou = _attr(cert.issuer, x509.oid.NameOID.ORGANIZATIONAL_UNIT_NAME)
    subject_cn = _attr(cert.subject, x509.oid.NameOID.COMMON_NAME)
    if issuer_o != "CloudFlare, Inc.":
        return "issuer O mismatch: %r" % issuer_o
    if not str(issuer_ou or "").startswith("CloudFlare Origin SSL"):
        return "issuer OU mismatch: %r" % issuer_ou
    if subject_cn != "CloudFlare Origin Certificate":
        return "subject CN mismatch: %r" % subject_cn
    try:
        san = cert.extensions.get_extension_for_class(x509.SubjectAlternativeName).value
        dns_names = san.get_values_for_type(x509.DNSName)
    except x509.ExtensionNotFound:
        dns_names = []
    host = "quic.cftunnel.com"
    for name in dns_names:
        name = str(name).lower()
        if name in {host, "cftunnel.com"} or (name.startswith("*.") and host.endswith(name[1:])):
            return None
    return "SAN does not cover quic.cftunnel.com"


class QuicStream:
    def __init__(self, connection, stream_id, initiator):
        self.connection = connection
        self.id = stream_id
        self.initiator = initiator
        self.send = QuicByteSender(connection)
        self.sent_end = 0
        self.recv = b""
        self.receiver = QuicOffsetBuffer()
        self.ended = False
        self.reset = False
        self.consumed = 0
        self.peer_limit = 0
        self.local_limit = connection.local_stream_data
        self.user_data = None

    def write(self, payload, end=False):
        self.send.append(payload, bool(end))
        self.connection.mark_send_ready(self)


class QuicConnection:
    # 手写 QUIC v1 连接: UDP socket 单线程读循环 (20ms 超时兼 tick), RFC 9002 丢包恢复
    def __init__(self, host, port, logger, server_name=None, alpn=QUIC_ALPN,
                 idle_timeout=30000, verify_certificate=False):
        self.log = logger
        self.host = host
        self.port = port
        self.server_name = server_name or host
        self.alpn = alpn
        self.max_packet = QUIC_MAX_PACKET
        self.idle_timeout = idle_timeout
        self.keep_alive = 1000
        self.max_inflight = 256
        self.local_max_data = 1 << 22
        self.local_stream_data = 1 << 20
        self.verify_certificate = verify_certificate
        self.on_ready = lambda: None
        self.on_stream = lambda stream: None
        self.on_stream_data = lambda stream, data: None
        self.on_stream_end = lambda stream: None
        self.on_close = lambda err: None
        self.our_cid = secrets.token_bytes(8)
        self.peer_cid = secrets.token_bytes(8)
        self.receive_window = 1 << 20
        self._stopped_flag = False
        self.local_parameters = _quic_encode_transport_parameters([
            (QUIC_PARAM["max_idle_timeout"], self.idle_timeout),
            (QUIC_PARAM["initial_max_data"], self.local_max_data),
            (QUIC_PARAM["initial_max_stream_data_bidi_local"], self.local_stream_data),
            (QUIC_PARAM["initial_max_stream_data_bidi_remote"], self.local_stream_data),
            (QUIC_PARAM["initial_max_stream_data_uni"], self.local_stream_data),
            (QUIC_PARAM["initial_max_streams_bidi"], 1 << 24),
            (QUIC_PARAM["initial_max_streams_uni"], 1 << 24),
            (QUIC_PARAM["max_udp_payload_size"], self.max_packet),
            (QUIC_PARAM["active_connection_id_limit"], 8),
            (QUIC_PARAM["initial_source_connection_id"], self.our_cid),
        ])
        self.tls = QuicTlsClient(self.server_name, self.alpn, self.local_parameters)
        self.sock = None
        self.closed = None
        self.closing = False
        self.close_reason = None
        self.settle = None
        self.handshake_event = threading.Event()
        self.keys = [None, None, None]
        self.app_recv_gens = []     # key update 代次 (新→旧), 旧代次保序接受跨代乱序
        self.app_send_keys = [None, None]
        self.app_key_phase = 0
        self.pn_send = [0, 0, 0]
        self.largest_recv = [-1, -1, -1]
        self.recv_ranges = [[], [], []]
        self.ack_pending = [False, False, False]
        self.in_flight = [[], [], []]
        self.crypto_send = [QuicByteSender(self) for _ in range(3)]
        self.tls_offsets = [QuicOffsetBuffer() for _ in range(3)]
        self.server_hello = b""
        self.handshake_bytes = b""
        self.streams = {}
        self.send_ready = []
        self.next_local_stream = 0
        self.peer_max_data = 0
        self.peer_stream_remote = 0
        self.peer_stream_local = 0
        self.connection_sent = 0
        self.consumed_total = 0
        self.credit_max_data = False
        self.credit_ready = []
        self.pending_one_off = []
        self.handshake_complete = False
        self.finished_sent = False
        self.confirmed = False
        self.registered = False     # 注册结果由 ControlStream 写回 (与 H2Connection 同名语义)
        self.registration_failed = False
        self.pto = 250
        self.retransmits = 0
        self.initial_window = 10 * self.max_packet
        self.min_window = 2 * self.max_packet
        self.congestion_window = self.initial_window
        self.slow_start_threshold = float("inf")
        self.max_window = self.max_inflight * self.max_packet
        self.srtt = None
        self.rttvar = None
        self.peer_max_ack_delay = 25
        self.pto_count = 0
        self.k_packet_threshold = 3
        self.last_received = 0.0
        self.last_eliciting = 0.0
        self.ping_pending = False
        self.initial_sent = 0
        self.peer_token = b""
        self.remote_parameters = None
        self.stats = {"rx": 0, "tx": 0, "rx_bytes": 0, "tx_bytes": 0, "dropped": 0, "retransmits": 0}
        self._thread = None
        self._finish_timer = None

    # ControlStream 在注册失败时置 connection.stopped = True (与 H2Connection 同名语义):
    # 对 QUIC 连接该赋值直接触发应用层关闭, 交还重连循环计失败数
    @property
    def stopped(self):
        return self._stopped_flag

    @stopped.setter
    def stopped(self, value):
        self._stopped_flag = bool(value)
        if self._stopped_flag and not self.closed and not self.closing:
            self.close("registration failed")

    def connect(self, timeout=20):
        # 建连 + 等待握手完成; 失败抛 OSError
        self.settle = self.handshake_event
        self.sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        self.sock.bind(("0.0.0.0", 0))
        # 读循环复用为 20ms tick 时钟: recv 超时驱动丢包检测/重传/keepalive
        self.sock.settimeout(0.02)
        # 发送目标固定为 connect 时解析到的单一 IP: sendto(域名) 会反复解析并可能轮转
        # 到不同边缘服务器, 1-RTT 包落在非所属服务器上会被静默丢弃 (实机取证)
        addr_info = socket.getaddrinfo(self.host, self.port, socket.AF_INET, socket.SOCK_DGRAM)[0][4]
        self._send_addr = (addr_info[0], self.port)
        self.keys[QUIC_EPOCH_INITIAL] = quic_initial_keys(self.peer_cid, True)
        self.crypto_send[QUIC_EPOCH_INITIAL].append(self.tls.build_client_hello(), False)
        now = time.time() * 1000
        self.last_received = now
        self.last_eliciting = now
        self.log.debug("quic dial %s:%d alpn=%s dcid=%s", self.host, self.port, self.alpn, self.peer_cid.hex())
        self._thread = threading.Thread(target=self._run_loop, daemon=True, name="quic-conn")
        self._thread.start()
        if not self.handshake_event.wait(timeout):
            if not self.closed:
                self._fail("handshake timeout")
            raise OSError("quic handshake failed: %s" % (self.closed or "timeout"))
        if self.closed:
            raise OSError("quic handshake failed: %s" % self.closed)
        return self

    def _run_loop(self):
        # 单线程循环: 20ms recv 超时兼作 tick 时钟
        try:
            while not self.closed:
                try:
                    data, _addr = self.sock.recvfrom(65536)
                except socket.timeout:
                    data = None
                except OSError:
                    break
                try:
                    if data:
                        self._on_datagram(data)
                    if not self.closed:
                        self._tick()
                except Exception as exc:
                    self._fail("receive failed: %r" % (exc,))
        finally:
            sock = self.sock
            if sock is not None:
                try:
                    sock.close()
                except OSError:
                    pass

    def on_send_progress(self):
        self.retransmits = 0
        self.pto_count = 0

    def open_stream(self):
        stream = QuicStream(self, self.next_local_stream, "local")
        self.next_local_stream += 4
        self.streams[stream.id] = stream
        return stream

    def send_data(self, stream_id, payload, end_stream=False):
        stream = self.streams.get(stream_id)
        if stream is None:
            raise ValueError("unknown stream %d" % stream_id)
        stream.write(payload, end_stream)

    def mark_send_ready(self, stream):
        if stream not in self.send_ready:
            self.send_ready.append(stream)

    def close(self, reason=None):
        if self.closed:
            return
        self.closing = True
        self.close_reason = reason or "close"
        self._tick()
        self._finish_timer = threading.Timer(0.2, self._finish, args=(None,))
        self._finish_timer.daemon = True
        self._finish_timer.start()

    def _tick(self):
        if self.closed:
            return
        now = time.time() * 1000
        self._check_loss(now)
        if self.keep_alive and self.handshake_complete and now - self.last_eliciting >= self.keep_alive:
            self.ping_pending = True
        sent = 0
        while (
            sent < 16
            and self._total_in_flight() < self.max_inflight
            and (self._in_flight_bytes() < self._send_window() or self._ack_due() or self.closing)
        ):
            built = self._build_packet()
            if built is None:
                break
            self._transmit(built)
            sent += 1
        if now - self.last_received > max(self.idle_timeout, 15000):
            self._fail("peer idle for %dms" % int(now - self.last_received))

    def _total_in_flight(self):
        return sum(len(self.in_flight[epoch]) for epoch in range(3))

    def _ack_due(self):
        for epoch in range(3):
            if self.keys[epoch] is not None and self.ack_pending[epoch] and self.recv_ranges[epoch]:
                return True
        return False

    def _in_flight_bytes(self):
        return sum(entry["bytes"] for epoch in range(3) for entry in self.in_flight[epoch])

    def _send_window(self):
        return self.congestion_window if self.handshake_complete else float("inf")

    def _pto_duration(self):
        return max(self.pto * (2 ** self.pto_count), 20)

    def _record_rtt_sample(self, sample):
        if self.srtt is None:
            self.srtt = sample
            self.rttvar = sample / 2
        else:
            self.rttvar = (self.rttvar * 3 + abs(self.srtt - sample)) / 4
            self.srtt = (self.srtt * 7 + sample) / 8
        self.pto = round(self.srtt + 4 * self.rttvar + self.peer_max_ack_delay)

    def _on_loss(self, epoch):
        self.slow_start_threshold = max(self.congestion_window // 2, 2 * self.min_window)
        self.congestion_window = self.min_window

    def _check_loss(self, now):
        for epoch in range(3):
            entries = self.in_flight[epoch]
            if not entries:
                continue
            if now - entries[0]["time"] < self._pto_duration():
                continue
            entry = entries[0]
            self.in_flight[epoch] = entries[1:]
            self._return_lost(epoch, entry)
            self.retransmits += 1
            self.stats["retransmits"] += 1
            self.pto_count += 1
            if self.retransmits > 24:
                self._fail("no response after %d retransmits" % self.retransmits)
                return

    def _return_lost(self, epoch, entry):
        if entry["crypto"]:
            self.crypto_send[epoch].loss_ranges([entry["crypto"]])
        for item in entry["streams"]:
            item["stream"].send.loss_ranges([{"start": item["start"], "length": item["length"]}])
            if item["fin"]:
                item["stream"].send.loss_ranges([{"start": item["start"] + item["length"], "length": 0, "fin": True}])
            self.mark_send_ready(item["stream"])

    def _discard_epoch(self, epoch, reason):
        if self.keys[epoch] is None:
            return
        self.keys[epoch] = None
        self.in_flight[epoch] = []
        self.log.debug("quic discarded %s keys (%s)", QUIC_EPOCH_NAMES[epoch], reason)

    def _flush_handshake_ack(self):
        # 丢弃握手密钥前冲刷未确认的 handshake-epoch ACK: 边缘的 ack-eliciting 握手包
        # (如 Finished 的 CRYPTO 包) 若不获 ACK 会按 RFC 9002 无限重传, 而密钥丢弃后
        # _pick_epoch 因 keys=None 永远跳过 HANDSHAKE, ACK 再也发不出去
        epoch = QUIC_EPOCH_HANDSHAKE
        keys = self.keys[epoch]
        if keys is None or not self.ack_pending[epoch] or not self.recv_ranges[epoch]:
            return
        frame = _quic_encode_ack(self.recv_ranges[epoch][-16:])
        self.ack_pending[epoch] = False
        packet_number = self.pn_send[epoch]
        self.pn_send[epoch] += 1
        built = self._header(epoch, QUIC_PN_LEN + len(frame) + 16, packet_number)
        aad = built["header"] + built["pn_bytes"]
        sealed = aad + keys["send"].seal(packet_number, aad, frame)
        protected = _quic_apply_protection(keys["send"], sealed, built["pn_offset"], built["long"])
        if protected is None:
            self.ack_pending[epoch] = True
            return
        self._transmit({"epoch": epoch, "packet": protected, "pn": packet_number,
                        "meta": {"crypto": None, "streams": []}, "ack_eliciting": False})

    def _confirm_handshake(self):
        # RFC 9000 §4.1.2: HANDSHAKE_DONE / 1-RTT 包被 ACK 均确认握手
        if self.confirmed or not self.handshake_complete or not self.finished_sent:
            return
        self._flush_handshake_ack()
        self.confirmed = True
        self._discard_epoch(QUIC_EPOCH_HANDSHAKE, "handshake confirmed")
        self._discard_epoch(QUIC_EPOCH_INITIAL, "handshake confirmed")

    def _header_overhead(self, epoch):
        tag = 16
        if epoch == QUIC_EPOCH_APPLICATION:
            return 1 + len(self.peer_cid) + QUIC_PN_LEN + tag
        if epoch == QUIC_EPOCH_HANDSHAKE:
            return 1 + 4 + 1 + len(self.peer_cid) + 1 + len(self.our_cid) + 2 + QUIC_PN_LEN + tag
        return (
            1 + 4 + 1 + len(self.peer_cid) + 1 + len(self.our_cid)
            + quic_varint_size(len(self.peer_token)) + len(self.peer_token)
            + 2 + QUIC_PN_LEN + tag
        )

    def _header(self, epoch, protected_length, packet_number):
        pn_bytes = packet_number.to_bytes(QUIC_PN_LEN, "big")
        if epoch == QUIC_EPOCH_APPLICATION:
            first = 0x40 | (self.app_key_phase << 2) | (QUIC_PN_LEN - 1)
            header = bytes([first]) + self.peer_cid
            return {"header": header, "pn_bytes": pn_bytes, "pn_offset": 1 + len(self.peer_cid), "long": False}
        ext_type = 0 if epoch == QUIC_EPOCH_INITIAL else 2
        out = bytearray([0xC0 | (ext_type << 4) | (QUIC_PN_LEN - 1)])
        out += QUIC_VERSION.to_bytes(4, "big")
        out.append(len(self.peer_cid))
        out += self.peer_cid
        if epoch == QUIC_EPOCH_INITIAL:
            out.append(len(self.our_cid))
            out += self.our_cid
            out += quic_write_varint(len(self.peer_token))
            if self.peer_token:
                out += self.peer_token
        else:
            out.append(0)
        out += (0x4000 | protected_length).to_bytes(2, "big")
        header = bytes(out)
        return {"header": header, "pn_bytes": pn_bytes, "pn_offset": len(header), "long": True}

    def _pick_epoch(self):
        for epoch in (QUIC_EPOCH_INITIAL, QUIC_EPOCH_HANDSHAKE, QUIC_EPOCH_APPLICATION):
            if self.keys[epoch] is None:
                continue
            if self.ack_pending[epoch] and self.recv_ranges[epoch]:
                return epoch
            if any(item["epoch"] == epoch for item in self.pending_one_off):
                return epoch
            if self.crypto_send[epoch].pending:
                return epoch
            if epoch == QUIC_EPOCH_APPLICATION and (self.send_ready or self.credit_ready or self.ping_pending or self.closing):
                return epoch
        return -1

    def _build_packet(self):
        epoch = self._pick_epoch()
        if epoch < 0:
            return None
        budget = self.max_packet - self._header_overhead(epoch)
        if budget < 16:
            return None
        frames = []
        meta = {"crypto": None, "streams": [], "ping": False, "closing": False, "one_off": False}
        if self.ack_pending[epoch] and self.recv_ranges[epoch]:
            frame = _quic_encode_ack(self.recv_ranges[epoch][-16:])
            frames.append(frame)
            budget -= len(frame)
            self.ack_pending[epoch] = False
        for item in [item for item in self.pending_one_off if item["epoch"] == epoch]:
            if len(item["frame"]) > budget - 16:
                break
            frames.append(item["frame"])
            budget -= len(item["frame"])
            self.pending_one_off.remove(item)
            meta["one_off"] = True
        sender = self.crypto_send[epoch]
        if sender.pending and budget > 16:
            chunk = sender.take(budget - 12)
            frame = bytes([QUIC_FRAME["crypto"]]) + quic_write_varint(chunk["start"]) + quic_write_varint(chunk["length"]) + chunk["bytes"]
            frames.append(frame)
            budget -= len(frame)
            meta["crypto"] = chunk
        if epoch == QUIC_EPOCH_APPLICATION:
            self._credit_frames(frames, budget)
            self._stream_frames(frames, meta, min(budget, max(0, self._send_window() - self._in_flight_bytes())))
        if epoch == QUIC_EPOCH_APPLICATION and self.closing:
            reason = (self.close_reason or "close").encode()[:64]
            frames.append(bytes([QUIC_FRAME["application_close"]]) + quic_write_varint(0) + quic_write_varint(0) + reason)
            meta["closing"] = True
        elif epoch == QUIC_EPOCH_APPLICATION and self.ping_pending:
            frames.append(bytes([QUIC_FRAME["ping"]]))
            self.ping_pending = False
            meta["ping"] = True
        if not frames:
            return None
        payload = b"".join(frames)
        if epoch == QUIC_EPOCH_INITIAL and not self.handshake_complete:
            # RFC 9000 §14.1: 客户端携带 Initial 包的数据报必须填充至 1200 字节 —
            # 边缘 (quic-go) 丢弃过小的客户端 Initial, ACK-only 小包会让 ServerHello
            # 被 PTO 无限重传 (实机取证)
            pad = QUIC_MIN_INITIAL - self._header_overhead(epoch) - len(payload)
            if pad > 0:
                payload += bytes(pad)
        packet_number = self.pn_send[epoch]
        self.pn_send[epoch] += 1
        send_keys = self.app_send_keys[self.app_key_phase] if epoch == QUIC_EPOCH_APPLICATION else self.keys[epoch]["send"]
        built = self._header(epoch, QUIC_PN_LEN + len(payload) + 16, packet_number)
        aad = built["header"] + built["pn_bytes"]
        sealed = aad + send_keys.seal(packet_number, aad, payload)
        protected = _quic_apply_protection(send_keys, sealed, built["pn_offset"], built["long"])
        if protected is None:
            self._fail("packet too small for header protection sample")
            return None
        return {
            "epoch": epoch,
            "packet": protected,
            "pn": packet_number,
            "meta": meta,
            "ack_eliciting": bool(meta["crypto"] or meta["streams"] or meta["ping"] or meta["closing"] or meta["one_off"]),
        }

    def _credit_frames(self, frames, budget):
        if self.credit_max_data and budget > 12:
            frames.append(bytes([QUIC_FRAME["max_data"]]) + quic_write_varint(self.local_max_data))
            self.credit_max_data = False
        for stream in list(self.credit_ready):
            if budget < 20:
                break
            frames.append(
                bytes([QUIC_FRAME["max_stream_data"]])
                + quic_write_varint(stream.id) + quic_write_varint(stream.local_limit)
            )
            self.credit_ready.remove(stream)

    def _peer_stream_limit(self, stream):
        if stream.peer_limit:
            return stream.peer_limit
        return self.peer_stream_remote if stream.initiator == "local" else self.peer_stream_local

    def _stream_frames(self, frames, meta, budget):
        for stream in list(self.send_ready):
            if budget < 24:
                break
            credit = min(self.peer_max_data - self.connection_sent, self._peer_stream_limit(stream) - stream.sent_end)
            if credit <= 0:
                break
            chunk = stream.send.take(min(budget - 20, credit))
            if chunk is None:
                if stream.send.take_fin():
                    frames.append(
                        bytes([QUIC_FRAME["stream"] | 0x04 | 0x02 | 0x01])
                        + quic_write_varint(stream.id) + quic_write_varint(len(stream.send.data)) + quic_write_varint(0)
                    )
                    meta["streams"].append({"stream": stream, "start": len(stream.send.data), "length": 0, "fin": True})
                else:
                    if stream in self.send_ready:
                        self.send_ready.remove(stream)
                continue
            at_end = chunk["start"] + chunk["length"] >= len(stream.send.data)
            flags = 0x04 | 0x02 | (0x01 if at_end and stream.send.fin else 0)
            frames.append(
                bytes([QUIC_FRAME["stream"] | flags])
                + quic_write_varint(stream.id) + quic_write_varint(chunk["start"])
                + quic_write_varint(chunk["length"]) + chunk["bytes"]
            )
            meta["streams"].append({
                "stream": stream, "start": chunk["start"], "length": chunk["length"],
                "fin": at_end and stream.send.fin, "retransmitted": chunk["retransmitted"],
            })
            novel = max(0, chunk["start"] + chunk["length"] - stream.sent_end)
            stream.sent_end = max(stream.sent_end, chunk["start"] + chunk["length"])
            self.connection_sent += novel
            if stream.send.idle() and stream in self.send_ready:
                self.send_ready.remove(stream)

    def _transmit(self, built):
        if self.sock is None or self.closed:
            return
        try:
            self.sock.sendto(built["packet"], self._send_addr)
        except OSError as exc:
            self.log.debug("quic send failed: %s", exc)
        self.stats["tx"] += 1
        self.stats["tx_bytes"] += len(built["packet"])
        if built["epoch"] == QUIC_EPOCH_INITIAL:
            self.initial_sent += 1
        if built["epoch"] == QUIC_EPOCH_HANDSHAKE and not self.crypto_send[QUIC_EPOCH_HANDSHAKE].pending:
            self.finished_sent = True
        if built["ack_eliciting"]:
            retransmitted = (
                (built["meta"]["crypto"] is not None and built["meta"]["crypto"].get("retransmitted") is True)
                or any(item.get("retransmitted") is True for item in built["meta"]["streams"])
            )
            self.in_flight[built["epoch"]].append({
                "pn": built["pn"], "time": time.time() * 1000, "bytes": len(built["packet"]),
                "crypto": built["meta"]["crypto"], "streams": built["meta"]["streams"],
                "retransmitted": retransmitted,
            })
            self.last_eliciting = time.time() * 1000

    def _on_datagram(self, message):
        self.stats["rx"] += 1
        self.stats["rx_bytes"] += len(message)
        self.last_received = time.time() * 1000
        offset = 0
        while offset < len(message):
            first = message[offset]
            if not first & 0x80:
                self._handle_short(message[offset:])
                return
            view = message[offset:]
            parsed = self._parse_long(view)
            if parsed is None:
                return
            if parsed["version"] != QUIC_VERSION:
                self.log.debug("rx version negotiation or unknown version %#x", parsed["version"])
                return
            if parsed["type"] == 3:
                self._handle_retry(parsed)
                return
            end = min(len(view), parsed["pn_offset"] + parsed["length"])
            self._handle_long(view[:end], parsed)
            offset += end

    def _parse_long(self, packet):
        if len(packet) < 7:
            return None
        first = packet[0]
        version = int.from_bytes(packet[1:5], "big")
        ext_type = (first & 0x30) >> 4
        pos = 5
        dcid_len = packet[pos]
        pos += 1
        if len(packet) - pos < dcid_len + 1:
            return None
        dcid = packet[pos:pos + dcid_len]
        pos += dcid_len
        scid_len = packet[pos]
        pos += 1
        if len(packet) - pos < scid_len:
            return None
        scid = packet[pos:pos + scid_len]
        pos += scid_len
        token = b""
        if ext_type == 0:
            parsed = quic_read_varint(packet, pos)
            if parsed is None:
                return None
            token_len, pos = parsed[0], pos + parsed[1]
            if len(packet) - pos < token_len:
                return None
            token = packet[pos:pos + token_len]
            pos += token_len
        if ext_type == 3:
            return {"first": first, "type": ext_type, "version": version, "dcid": dcid, "scid": scid,
                    "token": packet[pos:len(packet) - 16], "pn_offset": 0, "length": 0, "retry": True}
        length_field = quic_read_varint(packet, pos)
        if length_field is None:
            return None
        length = length_field[0]
        pos += length_field[1]
        return {"first": first, "type": ext_type, "version": version, "dcid": dcid, "scid": scid,
                "token": token, "pn_offset": pos, "length": length, "retry": False}

    def _handle_retry(self, parsed):
        self.peer_token = bytes(parsed["token"])
        self.peer_cid = bytes(parsed["scid"])
        # RFC 9001 §5.2: Retry 后 Initial 密钥必须用服务端选的 CID (Retry 的 SCID = 新 DCID) 重新派生
        self.keys[QUIC_EPOCH_INITIAL] = quic_initial_keys(self.peer_cid, True)
        # RFC 9000 §17.2.5.3: 收到 Retry 后包号不得归零 (服务端可据此中止连接)
        self.in_flight[QUIC_EPOCH_INITIAL] = []
        self.crypto_send[QUIC_EPOCH_INITIAL].loss()
        self.initial_sent = 0

    def _epoch_for_type(self, ext_type):
        if ext_type in (0, 1):
            return QUIC_EPOCH_INITIAL
        return QUIC_EPOCH_HANDSHAKE

    def _handle_long(self, packet, parsed):
        epoch = self._epoch_for_type(parsed["type"])
        keys = self.keys[epoch]
        if keys is None or parsed["length"] < QUIC_PN_LEN:
            self.stats["dropped"] += 1
            return
        removed = _quic_remove_protection(keys["recv"], packet, parsed["pn_offset"], True)
        if removed is None:
            self.stats["dropped"] += 1
            return
        plain_header, truncated = removed
        pn_length = (plain_header[0] & 0x03) + 1
        packet_number = _quic_decode_packet_number(max(self.largest_recv[epoch], 0), pn_length * 8, truncated)
        try:
            payload = keys["recv"].open(packet_number, plain_header, packet[parsed["pn_offset"] + pn_length:])
        except Exception as exc:
            self.stats["dropped"] += 1
            self.log.debug("rx %dB %s undecryptable", len(packet), QUIC_EPOCH_NAMES[epoch])
            return
        if epoch == QUIC_EPOCH_INITIAL and parsed["dcid"] == self.our_cid:
            if not self.handshake_complete and parsed["scid"] and self.peer_cid != parsed["scid"]:
                self.peer_cid = bytes(parsed["scid"])
                self.log.debug("quic peer cid %s", self.peer_cid.hex())
        self._record_received(epoch, packet_number)
        if epoch == QUIC_EPOCH_HANDSHAKE:
            self._discard_epoch(QUIC_EPOCH_INITIAL, "handshake packet received")
        self._handle_frames(payload, epoch)

    def _handle_short(self, packet):
        keys = self.keys[QUIC_EPOCH_APPLICATION]
        if keys is None:
            self.stats["dropped"] += 1
            return
        if not self.app_recv_gens:
            self.app_recv_gens.append({"keys": keys["recv"], "phase": 0})
        pn_offset = 1 + len(self.our_cid)
        # key phase 在保护首字节内: 代次只能靠试解密判别 — argo 边缘跨 key update 沿用
        # 原 header protection key, 该 key 全程留在候选列表
        header_keys = [keys["recv"]]
        for gen in self.app_recv_gens:
            if gen["keys"] not in header_keys:
                header_keys.append(gen["keys"])
        newest = self.app_recv_gens[0]
        gens = self.app_recv_gens + [{"keys": quic_next_keys(newest["keys"]), "phase": 1 - newest["phase"], "next": True}]
        for gen in gens:
            candidates = header_keys + [gen["keys"]] if gen.get("next") else header_keys
            for header in candidates:
                removed = _quic_remove_protection(header, packet, pn_offset, False)
                if removed is None:
                    continue
                plain_header, truncated = removed
                pn_length = (plain_header[0] & 0x03) + 1
                packet_number = _quic_decode_packet_number(max(self.largest_recv[QUIC_EPOCH_APPLICATION], 0), pn_length * 8, truncated)
                try:
                    payload = gen["keys"].open(packet_number, plain_header, packet[pn_offset + pn_length:])
                except Exception:
                    continue
                if gen.get("next"):
                    # RFC 9001 §6.1: 用下一代密钥解开即证明对端已换钥
                    self.app_recv_gens.insert(0, {"keys": gen["keys"], "phase": gen["phase"]})
                    if len(self.app_recv_gens) > 2:
                        self.app_recv_gens.pop()
                    self.app_key_phase = gen["phase"]
                    self.app_send_keys[gen["phase"]] = quic_next_keys(self.app_send_keys[1 - gen["phase"]], True)
                    self.log.debug("quic key phase %d updated", gen["phase"])
                self._record_received(QUIC_EPOCH_APPLICATION, packet_number)
                # RFC 9000 §4.1.2: 客户端确认握手只基于 HANDSHAKE_DONE 或 1-RTT 包被 ACK;
                # 解密 1-RTT 包本身不确认 — 过急确认会在边缘 coalesce 的 hs+1RTT 数据报里
                # 先于待发 handshake-epoch ACK 丢弃握手密钥, 令边缘 ack-eliciting 握手包
                # (Finished CRYPTO 包) 永远等不到 ACK 而无限重传 (实机取证)
                self._handle_frames(payload, QUIC_EPOCH_APPLICATION)
                return
        self.stats["dropped"] += 1
        self.log.debug("rx %dB one-rtt undecryptable", len(packet))

    def _record_received(self, epoch, packet_number):
        self.recv_ranges[epoch] = _ranges_union(self.recv_ranges[epoch], [{"start": packet_number, "length": 1}])
        if packet_number > self.largest_recv[epoch]:
            self.largest_recv[epoch] = packet_number
        self.ack_pending[epoch] = True

    def _apply_ack(self, epoch, ranges):
        now = time.time() * 1000
        ack_delay = 0
        if ranges and isinstance(ranges[-1], dict) and "ack_delay" in ranges[-1]:
            ack_delay = ranges[-1]["ack_delay"]
            ranges = ranges[:-1]
        sent = self.in_flight[epoch]
        largest_acked = -1
        for r in ranges:
            largest_acked = max(largest_acked, r["start"] + r["length"] - 1)
        keep = []
        acked_bytes = 0
        sample = None
        for entry in sent:
            acked = any(entry["pn"] >= r["start"] and entry["pn"] < r["start"] + r["length"] for r in ranges)
            if not acked:
                keep.append(entry)
                continue
            acked_bytes += entry["bytes"]
            # Karn 规则: 仅最大 ACK 且未重传的包给出真实 RTT 采样
            if entry["pn"] == largest_acked and entry["retransmitted"] is not True:
                sample = now - entry["time"] - min(ack_delay, self.peer_max_ack_delay)
            if entry["crypto"]:
                self.crypto_send[epoch].ack(entry["crypto"]["start"], entry["crypto"]["length"], False)
            for item in entry["streams"]:
                item["stream"].send.ack(item["start"], item["length"], item["fin"])
        # RFC 9002 §7.2: 被越过 K 包阈值未确认的包判丢失
        survivors, lost = [], []
        for entry in keep:
            if largest_acked - entry["pn"] >= self.k_packet_threshold:
                lost.append(entry)
            else:
                survivors.append(entry)
        self.in_flight[epoch] = survivors
        if acked_bytes:
            if sample is not None and sample > 0:
                self._record_rtt_sample(sample)
            self.on_send_progress()
            self._grow_window(acked_bytes)
        for entry in lost:
            self._return_lost(epoch, entry)
        if lost:
            self._on_loss(epoch)
        if epoch == QUIC_EPOCH_APPLICATION and len(survivors) < len(sent):
            self._confirm_handshake()

    def _grow_window(self, acked_bytes):
        if self.congestion_window < self.slow_start_threshold:
            self.congestion_window += acked_bytes
        else:
            self.congestion_window += max(1, (self.max_packet * acked_bytes) // self.congestion_window)
        self.congestion_window = min(self.congestion_window, self.max_window)

    def _handle_frames(self, payload, epoch):
        pos = 0
        while pos < len(payload):
            frame_type = payload[pos]
            pos += 1
            if frame_type in (QUIC_FRAME["padding"], QUIC_FRAME["ping"]):
                continue
            if frame_type in (QUIC_FRAME["ack"], QUIC_FRAME["ack_ecn"]):
                reader = {"buffer": payload, "pos": pos, "number": lambda r: self._reader_number(r)}
                ranges = _quic_ranges_from_ack(reader)
                pos = reader["pos"]
                if frame_type == QUIC_FRAME["ack_ecn"]:
                    for _ in range(3):
                        parsed = quic_read_varint(payload, pos)
                        pos += parsed[1]
                self._apply_ack(epoch, ranges)
                continue
            if frame_type == QUIC_FRAME["crypto"]:
                parsed = quic_read_varint(payload, pos)
                start, pos = parsed[0], pos + parsed[1]
                parsed = quic_read_varint(payload, pos)
                length, pos = parsed[0], pos + parsed[1]
                if len(payload) - pos < length:
                    return
                fresh = self.tls_offsets[epoch].accept(start, payload[pos:pos + length])
                pos += length
                if fresh:
                    self._consume_tls(epoch, fresh)
                continue
            if (frame_type & 0xF8) == QUIC_FRAME["stream"]:
                # RFC 9000 §19.8: OFF=0x04, LEN=0x02, FIN=0x01
                flags = frame_type & 0x07
                parsed = quic_read_varint(payload, pos)
                stream_id, pos = parsed[0], pos + parsed[1]
                has_length = bool(flags & 0x02)
                has_offset = bool(flags & 0x04)
                fin = bool(flags & 0x01)
                offset = 0
                if has_offset:
                    parsed = quic_read_varint(payload, pos)
                    offset, pos = parsed[0], pos + parsed[1]
                length = len(payload) - pos
                if has_length:
                    parsed = quic_read_varint(payload, pos)
                    length, pos = parsed[0], pos + parsed[1]
                if len(payload) - pos < length:
                    return
                self._deliver_stream(stream_id, offset, payload[pos:pos + length], fin)
                pos += length
                continue
            if frame_type == QUIC_FRAME["max_data"]:
                parsed = quic_read_varint(payload, pos)
                self.peer_max_data = max(self.peer_max_data, parsed[0])
                pos += parsed[1]
                continue
            if frame_type == QUIC_FRAME["max_stream_data"]:
                parsed = quic_read_varint(payload, pos)
                stream_id, pos = parsed[0], pos + parsed[1]
                stream = self.streams.get(stream_id)
                if stream is not None:
                    parsed = quic_read_varint(payload, pos)
                    stream.peer_limit = max(stream.peer_limit, parsed[0])
                    pos += parsed[1]
                else:
                    parsed = quic_read_varint(payload, pos)
                    pos += parsed[1]
                continue
            if frame_type in (QUIC_FRAME["max_streams_bidi"], QUIC_FRAME["max_streams_uni"]):
                parsed = quic_read_varint(payload, pos)
                pos += parsed[1]
                continue
            if frame_type == QUIC_FRAME["new_connection_id"]:
                parsed = quic_read_varint(payload, pos)
                pos += parsed[1]
                parsed = quic_read_varint(payload, pos)
                pos += parsed[1]
                cid_len = payload[pos]
                pos += 1
                if len(payload) - pos < cid_len + 16:
                    return
                pos += cid_len + 16
                continue
            if frame_type == QUIC_FRAME["retire_connection_id"]:
                parsed = quic_read_varint(payload, pos)
                pos += parsed[1]
                continue
            if frame_type == QUIC_FRAME["path_challenge"]:
                if len(payload) - pos < 8:
                    return
                data = payload[pos:pos + 8]
                pos += 8
                self._queue_one_off_frame(bytes([QUIC_FRAME["path_response"]]) + data, epoch)
                continue
            if frame_type == QUIC_FRAME["path_response"]:
                continue
            if frame_type == QUIC_FRAME["handshake_done"]:
                self._confirm_handshake()
                continue
            if frame_type == QUIC_FRAME["reset_stream"]:
                parsed = quic_read_varint(payload, pos)
                stream_id, pos = parsed[0], pos + parsed[1]
                for _ in range(2):
                    parsed = quic_read_varint(payload, pos)
                    pos += parsed[1]
                stream = self.streams.get(stream_id)
                if stream is not None:
                    stream.reset = True
                    self.on_stream_end(stream)
                continue
            if frame_type == QUIC_FRAME["stop_sending"]:
                for _ in range(2):
                    parsed = quic_read_varint(payload, pos)
                    pos += parsed[1]
                continue
            if frame_type == QUIC_FRAME["new_token"]:
                parsed = quic_read_varint(payload, pos)
                length, pos = parsed[0], pos + parsed[1]
                self.peer_token = bytes(payload[pos:pos + length])
                pos += length
                continue
            if frame_type in (QUIC_FRAME["transport_close"], QUIC_FRAME["application_close"]):
                parsed = quic_read_varint(payload, pos)
                code, pos = parsed[0], pos + parsed[1]
                if frame_type == QUIC_FRAME["transport_close"]:
                    parsed = quic_read_varint(payload, pos)
                    pos += parsed[1]
                reason = payload[pos:].decode("utf-8", "replace") if pos < len(payload) else ""
                self._fail("peer closed code=%d reason=%s" % (code, reason))
                return
            if frame_type in (QUIC_FRAME["datagram"], QUIC_FRAME["datagram_len"]):
                length = len(payload) - pos
                if frame_type == QUIC_FRAME["datagram_len"]:
                    parsed = quic_read_varint(payload, pos)
                    length, pos = parsed[0], pos + parsed[1]
                if len(payload) - pos < length:
                    return
                pos += length
                continue
            self._fail("unhandled QUIC frame type %#x" % frame_type)
            return

    def _reader_number(self, reader):
        parsed = quic_read_varint(reader["buffer"], reader["pos"])
        if parsed is None:
            raise ValueError("truncated QUIC varint")
        reader["pos"] += parsed[1]
        return parsed[0]

    def _queue_one_off_frame(self, frame, epoch):
        self.ack_pending[epoch] = True
        self.pending_one_off.append({"epoch": epoch, "frame": frame})

    def _deliver_stream(self, stream_id, offset, payload, fin):
        stream = self.streams.get(stream_id)
        if stream is None:
            stream = QuicStream(self, stream_id, "remote" if stream_id & 1 else "local")
            self.streams[stream_id] = stream
            self.on_stream(stream)
        fresh = stream.receiver.accept(offset, payload)
        if fresh:
            stream.recv += fresh
            self.consumed_total += len(fresh)
            if self.local_max_data - self.consumed_total < self.receive_window / 2:
                self.local_max_data = self.consumed_total + self.receive_window
                self.credit_max_data = True
            if stream.local_limit - len(stream.recv) < self.receive_window / 2:
                stream.local_limit = len(stream.recv) + self.receive_window
                if stream not in self.credit_ready:
                    self.credit_ready.append(stream)
            self.on_stream_data(stream, fresh)
            self._tick()
        if fin and not stream.ended and stream.receiver.contiguous == len(stream.recv):
            stream.ended = True
            self.on_stream_end(stream)

    def _consume_tls(self, epoch, payload):
        if epoch == QUIC_EPOCH_APPLICATION:
            return
        if epoch == QUIC_EPOCH_INITIAL and self.tls.state == "awaiting-server-hello":
            self.server_hello += payload
            try:
                message = self.tls.server_hello_complete(self.server_hello)
                if message is None:
                    return
                self.server_hello = b""
                keys = self.tls.handle_server_hello(message)
            except Exception as exc:
                self._fail("server hello: %s" % exc)
                return
            self.keys[QUIC_EPOCH_HANDSHAKE] = keys
            self.log.debug("quic server hello received, handshake keys installed")
            return
        # RFC 9001: ServerHello 之后的 flight 应为 Handshake epoch; 但边缘实机行为
        # (2026-10 取证) 是把整个 flight 继续用 Initial epoch 发送 — 两处来源统一
        # 汇入同一条 TLS 消息流
        self.handshake_bytes += payload
        self._pump_handshake_messages()

    def _pump_handshake_messages(self):
        while len(self.handshake_bytes) >= 4:
            total = 4 + int.from_bytes(self.handshake_bytes[1:4], "big")
            if len(self.handshake_bytes) < total:
                return
            message = self.handshake_bytes[:total]
            self.handshake_bytes = self.handshake_bytes[total:]
            try:
                result = self.tls.handle_handshake_message(message)
            except Exception as exc:
                self._fail("handshake message: %s" % exc)
                return
            if self.tls.remote_parameters is not None and self.remote_parameters is None:
                self.remote_parameters = self.tls.remote_parameters
                params = self.remote_parameters
                self.peer_max_data = params.get(QUIC_PARAM["initial_max_data"], 0)
                self.peer_stream_remote = params.get(QUIC_PARAM["initial_max_stream_data_bidi_remote"], 0)
                self.peer_stream_local = params.get(QUIC_PARAM["initial_max_stream_data_bidi_local"], 0)
                self.peer_max_ack_delay = min(params.get(QUIC_PARAM["max_ack_delay"], 25), 100)
            if result is not None:
                if self.verify_certificate:
                    # 🔐 边缘软校验在安装应用密钥前执行: 失败直接拒连, 交还上层换下一主机
                    verify_error = verify_edge_quic_certificate(self.tls.leaf_cert)
                    if verify_error:
                        self._fail("edge certificate verification failed: " + verify_error)
                        return
                self.keys[QUIC_EPOCH_APPLICATION] = {"send": result["send"], "recv": result["recv"]}
                self.app_recv_gens = [{"keys": result["recv"], "phase": 0}]
                self.app_send_keys[0] = result["send"]
                self.crypto_send[QUIC_EPOCH_HANDSHAKE].append(result["finished"], False)
                self.handshake_complete = True
                if not result["verified"]:
                    self.log.warning("server Finished verify_data mismatch")
                self.log.debug("quic handshake complete alpn=%s", self.tls.negotiated_alpn or "?")
                if self.handshake_event is not None:
                    self.handshake_event.set()
                self.on_ready()
                return

    def _fail(self, message):
        if self.closed:
            return
        self.log.debug("quic closed: %s", message)
        self._finish(OSError(message))

    def _finish(self, err):
        if self.closed:
            return
        self.closed = str(err) if err else "closed"
        if self.sock is not None:
            try:
                self.sock.close()
            except OSError:
                pass
            self.sock = None
        if not self.handshake_complete and self.handshake_event is not None:
            self.handshake_event.set()
        else:
            self.on_close(err)


# 数据流请求头/长度解析 (与 h2 路径的 H2 request 对应)
def quic_header_values(headers, name):
    return [value for key, value in headers if key.lower() == name]


def build_quic_request(connect):
    metadata = {}
    headers = []
    for key, value in connect["metadata"]:
        if QUIC_META_HEADER in key:
            parts = key.split(":")
            if len(parts) != 2:
                raise ValueError("header Key: %s malformed" % key)
            headers.append((parts[1], value))
        else:
            metadata[key] = value
    request_path = connect["dest"]
    try:
        parsed = urlsplit(connect["dest"])
        request_path = parsed.path + ("?" + parsed.query if parsed.query else "")
    except ValueError:
        request_path = connect["dest"]
    content_length_values = quic_header_values(headers, "content-length")
    chunked = "chunked" in ",".join(quic_header_values(headers, "transfer-encoding")).lower()
    content_length = int(content_length_values[0]) if content_length_values and content_length_values[0].isdigit() else None
    return {
        "type": connect["type"],
        "method": metadata.get(QUIC_META_METHOD, "GET"),
        "host": metadata.get(QUIC_META_HOST, ""),
        "path": request_path if request_path.startswith("/") else "/" + request_path,
        "headers": headers,
        "content_length": content_length,
        "bodyless": not chunked and content_length is None,
    }


def quic_request_complete(state):
    request = state["request"]
    if request["bodyless"]:
        return True
    if state["ended"]:
        return True
    return request["content_length"] is not None and len(state["body"]) >= request["content_length"]


class QuicWebsocketRelay:
    # QUIC websocket 中继: ConnectRequest(type=1) 的响应头经 ConnectResponse metadata 交付
    # (状态字面转发 101, 实机确认; 响应体/WS 帧走裸字节双向转发)
    def __init__(self, session, state, request, origin, log):
        self.session = session
        self.state = state
        self.request = request
        self.origin = origin
        self.log = log
        self.incoming = queue.Queue()
        self.stopped = threading.Event()
        self.sock = None

    def feed(self, payload):
        self.incoming.put(payload)   # None = 边缘侧 FIN

    def stop(self):
        self.stopped.set()
        sock = self.sock
        if sock is not None:
            try:
                sock.shutdown(socket.SHUT_RDWR)
            except OSError:
                pass
            try:
                sock.close()
            except OSError:
                pass

    def run(self):
        writer = None
        try:
            self.sock = open_origin_socket(self.origin)
            self.send_handshake()
            response = http.client.HTTPResponse(self.sock, method="GET")
            response.begin()
            if response.status != 101:
                self.session.write_response(self.state["stream"], "origin websocket upgrade rejected: %d" % response.status,
                                            [(QUIC_META_STATUS, str(response.status))], True)
                try:
                    self.sock.close()
                except OSError:
                    pass
                return
            # websocket 类型: 上报真实 101 (边缘把 metadata 状态字面转发给 WS 客户端)
            metadata = [(QUIC_META_STATUS, str(response.status))]
            for name, value in response.getheaders():
                lower = name.lower()
                if lower in ("transfer-encoding", "content-length"):
                    continue
                if lower.startswith("cf-int-") or lower.startswith("cf-cloudflared-") or lower.startswith("cf-proxy-"):
                    continue
                metadata.append((QUIC_META_HEADER + ":" + name, value))
            self.session.write_response(self.state["stream"], "", metadata, False)
            writer = threading.Thread(target=self.write_to_origin, daemon=True)
            writer.start()
            self.pump_origin()
        except Exception as exc:
            self.log.warning("websocket stream %d failed: %s", self.state["stream"].id, exc)
            self.session.respond(self.state, str(exc), 502)
        finally:
            self.stop()
            if writer is not None:
                writer.join(timeout=1)

    def pump_origin(self):
        # origin → 边缘流 (裸字节)
        if not self.stopped.is_set():
            try:
                first = self.sock.recv(65536)
            except OSError:
                first = b""
            if first and not self.stopped.is_set():
                self.state["stream"].write(first, False)
            while not self.stopped.is_set():
                try:
                    chunk = self.sock.recv(65536)
                except OSError:
                    chunk = b""
                if not chunk:
                    break
                self.state["stream"].write(chunk, False)
            if not self.stopped.is_set():
                self.state["stream"].write(b"", True)

    def write_to_origin(self):
        # 边缘流 → origin (队列消费; None = 边缘 FIN)
        while not self.stopped.is_set():
            try:
                payload = self.incoming.get(timeout=0.5)
            except queue.Empty:
                continue
            if payload is None:
                try:
                    self.sock.shutdown(socket.SHUT_WR)
                except OSError:
                    pass
                return
            try:
                self.sock.sendall(payload)
            except OSError:
                self.stopped.set()
                return

    def send_handshake(self):
        parsed = urlsplit(self.origin)
        target = self.request["path"] if self.request["path"].startswith("/") else "/" + self.request["path"]
        lines = ["GET %s HTTP/1.1" % target]
        has_key = has_version = has_origin = False
        for name, value in self.request["headers"]:
            lower = name.lower()
            if lower in ("host", "connection", "upgrade", "content-length", "transfer-encoding"):
                continue
            if lower == "sec-websocket-key":
                has_key = True
            elif lower == "sec-websocket-version":
                has_version = True
            elif lower == "origin":
                has_origin = True
            lines.append("%s: %s" % (name, value))
        lines.append("Host: %s" % parsed.netloc)
        if not has_origin and self.request.get("host"):
            lines.append("Origin: https://%s" % self.request["host"])
        if not has_key:
            lines.append("Sec-WebSocket-Key: %s" % base64.b64encode(secrets.token_bytes(16)).decode())
        if not has_version:
            lines.append("Sec-WebSocket-Version: 13")
        lines.append("Connection: Upgrade")
        lines.append("Upgrade: websocket")
        self.sock.sendall(("\r\n".join(lines) + "\r\n\r\n").encode("latin-1"))


class QuicSession:
    # QUIC 隧道会话: 首个客户端发起流为控制面 (复用 ControlStream, 注册语义与 h2 一致);
    # 边缘发起的双向流 (id & 3 == 1) 携带 7 字节前导 + ConnectRequest, 代理至本地 origin
    def __init__(self, connection, origin, account_tag, tunnel_secret, tunnel_id, conn_index, log):
        self.conn = connection
        self.origin = origin
        self.account_tag = account_tag
        self.tunnel_secret = tunnel_secret
        self.tunnel_id = tunnel_id
        self.conn_index = conn_index
        self.log = log
        self.control = None
        self.requests = {}
        self.relays = set()
        self.stopped = False
        self._done = threading.Event()
        self._error = None
        connection.on_stream = self.accept_stream
        connection.on_stream_data = self.receive_stream
        connection.on_stream_end = self.end_stream
        connection.on_close = self.stop

    def run(self):
        # 边缘约定首个客户端发起流为控制面; 阻塞直至连接关闭 (关闭异常向上抛)
        control = self.conn.open_stream()
        self.control = ControlStream(self.conn, control.id, self.log)
        self.control.start(self.account_tag, self.tunnel_secret, self.tunnel_id, self.conn_index)
        self._done.wait()
        if self._error is not None:
            raise self._error

    def run_async(self):
        # 非阻塞启动 (测试/脚本用): 会话在独立 daemon 线程运行
        threading.Thread(target=self.run, daemon=True, name="quic-session").start()

    def stop(self, err=None):
        if self.stopped:
            return
        self.stopped = True
        self.requests.clear()
        for relay in list(self.relays):
            relay.stop()
        self.relays.clear()
        self._error = err
        self._done.set()

    def accept_stream(self, stream):
        # 边缘发起的双向流承载请求 (id & 3 == 1); 偶数 id 是我方发起
        if stream.id & 3 != 1:
            return
        self.requests[stream.id] = {
            "stream": stream, "buffer": b"", "body": b"", "request": None,
            "websocket": False, "relay": None, "ended": False, "served": False, "failed": False,
        }

    def receive_stream(self, stream, data):
        if self.control is not None and stream.id == self.control.stream_id:
            self.control.feed(data)
            return
        state = self.requests.get(stream.id)
        if state is None or state["failed"]:
            return
        if state["request"] is None:
            state["buffer"] += data
            self.parse_request(state)
        elif data:
            if state["websocket"] and state["relay"] is not None:
                state["relay"].feed(data)
            else:
                state["body"] += data
        self.maybe_serve(state)

    def end_stream(self, stream):
        if self.control is not None and stream.id == self.control.stream_id:
            self.control.finished = True
            return
        state = self.requests.get(stream.id)
        if state is None:
            return
        state["ended"] = True
        if state["websocket"] and state["relay"] is not None:
            state["relay"].feed(None)
            return
        if state["request"] is not None:
            self.maybe_serve(state)
        else:
            self.requests.pop(stream.id, None)

    def parse_request(self, state):
        buffer = state["buffer"]
        if len(buffer) < len(QUIC_DATA_STREAM_PREAMBLE):
            return
        if buffer[:len(QUIC_DATA_STREAM_SIGNATURE)] != QUIC_DATA_STREAM_SIGNATURE:
            self.log.warning("stream %d is not a v1 tunnel data stream", state["stream"].id)
            state["failed"] = True
            return
        if buffer[6:8] != b"01":
            self.log.warning("stream %d uses tunnel protocol %s", state["stream"].id, buffer[6:8].decode("latin-1"))
            state["failed"] = True
            return
        messages, tail = capnp_messages(buffer[len(QUIC_DATA_STREAM_PREAMBLE):])
        if not messages:
            return
        try:
            connect = capnp_connect_request(messages[0])
        except Exception as exc:
            self.log.warning("stream %d has an unreadable ConnectRequest: %s", state["stream"].id, exc)
            state["failed"] = True
            return
        state["body"] = tail
        state["buffer"] = b""
        try:
            state["request"] = build_quic_request(connect)
            if state["request"]["type"] == QUIC_CONNECTION_TYPE["websocket"]:
                state["websocket"] = True
        except Exception as exc:
            self.log.warning("stream %d: %s", state["stream"].id, exc)
            state["failed"] = True
            self.respond(state, str(exc), 502)

    def maybe_serve(self, state):
        if state["served"] or state["request"] is None or state["failed"] or not quic_request_complete(state):
            return
        state["served"] = True
        self.serve_request(state)

    def serve_request(self, state):
        stream = state["stream"]
        request = state["request"]
        if request["type"] == QUIC_CONNECTION_TYPE["websocket"]:
            self.serve_websocket(state)
            return
        if request["type"] != QUIC_CONNECTION_TYPE["http"]:
            threading.Thread(
                target=self.respond, args=(state, "tunnel connection type %d is not proxied over QUIC yet" % request["type"], 502),
                daemon=True,
            ).start()
            return
        # 与 h2 路径一致: 代理在独立线程执行, 不阻塞读循环 (ACK/重传照常推进)
        threading.Thread(target=self._proxy_http, args=(state,), daemon=True).start()

    def _proxy_http(self, state):
        stream = state["stream"]
        request = state["request"]
        try:
            response = proxy_to_origin(self.origin, request["method"], request["path"], request["headers"], state["body"])
            resp = response["body"]
            metadata = [(QUIC_META_STATUS, str(200 if response["status"] == 101 else response["status"]))]
            has_content_type = False
            for name, value in response["headers"]:
                lower = name.lower()
                if lower == "transfer-encoding":
                    continue
                if lower == "content-type":
                    has_content_type = True
                metadata.append((QUIC_META_HEADER + ":" + name, value))
            if not has_content_type:
                inferred = infer_content_type(request["path"])
                if inferred:
                    metadata.append((QUIC_META_HEADER + ":Content-Type", inferred))
            self.write_response(stream, "", metadata, False)
            while True:
                chunk = resp.read(65536)
                if not chunk:
                    break
                stream.write(chunk, False)
            stream.write(b"", True)
        except Exception as exc:
            self.log.warning("stream %d proxy failed: %s", stream.id, exc)
            self.respond(state, str(exc), 502)
        finally:
            if not state["websocket"]:
                self.requests.pop(stream.id, None)

    def serve_websocket(self, state):
        relay = QuicWebsocketRelay(self, state, state["request"], self.origin, self.log)
        state["relay"] = relay
        self.relays.add(relay)
        # 解析 ConnectRequest 时已到达的残余字节先喂给中继
        if state["body"]:
            relay.feed(state["body"])
            state["body"] = b""
        threading.Thread(target=relay.run, daemon=True).start()

    def respond(self, state, error_text, status):
        self.write_response(state["stream"], error_text, [(QUIC_META_STATUS, str(status))], True)

    def write_response(self, stream, error_text, metadata, end_stream):
        if self.stopped or stream.send.fin:
            return
        stream.write(QUIC_DATA_STREAM_PREAMBLE + capnp_connect_response(error_text, metadata), end_stream)


def connect_edge_quic(logger, idle_timeout_ms=None, verify_certificate=False):
    # QUIC 边缘建连: 按主机洗牌逐个尝试; 证书校验/空闲超时与 h2 路径共用同一套开关语义
    candidates = list(EDGE_HOSTS)
    secrets.SystemRandom().shuffle(candidates)
    last_error = None
    for host in candidates:
        connection = QuicConnection(
            host, EDGE_PORT, logger,
            server_name=QUIC_SERVER_NAME, alpn=QUIC_ALPN,
            idle_timeout=idle_timeout_ms if idle_timeout_ms else 30000,
            verify_certificate=verify_certificate,
        )
        try:
            connection.connect()
            logger.info("connected to %s:%d over QUIC", host, EDGE_PORT)
            return connection
        except (OSError, Exception) as exc:
            last_error = exc
            logger.warning("edge %s failed: %s", host, exc)
            try:
                connection.close("edge connect failed")
            except Exception:
                pass
    raise OSError("all Cloudflare edges failed: %s" % last_error)


# ----------------------------------------------------------------------------
# 日志适配: cftunnel 的 %-格式化实例日志 -> agent 的 Logger 类方法
# ----------------------------------------------------------------------------
class _ArgoLogAdapter:
    # 让 cftunnel 内部 logger.info("...%s", arg) 风格调用落到 agent 的 Logger 上
    @staticmethod
    def _format(message, args):
        return message % args if args else message

    def debug(self, message, *args):
        Logger.debug(self._format(message, args))

    def info(self, message, *args):
        Logger.info(self._format(message, args))

    def warning(self, message, *args):
        Logger.warning(self._format(message, args))

    def error(self, message, *args):
        Logger.error(self._format(message, args))


def _run_domain_change_callback(callback, old_domain, new_domain):
    # 🛡️ 域名变更回调隔离执行: 回调异常只记 DEBUG, 不影响守护线程
    try:
        callback(old_domain, new_domain)
    except Exception as exc:
        Logger.debug("argo domain change callback failed: %s", exc)


# ----------------------------------------------------------------------------
# 单隧道实例: 注册快速隧道 + 后台守护线程维持云边长连接
# ----------------------------------------------------------------------------
class CloudflareQuickTunnel:
    # 单个 Cloudflare Quick Tunnel 实例
    # 1. start(): 向 api.trycloudflare.com 注册, 拿到临时公网域名并启动守护线程
    # 2. 守护线程维护与 Cloudflare Edge 的 HTTP/2 长连接, 断线自动重连
    # 3. stop(): 断开当前连接并退出守护线程
    def __init__(self, port, logger=None, quick_service=QUICK_SERVICE, retry_seconds=2.0, verify_certificate=None, silent=False, use_quic=False, requester=None, source="api"):
        # 🔐 A-2: 默认校验 Cloudflare edge 证书; 自定义链路确需豁免时 KISAMA_EDGE_INSECURE=true
        if verify_certificate is None:
            verify_certificate = os.getenv("KISAMA_EDGE_INSECURE", "").strip().lower() != "true"
        self.port = port
        self.origin = "http://127.0.0.1:%d" % port
        self.log = logger if logger is not None else _ArgoLogAdapter()
        self.quick_service = quick_service
        self.retry_seconds = retry_seconds
        self.verify_certificate = verify_certificate
        self.silent = silent              # KMODE=2 静默模式: 不向 stdout 打印隧道域名
        # 0.6.8 隧道来源: kmode=KMODE=1/2 启动自建 | api=/api/argo 动态创建 | restore=KSTORE 绑定恢复;
        # kmode 来源不进动态绑定体系 (不可 bind、不持久化, 防止两个位置管理同一隧道)
        self.source = source
        # 🚦 本条隧道的边缘传输 ('h2'|'quic'): 注册协议与传输无关, 按隧道独立选择;
        # QUIC 建连连续失败达阈值自动回退 h2 (实例级, 重启进程恢复)
        self.transport = "quic" if use_quic else "h2"
        self.quic_failures = 0
        self.hostname = None              # 临时公网域名 (含 https:// 前缀)
        self.created_at = None            # 注册成功时间戳 (int)
        # 🛡️ 状态透明: status 三态 + 失败原因, 供 GET /api/argo 暴露给 Panel 灰显区分
        self.status = "alive"             # alive | reconnecting | failed, start 成功前为 alive
        self.last_error = None            # 最近一次异常消息 (截断 300 字)
        self.last_error_at = None         # ISO8601 UTC 时间戳
        self.consecutive_failures = 0     # 连续失败轮数 (= _run_loop 的 failures)
        self.last_registered_at = None    # 最近一次成功注册时间 (int epoch, 无则 None)
        # 🛡️ 守护重建换新域名时的回调 (old_domain, new_domain); KMODE 接线后自动再上报/重写域名文件
        self.on_domain_change = None
        # 0.6.8 动态绑定 shz.al 上报 (docs/API.MD 十): None=未绑定; 绑定后换域名自动重报 (409->PUT 覆盖)
        self.shz_name = None             # 上报名 (缺省派生 KNAME-端口, 接口可显式指定)
        self.shz_key = None              # 管理密钥 (缺省派生 上报名+"123", 接口可显式指定; 不随查询接口下发)
        self.shz_key_explicit = False    # 密钥是否接口显式指定 (仅显式指定时持久化进 kstore data.argobinds)
        self._stop = threading.Event()
        self._thread = None
        self._sock = None
        self._conn = None                 # QUIC 传输时为 QuicConnection, 供 stop() 主动关闭
        # 注册请求注入缝 (_requester 为测试注入缝, 生产恒 None → 调用时取 request_quick_tunnel;
        # 延迟解析使 agent.request_quick_tunnel 的测试 patch 生效)
        self._requester = requester
        self._tunnel_state = {"printed": False}

    def start(self):
        # 幂等保护: 已启动则直接返回现有域名
        if self._thread is not None and self._thread.is_alive():
            return self.hostname
        requester = self._requester or request_quick_tunnel
        hostname, account_tag, tunnel_secret, tunnel_id = requester(self.quick_service)
        self.hostname = hostname if hostname.startswith("https://") else "https://" + hostname
        self.created_at = int(time.time())
        self._stop.clear()
        self._sock = None
        self._thread = threading.Thread(
            target=self._run_loop,
            args=(account_tag, tunnel_secret, tunnel_id),
            daemon=True,
            name="argo-tunnel-%d" % self.port,
        )
        self._thread.start()
        return self.hostname

    def start_guarded(self):
        # 🛡️ KMODE 启动注册失败也纳入守护 (2026-12-05): 先按 start() 注册一次; 失败不抛出, 以"尚无凭据"
        # 状态进入同一条守护循环 _run_loop —— 由既有的重新注册路径按同一指数退避重试, 不设终态;
        # 注册成功后经 on_domain_change(old_domain=None, new_domain) 回调交付域名 (KMODE=1 重写域名文件 /
        # KMODE=2 重报)。仅 source=kmode 使用: /api/argo 创建保持同步失败语义 (不产生"无域名的已创建条目")。
        # 注册成功前 hostname 为 None (不出现在 list_tunnels), 重试过程只在日志可见。
        try:
            return self.start()
        except Exception as exc:
            if self.source != "kmode":
                raise
            self.log.warning("tunnel register failed on port %d, guarded retry with backoff: %s", self.port, exc)
            self.status = "failed"
            self.last_error = _argo_truncate_error(exc)
            self.last_error_at = datetime.fromtimestamp(time.time(), timezone.utc).isoformat().replace("+00:00", "Z")
            self.consecutive_failures = 1   # 已失败一轮: 守护循环先按退避等待再试, 不紧贴着失败立即重发
            self._stop.clear()
            self._sock = None
            self._thread = threading.Thread(
                target=self._run_loop,
                args=(None, None, None),
                daemon=True,
                name="argo-tunnel-%d" % self.port,
            )
            self._thread.start()
            return None

    def _run_loop(self, account_tag, tunnel_secret, tunnel_id):
        if account_tag is not None:
            self.consecutive_failures = 0         # 🛡️ 提升为条目字段: 供 GET /api/argo 暴露给 Panel
        conn_index = 0    # 注册索引轮换, 降低 edge 侧旧连接残留导致的注册拒绝
        terminal_error = None
        try:
            while not self._stop.is_set():
                if account_tag is None:
                    # 🛡️ 尚无凭据 (KMODE 启动注册失败后转入守护): 复用重新注册路径, 注册成功才建连;
                    # 上一轮注册失败过则先按同一指数退避等待, 失败标 failed 但不设终态
                    if self._stop.wait(_argo_backoff_seconds(self.consecutive_failures)):
                        return
                    credentials = self._reregister()
                    if credentials is None:
                        self.consecutive_failures += 1
                        if self.status != "failed":
                            self.status = "failed"
                        if self.last_error is None:
                            self.last_error = "tunnel register failed"
                            self.last_error_at = datetime.fromtimestamp(time.time(), timezone.utc).isoformat().replace("+00:00", "Z")
                        continue
                    account_tag, tunnel_secret, tunnel_id = credentials
                    self.consecutive_failures = 0
                    self.quic_failures = 0   # 注册失败不计入传输回退, 避免误降级
                    self.status = "alive"
                    self.last_error = None
                    self.last_error_at = None
                    self.last_registered_at = int(time.time())
                sock = None
                conn = None
                quic_conn = None
                try:
                    # 🔐 A-2: 默认校验 Cloudflare edge 证书; 自定义链路确需豁免时 KISAMA_EDGE_INSECURE=true
                    if self.transport == "quic":
                        # 🚦 QUIC 传输: UDP/7844, SNI quic.cftunnel.com, ALPN argotunnel;
                        # 空闲超时与 h2 共用 KISAMA_ARGO_IDLE_TIMEOUT (0=禁用时回落 QUIC 默认 30s)
                        idle_ms = ARGO_IDLE_TIMEOUT * 1000 if ARGO_IDLE_TIMEOUT > 0 else 30000
                        quic_conn = connect_edge_quic(self.log, idle_ms, self.verify_certificate)
                        if self._stop.is_set():
                            quic_conn.close("tunnel removed")
                            return
                        self._conn = quic_conn
                        conn_index = (conn_index + 1) % 4
                        session = QuicSession(
                            quic_conn, self.origin, account_tag, tunnel_secret, tunnel_id,
                            conn_index, self.log,
                        )
                        session.run()
                    else:
                        sock = connect_edge(self.verify_certificate, self.log)
                        self._sock = sock
                        conn_index = (conn_index + 1) % 4
                        conn = H2Connection(
                            sock,
                            self.origin,
                            account_tag,
                            tunnel_secret,
                            tunnel_id,
                            conn_index,
                            self.log,
                            self.hostname,
                            not self.silent,
                            self._tunnel_state,
                        )
                        conn.run()
                except KeyboardInterrupt:
                    return
                except Exception as exc:
                    # 🛡️ 全捕获: 任何异常 (含 H2/QUIC 解析错误等) 都不能让守护线程静默死亡, 死了就再也无法自愈
                    if not self._stop.is_set():
                        self.log.warning("tunnel connection closed: %s", exc)
                        self.status = "reconnecting"
                        self.last_error = _argo_truncate_error(exc)
                        self.last_error_at = datetime.fromtimestamp(time.time(), timezone.utc).isoformat().replace("+00:00", "Z")
                        terminal_error = exc
                finally:
                    if sock is not None:
                        try:
                            sock.close()
                        except OSError:
                            pass
                    if quic_conn is not None:
                        try:
                            quic_conn.close("tunnel closed")
                        except Exception:
                            pass
                    self._sock = None
                    self._conn = None
                if self._stop.is_set():
                    return
                registered = (conn is not None and conn.registered) or (quic_conn is not None and quic_conn.registered)
                if registered:
                    self.consecutive_failures = 0
                    self.quic_failures = 0
                    self.status = "alive"
                    self.last_error = None
                    self.last_error_at = None
                    self.last_registered_at = int(time.time())
                    terminal_error = None
                else:
                    self.consecutive_failures += 1
                    if self.status != "failed":
                        self.status = "reconnecting"
                    # 🚦 QUIC 连续失败达阈值: 自动回退 h2 (同一注册凭据无需重注册, UDP 被墙环境兜底;
                    # 回退只影响本条隧道, 重启进程恢复 QUIC)
                    if self.transport == "quic":
                        self.quic_failures += 1
                        if self.quic_failures >= ARGO_REREGISTER_AFTER:
                            self.transport = "h2"
                            self.log.warning(
                                "argo tunnel %s: QUIC 连续 %d 轮建连失败, 已自动回退 h2 传输 (重启进程恢复 QUIC)",
                                self.hostname, self.quic_failures,
                            )
                            self.quic_failures = 0
                    if self.consecutive_failures >= ARGO_REREGISTER_AFTER:
                        credentials = self._reregister()
                        if credentials is not None:
                            account_tag, tunnel_secret, tunnel_id = credentials
                            self.consecutive_failures = 0
                            self.quic_failures = 0   # 凭据类失败不计入传输回退, 避免误降级
                            self.status = "alive"
                            self.last_error = None
                            self.last_error_at = None
                            self.last_registered_at = int(time.time())
                        else:
                            # 重新注册亦失败: 标 failed, 但仍退避封顶低频巡检, 不永久停掉
                            if self.status != "failed":
                                self.status = "failed"
                                if self.last_error is None:
                                    self.last_error = "tunnel re-register failed"
                                    self.last_error_at = datetime.fromtimestamp(time.time(), timezone.utc).isoformat().replace("+00:00", "Z")
                            if self._stop.wait(_argo_backoff_seconds(self.consecutive_failures)):
                                return
                if not self._stop.is_set():
                    self._stop.wait(_argo_backoff_seconds(self.consecutive_failures) if self.consecutive_failures > 0 else self.retry_seconds)
        except Exception as exc:
            # 顶层兜底: 任何未捕获异常落为 failed, 条目保留供 Panel 区分展示, 不允许静默消失
            if terminal_error is None:
                terminal_error = exc
            if not self._stop.is_set():
                self.status = "failed"
                self.last_error = _argo_truncate_error(terminal_error)
                self.last_error_at = datetime.fromtimestamp(time.time(), timezone.utc).isoformat().replace("+00:00", "Z")
            raise

    def _reregister(self):
        # 🛡️ 旧凭据连续失败达阈值: 重新注册快速隧道换取新域名, 触发 on_domain_change 回调
        # (KMODE=2 自动再上报 shz.al / KMODE=1 自动重写域名文件)。成功返回新凭据元组。
        try:
            requester = self._requester or request_quick_tunnel
            hostname, account_tag, tunnel_secret, tunnel_id = requester(self.quick_service)
        except Exception as exc:
            # 尚无域名 = 启动注册失败后的守护重试 (而非凭据失效后的重新注册), 日志措辞区分
            self.log.warning("tunnel %sfailed: %s", "register " if self.hostname is None else "re-register ", exc)
            return None
        old_hostname = self.hostname
        self.hostname = hostname if hostname.startswith("https://") else "https://" + hostname
        self.created_at = int(time.time())
        if old_hostname is None:
            # 首次注册补上 (启动时失败): 与 start() 成功路径同语义, h2 首连仍按既定规则向 stdout 打印域名
            self.log.warning("tunnel registered: %s", self.hostname)
        else:
            self._tunnel_state["printed"] = True   # 新域名不向 stdout 打印 (维持首次打印/静默语义)
            self.log.warning("tunnel domain changed: %s -> %s", old_hostname, self.hostname)
        callback = self.on_domain_change
        if callback is not None:
            # 回调在独立线程执行: 上报网络耗时不阻塞重连循环, 异常不影响守护
            threading.Thread(
                target=_run_domain_change_callback,
                args=(callback, old_hostname, self.hostname),
                daemon=True,
                name="argo-domain-change",
            ).start()
        return account_tag, tunnel_secret, tunnel_id

    def stop(self):
        # 断开当前云边连接并退出守护线程
        self._stop.set()
        sock = self._sock
        if sock is not None:
            try:
                sock.shutdown(socket.SHUT_RDWR)
            except OSError:
                pass
            try:
                sock.close()
            except OSError:
                pass
        quic_conn = self._conn
        if quic_conn is not None:
            try:
                quic_conn.close("tunnel removed")
            except Exception:
                pass
        if self._thread is not None:
            self._thread.join(timeout=2)


# ----------------------------------------------------------------------------
# 隧道管理器: 多隧道注册表 + 默认同端口单隧道策略
# ----------------------------------------------------------------------------
class ArgoTunnelError(Exception):
    # 隧道创建失败统一异常: status_code 决定 HTTP 状态码 (409=重复被拒, 500=创建失败)
    def __init__(self, status_code, message):
        super().__init__(message)
        self.status_code = status_code
        self.message = message


class ArgoTunnelManager:
    # 管理全部 Cloudflare 临时隧道:
    # - 默认同一端口只允许一条隧道, 携带 duplicate=True 才可重复创建
    # - 线程安全: 查询 / 创建 / 停止均加锁
    # - 0.6.8: 动态绑定 shz.al 上报 (bind/unbind_tunnel, docs/API.MD 十); store 为 TaskStore
    #   实例引用 (绑定集合落盘 data.argobinds), None=未注入 (绑定仅内存)
    def __init__(self, logger=None, store=None):
        self._tunnels = []                      # 全部隧道实例 (按创建顺序)
        self._by_port = {}                      # port -> [隧道实例] (允许重复)
        self._lock = threading.Lock()
        self.log = logger if logger is not None else _ArgoLogAdapter()
        # 🛡️ 守护重建换新域名时的回调 (old_domain, new_domain), 创建隧道时下发给实例
        self.on_domain_change = None
        self.store = store
        # 注册请求注入缝 (_requester 为测试注入缝, 生产恒为 None → request_quick_tunnel)
        self._requester = None

    def list_tunnels(self):
        # 返回临时隧道 (域名 / 端口 / 创建时间 / 状态 / 0.6.8 绑定信息) — 含失效条目, 状态透明交 Panel 灰显区分
        with self._lock:
            return [
                {
                    "tunnel_domain": tunnel.hostname,
                    "port": tunnel.port,
                    "created_at": _argo_iso(tunnel.created_at),
                    "transport": tunnel.transport,
                    "status": tunnel.status,
                    "last_error": tunnel.last_error,
                    "last_error_at": tunnel.last_error_at,
                    "consecutive_failures": tunnel.consecutive_failures,
                    "last_registered_at": (datetime.fromtimestamp(tunnel.last_registered_at, timezone.utc).isoformat().replace("+00:00", "Z") if tunnel.last_registered_at is not None else None),
                    "shz_name": tunnel.shz_name,
                    "shz_url": ("https://shz.al/~" + tunnel.shz_name) if tunnel.shz_name else None,
                }
                for tunnel in self._tunnels
                if tunnel.hostname is not None
            ]

    def create_tunnel(self, port, duplicate=False, silent=False, quic=False, source="api",
                      shz=False, shz_name=None, shz_key=None):
        # 重复策略: 同端口已有隧道且未声明 duplicate 时拒绝 (409)
        # 0.6.8: source 隧道来源 (kmode|api|restore); shz/shz_name/shz_key 触发创建后绑定
        # (shz=true 或 shz_name/shz_key 任一非空), 校验失败 400、端口已有绑定 409 — 均在
        # 注册前拦截, 不产生孤儿隧道
        want_bind = bool(shz) or shz_name is not None or shz_key is not None
        if want_bind:
            bind_err = argo_bind_error(port, shz_name, shz_key)
            if bind_err:
                raise ArgoTunnelError(400, bind_err)
            with self._lock:
                for existing in self._tunnels:
                    if existing.port == port and existing.shz_name is not None:
                        raise ArgoTunnelError(
                            409,
                            "port %d already has a bound tunnel (%s), unbind it first" % (port, existing.shz_name),
                        )
        with self._lock:
            if self._by_port.get(port) and not duplicate:
                raise ArgoTunnelError(
                    409,
                    "tunnel already exists on port %d, set duplicate=true to force creation" % port,
                )
        # 注册 + 建连属于网络操作, 放在锁外执行, 避免长时间阻塞查询接口
        tunnel = CloudflareQuickTunnel(port=port, logger=self.log, silent=silent, use_quic=quic, requester=self._requester, source=source)
        tunnel.on_domain_change = self.on_domain_change
        if source == "kmode":
            # 🛡️ KMODE 启动注册失败也纳入守护 (start_guarded): 条目先入表, 守护循环按退避重试注册;
            # 注册成功前 hostname 为 None (不出现在 list_tunnels), 域名经 on_domain_change 回调交付
            tunnel.start_guarded()
        else:
            try:
                tunnel.start()
            except Exception as exc:
                self.log.warning("create tunnel on port %d failed: %s", port, exc)
                raise ArgoTunnelError(500, "failed to create tunnel: %s" % exc) from exc
        with self._lock:
            self._tunnels.append(tunnel)
            self._by_port.setdefault(port, []).append(tunnel)
        bound_url = None
        # 待注册条目 (尚无域名) 不绑定: 防御性拦截 —— 现有调用方里 kmode 来源不申请绑定, 此处仅防后续误用
        if want_bind and tunnel.hostname is not None:
            final_name = argo_bind_name(port) if shz_name is None else str(shz_name)
            final_key = argo_bind_key(final_name) if shz_key is None else str(shz_key)
            self._apply_bind(tunnel, final_name, final_key, explicit_key=shz_key is not None)
            bound_url = "https://shz.al/~" + final_name
            self._persist_argobinds()
            self._report_bound_async(tunnel)
        return {
            "status": "ok",
            "created": True,
            "tunnel_domain": tunnel.hostname,
            "port": port,
            "created_at": _argo_iso(tunnel.created_at),
            "transport": tunnel.transport,
            "tunnel_status": tunnel.status,
            "last_error": tunnel.last_error,
            "last_error_at": tunnel.last_error_at,
            "consecutive_failures": tunnel.consecutive_failures,
            "shz_name": (tunnel.shz_name if want_bind else None),
            "shz_url": bound_url,
        }

    # ------------------------------------------------------------------
    # 0.6.8 动态绑定 shz.al 上报 (docs/API.MD 十): 绑定 / 解绑 / 持久化
    # ------------------------------------------------------------------
    def _apply_bind(self, tunnel, name, key, explicit_key=False):
        # 写绑定字段 + 覆盖实例级 on_domain_change (守护重建换域名时按绑定名重报, 409->PUT 覆盖);
        # KMODE 的 manager 级回调不动 (kmode 来源隧道不可绑定)
        tunnel.shz_name = name
        tunnel.shz_key = key
        tunnel.shz_key_explicit = explicit_key
        tunnel.on_domain_change = lambda old_domain, new_domain: KModeController.report_domain_change(
            new_domain, name=name, key=key)

    def _report_bound_async(self, tunnel):
        # 绑定后首次上报放后台线程 (30s 超时网络调用不阻塞请求/启动流程), 复用 KMODE=2 重试节奏
        def _report():
            KModeController.report_domain_change(tunnel.hostname, name=tunnel.shz_name, key=tunnel.shz_key)
        threading.Thread(target=_report, daemon=True, name="argo-shzal-report-%d" % tunnel.port).start()

    def _persist_argobinds(self):
        # 当前绑定集合落盘 kstore data.argobinds (additive 键); 未注入 store/未启用/只读时静默跳过。
        # key 仅显式指定时持久化 (派生密钥 name+"123" 确定性可重算, 缺省场景 KSTORE 无密钥材料)
        store = getattr(self, "store", None)
        if store is None:
            return False
        items = []
        with self._lock:
            for t in self._tunnels:
                if t.shz_name is not None:
                    entry = {"port": t.port, "name": t.shz_name}
                    if t.shz_key is not None and t.shz_key_explicit:
                        entry["key"] = t.shz_key
                    items.append(entry)
        return store.save_argobinds(items)

    def _locate_tunnel(self, port, tunnel_domain, action):
        # 绑定/解绑共用的定位语义 (复用 delete_tunnel 规则): 端口无隧道 404 / 同端口多隧道
        # 未指定域名 409 / 指定域名无匹配 404; 返回唯一目标实例
        with self._lock:
            candidates = self._by_port.get(port) or []
            if not candidates:
                raise ArgoTunnelError(404, "no tunnel found on port %d" % port)
            if tunnel_domain is not None:
                targets = [t for t in candidates if t.hostname == tunnel_domain]
                if not targets:
                    raise ArgoTunnelError(
                        404, "no tunnel found on port %d with domain %s" % (port, tunnel_domain)
                    )
            elif len(candidates) > 1:
                raise ArgoTunnelError(
                    409,
                    "multiple tunnels exist on port %d, specify tunnel_domain to disambiguate" % port,
                )
            else:
                targets = list(candidates)
            return targets[0]

    def bind_tunnel(self, port, tunnel_domain=None, shz_name=None, shz_key=None):
        # 0.6.8: 给已启动隧道绑定 shz.al 上报 (docs/API.MD 十)
        # - 参数校验 400 (KNAME 派生失败 / 显式名非法 / 显式密钥 <8 字符)
        # - KMODE=1/2 自建隧道不可绑定 409 (语义冲突防护, 防止两个位置管理同一隧道)
        # - 端口已被其他隧道绑定 409; 重复绑定同一隧道 = 幂等重报
        # - 绑定成功即落盘 + 后台首次上报; 响应携带预测发布页地址 (查询接口可见, 密钥不下发)
        bind_err = argo_bind_error(port, shz_name, shz_key)
        if bind_err:
            raise ArgoTunnelError(400, bind_err)
        target = self._locate_tunnel(port, tunnel_domain, "bind")
        with self._lock:
            if target.source == "kmode":
                raise ArgoTunnelError(
                    409,
                    "tunnel on port %d is managed by KMODE, cannot bind via /api/argo/bind" % port,
                )
            for existing in self._tunnels:
                if existing is not target and existing.port == port and existing.shz_name is not None:
                    raise ArgoTunnelError(
                        409,
                        "port %d already has a bound tunnel (%s), unbind it first" % (port, existing.shz_name),
                    )
        name = argo_bind_name(port) if shz_name is None else str(shz_name)
        key = argo_bind_key(name) if shz_key is None else str(shz_key)
        self._apply_bind(target, name, key, explicit_key=shz_key is not None)
        self._persist_argobinds()
        self._report_bound_async(target)
        return {
            "status": "ok",
            "bound": True,
            "port": port,
            "tunnel_domain": target.hostname,
            "shz_name": name,
            "shz_url": "https://shz.al/~" + name,
        }

    def unbind_tunnel(self, port, tunnel_domain=None):
        # 0.6.8: 解绑 — 保留隧道, 清绑定字段与持久化条目, 远端 shz.al 记录后台删除
        # (30s 超时网络调用不阻塞响应); 目标隧道无绑定 404
        target = self._locate_tunnel(port, tunnel_domain, "unbind")
        with self._lock:
            if target.shz_name is None:
                raise ArgoTunnelError(404, "tunnel on port %d has no shz.al binding" % port)
            bound_name, bound_key = target.shz_name, target.shz_key
            bound_domain = target.hostname
            target.shz_name = None
            target.shz_key = None
            target.shz_key_explicit = False
            target.on_domain_change = self.on_domain_change  # 恢复 manager 级回调 (可能为 None / KMODE 回调)
        self._persist_argobinds()
        threading.Thread(target=KModeController.delete_shzal, args=(bound_name, bound_key),
                         daemon=True, name="argo-shzal-delete-%d" % port).start()
        return {
            "status": "ok",
            "bound": False,
            "port": port,
            "tunnel_domain": bound_domain,
            "shz_name": None,
            "shz_url": None,
        }

    def delete_tunnel(self, port, tunnel_domain=None):
        # 删除指定端口的临时隧道
        # - 端口无隧道 -> 404
        # - 同端口多条隧道且未指定域名 -> 409 (避免误删)
        # - 指定了域名但端口上无匹配 -> 404
        # 停止隧道属于 IO / 线程操作, 在锁外执行
        with self._lock:
            candidates = self._by_port.get(port) or []
            if not candidates:
                raise ArgoTunnelError(404, "no tunnel found on port %d" % port)
            if tunnel_domain is not None:
                targets = [t for t in candidates if t.hostname == tunnel_domain]
                if not targets:
                    raise ArgoTunnelError(
                        404, "no tunnel found on port %d with domain %s" % (port, tunnel_domain)
                    )
            elif len(candidates) > 1:
                raise ArgoTunnelError(
                    409,
                    "multiple tunnels exist on port %d, specify tunnel_domain to disambiguate" % port,
                )
            else:
                targets = list(candidates)
            remaining = [t for t in candidates if t not in targets]
            if remaining:
                self._by_port[port] = remaining
            else:
                self._by_port.pop(port, None)
            self._tunnels = [t for t in self._tunnels if t not in targets]
            deleted_info = [
                {
                    "tunnel_domain": t.hostname,
                    "port": t.port,
                    "created_at": _argo_iso(t.created_at),
                    "transport": t.transport,
                    "shz_name": t.shz_name,
                    "shz_url": ("https://shz.al/~" + t.shz_name) if t.shz_name else None,
                }
                for t in targets
            ]
            # 0.6.8: 被删除隧道若带 shz.al 绑定 → 清绑定与持久化条目, 远端记录随后台删除
            bound_removed = []
            for t in targets:
                if t.shz_name is not None:
                    bound_removed.append((t.shz_name, t.shz_key))
                    t.shz_name = None
                    t.shz_key = None
                    t.shz_key_explicit = False
        for tunnel in targets:
            tunnel.stop()
        if bound_removed:
            self._persist_argobinds()
            for name, key in bound_removed:
                threading.Thread(target=KModeController.delete_shzal, args=(name, key),
                                 daemon=True, name="argo-shzal-delete").start()
        return {"status": "ok", "deleted": len(targets), "port": port, "tunnels": deleted_info}

    def stop_all(self):
        # 停止全部隧道并清空注册表 (应用关闭时调用)
        with self._lock:
            tunnels = list(self._tunnels)
            self._tunnels.clear()
            self._by_port.clear()
        for tunnel in tunnels:
            tunnel.stop()


# ----------------------------------------------------------------------------
# KMODE=3 kisama-hub 出站隧道 (docs/API.MD 十二)
# - agent 主动向 hub 建立出站 WebSocket 长连接 (ws/wss 由 KHUB scheme 推导), 首帧注册;
# - hub 把 /{KNAME}/api/* 与 /{KNAME}/{PORT}/* 的外部请求封装成 req 帧经隧道下发:
#   api 模式回环到 agent 自身服务 (验签/加密/白名单全链路不变, 中间件零改动),
#   port 模式回环到 KHUB_PORTS 白名单端口 (缺省空=禁用; 拒绝时不发起连接, 无侧信道);
# - ws_open 帧 → 回环拨号本地终端 WS (Noise/降级令牌字节级透传), 帧级双向转发;
# - 断线指数退避重连, 状态三态 alive|reconnecting|failed 对齐 argo 0.6.4 惯例。
# 签名口径: 签名 PATH = 剥离 KNAME 前缀后的本地路径 (hub 侧剥前缀), 与面板 getSignPath /
# tools/control.py 相对路径签名天然一致, 本端无需任何中间件改动。
# ----------------------------------------------------------------------------
_HUB_RESERVED_KNAMES = frozenset({"api", "agents", "health", "tunnel", "static", "sub", "favicon.ico"})
_HUB_KNAME_RE = re.compile(r"^[a-z0-9][a-z0-9-]{1,62}$")
_HUB_HOP_HEADERS = frozenset({
    "connection", "keep-alive", "proxy-authenticate", "proxy-authorization",
    "te", "trailer", "trailers", "transfer-encoding", "upgrade", "host",
})


def hub_kname_error(name):
    """hub 注册名校验 (与 hub 端 ValidateKName 同源契约); 返回错误文本, 合法返回 None"""
    normalized = (name or "").strip().lower()
    if not normalized:
        return "KNAME 未设置"
    if not _HUB_KNAME_RE.match(normalized):
        return "KNAME %r 非法: 限 2-63 字符小写字母/数字/连字符, 首位字母或数字" % name
    if normalized in _HUB_RESERVED_KNAMES:
        return "KNAME %r 是保留名, 不可注册" % name
    return None


_HUB_PUBLIC_URL_RE = re.compile(r"^https?://\S+$")


def hub_public_url_error(url):
    """agent 上报公网基址校验 (与 hub 端 ValidatePublicURL 同源契约); 返回错误文本, 合法返回 None
    空值 = 未配置 (合法缺省, 注册时使用本轮实际 Hub 基址)。scheme 白名单 http/https, 上限 512 字符,
    尾部斜杠在 Config 解析时已剥离——非法值 agent 端不上报 (hub 端同规则硬拒绝作纵深)。"""
    normalized = (url or "").strip().rstrip("/")
    if not normalized:
        return None
    if len(normalized) > 512:
        return "public_url 过长 (%d > 512 字符)" % len(normalized)
    if not _HUB_PUBLIC_URL_RE.match(normalized):
        return "public_url %r 非法: 必须以 http:// 或 https:// 开头且无空白字符" % normalized
    return None


_HUB_GROUP_RE = re.compile(r"^[a-z0-9][a-z0-9-]{0,62}$")


def hub_group_error(group):
    """节点分组校验 (与 hub 端 ValidateGroup 同源契约, 0.6.10 起); 返回错误文本, 合法返回 None
    空值 = 根组 (合法缺省)。调用方先 TrimSpace+小写归一化; 非法值 agent 端告警回退根组不阻断
    注册 (hub 端同规则硬拒绝作纵深)。仅订阅视图组织, 不是访问控制 (docs/API.MD 12.2/12.4)。"""
    normalized = (group or "").strip().lower()
    if not normalized:
        return None
    if not _HUB_GROUP_RE.match(normalized):
        return "group %r 非法: 限 1-63 字符小写字母/数字/连字符, 首位字母或数字" % normalized
    return None


_SHZAL_HUB_ALIAS_HOST = "shz.al"
_SHZAL_HUB_ALIAS_NAME_RE = re.compile(r"^[A-Za-z0-9+_\-*$=@,;/\[\]]+$")
_HUB_HOST_LABEL_RE = re.compile(r"^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$")


def normalize_hub_url(url):
    """别名尾斜杠属于名称的一部分; 仅直连 Hub 剥除尾部斜杠。"""
    raw = (url or "").strip()
    return raw if is_shzal_hub_alias(raw) else raw.rstrip("/")


def shzal_hub_alias_error(url):
    """shz.al Hub 别名入口校验; 非别名形态返回 None, 形态正确但非法返回错误文本。"""
    if not is_shzal_hub_alias(url):
        return None
    raw = (url or "").strip()
    if "\\" in raw:
        return "shz.al Hub 别名不得包含反斜杠"
    if any(ch.isspace() or unicodedata.category(ch) == "Cc" for ch in raw):
        return "shz.al Hub 别名含空白或控制字符"
    if "?" in raw or "#" in raw:
        return "shz.al Hub 别名不得包含 query 或 fragment"
    match = re.fullmatch(r"([A-Za-z][A-Za-z0-9+.-]*)://([^/?#]+)(/[^?#]*)", raw)
    if not match:
        return "shz.al Hub 别名非法"
    scheme, authority, path = match.groups()
    if scheme.lower() != "https":
        return "shz.al Hub 别名必须使用 https://"
    if "@" in authority:
        return "shz.al Hub 别名不得包含 userinfo"
    if ":" in authority:
        host, port_text = authority.split(":", 1)
        if host.lower() != _SHZAL_HUB_ALIAS_HOST or not re.fullmatch(r"[0-9]+", port_text):
            return "shz.al Hub 别名非法"
        if len(port_text) > 5 or int(port_text) != 443:
            return "shz.al Hub 别名端口必须为 443"
    elif authority.lower() != _SHZAL_HUB_ALIAS_HOST:
        return "shz.al Hub 别名非法"
    if not path.startswith("/~"):
        return "shz.al Hub 别名非法"
    name = path[2:]
    if len(name) < 3:
        return "shz.al Hub 别名名称过短"
    if not _SHZAL_HUB_ALIAS_NAME_RE.fullmatch(name):
        return "shz.al Hub 别名名称含非法字符"
    return None


def validate_resolved_hub_url(value):
    """校验 shz.al 响应体中的唯一 Hub 基址, 返回去尾斜杠后的 URL。"""
    raw = (value or "").strip()
    if not raw:
        raise ValueError("shz.al 响应体为空")
    if len(raw) > 512:
        raise ValueError("shz.al 响应中的 Hub 地址超过 512 字符")
    if not raw.startswith(("http://", "https://")):
        raise ValueError("shz.al 响应中的 Hub 地址必须以 http:// 或 https:// 开头")
    if "\\" in raw or any(ch.isspace() or unicodedata.category(ch) == "Cc" for ch in raw):
        raise ValueError("shz.al 响应中的 Hub 地址含空白或控制字符")
    try:
        parts = urlsplit(raw)
        host = parts.hostname or ""
        port = parts.port
    except ValueError as exc:
        raise ValueError("shz.al 响应中的 Hub 地址非法") from exc
    if parts.scheme not in ("http", "https") or not host:
        raise ValueError("shz.al 响应中的 Hub 地址缺少合法 scheme 或 host")
    if parts.username is not None or parts.password is not None:
        raise ValueError("shz.al 响应中的 Hub 地址不得包含 userinfo")
    if "?" in raw or "#" in raw:
        raise ValueError("shz.al 响应中的 Hub 地址不得包含 query 或 fragment")
    if parts.netloc.endswith(":"):
        raise ValueError("shz.al 响应中的 Hub 地址端口为空")
    if port is not None and not 1 <= port <= 65535:
        raise ValueError("shz.al 响应中的 Hub 地址端口越界")
    try:
        ipaddress.ip_address(host)
    except ValueError:
        if len(host) > 253 or not all(_HUB_HOST_LABEL_RE.fullmatch(label) for label in host.split(".")):
            raise ValueError("shz.al 响应中的 Hub 地址 host 非法")
    return raw.rstrip("/")


def _hub_alias_response_headers(headers):
    normalized = {str(k).lower(): str(v) for k, v in (headers or {}).items()}
    content_type = normalized.get("content-type", "").split(";", 1)[0].strip().lower()
    content_encoding = normalized.get("content-encoding", "").strip().lower()
    if content_type != "text/plain":
        raise ConnectionError("shz.al 别名响应不是 text/plain")
    if content_encoding not in ("", "identity"):
        raise ConnectionError("shz.al 别名响应不得压缩")


async def resolve_shzal_hub_url(session, alias, request_fn=None):
    """GET shz.al 公开别名并严格校验响应体; 每次调用都重新获取。"""
    alias_error = shzal_hub_alias_error(alias)
    if alias_error:
        raise ConnectionError(alias_error)
    headers = {"Accept": "text/plain", "User-Agent": "curl/8.5.0", "Accept-Encoding": "identity"}
    try:
        if request_fn is not None:
            status, response_headers, body = await request_fn(session, "GET", alias, headers, None)
        else:
            async with session.get(alias, headers=headers, allow_redirects=False, auto_decompress=False,
                                   timeout=aiohttp.ClientTimeout(total=15)) as response:
                status = response.status
                response_headers = dict(response.headers)
                chunks = []
                size = 0
                while size <= 4096:
                    chunk = await response.content.read(4097 - size)
                    if not chunk:
                        break
                    chunks.append(chunk)
                    size += len(chunk)
                    if size > 4096:
                        raise ConnectionError("shz.al 别名响应超过 4096 字节")
                body = b"".join(chunks)
    except asyncio.CancelledError:
        raise
    except ConnectionError:
        raise
    except Exception as exc:
        raise ConnectionError("shz.al 别名解析失败: %s" % str(exc)[:200]) from exc
    if status != 200:
        raise ConnectionError("shz.al 别名解析失败: HTTP %s" % status)
    _hub_alias_response_headers(response_headers)
    if len(body) > 4096:
        raise ConnectionError("shz.al 别名响应超过 4096 字节")
    try:
        text = body.decode("utf-8", errors="strict")
    except UnicodeDecodeError as exc:
        raise ConnectionError("shz.al 别名响应不是合法 UTF-8") from exc
    try:
        return validate_resolved_hub_url(text)
    except ValueError as exc:
        raise ConnectionError(str(exc)) from exc


def derive_hub_ws_url(hub_url):
    """KHUB 基址 → 隧道 WS 地址 (https→wss, http→ws, 裸 host 按 ws)"""
    url = (hub_url or "").strip().rstrip("/")
    if url.startswith("https://"):
        return "wss://" + url[len("https://"):] + "/tunnel"
    if url.startswith("http://"):
        return "ws://" + url[len("http://"):] + "/tunnel"
    return "ws://" + url + "/tunnel"


def filter_loopback_headers(headers):
    """回环请求头纵深过滤 (hub 已滤一遍): 剥 hop-by-hop 与内部命名空间, 防伪造穿透"""
    out = {}
    for k, v in (headers or {}).items():
        lk = str(k).lower()
        if lk in _HUB_HOP_HEADERS or lk.startswith("x-kisama-hub-") or lk.startswith("x-forwarded-"):
            continue
        out[lk] = v
    return out


class HubRegisterError(Exception):
    """hub 注册被拒 (invalid_name / name_taken / full / invalid_version)"""

    def __init__(self, code, message):
        super().__init__("[%s] %s" % (code, message))
        self.code = code
        self.message = message


class LoopbackRelayError(Exception):
    """回环转发失败 (0.6.7: hub req 帧与本地 /api/proxy 路由共用核心, docs/API.MD 11.2)

    code 枚举 (与 hub 端 relay.go 错误映射对齐):
    - port_not_allowed: KHUB_PORTS 未放行 (拒绝时不发起连接, 无端口扫描侧信道)
    - body_too_large:   请求/响应体超过 KISAMA_HUB_MAX_BODY
    - loopback_unreachable: 回环连接失败
    """

    def __init__(self, code, message):
        super().__init__("[%s] %s" % (code, message))
        self.code = code
        self.message = message


def _loopback_relay_prepare(port, whitelist, method, path, query, headers, body, max_body,
                            forwarded_for=None):
    """回环转发前置检查与构造 (0.6.7 一份实现三层共用): 白名单/请求体超限检查 + URL 与头构造。
    白名单拒绝不发起连接 (无扫描侧信道); 请求体超限回 body_too_large (响应头未发出, 可回 JSON)"""
    if whitelist is not None and port not in whitelist:
        raise LoopbackRelayError("port_not_allowed", "端口 %d 未在反代白名单" % port)
    if body is not None and len(body) > max_body:
        raise LoopbackRelayError("body_too_large",
                                 "请求体超过 KISAMA_HUB_MAX_BODY (%d 字节)" % max_body)
    url = "http://127.0.0.1:%d%s" % (port, path)
    if query:
        url += "?" + query
    req_headers = filter_loopback_headers(headers)
    if forwarded_for:
        req_headers["x-forwarded-for"] = forwarded_for
    return url, req_headers


async def loopback_relay_stream(session, *, port, whitelist, method, path, query, headers, body,
                                relay_timeout, max_body, forwarded_for=None):
    """回环流式转发原语 (本地 /api/proxy 路由用, 0.6.7): 响应流式回传不缓冲, 响应体不受
    KISAMA_HUB_MAX_BODY 限制 (SSE/大文件; 响应头已发出后无法回 413)。会话 auto_decompress=False
    字节保真; 超时 total 不设限 + sock_read=relay_timeout (SSE 心跳刷新保活)。
    返回 (status, resp_headers, resp)——resp 为 aiohttp ClientResponse, 调用方负责消费与释放;
    连接失败 raise LoopbackRelayError (响应头未发出, 调用方可回 JSON 错误体)"""
    url, req_headers = _loopback_relay_prepare(port, whitelist, method, path, query, headers,
                                               body, max_body, forwarded_for)
    try:
        resp = await session.request(method, url, data=body if body else None,
                                     headers=req_headers,
                                     timeout=aiohttp.ClientTimeout(total=None, connect=10,
                                                                   sock_connect=10,
                                                                   sock_read=relay_timeout))
        return resp.status, dict(resp.headers), resp
    except asyncio.CancelledError:
        raise
    except Exception as exc:
        raise LoopbackRelayError("loopback_unreachable", str(exc)[:300])


async def loopback_relay_request(session, *, port, whitelist, method, path, query, headers, body,
                                 relay_timeout, max_body, request_fn=None, forwarded_for=None):
    """回环缓冲转发 (hub req 帧路径用, docs/API.MD 十二/11.2): 全量 read + 响应体超限检查,
    与本地路由共用前置检查层 (_loopback_relay_prepare) — 白名单语义一份实现。

    - whitelist=None: api 模式 (回环 agent 自身端口, 不做白名单校验); 传容器则 port 必须在列
    - request_fn: 测试注入缝 (HubTunnelManager._request 透传), 生产恒 None
    - forwarded_for: 过滤后注入 x-forwarded-for (本地路由填真实客户端 IP; hub 路径不传)
    - 返回 (status, resp_headers, resp_body); 失败 raise LoopbackRelayError
    """
    url, req_headers = _loopback_relay_prepare(port, whitelist, method, path, query, headers,
                                               body, max_body, forwarded_for)
    try:
        if request_fn is not None:
            status, resp_headers, resp_body = await request_fn(session, method, url, req_headers, body)
        else:
            async with session.request(method, url, data=body if body else None,
                                       headers=req_headers,
                                       timeout=aiohttp.ClientTimeout(total=relay_timeout)) as resp:
                status = resp.status
                resp_headers = dict(resp.headers)
                resp_body = await resp.read()
    except asyncio.CancelledError:
        raise
    except LoopbackRelayError:
        raise
    except Exception as exc:
        raise LoopbackRelayError("loopback_unreachable", str(exc)[:300])
    if len(resp_body) > max_body:
        raise LoopbackRelayError("body_too_large",
                                 "响应体超过 KISAMA_HUB_MAX_BODY (%d 字节)" % max_body)
    return status, resp_headers, resp_body


class HubTunnelManager:
    """KMODE=3 出站隧道管理器 (结构镜像 ArgoTunnelManager / 0.6.4 状态惯例)

    测试注入缝 (生产恒 None, 参照 CloudflareQuickTunnel._requester 模式):
    - _ws_factory(session, url) → async context manager (生产 → session.ws_connect)
    - _request(session, method, url, headers, body) → (status, headers, body)
    """

    def __init__(self, hub_url, kname, port, ports=None, source="startup", group=""):
        self.hub_url = normalize_hub_url(hub_url)
        self.kname = (kname or "").strip().lower()
        self.port = int(port)
        self.ports = list(ports or [])
        self.source = source             # startup (KMODE=3 静态) | dynamic (POST /api/hub 动态)
        self.log = Logger  # KModeController 同款全局日志器 (INFO/WARNING 非 DEBUG 静默)
        # KHUB_PUBLIC_URL 公网基址覆盖值 (可选): 注册时上报 public_url, hub 拼订阅/页面/ack url 优先用
        # 未配置时自动上报本轮实际 Hub 基址：直连为配置基址，别名为本轮解析出的真实基址
        _pub_err = hub_public_url_error(Config.KHUB_PUBLIC_URL)
        if _pub_err:
            self.log.warning(f"[KMODE3] ⚠️ KHUB_PUBLIC_URL {_pub_err}, 回退本轮实际 Hub 基址上报")
            self.public_url = None
        else:
            self.public_url = (Config.KHUB_PUBLIC_URL or "").strip().rstrip("/") or None
        # KHUB_GROUP 节点分组 (可选, 0.6.10 起): 注册时上报 group 字段, hub /sub 按组过滤;
        # 空缺省 = 根组; 非法值告警回退根组不阻断注册 (与 KHUB_PUBLIC_URL 非法回退同风格)
        _grp_err = hub_group_error(group)
        if _grp_err:
            self.log.warning(f"[KMODE3] ⚠️ {_grp_err} (源值 {group!r}), 回退根组上报")
            self.group = ""
        else:
            self.group = (group or "").strip().lower()
        # 中继地址: 上报基址 = 覆盖值 || 本轮解析基址 (与注册帧 public_url 字段一致)
        self.resolved_hub = None if is_shzal_hub_alias(self.hub_url) else self.hub_url
        self.relay_url = "%s/%s" % (self.public_url or self.resolved_hub or self.hub_url, self.kname)
        # 🛡️ 状态透明: 三态 + 失败原因, 供 GET /api/hub 暴露给 Panel
        self.status = "reconnecting"      # alive | reconnecting | failed
        self.last_error = None            # 最近一次异常消息 (截断 300 字)
        self.last_error_at = None         # ISO8601 UTC
        self.consecutive_failures = 0     # 连续失败轮数 (指数退避依据)
        self.last_connected_at = None     # 最近一次注册成功时间
        self.relay_count = 0              # 累计中继请求数
        self._register_error = None       # 最近一次永久性注册错误 (HubRegisterError; 网络类置 None, 供 wait_connected 判别)
        self._count_lock = threading.Lock()
        # 行为参数 (env 可调, docs 十九)
        self._ping_interval = max(5.0, float(Config.KISAMA_HUB_PING_INTERVAL))
        self._retry_base = max(0.5, float(Config.KISAMA_HUB_RETRY_BASE_SECONDS))
        self._retry_max = max(self._retry_base, float(Config.KISAMA_HUB_RETRY_MAX_SECONDS))
        self._relay_timeout = max(5.0, float(Config.KISAMA_HUB_RELAY_TIMEOUT))
        self._max_body = max(1, int(Config.KISAMA_HUB_MAX_BODY))
        # 注入缝
        self._ws_factory = None
        self._request = None
        # 运行态
        self._stop = threading.Event()
        self._thread = None
        self._loop = None
        self._main_task = None
        self._ws_lock = asyncio.Lock()    # hub ws 出站帧写锁 (aiohttp 并发 send 不保证串行)

    # ---- 状态快照 (GET /api/hub) ----
    def snapshot(self):
        with self._count_lock:
            relay_count = self.relay_count
        return {
            "tunnel_status": self.status,   # alive | reconnecting | failed
            "source": self.source,          # startup | dynamic
            "hub": self.hub_url,
            "resolved_hub": self.resolved_hub,
            "kname": self.kname,
            "url": self.relay_url,
            "public_url": self.public_url or self.resolved_hub or self.hub_url,
            "group": self.group,            # 节点分组 (空=根组, 0.6.10 起 additive)
            "ports": sorted(self.ports),
            "consecutive_failures": self.consecutive_failures,
            "last_error": self.last_error,
            "last_error_at": self.last_error_at,
            "last_connected_at": self.last_connected_at,
            "relay_count": relay_count,
        }

    def wait_connected(self, timeout=15.0):
        """同步等待注册结果 (POST /api/hub 用): 返回 (ok, error)
        ok=True → alive; error 为 HubRegisterError (永久性, name_taken 等) 或
        ConnectionError ("unreachable", 网络类——注册项保留继续退避) 或 TimeoutError"""
        deadline = time.time() + max(1.0, float(timeout))
        while time.time() < deadline:
            if self._stop.is_set():
                return False, ConnectionError("tunnel stopped")
            if self._register_error is not None:
                return False, self._register_error
            if self.status == "alive":
                return True, None
            time.sleep(0.2)
        return False, TimeoutError("register not confirmed in %.0fs" % float(timeout))

    def _record_failure(self, message):
        self.consecutive_failures += 1
        self.status = "reconnecting"
        self.last_error = str(message)[:300]
        self.last_error_at = datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")

    def _backoff(self):
        # 指数退避: base * 2^(failures-1), 上限 retry_max (对齐 argo 0.6.4 惯例)
        return min(self._retry_base * (2 ** max(0, self.consecutive_failures - 1)), self._retry_max)

    # ---- 生命周期 ----
    def start(self):
        if self._thread is not None and self._thread.is_alive():
            return
        self._stop.clear()
        self._thread = threading.Thread(target=self._run, daemon=True, name="hub-tunnel-%s" % self.kname)
        self._thread.start()

    def stop(self):
        self._stop.set()
        loop, task = self._loop, self._main_task
        if loop is not None and task is not None and loop.is_running():
            try:
                loop.call_soon_threadsafe(task.cancel)
            except RuntimeError:
                pass
        if self._thread is not None:
            self._thread.join(timeout=3.0)

    def _run(self):
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        self._loop = loop

        async def _entry():
            self._main_task = asyncio.current_task()
            await self._run_loop()

        try:
            loop.run_until_complete(_entry())
        except asyncio.CancelledError:
            pass
        except Exception as exc:
            self._record_failure(exc)
            self.status = "failed"
        finally:
            try:
                loop.run_until_complete(loop.shutdown_asyncgens())
            except Exception:
                pass
            loop.close()
            self._loop = None
            self._main_task = None

    async def _run_loop(self):
        connector = aiohttp.TCPConnector(limit=16)
        # auto_decompress=False: 上游响应字节保真 (0.6.7, 与 js 端 node http 语义一致;
        # 缺省 True 会解压 body 而 headers 保留 content-encoding, 帧透传即损坏)
        async with aiohttp.ClientSession(connector=connector, auto_decompress=False,
                                         timeout=aiohttp.ClientTimeout(total=None)) as session:
            while not self._stop.is_set():
                try:
                    await self._connect_once(session)
                except asyncio.CancelledError:
                    raise
                except Exception as exc:
                    self._record_failure(exc)
                    # 🛡️ 永久性注册错误 (name_taken/full/invalid_*) 记录到 _register_error,
                    # 供 wait_connected 判别; 网络类错误置 None (保留注册项继续退避)
                    if isinstance(exc, HubRegisterError):
                        self._register_error = exc
                    else:
                        self._register_error = None
                if self._stop.is_set():
                    break
                wait = self._backoff()
                self.log.warning(f"[KMODE3] ⚠️ 隧道断开 ({self.last_error}), {wait:.1f}s 后第 {self.consecutive_failures} 次重连")
                await self._interruptible_sleep(wait)

    async def _interruptible_sleep(self, seconds):
        # 分片睡眠, stop() 置位后最多 0.25s 内退出 (避免长退避拖住进程收尾)
        deadline = time.time() + seconds
        while not self._stop.is_set() and time.time() < deadline:
            await asyncio.sleep(min(0.25, max(0.0, deadline - time.time())))

    async def _connect_once(self, session):
        alias_error = shzal_hub_alias_error(self.hub_url)
        if alias_error:
            raise ConnectionError(alias_error)
        effective_hub = self.hub_url
        if is_shzal_hub_alias(self.hub_url):
            effective_hub = await resolve_shzal_hub_url(session, self.hub_url, self._request)
        self.resolved_hub = effective_hub
        self.relay_url = "%s/%s" % (self.public_url or effective_hub, self.kname)
        # timeout=None 关闭 aiohttp 默认 10s receive 超时 (心跳间隔 20s 会被它切断),
        # 断线判定交由应用层 20s 心跳 + hub 侧 60s 读 deadline
        ws_factory = self._ws_factory or (lambda s, url: s.ws_connect(url, autoping=True, timeout=None))
        async with ws_factory(session, derive_hub_ws_url(effective_hub)) as ws:
            reg = {
                "t": "register", "v": 1, "kname": self.kname,
                "version": Config.AGENT_VERSION, "ports": sorted(self.ports),
            }
            reg["public_url"] = self.public_url or effective_hub
            if self.group:
                reg["group"] = self.group  # 节点分组 (0.6.10 起, 仅非空携带; 旧 hub 忽略未知字段)
            await self._send(ws, reg)
            ack_msg = await ws.receive(timeout=15)
            if ack_msg.type != aiohttp.WSMsgType.TEXT:
                raise ConnectionError("hub 注册应答异常: %s" % ack_msg.type)
            ack = json.loads(ack_msg.data)
            if not ack.get("ok"):
                raise HubRegisterError(ack.get("code", "unknown"), ack.get("message", ""))
            # 注册成功 → 状态复位 (对齐 argo _run_loop 的 failures 归零)
            self.status = "alive"
            self.consecutive_failures = 0
            self.last_error = None
            self.last_connected_at = datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
            self.log.info(f"[KMODE3] ✅ 已连接 hub {self.resolved_hub} (注册名 {self.kname}, 中继地址 {self.relay_url})")
            await self._pump(session, ws)

    async def _send(self, ws, payload):
        async with self._ws_lock:
            await ws.send_json(payload)

    async def _pump(self, session, ws):
        req_tasks = {}
        streams = {}
        ping_task = asyncio.create_task(self._ping_loop(ws))
        try:
            while not self._stop.is_set():
                msg = await ws.receive()
                if msg.type == aiohttp.WSMsgType.TEXT:
                    try:
                        f = json.loads(msg.data)
                    except ValueError:
                        continue  # 坏帧忽略
                    t = f.get("t")
                    if t == "pong":
                        continue
                    if t == "req":
                        rid = int(f.get("id") or 0)
                        task = asyncio.create_task(self._handle_req(session, ws, f))
                        req_tasks[rid] = task
                        task.add_done_callback(lambda _t, _rid=rid: req_tasks.pop(_rid, None))
                    elif t == "ws_open":
                        sid = int(f.get("id") or 0)
                        st = HubWSStream(self, session, ws, sid, f)
                        streams[sid] = st
                        st.start()
                    elif t == "ws_data":
                        st = streams.get(int(f.get("id") or 0))
                        if st is not None:
                            st.from_hub(f)
                    elif t == "ws_close":
                        st = streams.pop(int(f.get("id") or 0), None)
                        if st is not None:
                            st.close_from_hub(f)
                elif msg.type in (aiohttp.WSMsgType.CLOSE, aiohttp.WSMsgType.CLOSING,
                                  aiohttp.WSMsgType.CLOSED, aiohttp.WSMsgType.ERROR):
                    raise ConnectionError("hub 连接关闭/错误: %s" % msg.type.name)
                # PING/PONG: aiohttp autoping 自动应答
        finally:
            ping_task.cancel()
            for task in req_tasks.values():
                task.cancel()
            for st in streams.values():
                st.stop()

    async def _ping_loop(self, ws):
        try:
            while True:
                await asyncio.sleep(self._ping_interval)
                if self._stop.is_set():
                    return
                await self._send(ws, {"t": "ping"})
        except asyncio.CancelledError:
            raise
        except Exception:
            return  # 发送失败 → 读循环将因连接断开退出

    # ---- HTTP 中继 req 分发 ----
    async def _handle_req(self, session, ws, f):
        rid = int(f.get("id") or 0)
        mode = f.get("mode") or "api"
        method = str(f.get("method") or "GET").upper()
        path = f.get("path") or "/"
        query = f.get("query") or ""
        body = base64.b64decode(f.get("body_b64") or "") if f.get("body_b64") else b""
        with self._count_lock:
            self.relay_count += 1
        try:
            if mode == "port":
                port = int(f.get("port") or 0)
                whitelist = proxy_effective_ports("hub")  # HUB 组聚合 (env KHUB_PORTS ∪ hub 运行时, 0.6.7 续批六)
            else:
                port = self.port
                whitelist = None  # api 模式回环 agent 自身, 不做白名单校验
            status, resp_headers, resp_body = await loopback_relay_request(
                session, port=port, whitelist=whitelist, method=method, path=path,
                query=query, headers=f.get("headers"), body=body,
                relay_timeout=self._relay_timeout, max_body=self._max_body,
                request_fn=self._request)
            await self._send(ws, {
                "t": "res", "id": rid, "status": int(status),
                "headers": resp_headers,
                "body_b64": base64.b64encode(resp_body).decode("ascii"),
            })
        except LoopbackRelayError as exc:
            try:
                await self._send_err(ws, rid, exc.code, exc.message)
            except Exception:
                pass
        except asyncio.CancelledError:
            raise
        except Exception as exc:
            try:
                await self._send_err(ws, rid, "loopback_unreachable", str(exc)[:300])
            except Exception:
                pass

    async def _send_err(self, ws, rid, code, message):
        await self._send(ws, {"t": "err", "id": rid, "code": code, "message": message})


class HubWSStream:
    """单条 WS 流: 回环拨号本地服务, hub↔local 帧级双向转发 (binary/text 保真)

    两种模式 (ws_open 帧的 port 字段区分, 0.6.6 续批):
    - api 模式 (无 port / port=0): 回环 agent 自身 /api/ws/* (终端, Noise/令牌透传)
    - 端口反代模式 (port>0): 回环 127.0.0.1:{port} — KHUB_PORTS 白名单校验 (拒绝时
      ws_ack ok:false, hub 以 close 3001 关客户端; 与 HTTP 端口反代同语义, 不发起回环连接)

    生命周期: start() → _run() 拨号 → ws_ack → 双泵 (hub→local / local→hub) →
    任一侧关闭 → 向 hub 发 ws_close。from_hub/close_from_hub/stop 由 _pump 调用。
    """

    def __init__(self, mgr, session, hub_ws, sid, f):
        self.mgr = mgr
        self.session = session
        self.hub_ws = hub_ws
        self.sid = sid
        self.path = f.get("path") or "/api/ws/terminal"
        self.query = f.get("query") or ""
        self.port = int(f.get("port") or 0)  # >0 = 端口反代模式 (目标端口)
        self.headers = filter_loopback_headers(f.get("headers"))
        self.local_ws = None
        self._task = None
        self._from_hub = asyncio.Queue()
        self._stopped = False

    def start(self):
        self._task = asyncio.create_task(self._run())

    def stop(self):
        # 隧道收尾 (pump finally): 断本地连接, 双泵退出
        self._stopped = True
        self._from_hub.put_nowait(None)
        if self.local_ws is not None:
            asyncio.ensure_future(self.local_ws.close(code=1001))

    def from_hub(self, f):
        self._from_hub.put_nowait(f)

    def close_from_hub(self, f):
        # hub 侧关闭 → 断本地; 不回发 ws_close (hub 已删流, 回发亦被忽略)
        self.stop()

    async def _run(self):
        if self.port:
            # 端口反代模式: HUB 组聚合白名单校验 (env KHUB_PORTS ∪ hub 运行时, 0.6.7 续批六分组口径;
            # 拒绝时不发起连接, 无扫描侧信道)
            if self.port not in proxy_effective_ports("hub"):
                try:
                    await self.mgr._send(self.hub_ws, {"t": "ws_ack", "id": self.sid, "ok": False,
                                                       "message": "端口 %d 未在 HUB 反代白名单" % self.port})
                except Exception:
                    pass
                return
            url = "ws://127.0.0.1:%d%s" % (self.port, self.path)
        else:
            url = "ws://127.0.0.1:%d%s" % (self.mgr.port, self.path)
        if self.query:
            url += "?" + self.query
        try:
            if self.mgr._ws_factory is not None:
                cm = self.mgr._ws_factory(self.session, url)
            else:
                cm = self.session.ws_connect(url, autoping=True, timeout=None)  # 本地拨号同关 receive 超时
            async with cm as local_ws:
                self.local_ws = local_ws
                await self.mgr._send(self.hub_ws, {"t": "ws_ack", "id": self.sid, "ok": True})
                hub_task = asyncio.create_task(self._pump_hub_to_local())
                local_task = asyncio.create_task(self._pump_local_to_hub())
                await asyncio.wait({hub_task, local_task}, return_when=asyncio.FIRST_COMPLETED)
                for p in (hub_task, local_task):
                    p.cancel()
                code = 1000
                try:
                    code = int(getattr(self.local_ws, "close_code", None) or 1000)
                except Exception:
                    pass
                if not self._stopped:
                    try:
                        await self.mgr._send(self.hub_ws, {"t": "ws_close", "id": self.sid, "ws_code": code, "reason": "closed"})
                    except Exception:
                        pass
        except asyncio.CancelledError:
            raise
        except Exception as exc:
            # 拨号失败 → ack 失败, hub 以 3001 关闭客户端
            try:
                await self.mgr._send(self.hub_ws, {"t": "ws_ack", "id": self.sid, "ok": False, "message": str(exc)[:200]})
            except Exception:
                pass

    async def _pump_hub_to_local(self):
        while True:
            f = await self._from_hub.get()
            if f is None:
                return
            data = base64.b64decode(f.get("data_b64") or "") if f.get("data_b64") else b""
            if f.get("bt") == "bin":
                await self.local_ws.send_bytes(data)
            else:
                await self.local_ws.send_str(data.decode("utf-8", "replace"))

    async def _pump_local_to_hub(self):
        async for msg in self.local_ws:
            if msg.type == aiohttp.WSMsgType.BINARY:
                await self.mgr._send(self.hub_ws, {
                    "t": "ws_data", "id": self.sid, "bt": "bin",
                    "data_b64": base64.b64encode(msg.data).decode("ascii"),
                })
            elif msg.type == aiohttp.WSMsgType.TEXT:
                await self.mgr._send(self.hub_ws, {
                    "t": "ws_data", "id": self.sid, "bt": "txt",
                    "data_b64": base64.b64encode(msg.data.encode("utf-8")).decode("ascii"),
                })
            elif msg.type in (aiohttp.WSMsgType.CLOSE, aiohttp.WSMsgType.CLOSING,
                              aiohttp.WSMsgType.CLOSED, aiohttp.WSMsgType.ERROR):
                return


# ----------------------------------------------------------------------------
# HubTunnelRegistrar — hub 注册表 (0.6.6 续批, docs/API.MD 端点 12.10)
# 管理多条 HubTunnelManager (kname 唯一键): KMODE=3 静态项 (source=startup) 与
# POST /api/hub 动态项 (source=dynamic, 持久化到 kstore data.hubregs) 共存;
# register 同步等待注册结果 (wait_connected), 永久性错误 (name_taken 等) 不保留
# 注册项, 网络类错误保留并继续退避 (状态后查 GET /api/hub)。
# ----------------------------------------------------------------------------
class HubTunnelRegistrar:
    def __init__(self):
        self._items = {}                  # kname -> HubTunnelManager
        self._lock = threading.Lock()

    def register(self, hub_url, kname, ports=None, source="dynamic", wait_timeout=15.0, group=""):
        """注册一条隧道并同步等待结果; 返回 (snapshot, error_code_or_None)
        error_code: None=成功; "unreachable"=网络类 (注册项保留继续退避); 其余为
        HubRegisterError.code (invalid_name/name_taken/full, 注册项不保留)
        本地 KNAME 冲突 (同 registrar 内) 同 name_taken 语义
        group: 节点分组 (0.6.10 起, 可选; 非法值由 HubTunnelManager 告警回退根组)"""
        name_err = hub_kname_error(kname)
        norm_hub = normalize_hub_url(hub_url)
        if name_err:
            snap = {"kname": (kname or "").strip().lower(), "hub": norm_hub,
                    "source": source, "tunnel_status": "failed", "ports": sorted(ports or [])}
            return snap, "invalid_name", name_err
        norm_kname = kname.strip().lower()
        with self._lock:
            if norm_kname in self._items:
                existing = self._items[norm_kname]
                return existing.snapshot(), "name_taken", "KNAME 已在本 agent 注册表中 (kname 唯一)"
        manager = HubTunnelManager(norm_hub, kname, Config.PORT, ports=ports, source=source, group=group)
        manager.start()
        ok, err = manager.wait_connected(wait_timeout)
        if ok:
            with self._lock:
                self._items[norm_kname] = manager
            return manager.snapshot(), None, None
        # 失败分类: 永久性错误 (HubRegisterError) → 移除不保留; 网络类 → 保留继续退避
        if isinstance(err, HubRegisterError):
            manager.stop()
            snap = manager.snapshot()
            snap["tunnel_status"] = "failed"
            return snap, err.code, err.message
        snap = manager.snapshot()
        snap["tunnel_status"] = "reconnecting"
        with self._lock:
            self._items[norm_kname] = manager
        return snap, "unreachable", str(err or "hub 连接未确认")

    def unregister(self, kname):
        """注销并停止隧道; 返回 snapshot (未注册 → None)"""
        norm_kname = (kname or "").strip().lower()
        with self._lock:
            manager = self._items.pop(norm_kname, None)
        if manager is None:
            return None
        snap = manager.snapshot()
        manager.stop()
        return snap

    def get(self, kname):
        return self._items.get((kname or "").strip().lower())

    def list(self):
        with self._lock:
            items = list(self._items.values())
        return [m.snapshot() for m in items]

    def stop_all(self):
        with self._lock:
            managers = list(self._items.values())
            self._items.clear()
        for manager in managers:
            manager.stop()


# ----------------------------------------------------------------------------
# KMODE 启动模式 (docs/API.MD 第九节)
# KMODE=1 时: 启动即建临时隧道并把域名写入 KPATH 文件 (缺省 $HOME/domain.txt);
# 第一次 /api/baseinfo 成功响应后删除该文件; stdin 收到 /domain 指令时输出域名。
# KMODE=2 时: 启动即建临时隧道并把域名上报至 shz.al (可预测 URL, 全程静默)。
# KMODE=1q/2q (或 quic 长形): 对应模式且启动隧道走 QUIC 边缘传输 (仅影响启动行为;
# /api/argo 创建隧道时经请求体 quic 字段独立选择传输)。
# 🛡️ 守护自愈: 隧道凭据被 Cloudflare 回收时自动重新注册, 域名会变化 ——
# KMODE=1 自动重写域名文件, KMODE=2 自动重新上报 shz.al (409 冲突走 PUT 覆盖)。
# ----------------------------------------------------------------------------
class KModeController:
    _baseinfo_hooked = False    # 域名文件只删一次
    _domain = None              # 内存中最后已知域名 (文件删除后 /domain 仍可用)

    # shz.al 自定义名规则: >=3 字符, 限字母数字及 +_-[]*$=@,;/
    # 且管理密码 (KNAME_KEY, 缺省复用 KNAME) 必须 >=8 字符, 否则平台返回 400 Password too short
    _SHZAL_NAME_CHARS = set("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+_-[]*$=@,;/")
    _SHZAL_KEY_HINT_SHOWN = False   # 每个进程只提示一次, 避免重复刷屏

    @classmethod
    def kname_valid(cls):
        name = Config.KNAME
        key = (Config.KNAME_KEY or Config.KNAME) or ""
        reasons = []
        if not name or len(name) < 3:
            reasons.append(f"KNAME 过短 ({len(name)}<3)")
        if name and not set(name) <= cls._SHZAL_NAME_CHARS:
            reasons.append("KNAME 含非法字符 (限字母数字及 +_-[]*$=@,;/)")
        if len(key) < 8:
            reasons.append(f"密钥过短 ({len(key)}<8, 实际使用 {'KNAME_KEY' if Config.KNAME_KEY else 'KNAME'})")
        valid = not reasons
        if not valid and not cls._SHZAL_KEY_HINT_SHOWN:
            cls._SHZAL_KEY_HINT_SHOWN = True
            # 走 Logger: 非 DEBUG (log_level=0) 时 INFO/WARNING 被吞=静默, DEBUG=true 时输出
            # 🔐 L9 修复 (SECURITY-AUDIT 第四节 L9): KNAME_KEY 是 shz.al 覆盖上报管理凭证,
            # 日志只输出"已设置(长度)", 不输出真实值 (与 js 端同构)
            Logger.warning(f"[KMODE] ⚠️ KMODE=2 未生效, 条件不满足: {'; '.join(reasons)} "
                           f"(KNAME={name or '(未设置)'}, KNAME_KEY={f'已设置(len={len(Config.KNAME_KEY)})' if Config.KNAME_KEY else '(未设置, 缺省复用 KNAME)'})")
            Logger.warning("[KMODE] 💡 修正: 设置 ≥8 字符的 KNAME 且 (可选) KNAME_KEY ≥8 字符, 例如: KNAME=myname KNAME_KEY=mysecret-pass")
        return valid

    @classmethod
    def report_shzal(cls, domain, name=None, key=None):
        # 上报隧道域名到 shz.al: POST 创建 (409 冲突则 PUT 覆盖), 全程静默 —
        # 不输出域名 / 上报结果 / 平台 URL, 失败返回 False 不抛错, 不影响正常启动。
        # 0.6.8: name/key 可选参数供 argo 动态绑定上报复用同一协议 (docs/API.MD 十/3.3),
        # 缺省 None 走 Config (KMODE=2 语义: name=KNAME, key=KNAME_KEY 缺省复用 KNAME) 不变
        kmode_call = name is None   # 未传 name = KMODE 路径 (跟踪内存域名; 动态绑定路径不跟踪)
        if name is None:
            name = Config.KNAME
        if key is None:
            key = (Config.KNAME_KEY or Config.KNAME)
        import urllib.error
        import urllib.request
        import uuid
        boundary = "----kisama" + uuid.uuid4().hex

        def body(fields):
            chunks = []
            for fname, fvalue in fields:
                chunks.append(
                    f"--{boundary}\r\nContent-Disposition: form-data; name=\"{fname}\"\r\n\r\n{fvalue}\r\n".encode("utf-8"))
            chunks.append(f"--{boundary}--\r\n".encode("utf-8"))
            return b"".join(chunks)

        def post(url, fields, method="POST"):
            req = urllib.request.Request(url, data=body(fields), method=method)
            req.add_header("Content-Type", f"multipart/form-data; boundary={boundary}")
            # Cloudflare 会拦截默认 Python-urllib UA (403), 显式声明自定义 UA
            req.add_header("User-Agent", "curl/8.5.0")
            return urllib.request.urlopen(req, timeout=30)

        try:
            fields = [("c", domain), ("n", name), ("s", key), ("e", "7d")]
            try:
                post("https://shz.al/", fields)
            except urllib.error.HTTPError as exc:
                if exc.code == 409:
                    # 名字已被占用 (上次粘贴未过期): PUT 覆盖更新
                    post(f"https://shz.al/~{name}:{key}", [f for f in fields if f[0] != "n"], method="PUT")
                else:
                    # 非 409 的上报失败: DEBUG 模式下经 Logger 输出状态码与响应体 (不含密钥), 便于定位
                    if Config.DEBUG:
                        try:
                            detail = exc.read().decode("utf-8", "replace")[:200]
                        except Exception:
                            detail = ""
                        Logger.warning(f"[KMODE-DEBUG] report status: {exc.code} body: {detail}")
                    raise
            if kmode_call:
                # KMODE=1/2 路径: 跟踪内存域名 (KMODE=1 /domain 指令用);
                # argo 动态绑定上报 (显式传 name) 不污染该状态
                cls._domain = domain
            return True
        except Exception:
            return False

    @classmethod
    def report_domain_change(cls, domain, name=None, key=None):
        # 🛡️ 守护重建后的新域名上报: 指数退避重试 3 次 (2s/4s/8s), 全程静默 —
        # 新域名必须尽量送达, 否则控制端按预测 URL 将读到旧值/404。
        # 0.6.8: name/key 透传 report_shzal (argo 动态绑定换域名重报复用同一重试节奏)
        for attempt in range(3):
            if cls.report_shzal(domain, name=name, key=key):
                return
            if attempt < 2:
                time.sleep(2 ** (attempt + 1))

    @classmethod
    def delete_shzal(cls, name, key):
        # 0.6.8: 删除远端 shz.al 记录 (DELETE https://shz.al/~name:key, 与 tools/verify_all.py
        # _delete_shzal 同口径)。仅 argo 动态绑定解绑/隧道删除时调用; 静默失败仅 DEBUG 日志,
        # 返回 False 不抛错 (远端记录 7 天自然过期兜底)
        import urllib.error
        import urllib.request
        try:
            req = urllib.request.Request(f"https://shz.al/~{name}:{key}", method="DELETE")
            # Cloudflare 会拦截默认 Python-urllib UA (403), 与 report_shzal 同一 UA
            req.add_header("User-Agent", "curl/8.5.0")
            urllib.request.urlopen(req, timeout=30)
            return True
        except urllib.error.HTTPError as exc:
            if Config.DEBUG:
                Logger.warning(f"[KMODE-DEBUG] delete shz.al status: {exc.code}")
            return False
        except Exception:
            return False

    @staticmethod
    def _home_dir():
        for d in (os.environ.get('USERPROFILE'), os.environ.get('HOME'), os.path.expanduser('~')):
            if d and os.path.isdir(d):
                return d
        return os.getcwd()

    @classmethod
    def resolve_domain_file_path(cls):
        # KPATH 支持 $HOME 与 ~ 前缀; 缺省 $HOME/domain.txt
        raw = Config.KPATH.strip()
        if not raw:
            return os.path.join(cls._home_dir(), "domain.txt")
        if raw.startswith("$HOME"):
            raw = os.path.join(cls._home_dir(), raw[5:].lstrip("/\\")) if len(raw) > 5 else cls._home_dir()
        elif raw.startswith("~"):
            raw = os.path.expanduser(raw)
        return raw

    @classmethod
    def write_domain_file(cls, domain):
        cls._domain = domain
        path = cls.resolve_domain_file_path()
        try:
            parent = os.path.dirname(os.path.abspath(path))
            if parent:
                os.makedirs(parent, exist_ok=True)
            with open(path, "w", encoding="utf-8") as f:
                f.write(domain)
            Logger.info(f"[KMODE] 📄 隧道域名已写入: {path}")
        except OSError as exc:
            Logger.warning(f"[KMODE] ⚠️ 域名文件写入失败 ({path}): {exc}")

    @classmethod
    def delete_domain_file(cls):
        path = cls.resolve_domain_file_path()
        try:
            if os.path.isfile(path):
                os.remove(path)
                Logger.info(f"[KMODE] 🗑️ 域名文件已删除: {path}")
        except OSError as exc:
            Logger.warning(f"[KMODE] ⚠️ 域名文件删除失败 ({path}): {exc}")

    @classmethod
    def on_baseinfo_success(cls):
        # 第一次 /api/baseinfo 成功响应后删除域名文件 (仅触发一次)
        if not cls._baseinfo_hooked:
            cls._baseinfo_hooked = True
            cls.delete_domain_file()

    @classmethod
    def _stdin_loop(cls):
        # /domain 指令输出: 直接 print 并 flush, 不走 DEBUG/LOG 开关
        while True:
            try:
                line = sys.stdin.readline()
            except Exception:
                return
            if not line:
                return
            if line.strip() == "/domain":
                if cls._domain:
                    print(cls._domain, flush=True)
                else:
                    print("[KMODE] tunnel domain not ready", flush=True)

    @classmethod
    def _tunnel_task(cls, manager, after_domain=None, silent=False, quic=False):
        try:
            # source="kmode": KMODE=1/2 自建隧道不进动态绑定体系 (0.6.8, 语义冲突防护)
            created = manager.create_tunnel(Config.PORT, silent=silent, quic=quic, source="kmode")
        except Exception as exc:
            if not silent:
                Logger.warning(f"[KMODE] ⚠️ 启动隧道创建失败: {exc}")
            return
        # 优先取创建返回值里的域名: 启动注册失败已转入守护时为 None —— 域名待守护回调
        # on_domain_change 交付, 此处不写文件 / 不上报 (不能拿 list_tunnels 末条冒充本隧道域名);
        # 返回值非 dict (测试桩) 时沿用 list_tunnels 末条的旧路径
        domain = created.get("tunnel_domain") if isinstance(created, dict) else None
        if not domain and not isinstance(created, dict):
            tunnels = manager.list_tunnels()
            if not tunnels:
                return
            domain = tunnels[-1]["tunnel_domain"]
        if not domain:
            if not silent:
                Logger.info("[KMODE] ⏳ 隧道域名待定: 启动注册未成功, 守护循环将按退避重试, 成功后自动写入域名文件")
            return
        if after_domain:
            after_domain(domain)
        else:
            cls.write_domain_file(domain)

    @classmethod
    def activate(cls, manager):
        # KMODE=1: 隧道 + 域名文件 + stdin 监听; KMODE=2: 隧道 + shz.al 静默上报
        if Config.KMODE == "2" and cls.kname_valid():
            quic = Config.KMODE_QUIC
            Logger.info("[KMODE] 🚀 KMODE=2%s: 隧道域名将上报至外部平台%s" % ("q" if quic else "", " (QUIC 传输)" if quic else ""))
            # 🛡️ 守护重建换新域名时自动重新上报 (静默重试, 回调在独立线程执行)
            manager.on_domain_change = lambda old_domain, new_domain: cls.report_domain_change(new_domain)
            threading.Thread(target=cls._tunnel_task, args=(manager,),
                             kwargs={"after_domain": cls.report_shzal, "silent": True, "quic": quic},
                             daemon=True, name="kmode-tunnel").start()
            return
        quic = Config.KMODE_QUIC   # KMODE=1q: 启动隧道走 QUIC 传输 (域名文件 / stdin 语义不变)
        Logger.info("[KMODE] 🚀 KMODE=1%s: 启动时自动创建临时隧道%s" % ("q" if quic else "", " (QUIC 传输)" if quic else ""))
        # 🛡️ 守护重建换新域名时自动重写域名文件 (原文件可能已被 baseinfo 钩子删除)
        manager.on_domain_change = lambda old_domain, new_domain: cls.write_domain_file(new_domain)
        threading.Thread(target=cls._tunnel_task, args=(manager,), kwargs={"quic": quic},
                         daemon=True, name="kmode-tunnel").start()
        threading.Thread(target=cls._stdin_loop, daemon=True, name="kmode-stdin").start()


# ----------------------------------------------------------------------------
# 0.6.8 argo 动态绑定 shz.al 上报 (docs/API.MD 十): 缺省派生与校验
# - 缺省派生: 上报名 = 节点名 (KNAME) - 端口, 管理密钥 = 最终上报名 + "123" (字面后缀,
#   保证最短合法名也满足 shz.al 平台密钥 >=8 字符约束); 接口可显式指定完整覆盖派生值
# - 上报协议逐字复用 KMODE=2 (report_shzal: c/n/s/e=7d, 409 -> PUT 覆盖)
# - KMODE=1/2 自建隧道 (source="kmode") 不进该体系: 不可绑定、不持久化 (语义冲突防护)
# - 管理密钥不随查询/绑定响应下发 (与 last_error 不含注册凭据同口径)
# ----------------------------------------------------------------------------
_ARGO_BIND_KEY_SUFFIX = "123"


def argo_bind_name(port):
    """缺省派生上报名: 节点名 (KNAME) - 端口"""
    return f"{Config.KNAME}-{port}"


def argo_bind_key(name):
    """缺省派生管理密钥: 基于最终上报名 + 字面后缀 123"""
    return f"{name}{_ARGO_BIND_KEY_SUFFIX}"


def argo_bind_error(port, name=None, key=None):
    """绑定参数校验 (显式与派生两条路径统一): 返回错误文本, 合法返回 None。
    name 缺省时按派生规则补全 (同时要求 KNAME env 本身合法), key 缺省时基于最终 name 派生;
    校验只针对最终生效的 name/key。"""
    if name is None:
        base = Config.KNAME or ""
        if len(base) < 3:
            return f"KNAME 未设置或过短 ({len(base)}<3), 无法派生上报名"
        if not set(base) <= KModeController._SHZAL_NAME_CHARS:
            return "KNAME 含非法字符 (限字母数字及 +_-[]*$=@,;/)"
        name = f"{base}-{port}"
    else:
        name = str(name)
    if key is None:
        key = argo_bind_key(name)
    else:
        key = str(key)
    if len(name) < 3:
        return f"上报名过短 ({len(name)}<3)"
    if not set(name) <= KModeController._SHZAL_NAME_CHARS:
        return "上报名含非法字符 (限字母数字及 +_-[]*$=@,;/)"
    if len(key) < 8:
        return f"管理密钥过短 ({len(key)}<8, shz.al 平台密码约束)"
    return None


# ----------------------------------------------------------------------------
# 请求 / 响应模型
# ----------------------------------------------------------------------------
class ArgoTunnelInfo(BaseModel):
    # 单条临时隧道信息
    tunnel_domain: str = Field(..., description="临时隧道公网域名", examples=["https://lucky-wildflower-1a2b3c4d.trycloudflare.com"])
    port: int = Field(..., description="隧道转发的本地端口", examples=[8000])
    created_at: str = Field(..., description="创建时间 (ISO8601 UTC)", examples=["2026-08-18T10:00:00Z"])
    status: Optional[str] = Field(default=None, description="隧道状态: alive|reconnecting|failed", examples=["alive"])
    last_error: Optional[str] = Field(default=None, description="最近失败原因 (截断 300 字)", examples=["edge failed: ECONNREFUSED"])
    last_error_at: Optional[str] = Field(default=None, description="最近失败时间 (ISO8601 UTC)", examples=["2026-11-09T14:20:00Z"])
    consecutive_failures: Optional[int] = Field(default=None, description="连续失败轮数", examples=[0])
    last_registered_at: Optional[str] = Field(default=None, description="最近成功注册时间 (ISO8601 UTC)", examples=["2026-11-09T14:10:36Z"])
    # 边缘传输: 隧道对象上恒有值 (h2|quic, QUIC 连续失败自动回退 h2), 与 POST 响应同声明保持 additive
    transport: Optional[str] = Field(default=None, description="边缘传输: h2|quic", examples=["h2"])
    # 0.6.8 动态绑定 shz.al 上报 (docs/API.MD 十): 未绑定 null, 绑定后恒可见; 管理密钥不下发
    shz_name: Optional[str] = Field(default=None, description="绑定上报名 (缺省派生 KNAME-端口, 接口可显式指定)", examples=["myname-8000"])
    shz_url: Optional[str] = Field(default=None, description="绑定上报地址 (shz.al 发布页完整 URL)", examples=["https://shz.al/~myname-8000"])


class ArgoTunnelListResponse(SResponse):
    # GET /api/argo 响应
    count: int = Field(..., description="隧道数量", examples=[1])
    tunnels: List[ArgoTunnelInfo] = Field(..., description="临时隧道列表", examples=[[]])


class ArgoTunnelCreateRequest(BaseModel):
    # POST /api/argo 请求体
    port: Optional[int] = Field(default=None, ge=1, le=65535, description="隧道转发端口, 缺省使用 agent 自身监听端口", examples=[8000])
    duplicate: bool = Field(default=False, description="是否允许同一端口重复建隧道 (默认 false)", examples=[False])
    quic: bool = Field(default=False, description="该隧道边缘传输是否走 QUIC (UDP/7844, 缺省 h2); QUIC 连续建连失败自动回退 h2", examples=[False])
    # 0.6.8 动态绑定 shz.al 上报 (docs/API.MD 十): shz=true 或 shz_name/shz_key 任一非空即创建后绑定;
    # 缺省派生 上报名=KNAME-端口 / 密钥=上报名+"123", 显式指定完整覆盖派生值
    shz: bool = Field(default=False, description="创建后绑定 shz.al 上报 (上报名缺省派生 KNAME-端口)", examples=[False])
    shz_name: Optional[str] = Field(default=None, description="显式指定上报名 (完整覆盖派生值, 不再拼接端口; ≥3 字符)", examples=["myapp"])
    shz_key: Optional[str] = Field(default=None, description="显式指定管理密钥 (完整覆盖派生值; ≥8 字符, 不随查询接口下发)")


class ArgoTunnelCreateResponse(BaseModel):
    # POST /api/argo 响应 (创建失败时 tunnel_domain / created_at 缺省, 附 message)
    status: str = Field(..., description='"ok" 或 "error"', examples=["ok"])
    created: bool = Field(..., description="隧道创建结果", examples=[True])
    tunnel_domain: Optional[str] = Field(default=None, description="临时隧道公网域名", examples=["https://lucky-wildflower-1a2b3c4d.trycloudflare.com"])
    port: int = Field(..., description="本次请求的转发端口", examples=[8000])
    created_at: Optional[str] = Field(default=None, description="创建时间 (ISO8601 UTC)", examples=["2026-08-18T10:00:00Z"])
    transport: Optional[str] = Field(default=None, description="边缘传输: h2|quic")
    tunnel_status: Optional[str] = Field(default=None, description="隧道状态: alive|reconnecting|failed", examples=["alive"])
    last_error: Optional[str] = Field(default=None, description="最近失败原因")
    last_error_at: Optional[str] = Field(default=None, description="最近失败时间")
    consecutive_failures: Optional[int] = Field(default=None, description="连续失败轮数", examples=[0])
    # 0.6.8 动态绑定 shz.al 上报: 未绑定时两字段缺省 (response_model_exclude_none 丢弃)
    shz_name: Optional[str] = Field(default=None, description="绑定上报名 (仅绑定后返回)", examples=["myname-8000"])
    shz_url: Optional[str] = Field(default=None, description="绑定上报地址 (仅绑定后返回)", examples=["https://shz.al/~myname-8000"])
    message: Optional[str] = Field(default=None, description="失败原因", examples=["tunnel already exists on port 8000, set duplicate=true to force creation"])


class ArgoBindRequest(BaseModel):
    # POST/DELETE /api/argo/bind 请求体 (0.6.8 动态绑定, docs/API.MD 十)
    port: int = Field(..., ge=1, le=65535, description="目标隧道转发端口", examples=[8000])
    tunnel_domain: Optional[str] = Field(default=None, description="同端口多隧道时用于精确定位", examples=["https://lucky-wildflower-1a2b3c4d.trycloudflare.com"])
    shz_name: Optional[str] = Field(default=None, description="显式指定上报名 (完整覆盖派生值 KNAME-端口; ≥3 字符)", examples=["myapp"])
    shz_key: Optional[str] = Field(default=None, description="显式指定管理密钥 (完整覆盖派生值 上报名+\"123\"; ≥8 字符, 不随查询接口下发)")


class ArgoBindResponse(BaseModel):
    # POST/DELETE /api/argo/bind 响应 (失败时 shz 字段缺省, 附 message)
    status: str = Field(..., description='"ok" 或 "error"', examples=["ok"])
    bound: bool = Field(..., description="绑定结果 (true=已绑定, false=已解绑或失败)", examples=[True])
    port: int = Field(..., description="本次请求的端口", examples=[8000])
    tunnel_domain: Optional[str] = Field(default=None, description="目标隧道公网域名", examples=["https://lucky-wildflower-1a2b3c4d.trycloudflare.com"])
    shz_name: Optional[str] = Field(default=None, description="绑定上报名 (解绑后为空)", examples=["myname-8000"])
    shz_url: Optional[str] = Field(default=None, description="绑定上报地址 (解绑后为空)", examples=["https://shz.al/~myname-8000"])
    message: Optional[str] = Field(default=None, description="失败原因", examples=["no tunnel found on port 8000"])


class ArgoTunnelDeleteRequest(BaseModel):
    # DELETE /api/argo 请求体
    port: int = Field(..., ge=1, le=65535, description="要删除的隧道转发端口", examples=[8000])
    tunnel_domain: Optional[str] = Field(default=None, description="同端口多隧道时用于精确定位", examples=["https://lucky-wildflower-1a2b3c4d.trycloudflare.com"])


class ArgoTunnelDeleteResponse(BaseModel):
    # DELETE /api/argo 响应 (失败时 tunnels 缺省, 附 message)
    status: str = Field(..., description='"ok" 或 "error"', examples=["ok"])
    deleted: int = Field(..., description="实际删除的隧道数量 (成功时 >=1)", examples=[1])
    port: int = Field(..., description="本次请求的端口", examples=[8000])
    tunnels: Optional[List[ArgoTunnelInfo]] = Field(default=None, description="已删除隧道的明细", examples=[[]])
    message: Optional[str] = Field(default=None, description="失败原因", examples=["no tunnel found on port 8000"])


class HubRegisterRequest(BaseModel):
    # POST /api/hub 请求体 (0.6.6 续批, docs/API.MD 端点 12.10 动态注册)
    hub: str = Field(..., description="kisama-hub 基址 (http/https 前缀)", examples=["https://hub.example.com"])
    kname: str = Field(..., description="注册名 (单个 hub 内唯一, 规则见 12.4)", examples=["myhost"])
    ports: Optional[List[int]] = Field(default=None, description="端口反代白名单 (注册项成立即自动并入; 缺省空=不改白名单)", examples=[[7788]])
    group: Optional[str] = Field(default=None, description="节点分组 (可选, 0.6.10 起; TrimSpace+小写后限小写字母/数字/连字符 1-63, 空=根组; 非法 422 invalid_group)", examples=["edge1"])


class HubDeleteRequest(BaseModel):
    # DELETE /api/hub 请求体
    kname: str = Field(..., description="要注销的注册名", examples=["myhost"])


# ============================================================================
# 🔄 应用生命周期管理 (lifespan)
# ============================================================================

@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    应用启动/关闭时的生命周期管理
    ✅ 确保管理器在路由处理前初始化并挂载到 app.state
    """
    # 🚀 启动时: 校验配置并初始化加密管理器
    Logger.debug("🔧 初始化管理器...")
    Config.validate()
    init_crypto()
    
    app.state.file_manager = FileManager(
        root=Config.FILE_ROOT,
        max_upload=Config.MAX_UPLOAD_SIZE,
        chunk_size=int(os.getenv("CHUNK_THRESHOLD", "20971520")),
        audit=Config.FILE_AUDIT_LOG
    )
    
    app.state.task_manager = TaskManager(
        timeout=Config.TASK_TIMEOUT,
        check_interval=Config.CRON_CHECK_INTERVAL
    )

    # 💾 任务持久化恢复 (0.5.7, docs/API.MD 7.1): 离线自治
    # - 恢复出的定时任务非空则启动既有调度循环
    # - 恢复出的启动任务在后台执行一次 (不阻塞 HTTP 就绪); 后续 POST 按
    #   "新表出现新身份才执行整表" 语义决定是否触发 (docs/API.MD 7.1.5)
    _tm = app.state.task_manager
    if Config.crontasks and not Config.cronloop:
        _tm.start_cron_loop()
    if Config.onetasks:
        async def _run_restored_onetime():
            try:
                await asyncio.to_thread(_tm.run_onetime_tasks)
            except Exception as exc:
                Logger.error(f"[TaskStore] ❌ 启动任务恢复执行异常 (不影响服务): {exc}")
        asyncio.create_task(_run_restored_onetime())
    
    app.state.temp_key_manager = TempKeyManager()
    # 🔐 凭证生命周期: tempkey 过期 → 轮换 SESSION_KEY 与控制端 Noise 密钥对
    app.state.temp_key_manager.on_expired = Config.rotate_operational_secrets

    # 0.6.8: 注入 TaskStore 引用 — argo 动态绑定集合落盘 data.argobinds (未启用 KSTORE 时仅内存)
    app.state.argo_tunnel_manager = ArgoTunnelManager(
        store=getattr(app.state.task_manager, "store", None))

    # 📡 本地端口反代共享回环会话 (0.6.7, docs/API.MD 11.2): auto_decompress=False 字节保真
    app.state.loopback_session = aiohttp.ClientSession(auto_decompress=False)

    # KMODE=1: 隧道 + 域名文件 + stdin 监听; KMODE=2: 隧道 + shz.al 静默上报 (docs/API.MD 第九节)
    # KMODE=2 但 KNAME 缺失/非法时退化为普通启动 (等同 KMODE=0)
    if Config.KMODE == "1" or (Config.KMODE == "2" and KModeController.kname_valid()):
        KModeController.activate(app.state.argo_tunnel_manager)

    # KMODE=3: kisama-hub 出站隧道 (docs/API.MD 十二); KHUB/KNAME 缺失或非法时
    # 告警并保持普通启动 (本地服务照常, 静态注册不建立)。
    # 0.6.6 续批: 引入 HubTunnelRegistrar 注册表 — KMODE=3 静态项 (source=startup) 与
    # 动态注册项 (source=dynamic, 持久化于 kstore data.hubregs) 共存, GET/POST/DELETE /api/hub 管理
    app.state.hub_registrar = HubTunnelRegistrar()
    if Config.KMODE == "3":
        name_err = hub_kname_error(Config.KNAME)
        if not Config.KHUB:
            Logger.warning("[KMODE3] ⚠️ KHUB 未设置, KMODE=3 未生效 (本地服务照常)")
        elif name_err:
            Logger.warning("[KMODE3] ⚠️ %s, KMODE=3 未生效 (本地服务照常)" % name_err)
        else:
            ports = list(Config.KHUB_PORTS) if Config.KHUB_PORTS else []
            if not ports:
                Logger.info("[KMODE3] 💡 KHUB_PORTS 未配置, 端口反代已禁用 (仅中继 /api 与终端)")
            snap, err_code, err_msg = app.state.hub_registrar.register(
                Config.KHUB, Config.KNAME, ports=ports, source="startup", wait_timeout=0,
                group=Config.KHUB_GROUP)
            if err_code:
                Logger.warning("[KMODE3] ⚠️ 静态注册失败 (%s: %s), KMODE=3 未生效" % (err_code, err_msg))
            else:
                # 兼容字段: GET /api/hub 的 tunnel 指向静态实例 (0.6.6 消费方语义)
                app.state.hub_tunnel_manager = app.state.hub_registrar.get(Config.KNAME)

    # 启动任务子类型恢复: kstore data.hubregs 的动态注册项自动重建 (KSTORE 启用时;
    # 静态项 kname 冲突时跳过恢复项并告警; 启动时不等待连接, 失败项按退避自治重连)
    _hubreg_items = []
    _tm_hubreg = getattr(app.state, "task_manager", None)
    if _tm_hubreg is not None and getattr(_tm_hubreg, "store", None) is not None:
        try:
            _hubreg_items = _tm_hubreg.store.get_hubregs()
        except Exception as _exc:
            Logger.debug(f"[KMODE3] hub 注册任务恢复读取失败: {_exc}", 11)
    for _reg in _hubreg_items:
        try:
            _snap, _code, _msg = app.state.hub_registrar.register(
                _reg["hub"], _reg["kname"], ports=_reg.get("ports") or [], source="dynamic", wait_timeout=0,
                group=_reg.get("group") or "")
            if _code:
                Logger.warning(f"[KMODE3] ⚠️ 恢复注册项 {_reg['kname']} 失败 ({_code}: {_msg}), 该项不注册 (kstore 条目保留)")
            else:
                Logger.info(f"[KMODE3] ✅ 已恢复动态注册项: {_reg['kname']} → {_reg['hub']}")
        except Exception as _exc:
            Logger.warning(f"[KMODE3] ⚠️ 恢复注册项 {_reg.get('kname')} 异常: {_exc}")

    # 📡 反代运行时白名单恢复 (0.6.7 续批六分组口径, docs/API.MD 11.2.8): kstore data.proxyports
    # → 两组运行时列表; 兼容旧平铺数组形状 (归入本地组)
    _tm_pp = getattr(app.state, "task_manager", None)
    if _tm_pp is not None and getattr(_tm_pp, "store", None) is not None:
        try:
            _pp_data = _tm_pp.store.get_proxyports()
            if isinstance(_pp_data, dict):
                for _grp in (PROXY_GROUP_HUB, PROXY_GROUP_LOCAL):
                    _items = _pp_data.get(_grp) or []
                    if _items:
                        proxy_set_runtime_ports(_grp, _items)
                _hub_n, _local_n = len(_pp_data.get("hub") or []), len(_pp_data.get("local") or [])
                Logger.info(f"[ProxyRoute] 💡 已恢复反代运行时白名单: HUB 组 {_hub_n} 个, 本地组 {_local_n} 个")
            elif isinstance(_pp_data, (list, tuple)) and _pp_data:
                # 旧平铺数组 (0.6.7 未发布期形状) → 归入本地组
                proxy_set_runtime_ports(PROXY_GROUP_LOCAL, _pp_data)
                Logger.info(f"[ProxyRoute] 💡 已恢复反代运行时白名单 (旧形状归入本地组): {len(_pp_data)} 个端口")
        except Exception as _exc:
            Logger.debug(f"[ProxyRoute] 反代白名单恢复读取失败: {_exc}", 11)

    # 📡 argo shz.al 绑定恢复 (0.6.8, docs/API.MD 十/7.1): kstore data.argobinds →
    # 逐条新建隧道 (source="restore") 并按持久化名称绑定上报 — 上报地址分毫不差;
    # KMODE=1/2 自建隧道不进该体系 (语义冲突防护), 端口被占用/创建失败仅告警、kstore 条目保留
    _tm_ab = getattr(app.state, "task_manager", None)
    _argo_ab = getattr(app.state, "argo_tunnel_manager", None)
    _store_ab = getattr(_tm_ab, "store", None) if _tm_ab is not None else None
    if _argo_ab is not None and _store_ab is not None:
        try:
            _bind_items = _store_ab.get_argobinds()
        except Exception as _exc:
            _bind_items = []
            Logger.debug(f"[ArgoBind] 绑定恢复读取失败: {_exc}", 11)
        for _bind in _bind_items:
            _bport, _bname = _bind["port"], _bind["name"]
            # key=None 时 bind_tunnel 按最终 name 重算派生密钥 (name+"123", 与持久化值一致),
            # 保持派生条目不以显式 key 回写 (仅显式指定时持久化的口径)
            _bkey = _bind.get("key")
            try:
                _argo_ab.create_tunnel(_bport, silent=True, source="restore")
                _argo_ab.bind_tunnel(_bport, shz_name=_bname, shz_key=_bkey)
                Logger.info(f"[ArgoBind] ✅ 已恢复绑定: {_bname} (port {_bport})")
            except ArgoTunnelError as _exc:
                Logger.warning(f"[ArgoBind] ⚠️ 恢复绑定 {_bname} (port {_bport}) 失败 ({_exc.message}), 条目保留")
            except Exception as _exc:
                Logger.warning(f"[ArgoBind] ⚠️ 恢复绑定 {_bname} (port {_bport}) 异常: {_exc}")

    if Config.DEBUG:
        Logger.debug(f"✅ 管理器已挂载到 app.state")
        Logger.debug(f"   • file_manager: {app.state.file_manager}")
        Logger.debug(f"   • task_manager: {app.state.task_manager}")
    
    
    yield  # 🔑 关键: 应用在此处运行
    
    # 🛑 关闭时: 清理资源 (可选)
    if Config.DEBUG:
        Logger.debug("🛑 应用关闭，清理资源...")
    
    # 示例: 停止定时任务循环
    if hasattr(app.state, 'task_manager'):
        try:
            app.state.task_manager.stop_cron_loop()
        except:
            pass  # 忽略清理错误

    # 🌐 关闭时: 停止全部临时隧道, 释放云边连接
    if hasattr(app.state, 'argo_tunnel_manager'):
        try:
            app.state.argo_tunnel_manager.stop_all()
        except Exception:
            pass  # 忽略清理错误

    # 🌐 关闭时: 停止全部 kisama-hub 注册隧道 (静态项 + 动态项)
    if hasattr(app.state, 'hub_registrar'):
        try:
            app.state.hub_registrar.stop_all()
        except Exception:
            pass  # 忽略清理错误

    # 📡 关闭时: 释放本地端口反代回环会话
    if hasattr(app.state, 'loopback_session'):
        try:
            await app.state.loopback_session.close()
        except Exception:
            pass  # 忽略清理错误

# ============================================================================
# 📊 业务路由: 状态接口等
# ============================================================================
app = FastAPI(
    title="Proxy Agent API",
    description="单文件部署版 - 支持签名认证与响应加密",
    version=Config.AGENT_VERSION,
    docs_url="/docs" if Config.DEBUG else None,
    redoc_url=None,
    lifespan=lifespan  # 🔧 添加这行!
)
from fastapi.middleware.cors import CORSMiddleware


class _McpBypassCORSMiddleware(CORSMiddleware):
    """MCP 路径 (/mcp, /api/mcp) 绕过全局宽松 CORS: 预检与响应头由
    AuthEncryptMiddleware 按 docs/API.MD 14.1 的 MCP 专用口径统一输出
    (204 + 精确四头, 不覆盖为全局 Allow-Methods/Expose-Headers)。"""

    async def __call__(self, scope, receive, send):
        if scope.get("type") == "http" and scope.get("path") in ("/mcp", "/api/mcp"):
            await self.app(scope, receive, send)
            return
        await super().__call__(scope, receive, send)


# 🔐 认证中间件先 add → 内层; CORS 后 add → 最外层 (0.6.7 续批五): 401/400 等错误响应
# 也统一盖 CORS 头 —— 此前 AuthEncrypt 最外层短路, 错误响应无 ACAO, 浏览器只见 Failed
# to fetch、错误详情不可读。安全口径: CORS 仅是浏览器展示层策略, 不是认证边界 —— agent
# 认证为每请求 ECDSA 签名头 (无 cookie 类环境凭据, 未启用 allow_credentials), 未认证方在
# 浏览器外本就能直接构造请求取得同样的错误体, 错误文案不含密钥材料; 带预检特征 (Origin+
# Access-Control-Request-Method) 的 OPTIONS 由本层本地应答, 普通 OPTIONS 仍穿透反代路由
# (20.4 差异记录的 py 语义与场景 11l 不变)。MCP 路径由 _McpBypassCORSMiddleware 直通,
# 其严格预检与响应头由 AuthEncryptMiddleware 单独负责。
app.add_middleware(AuthEncryptMiddleware)
app.add_middleware(
    _McpBypassCORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["x-encrypted"],
)

# ============================================================================
# 🌐 Argo 临时隧道模块: RESTful 路由
# ============================================================================

@app.get("/api/argo", response_model=ArgoTunnelListResponse)
async def list_argo_tunnels(request: Request):
    # 查询当前已创建的 Cloudflare 临时隧道列表 (隧道域名 / 转发端口 / 创建时间)
    manager = request.app.state.argo_tunnel_manager
    tunnels = manager.list_tunnels()
    return {"status": "ok", "count": len(tunnels), "tunnels": tunnels}


@app.post("/api/argo", response_model=ArgoTunnelCreateResponse, response_model_exclude_none=True)
async def create_argo_tunnel(
    request: Request,
    payload: ArgoTunnelCreateRequest = Body(...),
):
    # 创建 Cloudflare 临时隧道 (trycloudflare Quick Tunnel)
    # - port 缺省时使用 agent 自身监听端口 (KPORT / PORT / SERVER_PORT, 默认 8000)
    # - 默认同一端口只允许一条隧道 (409); duplicate=true 时强制创建
    # - 创建失败 (cloudflared 注册 / 网络异常) 返回 500
    # - 0.6.8: shz/shz_name/shz_key 触发创建后绑定 shz.al 上报 (docs/API.MD 十)
    manager = request.app.state.argo_tunnel_manager
    port = payload.port if payload.port is not None else Config.PORT
    try:
        return manager.create_tunnel(port, duplicate=payload.duplicate, quic=payload.quic,
                                     shz=payload.shz, shz_name=payload.shz_name, shz_key=payload.shz_key)
    except ArgoTunnelError as exc:
        return JSONResponse(
            status_code=exc.status_code,
            content={"status": "error", "created": False, "port": port, "message": exc.message},
        )


@app.delete("/api/argo", response_model=ArgoTunnelDeleteResponse, response_model_exclude_none=True)
async def delete_argo_tunnel(
    request: Request,
    payload: ArgoTunnelDeleteRequest = Body(...),
):
    # 删除指定端口的临时隧道
    # - 端口无隧道 -> 404; 同端口多隧道未指定域名 -> 409; 指定域名无匹配 -> 404
    # - 0.6.8: 被删除隧道若带 shz.al 绑定, 自动清持久化并后台删除远端记录
    manager = request.app.state.argo_tunnel_manager
    try:
        return manager.delete_tunnel(payload.port, tunnel_domain=payload.tunnel_domain)
    except ArgoTunnelError as exc:
        return JSONResponse(
            status_code=exc.status_code,
            content={"status": "error", "deleted": 0, "port": payload.port, "message": exc.message},
        )


@app.post("/api/argo/bind", response_model=ArgoBindResponse, response_model_exclude_none=True)
async def bind_argo_tunnel(
    request: Request,
    payload: ArgoBindRequest = Body(...),
):
    # 0.6.8: 给已启动隧道绑定 shz.al 上报 (docs/API.MD 十)
    # - 上报名/管理密钥缺省派生 (KNAME-端口 / 上报名+"123"), shz_name/shz_key 显式覆盖
    # - 端口无隧道/无匹配 -> 404; 同端口多隧道未指定 -> 409; KMODE 自建隧道/端口已被绑定 -> 409
    # - KMODE=1/2 自建隧道不可绑定 (语义冲突防护); 绑定信息经 GET /api/argo 可查
    manager = request.app.state.argo_tunnel_manager
    try:
        return manager.bind_tunnel(payload.port, tunnel_domain=payload.tunnel_domain,
                                   shz_name=payload.shz_name, shz_key=payload.shz_key)
    except ArgoTunnelError as exc:
        return JSONResponse(
            status_code=exc.status_code,
            content={"status": "error", "bound": False, "port": payload.port, "message": exc.message},
        )


@app.delete("/api/argo/bind", response_model=ArgoBindResponse, response_model_exclude_none=True)
async def unbind_argo_tunnel(
    request: Request,
    payload: ArgoBindRequest = Body(...),
):
    # 0.6.8: 解绑指定隧道的 shz.al 上报 — 保留隧道, 清持久化条目, 远端记录后台删除
    # - 定位语义与 DELETE /api/argo 一致 (404/409); 目标隧道无绑定 -> 404
    manager = request.app.state.argo_tunnel_manager
    try:
        return manager.unbind_tunnel(payload.port, tunnel_domain=payload.tunnel_domain)
    except ArgoTunnelError as exc:
        return JSONResponse(
            status_code=exc.status_code,
            content={"status": "error", "bound": False, "port": payload.port, "message": exc.message},
        )


def _persist_hubregs(state) -> bool:
    """把注册表当前状态落盘到 kstore data.hubregs (KSTORE 未启用时返回 False, 注册仅内存)"""
    tm = getattr(state, "task_manager", None)
    store = getattr(tm, "store", None) if tm is not None else None
    if store is None:
        return False
    registrar = getattr(state, "hub_registrar", None)
    items = registrar.list() if registrar is not None else []
    return store.save_hubregs([
        {"hub": i["hub"], "kname": i["kname"], "ports": i.get("ports") or [],
         "group": (i.get("group") or "").strip().lower()} for i in items
    ])


@app.get("/api/hub")
async def get_hub_status(request: Request):
    # KMODE=3 / 动态注册的 kisama-hub 隧道状态 (docs/API.MD 十二 12.8/12.10)。
    # additive 兼容: tunnel = KMODE=3 静态实例快照 (无则 null); registrations = 注册表全量列表。
    # 该端点走验签 (非白名单)。
    registrar = getattr(request.app.state, "hub_registrar", None)
    static_mgr = getattr(request.app.state, "hub_tunnel_manager", None)
    registrations = registrar.list() if registrar is not None else []
    if registrar is None and static_mgr is None:
        return {"status": "ok", "enabled": False, "message": "无 hub 注册 (KMODE=3 或 POST /api/hub 动态注册)"}
    return {
        "status": "ok",
        "enabled": bool(registrations),
        "tunnel": static_mgr.snapshot() if static_mgr is not None else None,
        "registrations": registrations,
    }


@app.post("/api/hub")
async def register_hub(request: Request, payload: HubRegisterRequest = Body(...)):
    # 动态注册到 kisama-hub (docs/API.MD 端点 12.10): 同步等待注册结果 (15s), 永久性错误
    # (invalid_name/name_taken/full) 不保留注册项, 网络类失败保留并继续退避 (500, 后查 GET)。
    # 注册成功立即落盘 kstore data.hubregs (KSTORE 启用时), 重启自动恢复; 未启用 persisted=false。
    registrar = getattr(request.app.state, "hub_registrar", None)
    if registrar is None:
        return JSONResponse(status_code=500, content={"status": "error", "persisted": False, "message": "hub registrar 未初始化"})
    hub_url = normalize_hub_url(payload.hub)
    if not hub_url.lower().startswith(("http://", "https://")):
        return JSONResponse(status_code=422, content={"status": "error", "code": "invalid_hub", "message": "hub 必须以 http:// 或 https:// 开头"})
    grp_err = hub_group_error(payload.group)
    if grp_err:
        return JSONResponse(status_code=422, content={"status": "error", "code": "invalid_group", "message": grp_err})
    snap, code, msg = registrar.register(hub_url, payload.kname, ports=payload.ports or [],
                                         source="dynamic", wait_timeout=15.0,
                                         group=(payload.group or "").strip().lower())
    if code is None or code == "unreachable":
        # 注册端口并入 HUB 组运行时白名单 (0.6.7 续批六分组口径, docs/API.MD 12.9/11.2.8): 注册项
        # 成立 (含退避中) 即生效, 永久拒绝 (invalid_name/name_taken/full) 不并入; DELETE
        # /api/proxy/config?scope=hub 可整体收回, hubregs 恢复路径不重新并入 (与管理动作一致)
        if payload.ports:
            proxy_merge_runtime_ports("hub", payload.ports)
            _persist_proxyports(request.app.state)
    if code is None:
        persisted = _persist_hubregs(request.app.state)
        return {"status": "ok", "persisted": persisted, "registration": snap}
    if code == "unreachable":
        # 网络类失败: 注册项保留继续退避 (意图落盘), 状态后查 GET /api/hub
        persisted = _persist_hubregs(request.app.state)
        return JSONResponse(status_code=500, content={"status": "error", "persisted": persisted,
                                                      "code": code, "message": msg, "registration": snap})
    http_code = 409 if code in ("name_taken", "full") else 422
    return JSONResponse(status_code=http_code, content={"status": "error", "persisted": False,
                                                        "code": code, "message": msg, "registration": snap})


@app.delete("/api/hub")
async def unregister_hub(request: Request, payload: HubDeleteRequest = Body(...)):
    # 注销一条注册 (stop 隧道 + 移出注册表 + 落盘同步删除); 未注册 → 404
    registrar = getattr(request.app.state, "hub_registrar", None)
    if registrar is None:
        return JSONResponse(status_code=404, content={"status": "error", "message": "无 hub 注册"})
    snap = registrar.unregister(payload.kname)
    if snap is None:
        return JSONResponse(status_code=404, content={"status": "error", "message": f"KNAME {payload.kname} 未注册"})
    persisted = _persist_hubregs(request.app.state)
    return {"status": "ok", "persisted": persisted, "removed": snap}


# ============================================================================
# 📡 本地端口反代路由 (0.6.7, docs/API.MD 11.2): 不注册 hub 时, 控制端经 agent 自身
# 路由访问本机端口 HTTP 服务。语义与 hub /{KNAME}/{PORT}/* 对齐: KHUB_PORTS 白名单
# (缺省空=禁用, 拒绝不发起连接无扫描侧信道)、缓冲全量、KISAMA_HUB_MAX_BODY 双向限制;
# 回环转发核心与 hub req 帧共用 loopback_relay_request (一份实现两处消费)。
# ============================================================================
_PROXY_STRIPPED_AUTH_HEADERS = (
    # agent 认证头不透传给上游服务 (防密钥材料泄漏); hub 路径无此风险 (帧内无认证头)
    "x-nonce", "x-timestamp", "x-auth-token", "x-aes-encrypted",
    "x-encrypted", "x-agent-version",
)
_PROXY_METHODS = ["GET", "POST", "PUT", "DELETE", "PATCH", "HEAD", "OPTIONS"]

# 📡 运行时白名单 (0.6.7 续批六分组口径, docs/API.MD 11.2.2/11.2.8): 两组独立管理 ——
# HUB 组 (env KHUB_PORTS ∪ hub 运行时) 只约束 hub 链路端口反代 (/{KNAME}/{PORT}/*, 0.6.6);
# 本地组 (env KPROXY_PORTS ∪ 本地运行时) 只约束本地路由 /api/proxy/{port} 与 /api/proxyws/{port}。
# 运行时列表经 POST /api/proxy/config (scope 区分组, 整体覆盖) 设置, KSTORE data.proxyports
# 持久化重启恢复; env 为部署者意愿下限, 运行时列表只增; 收紧用 DELETE 回落 env。
# POST /api/hub 注册端口并入 HUB 组 (19.9)。修订 0.6.7 续批二"单一白名单口径" (Owner 拍板 2026-11-20)。
PROXY_GROUP_HUB = "hub"
PROXY_GROUP_LOCAL = "local"
_PROXY_RUNTIME_PORTS_LOCK = threading.Lock()
_PROXY_RUNTIME_PORTS = {PROXY_GROUP_HUB: set(), PROXY_GROUP_LOCAL: set()}


def _proxy_env_ports(group):
    """组 env 下限: HUB 组取 KHUB_PORTS, 本地组取 KPROXY_PORTS (未知组视为空)"""
    return {"hub": Config.KHUB_PORTS, "local": Config.KPROXY_PORTS}.get(group, ())


def proxy_effective_ports(group) -> list:
    """组聚合端口白名单 (group: "hub"/"local"): 组 env 下限 ∪ 组运行时列表, 排序去重
    (拒绝时不发起连接, 无扫描侧信道)"""
    with _PROXY_RUNTIME_PORTS_LOCK:
        return sorted(set(_proxy_env_ports(group)) | _PROXY_RUNTIME_PORTS.get(group, set()))


def _clean_port_list(ports) -> set:
    """端口列表清洗: 数字/数字字符串 → 1-65535 去重集合, 其余静默丢弃 (bool 排除)"""
    cleaned = set()
    for p in (ports or []):
        if isinstance(p, bool):
            continue
        try:
            v = int(p)
        except (TypeError, ValueError):
            continue
        if 1 <= v <= 65535:
            cleaned.add(v)
    return cleaned


def proxy_set_runtime_ports(group, ports) -> None:
    """整体覆盖组运行时白名单 (POST /api/proxy/config, scope 选组); 非法/越界条目静默过滤"""
    cleaned = _clean_port_list(ports)
    with _PROXY_RUNTIME_PORTS_LOCK:
        _PROXY_RUNTIME_PORTS.setdefault(group, set())
        _PROXY_RUNTIME_PORTS[group].clear()
        _PROXY_RUNTIME_PORTS[group].update(cleaned)


def proxy_merge_runtime_ports(group, ports) -> None:
    """并入组运行时白名单 (POST /api/hub 注册端口并入 HUB 组, docs/API.MD 12.9/11.2.8):
    同组只增不覆盖, 同规则静默过滤"""
    cleaned = _clean_port_list(ports)
    if not cleaned:
        return
    with _PROXY_RUNTIME_PORTS_LOCK:
        _PROXY_RUNTIME_PORTS.setdefault(group, set()).update(cleaned)


def _persist_proxyports(state) -> bool:
    """把两组运行时白名单落盘到 kstore data.proxyports (KSTORE 未启用时返回 False, 仅内存)"""
    tm = getattr(state, "task_manager", None)
    store = getattr(tm, "store", None) if tm is not None else None
    if store is None:
        return False
    return store.save_proxyports({"hub": proxy_runtime_ports("hub"),
                                  "local": proxy_runtime_ports("local")})


def proxy_runtime_ports(group) -> list:
    """组运行时列表快照 (排序; 不含 env 部分)"""
    with _PROXY_RUNTIME_PORTS_LOCK:
        return sorted(_PROXY_RUNTIME_PORTS.get(group, set()))


def _proxy_error_response(exc):
    # 错误映射与 hub relay.go 对齐: 403 port_not_allowed / 413 body_too_large / 502 其余
    http_code = {"port_not_allowed": 403, "body_too_large": 413}.get(exc.code, 502)
    return JSONResponse(status_code=http_code,
                        content={"status": "error", "code": exc.code, "message": exc.message})


@app.get("/api/proxy/config")
async def get_proxy_config(request: Request):
    # 反代白名单配置查询 (验签, docs/API.MD 11.2.8, 0.6.7 续批六分组口径): HUB 组/本地组
    # 各自 env/运行时/聚合三视图 (HUB 组 env=KHUB_PORTS, 本地组 env=KPROXY_PORTS)。
    # 路由注册在 /api/proxy/{port} 之前 (FastAPI 顺序匹配, 避免 "config" 被当作端口段);
    # /api/proxy/config 不走中间件 bypass (管理端点必须验签)
    tm = getattr(request.app.state, "task_manager", None)
    store = getattr(tm, "store", None) if tm is not None else None
    kstore_enabled = bool(store is not None and getattr(store, "enabled", False)
                          and not getattr(store, "locked", False))
    return {
        "status": "ok",
        "hub": {"env_ports": sorted(set(Config.KHUB_PORTS)),
                "runtime_ports": proxy_runtime_ports("hub"),
                "effective_ports": proxy_effective_ports("hub")},
        "local": {"env_ports": sorted(set(Config.KPROXY_PORTS)),
                  "runtime_ports": proxy_runtime_ports("local"),
                  "effective_ports": proxy_effective_ports("local")},
        "kstore_enabled": kstore_enabled,
    }


@app.post("/api/proxy/config")
async def set_proxy_config(request: Request, payload: dict = Body(...)):
    # 整体覆盖组运行时白名单 (幂等, 非法/越界条目静默过滤); scope 选组 ("local"|"hub",
    # 缺省 local); KSTORE 启用时落盘 data.proxyports (重启恢复), 未启用 persisted:false 仅内存
    if not isinstance(payload, dict):
        return JSONResponse(status_code=422, content={"status": "error", "code": "invalid_ports",
                                                      "message": "ports 必须为端口数组, 如 {\"ports\":[7788,9090]}"})
    ports = payload.get("ports")
    scope = payload.get("scope", PROXY_GROUP_LOCAL)
    if scope not in (PROXY_GROUP_HUB, PROXY_GROUP_LOCAL):
        return JSONResponse(status_code=422, content={"status": "error", "code": "invalid_scope",
                                                      "message": "scope 必须为 \"local\" 或 \"hub\""})
    if not isinstance(ports, list):
        return JSONResponse(status_code=422, content={"status": "error", "code": "invalid_ports",
                                                      "message": "ports 必须为端口数组, 如 {\"ports\":[7788,9090]}"})
    proxy_set_runtime_ports(scope, ports)
    persisted = _persist_proxyports(request.app.state)
    return {"status": "ok", "persisted": persisted, "scope": scope,
            "runtime_ports": proxy_runtime_ports(scope), "effective_ports": proxy_effective_ports(scope)}


@app.delete("/api/proxy/config")
async def clear_proxy_config(request: Request, scope: str = ""):
    # 清空组运行时白名单回落 env (env 部分仍生效): 无 scope 清两组, ?scope=hub|local 只清一组;
    # 落盘同步清空
    if scope and scope not in (PROXY_GROUP_HUB, PROXY_GROUP_LOCAL):
        return JSONResponse(status_code=422, content={"status": "error", "code": "invalid_scope",
                                                      "message": "scope 必须为 \"local\" 或 \"hub\""})
    cleared = [scope] if scope else [PROXY_GROUP_HUB, PROXY_GROUP_LOCAL]
    for grp in cleared:
        proxy_set_runtime_ports(grp, [])
    persisted = _persist_proxyports(request.app.state)
    return {"status": "ok", "persisted": persisted,
            "scope": scope or "all",
            "hub": {"runtime_ports": proxy_runtime_ports("hub"),
                    "effective_ports": proxy_effective_ports("hub")},
            "local": {"runtime_ports": proxy_runtime_ports("local"),
                      "effective_ports": proxy_effective_ports("local")}}


@app.api_route("/api/proxy/{port}", methods=_PROXY_METHODS)
@app.api_route("/api/proxy/{port}/{rest:path}", methods=_PROXY_METHODS)
async def proxy_port_relay(request: Request, port: str, rest: str = ""):
    # /api/proxy/{port}/{rest} → http://127.0.0.1:{port}/{rest}
    # 全程走验签中间件 (OPTIONS/HEAD 沿用既有放行惯例), 响应在中间件豁免加密。
    try:
        port_num = int(port)
        if not 1 <= port_num <= 65535:
            raise ValueError(port)
    except ValueError:
        return JSONResponse(status_code=404, content={"status": "error", "code": "invalid_port",
                                                      "message": "端口必须为 1-65535 的整数: %r" % port})
    body = await request.body()
    headers = dict(request.headers)
    for _h in _PROXY_STRIPPED_AUTH_HEADERS:
        headers.pop(_h, None)
    client_ip = request.client.host if request.client else None
    session = getattr(request.app.state, "loopback_session", None)
    if session is None or session.closed:
        # 惰性兜底 (常规由 lifespan 创建): auto_decompress=False 字节保真, 同共享核心语义
        session = aiohttp.ClientSession(auto_decompress=False)
        request.app.state.loopback_session = session
    try:
        # 流式转发原语 (0.6.7): 响应边收边回传, 响应体不受 KISAMA_HUB_MAX_BODY 限制 (SSE/大文件);
        # 白名单/请求体超限错误在响应头发出前抛出, 可回 JSON 错误体
        status, resp_headers, resp = await loopback_relay_stream(
            session, port=port_num, whitelist=proxy_effective_ports("local"), method=request.method,
            path="/" + rest,
            query=request.scope.get("query_string", b"").decode("ascii", "replace"),
            headers=headers, body=body,
            relay_timeout=max(5.0, float(Config.KISAMA_HUB_RELAY_TIMEOUT)),
            max_body=max(1, int(Config.KISAMA_HUB_MAX_BODY)),
            forwarded_for=client_ip)
    except LoopbackRelayError as exc:
        return _proxy_error_response(exc)
    out_headers = {k: v for k, v in resp_headers.items()
                   if str(k).lower() not in _HUB_HOP_HEADERS
                   and str(k).lower() != "content-length"}

    async def _relay_iter():
        try:
            # iter_any(): 逐 chunk 原样透传 (resp.content 直接 async-for 是按行 readline,
            # 无换行大响应会触发 LineTooLong; readany 语义才是字节保真流式)
            async for chunk in resp.content.iter_any():
                yield chunk
        finally:
            resp.release()  # 客户端中断/迭代结束时归还连接

    return StreamingResponse(_relay_iter(), status_code=status, headers=out_headers)


def _proxy_ws_dial_headers(scope_headers):
    """WS 回环拨号头 (0.6.7): 剥 hop-by-hop/host 与 sec-websocket-* (防 permessage-deflate
    协商错乱, 对齐 js 端) 与 agent 认证头 (防御纵深); 其余业务头透传上游"""
    out = {}
    for k, v in (scope_headers or []):
        lk = k.decode("latin-1").lower() if isinstance(k, bytes) else str(k).lower()
        if lk in _HUB_HOP_HEADERS or lk.startswith("sec-websocket-") or lk.startswith("x-kisama-hub-"):
            continue
        if lk in _PROXY_STRIPPED_AUTH_HEADERS:
            continue
        val = v.decode("latin-1") if isinstance(v, bytes) else str(v)
        out[k.decode("latin-1") if isinstance(k, bytes) else str(k)] = val
    return out


async def _proxy_ws_pump_client_to_upstream(websocket, upstream):
    """本地反代 WS 泵: 客户端 → 上游 (text/binary 保真; disconnect 返回触发联动关闭)"""
    while True:
        msg = await websocket.receive()
        if msg.get("type") == "websocket.disconnect":
            return
        if msg.get("type") == "websocket.receive":
            if msg.get("text") is not None:
                await upstream.send_str(msg["text"])
            else:
                await upstream.send_bytes(msg.get("bytes") or b"")


async def _proxy_ws_pump_upstream_to_client(upstream, websocket):
    """本地反代 WS 泵: 上游 → 客户端 (text/binary 保真; 上游关闭返回触发联动关闭)"""
    async for msg in upstream:
        if msg.type == aiohttp.WSMsgType.BINARY:
            await websocket.send_bytes(msg.data)
        elif msg.type == aiohttp.WSMsgType.TEXT:
            await websocket.send_text(msg.data)
        elif msg.type in (aiohttp.WSMsgType.CLOSE, aiohttp.WSMsgType.CLOSING,
                          aiohttp.WSMsgType.CLOSED, aiohttp.WSMsgType.ERROR):
            return


@app.websocket("/api/proxyws/{port}/{rest:path}")
@app.websocket("/api/proxyws/{port}")
async def proxy_port_ws(websocket: WebSocket, port: str, rest: str = ""):
    # 本地端口反代 WS 透传 (0.6.7, docs/API.MD 11.2.6): 白名单唯一门禁 (匿名放行, Owner 拍板
    # 2026-11-18) —— Starlette websocket scope 不经 HTTP 认证中间件, 白名单即为全部门禁。
    # 回环拨 ws://127.0.0.1:{port} 双向泵 (text/binary 保真, 任一侧关闭联动);
    # 白名单拒绝不发起回环连接 (与 HTTP 端口反代同语义), Starlette 无法回 HTTP 403 → close 1008
    try:
        port_num = int(port)
        if not 1 <= port_num <= 65535:
            raise ValueError(port)
    except ValueError:
        # 拒绝: accept 后 close 1008 (ASGI 在 accept 前关闭会被 uvicorn 回 HTTP 403,
        # accept 后关闭才能携带 WS close code; 与 hub ws_ack 失败 → close 的语义一致)
        await websocket.accept()
        await websocket.close(code=1008, reason="invalid_port: %s" % port[:80])
        return
    if port_num not in proxy_effective_ports("local"):
        await websocket.accept()
        await websocket.close(code=1008, reason="port_not_allowed: 端口 %d 未在本地反代白名单" % port_num)
        return
    query = websocket.scope.get("query_string", b"").decode("ascii", "replace")
    dial_headers = _proxy_ws_dial_headers(websocket.scope.get("headers"))
    url = "ws://127.0.0.1:%d/%s" % (port_num, rest)
    if query:
        url += "?" + query
    session = getattr(websocket.app.state, "loopback_session", None)
    if session is None or session.closed:
        session = aiohttp.ClientSession(auto_decompress=False)
        websocket.app.state.loopback_session = session
    await websocket.accept()
    try:
        async with session.ws_connect(url, headers=dial_headers, autoping=True, timeout=None) as upstream:
            client_task = asyncio.create_task(_proxy_ws_pump_client_to_upstream(websocket, upstream))
            upstream_task = asyncio.create_task(_proxy_ws_pump_upstream_to_client(upstream, websocket))
            await asyncio.wait({client_task, upstream_task}, return_when=asyncio.FIRST_COMPLETED)
            for p in (client_task, upstream_task):
                p.cancel()
    except Exception:
        pass  # 拨号失败/泵异常 → 断开客户端 (连接已 accepted, 无法回 HTTP 错误体)
    finally:
        try:
            await websocket.close()
        except Exception:
            pass


# 📡 同路径 upgrade 嗅探 (0.6.7 续批三, Owner 拍板仅 py/js, docs/API.MD 11.2.6): 浏览器应用
# 从页面 URL 派生 WS 地址, upgrade 与 HTTP 反代同路径直达 → Starlette 按 scope type 分发、
# 同路径可共存, 与 /api/proxyws 同一泵。java/java11 的 Spark/Jetty WebSocketServlet 按
# 路径前缀整树接管、与 HTTP 路由结构性二选一 (同路径实测 upgrade 被路由吞成 :port="ws"
# 404), 不支持同路径 —— 保持 /api/proxyws 专前缀 (URL 契约按端分叉, 矩阵如实标注)。
@app.websocket("/api/proxy/{port}/{rest:path}")
@app.websocket("/api/proxy/{port}")
async def proxy_port_ws_samepath(websocket: WebSocket, port: str, rest: str = ""):
    await proxy_port_ws(websocket, port, rest)


async def get_smart_payload(request: Request) -> ExecRequestJSON:
    """
    智能解析依赖项：
    1. 获取 Body
    2. 尝试转为 ExecRequestJSON 对象
    3. 如果失败，将全文包装进 ExecRequestJSON(cmd=body)
    """
    body_bytes = await request.body()
    body_str = body_bytes.decode('utf-8').strip()
    
    if not body_str:
        raise HTTPException(status_code=400, detail="Empty request body")

    try:
        # 尝试作为 JSON 解析
        return ExecRequestJSON.model_validate_json(body_str)
    except Exception:
        # 解析失败，说明是纯文本，手动构造模型返回
        # 这样下游业务逻辑永远拿到的都是 ExecRequestJSON 对象
        return ExecRequestJSON(cmd=body_str)

@app.get("/api/baseinfo", response_model=BaseInfoResponse, response_model_exclude_unset=True)
async def get_baseinfo(request: Request):
    """
    获取代理端基础信息
    🔐 P 级进程快照 + T 级 local(30s)/net(3600s) 分组快照 (docs/API.MD 4.4)
    🔐 有认证头时返回完整加密信息，无认证头时返回基础明文（剔除动态密钥）
    """
    # P 级只探测一次; local 组复用 P 级 virtualization; net 组独立 3600s
    p_fields = await Config.get_baseinfo_p_snapshot()
    local_fields = await Config.get_baseinfo_local_snapshot(p_fields.get("virtualization", ""))
    net_fields = await Config.get_baseinfo_net_snapshot()
    basic_info = SystemInfoCollector.assemble_base_info(p_fields, local_fields, net_fields)

    # 根据中间件标记的当前单次请求认证状态，动态决定是否下发敏感密钥
    # 默认未认证：仅显式 true 才下发敏感密钥，防止中间件漏设状态导致越权泄露
    if getattr(request.state, "is_authenticated", False):
        basic_info["session_key"] = Config.SESSION_KEY
        basic_info["noise_key"] = Config.NOISE_KEY
        # P1-2: caps 仅随已认证响应下发 (含主机布局绝对路径); 每请求读进程内状态、零探测、
        # 不进 P/T 快照缓存 (PTY / 自举结论可能晚于首次 baseinfo)
        basic_info["caps"] = _host_capabilities()
    else:
        basic_info["session_key"] = None
        basic_info["noise_key"] = None

    # KMODE=1: 第一次 /api/baseinfo 成功响应后删除域名文件 (KMODE=2 无文件操作)
    if Config.KMODE == "1":
        KModeController.on_baseinfo_success()

    return basic_info


@app.get("/api/status", response_model=StatusResponse)
async def get_realtime_status(request: Request):
    """
    获取代理端实时监控信息
    🔐 带 30 秒防刷缓存机制，完美平衡面板数据实时性与 CPU 算力损耗
    🔐 有认证头时返回加密密文，无认证头时直接放行返回明文 JSON
    P1-3: 逐采集器兜底 + 整体异常时返回完整固定骨架 (全 0) HTTP 200, 不返回 500,
    也不把骨架写入缓存/更新时间戳/遗留 in-flight 标志 (下次请求可重试)
    """
    now = time.time()

    # 确保异步锁已安全初始化
    if Config._status_lock is None:
        Config._status_lock = asyncio.Lock()

    async with Config._status_lock:
        # 检查 30 秒状态缓存是否过期
        if (Config._status_cache is None or
                now - Config._status_cache_time > Config.STATUS_CACHE_TTL):
            try:
                # 重新获取消耗资源的磁盘 IO / 进程网卡快照
                fresh = await SystemInfoCollector().get_realtime_info()
                # 整体异常 (如 Unexpected) 已在 get_realtime_info 内逐项兜底为固定骨架;
                # 只有结果形态完整才写缓存 (防御性: 不完整/异常结果不污染缓存)
                if isinstance(fresh, dict) and all(
                        k in fresh for k in ("cpu", "ram", "swap", "load", "disk",
                                              "network", "connections", "uptime", "process")):
                    Config._status_cache = fresh
                    Config._status_cache_time = now
                    Logger.debug("🔄 [Cache] Status 实时监控缓存已过期，已重新生成度量快照。")
                else:
                    return _status_skeleton()
            except Exception as exc:
                Logger.debug(f"status 采集整体异常, 返回固定骨架 (不写缓存): {exc}", 12)
                return _status_skeleton()
        else:
            Logger.debug("📦 [Cache] Status 命中监控缓存。")

        status_info = Config._status_cache.copy()

    return status_info


def _status_skeleton() -> Dict[str, Any]:
    """P1-3 整体失败时的固定骨架 (各字段按既有类型给 0, 避免客户端类型波动)"""
    return {
        "cpu": {"usage": 0.0},
        "ram": {"total": 0, "used": 0},
        "swap": {"total": 0, "used": 0},
        "load": {"load1": 0.0, "load5": 0.0, "load15": 0.0},
        "disk": {"total": 0, "used": 0},
        "network": {"up": 0, "down": 0, "totalUp": 0, "totalDown": 0},
        "connections": {"tcp": 0, "udp": 0},
        "uptime": 0,
        "process": 0,
        "message": ""
    }

# exec 别名路由（0.5.7）：部分平台 WAF/审计规则对路径中的 exec 敏感，
# 受限环境优先 /api/do，备选 /api/run、/api/work；与 /api/exec 完全等价（签名用实际请求路径）。
@app.post("/api/do", response_model=ExecResponse)
@app.post("/api/run", response_model=ExecResponse)
@app.post("/api/work", response_model=ExecResponse)
@app.post("/api/exec", response_model=ExecResponse)
async def exec_command(
    payload: ExecRequestJSON = Depends(get_smart_payload)  # 👈 核心：自动转换
):
    """
    执行系统命令接口
    现在的 payload 永远是 ExecRequestJSON 对象，无论客户端发的是 JSON 还是纯文本
    """
    # 直接使用，不再需要判断和解析
    cmd = payload.cmd
    cwd = payload.cwd
    env_override = payload.env

    # 3. 准备执行参数
    timeout = Config.Rtimeout

    # Unix: shell 规格统一取自 _Shell (P0-4/P0-5) —— 不再写死 shell=True。
    # direct 模式 (EXEC_SHELL=false) 把 cmd 按 POSIX 规则切成 argv 直接 spawn;
    # 无 shell 时返回带原因码与设置提示的 [ERROR] (HTTP 200, 响应字段结构不变)
    if not _IS_WINDOWS:
        if not cmd.strip():
            return {"result": "[ERROR] 空命令", "exitcode": -1, "timeout": False, "cmd": cmd}
        shell_ready = await asyncio.to_thread(_shell_ensure_sync)
        if shell_ready is None:
            return {"result": "[ERROR] 环境自举尚未完成 (shell 仍不可用), 请稍后重试",
                    "exitcode": -1, "timeout": False, "cmd": cmd}
        argv = _shell_command_argv(cmd)
        if not argv:
            return {"result": f"[ERROR] 无可用 shell ({_SHELL.reason or 'none'}): 请设置 EXEC_SHELL=<shell 路径>, 或 EXEC_SHELL=false 直接按 argv 执行",
                    "exitcode": -1, "timeout": False, "cmd": cmd}
        exec_kwargs = {
            "stdout": subprocess.PIPE,
            "stderr": subprocess.STDOUT,
            "stdin": subprocess.DEVNULL,
            "timeout": timeout,
            "text": True,
            "errors": "replace",
            "cwd": cwd,
        }
        if env_override:
            exec_kwargs["env"] = {**os.environ, **env_override}
        try:
            # 🚀 性能: spawn 为阻塞调用, 移入线程池执行, 长命令不再冻结事件循环
            res = await asyncio.to_thread(subprocess.run, argv, **exec_kwargs)
            return {
                "result": res.stdout,
                "exitcode": res.returncode,
                "timeout": False,
                "cmd": cmd
            }
        except subprocess.TimeoutExpired as e:
            return {
                "result": f"[TIMEOUT]\n{e.output or ''}",
                "exitcode": 124,
                "timeout": True,
                "cmd": cmd
            }
        except FileNotFoundError as e:
            return {
                "result": f"[ERROR] spawn {argv[0]} ENOENT (程序或其解释器不存在)",
                "exitcode": -1,
                "timeout": False,
                "cmd": cmd
            }
        except PermissionError as e:
            return {
                "result": f"[ERROR] spawn {argv[0]} EACCES (工作目录不可进入, 或该程序无执行权限)",
                "exitcode": -1,
                "timeout": False,
                "cmd": cmd
            }
        except Exception as e:
            return {
                "result": f"[ERROR] {str(e)}",
                "exitcode": -1,
                "timeout": False,
                "cmd": cmd
            }

    # Windows: 维持既有 shell=True / ComSpec 语义 (与改造前逐字一致)
    use_shell = Config.EXEC_SHELL_MODE

    exec_kwargs = {
        "shell": use_shell,
        "stdout": subprocess.PIPE,
        "stderr": subprocess.STDOUT,
        "stdin": subprocess.DEVNULL,
        "timeout": timeout,
        "text": True,
        "errors": "replace",
        "cwd": cwd,
    }

    # 处理环境变量合并
    if env_override:
        exec_kwargs["env"] = {**os.environ, **env_override}

    # 4. 执行并利用 ExecResponse 自动序列化返回
    # 🚀 性能: subprocess.run 为阻塞调用, 移入线程池执行, 长命令不再冻结事件循环
    # (此前 async handler 内直接同步执行, 一条慢命令会停摆全部 API/WS 终端/隧道)
    try:
        res = await asyncio.to_thread(subprocess.run, cmd, **exec_kwargs)
        return {
            "result": res.stdout,
            "exitcode": res.returncode,
            "timeout": False,
            "cmd": cmd
        }
    except subprocess.TimeoutExpired as e:
        return {
            "result": f"[TIMEOUT]\n{e.output or ''}",
            "exitcode": 124,
            "timeout": True,
            "cmd": cmd
        }
    except Exception as e:
        return {
            "result": f"[ERROR] {str(e)}",
            "exitcode": -1,
            "timeout": False,
            "cmd": cmd
        }


# ============================================================================
# 🔑 临时密钥模块: RESTful 路由
# ============================================================================

def _resolve_tempkey_format(raw: str) -> str:
    """解析 /api/tempkey 的 format 参数 (0.5.8, docs/API.MD 9.1)。

    缺省/"full" → "full" (现行 PEM/hex 全格式); "short" → 短格式
    (ECDSA 私钥 64位hex 标量、双公钥 33字节压缩点 Base64); 其他值 422。
    """
    value = (raw or "").strip().lower()
    if value in ("", "full"):
        return "full"
    if value == "short":
        return "short"
    raise HTTPException(status_code=422, detail="format must be 'full' or 'short'")


@app.get("/api/tempkey", response_model=TempKeyResponse)
async def get_tempkey(
    request: Request,
    ttl: int = Query(Config.TEMPKEY_DEFAULT_TTL_HOURS, ge=1, le=Config.TEMPKEY_MAX_TTL_HOURS),
    format: str = Query("", description="响应密钥编码: 缺省/full=PEM+hex 全格式, short=短格式 (0.5.8)")
):
    """
    获取临时密钥对 (ECDSA + ECIES)，用于临时授权第三方/AI Agent 访问本代理
    - 有效期内重复请求返回同一密钥对 (幂等, 不重复生成)
    - 过期后自动生成新的密钥对, 旧密钥立即作废
    - 临时持有者: 用 ecdsa.private_key 签名请求, 用 ecies.private_key 解密响应
    - format=short 返回短格式 (AI 友好): ECDSA 私钥 64位hex、双公钥 33字节压缩点 Base64;
      JSON 结构与字段名不变, 仅值编码不同 (0.5.8, docs/API.MD 9.1)
    """
    key_format = _resolve_tempkey_format(format)
    manager = request.app.state.temp_key_manager
    key = manager.get_or_create(ttl)

    if key_format == "short":
        ecdsa_pair = TempKeyEcdsaPair(
            private_key=key["ecdsa_private_hex"],
            public_key=key["ecdsa_public_b64"]
        )
        ecies_pair = TempKeyEciesPair(
            private_key=key["ecies_private_key"],
            public_key=key["ecies_public_b64"]
        )
    else:
        ecdsa_pair = TempKeyEcdsaPair(
            private_key=key["ecdsa_private_key"].strip(),
            public_key=key["ecdsa_public_key"].strip()
        )
        ecies_pair = TempKeyEciesPair(
            private_key=key["ecies_private_key"],
            public_key=key["ecies_public_key"]
        )

    expires_iso = datetime.fromtimestamp(key["expires_at"], timezone.utc).isoformat().replace("+00:00", "Z")
    return TempKeyResponse(
        status="ok",
        key_id=key["key_id"],
        ttl_seconds=key["ttl_seconds"],
        created_at=datetime.fromtimestamp(key["created_at"], timezone.utc).isoformat().replace("+00:00", "Z"),
        expires_at=expires_iso,
        ecdsa=ecdsa_pair,
        ecies=ecies_pair,
        mcp_token=key["mcp_token"],
        mcp_expires_at=expires_iso
    )


# ============================================================================
# 💾 任务持久化 (0.5.7, docs/API.MD 7.1)
# - KSTORE_KEY 环境变量为唯一密钥来源 (base64/hex 32 字节), 不落盘; 未设置/非法则
#   持久化关闭 (fail-closed, 绝不明文落盘)
# - KSTORE 为运行时数据根目录 (任务库 <root>/store.enc, 缺省 $HOME/.tmp), off/0/none/false
#   显式关闭持久化; 兼容旧语义 (以 store.enc 结尾的文件路径取所在目录)
# - 文件内容复用 0.5.6 响应加密容器 Base64(JSON{nonce,tag,ciphertext}),
#   明文为 {"magic","version","saved_at","data":{onetasks,crontasks}}
# - 仅持久化任务定义 (不含执行日志); 原子写 (tmp+fsync+replace)
# - 所有 I/O 故障仅记日志降级, 绝不影响内存任务、请求成功与 agent 启动
# ============================================================================
class TaskStore:
    MAGIC = "kisama-store"
    VERSION = 1
    OFF_VALUES = ("off", "0", "none", "false")   # KSTORE 显式关闭取值 (大小写不敏感)

    def __init__(self):
        self.enabled = False
        self.locked = False          # True=加载到高版本数据, 禁止覆盖写
        self.path = None
        self.key = None
        self.last_saved_at = None
        self.hubregs = []            # hub 注册任务子类型 (data.hubregs, 0.6.6 起; load 时填充)
        self.proxyports = {}         # 反代运行时白名单子类型 (data.proxyports, 0.6.7 续批六起对象形状 {"hub":..,"local":..}; load 时填充)
        self.argobinds = []          # argo shz.al 绑定子类型 (data.argobinds, 0.6.8 起; 条目 {port,name,key?}, load 时填充)
        self._lock = threading.Lock()
        self._resolve_config()

    @staticmethod
    def _home_dir():
        for d in (os.environ.get('USERPROFILE'), os.environ.get('HOME'), os.path.expanduser('~')):
            if d and os.path.isdir(d):
                return d
        return os.getcwd()

    def _resolve_config(self):
        raw_path = os.getenv("KSTORE", "").strip()
        if raw_path.lower() in self.OFF_VALUES:
            Logger.info("[TaskStore] 💾 KSTORE=off, 任务持久化已显式关闭")
            return
        raw_key = os.getenv("KSTORE_KEY", "").strip()
        if raw_path:
            root = _kstore_root_dir(raw_path)
        else:
            root = os.path.join(self._home_dir(), ".tmp")
        raw_path = os.path.join(root, "store.enc")
        key = self._parse_key(raw_key)
        if key is None:
            if raw_key:
                Logger.error("[TaskStore] ❌ KSTORE_KEY 非法 (需 base64/hex 编码的 32 字节), 任务持久化保持关闭")
            else:
                Logger.info("[TaskStore] 💾 KSTORE_KEY 未设置, 任务持久化未启用")
            return
        self.path = raw_path
        self.key = key
        self.enabled = True
        global _PERSISTENT_ENABLED
        _PERSISTENT_ENABLED = True
        Logger.info(f"[TaskStore] 💾 任务持久化已启用: {self.path}")

    @staticmethod
    def _parse_key(raw: str) -> Optional[bytes]:
        if not raw:
            return None
        import re
        try:
            if re.fullmatch(r"[0-9a-fA-F]{64}", raw):
                key = bytes.fromhex(raw)
                return key if len(key) == 32 else None
            padded = raw + "=" * (-len(raw) % 4)
            key = base64.b64decode(padded, validate=True)
            return key if len(key) == 32 else None
        except Exception:
            return None

    @classmethod
    def is_env_enabled(cls) -> bool:
        """仅凭环境变量按 _resolve_config 同口径判定持久化是否启用 (marks 探测用, 零日志零副作用)"""
        raw_path = os.getenv("KSTORE", "").strip()
        if raw_path.lower() in cls.OFF_VALUES:
            return False
        return cls._parse_key(os.getenv("KSTORE_KEY", "").strip()) is not None

    def _load_doc(self):
        """解密并校验存储文件, 返回 doc dict (损坏/缺失/未启用返回 None; 高版本置 locked)"""
        if not self.enabled:
            return None
        with self._lock:
            try:
                if not os.path.isfile(self.path):
                    return None
                with open(self.path, "r", encoding="utf-8") as f:
                    payload = f.read().strip()
                if not payload:
                    return None
                plaintext = CryptoManager.decrypt_data(payload, self.key)
                if plaintext is None:
                    raise ValueError("解密失败 (密钥错误或数据被篡改)")
                doc = json.loads(plaintext)
                if not isinstance(doc, dict) or doc.get("magic") != self.MAGIC:
                    raise ValueError("magic 不匹配")
                version = int(doc.get("version", 0))
                if version > self.VERSION:
                    # 高版本数据: 保留原文件并锁定写, 防止旧版本 agent 覆盖
                    self.locked = True
                    Logger.error(f"[TaskStore] ❌ 存储版本 {version} 高于支持版本 {self.VERSION}, "
                                 f"保留原文件不覆盖, 本次以空任务启动且持久化只读")
                    return None
                if version != self.VERSION:
                    raise ValueError(f"不支持的版本 {version}")
                return doc
            except Exception as exc:
                self._quarantine(f"加载失败: {exc}")
                return None

    def load(self):
        """加载持久化任务, 返回 (onetasks, crontasks); 文件缺失/损坏一律安全降级为空表
        同时把 hub 注册任务子类型 (data.hubregs, 0.6.6 起)、反代运行时白名单
        (data.proxyports, 0.6.7 起) 与 argo shz.al 绑定子类型 (data.argobinds, 0.6.8 起)
        填充到对应字段"""
        self.hubregs = []
        self.proxyports = {}
        self.argobinds = []
        doc = self._load_doc()
        if doc is None:
            return [], {}
        data = doc.get("data") or {}
        onetasks = [str(x) for x in (data.get("onetasks") or [])]
        crontasks = {str(k): str(v) for k, v in (data.get("crontasks") or {}).items()}
        # hub 注册任务 (0.6.6): 结构化条目 {hub, kname, ports}, 非法条目静默过滤 (additive 键, 老版本回写会丢弃, 见 API.MD 7.1)
        # 0.6.10 起条目含可选 group (节点分组; 老版本条目缺省空=根组)
        regs = []
        for item in (data.get("hubregs") or []):
            if isinstance(item, dict) and isinstance(item.get("hub"), str) and isinstance(item.get("kname"), str):
                ports = item.get("ports")
                regs.append({
                    "hub": item["hub"],
                    "kname": item["kname"],
                    "ports": [int(p) for p in ports if isinstance(p, (int, float)) and 1 <= int(p) <= 65535] if isinstance(ports, list) else [],
                    "group": str(item.get("group") or "").strip().lower(),
                })
        self.hubregs = regs
        # 反代运行时白名单 (0.6.7 续批六, docs/API.MD 11.2.8): 对象形状 {"hub": [..], "local": [..]},
        # 各组整数端口列表, 非法条目静默过滤; 兼容旧平铺数组形状 (归入本地组)
        raw_pp = data.get("proxyports")
        if isinstance(raw_pp, dict):
            self.proxyports = {
                "hub": [int(p) for p in (raw_pp.get("hub") or [])
                        if isinstance(p, (int, float)) and 1 <= int(p) <= 65535],
                "local": [int(p) for p in (raw_pp.get("local") or [])
                          if isinstance(p, (int, float)) and 1 <= int(p) <= 65535],
            }
        else:
            self.proxyports = {"hub": [], "local": [int(p) for p in (raw_pp or [])
                                                    if isinstance(p, (int, float)) and 1 <= int(p) <= 65535]}
        # argo shz.al 绑定 (0.6.8, docs/API.MD 十/7.1): 条目 {port, name, key?} — key 仅显式
        # 指定时持久化 (派生密钥 name+"123" 确定性可重算); 非法条目静默过滤
        binds = []
        for item in (data.get("argobinds") or []):
            if isinstance(item, dict) and isinstance(item.get("name"), str) and item.get("name") \
                    and isinstance(item.get("port"), (int, float)) and 1 <= int(item.get("port")) <= 65535:
                entry = {"port": int(item["port"]), "name": item["name"]}
                if isinstance(item.get("key"), str) and item["key"]:
                    entry["key"] = item["key"]
                binds.append(entry)
        self.argobinds = binds
        self.last_saved_at = doc.get("saved_at")
        Logger.info(f"[TaskStore] 💾 已恢复持久化任务: onetime={len(onetasks)}, cron={len(crontasks)}, "
                    f"hubreg={len(regs)}, proxyport(hub)={len(self.proxyports['hub'])}, "
                    f"proxyport(local)={len(self.proxyports['local'])}, argobind={len(binds)}")
        return onetasks, crontasks

    def get_hubregs(self):
        """启动恢复用: 读取内存中的 hub 注册任务条目 (load 时填充; 未启用 KSTORE 恒为空)"""
        return list(self.hubregs or [])

    def get_proxyports(self):
        """启动恢复用: 读取内存中的反代运行时白名单 (对象形状 {"hub":..,"local":..};
        load 时填充; 未启用 KSTORE 恒为空)"""
        return {"hub": list((self.proxyports or {}).get("hub") or []),
                "local": list((self.proxyports or {}).get("local") or [])}

    def get_argobinds(self):
        """启动恢复用: 读取内存中的 argo shz.al 绑定条目 ([{port, name, key?}];
        load 时填充; 未启用 KSTORE 恒为空)"""
        return [dict(x) for x in (self.argobinds or [])]

    def save_argobinds(self, items) -> bool:
        """落盘 argo shz.al 绑定集合 (additive 键, 0.6.8 docs/API.MD 十/7.1); 合并当前内存任务表
        整体原子写, 返回是否成功。条目 {port, name, key?} — key 仅显式指定时持久化 (派生密钥
        name+"123" 确定性可重算, 缺省场景 KSTORE 无密钥材料); 未启用/只读时直接返回 False"""
        if not self.enabled or self.locked:
            return False
        cleaned = []
        for i in (items or []):
            if not isinstance(i, dict) or not i.get("name"):
                continue
            if not isinstance(i.get("port"), (int, float)) or not 1 <= int(i["port"]) <= 65535:
                continue
            entry = {"port": int(i["port"]), "name": str(i["name"])}
            if isinstance(i.get("key"), str) and i["key"]:
                entry["key"] = str(i["key"])
            cleaned.append(entry)
        self.argobinds = cleaned
        return self.save(Config.onetasks, Config.crontasks)

    def save_proxyports(self, ports) -> bool:
        """落盘反代运行时白名单 (additive 键, 0.6.7 续批六 docs/API.MD 11.2.8): 接受对象形状
        {"hub": [..], "local": [..]} (兼容平铺数组 → 归入本地组); 合并当前内存任务表
        整体原子写, 返回是否成功。未启用/只读时直接返回 False 且不更新内存字段"""
        if not self.enabled or self.locked:
            return False

        def _clean(items):
            return sorted({int(p) for p in (items or [])
                           if isinstance(p, (int, float)) and 1 <= int(p) <= 65535})

        if isinstance(ports, dict):
            cleaned = {"hub": _clean(ports.get("hub")),
                       "local": _clean(ports.get("local"))}
        else:
            cleaned = {"hub": [], "local": _clean(ports)}
        self.proxyports = cleaned
        return self.save(Config.onetasks, Config.crontasks)

    def save_hubregs(self, items) -> bool:
        """落盘 hub 注册任务 (additive 键); 合并当前内存任务表整体原子写, 返回是否成功
        未启用/只读时直接返回 False 且不更新内存字段 (get_hubregs 仅反映启动恢复语义)"""
        if not self.enabled or self.locked:
            return False
        self.hubregs = [
            {"hub": str(i["hub"]), "kname": str(i["kname"]),
             "ports": [int(p) for p in (i.get("ports") or [])
                       if isinstance(p, int) and 1 <= p <= 65535],
             "group": str(i.get("group") or "").strip().lower()}
            for i in (items or []) if isinstance(i, dict) and i.get("hub") and i.get("kname")
        ]
        return self.save(Config.onetasks, Config.crontasks)

    def _quarantine(self, reason: str):
        """损坏文件隔离改名, 避免反复加载失败; 失败也不抛出"""
        try:
            if self.path and os.path.isfile(self.path):
                # 隔离名带随机后缀: 纳秒时间戳已极难碰撞, 但 os.replace 为覆盖语义, 一旦同纳秒即静默
                # 丢掉一份损坏证据 (js 端用毫秒时间戳已在 Linux 实测到); 五端统一加随机后缀
                bad = f"{self.path}.bad-{time.time_ns()}-{secrets.token_hex(4)}"
                os.replace(self.path, bad)
                Logger.error(f"[TaskStore] ❌ {reason}, 原文件已隔离: {bad}")
            else:
                Logger.error(f"[TaskStore] ❌ {reason}")
        except OSError as exc:
            Logger.error(f"[TaskStore] ❌ {reason}, 且隔离失败: {exc}")

    def save(self, onetasks, crontasks) -> bool:
        """原子落盘; 返回是否成功 (未启用/只读/失败均返回 False, 不抛出)
        hub 注册任务 (self.hubregs, 0.6.6 起) 一并写入容器 — 与 onetasks/crontasks 同生命周期"""
        if not self.enabled or self.locked:
            return False
        tmp = None
        with self._lock:
            try:
                doc = {
                    "magic": self.MAGIC,
                    "version": self.VERSION,
                    "saved_at": datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'),
                    "data": {"onetasks": list(onetasks or []), "crontasks": dict(crontasks or {}),
                             "hubregs": list(self.hubregs or []),
                             "argobinds": list(self.argobinds or []),
                             "proxyports": {"hub": list((self.proxyports or {}).get("hub") or []),
                                            "local": list((self.proxyports or {}).get("local") or [])}},
                }
                plaintext = json.dumps(doc, ensure_ascii=False).encode("utf-8")
                payload = CryptoManager.encrypt_data(plaintext, self.key)
                parent = os.path.dirname(os.path.abspath(self.path))
                if parent:
                    os.makedirs(parent, exist_ok=True)
                tmp = f"{self.path}.tmp-{os.getpid()}"
                with open(tmp, "w", encoding="utf-8") as f:
                    f.write(payload)
                    f.flush()
                    os.fsync(f.fileno())
                os.replace(tmp, self.path)
                self.last_saved_at = doc["saved_at"]
                return True
            except Exception as exc:
                Logger.error(f"[TaskStore] ❌ 保存失败 (内存任务不受影响): {exc}")
                try:
                    if tmp and os.path.isfile(tmp):
                        os.remove(tmp)
                except Exception:
                    pass
                return False


class TaskManager:
    """
    任务管理器 - 内存存储 + 加密持久化 (0.5.7, docs/API.MD 7.1), 动态执行
    - 启动任务: 新表出现旧表没有的任务身份时执行整张新表; 执行串行化
    - 定时任务: Crontab 表达式调度，后台循环检查
    """
    
    def __init__(self, timeout: int = 300, check_interval: int = 30, 
                 max_log_size: int = None):
        self.timeout = timeout
        self.check_interval = check_interval
        self.max_log_size = max_log_size or Config.MAX_TASK_LOG_SIZE
        
        # 初始化日志缓冲 (使用 deque 自动淘汰)
        Config.onetimetasks_log = deque(Config.onetimetasks_log, maxlen=self.max_log_size)
        Config.crontasks_log = deque(Config.crontasks_log, maxlen=self.max_log_size)
        
        self._cron_task: Optional[asyncio.Task] = None
        self._running = False
        self._executed_crons: set = set()
        # 启动任务执行串行锁与"执行进行中"标志 (docs/API.MD 7.1.5)
        self._onetime_lock = threading.Lock()
        self._onetime_launching = False

        # 💾 持久化恢复 (0.5.7): 文件缺失/损坏一律安全降级为空表, 绝不影响启动
        self.store = TaskStore()
        try:
            restored_onetime, restored_cron = self.store.load()
        except Exception as exc:
            Logger.error(f"[TaskStore] ❌ 恢复异常 (以空任务启动): {exc}")
            restored_onetime, restored_cron = [], {}
        if restored_onetime:
            Config.onetasks = restored_onetime
        if restored_cron:
            Config.crontasks = restored_cron
    
    # ================= 🪪 任务元数据行 (0.6.2 契约, docs/API.MD 七) =================
    # 任务身份 = 脚本首行保留注释 `kisama-task: id=<创建ms> updated=<修改ms>`
    # (Unix `#` / Windows `rem` 注释语法, 随脚本逐字往返; POST 设置时在此规范化盖章:
    #  同任务内容未变→幂等保留原 id/updated, 内容变化→保留 id 刷新 updated, 全新任务→赋 id=now)
    TASK_META_LINE_RE = re.compile(r"^\s*(?:#|rem\b)\s*kisama-task:\s*(.*)$", re.IGNORECASE)

    @staticmethod
    def _parse_task_meta(script: str):
        """从脚本前 3 行解析元数据行, 返回 (id, updated) 或 None"""
        for line in str(script or "").split("\n")[:3]:
            m = TaskManager.TASK_META_LINE_RE.match(line)
            if not m:
                continue
            mid = re.search(r"\bid=(\d+)\b", m.group(1))
            if not mid:
                return None
            upd = re.search(r"\bupdated=(\d+)\b", m.group(1))
            return (mid.group(1), int(upd.group(1)) if upd else 0)
        return None

    @staticmethod
    def _strip_task_meta(script: str) -> str:
        """剥掉元数据行后的有效脚本 (无行原样返回)"""
        lines = str(script or "").split("\n")
        for i, line in enumerate(lines[:3]):
            if TaskManager.TASK_META_LINE_RE.match(line):
                return "\n".join(lines[:i] + lines[i + 1:])
        return str(script or "")

    @staticmethod
    def _with_task_meta(script: str, task_id: str, updated: int) -> str:
        """把规范化元数据行插到脚本头部 (首行是 shebang 则第二行); 平台注释语法跟随本端"""
        effective = TaskManager._strip_task_meta(script)
        comment = "rem" if os.name == "nt" else "#"
        line = f"{comment} kisama-task: id={task_id} updated={updated}"
        lines = effective.split("\n")
        pos = 1 if lines and lines[0].startswith("#!") else 0
        lines.insert(pos, line)
        return "\n".join(lines)

    @classmethod
    def _normalize_onetime_tasks(cls, incoming: List[str], stored: List[str]) -> List[str]:
        """身份感知整表规范化 (启动任务): 匹配优先级 id 跨位置 > 有效脚本全等 (任一侧无行时);
        存量中未被入参匹配的条目删除 (整表替换语义不变)"""
        now = int(time.time() * 1000)
        stored_parsed = [
            {"raw": s, "meta": cls._parse_task_meta(s), "eff": cls._strip_task_meta(s).strip()}
            for s in (stored or [])
        ]
        consumed = set()
        out: List[str] = []
        for raw in (incoming or []):
            raw = str(raw or "")
            meta = cls._parse_task_meta(raw)
            eff = cls._strip_task_meta(raw).strip()
            hit = -1
            if meta:
                for i, sp in enumerate(stored_parsed):
                    if i not in consumed and sp["meta"] and sp["meta"][0] == meta[0]:
                        hit = i
                        break
            if hit < 0:
                for i, sp in enumerate(stored_parsed):
                    if i not in consumed and sp["eff"] == eff and (not meta or not sp["meta"]):
                        hit = i
                        break
            if hit < 0:
                # 全新任务: 赋 id=now (入参行被剥掉, 面板暂授的 id 以响应回显为准)
                out.append(cls._with_task_meta(eff, str(now), now))
                continue
            sp = stored_parsed[hit]
            consumed.add(hit)
            if sp["eff"] == eff:
                # 内容未变: 幂等保留原 id/updated; 存量无行 (0.5.7 遗留) 则采纳入参 id
                sm = sp["meta"]
                if sm:
                    out.append(cls._with_task_meta(sp["raw"], sm[0], sm[1]))
                else:
                    out.append(cls._with_task_meta(sp["raw"], meta[0] if meta else str(now), meta[1] if meta and meta[1] else now))
                continue
            # 内容变化: 保留身份 (存量 id 优先, 存量无行采纳入参 id), 刷新修改时间
            keep_id = sp["meta"][0] if sp["meta"] else (meta[0] if meta else str(now))
            out.append(cls._with_task_meta(eff, keep_id, now))
        return out

    @classmethod
    def _normalize_cron_tasks(cls, incoming: Dict[str, str], stored: Dict[str, str]) -> Dict[str, str]:
        """身份感知整表规范化 (定时任务): id 跨表达式匹配 (同一条任务改了调度时间仍是同一条),
        其次同表达式 + 有效脚本全等; 输出保持入参表达式顺序"""
        now = int(time.time() * 1000)
        stored_parsed = [
            {"expr": e, "raw": s, "meta": cls._parse_task_meta(s), "eff": cls._strip_task_meta(s).strip()}
            for e, s in (stored or {}).items()
        ]
        consumed = set()
        out: Dict[str, str] = {}
        for expr, raw in (incoming or {}).items():
            expr = str(expr)
            raw = str(raw or "")
            meta = cls._parse_task_meta(raw)
            eff = cls._strip_task_meta(raw).strip()
            hit = -1
            if meta:
                for i, sp in enumerate(stored_parsed):
                    if i not in consumed and sp["meta"] and sp["meta"][0] == meta[0]:
                        hit = i
                        break
            if hit < 0:
                for i, sp in enumerate(stored_parsed):
                    if i not in consumed and sp["expr"] == expr and sp["eff"] == eff and (not meta or not sp["meta"]):
                        hit = i
                        break
            if hit < 0:
                out[expr] = cls._with_task_meta(eff, str(now), now)
                continue
            sp = stored_parsed[hit]
            consumed.add(hit)
            if sp["eff"] == eff and sp["expr"] == expr:
                sm = sp["meta"]
                if sm:
                    out[expr] = cls._with_task_meta(sp["raw"], sm[0], sm[1])
                else:
                    out[expr] = cls._with_task_meta(sp["raw"], meta[0] if meta else str(now), meta[1] if meta and meta[1] else now)
                continue
            keep_id = sp["meta"][0] if sp["meta"] else (meta[0] if meta else str(now))
            out[expr] = cls._with_task_meta(eff, keep_id, now)
        return out

    # ================= 启动任务 (One-time) =================

    @classmethod
    def _onetime_task_key(cls, script: str) -> tuple:
        """启动任务身份: (元数据 id 或空串, 剥掉元数据行后的有效脚本)"""
        meta = cls._parse_task_meta(script)
        return (meta[0] if meta else "", cls._strip_task_meta(script).strip())

    @classmethod
    def _onetime_needs_launch(cls, old_tasks: List[str], new_tasks: List[str]) -> bool:
        """新表中是否存在旧表没有的任务身份 (多重集差集); 仅删除/重排/元数据 updated 变化不触发"""
        old_counts: Dict[tuple, int] = {}
        for s in (old_tasks or []):
            key = cls._onetime_task_key(s)
            old_counts[key] = old_counts.get(key, 0) + 1
        for s in (new_tasks or []):
            key = cls._onetime_task_key(s)
            if old_counts.get(key, 0) <= 0:
                return True
            old_counts[key] -= 1
        return False

    def set_onetime_tasks(self, tasks: List[str]) -> dict:
        """设置启动任务列表: 规范化→整表替换→先落盘→新表出现新身份时执行整张新表"""
        with self._onetime_lock:
            old_tasks = list(Config.onetasks or [])
            normalized = self._normalize_onetime_tasks(tasks, old_tasks) if tasks else []
            needs_launch = bool(normalized) and self._onetime_needs_launch(old_tasks, normalized)
            Config.onetasks = normalized
            # 💾 持久化 (0.5.7): 设置/清空后先落盘, 再按需执行
            persisted = self.store.save(Config.onetasks, Config.crontasks)
            executed = self._execute_onetime_list(list(normalized)) if needs_launch else []
            return {
                "status": "ok",
                "count": len(normalized),
                "tasks": list(normalized),
                "executed": executed,
                "persisted": persisted,
            }
    
    def get_onetime_tasks(self) -> dict:
        """获取启动任务列表"""
        return {"status": "ok", "count": len(Config.onetasks), "tasks": Config.onetasks}
    
    # ================= 启动任务 (带日志) =================

    @staticmethod
    def _spawn_command_sync(cmd, shell_ready, timeout, env=None):
        """Unix 命令同步 spawn (P0-5): 按 resolver 结论返回 CompletedProcess 或抛 RuntimeError
        (消息以 [ERROR] 开头, 调用方按失败结果记日志)"""
        argv = _shell_command_argv(cmd)
        if not argv or not any(a.strip() for a in argv):
            raise RuntimeError(
                f"[ERROR] 无可用 shell ({_SHELL.reason or 'none'}): 请设置 EXEC_SHELL=<shell 路径>, 或 EXEC_SHELL=false 直接按 argv 执行")
        return subprocess.run(
            argv,
            stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
            stdin=subprocess.DEVNULL,
            timeout=timeout, text=True, errors="replace",
            env=env,
        )

    def _execute_onetime_list(self, tasks: List[str]) -> List[dict]:
        """执行给定启动任务快照并记录日志; 调用方须持有 _onetime_lock"""
        results = []
        self._onetime_launching = True
        # P0-5: Unix 上命令统一按 resolver 结论 spawn (shell 模式 [file, *prefix, "-c", cmd] /
        # direct 模式 argv); 无 shell 时逐任务写明原因入日志, 调度器继续。本方法运行在工作线程,
        # 有界同步等待不阻塞事件循环
        posix_shell_ready = None if _IS_WINDOWS else _shell_ensure_sync()
        try:
            for i, cmd in enumerate(list(tasks or [])):
                try:
                    if Config.DEBUG:
                        Logger.debug(f"🚀 [OneTime-{i+1}] Executing: {cmd[:100]}...")

                    if not _IS_WINDOWS:
                        result = self._spawn_command_sync(cmd, posix_shell_ready, timeout=self.timeout)
                    else:
                        result = subprocess.run(
                            cmd, shell=True,
                            stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                            stdin=subprocess.DEVNULL,
                            timeout=self.timeout, text=True, errors="replace"
                        )
                    
                    output = result.stdout[:2000]  # 限制输出长度防日志爆炸
                    exitcode = result.returncode
                    
                    # 📝 记录日志
                    log_entry = self._format_log_entry(cmd, output, exitcode, "onetime")
                    Config.onetimetasks_log = self._append_task_log(
                        Config.onetimetasks_log, log_entry, self.max_log_size
                    )
                    
                    results.append({
                        "index": i, "cmd": cmd[:200], "exitcode": exitcode,
                        "output": output[:500], "status": "ok"
                    })
                    
                except subprocess.TimeoutExpired as e:
                    output = f"[TIMEOUT] {e.output[:500] if e.output else ''}"
                    exitcode = 124
                    
                    log_entry =  self._format_log_entry(cmd, output, exitcode, "onetime")
                    Config.onetimetasks_log = self._append_task_log(
                        Config.onetimetasks_log, log_entry, self.max_log_size
                    )
                    
                    results.append({
                        "index": i, "cmd": cmd[:200], "exitcode": exitcode,
                        "output": output[:500], "status": "timeout"
                    })
                except Exception as e:
                    output = f"[ERROR] {type(e).__name__}: {str(e)}"
                    exitcode = -1
                    
                    log_entry =  self._format_log_entry(cmd, output, exitcode, "onetime")
                    Config.onetimetasks_log = self._append_task_log(
                        Config.onetimetasks_log, log_entry, self.max_log_size
                    )
                    
                    results.append({
                        "index": i, "cmd": cmd[:200], "exitcode": exitcode,
                        "output": output, "status": "error"
                    })
        finally:
            self._onetime_launching = False
        
        if Config.DEBUG:
            Logger.debug(f"✅ [OneTime] Completed {len(results)} tasks, logged to onetimetasks_log")
        
        return results

    def run_onetime_tasks(self) -> List[dict]:
        """无条件执行当前整张启动任务表并记录日志 (手动触发/重启恢复入口)"""
        with self._onetime_lock:
            tasks_to_run = list(Config.onetasks or [])
            if not tasks_to_run:
                return []
            return self._execute_onetime_list(tasks_to_run)
    
    # ================= 定时任务 (带日志) =================
    
    async def _check_and_run_cron(self):
        """检查并执行到期的定时任务 (修复逻辑并保留日志)"""
        if not Config.crontasks:
            return
        
        # 统一使用本地时间进行调度匹配 (与系统 cron 习惯一致)
        now = datetime.now()
        
        for cron_expr, cmd in Config.crontasks.items():
            try:
                # 1. 计算【刚才/当前】最近的一个计划运行时间点
                # 比如现在 12:00:05，cron 表达式是每分钟，那么 prev_run 就是 12:00:00
                cron = croniter(cron_expr, now)
                prev_run = cron.get_prev(datetime)
                
                # 2. 计算当前时间距离“计划时间”过去了多久
                time_passed = (now - prev_run).total_seconds()
                
                # 3. 触发判定窗口：
                # 如果距离计划时间在 (检查间隔 + 宽限期) 之内，说明现在该跑
                # 宽限期设为 5-10s 确保在 30s 检查一次的情况下不会漏掉
                if 0 <= time_passed <= (self.check_interval + 5):
                    
                    # 4. 防重复执行：hash 必须包含【计划运行的时间戳】
                    # 这样在 12:00:05 和 12:00:35 两次检查时，算出的 ID 是一样的，确保只跑一次
                    time_slug = prev_run.strftime('%Y%m%d%H%M')
                    task_id = f"{cron_expr}:{cmd}:{time_slug}"
                    task_hash = hashlib.md5(task_id.encode()).hexdigest()[:10]
                    
                    if task_hash in self._executed_crons:
                        continue
                    
                    if Config.DEBUG:
                        Logger.info(f"⏰ [Cron] Triggered: {cron_expr} → {cmd[:50]}... (Lag: {time_passed:.2f}s)")

                    # 5. 执行异步子进程 (P0-5: Unix 按 resolver 结论 spawn; 无 shell 写明原因入日志, 调度循环继续)
                    if not _IS_WINDOWS:
                        shell_ready = await asyncio.to_thread(_shell_ensure_sync)
                        if shell_ready is None:
                            output = "[ERROR] 环境自举尚未完成 (shell 仍不可用)"
                            exitcode = -1
                            log_entry = self._format_log_entry(cmd, output, exitcode, "cron", cron_expr)
                            Config.crontasks_log = self._append_task_log(
                                Config.crontasks_log, log_entry, self.max_log_size
                            )
                            self._executed_crons.add(task_hash)
                            asyncio.get_event_loop().call_later(120, self._executed_crons.discard, task_hash)
                            continue
                        argv = _shell_command_argv(cmd)
                        if not argv:
                            output = (f"[ERROR] 无可用 shell ({_SHELL.reason or 'none'}): "
                                      "请设置 EXEC_SHELL=<shell 路径>, 或 EXEC_SHELL=false 直接按 argv 执行")
                            exitcode = -1
                            log_entry = self._format_log_entry(cmd, output, exitcode, "cron", cron_expr)
                            Config.crontasks_log = self._append_task_log(
                                Config.crontasks_log, log_entry, self.max_log_size
                            )
                            self._executed_crons.add(task_hash)
                            asyncio.get_event_loop().call_later(120, self._executed_crons.discard, task_hash)
                            continue
                        proc = await asyncio.create_subprocess_exec(
                            *argv,
                            stdout=asyncio.subprocess.PIPE,
                            stderr=asyncio.subprocess.STDOUT,
                            stdin=asyncio.subprocess.DEVNULL
                        )
                    else:
                        proc = await asyncio.create_subprocess_shell(
                            cmd,
                            stdout=asyncio.subprocess.PIPE,
                            stderr=asyncio.subprocess.STDOUT,
                            stdin=asyncio.subprocess.DEVNULL
                        )
                    
                    try:
                        # 等待执行结果
                        stdout, _ = await asyncio.wait_for(
                            proc.communicate(), timeout=self.timeout
                        )
                        output = stdout.decode('utf-8', errors='replace')[:2000]
                        exitcode = proc.returncode
                    except asyncio.TimeoutError:
                        try:
                            proc.kill()
                        except:
                            pass
                        output = "[TIMEOUT]"
                        exitcode = 124
                    except Exception as inner_e:
                        output = f"[RUNTIME_ERROR] {str(inner_e)}"
                        exitcode = -1
                    
                    # 6. 📝 记录日志 (调用你原有的格式化方法)
                    log_entry = self._format_log_entry(cmd, output, exitcode, "cron", cron_expr)
                    Config.crontasks_log = self._append_task_log(
                        Config.crontasks_log, log_entry, self.max_log_size
                    )
                    
                    # 7. 标记已执行，并设置定时清理（防止集合无限增大）
                    self._executed_crons.add(task_hash)
                    # 2分钟后丢弃该 hash，足够跳过当前的触发窗口
                    asyncio.get_event_loop().call_later(
                        120, self._executed_crons.discard, task_hash
                    )
                    
            except Exception as e:
                if Config.DEBUG:
                    Logger.error(f"❌ [Cron] Scheduler Error for '{cron_expr}': {e}")
                # 记录调度异常到日志
                output = f"[SCHEDULER_ERROR] {type(e).__name__}: {str(e)}"
                log_entry = self._format_log_entry(cmd, output, -1, "cron", cron_expr)
                Config.crontasks_log = self._append_task_log(
                    Config.crontasks_log, log_entry, self.max_log_size
                )
      # ================= 日志获取方法 =================
    
    def get_onetime_log(self, limit: int = None) -> list:
        """获取启动任务日志 (最近 limit 条)"""
        logs = list(Config.onetimetasks_log)
        if limit and limit > 0:
            return logs[-limit:]  # 返回最新的 limit 条
        return logs
    
    def get_cron_log(self, limit: int = None) -> list:
        """获取定时任务日志 (最近 limit 条)"""
        logs = list(Config.crontasks_log)
        if limit and limit > 0:
            return logs[-limit:]
        return logs
    
    def clear_logs(self, log_type: str = "all"):
        """清空日志 (可选接口)"""
        if log_type in ["onetime", "all"]:
            Config.onetimetasks_log.clear()
        if log_type in ["cron", "all"]:
            Config.crontasks_log.clear()
        return {"status": "ok", "cleared": log_type}
    def set_cron_tasks(self, tasks: Dict[str, str]) -> dict:
        """
        设置定时任务 {cron_expr: command}
        :param tasks: 如 {"*/5 * * * *": "echo hello", "0 2 * * *": "backup.sh"}
        """
        # 验证 cron 表达式
        invalid = []
        for cron_expr in tasks.keys():
            try:
                croniter(cron_expr, datetime.now())
            except Exception:
                invalid.append(cron_expr)
        
        if invalid:
            return {
                "status": "error",
                "message": f"Invalid cron expressions: {invalid}",
                "valid_count": len(tasks) - len(invalid)
            }
        
        # 🪪 0.6.2: 身份感知规范化盖章 (空表=清空停止, 不经规范化)
        Config.crontasks = self._normalize_cron_tasks(tasks, Config.crontasks) if tasks else {}

        # 控制循环开关: 有任务则启动，无任务则停止
        if Config.crontasks and not Config.cronloop:
            self.start_cron_loop()
        elif not Config.crontasks and Config.cronloop:
            self.stop_cron_loop()

        result = {"status": "ok", "count": len(Config.crontasks), "tasks": Config.crontasks}
        # 💾 持久化 (0.5.7): 设置/清空后落盘
        result["persisted"] = self.store.save(Config.onetasks, Config.crontasks)
        return result

    def get_cron_tasks(self) -> dict:
        """获取定时任务列表"""
        return {"status": "ok", "count": len(Config.crontasks), "tasks": Config.crontasks}
    
    def start_cron_loop(self):
        """启动定时任务后台循环"""
        if Config.cronloop and self._running:
            return {"status": "ok", "message": "Cron loop already running"}
        
        Config.cronloop = True
        self._running = True
        self._executed_crons.clear()
        
        # 在 asyncio 事件循环中启动后台任务
        try:
            loop = asyncio.get_event_loop()
            self._cron_task = loop.create_task(self._cron_loop_worker())
            if Config.DEBUG:
                Logger.info(f"🔄 [Cron] Loop started, interval={self.check_interval}s")
        except RuntimeError:
            # 无事件循环时 (如同步调用), 创建新线程运行
            import threading
            thread = threading.Thread(target=self._run_cron_sync, daemon=True)
            thread.start()
            if Config.DEBUG:
                Logger.info(f"🔄 [Cron] Loop started in thread, interval={self.check_interval}s")
        
        return {"status": "ok", "message": "Cron loop started"}
    
    def stop_cron_loop(self):
        """停止定时任务后台循环"""
        Config.cronloop = False
        self._running = False
        if self._cron_task:
            self._cron_task.cancel()
            self._cron_task = None
        if Config.DEBUG:
            Logger.info(f"🛑 [Cron] Loop stopped")
        return {"status": "ok", "message": "Cron loop stopped"}
    
    async def _cron_loop_worker(self):
        """异步后台循环: 定期检查并执行到期的定时任务"""
        while self._running and Config.cronloop:
            try:
                await self._check_and_run_cron()
            except Exception as e:
                if Config.DEBUG:
                    Logger.error(f"❌ [Cron] Loop error: {e}")
            await asyncio.sleep(self.check_interval)
    
    def _run_cron_sync(self):
        """同步模式下的循环 (无 asyncio 时备用)"""
        import time
        while self._running and Config.cronloop:
            try:
                # 同步执行检查 (简化版, 不阻塞主线程太久)
                asyncio.run(self._check_and_run_cron())
            except:
                pass
            time.sleep(self.check_interval)

    @staticmethod
    def _append_task_log(log_list: deque, entry: dict, max_size: int = None):
        """
        添加任务日志到环形缓冲
        :param log_list: deque 实例 (用于自动淘汰)
        :param entry: 日志条目 dict
        :param max_size: 最大条数 (默认用 Config.MAX_TASK_LOG_SIZE)
        """
        if max_size is None:
            max_size = Config.MAX_TASK_LOG_SIZE
        
        # 确保是 deque (支持 maxlen 自动淘汰)
        if not isinstance(log_list, deque):
            # 转换现有列表为 deque
            log_list = deque(log_list, maxlen=max_size)
        
        log_list.append(entry)
        return log_list
    @staticmethod
    def _format_log_entry(cmd: str, output: str, exitcode: int, 
                        task_type: str, cron_expr: str = None) -> dict:
        """
        格式化日志条目
        :return: 标准日志 dict
        """
        return {
            "ts": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),  # UTC 时间
            "cmd": cmd,
            "output": output,
            "exitcode": exitcode,
            "type": task_type,  # "onetime" or "cron"
            "cron": cron_expr,   # 仅定时任务有
            # 可读格式: "2024-01-15T10:30:45Z ---- echo hello ---- exitcode=0\nhello"
            "formatted": f"{datetime.now(timezone.utc).isoformat().replace('+00:00', 'Z')} ---- {cmd} ---- exitcode={exitcode}\n{output.strip()}"
        }
    # ================= 工具方法 =================
    
    def get_status(self) -> dict:
        """获取任务模块状态"""
        return {
            "onetime": {
                "pending": self._onetime_launching,
                "count": len(Config.onetasks)
            },
            "cron": {
                "active": Config.cronloop,
                "count": len(Config.crontasks),
                "check_interval": self.check_interval
            },
            "persistence": {
                "enabled": self.store.enabled,
                "store_path": self.store.path,
                "last_saved_at": self.store.last_saved_at
            }
        }
    
# ============================================================================
# 📁 文件模块: RESTful 路由 (重构版)
# ============================================================================
# --- POST /api/file/list : 列出文件 ---
@app.post("/api/file/list", response_model=FileListResponse)
async def file_list(
    request: Request,
    body: FileListRequest = Body(...) # 👈 注入模型
):
    fm = request.app.state.file_manager
    result = fm.list_files(
        base_path=body.path,
        recursive=body.recursive
    )
    return result


# --- POST /api/file/authority : 批量查询权限 ---
@app.post("/api/file/authority", response_model=AuthorityQueryResponse, response_model_exclude_none=True)
async def file_authority(
    request: Request,
    body: AuthorityQueryRequest = Body(...)
):
    if not body.paths:
        return JSONResponse(status_code=400, content={ "status:":"error","files": []})
    
    fm = request.app.state.file_manager
    result = fm.get_authority(body.paths)
    return result


# --- PUT /api/file/authority : 批量设置权限 ---
@app.put("/api/file/authority", response_model=AuthoritySetResponse)
async def file_set_authority(
    request: Request,
    body: AuthoritySetRequest = Body(...)
):
    # 处理可能的嵌套格式兼容 (如果前端发的是 {"permissions": {...}, "recursive": false})
    # 由于我们定义了 model 就是这种结构，所以直接使用即可
    perm_map = body.permissions
    recursive = body.recursive
    
    if not perm_map:
        return JSONResponse(
            status_code=400,
            content={
                "status": "error",
                "total": 0,
                "success": 0,
                "results": []
            }
        )
    
    fm = request.app.state.file_manager
    result = fm.set_authority(perm_map, recursive)
    return result


# --- POST /api/file/cat : 查看文件文本内容 ---
@app.post("/api/file/cat", response_model=FileCatResponse)
async def file_cat(
    request: Request,
    body: FileCatRequest = Body(...)
):
    if not body.path:
        return JSONResponse(
            status_code=400,
            content={
                "status": "error",
                "path": "",
                "content": "",
                "encoding": "",
                "is_binary": False,
                "size": 0
            }
        )
    
    fm = request.app.state.file_manager
    result = fm.cat_file(body.path)
    return result


# --- POST /api/file : 上传文件 ---
@app.post("/api/file", response_model=FileUploadResponse)
async def file_upload(
    request: Request,
    body: FileUploadRequest = Body(...)
):
    if not body.content:
        return JSONResponse(
            status_code=400,
            content={
                "status": "content (base64) required",
                "path": None,
                "received": None,
                "total": None,
                "chunked": None
            }
        )
    
    try:
        file_content = base64.b64decode(body.content)
    except Exception:
        return JSONResponse(
            status_code=400,
            content={
                "status": "Invalid base64 content",
                "path": None,
                "received": None,
                "total": None,
                "chunked": None
            })
    
    fm = request.app.state.file_manager
    result = fm.upload_file(
        file_content=file_content,
        target_path=body.path,
        filename=body.filename,
        chunk_id=body.chunk_id,
        total_chunks=body.total_chunks
    )
    return result
# ============================================================================
# 🚀 裸二进制流文件上传接口 (支持结构体返回，零体积膨胀)
# ============================================================================
@app.post("/api/fileraw", response_model=FileUploadRawResponse)
async def file_upload_raw(request: Request):
    headers = request.headers
    
    # 1. 从 HTTP Header 中提取元数据
    file_path = unquote(headers.get("X-File-Path", ""))
    filename = unquote(headers.get("X-File-Name", ""))
    chunk_id_raw = headers.get("X-Chunk-Id")
    total_chunks_raw = headers.get("X-Total-Chunks")
    
    if not file_path or not filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, 
            detail="Missing required custom headers: X-File-Path and X-File-Name"
        )
        
    chunk_id = int(chunk_id_raw) if chunk_id_raw is not None else None
    total_chunks = int(total_chunks_raw) if total_chunks_raw is not None else None
    
    # 2. 读取 Body 中的裸二进制数据流
    file_content = await request.body()
    
    # 3. 移交给底层核心驱动进行落盘/分块累加
    fm = request.app.state.file_manager
    result = fm.upload_file(
        file_content=file_content,
        target_path=file_path,
        filename=filename,
        chunk_id=chunk_id,
        total_chunks=total_chunks
    )
    
    # 4. 🚀 强类型无感返回：直接实例化结构体，FastAPI 自动将其转化为精简 JSON
    if result.get("status") == "ok":
        return FileUploadRawResponse(
            status="ok",
            path=result.get("path"),
            chunk_id=chunk_id,
            completed=True,
            message="All chunks received. File merged successfully." if result.get("chunked") else "File uploaded successfully."
        )
        
    elif result.get("status") == "pending":
        return FileUploadRawResponse(
            status="ok",
            path=os.path.join(file_path, filename),
            chunk_id=chunk_id,
            completed=False,
            message=f"Chunk {chunk_id} uploaded. Waiting for remaining blocks."
        )
    
    return FileUploadRawResponse(
        status="error",
        completed=False,
        message=result.get("message", "Unknown upload error")
    )

# --- POST /api/file/download : 下载文件 ---
@app.post("/api/file/download")
async def file_download(
    request: Request,
    body: FileDownloadRequest = Body(...)
):
    if not body.path:
        return JSONResponse(400, {"error": "path required"})
    
    fm = request.app.state.file_manager
    file_path, mime_type, size = fm.download_file(body.path)

    # 🔐 0.6.1 M10 修复: x-dl-enc:1 且 ≤ DOWNLOAD_ENCRYPT_MAX → 响应走 AES-GCM(session_key) 容器;
    # 客户端一律按 x-encrypted 响应头分支 (docs/API.MD 端点 9 下载加密契约)。加密失败 fail-closed 500,
    # 与 JSON 通道模式位规范一致, 绝不静默降级明文。
    if not Config.DEBUG and request.headers.get("x-dl-enc") == "1" and 0 < Config.DOWNLOAD_ENCRYPT_MAX and size <= Config.DOWNLOAD_ENCRYPT_MAX:
        try:
            container = CryptoManager.encrypt_data(file_path.read_bytes(), Config._raw_key)
        except Exception as exc:
            raise HTTPException(status_code=500, detail="Download encryption failed") from exc
        return Response(
            content=container,
            media_type="application/octet-stream",
            headers={
                "x-encrypted": "true",
                "x-file-size": str(size),
                "x-original-path": fm._display_path(file_path),
            },
        )

    from fastapi.responses import FileResponse
    return FileResponse(
        path=str(file_path),
        filename=file_path.name,
        media_type=mime_type,
        headers={
            "x-file-size": str(size),
            "x-original-path": fm._display_path(file_path)
        }
    )


# --- DELETE /api/file : 批量删除 ---
@app.delete("/api/file", response_model=FileDeleteResponse)
async def file_delete(
    request: Request,
    body: FileDeleteRequest = Body(...)
):
    # 兼容旧格式：如果 paths 为空，尝试从 path/path2 等字段提取
    paths = body.paths
    if not paths:
        # 这里需要从 request.body() 重新读取原始数据来兼容旧格式，因为 Pydantic 已经过滤了 exclude=True 的字段
        # 简单起见，我们要求新客户端使用 paths 字段。如果必须兼容，可以保留少量手动解析逻辑
        raw_body = await request.body()
        params = json.loads(raw_body.decode()) if raw_body else {}
        paths = [p for k in ["path", "path2", "p1", "p2"] if (p := params.get(k))]
    
    if not paths:
        return JSONResponse(status_code=400, content={"status": "error", "results": []})
    
    fm = request.app.state.file_manager
    result = fm.delete_paths(paths)
    return result


# --- PUT /api/file : 批量移动/重命名 ---
@app.put("/api/file", response_model=FileMoveResponse, response_model_exclude_none=True)
async def file_move(
    request: Request,
    # 修正：直接接收 Dict[str, str] 作为整个 Body，不再寻找 "move_map" 键
    move_map: Dict[str, str] = Body(..., examples={ "/tmp/old.txt": "/archive/old.txt" })
):
    fm = request.app.state.file_manager
    # 执行逻辑
    result = fm.move_paths(move_map) 
    return result
    
@app.post("/api/file/cp", response_model=FileMoveResponse, response_model_exclude_none=True)
async def file_copy(
    request: Request,
    # 直接接收字典映射作为整个请求体
    copy_map: Dict[str, str] = Body(..., description="源路径到目标路径的映射", examples=[{"/tmp/old.txt": "/archive/old.txt", "/tmp/logs": "/backup/logs"}])
):
    """
    批量复制文件/目录
    Body: {"src1": "dst1", "src2": "dst2", ...}
    
    行为说明:
    - 如果目标是目录，文件/目录会被复制到该目录下 (保持原名)
    - 如果目标路径已存在，该条目会标记为错误并跳过
    - 文件复制保留元数据 (mtime, mode 等)
    """
    fm = request.app.state.file_manager
    # 调用 FileManager 的 copy_paths 方法
    result = fm.copy_paths(copy_map) 
    return result

# --- POST /api/file/new : 新建目录 ---
@app.post("/api/file/new", response_model=FileMkdirResponse)
async def file_mkdir(
    request: Request,
    body: FileMkdirRequest = Body(...)
):
    if not body.path:
        return JSONResponse(status_code=400, content={"status": "path required", "path": ""})
        
    
    fm = request.app.state.file_manager
    result = fm.create_directory(body.path)
    return result


# --- POST /api/file/zip : 压缩 ZIP 文件 (0.5.4) ---
@app.post("/api/file/zip", response_model=FileZipResponse, response_model_exclude_none=True)
async def file_zip(
    request: Request,
    body: FileZipRequest = Body(...)
):
    if not body.path:
        return JSONResponse(status_code=400, content={"error": "path required"})
    # items 必填: 手动校验返回 400 (避免 pydantic 缺省 422 与 docs/API.MD 端点 12.2 不一致)
    if not body.items or not isinstance(body.items, list):
        return JSONResponse(status_code=400, content={"error": "items required (non-empty array)"})
    
    fm = request.app.state.file_manager
    result = fm.zip_items(body.path, body.items, flat=bool(body.flat))
    return result


# --- POST /api/file/unzip : 解压 ZIP 文件 (0.5.4) ---
@app.post("/api/file/unzip", response_model=FileUnzipResponse)
async def file_unzip(
    request: Request,
    body: FileUnzipRequest = Body(...)
):
    if not body.path:
        return JSONResponse(status_code=400, content={"error": "path required"})
    
    fm = request.app.state.file_manager
    result = fm.unzip_archive(
        body.path,
        dest_path=body.dest_path,
        overwrite=bool(body.overwrite),
        entries=body.entries,
    )
    return result


# ============================================================================
# 📋 任务模块: RESTful 路由
# ============================================================================

# --- GET /api/task/onetime : 获取启动任务 ---
@app.get("/api/task/onetime", response_model=OneTimeTaskGetResponse)
async def get_onetime_tasks(request: Request):
    """获取待执行的启动任务列表"""
    tasks = request.app.state.task_manager.get_onetime_tasks()
    return tasks


# --- POST /api/task/onetime : 设置启动任务 ---
@app.post("/api/task/onetime", response_model=OneTimeTaskResponse)
async def set_onetime_tasks(
    request: Request,
    tasks: List[str] = Body(default=[])  # 👈 直接声明你需要一个字符串列表
):
    """
    设置启动任务列表
    请求体必须是: ["cmd1", "cmd2"]
    """
    # 规范化、落盘与按需整表执行在串行锁内完成; 阻塞执行移入线程池避免冻结事件循环
    return await asyncio.to_thread(request.app.state.task_manager.set_onetime_tasks, tasks)


# --- GET /api/task/cron : 获取定时任务 ---
@app.get("/api/task/cron", response_model=CronTasksResponse)
async def get_cron_tasks(request: Request):
    """获取定时任务列表"""
    result = request.app.state.task_manager.get_cron_tasks()
    return result


# --- POST /api/task/cron : 设置定时任务 ---
@app.post("/api/task/cron", response_model=CronTasksResponse)
async def set_cron_tasks(
    request: Request,
    # 🌟 直接注入字典，FastAPI 自动解析并验证
    tasks: Dict[str, str] = Body(default={}, examples=[{
    "*/10 * * * *": "python /opt/scripts/health_check.py",
    "0 0 * * 0": "/opt/scripts/weekly_report.sh"
    }])
):
    """
    设置定时任务 {cron_expr: command}
    Body: {"*/5 * * * *": "echo hello", "0 2 * * *": "backup.sh"}
    """
    result = request.app.state.task_manager.set_cron_tasks(tasks)
    return result


# --- GET /api/task/status : 获取任务模块状态 (辅助接口) ---
@app.get("/api/task/status", response_model=TaskStatusResponse)
async def get_task_status(request: Request):
    """获取任务模块运行状态"""
    return request.app.state.task_manager.get_status()


# --- POST /api/task/onetime/execute : 手动触发启动任务执行 (可选) ---
@app.post("/api/task/onetime/execute", response_model=OnetimeExecuteResponse)
async def execute_onetime_tasks(request: Request):
    """
    手动触发执行启动任务
    """
    if not Config.onetasks:
        return {
            "status": "ok",
            "message": "No tasks to execute",
            "executed": 0,
            "results": []
        }
    
    # 🚀 性能: 任务为阻塞 subprocess 循环, 移入线程池避免冻结事件循环
    results = await asyncio.to_thread(request.app.state.task_manager.run_onetime_tasks)
    return {"status": "ok", "executed": len(results), "results": results}
# ============================================================================
# 📋 任务模块: 日志查询路由
# ============================================================================
# --- GET /api/task/log/onetime : 获取启动任务日志 ---
@app.get("/api/task/log/onetime", response_model=TaskLogResponse)
async def get_onetime_log(
    request: Request, 
    limit: int = Query(100, ge=1, le=100) # 👈 自动限制 1-100
):
    """查询启动任务执行记录"""
    logs = request.app.state.task_manager.get_onetime_log(limit)
    return {"status": "ok", "count": len(logs), "logs": list(logs)}


# --- GET /api/task/log/cron : 获取定时任务日志 ---
@app.get("/api/task/log/cron", response_model=TaskLogResponse)
async def get_cron_log(
    request: Request, 
    limit: int = Query(100, ge=1, le=100)
):
    """查询定时任务执行记录"""
    logs = request.app.state.task_manager.get_cron_log(limit)
    return {"status": "ok", "count": len(logs), "logs": list(logs)}


# --- DELETE /api/task/log/onetime : 清空启动任务日志 ---
@app.delete("/api/task/log/onetime", response_model=LogClearResponse)
async def clear_onetime_log(request: Request):
    """清空启动任务日志"""
    return request.app.state.task_manager.clear_logs("onetime")


# --- DELETE /api/task/log/cron : 清空定时任务日志 ---
@app.delete("/api/task/log/cron", response_model=LogClearResponse)
async def clear_cron_log(request: Request):
    """清空定时任务日志"""
    return request.app.state.task_manager.clear_logs("cron")


# --- GET /api/task/log/summary : 日志统计摘要 ---
@app.get("/api/task/log/summary", response_model=LogSummaryResponse)
async def get_log_summary(request: Request):
    """获取日志数量与成功率统计"""
    def calc_stats(log_deque):
        recent = list(log_deque)[-10:]
        return {
            "total_logged": len(log_deque),
            "max_capacity": Config.MAX_TASK_LOG_SIZE,
            "recent_success": sum(1 for l in recent if l.get("exitcode") == 0),
            "recent_failed": sum(1 for l in recent if l.get("exitcode", -1) != 0)
        }

    return {
        "onetime": calc_stats(Config.onetimetasks_log),
        "cron": calc_stats(Config.crontasks_log)
    }


# ============================================================================
# 🔌 MCP (Model Context Protocol) Streamable HTTP 适配 (docs/mcp.MD)
# - 认证复用 /api/tempkey 的扁平字段 mcp_token (Bearer, 仅 /mcp 与 /api/mcp 有效)
# - 无状态 JSON-RPC 2.0, application/json, 兼容 2026-07-28 与 2025-11-25
# - 工具调用经进程内 ASGI 重入复用既有 /api/* 业务处理函数 (无需签名/加密/回环网络)
# - 不暴露 /api/tempkey (防自我续期) 与终端 WS / 反代数据面
# ============================================================================
MCP_PROTOCOL_VERSIONS = ("2026-07-28", "2025-11-25")
MCP_MODERN_VERSION = "2026-07-28"
MCP_MAX_REQUEST_BYTES = 8 * 1024 * 1024
MCP_MAX_OUTPUT_BYTES = 1024 * 1024


class _McpInvalidParams(Exception):
    pass


def _mcp_schema(properties=None, required=None):
    schema = {"type": "object", "properties": properties or {}}
    if required:
        schema["required"] = list(required)
    return schema


def _mcp_tool(name, description, properties, required, method, path, *,
              body_mode=None, body_field=None, query_args=(), readonly=False,
              destructive=False):
    return {
        "name": name,
        "description": description,
        "inputSchema": _mcp_schema(properties, required),
        "annotations": {
            "title": name,
            "readOnlyHint": bool(readonly),
            "destructiveHint": bool(destructive),
            "openWorldHint": False,
        },
        "_method": method,
        "_path": path,
        "_body_mode": body_mode,
        "_body_field": body_field,
        "_query_args": tuple(query_args),
    }


_MCP_TOOLS = [
    _mcp_tool("kisama_baseinfo", "获取代理端基础信息 (已剥离 session_key/noise_key)",
              {}, [], "GET", "/api/baseinfo", readonly=True),
    _mcp_tool("kisama_status", "获取代理端实时监控状态 (CPU/内存/磁盘/网络)",
              {}, [], "GET", "/api/status", readonly=True),
    _mcp_tool("kisama_exec", "在代理端执行一条非交互式系统命令 (破坏性)",
              {"cmd": {"type": "string", "description": "要执行的命令"},
               "cwd": {"type": "string", "description": "工作目录 (可选)"},
               "env": {"type": "object", "additionalProperties": {"type": "string"},
                       "description": "额外环境变量 (可选)"}},
              ["cmd"], "POST", "/api/exec", body_mode="args", destructive=True),
    _mcp_tool("kisama_file_list", "列出远程目录文件",
              {"path": {"type": "string", "description": "目录路径", "default": "."},
               "recursive": {"type": "boolean", "description": "是否递归", "default": False}},
              [], "POST", "/api/file/list", body_mode="args", readonly=True),
    _mcp_tool("kisama_file_cat", "查看远程文本文件内容",
              {"path": {"type": "string", "description": "文件路径"}},
              ["path"], "POST", "/api/file/cat", body_mode="args", readonly=True),
    _mcp_tool("kisama_file_authority_get", "查询远程路径权限",
              {"paths": {"type": "array", "items": {"type": "string"}, "description": "路径列表"}},
              ["paths"], "POST", "/api/file/authority", body_mode="args", readonly=True),
    _mcp_tool("kisama_file_authority_set", "设置远程路径权限 (破坏性)",
              {"permissions": {"type": "object", "additionalProperties": {"type": "string"},
                               "description": "路径到权限模式 (如 644) 的映射"},
               "recursive": {"type": "boolean", "description": "是否递归", "default": False}},
              ["permissions"], "PUT", "/api/file/authority", body_mode="args", destructive=True),
    _mcp_tool("kisama_file_mkdir", "新建远程目录 (写入)",
              {"path": {"type": "string", "description": "新目录路径"}},
              ["path"], "POST", "/api/file/new", body_mode="args", destructive=True),
    _mcp_tool("kisama_file_move", "移动/重命名远程文件或目录 (破坏性)",
              {"mapping": {"type": "object", "additionalProperties": {"type": "string"},
                           "description": "源路径到目标路径的映射"}},
              ["mapping"], "PUT", "/api/file", body_mode="raw", body_field="mapping", destructive=True),
    _mcp_tool("kisama_file_copy", "复制远程文件或目录 (写入)",
              {"mapping": {"type": "object", "additionalProperties": {"type": "string"},
                           "description": "源路径到目标路径的映射"}},
              ["mapping"], "POST", "/api/file/cp", body_mode="raw", body_field="mapping", destructive=True),
    _mcp_tool("kisama_file_delete", "删除远程文件或目录 (破坏性)",
              {"paths": {"type": "array", "items": {"type": "string"}, "description": "待删除路径列表"}},
              ["paths"], "DELETE", "/api/file", body_mode="args", destructive=True),
    _mcp_tool("kisama_file_upload", "上传文件内容 (base64, 支持分块) (破坏性)",
              {"path": {"type": "string", "description": "目标目录或文件路径"},
               "filename": {"type": "string", "description": "文件名 (path 为目录时必填)"},
               "content": {"type": "string", "description": "文件内容 base64"},
               "chunk_id": {"type": "integer", "description": "分块索引 (可选)"},
               "total_chunks": {"type": "integer", "description": "总分块数 (可选)"}},
              ["path", "content"], "POST", "/api/file", body_mode="args", destructive=True),
    _mcp_tool("kisama_file_download", "下载远程文件 (返回 base64 内容)",
              {"path": {"type": "string", "description": "文件路径"}},
              ["path"], "POST", "/api/file/download", body_mode="args", readonly=True),
    _mcp_tool("kisama_file_zip", "创建或覆盖 ZIP 压缩包 (写入)",
              {"path": {"type": "string", "description": "目标 zip 路径"},
               "items": {"type": "array", "items": {"type": "string"}, "description": "待压缩条目"},
               "flat": {"type": "boolean", "description": "目录内容不带顶层前缀", "default": False}},
              ["path", "items"], "POST", "/api/file/zip", body_mode="args", destructive=True),
    _mcp_tool("kisama_file_unzip", "解压 ZIP 压缩包 (破坏性)",
              {"path": {"type": "string", "description": "zip 路径"},
               "dest_path": {"type": "string", "description": "解压目标目录 (可选)"},
               "overwrite": {"type": "boolean", "description": "是否覆盖已有文件", "default": True},
               "entries": {"type": "array", "items": {"type": "string"}, "description": "仅解压匹配条目"}},
              ["path"], "POST", "/api/file/unzip", body_mode="args", destructive=True),
    _mcp_tool("kisama_task_onetime_get", "获取启动任务列表",
              {}, [], "GET", "/api/task/onetime", readonly=True),
    _mcp_tool("kisama_task_onetime_set", "设置启动任务整表 (破坏性)",
              {"tasks": {"type": "array", "items": {"type": "string"}, "description": "启动任务脚本列表"}},
              ["tasks"], "POST", "/api/task/onetime", body_mode="raw", body_field="tasks", destructive=True),
    _mcp_tool("kisama_task_onetime_execute", "手动触发启动任务执行 (破坏性)",
              {}, [], "POST", "/api/task/onetime/execute", destructive=True),
    _mcp_tool("kisama_task_cron_get", "获取定时任务映射",
              {}, [], "GET", "/api/task/cron", readonly=True),
    _mcp_tool("kisama_task_cron_set", "设置定时任务整表 (破坏性)",
              {"tasks": {"type": "object", "additionalProperties": {"type": "string"},
                         "description": "Cron 表达式到命令的映射"}},
              ["tasks"], "POST", "/api/task/cron", body_mode="raw", body_field="tasks", destructive=True),
    _mcp_tool("kisama_task_status", "获取任务模块与持久化状态",
              {}, [], "GET", "/api/task/status", readonly=True),
    _mcp_tool("kisama_task_log_get", "查询任务执行日志",
              {"kind": {"type": "string", "enum": ["onetime", "cron"], "description": "日志类型"},
               "limit": {"type": "integer", "description": "返回条数 1-100", "default": 100}},
              ["kind"], "GET", "/api/task/log/{kind}", query_args=("limit",), readonly=True),
    _mcp_tool("kisama_task_log_clear", "清空任务执行日志 (破坏性)",
              {"kind": {"type": "string", "enum": ["onetime", "cron"], "description": "日志类型"}},
              ["kind"], "DELETE", "/api/task/log/{kind}", destructive=True),
    _mcp_tool("kisama_task_log_summary", "获取任务日志统计摘要",
              {}, [], "GET", "/api/task/log/summary", readonly=True),
    _mcp_tool("kisama_argo_list", "查询 Cloudflare 临时隧道列表",
              {}, [], "GET", "/api/argo", readonly=True),
    _mcp_tool("kisama_argo_create", "创建 Cloudflare 临时隧道 (可绑定 shz.al 上报) (破坏性)",
              {"port": {"type": "integer", "description": "转发端口 (缺省 agent 端口)"},
               "duplicate": {"type": "boolean", "description": "允许同端口重复创建"},
               "quic": {"type": "boolean", "description": "使用 QUIC 边缘"},
               "shz": {"type": "boolean", "description": "创建后上报 shz.al"},
               "shz_name": {"type": "string", "description": "shz 上报名 (可选)"},
               "shz_key": {"type": "string", "description": "shz 管理密钥 (可选)"}},
              [], "POST", "/api/argo", body_mode="args", destructive=True),
    _mcp_tool("kisama_argo_delete", "删除指定端口的临时隧道 (破坏性)",
              {"port": {"type": "integer", "description": "转发端口"},
               "tunnel_domain": {"type": "string", "description": "同端口多隧道时定位域名"}},
              ["port"], "DELETE", "/api/argo", body_mode="args", destructive=True),
    _mcp_tool("kisama_argo_bind", "给隧道绑定 shz.al 上报 (破坏性)",
              {"port": {"type": "integer", "description": "转发端口"},
               "tunnel_domain": {"type": "string", "description": "隧道域名 (可选)"},
               "shz_name": {"type": "string", "description": "shz 上报名 (可选)"},
               "shz_key": {"type": "string", "description": "shz 管理密钥 (可选)"}},
              ["port"], "POST", "/api/argo/bind", body_mode="args", destructive=True),
    _mcp_tool("kisama_argo_unbind", "解绑隧道的 shz.al 上报 (破坏性)",
              {"port": {"type": "integer", "description": "转发端口"},
               "tunnel_domain": {"type": "string", "description": "隧道域名 (可选)"}},
              ["port"], "DELETE", "/api/argo/bind", body_mode="args", destructive=True),
    _mcp_tool("kisama_hub_status", "查询 kisama-hub 中继状态与动态注册列表",
              {}, [], "GET", "/api/hub", readonly=True),
    _mcp_tool("kisama_hub_register", "动态注册到 kisama-hub (破坏性)",
              {"hub": {"type": "string", "description": "hub 地址 (http/https)"},
               "kname": {"type": "string", "description": "注册名"},
               "ports": {"type": "array", "items": {"type": "integer"}, "description": "端口列表 (可选)"},
               "group": {"type": "string", "description": "节点分组 (可选)"}},
              ["hub", "kname"], "POST", "/api/hub", body_mode="args", destructive=True),
    _mcp_tool("kisama_hub_unregister", "注销一条 kisama-hub 动态注册 (破坏性)",
              {"kname": {"type": "string", "description": "注册名"}},
              ["kname"], "DELETE", "/api/hub", body_mode="args", destructive=True),
    _mcp_tool("kisama_proxy_config_get", "查询本地端口反代白名单配置",
              {}, [], "GET", "/api/proxy/config", readonly=True),
    _mcp_tool("kisama_proxy_config_set", "覆盖设置反代运行时端口白名单 (破坏性)",
              {"ports": {"type": "array", "items": {"type": "integer"}, "description": "端口列表"},
               "scope": {"type": "string", "enum": ["local", "hub"], "description": "分组 (缺省 local)"}},
              ["ports"], "POST", "/api/proxy/config", body_mode="args", destructive=True),
    _mcp_tool("kisama_proxy_config_clear", "清空反代运行时端口白名单并回落 env (破坏性)",
              {"scope": {"type": "string", "enum": ["local", "hub"], "description": "分组 (缺省全部)"}},
              [], "DELETE", "/api/proxy/config", query_args=("scope",), destructive=True),
]
_MCP_TOOL_MAP = {t["name"]: t for t in _MCP_TOOLS}
_MCP_RESOURCES = [
    {"uri": "kisama-agent://baseinfo", "name": "baseinfo", "description": "代理端基础信息 (已脱敏)",
     "mimeType": "application/json", "_tool": "kisama_baseinfo"},
    {"uri": "kisama-agent://status", "name": "status", "description": "代理端实时状态",
     "mimeType": "application/json", "_tool": "kisama_status"},
    {"uri": "kisama-agent://task/log/summary", "name": "task-log-summary", "description": "任务日志统计摘要",
     "mimeType": "application/json", "_tool": "kisama_task_log_summary"},
    {"uri": "kisama-agent://argo", "name": "argo", "description": "临时隧道列表",
     "mimeType": "application/json", "_tool": "kisama_argo_list"},
    {"uri": "kisama-agent://hub", "name": "hub", "description": "hub 中继状态",
     "mimeType": "application/json", "_tool": "kisama_hub_status"},
    {"uri": "kisama-agent://proxy/config", "name": "proxy-config", "description": "反代白名单配置",
     "mimeType": "application/json", "_tool": "kisama_proxy_config_get"},
]
_MCP_RESOURCE_MAP = {r["uri"]: r for r in _MCP_RESOURCES}


def _mcp_validate_args(spec, args):
    if not isinstance(args, dict):
        raise _McpInvalidParams("arguments must be an object")
    props = spec["inputSchema"].get("properties", {})
    for req in spec["inputSchema"].get("required", []):
        if req not in args or args[req] is None:
            raise _McpInvalidParams(f"Missing required argument: {req}")
    for key, value in args.items():
        if key not in props or value is None:
            continue
        schema = props[key]
        expected = schema.get("type")
        ok = True
        if expected == "string":
            ok = isinstance(value, str)
        elif expected == "boolean":
            ok = isinstance(value, bool)
        elif expected == "integer":
            ok = isinstance(value, int) and not isinstance(value, bool)
        elif expected == "number":
            ok = isinstance(value, (int, float)) and not isinstance(value, bool)
        elif expected == "array":
            ok = isinstance(value, list)
        elif expected == "object":
            ok = isinstance(value, dict)
        if not ok:
            raise _McpInvalidParams(f"Invalid type for argument: {key}")
        if "enum" in schema and value not in schema["enum"]:
            raise _McpInvalidParams(f"Invalid value for argument: {key}")


async def _mcp_internal_request(method, path, query=None, body=None):
    """进程内 ASGI 分发: 复用既有路由业务处理函数, 绕过签名/加密但不暴露为外部入口。"""
    raw_body = b""
    hdrs = [(b"host", b"127.0.0.1"), (b"user-agent", b"kisama-mcp-internal")]
    if body is not None:
        raw_body = json.dumps(body, ensure_ascii=False).encode("utf-8")
        hdrs.append((b"content-type", b"application/json"))
        hdrs.append((b"content-length", str(len(raw_body)).encode("ascii")))
    qs = urlencode({k: v for k, v in (query or {}).items() if v is not None})
    # spec_version 2.4 (ASGI 规范: 应用发完响应后保证不再 receive()) —— 与本函数的真实行为一致。
    # 此前照抄 uvicorn 声明 2.3, starlette 1.11 的 FileResponse 据此走流式分支, 发完文件后再
    # await receive() 等断连, 拿到恒回的 http.request 即抛 "Unexpected message received" (外层
    # 包成 unhandled errors in a TaskGroup), MCP 文件下载工具全挂 (2027-01-01 E2E 首跑实证)。
    scope = {
        "type": "http",
        "asgi": {"version": "3.0", "spec_version": "2.4"},
        "http_version": "1.1",
        "method": method.upper(),
        "scheme": "http",
        "path": path,
        "raw_path": path.encode("utf-8"),
        "query_string": qs.encode("ascii"),
        "root_path": "",
        "headers": hdrs,
        "client": ("127.0.0.1", 0),
        "server": ("127.0.0.1", int(getattr(Config, "PORT", 8000) or 8000)),
        "kisama_internal_mcp": True,
    }
    sent = False
    status_code = 500
    resp_headers = []
    chunks = []

    async def receive():
        nonlocal sent
        if not sent:
            sent = True
            return {"type": "http.request", "body": raw_body, "more_body": False}
        # 进程内没有真实连接: 请求体耗尽后不应再回 http.request (ASGI 规范; 亦会触发 starlette
        # 的 Unexpected message)。按规范语义回 http.disconnect。正常路径下这一支不会被走到 ——
        # spec_version 2.4 已声明应用发完响应后不再 receive; 仅作旧版 starlette / 其他下游的兜底。
        return {"type": "http.disconnect"}

    async def send(message):
        nonlocal status_code, resp_headers
        if message["type"] == "http.response.start":
            status_code = message["status"]
            resp_headers = message.get("headers") or []
        elif message["type"] == "http.response.body":
            chunks.append(message.get("body", b""))

    await app(scope, receive, send)
    header_map = {k.decode("latin-1").lower(): v.decode("latin-1") for k, v in resp_headers}
    return status_code, header_map, b"".join(chunks)


async def _mcp_call_tool(name, args):
    spec = _MCP_TOOL_MAP.get(name)
    if spec is None:
        raise _McpInvalidParams(f"Unknown tool: {name}")
    _mcp_validate_args(spec, args)
    props = spec["inputSchema"].get("properties", {})
    path = spec["_path"]
    for placeholder in re.findall(r"\{(\w+)\}", path):
        path = path.replace("{" + placeholder + "}", str(args[placeholder]))
    query = {}
    for q in spec["_query_args"]:
        if q in args and args[q] is not None:
            query[q] = args[q]
    body = None
    mode = spec["_body_mode"]
    if mode == "args":
        body = {k: args[k] for k in args if k in props}
    elif mode == "raw":
        field = spec["_body_field"]
        body = args[field]
        expected = props[field].get("type")
        if expected == "object" and not isinstance(body, dict):
            raise _McpInvalidParams(f"Invalid type for argument: {field}")
        if expected == "array" and not isinstance(body, list):
            raise _McpInvalidParams(f"Invalid type for argument: {field}")
    status_code, header_map, raw = await _mcp_internal_request(
        spec["_method"], path, query=query, body=body)
    content_type = header_map.get("content-type", "")
    if "application/json" in content_type:
        try:
            data = json.loads(raw.decode("utf-8")) if raw else {}
        except Exception:
            data = {"raw": raw.decode("utf-8", errors="replace")}
    else:
        data = {
            "status": "ok" if 200 <= status_code < 300 else "error",
            "http_status": status_code,
            "content_type": content_type,
            "encoding": "base64",
            "content": base64.b64encode(raw).decode("ascii"),
            "size": len(raw),
        }
    if name == "kisama_baseinfo" and isinstance(data, dict):
        data.pop("session_key", None)
        data.pop("noise_key", None)
    return data, status_code >= 400


def _mcp_tool_result(data, is_error=False):
    text = json.dumps(data, ensure_ascii=False, default=str)
    truncated = False
    if len(text.encode("utf-8")) > MCP_MAX_OUTPUT_BYTES:
        text = (text.encode("utf-8")[:MCP_MAX_OUTPUT_BYTES]
                .decode("utf-8", errors="ignore") + "\n...[truncated]")
        truncated = True
    result = {
        "content": [{"type": "text", "text": text}],
        "isError": bool(is_error),
    }
    if truncated:
        result["truncated"] = True
        result["structuredContent"] = {"truncated": True}
    else:
        result["structuredContent"] = data
    return result


def _mcp_error(req_id, code, message, http_status=200):
    return JSONResponse(status_code=http_status, content={
        "jsonrpc": "2.0", "id": req_id, "error": {"code": code, "message": message}})


def _mcp_success(req_id, result, modern=False):
    if modern:
        result = dict(result)
        result.setdefault("resultType", "complete")
    return JSONResponse(content={"jsonrpc": "2.0", "id": req_id, "result": result})


def _mcp_server_capabilities():
    return {
        "tools": {"listChanged": False},
        "resources": {"subscribe": False, "listChanged": False},
    }


def _mcp_server_info():
    return {"name": "kisama-agent", "version": Config.AGENT_VERSION}


def _mcp_public_tools():
    return [{k: v for k, v in t.items() if not k.startswith("_")} for t in _MCP_TOOLS]


def _mcp_public_resources():
    return [{k: v for k, v in r.items() if not k.startswith("_")} for r in _MCP_RESOURCES]


@app.post("/mcp")
@app.post("/api/mcp")
async def mcp_endpoint(request: Request):
    body = await request.body()
    if len(body) > MCP_MAX_REQUEST_BYTES:
        return _mcp_error(None, -32600, "Request body too large", 413)
    try:
        payload = json.loads(body.decode("utf-8")) if body else None
    except Exception:
        return _mcp_error(None, -32700, "Parse error", 400)
    if isinstance(payload, list):
        return _mcp_error(None, -32600, "Batch requests are not supported", 400)
    if not isinstance(payload, dict):
        return _mcp_error(None, -32600, "Invalid Request", 400)
    is_notification = "id" not in payload
    req_id = payload.get("id")
    method = payload.get("method")
    if payload.get("jsonrpc") != "2.0" or not isinstance(method, str) or not method:
        return _mcp_error(req_id, -32600, "Invalid Request", 400)
    if is_notification:
        # JSON-RPC 通知不回响应体 (含 notifications/initialized) -> HTTP 202 空体
        return Response(status_code=202)

    proto_header = request.headers.get("mcp-protocol-version", "")
    if proto_header and proto_header not in MCP_PROTOCOL_VERSIONS:
        return _mcp_error(req_id, -32000, f"Unsupported protocol version: {proto_header}", 400)
    modern = proto_header == MCP_MODERN_VERSION
    mcp_method_header = request.headers.get("mcp-method")
    if mcp_method_header and mcp_method_header != method:
        return _mcp_error(req_id, -32020, "HeaderMismatch", 400)
    params = payload.get("params")
    if params is None:
        params = {}
    if not isinstance(params, dict):
        return _mcp_error(req_id, -32602, "Invalid params", 200)
    mcp_name_header = request.headers.get("mcp-name")
    if mcp_name_header:
        expected_name = params.get("name") if method == "tools/call" else (
            params.get("uri") if method == "resources/read" else None)
        if expected_name is not None and mcp_name_header != expected_name:
            return _mcp_error(req_id, -32020, "HeaderMismatch", 400)

    try:
        if method == "initialize":
            requested = params.get("protocolVersion") or MCP_PROTOCOL_VERSIONS[-1]
            negotiated = requested if requested in MCP_PROTOCOL_VERSIONS else MCP_PROTOCOL_VERSIONS[-1]
            if requested == MCP_MODERN_VERSION:
                modern = True
            result = {
                "protocolVersion": negotiated,
                "capabilities": _mcp_server_capabilities(),
                "serverInfo": _mcp_server_info(),
            }
            return _mcp_success(req_id, result, modern)
        if method == "server/discover":
            result = {
                "protocolVersions": list(MCP_PROTOCOL_VERSIONS),
                "capabilities": _mcp_server_capabilities(),
                "serverInfo": _mcp_server_info(),
            }
            return _mcp_success(req_id, result, True)
        if method == "ping":
            return _mcp_success(req_id, {}, modern)
        if method == "tools/list":
            result = {"tools": _mcp_public_tools(), "ttlMs": 0, "cacheScope": "private"}
            return _mcp_success(req_id, result, modern)
        if method == "tools/call":
            name = params.get("name")
            if not isinstance(name, str) or not name:
                raise _McpInvalidParams("Missing tool name")
            arguments = params.get("arguments")
            if arguments is None:
                arguments = {}
            data, is_error = await _mcp_call_tool(name, arguments)
            return _mcp_success(req_id, _mcp_tool_result(data, is_error), modern)
        if method == "resources/list":
            result = {"resources": _mcp_public_resources(), "ttlMs": 0, "cacheScope": "private"}
            return _mcp_success(req_id, result, modern)
        if method == "resources/read":
            uri = params.get("uri")
            resource = _MCP_RESOURCE_MAP.get(uri) if isinstance(uri, str) else None
            if resource is None:
                raise _McpInvalidParams(f"Unknown resource: {uri}")
            data, is_error = await _mcp_call_tool(resource["_tool"], {})
            if is_error:
                return _mcp_error(req_id, -32603, "Resource read failed")
            text = json.dumps(data, ensure_ascii=False, default=str)
            result = {"contents": [{"uri": uri, "mimeType": "application/json", "text": text}]}
            return _mcp_success(req_id, result, modern)
        return _mcp_error(req_id, -32601, f"Method not found: {method}", 200)
    except _McpInvalidParams as exc:
        return _mcp_error(req_id, -32602, str(exc), 200)
    except Exception as exc:
        Logger.error(f"[MCP] 工具调用异常: {exc}")
        return _mcp_error(req_id, -32603, "Internal error", 200)


# ============================================================================
# 🔄 动态升级与重启 (0.7.3 起, docs/API.MD 十五) —— 管理器协议 · agent 侧
# ----------------------------------------------------------------------------
# 仅 KISAMA_MANAGED 存在 (由管理器拉起) 时可写协议文件; --alone 单进程模式下 GET
# 如实返回 mode=alone, 两个 POST 一律 409 unsupported_mode。POST 仅接受控制端静态
# 密钥签名 (tempkey / MCP 持有者一律 403) —— 升级即替换运行代码, 权限对齐 exec。
# ----------------------------------------------------------------------------
_MGR_VERSION_RE = re.compile(r"^[0-9A-Za-z._-]{1,32}$")
_MGR_MAX_PAYLOAD = 64 * 1024 * 1024   # python 载荷为单个脚本文本, 64 MiB 足够; 超出即拒


class UpgradeRequest(BaseModel):
    version: str = Field(..., description="目标版本号 (纯版本, 如 0.7.3)", examples=["0.7.3"])
    sha256: str = Field(..., description="升级包原始字节的 SHA-256 (64 位十六进制)", examples=["<64hex>"])
    path: Optional[str] = Field(None, description="path 模式: 已上传到数据目录内的文件绝对路径 (见 GET 的 staging)")
    url: Optional[str] = Field(None, description="url 模式: 由 agent 自行下载的 http/https 地址")
    env: Optional[Dict[str, str]] = Field(None, description="url 模式可选: 写入文件头的环境变量 (键限白名单), 覆盖从当前脚本继承的同名条目")
    allow_downgrade: bool = Field(False, description="允许切换到低于当前版本 (缺省拒绝)")


class _MgrUpgradeError(Exception):
    def __init__(self, status_code: int, code: str, message: str):
        super().__init__(message)
        self.status_code, self.code, self.message = status_code, code, message


def _mgr_dir():
    """协议目录 (管理器注入的 KISAMA_MANAGED); 非管理器拉起时为空"""
    return os.environ.get("KISAMA_MANAGED") or ""


def _mgr_path(suffix):
    return os.path.join(_mgr_dir(), f"kisama-agent-{_MGR_END}{suffix}")


def _mgr_notify_ready():
    """监听建立后调用: 写 .ready = {version, pid}, 管理器据此判定启动成功 / 切换成功"""
    if _mgr_dir():
        try:
            _mgr_write_json(_mgr_path(".ready"), {"version": Config.AGENT_VERSION, "pid": os.getpid()})
        except OSError:
            pass


def _mgr_request_exit(code):
    """响应已发出 1.5s 后以约定退出码结束进程, 由管理器重启 (_MGR_EXIT_RESTART) 或切换版本 (_MGR_EXIT_SWITCH)"""
    threading.Timer(1.5, os._exit, args=(code,)).start()


def _mgr_static_key_required(request):
    """升级/重启仅接受控制端静态密钥; DEBUG 模式不标 key_source, 视同静态 (与 exec 同级开放)"""
    if getattr(request.state, "key_source", "static") == "temp":
        return JSONResponse(status_code=403, content={
            "status": "error", "code": "static_key_required",
            "message": "升级/重启仅接受控制端静态密钥签名 (tempkey / MCP 无权调用)"})
    return None


def _mgr_unsupported():
    return JSONResponse(status_code=409, content={
        "status": "error", "code": "unsupported_mode",
        "message": "当前为 --alone 单进程模式, 不支持在线升级/重启; 去掉 --alone 以管理器模式启动"})


def _mgr_version_key(version):
    """版本号 → 可比较键: 纯数字段按整数比较 (0.7.10 > 0.7.9), 端后缀 (-python) 不参与"""
    return tuple((0, int(p), "") if p.isdigit() else (1, 0, p)
                 for p in re.split(r"[-+]", str(version), maxsplit=1)[0].split("."))


def _mgr_build_env_header(content, entries):
    """与 panel buildPyEnvHeader 逐字一致: shebang 之后插入 `import os as _os` + 逐条 `_os.environ["K"] = "V";`"""
    if not entries:
        return content
    block = "\n".join(["import os as _os"] +
                      [f'_os.environ[{json.dumps(k)}] = {json.dumps(v)}' for k, v in entries.items()]) + "\n"
    if content.startswith("#!"):
        nl = content.find("\n")
        return content + "\n" + block if nl == -1 else content[:nl + 1] + block + content[nl + 1:]
    return block + content


def _mgr_prepare_text(raw, overrides):
    """python 载荷: 按 panel 同款格式补文件头。传入文件已含文件头则原样使用 (path 模式 panel 已注入);
    否则 (url 模式的原始产物) 从当前脚本头部继承条目, 再叠加请求 env (panel 传当前公钥, 换钥后升级不丢)"""
    try:
        content = raw.decode("utf-8")
    except UnicodeDecodeError:
        raise _MgrUpgradeError(422, "invalid_payload", "升级包不是 UTF-8 文本, 无法作为 python 载荷")
    if _mgr_extract_env_header(content):
        return raw
    try:
        with open(os.path.abspath(__file__), "r", encoding="utf-8", errors="replace") as f:
            entries = _mgr_extract_env_header(f.read(16 * 1024))   # 文件头在顶部, 同 panel 只看前 16 KiB
    except OSError:
        entries = {}
    entries.update(overrides or {})
    return _mgr_build_env_header(content, entries).encode("utf-8")


def _mgr_resolve_in_data(path):
    """path 模式: 目标必须是协议目录内的普通文件 (realpath 防符号链接逃逸)"""
    if not path or not os.path.isabs(path):
        raise _MgrUpgradeError(422, "invalid_path", "path 必须是数据目录内文件的绝对路径")
    data_real = os.path.normcase(os.path.realpath(_mgr_dir()))
    real = os.path.normcase(os.path.realpath(path))
    if real != data_real and not real.startswith(data_real.rstrip(os.sep) + os.sep):
        raise _MgrUpgradeError(422, "invalid_path", f"path 必须位于数据目录内: {_mgr_dir()}")
    if not os.path.isfile(real):
        raise _MgrUpgradeError(422, "invalid_path", "path 不是普通文件")
    return real


def _mgr_read_capped(path):
    if os.path.getsize(path) > _MGR_MAX_PAYLOAD:
        raise _MgrUpgradeError(413, "too_large", "升级包超过大小上限")
    with open(path, "rb") as f:
        return f.read()


def _mgr_write_new(raw):
    """校验/注入完成的新版本 → .new (原子写), 调用方随后写 .switch 标记并退出交棒"""
    tmp = _mgr_path(".new") + f".{os.getpid()}.tmp"
    fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "wb") as f:
        f.write(raw)
    try:
        _mgr_replace(tmp, _mgr_path(".new"))
    except OSError:
        _mgr_remove(tmp)
        raise


async def _mgr_download(url):
    """url 模式: 流式下载到内存并同步计算 sha256 (跟随跳转 ≤5 次, 总超时 600s, TLS 校验保持默认开启)"""
    digest, chunks, size = hashlib.sha256(), [], 0
    timeout = aiohttp.ClientTimeout(total=600, connect=15, sock_read=60)
    try:
        async with aiohttp.ClientSession(timeout=timeout) as session:
            async with session.get(url, allow_redirects=True, max_redirects=5) as resp:
                if resp.status != 200:
                    raise _MgrUpgradeError(502, "download_failed", f"下载失败: HTTP {resp.status}")
                declared = resp.headers.get("Content-Length", "")
                if declared.isdigit() and int(declared) > _MGR_MAX_PAYLOAD:
                    raise _MgrUpgradeError(413, "too_large", "升级包超过大小上限")
                async for chunk in resp.content.iter_chunked(256 * 1024):
                    size += len(chunk)
                    if size > _MGR_MAX_PAYLOAD:
                        raise _MgrUpgradeError(413, "too_large", "升级包超过大小上限")
                    digest.update(chunk)
                    chunks.append(chunk)
    except _MgrUpgradeError:
        raise
    except (aiohttp.ClientError, asyncio.TimeoutError, OSError) as exc:
        raise _MgrUpgradeError(502, "download_failed", f"下载失败: {exc}")
    return b"".join(chunks), digest.hexdigest()


@app.get("/api/upgrade")
async def get_upgrade_status(request: Request):
    # 升级状态 (docs/API.MD 十五): mode / 当前版本 / 进行中的切换 / 最近一次结果 / 数据目录与暂存路径;
    # switchable / switch_reason: 载荷可替换性预检结论 (只读探测: 目录可写 + 粘滞目录下文件属主),
    # 控制端据此决定走 upgrade 还是改用 restart。alone 模式两键为 null (additive, 缺省视为可切换)
    data = _mgr_dir()
    body = {"status": "ok", "mode": "managed" if data else "alone", "version": Config.AGENT_VERSION,
            "pid": os.getpid() if data else None,      # 控制端据此确认"进程确实换过了" (restart 的可靠判据)
            "pending": None, "last": None, "data_dir": None, "staging": None,
            "switchable": None, "switch_reason": None}
    if data:
        body.update(pending=_mgr_read_json(_mgr_path(".switch")), last=_mgr_read_json(_mgr_path(".last")),
                    data_dir=data, staging=_mgr_path(".new"))
        body.update(_mgr_payload_switchable())
    else:
        body["message"] = "当前为 --alone 单进程模式, 不支持在线升级/重启"
    return body


@app.post("/api/upgrade")
async def upgrade_agent(request: Request):
    # 触发升级: 校验入参 → 取得升级包 (path 已上传 / url 下载) → 校验 sha256 → (py) 补文件头
    # → 写 .new 与 .switch → 响应后退出交棒, 管理器负责落位、健康门控与失败回滚 (异步, 结果查 GET)
    denied = _mgr_static_key_required(request)
    if denied:
        return denied
    if not _mgr_dir():
        return _mgr_unsupported()
    current = Config.AGENT_VERSION
    try:
        # 手动解析而不把模型写成 pydantic 形参: 让门禁次序 (静态密钥 → 模式 → 入参) 与错误体形态
        # {"status","code","message"} 同其余四端 —— 走形参的话缺字段/类型错误会由框架抢先返回 422 {"detail": [...]}
        try:
            raw_body = await request.json()
        except ValueError:
            raw_body = None
        payload = UpgradeRequest(**raw_body) if isinstance(raw_body, dict) else None
        if payload is None:
            raise _MgrUpgradeError(422, "invalid_request", "请求体必须是 JSON 对象")
        if not _MGR_VERSION_RE.match(payload.version):
            raise _MgrUpgradeError(422, "invalid_version", "version 仅允许 [0-9A-Za-z._-], 1~32 位")
        expected = (payload.sha256 or "").strip().lower()
        if not re.fullmatch(r"[0-9a-f]{64}", expected):
            raise _MgrUpgradeError(422, "invalid_sha256", "sha256 必须是 64 位十六进制")
        if bool(payload.path) == bool(payload.url):
            raise _MgrUpgradeError(422, "invalid_request", "path 与 url 必须且只能提供一个")
        overrides = payload.env or {}
        bad_keys = [k for k in overrides if k not in _MGR_HEADER_KEYS]
        if bad_keys:
            raise _MgrUpgradeError(422, "invalid_env", f"env 仅允许以下键: {', '.join(_MGR_HEADER_KEYS)}")
        if _mgr_version_key(payload.version) < _mgr_version_key(current) and not payload.allow_downgrade:
            raise _MgrUpgradeError(422, "downgrade_not_allowed",
                                   f"{payload.version} 低于当前 {current}; 确需降级请带 allow_downgrade=true")
        if _mgr_version_key(payload.version) == _mgr_version_key(current):
            return {"status": "ok", "mode": "managed", "result": "already_current", "version": current}
        # 载荷可替换性预检 (进入切换窗口之前, P1-4): 换不掉就明确拒绝并提示改用 restart,
        # 不做一次注定失败的重启; 被拒请求不写任何协议文件、不发起下载
        sw = _mgr_payload_switchable()
        if not sw["switchable"]:
            raise _MgrUpgradeError(409, sw["switch_reason"],
                                   f"当前部署位置的载荷无法被替换 ({sw['switch_reason']}): 在线升级不可用, 可改用 POST /api/restart 重启当前版本")
        if payload.path:
            src = await asyncio.to_thread(_mgr_resolve_in_data, payload.path)
            raw = await asyncio.to_thread(_mgr_read_capped, src)
            actual = hashlib.sha256(raw).hexdigest()
        else:
            try:
                parts = urlsplit(payload.url)
            except ValueError:
                parts = None
            if not parts or parts.scheme not in ("http", "https") or not parts.netloc:
                raise _MgrUpgradeError(422, "invalid_url", "url 仅支持 http/https")
            raw, actual = await _mgr_download(payload.url)
        if not hmac.compare_digest(actual, expected):
            raise _MgrUpgradeError(422, "sha256_mismatch", f"sha256 不符 (实际 {actual})")
        raw = await asyncio.to_thread(_mgr_prepare_text, raw, overrides)
        await asyncio.to_thread(_mgr_write_new, raw)
        await asyncio.to_thread(_mgr_write_json, _mgr_path(".switch"),
                                {"from": current, "to": payload.version, "at": int(time.time())})
    except _MgrUpgradeError as exc:
        return JSONResponse(status_code=exc.status_code,
                            content={"status": "error", "code": exc.code, "message": exc.message})
    except ValidationError as exc:
        detail = "; ".join(f"{'.'.join(str(loc) for loc in err.get('loc', ()))}: {err.get('msg', '')}"
                           for err in exc.errors())
        return JSONResponse(status_code=422,
                            content={"status": "error", "code": "invalid_request", "message": detail})
    except OSError as exc:
        return JSONResponse(status_code=500, content={"status": "error", "code": "stage_failed", "message": str(exc)})
    _mgr_request_exit(_MGR_EXIT_SWITCH)
    return {"status": "ok", "mode": "managed", "result": "switching", "from": current, "to": payload.version}


@app.post("/api/restart")
async def restart_agent(request: Request):
    # 请求管理器重启本进程 (响应后退出交棒); 非管理器模式无法自重启
    denied = _mgr_static_key_required(request)
    if denied:
        return denied
    if not _mgr_dir():
        return _mgr_unsupported()
    _mgr_request_exit(_MGR_EXIT_RESTART)
    return {"status": "ok", "mode": "managed", "result": "restarting"}


@app.get("/health")
async def health_check():
    """健康检查接口 - 可选认证"""
    return {
        "status": "ok",
        "debug": Config.DEBUG,
        "timestamp": int(time.time()),
        "version": Config.AGENT_VERSION
    }


@app.get("/")
async def root():
    """根路径 - 返回代理信息"""
    return {
        "name": "Proxy Agent",
        "version": Config.AGENT_VERSION,
        "endpoints": {
            "status": "/api/status",
            "health": "/health",
            "docs": "/docs (仅DEBUG模式)"
        }
    }
#超级终端
@app.websocket("/api/ws/{path:path}")
async def terminal_websocket(websocket: WebSocket, path: str, request_id: str = Query(...),token: str = Query(None),
                             meta: str = Query(None), incognito: str = Query(None)):
    handler = TerminalSessionHandler()
    use_noise = True
    
    if token is not None:
        use_noise = False
        # 🔐 安全修复：token 必须等于 HMAC(SESSION_KEY) 降级令牌（常数时间比较）。
        # 不再接受"agent 公钥"作 token —— 该值可被任意 Noise 握手发起方从 msg2 解出。
        expected_token = Config.ws_downgrade_token()
        if not hmac.compare_digest(token.encode('utf-8'), expected_token.encode('utf-8')):
            await websocket.close(code=1008, reason="Authentication failed: Invalid Token")
            Logger.warning(f"🚨 [终端会话 {request_id}] 认证失败，非法 Token！")
            return
        
        Logger.info(f"✅ [终端会话 {request_id}] Token 认证通过 (HTTPS 降级模式)")
    # meta=1: 面板可解析控制帧, 请求 welcome 元数据帧; incognito=1: 请求原生无痕会话
    await handler.start_session(websocket, request_id, use_noise,
                                meta_requested=(meta == '1'),
                                incognito_requested=(incognito == '1'))

# 全局异常处理
@app.exception_handler(FileOperationError)
async def file_operation_exception_handler(request: Request, exc: FileOperationError):
    """文件写错误保留 status/reason; fileraw 额外明确 completed=false。"""
    message = str(exc.detail)
    content = {
        "status": "error",
        "error": message,
        "message": message,
        "reason": exc.reason,
    }
    if request.url.path == "/api/fileraw":
        content["completed"] = False
    return JSONResponse(status_code=exc.status_code, content=content)


@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    """统一处理认证失败等异常；响应加密由 AuthEncryptMiddleware 统一执行(单一加密点)"""
    content = {"error": exc.detail, "code": exc.status_code}
    return JSONResponse(status_code=exc.status_code, content=content)
    
# ============================================================================
# 🚀 程序入口
# ============================================================================
_SERVER_STARTUP_RESULT = {"ready": False, "error": None}   # 监听线程 → 主线程的单向结论 (P0-7 有界握手)
_MAIN_READY_TIMEOUT = min(_MGR_READY_TIMEOUT, 30)          # 嵌入式/alone 启动握手等待上限 (秒)


class NoSignalsUvicornServer(uvicorn.Server):
    """
    自定义 Uvicorn 服务器类
    🌟 核心技巧：重写信号安装函数。直接 pass 掉，阻止 Uvicorn 尝试在子线程
    注册主线程专用的系统信号（解决 ValueError: set_wakeup_fd only works in main thread）
    """
    def install_signal_handlers(self) -> None:
        pass

    async def startup(self, *args, **kwargs) -> None:
        # 监听建立即写 .ready (管理器据此判定启动成功, docs/API.MD 十五)。监听失败 (uvicorn 在本守护线程里
        # SystemExit, 只结束线程 —— 管理器模式下进程直接退出交由退避重试; --alone / 嵌入式则把结果写回
        # _SERVER_STARTUP_RESULT, 由 main() 的有界握手转成退出 1 / 抛 _StartupError, 不再主线程挂死 (P0-7))
        try:
            await super().startup(*args, **kwargs)
        except SystemExit as exc:
            self.should_exit = True   # 让 uvicorn _serve 跳过 main_loop, 立刻收尾返回 (不再挂住线程)
            if _mgr_dir():
                os._exit(1)
            _SERVER_STARTUP_RESULT["error"] = f"监听失败: uvicorn 启动退出 (code={exc.code})"
            return
        except OSError as exc:
            self.should_exit = True
            if _mgr_dir():
                os._exit(1)
            _SERVER_STARTUP_RESULT["error"] = f"监听失败: {exc}"
            return
        except Exception as exc:
            self.should_exit = True
            if _mgr_dir():
                os._exit(1)
            _SERVER_STARTUP_RESULT["error"] = f"监听失败: {type(exc).__name__}: {exc}"
            return
        if not self.started:
            self.should_exit = True
            if _mgr_dir():
                os._exit(1)
            _SERVER_STARTUP_RESULT["error"] = "监听失败: 服务未进入就绪状态"
            return
        _SERVER_STARTUP_RESULT["ready"] = True
        _mgr_notify_ready()

def _start_uvicorn_server(app_obj, host, port, log_level):
    """在子线程中运行的 Uvicorn 启动函数"""
    # 🔄 确保子线程拥有独立的 asyncio 事件循环
    loop = asyncio.new_event_loop()
    asyncio.set_event_loop(loop)

    # 🛠️ 实例化标准的配置类（移除了不属于它的 install_signals）
    config = uvicorn.Config(
        app=app_obj,           
        host=host,
        port=port,
        reload=False,         # 🌟 后台线程中必须为 False
        log_level=log_level,
    )
    
    # 🌟 使用重写了信号机制的自定义服务器启动
    server = NoSignalsUvicornServer(config)
    server.run()

def main(blocking: bool = False, raise_error: bool = False):
    """
    主入口（已优化为非阻塞后台运行）
    :param blocking: 是否阻塞主线程。外挂引入时传 False，独立运行时传 True。
    :param raise_error: 嵌入式宿主形态: 启动失败时抛 _StartupError 可读异常, 绝不 sys.exit/os._exit 杀宿主。
    独立进程 (blocking=True 或脚本入口) 在监听失败时以退出码 1 结束 (不再主线程 while True 挂死, P0-7);
    main() 对"监听成功或失败"做有界握手后再返回 —— 成功返回即代表服务已就绪可接请求。
    """

    # 🔍 启动前校验 (预检 + 密钥 fail-closed); 嵌入式宿主抛可读异常, 不杀宿主
    _pf = _preflight_runtime()
    for _w in _pf["warnings"]:
        Logger.warning(f"⚠️ {_w}")
    if not _pf["ok"]:
        if raise_error or not blocking:
            raise _StartupError(_pf["message"])
        _fatal_write(_pf["message"])
        sys.exit(1)
    try:
        Config.validate(raise_error=raise_error or not blocking)
        init_crypto(raise_error=raise_error or not blocking)
    except _StartupError as exc:
        if raise_error or not blocking:
            raise
        _fatal_write(str(exc))
        sys.exit(1)

    log_level = "debug" if Config.DEBUG else "info"

    if Config.DEBUG:
        Logger.warning(
            "⚠️ 当前处于 DEBUG 模式，但由于采用了非阻塞后台挂载，已自动关闭热重载(Reload)功能。"
        )

    Logger.info(" 🚀 Kisama Agent 开始在后台守护线程中启动...")

    # P1-5: 启动时汇总一次缺失的外部命令 (ps / netstat / taskkill / powershell, 按平台);
    # 仅 INFO/WARN 日志, 不暴露 PATH 值。P0-4: 后台预取 shell 解析结论 (有自举时尽早开始)
    try:
        _ext_cmd_summary_once(lambda m: Logger.warning(m))
    except Exception:
        pass
    try:
        threading.Thread(target=_shell_ensure_sync, daemon=True, name="kisama-shell-prefetch").start()
    except Exception:
        pass

    # 🧵 创建并启动后台守护线程
    _SERVER_STARTUP_RESULT["ready"] = False
    _SERVER_STARTUP_RESULT["error"] = None
    agent_thread = threading.Thread(
        target=_start_uvicorn_server,
        args=(app, Config.HOST, Config.PORT, log_level),
        daemon=True,  # 🌟 设置为守护线程
    )
    agent_thread.start()

    # 🌟 有界握手: 等监听线程给出"成功/失败"结论再返回 —— 成功返回即代表已就绪, 失败如实上抛/退出,
    #    不再出现"以为挂载成功实则端口没起来"的假就绪 (P0-7)
    deadline = time.monotonic() + _MAIN_READY_TIMEOUT
    while time.monotonic() < deadline:
        if _SERVER_STARTUP_RESULT["ready"]:
            break
        if _SERVER_STARTUP_RESULT["error"]:
            reason = _SERVER_STARTUP_RESULT["error"]
            if raise_error or not blocking:
                raise _StartupError(reason)
            Logger.error(f"❌ {reason}")
            _fatal_write(f"{reason} (HOST={Config.HOST}, PORT={Config.PORT})")
            sys.exit(1)
        if not agent_thread.is_alive() and not _SERVER_STARTUP_RESULT["ready"]:
            reason = _SERVER_STARTUP_RESULT["error"] or "服务线程已退出且未就绪"
            if raise_error or not blocking:
                raise _StartupError(reason)
            Logger.error(f"❌ {reason}")
            _fatal_write(f"{reason} (HOST={Config.HOST}, PORT={Config.PORT})")
            sys.exit(1)
        time.sleep(0.05)
    else:
        if not _SERVER_STARTUP_RESULT["ready"]:
            reason = f"服务在 {_MAIN_READY_TIMEOUT}s 内未就绪 (无失败结论, 可能仍初始化中)"
            if raise_error or not blocking:
                raise _StartupError(reason)
            Logger.error(f"❌ {reason}")
            _fatal_write(reason)
            sys.exit(1)

    Logger.info(f" [-] 后台服务已就绪，正在监听端口: {Config.PORT}")

    # 🌟 如果是独立运行，用死循环钉住主线程，不让进程退出
    if blocking:
        try:
            while True:
                time.sleep(1)
        except KeyboardInterrupt:
            Logger.info("🛑 收到终止信号，Kisama Agent 守护进程已安全退出。")

def cli():
    """专供本地直接执行，以及 pyproject.toml 注册的命令行工具入口"""
    if "--alone" not in sys.argv[1:]:
        # pypi 控制台入口: 模块已被整体导入, 此处才分流到管理器 (直接 python agent.py 在文件顶部已分流)
        sys.exit(_manager_main([a for a in sys.argv[1:] if a != "--alone"]))
    # 顶层兜底 (P0-7): 未捕获异常统一 [FATAL] + traceback + 退出 1; KeyboardInterrupt/SystemExit 不吞
    def _fatal_excepthook(tp, val, tb):
        if issubclass(tp, KeyboardInterrupt):
            Logger.info("🛑 收到终止信号，Kisama Agent 守护进程已安全退出。")
            return
        _fatal_write("main() 未捕获异常, 进程退出:", val)
    sys.excepthook = _fatal_excepthook
    try:
        main(blocking=True)
    except _StartupError as exc:
        _fatal_write(str(exc))
        sys.exit(1)

if __name__ == "__main__":
    cli()