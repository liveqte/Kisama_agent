// os 字段兜底单测 (受限平台兼容批次, 不启动 agent):
// Prisma Compute 等 distroless 平台 /bin 与 /usr/bin 全空, systeminformation 的 osInfo() 用子进程 `cat ...release`
// 读发行版失败 → distro/release 恒为 "unknown" ("unknown unknown")。verify resolveOsName 用 fs 直读 os-release
// 兜底成 "<NAME> <VERSION_ID>" (与 si 常规输出同形), 且常规主机回归零变化。
// 全部离线: 纯函数 + 四根临时夹具 + systeminformation 桩。
// 运行: node tests/js/test_os_name.js
const path = require('path');
const fs = require('fs');
const os = require('os');
const assert = require('assert');

const agentPath = path.join(__dirname, '..', '..', 'js', 'agent.js');
const { SystemInfoCollector } = require(agentPath);
const si = require(require.resolve('systeminformation', { paths: [path.join(__dirname, '..', '..', 'js')] }));

const DISTROLESS_OS_RELEASE = `PRETTY_NAME="Distroless"
NAME="Debian GNU/Linux"
ID="debian"
VERSION_ID="13"
VERSION="Debian GNU/Linux 13 (trixie)"
HOME_URL="https://github.com/GoogleContainerTools/distroless"
`;

function testPure() {
  // 1. 常规主机: si 两值均已知 → 原样 "distro release" (即使 os-release 内容不同也不动)
  assert.strictEqual(
    SystemInfoCollector.resolveOsName({ distro: 'Ubuntu', release: '22.04' }, DISTROLESS_OS_RELEASE),
    'Ubuntu 22.04');
  assert.strictEqual(
    SystemInfoCollector.resolveOsName({ distro: 'Windows', release: '11' }, ''),
    'Windows 11');

  // 2. Prisma distroless 形态: si 两值均 unknown → NAME + VERSION_ID
  assert.strictEqual(
    SystemInfoCollector.resolveOsName({ distro: 'unknown', release: 'unknown' }, DISTROLESS_OS_RELEASE),
    'Debian GNU/Linux 13');
  // 3. 仅 distro 未知 / 仅 release 未知 → 也走兜底
  assert.strictEqual(
    SystemInfoCollector.resolveOsName({ distro: 'unknown', release: '13' }, DISTROLESS_OS_RELEASE),
    'Debian GNU/Linux 13');
  assert.strictEqual(
    SystemInfoCollector.resolveOsName({ distro: 'Debian GNU/Linux', release: 'unknown' }, DISTROLESS_OS_RELEASE),
    'Debian GNU/Linux 13');

  // 4. 无 NAME 用 ID; 无 VERSION_ID 用 VERSION 去 name 前缀; 无 VERSION 只留 name
  assert.strictEqual(
    SystemInfoCollector.resolveOsName({ distro: 'unknown', release: 'unknown' }, 'ID=alpine\nVERSION_ID=3.22.8\n'),
    'alpine 3.22.8');
  assert.strictEqual(
    SystemInfoCollector.resolveOsName({ distro: 'unknown', release: 'unknown' },
      'NAME="Alpine Linux"\nVERSION="Alpine Linux 3.22.8"\n'),
    'Alpine Linux 3.22.8');
  assert.strictEqual(
    SystemInfoCollector.resolveOsName({ distro: 'unknown', release: 'unknown' }, 'NAME="Alpine Linux"\n'),
    'Alpine Linux');

  // 5. 无 NAME/ID 时用 PRETTY_NAME; os-release 全空/无关键字段 → 回落 si 原值 (保持旧行为)
  assert.strictEqual(
    SystemInfoCollector.resolveOsName({ distro: 'unknown', release: 'unknown' }, 'PRETTY_NAME="Debian GNU/Linux 13 (trixie)"\n'),
    'Debian GNU/Linux 13 (trixie)');
  assert.strictEqual(
    SystemInfoCollector.resolveOsName({ distro: 'unknown', release: 'unknown' }, ''),
    'unknown unknown');
  assert.strictEqual(
    SystemInfoCollector.resolveOsName({}, ''),
    '');

  // 6. 引号/转义/注释/空行/畸形行
  assert.strictEqual(
    SystemInfoCollector.resolveOsName({ distro: 'unknown', release: 'unknown' },
      '# comment\n\nFOO=bar baz\nGOOD="Quoted \\"Value\\""\nNAME=\'Single Quoted\'\nVERSION_ID="1.0"\n=bad\n1BAD=x\n'),
    'Single Quoted 1.0');
  assert.strictEqual(
    SystemInfoCollector.resolveOsName({ distro: 'unknown', release: 'unknown' },
      'NAME="Debian GNU/Linux"\nVERSION_ID=13\n'),
    'Debian GNU/Linux 13', '未加引号的值原样取值');

  console.log('✅ resolveOsName: 常规主机零变化 / distroless 兜底 / 缺字段与畸形行');
}

async function withRoots(files, fn) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'ks-osrel-'));
  const saved = {
    etc: SystemInfoCollector.MARKS_ETC_ROOT,
    root: SystemInfoCollector.MARKS_ROOT
  };
  SystemInfoCollector.MARKS_ETC_ROOT = path.join(base, 'etc');
  SystemInfoCollector.MARKS_ROOT = base;
  fs.mkdirSync(SystemInfoCollector.MARKS_ETC_ROOT, { recursive: true });
  for (const [rel, content] of Object.entries(files)) {
    const p = path.join(base, rel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, content, 'utf8');
  }
  try { return await fn(); } finally {
    SystemInfoCollector.MARKS_ETC_ROOT = saved.etc;
    SystemInfoCollector.MARKS_ROOT = saved.root;
    fs.rmSync(base, { recursive: true, force: true });
  }
}

