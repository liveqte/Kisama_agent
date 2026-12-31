// TaskStore 任务持久化单测 (0.5.7, 不启动 agent, docs/API.MD 7.1)
// 运行: node tests/js/test_task_store.js
const { TaskStore, TaskManager, Config, CommandExecutor } = require('../../js/agent.js');
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const TEST_KEY_HEX = 'aa'.repeat(32);
const TEST_KEY_B64 = Buffer.from(Array.from({ length: 32 }, (_, i) => i)).toString('base64');

function tempDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function withEnv(env, fn) {
  const saved = {};
  for (const k of Object.keys(env)) { saved[k] = process.env[k]; process.env[k] = env[k]; }
  try {
    return fn();
  } finally {
    for (const k of Object.keys(env)) {
      if (saved[k] === undefined) delete process.env[k]; else process.env[k] = saved[k];
    }
  }
}

function makeStore(dir, key = TEST_KEY_HEX, kstorePath) {
  withEnv({ KSTORE: kstorePath !== undefined ? kstorePath : path.join(dir, 'store.enc'), KSTORE_KEY: key }, () => {
    TaskStore.init();
  });
  return TaskStore.state;
}

function resetState() {
  TaskStore.state.enabled = false;
  TaskStore.state.locked = false;
  TaskStore.state.path = null;
  TaskStore.state.key = null;
  TaskStore.state.lastSavedAt = null;
  TaskStore.state.hubregs = [];
  Config.onetasks = [];
  Config.crontasks = {};
  TaskManager._onetimeLockBusy = false;
  TaskManager._onetimeLockQueue = [];
  TaskManager._onetimeLaunching = false;
}

async function testKeyParsing() {
  resetState();
  makeStore(tempDir('ks_'));
  assert.strictEqual(TaskStore.state.enabled, true, '合法 hex 密钥应启用持久化');

  resetState();
  makeStore(tempDir('ks_'), TEST_KEY_B64);
  assert.strictEqual(TaskStore.state.enabled, true, '合法 base64 密钥应启用持久化');

  for (const bad of ['short', 'zz'.repeat(32), 'AA'.repeat(31), '!'.repeat(44)]) {
    resetState();
    makeStore(tempDir('ks_'), bad);
    assert.strictEqual(TaskStore.state.enabled, false, `非法密钥 (${bad.slice(0, 8)}...) 应 fail-closed 关闭`);
    assert.strictEqual(TaskStore.state.path, null);
  }

  resetState();
  makeStore(tempDir('ks_'), '');
  assert.strictEqual(TaskStore.state.enabled, false, '缺少 KSTORE_KEY 应关闭');

  for (const off of ['off', '0', 'OFF', 'false']) {
    resetState();
    makeStore(tempDir('ks_'), TEST_KEY_HEX, off);
    assert.strictEqual(TaskStore.state.enabled, false, `KSTORE=${off} 应显式关闭持久化`);
  }

  // KSTORE 0.7.4 定义: 值为运行时数据根目录, 任务库固定 <root>/store.enc; 旧语义 store.enc 路径兼容
  const rootDir = tempDir('ks_root_');
  resetState();
  makeStore(rootDir, TEST_KEY_HEX, rootDir);
  assert.strictEqual(TaskStore.state.enabled, true, 'KSTORE 根目录应启用持久化');
  assert.strictEqual(path.resolve(TaskStore.state.path), path.join(rootDir, 'store.enc'), '任务库应位于 <root>/store.enc');
  TaskStore.save(['echo root'], {});
  resetState();
  makeStore(rootDir, TEST_KEY_HEX, path.join(rootDir, 'store.enc'));
  assert.deepStrictEqual(TaskStore.load().onetasks, ['echo root'], '旧 store.enc 路径应兼容为同一任务库');

  console.log('✅ KSTORE_KEY 解析与开关语义 (KSTORE 根目录 + 旧 store.enc 兼容)');
}

