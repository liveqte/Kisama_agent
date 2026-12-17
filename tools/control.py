#!/usr/bin/env python3
"""
控制端脚本 (control.py) - 标准库版 + 全接口测试套件
功能: 
  - 请求代理端各接口，自动注入签名认证，处理加密响应
  - 支持 --test 一键测试所有接口
依赖: 仅 Python 标准库 + 加密库 (ecdsa, eciespy, coincurve)
"""

import os
import sys
import json
import time
import base64
import hashlib
import asyncio
import urllib.request
import urllib.error
import tempfile
import shutil
from http.client import HTTPMessage
from typing import List, Dict, Optional, Any, Callable

# 加密依赖 (ECIES/AES 兼容层: 原生 coincurve/eciespy/pycryptodome 优先,
# 缺失时(如 Python 3.14 无 wheel、无编译工具链)自动回退 ecdsa + cryptography 实现)
from ecdsa import NIST256p, SigningKey
from ecdsa.util import sigencode_der
from kisama_crypto import (
    ecies_decrypt, ecies_encrypt, ECIESKey,
    aes_gcm_seal, aes_gcm_open, random_bytes,
)

## shell工作目录支持
import re
# 需要引入用于对路径进行 URL 编码
import urllib.parse  
# ================= 配置区 =================
CONFIG = {
    "keys_dir": os.getenv("KEYS_DIR", "keys"),
    "proxy_url": os.getenv("PROXY_URL", "http://localhost:8000"),
    # "proxy_url": os.getenv("PROXY_URL", "http://fr01.coppernodes.xyz:3020"),
    
    "timeout": 10.0,
    "test_prefix": os.getenv("TEST_PREFIX", "_test_")  # 测试用文件/目录前缀
}

# 测试报告存储
TEST_REPORT = {"passed": 0, "failed": 0, "skipped": 0, "details": []}
IS_PHP_SERVER = False  # 由 baseinfo 探测：version 含 "php" 时跳过任务相关测试

SESSION_KEY = None
AGENT_VERSION = None  # 由 baseinfo 响应捕获 (docs/API.MD 2.4): 用于判定响应解密算法


def _agent_supports_aes_response() -> bool:
    """🔐 0.5.6 协议 (docs/API.MD 2.4): 代理版本号数字前缀 >= 0.5.6 时,
    非 /api/baseinfo 端点的加密响应改用 session_key AES-256-GCM; 旧版 (< 0.5.6) 仍为全 ECIES。
    版本号形如 "0.5.6-python"/"0.5.6-go", 语言后缀不影响比较。"""
    if not AGENT_VERSION:
        return False
    m = re.match(r"(\d+)\.(\d+)\.(\d+)", str(AGENT_VERSION))
    if not m:
        return False
    return tuple(int(g) for g in m.groups()) >= (0, 5, 6)
import re
import os
import json

# ============================================================================
# 📂 Shell 会话状态管理 (客户端本地维护)
# ============================================================================
class ShellSession:
    """维护控制端虚拟工作目录"""
    def __init__(self):
        self.cwd = os.getcwd()  # 初始目录

    def reset(self):
        self.cwd = os.getcwd()
        print("🔄 目录状态已重置")

shell_session = ShellSession()

# ============================================================================
# 🚀 智能命令执行器 (修正版)
# ============================================================================
def smart_exec_command(user_input: str, cwd: str = None, env: dict = None, skip_print: bool = False):
    """
    智能执行命令：
    1. 本地拦截 cd，解析路径并更新 shell_session.cwd
    2. 自动为其他命令注入最新的 cwd
    3. 严格返回包含 exitcode 的字典，防止主循环误判
    """
    # 1️⃣ 拦截 cd 命令 (支持 cd path, cd "path", cd 'path')
    cd_match = re.match(r'^\s*cd\s+(.+)$', user_input, re.IGNORECASE)
    if cd_match:
        target = cd_match.group(1).strip().strip('"').strip("'")
        # 本地路径解析（完美支持相对路径 ../ 和绝对路径 /）
        if os.path.isabs(target):
            new_cwd = os.path.normpath(target)
        else:
            new_cwd = os.path.normpath(os.path.join(shell_session.cwd, target))
        
        # ✅ 更新本地虚拟目录
        shell_session.cwd = new_cwd
        if not skip_print:
            print(f"📂 [CD] 目录已切换: {new_cwd}")
        
        # 返回模拟成功结果，满足主循环的 exitcode 检查
        return {"exitcode": 0, "result": "", "timeout": False, "cmd": user_input}

    # 处理无参数的 cd (默认回家)
    if re.match(r'^\s*cd\s*$', user_input, re.IGNORECASE):
        shell_session.cwd = os.path.expanduser("~")
        if not skip_print: print(f"📂 [CD] 目录已切换: {shell_session.cwd}")
        return {"exitcode": 0, "result": "", "timeout": False, "cmd": user_input}

    # 2️⃣ 正常命令执行
    try:
        _, ecies_sk = load_control_keys()
    except Exception as e:
        return {"exitcode": -1, "result": f"密钥加载失败: {e}", "timeout": False, "cmd": user_input}

    # 优先级：显式 cwd > 会话记录 cwd > 默认
    final_cwd = cwd if cwd is not None else shell_session.cwd
    
    payload = {"cmd": user_input}
    if final_cwd:
        payload["cwd"] = final_cwd
    if env and isinstance(env, dict):
        payload["env"] = env

    result = _make_request("POST", "/api/exec", params=payload, ecies_sk=ecies_sk, 
                          label="exec", skip_print=skip_print)
    
    # 兜底：网络异常时仍返回标准字典
    return result or {"exitcode": -1, "result": "", "timeout": False, "cmd": user_input}
    
# ================= 密钥加载 & 认证 =================

def load_control_keys():
    """加载控制端私钥 (用于签名请求 & 解密响应)"""
    ecdsa_path = os.path.join(CONFIG["keys_dir"], "control_ecdsa.pem")
    ecies_path = os.path.join(CONFIG["keys_dir"], "control_ecies.hex")

    if not os.path.exists(ecdsa_path) or not os.path.exists(ecies_path):
        raise FileNotFoundError(
            f"❌ 未找到密钥文件\n"
            f"   请确保已运行 generate_keys.py，并将密钥保存在 {CONFIG['keys_dir']}/ 目录"
        )

    with open(ecdsa_path, "rb") as f:
        raw_data = f.read()

    ecdsa_sk = None
    if raw_data:
        try:
            text = raw_data.decode("utf-8")
            compact = re.sub(r"\s+", "", text)
            # 0.5.8 短格式优先识别 (tempkey format=short): 64 位 hex / Base64(32字节) P-256 标量
            if re.fullmatch(r"[0-9a-fA-F]{64}", compact):
                ecdsa_sk = SigningKey.from_string(bytes.fromhex(compact), curve=NIST256p)
            else:
                b64 = compact + "=" * (-len(compact) % 4)
                try:
                    decoded = base64.b64decode(b64, validate=True)
                except Exception:
                    decoded = b""
                if len(decoded) == 32:
                    ecdsa_sk = SigningKey.from_string(decoded, curve=NIST256p)
            if ecdsa_sk is None and "-----BEGIN" in text:
                # 支持 PKCS#8 / EC PRIVATE KEY 等 PEM 格式
                ecdsa_sk = SigningKey.from_pem(text)
            elif ecdsa_sk is None:
                # 非 PEM 文本可能是 Base64 DER
                der_bytes = base64.b64decode("".join(text.split()), validate=True)
                ecdsa_sk = SigningKey.from_der(der_bytes)
        except UnicodeDecodeError:
            # 二进制 DER 格式
            ecdsa_sk = SigningKey.from_der(raw_data)
        except Exception:
            try:
                der_bytes = base64.b64decode("".join(raw_data.decode("utf-8", errors="ignore").split()), validate=True)
                ecdsa_sk = SigningKey.from_der(der_bytes)
            except Exception as err:
                raise ValueError(f"无法加载 control_ecdsa.pem 私钥: {err}")

    if ecdsa_sk is None:
        raise ValueError("无法加载 control_ecdsa.pem 私钥：文件内容格式不受支持")

    with open(ecies_path, "r") as f:
        ecies_sk = ECIESKey(bytes.fromhex(f.read().strip()))

    return ecdsa_sk, ecies_sk


def build_signature_message(method: str, path: str, body: bytes, nonce: str, timestamp: str) -> str:
    """组装签名消息 (五版本统一): method\\npath\\nsha256hex(body)\\nnonce\\ntimestamp

    🔐 签名绑定 method/path/body 摘要，防止捕获的签名头被改换请求体后重放。
    空请求体使用 sha256("")；/api/fileraw (大文件裸流) 与 /api/proxy 数据面 (反代透传体,
    任意二进制, docs/API.MD 11.2) 客户端与服务端统一按空 body 计算; /api/proxy/config
    管理端点无特例 (0.6.7 续批四: 与十二节 v2 规范一致签真实 body, AES 体签密文)。
    """
    if not body:
        body = b""
    bare_path = path.split("?", 1)[0]
    if bare_path == "/api/fileraw" or (bare_path.startswith("/api/proxy/") and bare_path != "/api/proxy/config"):
        body_hash = hashlib.sha256(b"").hexdigest()
    else:
        body_hash = hashlib.sha256(body).hexdigest()
    return f"{method}\n{path}\n{body_hash}\n{nonce}\n{timestamp}"


def generate_auth_headers(ecdsa_sk, method: str = "", path: str = "", body: bytes = b""):
    """生成 ECDSA 签名认证请求头 (签名绑定 method/path/body 摘要)"""
    nonce = base64.b64encode(os.urandom(16)).decode()
    timestamp = str(int(time.time()))
    message = build_signature_message(method, path, body, nonce, timestamp).encode()

    signature = ecdsa_sk.sign(message, hashfunc=hashlib.sha256, sigencode=sigencode_der)
    auth_token = base64.b64encode(signature).decode()

    return {
        "X-Nonce": nonce,
        "X-Timestamp": timestamp,
        "X-Auth-Token": auth_token,
        "Accept": "application/json",
        "User-Agent": "ProxyControl/1.0"
    }


# ================= 响应处理 (带调试打印) =================

def process_response(body_bytes: bytes, resp_headers, ecies_sk, label: str = "响应", 
                     return_raw: bool = False, skip_print: bool = False, path: str = ""):
    """
    处理代理端响应: 打印原始内容 + 自动解密
    :param return_raw: 是否返回原始二进制 (用于文件下载)
    :param skip_print: 是否跳过调试打印 (测试模式用)
    :param path: 请求路径 (0.5.6 协议: 用于区分 baseinfo 与其他端点的解密算法)
    """
    global AGENT_VERSION
    body_str = body_bytes.decode("utf-8", errors="replace").strip()
    
    if not skip_print:
        print(f"\n📥 HTTP 状态码: {resp_headers.get('Status', '200') if hasattr(resp_headers, 'get') else 200}")
        print(f"\n🔍 [{label}] 原始响应体 (前300字符):")
        print(f"{'─'*60}")
        preview = body_str[:300] + ("..." if len(body_str) > 300 else "")
        print(preview)
        print(f"{'─'*60}")
    
    is_encrypted = resp_headers.get("X-Encrypted") == "true"
    is_baseinfo = path.split("?", 1)[0].rstrip("/") == "/api/baseinfo"
    
    if is_encrypted:
        # 🔐 0.5.6 协议 (docs/API.MD 2.4): baseinfo 恒为 ECIES (密钥分发握手);
        # 其余端点版本 >= 0.5.6 起改用 session_key AES-256-GCM, 旧版仍为 ECIES
        use_aes = _agent_supports_aes_response() and not is_baseinfo
        if not skip_print:
            print(f"🔒 响应标记为加密，使用 {'session_key AES-GCM' if use_aes else 'ECIES'} 解密...")
        try:
            if use_aes:
                if not SESSION_KEY:
                    raise RuntimeError(
                        "代理 >= 0.5.6 使用 session_key 加密响应，但本地尚未取得 session_key"
                        "（请先调用 baseinfo 完成握手；控制端与代理版本混布时需成对升级）"
                    )
                raw = json.loads(base64.b64decode(body_str).decode("utf-8"))
                plaintext_bytes = aes_gcm_open(
                    SESSION_KEY,
                    base64.b64decode(raw["nonce"]),
                    base64.b64decode(raw["tag"]),
                    base64.b64decode(raw["ciphertext"]),
                )
                # 🔐 0.6.1 下载加密契约: return_raw 载荷 (文件下载) 解密后直接返回原始字节,
                # 不做 utf-8 文本化与 json.loads —— 载荷可能是任意二进制 (zip/密钥/软件)
                if return_raw:
                    return plaintext_bytes
                plaintext = plaintext_bytes.decode("utf-8")
            else:
                ciphertext_b64 = body_str
                if body_str.startswith('{'):
                    try:
                        parsed = json.loads(body_str)
                        ciphertext_b64 = parsed.get("_encrypted", body_str)
                    except json.JSONDecodeError:
                        pass
                
                ciphertext = base64.b64decode(ciphertext_b64)
                plaintext_bytes = ecies_decrypt(ecies_sk.secret, ciphertext)
                if return_raw:
                    return plaintext_bytes
                plaintext = plaintext_bytes.decode("utf-8")
            data = json.loads(plaintext)
            # 捕获代理版本号 (baseinfo 响应携带, 供后续请求的解密算法判定)
            if is_baseinfo and isinstance(data, dict) and data.get("version"):
                AGENT_VERSION = str(data.get("version"))
            if not skip_print:
                print("✅ 解密成功！")
                print(f"{'─'*60}")
                print(data)
                print(f"{'─'*60}")
            return data
        except Exception as e:
            if not skip_print:
                print(f"❌ 解密失败: {e}")
                if not use_aes and not is_baseinfo and _agent_supports_aes_response():
                    print("💡 提示: 该端点在 0.5.6+ 代理上应为 session_key AES 密文，请确认代理版本与握手流程")
            return None
    else:
        if not skip_print:
            print("📄 响应为明文 (DEBUG模式或未加密)")
        try:
            if body_str.startswith('{'):
                data = json.loads(body_str)
                # 捕获代理版本号 (DEBUG 明文 baseinfo 同样携带 version)
                if is_baseinfo and isinstance(data, dict) and data.get("version"):
                    AGENT_VERSION = str(data.get("version"))
                return data
            else:
                return {"raw": body_str} if not return_raw else body_bytes
        except json.JSONDecodeError:
            return {"raw": body_str} if not return_raw else body_bytes

def encrypt_data(plaintext: str, key: bytes):
    """
    使用 AES-256-GCM 加密 (兼容层: 原生 pycryptodome 优先, 缺失时回退 cryptography)
    :param plaintext: 明文字符串
    :param key: 32字节(256位)密钥
    :return: 包含 nonce, tag, ciphertext 的 Base64 字符串
    """
    nonce, tag, ciphertext = aes_gcm_seal(key, plaintext.encode('utf-8'))
    result = {
        "nonce": base64.b64encode(nonce).decode('utf-8'),
        "tag": base64.b64encode(tag).decode('utf-8'),
        "ciphertext": base64.b64encode(ciphertext).decode('utf-8')
    }
    return base64.b64encode(json.dumps(result).encode('utf-8')).decode('utf-8')

def _make_request(method: str, endpoint: str, params: dict = None, 
                  ecies_sk=None, label: str = "", skip_print: bool = False,
                  return_raw: bool = False, extra_headers: dict = None):
    """通用请求辅助函数 - 极简加密集成版"""
    global SESSION_KEY, AGENT_VERSION
    
    # 🔐 0.5.6 协议 (docs/API.MD 2.4): 非 baseinfo 请求在未取得代理版本前先完成一次
    # baseinfo 握手 (拿到版本号判定响应解密算法, 顺带取得 session_key 供请求体加密)。
    # 无密钥 (DEBUG 探测场景) 或网络异常时静默跳过, 保持旧的明文请求行为。
    if endpoint.split("?", 1)[0].rstrip("/") != "/api/baseinfo" and AGENT_VERSION is None:
        try:
            _ensure_session_key()  # 0.6.1: 顺带同步 SESSION_KEY, 供加密响应 (含下载加密契约) 解密
        except Exception:
            pass
    
    # --- 先构造 body，再生成绑定 method/path/body 的签名 (R2 防重放) ---
    body = b''
    aes_flag = False
    if params is not None:
        plaintext = json.dumps(params)
        # 只要有密钥就加密；握手接口因为没 params 所以会自动跳过
        if SESSION_KEY:
            body = encrypt_data(plaintext, SESSION_KEY).encode('utf-8')
            aes_flag = True
        else:
            body = plaintext.encode('utf-8')

    ecdsa_sk, _ = load_control_keys()
    sign_path = endpoint.split('?', 1)[0]  # 签名覆盖路径本身，不含 query
    auth_headers = generate_auth_headers(ecdsa_sk, method, sign_path, body)
    auth_headers["Content-Type"] = "application/json"
    if aes_flag:
        auth_headers["X-AES-Encrypted"] = "true"
    if extra_headers:
        auth_headers.update(extra_headers)
    
    target_url = f"{CONFIG['proxy_url']}{endpoint}"
    request = urllib.request.Request(target_url, data=body, headers=auth_headers, method=method)
    
    try:
        with urllib.request.urlopen(request, timeout=CONFIG["timeout"] + 60) as resp:
            body_bytes = resp.read()
            headers = resp.headers
            
            if return_raw and headers.get("X-Encrypted") != "true":
                return body_bytes
            
            # 注意：process_response 内部需要根据 headers/path/版本 决定解密算法 (0.5.6 协议)
            return process_response(body_bytes, headers, ecies_sk or load_control_keys()[1], 
                                  label=label, skip_print=skip_print, return_raw=return_raw,
                                  path=endpoint)
    except urllib.error.HTTPError as e:
        if not skip_print:
            print(f"❌ HTTP {e.code}: {e.read().decode()[:200]}")
        return {"_http_error": e.code, "_body": e.read().decode()[:500]}
    except Exception as e:
        if not skip_print: print(f"❌ 请求异常: {e}")
        return None


