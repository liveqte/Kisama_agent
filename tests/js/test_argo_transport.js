#!/usr/bin/env node
// Argo 隧道 transport 字段基准对照 (docs/API.MD 端点 27/28/29) 离线单元测试 (js 版):
// js 是唯一在 GET 列表与 POST 创建两端点都输出 tunnels[].transport 的端, 本文件把 js 的真实行为
// 固化为基准, 供 py / java / java11 对齐:
// 1. ArgoTunnelManager 层: create 的 quic 实参 → entry.transport ('h2'|'quic'), list() 每条携带 transport
// 2. QUIC 连续建连失败达阈值自动回退 h2: entry.transport 变为 'h2', list() 同步反映; 回退后不再尝试 QUIC
// 3. 注册失败不计入传输回退 (kmode 待注册条目 transport 保持 quic, 且不出现在 list)
// 4. 回环 HTTP 层 (真实 main() + 验签 + 加密响应): GET /api/argo 列表项与 POST /api/argo 创建响应
//    均含 transport, 取值恒为 'h2' | 'quic' (quic 接受 true / 1 / 'true', 其余按 h2)
// 5. DELETE /api/argo 的 tunnels[] 明细 "结构同 GET" → 同样携带 transport
// 6. POST/DELETE /api/argo/bind 响应按契约不含 transport (端点 30/31 字段表未定义, 非遗漏)
// 全程离线: 注册 (_requester) / h2 边缘 (_connectEdge/_H2Connection) 走实例注入缝; QUIC 边缘
// (connectEdgeQuic 为模块级函数, 无实例缝) 经 QuicConnection.prototype.connect 打桩直接拒绝 ——
// 不创建 UDP socket、不向任何外网发包。文末守卫断言: 0 个真实 UDP socket、0 条非回环 TCP 连接。
'use strict';
const path = require('path');
const crypto = require('crypto');
const http = require('http');
const net = require('net');
const dgram = require('dgram');
const assert = require('assert');
const { once } = require('events');

// 阈值调低到 2、退避调低到 1s, 让 QUIC 回退在测试窗口内完成 (必须在 require agent.js 之前设置)
process.env.KISAMA_ARGO_REREGISTER_AFTER = '2';
process.env.KISAMA_ARGO_RETRY_BASE_SECONDS = '1';
process.env.KISAMA_ARGO_RETRY_MAX_SECONDS = '1';

const agentPath = path.join(__dirname, '..', '..', 'js', 'agent.js');
const {
  main, Config, TaskStore, ArgoTunnelManager, QuicConnection, argoReregisterAfter,
} = require(agentPath);

const logger = { debug() {}, info() {}, warning() {} };
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const TRANSPORTS = ['h2', 'quic'];
const isTransport = (value) => typeof value === 'string' && TRANSPORTS.includes(value);

// 🛡️ 外网守卫: 全程任何真实 UDP socket 创建 (QUIC 边缘建连) 与非回环 TCP 连接都记为违规, 文末断言
let realUdpSockets = 0;
const nonLoopbackTcp = [];
const origCreateSocket = dgram.createSocket;
const origNetConnect = net.connect;
dgram.createSocket = function (...args) { realUdpSockets += 1; return origCreateSocket.apply(this, args); };
net.connect = function (...args) {
  const options = (args[0] && typeof args[0] === 'object') ? args[0] : {};
  const host = String(options.host || options.hostname || 'localhost');
  if (host !== '127.0.0.1' && host !== 'localhost' && host !== '::1') nonLoopbackTcp.push(host);
  return origNetConnect.apply(this, args);
};

async function waitFor(predicate, timeout = 15000, step = 50) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    if (predicate()) return true;
    await sleep(step);
  }
  return false;
}

// 注册与 h2 边缘全走注入缝: 注册成功, 连接恒未注册即失败 (模拟 edge 不可达)
function stubManagerNetwork(manager, hostname) {
  manager._requester = async () => [hostname, 'tag', Buffer.alloc(32), Buffer.alloc(16)];
  manager._connectEdge = async () => ({ destroy() {} });
  manager._H2Connection = class {
    constructor() { this.registered = false; }
    async run() { throw new Error('edge unreachable (simulated)'); }
  };
}