async function testSaveLoadRoundtrip() {
  resetState();
  const dir = tempDir('ks_rt_');
  makeStore(dir);
  const onetasks = ['echo one', 'python -c "print(1)"\necho two'];
  const crontasks = { '*/5 * * * *': 'echo hi' };
  assert.strictEqual(TaskStore.save(onetasks, crontasks), true, 'save 应成功');
  assert.ok(TaskStore.state.lastSavedAt, 'save 后应有 last_saved_at');

  // 密文不含明文命令
  const payload = fs.readFileSync(path.join(dir, 'store.enc'), 'utf8');
  assert.ok(!payload.includes('echo one'), '密文中不得出现明文命令');

  resetState();
  makeStore(dir);
  const restored = TaskStore.load();
  assert.deepStrictEqual(restored.onetasks, onetasks, '多行命令应原样恢复');
  assert.deepStrictEqual(restored.crontasks, crontasks);

  // 文件缺失 = 首次运行
  resetState();
  makeStore(tempDir('ks_miss_'));
  const empty = TaskStore.load();
  assert.deepStrictEqual(empty.onetasks, []);
  assert.deepStrictEqual(empty.crontasks, {});

  console.log('✅ save→load 往返 (含多行命令) 与密文检查');
}

async function testHubregsSubtype() {
  // hub 注册任务子类型 (data.hubregs, 0.6.6 续批): round-trip / 旧格式兼容 / save 保留 / 非法过滤
  resetState();
  const dir = tempDir('ks_hr_');
  makeStore(dir);
  assert.strictEqual(TaskStore.saveHubregs([
    { hub: 'https://hub.example.com', kname: 'demo1', ports: [7788] }
  ]), true, 'saveHubregs 应成功');
  const direct = JSON.parse(TaskStore.decrypt(TaskStore.state.key, fs.readFileSync(path.join(dir, 'store.enc'), 'utf8')));
  assert.ok(Array.isArray(direct.data.hubregs) && direct.data.hubregs.length === 1, '容器应含 hubregs 键');

  resetState();
  makeStore(dir);
  const restored = TaskStore.load();
  // 0.6.9 节点分组起 hubregs 条目归一化恒含 group (缺省空串=根组)
  assert.deepStrictEqual(TaskStore.getHubregs(),
    [{ hub: 'https://hub.example.com', kname: 'demo1', ports: [7788], group: '' }], 'load 应恢复 hubregs');
  assert.strictEqual(restored.onetasks.length, 0);

  // 既有任务 API 落盘不得丢 hubregs
  assert.strictEqual(TaskStore.save(['echo hi'], { '*/5 * * * *': 'echo cron' }), true);
  resetState();
  makeStore(dir);
  TaskStore.load();
  assert.strictEqual(TaskStore.getHubregs().length, 1, 'save(onetasks, crontasks) 必须保留 hubregs');

  // 老版本写入的容器 (data 无 hubregs 键) 加载 → 空
  resetState();
  const dirLegacy = tempDir('ks_legacy_');
  makeStore(dirLegacy);
  const legacyDoc = { magic: TaskStore.MAGIC, version: TaskStore.VERSION, saved_at: '2026-01-01T00:00:00Z',
                      data: { onetasks: ['echo old'], crontasks: {} } };
  fs.writeFileSync(path.join(dirLegacy, 'store.enc'), TaskStore.encrypt(TaskStore.state.key, JSON.stringify(legacyDoc)), 'utf8');
  TaskStore.load();
  assert.deepStrictEqual(TaskStore.getHubregs(), [], '旧格式应得空 hubregs');
  assert.deepStrictEqual(TaskStore.load().onetasks, ['echo old']);

  // 非法条目过滤 (端口越界)
  resetState();
  const dirBad = tempDir('ks_bad_');
  makeStore(dirBad);
  assert.strictEqual(TaskStore.saveHubregs([
    { hub: 'https://hub.test', kname: 'ok1', ports: [7788, 99999, 0] },
    'not-a-dict',
    { kname: 'no-hub', ports: [] }
  ]), true);
  resetState();
  makeStore(dirBad);
  TaskStore.load();
  assert.strictEqual(TaskStore.getHubregs().length, 1, '非法条目应过滤');
  assert.deepStrictEqual(TaskStore.getHubregs()[0].ports, [7788]);

  // 未启用 KSTORE: saveHubregs false 且内存字段不更新
  resetState();
  TaskStore.state.enabled = false;
  assert.strictEqual(TaskStore.saveHubregs([{ hub: 'https://h', kname: 'x', ports: [] }]), false);
  assert.deepStrictEqual(TaskStore.getHubregs(), []);

  console.log('✅ hub 注册任务子类型 (hubregs) 往返/兼容/过滤');
}

