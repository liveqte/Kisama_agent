#!/usr/bin/env python3
"""GET /api/argo 临时隧道列表响应模型 (docs/API.MD: tunnels[].transport) 离线单元测试。

背景: ArgoTunnelManager.list_tunnels() 早已输出 transport, 但路由响应模型
ArgoTunnelInfo 未声明该字段, FastAPI 序列化时把它过滤掉 (各端不对称的根因)。

覆盖:
1. 模型层: ArgoTunnelInfo 声明 transport, 缺省 None (与 POST 响应 ArgoTunnelCreateResponse 同声明)
2. 路由层: 经真实 ASGI 管线 (TestClient + DEBUG 放行, 明文 JSON) 打 GET /api/argo,
   tunnels[].transport 透传 manager 输出值; h2 / quic 各一例
3. 响应模型与 handler 原始 dict 的键集合一致 —— manager 已输出的字段不再被静默过滤
4. 空列表: count=0, tunnels=[]

全部注入桩 manager, 不依赖外网、不启动真实隧道。
"""

import asyncio
import sys
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest import mock

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "py"))

from starlette.testclient import TestClient  # noqa: E402

import agent  # noqa: E402


def _tunnel_dict(port=8000, transport="h2", hostname="https://lucky-wildflower-1a2b3c4d.trycloudflare.com"):
    """list_tunnels() 形态的最小隧道条目 (键集合与 py/agent.py list_tunnels 输出一致)"""
    return {
        "tunnel_domain": hostname,
        "port": port,
        "created_at": "2026-08-18T10:00:00Z",
        "transport": transport,
        "status": "alive",
        "last_error": None,
        "last_error_at": None,
        "consecutive_failures": 0,
        "last_registered_at": "2026-11-09T14:10:36Z",
        "shz_name": None,
        "shz_url": None,
    }


class _StubManager:
    """list_tunnels 桩: 回放预设列表并记录调用次数"""

    def __init__(self, tunnels):
        self.tunnels = tunnels
        self.calls = 0

    def list_tunnels(self):
        self.calls += 1
        return [dict(t) for t in self.tunnels]


class ArgoTunnelInfoModelTests(unittest.TestCase):
    """纯模型层: 字段声明与缺省"""

    def test_transport_roundtrip_quic(self):
        info = agent.ArgoTunnelInfo(**_tunnel_dict(transport="quic"))
        self.assertEqual(info.model_dump()["transport"], "quic")

    def test_transport_roundtrip_h2(self):
        info = agent.ArgoTunnelInfo(**_tunnel_dict(transport="h2"))
        self.assertEqual(info.model_dump()["transport"], "h2")

    def test_transport_default_none(self):
        payload = _tunnel_dict()
        del payload["transport"]
        info = agent.ArgoTunnelInfo(**payload)
        self.assertIsNone(info.model_dump()["transport"])
        self.assertIsNone(agent.ArgoTunnelInfo.model_fields["transport"].default)

    def test_declaration_matches_post_response(self):
        """与 POST /api/argo 响应 ArgoTunnelCreateResponse.transport 同声明 (Optional[str], additive)"""
        get_field = agent.ArgoTunnelInfo.model_fields["transport"]
        post_field = agent.ArgoTunnelCreateResponse.model_fields["transport"]
        self.assertFalse(get_field.is_required())
        self.assertEqual(get_field.annotation, post_field.annotation)


class ArgoListRouteTests(unittest.TestCase):
    """路由层: 经 TestClient 真实走 response_model 序列化 (DEBUG 放行, 明文 JSON)"""

    def setUp(self):
        missing = object()
        self._missing = missing
        self._prev_manager = getattr(agent.app.state, "argo_tunnel_manager", missing)

    def tearDown(self):
        if self._prev_manager is self._missing:
            try:
                del agent.app.state.argo_tunnel_manager
            except AttributeError:
                pass
        else:
            agent.app.state.argo_tunnel_manager = self._prev_manager

    def _get(self, tunnels):
        manager = _StubManager(tunnels)
        agent.app.state.argo_tunnel_manager = manager
        client = TestClient(agent.app)
        try:
            with mock.patch.object(agent.Config, "DEBUG", True):
                resp = client.get("/api/argo")
        finally:
            client.close()
        return manager, resp

    def test_transport_quic_in_get_response(self):
        manager, resp = self._get([_tunnel_dict(port=8000, transport="quic")])
        self.assertEqual(resp.status_code, 200, resp.text)
        self.assertEqual(manager.calls, 1)
        body = resp.json()
        self.assertEqual(body["status"], "ok")
        self.assertEqual(body["count"], 1)
        self.assertEqual(body["tunnels"][0]["transport"], "quic")

    def test_transport_h2_in_get_response(self):
        _, resp = self._get([_tunnel_dict(port=8000, transport="h2")])
        self.assertEqual(resp.status_code, 200, resp.text)
        self.assertEqual(resp.json()["tunnels"][0]["transport"], "h2")

    def test_mixed_transports_per_tunnel(self):
        _, resp = self._get([_tunnel_dict(port=8000, transport="h2", hostname="https://a.trycloudflare.com"),
                             _tunnel_dict(port=8001, transport="quic", hostname="https://b.trycloudflare.com")])
        self.assertEqual(resp.status_code, 200, resp.text)
        body = resp.json()
        self.assertEqual(body["count"], 2)
        self.assertEqual([t["transport"] for t in body["tunnels"]], ["h2", "quic"])

    def test_response_keys_cover_manager_output(self):
        """manager 已输出的键不被响应模型静默过滤 (本缺陷的回归护栏)"""
        source = _tunnel_dict(transport="quic")
        _, resp = self._get([source])
        self.assertEqual(resp.status_code, 200, resp.text)
        self.assertEqual(sorted(resp.json()["tunnels"][0].keys()), sorted(source.keys()))

    def test_empty_list(self):
        _, resp = self._get([])
        self.assertEqual(resp.status_code, 200, resp.text)
        self.assertEqual(resp.json(), {"status": "ok", "count": 0, "tunnels": []})


class ArgoListHandlerTests(unittest.TestCase):
    """handler 直调 (无 FastAPI 序列化): 原始 dict 携带 transport, 供上层响应模型透传"""

    def test_handler_passthrough_transport(self):
        manager = _StubManager([_tunnel_dict(transport="quic")])
        request = SimpleNamespace(app=SimpleNamespace(state=SimpleNamespace(argo_tunnel_manager=manager)))
        raw = asyncio.run(agent.list_argo_tunnels(request))
        self.assertEqual(raw["tunnels"][0]["transport"], "quic")
        # 路由声明的响应模型就是 ArgoTunnelListResponse (测试绑定到真实路由而非假设)
        route = next(r for r in agent.app.routes if getattr(r, "path", None) == "/api/argo" and "GET" in (getattr(r, "methods", None) or ()))
        self.assertIs(route.response_model, agent.ArgoTunnelListResponse)


if __name__ == "__main__":
    unittest.main(verbosity=2)