// 停止并等待守护循环真正退出: 只置 stopped 标记而不 await runPromise 是有竞争的 —— 循环可能正卡在
// 退避 sleep 里, 等原型打桩被 finally 还原后才醒来, 以真实 connectEdgeQuic 建真实 UDP socket (实测复现)
async function stopAll(manager) {
  const pending = [];
  for (const entries of manager.tunnels.values()) {
    for (const entry of entries) {
      entry.stopped = true;
      pending.push(entry.runPromise);
    }
  }
  for (const promise of pending) {
    if (promise) await promise.catch(() => {});
  }
}

// QUIC 边缘打桩 (文件级, 装上后不再还原): connectEdgeQuic 是模块级函数 (无实例注入缝), 它 new
// QuicConnection 后调 connect()。让 connect() 直接拒绝 → 不创建 UDP socket、不发包, 且与"边缘建连失败"
// 在 _runLoop 眼里同构。
// ⚠️ 必须全程常驻而非按用例装/卸: 守护循环是异步的, 按用例 finally 还原原型后, 仍在退避 sleep 中的
// 失效循环醒来会以真实 connectEdgeQuic 建真实 UDP socket (实测复现, 曾触发文末外网守卫)。
const quicStub = { attempts: 0 };
QuicConnection.prototype.connect = function () {
  quicStub.attempts += 1;
  return Promise.reject(new Error('edge connect failed (simulated)'));
};

// ---------------------------------------------------------------------------
// 1. ArgoTunnelManager 层: entry.transport 初值 + list() 携带
// ---------------------------------------------------------------------------
async function testManagerTransport() {
  const manager = new ArgoTunnelManager(logger);
  stubManagerNetwork(manager, 'https://mgr-dom.trycloudflare.com');
  // quic=false → h2
  const entryH2 = await manager.create(59801, true, false);
  assert.strictEqual(entryH2.transport, 'h2', 'quic=false 应为 h2');
  assert.strictEqual(entryH2.quicFailures, 0);
  // quic=true → quic
  const entryQuic = await manager.create(59802, true, true);
  assert.strictEqual(entryQuic.transport, 'quic', 'quic=true 应为 quic');
  // 默认不传 → h2 (create 的 quic 形参缺省 false)
  const entryDefault = await manager.create(59803, true);
  assert.strictEqual(entryDefault.transport, 'h2', '缺省应为 h2');
  // list(): 每条都带 transport 键, 取值恒为 'h2' | 'quic', 且与条目一一对应
  const list = manager.list();
  assert.strictEqual(list.length, 3, 'list 应含全部 3 条');
  const byPort = Object.fromEntries(list.map((t) => [t.port, t]));
  assert.strictEqual(byPort[59801].transport, 'h2');
  assert.strictEqual(byPort[59802].transport, 'quic');
  assert.strictEqual(byPort[59803].transport, 'h2');
  for (const t of list) {
    assert.ok('transport' in t, 'list 条目必须含 transport 键: ' + JSON.stringify(t));
    assert.ok(isTransport(t.transport), 'list 条目 transport 取值必须为 h2|quic: ' + JSON.stringify(t));
  }
  await stopAll(manager);
  console.log('✅ ArgoTunnelManager: quic 实参 → entry.transport (h2|quic) + list() 每条携带 transport');
}

