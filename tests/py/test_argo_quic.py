#!/usr/bin/env python3
# Argo 隧道 QUIC 边缘传输离线单测 (py 版, 0.6.1):
# 1. varint 编解码往返 (1/2/4/8 字节边界)
# 2. quic_initial_keys 客户端/服务端对称性 + QuicKeys seal/open 往返 + 篡改必败
# 3. 头保护 mask 异或可逆 + 包号解码 (含回绕)
# 4. ACK 编码 → 解码往返
# 5. 传输参数: 我方 varint 编码 + 边缘定长大端解析 (双口径)
# 6. QuicOffsetBuffer 乱序重组
# 7. capnp ReturnResult 实机抓包回归 (bootstrap 跳过 + 注册成功 + location)
# 8. KMODE 1q/2q 解析 (归一化为数字 + KMODE_QUIC 开关), 0q/3q 等非法值不归一化
# 9. ArgoTunnelManager entry transport + list 字段
# 10. verify_edge_quic_certificate 软校验 (openssl 生成对照证书, 无 openssl 时跳过)
# 11. KMODE=1q/2q 激活接线: create_tunnel 的 quic 实参 + 域名交付语义 (域名文件 / shz.al 上报)
# 全部离线, 不依赖外网。
import base64
import os
import shutil
import subprocess
import sys
import tempfile
import threading
import time

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "py"))

import agent  # noqa: E402

try:
    from cryptography.hazmat.primitives.asymmetric.x25519 import X25519PrivateKey
    from cryptography.hazmat.primitives.serialization import Encoding, PublicFormat
except ImportError:
    print("❌ 需要 cryptography 库 (noise 依赖)")
    sys.exit(1)


def test_varint():
    cases = [0, 1, 63, 64, 16383, 16384, 1073741823, 1073741824, 4294967295, 4294967296, 0x3FFFFFFFFFFFFFFF]
    for value in cases:
        encoded = agent.quic_write_varint(value)
        decoded = agent.quic_read_varint(encoded, 0)
        assert decoded is not None and decoded[0] == value, "varint 往返失败: %r" % value
        assert decoded[1] == len(encoded), "varint 长度不一致: %r" % value
    assert len(agent.quic_write_varint(63)) == 1
    assert len(agent.quic_write_varint(64)) == 2
    assert len(agent.quic_write_varint(16384)) == 4
    assert len(agent.quic_write_varint(1073741824)) == 8
    assert agent.quic_read_varint(agent.quic_write_varint(1000)[:1], 0) is None, "截断应返回 None"
    print("✅ varint 编解码往返 (含 1/2/4/8 字节边界与截断)")


def test_initial_keys():
    cid = bytes.fromhex("8394c8f03e515708")
    client = agent.quic_initial_keys(cid, True)
    server = agent.quic_initial_keys(cid, False)
    # 客户端发送密钥 = 服务端接收密钥 (client in / server in 对称)
    assert client["send"].secret == server["recv"].secret, "client in / server in 应对称"
    assert client["send"].key != client["recv"].key, "收发密钥应不同"
    assert len(client["send"].key) == 16, "AES-128-GCM 密钥应为 16 字节"
    assert len(client["send"].iv) == 12
    assert len(client["send"].hp_key) == 16
    again = agent.quic_initial_keys(cid, True)
    assert again["send"].key == client["send"].key, "同 CID 重派生应一致"
    derived = agent.hkdf_expand_label("sha256", bytes(32), "quic key", b"", 16)
    assert len(derived) == 16
    print("✅ quic_initial_keys 对称性 + QuicKeys 结构 + hkdf_expand_label")


def test_seal_open():
    secret = bytes([0x42] * 32)
    keys = agent.QuicKeys("sha256", "aes-128-gcm", secret)
    header = bytes([0x40, 0x11, 0x22, 0x33, 0x44])
    payload = b"hello argo over quic payload 0123456789"
    sealed = keys.seal(7, header, payload)
    assert len(sealed) == len(payload) + 16, "密文应含 16 字节 tag"
    assert keys.open(7, header, sealed) == payload, "seal/open 往返应还原明文"
    try:
        keys.open(8, header, sealed)
        raise AssertionError("包号不匹配必须解密失败")
    except Exception:
        pass
    bad_header = bytes([header[0] ^ 0x01]) + header[1:]
    try:
        keys.open(7, bad_header, sealed)
        raise AssertionError("AAD 篡改必须失败")
    except Exception:
        pass
    nxt = agent.quic_next_keys(keys, True)
    assert nxt.key != keys.key, "key update 应派生新密钥"
    assert nxt.hp_key == keys.hp_key, "argo 边缘跨 key update 保留 hpKey"
    nxt2 = agent.quic_next_keys(keys, False)
    assert nxt2.hp_key != keys.hp_key, "不保留时 hpKey 应更新"
    print("✅ QuicKeys seal/open 往返 + 篡改必败 + key update 语义")