async function testReleaseRead() {
  const desc = Object.getOwnPropertyDescriptor(process, 'platform');
  try {
    Object.defineProperty(process, 'platform', { value: 'linux' });
    // /etc/os-release 存在 → 优先读它
    await withRoots({
      'etc/os-release': 'NAME="FromEtc"\nVERSION_ID="1"\n',
      'usr/lib/os-release': 'NAME="FromUsrLib"\nVERSION_ID="2"\n'
    }, () => {
      assert.strictEqual(SystemInfoCollector._osReleaseText(), 'NAME="FromEtc"\nVERSION_ID="1"\n');
    });
    // /etc 缺失 → 回落 /usr/lib/os-release (Prisma 即 /etc/os-release -> ../usr/lib/os-release)
    await withRoots({
      'usr/lib/os-release': DISTROLESS_OS_RELEASE
    }, () => {
      assert.strictEqual(SystemInfoCollector._osReleaseText(), DISTROLESS_OS_RELEASE);
    });
    // 两个都没有 → 空串 (不抛错)
    await withRoots({}, () => {
      assert.strictEqual(SystemInfoCollector._osReleaseText(), '');
    });
    // 空文件不算数 → 继续尝试下一个
    await withRoots({
      'etc/os-release': '   \n',
      'usr/lib/os-release': 'NAME="Fallback"\n'
    }, () => {
      assert.strictEqual(SystemInfoCollector._osReleaseText(), 'NAME="Fallback"\n');
    });
  } finally {
    Object.defineProperty(process, 'platform', desc);
  }
  // 非 Linux 不读
  await withRoots({ 'etc/os-release': DISTROLESS_OS_RELEASE }, () => {
    const d = Object.getOwnPropertyDescriptor(process, 'platform');
    try {
      Object.defineProperty(process, 'platform', { value: 'win32' });
      assert.strictEqual(SystemInfoCollector._osReleaseText(), '');
    } finally { Object.defineProperty(process, 'platform', d); }
  });
  console.log('✅ _osReleaseText: /etc 优先 / 回落 /usr/lib / 缺失与空文件 / 非 Linux');
}

async function testCollectIntegration() {
  const desc = Object.getOwnPropertyDescriptor(process, 'platform');
  const saved = {
    cpu: si.cpu, osInfo: si.osInfo,
    virt: SystemInfoCollector.prototype._getVirtualization,
    marks: SystemInfoCollector.prototype.detectMarks
  };
  try {
    Object.defineProperty(process, 'platform', { value: 'linux' });
    si.cpu = async () => ({ brand: 'EPYC', manufacturer: 'AMD', cores: 2 });
    SystemInfoCollector.prototype._getVirtualization = async () => 'None';
    SystemInfoCollector.prototype.detectMarks = () => [];
    // Prisma 形态: si 两值 unknown + /usr/lib/os-release (distroless)
    si.osInfo = async () => ({ distro: 'unknown', release: 'unknown', kernel: '6.12.110+' });
    await withRoots({ 'usr/lib/os-release': DISTROLESS_OS_RELEASE }, async () => {
      const info = await new SystemInfoCollector().collectStaticInfo();
      assert.strictEqual(info.os, 'Debian GNU/Linux 13', 'distroless: NAME + VERSION_ID 兜底');
    });
    // 常规主机: si 已知 + os-release 无关
    si.osInfo = async () => ({ distro: 'Ubuntu', release: '22.04', kernel: '6.8' });
    await withRoots({ 'etc/os-release': DISTROLESS_OS_RELEASE }, async () => {
      const info = await new SystemInfoCollector().collectStaticInfo();
      assert.strictEqual(info.os, 'Ubuntu 22.04', '常规 Linux 回归零变化');
    });
  } finally {
    Object.defineProperty(process, 'platform', desc);
    si.cpu = saved.cpu; si.osInfo = saved.osInfo;
    SystemInfoCollector.prototype._getVirtualization = saved.virt;
    SystemInfoCollector.prototype.detectMarks = saved.marks;
  }
  // 非 Linux: 不读 os-release, si 原样
  {
    si.cpu = async () => ({ brand: 'Xeon', manufacturer: 'Intel', cores: 2 });
    si.osInfo = async () => ({ distro: 'Windows', release: '11', kernel: '10.0' });
    SystemInfoCollector.prototype._getVirtualization = async () => 'None';
    SystemInfoCollector.prototype.detectMarks = () => [];
    try {
      const info = await new SystemInfoCollector().collectStaticInfo();
      assert.strictEqual(info.os, 'Windows 11');
    } finally {
      si.cpu = saved.cpu; si.osInfo = saved.osInfo;
      SystemInfoCollector.prototype._getVirtualization = saved.virt;
      SystemInfoCollector.prototype.detectMarks = saved.marks;
    }
  }
  console.log('✅ collectStaticInfo 集成: Prisma 兜底 / 常规 Linux 不变 / 非 Linux 不变');
}

async function main() {
  testPure();
  await testReleaseRead();
  await testCollectIntegration();
  console.log('🎉 test_os_name 全部通过');
}

main().catch((e) => { fs.writeSync(2, String((e && e.stack) || e) + '\n'); process.exit(1); });
