// Shell 解析与命令执行器单测 (受限环境兼容批次, 不启动 agent):
// 1. splitArgv / EXEC_SHELL 取值语义 (未设置 / true / false / 显式程序可带参数)
// 2. resolveSync: POSIX 偏好顺序 (exec: /bin/sh 优先; 终端: bash → zsh → ash → $SHELL → sh → PATH 查找),
//    无 shell 的原因码, 显式 EXEC_SHELL 权威; Windows 分支 (PowerShell → COMSPEC → cmd)
// 3. ensure: single-flight; 无 shell 时触发自举且只触发一次; EXEC_SHELL 显式时不自举; ensureBounded 超时返回 null
// 4. commandArgv: shell 形态 / 直接执行形态 / rootfs 自举后的形态
// 5. spawnCollect: 退出码透传 / 启动失败带原因 / 超时 124 / 忽略 TERM 时补 KILL / 管道被后代进程持有时不干等
// 全部离线: 不联网; 解析用注入的假文件系统, 不依赖本机是否存在某个 shell。
// 运行: node tests/js/test_shell_resolver.js
const fs = require('fs');
const path = require('path');
const os = require('os');
const assert = require('assert');

const { __hostEnv, CommandExecutor } = require(path.join(__dirname, '..', '..', 'js', 'agent.js'));
const { Shell, splitArgv, SHELL_WAIT_MS } = __hostEnv;

// 假文件系统: 集合内的路径视为"存在的可执行文件"
const inSet = (files) => (p) => files.map((f) => path.resolve(f)).includes(path.resolve(p));
// 路径比较一律先归一化 (同一份代码在 Windows 上拼出  分隔的 POSIX 路径)
const norm = (p) => path.resolve(String(p));
const posixDeps = (files, env = {}) => ({ platform: 'linux', env: { PATH: '', ...env }, isExecutable: inSet(files) });

function testSplitArgv() {
  assert.deepStrictEqual(splitArgv('ls -la /tmp'), ['ls', '-la', '/tmp']);
  assert.deepStrictEqual(splitArgv('a b "c d" e'), ['a', 'b', 'c d', 'e']);
  assert.deepStrictEqual(splitArgv("'it'\"'\"'s'"), ["it's"], 'POSIX 写法: 用双引号包住单引号');
  assert.deepStrictEqual(splitArgv('echo don\\\'t'), ['echo', "don't"], '反斜杠转义的引号是字面量');
  assert.deepStrictEqual(splitArgv('echo don\'t'), ['echo', 'dont'], '未闭合的引号宽容处理到行尾');
  assert.deepStrictEqual(splitArgv('"a\\"b"'), ['a"b']);
  assert.deepStrictEqual(splitArgv('a\\ b'), ['a b']);
  assert.deepStrictEqual(splitArgv('  a   b  '), ['a', 'b']);
  assert.deepStrictEqual(splitArgv(''), []);
  assert.deepStrictEqual(splitArgv('   '), []);
  console.log('✅ splitArgv');
}

function testParseSetting() {
  for (const v of [undefined, null, '', '  ', 'true', 'TRUE', '1', 'on']) {
    assert.deepStrictEqual(Shell.parseSetting(v), { mode: 'shell' }, `EXEC_SHELL=${v} 应为 shell 模式`);
  }
  for (const v of ['false', 'FALSE', '0', 'off']) {
    assert.deepStrictEqual(Shell.parseSetting(v), { mode: 'direct' }, `EXEC_SHELL=${v} 应为直接执行模式`);
  }
  assert.deepStrictEqual(Shell.parseSetting('/bin/dash'), { mode: 'shell', explicit: { file: '/bin/dash', prefixArgs: [] } });
  assert.deepStrictEqual(Shell.parseSetting('"/opt/my busybox" sh '), { mode: 'shell', explicit: { file: '/opt/my busybox', prefixArgs: ['sh'] } },
    '显式程序可带参数, 支持引号');
  console.log('✅ EXEC_SHELL 取值语义');
}

