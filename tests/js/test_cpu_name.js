// cpu_name 兜底单测 (受限平台兼容批次, 不启动 agent):
// Prisma Compute 等只报 "AMD EPYC" 两词的平台, systeminformation 的 cpuBrandManufacturer 会把首词当厂商剥掉
// → brand "EPYC"。verify resolveCpuName 用 /proc/cpuinfo model name 原串兜底, 且常规主机 (Intel/Linux 多词
// brand) 回归零变化。
// 全部离线: 仅用纯函数 + MARKS_PROC_ROOT 临时夹具 + systeminformation 桩。
// 运行: node tests/js/test_cpu_name.js
const path = require('path');
const fs = require('fs');
const os = require('os');
const assert = require('assert');

const agentPath = path.join(__dirname, '..', '..', 'js', 'agent.js');
const { SystemInfoCollector } = require(agentPath);
const si = require(require.resolve('systeminformation', { paths: [path.join(__dirname, '..', '..', 'js')] }));

function testPure() {
  const cpu = (brand, manufacturer) => ({ brand, manufacturer });

  // 1. 平台两词串: 厂商被剥 → 还原为 /proc/cpuinfo 原串
  assert.strictEqual(SystemInfoCollector.resolveCpuName(cpu('EPYC', 'AMD'), 'AMD EPYC'), 'AMD EPYC');
  assert.strictEqual(SystemInfoCollector.resolveCpuName(cpu('EPYC', 'amd'), 'AMD EPYC'), 'AMD EPYC', '厂商大小写无关');
  assert.strictEqual(SystemInfoCollector.resolveCpuName(cpu('EPYC', 'AMD'), '  AMD   EPYC  '), 'AMD   EPYC',
    '仅 trim 两端, 中间空白按原串保留 (不重排原始 model name)');

  // 2. 常规主机回归零变化: 多词 brand 不还原 (即使 manufacturer + ' ' + brand 恰等于 model name)
  assert.strictEqual(
    SystemInfoCollector.resolveCpuName(cpu('Xeon Processor (Skylake, IBRS)', 'Intel'), 'Intel Xeon Processor (Skylake, IBRS)'),
    'Xeon Processor (Skylake, IBRS)');
  assert.strictEqual(
    SystemInfoCollector.resolveCpuName(cpu('EPYC 9654 96-Core Processor', 'AMD'), 'AMD EPYC 9654 96-Core Processor'),
    'EPYC 9654 96-Core Processor');
  // Windows 形态: manufacturer 是 AMD, brand 多词 → 不变
  assert.strictEqual(
    SystemInfoCollector.resolveCpuName(cpu('Athlon PRO 300U w/ Radeon Vega Mobile Gfx', 'AMD'), ''),
    'Athlon PRO 300U w/ Radeon Vega Mobile Gfx');

  // 3. brand 为空 → 用 model name 原串; 两者皆空 → ''
  assert.strictEqual(SystemInfoCollector.resolveCpuName({}, 'AMD EPYC'), 'AMD EPYC');
  assert.strictEqual(SystemInfoCollector.resolveCpuName({ brand: '' }, 'AMD EPYC'), 'AMD EPYC');
  assert.strictEqual(SystemInfoCollector.resolveCpuName({}, ''), '');
  assert.strictEqual(SystemInfoCollector.resolveCpuName({ brand: 'Xeon' }, ''), 'Xeon', '无 model name 时保持 brand');

  // 4. brand 已在 model name 中(恰等) → 用原串(保留原始大小写/空白)
  assert.strictEqual(SystemInfoCollector.resolveCpuName({ brand: 'EPYC', manufacturer: 'AMD' }, 'EPYC'), 'EPYC');
  // 5. 无 manufacturer 不还原 (避免误拼)
  assert.strictEqual(SystemInfoCollector.resolveCpuName(cpu('EPYC', ''), 'AMD EPYC'), 'EPYC');
  // 6. 带数字的单 token(如 "EPYC-9654") 不还原: 含型号信息, 非"被剥首词"
  assert.strictEqual(SystemInfoCollector.resolveCpuName(cpu('EPYC-9654', 'AMD'), 'AMD EPYC-9654'), 'EPYC-9654');
  console.log('✅ resolveCpuName: 平台两词串还原 / 常规主机零变化 / 空值兜底');
}

async function withProcRoot(text, fn) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'ks-cpu-'));
  const savedRoot = SystemInfoCollector.MARKS_PROC_ROOT;
  SystemInfoCollector.MARKS_PROC_ROOT = base;
  if (text !== null) fs.writeFileSync(path.join(base, 'cpuinfo'), text, 'utf8');
  try { return await fn(); } finally {
    SystemInfoCollector.MARKS_PROC_ROOT = savedRoot;
    fs.rmSync(base, { recursive: true, force: true });
  }
}

