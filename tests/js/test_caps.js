// 环境能力 caps 单测 (受限环境兼容批次, 不启动 agent): baseinfo.caps 的数据源 hostCapabilities()
// 1. 形态: 固定键集合, 取值域 (runtime / shell 来源与原因码 / pty 状态 / rootfs 状态)
// 2. 与各模块的进程内状态一致: Shell (系统 / 显式 / rootfs 自举)、PTY 选择结论、托管与任务持久化
// 3. 零探测: 连续读取结果一致且不触发解析 (没有系统 shell 时仍是 idle, 不会因为读取 caps 而去自举)
// 4. shellQuote: 写进 ash 脚本的路径加引号
// 全部离线。
// 运行: node tests/js/test_caps.js
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const agentPath = path.join(__dirname, '..', '..', 'js', 'agent.js');
const { __hostEnv, __ptySelector, __kisamaMgr: mgr, TaskStore } = require(agentPath);
const { hostCapabilities, Shell, RootfsBootstrap, shellQuote, splitArgv } = __hostEnv;

const resetAll = () => { Shell.reset(); RootfsBootstrap.reset(); };

function withEnv(env, fn) {
  const saved = {};
  for (const k of Object.keys(env)) { saved[k] = process.env[k]; if (env[k] === undefined) delete process.env[k]; else process.env[k] = env[k]; }
  try { return fn(); } finally {
    for (const k of Object.keys(env)) { if (saved[k] === undefined) delete process.env[k]; else process.env[k] = saved[k]; }
  }
}

function testShape() {
  resetAll();
  withEnv({ KISAMA_MANAGED: undefined }, () => {
    const c = hostCapabilities();
    assert.deepStrictEqual(Object.keys(c).sort(), [
      'managed', 'persistent', 'pty', 'pty_deps', 'pty_reason', 'pty_state', 'rootfs', 'runtime', 'runtime_version',
      'shell', 'shell_mode', 'shell_reason', 'shell_source',
    ].sort(), 'caps 键集合 (docs/API.MD 4.1)');
    assert.ok(['idle', 'installed', 'failed', 'disabled', 'skipped'].includes(c.pty_deps.state), `pty_deps.state=${c.pty_deps.state}`);
    assert.ok(c.pty_deps.dir === null || typeof c.pty_deps.dir === 'string');
    assert.ok(['node', 'bun'].includes(c.runtime));
    assert.strictEqual(c.runtime, __ptySelector.isBunRuntime() ? 'bun' : 'node');
    assert.strictEqual(typeof c.runtime_version, 'string');
    assert.ok(['shell', 'direct'].includes(c.shell_mode));
    assert.ok(['none', 'path', 'exec_shell', 'rootfs'].includes(c.shell_source), `shell_source=${c.shell_source}`);
    assert.strictEqual(c.managed, false);
    assert.strictEqual(c.persistent, !!TaskStore.state.enabled, 'persistent = 任务持久化是否启用');
    assert.deepStrictEqual(c.rootfs, { state: 'idle', version: null, reason: null, dir: null });
    assert.ok(['ready', 'unavailable', 'pending'].includes(c.pty_state), `pty_state=${c.pty_state}`);
    assert.strictEqual(c.pty_reason, c.pty ? null : (c.pty_state === 'unavailable' ? 'pty_unavailable' : null));
  });
  withEnv({ KISAMA_MANAGED: '/tmp/kisama-managed-x' }, () => {
    assert.strictEqual(hostCapabilities().managed, true, '管理器拉起 (KISAMA_MANAGED 存在) 即托管');
  });
  console.log('✅ caps 形态与取值域');
}

