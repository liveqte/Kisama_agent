// Alpine minirootfs 环境自举单测 (受限环境兼容批次, 不联网):
// 1. rootfsExtractTar: 合成 tar 的解包边界 —— 拒绝 ..、绝对路径去前导斜杠落在根内、绝对符号链接重写为相对、
//    逃逸链接跳过、硬链接以副本落地、设备节点跳过、pax 头跳过、GNU 长文件名、ustar 前缀、setuid 位剥离
// 2. rootfsInflate: .tar.gz 解压 / 裸 tar 原样; httpsFetch 只允许 https; parseSha256File
// 3. RootfsBootstrap.ensure (注入下载与执行): 成功路径 (选目录 → 下载 → 校验 → 解包 → 试跑 → 包装 → PATH/SHELL
//    → marker); marker 复用免下载; noexec 换下一个候选目录; 校验策略 (官方旁证 / pin / 都没有); 下载失败 /
//    关闭 / 目录不可写 / 路径形态不可用 / applet 列表为空; 自定义源; 失败后的重试冷却
// 4. 生成的运行时脚本 (apk 包装器 / regen-wrappers / env.sh) 的关键约束
// 全部离线: 下载与执行都是注入的假实现, 文件操作落在临时目录。
// 运行: node tests/js/test_rootfs_bootstrap.js
const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');
const assert = require('assert');

const { __hostEnv } = require(path.join(__dirname, '..', '..', 'js', 'agent.js'));
const {
  Shell, RootfsBootstrap, rootfsExtractTar, rootfsInflate, httpsFetch, parseSha256File,
  ROOTFS_CA_BUNDLES, ROOTFS_RETRY_MS,
} = __hostEnv;

const MUSL_ARCH = { x64: 'x86_64', arm64: 'aarch64' }[process.arch];
const ELF = Buffer.concat([Buffer.from([0x7f, 0x45, 0x4c, 0x46]), Buffer.from('\x02\x01\x01\x00fake-elf')]);
const isWin = process.platform === 'win32';

// 测试用 io: Windows 上建符号链接要特权 → 用普通文件占位 (内容为链接目标, 供断言重写结果)
function makeIo() {
  return Object.assign(Object.create(null), fs, {
    symlinkSync: (target, p) => { if (isWin) { fs.writeFileSync(p, target); return; } return fs.symlinkSync(target, p); },
  });
}
const linkTarget = (p) => (isWin ? fs.readFileSync(p, 'utf8') : fs.readlinkSync(p));

// ---- 最小 tar 生成 (ustar, 512 字节头) ----
function octal(n, len) { return n.toString(8).padStart(len - 1, '0') + '\0'; }
function tarHeader(name, o) {
  const h = Buffer.alloc(512);
  const size = o.data ? o.data.length : 0;
  h.write(name.slice(0, 100), 0, 100, 'utf8');
  h.write(octal(o.mode === undefined ? 0o644 : o.mode, 8), 100);
  h.write(octal(0, 8), 108);
  h.write(octal(0, 8), 116);
  h.write(octal(size, 12), 124);
  h.write(octal(0, 12), 136);
  h.write('        ', 148);
  h.write(o.type || '0', 156);
  if (o.linkname) h.write(o.linkname.slice(0, 100), 157, 100, 'utf8');
  h.write('ustar\0', 257);
  h.write('00', 263);
  if (o.prefix) h.write(o.prefix, 345, 155, 'utf8');
  let sum = 0;
  for (const b of h) sum += b;
  h.write(sum.toString(8).padStart(6, '0') + '\0 ', 148);
  return h;
}
function tarEntry(name, data, o = {}) {
  const d = Buffer.from(data || '');
  return Buffer.concat([tarHeader(name, { ...o, data: d }), d, Buffer.alloc((512 - (d.length % 512)) % 512)]);
}
const tarOf = (entries) => Buffer.concat([...entries, Buffer.alloc(1024)]);

