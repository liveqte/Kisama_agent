"""TaskStore 任务持久化单测 (0.5.7, 不启动 agent, docs/API.MD 7.1)

运行: python tests/py/test_task_store.py
"""
import base64
import os
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "py"))

import agent  # noqa: E402

TEST_KEY_HEX = "aa" * 32
TEST_KEY_B64 = base64.b64encode(bytes(range(32))).decode("ascii")


def make_store(tmp_dir, key=TEST_KEY_HEX, path=None, extra_env=None):
    """在隔离环境下构造 TaskStore"""
    env = {
        "KSTORE": path if path is not None else str(Path(tmp_dir) / "store.enc"),
        "KSTORE_KEY": key,
    }
    env.update(extra_env or {})
    with mock.patch.dict(os.environ, env, clear=False):
        return agent.TaskStore()


class TaskStoreKeyTest(unittest.TestCase):
    """KSTORE_KEY 解析: hex / base64 / 非法输入一律 fail-closed"""

    def test_hex_key(self):
        s = make_store(tempfile.mkdtemp(), key=TEST_KEY_HEX)
        self.assertTrue(s.enabled)
        self.assertEqual(s.key, bytes.fromhex(TEST_KEY_HEX))

    def test_base64_key(self):
        s = make_store(tempfile.mkdtemp(), key=TEST_KEY_B64)
        self.assertTrue(s.enabled)
        self.assertEqual(s.key, bytes(range(32)))

    def test_invalid_key_disables(self):
        for bad in ["short", "zz" * 32, "AA" * 31, "!" * 44]:
            s = make_store(tempfile.mkdtemp(), key=bad)
            self.assertFalse(s.enabled, f"key={bad!r} 应判定非法")
            self.assertIsNone(s.path)

    def test_missing_key_disables(self):
        d = tempfile.mkdtemp()
        with mock.patch.dict(os.environ, {"KSTORE": str(Path(d) / "store.enc"), "KSTORE_KEY": ""}, clear=False):
            os.environ.pop("KSTORE_KEY", None)
            s = agent.TaskStore()
        self.assertFalse(s.enabled)

    def test_off_disables_even_with_key(self):
        d = tempfile.mkdtemp()
        for off in ["off", "0", "OFF", "false"]:
            s = make_store(d, path=off)
            self.assertFalse(s.enabled, f"KSTORE={off} 应关闭持久化")

    def test_default_path_under_home(self):
        d = tempfile.mkdtemp()
        with mock.patch.dict(os.environ, {"KSTORE_KEY": TEST_KEY_HEX, "HOME": d, "USERPROFILE": d}, clear=False):
            os.environ.pop("KSTORE", None)
            s = agent.TaskStore()
        self.assertTrue(s.enabled)
        self.assertEqual(Path(s.path), Path(d) / ".tmp" / "store.enc")

    def test_kstore_is_root_dir_with_legacy_compat(self):
        d = tempfile.mkdtemp()
        # 新语义: KSTORE 即运行时数据根目录, 任务库固定落在 <root>/store.enc
        s = make_store(d, path=d)
        self.assertTrue(s.enabled)
        self.assertEqual(Path(s.path), Path(d) / "store.enc")
        self.assertTrue(s.save(["echo root"], {}))
        self.assertTrue((Path(d) / "store.enc").is_file())
        # 旧语义兼容: 取值仍指向 store.enc 文件路径时取所在目录, 任务库位置不变
        legacy = make_store(d, path=str(Path(d) / "store.enc"))
        self.assertTrue(legacy.enabled)
        self.assertEqual(Path(legacy.path), Path(d) / "store.enc")
        onetasks, _ = legacy.load()
        self.assertEqual(onetasks, ["echo root"])


