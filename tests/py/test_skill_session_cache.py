"""kisama-skill 会话缓存 + 失败重探单测 (不启动 agent、不触网)

覆盖"首次探测一次, 之后复用; 连接失败/会话失效时自动重探一次"的完整链路:
缓存结构 (模式位/时钟偏移/签名协议/硬过期)、缓存态下零握手零时钟探测、
失败分类 (未送达可重发 / 可能已送达只刷新不重发 / 业务错误不重探)、间接域名自愈。

传输层用桩替换 _http (响应仍走真实的 _decode_response, 以便断言 400 解密失败与 MAC
失败的归类); 匿名时钟探测走 urllib.request.urlopen, 一并桩掉并计数。
生产模式的 baseinfo 响应恒为 ECIES 密文, 这里用与脚本 ecies_decrypt 对称的加密构造。

运行: python tests/py/test_skill_session_cache.py
"""
import argparse
import base64
import hashlib
import hmac as hmac_mod
import json
import os
import shutil
import socket
import ssl
import sys
import tempfile
import time
import unittest
import urllib.error
from email.message import Message
from http.client import RemoteDisconnected
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "kisama-skill" / "scripts"))

import kisama_control as kc  # noqa: E402

ECDSA_HEX = "ab" * 32
ECIES_HEX = "cd" * 32
URL = "https://node.example.com/agent.py"
OLD_AGENT = "0.5.5-python"      # 全 ECIES 时代 (< 0.5.6)
NEW_AGENT = "0.7.3-python"

EXEC_PAYLOAD = {"cmd": "uname -a"}
LIST_PAYLOAD = {"path": ".", "recursive": False}


# ---------------------------------------------------------------------------
# 与脚本 ecies_decrypt 对称的加密 (线上格式: eph_pub(65) + nonce(16) + tag(16) + ct)
# ---------------------------------------------------------------------------
def _ecies_encrypt(pub_point, plaintext: bytes) -> bytes:
    """代理端 ECIES 响应体: Base64(eph_pub(65) + nonce(16) + tag(16) + ct), 与 eciespy 线上格式一致。"""
    from ecdsa import SECP256k1, SigningKey
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM

    eph = SigningKey.generate(curve=SECP256k1)
    eph_pub = b"\x04" + eph.privkey.public_key.point.x().to_bytes(32, "big") + eph.privkey.public_key.point.y().to_bytes(32, "big")
    shared_point = pub_point * eph.privkey.secret_multiplier
    shared = b"\x04" + shared_point.x().to_bytes(32, "big") + shared_point.y().to_bytes(32, "big")
    prk = hmac_mod.new(b"", eph_pub + shared, hashlib.sha256).digest()
    okm = hmac_mod.new(prk, b"\x01", hashlib.sha256).digest()[:32]
    nonce = os.urandom(16)
    sealed = AESGCM(okm).encrypt(nonce, plaintext, None)
    return base64.b64encode(eph_pub + nonce + sealed[-16:] + sealed[:-16])


def _hdrs(x_encrypted=None, content_type="application/json"):
    msg = Message()
    if x_encrypted is not None:
        msg["x-encrypted"] = x_encrypted
    if content_type:
        msg["Content-Type"] = content_type
    return msg


def _baseinfo(session_key: bytes, version: str = NEW_AGENT) -> dict:
    return {
        "status": "ok",
        "version": version,
        "os": "Linux 6.1",
        "session_key": base64.b64encode(session_key).decode("ascii"),
        "noise_key": {"controller": {"private": "cA=="}, "agent": {"public": "aQ=="}},
    }


def _aes_body(payload, key: bytes) -> bytes:
    """代理端响应体形态: Base64(JSON{nonce, tag, ciphertext}) —— 与 _aes_encrypt 输出同容器。"""
    return kc.KisamaClient._aes_encrypt(json.dumps(payload, ensure_ascii=False).encode("utf-8"), key)