function buildRootfsTar() {
  const longName = 'usr/share/' + 'd/'.repeat(30) + 'file.txt';     // > 100 字符 → GNU 长文件名
  return tarOf([
    tarEntry('bin/', null, { type: '5', mode: 0o755 }),
    tarEntry('bin/busybox', ELF, { mode: 0o755 }),
    tarEntry('lib/', null, { type: '5', mode: 0o755 }),
    tarEntry(`lib/ld-musl-${MUSL_ARCH}.so.1`, ELF, { mode: 0o755 }),
    tarEntry('sbin/', null, { type: '5', mode: 0o755 }),
    tarEntry('sbin/apk', ELF, { mode: 0o755 }),
    tarEntry('usr/', null, { type: '5', mode: 0o755 }),
    tarEntry('usr/lib/', null, { type: '5', mode: 0o755 }),
    tarEntry(longName.slice(0, 100), longName, { type: 'L' }),
    tarEntry(longName.slice(0, 100), 'x'),
    tarEntry('keys', 'alpine', { prefix: 'etc/apk' }),
  ]);
}

// ---- 假下载 / 假执行 / 受控 env 的测试夹具 ----
function makeHarness() {
  // 前缀尽量短: 候选目录路径要落在 shebang 长度上限内, 否则用例会被 rootfs_path_too_long 提前拦下
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kr-'));
  // Windows 上建符号链接要特权: 用普通文件占位 (包装脚本内容本身不断言符号链接语义)
  const io = makeIo();
  const tarball = zlib.gzipSync(buildRootfsTar());
  const sha = crypto.createHash('sha256').update(tarball).digest('hex');
  const h = {
    tmp, io, tarball, sha, urls: [], runs: [], sidecar: `${sha}  alpine-minirootfs.tar.gz\n`,
    fetchHook: null, runHook: null, listOutput: 'sh\nls\ncp\nash\n',
  };
  h.env = {
    KISAMA_ROOTFS: '', KISAMA_ROOTFS_SHA256: '', KISAMA_ROOTFS_DIR: path.join(tmp, 'rf'),
    PATH: '/usr/local/bin:/usr/bin:/bin', HOME: tmp,
  };
  h.fetch = async (url) => {
    h.urls.push(url);
    if (h.fetchHook) { const r = h.fetchHook(url); if (r !== undefined) return r; }
    if (url.endsWith('.sha256')) return h.sidecar;
    return h.tarball;
  };
  h.run = (file, args) => {
    h.runs.push([file, ...args]);
    if (h.runHook) { const r = h.runHook(file, args); if (r) return r; }
    if (args.includes('--list')) return { status: 0, stdout: h.listOutput, stderr: '' };
    return { status: 0, stdout: '', stderr: '' };
  };
  h.deps = () => ({ io, env: h.env, fetch: h.fetch, run: h.run });
  h.cleanup = () => { try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) { /* 占用 */ } };
  h.dir = () => path.resolve(h.env.KISAMA_ROOTFS_DIR);     // KISAMA_ROOTFS_DIR 指定时目录就是它本身, 不再追加子目录
  h.loader = (dir) => path.join(dir, 'rootfs', 'lib', `ld-musl-${MUSL_ARCH}.so.1`);
  h.busybox = (dir) => path.join(dir, 'rootfs', 'bin', 'busybox');
  return h;
}

function resetAll() { Shell.reset(); RootfsBootstrap.reset(); }

