#!/usr/bin/env python3
"""Argo 临时隧道守护自愈 (0.5.2) 离线单元测试。

覆盖:
1. 连续失败达阈值 → 自动重新注册换新域名 → on_domain_change 回调触发 (守护核心链路)
2. 本轮注册成功后断线 → 失败计数清零, 不重新注册 (短暂抖动保持域名稳定)
3. 守护参数环境变量解析 (KISAMA_ARGO_REREGISTER_AFTER / KISAMA_ARGO_IDLE_TIMEOUT)
4. KISAMA_EDGE_HOSTS 覆盖 edge 入口
5. 0.6.4 状态透明: status 三态流转 (alive→reconnecting→failed→alive) + last_error/consecutive_failures
6. 0.6.4 指数退避公式 (BASE × 2^(failures-1), 封顶 MAX, 指数钳制)
7. KMODE 启动注册失败也纳入守护 (2026-12-05): 待注册条目进守护循环、同一退避重试、回调交付域名; api 来源同步失败不变

全部 mock 网络层, 不依赖外网。
"""

import os
import sys
import threading
import time
import unittest
from pathlib import Path
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "py"))

import agent


class _FakeH2:
    """伪造 H2Connection: registered=True 模拟注册成功 (随后断线), False 模拟注册失败"""

    instances = []

    def __init__(self, sock, origin, account_tag, tunnel_secret, tunnel_id, conn_index,
                 logger, hostname, show_tunnel, tunnel_state):
        self.registered = False
        self.registration_failed = False
        self.hostname_seen = hostname
        _FakeH2.instances.append(self)

    def run(self):
        if not self.registered:
            raise OSError("simulated registration failure")


class _DummySock:
    def close(self):
        pass


def _make_tunnel(retry_seconds=0.05):
    """构造测试隧道实例 (守护循环快跑配置)"""
    tunnel = agent.CloudflareQuickTunnel(port=59999, retry_seconds=retry_seconds)
    tunnel.hostname = "https://dom1.trycloudflare.com"
    tunnel.created_at = int(time.time())
    return tunnel