async function testQuarantine() {
  resetState();
  const dir = tempDir('ks_q_');
  makeStore(dir);
  TaskStore.save(['cmd'], {});

  fs.writeFileSync(path.join(dir, 'store.enc'), 'definitely-not-a-valid-payload', 'utf8');
  let restored = TaskStore.load();
  assert.deepStrictEqual(restored.onetasks, [], '损坏文件应安全降级为空表');
  assert.strictEqual(fs.readdirSync(dir).filter(f => f.startsWith('store.enc.bad-')).length, 1, '损坏文件应被隔离改名');

  // 错误密钥 → 隔离 (先重新生成有效密文, 再换密钥加载)
  resetState();
  makeStore(dir);
  TaskStore.save(['cmd'], {});
  resetState();
  makeStore(dir, 'bb'.repeat(32));
  restored = TaskStore.load();
  assert.deepStrictEqual(restored.onetasks, []);
  assert.strictEqual(fs.readdirSync(dir).filter(f => f.startsWith('store.enc.bad-')).length, 2, '错误密钥加载后原文件应被隔离');

  console.log('✅ 损坏/错误密钥文件隔离');
}

async function testHigherVersionLocked() {
  resetState();
  const dir = tempDir('ks_v_');
  makeStore(dir);
  const doc = JSON.stringify({ magic: 'kisama-store', version: 99, saved_at: 't', data: {} });
  const iv = require('crypto').randomBytes(12);
  const cipher = require('crypto').createCipheriv('aes-256-gcm', TaskStore.state.key, iv);
  const ct = Buffer.concat([cipher.update(Buffer.from(doc, 'utf8')), cipher.final()]);
  const payload = Buffer.from(JSON.stringify({
    nonce: iv.toString('base64'),
    tag: cipher.getAuthTag().toString('base64'),
    ciphertext: ct.toString('base64')
  }), 'utf8').toString('base64');
  fs.writeFileSync(path.join(dir, 'store.enc'), payload, 'utf8');

  const restored = TaskStore.load();
  assert.deepStrictEqual(restored.onetasks, []);
  assert.strictEqual(TaskStore.state.locked, true, '高版本数据应锁定写');
  assert.strictEqual(TaskStore.save(['cmd'], {}), false, '只读状态下禁止覆盖写');
  assert.ok(fs.existsSync(path.join(dir, 'store.enc')), '高版本原文件必须保留');

  console.log('✅ 高版本数据锁定保护');
}

