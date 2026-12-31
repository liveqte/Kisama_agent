"""kisama-skill terminal 接收循环回归测试 (不启动 agent、不触网)

背景: 终端 WS 的接收循环对每帧明文做 json.loads 后直接 .get("type") 判定控制帧。PTY 原始输出是
逐帧切分的字节流, 某一帧可能恰好是合法的 JSON 标量 (纯数字 `0`/`123`、带引号的字符串、`true`、
`null`): json.loads 成功返回非 dict, .get 抛
    AttributeError: 'int' object has no attribute 'get'
命令含双引号 (回显被切成含引号的片段) 或输出纯数字的命令在特定分片时机下触发。

这里用假 websocket 驱动真实的 _terminal_once (此前只有 shell 判定 / 载荷构造的纯函数测试, 接收
循环本身没有覆盖, 所以该缺陷长期未被发现)。

运行: python tests/py/test_skill_terminal_frames.py
"""
import asyncio
import base64
import json
import os
import re
import sys
import unittest
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "kisama-skill" / "scripts"))

import kisama_control as kc  # noqa: E402

ECDSA_HEX = "ab" * 32
ECIES_HEX = "cd" * 32
URL = "https://node.example.com/agent.py"


class _FakeWebsocket:
    """按序吐帧的 websocket 替身; 用尽后 recv 永久挂起 (模拟代理不再发数据, 由调用方超时收尾)。

    帧可以是 bytes, 也可以是 "无参可调用" —— recv 时才求值 (惰性), 用于构造依赖本次会话
    随机标记的 done 帧 (见 _done)。
    """

    def __init__(self, frames):
        self.frames = list(frames)
        self.sent = []

    async def __aenter__(self):
        return self

    async def __aexit__(self, *exc):
        return False

    async def recv(self):
        if self.frames:
            frame = self.frames.pop(0)
            return frame() if callable(frame) else frame
        await asyncio.sleep(3600)

    async def send(self, data):
        self.sent.append(data)


def _current_marker(ws) -> str:
    """从已发出的注入载荷里解出本次会话的 done 标记 (标记由 _terminal_once 每次随机生成)。"""
    for item in ws.sent:
        try:
            obj = json.loads(item.decode("utf-8"))
        except Exception:
            continue
        if isinstance(obj, dict) and obj.get("type") == "input":
            decoded = base64.b64decode(obj["data"]).decode("utf-8")
            found = re.search(r"__KISAMA_DONE__([0-9a-f]+)", decoded)
            if found:
                return found.group(1)
    raise AssertionError(f"未找到注入的命令载荷; sent={ws.sent!r}")


def _client():
    c = kc.KisamaClient(URL, ECDSA_HEX, ECIES_HEX, 10, None, 0.0)
    c._clock_synced = True
    c.session_key = os.urandom(32)          # 跳过握手: _ensure_session 直接放行
    c.agent_version = "0.7.3-python"
    c.baseinfo_data = {"os": "Linux 6.1", "version": "0.7.3-python"}
    return c


def _run(client, frames, **kw):
    """用给定帧序列驱动 _terminal_once。帧序列里的 _Done(exitcode) 项在 recv 时按本次会话的随机
    标记惰性生成 done 帧 (标记每次都变, 无法预先写死)。

    缺省走 0.4.8+ 明文降级模式 (token="auto", HMAC(session_key)): 不建 Noise 通道, 帧明文直达
    接收循环 —— 用户报错正是这条路径。"""
    ws = _FakeWebsocket(frames)
    for frame in ws.frames:
        if isinstance(frame, _Done):
            frame.ws = ws
    kw.setdefault("token", "auto")
    kw.setdefault("timeout", 3.0)
    with mock.patch.object(kc.websockets, "connect", return_value=ws):
        result = asyncio.run(client._terminal_once(**kw))
    return ws, result


class _Done:
    """惰性 done 帧: 到它被 recv 时 input 载荷早已发出, 可从中解出本次会话的标记。"""

    def __init__(self, exitcode: int):
        self.exitcode = exitcode
        self.ws = None

    def __call__(self) -> bytes:
        marker = _current_marker(self.ws)
        return f"__KISAMA_DONE__{marker}:{self.exitcode}__\n".encode("utf-8")


