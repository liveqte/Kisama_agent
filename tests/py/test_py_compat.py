#!/usr/bin/env python3
"""Python 端受限环境兼容批次 (P0/P1) 离线单元测试。

覆盖:
1. 运行期预检: 版本 < 3.10 / 缺必需依赖 / 仅缺可选依赖
2. Shell resolver: EXEC_SHELL 三态、Unix exec/terminal 顺序、显式缺失不自举、direct argv、single-flight 与有界等待
3. 管理器: 数据目录候选链与显式 KSTORE 权威、目录属主/写探针、HOME 回退、payload 可替换性预检、EXDEV 回退
4. 升级预检: GET 的 switchable/switch_reason、POST 409 门禁 (在下载/读文件之前)
5. P0-7: 占位公钥可读 ValueError、DEBUG crypto=None 降级、非 DEBUG validate/init_crypto fail-closed
6. 终端: 1011 固定原因码 ≤123 字节、_UnixPipeTerminal CR/CRLF 跨帧归一 (POSIX)
7. rootfs: 解包安全规则 (.. / 绝对路径 / 链接 / 硬链接 / setuid 剥离)、路径形态、校验策略、https 强制
8. caps: 未认证 /api/baseinfo 原始 JSON 无 caps 键、已认证含完整 caps、零探测
9. /api/status 逐采集器兜底与 getloadavg 单次调用
10. 外部命令诊断仅缓存一次

全部离线: 不联网、不起服务进程 (除 TestClient 在进程内)。
运行: python tests/py/test_py_compat.py
"""

import asyncio
import errno
import io
import json
import os
import shutil
import stat
import sys
import tarfile
import tempfile
import types
import unittest
from contextlib import contextmanager
from pathlib import Path
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "py"))

import agent  # noqa: E402

NL = "\n"


@contextmanager
def environ(**kv):
    saved = {k: os.environ.get(k) for k in kv}
    for k, v in kv.items():
        if v is None:
            os.environ.pop(k, None)
        else:
            os.environ[k] = v
    try:
        yield
    finally:
        for k, v in saved.items():
            if v is None:
                os.environ.pop(k, None)
            else:
                os.environ[k] = v


def reset_shell():
    agent._SHELL.mode = None
    agent._SHELL.explicit = None
    agent._SHELL.exec = None
    agent._SHELL.terminal = None
    agent._SHELL.source = "none"
    agent._SHELL.reason = None
    agent._SHELL.resolved_at = None
    agent._SHELL_PROMISE = None


def reset_rootfs():
    r = agent._ROOTFS
    r.state = "idle"; r.reason = None; r.detail = None; r.dir = None
    r.bin_dir = None; r.loader = None; r.busybox = None
    r.version = None; r.sha256 = None; r.failed_at = None; r._busy = False


class PreflightTests(unittest.TestCase):
    def test_version_and_missing(self):
        pf = agent._preflight_runtime(version_info=(3, 9, 0), find_spec=lambda n: object())
        self.assertFalse(pf["ok"])
        self.assertIn("Python >= 3.10", pf["message"])
        self.assertFalse(pf["version_ok"])
        pf = agent._preflight_runtime(version_info=(3, 13, 0),
                                      find_spec=lambda n: None if n == "fastapi" else object())
        self.assertFalse(pf["ok"])
        self.assertIn("fastapi", pf["message"])
        self.assertTrue(pf["version_ok"])

    def test_optional_only_warns(self):
        def spec(n):
            return None if n in ("ecies", "Crypto") else object()
        pf = agent._preflight_runtime(version_info=(3, 13, 0), find_spec=spec)
        self.assertTrue(pf["ok"])
        self.assertTrue(pf["warnings"])