def test_protection():
    keys = agent.quic_initial_keys(bytes([7] * 8), True)["send"]
    packet = bytearray(64)
    packet[0] = 0x40
    packet = bytes(packet)
    sample = packet[5:21]
    mask = keys.mask(sample)
    assert len(mask) == 5
    out = bytearray(packet)
    out[0] ^= mask[0] & 0x1F
    for i in range(4):
        out[5 + i] ^= mask[1 + i]
    # 逆向还原
    out[0] ^= mask[0] & 0x1F
    for i in range(4):
        out[5 + i] ^= mask[1 + i]
    assert bytes(out) == packet, "头保护异或应可逆"
    print("✅ 头保护 mask 异或可逆")


def test_packet_number():
    assert agent._quic_decode_packet_number(1000, 16, 1050) == 1050
    assert agent._quic_decode_packet_number(0xFFFF, 16, 0x0000) == 0x10000, "回绕应落到 0x10000"
    assert agent._quic_decode_packet_number(0xFFFF, 16, 0xFFFF) == 0xFFFF
    print("✅ 包号解码 (含 16 位回绕)")


def test_ack():
    ranges = [{"start": 0, "length": 2}, {"start": 4, "length": 3}, {"start": 10, "length": 1}]
    frame = agent._quic_encode_ack(ranges)
    assert frame[0] == 0x02, "ACK 帧首字节应为 0x02"
    def _number(reader):
        parsed = agent.quic_read_varint(reader["buffer"], reader["pos"])
        reader["pos"] += parsed[1]
        return parsed[0]

    reader = {"buffer": frame, "pos": 1, "number": _number}
    decoded = agent._quic_ranges_from_ack(reader)
    decoded = [r for r in decoded if "ack_delay" not in r]   # 尾部附带的 ACK 延迟元数据
    norm = sorted([r["start"], r["length"]] for r in decoded)
    expect = sorted([[r["start"], r["length"]] for r in ranges])
    assert norm == expect, "ACK 范围往返应一致"
    print("✅ ACK 编码 → 解码往返")


def test_transport_params():
    cid = bytes.fromhex("01020304050607")   # 7 字节: 非 1/2/4/8 → 解码端按 bytes 往返
    entries = [
        (agent.QUIC_PARAM["max_idle_timeout"], 30000),
        (agent.QUIC_PARAM["initial_max_data"], 4194304),
        (agent.QUIC_PARAM["active_connection_id_limit"], 8),
        (agent.QUIC_PARAM["initial_source_connection_id"], cid),
    ]
    encoded = agent._quic_encode_transport_parameters(entries)
    # 编码 (我方 ClientHello): 整数值按 varint 变长编码 (RFC 9000 §16, 实机确认)
    expect_30000 = agent.quic_write_varint(30000)
    id_len = agent.quic_write_varint(agent.QUIC_PARAM["max_idle_timeout"])
    assert encoded[2:2 + len(expect_30000)] == expect_30000, "值应为 varint 编码"
    # 解码 (边缘 EncryptedExtensions): 边缘按 RFC 定长大端发送, 解码端按定长解析
    edge_params = (
        agent.quic_write_varint(1) + agent.quic_write_varint(2) + bytes([0x75, 0x30])
        + agent.quic_write_varint(4) + agent.quic_write_varint(4) + bytes([0x00, 0x40, 0x00, 0x00])
    )
    decoded = agent._quic_decode_transport_parameters(edge_params)
    assert decoded[1] == 30000
    assert decoded[4] == 4194304
    decoded2 = agent._quic_decode_transport_parameters(agent._quic_encode_transport_parameters([(0x0F, cid)]))
    assert isinstance(decoded2[0x0F], bytes) and decoded2[0x0F] == cid, "byte-string 参数应按 bytes 往返"
    print("✅ QUIC 传输参数: 我方 varint 编码 + 边缘定长大端解析 (双口径)")