function testResolveSyncPosix() {
  const run = (files, env) => { Shell.reset(); return Shell.resolveSync(posixDeps(files, env)); };

  assert.strictEqual(run(['/bin/sh', '/bin/bash', '/bin/zsh']), true);
  assert.strictEqual(Shell.exec.file, '/bin/sh', 'exec 维持 /bin/sh 优先');
  assert.strictEqual(Shell.terminal.file, '/bin/bash', '终端优先 bash');
  assert.strictEqual(Shell.source, 'path');

  run(['/usr/bin/sh', '/bin/zsh']);
  assert.strictEqual(Shell.exec.file, '/usr/bin/sh', '/bin/sh 不在时取 /usr/bin/sh');
  assert.strictEqual(Shell.terminal.file, '/bin/zsh', '无 bash 时终端取 zsh');

  run(['/bin/ash']);
  assert.strictEqual(Shell.exec.file, '/bin/ash', '只剩 ash 时 exec 用 ash');
  assert.strictEqual(Shell.terminal.file, '/bin/ash', '终端: ash 排在 $SHELL 与 sh 之前');

  run(['/x/bin/sh', '/opt/fish'], { PATH: '/x/bin', SHELL: '/opt/fish' });
  assert.strictEqual(norm(Shell.exec.file), norm('/x/bin/sh'), '标准路径都没有时按 PATH 查找 sh');
  assert.strictEqual(Shell.terminal.file, '/opt/fish', 'PATH 上的 sh 排在 $SHELL 之后');

  run(['/x/bin/sh'], { PATH: '/x/bin' });
  assert.strictEqual(norm(Shell.terminal.file), norm('/x/bin/sh'), '$SHELL 未设置时终端兜底到 PATH 上的 sh');

  run(['/opt/fish'], { SHELL: '/opt/fish' });
  assert.strictEqual(Shell.exec.file, '/opt/fish', '只有 $SHELL 可用时 exec 也用它');
  assert.strictEqual(Shell.terminal.file, '/opt/fish');

  run(['/opt/dead/sh'], { SHELL: '/opt/dead/not-a-file', PATH: '/opt/dead' });
  assert.strictEqual(Shell.source, 'path');
  assert.strictEqual(norm(Shell.exec.file), norm('/opt/dead/sh'), '$SHELL 指向不存在的文件时不采用, exec 用 PATH 上的 sh');
  assert.strictEqual(norm(Shell.terminal.file), norm('/opt/dead/sh'), '终端同样兜底到 PATH 上的 sh');

  // 系统里没有任何 shell
  assert.strictEqual(run([], { SHELL: '/nope', PATH: '/empty' }), false);
  assert.strictEqual(Shell.exec, null);
  assert.strictEqual(Shell.terminal, null);
  assert.strictEqual(Shell.source, 'none');
  assert.strictEqual(Shell.reason, 'no_system_shell', '无 shell 的原因码');

  // 显式 EXEC_SHELL: 操作者指定即权威, 存在与否都如实报告, 不回落系统 shell
  Shell.reset();
  Shell.mode = 'shell';
  Shell.explicit = { file: '/x/bin/busybox', prefixArgs: ['sh'] };
  assert.strictEqual(Shell.resolveSync(posixDeps(['/bin/sh', '/x/bin/busybox'])), true);
  assert.deepStrictEqual(Shell.exec, { file: '/x/bin/busybox', prefixArgs: ['sh'] });
  assert.deepStrictEqual(Shell.terminal, Shell.exec, '终端与 exec 同用显式 shell');
  assert.strictEqual(Shell.source, 'exec_shell');
  assert.strictEqual(Shell.reason, null);

  Shell.reset();
  Shell.mode = 'shell';
  Shell.explicit = { file: '/x/missing', prefixArgs: [] };
  assert.strictEqual(Shell.resolveSync(posixDeps(['/bin/sh'])), false, '显式 shell 不存在时即使系统有 sh 也不回落');
  assert.strictEqual(Shell.source, 'none');
  assert.ok(String(Shell.reason).startsWith('exec_shell_missing'), '原因码应说明显式 shell 缺失');

  Shell.reset();
  console.log('✅ resolveSync: POSIX 偏好顺序 / 原因码 / 显式 EXEC_SHELL');
}

