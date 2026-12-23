// 管理器协议 (0.7.3 起, docs/API.MD 十五) 离线单元测试 (js 版, 不启动 agent):
// 1. 版本号比较: 纯数字段按整数 (0.7.10 > 0.7.9), 端后缀不参与, "07" 与 "7" 相等
// 2. 数据目录口径与 TaskStore 生效路径对账: 环境变量 / 存在但为空 (≠ 未设置) / off 取值 / 缺省 $HOME/.tmp / 相对路径
//    ("未设置时读启动文件同目录 .env" 由 tests/manager/e2e_manager.py 的 D1/D2 场景实跑覆盖)
// 3. 文件头提取与注入: 与 panel buildJsEnvHeader / extractPersistEnvEntries 逐字互认, 整行形态, 首次出现优先, 键限白名单
// 4. 载荷准备: 已含文件头原样使用; 否则补文件头 (请求 env); 非 UTF-8 拒绝
// 5. 协议路径 / 门禁 (tempkey → 403, alone → 409) / 错误对象 / 就绪报到
// 全部离线: 不起进程、不联网、不改动仓库文件。
// 运行: node tests/js/test_manager.js
const { TaskStore, __kisamaMgr: mgr } = require('../../js/agent.js');
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const TEST_KEY_HEX = 'aa'.repeat(32);

// ---- panel agent-source.ts 的同名实现, 按源码照抄作为互认基准 (只认 PERSIST 白名单, 不含公钥键) ----
const PERSIST_ENV_KEYS = ['KMODE', 'KPATH', 'KNAME', 'KNAME_KEY', 'KHUB', 'KHUB_PORTS', 'KHUB_GROUP', 'KSTORE_KEY', 'KSTORE'];
const JSON_STR_RE = '"(?:[^"\\\\]|\\\\.)*"';
const JS_ENV_LINE_RE = new RegExp(`^[\\t ]*(?:process\\.env\\[${JSON_STR_RE}\\]\\s*=\\s*${JSON_STR_RE}\\s*;?[\\t ]*)+$`);
const ENV_PAIR_RE = new RegExp(`(?:process\\.env|_os\\.environ)\\[(${JSON_STR_RE})\\]\\s*=\\s*(${JSON_STR_RE})\\s*;?`, 'g');

function panelExtract(headerText) {
  const entries = [];
  const seen = new Set();
  for (const line of headerText.split('\n')) {
    if (!JS_ENV_LINE_RE.test(line)) continue;
    ENV_PAIR_RE.lastIndex = 0;
    let m;
    while ((m = ENV_PAIR_RE.exec(line))) {
      const key = JSON.parse(m[1]);
      if (!seen.has(key) && PERSIST_ENV_KEYS.includes(key)) {
        seen.add(key);
        entries.push([key, JSON.parse(m[2])]);
      }
    }
  }
  return entries;
}

function panelBuild(entries, scriptContent) {
  if (!entries.length) return '';
  const shebang = '#!/usr/bin/env node';
  let body = scriptContent.replace(new RegExp('^' + shebang + '[^\\S\\n]*\\n?'), '');
  body = body.replace(new RegExp('\\n' + shebang, 'g'), '\n');
  body = body.replace(new RegExp('\\};\\s*' + shebang, 'g'), '};');
  body = body.replace(/^\n+/, '');
  const block = entries.map((e) => `process.env[${JSON.stringify(e.key)}]=${JSON.stringify(e.value)};`).join('') + '\n';
  return shebang + '\n' + block + body;
}

function withEnv(env, fn) {
  const saved = {};
  for (const k of Object.keys(env)) { saved[k] = process.env[k]; if (env[k] === undefined) delete process.env[k]; else process.env[k] = env[k]; }
  try {
    return fn();
  } finally {
    for (const k of Object.keys(env)) {
      if (saved[k] === undefined) delete process.env[k]; else process.env[k] = saved[k];
    }
  }
}

const norm = (p) => (process.platform === 'win32' ? path.resolve(p).toLowerCase() : path.resolve(p));

function tempDir(prefix) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  return dir;
}