def test_offset_buffer():
    buf = agent.QuicOffsetBuffer()
    assert buf.accept(0, b"AB") == b"AB"
    assert buf.accept(4, b"EF") == b""          # 乱序暂存
    assert buf.accept(2, b"CD") == b"CDEF"      # 补洞后连续吐出
    assert buf.accept(0, b"AB") == b""          # 重传去重
    assert buf.contiguous == 6
    print("✅ QuicOffsetBuffer 乱序重组")


def test_tls_key_share():
    # 边缘实测取证 (2026-12-05, 干净网络): ClientHello 只带 x25519 key share 时边缘回 HelloRetryRequest
    # (selectedGroup=0x0017=P-256), supported_groups 仅宣告 x25519 时直接 handshake_failure (CRYPTO_ERROR 296)。
    # 对策: ClientHello 同时携带 x25519 与 P-256 两路 key share, 服务端选哪组就用哪组算 ECDH。
    import hashlib
    import hmac
    from cryptography.hazmat.primitives.asymmetric import ec
    from cryptography.hazmat.primitives.asymmetric.x25519 import X25519PrivateKey, X25519PublicKey
    from cryptography.hazmat.primitives.serialization import Encoding, PublicFormat

    def craft_server_hello(random, extensions):
        exts = b"".join(t.to_bytes(2, "big") + len(v).to_bytes(2, "big") + v for t, v in extensions)
        body = b"\x03\x03" + random + b"\x00" + b"\x13\x01" + b"\x00" + len(exts).to_bytes(2, "big") + exts
        return b"\x02" + len(body).to_bytes(3, "big") + body

    def edge_exchange(edge, group, point):
        if group == 0x001D:
            return edge.exchange(X25519PublicKey.from_public_bytes(point))
        return edge.exchange(ec.ECDH(), ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), point))

    parameters = agent._quic_encode_transport_parameters([
        (agent.QUIC_PARAM["max_idle_timeout"], 30000), (agent.QUIC_PARAM["initial_max_data"], 4194304),
        (agent.QUIC_PARAM["active_connection_id_limit"], 8),
        (agent.QUIC_PARAM["initial_source_connection_id"], bytes.fromhex("01020304050607")),
    ])
    client = agent.QuicTlsClient("quic.cftunnel.com", "argotunnel", parameters)
    hello = client.build_client_hello()
    assert hello[0] == 1 and int.from_bytes(hello[1:4], "big") + 4 == len(hello), "握手消息长度前缀应自洽"
    # 解析: legacy_version(2) random(32) legacy_session_id(1+n) cipher_suites(2+n) compression(1+n) extensions(2+n)
    body = hello[4:]
    pos = 2 + 32
    pos += 1 + body[pos]
    pos += 2 + int.from_bytes(body[pos:pos + 2], "big")
    pos += 1 + body[pos]
    end = pos + 2 + int.from_bytes(body[pos:pos + 2], "big")
    pos += 2
    ext = {}
    while pos < end:
        ext_type = int.from_bytes(body[pos:pos + 2], "big")
        ext_len = int.from_bytes(body[pos + 2:pos + 4], "big")
        ext[ext_type] = body[pos + 4:pos + 4 + ext_len]
        pos += 4 + ext_len
    assert pos == end, "扩展区应恰好解析完"
    assert ext[0x000A] == bytes.fromhex("0004001d0017"), "supported_groups 宣告 x25519 + P-256 (两路均已实现)"
    ks = ext[0x0033]
    assert int.from_bytes(ks[:2], "big") == (4 + 32) + (4 + 65), "key_share 列表长度 = 两组条目之和"
    g1, l1 = int.from_bytes(ks[2:4], "big"), int.from_bytes(ks[4:6], "big")
    k1 = ks[6:6 + l1]
    o = 6 + l1
    g2, l2 = int.from_bytes(ks[o:o + 2], "big"), int.from_bytes(ks[o + 2:o + 4], "big")
    k2 = ks[o + 4:o + 4 + l2]
    assert (g1, l1, k1 == client.public_key) == (0x001D, 32, True), "第一路 key share = x25519 / 32 字节 / 本端公钥"
    assert (g2, l2, k2 == client.p256_public_key) == (0x0017, 65, True), "第二路 key share = secp256r1 / 65 字节 / 本端公钥"
    assert k2[0] == 4 and len(ks) == o + 4 + l2, "P-256 key share 应为非压缩点 04||X||Y 且列表无多余字节"
    assert k1 != k2, "两路公钥彼此独立"

    # 两组 ECDH + 握手密钥派生: 对端 (模拟边缘) 用独立密钥对, 两侧共享密钥必须一致且恒为 32 字节
    cases = ((0x001D, X25519PrivateKey.generate, Encoding.Raw), (0x0017, lambda: ec.generate_private_key(ec.SECP256R1()), Encoding.X962))
    for group, generate, encoding in cases:
        edge = generate()
        fmt = PublicFormat.Raw if group == 0x001D else PublicFormat.UncompressedPoint
        edge_point = edge.public_key().public_bytes(encoding, fmt)
        client_side = client._compute_shared_secret({"group": group, "key": edge_point})
        edge_side = edge_exchange(edge, group, client.public_key if group == 0x001D else client.p256_public_key)
        assert len(client_side) == 32 and client_side == edge_side, "组 0x%X 两侧 ECDH 结果应一致且为 32 字节" % group
        # 经真实 handle_server_hello: 密钥派生与本地按 RFC 8446 重算的参考值一致 (sha256 / aes-128-gcm);
        # 探测实例有自己的一对密钥, 参考值按"边缘私钥 × 探测实例公钥"重算
        probe = agent.QuicTlsClient("quic.cftunnel.com", "argotunnel", parameters)
        probe.build_client_hello()
        keys = probe.handle_server_hello(craft_server_hello(os.urandom(32), [
            (0x002B, b"\x03\x04"),
            (0x0033, group.to_bytes(2, "big") + len(edge_point).to_bytes(2, "big") + edge_point),
        ]))
        edge_side_probe = edge_exchange(edge, group, probe.public_key if group == 0x001D else probe.p256_public_key)
        zeros = bytes(32)
        early = hmac.new(zeros, zeros, hashlib.sha256).digest()
        derived = agent.hkdf_expand_label("sha256", early, "derived", hashlib.sha256().digest(), 32)
        assert probe.handshake_secret == hmac.new(derived, edge_side_probe, hashlib.sha256).digest(), \
            "组 0x%X handshake_secret 派生应与参考值一致" % group
        assert keys["send"].secret == probe.client_handshake_secret and keys["recv"].secret == probe.server_handshake_secret
        assert probe.state == "awaiting-handshake"

    # 非法 key share 一律拒绝 (组不支持 / 长度不符 / P-256 非非压缩点编码)
    for group, key in ((0x0017, b"\x01" * 32), (0x001D, b"\x01" * 65), (0x001D, b""), (0x0018, b"\x04" + b"\x01" * 64),
                       (0x0017, b"\x03" + b"\x01" * 64)):
        try:
            client._compute_shared_secret({"group": group, "key": key})
            raise AssertionError("应拒绝 group=0x%X len=%d" % (group, len(key)))
        except ValueError:
            pass

    # HelloRetryRequest: 报错带上边缘选中的组 (HRR 的 key_share 只有 2 字节组号, 实机抓包形态)
    hrr = craft_server_hello(agent.QUIC_HRR_RANDOM, [(0x002B, b"\x03\x04"), (0x0033, b"\x00\x17")])
    try:
        client.handle_server_hello(hrr)
        raise AssertionError("HRR 应被拒绝")
    except ValueError as exc:
        assert "HelloRetryRequest (selected group 0x17)" in str(exc), str(exc)
    try:
        client.handle_server_hello(craft_server_hello(agent.QUIC_HRR_RANDOM, [(0x002B, b"\x03\x04")]))
        raise AssertionError("无扩展的 HRR 应被拒绝")
    except ValueError as exc:
        assert "selected group unknown" in str(exc), str(exc)
    try:
        client.handle_server_hello(craft_server_hello(os.urandom(32), [(0x002B, b"\x03\x04")]))
        raise AssertionError("缺 key_share 的 ServerHello 应被拒绝")
    except ValueError as exc:
        assert "no key_share" in str(exc), str(exc)
    print("✅ QuicTlsClient 双 key share (x25519 + P-256): ClientHello 编码 + 两组 ECDH/握手密钥派生 + 非法拒绝 + HRR 报错带组")