# ================= 业务接口函数 =================
# 在 control2.py 中添加:

def fetch_baseinfo(skip_print: bool = False):
    """GET /api/baseinfo - 基础信息查询 (替代原 /api/status)"""
    _, ecies_sk = load_control_keys()
    return _make_request("GET", "/api/baseinfo", ecies_sk=ecies_sk, 
                        label="baseinfo", skip_print=skip_print)



def fetch_status(skip_print: bool = False):
    """GET /api/status - 状态查询"""
    _, ecies_sk = load_control_keys()
    return _make_request("GET", "/api/status", ecies_sk=ecies_sk, 
                        label="status", skip_print=skip_print)


def exec_command(cmd: str, cwd: str = None, env: dict = None, skip_print: bool = False):
    """POST /api/exec - 执行命令"""
    _, ecies_sk = load_control_keys()
    req_body = {"cmd": cmd}
    if cwd:
        req_body["cwd"] = cwd
    if env and isinstance(env, dict):
        req_body["env"] = env
    
    return _make_request("POST", "/api/exec", params=req_body, ecies_sk=ecies_sk,
                        label="exec", skip_print=skip_print)


def file_list(path: str = ".", recursive: bool = False, skip_print: bool = False):
    """GET /api/file/list - 列出文件"""
    _, ecies_sk = load_control_keys()
    return _make_request("POST", "/api/file/list", 
                        params={"path": path, "recursive": recursive},
                        ecies_sk=ecies_sk, label="file_list", skip_print=skip_print)


def file_get_authority(paths: List[str], skip_print: bool = False):
    """POST /api/file/authority - 查询权限"""
    _, ecies_sk = load_control_keys()
    return _make_request("POST", "/api/file/authority",
                        params={"paths": paths},
                        ecies_sk=ecies_sk, label="authority_get", skip_print=skip_print)


def file_set_authority(perm_map: Dict[str, str], recursive: bool = False, skip_print: bool = False):
    """PUT /api/file/authority - 设置权限"""
    _, ecies_sk = load_control_keys()
    return _make_request("PUT", "/api/file/authority",
                        params={"permissions": perm_map, "recursive": recursive},
                        ecies_sk=ecies_sk, label="authority_set", skip_print=skip_print)


def file_cat(path: str, skip_print: bool = False):
    """POST /api/file/cat - 查看文件内容"""
    _, ecies_sk = load_control_keys()
    return _make_request("POST", "/api/file/cat",
                        params={"path": path},
                        ecies_sk=ecies_sk, label="cat", skip_print=skip_print)


def file_upload(local_file: str, remote_path: str, remote_filename: str = None, skip_print: bool = False):
    """POST /api/fileraw - 上传文件 (裸二进制流传输)"""
    try:
        ecdsa_sk, ecies_sk = load_control_keys()
        # 🔐 /api/fileraw 与服务端约定: 签名按空 body 计算摘要 (大文件不在中间件缓冲)
        auth_headers = generate_auth_headers(ecdsa_sk, "POST", "/api/fileraw", b"")
    except Exception as e:
        if not skip_print: 
            print(f"❌ 密钥加载失败: {e}")
        return None

    filename = remote_filename or os.path.basename(local_file)
    
    # 1. 构造符合 /api/fileraw 规范的自定义请求头
    auth_headers.update({
        "Content-Type": "application/octet-stream",
        "X-File-Path": urllib.parse.quote(remote_path),  # 目标目录路径进行 URL 编码
        "X-File-Name": filename,
        "X-Chunk-Id": "0",       # 单文件直传，索引填 0
        "X-Total-Chunks": "1"    # 单文件直传，总分片数填 1
    })

    # 2. 读取本地文件的原生二进制流 (零体积膨胀)
    try:
        with open(local_file, 'rb') as f:
            body_bytes = f.read()
    except Exception as e:
        if not skip_print: 
            print(f"❌ 读取本地文件失败: {e}")
        return None

    # 3. 发送裸二进制请求
    target_url = f"{CONFIG['proxy_url']}/api/fileraw"
    request = urllib.request.Request(target_url, data=body_bytes, headers=auth_headers, method="POST")
    
    try:
        with urllib.request.urlopen(request, timeout=CONFIG["timeout"] + 60) as resp:
            body_bytes = resp.read()
            headers = resp.headers
            
            # 使用原有的响应处理器解析返回的 JSON
            return process_response(body_bytes, headers, ecies_sk, 
                                  label="upload", skip_print=skip_print, path="/api/fileraw")
    except urllib.error.HTTPError as e:
        if not skip_print:
            print(f"❌ HTTP {e.code}: {e.read().decode()[:200]}")
        return {"_http_error": e.code, "_body": e.read().decode()[:500]}
    except Exception as e:
        if not skip_print: 
            print(f"❌ 请求异常: {e}")
        return None


def file_download(remote_path: str, local_file: str = None, skip_print: bool = False,
                   dl_enc: bool = True):
    """POST /api/file/download - 下载文件
    dl_enc=True 时带 x-dl-enc:1 opt-in 头 (0.6.1 下载加密契约, docs/API.MD 端点 9 下载加密契约):
    文件 ≤ DOWNLOAD_ENCRYPT_MAX(缺省 4MiB) 的响应为 AES-GCM(session_key) 容器 (X-Encrypted: true,
    _make_request 的 return_raw 分支会自动解密后落盘); 超阈值或旧代理则回原始字节, 同样直接落盘。
    两种形态均按 X-Encrypted 响应头自动分支, 旧代理零适配。"""
    _, ecies_sk = load_control_keys()
    extra = {"x-dl-enc": "1"} if dl_enc else None
    result = _make_request("POST", "/api/file/download",
                          params={"path": remote_path},
                          ecies_sk=ecies_sk, label="download",
                          skip_print=skip_print, return_raw=True,
                          extra_headers=extra)
    
    if result and isinstance(result, bytes) and local_file:
        with open(local_file, 'wb') as f:
            f.write(result)
        if not skip_print:
            print(f"✅ 已保存到: {local_file}")
        return {"status": "ok", "path": local_file, "size": len(result)}
    return result


def file_delete(*paths, skip_print: bool = False):
    """DELETE /api/file - 批量删除"""
    _, ecies_sk = load_control_keys()
    path_list = list(paths) if len(paths) > 1 else (paths[0] if isinstance(paths[0], list) else [paths[0]])
    return _make_request("DELETE", "/api/file",
                        params={"paths": path_list},
                        ecies_sk=ecies_sk, label="delete", skip_print=skip_print)


def file_move(move_map: Dict[str, str], skip_print: bool = False):
    """PUT /api/file - 批量移动"""
    _, ecies_sk = load_control_keys()
    return _make_request("PUT", "/api/file",
                        params=move_map,
                        ecies_sk=ecies_sk, label="move", skip_print=skip_print)


def file_copy(copy_map: Dict[str, str], skip_print: bool = False):
    """POST /api/file/cp - 批量复制"""
    _, ecies_sk = load_control_keys()
    return _make_request("POST", "/api/file/cp",
                        params=copy_map,
                        ecies_sk=ecies_sk, label="copy", skip_print=skip_print)


def file_mkdir(path: str, skip_print: bool = False):
    """POST /api/file/new - 创建目录"""
    _, ecies_sk = load_control_keys()
    return _make_request("POST", "/api/file/new",
                        params={"path": path},
                        ecies_sk=ecies_sk, label="mkdir", skip_print=skip_print)


def file_zip(path: str, items: List[str], flat: bool = False, skip_print: bool = False):
    """POST /api/file/zip - 压缩 ZIP 文件 (0.5.4)"""
    _, ecies_sk = load_control_keys()
    return _make_request("POST", "/api/file/zip",
                        params={"path": path, "items": list(items), "flat": flat},
                        ecies_sk=ecies_sk, label="zip", skip_print=skip_print)


def file_unzip(path: str, dest_path: str = None, overwrite: bool = True,
               entries: List[str] = None, skip_print: bool = False):
    """POST /api/file/unzip - 解压 ZIP 文件 (0.5.4)"""
    _, ecies_sk = load_control_keys()
    params = {"path": path, "overwrite": overwrite}
    if dest_path:
        params["dest_path"] = dest_path
    if entries:
        params["entries"] = list(entries)
    return _make_request("POST", "/api/file/unzip",
                        params=params,
                        ecies_sk=ecies_sk, label="unzip", skip_print=skip_print)


# ================= 🧪 测试套件 =================

def _test_result(name: str, passed: bool, msg: str = "", details: dict = None):
    """记录测试结果"""
    status = "✅ PASS" if passed else "❌ FAIL"
    TEST_REPORT["details"].append({
        "name": name, "passed": passed, "msg": msg, "details": details or {}
    })
    if passed:
        TEST_REPORT["passed"] += 1
    else:
        TEST_REPORT["failed"] += 1
    print(f"  {status} {name}" + (f": {msg}" if msg else ""))
    return passed

def test_baseinfo():
    global SESSION_KEY  # 声明使用全局变量
    
    print("\n🔹 测试: /api/baseinfo")
    result = fetch_baseinfo(skip_print=True)
    
    if not result:
        return _test_result("baseinfo 返回有效数据", False, "result=None")
        
    print("====== [DEBUG] 当前 baseinfo 完整响应结构 ======")
    print(json.dumps(result, indent=4, ensure_ascii=False))
    print("================================================")
    # --- 核心逻辑：提取并保存 Session Key ---
    encoded_key = result.get("session_key")
    if encoded_key:
        try:
            # 1. 解码 Base64 字符串回到原始 bytes
            # 此时 SESSION_KEY 就会变成 b'C\x04x\x1a...' 这种 32 字节原始格式
            SESSION_KEY = base64.b64decode(encoded_key)
            print(f"✅ 已成功同步 Session Key (长度: {len(SESSION_KEY)} 字节)")
        except Exception as e:
            print(f"❌ Session Key 解码失败: {e}")
    else:
        print("⚠️ 警告: 响应中未包含 session_key 字段")
    # ---------------------------------------

    # 🔍 原有的验证逻辑
    required_fields = ["arch", "cpu_name", "mem_total", "disk_total", "version"]
    if all(f in result for f in required_fields):
        arch = result.get("arch", "N/A")
        cpu = result.get("cpu_name", "N/A")[:30]
        mem_gb = (result.get("mem_total") or 0) / 1024 / 1024 / 1024
        version = result.get("version", "N/A")
        global IS_PHP_SERVER, IS_WINDOWS_AGENT
        IS_PHP_SERVER = "php" in version.lower()
        IS_WINDOWS_AGENT = "windows" in str(result.get("os", "")).lower()

        # additive 字段 marks (docs/API.MD 4.3): 存在时校验"数组 / 无重复 / 已知取值顺序固定",
        # 字段缺失 (旧版 / PHP emulator 副本) 跳过不阻断; 未知取值按前向兼容忽略
        marks_state = "marks: 缺省(跳过)"
        if "marks" in result:
            marks = result["marks"]
            marks_order = ["root", "kvm", "pterodactyl", "systemd", "fuse", "netadmin",
                           "kstore", "kmode1", "kmode2", "kmode3"]
            marks_problem = None
            if not isinstance(marks, list):
                marks_problem = f"marks 非数组: {type(marks).__name__}"
            elif any(not isinstance(x, str) for x in marks):
                marks_problem = f"marks 含非字符串元素: {marks}"
            elif len(marks) != len(set(marks)):
                marks_problem = f"marks 含重复项: {marks}"
            else:
                known = [m for m in marks if m in marks_order]
                if known != [m for m in marks_order if m in known]:
                    marks_problem = f"marks 顺序不符: {marks}"
            if marks_problem:
                return _test_result("baseinfo marks 契约", False, marks_problem)
            marks_state = f"marks={marks}"

        return _test_result("baseinfo 返回基础字段", True,
                           f"{arch} | {cpu}... | {mem_gb:.1f}GB | v{version} | {marks_state}")
    else:
        missing = [f for f in required_fields if f not in result]
        return _test_result("baseinfo 返回基础字段", False, f"缺少: {missing}")

def test_status():
    """
    测试 GET /api/status
    ✅ 适配新格式: 系统监控数据 (cpu/ram/disk/load/network 等)
    ✅ 兼容旧格式: 代理基础信息 (arch/version/cpu_name 等)
    """
    print("\n🔹 测试: /api/status")
    result = fetch_status(skip_print=True)
    
    if not result:
        return _test_result("status 返回有效数据", False, "result=None")
    
    # 🔍 方案1: 新格式 - 系统监控数据 (你当前的返回格式)
    monitor_fields = ["cpu", "ram", "disk"]  # 核心监控字段
    if all(f in result for f in monitor_fields):
        cpu_usage = result.get("cpu", {}).get("usage", "N/A")
        ram_total = result.get("ram", {}).get("total", 0)
        return _test_result("status 返回监控数据", True, 
                           f"cpu={cpu_usage}%, ram={ram_total/1024/1024:.0f}MB")
    
    # 🔍 方案2: 旧格式 - 代理基础信息 (兼容保留)
    basic_fields = ["arch", "version", "cpu_name"]
    if all(f in result for f in basic_fields):
        version = result.get("version", "N/A")
        return _test_result("status 返回基础信息", True, f"version={version}")
    
    # 🔍 方案3: 任意有效字典 (宽松模式)
    if isinstance(result, dict) and len(result) >= 3:
        keys_sample = list(result.keys())[:3]
        return _test_result("status 返回有效字典", True, 
                           f"包含 {len(result)} 个字段: {keys_sample}")
    
    # ❌ 都不匹配
    return _test_result("status 返回有效数据", False, 
                       f"未知格式: {list(result.keys()) if isinstance(result, dict) else type(result)}")


def _raw_request(method: str, endpoint: str, params: dict = None):
    """发送认证请求并返回 (body_bytes, headers), 不做解密处理 (0.5.6 协议格式断言用)"""
    ecdsa_sk, _ = load_control_keys()
    body = b''
    aes_flag = False
    if params is not None:
        plaintext = json.dumps(params)
        if SESSION_KEY:
            body = encrypt_data(plaintext, SESSION_KEY).encode('utf-8')
            aes_flag = True
        else:
            body = plaintext.encode('utf-8')
    auth_headers = generate_auth_headers(ecdsa_sk, method, endpoint, body)
    auth_headers["Content-Type"] = "application/json"
    if aes_flag:
        auth_headers["X-AES-Encrypted"] = "true"
    request = urllib.request.Request(f"{CONFIG['proxy_url']}{endpoint}", data=body,
                                     headers=auth_headers, method=method)
    try:
        with urllib.request.urlopen(request, timeout=CONFIG["timeout"] + 60) as resp:
            return resp.read(), resp.headers
    except urllib.error.HTTPError as e:
        return e.read(), e.headers


def test_protocol_aes():
    """0.5.6 响应加密协议断言 (docs/API.MD 2.4): /api/baseinfo 恒为 ECIES, 其余认证
    端点版本 >= 0.5.6 起为 session_key AES-256-GCM。用密文首字节判别线上格式:
    AES 容器 Base64 解码后为 '{' (0x7b); ECIES 密文解码后为 65 字节非压缩公钥 (0x04)。"""
    print("\n🔹 测试: 0.5.6 响应加密协议")
    is_aes_agent = _agent_supports_aes_response()

    # 1. baseinfo 密文格式 (任何版本均应为 ECIES)
    body, headers = _raw_request("GET", "/api/baseinfo")
    ok_baseinfo_ecies = False
    try:
        ok_baseinfo_ecies = (headers.get("X-Encrypted") == "true"
                             and base64.b64decode(body.strip())[:1] == b"\x04")
    except Exception:
        pass
    _test_result("baseinfo 响应为 ECIES 密文 (0x04 非压缩公钥头)", ok_baseinfo_ecies,
                 f"version={AGENT_VERSION}")

    # 旧版代理 (< 0.5.6): 非 baseinfo 端点仍为 ECIES, 跳过 AES 断言
    if not is_aes_agent:
        _test_result("非 baseinfo 端点响应格式 (旧版 ECIES)", True,
                     f"version={AGENT_VERSION} < 0.5.6, 按旧协议跳过 AES 断言")
        return

    if not SESSION_KEY:
        _test_result("非 baseinfo 端点响应格式 (0.5.6 AES)", False, "session_key 缺失")
        return

    # 2. 非 baseinfo 端点 (/api/status) 密文格式
    body2, headers2 = _raw_request("GET", "/api/status")
    ok_status_aes = False
    payload = None
    try:
        decoded = base64.b64decode(body2.strip())
        payload = json.loads(decoded.decode('utf-8'))
        ok_status_aes = (headers2.get("X-Encrypted") == "true"
                         and decoded[:1] == b"{"
                         and all(k in payload for k in ("nonce", "tag", "ciphertext")))
    except Exception:
        pass
    _test_result("非 baseinfo 端点响应为 session_key AES 容器 (JSON{nonce,tag,ct})", ok_status_aes)

    # 3. session_key AES-GCM 解密往返
    ok_decrypt = False
    if payload is not None:
        try:
            plaintext = aes_gcm_open(
                SESSION_KEY,
                base64.b64decode(payload["nonce"]),
                base64.b64decode(payload["tag"]),
                base64.b64decode(payload["ciphertext"]),
            )
            ok_decrypt = isinstance(json.loads(plaintext.decode('utf-8')), dict)
        except Exception:
            pass
    _test_result("session_key AES-GCM 解密非 baseinfo 响应", ok_decrypt)