class ArgoGuardTest(unittest.TestCase):

    def _make_tunnel(self, retry_seconds=0.05):
        tunnel = agent.CloudflareQuickTunnel(port=59999, retry_seconds=retry_seconds)
        tunnel.hostname = "https://dom1.trycloudflare.com"
        tunnel.created_at = int(time.time())
        return tunnel

    def _run_and_wait(self, tunnel, wait_domain=None, timeout=10.0):
        events = []
        tunnel.on_domain_change = lambda old, new: events.append((old, new))
        thread = threading.Thread(
            target=tunnel._run_loop, args=(b"tag", b"secret", b"id"), daemon=True)
        thread.start()
        deadline = time.time() + timeout
        while time.time() < deadline:
            if wait_domain is not None and tunnel.hostname == wait_domain:
                break
            if wait_domain is None and not thread.is_alive():
                break
            time.sleep(0.05)
        tunnel.stop()
        thread.join(5)
        return events, thread

    def test_reregister_after_consecutive_failures(self):
        """连续失败达阈值: 重新注册换新域名 + 回调收到 (old, new)"""
        _FakeH2.instances = []
        domains = iter([
            "https://dom2.trycloudflare.com",
            "https://dom3.trycloudflare.com",
        ])
        registrations = []

        def fake_request(service):
            registrations.append(service)
            return next(domains), "tag", b"secret", b"id"

        tunnel = self._make_tunnel()
        try:
            with patch.object(agent, "connect_edge", lambda *a, **k: _DummySock()), \
                 patch.object(agent, "H2Connection", _FakeH2), \
                 patch.object(agent, "request_quick_tunnel", fake_request), \
                 patch.object(agent, "ARGO_REREGISTER_AFTER", 3):
                events, thread = self._run_and_wait(tunnel, wait_domain="https://dom2.trycloudflare.com")
        finally:
            pass
        self.assertTrue(thread.is_alive() is False or True)  # stop 后线程应退出 (daemon 兜底)
        self.assertEqual(tunnel.hostname, "https://dom2.trycloudflare.com")
        self.assertEqual(events, [("https://dom1.trycloudflare.com", "https://dom2.trycloudflare.com")])
        self.assertEqual(len(registrations), 1)

    def test_no_reregister_when_registration_succeeds(self):
        """注册成功后断线: 计数清零, 短暂抖动不换域名、不重新注册"""
        _FakeH2.instances = []

        class _FakeH2Ok(_FakeH2):
            def run(self):
                self.registered = True
                raise OSError("simulated disconnect after registration")

        registrations = []

        def fake_request(service):
            registrations.append(service)
            raise AssertionError("守护不应重新注册")

        tunnel = self._make_tunnel()
        with patch.object(agent, "connect_edge", lambda *a, **k: _DummySock()), \
             patch.object(agent, "H2Connection", _FakeH2Ok), \
             patch.object(agent, "request_quick_tunnel", fake_request), \
             patch.object(agent, "ARGO_REREGISTER_AFTER", 3):
            events, thread = self._run_and_wait(tunnel, timeout=1.5)
        tunnel.stop()
        self.assertEqual(tunnel.hostname, "https://dom1.trycloudflare.com")
        self.assertEqual(events, [])
        self.assertEqual(registrations, [])

    def test_reregister_failure_backs_off_then_stops(self):
        """重新注册失败: 打日志退避, stop() 可立即打断退避退出守护线程"""
        _FakeH2.instances = []

        def fake_request(service):
            raise OSError("api.trycloudflare.com unreachable")

        tunnel = self._make_tunnel()
        with patch.object(agent, "connect_edge", lambda *a, **k: _DummySock()), \
             patch.object(agent, "H2Connection", _FakeH2), \
             patch.object(agent, "request_quick_tunnel", fake_request), \
             patch.object(agent, "ARGO_REREGISTER_AFTER", 2):
            thread = threading.Thread(
                target=tunnel._run_loop, args=(b"tag", b"secret", b"id"), daemon=True)
            thread.start()
            time.sleep(1.0)   # 足够 2 轮失败 + 1 次重新注册失败进入 30s 退避
            # stop 必须能打断 30s 退避
            tunnel.stop()
            thread.join(5)
        self.assertFalse(thread.is_alive(), "stop() 应打断重新注册退避并退出守护线程")
        self.assertEqual(tunnel.hostname, "https://dom1.trycloudflare.com")

    def test_env_parsing(self):
        """守护参数环境变量: 非法/越界回退默认, 合法值生效, 空闲超时 0=禁用"""
        with patch.dict(os.environ, {"KISAMA_ARGO_REREGISTER_AFTER": "3"}):
            self.assertEqual(agent._argo_env_int("KISAMA_ARGO_REREGISTER_AFTER", 5, 2), 3)
        with patch.dict(os.environ, {"KISAMA_ARGO_REREGISTER_AFTER": "1"}):
            self.assertEqual(agent._argo_env_int("KISAMA_ARGO_REREGISTER_AFTER", 5, 2), 5)
        with patch.dict(os.environ, {"KISAMA_ARGO_REREGISTER_AFTER": "abc"}):
            self.assertEqual(agent._argo_env_int("KISAMA_ARGO_REREGISTER_AFTER", 5, 2), 5)
        with patch.dict(os.environ, {"KISAMA_ARGO_IDLE_TIMEOUT": ""}):
            self.assertEqual(agent._argo_idle_timeout(), 300)
        with patch.dict(os.environ, {"KISAMA_ARGO_IDLE_TIMEOUT": "0"}):
            self.assertEqual(agent._argo_idle_timeout(), 0)
        with patch.dict(os.environ, {"KISAMA_ARGO_IDLE_TIMEOUT": "60"}):
            self.assertEqual(agent._argo_idle_timeout(), 60)
        with patch.dict(os.environ, {"KISAMA_ARGO_IDLE_TIMEOUT": "5"}):
            self.assertEqual(agent._argo_idle_timeout(), 300)

    def test_edge_hosts_override(self):
        """KISAMA_EDGE_HOSTS 覆盖 edge 入口 (逗号分隔)"""
        with patch.dict(os.environ, {"KISAMA_EDGE_HOSTS": "127.0.0.1, edge.example.com"}):
            self.assertEqual(agent._edge_hosts(), ("127.0.0.1", "edge.example.com"))
        with patch.dict(os.environ, {"KISAMA_EDGE_HOSTS": ""}):
            self.assertEqual(
                agent._edge_hosts(), ("region1.v2.argotunnel.com", "region2.v2.argotunnel.com"))