class _Transport:
    """urllib.request.urlopen 桩: 按 (method, path) 出队预置响应, 并记录请求序列。

    桩在最底层, _http / _decode_response / _send_authenticated / bootstrap 全链路真实运行
    (含 _http 内对连接级异常的分类与 X-AES-Encrypted 的记录)。
    响应项: (status, headers, body_bytes | dict, exc) —— dict 序列化为 JSON 明文; exc 不为 None
    时原样抛出 (模拟连接级失败)。同一路径的响应用尽后重复最后一项。
    """

    def __init__(self, client):
        self.client = client
        self.calls = []          # [(method, path, body, headers)]
        self.reqs = []           # [(full_url, method, path, body, headers)] —— 含目标主机, 供断言请求打向哪个地址
        self.queue = {}          # path -> [响应项, ...]
        self.probe_calls = 0     # 匿名时钟探测 (GET /api/baseinfo 且无签名头) 的次数
        self.probe_fail = False
        self.live_key = os.urandom(32)       # 代理当前进程的 session_key (测试中可轮换)

    def baseinfo_ok(self, key=None, version=NEW_AGENT, mode="prod"):
        self.queue.setdefault("/api/baseinfo", []).append(self._baseinfo_response(key or self.live_key, version, mode))

    def _baseinfo_response(self, key, version, mode):
        if mode == "prod":
            body = _ecies_encrypt(self._ecies_pub_point(), json.dumps(_baseinfo(key, version)).encode("utf-8"))
            return 200, _hdrs("true"), body
        if mode == "plain":
            return 200, _hdrs("plain"), json.dumps({"status": "ok", "version": "0.7.0-php-cpanel", "session_key": None, "noise_key": None}).encode("utf-8")
        return 200, _hdrs("false"), json.dumps({"status": "ok", "version": "0.7.3-python-debug", "session_key": None, "noise_key": None}).encode("utf-8")

    def _ecies_pub_point(self):
        from ecdsa import SECP256k1, SigningKey
        sk = SigningKey.from_secret_exponent(int.from_bytes(bytes.fromhex(ECIES_HEX), "big"), curve=SECP256k1)
        return sk.privkey.public_key.point

    def respond(self, path, item):
        self.queue.setdefault(path, []).append(item)

    def __call__(self, req, timeout=None, context=None):
        path = req.full_url.split("/api/", 1)[1]
        path = "/api/" + path.split("?", 1)[0]
        body = req.data
        # urllib 把头名规范化为 "X-Auth-Token" 形式 (首字母大写); 统一成小写键便于大小写无关判定
        headers = {k.lower(): v for k, v in req.header_items()}
        signed = "x-auth-token" in headers
        if path == "/api/baseinfo" and not signed:
            # 匿名时钟探测: 回放 Date 头 (服务器时间 = 本机 +5s), 或模拟探测失败
            self.probe_calls += 1
            if self.probe_fail:
                raise urllib.error.URLError(ConnectionRefusedError(111, "Connection refused"))
            resp = mock.MagicMock()
            resp.__enter__.return_value = resp
            resp.headers = Message()
            resp.headers["Date"] = time.strftime("%a, %d %b %Y %H:%M:%S GMT", time.gmtime(time.time() + 5))
            resp.status = 200
            resp.read.return_value = b"{}"
            return resp
        self.calls.append((req.get_method(), path, body, headers))
        self.reqs.append((req.full_url, req.get_method(), path, body, headers))
        items = self.queue.get(path)
        if not items:
            raise AssertionError(f"未预置 {path} 的响应; 已发出: {[c[1] for c in self.calls]}")
        status, hdrs, payload = items.pop(0) if len(items) > 1 else items[0]
        if isinstance(payload, Exception):
            raise payload
        raw = json.dumps(payload).encode("utf-8") if isinstance(payload, dict) else payload
        if status >= 400:
            raise urllib.error.HTTPError(req.full_url, status, "err", hdrs, _BytesReader(raw))
        resp = mock.MagicMock()
        resp.__enter__.return_value = resp
        resp.headers = hdrs
        resp.status = status
        resp.read.return_value = raw
        return resp

    def paths(self):
        return [c[1] for c in self.calls]


class _BytesReader:
    """HTTPError 的 fp: read() 一次吐完全部字节, 并提供 close() (urllib 读完后会关闭)。"""

    def __init__(self, data):
        self._data = data

    def read(self, n=None):
        chunk, self._data = self._data, b""
        return chunk

    def close(self):
        pass


def _ns(action="exec", **kw):
    base = dict(action=action, url=URL, ecdsa_key=ECDSA_HEX, ecies_key=ECIES_HEX, timeout=10.0,
                session_cache=None, clock_offset=None, insecure=False, profile=None, node=None, link=None,
                no_session_cache=False, cmd="uname -a", cwd=None, env=[], route=None, path=".", recursive=False)
    base.update(kw)
    return argparse.Namespace(**base)


class _Sandbox(unittest.TestCase):
    ENV_KEYS = ("KISAMA_URL", "KISAMA_ECDSA_KEY", "KISAMA_ECIES_KEY", "KISAMA_LINK", "KISAMA_PROFILE",
                "KISAMA_NODE", "KISAMA_SESSION_CACHE", "KISAMA_SIG_MODE")

    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp(prefix="kisama_sesscache_test_"))
        self.cache = str(self.tmp / "s.session.json")
        self._env_backup = {k: os.environ.get(k) for k in self.ENV_KEYS}
        for k in self.ENV_KEYS:
            os.environ.pop(k, None)

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)
        for k, v in self._env_backup.items():
            if v is None:
                os.environ.pop(k, None)
            else:
                os.environ[k] = v

    def client(self, cache=True, clock_offset=None):
        c = kc.KisamaClient(URL, ECDSA_HEX, ECIES_HEX, 10, self.cache if cache else None, clock_offset=clock_offset)
        t = _Transport(c)
        p = mock.patch.object(kc.urllib.request, "urlopen", t)
        p.start()
        self.addCleanup(p.stop)
        return c, t

    def handshake(self, c, t, **kw):
        """走真实 bootstrap (含签名 baseinfo), 之后缓存文件即由 save_cache 写出。"""
        t.baseinfo_ok(**kw)
        c.bootstrap()
        return c