function testExtractTar() {
  const dest = fs.mkdtempSync(path.join(os.tmpdir(), 'kt-'));
  try {
    const longName = 'a/'.repeat(60) + 'f.txt';
    const tar = tarOf([
      tarEntry('./', null, { type: '5' }),
      tarEntry('bin/', null, { type: '5', mode: 0o755 }),
      tarEntry('bin/busybox', ELF, { mode: 0o4755 }),                       // setuid 位应被剥离
      tarEntry('bin/sh', null, { type: '2', linkname: '/bin/busybox' }),   // 绝对链接 → 根内相对
      tarEntry('lib', null, { type: '2', linkname: 'usr/lib' }),           // 根内相对链接原样创建
      tarEntry('bin/hl', null, { type: '1', linkname: 'bin/busybox' }),    // 硬链接 → 副本
      tarEntry('dev/', null, { type: '5' }),
      tarEntry('dev/null', null, { type: '3', mode: 0o666 }),              // 设备节点 → 跳过
      tarEntry('paxhdr', '30 mtime=1700000000.0\n', { type: 'x' }),        // pax 头 → 跳过
      tarEntry('etc/hostname', 'agent'),
      tarEntry(longName.slice(0, 100), longName, { type: 'L' }),
      tarEntry(longName.slice(0, 100), 'deep'),
      tarEntry('conf', 'x=1', { prefix: 'etc/apk' }),
      tarEntry('../evil', 'pwn'),                                           // 逃逸 → 跳过
      tarEntry('/abs/escaped', 'de-absolutized'),                           // 绝对路径 → 根内
      tarEntry('etc/escape', null, { type: '2', linkname: '../../../etc' }), // 逃逸链接 → 跳过
      tarEntry('plain', 'no-exec', { mode: 0o600 }),
    ]);
    const stats = rootfsExtractTar(tar, dest, makeIo());
    assert.deepStrictEqual(stats, { files: 7, dirs: 2, links: 2, skipped: 3 });

    assert.ok(fs.existsSync(path.join(dest, 'bin', 'busybox')), '普通文件落地');
    assert.ok(fs.existsSync(path.join(dest, 'bin', 'hl')), '硬链接以副本落地');
    assert.deepStrictEqual(fs.readFileSync(path.join(dest, 'bin', 'hl')), ELF);
    assert.ok(fs.existsSync(path.join(dest, 'etc', 'apk', 'conf')), 'ustar 前缀字段拼接路径');
    assert.strictEqual(fs.readFileSync(path.join(dest, 'etc', 'apk', 'conf'), 'utf8'), 'x=1');
    assert.ok(fs.existsSync(path.join(dest, longName)), 'GNU 长文件名');
    assert.strictEqual(fs.readFileSync(path.join(dest, longName), 'utf8'), 'deep');
    assert.strictEqual(fs.readFileSync(path.join(dest, 'abs', 'escaped'), 'utf8'), 'de-absolutized');
    if (isWin) {
      assert.strictEqual(linkTarget(path.join(dest, 'bin', 'sh')), 'busybox', '绝对链接重写为根内相对 (占位文件内容)');
      assert.strictEqual(linkTarget(path.join(dest, 'lib')), 'usr/lib');
      assert.ok(!fs.existsSync(path.join(dest, 'etc', 'escape')), '逃逸链接不创建');
    }
    assert.strictEqual(fs.readFileSync(path.join(dest, 'plain'), 'utf8'), 'no-exec');

    assert.ok(!fs.existsSync(path.join(dest, '..', 'evil')), '.. 条目不得落到 dest 之外');
    assert.ok(!fs.existsSync(path.join(dest, 'dev', 'null')), '设备节点不创建');
    if (!isWin) {
      assert.strictEqual(fs.readlinkSync(path.join(dest, 'bin', 'sh')), 'busybox', '绝对链接重写为根内相对');
      assert.strictEqual(fs.readlinkSync(path.join(dest, 'lib')), 'usr/lib');
      assert.ok(!fs.existsSync(path.join(dest, 'etc', 'escape')), '逃逸链接不创建');
      assert.strictEqual(fs.statSync(path.join(dest, 'bin', 'busybox')).mode & 0o7777, 0o755, 'setuid 位剥离');
      assert.strictEqual(fs.statSync(path.join(dest, 'plain')).mode & 0o7777, 0o644, '非可执行文件 0644');
      assert.strictEqual(fs.statSync(path.join(dest, 'bin', 'busybox')).mode & 0o7777, 0o755, '可执行文件 0755');
    }
    // 空包 / 截断包: 不抛错, 统计为零
    assert.deepStrictEqual(rootfsExtractTar(Buffer.alloc(1024), dest, fs), { files: 0, dirs: 0, links: 0, skipped: 0 });
    assert.deepStrictEqual(rootfsExtractTar(Buffer.alloc(300), dest, fs), { files: 0, dirs: 0, links: 0, skipped: 0 });
  } finally {
    fs.rmSync(dest, { recursive: true, force: true });
  }
  console.log('✅ rootfsExtractTar: 路径逃出 / 链接 / 硬链接 / 设备节点 / 长文件名 / 权限位');
}