async function testProcRead() {
  const desc = Object.getOwnPropertyDescriptor(process, 'platform');
  try {
    Object.defineProperty(process, 'platform', { value: 'linux' });
    const cpuinfo = 'processor\t: 0\nvendor_id\t: AuthenticAMD\ncpu family\t: 25\nmodel\t\t: 1\nmodel name\t: AMD EPYC\nstepping\t: 1\n';
    await withProcRoot(cpuinfo, () => {
      assert.strictEqual(SystemInfoCollector._procCpuInfoModelName(), 'AMD EPYC');
    });
    await withProcRoot('vendor_id\t: GenuineIntel\nmodel name\t: Intel(R) Xeon(R) CPU @ 2.20GHz\n', () => {
      assert.strictEqual(SystemInfoCollector._procCpuInfoModelName(), 'Intel(R) Xeon(R) CPU @ 2.20GHz');
    });
    await withProcRoot(null, () => {
      assert.strictEqual(SystemInfoCollector._procCpuInfoModelName(), '', 'cpuinfo 缺失 → 空串');
    });
    await withProcRoot('processor\t: 0\nvendor_id\t: GenuineIntel\n', () => {
      assert.strictEqual(SystemInfoCollector._procCpuInfoModelName(), '', '无 model name 字段 → 空串');
    });
  } finally {
    Object.defineProperty(process, 'platform', desc);
  }
  // 非 Linux 不读 /proc/cpuinfo
  await withProcRoot('model name\t: AMD EPYC\n', () => {
    const descWin = Object.getOwnPropertyDescriptor(process, 'platform');
    try {
      Object.defineProperty(process, 'platform', { value: 'win32' });
      assert.strictEqual(SystemInfoCollector._procCpuInfoModelName(), '');
    } finally {
      Object.defineProperty(process, 'platform', descWin);
    }
  });
  console.log('✅ _procCpuInfoModelName: Linux model name 提取 / 缺失与无字段 / 非 Linux');
}

async function testCollectIntegration() {
  const desc = Object.getOwnPropertyDescriptor(process, 'platform');
  const savedCpu = si.cpu;
  const savedOsInfo = si.osInfo;
  const savedVirt = SystemInfoCollector.prototype._getVirtualization;
  const savedMarks = SystemInfoCollector.prototype.detectMarks;
  try {
    Object.defineProperty(process, 'platform', { value: 'linux' });
    si.cpu = async () => ({ brand: 'EPYC', manufacturer: 'AMD', cores: 2 });
    si.osInfo = async () => ({ distro: 'Distro', release: '1', kernel: '6.1' });
    SystemInfoCollector.prototype._getVirtualization = async () => 'None';
    SystemInfoCollector.prototype.detectMarks = () => [];
    await withProcRoot('vendor_id\t: AuthenticAMD\nmodel name\t: AMD EPYC\n', async () => {
      const info = await new SystemInfoCollector().collectStaticInfo();
      assert.strictEqual(info.cpu_name, 'AMD EPYC', 'Prisma 形态: brand=EPYC → 还原为 AMD EPYC');
    });
    await withProcRoot('vendor_id\t: GenuineIntel\nmodel name\t: Intel Xeon Processor (Skylake, IBRS)\n', async () => {
      si.cpu = async () => ({ brand: 'Xeon Processor (Skylake, IBRS)', manufacturer: 'Intel', cores: 1 });
      const info = await new SystemInfoCollector().collectStaticInfo();
      assert.strictEqual(info.cpu_name, 'Xeon Processor (Skylake, IBRS)', '常规 Linux: 保持原 brand');
    });
  } finally {
    Object.defineProperty(process, 'platform', desc);
    si.cpu = savedCpu;
    si.osInfo = savedOsInfo;
    SystemInfoCollector.prototype._getVirtualization = savedVirt;
    SystemInfoCollector.prototype.detectMarks = savedMarks;
  }
  // 非 Linux: 不读 /proc/cpuinfo, brand 原样
  {
    si.cpu = async () => ({ brand: 'Athlon PRO 300U w/ Radeon Vega Mobile Gfx', manufacturer: 'AMD', cores: 2 });
    si.osInfo = async () => ({ distro: 'Windows', release: '11', kernel: '10.0' });
    SystemInfoCollector.prototype._getVirtualization = async () => 'None';
    SystemInfoCollector.prototype.detectMarks = () => [];
    try {
      const info = await new SystemInfoCollector().collectStaticInfo();
      assert.strictEqual(info.cpu_name, 'Athlon PRO 300U w/ Radeon Vega Mobile Gfx');
    } finally {
      si.cpu = savedCpu; si.osInfo = savedOsInfo;
      SystemInfoCollector.prototype._getVirtualization = savedVirt;
      SystemInfoCollector.prototype.detectMarks = savedMarks;
    }
  }
  console.log('✅ collectStaticInfo 集成: Prisma 形态还原 / 常规 Linux 不变 / 非 Linux 不变');
}

async function main() {
  testPure();
  await testProcRead();
  await testCollectIntegration();
  console.log('🎉 test_cpu_name 全部通过');
}

main().catch((e) => { fs.writeSync(2, String((e && e.stack) || e) + '\n'); process.exit(1); });