# ===========================================================================
# 一、缓存态: 零握手、零匿名时钟探测
# ===========================================================================
class CachedRequestTest(_Sandbox):

    def _cached_client(self, mode="prod", version=NEW_AGENT):
        c, t = self.client()
        t.baseinfo_ok(mode=mode, version=version)
        c.bootstrap()
        self.assertTrue(Path(self.cache).is_file())
        c2, t2 = self.client()
        self.assertEqual(c2._cache_state, "loaded", "缓存文件应被加载")
        t2.live_key = t.live_key
        return c2, t2

    def test_prod_cached_exec_sends_no_baseinfo_and_no_clock_probe(self):
        c, t = self._cached_client()
        t.respond("/api/exec", (200, _hdrs("true"), _aes_body({"status": "ok", "output": "Linux", "exitcode": 0}, t.live_key)))
        self.assertEqual(c.request_json("POST", "/api/exec", EXEC_PAYLOAD)["output"], "Linux")
        self.assertEqual(t.paths(), ["/api/exec"], "缓存态只应发出业务请求")
        self.assertEqual(t.probe_calls, 0, "时钟偏移已自缓存恢复, 不应再做匿名时钟探测")

    def test_plain_cached_exec_sends_no_baseinfo(self):
        c, t = self._cached_client(mode="plain")
        self.assertTrue(c.plain_mode)
        self.assertIsNone(c.session_key)
        t.respond("/api/file/list", (200, _hdrs("plain"), {"status": "ok", "files": []}))
        c.request_json("POST", "/api/file/list", LIST_PAYLOAD)
        self.assertEqual(t.paths(), ["/api/file/list"])
        self.assertEqual(t.probe_calls, 0)
        # 明文请求体 + 照常签名
        _, _, body, headers = t.calls[-1]
        self.assertEqual(json.loads(body.decode("utf-8")), LIST_PAYLOAD)
        self.assertNotIn("x-aes-encrypted", headers)
        self.assertIn("x-auth-token", headers)
        self.assertFalse(c.debug_mode)

    def test_debug_cached_exec_sends_no_baseinfo(self):
        c, t = self._cached_client(mode="debug")
        self.assertTrue(c.debug_mode)
        t.respond("/api/exec", (200, _hdrs("false"), {"status": "ok", "output": "", "exitcode": 0}))
        c.request_json("POST", "/api/exec", EXEC_PAYLOAD)
        self.assertEqual(t.paths(), ["/api/exec"])
        self.assertEqual(t.probe_calls, 0)

    def test_cache_file_holds_no_private_key_and_is_0600_best_effort(self):
        c, t = self.client()
        t.baseinfo_ok()
        c.bootstrap()
        blob = Path(self.cache).read_text(encoding="utf-8")
        self.assertNotIn(ECDSA_HEX, blob)
        self.assertNotIn(ECIES_HEX, blob)
        data = json.loads(blob)
        self.assertEqual(data["agent_version"], NEW_AGENT)
        self.assertEqual(data["modes"], {"debug": False, "plain": False})
        self.assertIn("clock_offset", data)
        self.assertEqual(data["sig_mode"], "v2")
        self.assertIsInstance(data["saved_at"], float)
        self.assertEqual(sorted(p.name for p in self.tmp.iterdir()), ["s.session.json"], "原子写不留 .tmp 残留")

    def test_clock_offset_only_cached_when_probe_succeeded(self):
        c, t = self.client()
        t.probe_fail = True               # 探测失败: 回退 0.0, 但不得写进缓存
        t.baseinfo_ok()
        c.bootstrap()
        self.assertEqual(c._clock_offset, 0.0)
        self.assertNotIn("clock_offset", json.loads(Path(self.cache).read_text(encoding="utf-8")))
        # 下一进程: 缓存没有时钟偏移 → 重新探测一次 (这次成功), 并把偏移回写进缓存
        c2, t2 = self.client()
        t2.live_key = t.live_key
        self.assertEqual(c2._cache_state, "loaded")
        t2.respond("/api/exec", (200, _hdrs("true"), _aes_body({"status": "ok"}, t2.live_key)))
        c2.request_json("POST", "/api/exec", EXEC_PAYLOAD)
        self.assertEqual(t2.probe_calls, 1)
        self.assertAlmostEqual(json.loads(Path(self.cache).read_text(encoding="utf-8")).get("clock_offset", 99), 5.0, delta=2)

    def test_explicit_clock_offset_not_cached(self):
        c, t = self.client(clock_offset=123.0)
        t.baseinfo_ok()
        c.bootstrap()
        self.assertNotIn("clock_offset", json.loads(Path(self.cache).read_text(encoding="utf-8")))

    def test_restored_clock_offset_drives_signed_timestamp(self):
        c, t = self._cached_client()
        t.respond("/api/exec", (200, _hdrs("true"), _aes_body({"status": "ok"}, t.live_key)))
        before = int(time.time())
        c.request_json("POST", "/api/exec", EXEC_PAYLOAD)
        sent = int(t.calls[-1][3]["x-timestamp"])
        self.assertTrue(before + 3 <= sent <= int(time.time()) + 7, "签名时间戳应使用缓存的服务器时钟偏移 (+5s)")

    def test_sig_mode_restored_saves_v1_fallback_roundtrip(self):
        # 旧代理 (v1 签名): 首个进程吃一次 401 才回退; 协商结果入缓存后, 下一进程直接按 v1 发
        c, t = self.client()
        t.baseinfo_ok(version=OLD_AGENT)
        first = _ecies_encrypt(t._ecies_pub_point(), json.dumps(_baseinfo(t.live_key, OLD_AGENT)).encode("utf-8"))
        t.queue["/api/baseinfo"] = [(401, _hdrs(None), {"error": "Signature verification failed"}), (200, _hdrs("true"), first)]
        c.bootstrap()
        self.assertEqual(c._sig_mode, "v1")
        self.assertEqual(len(t.calls), 2)
        self.assertEqual(json.loads(Path(self.cache).read_text(encoding="utf-8"))["sig_mode"], "v1")

        c2, t2 = self.client()
        t2.live_key = t.live_key
        self.assertEqual(c2._sig_mode, "v1")
        t2.respond("/api/file/list", (200, _hdrs("true"), _ecies_encrypt(t2._ecies_pub_point(), json.dumps({"status": "ok", "files": []}).encode("utf-8"))))
        c2.request_json("POST", "/api/file/list", LIST_PAYLOAD)
        self.assertEqual(t2.paths(), ["/api/file/list"], "缓存态下直接按 v1 发业务请求, 不再吃 401")
        self.assertEqual(len(t2.calls), 1)

    def test_forced_sig_mode_by_env_not_persisted(self):
        os.environ["KISAMA_SIG_MODE"] = "v1"
        c, t = self.client()
        t.baseinfo_ok()
        c.bootstrap()
        self.assertNotIn("sig_mode", json.loads(Path(self.cache).read_text(encoding="utf-8")))