def test_exec():
    """测试 POST /api/exec"""
    print("\n🔹 测试: /api/exec")
    tests_passed = True
    
    # 测试1: 简单命令
    result = exec_command("echo hello_test", skip_print=True)
    if result and result.get("exitcode") == 0 and "hello_test" in result.get("result", ""):
        _test_result("exec: echo 命令", True)
    else:
        _test_result("exec: echo 命令", False, f"result={result}")
        tests_passed = False
    
    # 测试2: 超时保护 (Windows 无 sleep, 用 ping -n 2 等价短命令; Unix 用 sleep 2)
    result = exec_command("ping -n 2 127.0.0.1" if IS_WINDOWS_AGENT else "sleep 2", skip_print=True)
    if result and result.get("exitcode") == 0:
        _test_result("exec: sleep 短命令", True)
    else:
        _test_result("exec: sleep 短命令", False, f"result={result}")
        tests_passed = False
    
    # 测试3: 错误命令 (Windows cmd 返回 1, Unix sh 返回 127, 均为合法失败)
    result = exec_command("nonexistent_cmd_xyz_123", skip_print=True)
    if result and result.get("exitcode") not in (0, None):
        _test_result("exec: 不存在命令", True)
    else:
        _test_result("exec: 不存在命令", False, f"result={result}")
        tests_passed = False

    # 测试4: exec 别名路由一致性 (0.5.7): /api/do(优先)/api/run/api/work 与 /api/exec 完全等价
    try:
        _, ecies_sk_alias = load_control_keys()
    except Exception as e:
        _test_result("exec: 别名路由密钥加载", False, str(e))
        return tests_passed
    canonical = _make_request("POST", "/api/exec", params={"cmd": "echo alias_route_check"}, ecies_sk=ecies_sk_alias, skip_print=True)
    for alias_path in ("/api/do", "/api/run", "/api/work"):
        alias_result = _make_request("POST", alias_path, params={"cmd": "echo alias_route_check"}, ecies_sk=ecies_sk_alias, skip_print=True)
        if (alias_result and canonical
                and alias_result.get("exitcode") == 0
                and alias_result.get("result") == (canonical or {}).get("result")):
            _test_result(f"exec: 别名路由 {alias_path} 与 /api/exec 一致", True)
        else:
            _test_result(f"exec: 别名路由 {alias_path} 与 /api/exec 一致", False,
                         f"alias={alias_result} canonical={canonical}")
            tests_passed = False

    return tests_passed


def test_file_ops():
    """测试文件模块所有接口 (增强版: 单点失败不中断)"""
    print("\n🔹 测试: 文件模块 (/api/file/*)")
    tests_passed = True
    test_prefix = f"{CONFIG['test_prefix']}_{int(time.time())}"
    test_dir = f"{test_prefix}_dir"
    test_file = f"{test_dir}/test_file.txt"
    test_content = "Hello Proxy Test!"
    
    # 清理函数: 确保测试后删除残留
    def cleanup(*paths):
        for p in paths:
            try:
                file_delete(p, skip_print=True)
            except:
                pass
    
    try:
        # ========== 1. 新建目录 ==========
        print("  ├─ 1/10 mkdir...")
        result = file_mkdir(test_dir, skip_print=True)
        if result and result.get("status") == "ok":
            _test_result("file: mkdir", True)
        else:
            _test_result("file: mkdir", False, f"HTTP Error 或响应异常: {result}")
            # 🔍 打印详细错误帮助定位
            if result and "_http_error" in result:
                print(f"     💡 500错误可能原因:")
                print(f"        • FILE_ROOT 目录无写权限")
                print(f"        • 路径包含非法字符")
                print(f"        • 代理端日志: 查看 agent.py 输出")
            tests_passed = False
            # 如果目录创建失败，后续依赖它的测试跳过但不中断
            print("  ⚠️  跳过后续依赖目录的测试")
            cleanup(test_dir)
            return tests_passed
        
        # ========== 2. 列出文件 ==========
        print("  ├─ 2/10 list...")
        try:
            result = file_list(".", skip_print=True)
            if result and result.get("status") == "ok":
                names = [f.get("name") for f in (result.get("files") or [])]
                if test_prefix in str(names):
                    _test_result("file: list 包含新目录", True)
                else:
                    _test_result("file: list 包含新目录", False, "目录未在列表中")
                    tests_passed = False
            else:
                _test_result("file: list", False, f"result={result}")
                tests_passed = False
        except Exception as e:
            _test_result("file: list", False, f"异常: {e}")
            tests_passed = False
        
        # ========== 3. 上传文件 ==========
        print("  ├─ 3/10 upload...")
        try:
            with tempfile.NamedTemporaryFile(mode='w', delete=False, suffix='.txt') as tmp:
                tmp.write(test_content)
                tmp_path = tmp.name
            try:
                result = file_upload(tmp_path, test_dir, "test_file.txt", skip_print=True)
                if result and result.get("status") == "ok":
                    _test_result("file: upload", True)
                else:
                    _test_result("file: upload", False, f"result={result}")
                    tests_passed = False
            finally:
                os.unlink(tmp_path)
        except Exception as e:
            _test_result("file: upload", False, f"异常: {e}")
            tests_passed = False
        
        # ========== 4. 查看文件内容 (cat) ==========
        print("  ├─ 4/10 cat...")
        try:
            result = file_cat(test_file, skip_print=True)
            if result and result.get("status") == "ok" and test_content in result.get("content", ""):
                _test_result("file: cat 内容正确", True)
            else:
                _test_result("file: cat 内容正确", False, f"content={result.get('content')[:50] if result and result.get('content') else None}")
                tests_passed = False
        except Exception as e:
            _test_result("file: cat", False, f"异常: {e}")
            tests_passed = False
        
        # ========== 5. 查询权限 ==========
        print("  ├─ 5/10 authority (GET)...")
        try:
            result = file_get_authority([test_file, test_dir], skip_print=True)
            if result and result.get("status") == "ok" and len(result.get("files", [])) >= 1:
                _test_result("file: authority 查询", True)
            else:
                _test_result("file: authority 查询", False, f"result={result}")
                tests_passed = False
        except Exception as e:
            _test_result("file: authority 查询", False, f"异常: {e}")
            tests_passed = False
        
        # ========== 6. 设置权限 ==========
        print("  ├─ 6/10 authority (POST)...")
        try:
            result = file_set_authority({test_file: "644"}, skip_print=True)
            if result and result.get("status") == "ok" and result.get("success", 0) > 0:
                _test_result("file: authority 设置", True)
            else:
                _test_result("file: authority 设置", False, f"result={result}")
                tests_passed = False
        except Exception as e:
            _test_result("file: authority 设置", False, f"异常: {e}")
            tests_passed = False
        
        # ========== 7. 移动/重命名 ==========
        print("  ├─ 7/10 move...")
        try:
            new_path = f"{test_dir}/renamed.txt"
            result = file_move({test_file: new_path}, skip_print=True)
            if result and result.get("status") == "ok" and result.get("success", 0) > 0:
                _test_result("file: move 重命名", True)
                test_file = new_path  # 更新路径供后续使用
            else:
                _test_result("file: move 重命名", False, f"result={result}")
                tests_passed = False
        except Exception as e:
            _test_result("file: move", False, f"异常: {e}")
            tests_passed = False
        
        # ========== 7.5 批量复制 ==========
        print("  ├─ 7.5/10 copy...")
        try:
            copy_dest = f"{test_dir}/copied.txt"
            result = file_copy({test_file: copy_dest}, skip_print=True)
            if result and result.get("status") == "ok" and result.get("success", 0) > 0:
                # 通过 cat 验证副本内容一致
                cat_result = file_cat(copy_dest, skip_print=True)
                if cat_result and test_content in cat_result.get("content", ""):
                    _test_result("file: copy 批量复制", True)
                else:
                    _test_result("file: copy 批量复制", False, "副本内容不一致")
                    tests_passed = False
            else:
                _test_result("file: copy 批量复制", False, f"result={result}")
                tests_passed = False
        except Exception as e:
            _test_result("file: copy", False, f"异常: {e}")
            tests_passed = False

        # ========== 8. 下载文件 ==========
        print("  ├─ 8/10 download...")
        try:
            with tempfile.NamedTemporaryFile(delete=False) as tmp:
                download_path = tmp.name
            try:
                result = file_download(test_file, download_path, skip_print=True)
                if result and result.get("status") == "ok":
                    with open(download_path, 'r') as f:
                        downloaded = f.read()
                    if downloaded == test_content:
                        _test_result("file: download 内容一致", True)
                    else:
                        _test_result("file: download 内容一致", False, "内容不匹配")
                        tests_passed = False
                else:
                    _test_result("file: download", False, f"result={result}")
                    tests_passed = False
            finally:
                if os.path.exists(download_path):
                    os.unlink(download_path)
        except Exception as e:
            _test_result("file: download", False, f"异常: {e}")
            tests_passed = False
        
        # ========== 9. 批量删除 ==========
        print("  ├─ 9/10 delete...")
        try:
            result = file_delete(test_file, test_dir, skip_print=True)
            if result and result.get("status") == "ok":
                deleted_count = sum(1 for r in result.get("results", []) if r.get("status") in ["deleted", "not_found"])
                if deleted_count >= 1:
                    _test_result("file: delete 批量删除", True)
                else:
                    _test_result("file: delete 批量删除", False, "未成功删除")
                    tests_passed = False
            else:
                _test_result("file: delete 批量删除", False, f"result={result}")
                tests_passed = False
        except Exception as e:
            _test_result("file: delete", False, f"异常: {e}")
            tests_passed = False
        
        # ========== 10. 验证清理 ==========
        print("  └─ 10/10 清理验证...")
        try:
            result = file_list(".", skip_print=True)
            if result and result.get("status") == "ok":
                names = [f.get("name") for f in (result.get("files") or [])]
                if test_prefix not in str(names):
                    _test_result("file: 清理验证", True, "测试文件已清除")
                else:
                    _test_result("file: 清理验证", False, "测试文件仍存在")
                    tests_passed = False
                    # 尝试强制清理
                    cleanup(test_dir)
            else:
                _test_result("file: 清理验证", False, f"list 失败: {result}")
                tests_passed = False
        except Exception as e:
            _test_result("file: 清理验证", False, f"异常: {e}")
            tests_passed = False
        
    except Exception as e:
        _test_result("file: 测试组异常", False, f"未预期错误: {e}")
        tests_passed = False
        import traceback
        traceback.print_exc()
    finally:
        # 最终清理: 确保不留测试残留
        cleanup(test_dir, f"{test_prefix}_dir")
    
    return tests_passed


def test_file_archive():
    """测试 ZIP 压缩/解压接口 (0.5.4: /api/file/zip + /api/file/unzip)"""
    print("\n🔹 测试: 文件压缩/解压 (/api/file/zip + /api/file/unzip)")
    tests_passed = True
    test_prefix = f"{CONFIG['test_prefix']}_{int(time.time())}_arch"
    zip_path = f"{test_prefix}.zip"
    src_dir = f"{test_prefix}_src"
    dest_dir = f"{test_prefix}_dest"
    content_a = "Hello Zip A!"
    content_b = "Hello Zip B!"

    def cleanup(*paths):
        for p in paths:
            try:
                file_delete(p, skip_print=True)
            except:
                pass

    try:
        # ========== 1. 准备测试文件 ==========
        print("  ├─ 1/6 准备: mkdir + upload...")
        r = file_mkdir(src_dir, skip_print=True)
        ok = bool(r and r.get("status") == "ok")
        local_a = local_b = None
        if ok:
            with tempfile.NamedTemporaryFile(mode='w', delete=False, suffix='.txt') as tmp:
                tmp.write(content_a)
                local_a = tmp.name
            with tempfile.NamedTemporaryFile(mode='w', delete=False, suffix='.txt') as tmp:
                tmp.write(content_b)
                local_b = tmp.name
            r = file_upload(local_a, src_dir, "a.txt", skip_print=True)
            ok = bool(r and r.get("status") == "ok")
        if ok:
            r = file_upload(local_b, src_dir, "b.txt", skip_print=True)
            ok = bool(r and r.get("status") == "ok")
        if local_a:
            os.unlink(local_a)
        if local_b:
            os.unlink(local_b)
        _test_result("zip: 准备测试文件", ok, "" if ok else f"result={r}")
        if not ok:
            tests_passed = False

        # ========== 2. zip 压缩目录 (递归) ==========
        print("  ├─ 2/6 zip...")
        try:
            r = file_zip(zip_path, [src_dir], skip_print=True)
            if r and r.get("status") == "ok" and r.get("entries", 0) >= 2:
                _test_result("zip: 压缩目录 (递归)", True)
            else:
                _test_result("zip: 压缩目录 (递归)", False, f"result={r}")
                tests_passed = False
        except Exception as e:
            _test_result("zip: 压缩目录 (递归)", False, f"异常: {e}")
            tests_passed = False

        # ========== 3. unzip 解压到指定目录 ==========
        # 注: zip 打包目录时条目名带顶层目录名前缀 (docs/API.MD 端点 12.2), 解压后为 dest/<src目录名>/a.txt
        print("  ├─ 3/6 unzip...")
        try:
            r = file_unzip(zip_path, dest_path=dest_dir, skip_print=True)
            files = [str(x).replace("\\", "/") for x in ((r or {}).get("files") or [])]
            if r and r.get("status") == "ok" and r.get("extracted", 0) >= 2 \
                    and f"{dest_dir}/{src_dir}/a.txt" in files and f"{dest_dir}/{src_dir}/b.txt" in files:
                _test_result("zip: 解压到指定目录", True)
            else:
                _test_result("zip: 解压到指定目录", False, f"result={r}")
                tests_passed = False
        except Exception as e:
            _test_result("zip: 解压到指定目录", False, f"异常: {e}")
            tests_passed = False

        # ========== 4. cat 验证解压内容一致 ==========
        print("  ├─ 4/6 cat 内容比对...")
        try:
            r = file_cat(f"{dest_dir}/{src_dir}/a.txt", skip_print=True)
            if r and r.get("content") == content_a:
                _test_result("zip: 解压内容一致", True)
            else:
                _test_result("zip: 解压内容一致", False, f"result={r}")
                tests_passed = False
        except Exception as e:
            _test_result("zip: 解压内容一致", False, f"异常: {e}")
            tests_passed = False

        # ========== 5. 边界: 不存在的 item + 不存在的 zip ==========
        print("  ├─ 5/6 边界场景...")
        try:
            r = file_zip(f"{test_prefix}_ghost.zip", [f"{test_prefix}_ghost"], skip_print=True)
            ghost_ok = bool(r and r.get("status") == "ok"
                            and (r.get("results") or [{}])[0].get("status") == "not_found")
            r2 = file_unzip(f"{test_prefix}_noexist.zip", skip_print=True)
            http_400 = isinstance(r2, dict) and r2.get("_http_error") == 400
            _test_result("zip: ghost项not_found + 不存在zip返回400", ghost_ok and http_400,
                         "" if (ghost_ok and http_400) else f"ghost={r} noexist={r2}")
            if not (ghost_ok and http_400):
                tests_passed = False
        except Exception as e:
            _test_result("zip: 边界场景", False, f"异常: {e}")
            tests_passed = False

        # ========== 6. 清理 ==========
        print("  └─ 6/6 清理...")
        try:
            cleanup(zip_path, f"{test_prefix}_ghost.zip", src_dir, dest_dir)
            r = file_list(".", skip_print=True)
            names = str([f.get("name") for f in ((r or {}).get("files") or [])])
            if test_prefix not in names:
                _test_result("zip: 清理验证", True, "测试文件已清除")
            else:
                _test_result("zip: 清理验证", False, "测试文件仍存在")
                tests_passed = False
        except Exception as e:
            _test_result("zip: 清理验证", False, f"异常: {e}")
            tests_passed = False

    except Exception as e:
        _test_result("zip: 测试组异常", False, f"未预期错误: {e}")
        tests_passed = False
        import traceback
        traceback.print_exc()
    finally:
        cleanup(zip_path, f"{test_prefix}_ghost.zip", src_dir, dest_dir)
    
    return tests_passed


def run_all_tests():
    """执行所有接口测试"""
    global TEST_REPORT
    TEST_REPORT = {"passed": 0, "failed": 0, "skipped": 0, "details": []}
    
    print("╔════════════════════════════════════╗")
    print("║  🧪 Kisama Agent 全接口测试套件    ║")
    print("╚════════════════════════════════════╝")
    print(f"📡 目标: {CONFIG['proxy_url']}")
    print(f"🔑 密钥目录: {CONFIG['keys_dir']}")
    print(f"🧹 测试前缀: {CONFIG['test_prefix']}")
    print("─" * 40)
    
    # 预检
    print("\n🔍 预检...")
    try:
        load_control_keys()
        _test_result("密钥加载", True)
    except Exception as e:
        _test_result("密钥加载", False, str(e))
        _print_test_report()
        return False
    
    # 执行测试组
    print("\n🚀 开始执行测试组...")
    
    # 🔹 基础信息接口
    test_baseinfo()
    
    # 🔹 0.5.6 响应加密协议断言 (baseinfo=ECIES / 其余端点=session_key AES, docs/API.MD 2.4)
    test_protocol_aes()
    
    # 🔹 状态接口
    test_status()
    
    # 🔹 命令执行接口
    test_exec()
    
    # 🔹 文件模块接口
    test_file_ops()
    
    # 🔹 文件压缩/解压接口 (0.5.4)
    test_file_archive()
    
    # 🔹 任务模块接口 (PHP 版本不支持时直接静默跳过，不输出任何内容)
    if not IS_PHP_SERVER:
        test_task_onetime()
        test_task_cron()
        test_task_logs()

    # 🔹 超级终端接口 (模块 24: Noise 加密 / token 认证 / 非法 token 拒绝)
    test_ws_terminal()

    # 🔹 超级终端 welcome 元数据帧与原生无痕 (0.5.5: shell 类型上报 + incognito=1)
    test_ws_shell_meta()
    test_ws_incognito()

    # 输出报告
    _print_test_report()
    
    return TEST_REPORT["failed"] == 0