class TaskStoreRoundTripTest(unittest.TestCase):

    def setUp(self):
        self.dir = tempfile.mkdtemp(prefix="kisama_store_")
        self.store = make_store(self.dir)

    def tearDown(self):
        import shutil
        shutil.rmtree(self.dir, ignore_errors=True)

    def test_load_missing_file_returns_empty(self):
        onetasks, crontasks = self.store.load()
        self.assertEqual(onetasks, [])
        self.assertEqual(crontasks, {})

    def test_save_load_roundtrip(self):
        self.assertTrue(self.store.save(["echo one", "python -c \"print(1)\"\necho two"], {"*/5 * * * *": "echo hi"}))
        self.assertIsNotNone(self.store.last_saved_at)
        fresh = make_store(self.dir)
        onetasks, crontasks = fresh.load()
        self.assertEqual(onetasks, ["echo one", "python -c \"print(1)\"\necho two"])
        self.assertEqual(crontasks, {"*/5 * * * *": "echo hi"})

    def test_ciphertext_not_plaintext(self):
        self.store.save(["secret-cmd-marker"], {})
        payload = (Path(self.dir) / "store.enc").read_text(encoding="utf-8")
        self.assertNotIn("secret-cmd-marker", payload)
        self.assertIn("ciphertext", base64.b64decode(payload).decode("utf-8"))

    def test_corrupt_file_quarantined(self):
        self.store.save(["cmd"], {})
        target = Path(self.dir) / "store.enc"
        target.write_text("definitely-not-a-valid-payload", encoding="utf-8")
        onetasks, crontasks = self.store.load()
        self.assertEqual(onetasks, [])
        self.assertEqual(crontasks, {})
        bads = list(Path(self.dir).glob("store.enc.bad-*"))
        self.assertEqual(len(bads), 1, "损坏文件应被隔离改名")

    def test_wrong_key_quarantined(self):
        self.store.save(["cmd"], {})
        other = make_store(self.dir, key="bb" * 32)
        onetasks, crontasks = other.load()
        self.assertEqual(onetasks, [])
        self.assertEqual(len(list(Path(self.dir).glob("store.enc.bad-*"))), 1)

    def test_higher_version_locked_not_overwritten(self):
        payload = agent.CryptoManager.encrypt_data(
            b'{"magic":"kisama-store","version":99,"saved_at":"t","data":{}}',
            self.store.key,
        )
        (Path(self.dir) / "store.enc").write_text(payload, encoding="utf-8")
        onetasks, crontasks = self.store.load()
        self.assertEqual(onetasks, [])
        self.assertTrue(self.store.locked)
        self.assertFalse(self.store.save(["cmd"], {}), "只读状态下禁止覆盖写")
        self.assertTrue((Path(self.dir) / "store.enc").exists(), "高版本原文件必须保留")


