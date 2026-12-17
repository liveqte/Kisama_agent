"""MCP Streamable HTTP + /api/tempkey flat mcp fields tests (0.7.3)

Run: python tests/py/test_mcp.py
"""
import json
import sys
import tempfile
import time
import unittest
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "py"))

from starlette.testclient import TestClient  # noqa: E402

import agent  # noqa: E402


class MockRequest:
    def __init__(self, headers):
        self.headers = headers


class McpTempKeyTests(unittest.TestCase):
    def setUp(self):
        self.manager = agent.TempKeyManager()
        self.rotations = 0

        def _rotate():
            self.rotations += 1

        self.manager.on_expired = _rotate
        self.app = agent.app
        missing = object()
        self._missing = missing
        self._prev_tkm = getattr(self.app.state, "temp_key_manager", missing)
        self.app.state.temp_key_manager = self.manager
        self.client = TestClient(self.app)

    def tearDown(self):
        self.client.close()
        if self._prev_tkm is self._missing:
            try:
                del self.app.state.temp_key_manager
            except AttributeError:
                pass
        else:
            self.app.state.temp_key_manager = self._prev_tkm

    def _tempkey(self, ttl=24, fmt="full"):
        with mock.patch.object(agent.Config, "DEBUG", True):
            resp = self.client.get(f"/api/tempkey?ttl={ttl}&format={fmt}")
        self.assertEqual(resp.status_code, 200, resp.text)
        return resp.json()

    def _post_mcp(self, payload, token=None, headers=None, path="/mcp"):
        hdrs = {"Content-Type": "application/json"}
        if token is not None:
            hdrs["Authorization"] = f"Bearer {token}"
        if headers:
            hdrs.update(headers)
        body = json.dumps(payload)
        return self.client.post(path, headers=hdrs, content=body)

    def _post_mcp_raw(self, body, token=None, headers=None, path="/mcp"):
        hdrs = {"Content-Type": "application/json"}
        if token is not None:
            hdrs["Authorization"] = f"Bearer {token}"
        if headers:
            hdrs.update(headers)
        return self.client.post(path, headers=hdrs, content=body)

    # ---------- /api/tempkey flat fields ----------
    def test_tempkey_flat_fields_and_idempotency(self):
        full = self._tempkey(24, "full")
        short = self._tempkey(24, "short")
        self.assertIn("mcp_token", full)
        self.assertIn("mcp_expires_at", full)
        self.assertEqual(full["mcp_expires_at"], full["expires_at"])
        self.assertEqual(short["mcp_token"], full["mcp_token"])
        self.assertEqual(short["mcp_expires_at"], full["expires_at"])
        # 43-char base64url no padding
        self.assertRegex(full["mcp_token"], r"^[A-Za-z0-9_-]{43}$")
        changed = self._tempkey(48, "short")
        self.assertNotEqual(changed["mcp_token"], full["mcp_token"])
        self.assertEqual(self.rotations, 1)

    def test_manager_validate_and_expiry_rotation(self):
        key = self.manager.get_or_create(24)
        self.assertTrue(self.manager.validate_mcp_token(key["mcp_token"]))
        self.assertFalse(self.manager.validate_mcp_token("bogus"))
        self.manager._key["expires_at"] = int(time.time()) - 1
        self.assertFalse(self.manager.validate_mcp_token(key["mcp_token"]))
        self.assertGreaterEqual(self.rotations, 1)

    # ---------- MCP auth & transport ----------
    def test_mcp_requires_bearer_and_rejects_on_api(self):
        token = self._tempkey(24)["mcp_token"]
        with mock.patch.object(agent.Config, "DEBUG", False):
            r = self._post_mcp({"jsonrpc": "2.0", "id": 1, "method": "ping"})
            self.assertEqual(r.status_code, 401)
            self.assertIn("Bearer", r.headers.get("www-authenticate", ""))
            r = self._post_mcp({"jsonrpc": "2.0", "id": 1, "method": "ping"}, token="wrong")
            self.assertEqual(r.status_code, 401)
            # Bearer token must not be accepted on ordinary /api/*
            r2 = self.client.post(
                "/api/exec",
                headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
                content=json.dumps({"cmd": "echo x"}),
            )
            self.assertEqual(r2.status_code, 401)
            # valid token works and response is plaintext JSON (no encryption)
            r3 = self._post_mcp({"jsonrpc": "2.0", "id": 1, "method": "ping"}, token=token)
            self.assertEqual(r3.status_code, 200)
            self.assertEqual(r3.json()["result"], {})
            self.assertFalse(r3.headers.get("x-encrypted"))

    def test_mcp_alias_and_methods(self):
        token = self._tempkey(24)["mcp_token"]
        r = self._post_mcp({"jsonrpc": "2.0", "id": 2, "method": "ping"}, token=token, path="/api/mcp")
        self.assertEqual(r.status_code, 200, r.text)
        self.assertEqual(r.json()["result"], {})
        g = self.client.get("/mcp")
        self.assertEqual(g.status_code, 405)
        self.assertIn("POST", g.headers.get("allow", ""))
        d = self.client.delete("/api/mcp")
        self.assertEqual(d.status_code, 405)
        opt = self.client.options("/mcp", headers={
            "Origin": "http://example.test",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "authorization,content-type",
        })
        self.assertEqual(opt.status_code, 204)
        self.assertEqual(opt.content, b"")
        self.assertEqual(opt.headers.get("access-control-allow-origin"), "*")
        self.assertEqual(opt.headers.get("access-control-allow-methods"), "POST, OPTIONS")
        self.assertEqual(opt.headers.get("access-control-allow-headers"),
                         "Authorization, Content-Type, MCP-Protocol-Version, Mcp-Method, Mcp-Name, X-Target-Host")
        self.assertEqual(opt.headers.get("access-control-max-age"), "600")
        self.assertNotIn("access-control-allow-credentials", opt.headers)
        self.assertNotIn("access-control-expose-headers", opt.headers)

    def test_protocol_versions_and_errors(self):
        token = self._tempkey(24)["mcp_token"]
        legacy = self._post_mcp({"jsonrpc": "2.0", "id": 1, "method": "initialize",
                                 "params": {"protocolVersion": "2025-11-25"}}, token=token)
        self.assertEqual(legacy.status_code, 200, legacy.text)
        res = legacy.json()["result"]
        self.assertEqual(res["protocolVersion"], "2025-11-25")
        self.assertIn("tools", res["capabilities"])
        self.assertNotIn("Mcp-Session-Id", legacy.headers)
        # notification -> 202 empty
        n = self._post_mcp({"jsonrpc": "2.0", "method": "notifications/initialized"}, token=token)
        self.assertEqual(n.status_code, 202)
        self.assertEqual(n.content, b"")
        # empty body -> Invalid Request; malformed JSON -> Parse error
        empty = self._post_mcp_raw("", token=token)
        self.assertEqual(empty.status_code, 400)
        self.assertEqual(empty.json()["error"]["code"], -32600)
        bad = self._post_mcp_raw("{bad", token=token)
        self.assertEqual(bad.status_code, 400)
        self.assertEqual(bad.json()["error"]["code"], -32700)
        # batch rejected
        b = self._post_mcp([{"jsonrpc": "2.0", "id": 1, "method": "ping"}], token=token)
        self.assertEqual(b.status_code, 400)
        self.assertEqual(b.json()["error"]["code"], -32600)
        # modern discover with headers
        disc = self._post_mcp({"jsonrpc": "2.0", "id": 3, "method": "server/discover"}, token=token,
                              headers={"MCP-Protocol-Version": "2026-07-28", "Mcp-Method": "server/discover"})
        self.assertEqual(disc.status_code, 200, disc.text)
        self.assertEqual(disc.json()["result"]["resultType"], "complete")
        # header mismatch
        mm = self._post_mcp({"jsonrpc": "2.0", "id": 4, "method": "ping"}, token=token,
                            headers={"Mcp-Method": "tools/list"})
        self.assertEqual(mm.status_code, 400)
        self.assertEqual(mm.json()["error"]["code"], -32020)
        # unsupported version
        uv = self._post_mcp({"jsonrpc": "2.0", "id": 5, "method": "ping"}, token=token,
                            headers={"MCP-Protocol-Version": "1999-01-01"})
        self.assertEqual(uv.status_code, 400)

    # ---------- tools / resources ----------
    def test_tools_list_and_call_file(self):
        token = self._tempkey(24)["mcp_token"]
        tl = self._post_mcp({"jsonrpc": "2.0", "id": 10, "method": "tools/list"}, token=token,
                            headers={"MCP-Protocol-Version": "2026-07-28"})
        self.assertEqual(tl.status_code, 200, tl.text)
        tools = tl.json()["result"]["tools"]
        names = {t["name"] for t in tools}
        self.assertIn("kisama_baseinfo", names)
        self.assertIn("kisama_exec", names)
        self.assertNotIn("kisama_tempkey", names)
        self.assertNotIn("tempkey", json.dumps(sorted(names)).lower())
        info = tl.json()["result"]
        self.assertIn("ttlMs", info)
        self.assertEqual(info["resultType"], "complete")

        tmp = tempfile.TemporaryDirectory(prefix="kisama_mcp_")
        try:
            root = Path(tmp.name) / "root"
            root.mkdir()
            (root / "hello.txt").write_text("mcp-hello", encoding="utf-8")
            fm = agent.FileManager(root=str(root), audit=False)
            previous = getattr(self.app.state, "file_manager", None)
            self.app.state.file_manager = fm
            try:
                call = self._post_mcp({"jsonrpc": "2.0", "id": 11, "method": "tools/call",
                                       "params": {"name": "kisama_file_list", "arguments": {"path": "."}}},
                                      token=token)
                self.assertEqual(call.status_code, 200, call.text)
                body = call.json()["result"]
                self.assertFalse(body["isError"])
                files = body["structuredContent"]["files"]
                self.assertTrue(any(f["name"] == "hello.txt" for f in files))
                # large download (base64 output > cap) triggers truncation
                (root / "big.bin").write_bytes(b"a" * (agent.MCP_MAX_OUTPUT_BYTES * 3 // 4 + 1000))
                call2 = self._post_mcp({"jsonrpc": "2.0", "id": 12, "method": "tools/call",
                                        "params": {"name": "kisama_file_download", "arguments": {"path": "big.bin"}}},
                                       token=token)
                body2 = call2.json()["result"]
                self.assertTrue(body2.get("truncated"))
            finally:
                if previous is None:
                    try:
                        del self.app.state.file_manager
                    except AttributeError:
                        pass
                else:
                    self.app.state.file_manager = previous
        finally:
            tmp.cleanup()

    def test_baseinfo_redaction_and_resources(self):
        token = self._tempkey(24)["mcp_token"]
        call = self._post_mcp({"jsonrpc": "2.0", "id": 20, "method": "tools/call",
                               "params": {"name": "kisama_baseinfo", "arguments": {}}}, token=token)
        self.assertEqual(call.status_code, 200, call.text)
        result = call.json()["result"]
        self.assertFalse(result["isError"])
        data = result["structuredContent"]
        self.assertNotIn("session_key", data)
        self.assertNotIn("noise_key", data)
        rl = self._post_mcp({"jsonrpc": "2.0", "id": 21, "method": "resources/list"}, token=token)
        uris = {r["uri"] for r in rl.json()["result"]["resources"]}
        self.assertIn("kisama-agent://baseinfo", uris)
        rr = self._post_mcp({"jsonrpc": "2.0", "id": 22, "method": "resources/read",
                             "params": {"uri": "kisama-agent://baseinfo"}}, token=token)
        self.assertEqual(rr.status_code, 200, rr.text)
        text = rr.json()["result"]["contents"][0]["text"]
        self.assertNotIn("session_key", text)
        self.assertNotIn("noise_key", text)


if __name__ == "__main__":
    unittest.main(verbosity=2)