async function testVersionCompare() {
  const cases = [
    ['0.7.3', '0.7.3', 0], ['0.7.3-js', '0.7.3', 0], ['0.7.10', '0.7.9', 1], ['0.7.9', '0.7.10', -1],
    ['0.8', '0.7.9', 1], ['1.0', '0.9.9', 1], ['0.7', '0.7.1', -1], ['1.0.0.1', '1.0.0', 1], ['07', '7', 0],
    ['1.0.a', '1.0.b', -1], ['1.0.1', '1.0.x', -1], ['0.7.3-beta', '0.7.3', 0],
  ];
  for (const [a, b, want] of cases) {
    assert.strictEqual(mgr.compareVersions(a, b), want, `${a} vs ${b}`);
    assert.strictEqual(mgr.compareVersions(b, a), want === 0 ? 0 : -want, `${b} vs ${a} 应反对称`);
  }
  assert.strictEqual(mgr.END, 'node');
  assert.strictEqual(mgr.EXIT_RESTART, 80);
  assert.strictEqual(mgr.EXIT_SWITCH, 81);
  assert.deepStrictEqual([...mgr.HEADER_KEYS].sort(), [...PERSIST_ENV_KEYS, 'ECDSA_PUBKEY', 'ECIES_PUBKEY'].sort());
  for (const bad of ['', '../x', 'a b', '1.2;3', 'x'.repeat(33)]) assert.ok(!mgr.VERSION_RE.test(bad), bad);
  assert.ok(mgr.VERSION_RE.test('0.7.3-js'));
  console.log('✅ 版本比较与协议常量');
}