def test_capnp_return_result():
    # 实机抓包 (2026-10-31, AWS 干净网络, trycloudflare QUIC 注册应答):
    # 消息A = bootstrap 应答 (content = capability), 消息B = registerConnection 应答 (成功, iad09)
    hex_data = "000000000b00000000000000010001000300000000000000000000000200010000000000010000000000000000000000000000000000020003000000000000000100000017000000040000000100010001000000000000000000000000000000000000001200000000000000010001000300000000000000000000000200010001000000010000000000000000000000000000000000020004000000000001002500000007000000000000000100010001000000000000000000000001000200010000000000000005000000820000000900000032000000acab4c7e585049b5b15ca99da75d8a0d69616430390000000000000001000100"
    messages, rest = agent.capnp_messages(bytes.fromhex(hex_data))
    assert len(messages) == 2, "应解析出 2 条消息 (单段 8B 段表)"
    r1 = agent.capnp_return_result(messages[0])
    assert r1.get("bootstrap") is True, "bootstrap 应答应标记 bootstrap"
    r2 = agent.capnp_return_result(messages[1])
    assert r2.get("ok") is True, "注册应答应成功"
    assert r2.get("location") == "iad09", "location 应为边缘机房码"
    print("✅ capnpReturnResult 实机抓包回归 (bootstrap 跳过 + 注册成功 + location)")