// ---------------------------------------------------------------------------
// 2. QUIC 连续建连失败自动回退 h2
// ---------------------------------------------------------------------------
async function testQuicFallback() {
  const manager = new ArgoTunnelManager(logger);
  stubManagerNetwork(manager, 'https://fb-dom.trycloudflare.com');
  const attemptsBefore = quicStub.attempts;
  const entry = await manager.create(59811, false, true);
  assert.strictEqual(entry.transport, 'quic', '初始应为 quic');
  assert.strictEqual(entry.quicFailures, 0, '初始 quicFailures 为 0');
  assert.strictEqual(manager.list()[0].transport, 'quic', '回退前 list 应为 quic');
  // 连续失败达阈值 → 自动回退 h2
  const fell = await waitFor(() => entry.transport === 'h2');
  assert.ok(fell, 'QUIC 连续建连失败达阈值后应自动回退 h2');
  const attempts = quicStub.attempts - attemptsBefore;
  assert.ok(attempts >= argoReregisterAfter, 'QUIC 建连尝试次数应达阈值 (实际 ' + attempts + ')');
  assert.strictEqual(entry.quicFailures, 0, '回退后 quicFailures 清零');
  assert.strictEqual(manager.list()[0].transport, 'h2', '回退后 list 应为 h2');
  // 回退是单向的: 后续轮次走 h2, 不再尝试 QUIC 建连
  const attemptsAfterFallback = quicStub.attempts;
  await sleep(1500);   // > 退避 1s, 至少再跑一轮
  assert.strictEqual(quicStub.attempts, attemptsAfterFallback, '回退 h2 后不应再尝试 QUIC 建连');
  assert.strictEqual(entry.transport, 'h2', '回退后应保持 h2 (重启进程才恢复 QUIC)');
  await stopAll(manager);
  console.log('✅ QUIC 连续失败自动回退: entry.transport quic → h2, list() 同步反映, 回退后不再尝试 QUIC');
}

// ---------------------------------------------------------------------------
// 3. 注册失败不计入传输回退 (kmode 来源)
// ---------------------------------------------------------------------------
async function testRegisterFailureNoDowngrade() {
  const manager = new ArgoTunnelManager(logger);
  manager._requester = async () => { throw new Error('api.trycloudflare.com unreachable'); };
  const entry = await manager.create(59812, false, true, { source: 'kmode' });
  const kept = await waitFor(() => entry.consecutiveFailures >= 2);
  assert.ok(kept, '守护应持续重试注册');
  assert.strictEqual(entry.transport, 'quic', '注册失败不应降级 transport');
  assert.strictEqual(entry.quicFailures, 0, '注册失败不应累计 QUIC 建连失败');
  assert.deepStrictEqual(manager.list(), [], '待注册条目不出现在列表');
  await stopAll(manager);
  console.log('✅ 注册失败不降级: kmode 待注册条目 transport 保持 quic, 且不出现在 list()');
}

// ---------------------------------------------------------------------------
// 4-6. 回环 HTTP 层: 真实 main() + 验签 + 加密响应
// ---------------------------------------------------------------------------
const configKeys = [
  'DEBUG', 'LOG_LEVEL', 'PORT', 'HOST', 'KMODE', 'KMODE_QUIC', 'DNS_MODE', 'KNAME',
  'ECDSA_PUBLIC_KEY_PEM', 'ECIES_PUBLIC_KEY_PEM', 'SESSION_KEY', 'onetasks', 'crontasks', 'cronloop',
];
const savedConfig = Object.fromEntries(configKeys.map((key) => [key, Config[key]]));
const savedTaskState = TaskStore.state;
const savedKstore = process.env.KSTORE;

let server = null;
let originalListen = null;
let sigintListeners = new Set();
let signingKey = null;
let httpManager = null;   // main() 内部创建的 argoTunnelManager (经原型钩子捕获)

async function startHttpServer() {
  originalListen = http.Server.prototype.listen;
  http.Server.prototype.listen = function (...args) {
    server = this;
    return originalListen.apply(this, args);
  };
  sigintListeners = new Set(process.listeners('SIGINT'));

  const pair = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
  signingKey = pair.privateKey;
  const publicPem = pair.publicKey.export({ type: 'spki', format: 'pem' });
  const eciesPair = crypto.generateKeyPairSync('ec', { namedCurve: 'secp256k1' });
  const eciesB64 = eciesPair.publicKey.export({ type: 'spki', format: 'der' }).subarray(-65).toString('base64');

  Config.DEBUG = false;
  Config.LOG_LEVEL = 3;
  Config.DNS_MODE = 'off';
  Config.PORT = 0;
  Config.HOST = '127.0.0.1';
  Config.KMODE = '0';
  Config.KMODE_QUIC = false;
  Config.KNAME = 'web';   // bind/unbind 用例的缺省派生依赖 KNAME (显式 shz_name 时不依赖, 此处一并设好)
  Config.ECDSA_PUBLIC_KEY_PEM = publicPem;
  Config.ECIES_PUBLIC_KEY_PEM = eciesB64;
  process.env.KSTORE = 'off';
  TaskStore.state = {
    ...savedTaskState, enabled: false, locked: false, path: null, key: null,
    hubregs: [], proxyports: { hub: [], local: [] }, argobinds: []
  };

  await main({ PORT: 0, KMODE: '0', ECDSA_PUBLIC_KEY_PEM: publicPem, ECIES_PUBLIC_KEY_PEM: eciesB64 });
  assert.ok(server, 'HTTP server 未创建');
  if (!server.listening) await once(server, 'listening');
}