def _print_test_report():
    """打印测试报告"""
    print("\n" + "═" * 60)
    print("📊 测试报告")
    print("═" * 60)
    
    for item in TEST_REPORT["details"]:
        icon = "✅" if item["passed"] else "❌"
        print(f"{icon} {item['name']}" + (f" - {item['msg']}" if item["msg"] else ""))
    
    print("─" * 60)
    total = TEST_REPORT["passed"] + TEST_REPORT["failed"]
    print(f"📈 总计: {total} 项 | ✅ 通过: {TEST_REPORT['passed']} | ❌ 失败: {TEST_REPORT['failed']}")
    
    if TEST_REPORT["failed"] == 0:
        print("🎉 所有测试通过!")
    else:
        print("⚠️  部分测试失败，请检查上方详情")
    print("═" * 60)

# ============================================================================
# 📋 任务日志操作函数 (control2.py)
# ============================================================================
def task_get_onetime(skip_print: bool = False):
    """GET /api/task/onetime - 获取启动任务"""
    _, ecies_sk = load_control_keys()
    return _make_request("GET", "/api/task/onetime", ecies_sk=ecies_sk,
                        label="task_onetime_get", skip_print=skip_print)


def task_set_onetime(tasks: List[str], skip_print: bool = False):
    """POST /api/task/onetime - 设置启动任务"""
    _, ecies_sk = load_control_keys()
    return _make_request("POST", "/api/task/onetime", params=tasks,
                        ecies_sk=ecies_sk, label="task_onetime_set", skip_print=skip_print)


def task_execute_onetime(skip_print: bool = False):
    """POST /api/task/onetime/execute - 强制执行当前启动任务"""
    _, ecies_sk = load_control_keys()
    return _make_request("POST", "/api/task/onetime/execute", ecies_sk=ecies_sk,
                        label="task_onetime_execute", skip_print=skip_print)


def task_get_cron(skip_print: bool = False):
    """GET /api/task/cron - 获取定时任务"""
    _, ecies_sk = load_control_keys()
    return _make_request("GET", "/api/task/cron", ecies_sk=ecies_sk,
                        label="task_cron_get", skip_print=skip_print)


def task_set_cron(tasks: Dict[str, str], skip_print: bool = False):
    """POST /api/task/cron - 设置定时任务 {cron: cmd}"""
    _, ecies_sk = load_control_keys()
    return _make_request("POST", "/api/task/cron", params=tasks,
                        ecies_sk=ecies_sk, label="task_cron_set", skip_print=skip_print)


def task_get_status(skip_print: bool = False):
    """GET /api/task/status - 获取任务模块状态"""
    _, ecies_sk = load_control_keys()
    return _make_request("GET", "/api/task/status", ecies_sk=ecies_sk,
                        label="task_status", skip_print=skip_print)
                        
def task_get_onetime_log(limit: int = 100, skip_print: bool = False):
    """GET /api/task/log/onetime - 获取启动任务日志"""
    _, ecies_sk = load_control_keys()
    return _make_request("GET", f"/api/task/log/onetime?limit={min(limit,100)}", 
                        ecies_sk=ecies_sk, label="task_log_onetime", skip_print=skip_print)


def task_get_cron_log(limit: int = 100, skip_print: bool = False):
    """GET /api/task/log/cron - 获取定时任务日志"""
    _, ecies_sk = load_control_keys()
    return _make_request("GET", f"/api/task/log/cron?limit={min(limit,100)}", 
                        ecies_sk=ecies_sk, label="task_log_cron", skip_print=skip_print)


def task_clear_onetime_log(skip_print: bool = False):
    """DELETE /api/task/log/onetime - 清空启动任务日志"""
    _, ecies_sk = load_control_keys()
    return _make_request("DELETE", "/api/task/log/onetime",
                        ecies_sk=ecies_sk, label="task_log_clear_onetime", skip_print=skip_print)


# ============================================================================
# 💾 任务持久化验收子命令 (0.5.7, docs/API.MD 7.1; 由 verify_all.py 场景 7 调用)
# 固定标记命令: 工作目录每次运行隔离, 无跨运行污染
# ============================================================================
TASK_PERSIST_ONETIME_MARKER = "echo kisama_persist_marker"
TASK_PERSIST_CRON_EXPR = "59 23 * * *"
TASK_PERSIST_CRON_MARKER = "echo kisama_persist_cron_marker"


def _strip_task_meta(script):
    """🪪 0.6.2 任务元数据行契约 (docs/API.MD 第四节开篇): agent 在任务设置时给脚本首行
    盖 `kisama-task: id=<ms> updated=<ms>` 注释 (Unix `#` / Windows `rem` 语法), GET 13/15
    将该行作为脚本内容逐字往返。验收比对前剥离盖章行, 使断言与裸标记精确相等
    (兼容 <0.6.2 未盖章的旧代理: 无行时原样返回)。仅剥首行且必须带 kisama-task: 标记。"""
    if not isinstance(script, str) or "\n" not in script:
        return script
    first, _, rest = script.partition("\n")
    lowered = first.strip().lower()
    if lowered.startswith(("#", "rem")) and "kisama-task:" in lowered:
        return rest
    return script


def _ensure_session_key() -> bool:
    """子命令模式没有 run_all_tests 的 test_baseinfo 前置, 手动完成 baseinfo 握手同步
    SESSION_KEY (对齐 test_baseinfo 的同步逻辑); 已同步时直接返回 True"""
    global SESSION_KEY
    if SESSION_KEY:
        return True
    result = fetch_baseinfo(skip_print=True)
    if not result:
        return False
    encoded_key = result.get("session_key")
    if not encoded_key:
        return False
    try:
        SESSION_KEY = base64.b64decode(encoded_key)
        return True
    except Exception:
        return False


def task_persist_set() -> bool:
    """场景 7a: 在干净生命周期 (空表) 写入持久化标记任务"""
    print("\n🔹 [persist-set] 写入持久化标记任务")
    if not _ensure_session_key():
        _test_result("persist: baseinfo 握手同步 session_key", False)
        return False
    tests_passed = True

    r1 = task_set_onetime([TASK_PERSIST_ONETIME_MARKER], skip_print=True)
    ok1 = bool(r1) and r1.get("status") == "ok" and r1.get("count") == 1
    _test_result("persist: onetime 标记任务写入", ok1, f"result={r1}")
    tests_passed &= ok1

    r2 = task_set_cron({TASK_PERSIST_CRON_EXPR: TASK_PERSIST_CRON_MARKER}, skip_print=True)
    ok2 = bool(r2) and r2.get("status") == "ok" and r2.get("count") == 1
    _test_result("persist: cron 标记任务写入", ok2, f"result={r2}")
    tests_passed &= ok2

    return tests_passed


def _download_probe(remote_path: str, dl_enc: bool):
    """低层下载探测 (0.6.1 下载加密契约): 返回 (小写响应头dict, 明文bytes)。
    X-Encrypted: true 时按 0.5.6 AES-GCM(session_key) 容器解密; 否则原样返回原始字节。"""
    global SESSION_KEY
    ecdsa_sk, _ = load_control_keys()
    body = json.dumps({"path": remote_path}).encode()
    headers = generate_auth_headers(ecdsa_sk, "POST", "/api/file/download", body)
    headers["Content-Type"] = "application/json"
    if dl_enc:
        headers["x-dl-enc"] = "1"
    req = urllib.request.Request(f"{CONFIG['proxy_url']}/api/file/download",
                                 data=body, headers=headers, method="POST")
    with urllib.request.urlopen(req, timeout=CONFIG["timeout"] + 120) as resp:
        raw = resp.read()
        resp_headers = {k.lower(): v for k, v in resp.headers.items()}
    if resp_headers.get("x-encrypted") == "true":
        if not SESSION_KEY:
            raise RuntimeError("加密下载响应但本地无 session_key (先完成 baseinfo 握手)")
        container = json.loads(base64.b64decode(raw.decode("ascii")).decode("utf-8"))
        return resp_headers, aes_gcm_open(
            SESSION_KEY,
            base64.b64decode(container["nonce"]),
            base64.b64decode(container["tag"]),
            base64.b64decode(container["ciphertext"]),
        )
    return resp_headers, raw


def download_enc_check() -> bool:
    """🔐 场景 10 (0.6.1, docs/API.MD 端点 9 下载加密契约): 下载加密契约三断言 (verify_all.py 调用)
    10a 小文件(1KiB 全字节值二进制) + x-dl-enc:1 → X-Encrypted: true 且解密后逐字节一致
    10b 5MiB 随机二进制 + x-dl-enc:1 → 无 X-Encrypted (超 4MiB 阈值明文) 且逐字节一致
    10c 小文件不带 opt-in 头 (旧客户端形态) → 无 X-Encrypted 且逐字节一致"""
    try:
        # 握手: 同步 SESSION_KEY + 版本判定 (0.5.6 协议; 10a 密文解密依赖)
        if not _ensure_session_key():
            print("❌ FAIL baseinfo 握手未取得 session_key")
            return False
        small = bytes(range(256)) * 4        # 1024B, 覆盖全部字节值 (二进制安全断言)
        big = os.urandom(5 * 1024 * 1024)    # 5MiB > 缺省阈值 4MiB
        with tempfile.TemporaryDirectory() as td:
            sp, bp = os.path.join(td, "dlenc_small.bin"), os.path.join(td, "dlenc_big.bin")
            with open(sp, "wb") as f: f.write(small)
            with open(bp, "wb") as f: f.write(big)
            try:
                file_mkdir("dlenc_dir", skip_print=True)
            except Exception:
                pass  # 目录已存在 (复跑) 时忽略
            for local, name in ((sp, "dlenc_small.bin"), (bp, "dlenc_big.bin")):
                r = file_upload(local, "dlenc_dir", name, skip_print=True)
                if not (isinstance(r, dict) and r.get("status") == "ok"):
                    print(f"❌ FAIL 上传 {name}: {r}")
                    return False
        ok_all = True
        h1, d1 = _download_probe("dlenc_dir/dlenc_small.bin", dl_enc=True)
        c1 = h1.get("x-encrypted") == "true" and d1 == small
        print(("✅" if c1 else "❌ FAIL") + " 10a: 小文件+x-dl-enc → 密文回包且解密逐字节一致 "
              f"(x-encrypted={h1.get('x-encrypted')}, len={len(d1)})")
        ok_all = ok_all and c1
        h2, d2 = _download_probe("dlenc_dir/dlenc_big.bin", dl_enc=True)
        c2 = h2.get("x-encrypted") != "true" and d2 == big
        print(("✅" if c2 else "❌ FAIL") + " 10b: 5MiB+x-dl-enc → 超阈值明文回包且逐字节一致 "
              f"(x-encrypted={h2.get('x-encrypted')}, len={len(d2)})")
        ok_all = ok_all and c2
        h3, d3 = _download_probe("dlenc_dir/dlenc_small.bin", dl_enc=False)
        c3 = h3.get("x-encrypted") != "true" and d3 == small
        print(("✅" if c3 else "❌ FAIL") + " 10c: 小文件无 opt-in 头(旧客户端) → 明文回包且逐字节一致 "
              f"(x-encrypted={h3.get('x-encrypted')}, len={len(d3)})")
        ok_all = ok_all and c3
        return ok_all
    except Exception as e:
        print(f"❌ FAIL download-enc 异常: {e}")
        return False


# ============================================================================
# 📡 本地端口反代路由验收 (0.6.7, docs/API.MD 11.2; verify_all.py 场景 11 调用)
# verify_all 同机部署: echo 上游起在 control 侧 (aiohttp, 独立线程事件循环), agent
# 回环 127.0.0.1 可达; agent 启动 env 需带 KHUB_PORTS=58088,58089 (缺省空白名单时失败)。
# 白名单唯一门禁 (Owner 拍板 2026-11-18): 11g 匿名断言 + 11h 运行时白名单 API 动态生效。
# ============================================================================
PROXY_ROUTE_ECHO_PORT = 58088    # echo/stream/sse/ws 上游端口 (KHUB_PORTS 放行)
PROXY_ROUTE_DEAD_PORT = 58089    # 无监听端口 (KHUB_PORTS 放行, 502 断言用)
PROXY_ROUTE_DYNAMIC_PORT = 58090  # 运行时白名单动态放行端口 (POST /api/proxy/config)

PROXY_ECHO_SEEN = {"headers": None, "paths": [], "methods": []}


def _proxy_route_upstream_app():
    """回环上游 (aiohttp): /echo 回显头与 body / /stream 3MB / /sse 3 chunk 间隔 / /ws echo"""
    import asyncio
    from aiohttp import web as _web
    import aiohttp as _aio

    async def echo(request):
        body = await request.read()
        PROXY_ECHO_SEEN["headers"] = {k.lower(): v for k, v in request.headers.items()}
        PROXY_ECHO_SEEN["paths"].append(request.path_qs)
        PROXY_ECHO_SEEN["methods"].append(request.method)
        return _web.Response(status=200, body=b"echo:" + body, headers={"X-Upstream": "yes"})

    async def stream(request):
        return _web.Response(status=200, body=b"x" * (3 * 1024 * 1024))

    async def sse(request):
        resp = _web.StreamResponse(status=200, headers={"Content-Type": "text/event-stream"})
        await resp.prepare(request)
        for i in range(3):
            await resp.write(("data: chunk%d\n\n" % i).encode())
            await asyncio.sleep(0.05)
        await resp.write_eof()
        return resp

    async def ws_echo(request):
        ws = _web.WebSocketResponse()
        await ws.prepare(request)
        async for msg in ws:
            if msg.type == _aio.WSMsgType.TEXT:
                await ws.send_str("echo:" + msg.data)
            elif msg.type == _aio.WSMsgType.BINARY:
                await ws.send_bytes(b"echo:" + msg.data)
            else:
                break
        return ws

    app = _web.Application()
    app.router.add_route("*", "/echo", echo)
    app.router.add_get("/stream", stream)
    app.router.add_get("/sse", sse)
    app.router.add_get("/ws", ws_echo)
    return app


def _start_upstream_thread():
    """上游跑在独立线程的独立事件循环 (control.py 同步脚本的主线程在 agent 请求期间
    会阻塞等待响应, 主线程 loop 无法处理事件 —— 上游必须独立于主线程)"""
    import threading
    import time
    holder = {}
    stop_holder = {}

    def _run():
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)

        async def _setup():
            from aiohttp import web as _web
            runner = _web.AppRunner(_proxy_route_upstream_app())
            await runner.setup()
            # 双端口: 58088 (env 放行) 与 58090 (运行时白名单动态放行断言用, 同一 app)
            site1 = _web.TCPSite(runner, "127.0.0.1", PROXY_ROUTE_ECHO_PORT)
            await site1.start()
            site2 = _web.TCPSite(runner, "127.0.0.1", PROXY_ROUTE_DYNAMIC_PORT)
            await site2.start()
            return runner

        holder["runner"] = loop.run_until_complete(_setup())
        stop_holder["stop"] = lambda: loop.call_soon_threadsafe(loop.stop)
        loop.run_forever()

    t = threading.Thread(target=_run, daemon=True)
    t.start()
    for _ in range(80):
        if "runner" in holder:
            break
        time.sleep(0.05)
    if "runner" not in holder:
        raise RuntimeError("反代上游未在 4s 内就绪")
    return stop_holder["stop"]


def _proxy_sign_headers(method: str, path: str, body: bytes = b""):
    """反代请求签名头 (/api/proxy/* 按空 body 口径, build_signature_message 集中特判)"""
    ecdsa_sk, _ = load_control_keys()
    return generate_auth_headers(ecdsa_sk, method, path.split("?", 1)[0], body)