function testInflateAndFetch() {
  const tar = buildRootfsTar();
  assert.deepStrictEqual(rootfsInflate(zlib.gzipSync(tar)), tar, '.tar.gz 解压为裸 tar');
  assert.deepStrictEqual(rootfsInflate(tar), tar, '裸 tar 原样返回');
  assert.throws(() => rootfsInflate(zlib.gzipSync(tar).subarray(0, 24)), /unexpected end of file/i, '截断的 gzip 报错');
  assert.throws(() => rootfsInflate(zlib.gzipSync(tar).subarray(0, 24).subarray(0, 2)), /unexpected end of file/i, '只剩 gzip 魔数同样报错');
  assert.strictEqual(parseSha256File('  ' + 'AbC'.padEnd(64, '0') + '  alpine-minirootfs-3.22.8-x86_64.tar.gz\n'), ('abc' + '0'.repeat(61)), '旁证文件取首个 64 位 hex 并转小写');
  assert.strictEqual(parseSha256File('f'.repeat(64)), 'f'.repeat(64), '只有校验值、没有文件名也可解析');
  assert.strictEqual(parseSha256File('abc'), null, '不足 64 位不算校验值');
  assert.strictEqual(parseSha256File('not a hash'), null);
  assert.strictEqual(parseSha256File(''), null);
  assert.ok(Array.isArray(ROOTFS_CA_BUNDLES) && ROOTFS_CA_BUNDLES.includes('/etc/ssl/certs/ca-certificates.crt'));
  return (async () => {
    await assert.rejects(httpsFetch('http://dl-cdn.alpinelinux.org/x.tar.gz'), /只允许 https/, '明文源一律拒绝 (不发请求)');
    await assert.rejects(httpsFetch('https://127.0.0.1:1/x.tar.gz', { timeoutMs: 5000 }), /ECONNREFUSED|fetch failed|connect/i, '连接失败应 reject');
  })().then(() => console.log('✅ rootfsInflate / httpsFetch / parseSha256File'));
}

async function testBootstrapOk() {
  const h = makeHarness();
  try {
    resetAll();
    assert.strictEqual(await RootfsBootstrap.ensure(h.deps()), true);
    const dir = h.dir();
    assert.strictEqual(RootfsBootstrap.state, 'ready');
    assert.strictEqual(RootfsBootstrap.dir, path.resolve(dir));
    assert.strictEqual(RootfsBootstrap.loader, h.loader(dir));
    assert.strictEqual(RootfsBootstrap.busybox, h.busybox(dir));
    assert.strictEqual(RootfsBootstrap.version, '3.22.8');
    assert.strictEqual(RootfsBootstrap.sha256, h.sha);
    assert.deepStrictEqual(h.urls, [
      'https://dl-cdn.alpinelinux.org/alpine/v3.22/releases/' + MUSL_ARCH + `/alpine-minirootfs-3.22.8-${MUSL_ARCH}.tar.gz`,
      'https://dl-cdn.alpinelinux.org/alpine/v3.22/releases/' + MUSL_ARCH + `/alpine-minirootfs-3.22.8-${MUSL_ARCH}.tar.gz.sha256`,
    ], '缺省源: 官方 CDN 的当前补丁版 + 同名 .sha256 旁证');
    assert.deepStrictEqual(h.runs[0], [h.loader(dir), h.busybox(dir), 'sh', '-c', 'exit 0'], '先试跑 busybox sh');
    // rootfs 内容已解包落地
    assert.ok(fs.existsSync(h.loader(dir)) && fs.existsSync(h.busybox(dir)), 'loader 与 busybox 落地');
    assert.ok(fs.existsSync(path.join(dir, 'rootfs', 'sbin', 'apk')));
    // 包装: sh 垫片 + applet 单行 shebang 脚本 + PATH / SHELL
    assert.ok(fs.existsSync(path.join(dir, 'sh')), 'sh 垫片已创建');
    for (const a of ['sh', 'ls', 'cp', 'ash']) {
      assert.strictEqual(fs.readFileSync(path.join(dir, 'bin', a), 'utf8'), `#!${h.loader(dir)} ${h.busybox(dir)}\n`, `applet ${a} 包装`);
    }
    assert.ok(h.env.PATH.startsWith(path.join(dir, 'bin') + path.delimiter), `PATH 前置包装目录: ${h.env.PATH}`);
    assert.strictEqual(h.env.SHELL, path.join(dir, 'bin', 'sh'));
    const hostBundle = ROOTFS_CA_BUNDLES.find((p) => fs.existsSync(p));
    assert.strictEqual(h.env.SSL_CERT_FILE, hostBundle, '仅当宿主有 CA 包时补 SSL_CERT_FILE, 取第一个存在的');

    // marker 记录来源与校验值 → 复用免下载
    const marker = JSON.parse(fs.readFileSync(path.join(dir, '.agent-rootfs.json'), 'utf8'));
    assert.strictEqual(marker.url, h.urls[0]);
    assert.strictEqual(marker.sha256, h.sha);
    assert.strictEqual(marker.arch, MUSL_ARCH);
    resetAll();
    h.urls.length = 0;
    assert.strictEqual(await RootfsBootstrap.ensure(h.deps()), true);
    assert.strictEqual(h.urls.length, 0, 'marker 命中: 不再下载');
    assert.strictEqual(RootfsBootstrap.sha256, h.sha, '复用时 sha256 取自 marker');

    // marker 不匹配 (换了一个校验值的包) → 重新下载
    fs.writeFileSync(path.join(dir, '.agent-rootfs.json'), JSON.stringify({ ...marker, url: 'https://other/x.tar.gz' }));
    resetAll();
    assert.strictEqual(await RootfsBootstrap.ensure(h.deps()), true);
    assert.strictEqual(h.urls.length, 2, 'marker 的来源对不上: 重新下载');
  } finally {
    resetAll();
    h.cleanup();
  }
  console.log('✅ 自举成功路径: 选目录 / 下载 / 校验 / 解包 / 试跑 / 包装 / PATH / marker 复用');
}