class TaskManagerRestoreTest(unittest.TestCase):
    """TaskManager 构造时恢复持久化任务 + onetime 变更触发执行语义 (docs/API.MD 7.1.5)"""

    def setUp(self):
        self.dir = tempfile.mkdtemp(prefix="kisama_store_tm_")
        self._env = mock.patch.dict(os.environ, {
            "KSTORE": str(Path(self.dir) / "store.enc"),
            "KSTORE_KEY": TEST_KEY_HEX,
        }, clear=False)
        self._env.start()
        agent.Config.onetasks = []
        agent.Config.crontasks = {}

    def tearDown(self):
        import shutil
        agent.Config.onetasks = []
        agent.Config.crontasks = {}
        self._env.stop()
        shutil.rmtree(self.dir, ignore_errors=True)

    def test_restore_populates_config(self):
        agent.TaskStore().save(["echo restored"], {"0 5 * * *": "echo cron"})
        tm = agent.TaskManager()
        self.assertEqual(agent.Config.onetasks, ["echo restored"])
        self.assertEqual(agent.Config.crontasks, {"0 5 * * *": "echo cron"})

    def test_set_onetime_tasks_persists(self):
        tm = agent.TaskManager()
        result = tm.set_onetime_tasks(["echo new"])
        self.assertTrue(result["persisted"])
        fresh = agent.TaskStore()
        onetasks, _ = fresh.load()
        # 🪪 0.6.2: 存量带任务元数据行 (kisama-task: id=... updated=...), 有效脚本不变
        self.assertEqual(len(onetasks), 1)
        self.assertIsNotNone(agent.TaskManager._parse_task_meta(onetasks[0]))
        self.assertEqual(agent.TaskManager._strip_task_meta(onetasks[0]), "echo new")

    def test_onetime_change_trigger_and_idempotent(self):
        tm = agent.TaskManager()
        # 首次非空 POST: 新身份 → 执行整表
        r1 = tm.set_onetime_tasks(["echo first"])
        self.assertEqual(len(r1["executed"]), 1)
        self.assertTrue(r1["persisted"])
        first = list(agent.Config.onetasks)
        self.assertIsNotNone(agent.TaskManager._parse_task_meta(first[0]))
        # 同表重推: 幂等不执行, executed 恒为数组 []
        r2 = tm.set_onetime_tasks(first)
        self.assertEqual(r2["executed"], [])
        self.assertEqual(agent.Config.onetasks, first)
        # 仅元数据 updated 变化: 规范化保留原 id/updated, 不触发执行
        tampered = [agent.re.sub(r"updated=\d+", "updated=9999999999999", first[0])]
        r3 = tm.set_onetime_tasks(tampered)
        self.assertEqual(r3["executed"], [])
        self.assertEqual(agent.Config.onetasks, first)

    def test_onetime_reorder_delete_no_launch_content_change_launches_all(self):
        tm = agent.TaskManager()
        # 分两次创建以保证两条任务元数据 id 不同 (同批新建共享毫秒时间戳是既有语义)
        tm.set_onetime_tasks(["echo a"])
        agent.time.sleep(0.003)
        tm.set_onetime_tasks(["echo a", "echo b"])
        table = list(agent.Config.onetasks)
        self.assertNotEqual(
            agent.TaskManager._parse_task_meta(table[0])[0],
            agent.TaskManager._parse_task_meta(table[1])[0],
        )
        # 仅重排: 不触发
        r = tm.set_onetime_tasks([table[1], table[0]])
        self.assertEqual(r["executed"], [])
        self.assertEqual(agent.Config.onetasks, [table[1], table[0]])
        # 仅删除: 不触发
        r = tm.set_onetime_tasks([table[1]])
        self.assertEqual(r["executed"], [])
        self.assertEqual(agent.Config.onetasks, [table[1]])
        # 内容变化 (保留原 id): 触发执行整张新表 (两条, 非仅变更那条)
        tm.set_onetime_tasks(["echo c"])
        agent.time.sleep(0.003)
        tm.set_onetime_tasks(["echo c", "echo d"])
        two = list(agent.Config.onetasks)
        old_id = agent.TaskManager._parse_task_meta(two[0])[0]
        changed = agent.re.sub(r"echo c$", "echo c-changed", two[0])
        r = tm.set_onetime_tasks([changed, two[1]])
        self.assertEqual(len(agent.Config.onetasks), 2)
        self.assertEqual(agent.TaskManager._parse_task_meta(agent.Config.onetasks[0])[0], old_id)
        self.assertGreaterEqual(agent.TaskManager._parse_task_meta(agent.Config.onetasks[0])[1],
                                agent.TaskManager._parse_task_meta(two[0])[1])
        self.assertEqual(len(r["executed"]), 2, "触发时必须执行整张新表")
        # 仅删除到一条: 不触发
        r = tm.set_onetime_tasks([agent.Config.onetasks[0]])
        self.assertEqual(r["executed"], [])

    def test_onetime_empty_clear_persists_no_exec(self):
        tm = agent.TaskManager()
        tm.set_onetime_tasks(["echo clear-me"])
        r = tm.set_onetime_tasks([])
        self.assertEqual(r["status"], "ok")
        self.assertEqual(r["count"], 0)
        self.assertEqual(r["tasks"], [])
        self.assertEqual(r["executed"], [])
        self.assertTrue(r["persisted"])
        fresh = agent.TaskStore()
        onetasks, _ = fresh.load()
        self.assertEqual(onetasks, [])
        self.assertEqual(agent.Config.onetasks, [])

    def test_run_onetime_tasks_unconditional_rerun(self):
        tm = agent.TaskManager()
        tm.set_onetime_tasks(["echo once"])
        self.assertEqual(len(tm.run_onetime_tasks()), 1)
        self.assertEqual(len(tm.run_onetime_tasks()), 1, "手动 execute 无条件整表重跑")

    def test_onetime_pending_flag_reflects_running(self):
        import threading
        tm = agent.TaskManager()
        tm.set_onetime_tasks(["echo flag"])
        started = threading.Event()
        release = threading.Event()

        class _FakeResult:
            returncode = 0
            stdout = "ok\n"

        def fake_run(*args, **kwargs):
            started.set()
            release.wait(timeout=5)
            return _FakeResult()

        with mock.patch.object(agent.subprocess, "run", side_effect=fake_run):
            t = threading.Thread(target=tm.run_onetime_tasks)
            t.start()
            self.assertTrue(started.wait(timeout=5))
            self.assertTrue(tm.get_status()["onetime"]["pending"])
            release.set()
            t.join(timeout=5)
        self.assertFalse(tm.get_status()["onetime"]["pending"])


