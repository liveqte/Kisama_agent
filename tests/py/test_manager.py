#!/usr/bin/env python3
"""管理器协议 (0.7.3 起, docs/API.MD 十五) 离线单元测试 —— py 端 agent 一侧的纯逻辑。

覆盖:
1. 版本号比较: 纯数字段按整数 (0.7.10 > 0.7.9), 端后缀不参与, "07" 与 "7" 相等
2. 数据目录口径与 TaskStore 生效路径逐例对账: 真实环境变量 / 仅 .env / 环境变量优先 /
   环境变量存在但为空 (≠ 未设置) / off 取值 / 缺省 $HOME/.tmp / 相对路径
3. 文件头提取与注入: 与 panel buildPyEnvHeader / extractPersistEnvEntries 同构互认 (逐字一致),
   整行形态, 首次出现优先, 键限白名单, 转义往返
4. 载荷准备: 已含文件头原样使用; 否则继承当前脚本头部并叠加请求 env; 非 UTF-8 拒绝
5. path 边界: 必须是数据目录内的普通文件绝对路径
6. 路由门禁: tempkey → 403 先于模式判定; alone → 409; 入参校验先于任何下载

全部离线: 不起进程、不联网、不改动仓库文件。
"""

import asyncio
import io
import json
import os
import re
import shutil
import sys
import tempfile
import types
import unittest
from contextlib import contextmanager, redirect_stderr
from pathlib import Path
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "py"))

import agent

KEY = "11" * 32   # 合法 KSTORE_KEY (hex), 让 TaskStore 在非 off 场景下启用, 以便对账其生效路径
NL = "\n"


@contextmanager
def environ(**kv):
    """临时设置环境变量; 值为 None 表示删除。"""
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


# ---- panel agent-source.ts 的同名实现, 按源码照抄作为互认基准 (只认 PERSIST 白名单, 不含公钥键) ----
PERSIST_ENV_KEYS = ("KPORT", "KMODE", "KPATH", "KNAME", "KNAME_KEY", "KHUB", "KHUB_PORTS", "KHUB_GROUP",
                    "KSTORE_KEY", "KSTORE")
_JSON_STR = r'"(?:[^"\\]|\\.)*"'
PANEL_PY_LINE_RE = re.compile(r"^[\t ]*(?:_os\.environ\[" + _JSON_STR + r"\]\s*=\s*" + _JSON_STR + r"\s*;?[\t ]*)+$")
PANEL_PAIR_RE = re.compile(r"_os\.environ\[(" + _JSON_STR + r")\]\s*=\s*(" + _JSON_STR + r")\s*;?")


def panel_extract(header_text):
    entries, seen = [], set()
    for line in header_text.split("\n"):
        if not PANEL_PY_LINE_RE.match(line):
            continue
        for key, value in PANEL_PAIR_RE.findall(line):
            key, value = json.loads(key), json.loads(value)
            if key in PERSIST_ENV_KEYS and key not in seen:
                seen.add(key)
                entries.append((key, value))
    return entries


def panel_build(entries, script_content):
    if not entries:
        return ""
    block = NL.join(["import os as _os"] +
                    [f'_os.environ[{json.dumps(k)}] = {json.dumps(v)}' for k, v in entries]) + NL
    if script_content.startswith("#!"):
        nl = script_content.find(NL)
        return script_content + NL + block if nl == -1 else script_content[:nl + 1] + block + script_content[nl + 1:]
    return block + script_content


def norm(p):
    return os.path.normcase(os.path.realpath(p))