def test_kmode_parsing():
    # env 路径经子进程验证 (类属性在 import 时读取 env)
    script = "import sys; sys.path.insert(0, sys.argv[1]); import agent; print(agent.Config.KMODE, agent.Config.KMODE_QUIC)"
    agent_py_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "py"))
    env_work = tempfile.mkdtemp(prefix="kisama-quic-kmode-")
    try:
        def run(kmode):
            env = dict(os.environ)
            env["KMODE"] = kmode
            out = subprocess.run(
                [sys.executable, "-I", "-c", script, agent_py_dir],
                capture_output=True, text=True, env=env, cwd=env_work, timeout=60,
            )
            assert out.returncode == 0, out.stderr[-500:]
            parts = out.stdout.strip().split()
            return parts[0], parts[1] == "True"

        assert run("2q") == ("2", True), "env KMODE=2q 应归一化"
        assert run("2quic") == ("2", True)
        assert run("2Q") == ("2", True)
        assert run("2") == ("2", False), "显式 2 不带后缀应关闭 QUIC"
        assert run("1q") == ("1", True), "env KMODE=1q 应归一化为 1 并开启 QUIC"
        assert run("1quic") == ("1", True)
        assert run("1Q") == ("1", True), "1q 后缀应大小写不敏感"
        assert run("1") == ("1", False), "显式 1 不带后缀应关闭 QUIC"
        assert run("0q") == ("0q", False), "0q 组合不存在, 原样保留 (消费点等值比较落回 0)"
        assert run("3q") == ("3q", False), "3q 组合不存在, 原样保留"
        assert run("1")[0] == "1"
        assert run("0")[0] == "0"
        print("✅ KMODE env 子进程解析: 1q/2q (及 quic 长形) → 数字+QUIC, 1/0/2 原样, 0q/3q 不归一化")
    finally:
        shutil.rmtree(env_work, ignore_errors=True)