async function testBootstrapFailures() {
  // 下载失败
  let h = makeHarness();
  try {
    resetAll();
    h.fetchHook = () => { throw new Error('getaddrinfo ENOTFOUND dl-cdn.alpinelinux.org'); };
    assert.strictEqual(await RootfsBootstrap.ensure(h.deps()), false);
    assert.strictEqual(RootfsBootstrap.state, 'failed');
    assert.strictEqual(RootfsBootstrap.reason, 'rootfs_download_failed');
    assert.ok(/ENOTFOUND/.test(RootfsBootstrap.detail), `detail 应含错误原文: ${RootfsBootstrap.detail}`);
    assert.strictEqual(Shell.source, 'none');

    // 冷却期内的重试不重新下载; 过了冷却期重新尝试
    const shellDeps = { ...h.deps(), platform: 'linux', isExecutable: () => false, rawExecShell: '',
      bootstrap: () => RootfsBootstrap.ensure(h.deps()) };
    assert.strictEqual(await Shell.ensure(shellDeps), false);
    assert.strictEqual(h.urls.length, 1, '冷却期内不重试');
    h.fetchHook = null;
    RootfsBootstrap.failedAt = Date.now() - ROOTFS_RETRY_MS - 1;
    Shell.resolvedAt = Date.now() - ROOTFS_RETRY_MS - 1;
    assert.strictEqual(await Shell.ensure(shellDeps), true, '冷却期过后重试成功');
    assert.strictEqual(Shell.source, 'rootfs');
  } finally {
    resetAll();
    h.cleanup();
  }

  // 旁证与校验值都对不上 / 没有旁证也没有 pin / 自定义源 + pin
  const cases = [
    { name: '旁证不符', sidecar: `${'0'.repeat(64)}  x.tar.gz\n`, reason: 'rootfs_checksum_mismatch' },
    { name: '没有旁证也没有 pin', fetchHook: (u) => { if (u.endsWith('.sha256')) throw new Error('HTTP 404'); }, reason: 'rootfs_checksum_unavailable' },
    { name: 'pin 不符 (旁证正确)', sidecar: undefined, pin: 'f'.repeat(64), reason: 'rootfs_checksum_mismatch' },
    { name: '关闭自举', rootfs: 'off', reason: 'rootfs_disabled', state: 'disabled' },
  ];
  for (const c of cases) {
    h = makeHarness();
    try {
      resetAll();
      if (c.sidecar !== undefined) h.sidecar = c.sidecar;
      if (c.fetchHook) h.fetchHook = c.fetchHook;
      if (c.pin) h.env.KISAMA_ROOTFS_SHA256 = c.pin;
      if (c.rootfs) h.env.KISAMA_ROOTFS = c.rootfs;
      assert.strictEqual(await RootfsBootstrap.ensure(h.deps()), false, c.name);
      assert.strictEqual(RootfsBootstrap.state, c.state || 'failed', c.name);
      assert.strictEqual(RootfsBootstrap.reason, c.reason, c.name);
      if (c.rootfs) assert.strictEqual(h.urls.length, 0, 'KISAMA_ROOTFS=off 不应有任何网络请求');
    } finally {
      resetAll();
      h.cleanup();
    }
  }

  // 自定义源: 没有旁证, 以 KISAMA_ROOTFS_SHA256 为准
  h = makeHarness();
  try {
    resetAll();
    h.env.KISAMA_ROOTFS = 'https://mirror.example.com/alpine/x.tar.gz';
    h.fetchHook = (u) => { if (u.endsWith('.sha256')) throw new Error('HTTP 404'); };
    h.env.KISAMA_ROOTFS_SHA256 = h.sha;
    assert.strictEqual(await RootfsBootstrap.ensure(h.deps()), true, '自定义源 + pin');
    assert.deepStrictEqual(h.urls, ['https://mirror.example.com/alpine/x.tar.gz', 'https://mirror.example.com/alpine/x.tar.gz.sha256']);
    assert.strictEqual(RootfsBootstrap.version, 'custom');
  } finally {
    resetAll();
    h.cleanup();
  }
  // 自定义源 + 错误的 pin
  h = makeHarness();
  try {
    resetAll();
    h.env.KISAMA_ROOTFS = 'https://mirror.example.com/alpine/x.tar.gz';
    h.env.KISAMA_ROOTFS_SHA256 = 'e'.repeat(64);
    assert.strictEqual(await RootfsBootstrap.ensure(h.deps()), false);
    assert.strictEqual(RootfsBootstrap.reason, 'rootfs_checksum_mismatch');
  } finally {
    resetAll();
    h.cleanup();
  }

  // 目录层面
  h = makeHarness();
  try {
    resetAll();
    const blocker = path.join(h.tmp, 'not-a-dir');
    fs.writeFileSync(blocker, 'x');
    h.env.KISAMA_ROOTFS_DIR = path.join(blocker, 'rf');           // 父路径是普通文件 → 建不了目录
    assert.strictEqual(await RootfsBootstrap.ensure(h.deps()), false);
    assert.strictEqual(RootfsBootstrap.reason, 'rootfs_no_writable_dir');
    assert.strictEqual(h.urls.length, 0, '目录不可用时不下载');

    resetAll();
    h.env.KISAMA_ROOTFS_DIR = path.join(h.tmp, 'a b');             // shebang 里的路径不能含空白
    assert.strictEqual(await RootfsBootstrap.ensure(h.deps()), false);
    assert.strictEqual(RootfsBootstrap.reason, 'rootfs_path_invalid');
    assert.strictEqual(h.urls.length, 0);

    resetAll();
    h.env.KISAMA_ROOTFS_DIR = path.join(h.tmp, 'd'.repeat(160));   // 超出 shebang 长度上限
    assert.strictEqual(await RootfsBootstrap.ensure(h.deps()), false);
    assert.strictEqual(RootfsBootstrap.reason, 'rootfs_path_too_long');
    assert.strictEqual(h.urls.length, 0);
  } finally {
    resetAll();
    h.cleanup();
  }

  // applet 列表为空
  h = makeHarness();
  try {
    resetAll();
    h.listOutput = '';
    assert.strictEqual(await RootfsBootstrap.ensure(h.deps()), false);
    assert.strictEqual(RootfsBootstrap.reason, 'rootfs_applets_unavailable');
  } finally {
    resetAll();
    h.cleanup();
  }
  console.log('✅ 自举失败路径: 下载 / 校验 / 关闭 / 目录不可用 / 路径形态 / applet 列表 / 重试冷却');
}

