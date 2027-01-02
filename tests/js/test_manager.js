// 管理器协议 (0.7.3 起, docs/API.MD 十五) 离线单元测试 (js 版, 不启动 agent):
// 1. 版本号比较: 纯数字段按整数 (0.7.10 > 0.7.9), 端后缀不参与, "07" 与 "7" 相等
// 2. 数据目录口径与 TaskStore 生效路径对账: 环境变量 / 存在但为空 (≠ 未设置) / off 取值 / 缺省 $HOME/.tmp / 相对路径;
//    缺省目录不可用时的回退链 ($HOME → $XDG_RUNTIME_DIR → 系统临时目录 → 启动目录, 真实写探测 + 属主校验) 与子进程 HOME 改写
//    ("未设置时读启动文件同目录 .env" 由 tests/manager/e2e_manager.py 的 D1/D2 场景实跑覆盖)
// 3. 文件头提取与注入: 与 panel buildJsEnvHeader / extractPersistEnvEntries 逐字互认, 整行形态, 首次出现优先, 键限白名单
// 4. 载荷准备: 已含文件头原样使用; 否则补文件头 (请求 env); 非 UTF-8 拒绝
// 5. 协议路径 / 门禁 (tempkey → 403, alone → 409) / 错误对象 / 就绪报到
// 全部离线: 不起进程、不联网、不改动仓库文件。
// 运行: node tests/js/test_manager.js
// 数据目录回退链用例依赖 os.tmpdir(): 指到本进程专属的临时目录, 不受多用户主机上 /tmp 里他人预建目录的影响
// (os.tmpdir() 在模块加载时读取 TMPDIR, 必须先于 agent.js 设置)。收尾时由测试末尾清理
const path = require('path');
const fs = require('fs');
const os = require('os');
const TEST_TMP_ROOT = fs.mkdtempSync(path.join(os.tmpdir(), 'kisama-mgr-tmpdir-'));
process.env.TMPDIR = process.env.TEMP = process.env.TMP = TEST_TMP_ROOT;
process.on('exit', () => { try { fs.rmSync(TEST_TMP_ROOT, { recursive: true, force: true }); } catch (e) { /* 占用 */ } });

const { TaskStore, __kisamaMgr: mgr } = require('../../js/agent.js');
const assert = require('assert');
const cp = require('child_process');

const TEST_KEY_HEX = 'aa'.repeat(32);

// ---- panel agent-source.ts 的同名实现, 按源码照抄作为互认基准 (只认 PERSIST 白名单, 不含公钥键) ----
const PERSIST_ENV_KEYS = ['KPORT', 'KMODE', 'KPATH', 'KNAME', 'KNAME_KEY', 'KHUB', 'KHUB_PORTS', 'KHUB_GROUP', 'KSTORE_KEY', 'KSTORE'];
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

function testSwitchFailReason() {
  // 切换窗口内失败的 .last.reason: 拉起即败带 OS 错误原文 / 未就绪写超时秒数 / 信号致死写信号名 / 普通退出写退出码。
  // 此前拉起失败与就绪超时共用一句"未能在 N 秒内稳定运行", 与事实不符
  const reason = (code, detail) => mgr.switchFailReason(code, detail);
  assert.strictEqual(reason(null, '无法拉起: spawn /x/agent ENOENT'), '新版本无法拉起: spawn /x/agent ENOENT');
  assert.strictEqual(reason(null, '未能在 120 秒内就绪'), '新版本未能在 120 秒内就绪');
  assert.strictEqual(reason(null, '被信号终止 (signal SIGKILL)'), '新版本被信号终止 (signal SIGKILL)');
  assert.strictEqual(reason(3, ''), '新版本启动后退出 (code=3)');
  for (const [code, detail] of [[null, '无法拉起: x'], [null, '未能在 120 秒内就绪'], [128, ''], [3, '']]) {
    assert.ok(!reason(code, detail).includes('稳定运行'), reason(code, detail));
  }
  console.log('✅ 切换失败原因文案');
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
    // 环境变量给出 KSTORE: 新语义即数据根目录; 旧语义 store.enc 路径取所在目录 (相对路径相对 cwd)
    const root = path.join(tmp, 'a');
    const abs = path.join(root, 'store.enc');
    withEnv({ ...base, KSTORE: root }, () => check(root, '根目录 (绝对路径)'));
    withEnv({ ...base, KSTORE: abs }, () => check(root, '旧 store.enc 路径 (绝对路径)'));
    withEnv({ ...base, KSTORE: path.join('rel', 'store.enc') }, () => check(path.join(process.cwd(), 'rel'), '旧 store.enc 路径 (相对路径)'));
    withEnv({ ...base, KSTORE: path.join('rel', 'root') }, () => check(path.join(process.cwd(), 'rel', 'root'), '根目录 (相对路径)'));
    // 真实环境变量存在但为空 ≠ 未设置: .env 不填补, 两边同取缺省目录
    withEnv({ ...base, KSTORE: '' }, () => check(def, '存在但为空'));
    for (const off of ['off', '0', 'none', 'false', ' FALSE ']) {
      withEnv({ ...base, KSTORE: off }, () => check(def, `KSTORE=${off}`));
    }
    // dataDirFor: 与环境无关的纯口径 (缺省目录仍跟随 HOME 环境变量)
    withEnv(base, () => {
      assert.strictEqual(norm(mgr.dataDirFor('  ' + path.join(tmp, 'b') + '  ')), norm(path.join(tmp, 'b')));
      assert.strictEqual(norm(mgr.dataDirFor(path.join(tmp, 'b', 'store.enc'))), norm(path.join(tmp, 'b')));
      assert.strictEqual(norm(mgr.dataDirFor(undefined)), norm(def));
      assert.strictEqual(norm(mgr.dataDirFor(null)), norm(def));
      assert.strictEqual(norm(mgr.dataDirFor(' \t ')), norm(def));
    });
    // dataDir 不受 KISAMA_MANAGED 影响 (那是 agent 一侧的协议目录)
    withEnv({ ...base, KSTORE: root, KISAMA_MANAGED: tmp }, () => check(root, 'managed 下相同'));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  console.log('✅ 数据目录口径与 TaskStore 对账');
}