class ControlFrameClassifierTest(unittest.TestCase):
    """_terminal_control_frame: 只有"JSON 对象 + 已知 type"才算控制帧。"""

    def test_control_frames(self):
        self.assertEqual(kc._terminal_control_frame(b'{"type":"welcome","shell":"bash"}'), "welcome")
        self.assertEqual(kc._terminal_control_frame(b'{"type":"heartbeat"}'), "heartbeat")

    def test_json_scalars_are_pty_data_not_control(self):
        for chunk in (b"0", b"123", b"true", b"null", b'"x"', b"[1]", b"1.5", b'"hello world"'):
            with self.subTest(chunk=chunk):
                self.assertIsNone(kc._terminal_control_frame(chunk), "JSON 标量帧必须当 PTY 数据")

    def test_plain_text_and_unknown_types_are_pty_data(self):
        self.assertIsNone(kc._terminal_control_frame(b"total 42\n"))
        self.assertIsNone(kc._terminal_control_frame(b'{"status":"ok"}'))        # 对象但 type 未知
        self.assertIsNone(kc._terminal_control_frame(b'{"type":"output"}'))      # 对象但非控制类型
        self.assertIsNone(kc._terminal_control_frame(b"\xff\xfe\x00bad-utf8"))


class TerminalReceiveLoopTest(unittest.TestCase):
    """真实 _terminal_once 接收循环: 含 JSON 标量帧的会话不得崩溃, 且输出完整。"""

    def test_double_quoted_command_with_scalar_frames_completes(self):
        """用户报告的场景: 命令含双引号。回显被切成含引号的片段, 其后有纯数字帧。"""
        _, result = _run(_client(), [
            b'{"type":"welcome","shell":"bash"}',
            b'$ echo "hello world"\r\n',          # 回显 (含双引号, 不是合法 JSON)
            b'"hello world"',                      # ← 恰好是合法 JSON 字符串标量的分片
            b"hello world\r\n",
            b"0",                                  # ← 恰好是合法 JSON 数字标量的分片
            _Done(0),
        ], command='echo "hello world"')
        self.assertEqual(result["status"], "ok")
        self.assertEqual(result["exitcode"], 0)
        self.assertIn("hello world", result["output"])

    def test_scalar_frames_in_first_phase_do_not_crash(self):
        """首帧探测阶段 (welcome 探测) 遇到标量帧: 应落缓冲并按 PTY 数据处理, 不得抛错。"""
        _, result = _run(_client(), [
            b"42",                                  # 首帧即数字标量 (旧代理无 welcome 帧)
            b"\r\n",
            _Done(3),
        ], command="echo 42")
        self.assertEqual(result["exitcode"], 3)
        self.assertIn("42", result["output"])

    def test_numeric_output_command(self):
        """输出纯数字的命令 (wc -l / date +%s / echo $?) 在分片时机下同样会触发。"""
        _, result = _run(_client(), [
            b'{"type":"welcome","shell":"bash"}',
            b"1",                                   # wc -l 的输出恰好是单帧纯数字
            _Done(0),
        ], command="wc -l < /etc/hosts")
        self.assertEqual(result["status"], "ok")
        self.assertEqual(result["exitcode"], 0)
        self.assertIn("1", result["output"])

    def test_all_scalar_kinds_are_tolerated_in_loop(self):
        """每一种 JSON 标量 (int / float / bool / null / str / list) 作为独立帧都不致崩溃。"""
        _, result = _run(_client(), [
            b'{"type":"welcome","shell":"bash"}',
            b"0", b"123", b"1.5", b"true", b"null", b'"x"', b"[1]",
            _Done(0),
        ], command="cat mixed.out")
        self.assertEqual(result["exitcode"], 0)
        for piece in ("0", "123", "1.5", "true", "null", '"x"', "[1]"):
            self.assertIn(piece, result["output"])

    def test_control_frames_are_still_swallowed(self):
        """修复不得把真正的控制帧泄漏进输出。"""
        _, result = _run(_client(), [
            b'{"type":"welcome","shell":"bash"}',
            b"hi\r\n",
            b'{"type":"heartbeat"}',
            _Done(0),
        ], command="echo hi")
        self.assertEqual(result["exitcode"], 0)
        self.assertNotIn("heartbeat", result["output"])
        self.assertNotIn("welcome", result["output"])
        self.assertEqual(result["output"].strip(), "hi")

    def test_output_dict_with_unknown_type_is_kept_as_output(self):
        """PTY 里打印的 JSON 对象 (type 未知) 是用户的输出, 不是控制帧, 必须保留。"""
        _, result = _run(_client(), [
            b'{"type":"welcome","shell":"bash"}',
            b'{"a":1}\r\n',
            _Done(0),
        ], command="echo json")
        self.assertIn('{"a":1}', result["output"])

    def test_welcome_frame_still_sets_shell(self):
        """welcome 控制帧仍被识别: 注入载荷按 bash (posix) 形态构造, 而非默认兜底。"""
        ws, _ = _run(_client(), [
            b'{"type":"welcome","shell":"bash"}',
            b"x\r\n",
            _Done(0),
        ], command="echo x")
        injected = next(s for s in ws.sent if b'"type":"input"' in s)
        payload = base64.b64decode(json.loads(injected.decode("utf-8"))["data"]).decode("utf-8")
        self.assertIn("printf", payload, "posix 标记包装")


if __name__ == "__main__":
    unittest.main(verbosity=2)
