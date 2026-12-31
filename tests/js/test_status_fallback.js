// /api/status 逐项兜底与 Logger 多参单测 (受限环境兼容批次, 不启动 agent):
// 1. getRealtimeInfo: systeminformation 的探测全部 reject (无 shell / seccomp 平台的常态) 时各字段回退零值,
//    整个函数照常 resolve —— /api/status 不再 500; 部分失败只影响对应字段
// 2. Logger: 任意多个参数, Error 展开 (带堆栈), 数字不参与输出; fatal 走同步写且不抛
// 全部离线: systeminformation 以桩替换, 结束后恢复。
// 运行: node tests/js/test_status_fallback.js
const path = require('path');
const fs = require('fs');
const assert = require('assert');

const agentPath = path.join(__dirname, '..', '..', 'js', 'agent.js');
const { SystemInfoCollector, Config, Logger } = require(agentPath);
// agent 持有的 systeminformation 模块实例 (同一份 require 缓存)
const si = require(require.resolve('systeminformation', { paths: [path.join(__dirname, '..', '..', 'js')] }));

const ENOENT = () => Object.assign(new Error('Command failed: /bin/sh -c "cat /proc/loadavg"\nspawn /bin/sh ENOENT'), { code: 'ENOENT' });

function stubAll(fn) {
  const names = ['currentLoad', 'mem', 'networkStats', 'processes'];
  const saved = {};
  for (const n of names) { saved[n] = si[n]; si[n] = fn; }
  return () => { for (const n of names) si[n] = saved[n]; };
}

async function testStatusFallback() {
  const col = new SystemInfoCollector();

  // 本机真实探测: 无论成败都必须 resolve 出完整形态
  const live = await col.getRealtimeInfo();
  for (const k of ['cpu', 'ram', 'swap', 'load', 'disk', 'network', 'connections', 'uptime', 'process']) {
    assert.ok(k in live, `响应缺字段 ${k}`);
  }

  // 全部探测失败 → 零值回退, 不抛
  const restore = stubAll(async () => { throw ENOENT(); });
  const getDisk = col._getDiskInfo;
  const getConn = col._getConnections;
  col._getDiskInfo = async () => { throw ENOENT(); };
  col._getConnections = async () => { throw ENOENT(); };
  let r;
  try {
    r = await col.getRealtimeInfo();
  } finally {
    restore();
    col._getDiskInfo = getDisk;
    col._getConnections = getConn;
  }
  assert.deepStrictEqual(r.cpu, { usage: 0 });
  assert.deepStrictEqual(r.ram, { total: 0, used: 0 });
  assert.deepStrictEqual(r.swap, { total: 0, used: 0 });
  assert.deepStrictEqual(r.load, { load1: 0, load5: 0, load15: 0 });
  assert.deepStrictEqual(r.disk, { total: 0, used: 0 });
  assert.deepStrictEqual(r.connections, { tcp: 0, udp: 0 });
  assert.strictEqual(r.process, 0);
  assert.strictEqual(typeof r.uptime, 'number');

  // 部分失败: 只有 mem 挂 → 仅内存字段回退
  const savedMem = si.mem;
  si.mem = async () => { throw ENOENT(); };
  try {
    const partial = await col.getRealtimeInfo();
    assert.deepStrictEqual(partial.ram, { total: 0, used: 0 });
    assert.strictEqual(typeof partial.cpu.usage, 'number', '其余探测不受影响');
    assert.ok('disk' in partial && 'connections' in partial);
  } finally {
    si.mem = savedMem;
  }
  console.log('✅ getRealtimeInfo: 全失败 / 部分失败逐项兜底');
}

function testLogger() {
  const lines = [];
  const origLog = console.log;
  const level = Config.LOG_LEVEL;
  Config.LOG_LEVEL = 0;
  console.log = (...a) => lines.push(a.join(' '));
  try {
    const err = new Error('boom');
    Logger.error('Fatal error in main():', err, 2);
    Logger.info('a', 1, { b: 2 }, null);
    Logger.warn('w');
    Logger.debug('d');
  } finally {
    console.log = origLog;
    Config.LOG_LEVEL = level;
  }
  assert.strictEqual(lines.length, 4, 'LOG_LEVEL=0 时四个级别都输出');
  assert.strictEqual(lines[0].split('\n')[0], '\x1b[31m[ERROR]\x1b[0m Fatal error in main(): Error: boom',
    '首参原样 + Error 展开为 "Error: message"; 尾随数字不参与输出');
  assert.ok(lines[0].includes('    at '), 'Error 应带堆栈');
  assert.strictEqual(lines[1], '\x1b[36m[INFO]\x1b[0m a { b: 2 } null', '非字符串经 util.inspect 展开');
  assert.strictEqual(lines[2], '\x1b[33m[WARN]\x1b[0m w');
  assert.strictEqual(lines[3], '\x1b[90m[DEBUG]\x1b[0m d');

  // LOG_LEVEL=3 (生产缺省) 时 info/warn/debug 静默, error 仍输出
  Config.LOG_LEVEL = 3;
  console.log = (...a) => lines.push(a.join(' '));
  const before = lines.length;
  try {
    Logger.info('x'); Logger.warn('x'); Logger.debug('x'); Logger.error('e');
  } finally {
    console.log = origLog;
    Config.LOG_LEVEL = level;
  }
  assert.strictEqual(lines.length, before + 1, '缺省级别下只有 error 输出');

  // fatal: 无条件、同步写 stderr、不抛 (传入非 Error 也只是文本化)
  assert.doesNotThrow(() => { Logger.fatal('main() 未捕获异常, 进程退出:', new Error('x')); Logger.fatal('plain', 42, undefined); });
  console.log('✅ Logger: 多参 / Error 展开 / 级别 / fatal');
}

async function main() {
  await testStatusFallback();
  testLogger();
  console.log('🎉 test_status_fallback 全部通过');
}

// 兜底报错走同步写 (Windows 上 stderr 管道异步, console.error 后紧跟 process.exit 会截掉输出)
main().catch((e) => { fs.writeSync(2, String((e && e.stack) || e) + '\n'); process.exit(1); });
