#!/usr/bin/env node
// KMODE 启动注册失败也纳入守护 (2026-12-05) 离线单元测试 (js 版):
// 1. kmode 来源启动注册失败 → 不抛出, 待注册条目进入守护循环, 按退避重试; 成功后回调 (null, new)
//    交付域名并建连回 alive (_requester/_connectEdge/_H2Connection 注入缝 mock)
// 2. 注册持续失败 → 不放弃、按退避持续重试、status=failed、条目不出现在列表、QUIC 不被注册失败降级;
//    remove() 待注册条目可正常删除并立即停止重试
// 3. api 来源 (POST /api/argo) 行为不变: 注册失败同步抛 500, 不进守护、不留条目
// 全部 mock 网络层, 不依赖外网。
'use strict';
const path = require('path');
const assert = require('assert');

// 退避基数/封顶调低到 1s, 让"先退避再重试"的守护节奏在测试窗口内跑完 (必须在 require agent.js 之前设置)
process.env.KISAMA_ARGO_RETRY_BASE_SECONDS = '1';
process.env.KISAMA_ARGO_RETRY_MAX_SECONDS = '1';
process.env.KISAMA_ARGO_REREGISTER_AFTER = '2';

const { ArgoTunnelManager } = require(path.join(__dirname, '..', '..', 'js', 'agent.js'));

const logger = { debug() {}, info() {}, warning() {} };
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitFor(predicate, timeout = 15000, step = 50) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    if (predicate()) return true;
    await sleep(step);
  }
  return false;
}

async function testStartupFailureRecoversViaGuard() {
  const manager = new ArgoTunnelManager(logger);
  const events = [];
  const attempts = [];
  manager.onDomainChange = (oldDomain, newDomain) => events.push([oldDomain, newDomain]);
  manager._requester = async () => {
    attempts.push(1);
    if (attempts.length < 4) throw new Error('quick tunnel request was rejected: [{"code":10000}]');   // 第 1 次 = 启动注册, 第 2/3 次 = 守护重试
    return ['https://late.trycloudflare.com', 'tag', Buffer.alloc(32), Buffer.alloc(16)];               // 第 4 次成功
  };
  manager._connectEdge = async () => ({ destroy() {} });
  manager._H2Connection = class {
    constructor() { this.registered = true; }
    async run() { throw new Error('disconnect after registration'); }
  };
  const entry = await manager.create(59775, false, false, { source: 'kmode' });
  // 注册失败的那一刻: 不抛出, 条目为待注册态, 不出现在列表
  assert.strictEqual(entry.tunnelDomain, null, '注册失败时条目应处于待注册态');
  assert.strictEqual(entry.createdAt, null, '待注册条目尚无 created_at');
  assert.strictEqual(entry.status, 'failed');
  assert.ok((entry.lastError || '').includes('10000'), 'last_error 应暴露启动注册失败原因');
  assert.ok(entry.lastErrorAt, 'last_error_at 应写入');
  assert.deepStrictEqual(manager.list(), [], '注册成功前条目不出现在列表 (无域名可展示)');
  const recovered = await waitFor(
    () => entry.tunnelDomain === 'https://late.trycloudflare.com' && entry.status === 'alive');
  assert.ok(recovered, '守护重试成功后应注册出域名并建连回 alive');
  assert.strictEqual(attempts.length, 4, '1 次启动注册 + 2 次守护重试 + 1 次成功');
  assert.deepStrictEqual(events, [[null, 'https://late.trycloudflare.com']], '首次域名经守护回调 (old=null) 交付');
  assert.strictEqual(entry.consecutiveFailures, 0, '恢复后连续失败计数清零');
  assert.strictEqual(entry.lastError, null, '恢复后 last_error 清空');
  assert.strictEqual(entry.lastErrorAt, null, '恢复后 last_error_at 清空');
  assert.ok(entry.lastRegisteredAt, '恢复后 last_registered_at 写入');
  assert.ok(entry.createdAt, '注册成功后 created_at 应写入');
  const listed = manager.list();
  assert.strictEqual(listed.length, 1, '注册成功后条目出现在列表');
  assert.strictEqual(listed[0].tunnel_domain, 'https://late.trycloudflare.com');
  const removed = await manager.remove(59775);
  assert.strictEqual(removed.deleted, 1);
  assert.deepStrictEqual(manager.list(), []);
  console.log('✅ 启动注册失败转入守护: 退避重试 → 回调 (null, new) 交付域名 → 建连回 alive');
}

async function testStartupFailureKeepsRetryingAndStops() {
  const manager = new ArgoTunnelManager(logger);
  let attempts = 0;
  manager._requester = async () => { attempts += 1; throw new Error('api.trycloudflare.com unreachable'); };
  const entry = await manager.create(59774, false, true, { source: 'kmode' });   // quic=true: 注册失败不应降级
  const kept = await waitFor(() => attempts >= 4);
  assert.ok(kept, '守护应持续重试注册');
  assert.strictEqual(entry.status, 'failed');
  assert.ok(entry.consecutiveFailures >= 3, '连续失败计数应随重试递增');
  assert.strictEqual(entry.tunnelDomain, null);
  assert.strictEqual(entry.transport, 'quic', '注册失败不计入 QUIC 传输回退');
  assert.strictEqual(entry.quicFailures, 0, '注册失败不应累计 QUIC 建连失败');
  assert.deepStrictEqual(manager.list(), [], '注册成功前条目不出现在列表');
  const removed = await manager.remove(59774);   // 待注册条目 (无域名 / 无 created_at) 可正常删除
  assert.strictEqual(removed.deleted, 1);
  assert.strictEqual(removed.tunnels[0].tunnel_domain, null);
  assert.strictEqual(removed.tunnels[0].created_at, null);
  const frozen = attempts;
  await sleep(1500);   // > 退避 1s
  assert.strictEqual(attempts, frozen, '删除后不应再发起注册请求');
  assert.deepStrictEqual(manager.list(), []);
  console.log('✅ 注册持续失败: 不放弃、按退避持续重试、QUIC 不降级; 删除后立即停止重试');
}

async function testApiSourceKeepsSynchronousFailure() {
  const manager = new ArgoTunnelManager(logger);
  let attempts = 0;
  manager._requester = async () => { attempts += 1; throw new Error('api.trycloudflare.com unreachable'); };
  await assert.rejects(
    () => manager.create(59773, false, false),
    (err) => err.status === 500 && /failed to create tunnel/.test(err.message),
    '/api/argo 创建注册失败应同步抛 500');
  assert.strictEqual(attempts, 1, 'api 来源失败后不应重试注册');
  assert.deepStrictEqual(manager.list(), [], 'api 来源失败后不留条目');
  console.log('✅ api 来源同步失败语义不变: 500 + 不重试 + 不留条目');
}

(async () => {
  await testStartupFailureRecoversViaGuard();
  await testStartupFailureKeepsRetryingAndStops();
  await testApiSourceKeepsSynchronousFailure();
  console.log('ALL ARGO STARTUP GUARD TESTS PASSED');
  process.exit(0);   // 守护线程/定时器不阻塞退出
})().catch((err) => {
  console.error('❌ TEST FAILED:', err);
  process.exit(1);
});