async function testTaskManagerGate() {
  resetState();
  const dir = tempDir('ks_tm_');
  makeStore(dir);

  // 恢复: load 结果写入 Config
  TaskStore.save(['echo restored'], { '0 5 * * *': 'echo cron' });
  resetState();
  makeStore(dir);
  const restored = TaskStore.load();
  Config.onetasks = restored.onetasks;
  Config.crontasks = restored.crontasks;
  assert.deepStrictEqual(Config.onetasks, ['echo restored']);
  assert.deepStrictEqual(Config.crontasks, { '0 5 * * *': 'echo cron' });

  // 首次非空 POST: 新身份 → 执行整表
  resetState();
  makeStore(dir);
  const r1 = await TaskManager.setOnetimeTasks(['echo first']);
  assert.strictEqual(r1.executed.length, 1, '首次非空 POST 应执行');
  assert.strictEqual(r1.persisted, true);
  const first = [...Config.onetasks];
  assert.ok(TaskManager.parseTaskMeta(first[0]), '应规范化盖章元数据行');

  // 同表重推: 幂等不执行, executed 恒为数组 []
  const r2 = await TaskManager.setOnetimeTasks(first);
  assert.deepStrictEqual(r2.executed, []);
  assert.deepStrictEqual(Config.onetasks, first);

  // 仅 updated 元数据变化: 保留原 id/updated, 不触发
  const tampered = [first[0].replace(/updated=\d+/, 'updated=9999999999999')];
  const r3 = await TaskManager.setOnetimeTasks(tampered);
  assert.deepStrictEqual(r3.executed, []);
  assert.deepStrictEqual(Config.onetasks, first);

  // 重排/仅删除: 不触发 (分两次创建使两条任务元数据 id 不同)
  await TaskManager.setOnetimeTasks(['echo second']);
  await new Promise(r => setTimeout(r, 3));
  await TaskManager.setOnetimeTasks(['echo second', 'echo third']);
  const two = [...Config.onetasks];
  assert.strictEqual(two.length, 2);
  assert.notStrictEqual(TaskManager.parseTaskMeta(two[0]).id, TaskManager.parseTaskMeta(two[1]).id);
  const reordered = await TaskManager.setOnetimeTasks([two[1], two[0]]);
  assert.deepStrictEqual(reordered.executed, [], '仅重排不触发');
  assert.deepStrictEqual(Config.onetasks, [two[1], two[0]]);
  const deleted = await TaskManager.setOnetimeTasks([Config.onetasks[0]]);
  assert.deepStrictEqual(deleted.executed, [], '仅删除不触发');

  // 内容变化 (保留原 id): 触发执行整张新表
  await TaskManager.setOnetimeTasks(['echo c']);
  await new Promise(r => setTimeout(r, 3));
  await TaskManager.setOnetimeTasks(['echo c', 'echo d']);
  const cd = [...Config.onetasks];
  const oldId = TaskManager.parseTaskMeta(cd[0]).id;
  const changed = cd[0].replace(/echo c$/, 'echo c-changed');
  const changedRes = await TaskManager.setOnetimeTasks([changed, cd[1]]);
  assert.strictEqual(changedRes.executed.length, 2, '触发时必须执行整张新表');
  assert.strictEqual(TaskManager.parseTaskMeta(Config.onetasks[0]).id, oldId, '内容变化保留原 id');
  assert.strictEqual(TaskManager.stripTaskMetaLine(Config.onetasks[0]).trim(), 'echo c-changed');

  // POST []: 清空落盘不执行, executed=[]
  const cleared = await TaskManager.setOnetimeTasks([]);
  assert.strictEqual(cleared.status, 'ok');
  assert.strictEqual(cleared.count, 0);
  assert.deepStrictEqual(cleared.tasks, []);
  assert.deepStrictEqual(cleared.executed, []);
  assert.strictEqual(cleared.persisted, true);
  assert.deepStrictEqual(Config.onetasks, []);
  assert.deepStrictEqual(TaskStore.load().onetasks, []);

  // 手动 execute: 无条件整表重跑
  await TaskManager.setOnetimeTasks(['echo gate-on']);
  const manual1 = await TaskManager.executeOnetimeTasks();
  const manual2 = await TaskManager.executeOnetimeTasks();
  assert.strictEqual(manual1.executed, 1);
  assert.strictEqual(manual2.executed, 1);

  // pending 标志: 执行进行中为 true, 完成后 false
  const origExecute = CommandExecutor.execute;
  let release;
  let startedResolve;
  const gate = new Promise(r => { release = r; });
  const started = new Promise(r => { startedResolve = r; });
  CommandExecutor.execute = async (cmd) => {
    startedResolve();
    await gate;
    return { result: 'ok', exitcode: 0, timeout: false, cmd };
  };
  try {
    assert.strictEqual(TaskManager.getTaskStatus().onetime.pending, false);
    const running = TaskManager.executeOnetimeTasks();
    await started;
    assert.strictEqual(TaskManager.getTaskStatus().onetime.pending, true);
    // 串行锁: 执行中再调用的 setOnetimeTasks 需排队等待
    const queued = TaskManager.setOnetimeTasks(['echo queued']);
    await new Promise(r => setImmediate(r));
    assert.notStrictEqual(TaskManager.parseTaskMeta(Config.onetasks[0]).id && TaskManager.stripTaskMetaLine(Config.onetasks[0]).trim(), 'echo queued',
      '执行中排队请求不得越序改写任务表');
    release();
    await running;
    await queued;
    assert.strictEqual(TaskManager.getTaskStatus().onetime.pending, false);
  } finally {
    CommandExecutor.execute = origExecute;
  }

  console.log('✅ TaskManager 恢复与 onetime 变更触发执行语义');
}

(async () => {
  try {
    await testKeyParsing();
    await testSaveLoadRoundtrip();
    await testHubregsSubtype();
    await testQuarantine();
    await testHigherVersionLocked();
    await testTaskManagerGate();
    resetState();
    console.log('ALL TASK STORE TESTS PASSED');
  } catch (e) {
    console.error('❌ TEST FAILED:', e);
    resetState();
    process.exit(1);
  }
})();
