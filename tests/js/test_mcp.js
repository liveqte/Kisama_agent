// JS MCP Streamable HTTP + /api/tempkey flat mcp fields tests
// Run: node tests/js/test_mcp.js
const path = require('path');
const fs = require('fs');
const os = require('os');
const http = require('http');
const crypto = require('crypto');
const assert = require('assert');
const { once } = require('events');

const repoRoot = path.join(__dirname, '..', '..');
const { main, Config, TaskStore } = require(path.join(repoRoot, 'js', 'agent.js'));

const configKeys = [
  'DEBUG', 'LOG_LEVEL', 'FILE_ROOT', 'PORT', 'HOST', 'KMODE', 'KMODE_QUIC',
  'ECDSA_PUBLIC_KEY_PEM', 'ECIES_PUBLIC_KEY_PEM', 'SESSION_KEY', 'DNS_MODE',
  'onetasks', 'crontasks', 'cronloop'
];
const savedConfig = Object.fromEntries(configKeys.map(key => [key, Config[key]]));
const savedTaskState = TaskStore.state;
const savedKstore = process.env.KSTORE;

let tmpRoot = '';
let server = null;
let originalListen = null;
let sigintListeners = new Set();
let signingKey = null;

async function startHttpServer() {
  originalListen = http.Server.prototype.listen;
  http.Server.prototype.listen = function(...args) {
    server = this;
    return originalListen.apply(this, args);
  };
  sigintListeners = new Set(process.listeners('SIGINT'));

  const pair = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
  signingKey = pair.privateKey;
  const publicPem = pair.publicKey.export({ type: 'spki', format: 'pem' });
  const eciesPair = crypto.generateKeyPairSync('ec', { namedCurve: 'secp256k1' });
  const eciesDer = eciesPair.publicKey.export({ type: 'spki', format: 'der' });
  const eciesB64 = eciesDer.subarray(-65).toString('base64');

  Config.DEBUG = false;
  Config.LOG_LEVEL = 3;
  Config.DNS_MODE = 'off';
  Config.PORT = 0;
  Config.HOST = '127.0.0.1';
  Config.KMODE = '0';
  Config.KMODE_QUIC = false;
  Config.ECDSA_PUBLIC_KEY_PEM = publicPem;
  Config.ECIES_PUBLIC_KEY_PEM = eciesB64;
  Config.FILE_ROOT = path.join(tmpRoot, 'root');
  fs.mkdirSync(Config.FILE_ROOT, { recursive: true });
  process.env.KSTORE = 'off';
  TaskStore.state = {
    ...savedTaskState, enabled: false, locked: false, path: null, key: null,
    hubregs: [], proxyports: { hub: [], local: [] }, argobinds: []
  };

  await main({ PORT: 0, KMODE: '0', ECDSA_PUBLIC_KEY_PEM: publicPem, ECIES_PUBLIC_KEY_PEM: eciesB64 });
  assert.ok(server, 'HTTP server not created');
  if (!server.listening) await once(server, 'listening');
}