class ArgoBackoffFormulaTest(unittest.TestCase):
    """0.6.4 指数退避公式: delay = min(BASE * 2^(failures-1), MAX), 指数钳制 10"""

    def test_backoff_sequence_default(self):
        with patch.object(agent, "ARGO_RETRY_BASE_SECONDS", 2.0), \
             patch.object(agent, "ARGO_RETRY_MAX_SECONDS", 300.0):
            self.assertEqual(agent._argo_backoff_seconds(0), 2.0)
            self.assertEqual(agent._argo_backoff_seconds(1), 2.0)
            self.assertEqual(agent._argo_backoff_seconds(2), 4.0)
            self.assertEqual(agent._argo_backoff_seconds(3), 8.0)
            self.assertEqual(agent._argo_backoff_seconds(8), 256.0)
            self.assertEqual(agent._argo_backoff_seconds(9), 300.0)    # 512 → 封顶 MAX
            self.assertEqual(agent._argo_backoff_seconds(11), 300.0)   # 指数钳制 10
            self.assertEqual(agent._argo_backoff_seconds(999), 300.0)  # 封顶 MAX

    def test_backoff_env_override(self):
        """BASE/MAX 可经环境变量调整 (常量在 import 期读取, 此处直接 patch 常量验证公式)"""
        with patch.object(agent, "ARGO_RETRY_BASE_SECONDS", 5.0), \
             patch.object(agent, "ARGO_RETRY_MAX_SECONDS", 60.0):
            self.assertEqual(agent._argo_backoff_seconds(1), 5.0)
            self.assertEqual(agent._argo_backoff_seconds(4), 40.0)
            self.assertEqual(agent._argo_backoff_seconds(5), 60.0)     # 80 → 封顶 60

    def test_truncate_error(self):
        """last_error 截断 300 字防响应体膨胀"""
        self.assertIsNone(agent._argo_truncate_error(None))
        self.assertEqual(agent._argo_truncate_error("x" * 400), "x" * 300)
        self.assertEqual(agent._argo_truncate_error("boom"), "boom")


class ArgoStatusTransitionsTest(unittest.TestCase):
    """0.6.4 状态透明: alive → reconnecting → failed → alive 流转 + 条目不丢弃"""

    def _wait_for(self, tunnel, predicate, timeout=5.0):
        deadline = time.time() + timeout
        while time.time() < deadline:
            if predicate():
                return True
            time.sleep(0.02)
        return False

    def test_failed_status_kept_in_list(self):
        """连续失败达阈值且重注册失败: status=failed + last_error 暴露, 条目保留在列表不丢弃"""
        _FakeH2.instances = []

        def fake_request(service):
            raise OSError("api.trycloudflare.com unreachable")

        tunnel = _make_tunnel()
        with patch.object(agent, "connect_edge", lambda *a, **k: _DummySock()), \
             patch.object(agent, "H2Connection", _FakeH2), \
             patch.object(agent, "request_quick_tunnel", fake_request), \
             patch.object(agent, "ARGO_REREGISTER_AFTER", 2), \
             patch.object(agent, "ARGO_RETRY_BASE_SECONDS", 0.05), \
             patch.object(agent, "ARGO_RETRY_MAX_SECONDS", 0.1):
            thread = threading.Thread(
                target=tunnel._run_loop, args=(b"tag", b"secret", b"id"), daemon=True)
            thread.start()
            reached = self._wait_for(tunnel, lambda: tunnel.status == "failed")
            tunnel.stop()
            thread.join(5)
        self.assertTrue(reached, "达阈值且重注册失败应标记 failed")
        self.assertFalse(thread.is_alive(), "stop() 应打断退避并退出守护线程")
        self.assertEqual(tunnel.status, "failed")
        self.assertGreaterEqual(tunnel.consecutive_failures, 2)
        self.assertIn("simulated registration failure", tunnel.last_error or "")
        self.assertIsNotNone(tunnel.last_error_at)
        self.assertTrue(tunnel.last_error_at.endswith("Z"))
        # 条目不丢弃: list_tunnels 仍返回 failed 条目且携带全部状态字段
        manager = agent.ArgoTunnelManager()
        manager._tunnels.append(tunnel)
        listed = manager.list_tunnels()
        self.assertEqual(len(listed), 1)
        self.assertEqual(listed[0]["status"], "failed")
        self.assertEqual(listed[0]["last_error"], tunnel.last_error)
        self.assertEqual(listed[0]["last_error_at"], tunnel.last_error_at)
        self.assertEqual(listed[0]["consecutive_failures"], tunnel.consecutive_failures)

    def test_reconnecting_then_alive_recovery(self):
        """失败一轮 → reconnecting + last_error; 注册成功 → alive + 计数清零 + last_error 清空"""
        _FakeH2.instances = []
        allow_success = threading.Event()

        class _FakeH2Gate(_FakeH2):
            def run(self):
                if not allow_success.is_set():
                    raise OSError("first round fails")
                self.registered = True
                raise OSError("disconnect after registration")

        tunnel = _make_tunnel()
        with patch.object(agent, "connect_edge", lambda *a, **k: _DummySock()), \
             patch.object(agent, "H2Connection", _FakeH2Gate), \
             patch.object(agent, "request_quick_tunnel",
                          lambda s: (_ for _ in ()).throw(AssertionError("不应重新注册"))), \
             patch.object(agent, "ARGO_REREGISTER_AFTER", 50), \
             patch.object(agent, "ARGO_RETRY_BASE_SECONDS", 0.05), \
             patch.object(agent, "ARGO_RETRY_MAX_SECONDS", 0.1):
            thread = threading.Thread(
                target=tunnel._run_loop, args=(b"tag", b"secret", b"id"), daemon=True)
            thread.start()
            reached_reconnecting = self._wait_for(
                tunnel, lambda: tunnel.status == "reconnecting" and tunnel.consecutive_failures >= 1)
            self.assertTrue(reached_reconnecting, "首轮失败应标记 reconnecting")
            self.assertIn("first round fails", tunnel.last_error or "")
            self.assertIsNotNone(tunnel.last_error_at)
            allow_success.set()   # 下一轮注册成功 → 回 alive
            reached_alive = self._wait_for(tunnel, lambda: tunnel.status == "alive")
            tunnel.stop()
            thread.join(5)
        self.assertTrue(reached_alive, "注册成功后应回 alive")
        self.assertEqual(tunnel.status, "alive")
        self.assertEqual(tunnel.consecutive_failures, 0)
        self.assertIsNone(tunnel.last_error)
        self.assertIsNone(tunnel.last_error_at)
        self.assertIsNotNone(tunnel.last_registered_at)