async function stopHttpServer() {
  if (httpManager) {
    await stopAll(httpManager);
    httpManager = null;
  }
  if (server) {
    await new Promise((resolve) => server.close(resolve));
    server = null;
  }
  if (originalListen) {
    http.Server.prototype.listen = originalListen;
    originalListen = null;
  }
  for (const listener of process.listeners('SIGINT')) {
    if (!sigintListeners.has(listener)) process.removeListener('SIGINT', listener);
  }
  sigintListeners = new Set();
}

function decryptResponse(text) {
  const container = JSON.parse(Buffer.from(text, 'base64').toString('utf8'));
  const decipher = crypto.createDecipheriv(
    'aes-256-gcm', Buffer.from(Config.SESSION_KEY, 'base64'), Buffer.from(container.nonce, 'base64'));
  decipher.setAuthTag(Buffer.from(container.tag, 'base64'));
  return Buffer.concat([
    decipher.update(Buffer.from(container.ciphertext, 'base64')), decipher.final()
  ]).toString('utf8');
}

function rawRequest(method, route, payload, headers) {
  return new Promise((resolve, reject) => {
    const allHeaders = { ...(headers || {}) };
    if (payload) {
      allHeaders['content-type'] = 'application/json';
      // 必须显式给 content-length: 不给则 Node 走 transfer-encoding: chunked, express.text 不解析
      // 分块体 → 服务端按空体算摘要, 与本端签的 sha256(body) 不符 → 401 Bad signature (实测)
      allHeaders['content-length'] = String(payload.length);
    }
    const req = http.request({
      host: '127.0.0.1', port: server.address().port, path: route, method, headers: allHeaders, agent: false
    }, (res) => {
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => resolve({
        status: res.statusCode, headers: res.headers, text: Buffer.concat(chunks).toString('utf8')
      }));
      res.on('error', reject);
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

// 签名口径 (五端一致): method\npath\nsha256hex(body)\nnonce\ntimestamp, path 不含 query
async function apiRequest(method, route, body) {
  const payload = Buffer.from(JSON.stringify(body || {}));
  const nonce = crypto.randomBytes(16).toString('base64');
  const timestamp = String(Math.floor(Date.now() / 1000));
  const bodyHash = crypto.createHash('sha256').update(payload).digest('hex');
  const message = `${method}\n${route}\n${bodyHash}\n${nonce}\n${timestamp}`;
  const signature = crypto.sign('sha256', Buffer.from(message), signingKey).toString('base64');
  const response = await rawRequest(method, route, payload, {
    'x-nonce': nonce, 'x-timestamp': timestamp, 'x-auth-token': signature
  });
  assert.strictEqual(response.headers['x-encrypted'], 'true', '生产模式响应应加密');
  return { status: response.status, body: JSON.parse(decryptResponse(response.text)) };
}

// 原型钩子: main() 内部 new ArgoTunnelManager() 的实例拿不到引用, 在其首次 create() 时注入 mock 网络层
function installManagerHook() {
  const originalCreate = ArgoTunnelManager.prototype.create;
  ArgoTunnelManager.prototype.create = function (...args) {
    httpManager = this;
    stubManagerNetwork(this, 'https://http-dom.trycloudflare.com');
    return originalCreate.apply(this, args);
  };
  return originalCreate;
}

async function testHttpRoutes() {
  const originalCreate = installManagerHook();
  try {
    await startHttpServer();
    // GET 空列表: 结构正确
    const empty = await apiRequest('GET', '/api/argo');
    assert.strictEqual(empty.status, 200);
    assert.strictEqual(empty.body.status, 'ok');
    assert.strictEqual(empty.body.count, 0);
    assert.deepStrictEqual(empty.body.tunnels, [], '空列表 tunnels 应为 []');
    console.log('✅ GET /api/argo 空列表: {status:ok, count:0, tunnels:[]}');

    // POST 创建: quic 字段取值矩阵 → 响应 transport
    // [port, 请求体 quic 取值 (undefined=不带该键), 期望 transport]
    const cases = [
      [59821, true, 'quic'],
      [59822, undefined, 'h2'],
      [59823, 'true', 'quic'],
      [59824, 1, 'quic'],
      [59825, false, 'h2'],
      [59826, 'yes', 'h2'],     // 非 true/1/'true' 一律按 h2
      [59827, 0, 'h2'],
      [59828, 'TRUE', 'quic'],  // 字符串大小写不敏感
    ];
    const posted = {};
    for (const [port, quicValue, expected] of cases) {
      const body = { port };
      if (quicValue !== undefined) body.quic = quicValue;
      const res = await apiRequest('POST', '/api/argo', body);
      assert.strictEqual(res.status, 200, 'POST port ' + port + ' 应 200: ' + JSON.stringify(res.body));
      assert.strictEqual(res.body.status, 'ok');
      assert.strictEqual(res.body.created, true);
      assert.strictEqual(res.body.port, port);
      assert.ok('transport' in res.body, 'POST 响应必须含 transport 键: ' + JSON.stringify(res.body));
      assert.ok(isTransport(res.body.transport), 'POST 响应 transport 必须为 h2|quic: ' + JSON.stringify(res.body));
      assert.strictEqual(res.body.transport, expected,
        'POST port ' + port + ' quic=' + JSON.stringify(quicValue) + ' transport 不符');
      assert.strictEqual(res.body.tunnel_status, 'alive', '新建成功 tunnel_status 恒为 alive');
      posted[port] = res.body;
    }
    console.log('✅ POST /api/argo 创建响应携带 transport: true/1/"true"/"TRUE" → quic, 缺省/false/"yes"/0 → h2');

    // GET 列表: 与 POST 响应一一对应, 每条都带 transport 且取值恒为 h2|quic
    const list = await apiRequest('GET', '/api/argo');
    assert.strictEqual(list.status, 200);
    assert.strictEqual(list.body.count, cases.length);
    assert.strictEqual(list.body.tunnels.length, cases.length);
    const byPort = Object.fromEntries(list.body.tunnels.map((t) => [t.port, t]));
    for (const [port, , expected] of cases) {
      const item = byPort[port];
      assert.ok(item, 'GET 列表应含 port ' + port);
      assert.ok('transport' in item, 'GET 列表项必须含 transport 键: ' + JSON.stringify(item));
      assert.ok(isTransport(item.transport), 'GET 列表项 transport 必须为 h2|quic: ' + JSON.stringify(item));
      assert.strictEqual(item.transport, expected, 'GET port ' + port + ' transport 不符');
      assert.strictEqual(item.transport, posted[port].transport, 'GET 与 POST 响应的 transport 应一致 (port ' + port + ')');
      assert.strictEqual(item.tunnel_domain, posted[port].tunnel_domain);
    }
    console.log('✅ GET /api/argo 列表项携带 transport, 与 POST 响应逐一一致 (' + cases.length + ' 条)');

    // 回退后 GET 列表反映 'h2' (阈值 2): 初始 quic 的条目全部回退, 条目数不变
    const quicBefore = httpManager.list().filter((t) => t.transport === 'quic').length;
    assert.strictEqual(quicBefore, 4, '初始应有 4 条 quic (true/"true"/1/"TRUE")');
    const fell = await waitFor(() => httpManager.list().every((t) => t.transport === 'h2'));
    assert.ok(fell, 'QUIC 条目应全部回退为 h2');
    const after = await apiRequest('GET', '/api/argo');
    assert.strictEqual(after.status, 200);
    assert.strictEqual(after.body.count, cases.length, '回退不改变条目数');
    assert.strictEqual(after.body.tunnels.filter((t) => t.transport === 'h2').length, cases.length,
      '回退后 GET 列表 transport 应全部为 h2');
    assert.ok(after.body.tunnels.every((t) => isTransport(t.transport)), '回退后取值仍恒为 h2|quic');
    console.log('✅ 回退后 GET /api/argo 列表 transport 同步变为 h2 (条目数不变)');

    // DELETE: tunnels[] 明细 "结构同 GET" → 携带 transport
    const del = await apiRequest('DELETE', '/api/argo', { port: 59821 });
    assert.strictEqual(del.status, 200);
    assert.strictEqual(del.body.deleted, 1);
    assert.strictEqual(del.body.tunnels.length, 1);
    assert.ok('transport' in del.body.tunnels[0], 'DELETE 明细必须含 transport 键');
    assert.strictEqual(del.body.tunnels[0].transport, 'h2', '已回退条目的删除明细应为 h2');
    assert.strictEqual(del.body.tunnels[0].port, 59821);
    assert.strictEqual(del.body.tunnels[0].tunnel_domain, posted[59821].tunnel_domain);
    console.log('✅ DELETE /api/argo 的 tunnels[] 明细携带 transport (结构同 GET)');

    // bind/unbind: 按契约不含 transport (端点 30/31 字段表未定义该字段, js 不输出 —— 非遗漏)
    const bind = await apiRequest('POST', '/api/argo/bind', { port: 59822, shz_name: 'myapp', shz_key: 'mysecret-key' });
    assert.strictEqual(bind.status, 200, JSON.stringify(bind.body));
    assert.strictEqual(bind.body.bound, true);
    assert.strictEqual(bind.body.shz_name, 'myapp');
    assert.ok(!('transport' in bind.body), 'POST /api/argo/bind 响应不应含 transport (契约未定义)');
    const unbind = await apiRequest('DELETE', '/api/argo/bind', { port: 59822 });
    assert.strictEqual(unbind.status, 200, JSON.stringify(unbind.body));
    assert.strictEqual(unbind.body.bound, false);
    assert.ok(!('transport' in unbind.body), 'DELETE /api/argo/bind 响应不应含 transport (契约未定义)');
    console.log('✅ POST/DELETE /api/argo/bind 响应不含 transport (符合端点 30/31 契约)');

    // 删除 1 条后 count 减 1
    const rest = await apiRequest('GET', '/api/argo');
    assert.strictEqual(rest.status, 200);
    assert.strictEqual(rest.body.count, cases.length - 1);
    console.log('✅ 删除 1 条后 GET /api/argo count 减 1');
  } finally {
    // 先等守护循环真正退出, 再卸原型钩子 (manager 钩子只影响 create, 不涉网, 但保持同一顺序习惯)
    if (httpManager) {
      await stopAll(httpManager);
      httpManager = null;
    }
    ArgoTunnelManager.prototype.create = originalCreate;
  }
}

(async () => {
  try {
    // 第一段: manager 层 (不经 HTTP)
    await testManagerTransport();
    await testQuicFallback();
    await testRegisterFailureNoDowngrade();
    // 第二段: 回环 HTTP 层
    await testHttpRoutes();
  } finally {
    await stopHttpServer();
    for (const [key, value] of Object.entries(savedConfig)) Config[key] = value;
    TaskStore.state = savedTaskState;
    if (savedKstore === undefined) delete process.env.KSTORE;
    else process.env.KSTORE = savedKstore;
  }
  // 🛡️ 外网守卫结算: 全程零真实 UDP socket、零非回环 TCP 连接
  assert.strictEqual(realUdpSockets, 0, '全程不应创建真实 UDP socket (实际 ' + realUdpSockets + ')');
  assert.deepStrictEqual(nonLoopbackTcp, [], '全程不应有非回环 TCP 连接: ' + JSON.stringify(nonLoopbackTcp));
  console.log('✅ 外网守卫: 0 个真实 UDP socket, 0 条非回环 TCP 连接');
  console.log('\nALL ARGO TRANSPORT TESTS PASSED');
  process.exit(0);   // 后台 runLoop 的悬挂句柄不阻塞退出
})().catch((err) => {
  console.error('❌ TEST FAILED:', err);
  process.exit(1);
});