async function stopHttpServer() {
  if (server) {
    await new Promise(resolve => server.close(resolve));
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
    const req = http.request({
      host: '127.0.0.1', port: server.address().port, path: route, method,
      headers: headers || {}, agent: false
    }, res => {
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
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

async function signedGet(route) {
  const nonce = crypto.randomBytes(16).toString('base64');
  const timestamp = String(Math.floor(Date.now() / 1000));
  const bodyHash = crypto.createHash('sha256').update(Buffer.alloc(0)).digest('hex');
  const signPath = route.split('?')[0];
  const message = `GET\n${signPath}\n${bodyHash}\n${nonce}\n${timestamp}`;
  const signature = crypto.sign('sha256', Buffer.from(message), signingKey).toString('base64');
  const response = await rawRequest('GET', route, null, {
    'x-nonce': nonce, 'x-timestamp': timestamp, 'x-auth-token': signature
  });
  assert.strictEqual(response.headers['x-encrypted'], 'true', 'production response should be encrypted');
  return { status: response.status, body: JSON.parse(decryptResponse(response.text)) };
}

async function mcpPost(payload, token, extraHeaders, route) {
  const headers = { 'Content-Type': 'application/json' };
  if (token !== undefined) headers['Authorization'] = `Bearer ${token}`;
  Object.assign(headers, extraHeaders || {});
  const response = await rawRequest('POST', route || '/mcp', JSON.stringify(payload), headers);
  let json = null;
  try { json = response.text ? JSON.parse(response.text) : null; } catch (_) { /* non-json */ }
  return { ...response, json };
}

async function run() {
  const tk = await signedGet('/api/tempkey?ttl=24&format=full');
  assert.strictEqual(tk.status, 200);
  const full = tk.body;
  const tkShort = await signedGet('/api/tempkey?ttl=24&format=short');
  const short = tkShort.body;
  assert.ok(/^[A-Za-z0-9_-]{43}$/.test(full.mcp_token), 'mcp_token should be 43-char base64url');
  assert.strictEqual(full.mcp_expires_at, full.expires_at);
  assert.strictEqual(short.mcp_token, full.mcp_token);
  assert.strictEqual(short.mcp_expires_at, full.expires_at);
  const token = full.mcp_token;
  console.log('PASS tempkey flat mcp fields + short idempotency');

  const changed = (await signedGet('/api/tempkey?ttl=48&format=short')).body;
  assert.notStrictEqual(changed.mcp_token, token);
  const oldPing = await mcpPost({ jsonrpc: '2.0', id: 1, method: 'ping' }, token);
  assert.strictEqual(oldPing.status, 401);
  const newToken = changed.mcp_token;
  console.log('PASS tempkey ttl change rotates token');

  // auth & scope
  const noAuth = await mcpPost({ jsonrpc: '2.0', id: 1, method: 'ping' }, undefined);
  assert.strictEqual(noAuth.status, 401);
  assert.ok(/Bearer/.test(noAuth.headers['www-authenticate'] || ''));
  const wrong = await mcpPost({ jsonrpc: '2.0', id: 1, method: 'ping' }, 'wrong');
  assert.strictEqual(wrong.status, 401);
  const bearerOnApi = await rawRequest('POST', '/api/exec', JSON.stringify({ cmd: 'echo x' }), {
    'Content-Type': 'application/json', 'Authorization': `Bearer ${newToken}`
  });
  assert.strictEqual(bearerOnApi.status, 401);
  const ping = await mcpPost({ jsonrpc: '2.0', id: 1, method: 'ping' }, newToken);
  assert.strictEqual(ping.status, 200);
  assert.deepStrictEqual(ping.json.result, {});
  assert.strictEqual(ping.headers['x-encrypted'], undefined);
  console.log('PASS MCP bearer scope and plaintext response');

  // alias, methods, options
  const alias = await mcpPost({ jsonrpc: '2.0', id: 2, method: 'ping' }, newToken, null, '/api/mcp');
  assert.strictEqual(alias.status, 200);
  assert.deepStrictEqual(alias.json.result, {});
  const getMcp = await rawRequest('GET', '/mcp', null, {});
  assert.strictEqual(getMcp.status, 405);
  assert.ok(/POST/.test(getMcp.headers.allow || ''));
  const delMcp = await rawRequest('DELETE', '/api/mcp', null, {});
  assert.strictEqual(delMcp.status, 405);
  const opt = await rawRequest('OPTIONS', '/mcp', null, {
    'Origin': 'http://example.test',
    'Access-Control-Request-Method': 'POST',
    'Access-Control-Request-Headers': 'authorization,content-type'
  });
  assert.strictEqual(opt.status, 204);
  assert.strictEqual(opt.headers['access-control-allow-origin'], '*');
  assert.strictEqual(opt.headers['access-control-allow-methods'], 'POST, OPTIONS');
  assert.strictEqual(opt.headers['access-control-allow-headers'],
    'Authorization, Content-Type, MCP-Protocol-Version, Mcp-Method, Mcp-Name, X-Target-Host');
  assert.strictEqual(opt.headers['access-control-max-age'], '600');
  assert.strictEqual(opt.headers['x-encrypted'], undefined);
  console.log('PASS MCP alias / 405 / OPTIONS');

  // protocol
  const legacy = await mcpPost(
    { jsonrpc: '2.0', id: 3, method: 'initialize', params: { protocolVersion: '2025-11-25' } }, newToken);
  assert.strictEqual(legacy.status, 200);
  assert.strictEqual(legacy.json.result.protocolVersion, '2025-11-25');
  assert.ok(legacy.json.result.capabilities.tools);
  assert.strictEqual(legacy.headers['mcp-session-id'], undefined);
  const notify = await mcpPost({ jsonrpc: '2.0', method: 'notifications/initialized' }, newToken);
  assert.strictEqual(notify.status, 202);
  assert.strictEqual(notify.text, '');
  const emptyResp = await rawRequest('POST', '/mcp', '', {
    'Content-Type': 'application/json', 'Authorization': `Bearer ${newToken}`
  });
  assert.strictEqual(emptyResp.status, 400);
  assert.strictEqual(JSON.parse(emptyResp.text).error.code, -32600);
  const badResp = await rawRequest('POST', '/mcp', '{bad', {
    'Content-Type': 'application/json', 'Authorization': `Bearer ${newToken}`
  });
  assert.strictEqual(badResp.status, 400);
  assert.strictEqual(JSON.parse(badResp.text).error.code, -32700);
  const batch = await mcpPost([{ jsonrpc: '2.0', id: 4, method: 'ping' }], newToken);
  assert.strictEqual(batch.status, 400);
  assert.strictEqual(batch.json.error.code, -32600);
  const discover = await mcpPost(
    { jsonrpc: '2.0', id: 5, method: 'server/discover' }, newToken,
    { 'MCP-Protocol-Version': '2026-07-28', 'Mcp-Method': 'server/discover' });
  assert.strictEqual(discover.status, 200);
  assert.strictEqual(discover.json.result.resultType, 'complete');
  const mismatch = await mcpPost(
    { jsonrpc: '2.0', id: 6, method: 'ping' }, newToken, { 'Mcp-Method': 'tools/list' });
  assert.strictEqual(mismatch.status, 400);
  assert.strictEqual(mismatch.json.error.code, -32020);
  const unsupported = await mcpPost(
    { jsonrpc: '2.0', id: 7, method: 'ping' }, newToken, { 'MCP-Protocol-Version': '1999-01-01' });
  assert.strictEqual(unsupported.status, 400);
  console.log('PASS MCP legacy/modern protocol + errors');

  // tools/list & tool calls
  const list = await mcpPost(
    { jsonrpc: '2.0', id: 10, method: 'tools/list' }, newToken,
    { 'MCP-Protocol-Version': '2026-07-28' });
  assert.strictEqual(list.status, 200, JSON.stringify(list.json));
  const toolNames = new Set(list.json.result.tools.map(t => t.name));
  assert.ok(toolNames.has('kisama_baseinfo'));
  assert.ok(toolNames.has('kisama_exec'));
  assert.ok(toolNames.has('kisama_file_list'));
  assert.ok(!toolNames.has('kisama_tempkey'));
  assert.ok(!JSON.stringify(Array.from(toolNames)).toLowerCase().includes('tempkey'));
  assert.strictEqual(list.json.result.resultType, 'complete');
  assert.ok('ttlMs' in list.json.result);

  fs.writeFileSync(path.join(Config.FILE_ROOT, 'hello.txt'), 'mcp-hello');
  const fileList = await mcpPost(
    { jsonrpc: '2.0', id: 11, method: 'tools/call', params: { name: 'kisama_file_list', arguments: { path: '.' } } },
    newToken);
  assert.strictEqual(fileList.status, 200, JSON.stringify(fileList.json));
  assert.strictEqual(fileList.json.result.isError, false, JSON.stringify(fileList.json));
  const files = fileList.json.result.structuredContent.files;
  assert.ok(Array.isArray(files), JSON.stringify(fileList.json.result));
  assert.ok(files.some(f => f.name === 'hello.txt'));

  const execRes = await mcpPost(
    { jsonrpc: '2.0', id: 12, method: 'tools/call', params: { name: 'kisama_exec', arguments: { cmd: 'echo mcp-ok' } } },
    newToken);
  assert.strictEqual(execRes.status, 200);
  assert.strictEqual(execRes.json.result.isError, false, JSON.stringify(execRes.json.result));
  assert.ok(String(execRes.json.result.structuredContent.result).includes('mcp-ok'));

  fs.writeFileSync(path.join(Config.FILE_ROOT, 'big.bin'), Buffer.alloc(Math.floor(1024 * 1024 * 3 / 4) + 1000, 97));
  const big = await mcpPost(
    { jsonrpc: '2.0', id: 13, method: 'tools/call', params: { name: 'kisama_file_download', arguments: { path: 'big.bin' } } },
    newToken);
  assert.strictEqual(big.status, 200);
  assert.strictEqual(big.json.result.truncated, true);
  console.log('PASS MCP tools/list + file/exec + truncation');

  // baseinfo redaction & resources
  const baseinfo = await mcpPost(
    { jsonrpc: '2.0', id: 20, method: 'tools/call', params: { name: 'kisama_baseinfo', arguments: {} } },
    newToken);
  assert.strictEqual(baseinfo.status, 200);
  assert.strictEqual(baseinfo.json.result.isError, false, JSON.stringify(baseinfo.json.result));
  const bi = baseinfo.json.result.structuredContent;
  assert.strictEqual(bi.session_key, undefined);
  assert.strictEqual(bi.noise_key, undefined);
  const resList = await mcpPost({ jsonrpc: '2.0', id: 21, method: 'resources/list' }, newToken);
  assert.ok(resList.json.result.resources.some(r => r.uri === 'kisama-agent://baseinfo'));
  const resRead = await mcpPost(
    { jsonrpc: '2.0', id: 22, method: 'resources/read', params: { uri: 'kisama-agent://baseinfo' } }, newToken);
  assert.strictEqual(resRead.status, 200);
  const text = resRead.json.result.contents[0].text;
  assert.ok(!text.includes('session_key'));
  assert.ok(!text.includes('noise_key'));
  console.log('PASS MCP baseinfo redaction + resources');
}

(async () => {
  tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'kisama-mcp-'));
  try {
    await startHttpServer();
    await run();
    console.log('ALL MCP JS TESTS PASSED');
  } finally {
    await stopHttpServer();
    for (const [key, value] of Object.entries(savedConfig)) Config[key] = value;
    TaskStore.state = savedTaskState;
    if (savedKstore === undefined) delete process.env.KSTORE;
    else process.env.KSTORE = savedKstore;
    if (tmpRoot) fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
})().catch(err => {
  console.error('MCP JS TEST FAILED:', err);
  process.exitCode = 1;
});