def test_kmode_activation():
    # KMODE=1q/2q 激活接线 (离线, stub 掉网络与 stdin): 启动隧道按 KMODE_QUIC 以 quic= 创建
    # (source=kmode); 数字的交付语义不变 —— 1 写域名文件 + 守护换域名重写文件, 2 静默上报 shz.al
    class _StubManager:
        def __init__(self):
            self.calls = []
            self.on_domain_change = None

        def create_tunnel(self, port, duplicate=False, silent=False, quic=False, source="api", **_):
            self.calls.append({"port": port, "silent": silent, "quic": quic, "source": source})

        def list_tunnels(self):
            return [{"tunnel_domain": "https://kmodeq.trycloudflare.com", "port": 8100}]

    controller = agent.KModeController
    saved = (agent.Config.KMODE, agent.Config.KMODE_QUIC, agent.Config.PORT,
             controller._stdin_loop, controller.write_domain_file, controller.kname_valid, controller.report_shzal)
    written = []
    reported = []
    saved_domain = controller._domain
    done = threading.Event()   # 域名交付 (写文件 / 上报) 完成信号, 由下方 stub 置位
    try:
        controller._stdin_loop = classmethod(lambda cls: None)   # 单测不读 stdin
        # 与真实 write_domain_file 同步跟踪内存域名 (/domain 指令取值), 但不落盘
        controller.write_domain_file = classmethod(
            lambda cls, domain: (setattr(cls, "_domain", domain), written.append(domain), done.set())[1])
        controller.kname_valid = classmethod(lambda cls: True)
        controller.report_shzal = classmethod(
            lambda cls, domain, name=None, key=None: (reported.append(domain), done.set(), True)[2])
        agent.Config.PORT = 8100
        # (KMODE, KMODE_QUIC, 期望 quic 实参, 期望 silent, 域名交付方式)
        cases = [
            ("1", True, True, False, "file"),
            ("1", False, False, False, "file"),
            ("2", True, True, True, "report"),
            ("2", False, False, True, "report"),
        ]
        for kmode, quic, expect_quic, expect_silent, delivery in cases:
            agent.Config.KMODE, agent.Config.KMODE_QUIC = kmode, quic
            written_before, reported_before = len(written), len(reported)
            done = threading.Event()
            stub = _StubManager()
            controller.activate(stub)
            assert done.wait(3), "kmode-tunnel 线程应在 stub 下及时完成域名交付"
            assert stub.calls == [{"port": 8100, "silent": expect_silent, "quic": expect_quic, "source": "kmode"}], \
                "KMODE=%s%s 的 create_tunnel 实参不符: %r" % (kmode, "q" if quic else "", stub.calls)
            domain = "https://kmodeq.trycloudflare.com"
            if delivery == "file":
                assert written[written_before:] == [domain], "KMODE=1 应把域名写入文件"
                assert len(reported) == reported_before, "KMODE=1 不应上报 shz.al"
            else:
                assert reported[reported_before:] == [domain], "KMODE=2 应把域名上报 shz.al"
                assert len(written) == written_before, "KMODE=2 不应写域名文件"
            assert callable(stub.on_domain_change), "守护换域名回调应已接线"
            stub.on_domain_change("https://old.trycloudflare.com", "https://new.trycloudflare.com")
            if delivery == "file":
                assert written[-1] == "https://new.trycloudflare.com", "KMODE=1 换域名应重写域名文件"
                assert controller._domain == "https://new.trycloudflare.com", "/domain 指令应输出最新域名"
            else:
                assert reported[-1] == "https://new.trycloudflare.com", "KMODE=2 换域名应重新上报 shz.al"
        print("✅ KMODE=1/1q/2/2q 激活接线: create_tunnel(quic=...) 实参 + 域名交付与换域名回调语义")
    finally:
        controller._domain = saved_domain
        (agent.Config.KMODE, agent.Config.KMODE_QUIC, agent.Config.PORT,
         controller._stdin_loop, controller.write_domain_file, controller.kname_valid,
         controller.report_shzal) = saved