function testDataDir() {
  const tmp = tempDir('kisama-mgr-unit-');
  try {
    const home = path.join(tmp, 'home');
    fs.mkdirSync(home);
    const base = { USERPROFILE: home, HOME: home, KISAMA_MANAGED: undefined, KSTORE_KEY: TEST_KEY_HEX };
    const def = path.join(home, '.tmp');
    const check = (expect, label) => {
      const state = TaskStore.init();
      const storeDir = state.enabled ? path.dirname(path.resolve(state.path)) : path.join(TaskStore.homeDir(), '.tmp');
      assert.strictEqual(norm(mgr.dataDir()), norm(expect), `${label}: 管理器数据目录`);
      assert.strictEqual(norm(storeDir), norm(expect), `${label}: TaskStore 生效路径所在目录`);
    };
    // 环境变量给出 KSTORE: 数据目录 = 其所在目录 (相对路径相对 cwd)
    const abs = path.join(tmp, 'a', 'store.enc');
    withEnv({ ...base, KSTORE: abs }, () => check(path.dirname(abs), '绝对路径'));
    withEnv({ ...base, KSTORE: path.join('rel', 'store.enc') }, () => check(path.join(process.cwd(), 'rel'), '相对路径'));
    // 真实环境变量存在但为空 ≠ 未设置: .env 不填补, 两边同取缺省目录
    withEnv({ ...base, KSTORE: '' }, () => check(def, '存在但为空'));
    for (const off of ['off', '0', 'none', 'false', ' FALSE ']) {
      withEnv({ ...base, KSTORE: off }, () => check(def, `KSTORE=${off}`));
    }
    // dataDirFor: 与环境无关的纯口径 (缺省目录仍跟随 HOME 环境变量)
    withEnv(base, () => {
      assert.strictEqual(norm(mgr.dataDirFor('  ' + path.join(tmp, 'b', 's.enc') + '  ')), norm(path.join(tmp, 'b')));
      assert.strictEqual(norm(mgr.dataDirFor(undefined)), norm(def));
      assert.strictEqual(norm(mgr.dataDirFor(null)), norm(def));
      assert.strictEqual(norm(mgr.dataDirFor(' \t ')), norm(def));
    });
    // dataDir 不受 KISAMA_MANAGED 影响 (那是 agent 一侧的协议目录)
    withEnv({ ...base, KSTORE: abs, KISAMA_MANAGED: tmp }, () => check(path.dirname(abs), 'managed 下相同'));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  console.log('✅ 数据目录口径与 TaskStore 对账');
}

const ENTRIES = [['ECDSA_PUBKEY', 'AxLjwYMr0CZ1W5HkfakURXdgpUVqbgJUirB4ZkRZu7k3'], ['KMODE', '3'],
  ['KNAME', 'say "hi" \\ bye'], ['KSTORE', '/srv/k/store.enc'], ['KNAME_KEY', '秘密'], ['KSTORE_KEY', TEST_KEY_HEX]];

function testEnvHeader() {
  const bodies = [
    '#!/usr/bin/env node\nconst a = 1;\n',
    '#!/usr/bin/env node  \nconst a=1;',          // shebang 行尾空白
    '#!/usr/bin/env node\r\nconst a=1;\n',        // CRLF
    'const a = 1;\n',                             // 无 shebang
    '\n\n#!/usr/bin/env node\nconst a=1;\n',      // 前导空行 + 内嵌 shebang
    'function f() {\n#!/usr/bin/env node\n}\n',
    '};\n\n#!/usr/bin/env node\nfoo\n',
    '#!/usr/bin/env node',
    '',
  ];
  for (const body of bodies) {
    const mine = mgr.buildEnvHeader(body, new Map(ENTRIES));
    assert.strictEqual(mine, panelBuild(ENTRIES.map(([key, value]) => ({ key, value })), body), JSON.stringify(body));
  }
  assert.strictEqual(mgr.buildEnvHeader('x\n', new Map()), 'x\n');      // 无条目原样返回
  const built = mgr.buildEnvHeader('#!/usr/bin/env node\nconst a=1;\n', new Map(ENTRIES));
  assert.ok(built.startsWith('#!/usr/bin/env node\nprocess.env["ECDSA_PUBKEY"]="AxLjwYMr0CZ1W5HkfakURXdgpUVqbgJUirB4ZkRZu7k3";'),
    '文件头必须紧跟 shebang 且位于任何 agent 代码之前');
  // 互认: panel 构造的文件头 agent 能提取; agent 构造的文件头 panel 能提取 (白名单内条目)
  const panelBuilt = panelBuild(ENTRIES.map(([key, value]) => ({ key, value })), '#!/usr/bin/env node\nconst a=1;\n');
  assert.deepStrictEqual([...mgr.extractEnvHeader(panelBuilt)], ENTRIES);
  assert.deepStrictEqual(panelExtract(built), ENTRIES.filter(([k]) => PERSIST_ENV_KEYS.includes(k)));
  // 整行形态 + 首次出现优先 + 键限白名单
  const tricky = [
    'process.env["KNAME"]="first"',
    'process.env["KNAME"]="second";process.env["KMODE"]="1"',
    '\tprocess.env["KPATH"]="/a/b"  ',
    'process.env["PATH"]="/evil"',
    'if (x) process.env["KNAME"]="y"',
    'process.env["KNAME"]=process.env.KNAME||""',
    'process.env["KNAME"]="tail"; console.log(1)',
  ].join('\n');
  assert.deepStrictEqual([...mgr.extractEnvHeader(tricky)], [['KNAME', 'first'], ['KMODE', '1'], ['KPATH', '/a/b']]);
  console.log('✅ 文件头提取/注入与 panel 互认');
}

function testPrepareText() {
  const raw = '#!/usr/bin/env node\nconst a=1;\n';
  // 已含文件头 (path 模式: panel 已注入): 原样使用, 不二次注入
  const panelBuilt = Buffer.from(panelBuild(ENTRIES.map(([key, value]) => ({ key, value })), raw), 'utf8');
  assert.deepStrictEqual(mgr.prepareText(panelBuilt, { KNAME: 'override' }), panelBuilt);
  // 原始产物 (url 模式): 补文件头, 条目 = 仓库 agent.js 头部继承到的条目 (此处无) + 请求 env
  const out = mgr.prepareText(Buffer.from(raw, 'utf8'), { KNAME: 'override', KMODE: '3' }).toString('utf8');
  assert.deepStrictEqual([...mgr.extractEnvHeader(out)], [['KNAME', 'override'], ['KMODE', '3']]);
  assert.ok(out.startsWith('#!/usr/bin/env node\nprocess.env["KNAME"]="override";process.env["KMODE"]="3";\n'));
  assert.ok(out.endsWith('const a=1;\n'), '正文保持不变');
  // 无条目: 不加文件头
  const plain = mgr.prepareText(Buffer.from(raw, 'utf8'), {}).toString('utf8');
  assert.strictEqual(plain, raw);
  // 非 UTF-8: 422 invalid_payload
  try {
    mgr.prepareText(Buffer.from([0xff, 0xfe, 0x00, 0x62, 0x61, 0x64]), {});
    assert.fail('非 UTF-8 载荷应被拒绝');
  } catch (e) {
    assert.strictEqual(e.upgrade, true);
    assert.strictEqual(e.status, 422);
    assert.strictEqual(e.code, 'invalid_payload');
  }
  console.log('✅ 载荷准备');
}

function testProtocolHelpers() {
  const tmp = tempDir('kisama-mgr-unit-');
  try {
    withEnv({ KISAMA_MANAGED: undefined }, () => {
      assert.strictEqual(mgr.dir(), '');
      assert.strictEqual(mgr.readJson(path.join(tmp, 'nope')), null);
    });
    withEnv({ KISAMA_MANAGED: tmp }, () => {
      assert.strictEqual(mgr.dir(), tmp);
      assert.strictEqual(mgr.path('.ready'), path.join(tmp, 'kisama-agent-node.ready'));
      mgr.notifyReady('1.2.3-js');                     // 监听建立后的报到: 管理器据此判定启动成功
      const ready = JSON.parse(fs.readFileSync(path.join(tmp, 'kisama-agent-node.ready'), 'utf8'));
      assert.deepStrictEqual(ready, { version: '1.2.3-js', pid: process.pid });
      // 协议文件写一半/损坏: readJson 按 null 处理, 不抛
      fs.writeFileSync(path.join(tmp, 'kisama-agent-node.last'), '{broken', 'utf8');
      assert.strictEqual(mgr.readJson(path.join(tmp, 'kisama-agent-node.last')), null);
    });
    const res = () => ({ code: 0, payload: null, status(c) { this.code = c; return this; }, json(o) { this.payload = o; return this; } });
    // tempkey / MCP 持有者: 403
    let r = res();
    assert.strictEqual(mgr.staticKeyRequired({ key_source: 'temp' }, r), true);
    assert.strictEqual(r.code, 403);
    assert.strictEqual(r.payload.code, 'static_key_required');
    // DEBUG 模式不标 key_source, 视同静态
    r = res();
    assert.strictEqual(mgr.staticKeyRequired({}, r), false);
    assert.strictEqual(mgr.staticKeyRequired({ key_source: 'static' }, r), false);
    // alone 模式: 409
    r = res();
    mgr.unsupported(r);
    assert.strictEqual(r.code, 409);
    assert.strictEqual(r.payload.code, 'unsupported_mode');
    const err = mgr.upgradeError(422, 'invalid_version', 'x');
    assert.deepStrictEqual([err.upgrade, err.status, err.code, err.message], [true, 422, 'invalid_version', 'x']);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  console.log('✅ 协议路径 / 门禁 / 错误对象 / 就绪报到');
}

function testReplaceRetry() {
  // 协议文件原子写在 Windows 上会撞上"目标正被读方打开"的瞬间 (panel 轮询状态时 agent 就在读这些文件):
  // 必须退避重试到成功, 不能丢写; 非瞬时错误不得空转。用替换 fs.renameSync 的方式注入占用错误
  const tmp = tempDir('kisama-mgr-unit-');
  const realRename = fs.renameSync;
  const busy = (code) => { const e = new Error(`${code}: operation not permitted, rename`); e.code = code; return e; };
  try {
    const src = path.join(tmp, 'a.tmp');
    const dst = path.join(tmp, 'a');
    fs.writeFileSync(src, 'new');
    fs.writeFileSync(dst, 'old');
    let calls = 0;
    fs.renameSync = (a, b) => { calls += 1; if (calls <= 3) throw busy('EPERM'); return realRename(a, b); };
    mgr.replace(src, dst);
    assert.strictEqual(calls, 4);
    assert.strictEqual(fs.readFileSync(dst, 'utf8'), 'new');
    // 读方始终不松手: 1 次 + 12 次重试后抛出
    calls = 0;
    fs.renameSync = () => { calls += 1; throw busy('EBUSY'); };
    assert.throws(() => mgr.replace(src, dst), /EBUSY/);
    assert.strictEqual(calls, 13);
    // 非瞬时错误不重试
    calls = 0;
    fs.renameSync = () => { calls += 1; throw busy('ENOENT'); };
    assert.throws(() => mgr.replace(src, dst), /ENOENT/);
    assert.strictEqual(calls, 1);
    // atomicWrite 失败清理临时文件; writeJson 不抛
    const target = path.join(tmp, 'kisama-agent-node.last');
    fs.writeFileSync(target, 'old');
    calls = 0;
    fs.renameSync = () => { calls += 1; throw busy('EPERM'); };
    const before = fs.readdirSync(tmp).sort();
    assert.throws(() => mgr.atomicWrite(target, 'x'), /EPERM/);
    assert.deepStrictEqual(fs.readdirSync(tmp).sort(), before, '失败后不留临时文件');
    mgr.writeJson(target, { a: 1 });
    assert.strictEqual(calls, 26);
    assert.strictEqual(fs.readFileSync(target, 'utf8'), 'old');
    // 成功路径
    fs.renameSync = realRename;
    mgr.writeJson(target, { result: 'ok' });
    assert.deepStrictEqual(JSON.parse(fs.readFileSync(target, 'utf8')), { result: 'ok' });
  } finally {
    fs.renameSync = realRename;
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  console.log('✅ 原子写遇瞬时占用重试');
}

(async () => {
  try {
    await testVersionCompare();
    await testReplaceRetry();
    await testDataDir();
    await testEnvHeader();
    await testPrepareText();
    await testProtocolHelpers();
    console.log('ALL MANAGER TESTS PASSED');
  } catch (e) {
    console.error('❌ TEST FAILED:', e);
    process.exit(1);
  }
})();