async function testNoexecFallback() {
  const make = () => {
    const h = makeHarness();
    h.env.KISAMA_ROOTFS_DIR = '';
    h.env.KISAMA_MANAGED = path.join(h.tmp, 'data');
    h.env.XDG_CACHE_HOME = path.join(h.tmp, 'cache');
    return h;
  };
  let h = make();
  try {
    resetAll();
    const first = path.join(h.env.KISAMA_MANAGED, 'kisama-rootfs');
    for (const d of [first, path.join(h.env.XDG_CACHE_HOME, 'kisama-rootfs')]) {
      assert.ok(Buffer.byteLength(`#!${h.loader(d)} ${h.busybox(d)}`) <= 200, '夹具前提: 候选目录路径在 shebang 长度上限内');
    }
    h.runHook = (file) => (file.startsWith(first) ? { status: null, error: { code: 'EACCES', message: 'spawn EACCES' } } : null);
    assert.strictEqual(await RootfsBootstrap.ensure(h.deps()), true, '首个候选目录 noexec → 换下一个');
    assert.strictEqual(RootfsBootstrap.dir, path.resolve(path.join(h.env.XDG_CACHE_HOME, 'kisama-rootfs')));
    assert.strictEqual(h.urls.length, 2, '整包只下载一次, 两个候选目录共用');
  } finally {
    resetAll();
    h.cleanup();
  }
  h = make();
  try {
    resetAll();
    h.runHook = () => ({ status: null, error: { code: 'EACCES', message: 'spawn EACCES' } });
    assert.strictEqual(await RootfsBootstrap.ensure(h.deps()), false);
    assert.strictEqual(RootfsBootstrap.reason, 'rootfs_noexec', '所有候选目录都 noexec');
    assert.ok(/rootfs_noexec/.test(RootfsBootstrap.detail), `detail 列出各目录的结论: ${RootfsBootstrap.detail}`);
    assert.strictEqual(h.urls.length, 2, '下载只做一次');
  } finally {
    resetAll();
    h.cleanup();
  }
  h = make();
  try {
    resetAll();
    h.runHook = () => ({ status: 127, stdout: '', stderr: 'boom' });
    assert.strictEqual(await RootfsBootstrap.ensure(h.deps()), false);
    assert.strictEqual(RootfsBootstrap.reason, 'rootfs_exec_failed', '非 EACCES 的试跑失败');
  } finally {
    resetAll();
    h.cleanup();
  }
  console.log('✅ 候选目录逐个重试: noexec / 试跑失败');
}