def test_kmode_activation_pending_registration():
    # 启动注册失败已转入守护 (create_tunnel 返回 tunnel_domain=None): 不写域名文件 / 不上报,
    # 也不能拿 list_tunnels 末条 (可能是别的隧道) 冒充本隧道域名; 域名由守护回调 on_domain_change 交付
    class _PendingManager:
        def __init__(self):
            self.on_domain_change = None

        def create_tunnel(self, port, duplicate=False, silent=False, quic=False, source="api", **_):
            return {"status": "ok", "created": True, "tunnel_domain": None, "created_at": None}

        def list_tunnels(self):
            return [{"tunnel_domain": "https://other.trycloudflare.com", "port": 8101}]

    controller = agent.KModeController
    saved = (agent.Config.KMODE, agent.Config.KMODE_QUIC, agent.Config.PORT,
             controller._stdin_loop, controller.write_domain_file, controller.kname_valid,
             controller.report_shzal, controller.report_domain_change)
    written = []
    reported = []
    try:
        controller._stdin_loop = classmethod(lambda cls: None)   # 单测不读 stdin
        controller.write_domain_file = classmethod(lambda cls, domain: written.append(domain))
        controller.kname_valid = classmethod(lambda cls: True)
        controller.report_shzal = classmethod(lambda cls, domain, name=None, key=None: reported.append(domain) or True)
        controller.report_domain_change = classmethod(lambda cls, domain, name=None, key=None: reported.append(domain))
        agent.Config.PORT = 8101
        # (KMODE, 期望交付方式)
        for kmode, delivery in (("1", "file"), ("2", "report")):
            agent.Config.KMODE, agent.Config.KMODE_QUIC = kmode, False
            written.clear()
            reported.clear()
            stub = _PendingManager()
            controller.activate(stub)
            time.sleep(0.4)   # kmode-tunnel 线程无可等待的交付信号, 留出完成时间
            assert written == [] and reported == [], \
                "KMODE=%s 启动注册失败转入守护后不应立即交付域名 (更不能写入别的隧道域名): %r %r" % (kmode, written, reported)
            assert callable(stub.on_domain_change), "守护回调应已接线"
            stub.on_domain_change(None, "https://late.trycloudflare.com")   # 守护注册成功: 首次域名回调
            if delivery == "file":
                assert written == ["https://late.trycloudflare.com"], "KMODE=1 应由守护回调写入域名文件"
                assert reported == [], "KMODE=1 不应上报 shz.al"
            else:
                assert reported == ["https://late.trycloudflare.com"], "KMODE=2 应由守护回调上报 shz.al"
                assert written == [], "KMODE=2 不应写域名文件"
        print("✅ KMODE 启动注册失败转入守护: 激活侧不交付占位域名, 首次域名经守护回调交付")
    finally:
        (agent.Config.KMODE, agent.Config.KMODE_QUIC, agent.Config.PORT,
         controller._stdin_loop, controller.write_domain_file, controller.kname_valid,
         controller.report_shzal, controller.report_domain_change) = saved


def test_manager_transport():
    manager = agent.ArgoTunnelManager()
    manager._requester = lambda service: ("quic-dom.trycloudflare.com", "tag", bytes(32), bytes(16))
    entry_h2 = manager.create_tunnel(8101, duplicate=True)
    assert entry_h2["transport"] == "h2"
    entry_quic = manager.create_tunnel(8102, duplicate=True, quic=True)
    assert entry_quic["transport"] == "quic"
    tunnels = manager.list_tunnels()
    assert any(t["port"] == 8102 and t["transport"] == "quic" for t in tunnels), "list 应携带 transport 字段"
    assert all("transport" in t for t in tunnels), "list 全部条目应有 transport"
    result = manager.delete_tunnel(8102)
    assert result["tunnels"][0]["transport"] == "quic", "删除响应应携带 transport"
    manager.delete_tunnel(8101)
    print("✅ ArgoTunnelManager entry.transport + list/delete transport 字段")