# ===========================================================================
# 二、硬过期与旧格式
# ===========================================================================
class CacheExpiryTest(_Sandbox):

    def _seed(self, age_seconds):
        c, t = self.client()
        t.baseinfo_ok()
        c.bootstrap()
        data = json.loads(Path(self.cache).read_text(encoding="utf-8"))
        data["saved_at"] = time.time() - age_seconds
        Path(self.cache).write_text(json.dumps(data), encoding="utf-8")
        return t

    def test_fresh_cache_is_loaded(self):
        t = self._seed(age_seconds=3600)
        c, t2 = self.client()
        t2.live_key = t.live_key
        self.assertEqual(c._cache_state, "loaded")

    def test_cache_older_than_24h_is_expired_and_rewritten(self):
        t = self._seed(age_seconds=kc._SESSION_CACHE_MAX_AGE + 60)
        c, t2 = self.client()
        t2.live_key = t.live_key
        self.assertEqual(c._cache_state, "none", "超过 24 小时应视为过期")
        self.assertIsNone(c.session_key)
        t2.baseinfo_ok()
        t2.respond("/api/exec", (200, _hdrs("true"), _aes_body({"status": "ok"}, t2.live_key)))
        c.request_json("POST", "/api/exec", EXEC_PAYLOAD)
        self.assertEqual(t2.paths(), ["/api/baseinfo", "/api/exec"])
        self.assertEqual(c._cache_state, "fresh")
        self.assertLess(time.time() - json.loads(Path(self.cache).read_text(encoding="utf-8"))["saved_at"], 60)

    def test_legacy_cache_without_saved_at_is_expired(self):
        # 旧格式缓存 (无 saved_at / modes / clock_offset) → 视为过期, 重握手并回写新格式
        c, t = self.client()
        t.baseinfo_ok()
        c.bootstrap()
        data = json.loads(Path(self.cache).read_text(encoding="utf-8"))
        legacy = {k: data[k] for k in ("session_key", "noise_key", "baseinfo", "resolved_url")}
        Path(self.cache).write_text(json.dumps(legacy), encoding="utf-8")
        c2, t2 = self.client()
        t2.live_key = t.live_key
        self.assertEqual(c2._cache_state, "none")
        t2.baseinfo_ok()
        c2.bootstrap()
        self.assertIn("saved_at", json.loads(Path(self.cache).read_text(encoding="utf-8")))

    def test_future_saved_at_is_accepted(self):
        # 时钟回拨造成的"未来"时间戳不得让缓存被判过期 (也不会永久有效: 差值仍随时间增长)
        t = self._seed(age_seconds=-600)
        c, _ = self.client()
        self.assertEqual(c._cache_state, "loaded")

    def test_corrupt_cache_is_ignored_without_partial_state(self):
        c, t = self.client()
        t.baseinfo_ok()
        c.bootstrap()
        data = json.loads(Path(self.cache).read_text(encoding="utf-8"))
        data["modes"] = {"plain": True}            # 非法: 有 session_key 却标 plain
        data["session_key"] = "!!!not-base64!!!"
        Path(self.cache).write_text(json.dumps(data), encoding="utf-8")
        c2, t2 = self.client()
        self.assertEqual(c2._cache_state, "none")
        self.assertIsNone(c2.session_key)
        self.assertFalse(c2.plain_mode, "失效缓存不得残留模式位 (否则会跳过握手)")
        self.assertFalse(c2.debug_mode)

    def test_plain_cache_without_session_key_is_valid(self):
        c, t = self.client()
        t.baseinfo_ok(mode="plain")
        c.bootstrap()
        data = json.loads(Path(self.cache).read_text(encoding="utf-8"))
        self.assertIsNone(data["session_key"])
        self.assertEqual(data["modes"], {"debug": False, "plain": True})
        c2, _ = self.client()
        self.assertEqual(c2._cache_state, "loaded")
        self.assertTrue(c2.plain_mode)

    def test_resolved_url_mismatch_invalidates(self):
        t = self._seed(age_seconds=10)
        other = kc.KisamaClient("https://other-tunnel.example.com", ECDSA_HEX, ECIES_HEX, 10, self.cache, 0.0)
        self.assertEqual(other._cache_state, "none")