class ShellResolverTests(unittest.TestCase):
    def tearDown(self):
        reset_shell()

    def test_parse_setting(self):
        for v in (None, "", "  ", "true", "TRUE", "1", "on"):
            self.assertEqual(agent._shell_parse_setting(v), {"mode": "shell"}, v)
        for v in ("false", "FALSE", "0", "off"):
            self.assertEqual(agent._shell_parse_setting(v), {"mode": "direct"}, v)
        self.assertEqual(agent._shell_parse_setting("/bin/dash"),
                         {"mode": "shell", "explicit": {"file": "/bin/dash", "prefix_args": []}})
        self.assertEqual(agent._shell_parse_setting('"/opt/my busybox" sh'),
                         {"mode": "shell", "explicit": {"file": "/opt/my busybox", "prefix_args": ["sh"]}})

    def test_split_argv(self):
        self.assertEqual(agent._kisama_split_argv('ls -la /tmp'), ["ls", "-la", "/tmp"])
        self.assertEqual(agent._kisama_split_argv('a b "c d" e'), ["a", "b", "c d", "e"])
        self.assertEqual(agent._kisama_split_argv("'it'\"'\"'s'"), ["it's"])
        self.assertEqual(agent._kisama_split_argv("echo don\\'t"), ["echo", "don't"])
        self.assertEqual(agent._kisama_split_argv("echo don't"), ["echo", "dont"])
        self.assertEqual(agent._kisama_split_argv('  a   b  '), ["a", "b"])
        self.assertEqual(agent._kisama_split_argv(''), [])

    def _deps(self, files, env=None, platform="Linux"):
        fs = {os.path.normpath(f) for f in files}

        def is_exec(p):
            return os.path.normpath(p) in fs
        e = {"PATH": "", "SHELL": ""}
        e.update(env or {})
        return {"env": e, "is_executable": is_exec, "platform": platform}

    def test_posix_order_and_reasons(self):
        reset_shell(); agent._SHELL.mode = "shell"
        self.assertTrue(agent._shell_resolve_sync(self._deps(["/bin/sh", "/bin/bash", "/bin/zsh"])))
        self.assertEqual(agent._SHELL.exec["file"], "/bin/sh")
        self.assertEqual(agent._SHELL.terminal["file"], "/bin/bash")
        self.assertEqual(agent._SHELL.source, "path")

        reset_shell(); agent._SHELL.mode = "shell"
        agent._shell_resolve_sync(self._deps(["/usr/bin/sh", "/bin/zsh"]))
        self.assertEqual(agent._SHELL.exec["file"], "/usr/bin/sh")
        self.assertEqual(agent._SHELL.terminal["file"], "/bin/zsh")

        reset_shell(); agent._SHELL.mode = "shell"
        agent._shell_resolve_sync(self._deps(["/bin/ash"]))
        self.assertEqual(agent._SHELL.exec["file"], "/bin/ash")
        self.assertEqual(agent._SHELL.terminal["file"], "/bin/ash")

        reset_shell(); agent._SHELL.mode = "shell"
        agent._shell_resolve_sync(self._deps(["/x/bin/sh", "/opt/fish"], env={"PATH": "/x/bin", "SHELL": "/opt/fish"}))
        self.assertEqual(os.path.normpath(agent._SHELL.exec["file"]), os.path.normpath("/x/bin/sh"))
        self.assertEqual(agent._SHELL.terminal["file"], "/opt/fish")

        reset_shell(); agent._SHELL.mode = "shell"
        self.assertFalse(agent._shell_resolve_sync(self._deps([], env={"SHELL": "/nope", "PATH": "/empty"})))
        self.assertEqual(agent._SHELL.source, "none")
        self.assertEqual(agent._SHELL.reason, "no_system_shell")

        # 显式 EXEC_SHELL 权威: 缺失时报 exec_shell_missing 且不回落系统 shell
        reset_shell(); agent._SHELL.mode = "shell"
        agent._SHELL.explicit = {"file": "/x/missing", "prefix_args": []}
        self.assertFalse(agent._shell_resolve_sync(self._deps(["/bin/sh"])))
        self.assertTrue(str(agent._SHELL.reason).startswith("exec_shell_missing"))
        self.assertEqual(agent._SHELL.source, "none")

        reset_shell(); agent._SHELL.mode = "shell"
        agent._SHELL.explicit = {"file": "/x/busybox", "prefix_args": ["sh"]}
        self.assertTrue(agent._shell_resolve_sync(self._deps(["/bin/sh", "/x/busybox"])))
        self.assertEqual(agent._SHELL.exec, agent._SHELL.terminal)
        self.assertEqual(agent._SHELL.source, "exec_shell")

    def test_command_argv(self):
        reset_shell()
        agent._SHELL.mode = "direct"
        self.assertEqual(agent._shell_command_argv('ls -la "/a b/c"'), ["ls", "-la", "/a b/c"])
        agent._SHELL.mode = "shell"
        agent._SHELL.exec = {"file": "/bin/sh", "prefix_args": ["-e"]}
        self.assertEqual(agent._shell_command_argv("echo hi"), ["/bin/sh", "-e", "-c", "echo hi"])
        agent._SHELL.exec = None
        self.assertIsNone(agent._shell_command_argv("echo hi"))

    def test_single_flight_and_bounded(self):
        reset_shell()
        calls = []

        def bootstrap():
            calls.append(1)
            agent._shell_apply_rootfs({"file": "/rf/ld", "prefix_args": ["/rf/busybox", "sh"]})

        old = agent._SHELL_BOOTSTRAP_FN
        agent._SHELL_BOOTSTRAP_FN = bootstrap
        try:
            deps = {"env": {"PATH": "", "SHELL": ""}, "is_executable": lambda p: False, "platform": "Linux"}
            # 无 shell → 触发自举一次; 并发调用复用同一次
            results = [agent._shell_ensure_sync(2000, deps) for _ in range(3)]
            self.assertEqual(results, [True, True, True])
            self.assertEqual(len(calls), 1)
            self.assertEqual(agent._SHELL.source, "rootfs")
        finally:
            agent._SHELL_BOOTSTRAP_FN = old
            reset_shell()

    def test_bounded_timeout_does_not_block(self):
        reset_shell()
        old = agent._shell_ensure_once
        promise = {"event": __import__("threading").Event(), "result": None}
        agent._shell_ensure_once = lambda deps=None: promise
        try:
            import time
            t0 = time.monotonic()
            self.assertIsNone(agent._shell_ensure_bounded(50))
            self.assertLess(time.monotonic() - t0, 2.0)
        finally:
            agent._shell_ensure_once = old
            reset_shell()


class ManagerCompatTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp(prefix="kisama-pycc-")
        self.addCleanup(shutil.rmtree, self.tmp, True)
        agent._MGR_CHILD_HOME = None
        agent._MGR_LAST_DIR_REASON = None

    def test_data_dir_fallback_and_explicit(self):
        home_file = os.path.join(self.tmp, "home")
        os.makedirs(home_file)
        # 让 $HOME/.tmp 不可用: 同名位置放一个普通文件 (mkdir 必然失败)
        Path(os.path.join(home_file, ".tmp")).write_text("blocker", encoding="utf-8")
        xdg = os.path.join(self.tmp, "run")
        launch = os.path.join(self.tmp, "agent.py")
        Path(launch).write_text("#!/usr/bin/env python3" + NL, encoding="utf-8")
        with environ(KSTORE=None, HOME=home_file, USERPROFILE=None, HOMEDRIVE=None,
                      HOMEPATH=None, XDG_RUNTIME_DIR=xdg):
            # 缺省目录不可用 → 回退到 XDG, 子进程 HOME = 回退目录的父目录
            chosen = agent._mgr_data_dir(launch)
            self.assertEqual(os.path.normpath(chosen), os.path.normpath(os.path.join(xdg, ".tmp")))
            self.assertEqual(os.path.normpath(agent._MGR_CHILD_HOME), os.path.normpath(xdg))
            self.assertIsNotNone(agent._MGR_LAST_DIR_REASON)
        # 显式 KSTORE 仍权威且不改写 HOME: 新语义为根目录, 旧语义 store.enc 路径取所在目录
        k = os.path.join(self.tmp, "k")
        with environ(KSTORE=k, HOME=home_file, USERPROFILE=None, XDG_RUNTIME_DIR=xdg):
            self.assertEqual(os.path.normpath(agent._mgr_data_dir(launch)), os.path.normpath(k))
            self.assertIsNone(agent._MGR_CHILD_HOME)
        legacy = os.path.join(k, "store.enc")
        with environ(KSTORE=legacy, HOME=home_file, USERPROFILE=None, XDG_RUNTIME_DIR=xdg):
            self.assertEqual(os.path.normpath(agent._mgr_data_dir(launch)), os.path.normpath(k))
            self.assertIsNone(agent._MGR_CHILD_HOME)

    def test_dir_usable_and_payload_switchable(self):
        d = os.path.join(self.tmp, "fresh")
        self.assertIsNone(agent._mgr_dir_usable(d))
        blocker = os.path.join(self.tmp, "file")
        Path(blocker).write_text("x", encoding="utf-8")
        self.assertIsNotNone(agent._mgr_dir_usable(os.path.join(blocker, "x")))
        self.assertIsNotNone(agent._mgr_dir_usable(blocker))

        appdir = os.path.join(self.tmp, "app")
        os.makedirs(appdir)
        launch = os.path.join(appdir, "agent.py")
        Path(launch).write_text("v1", encoding="utf-8")
        self.assertEqual(agent._mgr_payload_switchable(launch), {"switchable": True, "switch_reason": None})
        self.assertEqual(os.listdir(appdir), ["agent.py"])
        self.assertEqual(agent._mgr_payload_switchable(os.path.join(appdir, "nope.py"))["switch_reason"], "payload_missing")

        # 粘滞目录 + 文件不属于当前用户 → payload_readonly (POSIX)
        if os.name != "nt":
            os.chmod(appdir, 0o1777)
            self.assertEqual(agent._mgr_payload_switchable(launch)["switchable"], True)
            with patch.object(agent.os, "geteuid", return_value=os.stat(launch).st_uid + 1):
                self.assertEqual(agent._mgr_payload_switchable(launch),
                                 {"switchable": False, "switch_reason": "payload_readonly"})
            os.chmod(appdir, 0o755)

    def test_exdev_atomic_replace(self):
        d = os.path.join(self.tmp, "xdev")
        os.makedirs(d)
        src, dst = os.path.join(d, "src.tmp"), os.path.join(d, "dst")
        Path(src).write_text("new", encoding="utf-8")
        Path(dst).write_text("old", encoding="utf-8")
        real = os.replace
        calls = []

        def fake(a, b):
            calls.append((a, b))
            if len(calls) == 1:
                raise OSError(errno.EXDEV, "Invalid cross-device link")
            return real(a, b)
        with patch("os.replace", fake):
            agent._mgr_replace(src, dst)
        self.assertEqual(len(calls), 2)
        self.assertEqual(Path(dst).read_text(encoding="utf-8"), "new")
        self.assertFalse(os.path.exists(src), "成功后清理源文件")
        self.assertEqual(sorted(os.listdir(d)), ["dst"], "不留临时文件")

    def test_exdev_failure_cleans_tmp(self):
        d = os.path.join(self.tmp, "xdev2")
        os.makedirs(d)
        src, dst = os.path.join(d, "src.tmp"), os.path.join(d, "dst")
        Path(src).write_text("new", encoding="utf-8")
        Path(dst).write_text("old", encoding="utf-8")

        def fake(a, b):
            if os.path.basename(a).endswith(".xdev.tmp"):
                raise OSError(errno.EIO, "io error")
            raise OSError(errno.EXDEV, "xdev")
        with patch("os.replace", fake):
            with self.assertRaises(OSError):
                agent._mgr_replace(src, dst)
        self.assertEqual(Path(dst).read_text(encoding="utf-8"), "old")
        self.assertTrue(os.path.exists(src))
        self.assertEqual(sorted(os.listdir(d)), ["dst", "src.tmp"])