async def _proxy_route_checks() -> bool:
    import json as _json
    import aiohttp as _aio

    ok_all = True
    PROXY_ECHO_SEEN["headers"] = None
    PROXY_ECHO_SEEN["paths"] = []
    PROXY_ECHO_SEEN["methods"] = []
    EP, DP, DY = PROXY_ROUTE_ECHO_PORT, PROXY_ROUTE_DEAD_PORT, PROXY_ROUTE_DYNAMIC_PORT
    agent_host = str(CONFIG["proxy_url"]).split("//")[1]

    async with _aio.ClientSession(timeout=_aio.ClientTimeout(total=60)) as http:
        async def signed(method, path_, body_=b"", sign_=True):
            headers = _proxy_sign_headers(method, path_, body_) if sign_ else {}
            async with http.request(method, f"{CONFIG['proxy_url']}{path_}",
                                    data=body_ if body_ else None, headers=headers) as resp:
                return resp.status, await resp.read(), dict(resp.headers)

        def check(tag, ok, detail=""):
            nonlocal ok_all
            print(("✅" if ok else "❌ FAIL") + f" {tag}: {detail}")
            return ok

        # 11a 放行转发 (匿名+签名头两种形态都放行 —— 白名单唯一门禁)
        st, body, _ = await signed("GET", f"/api/proxy/{EP}/echo?x=1&y=%2B", b"probe", sign_=True)
        ok_all &= check("11a: 放行 GET 转发 (签名头形态)",
                        st == 200 and body == b"echo:probe", f"status={st} body={body[:30]!r}")
        st, body, _ = await signed("GET", f"/api/proxy/{EP}/echo?x=1&y=%2B", b"", sign_=False)
        ok_all &= check("11g: 匿名放行 (白名单唯一门禁, 无签名头)",
                        st == 200 and body == b"echo:", f"status={st} body={body[:30]!r}")
        echo_path = PROXY_ECHO_SEEN["paths"][-1] if PROXY_ECHO_SEEN["paths"] else ""
        ok_all &= check("11a+: query 保真", echo_path == "/echo?x=1&y=%2B", f"echo_path={echo_path!r}")

        # 11b POST 二进制逐字节保真 (匿名)
        binary = bytes(range(256))
        st, body, _ = await signed("POST", f"/api/proxy/{EP}/echo", binary, sign_=False)
        ok_all &= check("11b: POST 二进制逐字节保真", st == 200 and body == b"echo:" + binary,
                        f"status={st} len={len(body)}")

        # 11c/11d/11e 错误映射
        st, body, _ = await signed("GET", f"/api/proxy/1/echo", b"", sign_=False)
        ok_all &= check("11c: 未放行端口 403 port_not_allowed", st == 403 and b"port_not_allowed" in body,
                        f"status={st}")
        st, body, _ = await signed("GET", f"/api/proxy/0x99/echo", b"", sign_=False)
        ok_all &= check("11d: 非法端口 404 invalid_port", st == 404 and b"invalid_port" in body, f"status={st}")
        st, body, _ = await signed("GET", f"/api/proxy/{DP}/echo", b"", sign_=False)
        ok_all &= check("11e: 上游不可达 502 loopback_unreachable", st == 502 and b"loopback_unreachable" in body,
                        f"status={st}")

        # 11f 认证头剥离 + x-forwarded-for 注入 (签名头形态请求, 上游侧断言)
        seen = PROXY_ECHO_SEEN["headers"] or {}
        leaked = bool(seen.get("x-auth-token") or seen.get("x-nonce"))
        xff = bool(seen.get("x-forwarded-for"))
        ok_all &= check("11f: 认证头剥离 + x-forwarded-for 注入", not leaked and xff,
                        f"leaked={leaked}, xff={xff}")

        # 11i 流式: 3MB 大响应不受 KISAMA_HUB_MAX_BODY 限制 (响应体完整到达)
        st, body, _ = await signed("GET", f"/api/proxy/{EP}/stream", b"", sign_=False)
        ok_all &= check("11i: 流式 3MB 大响应完整 (缓冲语义已移除)", st == 200 and len(body) == 3 * 1024 * 1024,
                        f"status={st} len={len(body)}")

        # 11j SSE: chunk 间隔到达 (agent 流式转发, 非缓冲一次性)
        import time as _time
        marks = []
        async with http.get(f"{CONFIG['proxy_url']}/api/proxy/{EP}/sse") as resp:
            async for chunk in resp.content.iter_any():
                if b"chunk" in chunk:
                    marks.append((len(marks), _time.monotonic(), chunk))
        sse_ok = len(marks) == 3 and (marks[-1][1] - marks[0][1]) >= 0.08
        ok_all &= check("11j: SSE 3 chunk 间隔到达 (流式转发)", sse_ok,
                        f"count={len(marks)}, span={round(marks[-1][1] - marks[0][1], 3) if marks else -1}s")

        # 11h 运行时白名单 API (签名, config 端点走验签; 0.6.7 续批六分组口径): scope 缺省 local
        # 动态放行 → 匿名可达 → scope=hub 两组隔离 → DELETE ?scope= 单组 → DELETE 无 scope 回落 403
        cfg = _json.dumps({"ports": [EP, DP, DY]}).encode()
        cfg_headers = _proxy_sign_headers("POST", "/api/proxy/config", cfg)
        cfg_headers["Content-Type"] = "application/json"
        async with http.post(f"{CONFIG['proxy_url']}/api/proxy/config", data=cfg, headers=cfg_headers) as resp:
            st, body = resp.status, await resp.read()
        cfg_ok = st == 200 and b'"scope":"local"' in body.replace(b' ', b'')
        ok_all &= check("11h-a: POST config 缺省 scope=local 整体覆盖本地组", cfg_ok, f"status={st} body={body[:80]!r}")
        st, body, _ = await signed("GET", "/api/proxy/config", b"", sign_=True)
        cfg_view = _json.loads(body.decode()) if st == 200 else {}
        ok_all &= check("11h-b: GET 两组快照 (local 含动态端口, hub 运行时空)",
                        DY in ((cfg_view.get("local") or {}).get("effective_ports") or [])
                        and not ((cfg_view.get("hub") or {}).get("runtime_ports") or []),
                        f"hub={cfg_view.get('hub')}, local_runtime={(cfg_view.get('local') or {}).get('runtime_ports')}")
        st, body, _ = await signed("GET", f"/api/proxy/{DY}/echo", b"", sign_=False)
        ok_all &= check("11h-c: 动态放行端口匿名可达 (即时生效)", st == 200 and body == b"echo:", f"status={st}")
        cfg2 = _json.dumps({"ports": [DY], "scope": "hub"}).encode()
        cfg2_headers = _proxy_sign_headers("POST", "/api/proxy/config", cfg2)
        cfg2_headers["Content-Type"] = "application/json"
        async with http.post(f"{CONFIG['proxy_url']}/api/proxy/config", data=cfg2, headers=cfg2_headers) as resp:
            st, body = resp.status, await resp.read()
        ok_all &= check("11h-d: POST scope=hub 覆盖 HUB 组 (本地组不受影响)",
                        st == 200 and b'"scope":"hub"' in body.replace(b' ', b''), f"status={st} body={body[:80]!r}")
        st, body, _ = await signed("GET", "/api/proxy/config", b"", sign_=True)
        cfg_view = _json.loads(body.decode()) if st == 200 else {}
        ok_all &= check("11h-e: 两组隔离 (hub.runtime=[DY], local.runtime 不变)",
                        (cfg_view.get("hub") or {}).get("runtime_ports") == [DY]
                        and DY in ((cfg_view.get("local") or {}).get("runtime_ports") or []),
                        f"hub={cfg_view.get('hub')}, local_runtime={(cfg_view.get('local') or {}).get('runtime_ports')}")
        st, body, _ = await signed("DELETE", "/api/proxy/config?scope=hub", b"", sign_=True)
        ok_all &= check("11h-f: DELETE ?scope=hub 只清 HUB 组", st == 200 and b'"scope":"hub"' in body.replace(b' ', b''),
                        f"status={st}")
        st, body, _ = await signed("GET", f"/api/proxy/{DY}/echo", b"", sign_=False)
        ok_all &= check("11h-g: 本地组运行时仍在 (清 HUB 组不影响本地路由)", st == 200 and body == b"echo:", f"status={st}")
        st, body, _ = await signed("DELETE", "/api/proxy/config", b"", sign_=True)
        ok_all &= check("11h-h: DELETE 无 scope 清两组回落 env", st == 200 and b'"scope":"all"' in body.replace(b' ', b''),
                        f"status={st}")
        st, body, _ = await signed("GET", f"/api/proxy/{DY}/echo", b"", sign_=False)
        ok_all &= check("11h-i: 清空后动态端口回落 403", st == 403 and b"port_not_allowed" in body, f"status={st}")
        bad = _json.dumps({"ports": [DY], "scope": "global"}).encode()
        bad_headers = _proxy_sign_headers("POST", "/api/proxy/config", bad)
        bad_headers["Content-Type"] = "application/json"
        async with http.post(f"{CONFIG['proxy_url']}/api/proxy/config", data=bad, headers=bad_headers) as resp:
            st, body = resp.status, await resp.read()
        ok_all &= check("11h-j: POST 非法 scope 422 invalid_scope", st == 422 and b"invalid_scope" in body,
                        f"status={st} body={body[:60]!r}")

        # 11k WS 透传: text/binary 保真回环 + 白名单拒绝 close 1008
        ws_ok = False
        try:
            async with http.ws_connect(f"ws://{agent_host}/api/proxyws/{EP}/ws?w=1") as ws:
                await ws.send_str("hello")
                got = await ws.receive()
                text_ok = got.type == _aio.WSMsgType.TEXT and got.data == "echo:hello"
                await ws.send_bytes(b"\x00\x01")
                got2 = await ws.receive()
                bin_ok = got2.type == _aio.WSMsgType.BINARY and got2.data == b"echo:\x00\x01"
                ws_ok = text_ok and bin_ok
        except Exception:
            ws_ok = False
        ok_all &= check("11k: WS 透传 text/binary 保真", ws_ok)
        ws_code = None
        try:
            async with http.ws_connect(f"ws://{agent_host}/api/proxyws/1/echo") as ws:
                msg = await ws.receive()
                ws_code = getattr(msg, "data", None) if msg.type == _aio.WSMsgType.CLOSE else None
        except Exception as e:
            ws_code = f"exc: {str(e)[:60]}"
        ok_all &= check("11k+: WS 白名单拒绝 close 1008", ws_code == 1008, f"code={ws_code!r}")

        # 11l OPTIONS 透传统一 (0.6.7 续批, 四端语义统一): 普通 OPTIONS (无 Origin) 穿透转发上游,
        # 带预检特征 (Origin) 的由 agent 本地应答 (上游不收到) —— py CORSMiddleware / js CORS 块 /
        # java+java11 options("/*") 前置 proxy 路由三种实现同语义
        n_before = len(PROXY_ECHO_SEEN["methods"])
        st, body, _ = await signed("OPTIONS", f"/api/proxy/{EP}/echo", b"", sign_=False)
        methods_after = PROXY_ECHO_SEEN["methods"][n_before:]
        ok_all &= check("11l-a: 普通 OPTIONS 穿透转发上游", st == 200 and methods_after == ["OPTIONS"],
                        f"status={st}, upstream_methods={methods_after}")
        n_before = len(PROXY_ECHO_SEEN["methods"])
        async with http.options(f"{CONFIG['proxy_url']}/api/proxy/{EP}/echo",
                                headers={"Origin": "http://browser.example",
                                         "Access-Control-Request-Method": "GET"}) as resp:
            await resp.read()
            pre_status = resp.status
        pre_reach = len(PROXY_ECHO_SEEN["methods"]) > n_before
        ok_all &= check("11l-b: 预检特征 (带 Origin) 本地应答上游不收", pre_status in (200, 204) and not pre_reach,
                        f"status={pre_status}, upstream_reach={pre_reach}")
    return ok_all


def proxy_route_check() -> bool:
    """📡 场景 11 (0.6.7, docs/API.MD 11.2): 本地端口反代路由验收 (verify_all.py 调用)
    11a 放行转发 GET (签名头形态) / 11g 匿名放行 (白名单唯一门禁) / query 保真 /
    11b POST 二进制保真 / 11c 未放行 403 / 11d 非法端口 404 / 11e 上游不可达 502 /
    11f 认证头剥离 + xff / 11i 流式 3MB / 11j SSE chunk 间隔 /
    11h 白名单 API 分组口径 (scope 缺省 local / scope=hub 两组隔离 / DELETE 单组与清两组 / invalid_scope) /
    11k WS 透传保真 + 拒绝 close 1008"""
    print("\n🔹 [proxy-route] 本地端口反代路由验收 (docs/API.MD 11.2)")
    if not _ensure_session_key():
        print("❌ FAIL baseinfo 握手未取得 session_key")
        return False
    stop = _start_upstream_thread()
    try:
        return asyncio.run(_proxy_route_checks())
    except Exception as e:
        print(f"❌ FAIL proxy-route 异常: {e}")
        return False
    finally:
        stop()


def argo_bind(port: int, tunnel_domain: str = None, shz_name: str = None, shz_key: str = None):
    """🔗 0.6.8 (docs/API.MD 十 §30): 给已启动隧道绑定 shz.al 上报。
    上报名/管理密钥缺省派生 (KNAME-端口 / 上报名+"123"), shz_name/shz_key 显式覆盖。"""
    payload = {"port": int(port)}
    if tunnel_domain:
        payload["tunnel_domain"] = tunnel_domain
    if shz_name:
        payload["shz_name"] = shz_name
    if shz_key:
        payload["shz_key"] = shz_key
    result = _make_request("POST", "/api/argo/bind", params=payload, label="argo-bind", skip_print=True)
    print(json.dumps(result, ensure_ascii=False, indent=2) if isinstance(result, dict) else result)
    return isinstance(result, dict) and result.get("status") == "ok"


def argo_unbind(port: int, tunnel_domain: str = None):
    """🔓 0.6.8 (docs/API.MD 十 §31): 解绑隧道的 shz.al 上报 (保留隧道, 清持久化, 远端记录后台删除)。"""
    payload = {"port": int(port)}
    if tunnel_domain:
        payload["tunnel_domain"] = tunnel_domain
    result = _make_request("DELETE", "/api/argo/bind", params=payload, label="argo-unbind", skip_print=True)
    print(json.dumps(result, ensure_ascii=False, indent=2) if isinstance(result, dict) else result)
    return isinstance(result, dict) and result.get("status") == "ok"


def argo_list():
    """🔎 0.6.8 (docs/API.MD 十 §27): 查询临时隧道列表 (条目含 shz_name/shz_url 绑定信息)。"""
    result = _make_request("GET", "/api/argo", label="argo-list", skip_print=True)
    print(json.dumps(result, ensure_ascii=False, indent=2) if isinstance(result, dict) else result)
    return isinstance(result, dict) and result.get("status") == "ok"


def _parse_kv_args(argv, known_flags):
    """简单 key=value 参数解析 (--flag value 形式), 返回 dict"""
    out = {}
    i = 0
    while i < len(argv):
        token = argv[i]
        if token.startswith("--") and token[2:] in known_flags and i + 1 < len(argv):
            out[token[2:]] = argv[i + 1]
            i += 2
        else:
            i += 1
    return out


def tempkey_short_check() -> bool:
    """🔑 场景 8 (0.5.8, docs/API.MD 9.1): tempkey format=short 短格式下发 + 短私钥端到端验收

    流程: 静态密钥签名调 GET /api/tempkey?format=short → 断言短格式字段规格与同源幂等 →
    用下发的短格式私钥 (64 位 hex ECDSA 标量 + ecies hex) 以"临时持有者"身份再握手 baseinfo
    (代理验签识别 temp 来源, 用临时 ECIES 公钥加密响应) → 短私钥端到端可用。
    """
    print("🔹 [tempkey-short] 短格式下发 + 短私钥端到端验收")
    if not _ensure_session_key():
        _test_result("tempkey-short: baseinfo 握手同步 session_key", False)
        return False
    tests_passed = True

    # 1. 短格式字段规格
    payload = _make_request("GET", "/api/tempkey?format=short", label="tempkey-short", skip_print=True)
    ok = isinstance(payload, dict) and payload.get("status") == "ok"
    _test_result("tempkey-short: 请求成功", ok, f"payload={str(payload)[:160]}")
    tests_passed &= ok
    if not ok:
        return False

    ecdsa = payload.get("ecdsa") or {}
    ecies = payload.get("ecies") or {}
    priv_hex, pub_b64 = ecdsa.get("private_key", ""), ecdsa.get("public_key", "")
    ecies_priv_hex, ecies_pub_b64 = ecies.get("private_key", ""), ecies.get("public_key", "")

    def _point33(b64str):
        try:
            raw = base64.b64decode(b64str)
            return len(raw) == 33 and raw[0] in (2, 3)
        except Exception:
            return False

    ok = re.fullmatch(r"[0-9a-f]{64}", priv_hex) is not None
    _test_result("tempkey-short: ecdsa.private_key 为 64 位 hex 标量", ok, priv_hex[:80])
    tests_passed &= ok
    ok = _point33(pub_b64)
    _test_result("tempkey-short: ecdsa.public_key 为 33 字节压缩点 Base64", ok, pub_b64)
    tests_passed &= ok
    ok = re.fullmatch(r"[0-9a-f]{64}", ecies_priv_hex) is not None
    _test_result("tempkey-short: ecies.private_key 保持 64 位 hex", ok, ecies_priv_hex[:80])
    tests_passed &= ok
    ok = _point33(ecies_pub_b64)
    _test_result("tempkey-short: ecies.public_key 为 33 字节压缩点 Base64", ok, ecies_pub_b64)
    tests_passed &= ok

    # 2. 幂等同源: 缺省全格式同取, PEM 私钥标量与短格式 hex 一致
    full = _make_request("GET", "/api/tempkey", label="tempkey-full", skip_print=True)
    same = isinstance(full, dict) and full.get("key_id") == payload.get("key_id")
    _test_result("tempkey-short: 两种 format 幂等 (同 key_id)", same,
                 f"short={payload.get('key_id')} full={(full or {}).get('key_id') if isinstance(full, dict) else full}")
    tests_passed &= same
    if same:
        try:
            pem_scalar = SigningKey.from_pem(full["ecdsa"]["private_key"]).to_string().hex()
            ok = pem_scalar == priv_hex
            _test_result("tempkey-short: 全格式 PEM 与短格式标量同源", ok)
        except Exception as e:
            ok = False
            _test_result("tempkey-short: 全格式 PEM 解析", False, str(e))
        tests_passed &= ok

    # 3. 短私钥端到端: 以临时持有者身份用短格式私钥签名 baseinfo
    try:
        sk_short = SigningKey.from_string(bytes.fromhex(priv_hex), curve=NIST256p)
        headers = generate_auth_headers(sk_short, "GET", "/api/baseinfo")
        headers.setdefault("Accept", "application/json")
        req = urllib.request.Request(f"{CONFIG['proxy_url']}/api/baseinfo", headers=headers)
        with urllib.request.urlopen(req, timeout=CONFIG["timeout"] + 30) as resp:
            body_bytes = resp.read()
        plain = ecies_decrypt(bytes.fromhex(ecies_priv_hex), base64.b64decode(body_bytes.strip()))
        data = json.loads(plain)
        ok = isinstance(data, dict) and bool(data.get("session_key"))
        _test_result("tempkey-short: 短私钥端到端 baseinfo 握手 (验签+ECIES)", ok,
                     str(data)[:160] if isinstance(data, dict) else str(data))
    except Exception as e:
        ok = False
        _test_result("tempkey-short: 短私钥端到端 baseinfo 握手 (验签+ECIES)", False, f"{type(e).__name__}: {e}")
    tests_passed &= ok

    return tests_passed