def test_cert_verify():
    try:
        subprocess.run(["openssl", "version"], capture_output=True, timeout=10)
    except (OSError, subprocess.TimeoutExpired):
        print("⏭️ openssl 不可用, 跳过证书校验对照测试")
        return
    from cryptography import x509
    from cryptography.x509.oid import NameOID

    dir_path = tempfile.mkdtemp(prefix="kisama-quic-cert-")
    try:
        def gen(subj, extra, name):
            args = ["openssl", "req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:P-256",
                    "-keyout", os.path.join(dir_path, name + ".key"), "-out", os.path.join(dir_path, name + ".pem"),
                    "-days", "1", "-nodes", "-subj", subj] + extra
            subprocess.run(args, capture_output=True, check=True, timeout=30)
            with open(os.path.join(dir_path, name + ".pem")) as fh:
                pem = fh.read()
            b64 = "".join(pem.split("-----BEGIN CERTIFICATE-----")[1].split("-----END CERTIFICATE-----")[0].split())
            return base64.b64decode(b64)

        good = gen("/C=US/O=CloudFlare, Inc./OU=CloudFlare Origin SSL ECC CA-3/CN=CloudFlare Origin Certificate",
                   ["-addext", "subjectAltName=DNS:quic.cftunnel.com,DNS:cftunnel.com"], "good")
        bad_san = gen("/C=US/O=CloudFlare, Inc./OU=CloudFlare Origin SSL ECC CA-3/CN=CloudFlare Origin Certificate",
                      ["-addext", "subjectAltName=DNS:other.example.com"], "badsan")
        bad_issuer = gen("/C=US/O=Evil Corp/OU=Not CF/CN=CloudFlare Origin Certificate",
                         ["-addext", "subjectAltName=DNS:quic.cftunnel.com"], "badissuer")
        wildcard = gen("/C=US/O=CloudFlare, Inc./OU=CloudFlare Origin SSL ECC CA-3/CN=CloudFlare Origin Certificate",
                       ["-addext", "subjectAltName=DNS:*.cftunnel.com"], "wild")
        assert agent.verify_edge_quic_certificate(good) is None, "合法边缘证书应通过"
        assert "SAN" in str(agent.verify_edge_quic_certificate(bad_san)), "SAN 不符应拒绝"
        assert "issuer O" in str(agent.verify_edge_quic_certificate(bad_issuer)), "签发者不符应拒绝"
        assert "no edge certificate" in str(agent.verify_edge_quic_certificate(b"")), "空证书应拒绝"
        assert agent.verify_edge_quic_certificate(wildcard) is None, "通配 SAN 应覆盖 quic.cftunnel.com"
        print("✅ verify_edge_quic_certificate 软校验 (issuer/SAN 正反用例)")
    finally:
        shutil.rmtree(dir_path, ignore_errors=True)


def test_retry_rekeys_and_keeps_packet_number():
    # RFC 9001 §5.2: Retry 后 Initial 密钥必须以 Retry 的 SCID (= 新 DCID) 重新派生;
    # RFC 9000 §17.2.5.3: 收到 Retry 后任何包号空间不得归零。
    # 旧实现两者都错 (不重派生 + pn_send[INITIAL]=0): 边缘用 Retry SCID 派生密钥解不开
    # 重发的 Initial, 长期静默丢弃 → 握手超时; 远程干净网络 2027-01-02 抓包取证。
    class _Logger:
        def debug(self, *args):
            pass

    conn = agent.QuicConnection("127.0.0.1", 7844, _Logger())
    conn.keys[agent.QUIC_EPOCH_INITIAL] = agent.quic_initial_keys(conn.peer_cid, True)
    conn.crypto_send[agent.QUIC_EPOCH_INITIAL].append(conn.tls.build_client_hello(), False)
    conn.crypto_send[agent.QUIC_EPOCH_INITIAL].take(4096)
    conn.pn_send[agent.QUIC_EPOCH_INITIAL] = 1
    old_cid = conn.peer_cid
    new_scid = b"" * 20

    conn._handle_retry({"token": b"retry-token", "scid": new_scid})

    assert conn.peer_token == b"retry-token", "应保存 Retry token"
    assert conn.peer_cid == new_scid, "新 DCID 应为 Retry 的 SCID"
    assert conn.pn_send[agent.QUIC_EPOCH_INITIAL] == 1, "Retry 后包号不得归零 (RFC 9000 §17.2.5.3)"
    rekeyed = agent.quic_initial_keys(new_scid, True)
    stale = agent.quic_initial_keys(old_cid, True)
    assert conn.keys[agent.QUIC_EPOCH_INITIAL]["send"].key == rekeyed["send"].key, "Initial 密钥应用新 DCID 重新派生"
    assert conn.keys[agent.QUIC_EPOCH_INITIAL]["send"].key != stale["send"].key, "不得沿用旧 DCID 派生的密钥"
    assert conn.crypto_send[agent.QUIC_EPOCH_INITIAL].pending, "未确认的 ClientHello 应重新进入待发队列 (同一 CH)"
    print("✅ Retry 重派生 Initial 密钥 + 包号不归零")


def main():
    test_varint()
    test_initial_keys()
    test_retry_rekeys_and_keeps_packet_number()
    test_seal_open()
    test_protection()
    test_packet_number()
    test_ack()
    test_transport_params()
    test_offset_buffer()
    test_tls_key_share()
    test_capnp_return_result()
    test_kmode_parsing()
    test_kmode_activation()
    test_kmode_activation_pending_registration()
    test_manager_transport()
    test_cert_verify()
    print("\nALL ARGO QUIC PY TESTS PASSED")


if __name__ == "__main__":
    main()