class TestVersionCompare(unittest.TestCase):
    CASES = [
        ("0.7.3", "0.7.3", 0), ("0.7.3-python", "0.7.3", 0), ("0.7.10", "0.7.9", 1),
        ("0.7.9", "0.7.10", -1), ("0.8", "0.7.9", 1), ("1.0", "0.9.9", 1), ("0.7", "0.7.1", -1),
        ("1.0.0.1", "1.0.0", 1), ("07", "7", 0), ("1.0.a", "1.0.b", -1), ("1.0.1", "1.0.x", -1),
        ("0.7.3-beta", "0.7.3", 0), ("0.7.3+build.1", "0.7.3", 0),
    ]

    def test_compare(self):
        for a, b, want in self.CASES:
            ka, kb = agent._mgr_version_key(a), agent._mgr_version_key(b)
            got = (ka > kb) - (ka < kb)
            self.assertEqual(got, want, f"{a} vs {b}")
            self.assertEqual((kb > ka) - (kb < ka), -want, f"{b} vs {a} 应反对称")

    def test_protocol_constants(self):
        self.assertEqual((agent._MGR_EXIT_RESTART, agent._MGR_EXIT_SWITCH, agent._MGR_END), (80, 81, "python"))
        self.assertEqual(set(agent._MGR_HEADER_KEYS), set(PERSIST_ENV_KEYS) | {"ECDSA_PUBKEY", "ECIES_PUBKEY"})
        for bad in ("", "../x", "a b", "1.2;3", "x" * 33):
            self.assertIsNone(agent._MGR_VERSION_RE.match(bad), bad)
        self.assertIsNotNone(agent._MGR_VERSION_RE.match("0.7.3-python"))

    def test_switch_fail_reason(self):
        """切换窗口内失败的 .last.reason: 拉起即败带 OS 错误原文 / 未就绪写超时秒数 / 信号致死写信号号 / 普通退出写退出码。
        此前三种结局共用一句"未能在 N 秒内稳定运行", 与事实不符 (2026-12-31 arm64 节点实测: 安装到回滚不到 1 秒)"""
        reason = agent._mgr_switch_fail_reason
        self.assertEqual(reason(None, "无法拉起: [Errno 8] Exec format error: '/root/.tmp/kisama-agent-python'"),
                         "新版本无法拉起: [Errno 8] Exec format error: '/root/.tmp/kisama-agent-python'")
        self.assertEqual(reason(None, "未能在 120 秒内就绪"), "新版本未能在 120 秒内就绪")
        self.assertEqual(reason(3, ""), "新版本启动后退出 (code=3)")
        if os.name != "nt":
            # 类 Unix: os.waitstatus_to_exitcode 对信号致死返回负的信号号, 不得再记成就绪超时
            self.assertEqual(reason(-9, ""), "新版本被信号终止 (signal 9 SIGKILL)")
            self.assertEqual(reason(-11, ""), "新版本被信号终止 (signal 11 SIGSEGV)")
        for code, detail in ((None, "无法拉起: x"), (None, "未能在 120 秒内就绪"), (-9, ""), (3, "")):
            self.assertNotIn("稳定运行", reason(code, detail), (code, detail))