if __name__ == "__main__":
    unittest.main(verbosity=2)


class TaskStoreHubRegTest(unittest.TestCase):
    """hub 注册任务子类型 (data.hubregs, 0.6.6 续批): round-trip / 旧格式兼容 / 非法过滤"""

    def setUp(self):
        self.d = tempfile.mkdtemp()

    def test_save_hubregs_load_roundtrip(self):
        s = make_store(self.d)
        self.assertTrue(s.save_hubregs([{"hub": "https://hub.example.com", "kname": "demo1", "ports": [7788], "group": "  Edge1 "}]))
        # load 填充 hubregs (TaskManager 启动恢复语义)
        s2 = make_store(self.d)
        onetasks, crontasks = s2.load()
        self.assertEqual((onetasks, crontasks), ([], {}))
        self.assertEqual(len(s2.hubregs), 1)
        # 0.6.10 起条目含 group (归一化落盘; 老条目/缺省为空串=根组)
        self.assertEqual(s2.hubregs[0], {"hub": "https://hub.example.com", "kname": "demo1", "ports": [7788], "group": "edge1"})
        self.assertEqual(s2.get_hubregs(), s2.hubregs)

    def test_save_preserves_existing_hubregs(self):
        # 既有任务 API 落盘 (save 两键) 不得丢掉已存的 hubregs
        s = make_store(self.d)
        s.save_hubregs([{"hub": "https://hub.example.com", "kname": "demo1", "ports": []}])
        self.assertTrue(s.save(["echo hi"], {"*/5 * * * *": "echo cron"}))
        s2 = make_store(self.d)
        s2.load()
        self.assertEqual(len(s2.hubregs), 1, "save(onetasks, crontasks) 必须保留 hubregs 键")
        self.assertEqual(s2.get_hubregs()[0]["kname"], "demo1")
        self.assertEqual(s2.get_hubregs()[0]["ports"], [])

    def test_legacy_file_without_hubregs_key(self):
        # 老版本写入的容器 (data 只有 onetasks/crontasks) 加载 → hubregs=[] 不报错
        s = make_store(self.d)
        s.save(["echo legacy"], {})
        s2 = make_store(self.d)
        s2.load()
        self.assertEqual(s2.hubregs, [])
        self.assertEqual(s2.get_hubregs(), [])

    def test_invalid_hubreg_entries_filtered(self):
        s = make_store(self.d)
        self.assertTrue(s.save_hubregs([
            {"hub": "https://hub.example.com", "kname": "ok1", "ports": [7788, 99999, "x"]},
            "not-a-dict",
            {"kname": "no-hub"},
            {"hub": 123, "kname": 456, "ports": None},
        ]))
        s2 = make_store(self.d)
        s2.load()
        self.assertEqual(len(s2.hubregs), 2)  # ok1 与 {hub:123,kname:456} (str 化合法)
        by_kname = {r["kname"]: r for r in s2.hubregs}
        self.assertEqual(by_kname["ok1"]["ports"], [7788])  # 越界/非法端口过滤
        self.assertEqual(by_kname["456"]["ports"], [])

    def test_save_hubregs_disabled_store(self):
        d = tempfile.mkdtemp()
        with mock.patch.dict(os.environ, {"KSTORE": "off", "KSTORE_KEY": TEST_KEY_HEX}, clear=False):
            os.environ.pop("KSTORE_KEY", None)
            s = agent.TaskStore()
        self.assertFalse(s.enabled)
        self.assertFalse(s.save_hubregs([{"hub": "https://h", "kname": "x", "ports": []}]))
        self.assertEqual(s.get_hubregs(), [])