class UpgradePreflightTests(unittest.TestCase):
    def _request(self, key_source=None, body=None):
        state = types.SimpleNamespace()
        if key_source is not None:
            state.key_source = key_source

        async def json_body():
            return body
        return types.SimpleNamespace(state=state, json=json_body)

    def test_get_keys_and_post_409_before_io(self):
        data = tempfile.mkdtemp(prefix="kisama-pycc-up-")
        self.addCleanup(shutil.rmtree, data, True)
        with environ(KISAMA_MANAGED=data):
            status_body = asyncio.run(agent.get_upgrade_status(self._request()))
            self.assertIn("switchable", status_body)
            self.assertIn("switch_reason", status_body)

            # 预检失败必须 409, 且发生在下载/读文件之前 (mock 全部不可达)
            with patch.object(agent, "_mgr_payload_switchable",
                              return_value={"switchable": False, "switch_reason": "payload_readonly"}), \
                 patch.object(agent, "_mgr_download", side_effect=AssertionError("不应下载")), \
                 patch.object(agent, "_mgr_resolve_in_data", side_effect=AssertionError("不应读文件")):
                resp = asyncio.run(agent.upgrade_agent(self._request(
                    None, {"version": "9.0.0", "sha256": "0" * 64, "path": os.path.join(data, "x")})))
                self.assertEqual(resp.status_code, 409)
                body = json.loads(resp.body)
                self.assertEqual((body["status"], body["code"]), ("error", "payload_readonly"))
                self.assertIn("restart", body["message"])
                self.assertFalse(os.path.exists(os.path.join(data, "kisama-agent-python.switch")))
                # 门禁次序仍然成立: tempkey 403 先于预检
                resp = asyncio.run(agent.upgrade_agent(self._request(
                    "temp", {"version": "9.0.0", "sha256": "0" * 64, "path": os.path.join(data, "x")})))
                self.assertEqual(resp.status_code, 403)