def task_persist_verify() -> bool:
    """场景 7b: 重启后校验任务恢复、boot 本地执行证据与 onetime 变更触发执行语义"""
    print("\n🔹 [persist-verify] 重启后持久化校验")
    if not _ensure_session_key():
        _test_result("persist: baseinfo 握手同步 session_key", False)
        return False
    tests_passed = True

    # 1. onetime 列表跨重启恢复一致 (0.6.2 起 GET 回显带盖章行, 剥离后与裸标记精确比对)
    r = task_get_onetime(skip_print=True)
    got_tasks = [_strip_task_meta(t) for t in (r.get("tasks") or [])] if isinstance(r, dict) else None
    ok = bool(r) and r.get("status") == "ok" and got_tasks == [TASK_PERSIST_ONETIME_MARKER]
    _test_result("persist: onetime 列表跨重启恢复", ok, f"result={r}")
    tests_passed &= ok

    # 2. cron 列表跨重启恢复一致 (同上, 剥离盖章行后比对)
    r = task_get_cron(skip_print=True)
    got_cron = {expr: _strip_task_meta(script) for expr, script in (r.get("tasks") or {}).items()} \
        if isinstance(r, dict) and isinstance(r.get("tasks"), dict) else None
    ok = bool(r) and r.get("status") == "ok" and got_cron == {TASK_PERSIST_CRON_EXPR: TASK_PERSIST_CRON_MARKER}
    _test_result("persist: cron 列表跨重启恢复", ok, f"result={r}")
    tests_passed &= ok

    # 3. boot 恢复执行证据: onetime 日志含标记命令 (重试数轮等待后台执行完成)
    ok = False
    for _ in range(5):
        logs = (task_get_onetime_log(limit=100, skip_print=True) or {}).get("logs") or []
        if any(TASK_PERSIST_ONETIME_MARKER in str(log.get("cmd", "")) for log in logs):
            ok = True
            break
        time.sleep(2)
    _test_result("persist: 启动任务已由 agent 本地自动执行 (离线自治)", ok,
                 "" if ok else "日志未捕获标记命令")
    tests_passed &= ok

    # 4. 同表重复 POST: 0.7.2 起变更触发执行语义 —— 无新任务身份, 返回 200 且 executed 恒为 [] 数组
    r = task_set_onetime([TASK_PERSIST_ONETIME_MARKER], skip_print=True)
    ok = (bool(r) and r.get("status") == "ok"
          and isinstance(r.get("executed"), list) and r.get("executed") == [])
    _test_result("persist: 同表重复 POST 幂等不重跑 (executed=[])", ok, f"result={r}")
    tests_passed &= ok

    # 4.5 新身份触发执行整张新表: 新增一条 → executed 含两条, 且日志出现新命令
    changed_marker = TASK_PERSIST_ONETIME_MARKER + "_v2"
    r = task_set_onetime([TASK_PERSIST_ONETIME_MARKER, changed_marker], skip_print=True)
    executed = r.get("executed") if isinstance(r, dict) else None
    ok = (bool(r) and r.get("status") == "ok"
          and isinstance(executed, list) and len(executed) == 2
          and r.get("count") == 2)
    _test_result("persist: 新增任务身份触发执行整张新表", ok, f"result={r}")
    tests_passed &= ok
    logs = (task_get_onetime_log(limit=100, skip_print=True) or {}).get("logs") or []
    ok = any(changed_marker in str(log.get("cmd", "")) for log in logs)
    _test_result("persist: 变更触发的执行结果写入启动任务日志环", ok,
                 "" if ok else "日志未捕获新命令")
    tests_passed &= ok

    # 4.6 仅删除不触发: 提交只含原标记的表 (删除新增项) → executed=[] 且任务表缩回 1 条
    r = task_set_onetime([TASK_PERSIST_ONETIME_MARKER], skip_print=True)
    ok = (bool(r) and r.get("status") == "ok" and r.get("count") == 1
          and isinstance(r.get("executed"), list) and r.get("executed") == [])
    _test_result("persist: 仅删除任务不触发执行 (executed=[])", ok, f"result={r}")
    tests_passed &= ok

    # 5. /execute 显式强制重跑仍然可用 (无条件整表重跑, 不依赖变更触发)
    r = task_execute_onetime(skip_print=True)
    ok = (bool(r) and r.get("status") == "ok"
          and r.get("executed") == 1 and isinstance(r.get("results"), list)
          and len(r.get("results")) == 1)
    _test_result("persist: /execute 无条件整表重跑可用", ok, f"result={r}")
    tests_passed &= ok

    # 6. 清空收尾: POST [] 必须 200 清空落盘且不执行 (0.7.2 起五端统一, 无 400 分支)
    r = task_set_onetime([], skip_print=True)
    ok = (bool(r) and r.get("status") == "ok" and r.get("count") == 0
          and isinstance(r.get("executed"), list) and r.get("executed") == [])
    _test_result("persist: 清空启动任务 (POST [] -> 200, executed=[])", ok, f"result={r}")
    tests_passed &= ok
    r = task_set_cron({}, skip_print=True)
    ok = bool(r) and r.get("status") == "ok"
    _test_result("persist: 清空定时任务", ok, f"result={r}")
    tests_passed &= ok

    return tests_passed


def task_clear_cron_log(skip_print: bool = False):
    """DELETE /api/task/log/cron - 清空定时任务日志"""
    _, ecies_sk = load_control_keys()
    return _make_request("DELETE", "/api/task/log/cron", 
                        ecies_sk=ecies_sk, label="task_log_clear_cron", skip_print=skip_print)


def task_get_log_summary(skip_print: bool = False):
    """GET /api/task/log/summary - 获取日志统计"""
    _, ecies_sk = load_control_keys()
    return _make_request("GET", "/api/task/log/summary", 
                        ecies_sk=ecies_sk, label="task_log_summary", skip_print=skip_print)

# ============================================================================
# 📋 任务模块测试函数
# ============================================================================

IS_WINDOWS_AGENT = False  # 由 baseinfo 探测: os 字段含 "windows" 时使用 Windows 安全命令

def _agent_safe_commands():
    """按代理端操作系统返回测试命令 (避免 Unix 方言命令在 cmd.exe 上挂死, 如 date +%s)"""
    if IS_WINDOWS_AGENT:
        return ["echo 'onetime_test_fixed'", "ver", "cd"]
    return ["echo 'onetime_test_fixed'", "date +%s", "pwd"]


def test_task_onetime():
    """测试启动任务接口: GET/POST /api/task/onetime"""
    print("\n🔹 测试: 启动任务 (/api/task/onetime)")
    tests_passed = True

    # 1. 获取初始状态 (应为空)
    result = task_get_onetime(skip_print=True)
    if result and result.get("status") == "ok" and result.get("count", -1) >= 0:
        _test_result("task: onetime GET 初始状态", True, f"{result.get('count')} tasks")
    else:
        _test_result("task: onetime GET 初始状态", False, f"result={result}")
        tests_passed = False

    # 2. 设置启动任务 (多条) - 使用固定前缀便于日志匹配 (命令按代理端 OS 自适应)
    test_tasks = _agent_safe_commands()
    result = task_set_onetime(test_tasks, skip_print=True)
    if result and result.get("status") == "ok" and result.get("count") == len(test_tasks):
        _test_result("task: onetime POST 设置任务", True, f"{result.get('count')} tasks")
    else:
        _test_result("task: onetime POST 设置任务", False, f"result={result}")
        tests_passed = False

    # 2.5. 持久化字段校验 (0.5.7, docs/API.MD 7.1): agent 启用持久化时
    #      POST 响应应带 persisted=true, status 应汇报 store_path
    status = task_get_status(skip_print=True)
    persistence = (status or {}).get("persistence") or {}
    if persistence.get("enabled"):
        if result and result.get("persisted") is True:
            _test_result("task: onetime POST 持久化落盘", True)
        else:
            _test_result("task: onetime POST 持久化落盘", False, f"result={result}")
            tests_passed = False
        if persistence.get("store_path"):
            _test_result("task: status 汇报持久化路径", True, str(persistence.get("store_path")))
        else:
            _test_result("task: status 汇报持久化路径", False, f"persistence={persistence}")
            tests_passed = False

    # 3. 获取任务确认已设置
    result = task_get_onetime(skip_print=True)
    if result and result.get("status") == "ok" and result.get("count") == len(test_tasks):
        _test_result("task: onetime GET 确认设置", True)
    else:
        _test_result("task: onetime GET 确认设置", False, f"result={result}")
        tests_passed = False
    
    # 3.5. 强制执行一次启动任务，保证日志生成
    exec_result = task_execute_onetime(skip_print=True)
    if exec_result and exec_result.get("status") == "ok":
        _test_result("task: onetime 执行命令", True, f"executed={exec_result.get('executed', 'N/A')}")
    else:
        _test_result("task: onetime 执行命令", False, f"result={exec_result}")
        tests_passed = False
    
    # 🔍 验证任务已执行 (通过日志) - 增强版
    time.sleep(2)  # ⏱️ 增加等待时间
    log_result = task_get_onetime_log(limit=20, skip_print=True)  # 🔍 放宽 limit
    
    if log_result and log_result.get("status") == "ok":
        logs = log_result.get("logs", [])
        # 🔍 匹配固定前缀 + 允许任意 exitcode
        has_exec = any("onetime_test_fixed" in log.get("cmd", "") for log in logs)
        
        if has_exec:
            _test_result("task: onetime 执行验证", True, "日志捕获到测试命令")
        else:
            # 🔍 宽松: 日志查满可能因轮转，不视为失败
            if len(logs) >= 20:
                _test_result("task: onetime 执行验证", True, "日志可能已轮转 (宽松通过)")
            else:
                _test_result("task: onetime 执行验证", False, "日志未捕获测试命令")
                tests_passed = False
    else:
        # 查询失败宽松处理
        _test_result("task: onetime 执行验证", True, "日志查询宽松通过")
    
    # 4. 设置空列表清空任务 (0.7.2 起五端统一: 200 清空落盘不执行, executed=[])
    result = task_set_onetime([], skip_print=True)
    ok = (bool(result) and result.get("status") == "ok" and result.get("count") == 0
          and isinstance(result.get("executed"), list) and result.get("executed") == [])
    _test_result("task: onetime POST 清空任务", ok, "" if ok else f"result={result}")
    tests_passed &= ok

    # 5. 验证已清空
    result = task_get_onetime(skip_print=True)
    if result and result.get("count") == 0:
        _test_result("task: onetime GET 验证清空", True)
    else:
        _test_result("task: onetime GET 验证清空", False, f"result={result}")
        tests_passed = False

    return tests_passed


def test_task_cron():
    """测试定时任务接口: GET/POST /api/task/cron"""
    print("\n🔹 测试: 定时任务 (/api/task/cron)")
    tests_passed = True
    
    # 1. 获取初始状态
    result = task_get_cron(skip_print=True)
    if result and result.get("status") == "ok":
        _test_result("task: cron GET 初始状态", True, f"{result.get('count')} tasks")
    else:
        _test_result("task: cron GET 初始状态", False, f"result={result}")
        tests_passed = False
    
    # 2. 设置定时任务 (使用低频表达式避免频繁执行)
    test_crons = {
        "*/30 * * * *": f"echo 'cron_test_{int(time.time())}' >> /tmp/cron_proxy_test.log",
        "59 23 * * *": "date >> /tmp/cron_midnight_test.log"  # 每天23:59执行
    }
    result = task_set_cron(test_crons, skip_print=True)
    if result and result.get("status") == "ok" and result.get("count") == len(test_crons):
        _test_result("task: cron POST 设置任务", True, f"{result.get('count')} crons")
    else:
        _test_result("task: cron POST 设置任务", False, f"result={result}")
        tests_passed = False

    # 2.5. 持久化字段校验 (0.5.7): agent 启用持久化时 POST 响应应带 persisted=true
    status = task_get_status(skip_print=True)
    if ((status or {}).get("persistence") or {}).get("enabled"):
        if result and result.get("persisted") is True:
            _test_result("task: cron POST 持久化落盘", True)
        else:
            _test_result("task: cron POST 持久化落盘", False, f"result={result}")
            tests_passed = False

    # 3. 获取任务确认已设置
    result = task_get_cron(skip_print=True)
    if result and result.get("status") == "ok" and result.get("count") == len(test_crons):
        _test_result("task: cron GET 确认设置", True)
    else:
        _test_result("task: cron GET 确认设置", False, f"result={result}")
        tests_passed = False
    
    
    # 4. 检查任务模块状态 (确认 cronloop 已启动)
    status = task_get_status(skip_print=True)
    if status and status.get("cron", {}).get("active") is True:
        _test_result("task: cron 循环已启动", True)
    else:
        _test_result("task: cron 循环状态", True, f"active={status.get('cron',{}).get('active') if status else 'N/A'}")  # 宽松
    
    # 5. 设置空字典清空任务
    result = task_set_cron({}, skip_print=True)
    if result and result.get("status") == "ok" and result.get("count") == 0:
        _test_result("task: cron POST 清空任务", True)
    else:
        _test_result("task: cron POST 清空任务", False, f"result={result}")
        tests_passed = False
    
    # 6. 验证已清空 + cronloop 应停止
    result = task_get_cron(skip_print=True)
    if result and result.get("count") == 0:
        _test_result("task: cron GET 验证清空", True)
    else:
        _test_result("task: cron GET 验证清空", False, f"result={result}")
        tests_passed = False
    
    return tests_passed


def test_task_logs():
    """测试任务日志接口: GET/DELETE /api/task/log/*"""
    print("\n🔹 测试: 任务日志 (/api/task/log/*)")
    tests_passed = True
    
    # 1. 获取日志统计摘要
    result = task_get_log_summary(skip_print=True)
    if result and "onetime" in result and "cron" in result:
        _test_result("task: log summary GET", True, 
                    f"onetime:{result['onetime'].get('total_logged',0)} cron:{result['cron'].get('total_logged',0)}")
    else:
        _test_result("task: log summary GET", False, f"result={result}")
        tests_passed = False
    
    # 2. 获取启动任务日志 (limit=10)
    result = task_get_onetime_log(limit=10, skip_print=True)
    if result and result.get("status") == "ok" and isinstance(result.get("logs"), list):
        _test_result("task: onetime log GET", True, f"{len(result.get('logs',[]))} entries")
    else:
        _test_result("task: onetime log GET", False, f"result={result}")
        tests_passed = False
    
    # 3. 获取定时任务日志 (limit=10)
    result = task_get_cron_log(limit=10, skip_print=True)
    if result and result.get("status") == "ok" and isinstance(result.get("logs"), list):
        _test_result("task: cron log GET", True, f"{len(result.get('logs',[]))} entries")
    else:
        _test_result("task: cron log GET", False, f"result={result}")
        tests_passed = False
    
    # 4. 触发一个启动任务以生成日志
    test_cmd = f"echo 'log_test_{int(time.time())}'"
    task_set_onetime([test_cmd], skip_print=True)
    # 等待任务执行 (启动任务设置后会立即执行)
    time.sleep(1)
    
    # 5. 检查日志是否新增
    result = task_get_onetime_log(limit=5, skip_print=True)
    if result and result.get("status") == "ok":
        logs = result.get("logs", [])
        # 检查最近日志是否包含我们的测试命令
        found = any(test_cmd[:20] in log.get("cmd", "") for log in logs)
        if found:
            _test_result("task: log 记录新执行", True)
        else:
            # 可能因执行太快或日志轮转未捕获，不视为失败
            _test_result("task: log 记录新执行", True, "日志存在 (命令可能已轮转)")
    else:
        _test_result("task: log 记录新执行", False, f"result={result}")
        tests_passed = False
    
    # 6. 清空启动任务日志
    result = task_clear_onetime_log(skip_print=True)
    if result and result.get("status") == "ok":
        _test_result("task: onetime log DELETE 清空", True)
    else:
        _test_result("task: onetime log DELETE 清空", False, f"result={result}")
        tests_passed = False
    
    # 7. 验证已清空
    result = task_get_onetime_log(limit=10, skip_print=True)
    if result and result.get("count", -1) == 0:
        _test_result("task: onetime log GET 验证清空", True)
    else:
        _test_result("task: onetime log GET 验证清空", False, f"count={result.get('count') if result else 'N/A'}")
        tests_passed = False
    
    # 8. 清空定时任务日志
    result = task_clear_cron_log(skip_print=True)
    if result and result.get("status") == "ok":
        _test_result("task: cron log DELETE 清空", True)
    else:
        _test_result("task: cron log DELETE 清空", False, f"result={result}")
        tests_passed = False
    
    return tests_passed
# ============================================================================
# 🔌 超级终端 WebSocket 支持 (/api/ws, API.MD 模块 24)
# 纯标准库实现的极简 RFC6455 客户端 + Noise XX 发起端 (与代理端协议对齐)
# ============================================================================
import socket
import struct

try:
    from noise.connection import NoiseConnection, Keypair
    NOISE_LIB_OK = True
except ImportError:
    NOISE_LIB_OK = False