class TestDataDir(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp(prefix="kisama-mgr-unit-")
        self.addCleanup(shutil.rmtree, self.tmp, True)
        self.home = os.path.join(self.tmp, "home")
        self.app = os.path.join(self.tmp, "home", "app")
        os.makedirs(self.app)
        self.launch = os.path.join(self.app, "agent.py")
        Path(self.launch).write_text("#!/usr/bin/env python3" + NL, encoding="utf-8")
        self.default = os.path.join(self.home, ".tmp")

    def dotenv(self, text):
        """写启动文件同目录的 .env; None 表示删除"""
        target = os.path.join(self.app, ".env")
        if text is None:
            os.remove(target)
        else:
            with open(target, "w", encoding="utf-8", newline=NL) as f:
                f.write(text)

    def load_dotenv_like_child(self):
        """模拟子进程启动: agent 模块导入时把启动文件同目录的 .env 并入 os.environ (setdefault, 真实环境变量优先)"""
        with patch.object(agent, "__file__", self.launch):
            agent._load_dotenv()

    def check(self, expect):
        """管理器数据目录必须等于 TaskStore 实际生效路径所在目录 (off / 未启用时为缺省 $HOME/.tmp)"""
        store = agent.TaskStore()
        store_dir = (os.path.dirname(os.path.abspath(store.path)) if store.enabled
                     else os.path.join(agent.TaskStore._home_dir(), ".tmp"))
        self.assertEqual(norm(agent._mgr_data_dir(self.launch)), norm(expect), "管理器数据目录")
        self.assertEqual(norm(store_dir), norm(expect), "TaskStore 生效路径所在目录")

    def test_kstore_root_and_legacy_dotenv(self):
        root = os.path.join(self.tmp, "root")
        legacy = os.path.join(self.tmp, "legacy", "store.enc")
        base = dict(KSTORE_KEY=KEY, USERPROFILE=self.home, HOME=self.home, KISAMA_MANAGED=None, KNAME=None)
        # 新语义: KSTORE 即数据根目录 (协议文件与任务库 <root>/store.enc 都在其下)
        with environ(KSTORE=root, **base):
            self.check(root)
        # 旧语义兼容: 以 store.enc 结尾的文件路径取所在目录
        with environ(KSTORE=legacy, **base):
            self.check(os.path.dirname(legacy))

    def test_env_then_dotenv(self):
        a, b = os.path.join(self.tmp, "a", "store.enc"), os.path.join(self.tmp, "b", "store.enc")
        base = dict(KSTORE_KEY=KEY, USERPROFILE=self.home, HOME=self.home, KISAMA_MANAGED=None, KNAME=None)
        with environ(KSTORE=a, **base):
            self.check(os.path.dirname(a))
            # KSTORE 仅在启动文件同目录的 .env (export 前缀 + 引号都要认)
            self.dotenv("# 注释" + NL + 'export KSTORE = "' + b + '"' + NL + "KNAME=n" + NL)
            with environ(KSTORE=None):
                self.load_dotenv_like_child()
                self.check(os.path.dirname(b))
                # 真实环境变量优先于 .env (setdefault 不覆盖已有值)
                with environ(KSTORE=a):
                    self.load_dotenv_like_child()
                    self.check(os.path.dirname(a))
                # 真实环境变量存在但为空 ≠ 未设置: .env 不填补, 两边同取缺省目录
                with environ(KSTORE=""):
                    self.load_dotenv_like_child()
                    self.check(self.default)
            # .env 里显式关闭 → 缺省 $HOME/.tmp: 管理器自己读 .env 的结论, 与 .env 并入环境后的 TaskStore 一致
            for text in ("KSTORE=off" + NL, "KSTORE=0" + NL, "KSTORE = NONE" + NL, 'KSTORE="false"' + NL):
                self.dotenv(text)
                with environ(KSTORE=None):
                    self.assertEqual(norm(agent._mgr_data_dir(self.launch)), norm(self.default), text)
                    self.load_dotenv_like_child()
                    self.check(self.default)
            # .env 里没有 KSTORE / 没有 .env → 缺省 $HOME/.tmp
            for text in ("", None):
                self.dotenv(text)
                with environ(KSTORE=None):
                    self.check(self.default)
            # 环境变量里的 off 取值同样优先于 .env
            self.dotenv("KSTORE=" + b + NL)
            for off in ("off", "0", "none", "false", " FALSE "):
                with environ(KSTORE=off):
                    self.check(self.default)

    def test_relative_store_follows_cwd(self):
        cwd = os.getcwd()
        self.addCleanup(os.chdir, cwd)
        os.chdir(self.tmp)
        with environ(KSTORE=os.path.join("rel", "store.enc"), KSTORE_KEY=KEY, USERPROFILE=self.home, HOME=self.home):
            self.check(os.path.join(self.tmp, "rel"))


class TestEnvHeader(unittest.TestCase):
    ENTRIES = [("ECDSA_PUBKEY", "AxLjwYMr0CZ1W5HkfakURXdgpUVqbgJUirB4ZkRZu7k3"), ("KPORT", "18082"), ("KMODE", "3"),
               ("KNAME", 'say "hi" \\ bye'), ("KSTORE", "/srv/k/store.enc"), ("KNAME_KEY", "秘密"),
               ("KSTORE_KEY", KEY)]

    def test_build_matches_panel_byte_for_byte(self):
        for content in ("#!/usr/bin/env python3" + NL + "import sys" + NL + "print(1)" + NL,
                        "#!/usr/bin/env python3\r\nimport sys" + NL,   # 仅首行带 CR: 与 panel 同样只认 LF
                        "import sys" + NL,                            # 无 shebang: 文件头置于最前
                        "#!/usr/bin/env python3",                      # 单行无换行
                        ""):
            mine = agent._mgr_build_env_header(content, dict(self.ENTRIES))
            self.assertEqual(mine, panel_build(self.ENTRIES, content))
            where = mine.index(NL) + 1 if content.startswith("#!") else 0
            self.assertEqual(mine.index("import os as _os"), where)
        self.assertEqual(agent._mgr_build_env_header("x" + NL, {}), "x" + NL)   # 无条目原样返回

    def test_panel_built_header_is_extracted(self):
        script = "#!/usr/bin/env python3" + NL + "# -*- coding: utf-8 -*-" + NL + "import sys" + NL
        built = panel_build(self.ENTRIES, script)
        self.assertEqual(agent._mgr_extract_env_header(built), dict(self.ENTRIES))

    def test_agent_built_header_is_extracted_by_panel(self):
        built = agent._mgr_build_env_header("#!/usr/bin/env python3" + NL + "print(1)" + NL, dict(self.ENTRIES))
        self.assertEqual(panel_extract(built), [(k, v) for k, v in self.ENTRIES if k in PERSIST_ENV_KEYS])

    def test_whole_line_first_wins_whitelist(self):
        text = NL.join([
            '_os.environ["KNAME"] = "first"',
            '_os.environ["KNAME"] = "second"; _os.environ["KMODE"] = "1"',
            '    _os.environ["KPATH"] = "/a/b"  ',                          # 行首缩进允许
            '_os.environ["PATH"] = "/evil"',                                 # 非白名单键
            'if True: _os.environ["KNAME"] = "x"',                           # 非整行形态
            '_os.environ["KNAME"] = os.environ.get("KNAME", "")',            # 值不是字面量
            '_os.environ["KNAME"] = "tail" ; print(1)',                      # 行尾还有代码
        ])
        self.assertEqual(agent._mgr_extract_env_header(text),
                         {"KNAME": "first", "KMODE": "1", "KPATH": "/a/b"})

    def test_prepare_text(self):
        headered = panel_build(self.ENTRIES, "#!/usr/bin/env python3" + NL + "print(1)" + NL).encode("utf-8")
        self.assertEqual(agent._mgr_prepare_text(headered, {"KNAME": "override"}), headered)   # 已含文件头: 原样
        with tempfile.TemporaryDirectory(prefix="kisama-mgr-unit-") as d:
            current = os.path.join(d, "agent.py")
            with open(current, "w", encoding="utf-8", newline=NL) as f:
                f.write(panel_build([("ECDSA_PUBKEY", "OLD"), ("KNAME", "inherit"), ("KMODE", "3")],
                                    "#!/usr/bin/env python3" + NL + "print(1)" + NL))
            with patch.object(agent, "__file__", current):
                raw = ("#!/usr/bin/env python3" + NL + "print(2)" + NL).encode("utf-8")
                out = agent._mgr_prepare_text(raw, {"ECDSA_PUBKEY": "NEW", "KNAME": "override"})
            text = out.decode("utf-8")
            # 继承当前脚本头部条目, 请求 env 覆盖同名条目; 正文不变, 文件头紧跟 shebang
            self.assertEqual(agent._mgr_extract_env_header(text),
                             {"ECDSA_PUBKEY": "NEW", "KNAME": "override", "KMODE": "3"})
            self.assertTrue(text.startswith("#!/usr/bin/env python3" + NL + "import os as _os" + NL))
            self.assertTrue(text.endswith("print(2)" + NL))
        with self.assertRaises(agent._MgrUpgradeError) as ctx:
            agent._mgr_prepare_text(b"\xff\xfe\x00bad", None)
        self.assertEqual((ctx.exception.status_code, ctx.exception.code), (422, "invalid_payload"))


class TestChildEnvBase(unittest.TestCase):
    """管理器拉子进程前重建基础环境: 文件头注入键与 _load_dotenv 填充键剔除, 真实环境变量保留"""

    def test_header_and_dotenv_keys_stripped(self):
        with tempfile.TemporaryDirectory(prefix="kisama-mgr-unit-") as d:
            launch = os.path.join(d, "agent.py")
            Path(launch).write_text(
                "#!/usr/bin/env python3" + NL + "import os as _os" + NL +
                '_os.environ["KPORT"] = "18082"' + NL + '_os.environ["KNAME"] = "from-header"' + NL +
                "print(1)" + NL, encoding="utf-8")
            with environ(KPORT="18082", KNAME="from-header", OTHER="keep"):
                saved = set(agent._DOTENV_INJECTED_KEYS)
                agent._DOTENV_INJECTED_KEYS.clear()
                try:
                    base = agent._mgr_child_env_base(launch)
                    self.assertEqual(base.get("OTHER"), "keep")
                    self.assertNotIn("KPORT", base, "头注入键从子进程基础环境剔除")
                    self.assertNotIn("KNAME", base)
                    with environ(KSTORE_KEY="11" * 32, OTHER="keep"):
                        agent._DOTENV_INJECTED_KEYS.add("KSTORE_KEY")
                        base2 = agent._mgr_child_env_base(launch)
                    self.assertNotIn("KSTORE_KEY", base2)
                    self.assertEqual(base2.get("OTHER"), "keep")
                finally:
                    agent._DOTENV_INJECTED_KEYS.clear()
                    agent._DOTENV_INJECTED_KEYS.update(saved)


class TestReplaceRetry(unittest.TestCase):
    """协议文件原子写在 Windows 上会撞上"目标正被读方打开"的瞬间 (panel 轮询状态时 agent 就在读这些文件):
    必须退避重试到成功, 不能丢写; 非瞬时错误不得空转"""

    @staticmethod
    def flaky(failures, error):
        real = os.replace
        calls = []

        def replace(src, dst):
            calls.append(src)
            if len(calls) <= failures:
                raise error
            return real(src, dst)
        return replace, calls

    def test_retries_transient_then_succeeds(self):
        with tempfile.TemporaryDirectory(prefix="kisama-mgr-unit-") as d:
            src, dst = os.path.join(d, "a.tmp"), os.path.join(d, "a")
            Path(src).write_text("new", encoding="utf-8")
            Path(dst).write_text("old", encoding="utf-8")
            replace, calls = self.flaky(3, PermissionError(13, "Access is denied"))
            with patch("os.replace", replace), patch("time.sleep") as slept:
                agent._mgr_replace(src, dst)
            self.assertEqual((len(calls), slept.call_count), (4, 3))
            self.assertEqual(Path(dst).read_text(encoding="utf-8"), "new")

    def test_gives_up_after_retry_window(self):
        with tempfile.TemporaryDirectory(prefix="kisama-mgr-unit-") as d:
            src, dst = os.path.join(d, "a.tmp"), os.path.join(d, "a")
            Path(src).write_text("new", encoding="utf-8")
            Path(dst).write_text("old", encoding="utf-8")
            replace, calls = self.flaky(10 ** 6, PermissionError(13, "Access is denied"))
            with patch("os.replace", replace), patch("time.sleep") as slept:
                with self.assertRaises(PermissionError):
                    agent._mgr_replace(src, dst)
            self.assertEqual((len(calls), slept.call_count), (13, 12))   # 1 次 + 12 次重试
            # 非瞬时错误: 立即抛出, 不重试
            replace, calls = self.flaky(10 ** 6, FileNotFoundError(2, "No such file"))
            with patch("os.replace", replace), patch("time.sleep") as slept:
                with self.assertRaises(FileNotFoundError):
                    agent._mgr_replace(src, dst)
            self.assertEqual((len(calls), slept.call_count), (1, 0))

    def test_failed_write_leaves_no_temp_file(self):
        with tempfile.TemporaryDirectory(prefix="kisama-mgr-unit-") as d:
            target = os.path.join(d, "kisama-agent-python.last")
            Path(target).write_text("old", encoding="utf-8")
            replace, _ = self.flaky(10 ** 6, PermissionError(13, "Access is denied"))
            with environ(KISAMA_MANAGED=d), patch("os.replace", replace), patch("time.sleep"):
                with self.assertRaises(PermissionError):
                    agent._mgr_write_json(target, {"result": "ok"})
                with self.assertRaises(PermissionError):
                    agent._mgr_write_new(b"payload")
            self.assertEqual(os.listdir(d), ["kisama-agent-python.last"])   # 旧文件原样, 不留 .tmp
            self.assertEqual(Path(target).read_text(encoding="utf-8"), "old")


class TestPathBoundary(unittest.TestCase):
    def setUp(self):
        self.data = tempfile.mkdtemp(prefix="kisama-mgr-unit-")
        self.outside = tempfile.mkdtemp(prefix="kisama-mgr-unit-out-")
        self.addCleanup(shutil.rmtree, self.data, True)
        self.addCleanup(shutil.rmtree, self.outside, True)
        self.good = os.path.join(self.data, "kisama-agent-python.in")
        with open(self.good, "wb") as f:
            f.write(b"payload")
        with open(os.path.join(self.outside, "x.bin"), "wb") as f:
            f.write(b"payload")
        ctx = environ(KISAMA_MANAGED=self.data)
        ctx.__enter__()
        self.addCleanup(ctx.__exit__, None, None, None)

    def rejected(self, path):
        with self.assertRaises(agent._MgrUpgradeError) as ctx:
            agent._mgr_resolve_in_data(path)
        return ctx.exception.status_code, ctx.exception.code

    def test_boundary(self):
        self.assertEqual(norm(agent._mgr_resolve_in_data(self.good)), norm(self.good))
        self.assertEqual(norm(agent._mgr_path(".new")), norm(os.path.join(self.data, "kisama-agent-python.new")))
        for bad, why in ((os.path.join(self.outside, "x.bin"), "数据目录之外"),
                         ("kisama-agent-python.in", "相对路径"),
                         (self.data, "目录"),
                         (os.path.join(self.data, "missing"), "不存在"),
                         (self.data + "-evil" + os.sep + "x.bin", "前缀相同但不是子路径")):
            self.assertEqual(self.rejected(bad), (422, "invalid_path"), why)

    def test_alone_has_no_protocol_paths(self):
        with environ(KISAMA_MANAGED=None):
            self.assertEqual(agent._mgr_dir(), "")


class TestRouteGates(unittest.TestCase):
    """直接调用路由函数 (不起服务): 门禁次序与响应形态"""

    UNSET = object()

    def request(self, key_source=None, body=None):
        """最小 Request: state.key_source 供门禁读取; json() 协程返回请求体 (body 为异常实例时模拟畸形 JSON)"""
        state = types.SimpleNamespace()
        if key_source is not None:
            state.key_source = key_source

        async def json_body():
            if isinstance(body, Exception):
                raise body
            return body
        return types.SimpleNamespace(state=state, json=json_body)

    @staticmethod
    def body(resp):
        """JSONResponse → (状态码, 解析后的 body); 直接返回 dict 的成功响应按 200 处理"""
        if isinstance(resp, dict):
            return 200, resp
        return resp.status_code, json.loads(resp.body)

    def upgrade(self, key_source=None, raw=UNSET, **fields):
        body = {"version": "9.0.0", "sha256": "0" * 64, **fields} if raw is TestRouteGates.UNSET else raw
        return asyncio.run(agent.upgrade_agent(self.request(key_source, body)))

    def restart(self, key_source=None):
        return asyncio.run(agent.restart_agent(self.request(key_source)))

    def test_tempkey_denied_before_mode_check(self):
        for managed in (None, tempfile.gettempdir()):
            with environ(KISAMA_MANAGED=managed):
                status, body = self.body(self.upgrade("temp", path="/x"))
                self.assertEqual((status, body["code"]), (403, "static_key_required"))
                self.assertEqual(self.body(self.restart("temp"))[0], 403)
                status, body = self.body(self.upgrade("temp", raw=ValueError("Expecting value")))
                self.assertEqual((status, body["code"]), (403, "static_key_required"), "畸形请求体不改变门禁次序")
                # DEBUG 模式不标 key_source, 视同静态: 不会因缺失属性被拒
                status, body = self.body(self.upgrade(None, path="/x"))
                self.assertNotEqual(body.get("code"), "static_key_required")

    def test_alone_mode_is_409(self):
        with environ(KISAMA_MANAGED=None):
            for resp in (self.upgrade(path="/x"), self.restart(), self.upgrade(raw=ValueError("Expecting value"))):
                status, body = self.body(resp)     # 畸形请求体同样是 409: 模式门禁先于入参解析
                self.assertEqual((status, body["status"], body["code"]), (409, "error", "unsupported_mode"))
            body = asyncio.run(agent.get_upgrade_status(self.request()))
            self.assertEqual((body["status"], body["mode"], body["version"]),
                             ("ok", "alone", agent.Config.AGENT_VERSION))
            self.assertIsNone(body["data_dir"], "alone 模式不得暴露协议目录")
            self.assertIsNone(body["staging"])
            self.assertTrue(body["message"])

    def test_managed_status_shape(self):
        data = tempfile.mkdtemp(prefix="kisama-mgr-unit-")
        self.addCleanup(shutil.rmtree, data, True)
        with environ(KISAMA_MANAGED=data):
            body = asyncio.run(agent.get_upgrade_status(self.request()))
            self.assertEqual((body["mode"], body["data_dir"]), ("managed", data))
            self.assertEqual(norm(body["staging"]), norm(os.path.join(data, "kisama-agent-python.new")))
            self.assertIsNone(body["pending"])
            self.assertIsNone(body["last"])
            self.assertNotIn("message", body)

    def test_upgrade_input_validation_before_any_io(self):
        data = tempfile.mkdtemp(prefix="kisama-mgr-unit-")
        self.addCleanup(shutil.rmtree, data, True)
        dead = "http://127.0.0.1:9/x"                       # discard 端口: 连不上, 且离线
        with environ(KISAMA_MANAGED=data):
            cases = [({"version": "../x", "url": dead}, 422, "invalid_version"),
                     ({"sha256": "zz", "url": dead}, 422, "invalid_sha256"),
                     ({"path": None}, 422, "invalid_request"),                           # 两者都没给
                     ({"url": dead, "path": "/x"}, 422, "invalid_request"),              # 两者都给
                     ({"url": dead, "env": {"PATH": "/x"}}, 422, "invalid_env"),
                     ({"url": "ftp://127.0.0.1/1"}, 422, "invalid_url"),
                     ({"url": "http:///no-host"}, 422, "invalid_url"),
                     ({"url": dead, "version": "0.0.1"}, 422, "downgrade_not_allowed")]
            for fields, status, code in cases:
                with self.subTest(fields=fields):
                    # 校验必须在发起下载之前完成: 带死的 url 也不会被"下载失败"顶替
                    got = self.body(self.upgrade(**fields))
                    self.assertEqual((got[0], got[1]["code"]), (status, code), got)
            # 请求体不是 JSON 对象: 畸形 JSON / 数组 / 标量 / 缺字段 / 类型不符 → 422 invalid_request,
            # 错误体形态同其余四端 (不走框架的 {"detail": [...]} 形参校验)
            for raw in (ValueError("Expecting value"), [1, 2], "text", {"version": "9.0.0", "url": dead},
                        {"version": 123, "sha256": "0" * 64, "url": dead}):
                with self.subTest(raw=raw):
                    got = self.body(self.upgrade(raw=raw))
                    self.assertEqual((got[0], got[1]["status"], got[1]["code"]), (422, "error", "invalid_request"))
            # 目标等于当前版本: 空操作, 不触碰文件系统
            status, body = self.body(self.upgrade(path="/nonexistent", version=agent.Config.AGENT_VERSION))
            self.assertEqual((status, body["result"]), (200, "already_current"))
            self.assertFalse(os.path.exists(os.path.join(data, "kisama-agent-python.switch")))


class TestManagerLogLevel(unittest.TestCase):
    """管理器日志分级 (docs/API.MD 15.2): 缺省阈值 3 仅 ERROR, INFO 启动日志缺省不输出;
    阈值取值口径同 3.4 (LOG_LEVEL 显式 0~3 / py 高位频道 11~15 按 INFO; DEBUG=true 接管 0)"""

    def setUp(self):
        self.tmp = tempfile.mkdtemp(prefix="kisama-mgr-log-")
        self.addCleanup(shutil.rmtree, self.tmp, True)
        self.launch = os.path.join(self.tmp, "agent.py")
        Path(self.launch).write_text("#!/usr/bin/env python3" + NL, encoding="utf-8")

    def dotenv(self, text):
        target = os.path.join(self.tmp, ".env")
        if text is None:
            if os.path.exists(target):
                os.remove(target)
        else:
            with open(target, "w", encoding="utf-8", newline=NL) as f:
                f.write(text)

    def test_level_resolution(self):
        self.dotenv(None)
        # 缺省: 未设 LOG_LEVEL/DEBUG -> 3 (仅 ERROR)
        with environ(LOG_LEVEL=None, DEBUG=None):
            self.assertEqual(agent._mgr_log_level(self.launch), agent._MGR_LOG_ERROR)
            for raw, want in (("0", 0), ("1", 1), ("2", 2), ("3", 3), (" 2 ", 2), ("11", 1), ("15", 1)):
                with self.subTest(LOG_LEVEL=raw), environ(LOG_LEVEL=raw):
                    self.assertEqual(agent._mgr_log_level(self.launch), want)
            for bad in ("abc", "4", "-1", "16", "10"):
                with self.subTest(LOG_LEVEL=bad), environ(LOG_LEVEL=bad):
                    self.assertEqual(agent._mgr_log_level(self.launch), agent._MGR_LOG_ERROR)
            # DEBUG=true 接管为 0; 显式 LOG_LEVEL 优先
            for debug in ("true", "TRUE", " True "):
                with self.subTest(DEBUG=debug), environ(LOG_LEVEL=None, DEBUG=debug):
                    self.assertEqual(agent._mgr_log_level(self.launch), agent._MGR_LOG_DEBUG)
            with environ(LOG_LEVEL="2", DEBUG="true"):
                self.assertEqual(agent._mgr_log_level(self.launch), agent._MGR_LOG_WARN)
            with environ(LOG_LEVEL=None, DEBUG="false"):
                self.assertEqual(agent._mgr_log_level(self.launch), agent._MGR_LOG_ERROR)

    def test_dotenv_and_env_priority(self):
        with environ(LOG_LEVEL=None, DEBUG=None):
            self.dotenv("LOG_LEVEL=1" + NL)
            self.assertEqual(agent._mgr_log_level(self.launch), agent._MGR_LOG_INFO)
            # 真实环境变量优先于 .env
            with environ(LOG_LEVEL="2"):
                self.assertEqual(agent._mgr_log_level(self.launch), agent._MGR_LOG_WARN)
            # 环境变量存在但为空: 不读 .env 的 LOG_LEVEL (回落 DEBUG / 缺省 3)
            with environ(LOG_LEVEL=""):
                self.assertEqual(agent._mgr_log_level(self.launch), agent._MGR_LOG_ERROR)
        # .env 的 DEBUG=true 同样接管
        with environ(LOG_LEVEL=None, DEBUG=None):
            self.dotenv("DEBUG=true" + NL)
            self.assertEqual(agent._mgr_log_level(self.launch), agent._MGR_LOG_DEBUG)

    def test_gating_and_format(self):
        self.dotenv(None)

        def emit(level, msg, env):
            buf = io.StringIO()
            merged = {"LOG_LEVEL": None, "DEBUG": None}
            merged.update(env)
            with environ(**merged), redirect_stderr(buf):
                agent._mgr_log(msg, level, self_path=self.launch)
            return buf.getvalue()

        # 缺省阈值 3: INFO/WARN 静默, 仅 ERROR 输出且格式不变 (前缀 + 原文, 不追加 [级别] 标签)
        self.assertEqual(emit(agent._MGR_LOG_INFO, "管理模式启动", {}), "")
        self.assertEqual(emit(agent._MGR_LOG_WARN, "数据目录回退", {}), "")
        self.assertEqual(emit(agent._MGR_LOG_ERROR, "无法拉起子进程", {}),
                         "[kisama-manager] 无法拉起子进程" + NL)
        # LOG_LEVEL=1 (INFO): INFO 及以上输出 (INFO / WARN / ERROR)
        self.assertEqual(emit(agent._MGR_LOG_INFO, "管理模式启动", {"LOG_LEVEL": "1"}),
                         "[kisama-manager] 管理模式启动" + NL)
        self.assertEqual(emit(agent._MGR_LOG_WARN, "数据目录回退", {"LOG_LEVEL": "1"}),
                         "[kisama-manager] 数据目录回退" + NL)
        # LOG_LEVEL=2: WARN 及以上输出
        self.assertEqual(emit(agent._MGR_LOG_WARN, "数据目录回退", {"LOG_LEVEL": "2"}),
                         "[kisama-manager] 数据目录回退" + NL)
        # DEBUG=true: 未显式 LOG_LEVEL 时 INFO 输出; 显式 LOG_LEVEL=3 仍以显式为准
        self.assertEqual(emit(agent._MGR_LOG_INFO, "管理模式启动", {"DEBUG": "true"}),
                         "[kisama-manager] 管理模式启动" + NL)
        self.assertEqual(emit(agent._MGR_LOG_INFO, "管理模式启动", {"DEBUG": "true", "LOG_LEVEL": "3"}), "")


if __name__ == "__main__":
    unittest.main(verbosity=2)