class CryptoFatalTests(unittest.TestCase):
    def test_placeholder_key_readable_error(self):
        with self.assertRaises(ValueError) as ctx:
            agent.CryptoManager._load_ecdsa_pubkey("ECDSA公钥内容")
        self.assertIn("ECDSA", str(ctx.exception))
        self.assertNotIsInstance(ctx.exception, UnicodeEncodeError)

    def test_validate_and_init_crypto_fail_closed(self):
        with patch.object(agent.Config, "DEBUG", False), \
             patch.object(agent.Config, "ECDSA_PUBLIC_KEY_PEM", "ECDSA公钥内容"), \
             patch.object(agent.Config, "ECIES_PUBLIC_KEY_PEM", "ECIES公钥内容"):
            with self.assertRaises(agent._StartupError):
                agent.Config.validate(raise_error=True)
            with patch.object(agent, "crypto", None):
                with self.assertRaises(agent._StartupError):
                    agent.init_crypto(raise_error=True)

    def test_debug_placeholder_degrades(self):
        with patch.object(agent.Config, "DEBUG", True), \
             patch.object(agent.Config, "ECDSA_PUBLIC_KEY_PEM", "ECDSA公钥内容"), \
             patch.object(agent.Config, "ECIES_PUBLIC_KEY_PEM", "ECIES公钥内容"), \
             patch.object(agent, "crypto", None):
            self.assertIsNone(agent.init_crypto(raise_error=True))


class TerminalReasonTests(unittest.TestCase):
    def test_close_reason_bytes(self):
        for reason in (agent.SHELL_CLOSE_REASON, agent.SPAWN_CLOSE_REASON,
                       agent.BOOTSTRAP_CLOSE_REASON, agent.PTY_CLOSE_REASON):
            self.assertLessEqual(len(reason.encode("utf-8")), 123, reason)
        self.assertIn("[shell_unavailable]", agent.SHELL_CLOSE_REASON)
        self.assertIn("[shell_pending]", agent.BOOTSTRAP_CLOSE_REASON)
        self.assertIn("[shell_spawn_failed]", agent.SPAWN_CLOSE_REASON)
        self.assertIn("[pty_unavailable]", agent.PTY_CLOSE_REASON)

    @unittest.skipIf(os.name == "nt", "POSIX 管道回退测试")
    def test_pipe_terminal_crlf_normalization(self):
        backend = agent._UnixPipeTerminal({"file": "/bin/sh", "prefix_args": []}, os.environ.copy())
        self.assertEqual(backend._normalize_input(b"a\r"), b"a\n")
        # 跨帧拆分: 上一帧以 \r 结尾, 下一帧以 \n 开头 → 不产生双 LF
        self.assertEqual(backend._normalize_input(b"\n"), b"")
        self.assertEqual(backend._normalize_input(b"b\r\nc\r"), b"b\nc\n")
        self.assertEqual(backend._normalize_input(b"\x01\x02\xff"), b"\x01\x02\xff")