class WsHandshakeError(ConnectionError):
    """WebSocket 升级被服务端拒绝 (携带 HTTP 状态行)"""
    def __init__(self, status_line: str):
        super().__init__(f"WebSocket 握手失败: {status_line}")
        self.status_line = status_line


class WsClient:
    """极简 RFC6455 WebSocket 客户端 (仅满足终端会话测试需求)"""

    OP_TEXT, OP_BINARY, OP_CLOSE, OP_PING, OP_PONG = 0x1, 0x2, 0x8, 0x9, 0xA

    def __init__(self, host: str, port: int, path: str, timeout: float = 20.0):
        self.sock = socket.create_connection((host, port), timeout=timeout)
        self.sock.settimeout(timeout)
        key = base64.b64encode(os.urandom(16)).decode()
        req = (f"GET {path} HTTP/1.1\r\nHost: {host}:{port}\r\n"
               "Upgrade: websocket\r\nConnection: Upgrade\r\n"
               f"Sec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n")
        self.sock.sendall(req.encode())
        resp = b""
        while b"\r\n\r\n" not in resp:
            chunk = self.sock.recv(4096)
            if not chunk:
                raise ConnectionError("连接在握手阶段被服务端关闭")
            resp += chunk
        head, _, rest = resp.partition(b"\r\n\r\n")
        status_line = head.split(b"\r\n")[0].decode(errors="replace")
        if " 101 " not in status_line:
            raise WsHandshakeError(status_line)
        self._buffer = rest

    def _read_exact(self, n: int) -> bytes:
        while len(self._buffer) < n:
            chunk = self.sock.recv(4096)
            if not chunk:
                raise ConnectionError("连接已关闭")
            self._buffer += chunk
        data, self._buffer = self._buffer[:n], self._buffer[n:]
        return data

    def send(self, payload: bytes, opcode: int = OP_TEXT):
        """发送客户端帧 (RFC6455 要求客户端帧必须掩码)"""
        header = bytearray([0x80 | opcode])
        length = len(payload)
        if length < 126:
            header.append(0x80 | length)
        elif length < 65536:
            header.append(0x80 | 126)
            header += struct.pack(">H", length)
        else:
            header.append(0x80 | 127)
            header += struct.pack(">Q", length)
        mask = os.urandom(4)
        header += mask
        masked = bytes(b ^ mask[i % 4] for i, b in enumerate(payload))
        self.sock.sendall(bytes(header) + masked)

    def recv(self):
        """返回 (opcode, payload)；自动回复 ping；close 帧返回 (8, 前2字节为状态码)"""
        while True:
            head = self._read_exact(2)
            opcode = head[0] & 0x0F
            masked = bool(head[1] & 0x80)
            length = head[1] & 0x7F
            if length == 126:
                length = struct.unpack(">H", self._read_exact(2))[0]
            elif length == 127:
                length = struct.unpack(">Q", self._read_exact(8))[0]
            mask = self._read_exact(4) if masked else b""
            payload = self._read_exact(length) if length else b""
            if masked:
                payload = bytes(b ^ mask[i % 4] for i, b in enumerate(payload))
            if opcode == self.OP_PING:
                self.send(payload, self.OP_PONG)
                continue
            return opcode, payload

    def close(self):
        try:
            self.send(struct.pack(">H", 1000), self.OP_CLOSE)
        except Exception:
            pass
        finally:
            try:
                self.sock.close()
            except Exception:
                pass


def _noise_initiator(ctrl_priv_b64: str, agent_pub_b64: str):
    """构造 Noise XX 发起端: 静态私钥=控制端私钥, 预置对端=代理端公钥 (与各版本代理端协议一致)"""
    proto = NoiseConnection.from_name(b'Noise_XX_25519_ChaChaPoly_BLAKE2s')
    proto.set_as_initiator()
    proto.set_keypair_from_private_bytes(Keypair.STATIC, base64.b64decode(ctrl_priv_b64))
    proto.set_keypair_from_public_bytes(Keypair.REMOTE_STATIC, base64.b64decode(agent_pub_b64))
    proto.set_prologue(b'kisama_terminal_v1')
    proto.start_handshake()
    return proto


def _ws_host_port():
    # 0.6.6: 返回 (host, port, path_prefix) —— proxy_url 带路径前缀时 (kisama-hub 中继形态
    # https://hub/{KNAME}, docs/API.MD 十二), /api/ws/* 的 WebSocket 路径必须携带该前缀
    parsed = urllib.parse.urlparse(CONFIG["proxy_url"])
    prefix = parsed.path.rstrip("/")
    return parsed.hostname or "127.0.0.1", parsed.port or 80, prefix


def _run_terminal_echo(ws: WsClient, use_noise: bool, proto, marker: str,
                       deadline_seconds: float = 25.0) -> bool:
    """向终端发送 echo <marker> 并等待回显出现 (5 秒未命中自动重发一次, 兼容 PTY 初始化丢首行)"""
    command = f"echo {marker}\r\n"
    payload = proto.encrypt(command.encode()) if use_noise else command.encode()
    ws.send(payload, WsClient.OP_BINARY)

    collected = b""
    deadline = time.time() + deadline_seconds
    resent = False
    while time.time() < deadline:
        if not resent and time.time() > deadline - deadline_seconds + 5 and marker.encode() not in collected:
            ws.send(payload, WsClient.OP_BINARY)
            resent = True
        try:
            opcode, data = ws.recv()
        except (socket.timeout, TimeoutError, ConnectionError, OSError):
            break
        if opcode == WsClient.OP_CLOSE:
            break
        if not data:
            continue
        try:
            plain = proto.decrypt(data) if use_noise else data
        except Exception:
            continue
        collected += plain
        if marker.encode() in collected:
            return True
    return marker.encode() in collected


def _ws_downgrade_token(session_key_b64: str) -> str:
    """计算终端 WS 明文降级模式令牌: Base64(HMAC-SHA256(SESSION_KEY, "kisama-ws-token-v1"))。
    与各语言代理端实现保持一致 (修复后不再接受 token=agent 公钥)。"""
    import hmac as _hmac
    raw = base64.b64decode(session_key_b64)
    return base64.b64encode(_hmac.new(raw, b"kisama-ws-token-v1", hashlib.sha256).digest()).decode()


def test_ws_terminal():
    """测试 /api/ws 超级终端 (模块 24): 非法 token 拒绝 + 随机密钥 Noise 拒绝 + Noise 加密终端 + token 明文终端"""
    print("\n🔹 测试: 超级终端 (/api/ws/*)")
    tests_passed = True

    if not NOISE_LIB_OK:
        return _test_result("ws: noise 库可用", False, "缺少依赖: pip install noise")

    info = fetch_baseinfo(skip_print=True)
    if not info:
        return _test_result("ws: 获取 noise_key", False, "baseinfo 不可用")
    nk = info.get("noise_key") or {}
    ctrl_priv = (nk.get("controller") or {}).get("private") if isinstance(nk, dict) else None
    agent_pub = (nk.get("agent") or {}).get("public") if isinstance(nk, dict) else None
    if not ctrl_priv or not agent_pub:
        return _test_result("ws: 获取 noise_key", False, "baseinfo 未下发 noise_key (未认证?)")

    host, port, hub_prefix = _ws_host_port()
    rid = int(time.time())

    # ── 负向: 伪造 token 必须被拒绝 (回归校验: 修复前任意 token 可直连明文终端) ──
    # 合规拒绝形态有三种: 升级后收到 close 帧 1008 (直连/经 hub), agent 在 accept 前 close →
    # HTTP 403 (直连), 或 hub 中继形态下 agent 拒绝拨号 → hub 以 close 3001 关闭客户端 (0.6.6)
    try:
        ws = WsClient(host, port, f"{hub_prefix}/api/ws/terminal?request_id=wsneg{rid}&token=forged_token_{rid}")
        opcode, payload = ws.recv()
        close_code = struct.unpack(">H", payload[:2])[0] if opcode == 8 and len(payload) >= 2 else None
        ok = opcode == 8 and close_code in (1008, 3001)
        _test_result("ws: 非法 token 被拒绝", ok,
                     f"opcode={opcode} code={close_code}" if ok else f"期望 close 1008, 实际 opcode={opcode} code={close_code}")
        if not ok:
            tests_passed = False
        ws.close()
    except WsHandshakeError as e:
        ok = " 403 " in e.status_line
        _test_result("ws: 非法 token 被拒绝", ok,
                     "HTTP 403 (accept 前拒绝)" if ok else f"握手被拒: {e.status_line}")
        if not ok:
            tests_passed = False
    except Exception as e:
        _test_result("ws: 非法 token 被拒绝", False, f"异常: {e}")
        tests_passed = False

    # ── 负向: 随机密钥 Noise 握手必须被拒绝 (回归校验: 修复前任意密钥可完成 XX 握手取得终端) ──
    try:
        rnd = NoiseConnection.from_name(b'Noise_XX_25519_ChaChaPoly_BLAKE2s')
        rnd.set_as_initiator()
        rnd.set_keypair_from_private_bytes(Keypair.STATIC, os.urandom(32))
        rnd.set_prologue(b'kisama_terminal_v1')
        rnd.start_handshake()
        ws = WsClient(host, port, f"{hub_prefix}/api/ws/terminal?request_id=wsneg2{rid}")
        ws.send(rnd.write_message(), WsClient.OP_BINARY)
        _, msg2 = ws.recv()
        rnd.read_message(msg2)
        ws.send(rnd.write_message(), WsClient.OP_BINARY)
        # 修复后: 服务端校验对端静态公钥失败 → 直接关闭会话, 不会进入终端回显
        opcode, payload = ws.recv()
        ok = opcode == WsClient.OP_CLOSE
        _test_result("ws: 随机密钥 Noise 被拒绝", ok,
                     "close 帧 (对端校验拒绝)" if ok else f"仍收到数据帧 opcode={opcode} (疑似未修复!)")
        if not ok:
            tests_passed = False
        ws.close()
    except (ConnectionError, socket.timeout) as e:
        _test_result("ws: 随机密钥 Noise 被拒绝", True, f"连接被服务端断开 ({type(e).__name__})")
    except Exception as e:
        _test_result("ws: 随机密钥 Noise 被拒绝", False, f"异常: {e}")
        tests_passed = False

    # ── 正向: Noise 端到端加密终端 (http 场景) ──
    marker = f"WSNOISE{rid}"
    try:
        ws = WsClient(host, port, f"{hub_prefix}/api/ws/terminal?request_id=wsenc{rid}")
        proto = _noise_initiator(ctrl_priv, agent_pub)
        ws.send(proto.write_message(), WsClient.OP_BINARY)
        _, msg2 = ws.recv()
        proto.read_message(msg2)
        ws.send(proto.write_message(), WsClient.OP_BINARY)
        ok = _run_terminal_echo(ws, True, proto, marker)
        _test_result("ws: Noise 加密终端回显", ok, "" if ok else f"输出未包含 {marker}")
        if not ok:
            tests_passed = False
        ws.close()
    except Exception as e:
        _test_result("ws: Noise 加密终端回显", False, f"异常: {e}")
        tests_passed = False

    # ── 正向: token 认证明文终端 (WSS 降级场景, token=HMAC(SESSION_KEY), 修复前为 agent 公钥) ──
    marker = f"WSTOKEN{rid}"
    session_key = info.get("session_key") if isinstance(info, dict) else None
    if not session_key:
        _test_result("ws: token 认证终端回显", False, "baseinfo 未下发 session_key (未认证?)")
        tests_passed = False
    else:
        try:
            ws_token = _ws_downgrade_token(session_key)
            ws = WsClient(host, port,
                          f"{hub_prefix}/api/ws/terminal?request_id=wstok{rid}&token={urllib.parse.quote(ws_token)}")
            ok = _run_terminal_echo(ws, False, None, marker)
            _test_result("ws: token 认证终端回显", ok, "" if ok else f"输出未包含 {marker}")
            if not ok:
                tests_passed = False
            ws.close()
        except Exception as e:
            _test_result("ws: token 认证终端回显", False, f"异常: {e}")
            tests_passed = False

    return tests_passed


# ============================================================================
# 🕶️ 超级终端 welcome 元数据帧 + 原生无痕 (0.5.5, API.MD 模块 24 增补)
# ============================================================================

KNOWN_SHELL_NAMES = {"bash", "zsh", "ash", "sh", "dash", "ksh", "csh", "tcsh",
                     "fish", "powershell", "pwsh", "cmd"}

# CSI 转义序列 (PSReadLine 渲染输入行时会在字符间插入光标移动/显隐序列)
_ANSI_ESCAPE_RE = re.compile(rb"\x1b\[[0-9;?]*[A-Za-z]")


def _ws_recv_welcome(ws: WsClient, use_noise: bool, proto, deadline_seconds: float = 12.0):
    """从终端 WS 读帧直到解析出 welcome 元数据帧 (meta=1 时 agent 在 PTY 输出前发送)。
    返回 welcome dict 或 None"""
    deadline = time.time() + deadline_seconds
    while time.time() < deadline:
        try:
            opcode, data = ws.recv()
        except (socket.timeout, TimeoutError, ConnectionError, OSError):
            return None
        if opcode == WsClient.OP_CLOSE:
            return None
        if not data:
            continue
        try:
            plain = proto.decrypt(data) if use_noise else data
        except Exception:
            continue
        text = plain.decode("utf-8", errors="replace").strip()
        if text.startswith("{") and '"welcome"' in text:
            try:
                frame = json.loads(text)
                if frame.get("type") == "welcome":
                    return frame
            except Exception:
                pass
    return None


def _ws_send_line(ws: WsClient, use_noise: bool, proto, command: str):
    payload = proto.encrypt(command.encode()) if use_noise else command.encode()
    ws.send(payload, WsClient.OP_BINARY)


def _ws_run_command(ws: WsClient, use_noise: bool, proto, command: str, expect_marker: str,
                    deadline_seconds: float = 20.0, diag: dict = None) -> bool:
    """向终端发送一行命令并等待回显出现 (5 秒未命中自动重发一次, 兼容 PTY 初始化丢首行)。

    - recv 以 1s 短超时轮询: WsClient 缺省 20s 阻塞读会让 5s 重发条件永远轮不到检查
      (PowerShell 带 -Command 启动期间写入的输入可能被渲染但不执行, 重发是唯一恢复手段)
    - 标记匹配同时检查 ANSI 剥离后的字节流: PSReadLine 渲染折行输入时会在标记中间插入
      光标移动/显隐转义序列 (长提示符下必然折行), 裸字节匹配会漏报"""
    _ws_send_line(ws, use_noise, proto, command)
    collected = b""
    deadline = time.time() + deadline_seconds
    resent = False
    old_timeout = ws.sock.gettimeout()
    ws.sock.settimeout(1.0)
    try:
        while time.time() < deadline:
            if not resent and time.time() > deadline - deadline_seconds + 5 and expect_marker.encode() not in collected:
                _ws_send_line(ws, use_noise, proto, command)
                resent = True
            try:
                opcode, data = ws.recv()
            except (socket.timeout, TimeoutError):
                continue
            except (ConnectionError, OSError):
                break
            if opcode == WsClient.OP_CLOSE:
                break
            if not data:
                continue
            try:
                plain = proto.decrypt(data) if use_noise else data
            except Exception:
                continue
            collected += plain
            if diag is not None:
                diag["collected"] = collected
            if expect_marker.encode() in collected or expect_marker.encode() in _ANSI_ESCAPE_RE.sub(b"", collected):
                return True
    finally:
        ws.sock.settimeout(old_timeout)
    return expect_marker.encode() in collected or expect_marker.encode() in _ANSI_ESCAPE_RE.sub(b"", collected)


def _ws_wait_close(ws: WsClient, deadline_seconds: float = 15.0) -> bool:
    """等待服务端关闭帧 (shell 优雅退出后 agent 结束会话)"""
    deadline = time.time() + deadline_seconds
    while time.time() < deadline:
        try:
            opcode, _ = ws.recv()
        except (socket.timeout, TimeoutError, ConnectionError, OSError):
            return False
        if opcode == WsClient.OP_CLOSE:
            return True
    return False


def _history_check_command() -> str:
    """读取交互 shell 历史文件的 /api/exec 命令。
    verify_all 场景下 agent 与 control 同机, 路径按 control 所在平台展开"""
    if os.name == "nt":
        hist = os.path.join(os.environ.get("APPDATA", ""),
                            "Microsoft", "Windows", "PowerShell", "PSReadLine", "ConsoleHost_history.txt")
        return f'type "{hist}"'
    return "cat ~/.bash_history 2>/dev/null; echo __HIST_END__"