function testResolveSyncWindows() {
  const ps = path.join('C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
  const cmd = path.join('C:\\Windows', 'System32', 'cmd.exe');
  const comspec = path.join('C:\\Windows', 'system32', 'cmd.exe');
  const env = { SystemRoot: 'C:\\Windows', COMSPEC: comspec, PATH: '' };

  Shell.reset();
  assert.strictEqual(Shell.resolveSync({ platform: 'win32', env, isExecutable: inSet([ps, cmd, comspec]) }), true);
  assert.strictEqual(Shell.terminal.file, ps, 'Windows 终端优先 PowerShell');
  assert.strictEqual(Shell.exec.file, comspec, 'exec 走 ComSpec');
  assert.strictEqual(Shell.source, 'path');

  Shell.reset();
  assert.strictEqual(Shell.resolveSync({ platform: 'win32', env, isExecutable: inSet([comspec]) }), true);
  assert.strictEqual(Shell.terminal.file, comspec, '无 PowerShell 时终端退到 COMSPEC');

  Shell.reset();
  assert.strictEqual(Shell.resolveSync({ platform: 'win32', env, isExecutable: inSet([cmd]) }), true);
  assert.strictEqual(Shell.terminal.file, cmd, '无 COMSPEC 时终端退到 cmd.exe');

  Shell.reset();
  assert.strictEqual(Shell.resolveSync({ platform: 'win32', env, isExecutable: () => false }), true);
  assert.strictEqual(Shell.terminal.file, 'cmd.exe', 'Windows 分支恒有缺省 shell (cmd.exe)');
  console.log('✅ resolveSync: Windows 分支');
}

async function testEnsure() {
  const rootfsSpec = { file: '/rf/lib/ld-musl-x86_64.so.1', prefixArgs: ['/rf/bin/busybox', 'sh'] };

  // 无 shell → 触发自举一次; 并发调用共用同一次解析
  Shell.reset();
  RootfsReset();
  let calls = 0;
  const noShell = { ...posixDeps([]), rawExecShell: '', bootstrap: async () => { calls++; Shell.applyRootfs(rootfsSpec); return true; } };
  const results = await Promise.all([Shell.ensure(noShell), Shell.ensure(noShell), Shell.ensure(noShell)]);
  assert.deepStrictEqual(results, [true, true, true]);
  assert.strictEqual(calls, 1, '自举只应触发一次 (single-flight)');
  assert.strictEqual(Shell.source, 'rootfs');
  assert.deepStrictEqual(Shell.exec, rootfsSpec);
  assert.deepStrictEqual(Shell.commandArgv('echo hi'), ['/rf/lib/ld-musl-x86_64.so.1', '/rf/bin/busybox', 'sh', '-c', 'echo hi']);

  // 自举失败: 结论为 false, 原因码保留为"系统无 shell"
  Shell.reset();
  RootfsReset();
  let failCalls = 0;
  const failed = await Shell.ensure({ ...posixDeps([]), rawExecShell: '', bootstrap: async () => { failCalls++; return false; } });
  assert.strictEqual(failed, false);
  assert.strictEqual(failCalls, 1);
  assert.strictEqual(Shell.terminal, null);
  assert.strictEqual(Shell.reason, 'no_system_shell');
  assert.strictEqual(Shell.commandArgv('ls'), null, '无 shell 且非直接执行模式时给不出启动参数');

  // 系统有 shell: 不触发自举
  Shell.reset();
  RootfsReset();
  let sysCalls = 0;
  assert.strictEqual(await Shell.ensure({ ...posixDeps(['/bin/sh']), rawExecShell: '', bootstrap: async () => { sysCalls++; return true; } }), true);
  assert.strictEqual(sysCalls, 0, '系统有 shell 时不应自举');

  // EXEC_SHELL 显式但不存在: 不自举 (不静默换掉操作者的指定)
  Shell.reset();
  RootfsReset();
  let explicitCalls = 0;
  assert.strictEqual(await Shell.ensure({ ...posixDeps([]), rawExecShell: '/x/missing sh', bootstrap: async () => { explicitCalls++; return true; } }), false);
  assert.strictEqual(explicitCalls, 0, '显式 EXEC_SHELL 不存在时不自举');
  assert.ok(String(Shell.reason).startsWith('exec_shell_missing'));

  // EXEC_SHELL=false (直接执行): exec 走 argv; 终端仍需要 shell, 系统没有时照样自举
  Shell.reset();
  RootfsReset();
  let directCalls = 0;
  assert.strictEqual(await Shell.ensure({ ...posixDeps(['/bin/bash']), rawExecShell: 'false', bootstrap: async () => { directCalls++; return true; } }), true);
  assert.strictEqual(directCalls, 0);
  assert.deepStrictEqual(Shell.commandArgv('ls -la "/a b/c"'), ['ls', '-la', '/a b/c'], '直接执行模式把命令切成 argv');

  Shell.reset();
  RootfsReset();
  let directCalls2 = 0;
  assert.strictEqual(await Shell.ensure({ ...posixDeps([]), rawExecShell: '0', bootstrap: async () => { directCalls2++; Shell.applyRootfs(rootfsSpec); return true; } }), true);
  assert.strictEqual(directCalls2, 1, '直接执行模式下终端仍需要 shell → 自举');
  assert.deepStrictEqual(Shell.commandArgv('ls -la'), ['ls', '-la'], '自举后 exec 仍按 argv 直接执行');

  // snapshot (caps 数据源)
  Shell.reset();
  Shell.applyRootfs(rootfsSpec);
  assert.deepStrictEqual(Shell.snapshot(), {
    mode: 'shell', shell: '/rf/lib/ld-musl-x86_64.so.1 /rf/bin/busybox sh', source: 'rootfs', reason: null,
  });
  Shell.reset();
  console.log('✅ ensure: single-flight / 自举触发条件 / 直接执行模式');
}

function RootfsReset() {
  // Shell 的自举依赖由 deps.bootstrap 注入, 这里只保证用例之间不残留 RootfsBootstrap 的进程内状态
  const { RootfsBootstrap } = __hostEnv;
  RootfsBootstrap.reset();
}

async function testEnsureBounded() {
  assert.strictEqual(SHELL_WAIT_MS, 60 * 1000, '缺省等待上限 60s');
  Shell.reset();
  Shell._promise = new Promise(() => {});       // 永不得出结论 (模拟自举卡住)
  const started = Date.now();
  assert.strictEqual(await Shell.ensureBounded(80), null, '等待超限应返回 null');
  assert.ok(Date.now() - started < 2000, '应按给定的上限及时返回');
  Shell.reset();
  Shell._promise = Promise.resolve(true);
  assert.strictEqual(await Shell.ensureBounded(80), true, '已有结论时原样返回结论');
  Shell.reset();
  console.log('✅ ensureBounded');
}

async function testSpawnCollect() {
  const node = process.execPath;
  const opts = { cwd: os.tmpdir(), env: { ...process.env }, timeout: 15 };

  let r = await CommandExecutor.spawnCollect([node, '-e', "process.stdout.write('hi')"], opts);
  assert.deepStrictEqual(r, { result: 'hi', exitcode: 0, timeout: false });

  r = await CommandExecutor.spawnCollect([node, '-e', 'process.exit(7)'], opts);
  assert.strictEqual(r.exitcode, 7, '退出码透传');
  assert.strictEqual(r.timeout, false);

  r = await CommandExecutor.spawnCollect([path.join(os.tmpdir(), 'kisama-not-here-' + Date.now(), 'nope'), 'x'], opts);
  assert.strictEqual(r.exitcode, -1);
  assert.ok(r.result.startsWith('[ERROR] spawn '), `启动失败应带原因: ${r.result}`);

  r = await CommandExecutor.spawnCollect([node, '-e', 'setTimeout(function () {}, 8000)'], { ...opts, timeout: 0.5 });
  assert.strictEqual(r.exitcode, 124, '超时按既有口径记作 124');
  assert.strictEqual(r.timeout, true);

  // 子进程已退出、管道仍被后代进程持有: 不干等后代退出 (改造前 exec() 会挂到后代进程结束)
  const holder = "require('child_process').spawn(process.execPath, ['-e', 'setTimeout(function () {}, 8000)'], { stdio: ['ignore', 1, 2] }); process.exit(5)";
  const t0 = Date.now();
  r = await CommandExecutor.spawnCollect([node, '-e', holder], { ...opts, timeout: 1 });
  assert.strictEqual(r.exitcode, 5, '按已退出子进程的真实退出码结算');
  assert.strictEqual(r.timeout, false);
  assert.ok(Date.now() - t0 < 6000, `不应等待后代进程: ${Date.now() - t0}ms`);

  if (process.platform !== 'win32') {
    // 子进程忽略 TERM: 5 秒后补 KILL, 不永久挂起
    const t1 = Date.now();
    r = await CommandExecutor.spawnCollect([node, '-e', "process.on('SIGTERM', function () {}); setTimeout(function () {}, 30000)"], { ...opts, timeout: 0.3 });
    assert.strictEqual(r.exitcode, 124);
    assert.strictEqual(r.timeout, true);
    assert.ok(Date.now() - t1 < 12000, `忽略 TERM 时应在补 KILL 后结束: ${Date.now() - t1}ms`);
  }
  console.log('✅ spawnCollect: 退出码 / 启动失败 / 超时 / 补 KILL / 管道被持有');
}

async function testExecute() {
  // 端到端: Windows 走 exec() (ComSpec), POSIX 走 Shell 规格。本机有 shell 才跑
  const r = await CommandExecutor.execute('echo kisama-shell-test', { timeout: 15 });
  assert.strictEqual(r.exitcode, 0, `exitcode=${r.exitcode} result=${r.result}`);
  assert.ok(String(r.result).includes('kisama-shell-test'), `输出: ${r.result}`);
  assert.ok(!r.timeout, '未超时 (Windows 的 exec() 分支此处为 null, POSIX 分支为 false, 均为假值)');
  assert.strictEqual(r.cmd, 'echo kisama-shell-test');
  // 缺省工作目录必须是当前用户进得去的目录 (非 root 进程继承 root 的启动目录时, 显式传给 spawn 的 cwd 会让每条命令 EACCES)
  const def = CommandExecutor.defaultCwd();
  assert.doesNotThrow(() => fs.accessSync(def, fs.constants.R_OK | fs.constants.X_OK), `缺省 cwd 不可进入: ${def}`);
  assert.ok(path.isAbsolute(def), `缺省 cwd 应为绝对路径: ${def}`);
  // 启动失败文案: 带错误码、工作目录与排查提示
  const se = CommandExecutor.spawnError('/x/loader', Object.assign(new Error('nope'), { code: 'EACCES' }), '/root');
  assert.strictEqual(se, '[ERROR] spawn /x/loader EACCES (cwd=/root) (工作目录不可进入, 或该程序无执行权限)');
  assert.ok(CommandExecutor.spawnError('/x/sh', Object.assign(new Error('nope'), { code: 'ENOENT' })).includes('(程序或其解释器不存在)'));
  console.log('✅ CommandExecutor.execute 端到端 / 缺省工作目录 / 启动失败文案');
}

async function main() {
  testSplitArgv();
  testParseSetting();
  testResolveSyncPosix();
  testResolveSyncWindows();
  await testEnsure();
  await testEnsureBounded();
  await testSpawnCollect();
  await testExecute();
  Shell.reset();
  console.log('🎉 test_shell_resolver 全部通过');
}

// 兜底报错走同步写: Windows 上 stderr 管道是异步的, console.error 后紧跟 process.exit 会把报错截掉
main().catch((e) => { fs.writeSync(2, String((e && e.stack) || e) + '\n'); process.exit(1); });