# ===========================================================================
# 三、失败重探 (run 层): 未送达可重发 / 可能已送达只刷新 / 业务错误不重探
# ===========================================================================
class RetryTest(_Sandbox):

    def setUp(self):
        super().setUp()
        self._home = mock.patch.object(Path, "home", return_value=self.tmp)
        self._home.start()
        self.addCleanup(self._home.stop)

    def _run(self, c, args):
        return kc.asyncio.run(kc.run_with_client(c, args))

    def _new_key(self, t):
        """模拟代理重启: 轮换 session_key; 旧密钥打过去的请求将被拒解密。"""
        stale = t.live_key
        t.live_key = os.urandom(32)
        return stale

    def test_exec_rejected_decrypt_failure_triggers_rehandshake_and_resend(self):
        for wording in (
            {"error": "AES Decrypt failed: MAC check failed"},                 # py
            {"error": "Decryption failed: cipher: message authentication failed"},   # go
            {"error": "Invalid body format: AES Decrypt Error: Unsupported state or unable to authenticate data"},  # js
            {"error": "Invalid encrypted body: Tag mismatch"},                 # java
        ):
            with self.subTest(wording=wording["error"][:24]):
                Path(self.cache).unlink(missing_ok=True)
                c, t = self.client()
                t.baseinfo_ok()
                c.bootstrap()
                c2, t2 = self.client()
                t2.live_key = t.live_key
                self._new_key(t2)
                t2.queue["/api/exec"] = [
                    (400, _hdrs(None), json.dumps(wording).encode("utf-8")),
                    (200, _hdrs("true"), _aes_body({"status": "ok", "output": "after-restart", "exitcode": 0}, t2.live_key)),
                ]
                t2.baseinfo_ok()      # 重探 (代理重启后的新 session_key)
                result = self._run(c2, _ns(session_cache=self.cache))
                self.assertEqual(result["output"], "after-restart")
                self.assertEqual(t2.paths(), ["/api/exec", "/api/baseinfo", "/api/exec"])
                self.assertEqual(t2.probe_calls, 0, "重探用的是缓存恢复的时钟偏移, 无需匿名探测")

    def test_connection_refused_retries_once_with_rehandshake(self):
        c, t = self.client()
        t.baseinfo_ok()
        c.bootstrap()
        c2, t2 = self.client()
        t2.live_key = t.live_key
        t2.queue["/api/exec"] = [
            ("exc", None, urllib.error.URLError(ConnectionRefusedError(111, "Connection refused"))),
            (200, _hdrs("true"), _aes_body({"status": "ok", "output": "back", "exitcode": 0}, t2.live_key)),
        ]
        t2.baseinfo_ok()
        result = self._run(c2, _ns(session_cache=self.cache))
        self.assertEqual(result["output"], "back")
        self.assertEqual(t2.paths(), ["/api/exec", "/api/baseinfo", "/api/exec"])

    def test_connection_refused_again_surfaces_original_error(self):
        c, t = self.client()
        t.baseinfo_ok()
        c.bootstrap()
        c2, t2 = self.client()
        t2.live_key = t.live_key
        t2.queue["/api/exec"] = [("exc", None, urllib.error.URLError(ConnectionRefusedError(111, "Connection refused")))]
        t2.queue["/api/baseinfo"] = [("exc", None, urllib.error.URLError(ConnectionRefusedError(111, "Connection refused")))]
        with self.assertRaises(kc.KisamaError) as ctx:
            self._run(c2, _ns(session_cache=self.cache))
        self.assertIn("无法连接", str(ctx.exception))
        self.assertEqual(t2.paths(), ["/api/exec", "/api/baseinfo"], "最多重探一次")

    def test_read_timeout_on_exec_refreshes_session_but_does_not_resend(self):
        c, t = self.client()
        t.baseinfo_ok()
        c.bootstrap()
        c2, t2 = self.client()
        t2.live_key = t.live_key
        self._new_key(t2)
        t2.queue["/api/exec"] = [("exc", None, TimeoutError("timed out"))]
        t2.baseinfo_ok()
        with self.assertRaises(kc.KisamaError) as ctx:
            self._run(c2, _ns(session_cache=self.cache))
        self.assertNotIsInstance(ctx.exception, kc.SessionStaleError)
        self.assertIn("未自动重发", str(ctx.exception))
        self.assertEqual(t2.paths(), ["/api/exec", "/api/baseinfo"], "只重探刷新会话, 不重发 exec")
        # 会话已刷新: 下一条命令直接用新密钥
        self.assertEqual(c2._cache_state, "fresh")
        self.assertEqual(c2.session_key, t2.live_key)

    def test_read_timeout_on_idempotent_list_resends(self):
        c, t = self.client()
        t.baseinfo_ok()
        c.bootstrap()
        c2, t2 = self.client()
        t2.live_key = t.live_key
        self._new_key(t2)
        t2.queue["/api/file/list"] = [
            ("exc", None, TimeoutError("timed out")),
            (200, _hdrs("true"), _aes_body({"status": "ok", "files": [{"name": "x"}]}, t2.live_key)),
        ]
        t2.baseinfo_ok()
        result = self._run(c2, _ns(action="list", session_cache=self.cache))
        self.assertEqual(result["files"], [{"name": "x"}])
        self.assertEqual(t2.paths(), ["/api/file/list", "/api/baseinfo", "/api/file/list"])

    def test_remote_disconnected_treated_as_delivered(self):
        c, t = self.client()
        t.baseinfo_ok()
        c.bootstrap()
        c2, t2 = self.client()
        t2.live_key = t.live_key
        t2.queue["/api/exec"] = [("exc", None, RemoteDisconnected("Remote end closed connection without response"))]
        t2.baseinfo_ok()
        with self.assertRaises(kc.KisamaError) as ctx:
            self._run(c2, _ns(session_cache=self.cache))
        self.assertIn("未自动重发", str(ctx.exception))
        self.assertEqual(t2.paths(), ["/api/exec", "/api/baseinfo"])

    def test_response_mac_failure_on_exec_refreshes_without_resend(self):
        c, t = self.client()
        t.baseinfo_ok()
        c.bootstrap()
        c2, t2 = self.client()
        t2.live_key = t.live_key
        self._new_key(t2)
        # 代理已用新 key 加密响应 (请求被处理了), 控制端旧 key 解不开 → MAC 失败
        t2.queue["/api/exec"] = [(200, _hdrs("true"), _aes_body({"status": "ok", "output": "ran"}, t2.live_key))]
        t2.baseinfo_ok()
        with self.assertRaises(kc.KisamaError) as ctx:
            self._run(c2, _ns(session_cache=self.cache))
        self.assertIn("解密失败", str(ctx.exception))
        self.assertIn("未自动重发", str(ctx.exception))
        self.assertEqual(t2.paths(), ["/api/exec", "/api/baseinfo"])

    def test_response_mac_failure_on_idempotent_list_resends(self):
        c, t = self.client()
        t.baseinfo_ok()
        c.bootstrap()
        c2, t2 = self.client()
        t2.live_key = t.live_key
        self._new_key(t2)
        t2.queue["/api/file/list"] = [
            (200, _hdrs("true"), _aes_body({"status": "ok"}, t2.live_key)),
            (200, _hdrs("true"), _aes_body({"status": "ok", "files": [{"name": "y"}]}, t2.live_key)),
        ]
        t2.baseinfo_ok()
        result = self._run(c2, _ns(action="list", session_cache=self.cache))
        self.assertEqual(result["files"], [{"name": "y"}])
        self.assertEqual(t2.paths(), ["/api/file/list", "/api/baseinfo", "/api/file/list"])

    def test_http_401_on_cached_session_rehandshakes_once(self):
        c, t = self.client()
        t.baseinfo_ok()
        c.bootstrap()
        c2, t2 = self.client()
        t2.live_key = t.live_key
        t2.queue["/api/exec"] = [(401, _hdrs(None), {"error": "Signature verification failed"})]
        # 重探: 密钥已失效时, baseinfo 作为白名单路由对验签失败匿名放行 (明文、无 session_key) ——
        # 控制端据此报出比裸 401 更可操作的密钥指引
        t2.queue["/api/baseinfo"] = [(200, _hdrs(None), {"status": "ok", "version": NEW_AGENT})]
        with self.assertRaises(kc.KisamaError) as ctx:
            self._run(c2, _ns(session_cache=self.cache))
        self.assertIn("session_key", str(ctx.exception))
        self.assertIn("ECDSA", str(ctx.exception))
        # 重探的 bootstrap 拿到无 session_key 的匿名放行响应后, 走既有的 v1 回退再试一次 (旧代理兼容),
        # 仍无 session_key 才报错 —— 不重发 exec
        self.assertEqual(t2.paths(), ["/api/exec", "/api/baseinfo", "/api/baseinfo"])

    def test_business_error_does_not_reprobe(self):
        for status, payload in ((404, {"error": "Not Found"}), (500, {"error": "boom"}), (400, {"error": "payload too large"})):
            with self.subTest(status=status):
                Path(self.cache).unlink(missing_ok=True)
                c, t = self.client()
                t.baseinfo_ok()
                c.bootstrap()
                c2, t2 = self.client()
                t2.live_key = t.live_key
                t2.queue["/api/exec"] = [(status, _hdrs(None), json.dumps(payload).encode("utf-8"))]
                with self.assertRaises(kc.KisamaError) as ctx:
                    self._run(c2, _ns(session_cache=self.cache))
                self.assertNotIsInstance(ctx.exception, kc.SessionStaleError)
                self.assertIn(f"HTTP {status}", str(ctx.exception))
                self.assertEqual(t2.paths(), ["/api/exec"], "业务错误不重探")

    def test_plain_mode_exec_with_business_error_does_not_reprobe(self):
        c, t = self.client()
        t.baseinfo_ok(mode="plain")
        c.bootstrap()
        c2, t2 = self.client()
        t2.queue["/api/exec"] = [(500, _hdrs("plain"), {"error": "boom"})]
        with self.assertRaises(kc.KisamaError):
            self._run(c2, _ns(session_cache=self.cache))
        self.assertEqual(t2.paths(), ["/api/exec"])

    def test_tls_cert_error_does_not_reprobe(self):
        c, t = self.client()
        t.baseinfo_ok()
        c.bootstrap()
        c2, t2 = self.client()
        t2.live_key = t.live_key
        t2.queue["/api/exec"] = [("exc", None, urllib.error.URLError(ssl.SSLCertVerificationError(1, "certificate verify failed")))]
        with self.assertRaises(kc.KisamaError) as ctx:
            self._run(c2, _ns(session_cache=self.cache))
        self.assertIn("--insecure", str(ctx.exception))
        self.assertEqual(t2.paths(), ["/api/exec"])

    def test_no_cache_never_reprobes(self):
        c, t = self.client(cache=False)
        t.baseinfo_ok()
        t.queue["/api/exec"] = [(400, _hdrs(None), b'{"error": "AES Decrypt failed"}')]
        with self.assertRaises(kc.KisamaError) as ctx:
            self._run(c, _ns(session_cache=None))
        self.assertNotIsInstance(ctx.exception, kc.SessionStaleError)
        self.assertEqual(t.paths(), ["/api/baseinfo", "/api/exec"])

    def test_fresh_handshake_failure_does_not_reprobe(self):
        # 缓存过期 → 本进程内重握手 ("fresh") → 业务 400 解密失败: 与缓存无关, 不重探
        c, t = self.client()
        t.baseinfo_ok()
        c.bootstrap()
        data = json.loads(Path(self.cache).read_text(encoding="utf-8"))
        data["saved_at"] = time.time() - kc._SESSION_CACHE_MAX_AGE - 1
        Path(self.cache).write_text(json.dumps(data), encoding="utf-8")
        c2, t2 = self.client()
        t2.live_key = t.live_key
        t2.queue["/api/exec"] = [(400, _hdrs(None), b'{"error": "AES Decrypt failed"}')]
        t2.baseinfo_ok()
        with self.assertRaises(kc.KisamaError) as ctx:
            self._run(c2, _ns(session_cache=self.cache))
        self.assertNotIsInstance(ctx.exception, kc.SessionStaleError)
        self.assertEqual(t2.paths(), ["/api/baseinfo", "/api/exec"])

    def test_plain_cache_meets_encrypted_agent_does_not_resend(self):
        # 缓存了 plain 模式位, 代理却换成生产加密: 明文请求可能已被执行 → 不重发
        c, t = self.client()
        t.baseinfo_ok(mode="plain")
        c.bootstrap()
        c2, t2 = self.client()
        t2.queue["/api/exec"] = [(200, _hdrs("true"), _aes_body({"status": "ok", "output": "ran"}, t2.live_key))]
        t2.baseinfo_ok()      # 重探
        with self.assertRaises(kc.KisamaError) as ctx:
            self._run(c2, _ns(session_cache=self.cache))
        self.assertIn("未自动重发", str(ctx.exception))
        self.assertEqual(t2.paths(), ["/api/exec", "/api/baseinfo"])

    def test_prod_cache_meets_debug_agent_recovers_without_handshake(self):
        # 缓存生产密钥, 代理变成 DEBUG: AES 加密体被原样透传给路由而报错, 但响应已置位 debug_mode;
        # 重试按明文直发成功 —— 且免握手 (模式位已由响应置好)
        c, t = self.client()
        t.baseinfo_ok()
        c.bootstrap()
        c2, t2 = self.client()
        t2.queue["/api/exec"] = [
            (400, _hdrs("false"), {"error": "Invalid body format"}),
            (200, _hdrs("false"), {"status": "ok", "output": "debug-ran", "exitcode": 0}),
        ]
        result = self._run(c2, _ns(session_cache=self.cache))
        self.assertEqual(result["output"], "debug-ran")
        self.assertEqual(t2.paths(), ["/api/exec", "/api/exec"], "模式位错配: 响应已置位, 重发免握手")
        _, _, body, headers = t2.calls[-1]
        self.assertEqual(json.loads(body.decode("utf-8")), EXEC_PAYLOAD, "重试应为明文直发")
        self.assertNotIn("x-aes-encrypted", headers)

    def test_baseinfo_subcommand_always_handshakes_and_refreshes_cache(self):
        c, t = self.client()
        t.baseinfo_ok()
        c.bootstrap()
        c2, t2 = self.client()
        t2.live_key = t.live_key
        self._new_key(t2)
        t2.baseinfo_ok()
        result = self._run(c2, _ns(action="baseinfo", session_cache=self.cache))
        self.assertEqual(result["version"], NEW_AGENT)
        self.assertEqual(result["session_key"], "***masked***")   # 握手材料脱敏后输出
        self.assertEqual(result["noise_key"], "***masked***")
        self.assertEqual(t2.paths(), ["/api/baseinfo"])
        self.assertEqual(c2.session_key, t2.live_key)