class RootfsTests(unittest.TestCase):
    def setUp(self):
        reset_rootfs()
        self.tmp = tempfile.mkdtemp(prefix="kisama-pycc-rf-")
        self.addCleanup(shutil.rmtree, self.tmp, True)

    def tearDown(self):
        reset_rootfs()

    def _tar(self, entries):
        buf = io.BytesIO()
        with tarfile.open(fileobj=buf, mode="w") as tf:
            for e in entries:
                if e.get("type", "file") == "dir":
                    ti = tarfile.TarInfo(e["name"]); ti.type = tarfile.DIRTYPE; ti.mode = 0o755
                    tf.addfile(ti)
                elif e.get("type", "file") == "sym":
                    ti = tarfile.TarInfo(e["name"]); ti.type = tarfile.SYMTYPE; ti.linkname = e["link"]
                    tf.addfile(ti)
                else:
                    data = e.get("data", b"x")
                    ti = tarfile.TarInfo(e["name"]); ti.size = len(data); ti.mode = e.get("mode", 0o644)
                    tf.addfile(ti, io.BytesIO(data))
        return buf.getvalue()

    def test_extract_security(self):
        dest = os.path.join(self.tmp, "dest")
        os.makedirs(dest)
        tar = self._tar([
            {"name": "bin/", "type": "dir"},
            {"name": "bin/busybox", "data": b"\x7f\x45\x4c\x46", "mode": 0o4755},
            {"name": "bin/sh", "type": "sym", "link": "/bin/busybox"},
            {"name": "dev/null", "data": b""},
            {"name": "../evil", "data": b"pwn"},
            {"name": "bin/hl", "type": "sym", "link": "../../../etc"},
        ])
        stats = agent._rootfs_extract_tar(tar, dest)
        self.assertGreaterEqual(stats["files"], 1)
        self.assertFalse(os.path.exists(os.path.join(self.tmp, "evil")), ".. 必须拒绝")
        self.assertFalse(os.path.lexists(os.path.join(dest, "bin", "hl")), "逃逸链接必须跳过")
        if os.name != "nt":
            self.assertEqual(os.readlink(os.path.join(dest, "bin", "sh")), "busybox", "绝对链接改写为根内相对")
            mode = stat.S_IMODE(os.stat(os.path.join(dest, "bin", "busybox")).st_mode)
            self.assertEqual(mode, 0o755, "剥离 setuid")

    def test_path_problem(self):
        self.assertEqual(agent._rootfs_path_problem(os.path.join(self.tmp, "a b")), "rootfs_path_invalid")
        self.assertEqual(agent._rootfs_path_problem(os.path.join(self.tmp, "d" * 200)), "rootfs_path_too_long")

    def test_source_insecure(self):
        with self.assertRaises(agent._RootfsError) as ctx:
            agent._rootfs_source_url({"KISAMA_ROOTFS": "http://example.com/x.tar.gz"})
        self.assertEqual(ctx.exception.code, "rootfs_source_insecure")

    def test_checksum_unavailable_and_mismatch(self):
        with environ(KISAMA_ROOTFS_DIR=os.path.join(self.tmp, "rf"), KISAMA_ROOTFS=None,
                     KISAMA_ROOTFS_SHA256=None, KISAMA_MANAGED=None, XDG_CACHE_HOME=None, HOME=self.tmp):
            payload = b"fake tarball"
            calls = []

            def fake_fetch(url, **kw):
                calls.append(url)
                if url.endswith(".sha256"):
                    raise agent._RootfsError("rootfs_download_failed", "404")
                return payload

            with patch.object(agent, "_rootfs_https_fetch", fake_fetch):
                self.assertFalse(agent._rootfs_ensure(os.environ.copy()))
            self.assertEqual(agent._ROOTFS.reason, "rootfs_checksum_unavailable")

            reset_rootfs()
            env = {"KISAMA_ROOTFS": "", "KISAMA_ROOTFS_SHA256": "f" * 64,
                   "KISAMA_ROOTFS_DIR": os.path.join(self.tmp, "rf2"), "KISAMA_MANAGED": None,
                   "XDG_CACHE_HOME": None, "HOME": self.tmp}
            with patch.object(agent, "_rootfs_https_fetch", fake_fetch):
                self.assertFalse(agent._rootfs_ensure(env))
            self.assertEqual(agent._ROOTFS.reason, "rootfs_checksum_mismatch")

    def test_bootstrap_success_marker_reuse(self):
        import gzip, hashlib
        data = self._tar([{"name": "bin/", "type": "dir"},
                          {"name": "bin/busybox", "data": b"ELF", "mode": 0o755},
                          {"name": f"lib/ld-musl-{agent._ROOTFS_MUSL_ARCH.get((__import__('platform').machine() or '').lower(), 'x86_64')}.so.1",
                           "data": b"ELF", "mode": 0o755}])
        payload = gzip.compress(data)
        sha = hashlib.sha256(payload).hexdigest()
        env = {"KISAMA_ROOTFS": "", "KISAMA_ROOTFS_SHA256": sha,
               "KISAMA_ROOTFS_DIR": os.path.join(self.tmp, "rf3"),
               "KISAMA_MANAGED": None, "XDG_CACHE_HOME": None, "HOME": self.tmp}
        calls = []

        def fake_fetch(url, **kw):
            calls.append(url)
            return payload if not url.endswith(".sha256") else sha.encode() + b"  x\n"

        def fake_run(loader, busybox, args, timeout=20):
            if args and args[0] == "--list":
                return {"status": 0, "stdout": "sh\nls\ncp\n", "stderr": "", "error_code": None}
            return {"status": 0, "stdout": "", "stderr": "", "error_code": None}

        with patch.object(agent, "_rootfs_https_fetch", fake_fetch), \
             patch.object(agent, "_rootfs_run", fake_run):
            env_copy = dict(env)
            self.assertTrue(agent._rootfs_ensure(env_copy))
            self.assertEqual(agent._ROOTFS.state, "ready")
            self.assertEqual(len(calls), 2, "包 + 旁证")
            self.assertTrue(os.path.exists(os.path.join(env["KISAMA_ROOTFS_DIR"], ".agent-rootfs.json")))
            self.assertTrue(os.path.exists(os.path.join(env["KISAMA_ROOTFS_DIR"], "bin", "sh")))
            # marker 命中: 复用免下载
            reset_rootfs()
            calls.clear()
            env2 = dict(env)
            self.assertTrue(agent._rootfs_ensure(env2))
            self.assertEqual(calls, [], "marker 命中不下载")