async function testSources() {
  resetAll();
  // 系统 shell
  await Shell.ensure({ platform: 'linux', env: { PATH: '' }, isExecutable: (p) => ['/bin/sh', '/bin/bash'].includes(p), rawExecShell: '' });
  let c = hostCapabilities();
  assert.strictEqual(c.shell_source, 'path');
  assert.strictEqual(c.shell, '/bin/bash');
  assert.strictEqual(c.shell_reason, null);

  // 无系统 shell, 自举失败 → 原因码上报, 且仍是"无 shell"
  resetAll();
  await Shell.ensure({ platform: 'linux', env: { PATH: '' }, isExecutable: () => false, rawExecShell: '', bootstrap: async () => false });
  c = hostCapabilities();
  assert.strictEqual(c.shell_source, 'none');
  assert.strictEqual(c.shell, null);
  assert.strictEqual(c.shell_reason, 'no_system_shell');

  // rootfs 自举 → shell 为 loader 起的 busybox sh
  resetAll();
  const spec = { file: '/d/kisama-rootfs/rootfs/lib/ld-musl-x86_64.so.1', prefixArgs: ['/d/kisama-rootfs/rootfs/bin/busybox', 'sh'] };
  await Shell.ensure({ platform: 'linux', env: { PATH: '' }, isExecutable: () => false, rawExecShell: '', bootstrap: async () => { Shell.applyRootfs(spec); return true; } });
  c = hostCapabilities();
  assert.strictEqual(c.shell_source, 'rootfs');
  assert.strictEqual(c.shell, '/d/kisama-rootfs/rootfs/lib/ld-musl-x86_64.so.1 /d/kisama-rootfs/rootfs/bin/busybox sh');

  // 显式 EXEC_SHELL 缺失
  resetAll();
  await Shell.ensure({ platform: 'linux', env: { PATH: '' }, isExecutable: () => false, rawExecShell: '/nope sh' });
  c = hostCapabilities();
  assert.strictEqual(c.shell_source, 'none');
  assert.ok(String(c.shell_reason).startsWith('exec_shell_missing'), '原因码里带上操作者指定的路径, 便于排障');

  // 直接执行模式
  resetAll();
  await Shell.ensure({ platform: 'linux', env: { PATH: '' }, isExecutable: (p) => p === '/bin/sh', rawExecShell: 'false' });
  c = hostCapabilities();
  assert.strictEqual(c.shell_mode, 'direct', 'EXEC_SHELL=false: exec 按 argv 直接执行');
  assert.strictEqual(c.shell, '/bin/sh', '终端仍然用系统 shell');
  resetAll();
  console.log('✅ caps 与 Shell 来源 / 原因码');
}

async function testZeroProbe() {
  // 读取 caps 不触发任何解析: 没有系统 shell 时也保持 idle / pending, 不会因为一次 baseinfo 请求去下载自举
  resetAll();
  const a = hostCapabilities();
  const b = hostCapabilities();
  assert.deepStrictEqual(a, b, '连续读取结果一致');
  assert.strictEqual(Shell._promise, null, '读取 caps 不得触发 Shell 解析');
  assert.strictEqual(RootfsBootstrap._promise, null, '读取 caps 不得触发自举');
  assert.strictEqual(b.rootfs.state, 'idle');
  resetAll();
  console.log('✅ caps 零探测');
}

function testHelpers() {
  assert.strictEqual(shellQuote('/a/b'), "'/a/b'");
  assert.strictEqual(shellQuote('/a b/c'), "'/a b/c'");
  assert.strictEqual(shellQuote("it's"), "'it'\\''s'", '内部单引号按 POSIX 惯例拆分转义');
  assert.deepStrictEqual(splitArgv('a b'), ['a', 'b']);
  assert.ok(Number.isInteger(mgr.STOP_GRACE), '管理器常量仍可用 (同一模块实例)');
  console.log('✅ shellQuote / 辅助函数');
}

async function main() {
  testShape();
  await testSources();
  await testZeroProbe();
  testHelpers();
  console.log('🎉 test_caps 全部通过');
}

main().catch((e) => { fs.writeSync(2, String((e && e.stack) || e) + '\n'); process.exit(1); });