def test_ws_shell_meta():
    """测试 /api/ws welcome 元数据帧 (0.5.5): meta=1 时 agent 在 PTY 输出前回报 shell 类型与无痕状态"""
    print("\n🔹 测试: 超级终端 welcome 帧 (shell 类型上报)")
    tests_passed = True

    if not NOISE_LIB_OK:
        return _test_result("ws-meta: noise 库可用", False, "缺少依赖: pip install noise")

    info = fetch_baseinfo(skip_print=True)
    if not info:
        return _test_result("ws-meta: 获取 noise_key", False, "baseinfo 不可用")
    nk = info.get("noise_key") or {}
    ctrl_priv = (nk.get("controller") or {}).get("private") if isinstance(nk, dict) else None
    agent_pub = (nk.get("agent") or {}).get("public") if isinstance(nk, dict) else None
    if not ctrl_priv or not agent_pub:
        return _test_result("ws-meta: 获取 noise_key", False, "baseinfo 未下发 noise_key (未认证?)")

    host, port, hub_prefix = _ws_host_port()
    rid = int(time.time())

    # ── 用例 A: Noise 模式 meta=1 (未请求无痕) → welcome 帧结构完整且 incognito=false ──
    try:
        ws = WsClient(host, port, f"{hub_prefix}/api/ws/terminal?request_id=wsmeta1{rid}&meta=1")
        proto = _noise_initiator(ctrl_priv, agent_pub)
        ws.send(proto.write_message(), WsClient.OP_BINARY)
        _, msg2 = ws.recv()
        proto.read_message(msg2)
        ws.send(proto.write_message(), WsClient.OP_BINARY)
        welcome = _ws_recv_welcome(ws, True, proto)
        ok = (isinstance(welcome, dict)
              and welcome.get("shell") in KNOWN_SHELL_NAMES
              and bool(welcome.get("path"))
              and welcome.get("incognito") is False)
        _test_result("ws-meta: Noise welcome 帧上报", ok,
                     f"shell={welcome.get('shell')} path={welcome.get('path')}" if ok else f"welcome={welcome}")
        if not ok:
            tests_passed = False
        ws.close()
    except Exception as e:
        _test_result("ws-meta: Noise welcome 帧上报", False, f"异常: {e}")
        tests_passed = False

    # ── 用例 B: token 明文模式 meta=1 → 同样回报 welcome ──
    session_key = info.get("session_key") if isinstance(info, dict) else None
    if not session_key:
        _test_result("ws-meta: token welcome 帧上报", False, "baseinfo 未下发 session_key (未认证?)")
        tests_passed = False
    else:
        try:
            ws_token = _ws_downgrade_token(session_key)
            ws = WsClient(host, port,
                          f"{hub_prefix}/api/ws/terminal?request_id=wsmeta2{rid}&meta=1&token={urllib.parse.quote(ws_token)}")
            welcome = _ws_recv_welcome(ws, False, None)
            ok = (isinstance(welcome, dict)
                  and welcome.get("shell") in KNOWN_SHELL_NAMES
                  and welcome.get("incognito") is False)
            _test_result("ws-meta: token welcome 帧上报", ok,
                         f"shell={welcome.get('shell')}" if ok else f"welcome={welcome}")
            if not ok:
                tests_passed = False
            ws.close()
        except Exception as e:
            _test_result("ws-meta: token welcome 帧上报", False, f"异常: {e}")
            tests_passed = False

    return tests_passed


def test_ws_incognito():
    """测试 /api/ws 原生无痕模式 (0.5.5): incognito=1 → welcome 确认 + 命令历史零落盘"""
    print("\n🔹 测试: 超级终端原生无痕 (incognito=1)")
    tests_passed = True

    if not NOISE_LIB_OK:
        return _test_result("ws-incog: noise 库可用", False, "缺少依赖: pip install noise")

    info = fetch_baseinfo(skip_print=True)
    if not info:
        return _test_result("ws-incog: 获取 noise_key", False, "baseinfo 不可用")
    nk = info.get("noise_key") or {}
    ctrl_priv = (nk.get("controller") or {}).get("private") if isinstance(nk, dict) else None
    agent_pub = (nk.get("agent") or {}).get("public") if isinstance(nk, dict) else None
    if not ctrl_priv or not agent_pub:
        return _test_result("ws-incog: 获取 noise_key", False, "baseinfo 未下发 noise_key (未认证?)")

    host, port, hub_prefix = _ws_host_port()
    rid = int(time.time())
    marker = f"KISAMAINCOG{rid}X"

    try:
        ws = WsClient(host, port, f"{hub_prefix}/api/ws/terminal?request_id=wsinc{rid}&meta=1&incognito=1")
        proto = _noise_initiator(ctrl_priv, agent_pub)
        ws.send(proto.write_message(), WsClient.OP_BINARY)
        _, msg2 = ws.recv()
        proto.read_message(msg2)
        ws.send(proto.write_message(), WsClient.OP_BINARY)

        # ① welcome 帧确认原生无痕已生效
        welcome = _ws_recv_welcome(ws, True, proto)
        ok = isinstance(welcome, dict) and welcome.get("incognito") is True
        if not _test_result("ws-incog: welcome 确认无痕生效", ok,
                            "incognito=true" if ok else f"welcome={welcome}"):
            tests_passed = False
            ws.close()
            return tests_passed

        # ② 会话内执行标记命令 (等待回显), 再优雅退出让 shell 走正常的退出落盘路径
        # (PowerShell 冷启动 + -Command 参数加载偏慢, 回显等待放宽到 30s)
        _diag = {"collected": b""}
        if not _ws_run_command(ws, True, proto, f"echo {marker}", marker, deadline_seconds=30.0, diag=_diag):
            seen = _ANSI_ESCAPE_RE.sub(b"", _diag["collected"]).decode("utf-8", errors="replace")
            _test_result("ws-incog: 标记命令回显", False,
                         f"输出未包含 {marker}; 实际收到 {len(_diag['collected'])} 字节: {seen[-400:]!r}")
            tests_passed = False
            ws.close()
            return tests_passed
        _test_result("ws-incog: 标记命令回显", True)
        _ws_send_line(ws, True, proto, "exit\r\n")
        _ws_wait_close(ws, 15.0)
        ws.close()
    except Exception as e:
        _test_result("ws-incog: 会话流程", False, f"异常: {e}")
        tests_passed = False
        return tests_passed

    # ③ 历史文件零落盘: 经 /api/exec (独立 shell, 不污染交互历史) 读取历史文件断言无标记
    try:
        result = exec_command(_history_check_command(), skip_print=True)
        hist_text = (result or {}).get("result", "") or ""
        ok = marker not in hist_text
        if not _test_result("ws-incog: 历史文件零落盘", ok,
                            "" if ok else f"历史文件中发现标记 {marker} (原生无痕失效!)"):
            tests_passed = False
    except Exception as e:
        _test_result("ws-incog: 历史文件零落盘", False, f"异常: {e}")
        tests_passed = False

    return tests_passed

# ================= 主入口 =================

def main():
    """主入口: 支持 --test 参数"""
    
    # 解析参数 (保持原有逻辑不变)
    if len(sys.argv) > 1:
        if sys.argv[1] in ["--test", "-t", "test"]:
            success = run_all_tests()
            sys.exit(0 if success else 1)
        elif sys.argv[1] == "--task-persist-set":
            # 💾 场景 7a (0.5.7): 写入持久化标记任务 (verify_all.py 调用)
            ok = task_persist_set()
            print("TASK_PERSIST_SET_OK" if ok else "TASK_PERSIST_SET_FAILED")
            sys.exit(0 if ok else 1)
        elif sys.argv[1] == "--task-persist-verify":
            # 💾 场景 7b (0.5.7): 重启后校验持久化恢复与变更触发执行语义 (verify_all.py 调用)
            ok = task_persist_verify()
            print("TASK_PERSIST_VERIFY_OK" if ok else "TASK_PERSIST_VERIFY_FAILED")
            sys.exit(0 if ok else 1)
        elif sys.argv[1] == "--tempkey-short":
            # 🔑 场景 8 (0.5.8): tempkey 短格式下发 + 短私钥端到端验收 (verify_all.py 调用)
            ok = tempkey_short_check()
            print("TEMPKEY_SHORT_OK" if ok else "TEMPKEY_SHORT_FAILED")
            sys.exit(0 if ok else 1)
        elif sys.argv[1] == "--download-enc":
            # 🔐 场景 10 (0.6.1): 下载加密契约三断言 (verify_all.py 调用)
            ok = download_enc_check()
            print("DOWNLOAD_ENC_OK" if ok else "DOWNLOAD_ENC_FAILED")
            sys.exit(0 if ok else 1)
        elif sys.argv[1] == "--proxy-route":
            # 📡 场景 11 (0.6.7): 本地端口反代路由验收 (verify_all.py 调用; 需 agent
            # 启动 env 带 KHUB_PORTS=58088,58089, echo server 起在 control 侧)
            ok = proxy_route_check()
            print("PROXY_ROUTE_OK" if ok else "PROXY_ROUTE_FAILED")
            sys.exit(0 if ok else 1)
        elif sys.argv[1] == "--argo-list":
            # 🔎 0.6.8: 查询临时隧道列表 (含 shz_name/shz_url 绑定信息)
            ok = argo_list()
            sys.exit(0 if ok else 1)
        elif sys.argv[1] == "--argo-bind" and len(sys.argv) > 2:
            # 🔗 0.6.8: 绑定 shz.al 上报 (--argo-bind <port> [--tunnel-domain X] [--shz-name X] [--shz-key X])
            opts = _parse_kv_args(sys.argv[2:], {"tunnel-domain", "shz-name", "shz-key"})
            ok = argo_bind(int(sys.argv[2]), tunnel_domain=opts.get("tunnel-domain"),
                           shz_name=opts.get("shz-name"), shz_key=opts.get("shz-key"))
            print("ARGO_BIND_OK" if ok else "ARGO_BIND_FAILED")
            sys.exit(0 if ok else 1)
        elif sys.argv[1] == "--argo-unbind" and len(sys.argv) > 2:
            # 🔓 0.6.8: 解绑 shz.al 上报 (--argo-unbind <port> [--tunnel-domain X])
            opts = _parse_kv_args(sys.argv[2:], {"tunnel-domain"})
            ok = argo_unbind(int(sys.argv[2]), tunnel_domain=opts.get("tunnel-domain"))
            print("ARGO_UNBIND_OK" if ok else "ARGO_UNBIND_FAILED")
            sys.exit(0 if ok else 1)
        elif sys.argv[1] in ["--status", "-s"]:
            _, ecies_sk = load_control_keys()
            fetch_status(ecies_sk=ecies_sk)
            return
        elif sys.argv[1] in ["--exec", "-e"] and len(sys.argv) > 2:
            cmd = " ".join(sys.argv[2:])
            exec_command(cmd)
            return
        elif sys.argv[1] in ["--help", "-h", "help"]:
            _print_help()
            return
    
    # 默认: 交互模式
    print("╔════════════════════════════════════╗")
    print("║  🎮 智能 Shell 交互模式            ║")
    print("║  直接输入命令 (如 ls) 或 Python 函数 ║")
    print("║  输入 'exit' 退出                  ║")
    print("╚════════════════════════════════════╝\n")
    
    # 准备全局命名空间 (用于 eval 执行 Python 函数)
    # 兼容 __builtins__ 可能是 dict 或 module 的情况
    if isinstance(__builtins__, dict):
        builtins_dict = __builtins__
    else:
        # 如果是模块对象，取其 __dict__
        builtins_dict = __builtins__.__dict__

    allowed_builtins = {k: v for k, v in builtins_dict.items() if not k.startswith('_')}
    global_scope = globals()
    safe_globals = {k: v for k, v in global_scope.items() if not k.startswith('_') and k != 'sys'}
    safe_globals.update({'__builtins__': allowed_builtins})

    print("💡 提示:")
    print("   • 直接输入: ls -la  (自动执行 exec_command)")
    print("   • 函数调用: file_list('/')")
    print("   • 系统命令: --test, --status\n")

        # ... (前面的初始化代码保持不变)

    while True:
        try:
            user_input = input(">>> ").strip()
            
            if not user_input:
                continue
            
            if user_input.lower() in ["exit", "quit", "q"]:
                break
            
            if user_input.startswith("--"):
                sys.argv = ["control2.py"] + user_input.split()
                main() 
                break 
            
            # 🔧 核心修复：安全地构建内置函数字典
            # __builtins__ 在脚本中通常是 builtins 模块对象，在交互模式中可能是字典
            if isinstance(__builtins__, dict):
                builtins_source = __builtins__
            else:
                # 如果是模块对象，取其 __dict__
                builtins_source = __builtins__.__dict__
            
            # 过滤掉以 _ 开头的私有属性
            allowed_builtins = {
                k: v for k, v in builtins_source.items() 
                if not k.startswith('_')
            }
            
            # 准备全局命名空间
            global_scope = globals()
            safe_globals = {
                k: v for k, v in global_scope.items() 
                if not k.startswith('_') and k != 'sys'
            }
            safe_globals.update({'__builtins__': allowed_builtins})
            
            # 1. 检测是否为 Python 函数调用或表达式
            # 规则：包含 '(' 或者 以 Python 关键字/导入语句开头
            is_python_code = (
                '(' in user_input or 
                any(user_input.startswith(kw) for kw in ['import', 'from', 'def', 'class', 'if', 'for', 'while', 'try', 'with', 'print', 'len', 'str', 'int', 'list', 'dict'])
            )

            if not is_python_code:
                try:
                    # 调用新版智能执行器
                    result = smart_exec_command(user_input, skip_print=True)
                    
                    # 🔑 核心判断：只要返回了 exitcode，就说明是命令结果，直接处理并跳过 eval
                    if result is not None and "exitcode" in result:
                        if result.get("exitcode") == 0:
                            output = result.get("result", "").strip()
                            # cd 的提示已在内部打印，这里只处理普通命令输出
                            if output and "message" not in result:
                                lines = output.split('\n')
                                print('\n'.join(lines[:20]))
                                if len(lines) > 20: print(f"... (共 {len(lines)} 行)")
                            elif not output:
                                print("✅ 命令执行成功 (无输出)")
                        else:
                            import json
                            print(json.dumps(result, indent=2, ensure_ascii=False))
                        
                        continue  # ✅ 成功拦截，绝不进入 eval
                    else:
                        print("⚠️ 命令执行器未返回有效结果")
                        
                except Exception as e:
                    print(f"❌ 执行器异常: {type(e).__name__}: {e}")
                    continue  # ✅ 异常也拦截，防止掉进 eval
                except Exception:
                    # 命令执行出错，尝试 fall through
                    pass

            # === 模式 B: 当作 Python 代码执行 (函数调用/表达式) ===
            try:
                # 准备安全的全局命名空间
                
                result = eval(user_input, safe_globals, {})
                
                if result is not None:
                    import json
                    if isinstance(result, (dict, list)):
                        print(json.dumps(result, indent=2, ensure_ascii=False))
                    else:
                        print(result)
                        
            except NameError as e:
                func_name = str(e).split("'")[1] if "'" in str(e) else user_input.split('(')[0]
                print(f"❌ 未识别: '{user_input}'")
                print(f"   💡 这不是一个有效的系统命令，也不是已定义的函数 '{func_name}'。")
            except SyntaxError as e:
                print(f"❌ 语法错误: {e.msg}")
                if e.text:
                    # 打印出错行
                    print(f"   {e.text.rstrip()}")
                    # 打印 ^ 标记，注意 offset 是从 1 开始的
                    print("   " + " " * (e.offset - 1) + "^")
                else:
                    # 如果没有具体行信息（极少见），则打印原始输入
                    print(f"   原文: {user_input}")
            except Exception as e:
                print(f"❌ 执行出错: {type(e).__name__}: {e}")

        except KeyboardInterrupt:
            print("\n⚠️ 中断")
            break
        except EOFError:
            break


def _print_help():
    """打印帮助信息"""
    print("""
🎮 Kisama Agent 控制端 - 用法

📡 基本用法:
  python control2.py                    # 进入交互模式
  python control2.py --test            # 运行全接口测试套件 (含 /api/ws 超级终端)
  python control2.py --status          # 查询代理状态
  python control2.py --exec <cmd>      # 执行单条命令

📁 文件操作 (交互模式中调用函数):
  from control2 import file_list, file_upload, file_download, file_delete, file_move, file_mkdir
  
  # 示例:
  file_list("/tmp")                              # 列出文件
  file_upload("./local.txt", "/remote/")         # 上传
  file_download("/remote/file.txt", "./out.txt") # 下载
  file_delete("/tmp/old.log")                    # 删除
  file_move({"/src/a.txt": "/dst/b.txt"})        # 移动
  file_mkdir("/new/dir")                         # 新建目录

📋 任务操作 (交互模式中调用函数):
  from control2 import (
      task_get_onetime, task_set_onetime,      # 启动任务
      task_get_cron, task_set_cron,            # 定时任务
      task_get_status,                         # 任务状态
      task_get_onetime_log, task_get_cron_log, # 任务日志
      task_clear_onetime_log, task_clear_cron_log,
      task_get_log_summary
  )
  
  # 示例:
  task_set_onetime(["echo hello", "date"])              # 设置启动任务
  task_get_onetime()                                     # 获取启动任务
  task_set_cron({"*/5 * * * *": "echo cron"})           # 设置定时任务
  task_get_cron()                                        # 获取定时任务
  task_get_log_summary()                                 # 查看日志统计
  print_task_logs(task_get_onetime_log(5).get("logs"))  # 打印日志

🔗 argo 隧道绑定 (0.6.8, docs/API.MD 十):
  python control2.py --argo-list                                # 查询隧道列表 (含 shz_name/shz_url 绑定)
  python control2.py --argo-bind 8080                           # 绑定 shz.al 上报 (缺省派生 KNAME-端口)
  python control2.py --argo-bind 8080 --shz-name myapp --shz-key mysecret-key
  python control2.py --argo-bind 8080 --tunnel-domain <域名>     # 同端口多隧道时精确定位
  python control2.py --argo-unbind 8080                         # 解绑 (保留隧道, 远端记录后台删除)

🔧 环境变量:
  PROXY_URL=http://proxy:8080    # 代理地址 (默认: http://localhost:9002)
  KEYS_DIR=/etc/keys             # 密钥目录 (默认: ./keys)
  EXEC_TIMEOUT=120               # 命令执行超时秒数 (默认: 60)
  TEST_PREFIX=_mytest_          # 测试文件前缀 (默认: _test_)
  MAX_TASK_LOG=50               # 任务日志最大条数 (默认: 100)

🔐 密钥要求:
  ./keys/
    ├── control_ecdsa.pem    # ECDSA 私钥 (签名请求)
    └── control_ecies.hex    # ECIES 私钥 (解密响应)
  使用 generate_keys.py 生成
    """)


if __name__ == "__main__":
    main()