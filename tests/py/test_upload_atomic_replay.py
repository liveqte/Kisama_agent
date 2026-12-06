"""上传原子落盘 + 响应体非法 JSON 回放回归测试（2026-12）。

运行: python tests/py/test_upload_atomic_replay.py
"""
import os
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "py"))

from starlette.applications import Starlette  # noqa: E402
from starlette.responses import Response  # noqa: E402
from starlette.routing import Route  # noqa: E402
from starlette.testclient import TestClient  # noqa: E402

import agent  # noqa: E402


class UploadAtomicReplaceTest(unittest.TestCase):
    """分块/完整上传不得原地截断正在被下载读取的文件。"""

    def setUp(self):
        self.temp = tempfile.TemporaryDirectory(prefix="kisama_atomic_upload_")
        self.root = Path(self.temp.name) / "root"
        self.root.mkdir()
        self.fm = agent.FileManager(root=str(self.root), audit=False)

    def tearDown(self):
        self.temp.cleanup()

    def _upload_chunked(self, target: Path, content: bytes, chunks: int = 2):
        size = len(content)
        step = max(1, size // chunks)
        parts = [content[i:i + step] for i in range(0, size, step)]
        result = None
        for idx, part in enumerate(parts):
            result = self.fm.upload_file(
                part, str(target), chunk_id=idx, total_chunks=len(parts)
            )
        self.assertEqual(result["status"], "ok", result)
        return parts

    def test_chunked_merge_keeps_open_reader_consistent(self):
        if os.name == "nt":
            self.skipTest("Win32 读句柄无 FILE_SHARE_DELETE，os.replace 会被拒并走原地兜底")

        target = self.root / "agent_obs.py"
        old = b"A" * (1024 * 1024)
        target.write_bytes(old)

        declared = target.stat().st_size  # FileResponse 声明的 Content-Length
        reader = open(target, "rb")
        try:
            head = reader.read(64 * 1024)
            self._upload_chunked(target, b"B" * (300 * 1024))
            rest = reader.read()
        finally:
            reader.close()

        self.assertEqual(len(head) + len(rest), declared, "旧读句柄被截断，下载将短于声明长度")
        self.assertEqual(head + rest, old, "旧读句柄读到的内容被改写")
        self.assertEqual(target.read_bytes(), b"B" * (300 * 1024), "新读句柄应看到完整新内容")

    def test_full_upload_replaces_content(self):
        target = self.root / "agent.py"
        target.write_bytes(b"old")
        result = self.fm.upload_file(b"new-content", str(target))
        self.assertEqual(result["status"], "ok", result)
        self.assertEqual(target.read_bytes(), b"new-content")

    def test_chunked_merge_without_reader(self):
        target = self.root / "server.jar"
        target.write_bytes(b"old")
        content = b"J" * (256 * 1024)
        self._upload_chunked(target, content)
        self.assertEqual(target.read_bytes(), content)


class InvalidJsonBodyReplayTest(unittest.TestCase):
    """认证响应声明 application/json 但内容非法时，中间件必须回放原始字节。"""

    def test_invalid_json_body_is_not_dropped(self):
        payload = b"not-json"

        async def handler(request):
            return Response(payload, media_type="application/json")

        app = Starlette(routes=[Route("/api/baseinfo", handler)])
        app.add_middleware(agent.AuthEncryptMiddleware)

        class StubCrypto:
            ecies_pubkey = None

            @staticmethod
            def identify_signer(*args, **kwargs):
                return "static"

        with mock.patch.object(agent, "crypto", StubCrypto()), \
                mock.patch.object(agent.Config, "DEBUG", False):
            with TestClient(app) as client:
                resp = client.get(
                    "/api/baseinfo",
                    headers={"x-nonce": "1", "x-timestamp": "1", "x-auth-token": "stub"},
                )

        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.content, payload, "响应体被消费后未回放")
        self.assertEqual(resp.headers["content-length"], str(len(payload)))


if __name__ == "__main__":
    unittest.main(verbosity=2)