async function testRuntimeScripts() {
  const h = makeHarness();
  try {
    resetAll();
    assert.strictEqual(await RootfsBootstrap.ensure(h.deps()), true);
    const dir = h.dir();
    const libexec = path.join(dir, 'libexec');
    const shimLine = `#!${h.loader(dir)} ${path.join(dir, 'sh')}`;
    const apk = fs.readFileSync(path.join(dir, 'bin', 'apk'), 'utf8');
    const regen = fs.readFileSync(path.join(libexec, 'regen-wrappers'), 'utf8');
    const envSh = fs.readFileSync(path.join(libexec, 'env.sh'), 'utf8');

    assert.strictEqual(apk.split('\n')[0], shimLine, 'apk 包装器经 sh 垫片起 ash');
    assert.ok(apk.includes('"$ROOTFS/sbin/apk" --root "$ROOTFS"'), '恒带 --root <自举 rootfs>');
    assert.ok(apk.includes('case "$a" in add|del|fix|upgrade)'), '只对写操作的子命令追加');
    assert.ok(apk.includes('add) EXTRA="--no-scripts --no-chown" ;;'), 'add: 免脚本 + 免改属主');
    assert.ok(apk.includes('del|fix|upgrade) EXTRA="--no-scripts" ;;'), 'del/fix/upgrade: 只免脚本 (--no-chown 是 add 独有的安装选项, apk-tools 2.14 实测其余子命令报 unrecognized option)');
    assert.ok(apk.includes('--root|--root=*|-R|-R?*'), '拒绝调用方自带 --root (否则可把包装进宿主)');
    assert.ok(apk.includes('regen-wrappers') && apk.includes('exit $rc'), '成功后重生成包装, 退出码原样透传');

    assert.strictEqual(regen.split('\n')[0], shimLine);
    assert.ok(regen.includes('bb() { "$LOADER" "$ROOTFS/bin/busybox" "$@"; }'), '显式经 loader 调 busybox, 不依赖 PATH');
    assert.ok(regen.includes('bb head -c 4 "$f" 2>/dev/null | bb cmp -s - "$DIR/libexec/elf-magic"'), '只认 ELF 魔数');
    assert.ok(regen.includes('[ "$name" = apk ] && continue'), 'apk 自身不覆盖专用包装器');
    assert.ok(regen.includes('for d in bin sbin usr/bin usr/sbin usr/local/bin usr/local/sbin; do'), '覆盖 rootfs 内全部可执行目录');
    assert.ok(regen.includes('--library-path "%s" "%s" "$@"'), '通用包装带库路径执行目标 ELF');
    assert.ok(regen.includes('echo "elf $name $f" >> "$LIST"'), 'ELF 包装记入清单');
    // 符号链接 → 带包装的 ELF (python3 -> python3.12): 包装目录里建同名相对链接; 已有同名包装 (applet) 不动
    assert.ok(regen.includes('[ -L "$f" ] || continue'), '第三遍只看符号链接');
    assert.ok(regen.includes('[ -e "$BINDIR/$name" ] && continue'), '已有同名包装 (applet 等) 不覆盖');
    assert.ok(regen.includes('case "$lt" in /*) t="$ROOTFS$lt" ;;'), '绝对链接目标映射进 rootfs (宿主上没有这个路径)');
    assert.ok(regen.includes('[ -f "$BINDIR/$tname" ] || continue'), '目标不是带包装的 ELF (如指向 busybox 的 applet 链接) 则跳过');
    assert.ok(regen.includes('bb ln -sf "$tname" "$BINDIR/$name" && echo "link $name $t" >> "$LIST"'), '相对链接 + 记入清单');
    assert.ok(regen.includes('while read -r kind name target; do'), '清理阶段按清单类型 (elf / link) 处理');
    assert.deepStrictEqual(fs.readFileSync(path.join(libexec, 'elf-magic')), Buffer.from([0x7f, 0x45, 0x4c, 0x46]));

    assert.ok(envSh.includes('SSL_CERT_FILE'), 'env.sh 负责 TLS 信任库');
    assert.ok(envSh.includes('/etc/ssl/certs/ca-certificates.crt'), '宿主没有时取 rootfs 内 CA 包');
    assert.ok(apk.includes('. "' + path.join(libexec, 'env.sh') + '"'), 'apk 包装器加载 env.sh');

    if (!isWin) {
      assert.strictEqual(fs.statSync(path.join(dir, 'bin', 'apk')).mode & 0o777, 0o755, '包装脚本 0755');
      assert.strictEqual(fs.statSync(dir).mode & 0o777, 0o700, '自举目录私有 0700');
    }
    assert.deepStrictEqual(RootfsBootstrap.caps(), { state: 'ready', version: '3.22.8', reason: null, dir: path.resolve(dir) });
  } finally {
    resetAll();
    h.cleanup();
  }
  console.log('✅ 运行时脚本: apk 包装器 / regen-wrappers / env.sh / caps');
}

async function main() {
  if (!MUSL_ARCH) { console.log('⏭ 本机架构无对应 minirootfs, 跳过'); return; }
  testExtractTar();
  await testInflateAndFetch();
  await testBootstrapOk();
  await testBootstrapFailures();
  await testNoexecFallback();
  await testRuntimeScripts();
  resetAll();
  console.log('🎉 test_rootfs_bootstrap 全部通过');
}

// 兜底报错走同步写 (Windows 上 stderr 管道异步, console.error 后紧跟 process.exit 会截掉输出)
main().catch((e) => { fs.writeSync(2, String((e && e.stack) || e) + '\n'); process.exit(1); });