class IndirectDomainRetryTest(_Sandbox):
    """间接域名: 代理重启换隧道域名后, 失败重探前重新解析入口。"""

    ENTRY = "https://shz.al/~kname"

    def setUp(self):
        super().setUp()
        self._home = mock.patch.object(Path, "home", return_value=self.tmp)
        self._home.start()
        self.addCleanup(self._home.stop)

    def test_tunnel_change_is_reresolved_before_reprobe(self):
        first = "https://aaa.trycloudflare.com"
        second = "https://bbb.trycloudflare.com"
        # 在旧隧道地址上握手并缓存 (resolved_url = first)
        c = kc.KisamaClient(first, ECDSA_HEX, ECIES_HEX, 10, self.cache, 0.0)
        t = _Transport(c)
        with mock.patch.object(kc.urllib.request, "urlopen", t):
            t.baseinfo_ok()
            c.bootstrap()
        self.assertEqual(json.loads(Path(self.cache).read_text(encoding="utf-8"))["resolved_url"], first)

        # 代理重启换了隧道: 缓存仍绑定 first。本命令在 first 上撞 400 解密失败 → 重探前重新解析入口
        c2 = kc.KisamaClient(first, ECDSA_HEX, ECIES_HEX, 10, self.cache, 0.0)
        self.assertEqual(c2._cache_state, "loaded")
        t2 = _Transport(c2)
        t2.live_key = t.live_key
        new_key = os.urandom(32)
        t2.queue["/api/exec"] = [
            (400, _hdrs(None), b'{"error": "AES Decrypt failed"}'),
            (200, _hdrs("true"), _aes_body({"status": "ok", "output": "new-tunnel"}, new_key)),
        ]
        t2.queue["/api/baseinfo"] = [(200, _hdrs("true"), _ecies_encrypt(t2._ecies_pub_point(), json.dumps(_baseinfo(new_key, NEW_AGENT)).encode("utf-8")))]
        args = _ns(session_cache=self.cache, url=first, url_entry=self.ENTRY)
        p = mock.patch.object(kc.urllib.request, "urlopen", t2)
        p.start(); self.addCleanup(p.stop)
        with mock.patch.object(kc, "resolve_indirect_url", return_value=second) as resolver:
            result = kc.asyncio.run(kc.run_with_client(c2, args))
        self.assertEqual(resolver.call_args, mock.call(self.ENTRY, insecure=False))
        self.assertEqual(result["output"], "new-tunnel")
        self.assertEqual(c2.base_url, second)
        self.assertEqual(t2.paths(), ["/api/exec", "/api/baseinfo", "/api/exec"])
        # 首个请求打旧地址, 重探与其后请求打重新解析出的新地址
        self.assertEqual([r[0].split("/api/")[0] for r in t2.reqs], [first, second, second])

    def test_tunnel_unchanged_keeps_client_address(self):
        first = "https://aaa.trycloudflare.com"
        c = kc.KisamaClient(first, ECDSA_HEX, ECIES_HEX, 10, self.cache, 0.0)
        t = _Transport(c)
        with mock.patch.object(kc.urllib.request, "urlopen", t):
            t.baseinfo_ok()
            c.bootstrap()
        c2 = kc.KisamaClient(first, ECDSA_HEX, ECIES_HEX, 10, self.cache, 0.0)
        t2 = _Transport(c2)
        t2.live_key = t.live_key
        t2.queue["/api/exec"] = [
            ("exc", None, urllib.error.URLError(ConnectionRefusedError(111, "Connection refused"))),
            (200, _hdrs("true"), _aes_body({"status": "ok", "output": "same-tunnel"}, t2.live_key)),
        ]
        t2.baseinfo_ok()
        args = _ns(session_cache=self.cache, url=first, url_entry=self.ENTRY)
        p = mock.patch.object(kc.urllib.request, "urlopen", t2)
        p.start(); self.addCleanup(p.stop)
        with mock.patch.object(kc, "resolve_indirect_url", return_value=first):
            kc.asyncio.run(kc.run_with_client(c2, args))
        self.assertEqual(c2.base_url, first)


if __name__ == "__main__":
    unittest.main(verbosity=2)