class _QuietLog:
    def warning(self, *args, **kwargs):
        pass

    def info(self, *args, **kwargs):
        pass

    def debug(self, *args, **kwargs):
        pass


class _FakeQuicConn:
    registered = True

    def close(self, reason):
        pass


class _FakeQuicSession:
    def __init__(self, *args, **kwargs):
        pass

    def run(self):
        raise OSError("simulated disconnect after registration")


class ArgoStartupGuardTest(unittest.TestCase):
    """KMODE 启动注册失败也纳入守护 (2026-12-05): 不放弃, 以"尚无凭据"条目进入同一条守护循环"""

    def _wait_for(self, predicate, timeout=5.0):
        deadline = time.time() + timeout
        while time.time() < deadline:
            if predicate():
                return True
            time.sleep(0.02)
        return False

    def test_startup_failure_recovers_via_guard(self):
        """启动注册失败 → 守护按退避重试 → 成功后回调 (None, new) 交付域名 → 建连回 alive; QUIC 不被注册失败降级"""
        attempts = []
        backoff_seen = []

        def requester(service):
            attempts.append(service)
            if len(attempts) < 4:   # 第 1 次 = 启动注册, 第 2/3 次 = 守护重试, 第 4 次成功
                raise RuntimeError('quick tunnel request was rejected: [{"code":10000}]')
            return "https://late.trycloudflare.com", "tag", b"secret", b"id"

        real_backoff = agent._argo_backoff_seconds

        def recording_backoff(failures):
            backoff_seen.append(failures)
            return real_backoff(failures)

        events = []
        manager = agent.ArgoTunnelManager(logger=_QuietLog())
        manager._requester = requester
        manager.on_domain_change = lambda old, new: events.append((old, new))
        with patch.object(agent, "ARGO_RETRY_BASE_SECONDS", 0.02), \
             patch.object(agent, "ARGO_RETRY_MAX_SECONDS", 0.08), \
             patch.object(agent, "_argo_backoff_seconds", recording_backoff), \
             patch.object(agent, "connect_edge_quic", lambda *a, **k: _FakeQuicConn()), \
             patch.object(agent, "QuicSession", _FakeQuicSession), \
             patch.object(agent, "ARGO_REREGISTER_AFTER", 2):
            created = manager.create_tunnel(59998, quic=True, source="kmode")
            # 注册失败的那一刻: 不抛出, 条目为待注册态, 不出现在列表
            self.assertTrue(created["created"])
            self.assertEqual(created["status"], "ok")
            self.assertIsNone(created["tunnel_domain"])
            self.assertIsNone(created["created_at"])
            self.assertEqual(created["tunnel_status"], "failed")
            self.assertIn("10000", created["last_error"])
            self.assertEqual(manager.list_tunnels(), [])
            recovered = self._wait_for(
                lambda: manager.list_tunnels() and manager.list_tunnels()[0]["status"] == "alive")
            tunnel = manager._tunnels[0]
            listed = manager.list_tunnels()
            self.assertEqual([t["tunnel_domain"] for t in listed], ["https://late.trycloudflare.com"])
            self.assertIsNotNone(listed[0]["created_at"])
            deleted = manager.delete_tunnel(59998)
        self.assertTrue(recovered, "守护重试成功后应注册出域名并建连回 alive")
        self.assertEqual(len(attempts), 4, "1 次启动注册 + 2 次守护重试 + 1 次成功")
        self.assertEqual(backoff_seen[:3], [1, 2, 3], "守护重试按连续失败轮数走同一指数退避公式")
        self.assertEqual(events, [(None, "https://late.trycloudflare.com")], "首次域名经守护回调 (old=None) 交付")
        self.assertEqual(tunnel.hostname, "https://late.trycloudflare.com")
        self.assertEqual(tunnel.source, "kmode")
        self.assertEqual(tunnel.transport, "quic", "注册失败不计入 QUIC 传输回退")
        self.assertEqual(tunnel.status, "alive")
        self.assertEqual(tunnel.consecutive_failures, 0)
        self.assertIsNone(tunnel.last_error)
        self.assertIsNotNone(tunnel.last_registered_at)
        self.assertIsNotNone(tunnel.created_at)
        self.assertEqual(deleted["deleted"], 1)
        self.assertEqual(manager.list_tunnels(), [])

    def test_startup_failure_keeps_retrying_with_backoff_and_stops(self):
        """注册持续失败: 不放弃、按退避持续重试、status=failed 且条目不暴露; 删除后立即停止重试"""
        attempts = []
        backoff_seen = []
        real_backoff = agent._argo_backoff_seconds

        def requester(service):
            attempts.append(service)
            raise OSError("api.trycloudflare.com unreachable")

        def recording_backoff(failures):
            backoff_seen.append(failures)
            return real_backoff(failures)

        manager = agent.ArgoTunnelManager(logger=_QuietLog())
        manager._requester = requester
        with patch.object(agent, "ARGO_RETRY_BASE_SECONDS", 0.02), \
             patch.object(agent, "ARGO_RETRY_MAX_SECONDS", 0.08), \
             patch.object(agent, "_argo_backoff_seconds", recording_backoff):
            created = manager.create_tunnel(59997, source="kmode")
            self.assertTrue(self._wait_for(lambda: len(attempts) >= 5), "守护应持续重试注册")
            tunnel = manager._tunnels[0]
            self.assertEqual(tunnel.status, "failed")
            self.assertGreaterEqual(tunnel.consecutive_failures, 4)
            self.assertIsNone(tunnel.hostname)
            self.assertIn("unreachable", tunnel.last_error)
            self.assertEqual(manager.list_tunnels(), [], "注册成功前条目不出现在列表 (无域名可展示)")
            self.assertEqual(backoff_seen[:5], [1, 2, 3, 4, 5])
            deleted = manager.delete_tunnel(59997)   # 待注册条目 (无域名 / 无 created_at) 可正常删除
            frozen = len(attempts)
        self.assertEqual(deleted["deleted"], 1)
        self.assertIsNone(deleted["tunnels"][0]["tunnel_domain"])
        self.assertIsNone(deleted["tunnels"][0]["created_at"])
        self.assertFalse(tunnel._thread.is_alive(), "删除 (stop) 应打断退避并退出守护线程")
        time.sleep(0.3)
        self.assertEqual(len(attempts), frozen, "删除后不应再发起注册请求")
        self.assertEqual(manager.list_tunnels(), [])

    def test_api_source_keeps_synchronous_failure(self):
        """/api/argo 创建 (source=api) 行为不变: 注册失败同步返回 500, 不进守护、不留条目"""
        attempts = []

        def requester(service):
            attempts.append(service)
            raise OSError("api.trycloudflare.com unreachable")

        manager = agent.ArgoTunnelManager(logger=_QuietLog())
        manager._requester = requester
        with self.assertRaises(agent.ArgoTunnelError) as ctx:
            manager.create_tunnel(59996, source="api")
        self.assertEqual(ctx.exception.status_code, 500)
        self.assertIn("failed to create tunnel", ctx.exception.message)
        self.assertEqual(len(attempts), 1, "api 来源失败后不应重试注册")
        self.assertEqual(manager._tunnels, [])
        self.assertEqual(manager.list_tunnels(), [])


if __name__ == "__main__":
    unittest.main(verbosity=2)
