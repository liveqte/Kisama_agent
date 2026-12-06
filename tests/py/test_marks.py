"""host marks (baseinfo.marks) unit tests, docs/API.MD 4.3.

Run: python tests/py/test_marks.py
No agent server is started; all roots are injected into temporary fixtures.
"""
import os
import stat
import sys
import tempfile
import unittest
import uuid
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "py"))

import agent  # noqa: E402


class MarksProbeTest(unittest.TestCase):
    """Six probes: hit / miss / unreadable / permission denied / malformed content."""

    def setUp(self):
        self.base = Path(tempfile.mkdtemp(prefix="kisama_marks_"))
        self.proc = self.base / "proc"
        self.dev = self.base / "dev"
        self.etc = self.base / "etc"
        self.run = self.base / "run"
        self.root = self.base / "root"
        for d in (self.proc / "self", self.proc / "1", self.dev, self.etc, self.run,
                  self.root / "home" / "container"):
            d.mkdir(parents=True, exist_ok=True)
        self.patches = [
            mock.patch.object(agent, "MARKS_PROC_ROOT", str(self.proc)),
            mock.patch.object(agent, "MARKS_DEV_ROOT", str(self.dev)),
            mock.patch.object(agent, "MARKS_ETC_ROOT", str(self.etc)),
            mock.patch.object(agent, "MARKS_RUN_ROOT", str(self.run)),
            mock.patch.object(agent, "MARKS_ROOT", str(self.root)),
        ]
        for p in self.patches:
            p.start()
        self.collector = agent.SystemInfoCollector()

    def tearDown(self):
        for p in self.patches:
            p.stop()

    # ---------- root ----------
    def test_root_requires_effective_uid_and_gid_zero(self):
        with mock.patch.object(agent.os, "geteuid", create=True, return_value=0), \
             mock.patch.object(agent.os, "getegid", create=True, return_value=0):
            self.assertTrue(self.collector._mark_root())
        with mock.patch.object(agent.os, "geteuid", create=True, return_value=0), \
             mock.patch.object(agent.os, "getegid", create=True, return_value=998):
            self.assertFalse(self.collector._mark_root())
        with mock.patch.object(agent.os, "geteuid", create=True, return_value=998), \
             mock.patch.object(agent.os, "getegid", create=True, return_value=998):
            self.assertFalse(self.collector._mark_root())

    def test_root_absent_posix_api_is_false(self):
        with mock.patch.object(agent.os, "geteuid", None, create=True), \
             mock.patch.object(agent.os, "getegid", None, create=True):
            self.assertFalse(self.collector._mark_root())

    # ---------- kvm / fuse device checks ----------
    def test_kvm_missing_or_regular_file_is_false(self):
        self.assertFalse(self.collector._mark_kvm())
        (self.dev / "kvm").write_bytes(b"not-a-device")
        self.assertFalse(self.collector._mark_kvm())

    def test_fuse_missing_or_regular_file_is_false(self):
        self.assertFalse(self.collector._mark_fuse())
        (self.dev / "fuse").write_bytes(b"not-a-device")
        self.assertFalse(self.collector._mark_fuse())

    def test_char_device_helper_rejects_wrong_device_number(self):
        # A real character device cannot be created portably in this test;
        # validate the negative branches (missing / regular file / unreadable).
        self.assertFalse(agent._marks_char_device_rw(str(self.dev / "nope"), 10, 232))
        (self.dev / "regular").write_bytes(b"x")
        self.assertFalse(agent._marks_char_device_rw(str(self.dev / "regular"), 10, 232))

    # ---------- pterodactyl: strong features ----------
    def test_pterodactyl_mountinfo_strong_feature(self):
        (self.proc / "self" / "mountinfo").write_text(
            "123 45 0:1 / / rw - ext4 /dev/sda1 rw\n"
            "124 45 0:2 /var/lib/pterodactyl/volumes/abc /home/container rw - ext4 /dev/sda1 rw\n",
            encoding="utf-8",
        )
        self.assertTrue(self.collector._mark_pterodactyl())

    def test_pterodactyl_mountinfo_keyword_split_across_chunks(self):
        # Force the needle to straddle an 8 KiB read boundary.
        needle = b"/var/lib/pterodactyl/"
        prefix = b"x" * (agent._MARKS_CHUNK - len(needle) + 3)
        (self.proc / "self" / "mountinfo").write_bytes(prefix + needle + b"volumes/uuid\n")
        self.assertTrue(self.collector._mark_pterodactyl())

    def test_pterodactyl_environ_requires_both_keys(self):
        (self.proc / "self" / "environ").write_bytes(
            b"PATH=/usr/bin\0P_SERVER_UUID=abc\0P_SERVER_LOCATION=de\0"
        )
        self.assertTrue(self.collector._mark_pterodactyl())

    def test_pterodactyl_single_env_key_is_not_enough(self):
        (self.proc / "self" / "environ").write_bytes(b"P_SERVER_UUID=abc\0")
        self.assertFalse(self.collector._mark_pterodactyl())

    def test_pterodactyl_pid1_environ_fallback(self):
        (self.proc / "1" / "environ").write_bytes(
            b"P_SERVER_UUID=abc\0P_SERVER_LOCATION=de\0"
        )
        self.assertTrue(self.collector._mark_pterodactyl())

    def test_pterodactyl_malformed_mountinfo_is_ignored(self):
        (self.proc / "self" / "mountinfo").write_bytes(b"\x00\xff malformed")
        self.assertFalse(self.collector._mark_pterodactyl())

    # ---------- pterodactyl: weak four-condition fallback ----------
    def _prepare_weak_fallback(self, uid=998):
        server_uuid = str(uuid.uuid4())
        (self.etc / "hostname").write_text(server_uuid + "\n", encoding="utf-8")
        (self.etc / "passwd").write_text("root:x:0:0:root:/root:/bin/sh\n", encoding="utf-8")
        (self.root / ".dockerenv").write_bytes(b"")
        return mock.patch.object(agent.os, "geteuid", create=True, return_value=uid)

    def test_pterodactyl_weak_fallback_all_four_conditions(self):
        patcher = self._prepare_weak_fallback()
        with patcher:
            self.assertTrue(self.collector._mark_pterodactyl())

    def test_pterodactyl_weak_fallback_requires_container_marker(self):
        patcher = self._prepare_weak_fallback()
        (self.root / ".dockerenv").unlink()
        with patcher:
            self.assertFalse(self.collector._mark_pterodactyl())

    def test_pterodactyl_weak_fallback_passwd_entry_blocks(self):
        patcher = self._prepare_weak_fallback()
        (self.etc / "passwd").write_text("svc:x:998:998::/home/container:/bin/sh\n", encoding="utf-8")
        with patcher:
            self.assertFalse(self.collector._mark_pterodactyl())

    def test_pterodactyl_weak_fallback_non_uuid_hostname_blocks(self):
        patcher = self._prepare_weak_fallback()
        (self.etc / "hostname").write_text("container-host\n", encoding="utf-8")
        with patcher:
            self.assertFalse(self.collector._mark_pterodactyl())

    # ---------- systemd ----------
    def _prepare_systemd(self):
        (self.run / "systemd" / "system").mkdir(parents=True, exist_ok=True)
        (self.run / "systemd" / "private").write_bytes(b"")
        (self.proc / "1" / "comm").write_text("systemd\n", encoding="utf-8")
        return mock.patch.object(agent, "_marks_systemctl_locatable", return_value=True)

    def test_systemd_all_conditions(self):
        patcher = self._prepare_systemd()
        with patcher:
            self.assertTrue(self.collector._mark_systemd())

    def test_systemd_requires_run_systemd_system_directory(self):
        patcher = self._prepare_systemd()
        (self.run / "systemd" / "system").rmdir()
        with patcher:
            self.assertFalse(self.collector._mark_systemd())

    def test_systemd_requires_control_socket(self):
        patcher = self._prepare_systemd()
        (self.run / "systemd" / "private").unlink()
        with patcher:
            self.assertFalse(self.collector._mark_systemd())

    def test_systemd_pid1_veto(self):
        patcher = self._prepare_systemd()
        (self.proc / "1" / "comm").write_text("bash\n", encoding="utf-8")
        with patcher:
            self.assertFalse(self.collector._mark_systemd())

    def test_systemd_pid1_unreadable_does_not_veto(self):
        patcher = self._prepare_systemd()
        (self.proc / "1" / "comm").unlink()
        with patcher:
            self.assertTrue(self.collector._mark_systemd())

    # ---------- fuse capability paths ----------
    def test_cap_eff_bit_parsing(self):
        (self.proc / "self" / "status").write_text(
            "Name:\tagent\nCapEff:\t000001ffffffffff\n", encoding="utf-8"
        )
        self.assertTrue(agent._marks_cap_eff_bit(21))
        self.assertTrue(agent._marks_cap_eff_bit(12))
        self.assertFalse(agent._marks_cap_eff_bit(63))

    def test_cap_eff_malformed_is_false(self):
        (self.proc / "self" / "status").write_text("CapEff:\tnot-hex\n", encoding="utf-8")
        self.assertFalse(agent._marks_cap_eff_bit(21))
        (self.proc / "self" / "status").write_text("Name:\tagent\n", encoding="utf-8")
        self.assertFalse(agent._marks_cap_eff_bit(21))

    # ---------- netadmin: CapEff bit12 (CAP_NET_ADMIN), docs/API.MD 4.3.17 ----------
    def test_netadmin_hit_when_cap_eff_bit12_set(self):
        (self.proc / "self" / "status").write_text(
            "Name:\tagent\nCapEff:\t0000000000001000\n", encoding="utf-8"
        )
        self.assertTrue(self.collector._mark_netadmin())
        # 全量 root 集: 第 12 位同样置位
        (self.proc / "self" / "status").write_text(
            "Name:\tagent\nCapEff:\t000001ffffffffff\n", encoding="utf-8"
        )
        self.assertTrue(self.collector._mark_netadmin())

    def test_netadmin_miss_when_bit12_clear(self):
        # 全零: 常规非特权用户进程
        (self.proc / "self" / "status").write_text(
            "Name:\tagent\nCapEff:\t0000000000000000\n", encoding="utf-8"
        )
        self.assertFalse(self.collector._mark_netadmin())
        # Docker 默认 capability 集: 无 CAP_NET_ADMIN (bit12 为 0), 即使 root 也不报
        (self.proc / "self" / "status").write_text(
            "Name:\tagent\nCapEff:\t00000000a80425fb\n", encoding="utf-8"
        )
        self.assertFalse(self.collector._mark_netadmin())
        # 仅 CAP_SYS_ADMIN (bit21) 置位不含 bit12: 不得张冠李戴
        (self.proc / "self" / "status").write_text(
            "Name:\tagent\nCapEff:\t0000000000200000\n", encoding="utf-8"
        )
        self.assertFalse(self.collector._mark_netadmin())

    def test_netadmin_missing_status_file_is_false(self):
        self.assertFalse(self.collector._mark_netadmin())

    def test_fuse_setuid_helper_path(self):
        fake_stat = mock.Mock(st_mode=stat.S_IFREG | stat.S_ISUID | 0o755)
        with mock.patch.object(agent, "_marks_char_device_rw", return_value=True), \
             mock.patch.object(agent, "_marks_cap_eff_bit", return_value=False), \
             mock.patch.object(agent.os, "stat", return_value=fake_stat), \
             mock.patch.object(agent.os, "access", return_value=True):
            self.assertTrue(self.collector._mark_fuse())

    # ---------- aggregate ordering / isolation ----------
    def test_detect_marks_fixed_order(self):
        with mock.patch.object(agent.platform, "system", return_value="Linux"), \
             mock.patch.object(self.collector, "_mark_root", return_value=True), \
             mock.patch.object(self.collector, "_mark_kvm", return_value=False), \
             mock.patch.object(self.collector, "_mark_pterodactyl", return_value=True), \
             mock.patch.object(self.collector, "_mark_systemd", return_value=True), \
             mock.patch.object(self.collector, "_mark_fuse", return_value=False), \
             mock.patch.object(self.collector, "_mark_netadmin", return_value=True), \
             mock.patch.object(self.collector, "_mark_kstore", return_value=False), \
             mock.patch.object(self.collector, "_mark_kmode1", return_value=False), \
             mock.patch.object(self.collector, "_mark_kmode2", return_value=False):
            self.assertEqual(self.collector._detect_marks(),
                             ["root", "pterodactyl", "systemd", "netadmin"])

    def test_detect_marks_isolates_exceptions(self):
        with mock.patch.object(agent.platform, "system", return_value="Linux"), \
             mock.patch.object(self.collector, "_mark_root",
                               side_effect=RuntimeError("boom")), \
             mock.patch.object(self.collector, "_mark_kvm", return_value=True), \
             mock.patch.object(self.collector, "_mark_pterodactyl", return_value=False), \
             mock.patch.object(self.collector, "_mark_systemd", return_value=False), \
             mock.patch.object(self.collector, "_mark_fuse", return_value=False), \
             mock.patch.object(self.collector, "_mark_netadmin", return_value=False), \
             mock.patch.object(self.collector, "_mark_kstore", return_value=False), \
             mock.patch.object(self.collector, "_mark_kmode1", return_value=False), \
             mock.patch.object(self.collector, "_mark_kmode2", return_value=False):
            self.assertEqual(self.collector._detect_marks(), ["kvm"])

    # ---------- config marks: kstore / kmode1 / kmode2 (docs/API.MD 4.3.8-4.3.10) ----------
    KSTORE_KEY_HEX = "ab" * 32

    @staticmethod
    def _kstore_env(path=None, key=None):
        """kstore 判定读实时环境变量; 显式置空等价未设置 (getenv 默认值为空串)"""
        return mock.patch.dict(os.environ, {
            "KSTORE": path if path is not None else "",
            "KSTORE_KEY": key if key is not None else "",
        })

    def test_task_store_is_env_enabled_with_valid_hex_key(self):
        with self._kstore_env(key=self.KSTORE_KEY_HEX):
            self.assertTrue(agent.TaskStore.is_env_enabled())

    def test_task_store_is_env_enabled_with_valid_base64_key(self):
        import base64 as b64
        with self._kstore_env(key=b64.b64encode(b"\x07" * 32).decode()):
            self.assertTrue(agent.TaskStore.is_env_enabled())
        # 合法 base64 但解码后 33 字节 → 长度门拒绝
        with self._kstore_env(key=b64.b64encode(b"\x07" * 33).decode()):
            self.assertFalse(agent.TaskStore.is_env_enabled())

    def test_task_store_is_env_enabled_requires_key(self):
        with self._kstore_env():
            self.assertFalse(agent.TaskStore.is_env_enabled())

    def test_task_store_is_env_enabled_rejects_invalid_key(self):
        with self._kstore_env(key="not-a-key"):
            self.assertFalse(agent.TaskStore.is_env_enabled())
        with self._kstore_env(key="ab" * 31):  # 31 字节 hex, 解码后非 32 字节
            self.assertFalse(agent.TaskStore.is_env_enabled())

    def test_task_store_is_env_enabled_off_values_close(self):
        for value in ("off", "0", "none", "false", "OFF", "False", "None"):
            with self._kstore_env(path=value, key=self.KSTORE_KEY_HEX):
                self.assertFalse(agent.TaskStore.is_env_enabled(),
                                 f"KSTORE={value} 应显式关闭持久化")

    def test_kstore_mark_mirrors_env(self):
        with self._kstore_env(key=self.KSTORE_KEY_HEX):
            self.assertTrue(self.collector._mark_kstore())
        with self._kstore_env():
            self.assertFalse(self.collector._mark_kstore())

    def test_kmode_marks_by_config_value(self):
        # 1q/1quic → "1"、2q/2quic → "2" 的归一化发生在 Config 定义处, marks 只消费归一化结果
        # (env 取值矩阵见 test_argo_quic.py::test_kmode_parsing);
        # 0.6.6 新增 kmode3 (KMODE=3 kisama-hub 出站隧道, docs/API.MD 4.3.11)
        cases = {
            "0": (False, False, False),
            "1": (True, False, False),
            "2": (False, True, False),
            "3": (False, False, True),
            "abc": (False, False, False),
        }
        for kmode, (kmode1, kmode2, kmode3) in cases.items():
            with mock.patch.object(agent.Config, "KMODE", kmode):
                self.assertEqual(self.collector._mark_kmode1(), kmode1, f"KMODE={kmode}")
                self.assertEqual(self.collector._mark_kmode2(), kmode2, f"KMODE={kmode}")
                self.assertEqual(self.collector._mark_kmode3(), kmode3, f"KMODE={kmode}")

    def test_detect_marks_appends_config_marks_after_host_marks(self):
        with mock.patch.object(agent.platform, "system", return_value="Linux"), \
             mock.patch.object(self.collector, "_mark_root", return_value=True), \
             mock.patch.object(self.collector, "_mark_kvm", return_value=False), \
             mock.patch.object(self.collector, "_mark_pterodactyl", return_value=False), \
             mock.patch.object(self.collector, "_mark_systemd", return_value=False), \
             mock.patch.object(self.collector, "_mark_fuse", return_value=False), \
             mock.patch.object(self.collector, "_mark_netadmin", return_value=False), \
             mock.patch.object(self.collector, "_mark_kstore", return_value=True), \
             mock.patch.object(self.collector, "_mark_kmode1", return_value=False), \
             mock.patch.object(self.collector, "_mark_kmode2", return_value=False), \
             mock.patch.object(self.collector, "_mark_kmode3", return_value=True):
            self.assertEqual(self.collector._detect_marks(),
                             ["root", "kstore", "kmode3"])

    def test_detect_marks_isolates_config_probe_exceptions(self):
        with mock.patch.object(agent.platform, "system", return_value="Linux"), \
             mock.patch.object(self.collector, "_mark_root", return_value=False), \
             mock.patch.object(self.collector, "_mark_kvm", return_value=False), \
             mock.patch.object(self.collector, "_mark_pterodactyl", return_value=False), \
             mock.patch.object(self.collector, "_mark_systemd", return_value=False), \
             mock.patch.object(self.collector, "_mark_fuse", return_value=False), \
             mock.patch.object(self.collector, "_mark_netadmin", return_value=False), \
             mock.patch.object(self.collector, "_mark_kstore",
                               side_effect=RuntimeError("boom")), \
             mock.patch.object(self.collector, "_mark_kmode1", return_value=True), \
             mock.patch.object(self.collector, "_mark_kmode2", return_value=False):
            self.assertEqual(self.collector._detect_marks(), ["kmode1"])

    def test_detect_marks_non_linux_outputs_only_config_marks(self):
        # 配置类标记与平台无关: 非 Linux 跳过主机探测, 仍输出配置类标记 (docs/API.MD 4.3.1)
        with mock.patch.object(agent.platform, "system", return_value="Windows"), \
             mock.patch.object(self.collector, "_mark_kstore", return_value=True), \
             mock.patch.object(agent.Config, "KMODE", "1"):
            self.assertEqual(self.collector._detect_marks(), ["kstore", "kmode1"])

    def test_detect_marks_non_linux_without_config_is_empty(self):
        with mock.patch.object(agent.platform, "system", return_value="Windows"), \
             mock.patch.object(self.collector, "_mark_kstore", return_value=False), \
             mock.patch.object(self.collector, "_mark_kmode1", return_value=False), \
             mock.patch.object(self.collector, "_mark_kmode2", return_value=False):
            self.assertEqual(self.collector._detect_marks(), [])


if __name__ == "__main__":
    unittest.main(verbosity=2)