// 数据目录回退链 (受限环境兼容批次): distroless 类容器的 $HOME 常常不可写, 缺省目录落不了盘时沿候选链
// 找第一个真正可用的目录; 显式 KSTORE 仍是权威
async function testDataDirFallback() {
  const tmp = tempDir('kisama-mgr-fb-');
  const realUsable = mgr.dirUsable.bind(mgr);
  const reset = () => { mgr.lastDirReason = null; mgr.childHome = null; mgr.dirUsable = realUsable; };
  try {
    // HOME 是个普通文件 → $HOME/.tmp 建不出来
    const home = path.join(tmp, 'home-file');
    fs.writeFileSync(home, 'not a directory');
    const xdg = path.join(tmp, 'run');
    const env = { USERPROFILE: undefined, HOME: home, XDG_RUNTIME_DIR: xdg, KSTORE: undefined };

    // 1. 缺省目录不可用 → 回退到 $XDG_RUNTIME_DIR/.tmp; 子进程的 HOME 指到回退目录的父目录
    //    (子进程的任务库 / domain.txt / tempkey 状态都按 $HOME 定位, 不改写就会与协议目录分家)
    withEnv(env, () => {
      reset();
      assert.deepStrictEqual(mgr.dataDirCandidates().map(norm),
        [home, xdg, os.tmpdir(), process.cwd()].map((b) => norm(path.join(b, '.tmp'))), '候选链顺序: $HOME → $XDG_RUNTIME_DIR → 系统临时目录 → 启动目录');
      assert.strictEqual(norm(mgr.dataDir()), norm(path.join(xdg, '.tmp')), '回退到 $XDG_RUNTIME_DIR/.tmp');
      assert.strictEqual(mgr.childHome, xdg, '子进程 HOME = 回退目录的父目录');
      assert.ok(typeof mgr.lastDirReason === 'string' && mgr.lastDirReason.length > 0, `缺省目录不可用的原因应被记录: ${mgr.lastDirReason}`);
      assert.ok(fs.existsSync(path.join(xdg, '.tmp')), '回退目录已建出');
    });

    // 2. 候选链全部不可用 → 按协议交回缺省目录 (main 对其 mkdir 失败后以退出码 2 结束), 不静默换到别处
    withEnv(env, () => {
      reset();
      mgr.dirUsable = () => 'EACCES';
      assert.strictEqual(norm(mgr.dataDir()), norm(path.join(home, '.tmp')));
      assert.strictEqual(mgr.childHome, null, '没有可用候选时不改写 HOME');
    });

    // 3. 显式 KSTORE 仍权威: 新语义为根目录 (兼容旧 store.enc 路径), 缺省目录不可用也不换位置、不改写 HOME
    withEnv({ ...env, KSTORE: path.join(tmp, 'k') }, () => {
      reset();
      assert.strictEqual(norm(mgr.dataDir()), norm(path.join(tmp, 'k')));
      assert.strictEqual(mgr.childHome, null);
      assert.strictEqual(mgr.dirUsable(path.join(tmp, 'k')), null, 'dirUsable: 可建、可写、属主为本用户 → null');
    });
    withEnv({ ...env, KSTORE: path.join(tmp, 'k2', 'store.enc') }, () => {
      reset();
      assert.strictEqual(norm(mgr.dataDir()), norm(path.join(tmp, 'k2')));
    });

    // 4. 候选目录已被他人预建 → 顺延 (公共临时目录下固定名字的目录可能被预建或做成符号链接, 而协议文件里有热升级载荷)
    withEnv(env, () => {
      reset();
      mgr.dirUsable = (dir) => (norm(dir) === norm(path.join(xdg, '.tmp')) ? 'owned by uid 1' : realUsable(dir));
      assert.strictEqual(norm(mgr.dataDir()), norm(path.join(os.tmpdir(), '.tmp')), '属主不符的候选被跳过');
      assert.strictEqual(mgr.childHome, os.tmpdir());
    });
    reset();
    assert.ok(typeof mgr.dirUsable(home) === 'string', '路径是普通文件 → 不可用并给出原因');
    assert.strictEqual(mgr.dirUsable(path.join(tmp, 'fresh')), null, '不存在的目录可建 → 可用');

    // 5. sameProcess: 命令行含载荷路径; 相对路径启动 (npm start 的 "node index.js") 按 /proc/<pid>/cwd 解析
    const script = path.join(tmp, 'payload.js');
    fs.writeFileSync(script, 'setTimeout(function () {}, 20000)');
    const spawnWait = (args) => new Promise((resolve) => {
      const child = cp.spawn(process.execPath, args, { cwd: tmp, stdio: 'ignore' });
      child.on('spawn', () => setTimeout(() => resolve(child), 300));
    });
    let child = await spawnWait([script]);
    try {
      assert.strictEqual(mgr.sameProcess(child.pid, script), true, '绝对路径启动: 命令行含载荷路径');
      assert.strictEqual(mgr.sameProcess(child.pid, path.join(tmp, 'other.js')), false, '别的路径不算同一进程');
    } finally {
      await new Promise((resolve) => { child.on('exit', resolve); child.kill(); });
    }
    if (process.platform !== 'win32') {
      child = await spawnWait(['payload.js']);
      try {
        assert.strictEqual(mgr.sameProcess(child.pid, script), true, '相对路径启动: 按进程 cwd 解析后比对');
        assert.strictEqual(mgr.sameProcess(child.pid, path.join(tmp, 'other.js')), false, '相对路径启动: 别的路径不算');
      } finally {
        await new Promise((resolve) => { child.on('exit', resolve); child.kill(); });
      }
    }
  } finally {
    reset();
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  console.log('✅ 数据目录回退链 / 子进程 HOME / sameProcess 相对路径');
}

// 载荷可替换性预检与跨文件系统落位 (受限环境兼容批次): 切换前判定"载荷换不换得掉", 换不掉如实拒绝而不是
// 进入切换窗口后安装失败; rename 遇 EXDEV (数据目录与载荷不在同一文件系统) 回落为"目标目录内复制 + rename"
async function testPayloadSwitchable() {
  const tmp = tempDir('kisama-mgr-sw-');
  const posix = process.platform !== 'win32';
  try {
    const dir = path.join(tmp, 'app');
    fs.mkdirSync(dir);
    const file = path.join(dir, 'agent.js');
    fs.writeFileSync(file, 'v1');
    assert.deepStrictEqual(mgr.payloadSwitchable(file), { switchable: true, switch_reason: null }, '普通目录 + 自己的文件 → 可切换');
    assert.deepStrictEqual(fs.readdirSync(dir), ['agent.js'], '预检不留临时文件');
    assert.deepStrictEqual(mgr.payloadSwitchable(path.join(dir, 'nope.js')), { switchable: false, switch_reason: 'payload_missing' });

    if (posix) {
      // 粘滞目录 + 文件属于别的用户 (平台托管的应用目录常见形态) → rename 替换会被内核拒绝
      fs.chmodSync(dir, 0o1777);
      assert.deepStrictEqual(mgr.payloadSwitchable(file), { switchable: true, switch_reason: null }, '粘滞目录但文件属于自己 → 仍可切换');
      const realUid = process.geteuid;
      process.geteuid = () => fs.statSync(file).uid + 1;
      try {
        assert.deepStrictEqual(mgr.payloadSwitchable(file), { switchable: false, switch_reason: 'payload_readonly' }, '粘滞目录 + 文件不属于自己 → payload_readonly');
      } finally { process.geteuid = realUid; }
      // 目录不可写 (真实写探测才作数: accessSync 对 root 恒真)
      if (realUid.call(process) !== 0) {
        fs.chmodSync(dir, 0o1777 & ~0o222 & ~0o1000);
        assert.deepStrictEqual(mgr.payloadSwitchable(file), { switchable: false, switch_reason: 'payload_dir_unwritable' }, '目录不可写 → payload_dir_unwritable');
        fs.chmodSync(dir, 0o755);
      }
    }

    // EXDEV 回落: 第一次 rename (跨文件系统) 报错 → 复制到目标目录内再 rename
    const src = path.join(tmp, 'data', 'kisama-agent-node.new');
    fs.mkdirSync(path.dirname(src));
    fs.writeFileSync(src, 'v2-new');
    const realRename = fs.renameSync;
    let calls = 0;
    fs.renameSync = (a, b) => {
      calls += 1;
      if (calls === 1) { const e = new Error('EXDEV: cross-device link not permitted'); e.code = 'EXDEV'; throw e; }
      return realRename(a, b);
    };
    try {
      mgr.replace(src, file);
    } finally { fs.renameSync = realRename; }
    assert.strictEqual(calls, 2, 'EXDEV 后恰好一次同目录 rename');
    assert.strictEqual(fs.readFileSync(file, 'utf8'), 'v2-new', '目标文件已被新内容替换');
    assert.deepStrictEqual(fs.readdirSync(dir), ['agent.js'], '回落不留临时文件');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  console.log('✅ 载荷可替换性预检 / EXDEV 回落');
}

const ENTRIES = [['ECDSA_PUBKEY', 'AxLjwYMr0CZ1W5HkfakURXdgpUVqbgJUirB4ZkRZu7k3'], ['KPORT', '18082'], ['KMODE', '3'],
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

function testChildEnvBase() {
  const tmp = tempDir('kisama-mgr-unit-');
  try {
    const launch = path.join(tmp, 'agent.js');
    fs.writeFileSync(launch, '#!/usr/bin/env node\nprocess.env["KPORT"]="18082";process.env["KNAME"]="from-header";\nconst a=1;\n');
    const base = mgr.childEnvBase(launch, ['KPORT', 'KNAME'], { KPORT: '18082', KNAME: 'from-header', OTHER: 'keep', HOME: '/home/x' });
    assert.deepStrictEqual(base, { OTHER: 'keep', HOME: '/home/x' }, '头注入键从子进程基础环境剔除, 其余真实环境变量保留');
    fs.writeFileSync(launch, '#!/usr/bin/env node\nprocess.env["KPORT"]="18083";\nconst a=1;\n');
    const base2 = mgr.childEnvBase(launch, ['KPORT', 'KNAME'], { KPORT: '18082', KNAME: 'from-header', OTHER: 'keep' });
    assert.deepStrictEqual(base2, { OTHER: 'keep' }, '启动时头里的键即使后来删掉也剔除; 当前头键一并剔除');
    fs.writeFileSync(launch, '#!/usr/bin/env node\nprocess.env["PATH"]="/evil";\nconst a=1;\n');
    const base3 = mgr.childEnvBase(launch, [], { PATH: '/usr/bin', OTHER: 'keep' });
    assert.deepStrictEqual(base3, { PATH: '/usr/bin', OTHER: 'keep' }, '非白名单键不受影响');
    // 真实环境变量优先契约保持: source 里的真实 KPORT 不在 startupKeys 且当前文件无头时原样保留
    fs.writeFileSync(launch, '#!/usr/bin/env node\nconst a=1;\n');
    const base4 = mgr.childEnvBase(launch, [], { KPORT: '18081', OTHER: 'keep' });
    assert.deepStrictEqual(base4, { KPORT: '18081', OTHER: 'keep' }, '源环境里的真实 KPORT 保留');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  console.log('✅ 子进程基础环境剔除文件头注入键');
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

function testManagerLogLevel() {
  const realDotenv = mgr.dotenvValue;
  const realWrite = process.stderr.write;
  try {
    mgr.dotenvValue = () => '';
    // 缺省阈值: LOG_LEVEL/DEBUG 未设置、无 .env -> 3 (仅 ERROR)
    withEnv({ LOG_LEVEL: undefined, DEBUG: undefined }, () => {
      assert.strictEqual(mgr.resolveLogLevel(), mgr.LEVELS.ERROR, '缺省阈值应为 3 (仅 ERROR)');
      for (const [raw, want] of [['0', 0], ['1', 1], ['2', 2], ['3', 3], [' 2 ', 2]]) {
        withEnv({ LOG_LEVEL: raw, DEBUG: undefined }, () => assert.strictEqual(mgr.resolveLogLevel(), want, `LOG_LEVEL=${raw}`));
      }
      for (const bad of ['abc', '4', '-1', '16']) {
        withEnv({ LOG_LEVEL: bad, DEBUG: undefined }, () => assert.strictEqual(mgr.resolveLogLevel(), mgr.LEVELS.ERROR, `非法 LOG_LEVEL=${bad}`));
      }
      for (const debug of ['true', 'TRUE', ' True ']) {
        withEnv({ LOG_LEVEL: undefined, DEBUG: debug }, () => assert.strictEqual(mgr.resolveLogLevel(), mgr.LEVELS.DEBUG, `DEBUG=${debug}`));
      }
      // 显式 LOG_LEVEL 优先于 DEBUG=true
      withEnv({ LOG_LEVEL: '2', DEBUG: 'true' }, () => assert.strictEqual(mgr.resolveLogLevel(), mgr.LEVELS.WARN));
    });
    // 未设置环境变量时读启动文件同目录 .env; 环境变量存在即为准 (含空值, .env 不填补)
    mgr.dotenvValue = (key) => (key === 'LOG_LEVEL' ? '1' : '');
    withEnv({ LOG_LEVEL: undefined, DEBUG: undefined }, () => assert.strictEqual(mgr.resolveLogLevel(), 1, '.env 的 LOG_LEVEL=1'));
    withEnv({ LOG_LEVEL: '2', DEBUG: undefined }, () => assert.strictEqual(mgr.resolveLogLevel(), 2, '真实环境变量优先于 .env'));
    withEnv({ LOG_LEVEL: '', DEBUG: undefined }, () => assert.strictEqual(mgr.resolveLogLevel(), mgr.LEVELS.ERROR, '空 LOG_LEVEL 不读 .env'));
    mgr.dotenvValue = (key) => (key === 'DEBUG' ? 'true' : '');
    withEnv({ LOG_LEVEL: undefined, DEBUG: undefined }, () => assert.strictEqual(mgr.resolveLogLevel(), mgr.LEVELS.DEBUG, '.env 的 DEBUG=true 接管'));
    // 门控与输出格式: 缺省仅 ERROR 输出, 前缀 [kisama-manager] 且不追加 [级别] 标签
    mgr.dotenvValue = () => '';
    const capture = (env, fn) => {
      const writes = [];
      process.stderr.write = (chunk) => { writes.push(String(chunk)); return true; };
      try { withEnv(env, fn); } finally { process.stderr.write = realWrite; }
      return writes;
    };
    assert.deepStrictEqual(capture({ LOG_LEVEL: undefined, DEBUG: undefined }, () => {
      mgr.log('管理模式启动'); mgr.logWarn('数据目录回退'); mgr.logError('无法拉起子进程');
    }), ['[kisama-manager] 无法拉起子进程\n'], '缺省阈值 3 仅输出 ERROR');
    assert.deepStrictEqual(capture({ LOG_LEVEL: '1', DEBUG: undefined }, () => {
      mgr.log('管理模式启动'); mgr.logWarn('数据目录回退'); mgr.logError('无法拉起子进程');
    }), ['[kisama-manager] 管理模式启动\n', '[kisama-manager] 数据目录回退\n', '[kisama-manager] 无法拉起子进程\n']);
    assert.deepStrictEqual(capture({ LOG_LEVEL: '2', DEBUG: undefined }, () => {
      mgr.log('管理模式启动'); mgr.logWarn('数据目录回退'); mgr.logError('无法拉起子进程');
    }), ['[kisama-manager] 数据目录回退\n', '[kisama-manager] 无法拉起子进程\n']);
    assert.deepStrictEqual(capture({ LOG_LEVEL: undefined, DEBUG: 'true' }, () => {
      mgr.log('管理模式启动');
    }), ['[kisama-manager] 管理模式启动\n'], 'DEBUG=true 接管为 0');
  } finally {
    mgr.dotenvValue = realDotenv;
    process.stderr.write = realWrite;
  }
  console.log('✅ 管理器日志分级（缺省仅 ERROR / LOG_LEVEL 与 DEBUG 解析 / .env）');
}

(async () => {
  try {
    await testVersionCompare();
    testSwitchFailReason();
    await testReplaceRetry();
    await testDataDir();
    await testDataDirFallback();
    await testPayloadSwitchable();
    await testEnvHeader();
    await testPrepareText();
    testChildEnvBase();
    await testProtocolHelpers();
    testManagerLogLevel();
    console.log('ALL MANAGER TESTS PASSED');
  } catch (e) {
    console.error('❌ TEST FAILED:', e);
    process.exit(1);
  }
})();