class CapsAndStatusTests(unittest.TestCase):
    async def _fake_p(self):
        return {"arch": "x", "cpu_cores": 1, "cpu_name": "c", "gpu_name": "",
                "os": "o", "kernel_version": "k", "version": "v", "virtualization": "", "marks": []}

    async def _fake_local(self, v):
        return {"disk_total": 1, "mem_total": 2, "swap_total": 3}

    async def _fake_net(self):
        return {"ipv4": None, "ipv6": None}

    def test_caps_anonymous_key_absent_authenticated_present(self):
        try:
            from starlette.testclient import TestClient
        except Exception as exc:   # 最小离线环境缺 httpx2 (仅 TestClient 需要, 与 agent 运行无关)
            self.skipTest(f"starlette TestClient 不可用: {exc}")
        with patch.object(agent.Config, "get_baseinfo_p_snapshot", self._fake_p), \
             patch.object(agent.Config, "get_baseinfo_local_snapshot", self._fake_local), \
             patch.object(agent.Config, "get_baseinfo_net_snapshot", self._fake_net), \
             patch.object(agent.Config, "DEBUG", False):
            client = TestClient(agent.app)
            r = client.get("/api/baseinfo")
            j = r.json()
            self.assertNotIn("caps", j, "未认证原始 JSON 不得含 caps 键")
            self.assertIn("session_key", j)
            self.assertIsNone(j["session_key"])
            self.assertIsNone(j["noise_key"])

        with patch.object(agent.Config, "get_baseinfo_p_snapshot", self._fake_p), \
             patch.object(agent.Config, "get_baseinfo_local_snapshot", self._fake_local), \
             patch.object(agent.Config, "get_baseinfo_net_snapshot", self._fake_net), \
             patch.object(agent.Config, "DEBUG", True):
            client = TestClient(agent.app)
            r = client.get("/api/baseinfo")
            caps = r.json().get("caps")
            self.assertIsNotNone(caps)
            for k in ("runtime", "runtime_version", "shell", "shell_mode", "shell_source",
                      "shell_reason", "pty", "pty_state", "pty_reason", "rootfs", "pty_deps",
                      "managed", "persistent"):
                self.assertIn(k, caps)
            self.assertEqual(caps["runtime"], "python")
            reset_shell()
            self.assertIsNone(agent._SHELL_PROMISE, "读取 caps 不得触发 shell 解析")

    def test_status_fallback_and_loadavg_once(self):
        collector = agent.SystemInfoCollector()
        calls = {"loadavg": 0}
        orig_getloadavg = getattr(agent.psutil, "getloadavg", None)

        def fake_loadavg():
            calls["loadavg"] += 1
            return (0.5, 0.4, 0.3)

        with patch.object(agent.psutil, "getloadavg", fake_loadavg), \
             patch.object(agent.psutil, "cpu_times", side_effect=OSError("seccomp")), \
             patch.object(agent.psutil, "swap_memory", side_effect=OSError("seccomp")), \
             patch.object(agent.psutil, "pids", side_effect=OSError("seccomp")), \
             patch.object(agent.psutil, "boot_time", side_effect=OSError("seccomp")), \
             patch.object(collector, "_get_disk_info", side_effect=OSError("seccomp")), \
             patch.object(collector, "_get_tcp_connections", side_effect=OSError("seccomp")), \
             patch.object(collector, "_get_udp_connections", side_effect=OSError("seccomp")):
            info = asyncio.run(collector.get_realtime_info())
            self.assertEqual(calls["loadavg"], 1, "getloadavg 每请求只调一次")
            self.assertEqual(info["load"]["load1"], 0.5)
            self.assertEqual(info["process"], 0)
            self.assertEqual(info["uptime"], 0)
            self.assertIn("cpu", info)
            self.assertIn("connections", info)
            self.assertEqual(sorted(info.keys()), sorted(agent._status_skeleton().keys()))


class ExternalCommandDiagnosticsTests(unittest.TestCase):
    def test_summary_once(self):
        saved = dict(agent._EXT_CMD_CACHE)
        agent._EXT_CMD_CACHE.clear()
        agent._EXT_DIAG_LOGGED = False
        logs = []
        try:
            with patch.object(agent.shutil, "which", return_value=None) as which:
                miss = agent._ext_cmd_summary_once(logs.append)
                again = agent._ext_cmd_summary_once(logs.append)
            self.assertTrue(len(miss) >= 1)
            self.assertEqual(again, [])
            self.assertEqual(which.call_count, len(set(agent._EXT_CMD_CACHE)), "每命令只查一次")
            self.assertTrue(any("外部命令缺失" in x for x in logs))
        finally:
            agent._EXT_CMD_CACHE.clear()
            agent._EXT_CMD_CACHE.update(saved)
            agent._EXT_DIAG_LOGGED = False


if __name__ == "__main__":
    unittest.main(verbosity=2)
