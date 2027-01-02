#!/usr/bin/env node
// ==================== 1. 终极管道拦截：悄悄吞掉 WASM 启动警告 ====================
const muteWasmKeywords = [
    'wasm streaming compile failed',
    'Failed to parse URL from',
    'falling back to ArrayBuffer instantiation'
];

function createStreamFilter(originalWrite) {
    return function (chunk, encoding, callback) {
        const str = chunk.toString();
        if (muteWasmKeywords.some(keyword => str.includes(keyword))) {
            if (typeof callback === 'function') callback();
            return true;
        }
        return originalWrite.apply(this, arguments);
    };
}
process.stdout.write = createStreamFilter(process.stdout.write);
process.stderr.write = createStreamFilter(process.stderr.write);

// ============================================================================
// 🧭 管理器 · 管理器协议 v1 (0.7.3 起, docs/API.MD 十五)
// ----------------------------------------------------------------------------
// 单文件双模式: `node agent.js --alone` = 既有单进程启动 (管理器只定义不执行);
// 不带 --alone = 本进程作为管理器常驻, 只做三件事 —— 看护 agent 子进程 (崩溃退避
// 重启)、健康门控的版本切换与回滚、停止时回收子进程。业务逻辑一律在子进程里,
// 子进程怎么坏都连累不到管理器。
// ⚠️ 约束: 本对象只用 Node 内置模块, 必须位于一切第三方 require 之前, 且位于 panel
//    文件头注入行之下 (文件头紧跟 shebang)。下方的 agent 代码整体包在
//    __kisamaLoadAgent() 里, 管理器模式下根本不加载 —— 不能用顶层 return 提前结束
//    模块 (混淆器按脚本语法解析, 顶层 return 非法)。文件名 / 退出码 / 环境变量即协议,
//    与 py/go/java 同名实现对齐; 改动即协议变更。
// ============================================================================
const __kisamaMgrFs = require('fs');
const __kisamaMgrPath = require('path');
const __kisamaMgrOs = require('os');
const __kisamaMgrChildProcess = require('child_process');

const __kisamaMgr = {
  END: 'node',                  // 协议文件名的端后缀 (同机多端共存时互不冲突)
  EXIT_RESTART: 80,             // 子进程退出码: 请求重启
  EXIT_SWITCH: 81,              // 子进程退出码: 请求切换版本 (已写 .new 与 .switch)
  READY_TIMEOUT: 120,           // 秒: 拉起后多久没写 .ready 视为启动失败
  STABLE_WINDOW: 30,            // 秒: 切换后新版本需就绪并存活多久才算切换成功
  STABLE_RESET: 60,             // 秒: 子进程就绪并存活多久后清零崩溃计数
  BACKOFF_MAX: 60,              // 秒: 崩溃重启退避上限 (1s 起倍增)
  STOP_GRACE: 10,               // 秒: 停止时给子进程的退出宽限, 超时强杀
  SHEBANG: '#!/usr/bin/env node',
  MAX_PAYLOAD: 64 * 1024 * 1024,   // node 载荷为单个脚本文本, 64 MiB 足够; 超出即拒
  VERSION_RE: /^[0-9A-Za-z._-]{1,32}$/,
  // 同 panel PERSIST_ENV_KEYS + 公钥键: 文件头注入只认这些名字
  HEADER_KEYS: ['ECDSA_PUBKEY', 'ECIES_PUBKEY', 'KPORT', 'KMODE', 'KPATH', 'KNAME', 'KNAME_KEY',
    'KHUB', 'KHUB_PORTS', 'KHUB_GROUP', 'KSTORE_KEY', 'KSTORE'],
  // 整行形态 (panel JS_ENV_LINE_RE 同款): 整行仅由注入赋值构成, agent 体内夹杂的同名键读写不会命中
  ENV_LINE_RE: /^[\t ]*(?:process\.env\["(?:[^"\\]|\\.)*"\]\s*=\s*"(?:[^"\\]|\\.)*"\s*;?[\t ]*)+$/,
  ENV_PAIR_RE: /process\.env\["((?:[^"\\]|\\.)*)"\]\s*=\s*"((?:[^"\\]|\\.)*)"\s*;?/g,
  lastDirReason: null,         // KSTORE 未设置时, 缺省数据目录 ($HOME/.tmp) 不可用的原因 (null = 可用)
  childHome: null,             // 数据目录回退后给子进程用的 HOME (null = 不改写)

  // ---------- 管理器通用小件 ----------
  LEVELS: { DEBUG: 0, INFO: 1, WARN: 2, ERROR: 3 },
  envValue(key) {
    // 真实环境变量存在即以其为准 (含空值, 此时 .env 不填补), 否则读启动文件同目录 .env
    if (key in process.env) return process.env[key];
    return this.dotenvValue(key);
  },
  resolveLogLevel() {
    // 管理器日志阈值 (对齐 3.4 / Logger): 显式 LOG_LEVEL 0~3 优先, 非法/越界回退 3 (仅 ERROR);
    // 未设置时 DEBUG=true 接管 0, 否则缺省 3
    const raw = String(this.envValue('LOG_LEVEL') || '').trim();
    if (raw) return /^[0-3]$/.test(raw) ? Number(raw) : this.LEVELS.ERROR;
    const debug = String(this.envValue('DEBUG') || 'false').trim().toLowerCase() === 'true';
    return debug ? this.LEVELS.DEBUG : this.LEVELS.ERROR;
  },
  logAt(level, msg) {
    if (level < this.resolveLogLevel()) return;
    process.stderr.write(`[kisama-manager] ${msg}\n`);
  },
  log(msg) { this.logAt(this.LEVELS.INFO, msg); },       // INFO: 正常生命周期
  logWarn(msg) { this.logAt(this.LEVELS.WARN, msg); },    // WARN: 可继续的降级
  logError(msg) { this.logAt(this.LEVELS.ERROR, msg); },  // ERROR: 启动与看护故障
  sleep(ms) { return new Promise((resolve) => setTimeout(resolve, ms)); },
  readText(p) { try { return __kisamaMgrFs.readFileSync(p, 'utf8'); } catch (e) { return ''; } },
  readJson(p) { try { return JSON.parse(this.readText(p) || 'null'); } catch (e) { return null; } },
  sleepSync(ms) { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); },
  replace(src, dst) {
    // rename 覆盖。Windows 上目标文件正被别的进程打开读取时 (panel 轮询状态, agent 就在读这些协议文件)
    // rename 报 EPERM/EACCES/EBUSY, 属瞬时冲突: 退避重试约 1s, 用尽仍失败才抛出。
    // src 与 dst 不在同一文件系统时 rename 必然 EXDEV (数据目录在 /tmp、载荷在应用卷的容器平台):
    // 回落为"目标目录内复制 + rename", 落位仍是原子的, 失败不留半截文件
    for (let attempt = 0; ; attempt++) {
      try {
        return __kisamaMgrFs.renameSync(src, dst);
      } catch (e) {
        if (e.code === 'EXDEV') return this.replace(this.copyBeside(src, dst), dst);
        if (!['EPERM', 'EACCES', 'EBUSY'].includes(e.code) || attempt >= 12) throw e;
        this.sleepSync(Math.min(25 * (attempt + 1), 100));
      }
    }
  },
  copyBeside(src, dst) {
    // 把 src 复制成 dst 的同目录临时文件 (供随后 rename 覆盖 dst); 返回临时文件路径
    const tmp = `${dst}.${process.pid}.xdev.tmp`;
    try {
      __kisamaMgrFs.copyFileSync(src, tmp);
    } catch (e) {
      this.remove(tmp);
      throw e;
    }
    return tmp;
  },
  // 载荷可替换性预检: 切换 = 把 .new 以 rename 换到启动文件上 (见 main 的 installNew), 需要启动目录可写;
  // 目录带粘滞位时 (公共临时目录、平台托管的应用目录) 还要求启动文件属于当前用户。不可替换就在进入切换
  // 窗口之前如实报告 (控制端改走 restart), 而不是安装失败后白白重启一次。返回 { switchable, switch_reason }
  payloadSwitchable(launch) {
    const file = launch || __filename;
    let st;
    try { st = __kisamaMgrFs.statSync(file); } catch (e) { return { switchable: false, switch_reason: 'payload_missing' }; }
    const dir = __kisamaMgrPath.dirname(file);
    let dst;
    try { dst = __kisamaMgrFs.statSync(dir); } catch (e) { return { switchable: false, switch_reason: 'payload_dir_missing' }; }
    const uid = process.geteuid ? process.geteuid() : null;
    if (process.platform !== 'win32' && uid !== null) {
      if ((dst.mode & 0o1000) && st.uid !== uid) return { switchable: false, switch_reason: 'payload_readonly' };
    }
    // 真实写探测: 同目录建临时文件再删 (accessSync 对 root 恒真, 探测才作数; 这也正是跨文件系统回落所需的能力)
    try {
      const probe = __kisamaMgrPath.join(dir, `.switch-probe-${process.pid}`);
      __kisamaMgrFs.writeFileSync(probe, '');
      __kisamaMgrFs.unlinkSync(probe);
    } catch (e) { return { switchable: false, switch_reason: 'payload_dir_unwritable' }; }
    return { switchable: true, switch_reason: null };
  },
  atomicWrite(p, data) {
    // 原子写 (同目录临时文件 + rename 覆盖), 0600; 用尽重试仍失败则抛出
    const tmp = `${p}.${process.pid}.tmp`;
    __kisamaMgrFs.writeFileSync(tmp, data, { mode: 0o600 });
    try {
      this.replace(tmp, p);
    } catch (e) {
      this.remove(tmp);
      throw e;
    }
  },
  writeJson(p, obj) {
    // 协议文件原子写; 写不进去只记日志不抛 (看护循环不因单个协议文件写失败中断)
    try {
      this.atomicWrite(p, JSON.stringify(obj));
    } catch (e) {
      this.logWarn(`⚠️ 协议文件写入失败 ${__kisamaMgrPath.basename(p)}: ${e.message}`);
    }
  },
  remove(p) { try { __kisamaMgrFs.unlinkSync(p); } catch (e) { /* 不存在或被占用 */ } },
  exists(p) { return __kisamaMgrFs.existsSync(p); },
  upgradeError(status, code, message) {
    const err = new Error(message);
    err.upgrade = true;
    err.status = status;
    err.code = code;
    return err;
  },

  dotenvValue(key) {
    // 只读启动文件同目录 .env 的单个键 (解析口径同 loadDotEnv), 供管理器定位 KSTORE 目录与日志阈值
    let lines;
    try {
      lines = this.readText(__kisamaMgrPath.join(__kisamaMgrPath.dirname(__filename), '.env')).split(/\r?\n/);
    } catch (e) { return ''; }
    for (let line of lines) {
      line = line.trim();
      if (!line || line.startsWith('#')) continue;
      if (line.startsWith('export ')) line = line.slice(7).trimStart();
      const eq = line.indexOf('=');
      if (eq <= 0 || line.slice(0, eq).trim() !== key) continue;
      let value = line.slice(eq + 1).trim();
      if (value.length >= 2 && ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'")))) {
        value = value.slice(1, -1);
      }
      return value;
    }
    return '';
  },

  _kstoreRaw() {
    // KSTORE 原始取值: 真实环境变量 → 启动文件同目录 .env
    return process.env.KSTORE !== undefined ? process.env.KSTORE : this.dotenvValue('KSTORE');
  },

  kstoreRoot(raw) {
    // KSTORE 取值 → 数据根目录: 新语义 KSTORE 即根目录 (任务库 <root>/store.enc、管理器协议文件
    // 与载荷目录同在 <root> 下); 兼容旧语义 (以 store.enc 结尾的文件路径) 取所在目录
    const p = __kisamaMgrPath.resolve(String(raw == null ? '' : raw).trim());
    if (__kisamaMgrPath.basename(p).toLowerCase() === 'store.enc') return __kisamaMgrPath.dirname(p);
    return p;
  },

  dataDir() {
    // 管理器数据目录 = KSTORE 根目录 (缺省 $HOME/.tmp; 口径同 TaskStore.init / homeDir)。
    // KSTORE 显式指定 → 权威, 不替用户换位置 (不可用时 main 按协议以退出码 2 结束并提示);
    // 未设置 (distroless 类容器平台上 $HOME 常常不可写) → 沿候选链找第一个真正可用的目录
    const raw = String(this._kstoreRaw() == null ? '' : this._kstoreRaw()).trim();
    const explicit = raw && !['off', '0', 'none', 'false'].includes(raw.toLowerCase());
    const primary = this.dataDirFor(raw);
    if (explicit) return primary;
    let reason = null;
    for (const cand of this.dataDirCandidates()) {
      reason = this.dirUsable(cand);
      if (!reason) {
        if (cand !== primary) {
          // 子进程的任务库 / domain.txt / tempkey 状态都按 $HOME 定位 (TaskStore.init → $HOME/.tmp/store.enc),
          // 缺省目录不可写时它们同样落不了盘 → 子进程的 HOME 指到回退目录的父目录, 令 $HOME/.tmp 即本数据目录
          this.childHome = __kisamaMgrPath.dirname(cand);
          this.logWarn(`数据目录 ${primary} 不可用 (${this.lastDirReason}), 回退到 ${cand} (子进程 HOME=${this.childHome})`);
        }
        return cand;
      }
      if (cand === primary) this.lastDirReason = reason;
    }
    this.logWarn(`数据目录候选全部不可用, 按协议尝试缺省目录 ${primary} (${reason})`);
    return primary;
  },

  dataDirCandidates() {
    // 候选链 (命名沿用既有 .tmp 口径): 缺省目录 ($HOME/.tmp) → $XDG_RUNTIME_DIR/.tmp → 系统临时目录/.tmp →
    // 启动目录/.tmp
    const out = [this.dataDirFor(this._kstoreRaw())];
    if (process.env.XDG_RUNTIME_DIR) out.push(__kisamaMgrPath.join(process.env.XDG_RUNTIME_DIR, '.tmp'));
    let tmp = '';
    try { tmp = __kisamaMgrOs.tmpdir(); } catch (e) { tmp = ''; }
    if (tmp) out.push(__kisamaMgrPath.join(tmp, '.tmp'));
    out.push(__kisamaMgrPath.join(process.cwd(), '.tmp'));
    return out.filter((d, i) => d && out.indexOf(d) === i);
  },

  dirUsable(dir) {
    // 目录可用性: 可建、是目录、属主为当前用户 (POSIX)、真实可写。返回 null 表示可用, 否则返回原因。
    // 已存在的目录必须属主为本用户 —— 公共临时目录下固定名字的目录可能被他人预建或做成符号链接,
    // 而协议文件里有热升级载荷
    try {
      __kisamaMgrFs.mkdirSync(dir, { recursive: true });
    } catch (e) { return String(e.code || e.message); }
    try {
      const st = __kisamaMgrFs.statSync(dir);
      if (!st.isDirectory()) return 'not a directory';
      if (process.geteuid && st.uid !== process.geteuid()) return `owned by uid ${st.uid}`;
    } catch (e) { return String(e.code || e.message); }
    try {
      const probe = __kisamaMgrPath.join(dir, `.probe-${process.pid}`);
      __kisamaMgrFs.writeFileSync(probe, '');
      __kisamaMgrFs.unlinkSync(probe);
    } catch (e) { return String(e.code || e.message); }
    return null;
  },

  dataDirFor(raw) {
    // 由 KSTORE 原始取值定数据目录 (= 根目录; 兼容旧语义 store.enc 路径取所在目录):
    // off/0/none/false 或未设置时取 $HOME/.tmp (HOME 不可用时降级 cwd)
    raw = raw == null ? '' : String(raw).trim();   // 空值即"未设置", 不能让 String(undefined) 变成一个路径名
    if (raw && !['off', '0', 'none', 'false'].includes(raw.toLowerCase())) {
      return this.kstoreRoot(raw);
    }
    for (const d of [process.env.USERPROFILE, process.env.HOME]) {
      if (d && this.exists(d)) return __kisamaMgrPath.join(d, '.tmp');
    }
    let home = '';
    try { home = __kisamaMgrOs.homedir(); } catch (e) { home = ''; }
    return __kisamaMgrPath.join(home || process.cwd(), '.tmp');
  },

  pidAlive(pid) {
    if (!(pid > 1)) return false;      // 0 / 负数 / NaN 一律视为不存在: POSIX kill(-1 / 0, 0) 的对象是"全体进程"
    try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; }
  },
  // 向进程发信号的唯一出口 (子进程自身的终止走 ChildProcess.kill, 不经这里)。pid <= 1 一律拒绝:
  // POSIX kill(-1, sig) 是"发给本进程有权限发送的全部进程", 一个算错的 pid 就等于向整机发信号
  // (go 端在 2026-12 的远程实测中就因 child.pid 为 -1 踩过); pid 1 永远不是管理器该杀的对象
  killPid(pid, sig) {
    if (!(pid > 1)) { this.logWarn(`拒绝向 pid ${pid} 发送信号 ${sig}`); return; }
    try { process.kill(pid, sig); } catch (e) { /* 刚退出 / 无权限 */ }
  },

  cmdline(pid) {
    if (process.platform !== 'win32') {
      try {
        return __kisamaMgrFs.readFileSync(`/proc/${pid}/cmdline`, 'utf8').replace(/\0/g, ' ');
      } catch (e) { /* 无 procfs 时退回 ps */ }
      try {
        return __kisamaMgrChildProcess.execFileSync('ps', ['-o', 'args=', '-p', String(pid)],
          { encoding: 'utf8', timeout: 5000, stdio: ['ignore', 'pipe', 'ignore'] });
      } catch (e) { return ''; }
    }
    // Windows 无 procfs: CIM 查询命令行 (wmic 在新系统已移除); 只有确有残留 pid 存活时才走到这里
    try {
      return __kisamaMgrChildProcess.execFileSync('powershell.exe',
        ['-NoProfile', '-NonInteractive', '-Command',
          `(Get-CimInstance Win32_Process -Filter "ProcessId=${pid}").CommandLine`],
        { encoding: 'utf8', timeout: 20000, windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    } catch (e) { return ''; }
  },

  sameProcess(pid, pathHint) {
    // pid 是否仍是登记时的那个进程 (防 pid 复用误杀): 比对命令行是否含载荷/启动文件路径。
    // npm start 一类启动的命令行里是相对路径 (node index.js), 按该进程的 cwd 解析后再比对
    const norm = (s) => (process.platform === 'win32' ? String(s).toLowerCase() : String(s));
    const line = norm(this.cmdline(pid));
    const hint = norm(pathHint);
    if (line.includes(hint)) return true;
    if (process.platform === 'win32') return false;
    let cwd = '';
    try { cwd = __kisamaMgrFs.readlinkSync(`/proc/${pid}/cwd`); } catch (e) { return false; }
    return line.split(/\s+/).some((tok) => {
      if (!tok || tok.startsWith('-')) return false;
      try { return norm(__kisamaMgrPath.resolve(cwd, tok)) === hint; } catch (e) { return false; }
    });
  },

  async stopChild(child) {
    // TERM → 宽限 STOP_GRACE → KILL (Windows 上两者都是直接结束进程)
    if (!child || child.exitCode !== null || child.signalCode !== null) return;
    try { child.kill('SIGTERM'); } catch (e) { /* 已退出 */ }
    const deadline = Date.now() + this.STOP_GRACE * 1000;
    while (child.exitCode === null && child.signalCode === null && Date.now() < deadline) {
      await this.sleep(100);
    }
    if (child.exitCode === null && child.signalCode === null) {
      try { child.kill('SIGKILL'); } catch (e) { /* 忽略 */ }
    }
  },

  // 子进程基础环境: 从当前进程环境复制, 但剔除文件头注入键 —— 管理器进程启动时同样执行文件头
  // (process.env["K"]="V" 位于文件最顶部), 会把同名环境变量写成文件头值; 若把这份快照固化给子进程,
  // 之后删改文件头或改 .env 时旧值会一直压住子进程的重新求值, 只能重启管理器才摆脱。
  // startupKeys 为管理器启动时文件头出现的键 (即使这些键后来从文件头删掉也要剔); 当前文件头的键一并剔,
  // 由子进程启动时按当前文件重新执行; .env 由子进程启动时按当下文件重新读取 (真实环境变量优先契约不变)。
  childEnvBase(launch, startupKeys = [], sourceEnv = process.env) {
    const base = { ...sourceEnv };
    const drop = new Set(startupKeys || []);
    const current = this.extractEnvHeader(this.readText(launch).slice(0, 16 * 1024));
    for (const k of current.keys()) drop.add(k);
    for (const k of drop) delete base[k];
    return base;
  },

  // ---------- 管理器主循环 ----------
  async main(userArgs) {
    const launch = __filename;                    // Node 对主模块做 realpath, 符号链接启动同样得到真实路径
    const data = this.dataDir();
    const base = __kisamaMgrPath.join(data, `kisama-agent-${this.END}`);
    const F = { pid: `${base}.pid`, ready: `${base}.ready`, switch: `${base}.switch`, last: `${base}.last`, new: `${base}.new`, bak: `${base}.bak` };
    try {
      __kisamaMgrFs.mkdirSync(data, { recursive: true });
    } catch (e) {
      this.logError(`数据目录不可用: ${data} (${e.message}); 请检查 KSTORE 目录, 或改用 --alone 启动`);
      return 2;
    }

    // ---- 单实例 + 清理上一任管理器遗留的子进程 ----
    const st = this.readJson(F.pid) || {};
    if (st.manager_pid && st.manager_pid !== process.pid && this.pidAlive(st.manager_pid)
        && this.sameProcess(st.manager_pid, launch)) {
      this.logError(`已有管理器在运行 (pid ${st.manager_pid}), 本次退出; 多实例请为各实例指定不同的 KSTORE 目录`);
      return 2;
    }
    if (st.agent_pid && this.pidAlive(st.agent_pid)) {
      if (this.sameProcess(st.agent_pid, launch)) {
        this.log(`清理上一任管理器遗留的子进程 (pid ${st.agent_pid})`);
        this.killPid(st.agent_pid, 'SIGTERM');
        for (let i = 0; i < 20 && this.pidAlive(st.agent_pid); i++) await this.sleep(250);
        if (this.pidAlive(st.agent_pid)) this.killPid(st.agent_pid, 'SIGKILL');
      } else {
        this.logWarn(`登记的子进程 pid ${st.agent_pid} 已被其他进程复用, 不做清理`);
      }
    }

    // 载荷就是启动文件本身 (文本无写保护, 升级时原地覆盖); --inspect 类参数不下传, 避免调试端口冲突
    const cmd = [process.execPath, ...process.execArgv.filter((a) => !a.startsWith('--inspect')),
      launch, '--alone', ...userArgs];
    // 子进程环境按每次拉起时的配置重新组装: 基础环境只留真实环境变量 (剔除文件头在管理器启动时留下的
    // 旧值), .env 与当前文件头由子进程启动时自行读取 —— 改 .env / 改文件头后 /api/restart 或崩溃重启
    // 即可生效, 无需重启管理器
    const headerKeys = [...this.extractEnvHeader(this.readText(launch).slice(0, 16 * 1024)).keys()];
    const envBase = this.childEnvBase(launch, headerKeys);
    const buildChildEnv = () => {
      const env = { ...envBase,
        KISAMA_HOME: __kisamaMgrPath.dirname(launch),   // 启动文件所在目录 (配置基准)
        KISAMA_MANAGED: data };                         // 协议目录: 子进程据此进入 managed 语义
      if (this.childHome) {
        // 数据目录已回退 (缺省 $HOME 不可写): 子进程按 $HOME 定位的任务库 / domain.txt / tempkey 状态随之迁移。
        // agent 的 homeDir() 先看 USERPROFILE 再看 HOME, 两个都改写才不出现协议目录与任务库分家
        env.HOME = this.childHome;
        if (process.env.USERPROFILE !== undefined) env.USERPROFILE = this.childHome;
      }
      return env;
    };
    const state = { fails: 0, stopping: false, switchOk: false, failDetail: '' };
    let child = null;
    const onStop = () => { state.stopping = true; };
    for (const sig of ['SIGTERM', 'SIGINT', 'SIGHUP']) {
      try { process.on(sig, onStop); } catch (e) { /* 平台不支持该信号 */ }
    }

    const pause = async (seconds) => {
      const end = Date.now() + seconds * 1000;
      while (!state.stopping && Date.now() < end) await this.sleep(250);
    };
    const nowSec = () => Math.floor(Date.now() / 1000);

    const installNew = async () => {
      // 现文件 → .bak, .new → 现文件 (rename 原子落位); 返回失败原因或 null
      try {
        const bakTmp = `${F.bak}.${process.pid}.tmp`;
        __kisamaMgrFs.copyFileSync(launch, bakTmp);
        this.replace(bakTmp, F.bak);
        for (let attempt = 0; attempt < 5; attempt++) {     // 载荷可能被实时防护多扣一会儿, 多给几轮
          try {
            this.replace(F.new, launch);
            return null;
          } catch (e) {
            if (!['EPERM', 'EACCES', 'EBUSY'].includes(e.code)) return e.message;
            await this.sleep(200 * (attempt + 1));
          }
        }
        return '新版本无法落位 (原文件被占用?)';
      } catch (e) {
        return e.message;
      }
    };

    const rollback = (reason) => {
      // 回滚自身也不能抛: 它会在看护循环的异常兜底里被调用
      try {
        const info = this.readJson(F.switch) || {};
        this.writeJson(F.last, { result: 'rolled_back', from: info.from || null, to: info.to || null, reason, at: nowSec() });
        if (this.exists(F.bak)) {
          try { this.replace(F.bak, launch); } catch (e) { this.logError(`⚠️ 回滚失败, 无法还原上一版: ${e.message}`); }
        }
        this.remove(F.switch);
        this.logError(`⏪ 切换到 ${info.to} 失败 (${reason}), 已回滚到 ${info.from}`);
      } catch (e) {
        this.logError(`⚠️ 回滚过程出错: ${e && e.message}`);
      }
    };

    const runChild = async (gated) => {
      // 拉起并看护一次; 返回 [outcome, 退出码], outcome ∈ exit / not_ready / rollback / stop;
      // 拉起即败 / 未就绪 / 被信号杀死的具体原因记在 state.failDetail, 只在切换窗口内写进 .last.reason
      state.switchOk = false;
      state.failDetail = '';
      this.remove(F.ready);
      let spawnError = null;
      try {
        child = __kisamaMgrChildProcess.spawn(cmd[0], cmd.slice(1), { stdio: 'inherit', env: buildChildEnv() });   // stdio 全继承: 日志照旧, KMODE=1 的 stdin 照旧
        child.on('error', (e) => { spawnError = e; });   // 不挂监听的话 spawn 失败会以未处理 error 事件击穿管理器
      } catch (e) {
        this.logError(`无法拉起子进程: ${e.message}`);
        state.failDetail = `无法拉起: ${e.message}`;
        return ['not_ready', null];
      }
      this.writeJson(F.pid, { manager_pid: process.pid, agent_pid: child.pid });
      const started = Date.now();
      let readyAt = 0;
      while (!state.stopping) {
        if (spawnError) {
          this.logError(`无法拉起子进程: ${spawnError.message}`);
          state.failDetail = `无法拉起: ${spawnError.message}`;
          return ['not_ready', null];
        }
        if (child.exitCode !== null || child.signalCode !== null) {
          const code = child.exitCode === null ? 128 : child.exitCode;
          if (child.signalCode) state.failDetail = `被信号终止 (signal ${child.signalCode})`;   // 退出码 128 不带信号名, 信号致死只能从 signalCode 得知
          if (!readyAt) {
            this.logError(`子进程启动失败 (未就绪即退出, code=${code})`);
            return ['not_ready', code];
          }
          if (gated && !state.switchOk) return ['rollback', code];
          return ['exit', code];
        }
        const now = Date.now();
        if (!readyAt) {
          if ((this.readJson(F.ready) || {}).pid === child.pid) {
            readyAt = now;
          } else if (now - started > this.READY_TIMEOUT * 1000) {
            this.logError(`子进程 ${Math.floor((now - started) / 1000)}s 内未就绪, 终止后重试`);
            state.failDetail = `未能在 ${this.READY_TIMEOUT} 秒内就绪`;
            await this.stopChild(child);
            return ['not_ready', null];
          }
        } else {
          if (gated && !state.switchOk && now - readyAt >= this.STABLE_WINDOW * 1000) {
            state.switchOk = true;
            const info = this.readJson(F.switch) || {};
            this.remove(F.switch);
            this.writeJson(F.last, { result: 'ok', from: info.from || null, to: info.to || null, at: nowSec() });
            state.fails = 0;
            this.log(`✅ 已切换到 ${info.to} (原 ${info.from})`);
          }
          if (now - readyAt >= this.STABLE_RESET * 1000) state.fails = 0;
        }
        await this.sleep(250);
      }
      await this.stopChild(child);
      return ['stop', null];
    };

    this.log(`管理模式启动: 子进程 = ${launch}; 数据目录 = ${data}; 单进程启动请加 --alone`);
    let gated = false;
    try {
      while (!state.stopping) {
        gated = this.exists(F.switch);
        try {
          if (gated) {
            // 切换窗口: 新版本落位后拉起, 由 runChild 做健康门控。暂存文件缺失同样按安装失败处理 ——
            // 否则本轮会带着切换标记启动旧文件, 稳定后被误记成一次成功的切换
            const info = this.readJson(F.switch) || {};
            const reason = this.exists(F.new) ? await installNew() : '暂存文件 .new 缺失';
            if (reason) {
              this.writeJson(F.last, { result: 'failed', from: info.from || null, to: info.to || null, reason, at: nowSec() });
              this.remove(F.switch);
              this.logError(`❌ 安装 ${info.to} 失败: ${reason}`);
            } else {
              this.log(`⬆️ 安装新版本 ${info.to} (原 ${info.from} 已备份)`);
            }
            gated = this.exists(F.switch);   // 安装失败时标记已清除, 本轮按普通启动处理
          }
          const [outcome, code] = await runChild(gated);
          if (outcome === 'stop') break;
          if (gated && !state.switchOk) {
            rollback(this.switchFailReason(code, state.failDetail));
            state.fails = 0;
            await pause(1);
            continue;
          }
          if (code === this.EXIT_SWITCH) continue;            // 子进程已备好 .new: 下一轮安装并门控
          if (code === this.EXIT_RESTART) {
            state.fails = 0;
            await pause(0.3);
            continue;
          }
          state.fails += 1;
          const delay = Math.min(this.BACKOFF_MAX, 2 ** Math.min(state.fails - 1, 6));
          this.logError(`子进程已退出 (code=${code}), ${delay}s 后重启`);
          await pause(delay);
        } catch (e) {
          // 看护循环不能被单次异常打断 (否则子进程失去看护): 收回可能在跑的子进程; 切换窗口内出错一律
          // 回滚, 保证在役的仍是经过验证的版本; 随后按崩溃退避重来
          this.logError(`管理器异常: ${e && e.message}`);
          await this.stopChild(child);
          if (gated && !state.switchOk) rollback(`管理器异常: ${e && e.message}`);
          state.fails += 1;
          await pause(Math.min(this.BACKOFF_MAX, 2 ** Math.min(state.fails - 1, 6)));
        }
      }
    } finally {
      state.stopping = true;
      await this.stopChild(child);
      this.remove(F.pid);
      this.log('管理器已停止');
    }
    return 0;
  },

  // ---------- agent 侧 (子进程; 仅 KISAMA_MANAGED 存在时生效) ----------
  dir() { return process.env.KISAMA_MANAGED || ''; },        // 协议目录; 非管理器拉起时为空
  path(suffix) { return __kisamaMgrPath.join(this.dir(), `kisama-agent-${this.END}${suffix}`); },

  notifyReady(version) {
    // 监听建立后调用: 写 .ready = {version, pid}, 管理器据此判定启动成功 / 切换成功
    if (!this.dir()) return;
    try { this.writeJson(this.path('.ready'), { version, pid: process.pid }); } catch (e) { /* 写失败不影响服务 */ }
  },

  requestExit(code) {
    // 响应已发出 1.5s 后以约定退出码结束进程, 由管理器重启 (EXIT_RESTART) 或切换版本 (EXIT_SWITCH)
    setTimeout(() => process.exit(code), 1500);
  },

  staticKeyRequired(req, res) {
    // 升级/重启仅接受控制端静态密钥; DEBUG 模式不标 key_source, 视同静态 (与 exec 同级开放)
    if (req.key_source === 'temp') {
      res.status(403).json({ status: 'error', code: 'static_key_required',
        message: '升级/重启仅接受控制端静态密钥签名 (tempkey / MCP 无权调用)' });
      return true;
    }
    return false;
  },

  unsupported(res) {
    res.status(409).json({ status: 'error', code: 'unsupported_mode',
      message: '当前为 --alone 单进程模式, 不支持在线升级/重启; 去掉 --alone 以管理器模式启动' });
  },

  versionKey(version) {
    // 版本号 → 可比较键: 纯数字段按整数比较 (0.7.10 > 0.7.9), 端后缀 (-js) 不参与
    return String(version).split(/[-+]/)[0].split('.')
      .map((p) => (/^\d+$/.test(p) ? [0, Number(p), ''] : [1, 0, p]));
  },
  compareVersions(a, b) {
    const ka = this.versionKey(a);
    const kb = this.versionKey(b);
    for (let i = 0; i < Math.max(ka.length, kb.length); i++) {
      const x = ka[i] || [0, 0, ''];
      const y = kb[i] || [0, 0, ''];
      for (let j = 0; j < 3; j++) {
        if (x[j] !== y[j]) return x[j] < y[j] ? -1 : 1;
      }
    }
    return 0;
  },
  switchFailReason(code, detail) {
    // 切换窗口内失败时写进 .last.reason 的文案 (go / py / java 的同名实现): 拉起即败带 OS 错误原文、未就绪写
    // 超时秒数、被信号杀死写信号名、普通退出写退出码。控制端只能读到协议文件, 管理器 stderr 在容器平台上
    // 通常拿不到 —— 此前拉起失败与就绪超时共用一句"未能在 N 秒内稳定运行", 与事实不符
    return detail ? `新版本${detail}` : `新版本启动后退出 (code=${code})`;
  },

  extractEnvHeader(text) {
    // 提取 js 文件头部的环境变量注入行 (口径同 panel extractPersistEnvEntries: 整行形态 + 键限白名单, 首次出现优先)
    const entries = new Map();
    for (const line of String(text).split('\n')) {
      if (!this.ENV_LINE_RE.test(line)) continue;
      for (const m of line.matchAll(this.ENV_PAIR_RE)) {
        const key = JSON.parse(`"${m[1]}"`);
        if (this.HEADER_KEYS.includes(key) && !entries.has(key)) entries.set(key, JSON.parse(`"${m[2]}"`));
      }
    }
    return entries;
  },

  buildEnvHeader(content, entries) {
    // 与 panel buildJsEnvHeader 逐字一致: shebang 之后一行 `process.env["K"]="V";` 串接
    if (!entries.size) return content;
    let body = content.replace(new RegExp(`^${this.SHEBANG}[^\\S\\n]*\\n?`), '');
    body = body.replace(new RegExp(`\\n${this.SHEBANG}`, 'g'), '\n');
    body = body.replace(new RegExp(`\\};\\s*${this.SHEBANG}`, 'g'), '};');
    body = body.replace(/^\n+/, '');
    const block = [...entries].map(([k, v]) => `process.env[${JSON.stringify(k)}]=${JSON.stringify(v)};`).join('') + '\n';
    return this.SHEBANG + '\n' + block + body;
  },

  prepareText(raw, overrides) {
    // node 载荷: 按 panel 同款格式补文件头。传入文件已含文件头则原样使用 (path 模式 panel 已注入);
    // 否则 (url 模式的原始产物) 从当前脚本头部继承条目, 再叠加请求 env (panel 传当前公钥, 换钥后升级不丢)
    let content;
    try {
      content = new TextDecoder('utf-8', { fatal: true }).decode(raw);
    } catch (e) {
      throw this.upgradeError(422, 'invalid_payload', '升级包不是 UTF-8 文本, 无法作为 node 载荷');
    }
    if (this.extractEnvHeader(content).size) return raw;
    const entries = this.extractEnvHeader(this.readText(__filename).slice(0, 16 * 1024));   // 文件头在顶部, 同 panel 只看前 16 KiB
    for (const [k, v] of Object.entries(overrides || {})) entries.set(k, String(v));
    return Buffer.from(this.buildEnvHeader(content, entries), 'utf8');
  },
};

// ==================== 入口分流 (单文件双模式, docs/API.MD 十五) ====================
// 直接执行且不带 --alone → 管理器模式: 上面的 agent 代码完全不加载 (不 require 第三方依赖);
// 其余情况 (--alone / 被 require 引入 / ts-node) → 加载 agent。分流在文件末尾执行。
function __kisamaLoadAgent() {
// ============================================================================
// 📦 依赖导入
// ============================================================================
const express = require('express');
const http = require('http');
const https = require('https');
const net = require('net');
const tls = require('tls');
const crypto = require('crypto');
const fs = require('fs');
const fsp = require('fs').promises;
const zlib = require('zlib');
const path = require('path');
const os = require('os');
const readline = require('readline');
const util = require('util');
const { exec, spawn, spawnSync } = require('child_process');
const Module = require('module');
const cron = require('node-cron');
const si = require('systeminformation');
const { encrypt: ecies_encrypt } = require('eciesjs');
const base64 = require('base64-js');
const expressWs = require('express-ws');
const createNoise = require('noise-c.wasm');
// 🔌 MCP 内部回环调用目标 (main() app.listen 后赋值, 仅用于 /mcp 工具调用复用既有路由)
let mcpServer = null;

// ==================== .env 加载 ====================
// 读取脚本同目录下的 .env (与 keys/ 回退文件同路径约定)，真实环境变量优先，.env 只填补空缺。
// 不处理行内注释 (保护含 # 的值，如域名 x-target-host 反代语法)；文件不存在或解析异常时静默跳过。
// 必须在本文件任何环境变量求值 (Config 静态字段等) 之前执行。
function loadDotEnv() {
    try {
        const envPath = path.join(__dirname, '.env');
        if (!fs.existsSync(envPath)) return;
        for (let raw of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
            let line = raw.trim();
            if (!line || line.startsWith('#')) continue;
            if (line.startsWith('export ')) line = line.slice(7).trimStart();
            const eq = line.indexOf('=');
            if (eq <= 0) continue;
            const key = line.slice(0, eq).trim();
            let value = line.slice(eq + 1).trim();
            if (value.length >= 2 && (value.startsWith('"') && value.endsWith('"') || value.startsWith("'") && value.endsWith("'"))) {
                value = value.slice(1, -1);
            }
            if (key && !(key in process.env)) process.env[key] = value;
        }
    } catch (e) { /* .env 解析失败不影响启动 */ }
}
loadDotEnv();

let p256;
let secp256k1;

let pty = null;                      // 选定的 pty 实现 (linux 与 Bun 由 ensurePty() 延迟就绪)
let ptyImplName = null;              // 选定的实现名 ('bun-pty' | '@lydell/node-pty' | '@qwqo/node-pty'), caps 上报
let ptyUnavailableReason = null;     // 全部候选不可用时终端优雅拒绝的原因
let _ptySelectPromise = null;        // 启动预取与会话共用同一次选择流程
let _ptyHealTried = false;           // npm 自愈补装每进程只尝试一次

// 🐚 PTY 实现选择器 (musl/glibc 双 libc 预编译降级链):
// 背景: @lydell/node-pty 的 linux 预编译二进制为 glibc 链接 (libc.so.6/libstdc++.so.6),
// 在 Alpine/musl 上 require 成功 (musl dlopen 容忍未解析符号) 但首次 pty.spawn 即触发
// 未解析 NAPI 符号 → SIGSEGV (exit 139), 整个 agent 进程死亡 (ACLCloud Alpine 节点实测,
// 面板表现为容器 "Process exited with code 139")。
// musl 下可用的免编译实现为 @qwqo/node-pty (上游 microsoft/node-pty v1.1.0, NAPI 8,
// musl/glibc 分包预编译, 纯 npm install 零编译器)。已知缺口: 其二进制包声明 engines
// >=22.14, Node 20 上 npm 会把 optionalDependencies 里的 libc 二进制包静默跳过
// (--libc=musl 亦无效), 需点名补装 → 由 healPtyBinary() 自动完成。
// 策略: 候选顺序按 libc 判定 (musl → @qwqo 优先, glibc/未知 → @lydell 优先), 每个候选
// 先在子进程里做真实 spawn 探测 (探测崩溃只死子进程, agent 进程安全), 全部候选失败则
// terminal 路由优雅拒绝 (close 1011 + 明确原因) —— agent 绝不因终端基础设施死亡。
const PTY_QWQO_VERSION = '1.1.2';
// terminal 不可用时的 WS close reason (1011): 带错误码便于日志检索与用户报障归类 (真实 reason 全文走
// ERROR 日志); close reason 上限 123 字节, 超长会让 ws 库抛异常导致 1011 帧发不出去, 故只放短码不放全文。
// PTY 实现缺失本身不再导致拒绝 (会话回落管道模式), 只有连 shell 都没有时才以 SHELL_CLOSE_REASON 拒绝
const PTY_CLOSE_REASON = 'terminal unavailable: pty probe failed [pty_unavailable]';
const SHELL_CLOSE_REASON = 'terminal unavailable: no usable shell [shell_unavailable]';
const SPAWN_CLOSE_REASON = 'terminal unavailable: shell spawn failed [shell_spawn_failed]';
const BOOTSTRAP_CLOSE_REASON = 'terminal unavailable: environment bootstrap pending [shell_pending]';
let _terminalPipeNoticeLogged = false;   // 管道模式降级的真实原因每进程只记一次

function detectLinuxLibc() {
    // 'musl' | 'glibc' | null (非 linux 或无法判定)。判定逻辑对齐 @qwqo loader:
    // glibc 运行时报 glibcVersionRuntime; musl 从共享对象列表匹配 ld-musl/libc.musl。
    if (process.platform !== 'linux') return null;
    try {
        const report = process.report.getReport();
        if (report.header && report.header.glibcVersionRuntime) return 'glibc';
        if ((report.sharedObjects || []).some((f) => /(?:ld-musl|libc\.musl)/.test(String(f)))) return 'musl';
    } catch (e) { /* report 不可用按未知处理 */ }
    return null;
}

function isBunRuntime() {
    // Bun 全局仅 Bun 运行时定义; 全文件对 Bun 的判定统一走这里
    return typeof Bun !== 'undefined';
}

function ptyCandidateOrder(libcOverride, runtimeOverride) {
    // 候选顺序 (libcOverride / runtimeOverride 仅供单测注入):
    //   node: 按 libc 判定 (musl → @qwqo 优先, glibc/未知 → @lydell 优先, 维持现状);
    //   bun:  bun-pty 居首 (Bun 原生实现), 其后沿用 node 候选 —— 打包器常把 bun-pty 的 TS 源码与
    //         rust 原生库一起丢掉, 此时 node-pty (N-API, Bun 可加载) 仍是可用退路 (Prisma Compute 实测)。
    //         此前 Bun 下是加载期直接 require('bun-pty') 了事, 失败即终端全灭
    const runtime = runtimeOverride !== undefined ? runtimeOverride : (isBunRuntime() ? 'bun' : 'node');
    const libc = libcOverride !== undefined ? libcOverride : detectLinuxLibc();
    const nodeOrder = libc === 'musl'
        ? ['@qwqo/node-pty', '@lydell/node-pty']
        : ['@lydell/node-pty', '@qwqo/node-pty'];   // glibc / 未知: 维持现状优先
    return runtime === 'bun' ? ['bun-pty', ...nodeOrder] : nodeOrder;
}

// 子进程探测脚本: 加载候选模块并真实 spawn 一个立即退出的进程。
// 探测崩溃 (如 musl 上 glibc 二进制的 SIGSEGV) 只死子进程, agent 进程安全。
// 探测命令不依赖 /bin/sh (distroless 类平台的 /bin 为空, 而 PTY 内核能力照常可用): 缺省用运行时自身
// (execPath -e "process.exit(0)"), 父进程也可经 KISAMA_PTY_PROBE_CMD 下发 [file, ...args] (JSON)
const PTY_PROBE_SCRIPT = [
    'const pty = require(process.env.KISAMA_PTY_PROBE_PATH);',
    'const cmd = process.env.KISAMA_PTY_PROBE_CMD ? JSON.parse(process.env.KISAMA_PTY_PROBE_CMD) : [process.execPath, "-e", "process.exit(0)"];',
    'const p = pty.spawn(cmd[0], cmd.slice(1), { name: "xterm", cols: 80, rows: 24, cwd: process.env.KISAMA_PTY_PROBE_CWD || process.cwd(), env: process.env });',
    'p.onData(function () {});',
    'p.onExit(function () { process.exit(0); });',
    'setTimeout(function () { process.exit(3); }, 8000);',
].join('\n');

function probePtyModule(moduleName, resolver) {
    // 在子进程中对候选模块做真实 spawn 探测 → {ok, detail}。resolver 仅供选择器注入 (自举目录里的依赖树)
    return new Promise((resolve) => {
        let resolved;
        try {
            resolved = (resolver || require.resolve.bind(require))(moduleName);
        } catch (e) {
            resolve({ ok: false, detail: `模块不存在: ${String(e.message).split('\n')[0]}` });
            return;
        }
        let probeCwd;
        try { probeCwd = fs.realpathSync(os.tmpdir()); } catch (e) { probeCwd = process.cwd(); }
        const child = spawn(process.execPath, ['-e', PTY_PROBE_SCRIPT], {
            cwd: probeCwd,
            env: { ...process.env, KISAMA_PTY_PROBE_PATH: resolved, KISAMA_PTY_PROBE_CWD: probeCwd },
            stdio: ['ignore', 'ignore', 'pipe'],
        });
        let stderr = '';
        if (child.stderr) child.stderr.on('data', (d) => {
            stderr += String(d);
            if (stderr.length > 2000) stderr = stderr.slice(-2000);
        });
        let settled = false;
        const done = (ok, detail) => { if (!settled) { settled = true; resolve({ ok, detail }); } };
        const timer = setTimeout(() => { try { child.kill(); } catch (e) {} done(false, '探测超时'); }, 15000);
        child.on('error', (e) => { clearTimeout(timer); done(false, `子进程启动失败: ${e.message}`); });
        child.on('exit', (code, signal) => {
            clearTimeout(timer);
            if (code === 0) done(true, 'ok');
            else done(false, `exit=${code} signal=${signal}${stderr ? ' :: ' + stderr.trim().split('\n').pop() : ''}`);
        });
    });
}

function _ptyAgentDir() {
    // agent 脚本所在目录 (部署形态 /app 下 package.json 与 node_modules 同层)
    return (process.argv[1] && path.dirname(path.resolve(process.argv[1]))) || process.cwd();
}

function healPtyBinary(log) {
    // npm 自愈补装: @qwqo 的 libc 二进制包被 npm 静默跳过时 (engines 门槛, Node 20 实测),
    // 按当前平台点名安装对应二进制包 (--no-save 不改 package.json, 分发物不变)。
    // 必须在首次 require('@qwqo/node-pty') 之前完成 —— @qwqo 为 ESM, 评估失败的模块会被
    // ESM 缓存永久记账, 同进程内"先 require 失败再补装重试"永远拿到缓存错误。
    if (_ptyHealTried) return Promise.resolve(false);
    _ptyHealTried = true;
    const libc = detectLinuxLibc();
    if (libc !== 'musl' && libc !== 'glibc') return Promise.resolve(false);
    const pkgName = `@qwqo/node-pty-linux-${process.arch}-${libc}`;
    const spec = `${pkgName}@${PTY_QWQO_VERSION}`;
    const cwd = _ptyAgentDir();
    if (!fs.existsSync(path.join(cwd, 'package.json'))) {
        log(`npm 自愈跳过: ${cwd} 无 package.json`);
        return Promise.resolve(false);
    }
    // pnpm 部署 (pnpm-lock.yaml): 平台包通常已由 pnpm 装入虚拟 store (预检以主包为锚点已可见),
    // 在 pnpm 目录跑 npm install 会长时间阻塞 (npm 孙进程持有管道, exec 不触发 close, 实测 90s 超时)
    // 且可能与 pnpm 布局互相破坏 → 直接跳过, 平台包缺失时交给 require + 子进程探测给结论
    if (fs.existsSync(path.join(cwd, 'pnpm-lock.yaml'))) {
        log(`npm 自愈跳过: 检测到 pnpm-lock.yaml (pnpm 部署, npm install 会阻塞), 平台包缺失时可手动: pnpm add ${spec}`);
        return Promise.resolve(false);
    }
    // 一次性安装 主包+二进制包 两个 spec: --no-save 会把 package.json 未声明的既有包 prune 掉,
    // 主包与二进制包一起点名则双双落位 (生产 package.json 已声明主包时为幂等重装, 零副作用)
    const mainSpec = `@qwqo/node-pty@${PTY_QWQO_VERSION}`;
    // 快速失败参数: registry 不可达时 npm 缺省重试会拖满 exec 超时, 压到 ~30s 内出结论。
    // mintimeout 必须与 maxtimeout 成对给出 (npm >=10.9 缺省 mintimeout=10000 > maxtimeout=5000
    // 会直接报 "minTimeout is greater than maxTimeout" 退出); --no-package-lock 不在部署目录写锁文件
    const npmFlags = '--no-save --no-audit --no-fund --no-package-lock ' +
        '--fetch-retries=1 --fetch-retry-mintimeout=2000 --fetch-retry-maxtimeout=5000 --fetch-timeout=20000';
    log(`尝试 npm 自愈补装: npm install ${mainSpec} ${spec} --no-save (cwd=${cwd})`);
    return new Promise((resolve) => {
        // 经 Shell 解析启动 (系统无 shell 时 npm 本就无从执行: 解析后没有 shell 即跳过)
        Shell.ensure().then((found) => {
            const argv = found ? Shell.commandArgv(`npm install ${mainSpec} ${spec} ${npmFlags}`) : null;
            if (!argv) {
                log('npm 自愈跳过: 无可用 shell');
                resolve(false);
                return;
            }
            const child = spawn(argv[0], argv.slice(1), { cwd, stdio: ['ignore', 'ignore', 'pipe'] });
            let stderr = '';
            if (child.stderr) child.stderr.on('data', (d) => { stderr += String(d); if (stderr.length > 2000) stderr = stderr.slice(-2000); });
            let settled = false;
            const done = (ok) => { if (!settled) { settled = true; clearTimeout(timer); resolve(ok); } };
            const timer = setTimeout(() => { try { child.kill(); } catch (e) {} log('npm 自愈超时终止'); done(false); }, 45000);
            child.on('error', (e) => { log(`npm 自愈失败: ${e.message}`); done(false); });
            child.on('exit', (code) => {
                if (code === 0) { log(`npm 自愈完成: ${mainSpec} + ${spec}`); done(true); return; }
                log(`npm 自愈失败: exit=${code}${stderr ? ' :: ' + stderr.trim().split('\n').pop() : ''}`);
                done(false);
            });
        }, () => resolve(false));
    });
}

function qwqoPlatformBinaryPath(mainPkgPath, libc, arch) {
    // @qwqo 平台二进制包路径: 以主包 package.json 的解析结果为锚点 (require.resolve,
    // 只解析不评估模块, 不触发 ESM 缓存)。npm 扁平布局与 pnpm 虚拟 store 布局下平台包
    // 都与主包 node-pty 同级 —— pnpm 只把直接依赖软链到顶层 node_modules, 平台包只存在
    // 于 .pnpm store 内与主包同层; 因此不能从 agent 根目录拼绝对路径 (pnpm 下必然误判
    // 缺失, 触发无谓自愈)。
    return path.join(path.dirname(mainPkgPath), '..', `node-pty-linux-${arch}-${libc}`, 'package.json');
}

// ---- PTY 依赖自举 (打包器部署: 候选全部"未安装") ----
// Prisma Compute 一类打包器只带走 JS 入口、丢掉全部原生 PTY 包 (bun-pty 的 rust 库、node-pty 的平台二进制包),
// 候选一律 no_module。运行时自带包管理器时 (Bun: execPath add; Node: execPath + npm-cli.js), 把候选包装到
// <DATA>/pty-deps 后重试一轮选择。不需要 shell、不改部署目录; KISAMA_PTY_DEPS=off 关闭; 每进程只试一次,
// 失败或超时都只是维持"无 PTY" (终端回落管道模式)。它是 healPtyBinary (部署目录内补平台包) 向"包根本不在"的延伸
const PTY_DEP_SPECS = { '@lydell/node-pty': '^1.1.0', '@qwqo/node-pty': '1.1.2', 'bun-pty': '^0.4.8' };
const PTY_DEPS_TIMEOUT_MS = 180 * 1000;
let _ptyDepsTried = false;
let _ptyDepsState = 'idle';     // idle | installed | failed | disabled | skipped (caps 上报)
let _ptyDepsDir = null;

// agent 侧的数据目录候选 (协议目录 → 任务库所在目录 → 缓存目录 → 系统临时目录), PTY 依赖与 rootfs 自举共用
function agentDataDirs(env = process.env) {
    const bases = [];
    if (env.KISAMA_MANAGED) bases.push(env.KISAMA_MANAGED);
    if (TaskStore.state.enabled && TaskStore.state.path) bases.push(path.dirname(TaskStore.state.path));
    if (env.XDG_CACHE_HOME) bases.push(env.XDG_CACHE_HOME);
    if (env.HOME) bases.push(path.join(env.HOME, '.cache'));
    try { bases.push(os.tmpdir()); } catch (e) { /* 无临时目录 */ }
    return bases.filter((b, i) => b && bases.indexOf(b) === i);
}

// 候选包的安装规格: 版本以部署目录 package.json 的声明为准 (与该部署一并验证过的组合), 读不到时用内置值
function ptyDepSpecs(candidates) {
    let declared = null;
    try {
        declared = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8')).dependencies || null;
    } catch (e) { declared = null; }
    const specs = [];
    for (const name of candidates) {
        const range = (declared && declared[name]) || PTY_DEP_SPECS[name];
        if (range) specs.push(name + '@' + range);
    }
    return specs;
}

// 运行时自带的包管理器 (不依赖 shell): Bun → execPath add; Node → execPath + npm-cli.js (常见安装布局)。
// 找不到返回 null —— 不去 PATH 上猜 npm 命令
function ptyPackageManager() {
    if (isBunRuntime()) return { kind: 'bun', file: process.execPath, args: ['add'] };
    const exeDir = path.dirname(process.execPath);
    // 官方发行版 (Windows / unix): <node 目录>/node_modules/npm; 发行版软件包: ../lib|lib64|share/nodejs/node_modules;
    // 最后按 npm 启动器的符号链接真实路径定位 (Debian: /usr/bin/npm → /usr/share/nodejs/npm/bin/npm-cli.js)
    const cli = [
        path.join(exeDir, 'node_modules', 'npm', 'bin', 'npm-cli.js'),
        path.join(exeDir, '..', 'lib', 'node_modules', 'npm', 'bin', 'npm-cli.js'),
        path.join(exeDir, '..', 'lib64', 'node_modules', 'npm', 'bin', 'npm-cli.js'),
        path.join(exeDir, '..', 'share', 'node_modules', 'npm', 'bin', 'npm-cli.js'),
        path.join(exeDir, '..', 'share', 'nodejs', 'npm', 'bin', 'npm-cli.js'),
    ].map((p) => path.resolve(p)).find((p) => fs.existsSync(p));
    if (cli) return { kind: 'npm', file: process.execPath, args: [cli, 'install'] };
    try {
        const launcher = fs.realpathSync(path.join(exeDir, process.platform === 'win32' ? 'npm.cmd' : 'npm'));
        if (/npm-cli.js$/.test(launcher)) return { kind: 'npm', file: process.execPath, args: [launcher, 'install'] };
    } catch (e) { /* 同目录没有 npm 启动器 */ }
    return null;
}

// 自举 (每进程一次)。成功返回安装目录, 否则 null。deps 仅供单测注入: { candidates, env, packageManager, run, io }
async function ensurePtyDeps(log, deps = {}) {
    if (_ptyDepsTried) return _ptyDepsState === 'installed' ? _ptyDepsDir : null;
    _ptyDepsTried = true;
    if (String((deps.env || process.env).KISAMA_PTY_DEPS || '').trim().toLowerCase() === 'off') {
        _ptyDepsState = 'disabled';
        log('PTY 依赖自举: KISAMA_PTY_DEPS=off, 跳过');
        return null;
    }
    const specs = ptyDepSpecs(deps.candidates || ptyCandidateOrder());
    const pm = deps.packageManager ? deps.packageManager() : ptyPackageManager();
    if (!specs.length || !pm) {
        _ptyDepsState = 'skipped';
        log('PTY 依赖自举跳过: 运行时未自带包管理器 (Bun add / npm-cli.js); 可手动安装 ' + specs.join(' '));
        return null;
    }
    // 目标目录: 可建、可写、属于当前用户 (同 rootfs 自举的口径)
    let dir = null;
    const rejected = [];
    for (const base of agentDataDirs(deps.env)) {
        const cand = path.join(base, 'pty-deps');
        const why = RootfsBootstrap.prepareDir(cand);
        if (!why) { dir = cand; break; }
        rejected.push(cand + ' (' + why + ')');
    }
    if (!dir) {
        _ptyDepsState = 'skipped';
        log('PTY 依赖自举跳过: 没有可写目录 (' + rejected.join('; ') + ')');
        return null;
    }
    const io = deps.io || fs;
    const pkg = path.join(dir, 'package.json');
    if (!io.existsSync(pkg)) io.writeFileSync(pkg, JSON.stringify({ name: 'kisama-pty-deps', private: true }, null, 2) + '\n');
    // 包管理器的缓存目录缺省在 $HOME 下 (受限平台的 $HOME 常不可写) → 指到安装目录内
    const env = { ...(deps.env || process.env), npm_config_cache: path.join(dir, '.cache'), BUN_INSTALL_CACHE_DIR: path.join(dir, '.cache') };
    // --ignore-scripts: 不执行包的生命周期脚本 (preinstall / install / postinstall)。候选 PTY 包的原生二进制都随
    // optional 平台包预编译分发, 不靠 install 脚本构建; 万一某包确需构建脚本, 结果只是"装完仍加载失败 → 终端回落
    // 管道模式", 方向是安全的。与 Alpine 自举"校验后才执行"的口径对齐 —— 版本范围 (^x.y.z) 解析到的不是钉死版本,
    // 这里不应在 agent 进程的权限下运行第三方安装期代码
    const argv = pm.kind === 'bun'
        ? [...pm.args, '--ignore-scripts', ...specs]
        : [...pm.args, '--no-audit', '--no-fund', '--no-package-lock', '--omit=dev', '--ignore-scripts', ...specs];
    log('PTY 依赖自举: ' + pm.file + ' ' + argv.join(' ') + ' (cwd=' + dir + ')');
    const run = deps.run || ((file, args, opts) => new Promise((resolve) => {
        let child;
        try {
            child = spawn(file, args, { cwd: opts.cwd, env: opts.env, stdio: ['ignore', 'pipe', 'pipe'] });
        } catch (e) { resolve({ ok: false, detail: e.code || e.message }); return; }
        let tail = '';
        const grab = (d) => { tail = (tail + String(d)).slice(-1500); };
        child.stdout.on('data', grab);
        child.stderr.on('data', grab);
        const timer = setTimeout(() => { try { child.kill('SIGKILL'); } catch (e) { /* 已退出 */ } }, PTY_DEPS_TIMEOUT_MS);
        child.on('error', (e) => { clearTimeout(timer); resolve({ ok: false, detail: e.code || e.message }); });
        child.on('close', (code) => {
            clearTimeout(timer);
            resolve(code === 0 ? { ok: true } : { ok: false, detail: 'exit=' + code + ' ' + (tail.trim().split('\n').pop() || '') });
        });
    }));
    const r = await run(pm.file, argv, { cwd: dir, env });
    if (!r.ok) {
        _ptyDepsState = 'failed';
        log('PTY 依赖自举未成功: ' + r.detail);
        return null;
    }
    _ptyDepsState = 'installed';
    _ptyDepsDir = dir;
    log('PTY 依赖自举完成: ' + dir);
    return dir;
}

// 候选加载失败的归类: "依赖不完整" = 主包 / 平台二进制包 / 原生件不在, 或加载期解析失败 —— 重新完整安装该包就能
// 解决, 是 PTY 依赖自举的适用对象。打包器部署的典型形态正是如此: JS 主包被带走了, optional 平台包与 .node / rust
// 原生件被丢弃 (Prisma Compute 实测: bun-pty 报 ERR_MODULE_NOT_FOUND './terminal', @lydell 报找不到二进制包,
// @qwqo 报 ERR_PTY_MISSING_PACKAGE)。加载成功但探测崩溃 (如 musl 上的 SIGSEGV) 不属于此类, 自举解决不了
function ptyLoadFailureIsIncomplete(e) {
    const code = String((e && e.code) || '');
    // 模块解析类错误码: 主包 / 被引用的文件 / 平台包找不到
    if (code === 'MODULE_NOT_FOUND' || code === 'ERR_MODULE_NOT_FOUND' || code === 'ERR_PTY_MISSING_PACKAGE') return true;
    // 没有错误码、只在消息里说明的形态 (各 PTY 包的 loader 自行抛出)。只认"找不到": 原生库存在但加载/解析失败
    // (Error relocating … symbol not found、dlopen 失败、Module did not self-register) 说明文件在、只是与当前
    // 环境不兼容 (如 musl 上的 glibc 二进制), 重装同一个包解决不了 —— 不算
    if (code) return false;
    const msg = String((e && e.message) || '').slice(0, 400);
    return /could not find the (binary|platform) package|missing @[\w-]+\/[\w.-]*-(linux|darwin|win32)[\w.-]*@|Cannot find (module|package|native module|native binding)/i.test(msg);
}

// 一轮候选尝试 (给定依赖树的加载 / 解析方式)。返回 { result, allIncomplete }: allIncomplete = 候选全部因
// "依赖不完整"而不可用 (没有任何一个候选加载成功过)
async function ptyTryCandidates(log, ctx) {
    const incomplete = [];
    for (const name of ctx.candidates) {
        if (ctx.heal && name.startsWith('@qwqo/')) {
            // 预检: libc 二进制包在主包解析位置不可见 → best-effort 补装 (ESM 失败缓存不可
            // 重试, 见 healPtyBinary)。自愈失败不跳过候选 —— require + 子进程探测才是唯一
            // 权威判据 (@qwqo loader 对真缺失会给出 ERR_PTY_MISSING_PACKAGE 等明确错误码)
            const libc = ctx.libcOf();
            if (libc) {
                let qbin = null;
                try {
                    qbin = qwqoPlatformBinaryPath(ctx.resolveQwqoMain(), libc, process.arch);
                } catch (e) {
                    qbin = null;   // 主包不可解析: 交给后面的 require 报错
                }
                if (qbin && !fs.existsSync(qbin)) {
                    log('@qwqo 缺少 ' + libc + ' 二进制包 (npm engines 门槛静默跳过), 预检自愈补装');
                    const healed = await ctx.healPty(log);
                    log(healed
                        ? 'pty 候选 ' + name + ' 预检自愈完成, 继续加载与探测'
                        : 'pty 候选 ' + name + ' 预检自愈未完成, 继续尝试加载与探测');
                }
            }
        }
        let mod = null;
        try {
            mod = ctx.loadModule(name);
        } catch (e) {
            const code = e && e.code;
            if (ptyLoadFailureIsIncomplete(e)) incomplete.push(name);
            log('pty 候选 ' + name + ' 加载失败: ' + (code ? code + ' ' : '') + String(e && e.message).split('\n')[0]);
            continue;
        }
        const probe = await ctx.probeModule(name, ctx.resolveModule);
        if (probe.ok) {
            log('pty 实现选定: ' + name + ' (libc=' + (detectLinuxLibc() || 'unknown') + ')');
            return { result: { name, mod }, allIncomplete: false };
        }
        log('pty 候选 ' + name + ' 探测失败: ' + probe.detail);
    }
    // 有候选加载成功过 (只是探测失败) → 不是"依赖不完整"能解决的问题
    return { result: null, allIncomplete: ctx.candidates.length > 0 && incomplete.length === ctx.candidates.length };
}

async function selectPtyImplementation(log, deps) {
    // linux/node: 按候选顺序 (预检/自愈 → require → 子进程探测), 返回首个可用实现。
    // 两轮: 第一轮在 agent 自己的依赖树里找; 候选全部因"依赖不完整"不可用 (打包器部署) 时自举到
    // <DATA>/pty-deps, 用那里的依赖树再跑一轮 (探测子进程拿绝对路径, 同样找得到)。
    // deps 仅供单测注入: { candidates, detectLinuxLibc, resolveQwqoMain, healPtyBinary, probePtyModule,
    // loadModule, resolveModule, bootstrapDeps }。注入了加载器 / 探测器的调用不会触发真实自举
    const d = deps || {};
    const candidates = d.candidates || ptyCandidateOrder();
    const libcOf = d.detectLinuxLibc || detectLinuxLibc;
    const first = await ptyTryCandidates(log, {
        candidates, libcOf,
        heal: true,
        healPty: d.healPtyBinary || healPtyBinary,
        probeModule: d.probePtyModule || probePtyModule,
        loadModule: d.loadModule || ((n) => require(n)),
        resolveModule: d.resolveModule || ((n) => require.resolve(n)),
        resolveQwqoMain: d.resolveQwqoMain || (() => require.resolve('@qwqo/node-pty/package.json')),
    });
    if (first.result) return first.result;
    if (!first.allIncomplete) return null;
    const bootstrap = d.bootstrapDeps !== undefined ? d.bootstrapDeps
        : ((d.loadModule || d.probePtyModule) ? null : ensurePtyDeps);
    if (!bootstrap) return null;
    const dir = await bootstrap(log, { candidates });
    if (!dir) return null;
    let req;
    try { req = Module.createRequire(path.join(dir, 'package.json')); } catch (e) {
        log('PTY 依赖自举: 无法为 ' + dir + ' 建立模块解析上下文: ' + e.message);
        return null;
    }
    log('PTY 候选在部署目录内均未安装, 改用自举目录里的依赖树重试: ' + dir);
    const second = await ptyTryCandidates(log, {
        candidates, libcOf,
        heal: false,                    // 自举装的是完整包, 没有"缺平台包"的中间态
        healPty: async () => false,
        probeModule: d.probePtyModule || probePtyModule,
        loadModule: (n) => req(n),
        resolveModule: (n) => req.resolve(n),
        resolveQwqoMain: () => req.resolve('@qwqo/node-pty/package.json'),
    });
    return second.result;
}

function ensurePty() {
    // linux (node / bun) 与 bun (任意平台) 专用: 就绪 pty 全局变量; 成败都在进程内缓存, 不重复选择
    if (pty || ptyUnavailableReason) return Promise.resolve(pty);
    if (!_ptySelectPromise) {
        _ptySelectPromise = selectPtyImplementation((m) => {
            try { Logger.info(`[PTY] ${m}`); } catch (e) { console.log('[PTY] ' + m); }
        }).then((r) => {
            if (r) {
                pty = r.mod;
                ptyImplName = r.name;
            } else {
                ptyUnavailableReason =
                    '所有 pty 实现均不可用 (子进程探测失败)。' +
                    `可手动执行: npm install @qwqo/node-pty-linux-${process.arch}-${detectLinuxLibc() || 'x64'}@${PTY_QWQO_VERSION} --no-save` +
                    '；手动补装后需重启 agent 进程 (ESM 评估失败在进程内永久缓存, 同进程重试无效)' +
                    ' (musl 环境需 node >= 20.19 支持 require(esm)); @lydell 预编译二进制不兼容 musl';
                // 真实原因到此才完整: 以 ERROR 级记录一次 (默认日志级别下可见), 会话拒绝时不再重复刷屏
                Logger.error(`[PTY] 终端 PTY 实现不可用, 终端将回落管道模式: ${ptyUnavailableReason}`);
            }
            return pty;
        });
    }
    return _ptySelectPromise;
}

if (process.platform === 'linux' || isBunRuntime()) {
    // 延迟到 ensurePty(): 走候选降级链 + 子进程探测 + npm 自愈, 不在加载期决定生死
} else {
    // Windows/macOS + node: 维持 @lydell 直载 (win32 ConPTY 失败时会话内有 PipeTerminalShim 回退)
    try {
        pty = require('@lydell/node-pty');
        ptyImplName = '@lydell/node-pty';
    } catch (e) {
        ptyUnavailableReason = '核心终端依赖 (pty) 加载失败: ' + e.message + ' (npm install @lydell/node-pty)';
    }
}

// ==================== 日志工具 ====================
// 各级别接受任意多个参数: 字符串原样拼接, 其余 (尤其是 Error) 经 util.inspect 展开 —— 此前每个
// 级别只取第一个参数, `Logger.error('Fatal error in main():', err)` 这类调用会把错误对象整个丢掉,
// 日志里只剩一句标题。调用方习惯传入的尾随数字 (历史缩进提示) 不参与输出。
function __logFormat(args) {
    const parts = [];
    for (const a of args) {
        if (typeof a === 'number') continue;
        parts.push(typeof a === 'string' ? a : util.inspect(a, { depth: 4, breakLength: 160 }));
    }
    return parts.join(' ');
}
const Logger = {
    // 定义日志等级枚举
    LEVELS: { DEBUG: 0, INFO: 1, WARN: 2, ERROR: 3 },

    // 动态获取当前配置的日志等级（做个容错，防止 Config 尚未加载时报错，默认兜底为 2）
    get currentLevel() {
        return (typeof Config !== 'undefined' && Config.LOG_LEVEL !== undefined) 
            ? Config.LOG_LEVEL 
            : 2; 
    },

    // 级别 0: 灰色字体
    debug: (...args) => {
        if (Logger.currentLevel <= Logger.LEVELS.DEBUG) {
            console.log(`\x1b[90m[DEBUG]\x1b[0m ${__logFormat(args)}`);
        }
    },
    
    // 级别 1: 青色字体
    info: (...args) => {
        if (Logger.currentLevel <= Logger.LEVELS.INFO) {
            console.log(`\x1b[36m[INFO]\x1b[0m ${__logFormat(args)}`);
        }
    },
    
    // 级别 2: 黄色字体
    warn: (...args) => {
        if (Logger.currentLevel <= Logger.LEVELS.WARN) {
            console.log(`\x1b[33m[WARN]\x1b[0m ${__logFormat(args)}`);
        }
    },
    
    // 级别 3: 红色字体
    error: (...args) => {
        if (Logger.currentLevel <= Logger.LEVELS.ERROR) {
            console.log(`\x1b[31m[ERROR]\x1b[0m ${__logFormat(args)}`);
        }
    },

    // 无条件输出到 stderr, 不受 LOG_LEVEL 约束: 只用于"进程即将非零退出"的致命错误。走 writeSync ——
    // POSIX 下 stderr 是管道时 process.stderr.write 是异步的, 紧跟 process.exit 会把最后几行截掉
    fatal: (...args) => {
        const line = `\x1b[31m[FATAL]\x1b[0m ${__logFormat(args)}\n`;
        try { fs.writeSync(2, line); } catch (e) { try { process.stderr.write(line); } catch (e2) { /* 输出失败不掩盖原始错误 */ } }
    }
};

// 仅选择真实存在的目录作为终端工作目录，避免 HOME 等环境变量指向不存在路径时 chdir 失败 (如 Git Bash 下的 /home/kis)
function resolveSafeCwd() {
    const candidates = [
        process.env.USERPROFILE,
        process.env.HOME,
        os.homedir(),
        process.cwd() // 兜底：保持当前目录
    ];
    for (const dir of candidates) {
        if (dir && fs.existsSync(dir) && fs.statSync(dir).isDirectory()) {
            return dir;
        }
    }
    return process.cwd();
}

// FILE_ROOT 校验: 候选目录必须真实存在，全部无效时降级到当前工作目录 (不自动创建，避免文件接口逐请求报错)
function resolveSafeFileRoot() {
    let homedir = null;
    try { homedir = os.homedir(); } catch (e) { /* 极端剥离环境下可能无法确定主目录 */ }
    const candidates = [process.env.FILE_ROOT, homedir];
    for (const dir of candidates) {
        if (dir && fs.existsSync(dir) && fs.statSync(dir).isDirectory()) {
            return dir;
        }
        if (dir) console.log(`\x1b[33m[WARN]\x1b[0m FILE_ROOT 候选目录不存在, 已跳过: ${dir}`);
    }
    console.log(`\x1b[33m[WARN]\x1b[0m FILE_ROOT 全部候选无效, 降级到当前工作目录: ${process.cwd()}`);
    return process.cwd();
}

// ==================== Shell 解析 (exec / 终端 / PTY 探测 / 自愈共用) ====================
// 约定: 本文件任何位置不得再写死 "/bin/sh" —— distroless 类平台 (如 Prisma Compute) 的 /bin 与 /usr/bin
// 是空的, 写死的路径要到 spawn 时才以 ENOENT 失败。统一从这里取 shell 规格:
//   { file, prefixArgs }  启动命令前缀: exec → [file, ...prefixArgs, '-c', cmd]; 终端 → [file, ...prefixArgs]
//   source  'exec_shell' (EXEC_SHELL 显式指定) | 'path' (系统自带) | 'rootfs' (RootfsBootstrap 自举) | 'none'
//   reason  source === 'none' 时的原因码 (caps 上报用)
// EXEC_SHELL 语义 (js): 未设置 / true / 1 / on → shell 模式 + 自动解析; false / 0 / off → 直接 argv 执行
// (对齐 py 的 shell=False; 此前 js 侧该配置声明后从未被读取); 其余取值视为显式程序, 可带参数
// (如 "/data/bin/busybox sh")。exec 维持 /bin/sh 优先, 终端维持 bash → zsh → ash → $SHELL → sh 的既有偏好。

// 简单 POSIX 风格切分 (单双引号与反斜杠转义), 供 EXEC_SHELL 取值与直接执行模式使用
function splitArgv(str) {
    const out = [];
    let cur = '';
    let has = false;
    let quote = null;
    for (let i = 0; i < str.length; i++) {
        const c = str[i];
        if (quote) {
            if (c === quote) { quote = null; continue; }
            if (c === '\\' && quote === '"' && i + 1 < str.length && '"\\$`'.includes(str[i + 1])) { cur += str[++i]; continue; }
            cur += c;
        } else if (c === "'" || c === '"') {
            quote = c;
            has = true;
        } else if (c === '\\' && i + 1 < str.length) {
            cur += str[++i];
            has = true;
        } else if (/\s/.test(c)) {
            if (has) { out.push(cur); cur = ''; has = false; }
        } else {
            cur += c;
            has = true;
        }
    }
    if (has) out.push(cur);
    return out;
}

function isExecutableFile(p) {
    try { if (!fs.statSync(p).isFile()) return false; } catch (e) { return false; }
    try { fs.accessSync(p, fs.constants.X_OK); return true; } catch (e) { return false; }
}

const Shell = {
    mode: null,          // 'shell' | 'direct' (EXEC_SHELL=false)
    explicit: null,      // EXEC_SHELL 显式指定: { file, prefixArgs }
    exec: null,          // exec 接口 / 任务 / 自愈用的 shell 规格
    terminal: null,      // 终端交互 shell 规格
    source: 'none',
    reason: null,
    _promise: null,      // 首次解析 (含可能的自举等待) 的 single-flight
    resolvedAt: null,     // 最近一次解析结论的时间; null = 尚无结论或正在解析 (冷却只对已有结论计时)

    // EXEC_SHELL 原始取值 → { mode, explicit? }
    parseSetting(raw) {
        const v = String(raw == null ? '' : raw).trim();
        if (!v || /^(true|1|on)$/i.test(v)) return { mode: 'shell' };
        if (/^(false|0|off)$/i.test(v)) return { mode: 'direct' };
        const argv = splitArgv(v);
        return { mode: 'shell', explicit: argv.length ? { file: argv[0], prefixArgs: argv.slice(1) } : null };
    },

    // 同步解析系统自带的 shell。deps 仅供单测注入: { env, isExecutable, platform }
    // 返回是否找到可用 shell; 结果写入 this.exec / this.terminal / this.source / this.reason
    resolveSync(deps = {}) {
        const env = deps.env || process.env;
        const isExecutable = deps.isExecutable || isExecutableFile;
        const platform = deps.platform || process.platform;
        const findOnPath = (name) => {
            for (const dir of String(env.PATH || '').split(path.delimiter)) {
                if (!dir) continue;
                const p = path.join(dir, name);
                if (isExecutable(p)) return p;
            }
            return null;
        };
        this.exec = null;
        this.terminal = null;
        this.source = 'none';
        this.reason = null;

        // 显式 EXEC_SHELL: 操作者指定即权威 —— 不存在时如实报错, 不回落自举 (避免静默换掉指定程序)
        if (this.explicit) {
            if (isExecutable(this.explicit.file)) {
                this.exec = this.explicit;
                this.terminal = this.explicit;
                this.source = 'exec_shell';
                return true;
            }
            this.reason = 'exec_shell_missing: ' + this.explicit.file;
            return false;
        }

        if (platform === 'win32') {
            // Windows: exec 分支仍走 exec() 的缺省 shell (ComSpec), 此处只为终端与 caps 记录。
            // 环境变量名两种大小写都认 (真实 process.env 在 Windows 上不区分大小写, 注入的普通对象区分)
            const comspec = env.ComSpec || env.COMSPEC || 'cmd.exe';
            const systemRoot = env.SystemRoot || 'C:\\Windows';
            const windowsShells = [
                path.join(systemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe'),
                comspec,
                path.join(systemRoot, 'System32', 'cmd.exe'),
            ];
            const term = windowsShells.find((sh) => sh && isExecutable(sh));
            this.exec = { file: comspec, prefixArgs: [] };
            this.terminal = { file: term || 'cmd.exe', prefixArgs: [] };
            this.source = 'path';
            return true;
        }

        const sh = ['/bin/sh', '/usr/bin/sh'].find(isExecutable) || findOnPath('sh');
        const advanced = ['/bin/bash', '/bin/zsh', '/bin/ash'].find(isExecutable);
        const envShell = env.SHELL && isExecutable(env.SHELL) ? env.SHELL : null;
        if (sh || advanced || envShell) {
            this.exec = { file: sh || advanced || envShell, prefixArgs: [] };
            this.terminal = { file: advanced || envShell || sh, prefixArgs: [] };
            this.source = 'path';
            return true;
        }
        this.reason = 'no_system_shell';
        return false;
    },

    // 自举成功后由 RootfsBootstrap 调用: 整个进程的 shell 换成 rootfs 里的 busybox sh
    applyRootfs(spec) {
        this.exec = spec;
        this.terminal = spec;
        this.source = 'rootfs';
        this.reason = null;
    },

    // 确保 shell 规格已就绪: 首次调用时解析; 系统无 shell 且允许自举时等待 RootfsBootstrap 的结论
    // (exec / 终端 / 探测到来时都先 await 这里)。deps 仅供单测注入
    ensure(deps = {}) {
        if (!this.mode) {
            const setting = this.parseSetting(deps.rawExecShell !== undefined ? deps.rawExecShell : process.env.EXEC_SHELL);
            this.mode = setting.mode;
            this.explicit = setting.explicit || null;
        }
        // 上次"无 shell"的结论已过冷却期 → 丢弃缓存, 重新解析 (给自举一次重试机会; 显式 EXEC_SHELL 与直接
        // 执行模式下系统 shell 本就可用/不需要, 不在此列)
        if (this._promise && this.resolvedAt !== null && this.source === 'none' && !this.explicit
            && Date.now() - this.resolvedAt > ROOTFS_RETRY_MS) {
            this._promise = null;
        }
        if (!this._promise) {
            this.resolvedAt = null;          // 标记进行中: 并发调用共用这一次, 不被冷却条件丢弃
            this._promise = this._run(deps).then((found) => {
                this.resolvedAt = Date.now();
                return found;
            }).catch((e) => {
                this.source = 'none';
                this.reason = 'shell_resolve_error: ' + (e && e.message);
                Logger.error('[Shell] 解析异常:', e);
                this.resolvedAt = Date.now();
                return false;
            });
        }
        return this._promise;
    },

    // 有上限地等待解析结论: 首次自举要下载解包, 可达分钟级, 不能让 exec / 终端无限期挂着。
    // 返回 true/false (已得出结论) 或 null (仍在自举, 调用方按"环境尚未就绪"提示)
    ensureBounded(ms = SHELL_WAIT_MS) {
        let timer = null;
        const wait = new Promise((resolve) => { timer = setTimeout(() => resolve(null), ms); });
        return Promise.race([this.ensure(), wait]).finally(() => clearTimeout(timer));
    },

    async _run(deps = {}) {
        const found = this.resolveSync(deps);
        if (found) return true;
        // 系统里没有任何 shell: 终端仍然需要一个 (EXEC_SHELL 直接执行模式只影响 exec) → 尝试从 Alpine
        // minirootfs 自举 (KISAMA_ROOTFS=off 时其内部直接跳过)。EXEC_SHELL 显式指定时不替换操作者的选择
        if (this.explicit) return false;
        const bootstrap = deps.bootstrap || ((opts) => RootfsBootstrap.ensure(opts));
        await bootstrap({});
        return !!this.terminal;
    },

    // exec 接口 / 任务 / 自愈的启动参数: 直接执行模式下把命令切成 argv
    commandArgv(cmd) {
        if (this.mode === 'direct') return splitArgv(cmd);
        if (!this.exec) return null;
        return [this.exec.file, ...this.exec.prefixArgs, '-c', cmd];
    },

    // 能力上报 (baseinfo.caps): 每次读取进程内状态, 零探测
    snapshot() {
        return {
            mode: this.mode === 'direct' ? 'direct' : 'shell',
            shell: this.terminal ? [this.terminal.file, ...this.terminal.prefixArgs].join(' ') : null,
            source: this.source,
            reason: this.reason,
        };
    },

    // 仅供单测: 清空解析结论, 供下一用例重新解析
    reset() {
        this.mode = null;
        this.explicit = null;
        this.exec = null;
        this.terminal = null;
        this.source = 'none';
        this.reason = null;
        this._promise = null;
        this.resolvedAt = null;
    },
};

// exec / 终端等待 shell 解析结论的上限 (ms)
const SHELL_WAIT_MS = 60 * 1000;

// ==================== 环境自举: Alpine minirootfs (distroless / 无 shell 平台) ====================
// 系统里找不到任何 shell 时 (distroless 类平台的 /bin 与 /usr/bin 全空), exec 与终端无从谈起。本节按需从
// Alpine 官方 CDN 下载 minirootfs 到本进程专属目录, 解包后经 musl loader 启动其中的 busybox, 为每个
// applet 生成包装脚本并前置到 PATH —— 之后 exec / 终端 / systeminformation 的子进程都能照常执行命令。
//   * 不内嵌任何二进制: 源码保持干净, 依赖互联网; KISAMA_ROOTFS=off 关闭, 也可填整包 URL 覆盖缺省源
//   * 完整性: 仅 HTTPS (证书校验保持运行时缺省, 不提供关闭开关) + 官方同名 .sha256 旁证文件,
//     KISAMA_ROOTFS_SHA256 可指定必须匹配的校验值
//   * musl 动态链接的二进制在 glibc 宿主上不能直接 exec (ELF 解释器 /lib/ld-musl-<arch>.so.1 不存在),
//     一律经 loader 启动; applet 包装是单行 shebang (busybox 按 argv[0] 的 basename 选 applet),
//     其余 ELF 二进制要带 --library-path, 用 "<loader> <sh 垫片>" 起一个 ash 再 exec (Debian 13 + uid 65532 实测)
//   * 扩环境: 终端 / exec 里直接 `apk add <包>` —— apk 包装器固定以自举的 rootfs 为根, 装进来的软件经
//     regen-wrappers 自动获得同名包装。没有 chroot: 程序读的是宿主的 /etc, 包内绝对路径 shebang 的脚本不可用
//   * 任何一步失败都只降级为"无 shell + 原因码", 绝不阻塞启动; 下载在后台进行, exec / 终端到来时等待其结论
const ROOTFS_VERSION = '3.22.8';          // Alpine v3.22 (LTS) 当前最新补丁版
const ROOTFS_BASE_URL = 'https://dl-cdn.alpinelinux.org/alpine/v3.22/releases';
const ROOTFS_MAX_BYTES = 64 * 1024 * 1024;
const ROOTFS_MAX_TAR_BYTES = 512 * 1024 * 1024;   // 解压输出上限
const ROOTFS_RETRY_MS = 5 * 60 * 1000;           // 自举失败后的重试冷却
const ROOTFS_TIMEOUT_MS = 180 * 1000;
const ROOTFS_MARKER = '.agent-rootfs.json';
const ROOTFS_MUSL_ARCH = { x64: 'x86_64', arm64: 'aarch64' };
// 宿主上常见的 CA 包路径 (Debian/Ubuntu、RHEL、Alpine、macOS …), 自举后 SSL_CERT_FILE 取第一个存在的
const ROOTFS_CA_BUNDLES = [
    '/etc/ssl/certs/ca-certificates.crt',
    '/etc/pki/tls/certs/ca-bundle.crt',
    '/etc/ssl/ca-bundle.pem',
    '/etc/pki/ca-trust/extracted/pem/tls-ca-bundle.pem',
    '/etc/ssl/cert.pem',
];

// 写进 ash 脚本的路径一律加单引号 (内部单引号按 POSIX 惯例拆分转义)
function shellQuote(s) {
    return "'" + String(s).replace(/'/g, "'\\''") + "'";
}

// HTTPS 取回内存 (大小上限 + 总超时, 跟随 ≤3 次跳转)。只允许 https: —— 不给明文源留口子
function httpsFetch(url, opts = {}) {
    const maxBytes = opts.maxBytes || ROOTFS_MAX_BYTES;
    const timeoutMs = opts.timeoutMs || ROOTFS_TIMEOUT_MS;
    const redirects = opts.redirects === undefined ? 3 : opts.redirects;
    return new Promise((resolve, reject) => {
        if (!/^https:\/\//i.test(url)) { reject(new Error('只允许 https 源: ' + url)); return; }
        let req;
        const finish = (err, data) => { clearTimeout(timer); err ? reject(err) : resolve(data); };
        const timer = setTimeout(() => { try { req.destroy(new Error('下载超时')); } catch (e) { /* 已结束 */ } }, timeoutMs);
        try { req = https.get(url, (res) => {
            const status = res.statusCode || 0;
            const location = res.headers.location;
            if ([301, 302, 303, 307, 308].includes(status) && location && redirects > 0) {
                res.resume();
                clearTimeout(timer);
                let next;
                try { next = new URL(location, url).toString(); } catch (e) { finish(new Error('非法跳转地址')); return; }
                httpsFetch(next, { maxBytes, timeoutMs, redirects: redirects - 1 }).then(resolve, reject);
                return;
            }
            if (status !== 200) { res.resume(); finish(new Error(`HTTP ${status}`)); return; }
            const chunks = [];
            let total = 0;
            res.on('data', (c) => {
                total += c.length;
                if (total > maxBytes) { try { req.destroy(new Error('响应超过大小上限')); } catch (e) { /* 已结束 */ } return; }
                chunks.push(c);
            });
            res.on('end', () => finish(null, Buffer.concat(chunks)));
            res.on('error', finish);
        }); } catch (e) { finish(e); return; }
        req.on('error', finish);
    });
}

// .sha256 旁证文件内容 ("<64位hex>  <文件名>") → 小写 hex; 无法解析返回 null
function parseSha256File(text) {
    const m = /^([0-9a-f]{64})/i.exec(String(text || '').trim());
    return m ? m[1].toLowerCase() : null;
}

// .tar.gz → tar: 带解压输出上限 (gzip 炸弹防线; 官方 minirootfs 解压后仅数 MiB)。已是裸 tar 则原样返回
function rootfsInflate(buf) {
    if (buf.length < 2 || buf[0] !== 0x1f || buf[1] !== 0x8b) return buf;
    return zlib.gunzipSync(buf, { maxOutputLength: ROOTFS_MAX_TAR_BYTES });
}

// 最小 tar 解包 (ustar / GNU 长文件名 / pax 头跳过): 只创建普通文件、目录与符号链接; 拒绝 .. 与绝对路径,
// 绝对链接目标重写为根内相对 (搬迁后的 rootfs 里 "bin/sh -> /bin/busybox" 这类绝对链接会指向宿主),
// 权限去掉 setuid/setgid/sticky 位。返回统计 { files, dirs, links, skipped }
function rootfsExtractTar(buf, dest, io) {
    const fsp = io || fs;
    const stats = { files: 0, dirs: 0, links: 0, skipped: 0 };
    // 相对路径是否指向 dest 之外
    const outside = (rel) => rel === '..' || rel.startsWith('..' + path.sep) || path.isAbsolute(rel);
    // 条目名 / 链接目标 → 目标绝对路径; 含 .. 或逃出 dest 时返回 null
    const targetOf = (name) => {
        const parts = [];
        for (const seg of String(name || '').replace(/\\/g, '/').split('/')) {
            if (!seg || seg === '.') continue;
            if (seg === '..') return null;
            parts.push(seg);
        }
        if (!parts.length) return null;
        const abs = path.join(dest, ...parts);
        return outside(path.relative(dest, abs)) ? null : abs;
    };
    const field = (h, start, len) => h.toString('utf8', start, start + len).replace(/\0[\s\S]*$/, '');
    let off = 0;
    let longName = null;
    let longLink = null;
    while (off + 512 <= buf.length) {
        const h = buf.subarray(off, off + 512);
        if (h.every((b) => b === 0)) break;   // 结尾全零块
        const size = parseInt(field(h, 124, 12).trim(), 8) || 0;
        const type = String.fromCharCode(h[156] || 48);
        const dataOff = off + 512;
        const padded = Math.ceil(size / 512) * 512;
        const data = () => buf.toString('utf8', dataOff, dataOff + size).replace(/\0[\s\S]*$/, '');
        if (type === 'L') { longName = data(); }
        else if (type === 'K') { longLink = data(); }
        else if (type !== 'x' && type !== 'g') {           // pax 头只跳过
            const prefix = field(h, 345, 155);
            const name = longName || (prefix ? prefix.replace(/\/$/, '') + '/' + field(h, 0, 100) : field(h, 0, 100));
            const linkname = longLink || field(h, 157, 100);
            const target = targetOf(name);
            if (!target) {
                // "./" 这类指根目录自身的目录条目无需创建 (解包目标就是它); 其余一律视为非法条目
                if (type !== '5') stats.skipped++;
            } else if (type === '5') {
                fsp.mkdirSync(target, { recursive: true });
                stats.dirs++;
            } else if (type === '2') {
                // 绝对目标重写为根内相对; 相对目标不得逃出 dest
                let lt = linkname;
                if (linkname.startsWith('/')) {
                    const abs = targetOf(linkname);
                    if (!abs) { stats.skipped++; lt = null; } else { lt = path.relative(path.dirname(target), abs); }
                } else if (lt) {
                    const resolved = path.resolve(path.dirname(target), lt);
                    if (outside(path.relative(dest, resolved))) { stats.skipped++; lt = null; }
                }
                if (lt) {
                    fsp.mkdirSync(path.dirname(target), { recursive: true });
                    try { fsp.unlinkSync(target); } catch (e) { /* 不存在 */ }
                    fsp.symlinkSync(lt, target);
                    stats.links++;
                }
        } else if (type === '0' || type === '\0' || type === '7') {
            fsp.mkdirSync(path.dirname(target), { recursive: true });
            const mode = parseInt(field(h, 100, 8).trim(), 8) || 0;
            fsp.writeFileSync(target, buf.subarray(dataOff, dataOff + size), { mode: (mode & 0o111) ? 0o755 : 0o644 });
            stats.files++;
        } else if (type === '1' && linkname) {
            // 硬链接: 目标必须是已解出的根内普通文件 → 以副本落地 (跨候选目录搬迁后硬链接关系不再有意义)
            const src = targetOf(linkname);
            if (!src || !fsp.existsSync(src)) {
                stats.skipped++;
            } else {
                fsp.mkdirSync(path.dirname(target), { recursive: true });
                fsp.copyFileSync(src, target);
                stats.files++;
            }
            } else {
                stats.skipped++;    // 设备节点 / 管道 / 其它特殊类型: 不创建 (非 root 也创建不了)
            }
            longName = null;
            longLink = null;
        }
        off = dataOff + padded;
    }
    return stats;
}

const RootfsBootstrap = {
    state: 'idle',        // idle | disabled | pending | ready | failed
    reason: null,         // 非 ready 时的原因码 (caps 上报)
    detail: null,         // 失败时的错误原文 (日志用)
    dir: null,            // 自举目录 (rootfs/、bin/、sh 垫片与 marker 所在)
    binDir: null,         // 包装脚本目录 (已前置到 PATH)
    shim: null,           // 通用 ELF 包装用的 sh 垫片
    applets: [],          // 已生成包装的 applet 名
    rootfs: null,
    loader: null,
    busybox: null,
    version: null,
    sha256: null,          // 实际落地的整包 sha256 (marker 同值)
    failedAt: null,        // 最近一次失败结论的时间; null = 尚无结论或正在进行 (冷却只对已有结论计时)
    _promise: null,

    enabled(env = process.env) { return String(env.KISAMA_ROOTFS || '').trim().toLowerCase() !== 'off'; },

    // 缺省源随架构推导; KISAMA_ROOTFS 填的是 https URL 时整包覆盖
    sourceUrl(env = process.env) {
        const custom = String(env.KISAMA_ROOTFS || '').trim();
        if (/^https:\/\//i.test(custom)) return { url: custom, version: 'custom' };
        const arch = ROOTFS_MUSL_ARCH[process.arch];
        if (!arch) return null;
        return {
            url: `${ROOTFS_BASE_URL}/${arch}/alpine-minirootfs-${ROOTFS_VERSION}-${arch}.tar.gz`,
            version: ROOTFS_VERSION,
        };
    },

    shellSpec() {
        return (this.loader && this.busybox) ? { file: this.loader, prefixArgs: [this.busybox, 'sh'] } : null;
    },

    caps() {
        return { state: this.state, version: this.version, reason: this.state === 'ready' ? null : this.reason, dir: this.dir };
    },

    // 仅供单测: 清空自举状态
    reset() {
        this.state = 'idle';
        this.reason = null;
        this.detail = null;
        this.dir = null;
        this.binDir = null;
        this.shim = null;
        this.applets = [];
        this.rootfs = null;
        this.loader = null;
        this.busybox = null;
        this.version = null;
        this.sha256 = null;
        this.failedAt = null;
        this._promise = null;
    },

    // 触发 (single-flight, 成败都缓存在进程内): 成功时 shell 已切换为 rootfs 的 busybox sh。deps 仅供单测注入。
    // 失败后不是永久判死: 冷却 ROOTFS_RETRY_MS 之后的下一次调用重试 (容器启动初期网络未就绪、CDN 抖动时自愈)
    ensure(deps = {}) {
        if (this.state === 'ready') return Promise.resolve(true);
        if (this._promise && this.failedAt !== null && this.state !== 'disabled' && Date.now() - this.failedAt > ROOTFS_RETRY_MS) this._promise = null;
        if (!this._promise) {
            this.failedAt = null;           // 标记进行中
            this._promise = this._run(deps).then((ok) => {
                if (!ok) this.failedAt = Date.now();
                return ok;
            }).catch((e) => {
                this.state = 'failed';
                this.reason = 'rootfs_error';
                this.detail = String(e && e.message);
                this.failedAt = Date.now();
                Logger.error('[Rootfs] 自举异常:', e);
                return false;
            });
        }
        return this._promise;
    },

    async _run(deps = {}) {
        const env = deps.env || process.env;
        if (!this.enabled(env)) {
            this.state = 'disabled';
            this.reason = 'rootfs_disabled';
            Logger.info('[Rootfs] KISAMA_ROOTFS=off, 环境自举已关闭');
            return false;
        }
        const source = this.sourceUrl(env);
        if (!source) {
            this.state = 'failed';
            this.reason = 'rootfs_arch_unsupported';
            this.detail = process.arch;
            Logger.warn(`[Rootfs] 架构 ${process.arch} 无对应 minirootfs, 跳过自举`);
            return false;
        }
        this.state = 'pending';
        this.reason = null;
        this.detail = null;
        const started = Date.now();
        try {
            await this._bootstrap(source, deps);
        } catch (e) {
            this.state = 'failed';
            if (!this.reason) this.reason = 'rootfs_failed';
            this.detail = String(e && e.message);
            Logger.error(`[Rootfs] 自举失败 (${this.reason}): ${this.detail}`);
            return false;
        }
        this.state = 'ready';
        this.reason = null;
        Logger.info(`[Rootfs] 自举完成: ${this.dir} (Alpine ${this.version}, ${((Date.now() - started) / 1000).toFixed(1)}s)`);
        return true;
    },

    fail(code, message) {
        this.reason = code;
        throw new Error(message);
    },

    // 候选自举目录: KISAMA_ROOTFS_DIR 指定 → <DATA>/kisama-rootfs → $XDG_CACHE_HOME / $HOME/.cache / 系统临时目录。
    // <DATA> = 协议目录 (管理器拉起时) 或任务库所在目录; 两者都没有 (KSTORE=off 且非托管) 时跳过这一级。
    // 已存在的目录必须属于当前用户 (公共临时目录下固定名字的目录可能被他人预建或做成符号链接)
    candidateDirs(io, env) {
        const e = env || process.env;
        const explicit = String(e.KISAMA_ROOTFS_DIR || '').trim();
        if (explicit) return [path.resolve(explicit)];
        return agentDataDirs(e).map((b) => path.join(b, 'kisama-rootfs'));
    },

    // 目录可建、可写且属于当前用户 → true; 否则返回原因文本
    prepareDir(dir, io = fs) {
        try {
            io.mkdirSync(dir, { recursive: true, mode: 0o700 });
        } catch (e) { return 'mkdir ' + (e.code || e.message); }
        try {
            const st = io.statSync(dir);
            if (!st.isDirectory()) return 'not a directory';
            if (process.geteuid && st.uid !== process.geteuid()) return 'owned by uid ' + st.uid;
        } catch (e) { return 'stat ' + (e.code || e.message); }
        try {
            const probe = path.join(dir, `.probe-${process.pid}`);
            io.writeFileSync(probe, '');
            io.unlinkSync(probe);
        } catch (e) { return 'write ' + (e.code || e.message); }
        return null;
    },

    // 下载 + 校验 → { tarball, sha256 }。完整性依赖二选一 (都在则都必须对得上): 官方同名 .sha256 旁证,
    // 或操作者给的 KISAMA_ROOTFS_SHA256; 两者都没有则拒绝 —— 不做无校验的下载执行
    async _download(source, deps, pin) {
        const fetch = deps.fetch || httpsFetch;
        let tarball;
        try {
            tarball = await fetch(source.url);
        } catch (e) { this.fail('rootfs_download_failed', `${source.url}: ${e && e.message}`); }
        const sha256 = crypto.createHash('sha256').update(tarball).digest('hex');
        let sidecar = null;
        try { sidecar = parseSha256File(String(await fetch(source.url + '.sha256'))); } catch (e) { sidecar = null; }
        if (pin && pin !== sha256) this.fail('rootfs_checksum_mismatch', `sha256 ${sha256} 与 KISAMA_ROOTFS_SHA256 不符`);
        if (!sidecar && !pin) {
            this.fail('rootfs_checksum_unavailable', '官方 .sha256 旁证文件无法获取或解析 (自定义源可设 KISAMA_ROOTFS_SHA256)');
        }
        if (sidecar && sidecar !== sha256) this.fail('rootfs_checksum_mismatch', `sha256 ${sha256} 与官方旁证 ${sidecar} 不符`);
        return { tarball, sha256 };
    },

    // 目录形态是否容得下 shebang 包装: 内核对解释器路径 (≤127 字节) 与整行 (≤256 字节) 都有上限, 且 shebang
    // 里的路径无法加引号 —— 含空白的路径直接不可用。可用返回 null, 否则返回原因码
    pathProblem(dir) {
        const rootfs = path.join(dir, 'rootfs');
        const loader = path.join(rootfs, 'lib', `ld-musl-${ROOTFS_MUSL_ARCH[process.arch]}.so.1`);
        const fits = (arg) => Buffer.byteLength(loader) <= 127 && Buffer.byteLength(`#!${loader} ${arg}`) <= 200;
        if (/\s/.test(dir)) return 'rootfs_path_invalid';
        if (!fits(path.join(rootfs, 'bin', 'busybox')) || !fits(path.join(dir, 'sh'))) return 'rootfs_path_too_long';
        return null;
    },

    async _bootstrap(source, deps = {}) {
        const io = deps.io || fs;
        const env = deps.env || process.env;
        const run = deps.run || ((file, args) => spawnSync(file, args, { encoding: 'utf8', timeout: 20000 }));
        const extract = deps.extract || rootfsExtractTar;
        const muslArch = ROOTFS_MUSL_ARCH[process.arch];
        const pin = String(env.KISAMA_ROOTFS_SHA256 || '').trim().toLowerCase();
        const candidates = this.candidateDirs(io, env);
        const markerOf = (dir) => {
            try { return JSON.parse(io.readFileSync(path.join(dir, ROOTFS_MARKER), 'utf8')); } catch (e) { return null; }
        };
        // marker 记录的来源与校验值都对得上、且 rootfs 目录还在 → 直接复用已解包内容 (免下载)
        const reusable = (dir) => {
            const m = markerOf(dir);
            return !!(m && m.url === source.url && (!pin || m.sha256 === pin) && io.existsSync(path.join(dir, 'rootfs')));
        };
        // 惰性下载: 首个需要解包的候选目录触发, 各候选目录共用同一份
        let download = null;
        const getDownload = () => (download || (download = this._download(source, deps, pin)));

        // 逐候选目录尝试: 不可写 / 路径形态不可用 / 挂载 noexec 都换下一个。下载与校验的失败与目录无关, 直接抛出
        const rejected = [];
        for (const dir of candidates) {
            const problem = this.pathProblem(dir) || this.prepareDir(dir, io);
            if (problem) { rejected.push({ dir, code: problem }); continue; }
            const rootfs = path.join(dir, 'rootfs');
            let sha256 = null;
            if (reusable(dir)) {
                sha256 = markerOf(dir).sha256;
            } else {
                // 下载 / 校验失败与目录无关: 不换目录重试 (换目录只会重复下载同一个坏包), 异常直接上抛
                const payload = await getDownload();
                // 解包到临时目录后整体换入 (解到一半失败不会留下"看似完整"的 rootfs)
                const staging = path.join(dir, `rootfs.staging-${process.pid}`);
                try { io.rmSync(staging, { recursive: true, force: true }); } catch (e) { /* 不存在 */ }
                let stats = null;
                try {
                    stats = extract(rootfsInflate(payload.tarball), staging, io);
                    if (!stats.files) throw new Error('解包结果不含任何文件');
                    io.rmSync(rootfs, { recursive: true, force: true });
                    io.renameSync(staging, rootfs);
                } catch (e) {
                    try { io.rmSync(staging, { recursive: true, force: true }); } catch (e2) { /* 忽略 */ }
                    rejected.push({ dir, code: 'rootfs_extract_failed', detail: e.code || e.message });
                    continue;
                }
                sha256 = payload.sha256;
            }

            // 定位 loader 与 busybox 并试跑: 目录挂载为 noexec 时 spawn 以 EACCES 失败 → 换下一个候选目录
            const loader = path.join(rootfs, 'lib', `ld-musl-${muslArch}.so.1`);
            const busybox = path.join(rootfs, 'bin', 'busybox');
            if (!io.existsSync(loader) || !io.existsSync(busybox)) {
                rejected.push({ dir, code: 'rootfs_incomplete' });
                continue;
            }
            const trial = run(loader, [busybox, 'sh', '-c', 'exit 0']);
            if (trial.error || trial.status !== 0) {
                rejected.push({
                    dir,
                    code: trial.error && trial.error.code === 'EACCES' ? 'rootfs_noexec' : 'rootfs_exec_failed',
                    detail: String((trial.error && trial.error.message) || `exit ${trial.status} ${trial.stderr || ''}`).trim(),
                });
                continue;
            }
            this.dir = dir;
            this.rootfs = rootfs;
            this.loader = loader;
            this.busybox = busybox;
            this.sha256 = sha256;
            this.version = source.version;
            break;
        }
        if (!this.loader) {
            const codes = rejected.map((r) => r.code);
            const reason = codes.length && codes.every((c) => !c.startsWith('rootfs_')) ? 'rootfs_no_writable_dir'
                : codes.includes('rootfs_noexec') ? 'rootfs_noexec'
                    : (codes.find((c) => c.startsWith('rootfs_')) || 'rootfs_no_writable_dir');
            this.fail(reason, rejected.length
                ? '没有可用的自举目录: ' + rejected.map((r) => `${r.dir} (${r.code}${r.detail ? ': ' + r.detail : ''})`).join('; ')
                : '没有候选自举目录');
        }

        // 包装: sh 垫片 + 每个 applet 一个单行 shebang 脚本, 前置到 PATH; 其余 ELF (含 apk) 走通用包装
        const listed = run(this.loader, [this.busybox, '--list']);
        const applets = String(listed.stdout || '').split('\n').map((s) => s.trim()).filter((s) => /^[\w.+-]+$/.test(s));
        if (!applets.length) this.fail('rootfs_applets_unavailable', 'busybox --list 无输出');
        this.wrapApplets(io, applets);
        this.writeRuntimeScripts(io);
        // 已装过软件的 rootfs 复用时, 为包内 ELF 恢复包装 (启动期 wrapApplets 会把同名包装写回 applet 形态)
        const regen = run(this.loader, [this.busybox, 'sh', path.join(this.dir, 'libexec', 'regen-wrappers')]);
        if (regen.error || regen.status !== 0) {
            Logger.warn(`[Rootfs] 包装脚本重生成未成功: ${String((regen.error && regen.error.message) || regen.stderr || '').trim()}`);
        }
        this.applyEnv(env);

        // marker (记录来源与校验值; 下次启动直接复用)
        io.writeFileSync(path.join(this.dir, ROOTFS_MARKER), JSON.stringify({ url: source.url, sha256: this.sha256, arch: muslArch, at: Date.now() }));
        Shell.applyRootfs(this.shellSpec());
    },

    // 包装脚本: sh 垫片 (符号链接 → busybox, 供 "#!<loader> <sh 垫片>" 形态的两行包装起 ash) 与每个 applet 一个
    // 单行 shebang 脚本。路径形态 (长度 / 含空白) 已在 pathProblem 里校验过
    wrapApplets(io, applets) {
        const binDir = path.join(this.dir, 'bin');
        const shim = path.join(this.dir, 'sh');
        const line = `#!${this.loader} ${this.busybox}`;
        io.mkdirSync(binDir, { recursive: true, mode: 0o700 });
        try { io.unlinkSync(shim); } catch (e) { /* 不存在 */ }
        io.symlinkSync(this.busybox, shim);
        for (const a of applets) {
            io.writeFileSync(path.join(binDir, a), line + '\n', { mode: 0o755 });
        }
        this.binDir = binDir;
        this.shim = shim;
        this.applets = applets;
        return applets.length;
    },

    // apk 专用包装器与其余 ELF 的通用包装 (两行脚本: 经 loader 起 ash, 再带 --library-path 执行目标 ELF)。
    // 全部落在自举目录内, 内容只有路径与固定命令, 不含任何来自请求方的输入
    writeRuntimeScripts(io) {
        const dir = this.dir;
        const rootfs = this.rootfs;
        const loader = this.loader;
        const libp = `${rootfs}/lib:${rootfs}/usr/lib`;
        const libexec = path.join(dir, 'libexec');
        const binDir = path.join(dir, 'bin');
        const envSh = path.join(libexec, 'env.sh');
        const regen = path.join(libexec, 'regen-wrappers');
        const shimLine = `#!${loader} ${path.join(dir, 'sh')}`;
        const loadEnv = `[ -f "${envSh}" ] && . "${envSh}"`;
        const ELF_DIRS = 'bin sbin usr/bin usr/sbin usr/local/bin usr/local/sbin';
        io.mkdirSync(libexec, { recursive: true, mode: 0o700 });
        io.writeFileSync(path.join(libexec, 'elf-magic'), Buffer.from([0x7f, 0x45, 0x4c, 0x46]));

        // env.sh: TLS 信任库。rootfs 里的 curl / git / python / apk 走 OpenSSL, 其编译期缺省证书路径在宿主上
        // 未必存在 → 未设置 SSL_CERT_FILE 时依次取宿主 CA 包、rootfs 内 CA 包 (apk add ca-certificates 之后)
        io.writeFileSync(envSh, [
            '# kisama: 包装脚本共用的环境补丁',
            'if [ -z "$SSL_CERT_FILE" ]; then',
            `  for c in ${ROOTFS_CA_BUNDLES.map(shellQuote).join(' ')} ${shellQuote(`${rootfs}/etc/ssl/certs/ca-certificates.crt`)}; do`,
            '    if [ -f "$c" ]; then SSL_CERT_FILE="$c"; export SSL_CERT_FILE; break; fi',
            '  done',
            'fi',
        ].join('\n') + '\n', { mode: 0o644 });

        // regen-wrappers: 为 rootfs 内可执行目录下的 ELF 文件生成通用包装, 并为"指向 ELF 的符号链接"
        // (python3 -> python3.12) 建同名相对链接。一律经 loader 显式调 busybox, 不依赖 PATH。
        // 只认 ELF 魔数 (与 elf-magic 逐字节比对); 已有的同名包装 (applet) 不动; apk 自身由专用包装器负责。
        // 清单 wrapped.list 记录生成过的包装与链接, 目标已被 apk del 掉的随之移除 (名字与 applet 相同的恢复成 applet 包装)
        io.writeFileSync(regen, [
            shimLine,
            '# kisama: apk 之后由 apk 包装器调用, 启动自举时也跑一遍',
            `ROOTFS=${shellQuote(rootfs)}`,
            `LOADER=${shellQuote(loader)}`,
            `DIR=${shellQuote(dir)}`,
            `LIBP=${shellQuote(libp)}`,
            `APPLINE=${shellQuote(`#!${loader} ${this.busybox}`)}`,
            `APPLETS=${shellQuote(this.applets.join(' '))}`,
            'BINDIR="$DIR/bin"',
            'LIST="$DIR/libexec/wrapped.list"',
            'bb() { "$LOADER" "$ROOTFS/bin/busybox" "$@"; }',
            '# 1. 清理: 清单里目标已不存在的包装 / 链接',
            'if [ -f "$LIST" ]; then',
            '  while read -r kind name target; do',
            '    if [ -n "$name" ] && [ ! -f "$target" ]; then',
            '      bb rm -f "$BINDIR/$name"',
            '      case " $APPLETS " in *" $name "*) printf \'%s\\n\' "$APPLINE" > "$BINDIR/$name" && bb chmod 755 "$BINDIR/$name" ;; esac',
            '    fi',
            '  done < "$LIST"',
            'fi',
            ': > "$LIST" || exit 1',
            '# 2. ELF 本体 → 两行包装 (先起 ash 加载环境补丁, 再带库路径执行目标)',
            `for d in ${ELF_DIRS}; do`,
            '  [ -d "$ROOTFS/$d" ] || continue',
            '  for f in "$ROOTFS/$d"/*; do',
            '    [ ! -L "$f" ] && [ -f "$f" ] || continue',
            '    bb head -c 4 "$f" 2>/dev/null | bb cmp -s - "$DIR/libexec/elf-magic" || continue',
            '    name="${f##*/}"',
            '    [ "$name" = apk ] && continue',
            `    { printf '#!%s %s\\n' "$LOADER" "$DIR/sh"; printf '%s\\n' ${shellQuote(loadEnv)}; printf 'exec "%s" --library-path "%s" "%s" "$@"\\n' "$LOADER" "$LIBP" "$f"; } > "$BINDIR/$name.new" || continue`,
            '    bb chmod 755 "$BINDIR/$name.new" && bb mv -f "$BINDIR/$name.new" "$BINDIR/$name" && echo "elf $name $f" >> "$LIST"',
            '  done',
            'done',
            '# 3. 符号链接 → 带包装的 ELF (python3 -> python3.12): 包装目录里建同名相对链接',
            `for d in ${ELF_DIRS}; do`,
            '  [ -d "$ROOTFS/$d" ] || continue',
            '  for f in "$ROOTFS/$d"/*; do',
            '    [ -L "$f" ] || continue',
            '    name="${f##*/}"',
            '    [ "$name" = apk ] && continue',
            '    [ -e "$BINDIR/$name" ] && continue',
            '    t="$f"; i=0',
            '    while [ -L "$t" ] && [ "$i" -lt 8 ]; do',
            '      lt="$(bb readlink "$t")"',
            '      case "$lt" in /*) t="$ROOTFS$lt" ;; *) t="$(bb dirname "$t")/$lt" ;; esac',
            '      i=$((i + 1))',
            '    done',
            '    tname="${t##*/}"',
            '    [ -f "$BINDIR/$tname" ] || continue',
            '    bb ln -sf "$tname" "$BINDIR/$name" && echo "link $name $t" >> "$LIST"',
            '  done',
            'done',
            'exit 0',
        ].join('\n') + '\n', { mode: 0o755 });

        // apk 包装器: 包管理器固定以自举的 rootfs 为根 —— apk 缺省把 / 当系统根, agent 以 root 运行的主机上
        // 不加约束会把 Alpine 的包装进宿主。add 追加 --no-scripts --no-chown, del / fix / upgrade 只追加
        // --no-scripts (--no-chown 是 add 独有的安装选项, 其余子命令报 unrecognized option; apk-tools 2.14 实测)。
        // 包命令成功后重生成包装, 装进来的软件即可按名字直接调用
        io.writeFileSync(path.join(binDir, 'apk'), [
            shimLine,
            loadEnv,
            `ROOTFS=${shellQuote(rootfs)}`,
            `LOADER=${shellQuote(loader)}`,
            'for a in "$@"; do',
            '  case "$a" in --root|--root=*|-R|-R?*) echo "apk: 包装器固定以自举的 rootfs 为根, 不接受 --root ($ROOTFS)" >&2; exit 2 ;; esac',
            'done',
            'MODE=',
            'for a in "$@"; do',
            '  case "$a" in add|del|fix|upgrade) MODE="$a"; break ;; esac',
            'done',
            'EXTRA=',
            'case "$MODE" in',
            '  add) EXTRA="--no-scripts --no-chown" ;;',
            '  del|fix|upgrade) EXTRA="--no-scripts" ;;',
            'esac',
            `"$LOADER" --library-path ${shellQuote(libp)} "$ROOTFS/sbin/apk" --root "$ROOTFS" $EXTRA "$@"`,
            'rc=$?',
            'if [ "$rc" -eq 0 ]; then',
            `  "$LOADER" "$ROOTFS/bin/busybox" sh ${shellQuote(regen)} \\`,
            '    || echo "apk: 包装脚本重生成失败, 新装的软件可能无法按名字直接调用 (apk 未受影响)" >&2',
            'fi',
            'exit $rc',
        ].join('\n') + '\n', { mode: 0o755 });
    },

    // 自举结果对整个进程生效: 包装目录前置到 PATH, SHELL 指向其中的 sh; 之后的子进程 (exec / 终端 /
    // systeminformation 的 cat、ps、df …) 都按名字找得到命令
    applyEnv(env = process.env) {
        const binDir = this.binDir;
        const current = String(env.PATH || '');
        if (!current.split(path.delimiter).includes(binDir)) {
            env.PATH = binDir + path.delimiter + (current || '/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin');
        }
        env.SHELL = path.join(binDir, 'sh');
        // 宿主有 CA 包且未显式设置时补 SSL_CERT_FILE: rootfs 里的 TLS 程序 (apk / curl …) 才能验签
        if (!env.SSL_CERT_FILE) {
            const bundle = ROOTFS_CA_BUNDLES.find((p) => fs.existsSync(p));
            if (bundle) env.SSL_CERT_FILE = bundle;
        }
    },
};

// 环境能力快照 (baseinfo.caps, docs/API.MD 4.1 / 4.4.2): 全部是进程内状态的一次读取, 零探测 ——
// shell / 自举 / PTY 选择的结论一经得出就缓存在各自模块里, 这里只是拼装。部署到新平台时一眼能看出
// "哪条路通、哪条路不通、为什么"
function hostCapabilities() {
    const sh = Shell.snapshot();
    const selectionDeferred = process.platform === 'linux' || isBunRuntime();
    const ptyState = pty ? 'ready' : (ptyUnavailableReason ? 'unavailable' : (selectionDeferred ? 'pending' : 'unavailable'));
    return {
        runtime: isBunRuntime() ? 'bun' : 'node',
        runtime_version: process.versions.bun || process.versions.node,
        shell: sh.shell,
        shell_mode: sh.mode,
        shell_source: sh.source,
        shell_reason: sh.reason,
        pty: ptyImplName,
        pty_state: ptyState,
        pty_reason: pty ? null : (ptyUnavailableReason ? 'pty_unavailable' : null),
        rootfs: RootfsBootstrap.caps(),
        pty_deps: { state: _ptyDepsState, dir: _ptyDepsDir },
        managed: !!__kisamaMgr.dir(),
        persistent: !!(TaskStore.state && TaskStore.state.enabled),
    };
}

// 启动时的一行环境汇总 (INFO 级): 与 caps 同源, 便于在部署日志里直接看到受限平台的降级结论
function logEnvironmentSummary() {
    try {
        const c = hostCapabilities();
        Logger.info(`[env] runtime=${c.runtime}@${c.runtime_version} shell=${c.shell || '(none)'}`
            + ` source=${c.shell_source}${c.shell_reason ? '(' + c.shell_reason + ')' : ''}`
            + ` pty=${c.pty || c.pty_state}${c.pty_reason ? '(' + c.pty_reason + ')' : ''}`
            + ` rootfs=${c.rootfs.state}${c.rootfs.reason ? '(' + c.rootfs.reason + ')' : ''}`
            + ` managed=${c.managed} persistent=${c.persistent}`);
    } catch (e) { Logger.debug('[env] 汇总输出失败:', e); }
}
// ============================================================================
// 📦 Pydantic 响应模型定义 (用于生成文档示例和数据验证)
// ============================================================================

// 基础响应模型
class BaseResponse {
  constructor(status = 'ok') {
    this.status = status;
  }
}

class CountResponse extends BaseResponse {
  constructor(status = 'ok', count = 0) {
    super(status);
    this.count = count;
  }
}

// 基础信息响应
class BaseInfoResponse extends BaseResponse {
  constructor() {
    super();
    this.arch = '';
    this.cpu_cores = 0;
    this.cpu_name = '';
    this.disk_total = 0;
    this.gpu_name = '';
    this.ipv4 = null;
    this.ipv6 = null;
    this.mem_total = 0;
    this.os = '';
    this.kernel_version = '';
    this.swap_total = 0;
    this.version = Config.AGENT_VERSION;
    this.virtualization = '';
    this.marks = [];
    this.session_key = '';
    this.noise_key = null;
  }
}

// 状态响应
class StatusResponse extends BaseResponse {
  constructor() {
    super();
    this.cpu = { usage: 0 };
    this.ram = { total: 0, used: 0 };
    this.swap = { total: 0, used: 0 };
    this.load = { load1: 0, load5: 0, load15: 0 };
    this.disk = { total: 0, used: 0 };
    this.network = { up: 0, down: 0, totalUp: 0, totalDown: 0 };
    this.connections = { tcp: 0, udp: 0 };
    this.uptime = 0;
    this.process = 0;
    this.message = '';
  }
}

// 执行响应
class ExecResponse extends BaseResponse {
  constructor() {
    super();
    this.result = '';
    this.exitcode = 0;
    this.timeout = false;
    this.cmd = '';
  }
}

// 文件相关响应
class FileInfo {
  constructor() {
    this.name = '';
    this.path = '';
    this.type = '';
    this.size = 0;
    this.mtime = '';
    this.mode = '';
    this.mode_octal = '';
    this.owner = '';
  }
}

class AuthorityInfo {
  constructor() {
    this.path = '';
    this.name = '';
    this.mode = '';
    this.mode_octal = '';
    this.type = '';
    this.readable = false;
    this.writable = false;
    this.executable = false;
  }
}

class AuthorityQueryResponse extends BaseResponse {
  constructor() {
    super();
    this.files = [];
  }
}
// ============================================================================
// 🔐 Noise 协议密钥生成器 (带强力调试信息)
// ============================================================================
class NoiseKeyGenerator {
  static _generateRawKeypair() {
    const { privateKey, publicKey } = crypto.generateKeyPairSync('x25519');

    const privJwk = privateKey.export({ format: 'jwk' });
    const pubJwk = publicKey.export({ format: 'jwk' });

    const privBuf = Buffer.from(privJwk.d, 'base64url');
    const pubBuf = Buffer.from(pubJwk.x, 'base64url');

    // Logger.debug(`\n[DEBUG-NOISE-KEY] 🔑 正在生成底层 X25519 密钥...`);
    // Logger.debug(`[DEBUG-NOISE-KEY] 长度检查 -> Private: ${privBuf.length} bytes, Public: ${pubBuf.length} bytes (必须为32)`);
    
    if (privBuf.length !== 32 || pubBuf.length !== 32) {
        Logger.error(`[🚨 严重警告] X25519 密钥长度非 32 字节，Noise 协议必定崩溃！`);
    }

    return {
      private_b64: privBuf.toString('base64'),
      public_b64: pubBuf.toString('base64')
    };
  }

  static generateSingle(roleName) {
    const keys = this._generateRawKeypair();
    return {
      role: roleName,
      private_b64: keys.private_b64,
      public_b64: keys.public_b64
    };
  }

  static generatePair(controlRole = "Controller", agentRole = "Agent") {
    const pair = {
      control: this.generateSingle(controlRole),
      agent: this.generateSingle(agentRole)
    };
    
    // Logger.debug(`[DEBUG-NOISE-KEY] 📡 分配给控制端(Control)的公钥: ${pair.control.public_b64}`);
    // Logger.debug(`[DEBUG-NOISE-KEY] 🛡️ 分配给代理端(Agent)的公钥: ${pair.agent.public_b64}\n`);
    
    return pair;
  }
}
// ============================================================================
// 🔌 KMODE=3 kisama-hub 中继 — 模块级工具 (docs/API.MD 十二, 0.6.6)
// 与 py 端同源契约: 注册名校验 / ws 地址推导 / 回环头过滤 / 指数退避
// ============================================================================
const HUB_RESERVED_KNAMES = new Set(['api', 'agents', 'health', 'tunnel', 'static', 'sub', 'favicon.ico']);
const HUB_KNAME_RE = /^[a-z0-9][a-z0-9-]{1,62}$/;
const HUB_HOP_HEADERS = new Set(['connection', 'keep-alive', 'proxy-authenticate', 'proxy-authorization',
  'te', 'trailer', 'trailers', 'transfer-encoding', 'upgrade', 'host']);

function parseHubPorts(raw) {
  // KHUB_PORTS 逗号分隔 → 去重排序端口数组; 非法 (非数字/越界) 条目静默忽略
  const out = new Set();
  for (const part of String(raw || '').split(',')) {
    const s = part.trim();
    if (!/^\d+$/.test(s)) continue;
    const p = parseInt(s, 10);
    if (p >= 1 && p <= 65535) out.add(p);
  }
  return [...out].sort((a, b) => a - b);
}

function hubKnameError(name) {
  // hub 注册名校验 (与 hub 端 ValidateKName 同源契约); 返回错误文本, 合法返回 null
  const normalized = (name || '').trim().toLowerCase();
  if (!normalized) return 'KNAME 未设置';
  if (!HUB_KNAME_RE.test(normalized)) {
    return `KNAME '${name}' 非法: 限 2-63 字符小写字母/数字/连字符, 首位字母或数字`;
  }
  if (HUB_RESERVED_KNAMES.has(normalized)) return `KNAME '${name}' 是保留名, 不可注册`;
  return null;
}

const HUB_PUBLIC_URL_RE = /^https?:\/\/\S+$/;

function hubPublicUrlError(url) {
  // agent 上报公网基址校验 (与 hub 端 ValidatePublicURL 同源契约); 返回错误文本, 合法返回 null
  // 空值 = 未配置 (合法缺省, 注册时使用本轮实际 Hub 基址)。scheme 白名单 http/https (该值会成为
  // hub /agents 页 href, 拒绝 javascript: 等危险 scheme), 上限 512 字符, 尾部斜杠已剥离
  const normalized = (url || '').trim().replace(/\/+$/, '');
  if (!normalized) return null;
  if (normalized.length > 512) return `public_url 过长 (${normalized.length} > 512 字符)`;
  if (!HUB_PUBLIC_URL_RE.test(normalized)) {
    return `public_url '${normalized}' 非法: 必须以 http:// 或 https:// 开头且无空白字符`;
  }
  return null;
}

const HUB_GROUP_RE = /^[a-z0-9][a-z0-9-]{0,62}$/;

function hubGroupError(group) {
  // 节点分组校验 (与 hub 端 ValidateGroup 同源契约, 0.6.10 起); 返回错误文本, 合法返回 null
  // 空值 = 根组 (合法缺省)。调用方先 trim+小写归一化; 非法值 agent 端告警回退根组不阻断注册
  // (hub 端同规则硬拒绝作纵深)。仅订阅视图组织, 不是访问控制 (docs/API.MD 12.2/12.4)。
  const normalized = (group || '').trim().toLowerCase();
  if (!normalized) return null;
  if (!HUB_GROUP_RE.test(normalized)) {
    return `group '${normalized}' 非法: 限 1-63 字符小写字母/数字/连字符, 首位字母或数字`;
  }
  return null;
}

function deriveHubWsUrl(hubUrl) {
  // KHUB 基址 → 隧道 WS 地址 (https→wss, http→ws, 裸 host 按 ws)
  const url = (hubUrl || '').trim().replace(/\/+$/, '');
  if (url.startsWith('https://')) return 'wss://' + url.slice(8) + '/tunnel';
  if (url.startsWith('http://')) return 'ws://' + url.slice(7) + '/tunnel';
  return 'ws://' + url + '/tunnel';
}

function filterLoopbackHeaders(headers) {
  // 回环请求头纵深过滤 (hub 已滤一遍): 剥 hop-by-hop 与内部命名空间, 防伪造穿透
  const out = {};
  for (const [k, v] of Object.entries(headers || {})) {
    const lk = String(k).toLowerCase();
    if (HUB_HOP_HEADERS.has(lk) || lk.startsWith('x-kisama-hub-') || lk.startsWith('x-forwarded-')) continue;
    out[lk] = v;
  }
  return out;
}

// ============================================================================
// 📡 本地端口反代路由 (0.6.7, docs/API.MD 11.2): 回环转发核心 (一份实现两处消费,
// 与 py 端 loopback_relay_request 同源契约)。hub req 帧路径 (HubTunnelManager._handleReq,
// whitelist=HUB 组聚合, requestFn=注入缝) 与本地路由路径 (/api/proxy/{port}/*,
// whitelist=本地组聚合, forwardedFor=真实客户端 IP) 共用同一份实现。
// ============================================================================
const PROXY_STRIPPED_AUTH_HEADERS = ['x-nonce', 'x-timestamp', 'x-auth-token', 'x-aes-encrypted',
  'x-encrypted', 'x-agent-version'];

// 📡 运行时白名单 (0.6.7 续批六分组口径, docs/API.MD 11.2.2/11.2.8): 两组独立管理 ——
// HUB 组 (env KHUB_PORTS ∪ hub 运行时) 只约束 hub 链路端口反代 (/{KNAME}/{PORT}/*, 0.6.6);
// 本地组 (env KPROXY_PORTS ∪ 本地运行时) 只约束本地路由 /api/proxy/{port} 与 /api/proxyws/{port}。
// 运行时列表经 POST /api/proxy/config (scope 区分组, 整体覆盖) 设置, KSTORE data.proxyports
// 持久化重启恢复; env 为部署者意愿下限, 运行时列表只增; 收紧用 DELETE 回落 env。
// POST /api/hub 注册端口并入 HUB 组 (19.9)。修订 0.6.7 续批二"单一白名单口径" (Owner 拍板 2026-11-20)。
const PROXY_GROUP_HUB = 'hub';
const PROXY_GROUP_LOCAL = 'local';
const PROXY_RUNTIME_PORTS = { [PROXY_GROUP_HUB]: new Set(), [PROXY_GROUP_LOCAL]: new Set() };

function proxyEnvPorts(group) {
  // 组 env 下限: HUB 组取 KHUB_PORTS, 本地组取 KPROXY_PORTS (未知组视为空)
  return group === PROXY_GROUP_HUB ? (Array.isArray(Config.KHUB_PORTS) ? Config.KHUB_PORTS : [])
    : group === PROXY_GROUP_LOCAL ? (Array.isArray(Config.KPROXY_PORTS) ? Config.KPROXY_PORTS : []) : [];
}

function proxyRuntimePorts(group) {
  // 组运行时列表快照 (排序; 不含 env 部分)
  return [...(PROXY_RUNTIME_PORTS[group] || new Set())].sort((a, b) => a - b);
}

function proxyGroupsSnapshot() {
  // 两组运行时快照 (KSTORE data.proxyports 对象形状落盘用)
  return { [PROXY_GROUP_HUB]: proxyRuntimePorts(PROXY_GROUP_HUB),
           [PROXY_GROUP_LOCAL]: proxyRuntimePorts(PROXY_GROUP_LOCAL) };
}

function proxyEffectivePorts(group) {
  // 组聚合端口白名单 (group: 'hub'/'local'): 组 env 下限 ∪ 组运行时列表, 排序去重
  return [...new Set([...proxyEnvPorts(group), ...(PROXY_RUNTIME_PORTS[group] || new Set())])]
    .sort((a, b) => a - b);
}

function cleanPortList(ports) {
  // 端口列表清洗: 数字/数字字符串 → 1-65535 去重集合, 其余静默丢弃 (bool 排除)
  const cleaned = new Set();
  for (const p of (ports || [])) {
    if (typeof p === 'boolean') continue;
    const v = Number(p);
    if (!Number.isInteger(v) || v < 1 || v > 65535) continue;
    cleaned.add(v);
  }
  return cleaned;
}

function proxySetRuntimePorts(group, ports) {
  // 整体覆盖组运行时白名单 (POST /api/proxy/config, scope 选组); 非法/越界条目静默过滤
  if (!PROXY_RUNTIME_PORTS[group]) PROXY_RUNTIME_PORTS[group] = new Set();
  const cleaned = cleanPortList(ports);
  PROXY_RUNTIME_PORTS[group].clear();
  for (const v of cleaned) PROXY_RUNTIME_PORTS[group].add(v);
}

function proxyMergeRuntimePorts(group, ports) {
  // 并入组运行时白名单 (POST /api/hub 注册端口并入 HUB 组, docs/API.MD 12.9/11.2.8):
  // 同组只增不覆盖, 同规则静默过滤
  if (!PROXY_RUNTIME_PORTS[group]) PROXY_RUNTIME_PORTS[group] = new Set();
  const cleaned = cleanPortList(ports);
  for (const v of cleaned) PROXY_RUNTIME_PORTS[group].add(v);
}

async function proxyWsRelayHandler(ws, req) {
  // 📡 本地端口反代 WS 透传 (0.6.7, docs/API.MD 11.2.6): 白名单唯一门禁 (匿名放行, Owner 拍板
  // 2026-11-18) —— 回环拨 ws://127.0.0.1:{port} 双向泵 (text/binary 保真); 白名单拒绝不发起
  // 回环连接 (close 1008, 与 HTTP 端口反代 403 同语义); CONNECTING 缓冲镜像 HubWSStream._pendingFromHub
  const port = parseInt(req.params.port, 10);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    ws.close(1008, 'invalid_port: ' + String(req.params.port).slice(0, 80));
    return;
  }
  if (!proxyEffectivePorts(PROXY_GROUP_LOCAL).includes(port)) {
    ws.close(1008, 'port_not_allowed: 端口 ' + port + ' 未在本地反代白名单');
    return;
  }
  const rest = req.params[0] || '';
  const query = req.url.includes('?') ? req.url.slice(req.url.indexOf('?') + 1) : '';
  const url = `ws://127.0.0.1:${port}/${rest}${query ? '?' + query : ''}`;
  const dialHeaders = {};
  for (const [k, v] of Object.entries(req.headers || {})) {
    const lk = String(k).toLowerCase();
    // 剥 hop-by-hop/host 与 sec-websocket-* (防 permessage-deflate 协商错乱, 对齐 py 端) 与 agent 认证头
    if (HUB_HOP_HEADERS.has(lk) || lk.startsWith('sec-websocket-') || lk.startsWith('x-kisama-hub-')) continue;
    if (PROXY_STRIPPED_AUTH_HEADERS.includes(lk)) continue;
    dialHeaders[k] = Array.isArray(v) ? v[0] : v;
  }
  let upstream;
  try {
    upstream = new WebSocket(url, { headers: dialHeaders });
  } catch (err) {
    ws.close(1011, String((err && err.message) || err).slice(0, 100));
    return;
  }
  const pending = [];           // 回环拨号 CONNECTING 期间到达的客户端帧, open 后按序 flush
  let upstreamOpen = false;
  upstream.on('open', () => {
    upstreamOpen = true;
    for (const m of pending) upstream.send(m.data, { binary: m.binary });
    pending.length = 0;
  });
  upstream.on('message', (data, isBinary) => {
    // 上游 → 客户端 (text/binary 保真)
    if (ws.readyState === ws.OPEN) ws.send(data, { binary: isBinary });
  });
  upstream.on('close', () => { try { ws.close(1000, 'closed'); } catch (e) { /* 忽略 */ } });
  upstream.on('error', () => { try { ws.close(1011, 'upstream error'); } catch (e) { /* 忽略 */ } });
  ws.on('message', (data, isBinary) => {
    // 客户端 → 上游
    if (upstreamOpen) upstream.send(data, { binary: isBinary });
    else pending.push({ data, binary: isBinary });
  });
  ws.on('close', () => { try { upstream.close(); } catch (e) { /* 忽略 */ } });
  ws.on('error', () => { try { upstream.close(); } catch (e) { /* 忽略 */ } });
}

function makeRelayError(code, message) {
  // 回环转发失败 (code: port_not_allowed / body_too_large / loopback_unreachable, 与 hub 错误映射对齐);
  // relayCode 区别于 node err.code (系统错误码)
  const err = new Error(message);
  err.relayCode = code;
  return err;
}

function httpRequestRaw(method, url, headers, body, timeoutMs, maxBody, options = {}) {
  // 回环 http://127.0.0.1:{port} 原始请求 (node http/https, 字节保真: 不解压、不改写);
  // 响应边收边计数, 超 maxBody 立即中断 (超限提前止损, 语义与 0.6.6 _httpRequest 一致)
  return new Promise((resolve, reject) => {
    let u;
    try { u = new URL(url); } catch (err) { return reject(err); }
    const mod = u.protocol === 'https:' ? https : http;
    let settled = false;
    let deadlineTimer = null;
    const resolveOnce = (value) => {
      if (settled) return;
      settled = true;
      if (deadlineTimer) clearTimeout(deadlineTimer);
      resolve(value);
    };
    const rejectOnce = (err) => {
      if (settled) return;
      settled = true;
      if (deadlineTimer) clearTimeout(deadlineTimer);
      reject(err);
    };
    const req = mod.request(u, { method, headers }, (res) => {
      const chunks = [];
      let size = 0;
      let tooLarge = false;
      res.on('data', (c) => {
        if (tooLarge || settled) return;
        size += c.length;
        if (size > maxBody) {
          tooLarge = true;
          rejectOnce(options.tooLargeError || makeRelayError('body_too_large', 'response body exceeds KISAMA_HUB_MAX_BODY'));
          res.destroy();
          return;
        }
        chunks.push(c);
      });
      res.on('end', () => {
        if (tooLarge || settled) return;
        resolveOnce({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) });
      });
      res.on('error', rejectOnce);
    });
    if (options.totalTimeoutMs) {
      deadlineTimer = setTimeout(() => {
        rejectOnce(options.timeoutError || new Error('loopback request timeout'));
        req.destroy();
      }, options.totalTimeoutMs);
      if (deadlineTimer.unref) deadlineTimer.unref();
    }
    req.setTimeout(timeoutMs, () => {
      rejectOnce(options.timeoutError || new Error('loopback request timeout'));
      req.destroy();
    });
    req.on('error', rejectOnce);
    if (body && body.length) req.write(body);
    req.end();
  });
}

function filterProxyResponseHeaders(headers) {
  // 代理响应头过滤: 剥 hop-by-hop 与 content-length (按实长重算)、access-control-*
  // (CORS 由本端统一裁定, 与 hub relay.go 同口径)
  const out = {};
  for (const [k, v] of Object.entries(headers || {})) {
    const lk = String(k).toLowerCase();
    if (HUB_HOP_HEADERS.has(lk) || lk === 'content-length' || lk.startsWith('access-control-')) continue;
    out[k] = v;
  }
  return out;
}

function relayLoopbackPrepare(opts) {
  // 回环转发前置检查与构造 (0.6.7 一份实现多层共用): 白名单/请求体超限 + URL 与头构造。
  // 白名单拒绝不发起连接 (无扫描侧信道); 请求体超限回 body_too_large (响应头未发出, 可回 JSON)
  const { port, whitelist, path, query, headers, body, maxBody } = opts;
  if (whitelist && !whitelist.includes(port)) {
    throw makeRelayError('port_not_allowed', `端口 ${port} 未在反代白名单`);
  }
  if (body && body.length > maxBody) {
    throw makeRelayError('body_too_large', `请求体超过 KISAMA_HUB_MAX_BODY (${maxBody} 字节)`);
  }
  const url = `http://127.0.0.1:${port}${path}${query ? '?' + query : ''}`;
  const reqHeaders = filterLoopbackHeaders(headers);
  if (opts.forwardedFor) reqHeaders['x-forwarded-for'] = opts.forwardedFor;
  // 📏 显式声明请求体长度 (0.7.1 修复): Node http 客户端对 DELETE/OPTIONS 等方法默认
  // 不启用 chunked 分帧 (useChunkedEncodingByDefault=false)。hub 中继路径在 Cloudflare/
  // HTTP2 上游改写分帧后拿不到 content-length, 裸写 body 会被回环侧按"无请求体"解析,
  // 签名摘要与实际 body 不符 → 401 Bad signature。按实际字节数重算并覆盖上游头,
  // 有体/无体都显式声明 (无体=0), 与各端回环实现口径一致。
  const reqBodyLen = Buffer.isBuffer(body) ? body.length
    : (typeof body === 'string' ? Buffer.byteLength(body) : 0);
  reqHeaders['content-length'] = String(reqBodyLen);
  return { url, headers: reqHeaders };
}

function httpRequestStream(method, url, headers, body, timeoutMs) {
  // 回环流式原语 (node http/https, 字节保真): 返回 Promise<{status, headers, res}> —— res 为
  // IncomingMessage, 调用方 pipe 到客户端响应 (SSE/大文件; 响应体不受 MAX_BODY 限制)。
  // setTimeout 为 socket 空闲超时 (SSE 心跳刷新保活); 连接失败 reject (响应头未发出, 可回 JSON)
  return new Promise((resolve, reject) => {
    let u;
    try { u = new URL(url); } catch (err) { return reject(err); }
    const mod = u.protocol === 'https:' ? https : http;
    const req = mod.request(u, { method, headers }, (res) => {
      resolve({ status: res.statusCode, headers: res.headers, res });
    });
    req.setTimeout(timeoutMs, () => req.destroy(new Error('loopback request timeout')));
    req.on('error', reject);
    if (body && body.length) req.write(body);
    req.end();
  });
}

async function relayLoopbackHttp(opts) {
  // 缓冲版 (hub req 帧路径用, docs/API.MD 十二/11.2): prepare 前置层 + httpRequestRaw 全量
  // 收集 + 响应体超限检查 — 白名单语义一份实现。
  // opts: { port, whitelist, method, path, query, headers, body, maxBody, relayTimeout(ms),
  //         requestFn(注入缝), forwardedFor } → { status, headers, body }
  // whitelist=null: api 模式 (回环 agent 自身端口, 不做白名单校验); 传数组则 port 必须在列
  const { url, headers: reqHeaders } = relayLoopbackPrepare(opts);
  const { port, maxBody, relayTimeout, method, body } = opts;
  let status, respHeaders, respBody;
  try {
    if (opts.requestFn) {
      ({ status, headers: respHeaders, body: respBody } = await opts.requestFn(method, url, reqHeaders, body));
    } else {
      ({ status, headers: respHeaders, body: respBody } = await httpRequestRaw(method, url, reqHeaders, body, relayTimeout, maxBody));
    }
  } catch (err) {
    if (err && err.relayCode) throw err;
    throw makeRelayError('loopback_unreachable', String((err && err.message) || err).slice(0, 300));
  }
  if (respBody.length > maxBody) {
    throw makeRelayError('body_too_large', `响应体超过 KISAMA_HUB_MAX_BODY (${maxBody} 字节)`);
  }
  return { status, headers: respHeaders, body: respBody };
}

function hubRawAuthority(value) {
  const raw = String(value || '').trim();
  const schemeEnd = raw.indexOf('://');
  return schemeEnd < 0 ? '' : raw.slice(schemeEnd + 3).split('/')[0];
}

function isShzalHubAlias(value) {
  const raw = String(value || '').trim();
  const lexical = raw.replace(/[\t\r\n]/g, '');
  const match = lexical.match(/^[A-Za-z][A-Za-z0-9+.-]*:([\s\S]*)$/);
  if (!match) return false;
  let rest = match[1];
  if (rest.startsWith('//')) rest = rest.slice(2);
  const authorityMatch = rest.match(/^([^/?#\\]*)([\s\S]*)$/);
  if (!authorityMatch) return false;
  const authority = authorityMatch[1];
  const tail = authorityMatch[2];
  const hostPort = authority.slice(authority.lastIndexOf('@') + 1);
  const host = hostPort.split(':', 1)[0].trim().toLowerCase();
  if (host !== 'shz.al') return false;
  return tail.startsWith('/~') || (tail.includes('\\') && rest.includes('/~'));
}

function normalizeHubUrl(value) {
  const raw = String(value || '').trim();
  return isShzalHubAlias(raw) ? raw : raw.replace(/\/+$/, '');
}

function shzalHubAliasError(value) {
  if (!isShzalHubAlias(value)) return null;
  const raw = String(value || '').trim();
  if (raw.includes('\\')) return 'shz.al Hub 别名不得包含反斜杠';
  if (/[\s\u0000-\u001f\u007f-\u009f]/.test(raw)) return 'shz.al Hub 别名含空白或控制字符';
  if (raw.includes('?') || raw.includes('#')) return 'shz.al Hub 别名不得包含 query 或 fragment';
  const match = raw.match(/^([A-Za-z][A-Za-z0-9+.-]*):\/\/([^/?#]+)(\/[^?#]*)$/);
  if (!match) return 'shz.al Hub 别名非法';
  const scheme = match[1].toLowerCase();
  const authority = match[2];
  const path = match[3];
  if (scheme !== 'https') return 'shz.al Hub 别名必须使用 https://';
  if (authority.includes('@')) return 'shz.al Hub 别名不得包含 userinfo';
  if (authority.includes(':')) {
    const separator = authority.indexOf(':');
    const host = authority.slice(0, separator).toLowerCase();
    const portText = authority.slice(separator + 1);
    if (host !== 'shz.al' || !/^[0-9]+$/.test(portText)) return 'shz.al Hub 别名非法';
    if (portText.length > 5 || Number(portText) !== 443) return 'shz.al Hub 别名端口必须为 443';
  } else if (authority.toLowerCase() !== 'shz.al') {
    return 'shz.al Hub 别名非法';
  }
  if (!path.startsWith('/~')) return 'shz.al Hub 别名非法';
  const name = path.slice(2);
  if (name.length < 3) return 'shz.al Hub 别名名称过短';
  if (!/^[A-Za-z0-9+_\-*$=@,;/\[\]]+$/.test(name)) return 'shz.al Hub 别名名称含非法字符';
  return null;
}

function validateResolvedHubUrl(value) {
  const raw = String(value == null ? '' : value).trim();
  if (!raw) throw new Error('shz.al 响应体为空');
  if (raw.length > 512) throw new Error('shz.al 响应中的 Hub 地址超过 512 字符');
  if (!/^https?:\/\//.test(raw)) throw new Error('shz.al 响应中的 Hub 地址必须以 http:// 或 https:// 开头');
  if (raw.includes('\\') || /[\s\u0000-\u001f\u007f-\u009f]/.test(raw)) {
    throw new Error('shz.al 响应中的 Hub 地址含空白或控制字符');
  }
  if (raw.includes('?') || raw.includes('#')) throw new Error('shz.al 响应中的 Hub 地址不得包含 query 或 fragment');
  let parsed;
  try { parsed = new URL(raw); } catch (err) { throw new Error('shz.al 响应中的 Hub 地址非法'); }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('shz.al 响应中的 Hub 地址缺少合法 scheme 或 host');
  }
  const authority = hubRawAuthority(raw);
  if (authority.includes('@')) throw new Error('shz.al 响应中的 Hub 地址不得包含 userinfo');
  if (authority.endsWith(':')) throw new Error('shz.al 响应中的 Hub 地址端口为空');
  if (parsed.port && (Number(parsed.port) < 1 || Number(parsed.port) > 65535)) {
    throw new Error('shz.al 响应中的 Hub 地址端口越界');
  }
  let host;
  if (authority.startsWith('[')) {
    const end = authority.indexOf(']');
    host = end < 0 ? '' : authority.slice(1, end);
    if (net.isIP(host) !== 6) throw new Error('shz.al 响应中的 Hub 地址 host 非法');
  } else {
    host = authority.split(':', 1)[0];
    if (!net.isIP(host) && (host.length > 253 || !host.split('.').every((label) =>
      /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/.test(label)))) {
      throw new Error('shz.al 响应中的 Hub 地址 host 非法');
    }
  }
  return raw.replace(/\/+$/, '');
}

function shzalHubResponseHeaders(headers) {
  const normalized = {};
  for (const [key, value] of Object.entries(headers || {})) normalized[String(key).toLowerCase()] = String(value);
  const contentType = String(normalized['content-type'] || '').split(';', 1)[0].trim().toLowerCase();
  const contentEncoding = String(normalized['content-encoding'] || '').trim().toLowerCase();
  if (contentType !== 'text/plain') throw new Error('shz.al 别名响应不是 text/plain');
  if (contentEncoding && contentEncoding !== 'identity') throw new Error('shz.al 别名响应不得压缩');
}

async function resolveShzalHubUrl(alias, requestFn = null) {
  const aliasError = shzalHubAliasError(alias);
  if (aliasError) throw new Error(aliasError);
  const headers = { Accept: 'text/plain', 'User-Agent': 'curl/8.5.0', 'Accept-Encoding': 'identity' };
  let result;
  try {
    result = requestFn ? await requestFn('GET', alias, headers, null) : await httpRequestRaw(
      'GET', alias, headers, null, 15000, 4096, {
        totalTimeoutMs: 15000,
        timeoutError: new Error('请求超过 15s 总超时'),
        tooLargeError: new Error('响应超过 4096 字节')
      });
  } catch (err) {
    throw new Error('shz.al 别名解析失败: ' + String((err && err.message) || err).slice(0, 200));
  }
  if (result.status !== 200) throw new Error(`shz.al 别名解析失败: HTTP ${result.status}`);
  shzalHubResponseHeaders(result.headers);
  const body = Buffer.from(result.body || '');
  if (body.length > 4096) throw new Error('shz.al 别名响应超过 4096 字节');
  let text;
  try { text = new TextDecoder('utf-8', { fatal: true }).decode(body); }
  catch (err) { throw new Error('shz.al 别名响应不是合法 UTF-8'); }
  return validateResolvedHubUrl(text);
}

function hubBackoffSeconds(failures, base, max) {
  // 指数退避: base × 2^(failures-1), 封顶 max (对齐 argoBackoffSeconds 与 py 端惯例)
  const b = Math.max(0.5, base || 2);
  const m = Math.max(b, max || 60);
  const f = Math.max(0, failures - 1);
  return Math.min(b * Math.pow(2, f), m);
}

function hubNowIso() {
  return new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
}

class HubRegisterError extends Error {
  // hub 注册被拒 (invalid_name / name_taken / full / invalid_version)
  constructor(code, message) {
    super(`[${code}] ${message}`);
    this.name = 'HubRegisterError';
    this.code = code;
  }
}

// ============================================================================
// ⚙️ 全局配置类
// ============================================================================
class Config {
  static Rtimeout = parseInt(process.env.EXEC_TIMEOUT || '30');
  // EXEC_SHELL 的语义与解析统一在 Shell (见 "Shell 解析" 一节): 此前这里的 EXEC_SHELL_MODE 声明后从未被读取
  static DEBUG = (process.env.DEBUG || 'false').toLowerCase() === 'true';
  static TIMESTAMP_WINDOW = parseInt(process.env.TIMESTAMP_WINDOW || '3600');
  // 日志级别 (0=DEBUG/1=INFO/2=WARN/3=ERROR): LOG_LEVEL 环境变量控制, 缺省 3=只输出错误;
  // 未显式设置且 DEBUG=true 时接管为 0 (调试全量输出)
  static LOG_LEVEL = parseInt(process.env.LOG_LEVEL || (this.DEBUG ? '0' : '3'), 10);
  
  static ECDSA_PUBLIC_KEY_PEM = Config._getConfigValue('ECDSA_PUBKEY', 'keys/agent_ecdsa_pub.pem') || 'ECDSA公钥内容';
  static ECIES_PUBLIC_KEY_PEM = Config._getConfigValue('ECIES_PUBKEY', 'keys/agent_ecies_pub.b64') || 'ECIES公钥内容';
  // 0.6.9: 默认/上限 24→8760 小时 (365 天, docs/API.MD 端点 25); 幂等/ttl 变更轮换语义不变
  static TEMPKEY_DEFAULT_TTL_HOURS = parseInt(process.env.TEMPKEY_TTL || '8760', 10);
  static TEMPKEY_MAX_TTL_HOURS = parseInt(process.env.TEMPKEY_MAX_TTL || '8760', 10);

  static FILE_ROOT = resolveSafeFileRoot();
  static MAX_UPLOAD_SIZE = parseInt(process.env.MAX_UPLOAD_SIZE || '104857600');
  static FOLLOW_SYMLINKS = (process.env.FOLLOW_SYMLINKS || 'false').toLowerCase() === 'true';

  // 🔐 0.6.1 M10 下载加密契约 (docs/API.MD 端点 9 下载加密契约): x-dl-enc:1 且文件 ≤ 此值(字节)时,
  // /api/file/download 响应走 0.5.6 AES-256-GCM(session_key) 容器并盖 x-encrypted: true;
  // 其余 (无 opt-in 头/超阈值) 保持原始字节流——旧客户端零适配, 大文件不付 Base64+33% 与整读
  // 内存代价。0 = 关闭加密 (恒明文)。
  static DOWNLOAD_ENCRYPT_MAX = Number.isFinite(parseInt(process.env.DOWNLOAD_ENCRYPT_MAX || '4194304', 10))
    ? parseInt(process.env.DOWNLOAD_ENCRYPT_MAX || '4194304', 10)
    : 4194304;
  static FILE_AUDIT_LOG = (process.env.FILE_AUDIT_LOG || 'true').toLowerCase() === 'true';

  static onetasks = [];
  static crontasks = {};
  static cronloop = false;
  static TASK_TIMEOUT = parseInt(process.env.TASK_TIMEOUT || '300');
  static CRON_CHECK_INTERVAL = parseInt(process.env.CRON_INTERVAL || '30');

  static onetimetasks_log = [];
  static crontasks_log = [];
  static MAX_TASK_LOG_SIZE = parseInt(process.env.MAX_TASK_LOG || '100');

  static HOST = process.env.HOST || '0.0.0.0';
  static PORT = parseInt(process.env.KPORT || process.env.PORT || process.env.SERVER_PORT || '8000');
  // KMODE 启动模式: '1'=启动时自动创建临时隧道并开启 stdin /domain 指令监听;
  // '2'=启动时自动创建临时隧道并把域名上报至 shz.al (全程静默);
  // '1q'/'1quic'/'2q'/'2quic'=对应数字模式且启动隧道走 QUIC (UDP/7844) 边缘传输 (详见 docs/API.MD 第九节)。
  // KMODE 归一化为数字 ('1q'→'1', '2q'→'2'), KMODE_QUIC 是其后缀派生的内部开关 —— KMODE 只影响启动
  // 行为; /api/argo 创建隧道时经请求体 quic 字段独立选择传输; '0q'/'3q' 等组合不存在。
  static KMODE = (() => {
    const raw = (process.env.KMODE || '0').trim();
    return /^[12]q(?:uic)?$/i.test(raw) ? raw[0] : (raw || '0');
  })();
  static KMODE_QUIC = /^[12]q(?:uic)?$/i.test((process.env.KMODE || '').trim());
  // KMODE=2: shz.al 自定义名 (可预测 URL 的组成部分); KNAME_KEY 缺省复用 KNAME
  static KNAME = (process.env.KNAME || '').trim();
  static KNAME_KEY = (process.env.KNAME_KEY || '').trim();
  // 域名文件路径, 缺省 $HOME/domain.txt, 支持 $HOME / ~ 前缀
  static KPATH = process.env.KPATH || '';
  // KMODE=3 kisama-hub 中继 (docs/API.MD 十二): KHUB=hub 基址 (ws/wss 由 scheme 推导),
  // KNAME 复用为 hub 注册名 (独立于 shz.al 的校验, hubKnameError 判定);
  // KHUB_PORTS=HUB 组反代白名单 env 下限 (逗号分隔, 缺省空=禁用; 非法条目忽略),
  // KPROXY_PORTS=本地组反代白名单 env 下限 (0.6.7 续批六分组口径), 两组互不影响 (docs/API.MD 11.2.2);
  // 重试/心跳/限额与 py 端同键名 env 可调
  static KHUB = normalizeHubUrl(process.env.KHUB || '');
  // KHUB_PUBLIC_URL=hub 对面板/客户端暴露的公网基址覆盖值 (可选, 0.6.6 续批二): 注册时经
  // public_url 字段上报, hub 拼订阅/页面/ack url 时优先用它; 未配置时缺省自动上报本轮实际 Hub
  // 基址, 本变量用于内网 KHUB 等派生值 ≠ 公网地址的部署; 非法值告警并回退本轮实际 Hub 基址 (hubPublicUrlError 判定)
  static KHUB_PUBLIC_URL = (process.env.KHUB_PUBLIC_URL || '').trim().replace(/\/+$/, '');
  // KHUB_GROUP=节点分组 (可选, 0.6.10 起): 注册时经 group 字段上报, hub /sub 可按组过滤订阅
  // (docs/API.MD 12.2/12.3); 空缺省=根组 (无组, 行为与不配置完全一致); 与 11.2.8 反代白名单
  // 分组无关; 非法值在 HubTunnelManager 构造时告警回退根组, 不阻断注册 (hubGroupError 判定)
  static KHUB_GROUP = (process.env.KHUB_GROUP || '').trim().toLowerCase();
  static KHUB_PORTS = parseHubPorts(process.env.KHUB_PORTS || '');
  static KPROXY_PORTS = parseHubPorts(process.env.KPROXY_PORTS || '');
  static KISAMA_HUB_RETRY_BASE_SECONDS = parseFloat(process.env.KISAMA_HUB_RETRY_BASE_SECONDS || '2') || 2;
  static KISAMA_HUB_RETRY_MAX_SECONDS = parseFloat(process.env.KISAMA_HUB_RETRY_MAX_SECONDS || '60') || 60;
  static KISAMA_HUB_PING_INTERVAL = parseFloat(process.env.KISAMA_HUB_PING_INTERVAL || '20') || 20;
  static KISAMA_HUB_RELAY_TIMEOUT = parseFloat(process.env.KISAMA_HUB_RELAY_TIMEOUT || '60') || 60;
  static KISAMA_HUB_MAX_BODY = parseInt(process.env.KISAMA_HUB_MAX_BODY || String(64 * 1024 * 1024), 10) || 64 * 1024 * 1024;
  // 内置加密 DNS (DoH, docs/API.MD 3.5): 'off'=系统解析 (默认, 零行为变化);
  // 'on'=全部出站域名解析走 DoH JSON API 防污染。KISAMA_DOH_SERVERS 逗号分隔自定义
  // DoH 服务器链, 缺省 阿里 223.5.5.5 → Cloudflare 1.1.1.1 → Google 8.8.8.8
  static DNS_MODE = (process.env.KISAMA_DNS || 'off').trim().toLowerCase();
  static DOH_SERVERS = (process.env.KISAMA_DOH_SERVERS || '').trim();
  static DOH_SERVERS_DEFAULT = ['https://223.5.5.5/resolve', 'https://1.1.1.1/dns-query', 'https://8.8.8.8/resolve'];
  static AGENT_VERSION = process.env.AGENT_VERSION || '0.7.5-js';
  static SESSION_KEY = crypto.randomBytes(32).toString('base64');
  // static SESSION_KEY =""
  static NOISE_KEYS_INTERNAL = NoiseKeyGenerator.generatePair();

  // 🔐 终端 WS 明文降级模式令牌: Base64(HMAC-SHA256(SESSION_KEY, "kisama-ws-token-v1"))。
  // 仅已认证客户端能从 baseinfo 取得 SESSION_KEY; 旧方案 token=agent 公钥可被任意 Noise
  // 握手发起方从 msg2 解出（XX 模式 msg2 的 s 仅用临时密钥 DH 加密），等于公开值。
  static wsDowngradeToken() {
    // 注意: HMAC 密钥必须是 SESSION_KEY 解码后的 32 字节原始值 (与其他语言版本一致)
    return crypto.createHmac('sha256', Buffer.from(this.SESSION_KEY, 'base64')).update('kisama-ws-token-v1').digest('base64');
  }

  // 🔐 凭证生命周期：tempkey 过期后轮换会话级长期密钥。仅轮换 SESSION_KEY 与控制端 Noise
  // 密钥对 (终端身份校验的预期对端)；agent Noise 密钥对保持稳定, 客户端缓存的 agent 公钥
  // 继续有效。临时授权有效期内经 baseinfo 下发到外部的长期凭据由此全部失效。
  static rotateOperationalSecrets() {
    const fresh = NoiseKeyGenerator.generatePair();
    this.NOISE_KEYS_INTERNAL.control = fresh.control;
    this.NOISE_KEY.controller.private = fresh.control.private_b64;
    this.SESSION_KEY = crypto.randomBytes(32).toString('base64');
    // status 有缓存且含动态数据, 必须同步失效; baseinfo 的 P/T 系统快照不含凭证,
    // 轮换只换响应阶段装配的凭证, 不再清空 (docs/API.MD 4.4.3 第 4 条)
    this._status_cache = null;
    this._status_cache_time = 0;
    Logger.warn('🔄 [SECURITY] 临时密钥过期, 已轮换 SESSION_KEY 与控制端 Noise 密钥对 (合法控制端需重新认证获取 baseinfo 新密钥)');
  }

  static NOISE_KEY = {
    controller: {
      private: this.NOISE_KEYS_INTERNAL.control.private_b64
    },
    agent: {
      public: this.NOISE_KEYS_INTERNAL.agent.public_b64
    }
  };
  // ================= 🚀 新增：缓存模块配置 =================
  static BASEINFO_CACHE_TTL = 3600;      // 基础信息 net 组缓存 1 小时 (秒, 沿用旧常量名)
  static BASEINFO_LOCAL_TTL = 30;        // 基础信息 local 组缓存 30 秒 (秒)
  static BASEINFO_FAIL_BACKOFF = 60;     // T 组探测失败退避 60 秒 (秒)
  static STATUS_CACHE_TTL = 30;          // 实时状态缓存 30 秒 (秒)

  // P 级: 进程生命周期内只构建一次
  static _baseinfo_p_cache = null;
  static _baseinfo_p_promise = null;
  // T 级 local (disk/mem/swap, 30s): 单调时钟毫秒
  static _baseinfo_local_cache = null;
  static _baseinfo_local_time = 0;
  static _baseinfo_local_fail_time = 0;
  static _baseinfo_local_promise = null;
  // T 级 net (ipv4/ipv6, 3600s)
  static _baseinfo_net_cache = null;
  static _baseinfo_net_time = 0;
  static _baseinfo_net_fail_time = 0;
  static _baseinfo_net_promise = null;

  static _status_cache = null;
  static _status_cache_time = 0;
  static _status_fetch_promise = null;   // 用于高并发下的异步复用锁

  static _baseInfoNowMs() {
    return Number(process.hrtime.bigint() / 1000000n);
  }

  static _cloneBaseInfoPart(part) {
    return part ? { ...part } : null;
  }

  static async getBaseInfoP() {
    if (this._baseinfo_p_cache) return this._cloneBaseInfoPart(this._baseinfo_p_cache);
    if (!this._baseinfo_p_promise) {
      this._baseinfo_p_promise = new SystemInfoCollector().collectStaticInfo()
        .catch(err => {
          Logger.debug(`BaseInfo P 级探测失败, 使用兜底值且不再重试: ${err.message}`, 1);
          return SystemInfoCollector.staticFallback();
        })
        .then(data => {
          this._baseinfo_p_cache = data;
          return data;
        })
        .finally(() => { this._baseinfo_p_promise = null; });
    }
    return this._cloneBaseInfoPart(await this._baseinfo_p_promise);
  }

  static async getBaseInfoLocal(virtualization) {
    const now = this._baseInfoNowMs();
    if (this._baseinfo_local_cache && (now - this._baseinfo_local_time) < this.BASEINFO_LOCAL_TTL * 1000) {
      return this._cloneBaseInfoPart(this._baseinfo_local_cache);
    }
    if (this._baseinfo_local_fail_time && (now - this._baseinfo_local_fail_time) < this.BASEINFO_FAIL_BACKOFF * 1000) {
      return this._cloneBaseInfoPart(this._baseinfo_local_cache || SystemInfoCollector.localFallback());
    }
    if (!this._baseinfo_local_promise) {
      this._baseinfo_local_promise = new SystemInfoCollector().collectLocalInfo(virtualization)
        .then(data => {
          this._baseinfo_local_cache = data;
          this._baseinfo_local_time = this._baseInfoNowMs();
          this._baseinfo_local_fail_time = 0;
          return data;
        })
        .catch(err => {
          Logger.debug(`BaseInfo local 组探测失败, 沿用上次成功值: ${err.message}`, 1);
          this._baseinfo_local_fail_time = this._baseInfoNowMs();
          return this._baseinfo_local_cache || SystemInfoCollector.localFallback();
        })
        .finally(() => { this._baseinfo_local_promise = null; });
    }
    return this._cloneBaseInfoPart(await this._baseinfo_local_promise);
  }

  static async getBaseInfoNet() {
    const now = this._baseInfoNowMs();
    if (this._baseinfo_net_cache && (now - this._baseinfo_net_time) < this.BASEINFO_CACHE_TTL * 1000) {
      return this._cloneBaseInfoPart(this._baseinfo_net_cache);
    }
    if (this._baseinfo_net_fail_time && (now - this._baseinfo_net_fail_time) < this.BASEINFO_FAIL_BACKOFF * 1000) {
      return this._cloneBaseInfoPart(this._baseinfo_net_cache || SystemInfoCollector.netFallback());
    }
    if (!this._baseinfo_net_promise) {
      this._baseinfo_net_promise = new SystemInfoCollector().collectNetInfo()
        .then(data => {
          this._baseinfo_net_cache = data;
          this._baseinfo_net_time = this._baseInfoNowMs();
          this._baseinfo_net_fail_time = 0;
          return data;
        })
        .catch(err => {
          Logger.debug(`BaseInfo net 组探测失败, 沿用上次成功值: ${err.message}`, 1);
          this._baseinfo_net_fail_time = this._baseInfoNowMs();
          return this._baseinfo_net_cache || SystemInfoCollector.netFallback();
        })
        .finally(() => { this._baseinfo_net_promise = null; });
    }
    return this._cloneBaseInfoPart(await this._baseinfo_net_promise);
  }

  static _getConfigValue(key, filePath) {
    // 优先环境变量
    const envValue = process.env[key];
    if (envValue) return envValue;

    // 备选文件
    const fullPath = path.join(__dirname, filePath);
    if (fs.existsSync(fullPath)) {
      try {
        return fs.readFileSync(fullPath, 'utf8').trim();
      } catch (e) {
        // ignore
      }
    }
    return '';
  }

  static validate() {
    if (!this.DEBUG) {
      const errors = [];

      if (!this.ECDSA_PUBLIC_KEY_PEM) {
        errors.push('ECDSA_PUBKEY: 未设置环境变量且文件 keys/agent_ecdsa_pub.pem 不存在');
      }

      if (!this.ECIES_PUBLIC_KEY_PEM) {
        errors.push('ECIES_PUBKEY: 未设置环境变量且文件 keys/agent_ecies_pub.b64 不存在');
      }

      if (errors.length > 0) {
        Logger.error('❌ 配置校验失败 (非DEBUG模式必须配置密钥):');
        errors.forEach(err => Logger.error(`   • ${err}`));
        Logger.debug('\n💡 解决方法:');
        Logger.debug('   1. 设置环境变量: export ECDSA_PUBKEY=\'-----BEGIN PUBLIC KEY-----\'...\'');
        Logger.debug('   2. 或将密钥文件放入 ./keys/ 目录 (运行 generate_keys.py 生成)');
        process.exit(1);
      }
    }
  }
  // ==========================================
  // ✨ 新增核心方法：允许外部动态合并/注入配置
  // ==========================================
  // 支持字段: PORT / ECDSA_PUBLIC_KEY_PEM / ECIES_PUBLIC_KEY_PEM / KMODE / KNAME / KNAME_KEY / KPATH。
  // KMODE 示例: main({ PORT: 8000, ECDSA_PUBLIC_KEY_PEM: '...', ECIES_PUBLIC_KEY_PEM: '...',
  //                   KMODE: '2', KNAME: 'myname', KNAME_KEY: 'mysecret-pass', KPATH: '$HOME/domain.txt' })
  // 注: 传入值优先于环境变量 (与 PORT/密钥一致); Java 版烘焙配置为 env > baked, 跨端嵌入注意该差异。
  static merge(options = {}) {
    if (!options) return;

    // 1. 动态覆盖端口（顺便贴心地做一下类型转换，防止外部传了字符串类型的端口）
    if (options.PORT !== undefined && options.PORT !== null) {
      this.PORT = parseInt(String(options.PORT), 10);
    }

    // 2. 动态覆盖密钥（如果有传，就直接碾压原先从文件或环境读取的值）
    if (options.ECDSA_PUBLIC_KEY_PEM) {
      this.ECDSA_PUBLIC_KEY_PEM = options.ECDSA_PUBLIC_KEY_PEM.trim();
    }
    
    if (options.ECIES_PUBLIC_KEY_PEM) {
      this.ECIES_PUBLIC_KEY_PEM = options.ECIES_PUBLIC_KEY_PEM.trim();
    }

    // 3. 动态覆盖 KMODE 启动模式 (docs/API.MD 第九节): '0'=普通启动, '1'=隧道+域名文件+stdin,
    //    '2'=隧道+shz.al 静默上报, '1q'/'1quic'/'2q'/'2quic'=对应模式+QUIC 传输, '3'=kisama-hub 出站隧道 (十九节)。
    //    显式传 '0'/0 可强制关闭环境变量设置的隧道模式; 非法取值 (含不存在的 '0q'/'3q' 后缀组合)
    //    回退 '0' 并告警。消费点均为运行时动态读取, 在 main() 合并阶段覆盖即生效。
    if (options.KMODE !== undefined && options.KMODE !== null) {
      const raw = String(options.KMODE).trim();
      if (/^(?:0|1|2|3|[12]q(?:uic)?)$/i.test(raw)) {
        const lower = raw.toLowerCase();
        const quic = /^[12]q/.test(lower);
        this.KMODE = quic ? lower[0] : lower;
        this.KMODE_QUIC = quic;
      } else {
        this.KMODE = '0';
        this.KMODE_QUIC = false;
        Logger.warn(`[KMODE] ⚠️ 非法 KMODE 入参 (${String(options.KMODE)}), 已回退 0 (普通启动); 合法取值: 0/1/2/3 及 1q/2q (quic 长形等价)`);
      }
    }

    // 4. KMODE 配套参数: KNAME (shz.al 自定义名, 合法性由 KModeController.knameValid 校验并提示);
    //    KNAME_KEY (缺省复用 KNAME, 不传/空串即保持该语义 — 消费端为 KNAME_KEY || KNAME);
    //    KPATH (KMODE=1 域名文件路径, 支持 $HOME / ~ 前缀)
    if (options.KNAME && String(options.KNAME).trim()) {
      this.KNAME = String(options.KNAME).trim();
    }
    if (options.KNAME_KEY && String(options.KNAME_KEY).trim()) {
      this.KNAME_KEY = String(options.KNAME_KEY).trim();
    }
    if (options.KPATH && String(options.KPATH).trim()) {
      this.KPATH = String(options.KPATH).trim();
    }

    // 5. KMODE=3 配套参数: KHUB (hub 基址, ws/wss 由 scheme 推导);
    //    KHUB_PORTS (HUB 组白名单 env 下限) / KPROXY_PORTS (本地组白名单 env 下限, 续批六)
    if (options.KHUB !== undefined && options.KHUB !== null) {
      this.KHUB = normalizeHubUrl(String(options.KHUB));
    }
    if (options.KHUB_PUBLIC_URL !== undefined && options.KHUB_PUBLIC_URL !== null) {
      this.KHUB_PUBLIC_URL = String(options.KHUB_PUBLIC_URL).trim().replace(/\/+$/, '');
    }
    if (options.KHUB_PORTS !== undefined && options.KHUB_PORTS !== null) {
      this.KHUB_PORTS = parseHubPorts(String(options.KHUB_PORTS));
    }
    if (options.KPROXY_PORTS !== undefined && options.KPROXY_PORTS !== null) {
      this.KPROXY_PORTS = parseHubPorts(String(options.KPROXY_PORTS));
    }
  }
}

// ============================================================================
// 🌐 内置加密 DNS (DoH): KISAMA_DNS=on 启用 (docs/API.MD 3.5)
// ============================================================================
// 出站域名解析统一走 DNS-over-HTTPS JSON API, 防御本地 DNS 污染/劫持:
// - 覆盖面: 包装 dns.lookup 即覆盖 http/https/tls/net 全部进程内出站解析 (含 argo
//   edge 连接与 KMODE 上报), IP 字面量直通; node 内置请求不走环境代理, 天然直连;
// - 服务器链/缓存/退避语义与 py 版一致: TTL 截断 [30,600]s、NXDOMAIN 负缓存 60s、
//   单服务器失败退避 60s、全部失败回落系统解析并限频告警 (可用性优先)、按 host+族
//   单飞 (in-flight 去重);
// - 安全: DoH 请求直连字面量 IP, TLS 证书校验不降级; 不新增监听面/端点, 默认关闭。
const dns = require('dns');
const dgram = require('dgram');

class SecureDns {
  static TTL_MIN = 30;            // 应答 TTL 截断下限(秒)
  static TTL_MAX = 600;           // 应答 TTL 截断上限(秒)
  static NEGATIVE_TTL = 60;       // NXDOMAIN 负缓存(秒)
  static SERVER_BACKOFF = 60;     // 单服务器请求失败退避(秒)
  static WARN_INTERVAL = 300;     // 回落系统解析的告警限频(秒)
  static _ipv6Usable;             // IPv6 可用性懒缓存 (双栈排序参考)
  static _globalHook = null;      // 当前全局实例 (null=未安装; 测试可直接复位)

  constructor(opts = {}) {
    const parsed = (opts.servers && opts.servers.length ? opts.servers : Config.DOH_SERVERS_DEFAULT)
      .map(s => String(s).trim().replace(/\/+$/, ''))
      .filter(Boolean);
    this.servers = parsed.length ? parsed : [...Config.DOH_SERVERS_DEFAULT];
    this.timeoutMs = opts.timeoutMs || 3000;
    this.queryFn = opts.queryFn || ((server, name, rtype) => this.dohQuery(server, name, rtype));
    this.cache = new Map();        // 'host|family' -> { ips, expire }
    this.inflight = new Map();     // 同 host+族 解析去重
    this.failUntil = this.servers.map(() => 0);
    this.lastFallbackWarn = 0;
  }

  // ---------------- 对外: 语义对齐 dns.lookup ----------------
  async resolve(host, family) {
    family = family || 0;
    const key = `${host}|${family}`;
    const now = Date.now();
    const ent = this.cache.get(key);
    if (ent && ent.expire > now) return ent.ips.slice();
    const pending = this.inflight.get(key);
    if (pending) return pending;
    const p = (async () => {
      const result = await this.queryAll(host, family);
      if (result.status === 'ok' && result.ips.length) {
        const ttl = Math.min(Math.max(result.ttl, SecureDns.TTL_MIN), SecureDns.TTL_MAX) * 1000;
        this.cache.set(key, { ips: result.ips.slice(), expire: Date.now() + ttl });
        return result.ips.slice();
      }
      if (result.status === 'nxdomain') {
        this.cache.set(key, { ips: [], expire: Date.now() + SecureDns.NEGATIVE_TTL * 1000 });
        return [];
      }
      return null;   // 'error' 不缓存: 单服务器退避已防抖, 下次解析立即重试
    })();
    this.inflight.set(key, p);
    try {
      return await p;
    } finally {
      this.inflight.delete(key);
    }
  }

  async queryAll(host, family) {
    // 按地址族查询 A/AAAA; 返回 { status: 'ok'|'nxdomain'|'error', ips, ttl }
    const want = [];
    if (family !== 6) want.push([1, 4]);    // A
    if (family !== 4) want.push([28, 6]);   // AAAA
    const collected = { 4: [], 6: [] };
    let okAny = false, nxAny = false, errored = false, minTtl = SecureDns.TTL_MAX;
    for (const [rtype, ver] of want) {
      try {
        const r = await this.queryOne(host, rtype);
        if (r.status === 'ok' && r.ips.length) {
          okAny = true;
          collected[ver] = r.ips;
          minTtl = Math.min(minTtl, r.ttl);
        } else {
          nxAny = true;
        }
      } catch (e) {
        errored = true;
      }
    }
    if (okAny) return { status: 'ok', ips: this.orderAddresses(collected[6], collected[4]), ttl: minTtl };
    if (nxAny && !errored) return { status: 'nxdomain', ips: [], ttl: 0 };
    return { status: 'error', ips: [], ttl: 0 };
  }

  async queryOne(host, rtype) {
    // 按服务器链顺序查询单记录类型, 网络级失败换下一台 (退避 60s), 全部失败抛异常
    const name = SecureDns.toAscii(host);
    for (let i = 0; i < this.servers.length; i++) {
      if (Date.now() < this.failUntil[i]) continue;
      let data;
      try {
        data = await this.queryFn(this.servers[i], name, rtype);
      } catch (e) {
        this.failUntil[i] = Date.now() + SecureDns.SERVER_BACKOFF * 1000;
        continue;
      }
      const status = (data && typeof data === 'object') ? (data.Status || 0) : 1;
      if (status === 3) return { status: 'nxdomain', ips: [], ttl: 0 };
      if (status !== 0) continue;   // SERVFAIL 等服务端错误: 换下一台, 不退避
      const ips = [];
      let ttl = SecureDns.TTL_MAX;
      for (const ans of (data.Answer || [])) {
        if (!ans || ans.type !== rtype) continue;   // CNAME 链等无关记录
        if (typeof ans.data !== 'string' || !SecureDns.validLiteral(ans.data, rtype)) continue;
        ips.push(ans.data);
        const t = parseInt(ans.TTL, 10);
        if (Number.isFinite(t)) ttl = Math.min(ttl, t);
      }
      if (ips.length) return { status: 'ok', ips: [...new Set(ips)], ttl };
      return { status: 'nxdomain', ips: [], ttl: 0 };   // 应答成功但无该类型记录 (NODATA)
    }
    throw new Error('all doh servers failed');
  }

  dohQuery(server, name, rtype) {
    // 请求单个 DoH 服务器 (JSON API, 直连字面量 IP, 证书校验不降级)
    return new Promise((resolve, reject) => {
      const req = https.request(`${server}?name=${encodeURIComponent(name)}&type=${rtype}`, {
        method: 'GET',
        timeout: this.timeoutMs,
        headers: {
          'accept': 'application/dns-json',
          'user-agent': `kisama-agent/${Config.AGENT_VERSION}`
        }
      }, (res) => {
        if (res.statusCode !== 200) {
          res.resume();
          reject(new Error(`doh http status ${res.statusCode}`));
          return;
        }
        const chunks = [];
        res.on('data', c => chunks.push(c));
        res.on('end', () => {
          try {
            resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
          } catch (e) {
            reject(e);
          }
        });
      });
      req.on('timeout', () => req.destroy(new Error('doh timeout')));
      req.on('error', reject);
      req.end();
    });
  }

  warnFallback(host) {
    const now = Date.now();
    if (now - this.lastFallbackWarn >= SecureDns.WARN_INTERVAL * 1000) {
      this.lastFallbackWarn = now;
      Logger.warn(`🌐 KISAMA_DNS=on: 全部 DoH 服务器不可达, "${host}" 本次回落系统解析 (可用性优先)`);
    }
  }

  orderAddresses(v6, v4) {
    // 双栈排序: 对齐系统 RFC6724 惯例 v6 优先; IPv6 不可用时 v4 优先减少无谓尝试
    const u6 = [...new Set(v6)];
    const u4 = [...new Set(v4)];
    if (!u6.length) return u4;
    if (!u4.length) return u6;
    return this.ipv6Usable() ? u6.concat(u4) : u4.concat(u6);
  }

  ipv6Usable() {
    // 懒缓存: 建一次 UDP6 套接字即可, 仅供双栈排序参考
    if (SecureDns._ipv6Usable === undefined) {
      try {
        const s = dgram.createSocket('udp6');
        s.close();
        SecureDns._ipv6Usable = true;
      } catch (e) {
        SecureDns._ipv6Usable = false;
      }
    }
    return SecureDns._ipv6Usable;
  }

  static validLiteral(data, rtype) {
    return net.isIP(data) === (rtype === 1 ? 4 : 6);
  }

  static toAscii(host) {
    if (/^[\x00-\x7F]*$/.test(host)) return host;
    try {
      return new URL(`http://${host}`).hostname;   // WHATWG URL 自带 IDN→punycode
    } catch (e) {
      return host;
    }
  }
}

// ---------- 全局安装 (KISAMA_DNS=on 时生效, require 期一次性执行) ----------
const _originalDnsLookup = dns.lookup;

function patchDnsLookup(secureDns, origLookup) {
  const orig = origLookup || _originalDnsLookup;
  return function lookup(hostname, options, callback) {
    if (typeof options === 'function') { callback = options; options = {}; }
    if (typeof hostname !== 'string' || !hostname || net.isIP(hostname)) {
      return orig.call(dns, hostname, options, callback);
    }
    const opts = options || {};
    let family = (typeof opts === 'object') ? (opts.family || 0) : (opts || 0);
    if (family === 'IPv4' || family === 'ipv4') family = 4;
    else if (family === 'IPv6' || family === 'ipv6') family = 6;
    else if (typeof family !== 'number') family = 0;
    const all = (typeof opts === 'object') && !!opts.all;
    secureDns.resolve(hostname, family).then((ips) => {
      if (ips === null) {
        // DoH 全部服务器失败 → 回落系统解析 (可用性优先, 限频告警)
        secureDns.warnFallback(hostname);
        return orig.call(dns, hostname, options, callback);
      }
      if (!ips.length) {
        // DoH 明确无记录: 不回落系统, 避免被污染解析"复活"
        const err = new Error(`getaddrinfo ENOTFOUND ${hostname} (secure dns: no record)`);
        err.code = 'ENOTFOUND';
        err.syscall = 'getaddrinfo';
        err.hostname = hostname;
        return callback(err);
      }
      if (all) {
        callback(null, ips.map(ip => ({ address: ip, family: net.isIP(ip) })));
      } else {
        callback(null, ips[0], net.isIP(ips[0]));
      }
    }).catch((err) => callback(err || new Error('secure dns internal error')));
  };
}

function installDnsHook(force = null) {
  // 按 KISAMA_DNS/KISAMA_DOH_SERVERS 安装全局 dns.lookup 钩子:
  // off (默认) 不做任何事; on 时包装 dns.lookup, 全部进程内出站解析改走 DoH。幂等。
  if (SecureDns._globalHook) return SecureDns._globalHook;
  const mode = String(force === null ? Config.DNS_MODE : force).trim().toLowerCase();
  if (mode !== 'on') return null;
  let servers = null;
  if (Config.DOH_SERVERS) {
    servers = Config.DOH_SERVERS.split(/[,\s]+/).map(s => s.trim()).filter(Boolean);
  }
  SecureDns._globalHook = new SecureDns({ servers });
  dns.lookup = patchDnsLookup(SecureDns._globalHook, _originalDnsLookup);
  Logger.info(`🌐 内置加密 DNS 已启用 (DoH): ${SecureDns._globalHook.servers.join(', ')}`);
  return SecureDns._globalHook;
}

installDnsHook();

// ============================================================================
// ============================================================================
// 🔑 临时密钥管理: 同一时刻仅维护一份有效密钥对 (与 Python 版 TempKeyManager 语义一致)
// - 有效期内重复查询返回同一密钥对 (幂等, 不重复生成)
// - 有效期内且 ttl 与当前密钥一致时重复获取返回同一密钥对;
//   ttl 变更或过期后自动生成新的密钥对, 旧密钥立即作废
// - 临时持有者: 用临时 ECDSA P-256 私钥签名请求, 用临时 ECIES 私钥解密响应
// ============================================================================
class TempKeyManager {
  constructor() {
    this._key = null;
    // 🔐 凭证生命周期钩子: tempkey 过期被检测到时触发一次长期密钥轮换
    this.onExpired = null;
  }

  getOrCreate(ttlHours) {
    this._expireCurrent();
    if (this._key) {
      if (this._key.ttl_seconds === ttlHours * 3600) {
        return this._key;
      }
      // 🔐 ttl 变更: 旧密钥提前作废, 与自然过期同一安全依据触发轮换
      const changedId = this._key.key_id;
      this._key = null;
      Logger.warn(`🔄 [TempKey] 请求 ttl 变更, 旧临时密钥提前作废: key_id=${changedId}`);
      if (typeof this.onExpired === 'function') {
        try { this.onExpired(); } catch (e) { Logger.error(`[TempKey] ttl 变更轮换失败: ${e.message}`); }
      }
    }
    this._key = this._generate(ttlHours);
    Logger.info(`🔑 [TempKey] 新临时密钥已生成: key_id=${this._key.key_id}, 有效期 ${ttlHours} 小时`);
    return this._key;
  }

  getActiveEcdsaVk() {
    this._expireCurrent();
    if (this._key) return this._key.ecdsa_vk;
    return null;
  }

  getActiveEciesPub() {
    this._expireCurrent();
    if (this._key) return this._key.ecies_pub;
    return null;
  }

  // 🔐 MCP Bearer Token 校验 (与临时密钥共用生命周期; 常量时间比较)
  validateMcpToken(token) {
    this._expireCurrent();
    if (!this._key || !this._key.mcp_token || typeof token !== 'string' || !token) return false;
    const a = Buffer.from(token, 'utf8');
    const b = Buffer.from(this._key.mcp_token, 'utf8');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }

  // internal: MCP 内部回环签名取当前有效临时密钥 grant
  getActiveGrant() {
    this._expireCurrent();
    return this._key;
  }

  // 🔐 tempkey 过期即作废, 并触发一次长期密钥轮换 (SESSION_KEY + 控制端 Noise 密钥对),
  // 使临时授权有效期内经 baseinfo 下发到外部的长期凭据立即失效。仅在过期后触发一次。
  _expireCurrent() {
    if (this._key && this._isExpired(this._key)) {
      const expiredId = this._key.key_id;
      this._key = null;
      Logger.warn(`🔄 [TempKey] 临时密钥已过期: key_id=${expiredId}`);
      if (typeof this.onExpired === 'function') {
        try { this.onExpired(); } catch (e) { Logger.error(`[TempKey] 过期轮换失败: ${e.message}`); }
      }
    }
  }

  _isExpired(key) {
    return Math.floor(Date.now() / 1000) >= key.expires_at;
  }

  _generate(ttlHours) {
    // 1. ECDSA 临时密钥对 (P-256 / prime256v1, PKCS#8 私钥 + SPKI 公钥 PEM 下发)
    const { privateKey, publicKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
    const ecdsaPrivatePem = privateKey.export({ type: 'pkcs8', format: 'pem' });
    const ecdsaPublicPem = publicKey.export({ type: 'spki', format: 'pem' });

    // 2. ECIES 临时密钥对 (secp256k1: 32字节私钥 + 65字节未压缩公钥, hex 下发)
    const eciesPriv = crypto.randomBytes(32);
    const eciesPub = Buffer.from(secp256k1.getPublicKey(eciesPriv, false));

    // 3. 短格式下发字段 (0.5.8, docs/API.MD 9.1): ECDSA 私钥标量 hex + 双曲线压缩公钥 Base64
    const ecdsaJwk = privateKey.export({ format: 'jwk' });
    const ecdsaSpkiDer = publicKey.export({ type: 'spki', format: 'der' });
    const ecdsaPub65 = ecdsaSpkiDer.subarray(ecdsaSpkiDer.length - 65);

    const now = Math.floor(Date.now() / 1000);
    const ttlSeconds = ttlHours * 3600;
    return {
      key_id: crypto.randomBytes(8).toString('hex'),
      created_at: now,
      expires_at: now + ttlSeconds,
      ttl_seconds: ttlSeconds,
      // 下发字段 (缺省全格式)
      ecdsa_private_key: ecdsaPrivatePem,
      ecdsa_public_key: ecdsaPublicPem,
      ecies_private_key: eciesPriv.toString('hex'),
      ecies_public_key: eciesPub.toString('hex'),
      // 下发字段 (format=short 短格式)
      ecdsa_private_hex: Buffer.from(ecdsaJwk.d, 'base64url').toString('hex'),
      ecdsa_public_b64: Buffer.from(p256.Point.fromBytes(ecdsaPub65).toBytes(true)).toString('base64'),
      ecies_public_b64: Buffer.from(secp256k1.getPublicKey(eciesPriv, true)).toString('base64'),
      // MCP Streamable HTTP Bearer Token (与临时密钥共用 TTL/生命周期; 扁平字段下发)
      mcp_token: crypto.randomBytes(32).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, ''),
      // 内存字段 (不下发)
      ecdsa_vk: publicKey,
      ecies_pub: eciesPub
    };
  }
}
// ============================================================================
// 🔐 加密模块: ECDSA签名验证 + ECIES加密
// ============================================================================
class CryptoManager {
  constructor(ecdsaPubkeyPem, eciesPubkeyB64) {
    this.ecdsaPubkey = null;
    this.eciesPubkey = null;

    if (ecdsaPubkeyPem) {
      try {
        const trimmedKey = ecdsaPubkeyPem.trim();

        // 1. 如果是标准的 PEM 格式包装，直接原生加载
        if (trimmedKey.startsWith('-----BEGIN')) {
          this.ecdsaPubkey = crypto.createPublicKey(trimmedKey);
        } else {
          // 🚀 将 Base64 字符串解码为原始字节流 Buffer
          const keyBytes = Buffer.from(trimmedKey, 'base64');
          
          // 使用 v2 版本的 fromBytes 完美加载公钥点
          const point = p256.Point.fromBytes(keyBytes);
          
          // ⚠️ 终极修复：使用 toBytes 获取 65 字节的非压缩数据 (0x04 + 32字节X + 32字节Y)
          const uncompressed = point.toBytes(false); 
          
          // 实现安全的 base64url 转换，严格剔除 +、/ 和 =
          const toBase64Url = (buf) => buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
          
          // 提取 X 和 Y 坐标 (跳过首字节 0x04 标识符)
          const xB64Url = toBase64Url(Buffer.from(uncompressed.slice(1, 33)));
          const yB64Url = toBase64Url(Buffer.from(uncompressed.slice(33, 65)));
          
          // 组装为标准的 JWK (JSON Web Key) 对象
          const jwk = {
            kty: 'EC',
            crv: 'P-256',
            x: xB64Url,
            y: yB64Url
          };
          
          // 直接转换为原生的 KeyObject，交给 Node.js 原生底层引擎处理
          this.ecdsaPubkey = crypto.createPublicKey({
            key: jwk,
            format: 'jwk'
          });
        }
      } catch (e) {
        Logger.error(`⚠️ ECDSA公钥加载失败: ${e.message}`);
        this.ecdsaPubkey = null;
      }
    }

    if (eciesPubkeyB64) {
      try {
        this.eciesPubkey = base64.toByteArray(eciesPubkeyB64.trim());
      } catch (e) {
        Logger.warn(`⚠️ ECIES公钥解码失败: ${e.message}`);
      }
    }
  }

  verifySignature(method, path, bodyHash, nonce, timestamp, authToken, tempVk = null) {
    // 🛡️ fail-closed：公钥未加载(缺失/解析失败)时一律拒绝，绝不放行 (DEBUG 模式不会进入本函数)
    if (!this.ecdsaPubkey) {
      throw new Error('ECDSA public key not loaded');
    }

    try {
      const ts = parseInt(timestamp);
      const now = Math.floor(Date.now() / 1000);
      if (Math.abs(now - ts) > Config.TIMESTAMP_WINDOW) {
        throw new Error(`Timestamp expired: diff=${Math.abs(now-ts)}s > ${Config.TIMESTAMP_WINDOW}s`);
      }

      // 🔐 安全修复：签名绑定 method/path/body 摘要，捕获的签名头无法改换请求体后重放。
      // 格式 (五版本一致): method\npath\nsha256hex(body)\nnonce\ntimestamp
      // 空请求体使用 sha256("")；/api/fileraw (大文件裸流) 统一按空请求体计算。
      const message = BuildSignatureMessage(method, path, bodyHash, nonce, timestamp);

      // 组合验签: 优先静态密钥, 无果再尝试当前有效临时密钥
      if (this._verifyWith(this.ecdsaPubkey, message, authToken)) {
        return 'static';
      }
      if (tempVk && this._verifyWith(tempVk, message, authToken)) {
        return 'temp';
      }
      throw new Error('Bad signature');

    } catch (e) {
      throw new Error(`Signature verification failed: ${e.message}`);
    }
  }

  _verifyWith(pubkey, message, authToken) {
    if (!pubkey) return false;
    try {
      const signature = base64.toByteArray(authToken);
      // 100% 纯原生验签
      const verify = crypto.createVerify('SHA256');
      verify.update(message);
      return verify.verify(pubkey, signature);
    } catch (e) {
      return false;
    }
  }

  /**
   * 加密响应数据
   * @param {Object|string} data 待加密数据
   * @param {Buffer} [pubkeyBuffer] 目标 ECIES 公钥 (临时密钥请求时传入临时公钥, 缺省用控制端静态公钥)
   */
  encryptResponse(data, pubkeyBuffer = null) {
    if (Config.DEBUG) {
      // 调试模式: 明文返回 (模式头由中间件出口统一盖 x-encrypted: false)
      return JSON.stringify(data);
    }
    if (!this.eciesPubkey) {
      // 🌟 x-encrypted 模式位规范 (docs/API.MD 2.3)：生产模式禁止明文回退，抛错转 500
      throw new Error('ECIES public key not initialized, cannot encrypt response');
    }

    try {
      const plaintextStr = JSON.stringify(data);
      const plaintextBuffer = Buffer.from(plaintextStr, 'utf-8');
      const pubKeyBuffer = pubkeyBuffer || Buffer.from(this.eciesPubkey);

      const ciphertext = ecies_encrypt(pubKeyBuffer, plaintextBuffer);

      return Buffer.from(ciphertext).toString('base64');

    } catch (e) {
      // 🌟 模式位规范：生产加密失败禁止明文回退，向上抛错由 express 错误处理转 500
      throw new Error(`ECIES response encryption failed: ${e.message}`);
    }
  }

  /**
   * 🔒 AES-256-GCM 解密
   */
  decryptData(encryptedBase64, rawKeyBuffer) {
    if (!rawKeyBuffer || rawKeyBuffer.length !== 32) {
      throw new Error("AES Decrypt Error: Key must be exactly 32 bytes for AES-256.");
    }

    try {
      const jsonStr = Buffer.from(encryptedBase64, 'base64').toString('utf8');
      const payload = JSON.parse(jsonStr);

      if (!payload.nonce || !payload.tag || !payload.ciphertext) {
        throw new Error("Missing required AES-GCM fields (nonce, tag, ciphertext) in payload.");
      }

      const iv = Buffer.from(payload.nonce, 'base64');
      const authTag = Buffer.from(payload.tag, 'base64');
      const ciphertext = Buffer.from(payload.ciphertext, 'base64');

      const decipher = crypto.createDecipheriv('aes-256-gcm', rawKeyBuffer, iv);
      decipher.setAuthTag(authTag);

      let decrypted = decipher.update(ciphertext, null, 'utf8');
      decrypted += decipher.final('utf8');

      return decrypted;
      
    } catch (e) {
      throw new Error(`AES Decrypt Error: ${e.message}`);
    }
  }

  // 🔐 encryptData: decryptData 的对称操作 (0.5.6 响应加密用, docs/API.MD 2.4)。
  // 输出 Base64(JSON{nonce, tag, ciphertext}), nonce 每次随机 12 字节, 与客户端 aes_gcm_open 契约一致。
  encryptData(plaintextBuffer, rawKeyBuffer) {
    if (!rawKeyBuffer || rawKeyBuffer.length !== 32) {
      throw new Error("AES Encrypt Error: Key must be exactly 32 bytes for AES-256.");
    }
    try {
      const iv = crypto.randomBytes(12);
      const cipher = crypto.createCipheriv('aes-256-gcm', rawKeyBuffer, iv);
      const ciphertext = Buffer.concat([cipher.update(plaintextBuffer), cipher.final()]);
      const authTag = cipher.getAuthTag();
      const payload = {
        nonce: iv.toString('base64'),
        tag: authTag.toString('base64'),
        ciphertext: ciphertext.toString('base64')
      };
      return Buffer.from(JSON.stringify(payload), 'utf8').toString('base64');
    } catch (e) {
      throw new Error(`AES Encrypt Error: ${e.message}`);
    }
  }
}
// ============================================================================
// 🛡️ 认证 + 加密中间件 (逻辑解耦修复版)
// ============================================================================
// 🔐 签名消息组装 (五版本统一): method\npath\nsha256hex(body)\nnonce\ntimestamp
// 空请求体使用 sha256("")；/api/fileraw (大文件裸流) 客户端与服务端统一按空请求体计算，
// 避免中间件整体缓冲大文件 (与 express.text 对 fileraw 的排除边界一致)。
function BuildSignatureMessage(method, path, bodyHash, nonce, timestamp) {
  if (!bodyHash) {
    bodyHash = crypto.createHash('sha256').update(Buffer.alloc(0)).digest('hex');
  }
  return `${method}\n${path}\n${bodyHash}\n${nonce}\n${timestamp}`;
}

function authEncryptMiddleware(cryptoManager, tempKeyManager = null) {
  return async (req, res, next) => {
    // === 阶段 0: 放行 WebSocket ===
    // 仅按路径前缀 /api/ws/ 放行；不可依据 Upgrade 头判断，否则普通请求伪造该头即可绕过全部认证
    if (req.path.startsWith('/api/ws/')) {
      return next();
    }

    // === 阶段 0.05: MCP Streamable HTTP (docs/mcp.MD) ===
    // Bearer Token 仅在 /mcp 与 /api/mcp 有效; 不进入原有签名/AES/加密链路, DEBUG 同样要求有效 Token
    if (req.path === '/mcp' || req.path === '/api/mcp') {
      if (req.method === 'OPTIONS') return next();
      if (req.method !== 'POST') {
        res.set('Allow', 'POST, OPTIONS');
        return res.status(405).json({ error: 'Method Not Allowed' });
      }
      const authHeader = req.headers['authorization'] || req.headers['Authorization'] || '';
      const match = /^Bearer\s+(\S+)$/i.exec(String(authHeader));
      const token = match ? match[1] : '';
      if (!tempKeyManager || !tempKeyManager.validateMcpToken(token)) {
        res.set('WWW-Authenticate', 'Bearer realm="kisama-mcp"');
        return res.status(401).json({ error: 'Unauthorized: invalid or expired MCP bearer token' });
      }
      req.is_authenticated = true;
      req.key_source = 'temp';
      req.mcp_authenticated = true;
      return next();
    }

    // === 阶段 0.1: /api/proxy/* 本地端口反代放行 (0.6.7) ===
    // 白名单唯一门禁 (Owner 拍板 2026-11-18, 与 hub 公开模型一致) —— 匿名放行不验签;
    // 端口白名单校验在路由/共享核心内 (拒绝 403 port_not_allowed 且不发起连接);
    // 认证头剥离在路由 handler 内保留; 此处不安装 send/end 拦截器 (响应字节保真)。
    // /api/proxy/config 管理端点不在此列 (控制暴露面, 必须验签)
    if ((req.path.startsWith('/api/proxy/') && !req.path.startsWith('/api/proxy/config'))
        || req.path.startsWith('/api/proxyws/')) {
      return next();
    }

    // === 阶段 0.5: 安装 x-encrypted 模式位出口拦截器（docs/API.MD 2.3）===
    // 必须先于 OPTIONS/HEAD 与 DEBUG 早退安装，确保 debug 一切响应恒 false、生产匿名响应不设头
    const originalSend = res.send;
    res.send = function(data) {
      // 📡 /api/proxy/* 本地端口反代 (0.6.7, docs/API.MD 11.2): 响应原样透传 ——
      // 不缓冲、不加密、不改写头, 上游 content-type 与字节保真 (请求侧验签照常)
      if (req.path.startsWith('/api/proxy/')) {
        return originalSend.call(this, data);
      }
      // 🌟 模式位规范：DEBUG 模式一切响应恒 false（Buffer 二进制体原样透传，仅盖头）
      if (Config.DEBUG) {
        const encoded = typeof data === 'string' ? data : (Buffer.isBuffer(data) ? data : JSON.stringify(data));
        res.set('x-encrypted', 'false');
        res.set('Content-Length', Buffer.byteLength(encoded).toString());
        return originalSend.call(this, encoded);
      }

      if (res.get('Content-Type') && res.get('Content-Type').includes('application/json')) {
        try {
          // 根据中间件最终确立的真伪身份标签，决定是否在出口裹上密文外衣
          if (req.is_authenticated) {
            let encoded;
            if (req.path === '/api/baseinfo') {
              // 🔐 0.5.6 (docs/API.MD 2.4): baseinfo 恒走 ECIES —— 密钥分发握手。
              // 按验签来源选择对应 ECIES 公钥: 静态密钥->静态公钥, 临时密钥->临时公钥
              const jsonData = typeof data === 'string' ? JSON.parse(data) : data;
              let targetPub = null;
              if (req.key_source === 'temp' && tempKeyManager) {
                targetPub = tempKeyManager.getActiveEciesPub();
              }
              const encryptedContent = cryptoManager.encryptResponse(jsonData, targetPub);
              encoded = typeof encryptedContent === 'string' ? encryptedContent : JSON.stringify(encryptedContent);
            } else {
              // 🔐 0.5.6: 其余认证端点用 session_key 对原始 JSON 字节做 AES-256-GCM 加密
              // (直接加密原始字节, 省一次 parse/stringify)
              const plainBuf = Buffer.isBuffer(data) ? data
                : (typeof data === 'string' ? Buffer.from(data, 'utf8') : Buffer.from(JSON.stringify(data), 'utf8'));
              encoded = cryptoManager.encryptData(plainBuf, Buffer.from(Config.SESSION_KEY, 'base64'));
            }

            res.set('x-encrypted', 'true');
            res.set('x-agent-version', Config.AGENT_VERSION);
            res.set('Content-Length', Buffer.byteLength(encoded, 'utf8').toString());
            return originalSend.call(this, encoded);
          } else {
            // 匿名放行路径（如未授权访问 baseinfo）：明文直出，不发送模式头（false 仅属于 DEBUG 模式）
            const encoded = typeof data === 'string' ? data : JSON.stringify(data);
            res.set('Content-Length', Buffer.byteLength(encoded, 'utf8').toString());
            return originalSend.call(this, encoded);
          }
        } catch (encryptErr) {
          // 🌟 模式位规范：生产加密失败 → 500 明示错误，禁止明文回退、不发送 x-encrypted
          if (!res.headersSent) {
            const errBody = JSON.stringify({ error: `Response encryption failed: ${encryptErr.message}` });
            res.status(500);
            res.set('Content-Type', 'application/json');
            res.set('Content-Length', Buffer.byteLength(errBody, 'utf8').toString());
            return originalSend.call(this, errBody);
          }
          throw encryptErr;
        }
      }
      return originalSend.call(this, data);
    };

    // 🌟 模式位规范兜底：DEBUG 模式下绕过 res.send 直出的响应（cors 预检 204、
    // express 默认 404 等经 res.end 直出的场景）也必须携带 false
    const originalEnd = res.end;
    res.end = function(...endArgs) {
      // /api/proxy/* 反代响应不盖章 (字节保真, 0.6.7 docs/API.MD 11.2)
      if (Config.DEBUG && !req.path.startsWith('/api/proxy/') && !res.get('x-encrypted')) {
        res.set('x-encrypted', 'false');
      }
      return originalEnd.apply(this, endArgs);
    };

    if (req.method === 'OPTIONS' || req.method === 'HEAD') {
      // 预检/探测无 JSON 体，拦截器不会盖章；DEBUG 模式在此显式补模式头
      if (Config.DEBUG) {
        res.set('x-encrypted', 'false');
      }
      return next();
    }

    // 🌟 1. 零信任原则：一进来默认所有人都是未认证状态 (false)
    req.is_authenticated = false;
    const bypassPaths = ['/api/baseinfo', '/api/status'];

    // 🌟 2. 优先判定 DEBUG 模式：如果为 true 直接拉满信任并放行（出口拦截器已就位，响应恒 false）
    if (Config.DEBUG) {
      req.is_authenticated = true;
      return next();
    }

    // === 阶段 1: 生产环境严格请求认证 (完全剔除了允许客户端通过请求头控制的 x-debug 后门) ===
    const nonce = req.headers['x-nonce'] || req.headers['X-Nonce'];
    const timestamp = req.headers['x-timestamp'] || req.headers['X-Timestamp'];
    const authToken = req.headers['x-auth-token'] || req.headers['X-Auth-Token'];

    // 认证头部缺失
    if (!nonce || !timestamp || !authToken) {
      if (bypassPaths.includes(req.path)) {
        return next(); // 允许匿名访问白名单，带着最初的 false 身份潜入下游业务
      } else {
        return res.status(401).json({ error: 'Missing auth headers' });
      }
    }

    // 🌟 3. 核心修复：直接执行真验签 (静态 + 有效期内临时密钥), 不再套用 if(req.is_authenticated) 的死锁外壳
    try {
      // 🔐 签名绑定 method/path/body 摘要：req.body 已由前置 express.text/urlencoded 解析
      // (fileraw 与 /api/proxy 数据面除外——大文件裸流与反代透传体 (任意二进制, docs/API.MD 11.2)
      // 统一按空 body 计算摘要; /api/proxy/config 管理端点无特例, 0.6.7 续批四起按十二节
      // v2 规范签真实 body —— 空体特例曾使按规范签名的面板 401)
      let bodyBuf = Buffer.alloc(0);
      if (req.path !== '/api/fileraw' && !(req.path.startsWith('/api/proxy/') && req.path !== '/api/proxy/config')) {
        if (Buffer.isBuffer(req.body)) bodyBuf = req.body;
        else if (typeof req.body === 'string') bodyBuf = Buffer.from(req.body, 'utf-8');
      }
      const bodyHash = bodyBuf.length > 0 ? crypto.createHash('sha256').update(bodyBuf).digest('hex') : '';
      const tempVk = tempKeyManager ? tempKeyManager.getActiveEcdsaVk() : null;
      const keySource = cryptoManager.verifySignature(req.method, req.path, bodyHash, nonce, timestamp, authToken, tempVk);
      
      // ✨ 唯一步骤：只有成功熬过高强度数字签名核验的请求，才配在这行将身份洗白为 true
      req.is_authenticated = true;
      req.key_source = keySource === 'temp' ? 'temp' : 'static';
      
    } catch (e) {
      if (bypassPaths.includes(req.path)) {
        return next(); // 验签失败但如果是白名单路由，保留其 false 标签匿名放行
      } else {
        return res.status(401).json({ error: `Signature verification failed: ${e.message}` });
      }
    }

    // === 阶段 1.5: 核心 Body 处理 (解密与安全反序列化) ===
    if (req.body && typeof req.body === 'string') {
      const isAesEncrypted = (req.headers['x-aes-encrypted'] || '').toLowerCase() === 'true';
      
      try {
        // 🌟 安全边界：只有通过认证(true)的请求，才准许动用密钥解密密文 Body
        if (isAesEncrypted && req.is_authenticated) {
          const rawKeyBuffer = Buffer.from(Config.SESSION_KEY, 'base64');
          const decryptedJsonStr = cryptoManager.decryptData(req.body, rawKeyBuffer);
          req.body = JSON.parse(decryptedJsonStr);
        } else if (req.body.startsWith('eyJ')) {
          const decodedStr = Buffer.from(req.body, 'base64').toString('utf-8');
          req.body = JSON.parse(decodedStr);
        } else if (req.body.trim().startsWith('{') || req.body.trim().startsWith('[')) {
          req.body = JSON.parse(req.body);
        } else {
          if (req.body.trim() === '') req.body = {};
        }
      } catch (e) {
        Logger.error(`💥 [Body Parse Error]: ${e.message}`);
        return res.status(400).json({ error: `Invalid body format: ${e.message}` });
      }
    }

    // （阶段 2 & 3 的响应模式位出口拦截器已前移至中间件入口安装，见阶段 0.5）
    next();
  };
}

// ============================================================================
// 📊 系统信息收集器
// ============================================================================
  class SystemInfoCollector {
    constructor() {
      this.lastNetworkStats = { rx: 0, tx: 0 };
      this.totalNetworkUp = 0;
      this.totalNetworkDown = 0;
      this.lastNetworkTime = Date.now() / 1000;
    }
    async getContainerMemory() {
    let total = null, used = null;

    try {
      // 1. 尝试 cgroup v2
      const limitStr = (await fsp.readFile('/sys/fs/cgroup/memory.max', 'utf8')).trim();
      total = limitStr === 'max' ? null : parseInt(limitStr, 10);
      used = parseInt((await fsp.readFile('/sys/fs/cgroup/memory.current', 'utf8')).trim(), 10);
    } catch {
      try {
        // 2. 尝试 cgroup v1
        total = parseInt((await fsp.readFile('/sys/fs/cgroup/memory/memory.limit_in_bytes', 'utf8')).trim(), 10);
        used = parseInt((await fsp.readFile('/sys/fs/cgroup/memory/memory.usage_in_bytes', 'utf8')).trim(), 10);
        if (total > 9223372036854771712) total = null;
      } catch {
        // 3. 非容器环境，直接走宿主机
        const hostMem = await si.mem();
        total = hostMem.total;
        used = hostMem.used;
      }
    }

    // 👇 【核心修改】如果容器没限制内存，用宿主机的物理内存上限代替 null
    if (total === null) {
      const hostMem = await si.mem();
      total = hostMem.total; 
      // 如果 cgroup 读取 used 失败了，才用宿主机的 used
      if (used === null || isNaN(used)) {
        used = hostMem.used;
      }
    }

    return {
      total,                                      // 不再是 null，而是容器限制值或宿主机总内存
      used,                                       // 当前已用内存
      available: total - used,                    // 不再是 null
      free: total - used,
      cached: 0,
      buffers: 0
    };
  }
  async getBasicInfo() {
    // 三组一次性探测 (不读写缓存; 路由层负责 P/T 分级缓存)
    const pInfo = await this.collectStaticInfo();
    const localInfo = await this.collectLocalInfo(pInfo.virtualization);
    const netInfo = await this.collectNetInfo();
    const info = SystemInfoCollector.assembleBaseInfo(pInfo, localInfo, netInfo);
    Logger.debug(`基础信息数据: ${JSON.stringify(info, null, 2)}`, 1);
    return info;
  }

  static assembleBaseInfo(pInfo, localInfo, netInfo) {
    // 字段顺序固定, 便于面板 diff; 凭证不在此处装配
    return {
      arch: pInfo.arch,
      cpu_cores: pInfo.cpu_cores,
      cpu_name: pInfo.cpu_name,
      disk_total: localInfo.disk_total,
      gpu_name: pInfo.gpu_name,
      ipv4: netInfo.ipv4 ?? null,
      ipv6: netInfo.ipv6 ?? null,
      mem_total: localInfo.mem_total,
      os: pInfo.os,
      kernel_version: pInfo.kernel_version,
      swap_total: localInfo.swap_total,
      version: pInfo.version,
      virtualization: pInfo.virtualization,
      marks: Array.isArray(pInfo.marks) ? [...pInfo.marks] : []
    };
  }

  static staticFallback() {
    return {
      arch: '', cpu_cores: 0, cpu_name: '', gpu_name: '',
      os: '', kernel_version: '', version: Config.AGENT_VERSION,
      virtualization: '', marks: []
    };
  }

  static localFallback() {
    return { disk_total: 0, mem_total: 0, swap_total: 0 };
  }

  static netFallback() {
    return { ipv4: null, ipv6: null };
  }

  async collectStaticInfo() {
    let cpu = {};
    let osInfo = {};
    try { cpu = await si.cpu(); } catch (e) { Logger.debug(`获取 CPU 信息失败: ${e.message}`, 1); }
    try { osInfo = await si.osInfo(); } catch (e) { Logger.debug(`获取 OS 信息失败: ${e.message}`, 1); }
    let virtualization = '';
    try { virtualization = await this._getVirtualization(); } catch (e) { Logger.debug(`获取虚拟化信息失败: ${e.message}`, 1); }
    return {
      arch: os.arch() || '',
      cpu_cores: cpu.cores || 0,
      cpu_name: SystemInfoCollector.resolveCpuName(cpu, SystemInfoCollector._procCpuInfoModelName()),
      gpu_name: '',
      os: SystemInfoCollector.resolveOsName(osInfo, SystemInfoCollector._osReleaseText()),
      kernel_version: osInfo.kernel || '',
      version: Config.AGENT_VERSION,
      virtualization: virtualization,
      marks: this.detectMarks()
    };
  }

  // CPU 名称兜底 (docs/API.MD 4.1): systeminformation 的 cpuBrandManufacturer 会无条件丢掉 brand 首词
  // (它假设首词是厂商名, 如 "AMD EPYC 9654 96-Core Processor" → "EPYC 9654 96-Core Processor")。在
  // 只报两词的虚拟化平台 (/proc/cpuinfo 的 model name 就是 "AMD EPYC", 无具体 SKU, 如 Prisma Compute 的
  // Unikraft 微虚机) 上, 该规则会把厂商名也丢掉 → "EPYC"。此处用 /proc/cpuinfo 的 model name 原串兜底:
  //   1. si.cpu().brand 为空 → 用 model name 原串 (非 Linux 或无 model name 时返回 '');
  //   2. brand 是"被剥掉厂商前缀后的裸型号" (manufacturer + ' ' + brand === model name, 且 brand 只有一个词
  //      —— 含空格或数字说明带 SKU/型号信息, 不属被误剥) → 返回 model name 原串 (如 "AMD EPYC", 对齐
  //      py/go 端直读 /proc/cpuinfo 的结果);
  //   3. 其余情况保持 si.cpu().brand 不变 (常规主机回归零变化)。
  // 纯函数, 供单测直接注入。
  static resolveCpuName(cpu, procModelName) {
    const brand = String((cpu && cpu.brand) || '').trim();
    const raw = String(procModelName || '').trim();
    if (!brand) return raw;
    if (!raw) return brand;
    const manufacturer = String((cpu && cpu.manufacturer) || '').trim();
    const norm = (s) => s.replace(/\s+/g, ' ').trim().toLowerCase();
    if (norm(raw) === norm(brand)) return raw;
    if (manufacturer && /^[^\s\d]+$/.test(brand)) {
      if (norm(raw) === norm(manufacturer) + ' ' + norm(brand)) return raw;
    }
    return brand;
  }

  // /proc/cpuinfo 的 model name 原串 (Linux; 文件缺失/不可读/无该字段时返回 '')
  static _procCpuInfoModelName() {
    if (process.platform !== 'linux') return '';
    try {
      const text = fs.readFileSync(path.join(SystemInfoCollector.MARKS_PROC_ROOT, 'cpuinfo'), 'utf8');
      for (const line of text.split('\n')) {
        const m = /^\s*model name\s*:\s*(.+?)\s*$/.exec(line);
        if (m) return m[1];
      }
    } catch (e) { Logger.debug(`读取 /proc/cpuinfo 失败: ${e.message}`, 1); }
    return '';
  }

  // OS 名称兜底 (docs/API.MD 4.1): systeminformation 的 osInfo 在 Linux 上靠子进程 `cat /etc/*-release
  // /usr/lib/os-release` 读发行版, distroless 平台没有 /bin/sh 与 cat (如 Prisma Compute) → distro/release
  // 恒为 "unknown"。此处直接以 fs 读 os-release (纯只读本地文件, 无子进程), 按 NAME + VERSION_ID 拼出与
  // si 常规输出同形的 "<发行版> <版本>":
  //   1. si 的 distro 与 release 均已知 (常规主机) → 原样返回 `${distro} ${release}`, 回归零变化;
  //   2. 否则解析 os-release 文本: name = NAME || ID, version = VERSION_ID (无则 VERSION 去掉重复的
  //      name 前缀) → `${name} ${version}`.trim(); 无 name 时用 PRETTY_NAME;
  //   3. 文本为空或解析不出 name 时回落到 si 原值 (保持旧行为)。
  // 纯函数, 供单测直接注入。
  static resolveOsName(osInfo, osReleaseText) {
    const siDistro = String((osInfo && osInfo.distro) || '').trim();
    const siRelease = String((osInfo && osInfo.release) || '').trim();
    const known = (v) => !!v && v.toLowerCase() !== 'unknown';
    if (known(siDistro) && known(siRelease)) return `${siDistro} ${siRelease}`;
    const f = SystemInfoCollector._parseOsRelease(osReleaseText);
    const name = f.NAME || f.ID || '';
    let version = f.VERSION_ID || '';
    if (!version && f.VERSION) {
      const v = f.VERSION;
      version = name && v.toLowerCase().startsWith(name.toLowerCase() + ' ')
        ? v.slice(name.length).trim()
        : v;
    }
    if (name) return `${name} ${version}`.trim();
    if (f.PRETTY_NAME) return f.PRETTY_NAME;
    return `${siDistro} ${siRelease}`.trim();
  }

  // os-release 的 KEY=VALUE 解析 (键名大写, 双/单引号去壳并还原双引号内转义; 非法行忽略)
  static _parseOsRelease(text) {
    const out = {};
    for (const line of String(text || '').split('\n')) {
      const s = line.trim();
      if (!s || s.startsWith('#')) continue;
      const eq = s.indexOf('=');
      if (eq <= 0) continue;
      const key = s.slice(0, eq).trim();
      if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) continue;
      let val = s.slice(eq + 1).trim();
      if (val.length >= 2 && val[0] === '"' && val[val.length - 1] === '"') {
        val = val.slice(1, -1).replace(/\\(["\\$`])/g, '$1');
      } else if (val.length >= 2 && val[0] === "'" && val[val.length - 1] === "'") {
        val = val.slice(1, -1);
      }
      out[key.toUpperCase()] = val;
    }
    return out;
  }

  // os-release 原文 (Linux; /etc/os-release 优先, 缺失则 /usr/lib/os-release; 均不可读返回 '')
  static _osReleaseText() {
    if (process.platform !== 'linux') return '';
    const candidates = [
      path.join(SystemInfoCollector.MARKS_ETC_ROOT, 'os-release'),
      path.join(SystemInfoCollector.MARKS_ROOT, 'usr', 'lib', 'os-release')
    ];
    for (const p of candidates) {
      try {
        const text = fs.readFileSync(p, 'utf8');
        if (text.trim()) return text;
      } catch (e) { /* 尝试下一个候选 */ }
    }
    return '';
  }

  async collectLocalInfo(virtualization) {
    let diskTotal = 0;
    try {
      diskTotal = (await si.fsSize())[0]?.size || 0;
    } catch (e) {
      Logger.debug(`获取磁盘总容量失败: ${e.message}`, 1);
    }
    let mem = { total: 0, swaptotal: 0 };
    try {
      mem = await this.getContainerMemory() || mem;
    } catch (e) {
      Logger.debug(`获取内存信息失败: ${e.message}`, 1);
    }
    return {
      disk_total: diskTotal,
      mem_total: mem.total || 0,
      swap_total: mem.swaptotal || 0
    };
  }

  async collectNetInfo() {
    const [v4, v6] = await Promise.allSettled([
      this.getPublicIpV4(),
      this.getPublicIpV6()
    ]);
    if (v4.status === 'rejected') Logger.debug(`获取 IPv4 失败: ${v4.reason}`, 1);
    if (v6.status === 'rejected') Logger.debug(`获取 IPv6 失败: ${v6.reason}`, 1);
    return {
      ipv4: v4.status === 'fulfilled' ? v4.value : null,
      ipv6: v6.status === 'fulfilled' ? v6.value : null
    };
  }

  // ---------------- 主机标记 marks 探测 (只读/无子进程/无网络, 见 API.MD 4.3) ----------------
  static MARKS_PROC_ROOT = '/proc';
  static MARKS_DEV_ROOT = '/dev';
  static MARKS_ETC_ROOT = '/etc';
  static MARKS_RUN_ROOT = '/run';
  static MARKS_ROOT = '/';

  detectMarks() {
    const marks = [];
    // 主机探测标记仅 Linux 语义; 配置类标记与平台无关 (docs/API.MD 4.3.1)
    if (process.platform === 'linux') {
      const probes = [
        ['root', () => this._markRoot()],
        ['kvm', () => this._markKvm()],
        ['pterodactyl', () => this._markPterodactyl()],
        ['systemd', () => this._markSystemd()],
        ['fuse', () => this._markFuse()],
        ['netadmin', () => this._markNetadmin()]
      ];
      for (const [name, probe] of probes) {
        try {
          if (probe()) marks.push(name);
        } catch (e) {
          Logger.debug(`marks 探测失败 [${name}]: ${e.message}`, 1);
        }
      }
    }
    // 配置类标记 (kstore/kmode1/kmode2/kmode3, docs/API.MD 4.3.8-4.3.16): agent 自身配置事实,
    // 非 Linux 同样输出; KMODE 已在 Config 归一化 (1q/1quic → '1', 2q/2quic → '2')
    const configProbes = [
      ['kstore', () => this._markKstore()],
      ['kmode1', () => this._markKmode1()],
      ['kmode2', () => this._markKmode2()],
      ['kmode3', () => this._markKmode3()]
    ];
    for (const [name, probe] of configProbes) {
      try {
        if (probe()) marks.push(name);
      } catch (e) {
        Logger.debug(`marks 探测失败 [${name}]: ${e.message}`, 1);
      }
    }
    // 仅输出标记名, 禁止打印 environ/mountinfo/passwd 原文
    Logger.debug(`marks 命中: ${marks.join(',') || '(none)'}`, 1);
    return marks;
  }

  _markKstore() {
    // 任务持久化已启用 (TaskStore.init 解析 KSTORE/KSTORE_KEY 的结果, 与 _resolve_config 同口径)
    return TaskStore.state.enabled === true;
  }

  _markKmode1() {
    // KMODE 配置为 1 (含 1q/1quic, Config 归一化后为 '1'; 隧道 + 域名文件 + stdin)
    return Config.KMODE === '1';
  }

  _markKmode2() {
    // KMODE 配置为 2 (含 2q/2quic, Config 归一化后为 '2'; 按配置值判定, 不校验 KNAME 生效条件)
    return Config.KMODE === '2';
  }

  _markKmode3() {
    // KMODE 配置为 3 (kisama-hub 出站隧道中继, docs/API.MD 十二)
    return Config.KMODE === '3';
  }

  _markRoot() {
    if (typeof process.geteuid !== 'function' || typeof process.getegid !== 'function') return false;
    return process.geteuid() === 0 && process.getegid() === 0;
  }

  _markKvm() {
    return SystemInfoCollector._charDeviceRW(
      path.join(SystemInfoCollector.MARKS_DEV_ROOT, 'kvm'), 10, 232);
  }

  _markFuse() {
    if (!SystemInfoCollector._charDeviceRW(
      path.join(SystemInfoCollector.MARKS_DEV_ROOT, 'fuse'), 10, 229)) return false;
    if (this._capEffBit(21)) return true;
    for (const relative of ['usr/bin/fusermount3', 'bin/fusermount3', 'usr/bin/fusermount', 'bin/fusermount']) {
      try {
        const st = fs.statSync(path.join(SystemInfoCollector.MARKS_ROOT, relative));
        if (st.isFile() && (st.mode & 0o4000) && (st.mode & 0o111)) return true;
      } catch { /* not present */ }
    }
    return false;
  }

  _markNetadmin() {
    // CapEff bit12 (CAP_NET_ADMIN): 可创建/配置网络接口并重定向流量; 不依据 root 推断
    return this._capEffBit(12);
  }

  _markPterodactyl() {
    // 强特征 1: mountinfo 源路径
    if (SystemInfoCollector._fileContains(
      path.join(SystemInfoCollector.MARKS_PROC_ROOT, 'self', 'mountinfo'),
      Buffer.from('/var/lib/pterodactyl/'))) return true;

    // 强特征 2: environ 同时含两个 P_SERVER_* 键
    for (const pid of ['self', '1']) {
      const raw = SystemInfoCollector._readLimited(
        path.join(SystemInfoCollector.MARKS_PROC_ROOT, pid, 'environ'));
      if (!raw) continue;
      const entries = raw.toString('utf8').split('\0');
      const hasUuid = entries.some(x => x.startsWith('P_SERVER_UUID='));
      const hasLocation = entries.some(x => x.startsWith('P_SERVER_LOCATION='));
      if (hasUuid && hasLocation) return true;
    }

    // 弱特征四条件必须全部满足
    const hostnameRaw = SystemInfoCollector._readLimited(
      path.join(SystemInfoCollector.MARKS_ETC_ROOT, 'hostname'));
    if (!hostnameRaw) return false;
    const hostname = hostnameRaw.toString('utf8').trim().toLowerCase();
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(hostname)) return false;
    try {
      if (!fs.statSync(path.join(SystemInfoCollector.MARKS_ROOT, 'home', 'container')).isDirectory()) return false;
    } catch { return false; }
    if (typeof process.geteuid !== 'function') return false;
    const euid = process.geteuid();
    const passwdRaw = SystemInfoCollector._readLimited(
      path.join(SystemInfoCollector.MARKS_ETC_ROOT, 'passwd'));
    if (!passwdRaw) return false;
    for (const line of passwdRaw.toString('utf8').split('\n')) {
      const fields = line.split(':');
      if (fields.length > 2 && Number(fields[2]) === euid) return false;
    }
    return fs.existsSync(path.join(SystemInfoCollector.MARKS_ROOT, '.dockerenv')) ||
      fs.existsSync(path.join(SystemInfoCollector.MARKS_RUN_ROOT, '.containerenv'));
  }

  _markSystemd() {
    try {
      if (!fs.statSync(path.join(SystemInfoCollector.MARKS_RUN_ROOT, 'systemd', 'system')).isDirectory()) return false;
    } catch { return false; }
    if (!fs.existsSync(path.join(SystemInfoCollector.MARKS_RUN_ROOT, 'systemd', 'private')) &&
        !fs.existsSync(path.join(SystemInfoCollector.MARKS_RUN_ROOT, 'dbus', 'system_bus_socket'))) return false;
    if (!SystemInfoCollector._systemctlLocatable()) return false;
    const commRaw = SystemInfoCollector._readLimited(
      path.join(SystemInfoCollector.MARKS_PROC_ROOT, '1', 'comm'));
    if (commRaw) {
      const comm = commRaw.toString('utf8').trim();
      if (comm) return comm.toLowerCase().includes('systemd');
    }
    try {
      const exe = fs.readlinkSync(path.join(SystemInfoCollector.MARKS_PROC_ROOT, '1', 'exe'));
      if (exe && !path.basename(exe).toLowerCase().includes('systemd')) return false;
    } catch { /* unreadable /proc/1/exe does not veto */ }
    return true;
  }

  _capEffBit(bit) {
    const raw = SystemInfoCollector._readLimited(
      path.join(SystemInfoCollector.MARKS_PROC_ROOT, 'self', 'status'));
    if (!raw) return false;
    for (const line of raw.toString('utf8').split('\n')) {
      if (line.startsWith('CapEff:')) {
        const fields = line.split(/\s+/);
        if (fields.length < 2) return false;
        try {
          return ((BigInt('0x' + fields[1]) >> BigInt(bit)) & 1n) === 1n;
        } catch { return false; }
      }
    }
    return false;
  }

  static _systemctlLocatable() {
    for (const relative of ['usr/bin/systemctl', 'bin/systemctl', 'usr/local/bin/systemctl']) {
      if (SystemInfoCollector._executable(path.join(SystemInfoCollector.MARKS_ROOT, relative))) return true;
    }
    for (const dir of (process.env.PATH || '').split(path.delimiter)) {
      if (dir && SystemInfoCollector._executable(path.join(dir, 'systemctl'))) return true;
    }
    return false;
  }

  static _executable(filePath) {
    try {
      const st = fs.statSync(filePath);
      return st.isFile() && (st.mode & 0o111) !== 0;
    } catch { return false; }
  }

  static _charDeviceRW(filePath, major, minor) {
    try {
      const st = fs.statSync(filePath);
      if (!st.isCharacterDevice()) return false;
      if (SystemInfoCollector._devMajor(st.rdev) !== major ||
          SystemInfoCollector._devMinor(st.rdev) !== minor) return false;
      const fd = fs.openSync(filePath, 'r+'); // O_RDWR
      try { return true; } finally { fs.closeSync(fd); }
    } catch { return false; }
  }

  static _devMajor(rdev) {
    // Linux dev_t: major = ((rdev >> 8) & 0xfff) | ((rdev >> 32) & ~0xfff)
    // JS 位运算只有 32 位, 这里用算术实现, 避免 >> 32 无效.
    const low = Math.floor(rdev / 256) % 4096;
    const high = Math.floor(rdev / 4294967296);
    return (low | (high & ~0xfff)) >>> 0;
  }

  static _devMinor(rdev) {
    // minor = (rdev & 0xff) | ((rdev >> 12) & 0xfff00)
    const low = rdev % 256;
    const high = Math.floor(rdev / 4096) % 0x100000 & 0xfff00;
    return (low | high) >>> 0;
  }

  static _readLimited(filePath, limit = 1024 * 1024) {
    let fd = null;
    try {
      fd = fs.openSync(filePath, 'r');
      const buf = Buffer.alloc(8192);
      const chunks = [];
      let total = 0;
      while (total < limit) {
        const n = fs.readSync(fd, buf, 0, Math.min(buf.length, limit - total), null);
        if (!n) break;
        chunks.push(Buffer.from(buf.subarray(0, n)));
        total += n;
      }
      return Buffer.concat(chunks);
    } catch {
      return null;
    } finally {
      if (fd !== null) { try { fs.closeSync(fd); } catch { /* ignore */ } }
    }
  }

  static _fileContains(filePath, needle, limit = 1024 * 1024, chunkSize = 8192) {
    let fd = null;
    try {
      fd = fs.openSync(filePath, 'r');
      const overlap = Math.max(0, needle.length - 1);
      const buf = Buffer.alloc(chunkSize);
      let previous = Buffer.alloc(0);
      let total = 0;
      while (total < limit) {
        const n = fs.readSync(fd, buf, 0, Math.min(chunkSize, limit - total), null);
        if (!n) break;
        total += n;
        const window = Buffer.concat([previous, buf.subarray(0, n)]);
        if (window.indexOf(needle) !== -1) return true;
        previous = overlap ? Buffer.from(window.subarray(Math.max(0, window.length - overlap))) : Buffer.alloc(0);
      }
      return false;
    } catch {
      return false;
    } finally {
      if (fd !== null) { try { fs.closeSync(fd); } catch { /* ignore */ } }
    }
  }

  getLocalIPv4() {
      const nets = os.networkInterfaces();
      for (const name of Object.keys(nets)) {
          for (const net of nets[name]) {
              // 兼容 Node.js < 18 ('IPv4') 和 >= 18 (4)
              const isIPv4 = net.family === 'IPv4' || net.family === 4;
              if (isIPv4 && !net.internal) {
                  if (!/^10\./.test(net.address) &&
                      !/^192\.168\./.test(net.address) &&
                      !/^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(net.address)) {
                      return net.address;
                  }
              }
          }
      }
      return null;
  }
  // 常规回显服务全失败后的兜底: Cloudflare /cdn-cgi/trace 大厂域名 (响应为 key=value 多行文本, 取 ip= 行)
  static PUBLIC_IP_FALLBACK_SERVICES = [
      'https://api.openai.com/cdn-cgi/trace',
      'https://api.anthropic.com/cdn-cgi/trace',
      'https://api.groq.com/cdn-cgi/trace',
      'https://api.mistral.ai/cdn-cgi/trace',
      'https://gateway.discord.gg/cdn-cgi/trace'
  ];

  extractIpFromBody(body) {
      const text = String(body == null ? '' : body).trim();
      for (const line of text.split(/\r?\n/)) {
          const s = line.trim();
          if (s.startsWith('ip=')) return s.slice(3).trim();
      }
      return text;
  }

  async getPublicIpV4() {
      
      // 外部服务 (常规回显 + 大厂 /cdn-cgi/trace 兜底)
      const services = [
          'https://api.ipify.org',
          'https://icanhazip.com',
          'https://checkip.amazonaws.com',
          'https://ifconfig.me/ip',
          'https://ipecho.net/plain',
          'https://ipinfo.io/ip',
          'https://myexternalip.com/raw',
          ...SystemInfoCollector.PUBLIC_IP_FALLBACK_SERVICES
      ];

      for (const service of services) {
          try {
              const ip = this.extractIpFromBody(await this.fetchIP(service,4));
              if (ip && this.isValidIPv4(ip)) {
                  return ip;
              }
          } catch (error) {
              continue;
          }
      }
      // 最后尝试本地接口
      const localIp = this.getLocalIPv4();
      if (localIp && this.isValidIPv4(localIp)) {
          return localIp;
      }
      return null;
  }
  getLocalIPv6() {
      const nets = os.networkInterfaces();
      for (const name of Object.keys(nets)) {
          for (const net of nets[name]) {
              // 兼容 Node.js < 18 ('IPv6') 和 >= 18 (6)
              const isIPv6 = net.family === 'IPv6' || net.family === 6;
              if (isIPv6 && !net.internal) {
                  // 过滤掉链路本地地址 (fe80::/10)
                  if (!net.address.toLowerCase().startsWith('fe80:')) {
                      return net.address;
                  }
              }
          }
      }
      return null;
  }
  async getPublicIpV6() {
      // 优先尝试本地接口
      const localIp = this.getLocalIPv6();

      if (localIp && this.isValidIPv6(localIp)) {
          return localIp;
      }

      // 回退到外部服务 (常规回显 + 大厂 /cdn-cgi/trace 兜底)
      const services = [
          'https://api6.ipify.org',
          'https://icanhazip.com',
          'https://v6.ident.me',
          ...SystemInfoCollector.PUBLIC_IP_FALLBACK_SERVICES
      ];

      for (const service of services) {
          try {
              const ip = this.extractIpFromBody(await this.fetchIP(service,6));
              if (ip && this.isValidIPv6(ip)) {
                  return ip;
              }
          } catch (error) {
              Logger.debug(`访问 ${service} 失败: ${error.message}`);
              continue;
          }
      }
      return null;
  }

  async fetchIP(url,family = 0) {
      return new Promise((resolve, reject) => {
          const https = require('https');
          const options = {
              timeout: 5000,
              family: family,
              headers: {
                  'Accept': 'text/plain'
              }
          };

          const req = https.get(url, options, (res) => {
              let data = '';
              
              // 检查状态码
              if (res.statusCode !== 200) {
                  reject(new Error(`HTTP ${res.statusCode}`));
                  return;
              }
              
              res.on('data', (chunk) => data += chunk);
              res.on('end', () => resolve(data.trim()));
          });
          
          req.on('error', reject);
          req.setTimeout(5000, () => {
              req.destroy();
              reject(new Error('请求超时'));
          });
      });
  }
  
  isValidIPv4(ip) {
      return /^(\d{1,3}\.){3}\d{1,3}$/.test(ip);
  }

  isValidIPv6(ip) {
      // 1. 语法校验：仅 16 进制与冒号且至少一个冒号 (v4-mapped "::ffff:1.2.3.4" 因含 '.' 天然被拒)
      if (!/^[0-9a-fA-F:]+$/.test(ip) || !ip.includes(':')) {
          return false;
      }

      // 2. 公网全局单播 (2000::/3) 前向校验: 首个 hextet 须以 2/3 开头且满 4 位,
      //    ULA(fc00::/7)/链路本地(fe80::/10)/多播(ff00::/8)/回环/未指定/站点本地全部拒报
      //    (对齐 java isGlobalUnicastIpv6Text / py ipaddress.is_global / go isValidIPv6)
      const first = ip.split(':')[0];
      return /^[23][0-9a-fA-F]{3}$/.test(first);
  }
  async getRealtimeInfo() {
    // 逐项兜底: systeminformation 的多数探测要起子进程 (cat /proc/…, ps, df), 在受限平台 (无 shell /
    // seccomp) 上会整体 reject。单个探测失败只让对应字段回退, 不再让 /api/status 整条路由 500
    const safe = async (fn, fallback, label) => {
      try {
        return await fn();
      } catch (e) {
        Logger.debug(`status 探测失败 [${label}]: ${e.message}`);
        return fallback;
      }
    };
    const [cpuLoad, mem, networkStats, load, processInfo, disk, connections] = await Promise.all([
      safe(() => si.currentLoad(), { currentLoad: 0, avgLoad: 0 }, 'currentLoad'),
      safe(() => si.mem(), { total: 0, active: 0, swaptotal: 0, swapused: 0 }, 'mem'),
      safe(() => si.networkStats(), [], 'networkStats'),
      safe(() => si.currentLoad(), { avgLoad: 0 }, 'load'),
      safe(() => si.processes(), { all: 0 }, 'processes'),
      safe(() => this._getDiskInfo(), { total: 0, used: 0 }, 'disk'),
      safe(() => this._getConnections(), { tcp: 0, udp: 0 }, 'connections'),
    ]);

    const network = networkStats[0] || { tx_bytes: 0, rx_bytes: 0 };
    const now = Date.now() / 1000;
    const timeDiff = now - this.lastNetworkTime;

    const currentUp = network.tx_bytes - this.lastNetworkStats.tx;
    const currentDown = network.rx_bytes - this.lastNetworkStats.rx;

    this.totalNetworkUp += currentUp;
    this.totalNetworkDown += currentDown;

    this.lastNetworkStats = { tx: network.tx_bytes, rx: network.rx_bytes };
    this.lastNetworkTime = now;

    return {
      cpu: { usage: Math.round(cpuLoad.currentLoad || 0) },
      ram: { total: mem.total || 0, used: mem.active || 0 },
      swap: { total: mem.swaptotal || 0, used: mem.swapused || 0 },
      load: {
        load1: Math.round((load.avgLoad || 0) * 100) / 100,
        load5: Math.round((load.avgLoad || 0) * 100) / 100,
        load15: Math.round((load.avgLoad || 0) * 100) / 100
      },
      disk,
      network: {
        up: Math.round(currentUp / timeDiff),
        down: Math.round(currentDown / timeDiff),
        totalUp: this.totalNetworkUp,
        totalDown: this.totalNetworkDown
      },
      connections,
      uptime: os.uptime(),
      process: (processInfo && processInfo.all) || 0,
      message: ''
    };
  }

  async _getVirtualization() {
      try {
          // 1. 检查特征文件 (最快速，命中率高)
          if (fs.existsSync('/.dockerenv')) {
              return 'Docker';
          }
          if (fs.existsSync('/run/.containerenv')) {
              return 'Podman'; // Podman 的专属特征文件
          }

          // 2. 检查 Cgroup (兼容 V1，并增加 containerd/kubepods 识别)
          if (fs.existsSync('/proc/1/cgroup')) {
              const cgroup = fs.readFileSync('/proc/1/cgroup', 'utf8').toLowerCase();
              if (cgroup.includes('docker') || cgroup.includes('containerd')) {
                  return 'Docker';
              } else if (cgroup.includes('kubepods')) {
                  return 'Kubernetes'; // K8s 环境
              } else if (cgroup.includes('lxc')) {
                  return 'LXC';
              }
          }

          // 3. 检查挂载点信息 (突破 Cgroup V2 限制的最有效方案)
          if (fs.existsSync('/proc/self/mountinfo')) {
              const mountinfo = fs.readFileSync('/proc/self/mountinfo', 'utf8');
              if (mountinfo.includes('/docker/containers/') || mountinfo.includes('workdir=/var/lib/docker')) {
                  return 'Docker';
              } else if (mountinfo.includes('/pods/') || mountinfo.includes('kubelet')) {
                  return 'Kubernetes';
              }
          }

          // 4. 检查初始进程的环境变量 (LXC 等有时会在这里暴露)
          if (fs.existsSync('/proc/1/environ')) {
              const environ = fs.readFileSync('/proc/1/environ', 'utf8');
              if (environ.includes('container=lxc')) {
                  return 'LXC';
              }
          }

          // 5. 检查硬件级/系统级虚拟化 (KVM/QEMU)
          if (fs.existsSync('/proc/cpuinfo')) {
              const cpuinfo = fs.readFileSync('/proc/cpuinfo', 'utf8');
              if (cpuinfo.includes('QEMU') || cpuinfo.includes('KVM')) {
                  return 'QEMU';
              }
          }
      } catch (error) {
          // 建议在调试阶段把错误打出来，比如文件权限问题：
          // console.error("❌ 获取虚拟化信息失败:", error.message);
      }
      
      return 'None';
  }

  async _getDiskInfo() {
    try {
      const disks = await si.fsSize();
      
      // 过滤掉内存盘、联合文件系统以及重复的 loop 设备
      const validDisks = disks.filter(disk => {
        return disk.size > 0 && 
              disk.type !== 'tmpfs' && 
              disk.type !== 'overlay' && 
              disk.fs.startsWith('/dev/'); // 只保留真正的 /dev/ 块设备
      });

      const total = validDisks.reduce((sum, disk) => sum + disk.size, 0);
      const used = validDisks.reduce((sum, disk) => sum + disk.used, 0);
      
      return { total, used };
    } catch {
      return { total: 0, used: 0 };
    }
  }

  async _getConnections() {
    try {
      const networkConnections = await si.networkConnections();
      const tcp = networkConnections.filter(conn => conn.protocol === 'tcp').length;
      const udp = networkConnections.filter(conn => conn.protocol === 'udp').length;
      return { tcp, udp };
    } catch {
      return { tcp: 0, udp: 0 };
    }
  }
}

// ============================================================================
// 🛠️ 命令执行器
// ============================================================================
class CommandExecutor {
  // 输出上限: 与改造前 exec() 的 maxBuffer 一致 (超限即终止子进程, 按既有口径记作 timeout)
  static MAX_OUTPUT = 10 * 1024 * 1024;

  // 缺省工作目录: agent 自己的工作目录; 它对当前用户不可进入时 (非 root 进程继承了 root 的启动目录,
  // 容器平台常见) 退到可访问的目录 —— 否则显式传给 spawn 的 cwd 会让每条命令都死在 chdir 的 EACCES 上
  static defaultCwd() {
    for (const dir of [process.cwd(), resolveSafeCwd(), os.tmpdir()]) {
      try {
        fs.accessSync(dir, fs.constants.R_OK | fs.constants.X_OK);
        return dir;
      } catch (e) { /* 不可进入, 看下一个 */ }
    }
    return process.cwd();
  }

  static async execute(cmd, options = {}) {
    const { cwd = CommandExecutor.defaultCwd(), env = {}, timeout = Config.Rtimeout } = options;

    if (process.platform === 'win32') {
      // Windows: 维持 exec() (缺省 shell = ComSpec), 与改造前逐字一致
      return new Promise((resolve) => {
        const startTime = Date.now();

        const child = exec(cmd, {
          cwd,
          env: { ...process.env, ...env },
          timeout: timeout * 1000,
          maxBuffer: CommandExecutor.MAX_OUTPUT // 10MB
        }, (error, stdout, stderr) => {
          const duration = Date.now() - startTime;
          const timeoutOccurred = error && error.killed && error.signal;

          let result = stdout || '';
          if (stderr) result += stderr;

          let exitcode = 0;
          if (error) {
            if (timeoutOccurred) {
              exitcode = 124;
            } else if (typeof error.code === 'number') {
              exitcode = error.code;
            } else {
              exitcode = -1;
            }
          }

          resolve({
            result,
            exitcode,
            timeout: timeoutOccurred,
            cmd
          });
        });
      });
    }

    // POSIX: shell 规格 (含 EXEC_SHELL 语义与 rootfs 自举) 统一取自 Shell。系统无 shell 时此前只回
    // {result:'', exitcode:-1}, 原因既不返回也不记日志 —— 现在把原因与处置提示写进 result
    const shellReady = await Shell.ensureBounded();
    if (shellReady === null) {
      return {
        result: '[ERROR] 环境自举尚未完成 (shell 仍不可用), 请稍后重试',
        exitcode: -1,
        timeout: false,
        cmd
      };
    }
    const argv = Shell.commandArgv(cmd);
    if (!argv) {
      return {
        result: `[ERROR] 无可用 shell (${Shell.reason || 'none'}): 请设置 EXEC_SHELL=<shell 路径>, 或 EXEC_SHELL=false 直接按 argv 执行`,
        exitcode: -1,
        timeout: false,
        cmd
      };
    }
    if (!argv.length) {
      return { result: '[ERROR] 空命令', exitcode: -1, timeout: false, cmd };
    }
    const outcome = await CommandExecutor.spawnCollect(argv, { cwd, env: { ...process.env, ...env }, timeout });
    return { result: outcome.result, exitcode: outcome.exitcode, timeout: outcome.timeout, cmd };
  }

  // 启动失败的统一文案 (对齐 py 把异常文本回给控制端的习惯): 带错误码与工作目录 —— EACCES/ENOENT 多半是
  // 工作目录不可进入或程序不存在, 没有 cwd 的话无从排查
  static spawnError(file, e, cwd) {
    const hint = e && e.code === 'EACCES' ? ' (工作目录不可进入, 或该程序无执行权限)' : e && e.code === 'ENOENT' ? ' (程序或其解释器不存在)' : '';
    return `[ERROR] spawn ${file} ${(e && (e.code || e.message)) || e}${cwd ? ` (cwd=${cwd})` : ''}${hint}`;
  }

  // 显式 spawn 并收集输出: 不依赖 exec() 的 shell 选项 (Node 与 Bun 对其实现不一致)。返回形态与既有
  // 语义一致 —— 超时 / 输出超限 → 124 + timeout:true; 被信号杀死 (非我方终止) 或启动失败 → -1
  static spawnCollect(argv, { cwd, env, timeout }) {
    return new Promise((resolve) => {
      const startTime = Date.now();
      let child;
      try {
        child = spawn(argv[0], argv.slice(1), { cwd, env, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
      } catch (e) {
        resolve({ result: CommandExecutor.spawnError(argv[0], e, cwd), exitcode: -1, timeout: false });
        return;
      }
      const chunks = [];
      let size = 0;
      let killed = false;                 // 超时或输出超限后由我方终止 → 按既有口径记作 timeout
      const collect = () => Buffer.concat(chunks).toString('utf8');
      const stop = () => {
        if (settled) return;
        if (child.exitCode !== null || child.signalCode !== null) {
          // 子进程已退出 (管道可能仍被后代进程持有): 不再干等管道关闭。输出超限仍按既有口径记作 124,
          // 否则按已收集的输出与真实退出码结算 (改造前 exec() 在这种形态下会一直挂到后代进程退出)
          finish(killed
            ? { result: collect(), exitcode: 124, timeout: true }
            : { result: collect(), exitcode: child.exitCode === null ? -1 : child.exitCode, timeout: false });
          return;
        }
        killed = true;
        try { child.kill('SIGTERM'); } catch (e) { /* 已退出 */ }
        // 改造前 exec() 只发一次 TERM, 子进程忽略 TERM 就永久挂起; 这里 5 秒后补 KILL
        setTimeout(() => { try { if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL'); } catch (e) { /* 已退出 */ } }, 5000).unref();
      };
      const push = (chunk) => {
        if (size >= CommandExecutor.MAX_OUTPUT) return;
        size += chunk.length;
        chunks.push(chunk);
      };
      let settled = false;
      const finish = (payload) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(payload);
      };
      const timer = setTimeout(stop, timeout * 1000);
      child.stdout.on('data', (c) => { push(c); if (size >= CommandExecutor.MAX_OUTPUT) stop(); });
      child.stderr.on('data', (c) => { push(c); if (size >= CommandExecutor.MAX_OUTPUT) stop(); });
      child.on('error', (e) => {
        finish({ result: CommandExecutor.spawnError(argv[0], e, cwd), exitcode: -1, timeout: false });
      });
      child.on('close', (code) => {
        finish(killed
          ? { result: collect(), exitcode: 124, timeout: true }
          : { result: collect(), exitcode: code === null ? -1 : code, timeout: false });
      });
    });
  }
}

// ============================================================================
// 路径归属校验: 判断 p 是否位于 base 目录之内 (基于 realpath)。
// 唯一消费场景: 解压时校验条目规范化后的目标路径不逃出目标目录 dest (防 zip-slip)。
// 对尚不存在的目标 (解压写出路径), 校验其最深已存在祖先的 realpath, 剩余段为纯名称拼接。
// FILE_ROOT 仅作相对路径基准, 不再作为绝对路径访问沙箱。
// ============================================================================
function isPathInsideDirectory(p, base) {
  try {
    const baseReal = fs.realpathSync.native(path.resolve(base));
    const abs = path.resolve(p);
    let probe = abs;
    while (true) {
      try {
        fs.lstatSync(probe);
        break;
      } catch (e) {
        if (e.code !== 'ENOENT' && e.code !== 'ENOTDIR') throw e;
        const parent = path.dirname(probe);
        if (parent === probe) return false; // 已到文件系统根仍未命中 (盘符不存在等)
        probe = parent;
      }
    }
    const realProbe = fs.realpathSync.native(probe);
    const relProbe = path.relative(baseReal, realProbe);
    if (relProbe === '..' || relProbe.startsWith(`..${path.sep}`) || path.isAbsolute(relProbe)) return false;
    const remainder = path.relative(probe, abs);
    if (remainder && (remainder === '..' || remainder.startsWith(`..${path.sep}`) || path.isAbsolute(remainder))) return false;
    return true;
  } catch (e) {
    return false;
  }
}

// ============================================================================
// 🗜️ ZIP 归档器 (0.5.4, docs/API.MD 端点 12.1/12.2): Node 标准库无 zip 归档支持,
//    基于 zlib 手写精简 ZIP 读写 (不引入新依赖)。仅支持 store(0)/deflate(8),
//    加密条目与 zip64 条目在解压时跳过并计入 skipped。
// ============================================================================
class ZipArchiver {
  static ZIP_MAX_ENTRIES = 20000;                 // 限额: 条目数
  static ZIP_MAX_TOTAL_BYTES = 512 * 1024 * 1024; // 限额: 解压总 uncompressed 字节
  static ZIP_MAX_LISTED_FILES = 500;              // 响应 files 列表上限, 超出 files_truncated=true

  static _crcTable = null;

  static _crc32(buf) {
    if (!ZipArchiver._crcTable) {
      const table = new Int32Array(256);
      for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
        table[n] = c;
      }
      ZipArchiver._crcTable = table;
    }
    const table = ZipArchiver._crcTable;
    let crc = -1;
    for (let i = 0; i < buf.length; i++) crc = (crc >>> 8) ^ table[(crc ^ buf[i]) & 0xFF];
    return (crc ^ -1) >>> 0;
  }

  static _dosDateTime(d) {
    const time = ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)) & 0xFFFF;
    const date = (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()) & 0xFFFF;
    return { time, date };
  }

  // 流式写入器: add() 逐条写 local header+数据 (文件数据不整体驻留内存),
  // close() 追加 central directory + EOCD。返回写入条目数。
  static openWriter(zipPath) {
    const fd = fs.openSync(zipPath, 'w');
    const centralParts = [];
    let offset = 0;
    let count = 0;
    const writeAll = (buf) => {
      let written = 0;
      while (written < buf.length) written += fs.writeSync(fd, buf, written, buf.length - written);
    };
    return {
      add(name, data, mtime, isDir = false) {
        if (count >= ZipArchiver.ZIP_MAX_ENTRIES) return false;
        const nameBuf = Buffer.from(name, 'utf8');
        data = data || Buffer.alloc(0);
        const crc = isDir ? 0 : ZipArchiver._crc32(data);
        let method = 0;
        let payload = data;
        if (!isDir && data.length > 0) {
          const deflated = zlib.deflateRawSync(data, { level: 6 });
          if (deflated.length < data.length) { method = 8; payload = deflated; }
        }
        const { time, date } = ZipArchiver._dosDateTime(mtime || new Date());
        const local = Buffer.alloc(30);
        local.writeUInt32LE(0x04034b50, 0); // local file header signature
        local.writeUInt16LE(20, 4);         // version needed to extract
        local.writeUInt16LE(0x0800, 6);     // flags: bit11 UTF-8 名称
        local.writeUInt16LE(method, 8);
        local.writeUInt16LE(time, 10);
        local.writeUInt16LE(date, 12);
        local.writeUInt32LE(crc, 14);
        local.writeUInt32LE(payload.length, 18);
        local.writeUInt32LE(data.length, 22);
        local.writeUInt16LE(nameBuf.length, 26);
        local.writeUInt16LE(0, 28);
        writeAll(local);
        writeAll(nameBuf);
        writeAll(payload);

        const central = Buffer.alloc(46);
        central.writeUInt32LE(0x02014b50, 0); // central directory signature
        central.writeUInt16LE(20, 4);         // version made by
        central.writeUInt16LE(20, 6);         // version needed
        central.writeUInt16LE(0x0800, 8);
        central.writeUInt16LE(method, 10);
        central.writeUInt16LE(time, 12);
        central.writeUInt16LE(date, 14);
        central.writeUInt32LE(crc, 16);
        central.writeUInt32LE(payload.length, 20);
        central.writeUInt32LE(data.length, 24);
        central.writeUInt16LE(nameBuf.length, 28);
        central.writeUInt16LE(0, 30);
        central.writeUInt16LE(0, 32);
        central.writeUInt16LE(0, 34);
        central.writeUInt16LE(0, 36);
        central.writeUInt32LE(isDir ? 0x10 : 0, 38); // external attrs (dir bit)
        central.writeUInt32LE(offset, 42);
        centralParts.push(central, nameBuf);
        offset += 30 + nameBuf.length + payload.length;
        count++;
        return true;
      },
      close() {
        let writeError;
        try {
          const centralBuf = Buffer.concat(centralParts);
          const eocd = Buffer.alloc(22);
          eocd.writeUInt32LE(0x06054b50, 0); // EOCD signature
          eocd.writeUInt16LE(0, 4);
          eocd.writeUInt16LE(0, 6);
          eocd.writeUInt16LE(count, 8);
          eocd.writeUInt16LE(count, 10);
          eocd.writeUInt32LE(centralBuf.length, 12);
          eocd.writeUInt32LE(offset, 16);
          eocd.writeUInt16LE(0, 20);
          writeAll(centralBuf);
          writeAll(eocd);
        } catch (e) {
          writeError = e;
        }
        try { fs.closeSync(fd); } catch (e) {
          if (!writeError) throw e;
        }
        if (writeError) throw writeError;
        return count;
      },
    };
  }

  // 解析 zip: 返回 [{ name, isDir, method, crc, size, compressedSize, encrypted, zip64, data|null }]
  // 非法 zip (无 EOCD) 抛 Error; data 仅对可解条目填充
  static parse(zipPath) {
    const buf = fs.readFileSync(zipPath);
    let eocd = -1;
    const minEocd = Math.max(0, buf.length - (65535 + 22));
    for (let i = buf.length - 22; i >= minEocd; i--) {
      if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error('Not a zip file');
    const count = buf.readUInt16LE(eocd + 10);
    const cdSize = buf.readUInt32LE(eocd + 12);
    const cdOffset = buf.readUInt32LE(eocd + 16);
    const entries = [];
    let p = cdOffset;
    const cdEnd = cdOffset + cdSize;
    for (let i = 0; i < count && p + 46 <= cdEnd; i++) {
      if (buf.readUInt32LE(p) !== 0x02014b50) break;
      const flags = buf.readUInt16LE(p + 8);
      const method = buf.readUInt16LE(p + 10);
      const crc = buf.readUInt32LE(p + 16);
      const compressedSize = buf.readUInt32LE(p + 20);
      const size = buf.readUInt32LE(p + 24);
      const nameLen = buf.readUInt16LE(p + 28);
      const extraLen = buf.readUInt16LE(p + 30);
      const commentLen = buf.readUInt16LE(p + 32);
      const attrs = buf.readUInt32LE(p + 38);
      const localOffset = buf.readUInt32LE(p + 42);
      const name = buf.slice(p + 46, p + 46 + nameLen).toString('utf8');
      p += 46 + nameLen + extraLen + commentLen;
      const entry = {
        name,
        isDir: name.endsWith('/') || (attrs & 0x10) !== 0,
        method, crc, size, compressedSize,
        encrypted: (flags & 0x1) !== 0,
        zip64: compressedSize === 0xFFFFFFFF || size === 0xFFFFFFFF || localOffset === 0xFFFFFFFF,
        data: null,
      };
      // local header 的 name/extra 长度可能与 central 不同, 须按其自身字段定位数据
      if (!entry.isDir && !entry.encrypted && !entry.zip64) {
        if (localOffset + 30 <= buf.length && buf.readUInt32LE(localOffset) === 0x04034b50) {
          const lhNameLen = buf.readUInt16LE(localOffset + 26);
          const lhExtraLen = buf.readUInt16LE(localOffset + 28);
          const dataStart = localOffset + 30 + lhNameLen + lhExtraLen;
          if (dataStart + compressedSize <= buf.length) {
            entry.data = buf.slice(dataStart, dataStart + compressedSize);
          }
        }
      }
      entries.push(entry);
    }
    return entries;
  }

  // 解出单条目; 不支持的压缩方法或损坏数据抛 Error, 由调用方返回 500。
  static inflate(entry) {
    if (entry.method === 0) return entry.data;
    if (entry.method === 8) {
      return zlib.inflateRawSync(entry.data, { maxOutputLength: ZipArchiver.ZIP_MAX_TOTAL_BYTES + 1 });
    }
    throw new Error(`Unsupported zip method: ${entry.method}`);
  }
}

// 文件系统 errno 的稳定语义映射; 原始 message 仍由调用方保留, 供控制端区分只读/权限/磁盘满等失败。
function fileErrorReason(err) {
  switch (err && err.code) {
    case 'EROFS': return 'read_only_file_system';
    case 'EACCES':
    case 'EPERM': return 'permission_denied';
    case 'ENOTDIR': return 'not_a_directory';
    case 'EEXIST': return 'file_exists';
    case 'ENOENT': return 'not_found';
    case 'ENOSPC': return 'no_space';
    default: return 'unknown';
  }
}

class FileRequestError extends Error {
  constructor(message, status = 500, cause) {
    super(message, cause ? { cause } : undefined);
    this.status = status;
    this.reason = fileErrorReason(cause || this);
  }
}

// ============================================================================
// 📁 文件管理器
// ============================================================================
class FileManager {
  // move/copy 共用的可测试聚合: 非空全成功 ok, 部分成功 partial, 零成功或空批次 error。
  static batchResult(results) {
    const list = Array.isArray(results) ? results : [];
    const total = list.length;
    const success = list.filter(item => item && item.status === 'ok').length;
    const failed = total - success;
    let status = 'ok';
    let message = '';
    if (total === 0) {
      status = 'error';
      message = 'No operations requested';
    } else if (success === 0) {
      status = 'error';
      message = `All ${total} operations failed`;
    } else if (failed > 0) {
      status = 'partial';
      message = `${failed} of ${total} operations failed`;
    }
    const response = { status, total, success, results: list };
    if (message) response.message = message;
    return response;
  }

  // mountinfo 使用 POSIX 路径与 \ooo 转义; 返回 undefined 表示未知, false 才表示已确认挂载为 rw。
  static _mountReadOnlyFromMountInfo(targetPath, mountInfoText) {
    if (targetPath == null || mountInfoText == null) return undefined;
    const target = path.posix.normalize(String(targetPath));
    if (!path.posix.isAbsolute(target)) return undefined;
    const text = Buffer.isBuffer(mountInfoText) ? mountInfoText.toString('utf8') : String(mountInfoText);
    const escapes = { '040': ' ', '011': '\t', '012': '\n', '134': '\\' };
    let bestLength = -1;
    let result;
    for (const line of text.split(/\r?\n/)) {
      const fields = line.trim().split(/\s+/);
      if (fields.length < 6 || !fields[4]) continue;
      const decodedMountPoint = fields[4].replace(/\\(040|011|012|134)/g, (_, code) => escapes[code]);
      const mountPoint = path.posix.normalize(decodedMountPoint);
      if (!path.posix.isAbsolute(mountPoint)) continue;
      const prefix = mountPoint === '/' ? '/' : mountPoint.replace(/\/+$/, '') + '/';
      if (target !== mountPoint && !target.startsWith(prefix)) continue;
      if (mountPoint.length <= bestLength) continue;
      result = fields[5].split(',').includes('ro');
      bestLength = mountPoint.length;
    }
    return result;
  }

  static async listFiles(dirPath, recursive = false) {
    const fullPath = path.resolve(Config.FILE_ROOT, dirPath || '.');

    if (!fs.existsSync(fullPath)) {
      throw new Error('Path not found');
    }

    const files = [];

    const traverse = (currentPath) => {
      const items = fs.readdirSync(currentPath);
      for (const item of items) {
        const itemPath = path.join(currentPath, item);
        const stats = fs.statSync(itemPath);

        const fileInfo = new FileInfo();
        fileInfo.name = item;
        fileInfo.path = path.relative(Config.FILE_ROOT, itemPath);
        fileInfo.type = stats.isDirectory() ? 'directory' : 'file';
        fileInfo.size = stats.size;
        fileInfo.mtime = stats.mtime.toISOString();
        fileInfo.mode = this._formatMode(stats.mode, stats.isDirectory());
        fileInfo.mode_octal = `0o${(stats.mode & 0o777).toString(8)}`;
        fileInfo.owner = `${stats.uid}:${stats.gid}`;

        files.push(fileInfo);

        if (recursive && stats.isDirectory()) {
          traverse(itemPath);
        }
      }
    };

    traverse(fullPath);
    return files;
  }

  static async getFilePermissions(paths) {
    const results = [];
    let mountInfoText = null;
    if (process.platform === 'linux') {
      try { mountInfoText = fs.readFileSync('/proc/self/mountinfo', 'utf8'); }
      catch (e) { /* 读取失败时保持未知, 不伪造 mount_readonly:false */ }
    }

    for (const filePath of paths) {
      const fullPath = path.resolve(Config.FILE_ROOT, filePath);

      try {
        const stats = fs.statSync(fullPath);
        const readable = this._checkAccess(fullPath, fs.constants.R_OK);
        const writable = this._checkAccess(fullPath, fs.constants.W_OK);
        const executable = this._checkAccess(fullPath, fs.constants.X_OK);

        const authInfo = new AuthorityInfo();
        authInfo.path = path.relative(Config.FILE_ROOT, fullPath);
        authInfo.name = path.basename(fullPath);
        authInfo.mode = this._formatMode(stats.mode, stats.isDirectory());
        authInfo.mode_octal = `0o${(stats.mode & 0o777).toString(8)}`;
        authInfo.type = stats.isDirectory() ? 'directory' : 'file';
        authInfo.readable = readable;
        authInfo.writable = writable;
        authInfo.executable = executable;

        if (mountInfoText !== null) {
          let realPath;
          try { realPath = fs.realpathSync.native(fullPath); } catch (e) { /* 无法解析时省略 */ }
          if (realPath) {
            const mountReadonly = this._mountReadOnlyFromMountInfo(realPath, mountInfoText);
            if (mountReadonly !== undefined) authInfo.mount_readonly = mountReadonly;
          }
        }

        results.push(authInfo);
      } catch (e) {
        // skip inaccessible files
      }
    }

    return results;
  }

  static _checkAccess(fullPath, mode) {
    try {
      fs.accessSync(fullPath, mode);
      return true;
    } catch {
      return false;
    }
  }

  static _parseMode(mode) {
    if (typeof mode === 'number') {
      return mode;
    }

    if (typeof mode === 'string') {
      const cleaned = mode.trim();
      if (/^[0-7]{3,4}$/.test(cleaned)) {
        return parseInt(cleaned, 8);
      }
    }

    throw new Error('Unsupported permission format, only octal strings are supported');
  }

  static _formatMode(mode, isDirectory) {
    const type = isDirectory ? 'd' : '-';
    const flags = ['r', 'w', 'x'];
    const perm = (mode & 0o777).toString(8).padStart(3, '0');
    let result = type;

    for (const digit of perm) {
      const value = parseInt(digit, 10);
      result += flags.map((flag, index) => (value & (4 >> index) ? flag : '-')).join('');
    }

    return result;
  }

  static async setFilePermissions(permissions, recursive = false) {
    const results = [];

    for (const [filePath, modeStr] of Object.entries(permissions)) {
      const fullPath = path.resolve(Config.FILE_ROOT, filePath);

      try {
        const mode = this._parseMode(modeStr);
        const applyMode = (targetPath) => {
          fs.chmodSync(targetPath, mode);
        };

        if (recursive && fs.existsSync(fullPath) && fs.statSync(fullPath).isDirectory()) {
          const walk = (currentPath) => {
            applyMode(currentPath);
            const children = fs.readdirSync(currentPath);
            for (const child of children) {
              const childPath = path.join(currentPath, child);
              if (fs.statSync(childPath).isDirectory()) {
                walk(childPath);
              } else {
                applyMode(childPath);
              }
            }
          };
          walk(fullPath);
        } else {
          applyMode(fullPath);
        }

        const appliedMode = mode.toString(8);
        results.push({ path: filePath, requested: String(modeStr), applied: appliedMode, mode_octal: `0o${appliedMode}`, status: 'ok' });
      } catch (e) {
        results.push({ path: filePath, requested: String(modeStr), applied: '', mode_octal: '', status: 'error', message: e.message });
      }
    }

    const success = results.filter(item => item.status === 'ok').length;
    return {
      status: 'ok',
      total: results.length,
      success,
      results
    };
  }

  static async readFile(filePath) {
    const fullPath = path.resolve(Config.FILE_ROOT, filePath);

    const stats = fs.statSync(fullPath);
    if (stats.size > 1024 * 1024) { // 1MB
      throw new Error('File too large');
    }

    const content = fs.readFileSync(fullPath);
    const isBinary = this._isBinary(content);

    return {
      status: 'ok',
      path: path.relative(Config.FILE_ROOT, fullPath),
      content: isBinary ? base64.fromByteArray(content) : content.toString('utf8'),
      encoding: isBinary ? 'base64' : 'utf-8',
      is_binary: isBinary,
      size: stats.size
    };
  }

  static _isBinary(buffer) {
    if (!buffer || buffer.length === 0) return false;
    for (let i = 0; i < Math.min(buffer.length, 512); i++) {
      if (buffer[i] === 0) return true;
    }
    return false;
  }

  static async uploadFile(filePath, filename, content, chunkId = null, totalChunks = null) {
    const fullPath = path.resolve(Config.FILE_ROOT, filePath);
    let targetPath = fullPath;

    if (filename) {
      targetPath = path.join(fullPath, filename);
    }

    if (!fs.existsSync(path.dirname(targetPath))) {
      fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    }

    const buffer = base64.toByteArray(content);
    if (buffer.length > Config.MAX_UPLOAD_SIZE) {
      throw new Error('File too large');
    }

    if (chunkId !== null && totalChunks !== null) {
      const chunkIndex = Number(chunkId);
      const totalCount = Number(totalChunks);
      if (Number.isNaN(chunkIndex) || Number.isNaN(totalCount)) {
        throw new Error('chunk_id and total_chunks must be numeric');
      }

      const chunkDir = path.join(path.dirname(targetPath), '.upload_chunks', path.basename(targetPath));
      if (!fs.existsSync(chunkDir)) {
        fs.mkdirSync(chunkDir, { recursive: true });
      }

      const chunkFile = path.join(chunkDir, `chunk_${chunkIndex}`);
      fs.writeFileSync(chunkFile, buffer);

      const files = fs.readdirSync(chunkDir).filter(n => n.startsWith('chunk_'));
      const received = files.length;
      const merged = received === totalCount;

      if (merged) {
        // 与 raw 上传一致: 完整拼接后同步落盘, 写入失败必须抛出, 不能在流 finish 前清理并回成功。
        const chunks = [];
        for (let i = 0; i < totalCount; i++) {
          const part = path.join(chunkDir, `chunk_${i}`);
          if (!fs.existsSync(part)) {
            throw new Error(`Missing chunk ${i}`);
          }
          chunks.push(fs.readFileSync(part));
        }
        fs.writeFileSync(targetPath, Buffer.concat(chunks));

        // cleanup chunks (rmdir fails silently while other uploads still use .upload_chunks)
        const uploadRoot = path.dirname(chunkDir);
        fs.rmSync(chunkDir, { recursive: true, force: true });
        try { fs.rmdirSync(uploadRoot); } catch (_) {}
      }

      return {
        status: 'ok',
        path: path.relative(Config.FILE_ROOT, targetPath),
        received,
        total: totalCount,
        chunked: true
      };
    }

    fs.writeFileSync(targetPath, buffer);
    return {
      status: 'ok',
      path: path.relative(Config.FILE_ROOT, targetPath),
      received: buffer.length,
      total: buffer.length,
      chunked: false
    };
  }
  static async uploadFileRaw(dirPath, filename, buffer, chunkId = null, totalChunks = null) {
    const fullPath = path.resolve(Config.FILE_ROOT, dirPath || '.');
    let targetPath = fullPath;

    if (filename) {
      targetPath = path.join(fullPath, filename);
    }

    if (!fs.existsSync(path.dirname(targetPath))) {
      fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    }

    if (buffer.length > Config.MAX_UPLOAD_SIZE) {
      throw new Error('File too large');
    }

    // 📦 分块上传直传落盘逻辑
    if (chunkId !== null && totalChunks !== null) {
      const chunkIndex = Number(chunkId);
      const totalCount = Number(totalChunks);
      if (Number.isNaN(chunkIndex) || Number.isNaN(totalCount)) {
        throw new Error('chunk_id and total_chunks must be numeric');
      }

      const chunkDir = path.join(path.dirname(targetPath), '.upload_chunks', path.basename(targetPath));
      if (!fs.existsSync(chunkDir)) {
        fs.mkdirSync(chunkDir, { recursive: true });
      }

      const chunkFile = path.join(chunkDir, `chunk_${chunkIndex}`);
      fs.writeFileSync(chunkFile, buffer);

      const files = fs.readdirSync(chunkDir).filter(n => n.startsWith('chunk_'));
      const received = files.length;
      const merged = received === totalCount;

      if (merged) {
        // 高效高安全性的内存 Buffer 拼接合并，完美对齐返回强类型结构体
        const chunks = [];
        for (let i = 0; i < totalCount; i++) {
          const part = path.join(chunkDir, `chunk_${i}`);
          if (!fs.existsSync(part)) {
            throw new Error(`Missing chunk ${i}`);
          }
          chunks.push(fs.readFileSync(part));
        }
        fs.writeFileSync(targetPath, Buffer.concat(chunks));

        // 清理临时切片 (rmdir fails silently while other uploads still use .upload_chunks)
        const uploadRoot = path.dirname(chunkDir);
        fs.rmSync(chunkDir, { recursive: true, force: true });
        try { fs.rmdirSync(uploadRoot); } catch (_) {}

        return {
          status: 'ok',
          path: path.relative(Config.FILE_ROOT, targetPath),
          chunk_id: chunkIndex,
          completed: true,
          message: "All chunks received. File merged successfully."
        };
      }

      return {
        status: 'ok',
        path: path.relative(Config.FILE_ROOT, targetPath),
        chunk_id: chunkIndex,
        completed: false,
        message: `Chunk ${chunkIndex} uploaded. Waiting for remaining blocks.`
      };
    }

    // 🚀 单文件直传落盘模式
    fs.writeFileSync(targetPath, buffer);
    return {
      status: 'ok',
      path: path.relative(Config.FILE_ROOT, targetPath),
      chunk_id: 0,
      completed: true,
      message: "File uploaded successfully."
    };
  }
  static async downloadFile(filePath) {
    const fullPath = path.resolve(Config.FILE_ROOT, filePath);

    if (!fs.existsSync(fullPath)) {
      throw new Error('File not found');
    }

    const stats = fs.statSync(fullPath);
    // 🚀 0.5.6: 直接返回原始 Buffer 且改用异步读取 — 原实现 readFileSync 后先 base64
    // 编码、路由层再解码回 Buffer, 大文件凭空多出 1.33x 内存峰值与两次全量拷贝
    const content = await fs.promises.readFile(fullPath);

    return {
      path: path.relative(Config.FILE_ROOT, fullPath),
      content,
      size: stats.size
    };
  }

  static async deleteFiles(paths) {
    const results = [];

    for (const filePath of paths) {
      const fullPath = path.resolve(Config.FILE_ROOT, filePath);

      try {
        if (fs.existsSync(fullPath)) {
          const stats = fs.statSync(fullPath);
          if (stats.isDirectory()) {
            fs.rmSync(fullPath, { recursive: true, force: true });
          } else {
            fs.unlinkSync(fullPath);
          }
          results.push({ path: filePath, status: 'deleted' });
        } else {
          results.push({ path: filePath, status: 'not_found' });
        }
      } catch (e) {
        results.push({ path: filePath, status: 'error', message: e.message });
      }
    }

    return results;
  }

  static async moveFiles(moveMap) {
    const results = [];

    for (const [src, dest] of Object.entries(moveMap || {})) {
      const srcPath = path.resolve(Config.FILE_ROOT, src);
      const destPath = path.resolve(Config.FILE_ROOT, dest);

      try {
        fs.lstatSync(srcPath);
      } catch (e) {
        const error = e.code === 'ENOENT' ? 'source not found' : e.message;
        results.push({ from: src, to: dest, status: e.code === 'ENOENT' ? 'skipped' : 'failed', error, message: error });
        continue;
      }

      try {
        const destDir = path.dirname(destPath);
        if (!fs.existsSync(destDir)) {
          fs.mkdirSync(destDir, { recursive: true });
        }
        if (!fs.statSync(destDir).isDirectory()) {
          const error = 'destination parent is not a directory';
          results.push({ from: src, to: dest, status: 'denied', error, message: error });
          continue;
        }

        fs.renameSync(srcPath, destPath);
        results.push({ from: src, to: dest, status: 'ok' });
      } catch (e) {
        results.push({ from: src, to: dest, status: 'failed', error: e.message, message: e.message });
      }
    }

    return results;
  }

  static async copyFiles(copyMap) {
    const results = [];

    for (const [src, dest] of Object.entries(copyMap || {})) {
      const srcPath = path.resolve(Config.FILE_ROOT, src);
      const destPath = path.resolve(Config.FILE_ROOT, dest);

      try {
        fs.lstatSync(srcPath);
      } catch (e) {
        const error = e.code === 'ENOENT' ? 'source not found' : e.message;
        results.push({ from: src, to: dest, status: e.code === 'ENOENT' ? 'skipped' : 'failed', error, message: error });
        continue;
      }

      try {
        const destDir = path.dirname(destPath);
        if (!fs.existsSync(destDir)) {
          fs.mkdirSync(destDir, { recursive: true });
        }
        if (!fs.statSync(destDir).isDirectory()) {
          const error = 'destination parent is not a directory';
          results.push({ from: src, to: dest, status: 'denied', error, message: error });
          continue;
        }

        const stat = fs.statSync(srcPath);
        if (stat.isDirectory()) {
          const relToSource = path.relative(srcPath, destPath);
          if (relToSource === '' || (relToSource !== '..' && !relToSource.startsWith(`..${path.sep}`) && !path.isAbsolute(relToSource))) {
            throw new Error('destination is inside source directory');
          }
          if (fs.cpSync) {
            fs.cpSync(srcPath, destPath, { recursive: true });
          } else {
            const copyRecursive = (source, target) => {
              const entry = fs.lstatSync(source);
              if (entry.isSymbolicLink()) {
                fs.symlinkSync(fs.readlinkSync(source), target);
              } else if (entry.isDirectory()) {
                if (!fs.existsSync(target)) fs.mkdirSync(target, { recursive: true });
                for (const child of fs.readdirSync(source)) {
                  copyRecursive(path.join(source, child), path.join(target, child));
                }
              } else {
                fs.copyFileSync(source, target);
              }
            };
            copyRecursive(srcPath, destPath);
          }
        } else {
          fs.copyFileSync(srcPath, destPath);
        }

        results.push({ from: src, to: dest, status: 'ok' });
      } catch (e) {
        results.push({ from: src, to: dest, status: 'failed', error: e.message, message: e.message });
      }
    }

    return results;
  }

  static async createDirectory(dirPath) {
    const fullPath = path.resolve(Config.FILE_ROOT, dirPath);

    fs.mkdirSync(fullPath, { recursive: true });

    return {
      status: 'ok',
      path: path.relative(Config.FILE_ROOT, fullPath)
    };
  }

  // ================= ZIP 压缩/解压 (0.5.4, docs/API.MD 端点 12.1/12.2) =================

  static _displayPath(fullPath) {
    return path.relative(Config.FILE_ROOT, fullPath) || '.';
  }

  // 将文件/目录(递归)打包为 zip (等价 zip -r, 已存在时覆盖重建)
  // flat=true 时目录内容不带顶层目录名前缀; 缺项/不支持的条目逐项记录, 真实 I/O 失败整体抛出, 禁止吞错回成功。
  static async zipItems(zipPath, items, flat = false) {
    if (!zipPath) throw new FileRequestError('path required', 400);
    if (!Array.isArray(items) || items.length === 0) {
      throw new FileRequestError('items required (non-empty array)', 400);
    }
    const fullPath = path.resolve(Config.FILE_ROOT, zipPath);
    let targetStat;
    try {
      targetStat = fs.statSync(fullPath);
    } catch (e) {
      if (e.code !== 'ENOENT') throw e;
    }
    if (targetStat && targetStat.isDirectory()) {
      throw new FileRequestError(`Target is a directory: ${zipPath}`, 400);
    }

    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    if (targetStat) fs.unlinkSync(fullPath);

    const writer = ZipArchiver.openWriter(fullPath);
    const results = [];
    let addedTotal = 0;
    let failedItems = 0;
    let truncated = false; // 超过条目上限后, 余下 item 整体跳过
    let closeAttempted = false;
    const closeWriter = () => {
      if (closeAttempted) return;
      closeAttempted = true;
      writer.close();
    };
    const failItem = (item, error, added = 0) => {
      failedItems++;
      results.push({ item, status: 'error', error: error.message || String(error), added });
    };

    try {
      for (const item of items) {
        if (truncated) {
          results.push({ item, status: 'skipped', added: 0 });
          continue;
        }
        const itemPath = path.resolve(Config.FILE_ROOT, item || '');
        let stats;
        try {
          stats = fs.statSync(itemPath);
        } catch (e) {
          if (e.code === 'ENOENT') results.push({ item, status: 'not_found', added: 0 });
          else failItem(item, e);
          continue;
        }
        let added = 0;
        let partial = false;
        let itemError = null;
        if (stats.isFile()) {
          let data;
          try {
            data = fs.readFileSync(itemPath);
          } catch (e) {
            failItem(item, e);
            continue;
          }
          if (!writer.add(path.basename(itemPath), data, stats.mtime)) {
            truncated = true;
            results.push({ item, status: 'skipped', added: 0 });
            continue;
          }
          added = 1;
        } else if (stats.isDirectory()) {
          // 递归打包, 非flat时条目名带顶层目录名前缀; 目录本身写条目 (带尾 /) 保留空目录
          const topName = path.basename(itemPath);
          const walk = (dir, base) => {
            let names;
            try {
              names = fs.readdirSync(dir);
            } catch (e) {
              itemError = itemError || e;
              return;
            }
            for (const name of names) {
              if (partial) return;
              const child = path.join(dir, name);
              const rel = base ? `${base}/${name}` : name;
              let st;
              try {
                st = fs.lstatSync(child);
              } catch (e) {
                itemError = itemError || e;
                continue;
              }
              if (st.isSymbolicLink()) {
                itemError = itemError || new Error(`symbolic link not supported: ${rel}`);
                continue;
              }
              if (st.isDirectory()) {
                if (!writer.add(`${rel}/`, Buffer.alloc(0), st.mtime, true)) { partial = true; return; }
                walk(child, rel);
              } else if (st.isFile()) {
                let data;
                try {
                  data = fs.readFileSync(child);
                } catch (e) {
                  itemError = itemError || e;
                  continue;
                }
                if (!writer.add(rel, data, st.mtime)) { partial = true; return; }
                added++;
              } else {
                itemError = itemError || new Error(`Unsupported file type: ${rel}`);
              }
            }
          };
          walk(itemPath, flat ? '' : topName);
        } else {
          failItem(item, new Error('Unsupported file type'));
          continue;
        }
        if (itemError) {
          failItem(item, itemError, added);
        } else if (partial) {
          truncated = true;
          results.push({ item, status: 'partial', added });
        } else {
          results.push({ item, status: 'ok', added });
        }
        addedTotal += added;
      }
      closeWriter();
    } finally {
      if (!closeAttempted) {
        try { closeWriter(); } catch (_) { /* 保留原始 I/O 错误 */ }
      }
    }

    const successfulItems = results.filter(item => item.status === 'ok' || item.status === 'partial').length;
    let status = 'ok';
    if (failedItems > 0) status = successfulItems > 0 ? 'partial' : 'error';
    const response = {
      status,
      path: FileManager._displayPath(fullPath),
      entries: addedTotal,
      size: fs.statSync(fullPath).size,
      results,
    };
    if (failedItems > 0) response.message = `${failedItems} of ${items.length} items failed`;
    return response;
  }

  // 解压 zip 到指定目录 (缺省解压到 zip 所在目录)
  // 防 zip-slip: 归一化后逃出目标目录的条目计入 skipped; 限额 20000 条目 / 512MB
  static async unzipArchive(zipPath, destPath, overwrite = true, entriesFilter = null) {
    if (!zipPath) throw new FileRequestError('path required', 400);
    const fullPath = path.resolve(Config.FILE_ROOT, zipPath);
    let zipStat;
    try {
      zipStat = fs.statSync(fullPath);
    } catch (e) {
      if (e.code === 'ENOENT') throw new FileRequestError(`Zip not found: ${zipPath}`, 400, e);
      throw e;
    }
    if (zipStat.isDirectory()) {
      throw new FileRequestError(`Path is a directory: ${zipPath}`, 400);
    }

    let dest;
    if (destPath) {
      dest = path.resolve(Config.FILE_ROOT, destPath);
      let destStat;
      try {
        destStat = fs.statSync(dest);
      } catch (e) {
        if (e.code !== 'ENOENT') throw e;
      }
      if (destStat && !destStat.isDirectory()) {
        throw new FileRequestError(`Destination is a file: ${destPath}`, 400);
      }
    } else {
      dest = path.dirname(fullPath);
    }
    fs.mkdirSync(dest, { recursive: true });

    let entries;
    try {
      entries = ZipArchiver.parse(fullPath);
    } catch (e) {
      if (e.code) throw e;
      throw new FileRequestError(`Not a zip file: ${zipPath}`, 400, e);
    }

    const filters = (entriesFilter || []).filter((e) => e);
    let extracted = 0;
    let skipped = 0;
    let totalBytes = 0;
    const files = [];
    let filesTruncated = false;

    for (const entry of entries) {
      if (entry.isDir) continue; // 目录条目: 按需由父级 mkdir 创建
      if (extracted + skipped >= ZipArchiver.ZIP_MAX_ENTRIES || totalBytes >= ZipArchiver.ZIP_MAX_TOTAL_BYTES) {
        skipped++;
        continue;
      }
      const normName = entry.name.replace(/\\/g, '/');
      if (filters.length) {
        const base = normName.split('/').pop();
        if (!filters.includes(normName) && !filters.includes(base)) {
          skipped++;
          continue;
        }
      }
      if (entry.encrypted || entry.zip64 || totalBytes + entry.size > ZipArchiver.ZIP_MAX_TOTAL_BYTES) {
        skipped++;
        continue;
      }
      const out = path.resolve(dest, normName);
      // zip-slip: 归一化后必须仍在目标目录内
      const relToDest = path.relative(dest, out);
      if (relToDest.startsWith('..') || path.isAbsolute(relToDest)) {
        skipped++;
        continue;
      }
      if (!isPathInsideDirectory(out, dest)) {
        skipped++;
        continue;
      }
      let data;
      try {
        data = ZipArchiver.inflate(entry);
      } catch (e) {
        throw new FileRequestError(`Failed to read zip entry '${entry.name}': ${e.message}`, 500, e);
      }
      if (data.length !== entry.size || totalBytes + data.length > ZipArchiver.ZIP_MAX_TOTAL_BYTES ||
          ZipArchiver._crc32(data) !== entry.crc) {
        throw new FileRequestError(`Invalid zip entry '${entry.name}': size or CRC mismatch`, 500);
      }
      if (!overwrite && fs.existsSync(out)) {
        skipped++;
        continue;
      }
      // 写盘失败必须上抛到路由并携带 reason; 打开后的失败会删除不完整目标文件。
      fs.mkdirSync(path.dirname(out), { recursive: true });
      let fd;
      let writeError;
      try {
        fd = fs.openSync(out, 'w');
        try {
          fs.writeFileSync(fd, data);
        } catch (e) {
          writeError = e;
        }
        try {
          fs.closeSync(fd);
        } catch (e) {
          writeError = writeError || e;
        }
      } finally {
        if (writeError) {
          try { fs.unlinkSync(out); } catch (_) { /* 保留原始写错误 */ }
          throw writeError;
        }
      }
      extracted++;
      totalBytes += data.length;
      if (files.length < ZipArchiver.ZIP_MAX_LISTED_FILES) {
        files.push(FileManager._displayPath(out));
      } else {
        filesTruncated = true;
      }
    }

    return {
      status: 'ok',
      path: FileManager._displayPath(fullPath),
      dest: FileManager._displayPath(dest),
      extracted,
      skipped,
      files,
      files_truncated: filesTruncated,
    };
  }
}

// ============================================================================
// 💾 任务持久化 (0.5.7, docs/API.MD 7.1)
// - KSTORE_KEY 环境变量为唯一密钥来源 (base64/hex 32 字节), 不落盘; 未设置/非法则
//   持久化关闭 (fail-closed, 绝不明文落盘)
// - KSTORE 为运行时数据根目录 (任务库 <root>/store.enc, 缺省 $HOME/.tmp), off/0/none/false
//   显式关闭持久化; 兼容旧语义 (以 store.enc 结尾的文件路径取所在目录)
// - 文件内容复用 0.5.6 响应加密容器 Base64(JSON{nonce,tag,ciphertext}),
//   明文为 {"magic","version","saved_at","data":{onetasks,crontasks}}
// - 仅持久化任务定义 (不含执行日志); 原子写 (tmp+rename); I/O 故障仅记日志降级,
//   绝不影响内存任务、请求成功与 agent 启动
// ============================================================================
class TaskStore {
  static MAGIC = 'kisama-store';
  static VERSION = 1;

  static state = {
    enabled: false,
    locked: false,      // true=加载到高版本数据, 禁止覆盖写
    path: null,
    key: null,
    lastSavedAt: null,
    hubregs: [],        // hub 注册任务子类型 (data.hubregs, 0.6.6 续批; load 时填充)
    proxyports: { hub: [], local: [] },     // 反代运行时白名单子类型 (data.proxyports, 0.6.7 续批六起对象形状; load 时填充)
    argobinds: []       // argo shz.al 绑定子类型 (data.argobinds, 0.6.8 起; 条目 {port,name,key?}; load 时填充)
  };

  static homeDir() {
    for (const d of [process.env.USERPROFILE, process.env.HOME]) {
      if (d && fs.existsSync(d)) return d;
    }
    try { return os.homedir() || process.cwd(); } catch (e) { return process.cwd(); }
  }

  static parseKey(raw) {
    if (!raw) return null;
    try {
      if (/^[0-9a-fA-F]{64}$/.test(raw)) {
        const key = Buffer.from(raw, 'hex');
        return key.length === 32 ? key : null;
      }
      // 与 py 侧 b64decode(validate=True) 对齐: 先校验字符集再解码, 解码后必须恰为 32 字节
      if (!/^[A-Za-z0-9+/]+={0,2}$/.test(raw)) return null;
      const key = Buffer.from(raw, 'base64');
      return key.length === 32 ? key : null;
    } catch (e) {
      return null;
    }
  }

  static kstoreRoot(raw) {
    // KSTORE 取值 → 数据根目录: 新语义即根目录; 旧语义 store.enc 文件路径取所在目录 (口径同管理器 kstoreRoot)
    const p = path.resolve(String(raw == null ? '' : raw).trim());
    if (path.basename(p).toLowerCase() === 'store.enc') return path.dirname(p);
    return p;
  }

  static init() {
    const state = TaskStore.state;
    let rawPath = (process.env.KSTORE || '').trim();
    if (['off', '0', 'none', 'false'].includes(rawPath.toLowerCase())) {
      Logger.info('[TaskStore] 💾 KSTORE=off, 任务持久化已显式关闭');
      return state;
    }
    const rawKey = (process.env.KSTORE_KEY || '').trim();
    if (rawPath) {
      rawPath = path.join(TaskStore.kstoreRoot(rawPath), 'store.enc');
    } else {
      rawPath = path.join(TaskStore.homeDir(), '.tmp', 'store.enc');
    }
    const key = TaskStore.parseKey(rawKey);
    if (!key) {
      if (rawKey) Logger.error('[TaskStore] ❌ KSTORE_KEY 非法 (需 base64/hex 编码的 32 字节), 任务持久化保持关闭');
      else Logger.info('[TaskStore] 💾 KSTORE_KEY 未设置, 任务持久化未启用');
      return state;
    }
    state.path = rawPath;
    state.key = key;
    state.enabled = true;
    Logger.info(`[TaskStore] 💾 任务持久化已启用: ${state.path}`);
    return state;
  }

  // AES-256-GCM 容器与 0.5.6 响应加密一致: Base64(JSON{nonce,tag,ciphertext}), nonce 12 字节
  static encrypt(key, plaintextStr) {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    const ciphertext = Buffer.concat([cipher.update(Buffer.from(plaintextStr, 'utf8')), cipher.final()]);
    const payload = {
      nonce: iv.toString('base64'),
      tag: cipher.getAuthTag().toString('base64'),
      ciphertext: ciphertext.toString('base64')
    };
    return Buffer.from(JSON.stringify(payload), 'utf8').toString('base64');
  }

  static decrypt(key, payloadB64) {
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64').toString('utf8'));
    if (!payload.nonce || !payload.tag || !payload.ciphertext) {
      throw new Error('密文容器缺少 nonce/tag/ciphertext 字段');
    }
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(payload.nonce, 'base64'));
    decipher.setAuthTag(Buffer.from(payload.tag, 'base64'));
    return Buffer.concat([
      decipher.update(Buffer.from(payload.ciphertext, 'base64')),
      decipher.final()
    ]).toString('utf8');
  }

  static load() {
    const state = TaskStore.state;
    state.hubregs = [];
    state.proxyports = { hub: [], local: [] };
    state.argobinds = [];
    if (!state.enabled) return { onetasks: [], crontasks: {} };
    try {
      if (!fs.existsSync(state.path)) return { onetasks: [], crontasks: {} };
      const payloadB64 = fs.readFileSync(state.path, 'utf8').trim();
      if (!payloadB64) return { onetasks: [], crontasks: {} };
      let doc;
      try {
        doc = JSON.parse(TaskStore.decrypt(state.key, payloadB64));
      } catch (e) {
        throw new Error(`解密失败 (密钥错误或数据被篡改): ${e.message}`);
      }
      if (!doc || doc.magic !== TaskStore.MAGIC) throw new Error('magic 不匹配');
      const version = parseInt(doc.version, 10) || 0;
      if (version > TaskStore.VERSION) {
        // 高版本数据: 保留原文件并锁定写, 防止旧版本 agent 覆盖
        state.locked = true;
        Logger.error(`[TaskStore] ❌ 存储版本 ${version} 高于支持版本 ${TaskStore.VERSION}, 保留原文件不覆盖, 本次以空任务启动且持久化只读`);
        return { onetasks: [], crontasks: {} };
      }
      if (version !== TaskStore.VERSION) throw new Error(`不支持的版本 ${version}`);
      const data = doc.data || {};
      state.lastSavedAt = doc.saved_at || null;
      const onetasks = Array.isArray(data.onetasks) ? data.onetasks.map(String) : [];
      const crontasks = {};
      for (const [k, v] of Object.entries(data.crontasks || {})) crontasks[String(k)] = String(v);
      // hub 注册任务子类型 (data.hubregs, 0.6.6 续批): 结构化条目 {hub, kname, ports}, 非法条目静默过滤
      // 0.6.10 起条目含可选 group (节点分组; 老版本条目缺省空=根组)
      state.hubregs = (Array.isArray(data.hubregs) ? data.hubregs : [])
        .filter((r) => r && typeof r.hub === 'string' && typeof r.kname === 'string')
        .map((r) => ({
          hub: r.hub,
          kname: r.kname,
          ports: Array.isArray(r.ports) ? r.ports.filter((p) => Number.isInteger(p) && p >= 1 && p <= 65535) : [],
          group: String(r.group || '').trim().toLowerCase()
        }));
      // 反代运行时白名单 (0.6.7 续批六, docs/API.MD 11.2.8): 对象形状 {"hub":[..],"local":[..]},
      // 各组整数端口列表, 非法条目静默过滤; 兼容旧平铺数组形状 (归入本地组)
      const _cleanPP = (arr) => (Array.isArray(arr) ? arr : []).filter((p) => Number.isInteger(p) && p >= 1 && p <= 65535);
      if (data.proxyports && !Array.isArray(data.proxyports)) {
        state.proxyports = { hub: _cleanPP(data.proxyports.hub), local: _cleanPP(data.proxyports.local) };
      } else {
        state.proxyports = { hub: [], local: _cleanPP(data.proxyports) };
      }
      // argo shz.al 绑定 (0.6.8, docs/API.MD 十/7.1): 条目 {port, name, key?} — key 仅显式
      // 指定时持久化 (派生密钥 name+"123" 确定性可重算); 非法条目静默过滤
      state.argobinds = (Array.isArray(data.argobinds) ? data.argobinds : [])
        .filter((b) => b && typeof b.name === 'string' && b.name
          && Number.isInteger(b.port) && b.port >= 1 && b.port <= 65535)
        .map((b) => {
          const entry = { port: b.port, name: b.name };
          if (typeof b.key === 'string' && b.key) entry.key = b.key;
          return entry;
        });
      Logger.info(`[TaskStore] 💾 已恢复持久化任务: onetime=${onetasks.length}, cron=${Object.keys(crontasks).length}, hubreg=${state.hubregs.length}, proxyport(hub)=${state.proxyports.hub.length}, proxyport(local)=${state.proxyports.local.length}, argobind=${state.argobinds.length}`);
      return { onetasks, crontasks };
    } catch (e) {
      TaskStore.quarantine(`加载失败: ${e.message}`);
      return { onetasks: [], crontasks: {} };
    }
  }

  static getHubregs() {
    // 启动恢复用: 读取内存中的 hub 注册任务条目 (load 时填充; 未启用 KSTORE 恒为空)
    return [...(TaskStore.state.hubregs || [])];
  }

  static saveHubregs(items) {
    // 落盘 hub 注册任务 (additive 键); 未启用/只读时返回 false 且不更新内存字段
    const state = TaskStore.state;
    if (!state.enabled || state.locked) return false;
    state.hubregs = (items || [])
      .filter((r) => r && r.hub && r.kname)
      .map((r) => ({
        hub: String(r.hub),
        kname: String(r.kname),
        ports: (r.ports || []).filter((p) => Number.isInteger(p) && p >= 1 && p <= 65535),
        group: String(r.group || '').trim().toLowerCase()
      }));
    return TaskStore.save(Config.onetasks, Config.crontasks);
  }

  static getProxyports() {
    // 启动恢复用: 读取内存中的反代运行时白名单 (对象形状 {"hub":..,"local":..};
    // load 时填充; 未启用 KSTORE 恒为空)
    const pp = TaskStore.state.proxyports || {};
    return { hub: [...(pp.hub || [])], local: [...(pp.local || [])] };
  }

  static saveProxyports(ports) {
    // 落盘反代运行时白名单 (additive 键, 0.6.7 续批六 docs/API.MD 11.2.8): 接受对象形状
    // {"hub":[..],"local":[..]} (兼容平铺数组 → 归入本地组); 未启用/只读时返回 false 且不更新内存字段
    const state = TaskStore.state;
    if (!state.enabled || state.locked) return false;
    const cleanGroup = (arr) => {
      const cleaned = new Set();
      for (const p of (arr || [])) {
        if (typeof p === 'boolean') continue;
        const v = Number(p);
        if (!Number.isInteger(v) || v < 1 || v > 65535) continue;
        cleaned.add(v);
      }
      return [...cleaned].sort((a, b) => a - b);
    };
    state.proxyports = (ports && !Array.isArray(ports))
      ? { hub: cleanGroup(ports.hub), local: cleanGroup(ports.local) }
      : { hub: [], local: cleanGroup(ports) };
    return TaskStore.save(Config.onetasks, Config.crontasks);
  }

  static getArgobinds() {
    // 启动恢复用: 读取内存中的 argo shz.al 绑定条目 ([{port, name, key?}];
    // load 时填充; 未启用 KSTORE 恒为空)
    return (TaskStore.state.argobinds || []).map((b) => ({ ...b }));
  }

  static saveArgobinds(items) {
    // 落盘 argo shz.al 绑定集合 (additive 键, 0.6.8 docs/API.MD 十/7.1); 未启用/只读时返回
    // false 且不更新内存字段。条目 {port, name, key?} — key 仅显式指定时持久化 (派生密钥
    // name+"123" 确定性可重算, 缺省场景 KSTORE 无密钥材料)
    const state = TaskStore.state;
    if (!state.enabled || state.locked) return false;
    state.argobinds = (items || [])
      .filter((b) => b && b.name && Number.isInteger(b.port) && b.port >= 1 && b.port <= 65535)
      .map((b) => {
        const entry = { port: b.port, name: String(b.name) };
        if (typeof b.key === 'string' && b.key) entry.key = String(b.key);
        return entry;
      });
    return TaskStore.save(Config.onetasks, Config.crontasks);
  }

  static quarantine(reason) {
    try {
      const state = TaskStore.state;
      if (state.path && fs.existsSync(state.path)) {
        // 隔离名带随机后缀: 只用毫秒时间戳时, 同一毫秒内的两次隔离会互相覆盖 (Linux 实测,
        // 单测 testQuarantine 期望 2 个文件实得 1), 丢掉一份损坏证据
        const bad = `${state.path}.bad-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
        fs.renameSync(state.path, bad);
        Logger.error(`[TaskStore] ❌ ${reason}, 原文件已隔离: ${bad}`);
      } else {
        Logger.error(`[TaskStore] ❌ ${reason}`);
      }
    } catch (e) {
      Logger.error(`[TaskStore] ❌ ${reason}, 且隔离失败: ${e.message}`);
    }
  }

  static save(onetasks, crontasks) {
    const state = TaskStore.state;
    if (!state.enabled || state.locked) return false;
    let tmp = null;
    try {
      const doc = {
        magic: TaskStore.MAGIC,
        version: TaskStore.VERSION,
        saved_at: new Date().toISOString().replace(/\.\d+Z$/, 'Z'),
        data: { onetasks: onetasks || [], crontasks: crontasks || {}, hubregs: state.hubregs || [], argobinds: state.argobinds || [], proxyports: state.proxyports || { hub: [], local: [] } }
      };
      const payload = TaskStore.encrypt(state.key, JSON.stringify(doc));
      fs.mkdirSync(path.dirname(state.path), { recursive: true });
      tmp = `${state.path}.tmp-${process.pid}`;
      fs.writeFileSync(tmp, payload, 'utf8');
      fs.renameSync(tmp, state.path);
      state.lastSavedAt = doc.saved_at;
      return true;
    } catch (e) {
      Logger.error(`[TaskStore] ❌ 保存失败 (内存任务不受影响): ${e.message}`);
      try { if (tmp && fs.existsSync(tmp)) fs.unlinkSync(tmp); } catch (e2) { /* 忽略 */ }
      return false;
    }
  }
}

// ============================================================================
// ⚙️ 任务管理器
// ============================================================================
class TaskManager {
  static cronJobs = new Map();
  // 启动任务执行串行锁与"执行进行中"标志 (docs/API.MD 7.1.5)
  static _onetimeLockBusy = false;
  static _onetimeLockQueue = [];
  static _onetimeLaunching = false;

  static _withOnetimeLock(fn) {
    return new Promise((resolve, reject) => {
      const run = () => {
        TaskManager._onetimeLockBusy = true;
        let result;
        try {
          result = fn();
        } catch (e) {
          TaskManager._onetimeLockBusy = false;
          reject(e);
          TaskManager._drainOnetimeQueue();
          return;
        }
        Promise.resolve(result).then(
          value => {
            TaskManager._onetimeLockBusy = false;
            resolve(value);
            TaskManager._drainOnetimeQueue();
          },
          err => {
            TaskManager._onetimeLockBusy = false;
            reject(err);
            TaskManager._drainOnetimeQueue();
          }
        );
      };
      if (!TaskManager._onetimeLockBusy) {
        run();
      } else {
        TaskManager._onetimeLockQueue.push(run);
      }
    });
  }

  static _drainOnetimeQueue() {
    if (TaskManager._onetimeLockBusy) return;
    const next = TaskManager._onetimeLockQueue.shift();
    if (next) next();
  }

  static _appendLog(list, entry) {
    list.push(entry);
    if (list.length > Config.MAX_TASK_LOG_SIZE) {
      list.splice(0, list.length - Config.MAX_TASK_LOG_SIZE);
    }
  }

  static _formatLogEntry(cmd, output, exitcode, type, cronExpr = null) {
    const timestamp = new Date().toISOString();
    return {
      ts: timestamp,
      cmd,
      output,
      exitcode,
      type,
      cron: cronExpr,
      formatted: `${timestamp} ---- ${cmd} ---- exitcode=${exitcode}\n${output?.trim() || ''}`
    };
  }

  static getOnetimeTasks() {
    return {
      status: 'ok',
      count: Config.onetasks.length,
      tasks: Config.onetasks
    };
  }

  // ==================== 🪪 任务元数据行 (0.6.2 契约, docs/API.MD 七) ====================
  // 任务身份 = 脚本首行保留注释 `kisama-task: id=<创建ms> updated=<修改ms>`
  // (Unix `#` / Windows `rem` 注释语法, 随脚本逐字往返; POST 设置时在此规范化盖章:
  //  同任务内容未变→幂等保留原 id/updated, 内容变化→保留 id 刷新 updated, 全新任务→赋 id=now)
  static taskMetaLineRe = /^\s*(?:#|rem\b)\s*kisama-task:\s*(.*)$/i;

  static parseTaskMeta(script) {
    const lines = String(script ?? '').split('\n').slice(0, 3);
    for (const line of lines) {
      const m = TaskManager.taskMetaLineRe.exec(line);
      if (!m) continue;
      const id = /\bid=(\d+)\b/.exec(m[1])?.[1];
      if (!id) return null;
      const updated = Number(/\bupdated=(\d+)\b/.exec(m[1])?.[1] || 0);
      return { id, updated };
    }
    return null;
  }

  static stripTaskMetaLine(script) {
    const lines = String(script ?? '').split('\n');
    for (let i = 0; i < Math.min(3, lines.length); i++) {
      if (TaskManager.taskMetaLineRe.test(lines[i])) {
        return [...lines.slice(0, i), ...lines.slice(i + 1)].join('\n');
      }
    }
    return String(script ?? '');
  }

  static withTaskMeta(script, id, updated) {
    const effective = TaskManager.stripTaskMetaLine(script);
    const comment = process.platform === 'win32' ? 'rem' : '#';
    const line = `${comment} kisama-task: id=${id} updated=${updated}`;
    const lines = effective.split('\n');
    lines.splice(lines[0]?.startsWith('#!') ? 1 : 0, 0, line);
    return lines.join('\n');
  }

  static normalizeOnetimeTasks(incoming, stored) {
    const now = Date.now();
    const parsed = (list) => (list || []).map(raw => ({
      raw: String(raw ?? ''),
      meta: TaskManager.parseTaskMeta(raw),
      eff: TaskManager.stripTaskMetaLine(raw).trim()
    }));
    const storedParsed = parsed(stored);
    const consumed = new Set();
    const out = [];
    for (const { raw, meta, eff } of parsed(incoming)) {
      let hit = -1;
      if (meta) {
        hit = storedParsed.findIndex((sp, i) => !consumed.has(i) && sp.meta && sp.meta.id === meta.id);
      }
      if (hit < 0) {
        hit = storedParsed.findIndex((sp, i) => !consumed.has(i) && sp.eff === eff && (!meta || !sp.meta));
      }
      if (hit < 0) {
        // 全新任务: 赋 id=now (入参行被剥掉, 面板暂授的 id 以响应回显为准)
        out.push(TaskManager.withTaskMeta(eff, String(now), now));
        continue;
      }
      const sp = storedParsed[hit];
      consumed.add(hit);
      if (sp.eff === eff) {
        // 内容未变: 幂等保留原 id/updated; 存量无行 (旧版遗留) 则采纳入参 id
        if (sp.meta) {
          out.push(TaskManager.withTaskMeta(sp.raw, sp.meta.id, sp.meta.updated));
        } else {
          out.push(TaskManager.withTaskMeta(sp.raw, meta ? meta.id : String(now), meta && meta.updated ? meta.updated : now));
        }
        continue;
      }
      // 内容变化: 保留身份 (存量 id 优先, 存量无行采纳入参 id), 刷新修改时间
      const keepId = sp.meta ? sp.meta.id : (meta ? meta.id : String(now));
      out.push(TaskManager.withTaskMeta(eff, keepId, now));
    }
    return out;
  }

  static normalizeCronTasks(incoming, stored) {
    const now = Date.now();
    const parseEntry = ([expr, raw]) => ({
      expr: String(expr),
      raw: String(raw ?? ''),
      meta: TaskManager.parseTaskMeta(raw),
      eff: TaskManager.stripTaskMetaLine(raw).trim()
    });
    const storedParsed = Object.entries(stored || {}).map(parseEntry);
    const consumed = new Set();
    const out = {};
    for (const { expr, raw, meta, eff } of Object.entries(incoming || {}).map(parseEntry)) {
      let hit = -1;
      if (meta) {
        hit = storedParsed.findIndex((sp, i) => !consumed.has(i) && sp.meta && sp.meta.id === meta.id);
      }
      if (hit < 0) {
        hit = storedParsed.findIndex((sp, i) => !consumed.has(i) && sp.expr === expr && sp.eff === eff && (!meta || !sp.meta));
      }
      if (hit < 0) {
        out[expr] = TaskManager.withTaskMeta(eff, String(now), now);
        continue;
      }
      const sp = storedParsed[hit];
      consumed.add(hit);
      if (sp.eff === eff && sp.expr === expr) {
        if (sp.meta) {
          out[expr] = TaskManager.withTaskMeta(sp.raw, sp.meta.id, sp.meta.updated);
        } else {
          out[expr] = TaskManager.withTaskMeta(sp.raw, meta ? meta.id : String(now), meta && meta.updated ? meta.updated : now);
        }
        continue;
      }
      const keepId = sp.meta ? sp.meta.id : (meta ? meta.id : String(now));
      out[expr] = TaskManager.withTaskMeta(eff, keepId, now);
    }
    return out;
  }

  static onetimeTaskKey(script) {
    const meta = TaskManager.parseTaskMeta(script);
    return `${meta ? meta.id : ''}\x00${TaskManager.stripTaskMetaLine(script).trim()}`;
  }

  static onetimeNeedsLaunch(oldTasks, newTasks) {
    const oldCounts = new Map();
    for (const s of (oldTasks || [])) {
      const key = TaskManager.onetimeTaskKey(s);
      oldCounts.set(key, (oldCounts.get(key) || 0) + 1);
    }
    for (const s of (newTasks || [])) {
      const key = TaskManager.onetimeTaskKey(s);
      const left = oldCounts.get(key) || 0;
      if (left <= 0) return true;
      oldCounts.set(key, left - 1);
    }
    return false;
  }

  static async _executeOnetimeList(tasks) {
    const results = [];
    TaskManager._onetimeLaunching = true;
    try {
      for (const cmd of (tasks || [])) {
        const result = await CommandExecutor.execute(cmd);
        const entry = TaskManager._formatLogEntry(cmd, result.result, result.exitcode, 'onetime');
        TaskManager._appendLog(Config.onetimetasks_log, entry);
        results.push({
          cmd,
          exitcode: result.exitcode,
          output: result.result,
          timeout: result.timeout
        });
      }
    } finally {
      TaskManager._onetimeLaunching = false;
    }
    return results;
  }

  static async setOnetimeTasks(tasks) {
    // 🛡️ 类型守卫 (0.6.6): body 解析失败的字符串 (express.text 只解析 JSON 前缀) 传入时
    // `(list||[]).map` 在 string 上不是函数 → TypeError 500; 显式 400 回退 (py 端 422 同语义)
    if (!Array.isArray(tasks)) {
      const err = new Error('请求体必须是 JSON 字符串数组 (如 ["cmd1","cmd2"])');
      err.status = 400;
      throw err;
    }
    return TaskManager._withOnetimeLock(async () => {
      const oldTasks = [...Config.onetasks];
      // 🪪 0.6.2: 身份感知规范化盖章 (空表=清空, 不经规范化)
      const normalized = tasks.length > 0 ? TaskManager.normalizeOnetimeTasks(tasks, oldTasks) : [];
      const needsLaunch = normalized.length > 0 && TaskManager.onetimeNeedsLaunch(oldTasks, normalized);
      Config.onetasks = normalized;
      // 💾 先落盘, 再按需执行整张新表 (docs/API.MD 7.1.5)
      const persisted = TaskStore.save(Config.onetasks, Config.crontasks);
      let raw = [];
      if (needsLaunch) {
        raw = await TaskManager._executeOnetimeList([...normalized]);
      }
      const executed = raw.map((r, i) => ({
        index: i,
        cmd: r.cmd,
        exitcode: r.exitcode,
        output: r.output,
        status: r.exitcode === 0 ? 'ok' : 'error'
      }));
      return {
        status: 'ok',
        count: Config.onetasks.length,
        tasks: Config.onetasks,
        executed,
        persisted
      };
    });
  }

  static getCronTasks() {
    return {
      status: 'ok',
      count: Object.keys(Config.crontasks).length,
      tasks: Config.crontasks
    };
  }

  static setCronTasks(tasks) {
    this.cronJobs.forEach(job => {
      if (typeof job.stop === 'function') {
        job.stop();
      }
      if (typeof job.destroy === 'function') {
        job.destroy();
      }
    });
    this.cronJobs.clear();

    const invalid = [];
    for (const cronExpr of Object.keys(tasks || {})) {
      if (!cron.validate(cronExpr)) {
        invalid.push(cronExpr);
      }
    }

    if (invalid.length > 0) {
      return {
        status: 'error',
        message: `Invalid cron expressions: ${invalid.join(', ')}`,
        valid_count: Object.keys(tasks || {}).length - invalid.length
      };
    }

    // 🪪 0.6.2: 身份感知规范化盖章 (空表=清空停止, 不经规范化)
    Config.crontasks = tasks && Object.keys(tasks).length > 0 ? TaskManager.normalizeCronTasks(tasks, Config.crontasks) : {};

    for (const [cronExpr, cmd] of Object.entries(Config.crontasks)) {
      const job = cron.schedule(cronExpr, async () => {
        const result = await CommandExecutor.execute(cmd);
        const entry = this._formatLogEntry(cmd, result.result, result.exitcode, 'cron', cronExpr);
        this._appendLog(Config.crontasks_log, entry);
      });
      this.cronJobs.set(cronExpr, job);
    }

    Config.cronloop = Object.keys(Config.crontasks).length > 0;

    return {
      status: 'ok',
      count: Object.keys(Config.crontasks).length,
      tasks: Config.crontasks,
      persisted: TaskStore.save(Config.onetasks, Config.crontasks)
    };
  }

  static getTaskStatus() {
    return {
      onetime: {
        pending: TaskManager._onetimeLaunching,
        count: Config.onetasks.length
      },
      cron: {
        active: Config.cronloop,
        count: Object.keys(Config.crontasks).length,
        check_interval: Config.CRON_CHECK_INTERVAL
      },
      persistence: {
        enabled: TaskStore.state.enabled,
        store_path: TaskStore.state.path,
        last_saved_at: TaskStore.state.lastSavedAt
      }
    };
  }

  static getOnetimeLogs(limit = 50) {
    const logs = Config.onetimetasks_log.slice(-limit);
    return {
      status: 'ok',
      count: logs.length,
      logs
    };
  }

  static getCronLogs(limit = 50) {
    const logs = Config.crontasks_log.slice(-limit);
    return {
      status: 'ok',
      count: logs.length,
      logs
    };
  }

  static clearOnetimeLogs() {
    const cleared = Config.onetimetasks_log.length;
    Config.onetimetasks_log = [];
    return { status: 'ok', cleared: 'onetime' };
  }

  static clearCronLogs() {
    const cleared = Config.crontasks_log.length;
    Config.crontasks_log = [];
    return { status: 'ok', cleared: 'cron' };
  }

  static getLogSummary() {
    const onetimeSuccess = Config.onetimetasks_log.filter(log => log.exitcode === 0).length;
    const onetimeFailed = Config.onetimetasks_log.length - onetimeSuccess;

    const cronSuccess = Config.crontasks_log.filter(log => log.exitcode === 0).length;
    const cronFailed = Config.crontasks_log.length - cronSuccess;

    return {
      onetime: {
        total_logged: Config.onetimetasks_log.length,
        max_capacity: Config.MAX_TASK_LOG_SIZE,
        recent_success: onetimeSuccess,
        recent_failed: onetimeFailed
      },
      cron: {
        total_logged: Config.crontasks_log.length,
        max_capacity: Config.MAX_TASK_LOG_SIZE,
        recent_success: cronSuccess,
        recent_failed: cronFailed
      }
    };
  }

  static async executeOnetimeTasks() {
    return TaskManager._withOnetimeLock(async () => {
      const tasks = [...Config.onetasks];
      if (tasks.length === 0) {
        return { status: 'ok', executed: 0, results: [] };
      }
      const results = await TaskManager._executeOnetimeList(tasks);
      return {
        status: 'ok',
        executed: results.length,
        results
      };
    });
  }

  // 💾 持久化恢复 (0.5.7, docs/API.MD 7.1): main 中 listen 之前调用, 离线自治。
  // - 恢复定时任务: 复用 setCronTasks 重建 node-cron 调度 (内容原样回写存储, 无副作用)
  // - 恢复启动任务: 后台执行一次 (不阻塞 HTTP 就绪); 后续 POST 按
  //   "新表出现新身份才执行整表" 语义决定是否触发 (docs/API.MD 7.1.5)
  static restoreFromStore() {
    TaskStore.init();
    const restored = TaskStore.load();
    if (restored.onetasks.length > 0) {
      Config.onetasks = restored.onetasks;
    }
    if (Object.keys(restored.crontasks).length > 0) {
      try {
        TaskManager.setCronTasks(restored.crontasks);
      } catch (e) {
        Logger.error(`[TaskStore] ❌ 定时任务恢复异常 (不影响服务): ${e.message}`);
      }
    }
    if (Config.onetasks.length > 0) {
      TaskManager.executeOnetimeTasks().catch(e =>
        Logger.error(`[TaskStore] ❌ 启动任务恢复执行异常 (不影响服务): ${e.message}`));
    }
  }
}

// ============================================================================
// 🚀 Cloudflare Quick Tunnel 协议实现 (内联自 cftunnel-product.js, 纯标准库)
// ============================================================================
const QUICK_SERVICE = 'https://api.trycloudflare.com';
// edge 入口可用 KISAMA_EDGE_HOSTS 覆盖 (逗号分隔); 守护自愈测试借此模拟"连续连不上 edge"
const EDGE_HOSTS = (() => {
  const custom = String(process.env.KISAMA_EDGE_HOSTS || '').split(',').map((h) => h.trim()).filter(Boolean);
  return custom.length > 0 ? custom : ['region1.v2.argotunnel.com', 'region2.v2.argotunnel.com'];
})();
const EDGE_PORT = 7844;
const CONTROL_HEADER = 'cf-cloudflared-proxy-connection-upgrade';
const CONTROL_STREAM = 'control-stream';
const MAX_FRAME_SIZE = 16384;

const STATIC_TABLE = [
    [':authority', ''], [':method', 'GET'], [':method', 'POST'],
    [':path', '/'], [':path', '/index.html'], [':scheme', 'http'],
    [':scheme', 'https'], [':status', '200'], [':status', '204'],
    [':status', '206'], [':status', '304'], [':status', '400'],
    [':status', '404'], [':status', '500'], ['accept-charset', ''],
    ['accept-encoding', 'gzip, deflate'], ['accept-language', ''],
    ['accept-ranges', ''], ['accept', ''], ['access-control-allow-origin', ''],
    ['age', ''], ['allow', ''], ['authorization', ''], ['cache-control', ''],
    ['content-disposition', ''], ['content-encoding', ''],
    ['content-language', ''], ['content-length', ''], ['content-location', ''],
    ['content-range', ''], ['content-type', ''], ['cookie', ''],
    ['date', ''], ['etag', ''], ['expect', ''], ['expires', ''],
    ['from', ''], ['host', ''], ['if-match', ''], ['if-modified-since', ''],
    ['if-none-match', ''], ['if-range', ''], ['if-unmodified-since', ''],
    ['last-modified', ''], ['link', ''], ['location', ''], ['max-forwards', ''],
    ['proxy-authenticate', ''], ['proxy-authorization', ''], ['range', ''],
    ['referer', ''], ['refresh', ''], ['retry-after', ''], ['server', ''],
    ['set-cookie', ''], ['strict-transport-security', ''], ['transfer-encoding', ''],
    ['user-agent', ''], ['vary', ''], ['via', ''], ['www-authenticate', ''],
];

const HUFFMAN_CODES = [8184,8388568,268435426,268435427,268435428,268435429,268435430,268435431,268435432,16777194,1073741820,268435433,268435434,1073741821,268435435,268435436,268435437,268435438,268435439,268435440,268435441,268435442,1073741822,268435443,268435444,268435445,268435446,268435447,268435448,268435449,268435450,268435451,20,1016,1017,4090,8185,21,248,2042,1018,1019,249,2043,250,22,23,24,0,1,2,25,26,27,28,29,30,31,92,251,32764,32,4091,1020,8186,33,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,252,115,253,8187,524272,8188,16380,34,32765,3,35,4,36,5,37,38,39,6,116,117,40,41,42,7,43,118,44,8,9,45,119,120,121,122,123,32766,2044,16381,8189,268435452,1048550,4194258,1048551,1048552,4194259,4194260,4194261,8388569,4194262,8388570,8388571,8388572,8388573,8388574,16777195,8388575,16777196,16777197,4194263,8388576,16777198,8388577,8388578,8388579,8388580,2097116,4194264,8388581,4194265,8388582,8388583,16777199,4194266,2097117,1048553,4194267,4194268,8388584,8388585,2097118,8388586,4194269,4194270,16777200,2097119,4194271,8388587,8388588,2097120,2097121,4194272,2097122,8388589,4194273,8388590,8388591,1048554,4194274,4194275,4194276,8388592,4194277,4194278,8388593,67108832,67108833,1048555,524273,4194279,8388594,4194280,33554412,67108834,67108835,67108836,134217694,134217695,67108837,16777201,33554413,524274,2097123,67108838,134217696,134217697,67108839,134217698,16777202,2097124,2097125,67108840,67108841,268435453,134217699,134217700,134217701,1048556,16777203,1048557,2097126,4194281,2097127,2097128,8388595,4194282,4194283,33554414,33554415,16777204,16777205,67108842,8388596,67108843,134217702,67108844,67108845,134217703,134217704,134217705,134217706,134217707,268435454,134217708,134217709,134217710,134217711,134217712,67108846,1073741823];

const HUFFMAN_LENGTHS = [13,23,28,28,28,28,28,28,28,24,30,28,28,30,28,28,28,28,28,28,28,28,30,28,28,28,28,28,28,28,28,28,6,10,10,12,13,6,8,11,10,10,8,11,8,6,6,6,5,5,5,6,6,6,6,6,6,6,7,8,15,6,12,10,13,6,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,8,7,8,13,19,13,14,6,15,5,6,5,6,5,6,6,6,5,7,7,6,6,6,5,6,7,6,5,5,6,7,7,7,7,7,15,11,14,13,28,20,22,20,20,22,22,22,23,22,23,23,23,23,23,24,23,24,24,22,23,24,23,23,23,23,21,22,23,22,23,23,24,22,21,20,22,22,23,23,21,23,22,22,24,21,22,23,23,21,21,22,21,23,22,23,23,20,22,22,22,23,22,22,23,26,26,20,19,22,23,22,25,26,26,26,27,27,26,24,25,19,21,26,27,27,26,27,24,21,21,26,26,28,27,27,27,20,24,20,21,22,21,21,23,22,22,25,25,24,24,26,23,26,27,26,26,27,27,27,27,27,28,27,27,27,27,27,26,30];

function huffmanTree() {
    const root = [null, null, -1, 0];
    for (let symbol = 0; symbol < HUFFMAN_CODES.length; symbol++) {
        const code = HUFFMAN_CODES[symbol];
        const length = HUFFMAN_LENGTHS[symbol];
        let node = root;
        for (let shift = length - 1; shift >= 0; shift--) {
            const bit = (code >> shift) & 1;
            if (node[bit] === null) {
                node[bit] = [null, null, -1, node[3] + 1];
            }
            node = node[bit];
        }
        node[2] = symbol;
    }
    return root;
}

const HUFFMAN_TREE = huffmanTree();

function decodeHuffman(data) {
    const out = [];
    let node = HUFFMAN_TREE;
    let pendingBits = 0;
    let pendingLength = 0;
    for (const byte of data) {
        for (let shift = 7; shift >= 0; shift--) {
            const bit = (byte >> shift) & 1;
            pendingBits = (pendingBits << 1) | bit;
            pendingLength += 1;
            node = node[bit];
            if (node === null) {
                throw new Error('invalid HPACK Huffman string');
            }
            if (node[2] >= 0) {
                if (node[2] === 256) {
                    throw new Error('HPACK Huffman EOS inside string');
                }
                out.push(node[2]);
                node = HUFFMAN_TREE;
                pendingBits = 0;
                pendingLength = 0;
            }
        }
    }
    if (pendingLength > 7 || pendingBits !== (1 << pendingLength) - 1) {
        throw new Error('invalid HPACK Huffman padding');
    }
    return Buffer.from(out);
}

function readInteger(data, pos, prefixBits) {
    if (pos >= data.length) {
        throw new Error('truncated HPACK integer');
    }
    const first = data[pos];
    pos += 1;
    const mask = (1 << prefixBits) - 1;
    let value = first & mask;
    if (value < mask) {
        return [value, pos];
    }
    let shift = 0;
    while (true) {
        if (pos >= data.length) {
            throw new Error('truncated HPACK integer');
        }
        const byte = data[pos];
        pos += 1;
        value += (byte & 127) * Math.pow(2, shift);
        if ((byte & 128) === 0) {
            return [value, pos];
        }
        shift += 7;
        if (shift > 28) {
            throw new Error('HPACK integer too large');
        }
    }
}

function readString(data, pos) {
    if (pos >= data.length) {
        throw new Error('truncated HPACK string');
    }
    const huffman = Boolean(data[pos] & 128);
    const [length, newPos] = readInteger(data, pos, 7);
    const end = newPos + length;
    if (end > data.length) {
        throw new Error('truncated HPACK string data');
    }
    const value = data.subarray(newPos, end);
    return [huffman ? decodeHuffman(value) : value, end];
}

class HpackDecoder {
    constructor() {
        this.dynamic = [];
        this.dynamicSize = 0;
        this.maxSize = 4096;
    }

    tableEntry(index) {
        if (index <= 0) {
            throw new Error('invalid HPACK index');
        }
        if (index <= STATIC_TABLE.length) {
            return STATIC_TABLE[index - 1];
        }
        const dynamicIndex = index - STATIC_TABLE.length - 1;
        if (dynamicIndex < 0 || dynamicIndex >= this.dynamic.length) {
            throw new Error('HPACK dynamic index out of range');
        }
        return this.dynamic[dynamicIndex];
    }

    add(name, value) {
        const size = 32 + Buffer.byteLength(name, 'utf8') + Buffer.byteLength(value, 'utf8');
        if (size > this.maxSize) {
            this.dynamic = [];
            this.dynamicSize = 0;
            return;
        }
        while (this.dynamic.length > 0 && this.dynamicSize + size > this.maxSize) {
            const [oldName, oldValue] = this.dynamic.pop();
            this.dynamicSize -= 32 + Buffer.byteLength(oldName, 'utf8') + Buffer.byteLength(oldValue, 'utf8');
        }
        this.dynamic.unshift([name, value]);
        this.dynamicSize += size;
    }

    decode(data) {
        const result = [];
        let pos = 0;
        while (pos < data.length) {
            const first = data[pos];
            if (first & 128) {
                let index;
                [index, pos] = readInteger(data, pos, 7);
                result.push(this.tableEntry(index));
                continue;
            }
            if (first & 64) {
                let index, name;
                [index, pos] = readInteger(data, pos, 6);
                if (index) {
                    name = this.tableEntry(index)[0];
                } else {
                    let nameBytes;
                    [nameBytes, pos] = readString(data, pos);
                    name = nameBytes.toString('utf8').toLowerCase();
                }
                let valueBytes;
                [valueBytes, pos] = readString(data, pos);
                const value = valueBytes.toString('utf8');
                this.add(name, value);
                result.push([name, value]);
                continue;
            }
            if (first & 32) {
                let size;
                [size, pos] = readInteger(data, pos, 5);
                if (size > 4096) {
                    throw new Error('HPACK table size exceeds limit');
                }
                this.maxSize = size;
                while (this.dynamic.length > 0 && this.dynamicSize > size) {
                    const [oldName, oldValue] = this.dynamic.pop();
                    this.dynamicSize -= 32 + Buffer.byteLength(oldName, 'utf8') + Buffer.byteLength(oldValue, 'utf8');
                }
                continue;
            }
            let index, name;
            [index, pos] = readInteger(data, pos, 4);
            if (index) {
                name = this.tableEntry(index)[0];
            } else {
                let nameBytes;
                [nameBytes, pos] = readString(data, pos);
                name = nameBytes.toString('utf8').toLowerCase();
            }
            let valueBytes;
            [valueBytes, pos] = readString(data, pos);
            result.push([name, valueBytes.toString('utf8')]);
        }
        return result;
    }
}

function encodeInteger(value, prefixBits, prefix) {
    const limit = (1 << prefixBits) - 1;
    if (value < limit) {
        return Buffer.from([prefix | value]);
    }
    const out = [prefix | limit];
    value -= limit;
    while (value >= 128) {
        out.push((value & 127) | 128);
        value = Math.floor(value / 128);
    }
    out.push(value);
    return Buffer.from(out);
}

function encodeString(value) {
    const raw = Buffer.from(value, 'utf8');
    return Buffer.concat([encodeInteger(raw.length, 7, 0), raw]);
}

function encodeHeaders(headers) {
    const out = [];
    for (const [name, value] of headers) {
        if (name === ':status' && value === '200') {
            out.push(0x88);
        } else if (name === ':status' && value === '204') {
            out.push(0x89);
        } else if (name === ':status' && value === '206') {
            out.push(0x8A);
        } else if (name === ':status' && value === '304') {
            out.push(0x8B);
        } else if (name === ':status' && value === '400') {
            out.push(0x8C);
        } else if (name === ':status' && value === '404') {
            out.push(0x8D);
        } else if (name === ':status' && value === '500') {
            out.push(0x8E);
        } else {
            out.push(...encodeInteger(0, 4, 0));
            out.push(...encodeString(name));
            out.push(...encodeString(value));
        }
    }
    return Buffer.from(out);
}

class CapnpBuilder {
    constructor() {
        this.words = [];
    }

    alloc(count) {
        const offset = this.words.length;
        for (let i = 0; i < count; i++) {
            this.words.push(0n);
        }
        return offset;
    }

    structPtr(ptrWord, targetWord, dataWords, pointerWords) {
        const offset = targetWord - ptrWord - 1;
        const low = (BigInt(offset) << 2n) & 0xFFFFFFFCn;
        const high = BigInt(dataWords & 0xFFFF) | (BigInt(pointerWords & 0xFFFF) << 16n);
        this.words[ptrWord] = low | (high << 32n);
    }

    setU8(word, byte, value) {
        const mask = 0xFFn << BigInt(byte * 8);
        this.words[word] = (this.words[word] & ~mask) | (BigInt(value & 0xFF) << BigInt(byte * 8));
    }

    setU16(word, byte, value) {
        const mask = 0xFFFFn << BigInt(byte * 8);
        this.words[word] = (this.words[word] & ~mask) | (BigInt(value & 0xFFFF) << BigInt(byte * 8));
    }

    setU32(word, byte, value) {
        const mask = 0xFFFFFFFFn << BigInt(byte * 8);
        this.words[word] = (this.words[word] & ~mask) | (BigInt(value & 0xFFFFFFFF) << BigInt(byte * 8));
    }

    setU64(word, value) {
        this.words[word] = BigInt(value) & 0xFFFFFFFFFFFFFFFFn;
    }

    writeBytes(ptrWord, value, text = false) {
        const raw = typeof value === 'string' ? Buffer.from(value, 'utf8') : value;
        const count = raw.length + (text ? 1 : 0);
        const content = this.alloc(Math.ceil(count / 8));
        for (let i = 0; i < raw.length; i++) {
            this.setU8(content + Math.floor(i / 8), i % 8, raw[i]);
        }
        const offset = content - ptrWord - 1;
        const low = ((BigInt(offset) << 2n) | 1n) & 0xFFFFFFFFn;
        const high = 2n | (BigInt(count & 0x1FFFFFFF) << 3n);
        this.words[ptrWord] = low | (high << 32n);
    }

    writeTextList(ptrWord, values) {
        if (!values.length) {
            this.words[ptrWord] = 0n;
            return;
        }
        const items = this.alloc(values.length);
        const offset = items - ptrWord - 1;
        this.words[ptrWord] = (((BigInt(offset) << 2n) | 1n) & 0xFFFFFFFFn) | ((6n | (BigInt(values.length) << 3n)) << 32n);
        for (let i = 0; i < values.length; i++) {
            this.writeBytes(items + i, values[i], true);
        }
    }

    // Composite struct list (list type 7): the list pointer's offset field holds the element
    // count and its size fields hold the per-element data/pointer word counts; the tag word
    // at the target repeats count and element sizes for the reader.
    writeStructList(ptrWord, count, dataWords, pointerWords, fill) {
        const tag = this.alloc(1);
        const stride = dataWords + pointerWords;
        const items = this.alloc(count * stride);
        const offset = tag - ptrWord - 1;
        this.words[ptrWord] = (((BigInt(offset) << 2n) | 1n) & 0xFFFFFFFFn) | ((((BigInt(count) * BigInt(stride)) << 3n) | 7n) << 32n);
        this.words[tag] = (BigInt(count) << 2n) | (BigInt(dataWords) << 32n) | (BigInt(pointerWords) << 48n);
        for (let i = 0; i < count; i++) {
            fill(i, items + i * stride);
        }
    }

    finish() {
        const header = Buffer.alloc(8);
        header.writeUInt32LE(0, 0);
        header.writeUInt32LE(this.words.length, 4);
        const body = Buffer.alloc(this.words.length * 8);
        for (let i = 0; i < this.words.length; i++) {
            body.writeBigUInt64LE(this.words[i] & 0xFFFFFFFFFFFFFFFFn, i * 8);
        }
        return Buffer.concat([header, body]);
    }
}

function capnpBootstrap(questionId) {
    const msg = new CapnpBuilder();
    const root = msg.alloc(1), msgData = msg.alloc(1), msgPtr = msg.alloc(1);
    msg.structPtr(root, msgData, 1, 1);
    msg.setU16(msgData, 0, 8);
    const bootstrapData = msg.alloc(1);
    msg.alloc(1);
    msg.structPtr(msgPtr, bootstrapData, 1, 1);
    msg.setU32(bootstrapData, 0, questionId);
    return msg.finish();
}

function capnpRegister(questionId, bootstrapQuestionId, accountTag, tunnelSecret, tunnelId, connIndex) {
    const msg = new CapnpBuilder();
    const root = msg.alloc(1), msgData = msg.alloc(1), msgPtr = msg.alloc(1);
    msg.structPtr(root, msgData, 1, 1);
    msg.setU16(msgData, 0, 2);
    const callData0 = msg.alloc(1), callData1 = msg.alloc(1);
    msg.alloc(1);
    const callPtr0 = msg.alloc(1), callPtr1 = msg.alloc(1);
    msg.alloc(1);
    msg.structPtr(msgPtr, callData0, 3, 3);
    msg.setU32(callData0, 0, questionId);
    msg.setU64(callData1, 0xF71695EC7FE85497n);
    const mtData = msg.alloc(1), mtPtr = msg.alloc(1);
    msg.structPtr(callPtr0, mtData, 1, 1);
    msg.setU16(mtData, 4, 1);
    const paData = msg.alloc(1);
    msg.alloc(1);
    msg.structPtr(mtPtr, paData, 1, 1);
    msg.setU32(paData, 0, bootstrapQuestionId);
    const payloadPtr0 = msg.alloc(1);
    msg.alloc(1);
    msg.structPtr(callPtr1, payloadPtr0, 0, 2);
    const paramsData = msg.alloc(1), paramsPtr0 = msg.alloc(1), paramsPtr1 = msg.alloc(1), paramsPtr2 = msg.alloc(1);
    msg.structPtr(payloadPtr0, paramsData, 1, 3);
    msg.setU8(paramsData, 0, connIndex);
    const authPtr0 = msg.alloc(1), authPtr1 = msg.alloc(1);
    msg.structPtr(paramsPtr0, authPtr0, 0, 2);
    msg.writeBytes(authPtr0, accountTag, true);
    msg.writeBytes(authPtr1, tunnelSecret);
    msg.writeBytes(paramsPtr1, tunnelId);
    const optData = msg.alloc(1), optPtr0 = msg.alloc(1);
    msg.alloc(1);
    msg.structPtr(paramsPtr2, optData, 1, 2);
    const clientPtr0 = msg.alloc(1), clientPtr1 = msg.alloc(1), clientPtr2 = msg.alloc(1), clientPtr3 = msg.alloc(1);
    msg.structPtr(optPtr0, clientPtr0, 0, 4);
    const clientId = crypto.randomBytes(16);
    clientId[6] = (clientId[6] & 0x0F) | 0x40;
    clientId[8] = (clientId[8] & 0x3F) | 0x80;
    msg.writeBytes(clientPtr0, clientId);
    msg.writeTextList(clientPtr1, ['serialized_headers', 'allow_remote_config']);
    msg.writeBytes(clientPtr2, '2024.10.0-Nexus', true);
    msg.writeBytes(clientPtr3, 'Nexus-Python', true);
    return msg.finish();
}

function capnpMessages(buffer) {
    const messages = [];
    let pos = 0;
    while (buffer.length - pos >= 8) {
        const segmentsMinusOne = buffer.readUInt32LE(pos);
        const firstWords = buffer.readUInt32LE(pos + 4);
        const segments = segmentsMinusOne + 1;
        // 标准 Cap'n Proto 流分帧: 段表 = 4B 段数-1 + 4B*段数, 8 字节对齐 —
        // 单段消息表长 8B (曾误作 16B: 单段消息整体被多剥 8B, root 指针丢失导致
        // QUIC 边缘注册应答永远解析失败; 双段消息两种算法同为 16B, h2 路径未暴露)
        let headerWords = segments + 1;
        let headerSize = headerWords * 4;
        if (headerSize % 8) {
            headerSize += 4;
        }
        if (buffer.length - pos < headerSize) {
            break;
        }
        const counts = [firstWords];
        for (let i = 1; i < segments; i++) {
            counts.push(buffer.readUInt32LE(pos + 4 + i * 4));
        }
        const total = headerSize + counts.reduce((a, b) => a + b, 0) * 8;
        if (buffer.length - pos < total) {
            break;
        }
        if (segments !== 1) {
            throw new Error("multi-segment Cap'n Proto message is not supported");
        }
        messages.push(buffer.subarray(pos + headerSize, pos + total));
        pos += total;
    }
    return [messages, buffer.subarray(pos)];
}

function capnpStruct(words, pointerWord) {
    if (pointerWord >= words.length) {
        throw new Error("Cap'n Proto pointer out of bounds");
    }
    const pointer = words[pointerWord];
    if ((pointer & 3n) !== 0n) {
        throw new Error('expected Cap\'n Proto struct pointer');
    }
    let offset = (pointer >> 2n) & 0x3FFFFFFFn;
    if (offset & 0x20000000n) {
        offset -= 0x40000000n;
    }
    const target = pointerWord + 1 + Number(offset);
    const dataWords = Number((pointer >> 32n) & 0xFFFFn);
    const pointerWords = Number((pointer >> 48n) & 0xFFFFn);
    if (target < 0 || target + dataWords + pointerWords > words.length) {
        throw new Error("Cap'n Proto pointer out of bounds");
    }
    return [target, dataWords, pointerWords];
}

function capnpWords(data) {
    const words = [];
    for (let i = 0; i + 8 <= data.length; i += 8) {
        words.push(data.readBigUInt64LE(i));
    }
    return words;
}

// Struct lists are composite lists: list type 7 with the element *word* count in the
// list pointer, and a tag word whose offset field carries the element count while its
// size fields carry the per-element data and pointer word counts.
function capnpStructList(words, pointerWord) {
    if (pointerWord >= words.length) {
        return null;
    }
    const pointer = words[pointerWord];
    if ((pointer & 3n) !== 1n || ((pointer >> 32n) & 7n) !== 7n) {
        return null;
    }
    let offset = (pointer >> 2n) & 0x3FFFFFFFn;
    if (offset & 0x20000000n) {
        offset -= 0x40000000n;
    }
    const target = pointerWord + 1 + Number(offset);
    const elementWords = Number(pointer >> 35n);
    if (target < 0 || target >= words.length) {
        return null;
    }
    const tag = words[target];
    if ((tag & 3n) !== 0n) {
        return null;
    }
    const dataWords = Number((tag >> 32n) & 0xFFFFn);
    const pointerWords = Number((tag >> 48n) & 0xFFFFn);
    const count = Number((tag >> 2n) & 0x3FFFFFFFn);
    const stride = dataWords + pointerWords;
    if (pointerWords < 2 || stride === 0 || stride * count !== elementWords) {
        return null;
    }
    if (target + 1 + stride * count > words.length) {
        return null;
    }
    const elements = [];
    for (let i = 0; i < count; i++) {
        const base = target + 1 + i * stride;
        elements.push([capnpText(words, base + dataWords), capnpText(words, base + dataWords + 1)]);
    }
    return elements;
}

function capnpText(words, pointerWord) {
    if (pointerWord >= words.length) {
        return '';
    }
    const pointer = words[pointerWord];
    if ((pointer & 3n) !== 1n) {
        return '';
    }
    let offset = (pointer >> 2n) & 0x3FFFFFFFn;
    if (offset & 0x20000000n) {
        offset -= 0x40000000n;
    }
    const target = pointerWord + 1 + Number(offset);
    const elementSize = Number((pointer >> 32n) & 7n);
    const count = Number(pointer >> 35n);
    const wordCount = Math.ceil(count / 8);
    if (elementSize !== 2 || target < 0 || target + wordCount > words.length) {
        return '';
    }
    const raw = Buffer.alloc(wordCount * 8);
    for (let i = 0; i < wordCount; i++) {
        raw.writeBigUInt64LE(words[target + i] & 0xFFFFFFFFFFFFFFFFn, i * 8);
    }
    return raw.subarray(0, count).toString('utf8').replace(/\0+$/, '');
}

function capnpReturnResult(data) {
    if (data.length % 8 || data.length < 16) {
        throw new Error('short Cap\'n Proto return');
    }
    const words = capnpWords(data);
    let msgTarget, msgData, msgPtrs;
    [msgTarget, msgData, msgPtrs] = capnpStruct(words, 0);
    if (msgData < 1 || (words[msgTarget] & 0xFFFFn) !== 3n) {
        throw new Error('not an RPC return message');
    }
    // 标准 capnp RPC (RFC 参考实现 tunnelrpc): Message{union: return@3} →
    // Return{answerId:u32 @data0, releaseParamCaps:bool @data0.b4, union tag @data0.b6-7, ptr0}
    const [retTarget, retData, retPtrs] = capnpStruct(words, msgTarget + msgData);
    const which = Number((words[retTarget] >> 48n) & 0xFFFFn);
    if (which === 4) {
        // exception@6: Exception{reason@0:Text, ...}
        const [excTarget, excData] = capnpStruct(words, retTarget + retData);
        return { ok: false, error: capnpText(words, excTarget + excData) || 'unknown error' };
    }
    if (which !== 0) {
        return { ok: false, error: 'RPC return union ' + which };
    }
    // results@0: Payload{content@ptr0, capTable@ptr1}
    const [payloadTarget, payloadData, payloadPtrs] = capnpStruct(words, retTarget + retData);
    if (!payloadPtrs) {
        return { ok: false, error: 'empty RPC payload' };
    }
    const contentPtr = words[payloadTarget + payloadData];
    if ((contentPtr & 3n) === 3n) {
        // bootstrap 应答: content = CapDescriptor (capability 指针), 非注册结果
        return { ok: false, bootstrap: true };
    }
    let node, nodeData, nodePtrs;
    [node, nodeData, nodePtrs] = capnpStruct(words, payloadTarget + payloadData);
    // 边缘实机取证 (2026-10-31, QUIC 注册应答): content 外多一层信封 (data=0, ptrs=1),
    // ConnectionResponse 在其 ptr0 — 信封存在时剥一层; h2 应答无信封 (data>=1) 不受影响
    if (nodeData === 0 && nodePtrs === 1) {
        [node, nodeData, nodePtrs] = capnpStruct(words, node + nodeData);
    }
    // ConnectionResponse{result:union{error@0:ConnectionError, connectionDetails@1:ConnectionDetails}}
    const unionTag = nodeData > 0 ? Number(words[node] & 0xFFFFn) : 0;
    if (unionTag === 1) {
        // ConnectionDetails{uuid@0:Data, locationName@1:Text, tunnelIsRemotelyManaged@2:Bool}
        const [detTarget, detData] = capnpStruct(words, node + nodeData);
        const location = capnpText(words, detTarget + detData + 1);
        return { ok: true, location: location };
    }
    const cause = capnpText(words, node + nodeData);
    return { ok: false, error: cause || 'unknown error' };
}

// QUIC 数据流的 ConnectRequest: 前导之后的首个 capnp 消息, dest 携带完整请求 URL,
// type 区分 http(0)/websocket(1)/tcp(2), metadata 以 (Key, Value) 文本对携带请求头。
function capnpConnectRequest(data) {
    const words = capnpWords(data);
    if (!words.length) {
        throw new Error('empty Cap\'n Proto ConnectRequest');
    }
    let target, dataWords, pointerWords;
    [target, dataWords, pointerWords] = capnpStruct(words, 0);
    if (dataWords < 1 || pointerWords < 2) {
        throw new Error('unexpected ConnectRequest layout');
    }
    return {
        dest: capnpText(words, target + dataWords),
        type: Number(words[target] & 0xFFFFn),
        metadata: capnpStructList(words, target + dataWords + 1) || [],
    };
}

// ConnectResponse: errorText 非空表示该流被拒绝; metadata 携带 (HttpStatus, HttpHeader:name)
// 响应头, 之后同流继续写原始响应体 (websocket 类型随后进入裸字节双向转发)。
function capnpConnectResponse(errorText, metadata) {
    const msg = new CapnpBuilder();
    const root = msg.alloc(1);
    const body = msg.alloc(2);
    msg.structPtr(root, body, 0, 2);
    msg.writeBytes(body, errorText || '', true);
    msg.writeStructList(body + 1, metadata.length, 0, 2, (index, base) => {
        msg.writeBytes(base, metadata[index][0], true);
        msg.writeBytes(base + 1, metadata[index][1], true);
    });
    return msg.finish();
}

const MIME_TYPES = {
    '.js': 'text/javascript; charset=utf-8',
    '.mjs': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.map': 'application/json; charset=utf-8',
    '.wasm': 'application/wasm',
    '.html': 'text/html; charset=utf-8',
    '.htm': 'text/html; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.xml': 'application/xml',
    '.woff': 'font/woff2',
    '.woff2': 'font/woff2',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.ico': 'image/x-icon',
};

function inferContentType(requestPath) {
    const base = requestPath.endsWith('/') ? requestPath.slice(0, -1) : requestPath;
    const dot = base.lastIndexOf('.');
    if (dot < 0) {
        return '';
    }
    return MIME_TYPES[base.slice(dot).toLowerCase()] || '';
}

function b64Secret(value) {
    if (Array.isArray(value)) {
        return Buffer.from(value);
    }
    if (typeof value !== 'string') {
        throw new Error('quick tunnel secret has an unexpected type');
    }
    return Buffer.from(value + '='.repeat((-value.length) % 4), 'base64');
}

const UUID_RE = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

function requestQuickTunnel(service) {
    return new Promise((resolve, reject) => {
        let parsed;
        try {
            parsed = new URL(service.replace(/\/+$/, '') + '/tunnel');
        } catch (err) {
            reject(new Error('requesting quick tunnel failed: ' + err.message));
            return;
        }
        const mod = parsed.protocol === 'https:' ? https : http;
        const req = mod.request(parsed, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'User-Agent': 'cftunnel.js/1.0' },
            timeout: 15000,
        }, (res) => {
            const chunks = [];
            res.on('data', (chunk) => chunks.push(chunk));
            res.on('error', reject);
            res.on('end', () => {
                const body = Buffer.concat(chunks);
                const status = res.statusCode;
                let data;
                try {
                    data = JSON.parse(body.toString('utf8'));
                } catch (err) {
                    reject(new Error('quick tunnel returned non-JSON (' + status + '): ' + body.subarray(0, 300).toString('utf8')));
                    return;
                }
                const result = data.result || {};
                if (!(data.success ?? true) || !result) {
                    reject(new Error('quick tunnel request was rejected: ' + JSON.stringify(data.errors)));
                    return;
                }
                try {
                    const idStr = String(result.id);
                    if (!UUID_RE.test(idStr)) {
                        throw new Error('bad tunnel id');
                    }
                    if (typeof result.account_tag !== 'string' || typeof result.hostname !== 'string') {
                        throw new Error('bad account tag or hostname');
                    }
                    const secret = b64Secret(result.secret);
                    const tunnelId = Buffer.from(idStr.replace(/-/g, ''), 'hex');
                    resolve([result.hostname, result.account_tag, secret, tunnelId]);
                } catch (err) {
                    reject(new Error('invalid quick tunnel response: ' + err.message));
                }
            });
        });
        req.on('error', (err) => reject(new Error('requesting quick tunnel failed: ' + err.message)));
        req.end();
    });
}

function serializeHeaders(headers) {
    return headers.map(([name, value]) =>
        Buffer.from(name, 'utf8').toString('base64').replace(/=+$/, '') +
        ':' +
        Buffer.from(value, 'utf8').toString('base64').replace(/=+$/, '')
    ).join(';');
}

class BufferedReader {
    constructor(socket) {
        this.socket = socket;
        this.buffer = Buffer.alloc(0);
        this.waiters = [];
        this.errored = null;
        this.closed = false;
        socket.on('data', (chunk) => {
            this.buffer = this.buffer.length ? Buffer.concat([this.buffer, chunk]) : chunk;
            this._drain();
        });
        socket.on('error', (err) => {
            this.errored = err;
            this._drain();
        });
        socket.on('end', () => {
            this.closed = true;
            this._drain();
        });
        socket.on('close', () => {
            this.closed = true;
            this._drain();
        });
    }

    _drain() {
        while (this.waiters.length > 0) {
            const waiter = this.waiters[0];
            if (this.buffer.length >= waiter.need) {
                this.waiters.shift();
                const chunk = this.buffer.subarray(0, waiter.need);
                this.buffer = this.buffer.subarray(waiter.need);
                waiter.resolve(chunk);
            } else if (this.errored !== null) {
                this.waiters.shift();
                waiter.reject(this.errored);
            } else if (this.closed) {
                this.waiters.shift();
                waiter.reject(new Error('connection closed'));
            } else {
                break;
            }
        }
    }

    readExact(count) {
        if (this.errored !== null) {
            return Promise.reject(this.errored);
        }
        if (this.buffer.length >= count) {
            const chunk = this.buffer.subarray(0, count);
            this.buffer = this.buffer.subarray(count);
            return Promise.resolve(chunk);
        }
        if (this.closed) {
            return Promise.reject(new Error('connection closed'));
        }
        return new Promise((resolve, reject) => {
            this.waiters.push({ need: count, resolve, reject });
            this._drain();
        });
    }
}

class H2Connection {
    constructor(sock, origin, accountTag, tunnelSecret, tunnelId, connIndex, logger, tunnelUrl = null, showTunnel = false, tunnelState = null) {
        this.sock = sock;
        this.reader = new BufferedReader(sock);
        this.origin = origin;
        this.accountTag = accountTag;
        this.tunnelSecret = tunnelSecret;
        this.tunnelId = tunnelId;
        this.connIndex = connIndex;
        this.log = logger;
        this.tunnelUrl = tunnelUrl;
        this.showTunnel = showTunnel;
        this.tunnelState = tunnelState || { printed: false };
        this.decoder = new HpackDecoder();
        this.connectionWindow = 65535;
        this.streamWindows = new Map();
        this.peerMaxFrame = MAX_FRAME_SIZE;
        this.streams = new Map();
        this.control = null;
        this.stopped = false;
        this.registered = false;
        this.registrationFailed = false;
        this.windowWaiters = [];
    }

    sendFrame(frameType, flags, streamId, payload = Buffer.alloc(0)) {
        if (payload.length > 0xFFFFFF) {
            throw new Error('HTTP/2 frame too large');
        }
        const header = Buffer.alloc(9);
        header.writeUIntBE(payload.length, 0, 3);
        header[3] = frameType;
        header[4] = flags;
        header.writeUInt32BE(streamId & 0x7FFFFFFF, 5);
        this.sock.write(Buffer.concat([header, payload]));
    }

    sendHeaders(streamId, headers, endStream = false) {
        const payload = encodeHeaders(headers);
        const flags = 4 | (endStream ? 1 : 0);
        this.sendFrame(1, flags, streamId, payload);
    }

    _waitWindow(streamId) {
        if (this.connectionWindow > 0 && (this.streamWindows.get(streamId) ?? 65535) > 0) {
            return Promise.resolve();
        }
        return new Promise((resolve) => {
            this.windowWaiters.push({ streamId, resolve });
        });
    }

    _notifyWindows() {
        const remaining = [];
        for (const waiter of this.windowWaiters) {
            const streamWindow = this.streamWindows.get(waiter.streamId) ?? 65535;
            if (this.connectionWindow > 0 && streamWindow > 0) {
                waiter.resolve();
            } else {
                remaining.push(waiter);
            }
        }
        this.windowWaiters = remaining;
    }

    _releaseWaiters() {
        for (const waiter of this.windowWaiters) {
            waiter.resolve();
        }
        this.windowWaiters = [];
    }

    async sendData(streamId, payload, endStream = false) {
        const len = payload.length;
        let offset = 0;
        do {
            await this._waitWindow(streamId);
            if (this.stopped) {
                return;
            }
            const streamWindow = this.streamWindows.get(streamId) ?? 65535;
            const amount = Math.min(len - offset, this.connectionWindow, streamWindow, this.peerMaxFrame);
            const flags = endStream && offset + amount >= len ? 1 : 0;
            const chunk = payload.subarray(offset, offset + amount);
            this.connectionWindow -= amount;
            this.streamWindows.set(streamId, streamWindow - amount);
            this.sendFrame(0, flags, streamId, chunk);
            offset += amount;
        } while (offset < len);
    }

    sendWindowUpdate(streamId, increment) {
        if (increment > 0) {
            const payload = Buffer.alloc(4);
            payload.writeUInt32BE(increment & 0x7FFFFFFF, 0);
            this.sendFrame(8, 0, streamId, payload);
        }
    }

    async readFrame() {
        const header = await this.reader.readExact(9);
        const length = header.readUIntBE(0, 3);
        const frameType = header[3];
        const flags = header[4];
        const streamId = header.readUInt32BE(5) & 0x7FFFFFFF;
        const payload = await this.reader.readExact(length);
        return [frameType, flags, streamId, payload];
    }

    async readHeaders(flags, streamId, payload) {
        if (flags & 8) {
            const padLength = payload[0];
            payload = payload.subarray(1);
            if (padLength > payload.length) {
                throw new Error('invalid HTTP/2 padding');
            }
            payload = padLength ? payload.subarray(0, payload.length - padLength) : payload;
        }
        if (flags & 32) {
            payload = payload.subarray(5);
        }
        const blocks = [payload];
        while (!(flags & 4)) {
            const frame = await this.readFrame();
            if (frame[0] !== 9 || frame[2] !== streamId) {
                throw new Error('expected CONTINUATION frame');
            }
            blocks.push(frame[3]);
            flags = frame[1];
        }
        return this.decoder.decode(Buffer.concat(blocks));
    }

    openControl(streamId) {
        if (this.control !== null) {
            return;
        }
        this.control = new ControlStream(this, streamId, this.log);
        this.sendHeaders(streamId, [[':status', '200']]);
        this.control.start(this.accountTag, this.tunnelSecret, this.tunnelId, this.connIndex);
    }

    updateConfig(streamId, body) {
        let version = 0;
        try {
            const data = JSON.parse(body.length ? body.toString('utf8') : '{}');
            const parsed = parseInt(data.version, 10);
            if (!Number.isNaN(parsed)) {
                version = parsed;
            }
        } catch (err) {
            // ignore
        }
        const response = Buffer.from(JSON.stringify({ latestAppliedVersion: version }));
        this.sendHeaders(streamId, [
            [':status', '200'],
            ['content-type', 'application/json'],
            ['content-length', String(response.length)],
        ]);
        this.sendData(streamId, response, true);
    }

    requestFinished(streamId, request) {
        if (request.upgrade === 'update-configuration') {
            this.updateConfig(streamId, Buffer.concat(request.body));
            return;
        }
        if (request.websocket) {
            return;
        }
        if (request.finished) {
            return;
        }
        request.finished = true;
        this.proxyRequest(streamId, request).catch(() => {});
    }

    async proxyRequest(streamId, request) {
        try {
            const response = await proxyToOrigin(
                this.origin,
                request.method,
                request.path,
                request.headers,
                Buffer.concat(request.body)
            );
            const userHeaders = [];
            const directHeaders = [];
            for (const [name, value] of response.headers) {
                const lower = name.toLowerCase();
                if (lower === 'content-length') {
                    directHeaders.push([lower, value]);
                }
                const internal = lower.startsWith('cf-int-') ||
                    lower.startsWith('cf-cloudflared-') ||
                    lower.startsWith('cf-proxy-') ||
                    lower.startsWith(':');
                if (!internal || lower === 'connection' || lower === 'upgrade' || lower === 'sec-websocket-accept') {
                    userHeaders.push([lower, value]);
                }
            }
            if (!userHeaders.some(([name]) => name === 'content-type')) {
                const inferred = inferContentType(request.path);
                if (inferred) {
                    userHeaders.push(['content-type', inferred]);
                }
            }
            const serialized = serializeHeaders(userHeaders);
            const status = response.status === 101 ? 200 : response.status;
            const outHeaders = [
                [':status', String(status)],
                ...directHeaders,
                ['cf-cloudflared-response-headers', serialized],
                ['cf-cloudflared-response-meta', '{"src":"origin","flow_rate_limited":false}'],
            ];
            this.sendHeaders(streamId, outHeaders);
            for await (const chunk of response.body) {
                await this.sendData(streamId, chunk, false);
            }
            await this.sendData(streamId, Buffer.alloc(0), true);
        } catch (err) {
            this.log.warning('stream ' + streamId + ' proxy failed: ' + err);
            try {
                this.sendHeaders(streamId, [[':status', '502']], true);
            } catch (ignored) {
                // ignore
            }
        }
    }

    async run() {
        const preface = await this.reader.readExact(24);
        if (!preface.equals(Buffer.from('PRI * HTTP/2.0\r\n\r\nSM\r\n\r\n'))) {
            throw new Error('edge did not send the HTTP/2 client preface');
        }
        const settings = Buffer.alloc(6);
        settings.writeUInt16BE(3, 0);
        settings.writeUInt32BE(100, 2);
        this.sendFrame(4, 0, 0, settings);
        if (this.showTunnel && !this.tunnelState.printed) {
            process.stdout.write(this.tunnelUrl + '\n');
            this.tunnelState.printed = true;
        }
        try {
            while (!this.stopped) {
                const [frameType, flags, streamId, payload] = await this.readFrame();
                if (frameType === 4) {
                    if (!(flags & 1)) {
                        if (payload.length % 6) {
                            throw new Error('invalid SETTINGS payload');
                        }
                        for (let pos = 0; pos < payload.length; pos += 6) {
                            const setting = payload.readUInt16BE(pos);
                            const value = payload.readUInt32BE(pos + 2);
                            if (setting === 4) {
                                const delta = value - 65535;
                                for (const key of this.streamWindows.keys()) {
                                    this.streamWindows.set(key, Math.max(0, this.streamWindows.get(key) + delta));
                                }
                            } else if (setting === 5 && value >= 16384 && value <= 16777215) {
                                this.peerMaxFrame = value;
                            }
                        }
                        this.sendFrame(4, 1, 0);
                    }
                    continue;
                }
                if (frameType === 6) {
                    if (!(flags & 1)) {
                        this.sendFrame(6, 1, 0, payload);
                    }
                    continue;
                }
                if (frameType === 8) {
                    if (payload.length !== 4) {
                        continue;
                    }
                    const increment = payload.readUInt32BE(0) & 0x7FFFFFFF;
                    if (streamId === 0) {
                        this.connectionWindow += increment;
                    } else {
                        this.streamWindows.set(streamId, (this.streamWindows.get(streamId) ?? 65535) + increment);
                    }
                    this._notifyWindows();
                    continue;
                }
                if (frameType === 3) {
                    this.streams.delete(streamId);
                    continue;
                }
                if (frameType === 7) {
                    break;
                }
                if (frameType === 1) {
                    const headers = await this.readHeaders(flags, streamId, payload);
                    if (!this.streamWindows.has(streamId)) {
                        this.streamWindows.set(streamId, 65535);
                    }
                    this.handleHeaders(streamId, flags, headers);
                    continue;
                }
                if (frameType === 0) {
                    this.handleData(streamId, flags, payload);
                    continue;
                }
            }
        } finally {
            this.stopped = true;
            this._releaseWaiters();
            for (const request of this.streams.values()) {
                if (request.websocketProxy) {
                    request.websocketProxy.stop();
                }
            }
            try {
                this.sock.destroy();
            } catch (ignored) {
                // ignore
            }
        }
    }

    handleHeaders(streamId, flags, headers) {
        const headerMap = {};
        for (const [name, value] of headers) {
            if (name.startsWith(':')) {
                headerMap[name] = value;
            } else {
                headerMap[name.toLowerCase()] = value;
            }
        }
        const upgrade = (headerMap[CONTROL_HEADER] || '').trim().toLowerCase();
        if (upgrade === CONTROL_STREAM) {
            this.openControl(streamId);
            if (flags & 1) {
                this.control.finished = true;
            }
            return;
        }
        const request = {
            method: headerMap[':method'] || 'GET',
            path: headerMap[':path'] || '/',
            authority: headerMap[':authority'] || '',
            headers: headers.filter(([name]) => !name.startsWith(':')),
            body: [],
            upgrade: upgrade,
            websocket: upgrade === 'websocket' || (headerMap[':protocol'] || '').toLowerCase() === 'websocket',
            ended: Boolean(flags & 1),
            finished: false,
        };
        this.streams.set(streamId, request);
        if (request.websocket) {
            request.websocketProxy = new WebSocketProxy(this, streamId, request, this.origin, this.log);
            request.websocketProxy.start();
        } else if (request.ended) {
            this.requestFinished(streamId, request);
        }
    }

    handleData(streamId, flags, payload) {
        this.sendWindowUpdate(0, payload.length);
        this.sendWindowUpdate(streamId, payload.length);
        if (this.control !== null && this.control.streamId === streamId) {
            this.control.feed(payload);
            if (flags & 1) {
                this.control.finished = true;
            }
            return;
        }
        const request = this.streams.get(streamId);
        if (request === undefined) {
            return;
        }
        if (request.websocketProxy !== undefined) {
            request.websocketProxy.feed(payload, Boolean(flags & 1));
            return;
        }
        if (payload.length) {
            request.body.push(payload);
        }
        if (flags & 1) {
            request.ended = true;
            this.requestFinished(streamId, request);
        }
    }
}

class WebSocketProxy {
    constructor(connection, streamId, request, origin, logger) {
        this.connection = connection;
        this.streamId = streamId;
        this.request = request;
        this.origin = origin;
        this.log = logger;
        this.queue = [];
        this.waiters = [];
        this.stopped = false;
        this.sock = null;
    }

    start() {
        this.run().catch(() => {});
    }

    feed(payload, endStream = false) {
        if (payload.length) {
            this.queue.push(payload);
        }
        if (endStream) {
            this.queue.push(null);
        }
        this._wake();
    }

    stop() {
        if (this.stopped) {
            return;
        }
        this.stopped = true;
        this._wake();
        if (this.sock !== null) {
            try {
                this.sock.destroy();
            } catch (ignored) {
                // ignore
            }
        }
    }

    _wake() {
        for (const waiter of this.waiters) {
            waiter();
        }
        this.waiters = [];
    }

    async _next() {
        while (!this.stopped) {
            if (this.queue.length) {
                return this.queue.shift();
            }
            await new Promise((resolve) => this.waiters.push(resolve));
        }
        return null;
    }

    async run() {
        try {
            this.sock = await openOriginSocket(this.origin);
            this.sendHandshake();
            const response = await readHttp1Response(this.sock);
            const userHeaders = [];
            const directHeaders = [];
            for (const [name, value] of response.headers) {
                const lower = name.toLowerCase();
                if (lower === 'content-length') {
                    directHeaders.push([lower, value]);
                }
                const internal = lower.startsWith('cf-int-') ||
                    lower.startsWith('cf-cloudflared-') ||
                    lower.startsWith('cf-proxy-') ||
                    lower.startsWith(':');
                if (!internal || lower === 'connection' || lower === 'upgrade' || lower === 'sec-websocket-accept') {
                    userHeaders.push([lower, value]);
                }
            }
            const serialized = serializeHeaders(userHeaders);
            const status = response.status === 101 ? 200 : response.status;
            const outHeaders = [
                [':status', String(status)],
                ...directHeaders,
                ['cf-cloudflared-response-headers', serialized],
                ['cf-cloudflared-response-meta', '{"src":"origin","flow_rate_limited":false}'],
            ];
            this.connection.sendHeaders(this.streamId, outHeaders);
            this.writeToOrigin().catch(() => {});
            await this.pumpOrigin(response.rest);
        } catch (err) {
            this.log.warning('websocket stream ' + this.streamId + ' failed: ' + err);
            try {
                this.connection.sendHeaders(this.streamId, [[':status', '502']], true);
            } catch (ignored) {
                // ignore
            }
        } finally {
            this.stop();
        }
    }

    async pumpOrigin(firstChunk) {
        if (firstChunk.length) {
            await this.connection.sendData(this.streamId, firstChunk, false);
        }
        for await (const chunk of this.sock) {
            if (this.stopped) {
                break;
            }
            await this.connection.sendData(this.streamId, chunk, false);
        }
        if (!this.stopped) {
            await this.connection.sendData(this.streamId, Buffer.alloc(0), true);
        }
    }

    async writeToOrigin() {
        while (!this.stopped) {
            const payload = await this._next();
            if (payload === null) {
                return;
            }
            try {
                this.sock.write(payload);
            } catch (err) {
                this.stopped = true;
                return;
            }
        }
    }

    sendHandshake() {
        const parsed = new URL(this.origin);
        const target = this.request.path.startsWith('/') ? this.request.path : '/' + this.request.path;
        const lines = ['GET ' + target + ' HTTP/1.1'];
        let hasKey = false;
        let hasVersion = false;
        let hasOrigin = false;
        for (const [name, value] of this.request.headers) {
            const lower = name.toLowerCase();
            if (lower === 'host' || lower === 'connection' || lower === 'upgrade' ||
                lower === 'content-length' || lower === 'transfer-encoding') {
                continue;
            }
            if (lower === 'sec-websocket-key') {
                hasKey = true;
            } else if (lower === 'sec-websocket-version') {
                hasVersion = true;
            } else if (lower === 'origin') {
                hasOrigin = true;
            }
            lines.push(name + ': ' + value);
        }
        lines.push('Host: ' + parsed.host);
        if (!hasOrigin && this.request.authority) {
            lines.push('Origin: https://' + this.request.authority);
        }
        if (!hasKey) {
            lines.push('Sec-WebSocket-Key: ' + crypto.randomBytes(16).toString('base64'));
        }
        if (!hasVersion) {
            lines.push('Sec-WebSocket-Version: 13');
        }
        lines.push('Connection: Upgrade');
        lines.push('Upgrade: websocket');
        this.sock.write(Buffer.from(lines.join('\r\n') + '\r\n\r\n', 'latin1'));
    }
}

class ControlStream {
    constructor(connection, streamId, logger, options = {}) {
        this.connection = connection;
        this.streamId = streamId;
        this.log = logger;
        this.buffer = Buffer.alloc(0);
        this.finished = false;
        // QUIC 控制流 (流 0) 直接承载 capnp RPC (bootstrap + registerConnection), 实机取证
        // (2026-10-31, AWS 干净网络): 无需 rpcStreamProtocolSignature 前导 — 加了前导边缘
        // 反而不响应 (30s 后 registration_failed)。签名前导仅用于 UDP session 等附加 RPC 流
        // (cloudflared tunnelrpc/quic/cloudflared_client.go)。options.quic 当前无消费方, 保留。
        this.quicPreamble = options.quic === true;
    }

    start(accountTag, secret, tunnelId, connIndex) {
        this.connection.sendData(this.streamId, capnpBootstrap(0), false);
        this.connection.sendData(this.streamId, capnpRegister(1, 0, accountTag, secret, tunnelId, connIndex), false);
    }

    feed(payload) {
        this.buffer = this.buffer.length ? Buffer.concat([this.buffer, payload]) : payload;
        let messages, rest;
        [messages, rest] = capnpMessages(this.buffer);
        this.buffer = rest;
        for (const message of messages) {
            try {
                const result = capnpReturnResult(message);
                if (result.bootstrap) {
                    // bootstrap 应答 (Payload.content = capability): 非注册结果, 静默跳过
                    continue;
                }
                if (result.ok) {
                    this.log.info('tunnel connection registered at ' + (result.location || 'unknown'));
                    this.connection.registered = true;
                } else {
                    this.log.warning('tunnel registration failed: ' + (result.error || 'unknown error'));
                    // 🛡️ 注册失败: 结束本轮连接, 由重连循环计数, 连续失败达阈值后自动重新注册换新域名
                    this.connection.registrationFailed = true;
                    this.connection.stopped = true;
                }
            } catch (err) {
                this.log.debug('ignoring control RPC message: ' + err);
            }
        }
    }
}

function openOriginSocket(origin) {
    return new Promise((resolve, reject) => {
        let parsed;
        try {
            parsed = new URL(origin);
        } catch (err) {
            reject(new Error('origin must be an http:// or https:// URL'));
            return;
        }
        if (!['http:', 'https:'].includes(parsed.protocol) || !parsed.hostname) {
            reject(new Error('origin must be an http:// or https:// URL'));
            return;
        }
        const isHttps = parsed.protocol === 'https:';
        const port = parsed.port || (isHttps ? 443 : 80);
        const raw = net.connect({ host: parsed.hostname, port });
        let settled = false;
        const finish = (fn, value) => {
            if (settled) {
                return;
            }
            settled = true;
            raw.removeListener('error', onRawError);
            raw.setTimeout(0);
            fn(value);
        };
        const onRawError = (err) => {
            if (!settled) {
                finish(reject, err);
            }
        };
        raw.on('error', onRawError);
        raw.setTimeout(30000, () => raw.destroy(new Error('origin connection timeout')));
        raw.on('connect', () => {
            if (!isHttps) {
                finish(resolve, raw);
                return;
            }
            const tlsSock = tls.connect({ socket: raw, servername: parsed.hostname });
            tlsSock.on('error', (err) => {
                if (!settled) {
                    finish(reject, err);
                }
            });
            tlsSock.on('secureConnect', () => {
                finish(resolve, tlsSock);
            });
        });
    });
}

function rawHeaderPairs(res) {
    const pairs = [];
    for (let i = 0; i < res.rawHeaders.length; i += 2) {
        pairs.push([res.rawHeaders[i], res.rawHeaders[i + 1]]);
    }
    return pairs;
}

function proxyToOrigin(origin, method, requestPath, incomingHeaders, body) {
    return new Promise((resolve, reject) => {
        let parsed;
        try {
            parsed = new URL(origin);
        } catch (err) {
            reject(new Error('origin must be an http:// or https:// URL'));
            return;
        }
        if (!['http:', 'https:'].includes(parsed.protocol) || !parsed.hostname) {
            reject(new Error('origin must be an http:// or https:// URL'));
            return;
        }
        const isHttps = parsed.protocol === 'https:';
        const port = parsed.port || (isHttps ? 443 : 80);
        const headers = {};
        for (const [name, value] of incomingHeaders) {
            const lower = name.toLowerCase();
            if (lower === 'host' || lower === 'connection' || lower === 'transfer-encoding' || lower === 'content-length') {
                continue;
            }
            headers[name] = value;
        }
        headers['Host'] = parsed.host;
        if (body.length) {
            headers['Content-Length'] = String(body.length);
        }
        const target = requestPath.startsWith('/') ? requestPath : '/' + requestPath;
        const mod = isHttps ? https : http;
        const req = mod.request({
            hostname: parsed.hostname,
            port: port,
            path: target,
            method: method,
            headers: headers,
            timeout: 30000,
        }, (res) => {
            resolve({
                status: res.statusCode,
                headers: rawHeaderPairs(res),
                body: res,
            });
        });
        req.on('error', (err) => reject(err));
        req.end(body.length ? body : undefined);
    });
}

function readHttp1Response(sock) {
    return new Promise((resolve, reject) => {
        let buffer = Buffer.alloc(0);
        const cleanup = () => {
            sock.removeListener('data', onData);
            sock.removeListener('error', onError);
            sock.removeListener('end', onClosed);
            sock.removeListener('close', onClosed);
        };
        const onData = (chunk) => {
            buffer = buffer.length ? Buffer.concat([buffer, chunk]) : chunk;
            const idx = buffer.indexOf('\r\n\r\n');
            if (idx < 0) {
                return;
            }
            cleanup();
            const head = buffer.subarray(0, idx).toString('latin1');
            const lines = head.split('\r\n');
            const parts = lines[0].split(' ');
            const status = parseInt(parts[1], 10);
            if (!Number.isInteger(status)) {
                reject(new Error('malformed HTTP/1.1 response status'));
                return;
            }
            const headers = [];
            for (let i = 1; i < lines.length; i++) {
                const line = lines[i];
                if (!line) {
                    continue;
                }
                const colon = line.indexOf(':');
                if (colon > 0) {
                    headers.push([line.slice(0, colon).trim(), line.slice(colon + 1).trim()]);
                }
            }
            resolve({ status: status, headers: headers, rest: buffer.subarray(idx + 4) });
        };
        const onError = (err) => {
            cleanup();
            reject(err);
        };
        const onClosed = () => {
            cleanup();
            reject(new Error('origin closed before response headers'));
        };
        sock.on('data', onData);
        sock.on('error', onError);
        sock.on('end', onClosed);
        sock.on('close', onClosed);
    });
}
// 🔐 A-2 折中校验: Cloudflare edge (7844) 出示的证书由其私有 "CloudFlare Origin SSL" CA 签发,
// 不在公共信任库 (cf. cloudflared tlsconfig/cloudflare_ca.go 内置固定根), 系统根证书永远验不过。
// 因此不固定证书, 退而校验对端确为 Cloudflare Origin SSL 体系签发且域名匹配, 兜底防止连到任意端点。
// KISAMA_EDGE_INSECURE=true 仍可整体豁免。
function verifyEdgeCertificate(cert) {
    if (!cert || !cert.issuer) return 'no peer certificate';
    if (cert.issuer.O !== 'CloudFlare, Inc.') return 'issuer O mismatch: ' + (cert.issuer.O || '');
    if (!String(cert.issuer.OU || '').startsWith('CloudFlare Origin SSL')) return 'issuer OU mismatch: ' + (cert.issuer.OU || '');
    if (!cert.subject || cert.subject.CN !== 'CloudFlare Origin Certificate') return 'subject CN mismatch';
    const names = String(cert.subjectaltname || '').split(',').map((s) => s.trim().toLowerCase());
    const covered = names.some((n) => {
        if (!n.startsWith('dns:')) return false;
        const dns = n.slice(4);
        return dns === 'h2.cftunnel.com' || dns === 'cftunnel.com' ||
            (dns.startsWith('*.') && 'h2.cftunnel.com'.endsWith(dns.slice(1)));
    });
    if (!covered) return 'SAN does not cover h2.cftunnel.com';
    return null;
}
function connectEdge(verifyCertificate, logger) {
    const candidates = EDGE_HOSTS.slice().sort(() => Math.random() - 0.5);
    let lastError = null;
    const attempt = async () => {
        for (const host of candidates) {
            try {
                return await new Promise((resolve, reject) => {
                    const sock = tls.connect({
                        host: host,
                        port: EDGE_PORT,
                        ALPNProtocols: ['h2'],
                        servername: 'h2.cftunnel.com',
                        rejectUnauthorized: false,
                    });
                    sock.setTimeout(10000, () => sock.destroy(new Error('connection timeout')));
                    sock.on('error', reject);
                    sock.on('secureConnect', () => {
                        if (verifyCertificate) {
                            const verifyError = verifyEdgeCertificate(sock.getPeerCertificate(false));
                            if (verifyError) {
                                sock.destroy(new Error('edge certificate verification failed: ' + verifyError));
                                return;
                            }
                        }
                        const alpn = sock.alpnProtocol;
                        if (alpn && alpn !== 'h2') {
                            sock.destroy(new Error('edge did not negotiate h2'));
                            return;
                        }
                        // 🛡️ 空闲超时防半开假死: edge 有周期 PING, 长时间无任何入站数据 = 连接已死,
                        // 主动断开走重连 (KISAMA_ARGO_IDLE_TIMEOUT 可调, 0=禁用)
                        if (argoIdleTimeoutMs > 0) {
                            sock.setTimeout(argoIdleTimeoutMs, () => sock.destroy(new Error('edge connection idle timeout')));
                        } else {
                            sock.setTimeout(0);
                        }
                        logger.info('connected to ' + host + ':' + EDGE_PORT);
                        resolve(sock);
                    });
                });
            } catch (err) {
                lastError = err;
                logger.warning('edge ' + host + ' failed: ' + err);
            }
        }
        throw new Error('all Cloudflare edges failed: ' + lastError);
    };
    return attempt();
}


// ============================================================================
// 🚀 QUIC 边缘传输 (移植自 cftunnel-product.js, 零依赖手写 QUIC v1 + TLS 1.3)
// 与 h2 路径同端口 7844, 但走 UDP: SNI 固定 quic.cftunnel.com, ALPN argotunnel。
// 注册协议 (Cap'n Proto bootstrap/register) 与 h2 完全共用, 传输可按隧道独立选择。
// ============================================================================
const QUIC_DATA_STREAM_SIGNATURE = Buffer.from('0a36cd12a13e', 'hex');
const QUIC_RPC_STREAM_SIGNATURE = Buffer.from('52bb825cdb65', 'hex');
const QUIC_DATA_STREAM_PREAMBLE = Buffer.concat([QUIC_DATA_STREAM_SIGNATURE, Buffer.from('01', 'latin1')]);
// QUIC 控制流 (RPC) 前导: 签名 + 版本 "01", 对齐 cloudflared tunnelrpc/quic/protocol.go 的
// writeRPCStreamPreamble — 缺失时边缘 determineProtocol 得到 unknown signature 直接拒绝注册
// (实机取证: 边缘在控制流上回 RPC 异常后关闭连接)。h2 路径经 HTTP 头识别控制流, 无此前导。
const QUIC_RPC_STREAM_PREAMBLE = Buffer.concat([QUIC_RPC_STREAM_SIGNATURE, Buffer.from('01', 'latin1')]);
const QUIC_CONNECTION_TYPE = { http: 0, websocket: 1, tcp: 2 };
const QUIC_META_METHOD = 'HttpMethod';
const QUIC_META_HOST = 'HttpHost';
const QUIC_META_STATUS = 'HttpStatus';
const QUIC_META_HEADER = 'HttpHeader';

const QUIC_VERSION = 0x00000001;
const QUIC_ALPN = 'argotunnel';
// 边缘按该固定 SNI 选择证书与 QUIC 协议栈; 实机确认 (2026-10-31, AWS 干净网络) 用该 SNI
// 完整走通 TLS 1.3 握手 (155B ServerHello → 标准 Handshake epoch flight)。
// ⚠️ 切勿改用 region 主机名做 SNI: 边缘会走另一套入口 (1280B 填充 ServerHello 后停滞,
// 永不下发 flight)。另注: 单机 sing-box TUN 等本地代理会干扰 QUIC 流, 联调必须在干净网络。
const QUIC_SERVER_NAME = 'quic.cftunnel.com';
const QUIC_INITIAL_SALT = Buffer.from('38762cf7f55934b34d179ae6a4c80cadccbb7f0a', 'hex');
const QUIC_HRR_RANDOM = Buffer.from('cf21ad74e59a6111be1d8c021e65b891c2a211167abb8c5e079e09e2c8a8339c', 'hex');
const QUIC_SAMPLE_SIZE = 16;
const QUIC_PN_LEN = 4;
const QUIC_MAX_PACKET = 1232;
const QUIC_MIN_INITIAL = 1200;
const QUIC_EPOCH_INITIAL = 0;
const QUIC_EPOCH_HANDSHAKE = 1;
const QUIC_EPOCH_APPLICATION = 2;
const QUIC_EPOCH_NAMES = ['initial', 'handshake', 'one-rtt'];
const QUIC_FRAME = {
    padding: 0x00,
    ping: 0x01,
    ack: 0x02,
    ackEcn: 0x03,
    resetStream: 0x04,
    stopSending: 0x05,
    crypto: 0x06,
    newToken: 0x07,
    stream: 0x08,
    maxData: 0x10,
    maxStreamData: 0x11,
    maxStreamsBidi: 0x12,
    maxStreamsUni: 0x13,
    newConnectionId: 0x18,
    retireConnectionId: 0x19,
    pathChallenge: 0x1a,
    pathResponse: 0x1b,
    transportClose: 0x1c,
    applicationClose: 0x1d,
    handshakeDone: 0x1e,
    datagram: 0x30,
    datagramLen: 0x31,
};
const QUIC_PARAM = {
    originalDestinationConnectionId: 0x00,
    maxIdleTimeout: 0x01,
    statelessResetToken: 0x02,
    maxUdpPayloadSize: 0x03,
    initialMaxData: 0x04,
    initialMaxStreamDataBidiLocal: 0x05,
    initialMaxStreamDataBidiRemote: 0x06,
    initialMaxStreamDataUni: 0x07,
    initialMaxStreamsBidi: 0x08,
    initialMaxStreamsUni: 0x09,
    ackDelayExponent: 0x0a,
    maxAckDelay: 0x0b,
    disableActiveMigration: 0x0c,
    activeConnectionIdLimit: 0x0e,
    initialSourceConnectionId: 0x0f,
    retrySourceConnectionId: 0x10,
    maxDatagramFrameSize: 0x20,
};

function quicVarintSize(value) {
    const v = BigInt(value);
    if (v < 0x40n) {
        return 1;
    }
    if (v < 0x4000n) {
        return 2;
    }
    if (v < 0x40000000n) {
        return 4;
    }
    return 8;
}

function quicWriteVarint(value) {
    const v = BigInt(value);
    let out;
    let size;
    let prefix;
    if (v < 0x40n) {
        size = 1;
        prefix = 0;
    } else if (v < 0x4000n) {
        size = 2;
        prefix = 0x40;
    } else if (v < 0x40000000n) {
        size = 4;
        prefix = 0x80;
    } else {
        size = 8;
        prefix = 0xc0;
    }
    out = Buffer.alloc(size);
    let rest = v;
    for (let i = size - 1; i > 0; i--) {
        out[i] = Number(rest & 0xffn);
        rest >>= 8n;
    }
    out[0] = Number(rest) | prefix;
    return out;
}

// returns null when the buffer does not hold a complete varint yet
function quicReadVarint(buffer, offset) {
    if (buffer.length - offset < 1) {
        return null;
    }
    const first = buffer[offset];
    const size = 1 << (first >> 6);
    if (buffer.length - offset < size) {
        return null;
    }
    let v = BigInt(first & 0x3f);
    for (let i = 1; i < size; i++) {
        v = (v << 8n) | BigInt(buffer[offset + i]);
    }
    return [v, size];
}

class QuicWriter {
    constructor() {
        this.parts = [];
    }

    byte(value) {
        this.parts.push(Buffer.from([value & 0xff]));
        return this;
    }

    bytes(value) {
        this.parts.push(Buffer.isBuffer(value) ? value : Buffer.from(value));
        return this;
    }

    fixed(value, length) {
        const out = Buffer.alloc(length);
        for (let i = length - 1; i >= 0; i--) {
            out[i] = Number(value & 0xffn);
            value >>= 8n;
        }
        this.parts.push(out);
        return this;
    }

    u8(value) {
        this.parts.push(Buffer.from([value & 0xff]));
        return this;
    }

    u16(value) {
        const out = Buffer.alloc(2);
        out.writeUInt16BE(value & 0xffff, 0);
        this.parts.push(out);
        return this;
    }

    u32(value) {
        const out = Buffer.alloc(4);
        out.writeUInt32BE(value >>> 0, 0);
        this.parts.push(out);
        return this;
    }

    varint(value) {
        this.parts.push(quicWriteVarint(value));
        return this;
    }

    build() {
        return Buffer.concat(this.parts);
    }
}

class QuicReader {
    constructor(buffer) {
        this.buffer = buffer;
        this.pos = 0;
    }

    get remaining() {
        return this.buffer.length - this.pos;
    }

    byte() {
        const value = this.buffer[this.pos];
        this.pos += 1;
        return value;
    }

    u16() {
        const value = this.buffer.readUInt16BE(this.pos);
        this.pos += 2;
        return value;
    }

    u24() {
        const value = this.buffer.readUIntBE(this.pos, 3);
        this.pos += 3;
        return value;
    }

    u32() {
        const value = this.buffer.readUInt32BE(this.pos);
        this.pos += 4;
        return value;
    }

    bytes(count) {
        const value = this.buffer.subarray(this.pos, this.pos + count);
        this.pos += count;
        return value;
    }

    varint() {
        const parsed = quicReadVarint(this.buffer, this.pos);
        if (parsed === null) {
            throw new Error('truncated QUIC varint');
        }
        this.pos += parsed[1];
        return parsed[0];
    }

    number() {
        const value = this.varint();
        if (value > BigInt(Number.MAX_SAFE_INTEGER)) {
            return Number.MAX_SAFE_INTEGER;
        }
        return Number(value);
    }
}

function hkdfExtract(hash, salt, ikm) {
    return crypto.createHmac(hash, salt).update(ikm).digest();
}

function hkdfExpand(hash, prk, info, length) {
    const out = [];
    let previous = Buffer.alloc(0);
    let counter = 1;
    while (out.reduce((a, b) => a + b.length, 0) < length) {
        previous = crypto.createHmac(hash, prk)
            .update(Buffer.concat([previous, info, Buffer.from([counter])]))
            .digest();
        out.push(previous);
        counter++;
    }
    return Buffer.concat(out).subarray(0, length);
}

function hkdfExpandLabel(hash, secret, label, context, length) {
    const fullLabel = Buffer.concat([Buffer.from('tls13 ', 'utf8'), Buffer.from(label, 'utf8')]);
    const ctx = context || Buffer.alloc(0);
    const info = Buffer.concat([
        Buffer.from([(length >> 8) & 0xff, length & 0xff]),
        Buffer.from([fullLabel.length]),
        fullLabel,
        Buffer.from([ctx.length]),
        ctx,
    ]);
    return hkdfExpand(hash, secret, info, length);
}

class QuicKeys {
    constructor(hash, cipher, secret) {
        this.hash = hash;
        this.cipher = cipher;
        this.secret = secret;
        const keyLength = cipher === 'aes-256-gcm' ? 32 : 16;
        this.key = hkdfExpandLabel(hash, secret, 'quic key', Buffer.alloc(0), keyLength);
        this.iv = hkdfExpandLabel(hash, secret, 'quic iv', Buffer.alloc(0), 12);
        this.hpKey = hkdfExpandLabel(hash, secret, 'quic hp', Buffer.alloc(0), keyLength);
        this.hpCipher = keyLength === 32 ? 'aes-256-ecb' : 'aes-128-ecb';
        this.tagSize = 16;
    }

    nonce(packetNumber) {
        const nonce = Buffer.from(this.iv);
        let rest = BigInt(packetNumber);
        for (let i = 0; i < 8; i++) {
            nonce[11 - i] ^= Number(rest & 0xffn);
            rest >>= 8n;
        }
        return nonce;
    }

    mask(sample) {
        const cipher = crypto.createCipheriv(this.hpCipher, this.hpKey, null);
        cipher.setAutoPadding(false);
        return Buffer.concat([cipher.update(sample), cipher.final()]).subarray(0, 5);
    }

    seal(packetNumber, plainHeader, payload) {
        const encryptor = crypto.createCipheriv(this.cipher, this.key, this.nonce(packetNumber));
        encryptor.setAAD(plainHeader);
        const body = Buffer.concat([encryptor.update(payload), encryptor.final()]);
        const tag = encryptor.getAuthTag();
        return Buffer.concat([body, tag]);
    }

    open(packetNumber, plainHeader, ciphertext) {
        const decryptor = crypto.createDecipheriv(this.cipher, this.key, this.nonce(packetNumber));
        decryptor.setAAD(plainHeader);
        decryptor.setAuthTag(ciphertext.subarray(ciphertext.length - this.tagSize));
        return Buffer.concat([
            decryptor.update(ciphertext.subarray(0, ciphertext.length - this.tagSize)),
            decryptor.final(),
        ]);
    }
}

function quicNextKeys(keys, keepHeaderProtection) {
    // RFC 9001 section 5.3: a key update derives the next packet protection secret,
    // and the key, IV and header protection key all change with it.
    const next = new QuicKeys(keys.hash, keys.cipher, hkdfExpandLabel(
        keys.hash,
        keys.secret,
        'quic ku',
        Buffer.alloc(0),
        keys.secret.length,
    ));
    if (keepHeaderProtection) {
        // The argo edge keeps the original header protection key across an update, so
        // reusing it keeps our packets readable for a peer that does the same.
        next.hpKey = keys.hpKey;
    }
    return next;
}

function quicInitialKeys(cid, isClient) {
    const hash = 'sha256';
    const initial = hkdfExtract(hash, QUIC_INITIAL_SALT, cid);
    const sendLabel = isClient ? 'client in' : 'server in';
    const recvLabel = isClient ? 'server in' : 'client in';
    return {
        send: new QuicKeys(hash, 'aes-128-gcm', hkdfExpandLabel(hash, initial, sendLabel, Buffer.alloc(0), 32)),
        recv: new QuicKeys(hash, 'aes-128-gcm', hkdfExpandLabel(hash, initial, recvLabel, Buffer.alloc(0), 32)),
    };
}

function rangesRemove(list, start, end) {
    const out = [];
    for (const item of list) {
        const itemStart = item.start;
        const itemEnd = item.start + item.length;
        if (itemEnd <= start || itemStart >= end) {
            out.push(item);
            continue;
        }
        if (itemStart < start) {
            out.push({ start: itemStart, length: start - itemStart });
        }
        if (itemEnd > end) {
            out.push({ start: end, length: itemEnd - end });
        }
    }
    return out;
}

function rangesUnion(a, b) {
    const merged = a.concat(b).sort((x, y) => x.start - y.start);
    const out = [];
    for (const item of merged) {
        const last = out.length ? out[out.length - 1] : null;
        const itemEnd = item.start + item.length;
        if (last && item.start <= last.start + last.length) {
            last.length = Math.max(last.length, itemEnd - last.start);
        } else {
            out.push({ start: item.start, length: item.length });
        }
    }
    return out;
}

class QuicByteSender {
    constructor(connection) {
        this.connection = connection;
        this.data = Buffer.alloc(0);
        this.pending = [];
        this.unacked = [];
        this.frontier = 0;
        this.fin = false;
        this.finUnacked = false;
    }

    get sentEnd() {
        return this.data.length;
    }

    append(payload, fin) {
        if (payload.length) {
            this.data = Buffer.concat([this.data, payload]);
            this.pending.push({ start: this.data.length - payload.length, length: payload.length });
        }
        if (fin) {
            this.fin = true;
            this.finUnacked = true;
        }
    }

    take(budget) {
        if (!this.pending.length || budget <= 0) {
            return null;
        }
        const range = this.pending[0];
        const length = Math.min(range.length, budget);
        const chunk = { start: range.start, length: length };
        range.start += length;
        range.length -= length;
        if (!range.length) {
            this.pending.shift();
        }
        chunk.bytes = this.data.subarray(chunk.start, chunk.start + length);
        // Bytes taken below the high-water mark are a retransmission: Karn's rule needs to be
        // able to tell them apart, because their acknowledgement says nothing about the RTT.
        chunk.retransmitted = chunk.start < this.frontier;
        this.frontier = Math.max(this.frontier, chunk.start + length);
        this.unacked = rangesUnion(this.unacked, [{ start: chunk.start, length: length }]);
        return chunk;
    }

    // a zero-length FIN only travels once every byte is accounted for
    takeFin() {
        if (!this.fin || !this.finUnacked || this.pending.length || this.unacked.length) {
            return false;
        }
        this.finUnacked = false;
        return true;
    }

    ack(start, length, includeFin) {
        this.unacked = rangesRemove(this.unacked, start, start + length);
        if (includeFin && this.fin && start + length >= this.data.length) {
            this.finUnacked = false;
        }
        this.connection.onSendProgress();
    }

    loss() {
        if (this.unacked.length) {
            this.frontier = this.unacked[0].start;
            this.pending = rangesUnion(this.pending, this.unacked).sort((a, b) => a.start - b.start);
            this.unacked = [];
        }
        if (this.fin) {
            this.finUnacked = true;
        }
    }

    // Only the bytes of one lost packet go back on the wire; everything else that is still
    // unacknowledged has to stay put, otherwise a single loss re-bursts the whole flight.
    lossRanges(items) {
        for (const item of items) {
            if (!item.length) {
                if (item.fin && this.fin) {
                    this.finUnacked = true;
                }
                continue;
            }
            this.unacked = rangesRemove(this.unacked, item.start, item.start + item.length);
            this.pending = rangesUnion(this.pending, [{ start: item.start, length: item.length }]).sort((a, b) => a.start - b.start);
        }
    }

    idle() {
        return !this.pending.length && !this.unacked.length && !this.finUnacked;
    }
}

// Ordered byte stream rebuilt from offset-addressed frames; retransmits are duplicates.
class QuicOffsetBuffer {
    constructor() {
        this.contiguous = 0;
        this.pending = [];
    }

    accept(start, bytes) {
        if (start > this.contiguous + 1048576) {
            return Buffer.alloc(0);
        }
        if (start < this.contiguous) {
            const drop = this.contiguous - start;
            if (drop >= bytes.length) {
                return Buffer.alloc(0);
            }
            bytes = bytes.subarray(drop);
            start = this.contiguous;
        }
        if (!bytes.length) {
            return Buffer.alloc(0);
        }
        if (start !== this.contiguous) {
            this.pending.push({ start: start, bytes: Buffer.from(bytes) });
            return Buffer.alloc(0);
        }
        const out = [bytes];
        this.contiguous += bytes.length;
        for (let progress = true; progress; ) {
            progress = false;
            for (let i = 0; i < this.pending.length; i++) {
                if (this.pending[i].start === this.contiguous) {
                    out.push(this.pending[i].bytes);
                    this.contiguous += this.pending[i].bytes.length;
                    this.pending.splice(i, 1);
                    progress = true;
                    break;
                }
            }
        }
        return Buffer.concat(out);
    }
}

function quicApplyProtection(keys, packet, pnOffset, isLong) {
    if (packet.length < pnOffset + 4 + QUIC_SAMPLE_SIZE) {
        return null;
    }
    const mask = keys.mask(packet.subarray(pnOffset + 4, pnOffset + 4 + QUIC_SAMPLE_SIZE));
    const out = Buffer.from(packet);
    out[0] ^= mask[0] & (isLong ? 0x0f : 0x1f);
    for (let i = 0; i < QUIC_PN_LEN; i++) {
        out[pnOffset + i] ^= mask[1 + i];
    }
    return out;
}

function quicRemoveProtection(keys, packet, pnOffset, isLong) {
    if (packet.length < pnOffset + 4 + QUIC_SAMPLE_SIZE) {
        return null;
    }
    const mask = keys.mask(packet.subarray(pnOffset + 4, pnOffset + 4 + QUIC_SAMPLE_SIZE));
    const copy = Buffer.from(packet);
    copy[0] ^= mask[0] & (isLong ? 0x0f : 0x1f);
    const pnLength = (copy[0] & 0x03) + 1;
    for (let i = 0; i < pnLength; i++) {
        copy[pnOffset + i] ^= mask[1 + i];
    }
    let packetNumber = 0;
    for (let i = 0; i < pnLength; i++) {
        packetNumber = packetNumber * 256 + copy[pnOffset + i];
    }
    return [copy.subarray(0, pnOffset + pnLength), packetNumber];
}

function quicDecodePacketNumber(largest, bits, truncated) {
    const expected = BigInt(largest) + 1n;
    const mask = (1n << BigInt(bits)) - 1n;
    let candidate = (expected & ~mask) | BigInt(truncated);
    const half = 1n << BigInt(bits - 1);
    if (candidate + half <= expected) {
        candidate += 1n << BigInt(bits);
    } else if (candidate > expected + half && candidate >= (1n << BigInt(bits))) {
        candidate -= 1n << BigInt(bits);
    }
    return Number(candidate);
}

function quicEncodeAck(ranges) {
    const writer = new QuicWriter();
    writer.byte(QUIC_FRAME.ack);
    const sorted = ranges.slice().sort((a, b) => a.start - b.start);
    const last = sorted[sorted.length - 1];
    const largest = last.start + last.length - 1;
    writer.varint(largest);
    writer.varint(0);
    writer.varint(sorted.length - 1);
    writer.varint(largest - last.start);
    let smallest = last.start;
    for (let i = sorted.length - 2; i >= 0; i--) {
        const range = sorted[i];
        const end = range.start + range.length - 1;
        writer.varint(smallest - end - 2);
        writer.varint(end - range.start);
        smallest = range.start;
    }
    return writer.build();
}

function quicRangesFromAck(reader) {
    const largest = reader.number();
    const ackDelay = reader.number();
    const rangeCount = reader.number();
    const first = reader.number();
    const out = [{ start: largest - first, length: first + 1 }];
    let smallest = largest - first;
    for (let i = 0; i < rangeCount; i++) {
        const gap = reader.number();
        const length = reader.number();
        const end = smallest - gap - 2;
        out.push({ start: end - length, length: length + 1 });
        smallest = end - length;
    }
    // Carried alongside the ranges so an RTT sample can subtract the peer's own delay.
    out.ackDelay = ackDelay / 1000;
    return out;
}

function quicDecodeTransportParameters(buffer) {
    const out = {};
    const reader = new QuicReader(buffer);
    while (reader.remaining > 0) {
        const id = Number(reader.varint());
        const length = reader.number();
        if (reader.remaining < length) {
            break;
        }
        const value = reader.bytes(length);
        if (value.length === 1 || value.length === 2 || value.length === 4 || value.length === 8) {
            let parsed = 0;
            for (const byte of value) {
                parsed = parsed * 256 + byte;
            }
            out[id] = parsed;
        } else {
            out[id] = Buffer.from(value);
        }
    }
    return out;
}

function quicEncodeTransportParameters(entries) {
    const writer = new QuicWriter();
    for (const [id, value] of entries) {
        let body;
        if (Buffer.isBuffer(value)) {
            body = value;
        } else if (value === true) {
            body = Buffer.alloc(0);
        } else {
            // RFC 9000 §16: 整数传输参数按 varint 变长编码 (边缘 quic-go 校验声明长度与
            // varint 自带长度一致, 不一致即 TRANSPORT_PARAMETER_ERROR — 实机确认)
            body = quicWriteVarint(value);
        }
        writer.varint(id);
        writer.varint(body.length);
        writer.bytes(body);
    }
    return writer.build();
}

function tlsMessage(type, body) {
    const header = Buffer.alloc(4);
    header[0] = type;
    header.writeUIntBE(body.length, 1, 3);
    return Buffer.concat([header, body]);
}

function tlsExtension(type, body) {
    const header = Buffer.alloc(4);
    header.writeUInt16BE(type, 0);
    header.writeUInt16BE(body.length, 2);
    return Buffer.concat([header, body]);
}

class QuicTlsClient {
    constructor(serverName, alpn, parameters) {
        this.serverName = serverName;
        this.alpn = alpn;
        this.parameters = parameters;
        this.keyPair = crypto.generateKeyPairSync('x25519');
        this.publicKey = this.keyPair.publicKey.export({ type: 'spki', format: 'der' }).subarray(-32);
        // 🚦 P-256 (secp256r1) 第二路密钥交换: 边缘现在按服务端偏好选中 P-256 —— 实机取证 (2026-12-05)
        // ClientHello 只带 x25519 key share 时边缘回 HelloRetryRequest(selectedGroup=0x0017), supported_groups
        // 仅宣告 x25519 时直接 handshake_failure (CRYPTO_ERROR 296)。故 ClientHello 同时携带两路 key share,
        // 服务端在 ServerHello 里选哪一组就用哪一组算 ECDH (同组共享密钥恒为 32 字节)
        this.p256KeyPair = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' });
        this.p256PublicKey = this.p256KeyPair.publicKey.export({ type: 'spki', format: 'der' }).subarray(-65);
        this.hash = 'sha256';
        this.hashLength = 32;
        this.cipher = 'aes-128-gcm';
        this.messages = [];
        this.state = 'start';
        this.remoteParameters = null;
        this.negotiatedAlpn = null;
        this.leafCert = null;   // Certificate 消息中的叶子证书 DER, 供边缘软校验
    }

    transcript(limit) {
        const digest = crypto.createHash(this.hash);
        const messages = limit === undefined ? this.messages : this.messages.slice(0, limit);
        for (const message of messages) {
            digest.update(message);
        }
        return digest.digest();
    }

    buildClientHello() {
        const name = Buffer.from(this.serverName, 'utf8');
        const serverNameBody = new QuicWriter()
            .u16(name.length + 3)
            .byte(0)
            .u16(name.length)
            .bytes(name)
            .build();
        const groups = new QuicWriter().u16(4).u16(0x001d).u16(0x0017).build();
        const signatures = new QuicWriter()
            .u16(8)
            .u16(0x0403)
            .u16(0x0804)
            .u16(0x0401)
            .u16(0x0807)
            .build();
        const versions = new QuicWriter().byte(2).u16(0x0304).build();
        const keyShare = new QuicWriter()
            .u16((4 + this.publicKey.length) + (4 + this.p256PublicKey.length))
            .u16(0x001d)
            .u16(this.publicKey.length)
            .bytes(this.publicKey)
            .u16(0x0017)
            .u16(this.p256PublicKey.length)
            .bytes(this.p256PublicKey)
            .build();
        const alpnList = Buffer.concat([Buffer.from([this.alpn.length]), Buffer.from(this.alpn, 'utf8')]);
        const alpn = new QuicWriter().u16(alpnList.length).bytes(alpnList).build();
        const pskModes = new QuicWriter().byte(1).byte(1).build();
        const extensions = Buffer.concat([
            tlsExtension(0x0000, serverNameBody),
            tlsExtension(0x000a, groups),
            tlsExtension(0x000d, signatures),
            tlsExtension(0x002b, versions),
            tlsExtension(0x0033, keyShare),
            tlsExtension(0x0010, alpn),
            tlsExtension(0x002d, pskModes),
            tlsExtension(0xff01, Buffer.from([0])),
            tlsExtension(0x0039, this.parameters),
        ]);
        const suites = Buffer.from([0x00, 0x04, 0x13, 0x01, 0x13, 0x02]);
        const body = Buffer.concat([
            Buffer.from([0x03, 0x03]),
            crypto.randomBytes(32),
            Buffer.from([0]),
            suites,
            Buffer.from([0x01, 0x00]),
            Buffer.from([(extensions.length >> 8) & 0xff, extensions.length & 0xff]),
            extensions,
        ]);
        const message = tlsMessage(1, body);
        this.messages.push(message);
        this.state = 'awaiting-server-hello';
        return message;
    }

    serverHelloComplete(buffer) {
        if (buffer.length < 4) {
            return null;
        }
        if (buffer[0] !== 2) {
            throw new Error('expected TLS ServerHello');
        }
        const length = buffer.readUIntBE(1, 3);
        if (buffer.length < 4 + length) {
            return null;
        }
        return buffer.subarray(0, 4 + length);
    }

    handleServerHello(message) {
        const reader = new QuicReader(message.subarray(4));
        reader.u16();
        const random = reader.bytes(32);
        const sessionId = reader.bytes(reader.byte());
        const cipherSuite = reader.u16();
        reader.byte();
        let serverKey = null;
        const extensionCount = reader.u16();
        let extensionsSeen = 0;
        while (extensionsSeen < extensionCount && reader.remaining >= 4) {
            const type = reader.u16();
            const length = reader.u16();
            const value = reader.bytes(length);
            extensionsSeen += 1;
            if (type === 0x0033 && value.length >= 2) {
                const view = new QuicReader(value);
                const group = view.u16();
                // 完整 ServerHello: 组 + 长度 + 密钥; HelloRetryRequest 的 key_share 只有选中的组 (2 字节, 无密钥)
                const keyLength = value.length >= 4 ? view.u16() : 0;
                serverKey = { group: group, key: keyLength > 0 && view.remaining >= keyLength ? view.bytes(keyLength) : Buffer.alloc(0) };
            } else if (type === 0x002b && value.length >= 2) {
                if (value.readUInt16BE(0) !== 0x0304) {
                    throw new Error('edge selected an unsupported TLS version');
                }
            }
        }
        if (random.equals(QUIC_HRR_RANDOM)) {
            // HRR 不做二次握手; 报错带上边缘选中的组, 便于定位服务端偏好变化 (两路 key share 已覆盖时不应再触发)
            const selected = serverKey === null ? 'unknown' : '0x' + serverKey.group.toString(16);
            throw new Error('edge requested a HelloRetryRequest (selected group ' + selected + '), which is not supported');
        }
        if (serverKey === null) {
            throw new Error('ServerHello has no key_share');
        }
        if (cipherSuite === 0x1301) {
            this.hash = 'sha256';
            this.hashLength = 32;
            this.cipher = 'aes-128-gcm';
        } else if (cipherSuite === 0x1302) {
            this.hash = 'sha384';
            this.hashLength = 48;
            this.cipher = 'aes-256-gcm';
        } else {
            throw new Error('edge selected unsupported cipher suite ' + cipherSuite.toString(16));
        }
        this.messages.push(message);
        const shared = this.computeSharedSecret(serverKey);
        const zeros = Buffer.alloc(this.hashLength);
        const early = hkdfExtract(this.hash, zeros, zeros);
        const derived = hkdfExpandLabel(this.hash, early, 'derived', crypto.createHash(this.hash).digest(), this.hashLength);
        this.handshakeSecret = hkdfExtract(this.hash, derived, shared);
        const shHash = this.transcript();
        this.clientHandshakeSecret = hkdfExpandLabel(this.hash, this.handshakeSecret, 'c hs traffic', shHash, this.hashLength);
        this.serverHandshakeSecret = hkdfExpandLabel(this.hash, this.handshakeSecret, 's hs traffic', shHash, this.hashLength);
        this.state = 'awaiting-handshake';
        return {
            send: new QuicKeys(this.hash, this.cipher, this.clientHandshakeSecret),
            recv: new QuicKeys(this.hash, this.cipher, this.serverHandshakeSecret),
        };
    }

    // 按服务端在 ServerHello 选中的 key share 组计算 ECDH 共享密钥:
    // 0x001d = x25519 (32 字节), 0x0017 = secp256r1 (65 字节非压缩点 04||X||Y); 其余组或长度不符一律拒绝。
    // 对端公钥以 SPKI DER 导入 (标准前缀 + 原始公钥字节), Node 的 diffieHellman 对两组都输出 32 字节
    computeSharedSecret(serverKey) {
        let privateKey;
        let publicKeyDer;
        if (serverKey.group === 0x001d && serverKey.key.length === 32) {
            privateKey = this.keyPair.privateKey;
            publicKeyDer = Buffer.concat([Buffer.from('302a300506032b656e032100', 'hex'), serverKey.key]);
        } else if (serverKey.group === 0x0017 && serverKey.key.length === 65 && serverKey.key[0] === 0x04) {
            privateKey = this.p256KeyPair.privateKey;
            publicKeyDer = Buffer.concat([Buffer.from('3059301306072a8648ce3d020106082a8648ce3d030107034200', 'hex'), serverKey.key]);
        } else {
            throw new Error('edge selected unsupported key share group ' + serverKey.group + ' (' + serverKey.key.length + ' bytes)');
        }
        const publicKey = crypto.createPublicKey({ key: publicKeyDer, format: 'der', type: 'spki' });
        return crypto.diffieHellman({ privateKey: privateKey, publicKey: publicKey });
    }

    // returns null until the server's Finished completes the handshake, then the client
    // Finished message plus the application key material.
    handleHandshakeMessage(message) {
        this.messages.push(message);
        const type = message[0];
        if (type === 8) {
            const reader = new QuicReader(message.subarray(4));
            const count = reader.u16();
            let seen = 0;
            while (seen < count && reader.remaining >= 4) {
                const extension = reader.u16();
                const length = reader.u16();
                const value = reader.bytes(length);
                seen += 1;
                if (extension === 0x0039) {
                    this.remoteParameters = quicDecodeTransportParameters(Buffer.from(value));
                } else if (extension === 0x0010 && value.length >= 3) {
                    this.negotiatedAlpn = value.subarray(3).toString('utf8');
                }
            }
            return null;
        }
        if (type === 11) {
            // Certificate 消息: 提取第一个条目 (叶子证书 DER) 供连接级软校验
            const body = message.subarray(4);
            if (body.length >= 4) {
                const pos = 1 + body[0];   // certificate_request_context
                if (pos + 3 <= body.length) {
                    const listLen = body.readUIntBE(pos, 3);
                    if (pos + 3 + listLen <= body.length && listLen >= 3) {
                        const certLen = body.readUIntBE(pos + 3, 3);
                        if (certLen > 0 && pos + 6 + certLen <= body.length) {
                            this.leafCert = Buffer.from(body.subarray(pos + 6, pos + 6 + certLen));
                        }
                    }
                }
            }
            return null;
        }
        if (type === 15 || type === 4) {
            return null;
        }
        if (type !== 20) {
            return null;
        }
        const serverFinished = this.messages[this.messages.length - 1];
        const verifyData = serverFinished.subarray(4);
        const hashBefore = this.transcript(this.messages.length - 1);
        const serverFinishedKey = hkdfExpandLabel(this.hash, this.serverHandshakeSecret, 'finished', Buffer.alloc(0), this.hashLength);
        const expected = crypto.createHmac(this.hash, serverFinishedKey).update(hashBefore).digest();
        const verified = expected.length === verifyData.length && crypto.timingSafeEqual(expected, verifyData);
        const clientFinishedKey = hkdfExpandLabel(this.hash, this.clientHandshakeSecret, 'finished', Buffer.alloc(0), this.hashLength);
        const hashForClient = this.transcript();
        const clientVerify = crypto.createHmac(this.hash, clientFinishedKey).update(hashForClient).digest();
        const finished = tlsMessage(20, clientVerify);
        // The application traffic secrets are salted with the transcript through the
        // server's Finished; our own Finished is only hashed afterwards, for the peer.
        const zeros = Buffer.alloc(this.hashLength);
        const derived = hkdfExpandLabel(this.hash, this.handshakeSecret, 'derived', crypto.createHash(this.hash).digest(), this.hashLength);
        const master = hkdfExtract(this.hash, derived, zeros);
        const appHash = this.transcript();
        this.messages.push(finished);
        const clientApp = hkdfExpandLabel(this.hash, master, 'c ap traffic', appHash, this.hashLength);
        const serverApp = hkdfExpandLabel(this.hash, master, 's ap traffic', appHash, this.hashLength);
        this.state = 'complete';
        return {
            verified: verified,
            finished: finished,
            send: new QuicKeys(this.hash, this.cipher, clientApp),
            recv: new QuicKeys(this.hash, this.cipher, serverApp),
        };
    }
}

// 🔐 QUIC 模式边缘证书软校验: 与 h2 路径 verifyEdgeCertificate 同级 (issuer O/OU/CN + SAN,
// 非链式验证 — Cloudflare 私有 "CloudFlare Origin SSL" CA 不在公共信任库, 系统校验必失败)。
// 数据源为手写 TLS 1.3 握手 Certificate 消息中的叶子证书 DER; node X509Certificate 的
// issuer/subject 串会对逗号做 \, 转义, 匹配前需反转义。KISAMA_EDGE_INSECURE=true 整体豁免。
function verifyEdgeQuicCertificate(der) {
    if (!der || !der.length) return 'no edge certificate in TLS handshake';
    let cert;
    try {
        cert = new crypto.X509Certificate(der);
    } catch (err) {
        return 'unreadable edge certificate: ' + err.message;
    }
    const unescape = (s) => String(s || '').replace(/\\,/g, ',');
    const issuer = unescape(cert.issuer);
    const subject = unescape(cert.subject);
    if (!issuer.includes('O=CloudFlare, Inc.')) return 'issuer O mismatch: ' + issuer;
    if (!issuer.includes('OU=CloudFlare Origin SSL')) return 'issuer OU mismatch: ' + issuer;
    if (!subject.includes('CN=CloudFlare Origin Certificate')) return 'subject CN mismatch: ' + subject;
    const names = String(cert.subjectAltName || '').split(',').map((s) => s.trim().toLowerCase());
    const host = 'quic.cftunnel.com';
    const covered = names.some((n) => {
        if (!n.startsWith('dns:')) return false;
        const dns = n.slice(4);
        return dns === host || dns === 'cftunnel.com' || (dns.startsWith('*.') && host.endsWith(dns.slice(1)));
    });
    if (!covered) return 'SAN does not cover quic.cftunnel.com (SAN=' + String(cert.subjectAltName || '') + ')';
    return null;
}

class QuicStream {
    constructor(connection, id, initiator) {
        this.connection = connection;
        this.id = id;
        this.initiator = initiator;
        this.send = new QuicByteSender(connection);
        this.sentEnd = 0;
        this.recv = Buffer.alloc(0);
        this.receiver = new QuicOffsetBuffer();
        this.ended = false;
        this.reset = false;
        this.consumed = 0;
        this.peerLimit = 0;
        this.localLimit = connection.localStreamData;
        this.userData = null;
    }

    write(payload, end) {
        this.send.append(payload, Boolean(end));
        this.connection.markSendReady(this);
    }
}

class QuicConnection {
    constructor(options) {
        this.log = options.logger;
        this.host = options.host;
        this.port = options.port;
        this.serverName = options.serverName || options.host;
        this.alpn = options.alpn || QUIC_ALPN;
        this.maxPacket = options.maxPacket || QUIC_MAX_PACKET;
        this.idleTimeout = options.idleTimeout === undefined ? 30000 : options.idleTimeout;
        // 握手死线 (对齐 py connect(timeout=20) / java connect(20000)): UDP 被封时边缘永不应答,
        // 只靠 idleTimeout (缺省 300s) 会让逐边缘建连拖到 40 分钟, h2 回退永远等不到
        this.handshakeTimeout = options.handshakeTimeout === undefined ? 20000 : options.handshakeTimeout;
        this.keepAlive = options.keepAlive === undefined ? 1000 : options.keepAlive;
        this.maxInflight = options.maxInflight || 256;
        this.localMaxData = options.localMaxData || 1 << 22;
        this.localStreamData = options.localStreamData || 1 << 20;
        this.verifyCertificate = options.verifyCertificate === true;
        this.onReady = options.onReady || function () {};
        this.onStream = options.onStream || function () {};
        this.onStreamData = options.onStreamData || function () {};
        this.onStreamEnd = options.onStreamEnd || function () {};
        this.onClose = options.onClose || function () {};
        this.ourCid = crypto.randomBytes(8);
        this.peerCid = crypto.randomBytes(8);
        this.receiveWindow = options.receiveWindow || 1 << 20;
        this._stoppedFlag = false;
        this.localParameters = quicEncodeTransportParameters([
            [QUIC_PARAM.maxIdleTimeout, this.idleTimeout],
            [QUIC_PARAM.initialMaxData, this.localMaxData],
            [QUIC_PARAM.initialMaxStreamDataBidiLocal, this.localStreamData],
            [QUIC_PARAM.initialMaxStreamDataBidiRemote, this.localStreamData],
            [QUIC_PARAM.initialMaxStreamDataUni, this.localStreamData],
            [QUIC_PARAM.initialMaxStreamsBidi, 1 << 24],
            [QUIC_PARAM.initialMaxStreamsUni, 1 << 24],
            [QUIC_PARAM.maxUdpPayloadSize, this.maxPacket],
            [QUIC_PARAM.activeConnectionIdLimit, 8],
            [QUIC_PARAM.initialSourceConnectionId, this.ourCid],
        ]);
        this.tls = new QuicTlsClient(this.serverName, this.alpn, this.localParameters);
        this.socket = null;
        this.closed = null;
        this.closing = false;
        this.closeReason = null;
        this.settle = null;
        this.keys = [null, null, null];
        // Packet protection generations, newest first. Each peer key update adds one and
        // the previous generation stays readable for a packet that was reordered across it.
        this.appRecvGens = [];
        this.appSendKeys = [null, null];
        // The phase bit we mark our own packets with; it advances the moment a peer packet
        // opens with the next generation, so the acknowledgement already carries new keys.
        this.appKeyPhase = 0;
        this.pnSend = [0, 0, 0];
        this.largestRecv = [-1, -1, -1];
        this.recvRanges = [[], [], []];
        this.ackPending = [false, false, false];
        this.inFlight = [[], [], []];
        this.cryptoSend = [new QuicByteSender(this), new QuicByteSender(this), new QuicByteSender(this)];
        this.tlsOffsets = [new QuicOffsetBuffer(), new QuicOffsetBuffer(), new QuicOffsetBuffer()];
        this.serverHello = Buffer.alloc(0);
        this.handshakeBytes = Buffer.alloc(0);
        this.streams = new Map();
        this.sendReady = [];
        this.nextLocalStream = 0;
        this.peerMaxData = 0;
        this.peerStreamRemote = 0;
        this.peerStreamLocal = 0;
        this.connectionSent = 0;
        this.consumedTotal = 0;
        this.creditMaxData = false;
        this.creditReady = [];
        this.pendingOneOff = [];
        this.handshakeComplete = false;
        this.finishedSent = false;
        this.confirmed = false;
        this.registered = false;   // 注册结果由 ControlStream 写回 (与 H2Connection 同名语义)
        this.registrationFailed = false;
        this.pto = 250;
        this.retransmits = 0;
        // RFC 9002 sender state: without a congestion window a single tick can put the whole
        // response on the wire, which the edge's receive buffer drops and we then re-burst.
        this.initialWindow = options.initialWindow || 10 * this.maxPacket;
        this.minWindow = 2 * this.maxPacket;
        this.congestionWindow = this.initialWindow;
        this.slowStartThreshold = Infinity;
        this.maxWindow = this.maxInflight * this.maxPacket;
        this.srtt = null;
        this.rttvar = null;
        this.peerMaxAckDelay = 25;
        this.ptoCount = 0;
        this.kPacketThreshold = 3;
        this.lastReceived = 0;
        this.lastEliciting = 0;
        this.pingPending = false;
        this.initialSent = 0;
        this.interval = null;
        this.handshakeTimer = null;
        this.peerToken = Buffer.alloc(0);
        this.remoteParameters = null;
        this.stats = { rx: 0, tx: 0, rxBytes: 0, txBytes: 0, dropped: 0, retransmits: 0 };
    }

    // ControlStream 在注册失败时置 connection.stopped = true (与 H2Connection 同名语义):
    // 对 QUIC 连接该赋值直接触发应用层关闭, 交还重连循环计失败数
    get stopped() {
        return this._stoppedFlag === true;
    }

    set stopped(value) {
        this._stoppedFlag = value === true;
        if (this._stoppedFlag && !this.closed && !this.closing) {
            this.close('registration failed');
        }
    }

    connect() {
        return new Promise((resolve, reject) => {
            this.settle = { resolve: resolve, reject: reject };
            this.handshakeTimer = setTimeout(() => {
                if (!this.handshakeComplete && !this.closed) {
                    this._fail('handshake timeout');
                }
            }, this.handshakeTimeout);
            this.socket = dgram.createSocket('udp4');
            this.socket.on('message', (message) => {
                try {
                    this._onDatagram(message);
                } catch (err) {
                    this._fail('receive failed: ' + err);
                }
            });
            this.socket.on('error', (err) => {
                if (!this.closed) {
                    this._fail('socket error: ' + err.message);
                }
            });
            this.socket.bind(0, '0.0.0.0', () => this._start());
        });
    }

    _start() {
        this.keys[QUIC_EPOCH_INITIAL] = quicInitialKeys(this.peerCid, true);
        this.cryptoSend[QUIC_EPOCH_INITIAL].append(this.tls.buildClientHello(), false);
        this.lastReceived = Date.now();
        this.lastEliciting = Date.now();
        this.log.debug('quic dial ' + this.host + ':' + this.port + ' alpn=' + this.alpn + ' dcid=' + this.peerCid.toString('hex'));
        this.interval = setInterval(() => this._tick(), 20);
        this._tick();
    }

    _tick() {
        if (this.closed) {
            return;
        }
        const now = Date.now();
        this._checkLoss(now);
        if (this.keepAlive && this.handshakeComplete && now - this.lastEliciting >= this.keepAlive) {
            this.pingPending = true;
        }
        let sent = 0;
        while (
            sent < 16 &&
            this._totalInFlight() < this.maxInflight &&
            (this._inFlightBytes() < this._sendWindow() || this._ackDue() || this.closing)
        ) {
            const built = this._buildPacket();
            if (built === null) {
                break;
            }
            this._transmit(built);
            sent += 1;
        }
        if (now - this.lastReceived > Math.max(this.idleTimeout, 15000)) {
            this._fail('peer idle for ' + (now - this.lastReceived) + 'ms');
        }
    }

    _totalInFlight() {
        return this.inFlight[0].length + this.inFlight[1].length + this.inFlight[2].length;
    }

    // Acknowledgements and connection closes are not congestion-limited: blocking them behind a
    // full window would stall the peer instead of pacing ourselves.
    _ackDue() {
        for (let epoch = 0; epoch < 3; epoch++) {
            if (this.keys[epoch] !== null && this.ackPending[epoch] && this.recvRanges[epoch].length) {
                return true;
            }
        }
        return false;
    }

    _inFlightBytes() {
        let bytes = 0;
        for (let epoch = 0; epoch < 3; epoch++) {
            for (const entry of this.inFlight[epoch]) {
                bytes += entry.bytes;
            }
        }
        return bytes;
    }

    // The handshake is a handful of small, already-bounded flights; only the data plane needs
    // to be windowed, otherwise the initial limit could stall the very flight that sets it up.
    _sendWindow() {
        return this.handshakeComplete ? this.congestionWindow : Infinity;
    }

    _ptoDuration() {
        return Math.max(this.pto * Math.pow(2, this.ptoCount), 20);
    }

    _recordRttSample(sample) {
        if (this.srtt === null) {
            this.srtt = sample;
            this.rttvar = sample / 2;
        } else {
            this.rttvar = (this.rttvar * 3 + Math.abs(this.srtt - sample)) / 4;
            this.srtt = (this.srtt * 7 + sample) / 8;
        }
        this.pto = Math.round(this.srtt + 4 * this.rttvar + this.peerMaxAckDelay);
    }

    _onLoss(epoch) {
        this.slowStartThreshold = Math.max(Math.floor(this.congestionWindow / 2), 2 * this.minWindow);
        this.congestionWindow = this.minWindow;
        this.log.debug(
            'quic loss epoch=' + QUIC_EPOCH_NAMES[epoch] +
            ' cwnd=' + this.congestionWindow + ' ssthresh=' + this.slowStartThreshold +
            ' srtt=' + (this.srtt === null ? '-' : Math.round(this.srtt)) + 'ms'
        );
    }

    _checkLoss(now) {
        for (let epoch = 0; epoch < 3; epoch++) {
            const list = this.inFlight[epoch];
            if (!list.length) {
                continue;
            }
            if (now - list[0].time < this._ptoDuration()) {
                continue;
            }
            // RFC 9002 6.2.1: a PTO retransmits the oldest unacknowledged packet only, so an
            // unacked tail is probed instead of being dumped on the wire again in one burst.
            const entry = list[0];
            this.inFlight[epoch] = list.slice(1);
            this._returnLost(epoch, entry);
            this.retransmits += 1;
            this.stats.retransmits += 1;
            this.ptoCount += 1;
            this.log.debug('quic pto epoch=' + QUIC_EPOCH_NAMES[epoch] + ' pn=' + entry.pn + ' pending=' + this.inFlight[epoch].length + ' pto=' + this._ptoDuration());
            if (this.retransmits > 24) {
                this._fail('no response after ' + this.retransmits + ' retransmits');
                return;
            }
        }
    }

    _returnLost(epoch, entry) {
        if (entry.crypto) {
            this.cryptoSend[epoch].lossRanges([entry.crypto]);
        }
        for (const item of entry.streams) {
            item.stream.send.lossRanges([{ start: item.start, length: item.length }]);
            if (item.fin) {
                item.stream.send.lossRanges([{ start: item.start + item.length, length: 0, fin: true }]);
            }
            this.markSendReady(item.stream);
        }
    }

    onSendProgress() {
        this.retransmits = 0;
        this.ptoCount = 0;
    }

    _discardEpoch(epoch, reason) {
        if (this.keys[epoch] === null) {
            return;
        }
        this.keys[epoch] = null;
        this.inFlight[epoch] = [];
        this.log.debug('quic discarded ' + QUIC_EPOCH_NAMES[epoch] + ' keys (' + reason + ')');
    }

    // RFC 9000 §4.1.2: HANDSHAKE_DONE / 1-RTT 包被 ACK 均确认握手, 握手即确认
    _flushHandshakeAck() {
        // 丢弃握手密钥前冲刷未确认的 handshake-epoch ACK: 边缘的 ack-eliciting 握手包
        // (如 Finished 的 CRYPTO 包) 若不获 ACK 会按 RFC 9002 无限重传, 而密钥丢弃后
        // _pickEpoch 因 keys=null 永远跳过 HANDSHAKE, ACK 再也发不出去
        const epoch = QUIC_EPOCH_HANDSHAKE;
        const keys = this.keys[epoch];
        if (keys === null || !this.ackPending[epoch] || this.recvRanges[epoch].length === 0) {
            return;
        }
        const frame = quicEncodeAck(this.recvRanges[epoch].slice(-16));
        this.ackPending[epoch] = false;
        const packetNumber = this.pnSend[epoch]++;
        const built = this._header(epoch, QUIC_PN_LEN + frame.length + 16, packetNumber);
        const aad = Buffer.concat([built.header, built.pnBytes]);
        const sealed = Buffer.concat([aad, keys.send.seal(packetNumber, aad, frame)]);
        const protectedPacket = quicApplyProtection(keys.send, sealed, built.pnOffset, built.long);
        if (protectedPacket === null) {
            this.ackPending[epoch] = true;
            return;
        }
        this._transmit({ epoch: epoch, packet: protectedPacket, pn: packetNumber,
            meta: { crypto: null, streams: [] }, ackEliciting: false });
    }

    _confirmHandshake() {
        if (this.confirmed || !this.handshakeComplete || !this.finishedSent) {
            return;
        }
        this._flushHandshakeAck();
        this.confirmed = true;
        this._discardEpoch(QUIC_EPOCH_HANDSHAKE, 'handshake confirmed');
        this._discardEpoch(QUIC_EPOCH_INITIAL, 'handshake confirmed');
    }

    _headerOverhead(epoch) {
        const tag = 16;
        if (epoch === QUIC_EPOCH_APPLICATION) {
            return 1 + this.peerCid.length + QUIC_PN_LEN + tag;
        }
        if (epoch === QUIC_EPOCH_HANDSHAKE) {
            return 1 + 4 + 1 + this.peerCid.length + 1 + this.ourCid.length + 2 + QUIC_PN_LEN + tag;
        }
        return (
            1 + 4 +
            1 + this.peerCid.length +
            1 + this.ourCid.length +
            quicVarintSize(this.peerToken.length) + this.peerToken.length +
            2 + QUIC_PN_LEN + tag
        );
    }

    _header(epoch, protectedLength, packetNumber) {
        const writer = new QuicWriter();
        const pnBytes = Buffer.alloc(QUIC_PN_LEN);
        pnBytes.writeUInt32BE(packetNumber >>> 0, 0);
        if (epoch === QUIC_EPOCH_APPLICATION) {
            writer.byte(0x40 | (this.appKeyPhase << 2) | (QUIC_PN_LEN - 1));
            writer.bytes(this.peerCid);
            return { header: writer.build(), pnBytes: pnBytes, pnOffset: 1 + this.peerCid.length, long: false };
        }
        const type = epoch === QUIC_EPOCH_INITIAL ? 0 : 2;
        writer.byte(0xc0 | (type << 4) | (QUIC_PN_LEN - 1));
        writer.u32(QUIC_VERSION);
        writer.byte(this.peerCid.length).bytes(this.peerCid);
        if (epoch === QUIC_EPOCH_INITIAL) {
            writer.byte(this.ourCid.length).bytes(this.ourCid);
            writer.varint(this.peerToken.length);
            if (this.peerToken.length) {
                writer.bytes(this.peerToken);
            }
        } else {
            writer.byte(0).bytes(Buffer.alloc(0));
        }
        const lengthField = Buffer.alloc(2);
        lengthField.writeUInt16BE(0x4000 | protectedLength, 0);
        writer.bytes(lengthField);
        const header = writer.build();
        return { header: header, pnBytes: pnBytes, pnOffset: header.length, long: true };
    }

    _pickEpoch() {
        for (const epoch of [QUIC_EPOCH_INITIAL, QUIC_EPOCH_HANDSHAKE, QUIC_EPOCH_APPLICATION]) {
            if (this.keys[epoch] === null) {
                continue;
            }
            if (this.ackPending[epoch] && this.recvRanges[epoch].length) {
                return epoch;
            }
            if (this._pendingOneOff(epoch).length) {
                return epoch;
            }
            if (this.cryptoSend[epoch].pending.length) {
                return epoch;
            }
            if (epoch === QUIC_EPOCH_APPLICATION && (this.sendReady.length || this.creditReady.length || this.pingPending || this.closing)) {
                return epoch;
            }
        }
        return -1;
    }

    _pendingOneOff(epoch) {
        return this.pendingOneOff.filter((item) => item.epoch === epoch);
    }

    _buildPacket() {
        const epoch = this._pickEpoch();
        if (epoch < 0) {
            return null;
        }
        let budget = this.maxPacket - this._headerOverhead(epoch);
        if (budget < 16) {
            return null;
        }
        const frames = [];
        const meta = { crypto: null, streams: [], ping: false, closing: false, oneOff: false };
        if (this.ackPending[epoch] && this.recvRanges[epoch].length) {
            const frame = quicEncodeAck(this.recvRanges[epoch].slice(-16));
            frames.push(frame);
            budget -= frame.length;
            this.ackPending[epoch] = false;
        }
        for (const item of this._pendingOneOff(epoch)) {
            if (item.frame.length > budget - 16) {
                break;
            }
            frames.push(item.frame);
            budget -= item.frame.length;
            this.pendingOneOff.splice(this.pendingOneOff.indexOf(item), 1);
            meta.oneOff = true;
        }
        const sender = this.cryptoSend[epoch];
        if (sender.pending.length && budget > 16) {
            const chunk = sender.take(budget - 12);
            const writer = new QuicWriter();
            writer.byte(QUIC_FRAME.crypto).varint(chunk.start).varint(chunk.length).bytes(chunk.bytes);
            const frame = writer.build();
            frames.push(frame);
            budget -= frame.length;
            meta.crypto = chunk;
        }
        if (epoch === QUIC_EPOCH_APPLICATION) {
            this._creditFrames(frames, meta, budget);
            // Stream bytes only fill the room the congestion window still has open.
            this._streamFrames(frames, meta, Math.min(budget, this._sendWindow() - this._inFlightBytes()));
        }
        if (epoch === QUIC_EPOCH_APPLICATION && this.closing) {
            const writer = new QuicWriter();
            writer.byte(QUIC_FRAME.applicationClose).varint(0).varint(0).bytes(Buffer.from(this.closeReason || 'close', 'utf8').subarray(0, 64));
            frames.push(writer.build());
            meta.closing = true;
        } else if (epoch === QUIC_EPOCH_APPLICATION && this.pingPending) {
            frames.push(Buffer.from([QUIC_FRAME.ping]));
            this.pingPending = false;
            meta.ping = true;
        }
        if (!frames.length) {
            return null;
        }
        let payload = Buffer.concat(frames);
        if (epoch === QUIC_EPOCH_INITIAL && !this.handshakeComplete) {
            // RFC 9000 §14.1: 客户端携带 Initial 包的数据报必须填充至 1200 字节 —
            // 边缘 (quic-go) 丢弃过小的客户端 Initial, ACK-only 小包会让 ServerHello
            // 被 PTO 无限重传 (实机取证: 1280B 重传包内容恒为 CRYPTO off=0 len=90)
            const pad = QUIC_MIN_INITIAL - this._headerOverhead(epoch) - payload.length;
            if (pad > 0) {
                payload = Buffer.concat([payload, Buffer.alloc(pad)]);
            }
        }
        const packetNumber = this.pnSend[epoch]++;
        const sendKeys = epoch === QUIC_EPOCH_APPLICATION ? this.appSendKeys[this.appKeyPhase] : this.keys[epoch].send;
        const built = this._header(epoch, QUIC_PN_LEN + payload.length + 16, packetNumber);
        const aad = Buffer.concat([built.header, built.pnBytes]);
        const sealed = Buffer.concat([aad, sendKeys.seal(packetNumber, aad, payload)]);
        const protectedPacket = quicApplyProtection(sendKeys, sealed, built.pnOffset, built.long);
        if (protectedPacket === null) {
            this._fail('packet too small for header protection sample');
            return null;
        }
        return {
            epoch: epoch,
            packet: protectedPacket,
            pn: packetNumber,
            meta: meta,
            ackEliciting: Boolean(meta.crypto || meta.streams.length || meta.ping || meta.closing || meta.oneOff),
            summary: this._frameSummary(frames),
        };
    }

    _frameSummary(frames) {
        const names = [];
        for (const frame of frames) {
            const type = frame[0];
            if (type === QUIC_FRAME.ack) {
                names.push('ack');
            } else if (type === QUIC_FRAME.crypto) {
                names.push('crypto');
            } else if (type === QUIC_FRAME.ping) {
                names.push('ping');
            } else if (type === QUIC_FRAME.stream) {
                names.push('stream');
            } else if (type === QUIC_FRAME.maxData) {
                names.push('max-data');
            } else if (type === QUIC_FRAME.maxStreamData) {
                names.push('max-stream-data');
            } else if (type === QUIC_FRAME.pathResponse) {
                names.push('path-response');
            } else {
                names.push('0x' + type.toString(16));
            }
        }
        return names.join(',');
    }

    _creditFrames(frames, meta, budget) {
        if (this.creditMaxData && budget > 12) {
            const writer = new QuicWriter();
            writer.byte(QUIC_FRAME.maxData).varint(this.localMaxData);
            frames.push(writer.build());
            this.creditMaxData = false;
            budget -= frames[frames.length - 1].length;
        }
        for (const stream of this.creditReady.slice()) {
            if (budget < 20) {
                break;
            }
            const writer = new QuicWriter();
            writer.byte(QUIC_FRAME.maxStreamData).varint(stream.id).varint(stream.localLimit);
            const frame = writer.build();
            frames.push(frame);
            budget -= frame.length;
            const index = this.creditReady.indexOf(stream);
            this.creditReady.splice(index, 1);
        }
    }

    _peerStreamLimit(stream) {
        if (stream.peerLimit) {
            return stream.peerLimit;
        }
        return stream.initiator === 'local' ? this.peerStreamRemote : this.peerStreamLocal;
    }

    _streamFrames(frames, meta, budget) {
        for (const stream of this.sendReady.slice()) {
            if (budget < 24) {
                break;
            }
            const credit = Math.min(this.peerMaxData - this.connectionSent, this._peerStreamLimit(stream) - stream.sentEnd);
            if (credit <= 0) {
                break;
            }
            const chunk = stream.send.take(Math.min(budget - 20, credit));
            if (chunk === null) {
                if (stream.send.takeFin()) {
                    const writer = new QuicWriter();
                    writer.byte(QUIC_FRAME.stream | 0x04 | 0x02 | 0x01).varint(stream.id).varint(stream.send.data.length).varint(0);
                    const frame = writer.build();
                    frames.push(frame);
                    budget -= frame.length;
                    meta.streams.push({ stream: stream, start: stream.send.data.length, length: 0, fin: true });
                } else {
                    this._dropSendReady(stream);
                }
                continue;
            }
            const atEnd = chunk.start + chunk.length >= stream.send.data.length;
            const flags = 0x04 | 0x02 | (atEnd && stream.send.fin ? 0x01 : 0);
            const writer = new QuicWriter();
            writer.byte(QUIC_FRAME.stream | flags).varint(stream.id).varint(chunk.start).varint(chunk.length).bytes(chunk.bytes);
            const frame = writer.build();
            frames.push(frame);
            budget -= frame.length;
            meta.streams.push({ stream: stream, start: chunk.start, length: chunk.length, fin: atEnd && stream.send.fin, retransmitted: chunk.retransmitted });
            const novel = Math.max(0, chunk.start + chunk.length - stream.sentEnd);
            stream.sentEnd = Math.max(stream.sentEnd, chunk.start + chunk.length);
            this.connectionSent += novel;
            if (stream.send.idle()) {
                this._dropSendReady(stream);
            }
        }
    }

    _dropSendReady(stream) {
        const index = this.sendReady.indexOf(stream);
        if (index >= 0) {
            this.sendReady.splice(index, 1);
        }
    }

    markSendReady(stream) {
        if (this.sendReady.indexOf(stream) < 0) {
            this.sendReady.push(stream);
        }
    }

    openStream() {
        const stream = new QuicStream(this, this.nextLocalStream, 'local');
        this.nextLocalStream += 4;
        this.streams.set(stream.id, stream);
        return stream;
    }

    async sendData(streamId, payload, endStream) {
        const stream = this.streams.get(streamId);
        if (stream === undefined) {
            throw new Error('unknown stream ' + streamId);
        }
        stream.write(payload, endStream);
    }

    _transmit(built) {
        if (this.socket === null || this.closed) {
            return;
        }
        this.socket.send(built.packet, 0, built.packet.length, this.port, this.host, (err) => {
            if (err && !this.closed) {
                this.log.debug('quic send failed: ' + err.message);
            }
        });
        if (process.env.KISAMA_QUIC_DEBUG && built.epoch === 1 && this.stats.tx <= 40) this.log.warning('QUICDBG-HS pn=' + built.pn + ' hex=' + built.packet.toString('hex'));
this.stats.tx += 1;
        this.stats.txBytes += built.packet.length;
        if (built.epoch === QUIC_EPOCH_INITIAL) {
            this.initialSent += 1;
        }
        if (built.epoch === QUIC_EPOCH_HANDSHAKE && this.cryptoSend[QUIC_EPOCH_HANDSHAKE].pending.length === 0) {
            this.finishedSent = true;
        }
        this.log.debug('tx ' + built.packet.length + 'B ' + QUIC_EPOCH_NAMES[built.epoch] + ' pn=' + built.pn + ' [' + built.summary + ']');
        if (built.ackEliciting) {
            const retransmitted =
                (built.meta.crypto !== null && built.meta.crypto.retransmitted === true) ||
                built.meta.streams.some((item) => item.retransmitted === true);
            this.inFlight[built.epoch].push({
                pn: built.pn,
                time: Date.now(),
                bytes: built.packet.length,
                crypto: built.meta.crypto,
                streams: built.meta.streams,
                retransmitted: retransmitted,
            });
            this.lastEliciting = Date.now();
        }
    }

    _onDatagram(message) {
        this.stats.rx += 1;
        this.stats.rxBytes += message.length;
        this.lastReceived = Date.now();
        let offset = 0;
        while (offset < message.length) {
            const first = message[offset];
            if (!(first & 0x80)) {
                this._handleShort(message.subarray(offset));
                return;
            }
            // Parse from the packet's own first byte so pnOffset stays relative to the slice.
            const view = message.subarray(offset);
            const parsed = this._parseLong(view, 0);
            if (parsed === null) {
                return;
            }
            if (parsed.version !== QUIC_VERSION) {
                this.log.debug('rx version negotiation or unknown version 0x' + parsed.version.toString(16));
                return;
            }
            if (parsed.type === 3) {
                this._handleRetry(parsed);
                return;
            }
            const end = Math.min(view.length, parsed.pnOffset + parsed.length);
            this._handleLong(view.subarray(0, end), parsed);
            offset += end;
        }
    }

    _parseLong(packet, offset) {
        if (packet.length - offset < 7) {
            return null;
        }
        const first = packet[offset];
        const version = packet.readUInt32BE(offset + 1);
        const type = (first & 0x30) >> 4;
        let pos = offset + 5;
        const dcidLength = packet[pos];
        pos += 1;
        if (packet.length - pos < dcidLength + 1) {
            return null;
        }
        const dcid = packet.subarray(pos, pos + dcidLength);
        pos += dcidLength;
        const scidLength = packet[pos];
        pos += 1;
        if (packet.length - pos < scidLength) {
            return null;
        }
        const scid = packet.subarray(pos, pos + scidLength);
        pos += scidLength;
        let token = Buffer.alloc(0);
        if (type === 0) {
            const parsed = quicReadVarint(packet, pos);
            if (parsed === null) {
                return null;
            }
            pos += parsed[1];
            const length = Number(parsed[0]);
            if (packet.length - pos < length) {
                return null;
            }
            token = packet.subarray(pos, pos + length);
            pos += length;
        }
        if (type === 3) {
            return { first: first, type: type, version: version, dcid: dcid, scid: scid, token: packet.subarray(pos, packet.length - 16), pnOffset: 0, length: 0, retry: true };
        }
        const lengthField = quicReadVarint(packet, pos);
        if (lengthField === null) {
            return null;
        }
        pos += lengthField[1];
        return {
            first: first,
            type: type,
            version: version,
            dcid: dcid,
            scid: scid,
            token: token,
            pnOffset: pos,
            length: Number(lengthField[0]),
            retry: false,
        };
    }

    _handleRetry(parsed) {
        this.log.debug('rx retry token=' + parsed.token.length + 'B scid=' + parsed.scid.toString('hex'));
        this.peerToken = Buffer.from(parsed.token);
        this.peerCid = Buffer.from(parsed.scid);
        // RFC 9001 §5.2: Retry 后 Initial 密钥必须用服务端选的 CID (Retry 的 SCID = 新 DCID) 重新派生
        this.keys[QUIC_EPOCH_INITIAL] = quicInitialKeys(this.peerCid, true);
        // RFC 9000 §17.2.5.3: 收到 Retry 后包号不得归零 (服务端可据此中止连接)
        this.inFlight[QUIC_EPOCH_INITIAL] = [];
        this.cryptoSend[QUIC_EPOCH_INITIAL].loss();
        this.initialSent = 0;
    }

    _epochForType(type) {
        if (type === 0 || type === 1) {
            return QUIC_EPOCH_INITIAL;
        }
        return QUIC_EPOCH_HANDSHAKE;
    }

    _handleLong(packet, parsed) {
        const epoch = this._epochForType(parsed.type);
        const keys = this.keys[epoch];
        if (keys === null) {
            this.stats.dropped += 1;
            return;
        }
        if (parsed.length < QUIC_PN_LEN) {
            this.stats.dropped += 1;
            return;
        }
        const removed = quicRemoveProtection(keys.recv, packet, parsed.pnOffset, true);
        if (removed === null) {
            this.stats.dropped += 1;
            return;
        }
        const [plainHeader, truncated] = removed;
        const pnLength = (plainHeader[0] & 0x03) + 1;
        const packetNumber = quicDecodePacketNumber(Math.max(this.largestRecv[epoch], 0), pnLength * 8, truncated);
        let payload;
        try {
            payload = keys.recv.open(packetNumber, plainHeader, packet.subarray(parsed.pnOffset + pnLength));
        } catch (err) {
            this.stats.dropped += 1;
            this.log.debug('rx ' + packet.length + 'B ' + QUIC_EPOCH_NAMES[epoch] + ' undecryptable');
            return;
        }
        if (epoch === QUIC_EPOCH_INITIAL && parsed.dcid.length === this.ourCid.length && parsed.dcid.equals(this.ourCid)) {
            if (!this.handshakeComplete && parsed.scid.length && !this.peerCid.equals(parsed.scid)) {
                this.peerCid = Buffer.from(parsed.scid);
                this.log.debug('quic peer cid ' + this.peerCid.toString('hex'));
            }
        }
        this._recordReceived(epoch, packetNumber);
        this.log.debug('rx ' + packet.length + 'B ' + QUIC_EPOCH_NAMES[epoch] + ' pn=' + packetNumber);
        if (epoch === QUIC_EPOCH_HANDSHAKE) {
            this._discardEpoch(QUIC_EPOCH_INITIAL, 'handshake packet received');
        }
        this._handleFrames(payload, epoch);
    }

    _handleShort(packet) {
        const keys = this.keys[QUIC_EPOCH_APPLICATION];
        if (keys === null) {
            this.stats.dropped += 1;
            this.log.debug('rx ' + packet.length + 'B one-rtt before handshake');
            return;
        }
        if (this.appRecvGens.length === 0) {
            this.appRecvGens.push({ keys: keys.recv, phase: 0 });
        }
        const pnOffset = 1 + this.ourCid.length;
        // The key phase lives in the protected byte, so a packet's generation is only
        // known by the key that opens it. A key update always changes the AEAD key, and
        // RFC 9001 derives a new header protection key with it, but the argo edge keeps
        // using the original one, so that key stays in the trial list for the whole
        // connection while each generation also offers its own for peers that rotate it.
        const headerKeys = [];
        for (const candidate of [keys.recv].concat(this.appRecvGens.map((gen) => gen.keys))) {
            if (headerKeys.indexOf(candidate) < 0) {
                headerKeys.push(candidate);
            }
        }
        const newest = this.appRecvGens[0];
        const gens = this.appRecvGens.concat([
            { keys: quicNextKeys(newest.keys), phase: 1 - newest.phase, next: true },
        ]);
        for (const gen of gens) {
            for (const header of gen.next ? headerKeys.concat([gen.keys]) : headerKeys) {
                const removed = quicRemoveProtection(header, packet, pnOffset, false);
                if (removed === null) {
                    continue;
                }
                const [plainHeader, truncated] = removed;
                const pnLength = (plainHeader[0] & 0x03) + 1;
                const packetNumber = quicDecodePacketNumber(Math.max(this.largestRecv[QUIC_EPOCH_APPLICATION], 0), pnLength * 8, truncated);
                let payload;
                try {
                    payload = gen.keys.open(packetNumber, plainHeader, packet.subarray(pnOffset + pnLength));
                } catch (err) {
                    continue;
                }
                if (gen.next) {
                    // RFC 9001 section 6.1: opening with the next generation proves the peer
                    // updated keys. Our own phase advances at that instant, so the
                    // acknowledgement for this packet already carries the new keys; a peer
                    // that tracks "did you update before acking me" rejects anything earlier.
                    this.appRecvGens.unshift({ keys: gen.keys, phase: gen.phase });
                    if (this.appRecvGens.length > 2) {
                        this.appRecvGens.pop();
                    }
                    this.appKeyPhase = gen.phase;
                    this.appSendKeys[gen.phase] = quicNextKeys(this.appSendKeys[1 - gen.phase], true);
                    this.log.debug('quic key phase ' + gen.phase + ' updated');
                }
                this._recordReceived(QUIC_EPOCH_APPLICATION, packetNumber);
                this.log.debug('rx ' + packet.length + 'B one-rtt pn=' + packetNumber);
                // RFC 9000 §4.1.2: 客户端确认握手只基于 HANDSHAKE_DONE 或 1-RTT 包被 ACK;
                // 解密 1-RTT 包本身不确认 — 过急确认会在边缘 coalesce 的 hs+1RTT 数据报里
                // 先于待发 handshake-epoch ACK 丢弃握手密钥, 令边缘 ack-eliciting 握手包
                // (Finished CRYPTO 包) 永远等不到 ACK 而无限重传 (实机取证)
                this._handleFrames(payload, QUIC_EPOCH_APPLICATION);
                return;
            }
        }
        this.stats.dropped += 1;
        this.log.debug('rx ' + packet.length + 'B one-rtt undecryptable');
    }

    _recordReceived(epoch, packetNumber) {
        this.recvRanges[epoch] = rangesUnion(this.recvRanges[epoch], [{ start: packetNumber, length: 1 }]);
        if (packetNumber > this.largestRecv[epoch]) {
            this.largestRecv[epoch] = packetNumber;
        }
        this.ackPending[epoch] = true;
    }

    _applyAck(epoch, ranges) {
        const now = Date.now();
        const sent = this.inFlight[epoch];
        let largestAcked = -1;
        for (const range of ranges) {
            largestAcked = Math.max(largestAcked, range.start + range.length - 1);
        }
        const keep = [];
        let ackedBytes = 0;
        let sample = null;
        for (const entry of sent) {
            let acked = false;
            for (const range of ranges) {
                if (entry.pn >= range.start && entry.pn < range.start + range.length) {
                    acked = true;
                    break;
                }
            }
            if (!acked) {
                keep.push(entry);
                continue;
            }
            ackedBytes += entry.bytes;
            // Karn's rule: a packet that has only travelled the path once gives a real RTT, and
            // only the largest acknowledged one is free of the peer's own delayed-ACK wait.
            if (entry.pn === largestAcked && entry.retransmitted !== true) {
                sample = now - entry.time - Math.min(ranges.ackDelay || 0, this.peerMaxAckDelay);
            }
            if (entry.crypto) {
                this.cryptoSend[epoch].ack(entry.crypto.start, entry.crypto.length, false);
            }
            for (const item of entry.streams) {
                item.stream.send.ack(item.start, item.length, item.fin);
            }
        }
        // RFC 9002 section 7.2: everything the peer has already acked past is lost, whether or
        // not it was probed - waiting for the PTO on those is what stretched one loss to seconds.
        const survivors = [];
        const lost = [];
        for (const entry of keep) {
            if (largestAcked - entry.pn >= this.kPacketThreshold) {
                lost.push(entry);
            } else {
                survivors.push(entry);
            }
        }
        this.inFlight[epoch] = survivors;
        if (ackedBytes) {
            if (sample !== null && sample > 0) {
                this._recordRttSample(sample);
            }
            this.onSendProgress();
            this._growWindow(ackedBytes);
        }
        for (const entry of lost) {
            this._returnLost(epoch, entry);
        }
        if (lost.length) {
            this._onLoss(epoch);
        }
        if (epoch === QUIC_EPOCH_APPLICATION && survivors.length < sent.length) {
            this._confirmHandshake();
        }
    }

    _growWindow(ackedBytes) {
        if (this.congestionWindow < this.slowStartThreshold) {
            this.congestionWindow += ackedBytes;
        } else {
            this.congestionWindow += Math.max(1, Math.floor((this.maxPacket * ackedBytes) / this.congestionWindow));
        }
        this.congestionWindow = Math.min(this.congestionWindow, this.maxWindow);
    }

    _handleFrames(payload, epoch) {
        const reader = new QuicReader(payload);
        while (reader.remaining > 0) {
            const type = reader.byte();
            if (type === QUIC_FRAME.padding) {
                continue;
            }
            if (type === QUIC_FRAME.ping) {
                continue;
            }
            if (type === QUIC_FRAME.ack || type === QUIC_FRAME.ackEcn) {
                const ranges = quicRangesFromAck(reader);
                if (type === QUIC_FRAME.ackEcn) {
                    reader.varint();
                    reader.varint();
                    reader.varint();
                }
                this._applyAck(epoch, ranges);
                continue;
            }
            if (type === QUIC_FRAME.crypto) {
                const start = reader.number();
                const length = reader.number();
                if (reader.remaining < length) {
                    return;
                }
                const bytes = reader.bytes(length);
                const fresh = this.tlsOffsets[epoch].accept(start, bytes);
                if (fresh.length) {
                    this._consumeTls(epoch, fresh);
                }
                continue;
            }
            if ((type & 0xf8) === QUIC_FRAME.stream) {
                // RFC 9000 section 19.8: OFF=0x04, LEN=0x02, FIN=0x01.
                const flags = type & 0x07;
                const id = Number(reader.varint());
                const hasLength = Boolean(flags & 0x02);
                const hasOffset = Boolean(flags & 0x04);
                const fin = Boolean(flags & 0x01);
                let offset = 0;
                if (hasOffset) {
                    offset = reader.number();
                }
                let length = reader.remaining;
                if (hasLength) {
                    length = reader.number();
                }
                if (reader.remaining < length) {
                    return;
                }
                this._deliverStream(id, offset, reader.bytes(length), fin);
                continue;
            }
            if (type === QUIC_FRAME.maxData) {
                this.peerMaxData = Math.max(this.peerMaxData, reader.number());
                continue;
            }
            if (type === QUIC_FRAME.maxStreamData) {
                const id = reader.number();
                const stream = this.streams.get(id);
                if (stream !== undefined) {
                    stream.peerLimit = Math.max(stream.peerLimit || 0, reader.number());
                } else {
                    reader.varint();
                }
                continue;
            }
            if (type === QUIC_FRAME.maxStreamsBidi || type === QUIC_FRAME.maxStreamsUni) {
                reader.varint();
                continue;
            }
            if (type === QUIC_FRAME.newConnectionId) {
                reader.varint();
                reader.varint();
                const length = reader.byte();
                if (reader.remaining < length + 16) {
                    return;
                }
                reader.bytes(length);
                reader.bytes(16);
                continue;
            }
            if (type === QUIC_FRAME.retireConnectionId) {
                reader.varint();
                continue;
            }
            if (type === QUIC_FRAME.pathChallenge) {
                if (reader.remaining < 8) {
                    return;
                }
                const data = reader.bytes(8);
                const writer = new QuicWriter();
                writer.byte(QUIC_FRAME.pathResponse).bytes(data);
                this._queueOneOffFrame(writer.build(), epoch);
                continue;
            }
            if (type === QUIC_FRAME.pathResponse) {
                continue;
            }
            if (type === QUIC_FRAME.handshakeDone) {
                this._confirmHandshake();
                continue;
            }
            if (type === QUIC_FRAME.resetStream) {
                const id = reader.number();
                reader.varint();
                reader.varint();
                const stream = this.streams.get(id);
                if (stream !== undefined) {
                    stream.reset = true;
                    this.onStreamEnd(stream);
                }
                continue;
            }
            if (type === QUIC_FRAME.stopSending) {
                reader.varint();
                reader.varint();
                continue;
            }
            if (type === QUIC_FRAME.newToken) {
                const length = reader.number();
                this.peerToken = Buffer.from(reader.bytes(length));
                continue;
            }
            if (type === QUIC_FRAME.transportClose || type === QUIC_FRAME.applicationClose) {
                const code = reader.number();
                let frameType = 0;
                if (type === QUIC_FRAME.transportClose) {
                    frameType = reader.number();
                }
                const reason = reader.remaining ? reader.bytes(reader.remaining).toString('utf8') : '';
                this._fail('peer closed code=' + code + ' reason=' + reason);
                return;
            }
            if (type === QUIC_FRAME.datagram || type === QUIC_FRAME.datagramLen) {
                let length = reader.remaining;
                if (type === QUIC_FRAME.datagramLen) {
                    length = reader.number();
                }
                if (reader.remaining < length) {
                    return;
                }
                reader.bytes(length);
                continue;
            }
            this._fail('unhandled QUIC frame type 0x' + type.toString(16));
            return;
        }
    }

    _queueOneOffFrame(frame, epoch) {
        // ACKs and path responses travel in the next packet of the matching epoch
        this.ackPending[epoch] = true;
        this.pendingOneOff = this.pendingOneOff || [];
        this.pendingOneOff.push({ epoch: epoch, frame: frame });
    }

    _deliverStream(id, offset, bytes, fin) {
        let stream = this.streams.get(id);
        if (stream === undefined) {
            stream = new QuicStream(this, id, (id & 1) === 1 ? 'remote' : 'local');
            this.streams.set(id, stream);
            this.onStream(stream);
        }
        const fresh = stream.receiver.accept(offset, bytes);
        if (fresh.length) {
            stream.recv = Buffer.concat([stream.recv, fresh]);
            this.consumedTotal += fresh.length;
            if (this.localMaxData - this.consumedTotal < this.receiveWindow / 2) {
                this.localMaxData = this.consumedTotal + this.receiveWindow;
                this.creditMaxData = true;
            }
            if (stream.localLimit - stream.recv.length < this.receiveWindow / 2) {
                stream.localLimit = stream.recv.length + this.receiveWindow;
                if (this.creditReady.indexOf(stream) < 0) {
                    this.creditReady.push(stream);
                }
            }
            this.onStreamData(stream, fresh);
            this._wake();
        }
        if (fin && !stream.ended && stream.receiver.contiguous === stream.recv.length) {
            stream.ended = true;
            this.onStreamEnd(stream);
        }
    }

    _wake() {
        if (!this.closed) {
            this._tick();
        }
    }

    _consumeTls(epoch, bytes) {
        if (epoch === QUIC_EPOCH_APPLICATION) {
            return;
        }
        if (epoch === QUIC_EPOCH_INITIAL && this.tls.state === 'awaiting-server-hello') {
            this.serverHello = Buffer.concat([this.serverHello, bytes]);
            let message;
            try {
                message = this.tls.serverHelloComplete(this.serverHello);
            } catch (err) {
                this._fail('server hello: ' + err.message);
                return;
            }
            if (message === null) {
                return;
            }
            this.serverHello = Buffer.alloc(0);
            let keys;
            try {
                keys = this.tls.handleServerHello(Buffer.from(message));
            } catch (err) {
                this._fail('server hello: ' + err.message);
                return;
            }
            this.keys[QUIC_EPOCH_HANDSHAKE] = keys;
            this.log.debug('quic server hello received, handshake keys installed');
            return;
        }
        // RFC 9001: ServerHello 之后的 flight 应为 Handshake epoch; 但边缘实机行为
        // (2026-10 取证) 是把整个 flight (EncryptedExtensions/Certificate/CertificateVerify/
        // Finished) 继续用 Initial epoch 发送 —— 两处来源统一汇入同一条 TLS 消息流
        this.handshakeBytes = Buffer.concat([this.handshakeBytes, bytes]);
        this._pumpHandshakeMessages();
    }

    _pumpHandshakeMessages() {
        while (this.handshakeBytes.length >= 4) {
            const total = 4 + this.handshakeBytes.readUIntBE(1, 3);
            if (this.handshakeBytes.length < total) {
                return;
            }
            const message = Buffer.from(this.handshakeBytes.subarray(0, total));
            this.handshakeBytes = this.handshakeBytes.subarray(total);
            let result;
            try {
                result = this.tls.handleHandshakeMessage(message);
            } catch (err) {
                this._fail('handshake message: ' + err.message);
                return;
            }
            if (this.tls.remoteParameters && this.remoteParameters === null) {
                this.remoteParameters = this.tls.remoteParameters;
                this.peerMaxData = this.tls.remoteParameters[QUIC_PARAM.initialMaxData] || 0;
                this.peerStreamRemote = this.tls.remoteParameters[QUIC_PARAM.initialMaxStreamDataBidiRemote] || 0;
                this.peerStreamLocal = this.tls.remoteParameters[QUIC_PARAM.initialMaxStreamDataBidiLocal] || 0;
                this.peerMaxAckDelay = Math.min(this.tls.remoteParameters[QUIC_PARAM.maxAckDelay] === undefined ? 25 : this.tls.remoteParameters[QUIC_PARAM.maxAckDelay], 100);
                this.log.debug('quic peer params max-data=' + this.peerMaxData + ' stream=' + this.peerStreamRemote + ' idle=' + (this.tls.remoteParameters[QUIC_PARAM.maxIdleTimeout] || 0));
            }
            if (result !== null) {
                if (this.verifyCertificate) {
                    // 🔐 边缘软校验在安装应用密钥前执行: 校验失败直接拒连, 交还上层换下一主机
                    const verifyError = verifyEdgeQuicCertificate(this.tls.leafCert);
                    if (verifyError) {
                        this._fail('edge certificate verification failed: ' + verifyError);
                        return;
                    }
                }
                this.keys[QUIC_EPOCH_APPLICATION] = { send: result.send, recv: result.recv };
                this.appRecvGens = [{ keys: result.recv, phase: 0 }];
                this.appSendKeys[0] = result.send;
                this.cryptoSend[QUIC_EPOCH_HANDSHAKE].append(result.finished, false);
                this.handshakeComplete = true;
                if (!result.verified) {
                    this.log.warning('server Finished verify_data mismatch');
                }
                this.log.debug('quic handshake complete alpn=' + (this.tls.negotiatedAlpn || '?'));
                if (this.handshakeTimer) {
                    clearTimeout(this.handshakeTimer);
                    this.handshakeTimer = null;
                }
                if (this.settle !== null) {
                    const settle = this.settle;
                    this.settle = null;
                    settle.resolve(this);
                }
                this.onReady();
                return;
            }
        }
    }

    close(reason) {
        if (this.closed) {
            return;
        }
        this.closing = true;
        this.closeReason = reason || 'close';
        this._tick();
        setTimeout(() => this._finish(null), 200);
    }

    _fail(message) {
        if (this.closed) {
            return;
        }
        this.log.debug('quic closed: ' + message);
        this._finish(new Error(message));
    }

    _finish(err) {
        if (this.closed) {
            return;
        }
        this.closed = err ? err.message : 'closed';
        if (this.interval !== null) {
            clearInterval(this.interval);
            this.interval = null;
        }
        if (this.handshakeTimer) {
            clearTimeout(this.handshakeTimer);
            this.handshakeTimer = null;
        }
        if (this.socket !== null) {
            try {
                this.socket.close();
            } catch (ignored) {
                // ignore
            }
            this.socket = null;
        }
        if (!this.handshakeComplete && this.settle !== null) {
            const settle = this.settle;
            this.settle = null;
            settle.reject(err || new Error('connection closed'));
        } else {
            this.onClose(err);
        }
    }
}

// 数据流请求头/长度解析 (与 h2 路径的 H2 request 对应)
function quicHeaderValues(headers, name) {
    const values = [];
    for (const [key, value] of headers) {
        if (key.toLowerCase() === name) {
            values.push(value);
        }
    }
    return values;
}

function buildQuicRequest(connect) {
    const metadata = new Map();
    const headers = [];
    for (const [key, value] of connect.metadata) {
        if (key.indexOf(QUIC_META_HEADER) >= 0) {
            const parts = key.split(':');
            if (parts.length !== 2) {
                throw new Error('header Key: ' + key + ' malformed');
            }
            headers.push([parts[1], value]);
        } else {
            metadata.set(key, value);
        }
    }
    let requestPath = connect.dest;
    try {
        const url = new URL(connect.dest);
        requestPath = url.pathname + url.search;
    } catch (err) {
        requestPath = connect.dest;
    }
    const contentLength = Number(quicHeaderValues(headers, 'content-length')[0]);
    const chunked = quicHeaderValues(headers, 'transfer-encoding').join(',').toLowerCase().includes('chunked');
    return {
        type: connect.type,
        method: metadata.get(QUIC_META_METHOD) || 'GET',
        host: metadata.get(QUIC_META_HOST) || '',
        path: requestPath.startsWith('/') ? requestPath : '/' + requestPath,
        headers: headers,
        contentLength: Number.isInteger(contentLength) && contentLength > 0 ? contentLength : null,
        bodyless: !chunked && !(Number.isInteger(contentLength) && contentLength > 0),
    };
}

function quicRequestComplete(state) {
    const request = state.request;
    if (request.bodyless) {
        return true;
    }
    if (state.ended) {
        return true;
    }
    return request.contentLength !== null && state.body.length >= request.contentLength;
}

// QUIC websocket 中继: ConnectRequest(type=1) 的响应头经 ConnectResponse metadata 交付
// (与 h2 路径 WebSocketProxy 同语义: 101 映射 200 上报, 响应体/WS 帧走裸字节双向转发)。
// 🛡️ 线级行为以实机联调为准 — 参考实现未实现 type=1, 此处为按 h2 语义的同构推断。
class QuicWebsocketRelay {
    constructor(session, state, request, origin, logger) {
        this.session = session;
        this.state = state;
        this.request = request;
        this.origin = origin;
        this.log = logger;
        this.queue = [];
        this.waiters = [];
        this.stopped = false;
        this.sock = null;
    }

    feed(payload) {
        if (payload === null) {
            this.queue.push(null);
        } else if (payload.length) {
            this.queue.push(payload);
        }
        this._wake();
    }

    stop() {
        if (this.stopped) {
            return;
        }
        this.stopped = true;
        this._wake();
        if (this.sock !== null) {
            try {
                this.sock.destroy();
            } catch (ignored) {
                // ignore
            }
        }
    }

    _wake() {
        for (const waiter of this.waiters) {
            waiter();
        }
        this.waiters = [];
    }

    async _next() {
        while (!this.stopped) {
            if (this.queue.length) {
                return this.queue.shift();
            }
            await new Promise((resolve) => this.waiters.push(resolve));
        }
        return null;
    }

    async run() {
        try {
            this.sock = await openOriginSocket(this.origin);
            this.sendHandshake();
            const response = await readHttp1Response(this.sock);
            if (response.status !== 101) {
                this.session.writeResponse(this.state.stream, 'origin websocket upgrade rejected: ' + response.status,
                    [[QUIC_META_STATUS, String(response.status)]], true);
                try { this.sock.destroy(); } catch (ignored) {}
                return;
            }
            // websocket 类型: 上报真实 101 (实机取证: 边缘把 metadata 状态字面转发给 WS 客户端,
            // h2 路径的 101→200 映射会让客户端收到 200 而握手失败)
            const metadata = [[QUIC_META_STATUS, String(response.status)]];
            for (const [name, value] of response.headers) {
                const lower = name.toLowerCase();
                if (lower === 'transfer-encoding' || lower === 'content-length') {
                    continue;
                }
                if (lower.startsWith('cf-int-') || lower.startsWith('cf-cloudflared-') || lower.startsWith('cf-proxy-')) {
                    continue;
                }
                metadata.push([QUIC_META_HEADER + ':' + name, value]);
            }
            this.session.writeResponse(this.state.stream, '', metadata, false);
            this.writeToOrigin().catch(() => {});
            await this.pumpOrigin(response.rest);
        } catch (err) {
            this.log.warning('websocket stream ' + this.state.stream.id + ' failed: ' + err);
            this.session.respond(this.state, String(err.message || err), 502);
        } finally {
            this.stop();
        }
    }

    async pumpOrigin(firstChunk) {
        if (firstChunk.length) {
            this.state.stream.write(firstChunk, false);
        }
        for await (const chunk of this.sock) {
            if (this.stopped) {
                break;
            }
            this.state.stream.write(chunk, false);
        }
        if (!this.stopped) {
            this.state.stream.write(Buffer.alloc(0), true);
        }
    }

    async writeToOrigin() {
        while (!this.stopped) {
            const payload = await this._next();
            if (payload === null) {
                try { this.sock.end(); } catch (ignored) {}
                return;
            }
            try {
                this.sock.write(payload);
            } catch (err) {
                this.stopped = true;
                return;
            }
        }
    }

    sendHandshake() {
        const parsed = new URL(this.origin);
        const target = this.request.path.startsWith('/') ? this.request.path : '/' + this.request.path;
        const lines = ['GET ' + target + ' HTTP/1.1'];
        let hasKey = false;
        let hasVersion = false;
        let hasOrigin = false;
        for (const [name, value] of this.request.headers) {
            const lower = name.toLowerCase();
            if (lower === 'host' || lower === 'connection' || lower === 'upgrade' ||
                lower === 'content-length' || lower === 'transfer-encoding') {
                continue;
            }
            if (lower === 'sec-websocket-key') {
                hasKey = true;
            } else if (lower === 'sec-websocket-version') {
                hasVersion = true;
            } else if (lower === 'origin') {
                hasOrigin = true;
            }
            lines.push(name + ': ' + value);
        }
        lines.push('Host: ' + parsed.host);
        if (!hasOrigin && this.request.host) {
            lines.push('Origin: https://' + this.request.host);
        }
        if (!hasKey) {
            lines.push('Sec-WebSocket-Key: ' + crypto.randomBytes(16).toString('base64'));
        }
        if (!hasVersion) {
            lines.push('Sec-WebSocket-Version: 13');
        }
        lines.push('Connection: Upgrade');
        lines.push('Upgrade: websocket');
        this.sock.write(Buffer.from(lines.join('\r\n') + '\r\n\r\n', 'latin1'));
    }
}

// QUIC 隧道会话: 首个客户端发起流为控制面 (复用 ControlStream, 注册语义与 h2 一致);
// 边缘发起的双向流 (id & 3 === 1) 携带 7 字节前导 + ConnectRequest, 代理至本地 origin。
class QuicSession {
    constructor(connection, origin, accountTag, tunnelSecret, tunnelId, connIndex, logger) {
        this.conn = connection;
        this.origin = origin;
        this.accountTag = accountTag;
        this.tunnelSecret = tunnelSecret;
        this.tunnelId = tunnelId;
        this.connIndex = connIndex;
        this.log = logger;
        this.control = null;
        this.requests = new Map();
        this.relays = new Set();
        this.stopped = false;
        this.settle = null;
        this.done = new Promise((resolve, reject) => {
            this.settle = { resolve: resolve, reject: reject };
        });
        this.conn.onStream = (stream) => this.acceptStream(stream);
        this.conn.onStreamData = (stream, data) => this.receiveStream(stream, data);
        this.conn.onStreamEnd = (stream) => this.endStream(stream);
        this.conn.onClose = (err) => this.stop(err);
    }

    run() {
        // The edge expects the first client-initiated stream to be the control plane.
        const control = this.conn.openStream();
        this.control = new ControlStream(this.conn, control.id, this.log, { quic: true });
        this.control.start(this.accountTag, this.tunnelSecret, this.tunnelId, this.connIndex);
        return this.done;
    }

    stop(err) {
        if (this.stopped) {
            return;
        }
        this.stopped = true;
        this.requests.clear();
        for (const relay of this.relays) {
            relay.stop();
        }
        this.relays.clear();
        if (err) {
            this.settle.reject(err);
        } else {
            this.settle.resolve();
        }
    }

    acceptStream(stream) {
        // Server-initiated bidirectional streams carry requests; even ids are ours.
        if ((stream.id & 3) !== 1) {
            return;
        }
        this.requests.set(stream.id, {
            stream: stream,
            buffer: Buffer.alloc(0),
            body: Buffer.alloc(0),
            request: null,
            websocket: false,
            relay: null,
            ended: false,
            served: false,
            failed: false,
        });
    }

    receiveStream(stream, data) {
        if (this.control !== null && stream.id === this.control.streamId) {
            this.control.feed(data);
            return;
        }
        const state = this.requests.get(stream.id);
        if (state === undefined || state.failed) {
            return;
        }
        if (state.request === null) {
            state.buffer = Buffer.concat([state.buffer, data]);
            this.parseRequest(state);
        } else if (data.length) {
            if (state.websocket && state.relay !== null) {
                // websocket 已建立: 后续字节直接喂给 origin 中继
                state.relay.feed(data);
            } else {
                state.body = Buffer.concat([state.body, data]);
            }
        }
        this.maybeServe(state);
    }

    endStream(stream) {
        if (this.control !== null && stream.id === this.control.streamId) {
            this.control.finished = true;
            return;
        }
        const state = this.requests.get(stream.id);
        if (state === undefined) {
            return;
        }
        state.ended = true;
        if (state.websocket && state.relay !== null) {
            state.relay.feed(null);
            return;
        }
        if (state.request !== null) {
            this.maybeServe(state);
        } else {
            this.requests.delete(stream.id);
        }
    }

    parseRequest(state) {
        const buffer = state.buffer;
        if (buffer.length < QUIC_DATA_STREAM_PREAMBLE.length) {
            return;
        }
        if (!buffer.subarray(0, QUIC_DATA_STREAM_SIGNATURE.length).equals(QUIC_DATA_STREAM_SIGNATURE)) {
            this.log.warning('stream ' + state.stream.id + ' is not a v1 tunnel data stream');
            state.failed = true;
            return;
        }
        if (buffer.subarray(6, 8).toString('latin1') !== '01') {
            this.log.warning('stream ' + state.stream.id + ' uses tunnel protocol ' + buffer.subarray(6, 8).toString('latin1'));
            state.failed = true;
            return;
        }
        const [messages, tail] = capnpMessages(buffer.subarray(QUIC_DATA_STREAM_PREAMBLE.length), 1);
        if (!messages.length) {
            return;
        }
        let connect;
        try {
            connect = capnpConnectRequest(messages[0]);
        } catch (err) {
            this.log.warning('stream ' + state.stream.id + ' has an unreadable ConnectRequest: ' + err);
            state.failed = true;
            return;
        }
        state.body = tail;
        state.buffer = Buffer.alloc(0);
        try {
            state.request = buildQuicRequest(connect);
            if (state.request.type === QUIC_CONNECTION_TYPE.websocket) {
                state.websocket = true;
            }
        } catch (err) {
            this.log.warning('stream ' + state.stream.id + ': ' + err);
            state.failed = true;
            this.respond(state, String(err.message || err), 502);
        }
    }

    maybeServe(state) {
        if (state.served || state.request === null || state.failed || !quicRequestComplete(state)) {
            return;
        }
        state.served = true;
        this.serveRequest(state);
    }

    async serveRequest(state) {
        const stream = state.stream;
        const request = state.request;
        try {
            if (request.type === QUIC_CONNECTION_TYPE.websocket) {
                this.serveWebsocket(state);
                return;
            }
            if (request.type !== QUIC_CONNECTION_TYPE.http) {
                throw new Error('tunnel connection type ' + request.type + ' is not proxied over QUIC yet');
            }
            const response = await proxyToOrigin(this.origin, request.method, request.path, request.headers, state.body);
            const metadata = [[QUIC_META_STATUS, String(response.status === 101 ? 200 : response.status)]];
            let hasContentType = false;
            for (const [name, value] of response.headers) {
                const lower = name.toLowerCase();
                if (lower === 'transfer-encoding') {
                    continue;
                }
                if (lower === 'content-type') {
                    hasContentType = true;
                }
                metadata.push([QUIC_META_HEADER + ':' + name, value]);
            }
            if (!hasContentType) {
                const inferred = inferContentType(request.path);
                if (inferred) {
                    metadata.push([QUIC_META_HEADER + ':Content-Type', inferred]);
                }
            }
            this.writeResponse(stream, '', metadata, false);
            for await (const chunk of response.body) {
                stream.write(chunk, false);
            }
            stream.write(Buffer.alloc(0), true);
        } catch (err) {
            this.log.warning('stream ' + stream.id + ' proxy failed: ' + err);
            this.respond(state, String(err.message || err), 502);
        } finally {
            if (!state.websocket) {
                this.requests.delete(stream.id);
            }
        }
    }

    serveWebsocket(state) {
        const relay = new QuicWebsocketRelay(this, state, state.request, this.origin, this.log);
        state.relay = relay;
        this.relays.add(relay);
        // 解析 ConnectRequest 时已到达的残余字节先喂给中继
        if (state.body.length) {
            relay.feed(state.body);
            state.body = Buffer.alloc(0);
        }
        relay.run().catch(() => {}).finally(() => {
            this.relays.delete(relay);
            this.requests.delete(state.stream.id);
        });
    }

    respond(state, errorText, status) {
        this.writeResponse(state.stream, errorText, [[QUIC_META_STATUS, String(status)]], true);
    }

    writeResponse(stream, errorText, metadata, endStream) {
        if (this.stopped || stream.send.fin) {
            return;
        }
        stream.write(Buffer.concat([QUIC_DATA_STREAM_PREAMBLE, capnpConnectResponse(errorText, metadata)]), endStream);
    }
}

// QUIC 边缘建连: 按主机洗牌逐个尝试; 证书校验/空闲超时与 h2 路径共用同一套开关语义。
async function connectEdgeQuic(logger, idleTimeoutMs, verifyCertificate) {
    const candidates = EDGE_HOSTS.slice().sort(() => Math.random() - 0.5);
    let lastError = null;
    for (const host of candidates) {
        const connection = new QuicConnection({
            logger: logger,
            host: host,
            port: EDGE_PORT,
            serverName: QUIC_SERVER_NAME,
            alpn: QUIC_ALPN,
            idleTimeout: idleTimeoutMs === undefined ? 30000 : idleTimeoutMs,
            verifyCertificate: verifyCertificate === true,
        });
        try {
            await connection.connect();
            logger.info('connected to ' + host + ':' + EDGE_PORT + ' over QUIC');
            return connection;
        } catch (err) {
            lastError = err;
            logger.warning('edge ' + host + ' failed: ' + err.message);
            try { connection.close('edge connect failed'); } catch (ignored) {}
        }
    }
    throw new Error('all Cloudflare edges failed: ' + lastError);
}

// ============================================================================
// 🚀 Argo 临时隧道管理器 (复用 cftunnel-product.js 的 Quick Tunnel 协议实现)
// ============================================================================
const argoRetrySeconds = 2;

// 🛡️ 守护自愈参数: trycloudflare 临时资源在 edge 连接全断后会被 Cloudflare 回收,
// 旧凭据重连注册永远失败 (域名永久失效, 即"ECONNRESET 后连不上"的根因)。
// 连续失败 N 次后重新注册换取新域名并回调通知 (KMODE=2 自动再上报 / KMODE=1 自动重写域名文件)。
function argoEnvInt(name, fallback, minimum) {
  const raw = parseInt(process.env[name] || '', 10);
  if (!Number.isInteger(raw) || raw < minimum) {
    return fallback;
  }
  return raw;
}
const argoReregisterAfter = argoEnvInt('KISAMA_ARGO_REREGISTER_AFTER', 5, 2);   // 连续失败阈值
const argoReregisterRetrySeconds = 30;                                          // 重新注册失败后的退避 (兼容保留, 退避序列中会被指数公式覆盖)
// 🛡️ 指数退避 + 封顶低频巡检: 短失败 2s 起、指数增长封顶 300s, 失败越久等越久, 成功清零
const argoRetryBaseSeconds = argoEnvInt('KISAMA_ARGO_RETRY_BASE_SECONDS', 2, 1);
const argoRetryMaxSeconds = argoEnvInt('KISAMA_ARGO_RETRY_MAX_SECONDS', 300, 60);
function argoBackoffSeconds(failures) {
  if (failures <= 0) return argoRetryBaseSeconds;
  const exp = Math.min(failures - 1, 10);
  return Math.min(argoRetryBaseSeconds * (2 ** exp), argoRetryMaxSeconds);
}
function argoTruncateError(msg, limit = 300) {
  if (msg == null) return null;
  return String(msg).slice(0, limit);
}
function argoNowIso() {
  return new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
}
// 读空闲超时 (秒): edge 有周期 PING, 长时间无任何入站数据 = 半开假死, 主动断开走重连; 0=禁用
const argoIdleTimeoutMs = (() => {
  const raw = parseInt(process.env.KISAMA_ARGO_IDLE_TIMEOUT || '', 10);
  if (!Number.isInteger(raw) || raw < 0) {
    return 300 * 1000;
  }
  return raw === 0 ? 0 : Math.max(raw, 10) * 1000;
})();

function parseJsonBody(raw) {
  if (Buffer.isBuffer(raw)) {
    // 防御分支: 反代数据面透传体为 Buffer (config 已回归 express.text 常规管线, 0.6.7 续批四)
    try {
      const parsed = JSON.parse(raw.toString('utf8'));
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (ignored) {
      return {};
    }
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (trimmed) {
      try { return JSON.parse(trimmed); } catch (ignored) {}
    }
    return {};
  }
  return raw && typeof raw === 'object' ? raw : {};
}

class ArgoTunnelManager {
  constructor(logger) {
    this.log = logger;
    this.tunnels = new Map(); // port -> Array<tunnelEntry>
    // 🛡️ 守护重建换新域名时的回调 (oldDomain, newDomain); KMODE 接线后自动再上报/重写域名文件
    this.onDomainChange = null;
    // 🧪 测试注入缝 (生产恒为模块级同名符号): js 测试无法 monkey-patch 模块内部, 经实例属性注入 mock
    this._connectEdge = connectEdge;
    this._H2Connection = H2Connection;
  }

  async create(port, duplicate, quic = false, opts = null) {
    // 0.6.8: opts = {source: 'api'|'kmode'|'restore', shz: bool, shzName, shzKey} —
    // shz=true 或 shzName/shzKey 任一非空即创建后绑定 shz.al 上报 (docs/API.MD 十);
    // 校验失败 400 / 端口已有绑定 409 均在注册前拦截, 不产生孤儿隧道
    const source = (opts && opts.source) || 'api';
    const shz = !!(opts && opts.shz);
    const shzName = (opts && opts.shzName !== undefined && opts.shzName !== null) ? opts.shzName : null;
    const shzKey = (opts && opts.shzKey !== undefined && opts.shzKey !== null) ? opts.shzKey : null;
    const wantBind = shz || shzName !== null || shzKey !== null;
    if (wantBind) {
      const bindErr = argoBindError(port, shzName, shzKey);
      if (bindErr) {
        const err = new Error(bindErr);
        err.status = 400;
        err.port = port;
        throw err;
      }
      for (const entries of this.tunnels.values()) {
        for (const e of entries) {
          if (e.port === port && e.shzName !== null) {
            const err = new Error(`port ${port} already has a bound tunnel (${e.shzName}), unbind it first`);
            err.status = 409;
            err.port = port;
            throw err;
          }
        }
      }
    }

    const existing = this.tunnels.get(port) || [];
    if (existing.length > 0 && !duplicate) {
      const err = new Error(`tunnel already exists on port ${port}, set duplicate=true to force creation`);
      err.status = 409;
      err.port = port;
      throw err;
    }

    let hostname, accountTag, tunnelSecret, tunnelId;
    let registerError = null;
    try {
      // 🧪 复用 _requester 注入缝 (生产恒为 requestQuickTunnel), 供离线单测 mock 注册请求
      [hostname, accountTag, tunnelSecret, tunnelId] = await (this._requester || requestQuickTunnel)('https://api.trycloudflare.com');
    } catch (e) {
      if (source !== 'kmode') {
        const err = new Error('failed to create tunnel: ' + e.message);
        err.status = 500;
        err.port = port;
        throw err;
      }
      // 🛡️ KMODE 启动注册失败也纳入守护 (2026-12-05): 不抛出, 以"尚无凭据"条目进入同一条守护循环,
      // 由既有的重新注册路径按同一指数退避重试 (不设终态); 注册成功后经 onDomainChange(oldDomain=null,
      // newDomain) 交付域名 (KMODE=1 重写域名文件 / KMODE=2 重报)。仅 kmode 来源: /api/argo 创建保持
      // 同步失败语义 (不产生"无域名的已创建条目")。注册成功前 tunnelDomain 为 null (不出现在 list()),
      // 重试过程只在日志可见。
      registerError = e;
    }
    const registered = registerError === null;
    const tunnelDomain = registered ? (hostname.startsWith('https://') ? hostname : 'https://' + hostname) : null;
    const entry = {
      tunnelDomain: tunnelDomain,
      port: port,
      createdAt: registered ? new Date().toISOString().replace(/\.\d{3}Z$/, 'Z') : null,
      // 🚦 本条隧道的边缘传输 ('h2'|'quic'): 注册协议与传输无关, 按隧道独立选择;
      // QUIC 建连连续失败达阈值自动回退 h2 (entry 级, 重启进程恢复)
      transport: quic ? 'quic' : 'h2',
      quicFailures: 0,
      consecutiveFailures: registered ? 0 : 1,   // 待注册: 已失败一轮, 守护循环先按退避等待再试
      status: registered ? 'alive' : 'failed',           // alive | reconnecting | failed
      lastError: registered ? null : argoTruncateError(registerError && registerError.message ? registerError.message : registerError),
      lastErrorAt: registered ? null : argoNowIso(),
      lastRegisteredAt: registered ? new Date().toISOString().replace(/\.\d{3}Z$/, 'Z') : null,
      // 0.6.8 隧道来源: kmode=KMODE=1/2 启动自建 | api=/api/argo 动态创建 | restore=KSTORE 绑定恢复;
      // kmode 来源不进动态绑定体系 (不可 bind、不持久化, 防止两个位置管理同一隧道)
      source: source,
      // 0.6.8 动态绑定 shz.al 上报 (docs/API.MD 十): null=未绑定; 绑定后换域名自动重报 (409->PUT 覆盖)
      shzName: null,
      shzKey: null,
      shzKeyExplicit: false,
      onDomainChange: null,   // 逐条目回调 (绑定隧道); 未设置回落 manager 级 onDomainChange
      stopped: false,
      sock: null,
      conn: null,   // QUIC 传输时为 QuicConnection, 供 remove() 主动关闭
      runPromise: null
    };
    entry.runPromise = this._runLoop(entry, accountTag, tunnelSecret, tunnelId)
      .catch((err) => {
        this.log.warning('argo tunnel loop for ' + tunnelDomain + ' ended: ' + err.message);
        // 顶层兜底: 未捕获异常落为 failed, 条目保留供 Panel 区分展示
        if (!entry.stopped) {
          entry.status = 'failed';
          entry.lastError = argoTruncateError(err && err.message ? err.message : err);
          entry.lastErrorAt = argoNowIso();
        }
      });
    existing.push(entry);
    this.tunnels.set(port, existing);
    // 待注册条目 (尚无域名) 不绑定: 防御性拦截 —— 现有调用方里 kmode 来源不申请绑定, 此处仅防后续误用
    if (wantBind && registered) {
      const finalName = shzName !== null ? String(shzName) : argoBindName(port);
      const finalKey = shzKey !== null ? String(shzKey) : argoBindKey(finalName);
      this._applyBind(entry, finalName, finalKey, shzKey !== null);
      this._persistArgobinds();
      this._reportBoundAsync(entry);
    }
    if (registered) {
      this.log.info('argo tunnel created: ' + tunnelDomain + ' -> 127.0.0.1:' + port + ' (' + entry.transport + ')');
    } else {
      this.log.warning('argo tunnel register failed on port ' + port + ' (' + entry.transport + '), guarded retry with backoff: '
        + (registerError && registerError.message ? registerError.message : registerError));
    }
    return entry;
  }

  // ------------------------------------------------------------------
  // 0.6.8 动态绑定 shz.al 上报 (docs/API.MD 十): 绑定 / 解绑 / 持久化
  // ------------------------------------------------------------------
  _applyBind(entry, name, key, explicitKey = false) {
    // 写绑定字段 + 设置逐条目回调 (守护重建换域名时按绑定名重报, 409->PUT 覆盖);
    // KMODE 的 manager 级回调不动 (kmode 来源隧道不可绑定)
    entry.shzName = name;
    entry.shzKey = key;
    entry.shzKeyExplicit = explicitKey;
    entry.onDomainChange = (oldDomain, newDomain) => {
      KModeController.reportDomainChange(newDomain, name, key);
    };
  }

  _reportBoundAsync(entry) {
    // 绑定后首次上报异步执行 (30s 超时网络调用不阻塞请求/启动流程), 复用 KMODE=2 重试节奏
    KModeController.reportDomainChange(entry.tunnelDomain, entry.shzName, entry.shzKey)
      .catch(() => {});
  }

  _persistArgobinds() {
    // 当前绑定集合落盘 kstore data.argobinds (additive 键); 未启用/只读时 TaskStore 内部静默跳过。
    // key 仅显式指定时持久化 (派生密钥 name+"123" 确定性可重算, 缺省场景 KSTORE 无密钥材料)
    const items = [];
    for (const entries of this.tunnels.values()) {
      for (const e of entries) {
        if (e.shzName !== null) {
          const item = { port: e.port, name: e.shzName };
          if (e.shzKey !== null && e.shzKeyExplicit) item.key = e.shzKey;
          items.push(item);
        }
      }
    }
    return TaskStore.saveArgobinds(items);
  }

  _locateEntry(port, tunnelDomain, action) {
    // 绑定/解绑共用的定位语义 (复用 remove 规则): 端口无隧道 404 / 同端口多隧道
    // 未指定域名 409 / 指定域名无匹配 404; 返回 {status:'ok', entry} 或错误对象
    const existing = this.tunnels.get(port) || [];
    if (existing.length === 0) {
      return { status: 404, message: `no tunnel found on port ${port}` };
    }
    if (tunnelDomain !== undefined && tunnelDomain !== null && tunnelDomain !== '') {
      const targets = existing.filter((entry) => entry.tunnelDomain === tunnelDomain);
      if (targets.length === 0) {
        return { status: 404, message: `no tunnel found on port ${port} with domain ${tunnelDomain}` };
      }
      return { status: 'ok', entry: targets[0] };
    }
    if (existing.length > 1) {
      return { status: 409, message: `multiple tunnels exist on port ${port}, specify tunnel_domain to disambiguate` };
    }
    return { status: 'ok', entry: existing[0] };
  }

  async bind(port, tunnelDomain, shzName = null, shzKey = null) {
    // 0.6.8: 给已启动隧道绑定 shz.al 上报 (docs/API.MD 十)
    // - 参数校验 400 (KNAME 派生失败 / 显式名非法 / 显式密钥 <8 字符)
    // - KMODE=1/2 自建隧道不可绑定 409 (语义冲突防护, 防止两个位置管理同一隧道)
    // - 端口已被其他隧道绑定 409; 重复绑定同一隧道 = 幂等重报
    // - 绑定成功即落盘 + 异步首次上报; 响应携带预测发布页地址 (查询接口可见, 密钥不下发)
    const bindErr = argoBindError(port, shzName, shzKey);
    if (bindErr) {
      return { status: 400, message: bindErr };
    }
    const located = this._locateEntry(port, tunnelDomain, 'bind');
    if (located.status !== 'ok') {
      return located;
    }
    const entry = located.entry;
    if (entry.source === 'kmode') {
      return { status: 409, message: `tunnel on port ${port} is managed by KMODE, cannot bind via /api/argo/bind` };
    }
    for (const entries of this.tunnels.values()) {
      for (const e of entries) {
        if (e !== entry && e.port === port && e.shzName !== null) {
          return { status: 409, message: `port ${port} already has a bound tunnel (${e.shzName}), unbind it first` };
        }
      }
    }
    const name = shzName !== null ? String(shzName) : argoBindName(port);
    const key = shzKey !== null ? String(shzKey) : argoBindKey(name);
    this._applyBind(entry, name, key, shzKey !== null);
    this._persistArgobinds();
    this._reportBoundAsync(entry);
    return {
      status: 'ok',
      bound: true,
      port: port,
      tunnel_domain: entry.tunnelDomain,
      shz_name: name,
      shz_url: 'https://shz.al/~' + name
    };
  }

  async unbind(port, tunnelDomain) {
    // 0.6.8: 解绑 — 保留隧道, 清绑定字段与持久化条目, 远端 shz.al 记录异步删除
    // (30s 超时网络调用不阻塞响应); 目标隧道无绑定 404
    const located = this._locateEntry(port, tunnelDomain, 'unbind');
    if (located.status !== 'ok') {
      return located;
    }
    const entry = located.entry;
    if (entry.shzName === null) {
      return { status: 404, message: `tunnel on port ${port} has no shz.al binding` };
    }
    const boundName = entry.shzName;
    const boundKey = entry.shzKey;
    entry.shzName = null;
    entry.shzKey = null;
    entry.shzKeyExplicit = false;
    entry.onDomainChange = null;   // 回落 manager 级回调 (可能为 null / KMODE 回调)
    this._persistArgobinds();
    KModeController.deleteShzal(boundName, boundKey).catch(() => {});
    return {
      status: 'ok',
      bound: false,
      port: port,
      tunnel_domain: entry.tunnelDomain,
      shz_name: null,
      shz_url: null
    };
  }

  list() {
    const tunnels = [];
    const ports = [...this.tunnels.keys()].sort((a, b) => a - b);
    for (const port of ports) {
        for (const entry of this.tunnels.get(port)) {
          // 待注册条目 (KMODE 启动注册失败转入守护): 尚无域名可展示, 注册成功后才出现 (对齐 py)
          if (entry.tunnelDomain === null) continue;
          tunnels.push({
            tunnel_domain: entry.tunnelDomain,
            port: entry.port,
            created_at: entry.createdAt,
            transport: entry.transport,
            status: entry.status || 'alive',
          last_error: entry.lastError ?? null,
          last_error_at: entry.lastErrorAt ?? null,
          consecutive_failures: entry.consecutiveFailures || 0,
          last_registered_at: entry.lastRegisteredAt ?? null,
          shz_name: entry.shzName ?? null,
          shz_url: entry.shzName ? 'https://shz.al/~' + entry.shzName : null
        });
      }
    }
    return tunnels;
  }

  async remove(port, tunnelDomain) {
    const existing = this.tunnels.get(port) || [];
    if (existing.length === 0) {
      return { status: 404, message: `no tunnel found on port ${port}` };
    }

    let targets;
    if (tunnelDomain === undefined || tunnelDomain === null || tunnelDomain === '') {
      if (existing.length > 1) {
        return { status: 409, message: `multiple tunnels exist on port ${port}, specify tunnel_domain to disambiguate` };
      }
      targets = existing;
    } else {
      targets = existing.filter((entry) => entry.tunnelDomain === tunnelDomain);
      if (targets.length === 0) {
        return { status: 404, message: `no tunnel found on port ${port} with domain ${tunnelDomain}` };
      }
    }

    const deleted = [];
    const boundRemoved = [];
    for (const entry of targets) {
      entry.stopped = true;
      if (entry.conn !== null) {
        try { entry.conn.close('tunnel removed'); } catch (ignored) {}
      }
      if (entry.sock !== null) {
        try { entry.sock.destroy(); } catch (ignored) {}
      }
      await entry.runPromise.catch(() => {});
      // 0.6.8: 被删除隧道若带 shz.al 绑定 → 清绑定与持久化条目, 远端记录随后异步删除
      const shzNameBefore = entry.shzName;
      if (entry.shzName !== null) {
        boundRemoved.push([entry.shzName, entry.shzKey]);
        entry.shzName = null;
        entry.shzKey = null;
        entry.shzKeyExplicit = false;
      }
      deleted.push({
        tunnel_domain: entry.tunnelDomain,
        port: entry.port,
        created_at: entry.createdAt,
        transport: entry.transport,
        status: entry.status || 'alive',
        last_error: entry.lastError ?? null,
        last_error_at: entry.lastErrorAt ?? null,
        consecutive_failures: entry.consecutiveFailures || 0,
        last_registered_at: entry.lastRegisteredAt ?? null,
        shz_name: shzNameBefore,
        shz_url: shzNameBefore ? 'https://shz.al/~' + shzNameBefore : null
      });
    }

    const remaining = existing.filter((entry) => !entry.stopped);
    if (remaining.length > 0) {
      this.tunnels.set(port, remaining);
    } else {
      this.tunnels.delete(port);
    }

    if (boundRemoved.length > 0) {
      this._persistArgobinds();
      for (const [name, key] of boundRemoved) {
        KModeController.deleteShzal(name, key).catch(() => {});
      }
    }

    for (const entry of deleted) {
      this.log.info('argo tunnel deleted: ' + entry.tunnel_domain);
    }
    return { status: 'ok', deleted: deleted.length, tunnels: deleted };
  }

  async _runLoop(entry, accountTag, tunnelSecret, tunnelId) {
    const origin = 'http://127.0.0.1:' + entry.port;
    // 可打断 sleep: remove() 会 await 本循环, 长退避必须能被 entry.stopped 提前唤醒
    const sleep = async (ms) => {
      for (let waited = 0; waited < ms && !entry.stopped; waited += 500) {
        await new Promise((resolve) => setTimeout(resolve, Math.min(500, ms - waited)));
      }
    };
    let pendingRegister = accountTag === null || accountTag === undefined;   // 尚无凭据: KMODE 启动注册失败后转入守护
    // 🛡️ 提升为条目字段: 供 list() 暴露给 Panel (待注册条目保留启动失败那一轮的计数, 守护循环先退避再试)
    if (!pendingRegister) entry.consecutiveFailures = 0;
    let connIndex = 0;  // 注册索引轮换, 降低 edge 侧旧连接残留导致的注册拒绝
    while (!entry.stopped) {
      if (pendingRegister) {
        // 🛡️ 尚无凭据 (KMODE 启动注册失败后转入守护): 复用重新注册路径, 注册成功才建连;
        // 上一轮注册失败过则先按同一指数退避等待, 失败标 failed 但不设终态
        if (entry.consecutiveFailures > 0) await sleep(argoBackoffSeconds(entry.consecutiveFailures) * 1000);
        if (entry.stopped) break;
        if (await this._reregister(entry, (tag, secret, id) => { accountTag = tag; tunnelSecret = secret; tunnelId = id; })) {
          pendingRegister = false;
          entry.consecutiveFailures = 0;
          entry.quicFailures = 0;   // 注册失败不计入传输回退, 避免误降级
          entry.status = 'alive';
          entry.lastError = null;
          entry.lastErrorAt = null;
          entry.lastRegisteredAt = argoNowIso();
        } else {
          entry.consecutiveFailures += 1;
          if (entry.status !== 'failed') {
            entry.status = 'failed';
            if (entry.lastError == null) {
              entry.lastError = 'tunnel register failed';
              entry.lastErrorAt = argoNowIso();
            }
          }
          continue;
        }
      }
      let sock = null;
      let conn = null;
      let quicConn = null;
      try {
        // 🔐 A-2: 默认校验 Cloudflare edge 证书; 自定义链路确需豁免时 KISAMA_EDGE_INSECURE=true
        const edgeVerifyCert = String(process.env.KISAMA_EDGE_INSECURE || '').toLowerCase() !== 'true';
        if (entry.transport === 'quic') {
          // 🚦 QUIC 传输: UDP/7844, SNI quic.cftunnel.com, ALPN argotunnel;
          // 空闲超时与 h2 共用 KISAMA_ARGO_IDLE_TIMEOUT (0=禁用时回落 QUIC 默认 30s)
          quicConn = await connectEdgeQuic(this.log, argoIdleTimeoutMs > 0 ? argoIdleTimeoutMs : 30000, edgeVerifyCert);
          if (entry.stopped) {
            try { quicConn.close('tunnel removed'); } catch (ignored) {}
            break;
          }
          entry.conn = quicConn;
          connIndex = (connIndex + 1) % 4;
          await new QuicSession(
            quicConn, origin, accountTag, tunnelSecret, tunnelId, connIndex, this.log
          ).run();
        } else {
          sock = await this._connectEdge(edgeVerifyCert, this.log);
          if (entry.stopped) {
            try { sock.destroy(); } catch (ignored) {}
            break;
          }
          entry.sock = sock;
          connIndex = (connIndex + 1) % 4;
          conn = new this._H2Connection(
            sock, origin, accountTag, tunnelSecret, tunnelId, connIndex,
            this.log, entry.tunnelDomain, false, { printed: true }
          );
          await conn.run();
        }
      } catch (err) {
        if (!entry.stopped) {
          this.log.warning('argo tunnel ' + entry.tunnelDomain + ' connection closed: ' + err.message);
          if (entry.status !== 'failed') entry.status = 'reconnecting';
          entry.lastError = argoTruncateError(err && err.message ? err.message : err);
          entry.lastErrorAt = argoNowIso();
        }
      } finally {
        if (sock !== null) {
          try { sock.destroy(); } catch (ignored) {}
        }
        if (quicConn !== null) {
          try { quicConn.close('tunnel closed'); } catch (ignored) {}
        }
        entry.sock = null;
        entry.conn = null;
      }
      if (entry.stopped) {
        break;
      }
      const registered = (conn !== null && conn.registered) || (quicConn !== null && quicConn.registered);
      if (registered) {
        entry.consecutiveFailures = 0;
        entry.quicFailures = 0;
        entry.status = 'alive';
        entry.lastError = null;
        entry.lastErrorAt = null;
        entry.lastRegisteredAt = argoNowIso();
      } else {
        entry.consecutiveFailures += 1;
        if (entry.status !== 'failed') entry.status = 'reconnecting';
        // 🚦 QUIC 连续失败达阈值: 自动回退 h2 (同一注册凭据无需重注册, UDP 被墙环境兜底;
        // 回退只影响本条隧道, 重启进程恢复 QUIC)
        if (entry.transport === 'quic') {
          entry.quicFailures += 1;
          if (entry.quicFailures >= argoReregisterAfter) {
            entry.transport = 'h2';
            this.log.warning(`argo tunnel ${entry.tunnelDomain}: QUIC 连续 ${entry.quicFailures} 轮建连失败, 已自动回退 h2 传输 (重启进程恢复 QUIC)`);
            entry.quicFailures = 0;
          }
        }
        if (entry.consecutiveFailures >= argoReregisterAfter) {
          // 🛡️ 旧凭据已被 Cloudflare 回收: 重新注册换取新域名, 回调通知后继续新域名下的重连
          if (await this._reregister(entry, (tag, secret, id) => { accountTag = tag; tunnelSecret = secret; tunnelId = id; })) {
            entry.consecutiveFailures = 0;
            entry.quicFailures = 0;   // 凭据类失败不计入传输回退, 避免误降级
            entry.status = 'alive';
            entry.lastError = null;
            entry.lastErrorAt = null;
            entry.lastRegisteredAt = argoNowIso();
          } else {
            // 重新注册亦失败: 标 failed, 但退避封顶低频巡检, 不永久停掉
            if (entry.status !== 'failed') {
              entry.status = 'failed';
              if (entry.lastError == null) {
                entry.lastError = 'tunnel re-register failed';
                entry.lastErrorAt = argoNowIso();
              }
            }
            // 退避: 指数封顶, 替代固定 30s, 避免高频请求 api.trycloudflare.com
            await sleep(argoBackoffSeconds(entry.consecutiveFailures) * 1000);
          }
        }
      }
      if (!entry.stopped) {
        await sleep((entry.consecutiveFailures > 0 ? argoBackoffSeconds(entry.consecutiveFailures) : argoRetrySeconds) * 1000);
      }
    }
  }

  // 🛡️ 重新注册快速隧道: 成功则更新 entry.tunnelDomain 并触发 onDomainChange 回调
  // (_requester 为测试注入缝, 生产恒为 requestQuickTunnel)
  _reregister(entry, applyCredentials) {
    const requester = this._requester || requestQuickTunnel;
    return requester('https://api.trycloudflare.com').then(([hostname, accountTag, tunnelSecret, tunnelId]) => {
      const oldDomain = entry.tunnelDomain;
      applyCredentials(accountTag, tunnelSecret, tunnelId);
      entry.tunnelDomain = hostname.startsWith('https://') ? hostname : 'https://' + hostname;
      if (oldDomain === null) {
        // 首次注册补上 (启动时失败): 尚无 created_at, 取注册成功时间 (对齐 py 的 created_at 语义)
        if (entry.createdAt == null) entry.createdAt = argoNowIso();
        this.log.warning('argo tunnel registered: ' + entry.tunnelDomain);
      } else {
        this.log.warning('argo tunnel domain changed: ' + oldDomain + ' -> ' + entry.tunnelDomain);
      }
      // 0.6.8: 绑定隧道用逐条目回调 (按绑定名重报), 未绑定回落 manager 级回调 (KMODE 接线)
      const domainChangeCb = (typeof entry.onDomainChange === 'function')
        ? entry.onDomainChange : this.onDomainChange;
      if (typeof domainChangeCb === 'function') {
        try { domainChangeCb(oldDomain, entry.tunnelDomain); } catch (ignored) {}
      }
      return true;
    }).catch((err) => {
      // 尚无域名 = 启动注册失败后的守护重试 (而非凭据失效后的重新注册), 日志措辞区分
      this.log.warning('argo tunnel ' + (entry.tunnelDomain === null ? 'register' : 're-register') + ' failed: ' + err.message);
      return false;
    });
  }
}

// ============================================================================
// 🔌 KMODE=3 kisama-hub 出站隧道 (docs/API.MD 十二, 0.6.6)
// - agent 主动向 hub 建立出站 WebSocket 长连接 (ws/wss 由 KHUB scheme 推导), 首帧注册;
// - hub 把 /{KNAME}/api/* 与 /{KNAME}/{PORT}/* 的外部请求封装成 req 帧经隧道下发:
//   api 模式回环到 agent 自身服务 (验签/加密/白名单全链路不变, 中间件零改动),
//   port 模式回环到 KHUB_PORTS 白名单端口 (缺省空=禁用; 拒绝时不发起连接, 无侧信道);
// - ws_open 帧 → 回环拨号本地终端 WS (Noise/降级令牌字节级透传), 帧级双向转发;
// - 断线指数退避重连, 状态三态 alive|reconnecting|failed 对齐 argo 0.6.4 惯例。
// 签名口径: 签名 PATH = 剥离 KNAME 前缀后的本地路径 (hub 侧剥前缀), 与面板 getSignPath /
// tools/control.py 相对路径签名天然一致, 本端无需任何中间件改动。
// ============================================================================
const WebSocket = require('ws'); // 直接依赖 (package.json 显式声明; express-ws 亦传递依赖之)

class HubTunnelManager {
  // 测试注入缝 (生产恒为 null, 参照 ArgoTunnelManager._requester 模式):
  // - _wsFactory(url) → WebSocket 实例 (生产 → new WebSocket(url))
  // - _request(method, url, headers, body) → Promise<{status, headers, body}>
  constructor(hubUrl, kname, port, ports, logger, source = 'startup', group = '') {
    this.hubUrl = normalizeHubUrl(hubUrl);
    this.kname = (kname || '').trim().toLowerCase();
    this.port = parseInt(port, 10);
    this.ports = Array.isArray(ports) ? [...ports] : parseHubPorts(ports);
    this.source = source;              // startup (KMODE=3 静态) | dynamic (POST /api/hub 动态)
    this.log = logger || Logger;
    // KHUB_PUBLIC_URL 公网基址覆盖值 (可选): 注册时上报 public_url, hub 拼订阅/页面/ack url 优先用
    // 未配置时自动上报本轮实际 Hub 基址：直连为配置基址，别名为本轮解析出的真实基址
    const pubErr = hubPublicUrlError(Config.KHUB_PUBLIC_URL);
    if (pubErr) {
      this.log.warn(`[KMODE3] ⚠️ KHUB_PUBLIC_URL ${pubErr}, 回退本轮实际 Hub 基址上报`);
      this.publicUrl = null;
    } else {
      this.publicUrl = (Config.KHUB_PUBLIC_URL || '').trim().replace(/\/+$/, '') || null;
    }
    // KHUB_GROUP 节点分组 (可选, 0.6.10 起): 注册时上报 group 字段, hub /sub 按组过滤;
    // 空缺省 = 根组; 非法值告警回退根组不阻断注册 (与 KHUB_PUBLIC_URL 非法回退同风格)
    const grpErr = hubGroupError(group);
    if (grpErr) {
      this.log.warn(`[KMODE3] ⚠️ ${grpErr} (源值 ${JSON.stringify(group)}), 回退根组上报`);
      this.group = '';
    } else {
      this.group = (group || '').trim().toLowerCase();
    }
    // 中继地址: 上报基址 = 覆盖值 || 本轮解析基址 (与注册帧 public_url 字段一致)
    this.resolvedHubUrl = isShzalHubAlias(this.hubUrl) ? null : this.hubUrl;
    this.relayUrl = `${this.publicUrl || this.resolvedHubUrl || this.hubUrl}/${this.kname}`;
    // 🛡️ 状态透明: 三态 + 失败原因, 供 GET /api/hub 暴露给 Panel
    this.status = 'reconnecting';      // alive | reconnecting | failed
    this.lastError = null;
    this.lastErrorAt = null;
    this.consecutiveFailures = 0;
    this.lastConnectedAt = null;
    this.relayCount = 0;
    this._registerError = null;        // 最近一次永久性注册错误 (HubRegisterError; 网络类置 null, 供 waitConnected 判别)
    // 行为参数 (env 可调, docs 十九)
    this._pingInterval = Math.max(5, Config.KISAMA_HUB_PING_INTERVAL) * 1000;
    this._retryBase = Math.max(0.5, Config.KISAMA_HUB_RETRY_BASE_SECONDS);
    this._retryMax = Math.max(this._retryBase, Config.KISAMA_HUB_RETRY_MAX_SECONDS);
    this._relayTimeout = Math.max(5, Config.KISAMA_HUB_RELAY_TIMEOUT) * 1000;
    this._maxBody = Math.max(1, Config.KISAMA_HUB_MAX_BODY);
    // 注入缝
    this._wsFactory = null;
    this._request = null;
    // 运行态
    this._stopFlag = false;
    this._hubWs = null;
    this._loopPromise = null;
  }

  snapshot() {
    return {
      tunnel_status: this.status,   // alive | reconnecting | failed
      source: this.source,          // startup | dynamic
      hub: this.hubUrl,
      resolved_hub: this.resolvedHubUrl,
      kname: this.kname,
      url: this.relayUrl,
      public_url: this.publicUrl || this.resolvedHubUrl || this.hubUrl,
      group: this.group,            // 节点分组 (空=根组, 0.6.10 起 additive)
      ports: [...this.ports].sort((a, b) => a - b),
      consecutive_failures: this.consecutiveFailures,
      last_error: this.lastError,
      last_error_at: this.lastErrorAt,
      last_connected_at: this.lastConnectedAt,
      relay_count: this.relayCount
    };
  }

  waitConnected(timeout = 15000) {
    // 同步等待注册结果 (POST /api/hub 用): 返回 Promise<{ok, err}>
    // ok=true → alive; err 为 HubRegisterError (永久性) 或 Error('unreachable'，网络类——注册项保留继续退避) 或超时
    const deadline = Date.now() + Math.max(1000, timeout);
    return new Promise((resolve) => {
      const timer = setInterval(() => {
        if (this._stopFlag) {
          clearInterval(timer);
          return resolve({ ok: false, err: new Error('tunnel stopped') });
        }
        if (this._registerError) {
          clearInterval(timer);
          return resolve({ ok: false, err: this._registerError });
        }
        if (this.status === 'alive') {
          clearInterval(timer);
          return resolve({ ok: true, err: null });
        }
        if (Date.now() >= deadline) {
          clearInterval(timer);
          return resolve({ ok: false, err: new Error('unreachable') });
        }
      }, 200);
    });
  }

  _recordFailure(err) {
    this.consecutiveFailures += 1;
    this.status = 'reconnecting';
    this.lastError = String((err && err.message) || err).slice(0, 300);
    this.lastErrorAt = hubNowIso();
  }

  _backoff() {
    return hubBackoffSeconds(this.consecutiveFailures, this._retryBase, this._retryMax);
  }

  start() {
    if (this._loopPromise) return;
    this._stopFlag = false;
    this._loopPromise = this._loop().catch(() => {});
  }

  stop() {
    this._stopFlag = true;
    if (this._hubWs) {
      try { this._hubWs.close(1000, 'agent stopping'); } catch (ignored) { /* 已关闭 */ }
      this._hubWs = null;
    }
  }

  _send(payload) {
    const ws = this._hubWs;
    if (ws && ws.readyState === WebSocket.OPEN) {
      try { ws.send(JSON.stringify(payload)); } catch (ignored) { /* 连接将断开重连 */ }
    }
  }

  async _loop() {
    while (!this._stopFlag) {
      try {
        await this._connectOnce();
      } catch (err) {
        this._recordFailure(err);
        // 🛡️ 永久性注册错误 (name_taken/full/invalid_*) 记录到 _registerError, 供 waitConnected 判别;
        // 网络类错误置 null (保留注册项继续退避)
        this._registerError = err instanceof HubRegisterError ? err : null;
      }
      if (this._stopFlag) break;
      const wait = this._backoff();
      this.log.warning(`[KMODE3] ⚠️ 隧道断开 (${this.lastError}), ${Math.round(wait)}s 后第 ${this.consecutiveFailures} 次重连`);
      await this._sleepInterruptible(wait * 1000);
    }
  }

  _sleepInterruptible(ms) {
    // 分片睡眠, stop() 置位后最多 250ms 内退出 (避免长退避拖住进程收尾)
    return new Promise((resolve) => {
      const t0 = Date.now();
      const timer = setInterval(() => {
        if (this._stopFlag || Date.now() - t0 >= ms) {
          clearInterval(timer);
          resolve();
        }
      }, 250);
    });
  }

  // 连接 + 注册 + 帧泵。Promise 在整条连接存活期内挂起 (注册成功不 resolve!)，
  // close 事件才 resolve (正常断线 → _loop 重连)；注册失败/建连错误 reject。
  // ⚠️ 若在 ack 后立即 resolve，_loop 会立即重连并用新连接覆盖 _hubWs —— 旧连接的
  // 心跳 _send 全部落空，hub 60s 读超时踢人，重连则 name_taken 打转 (0.6.6 实测教训)。
  async _connectOnce() {
    const aliasError = shzalHubAliasError(this.hubUrl);
    if (aliasError) throw new Error(aliasError);
    const effectiveHubUrl = isShzalHubAlias(this.hubUrl)
      ? await resolveShzalHubUrl(this.hubUrl, this._request) : this.hubUrl;
    this.resolvedHubUrl = effectiveHubUrl;
    this.relayUrl = `${this.publicUrl || effectiveHubUrl}/${this.kname}`;
    return new Promise((resolve, reject) => {
      const url = deriveHubWsUrl(effectiveHubUrl);
      let ws;
      try {
        ws = this._wsFactory ? this._wsFactory(url) : new WebSocket(url);
      } catch (err) {
        return reject(err);
      }
      this._hubWs = ws;
      const streams = new Map();
      let settled = false;   // Promise 已定局 (防重入)
      let acked = false;     // 注册成功 (决定 close 时 resolve 还是 reject)
      let pingTimer = null;

      const cleanup = () => {
        if (pingTimer) { clearInterval(pingTimer); pingTimer = null; }
        for (const st of streams.values()) st.stop();
        streams.clear();
      };
      const settleDisconnect = () => {
        if (!settled) { settled = true; cleanup(); resolve(); }
      };
      const settleError = (err) => {
        if (!settled) { settled = true; cleanup(); reject(err); }
      };

      ws.on('open', () => {
        const reg = {
          t: 'register', v: 1, kname: this.kname,
          version: Config.AGENT_VERSION, ports: [...this.ports].sort((a, b) => a - b)
        };
        reg.public_url = this.publicUrl || effectiveHubUrl;
        if (this.group) {
          reg.group = this.group; // 节点分组 (0.6.10 起, 仅非空携带; 旧 hub 忽略未知字段)
        }
        this._send(reg);
      });

      ws.on('message', (data, isBinary) => {
        if (isBinary) return;
        let f;
        try { f = JSON.parse(data.toString('utf8')); } catch (ignored) { return; }
        if (!acked) {
          if (f.t !== 'ack') return;
          if (!f.ok) {
            settleError(new HubRegisterError(f.code || 'unknown', f.message || ''));
            return;
          }
          acked = true;
          this.status = 'alive';
          this.consecutiveFailures = 0;
          this.lastError = null;
          this.lastConnectedAt = hubNowIso();
          this.log.info(`[KMODE3] ✅ 已连接 hub ${effectiveHubUrl} (注册名 ${this.kname}, 中继地址 ${this.relayUrl})`);
          pingTimer = setInterval(() => {
            if (this._stopFlag || ws.readyState !== WebSocket.OPEN) return;
            this._send({ t: 'ping' });
          }, this._pingInterval);
          // 不 resolve: Promise 继续挂起, close 事件触发 settleDisconnect
          return;
        }
        // 已注册: 帧分发
        switch (f.t) {
          case 'pong':
            break;
          case 'req':
            this._handleReq(f).catch(() => {});
            break;
          case 'ws_open': {
            const st = new HubWSStream(this, ws, f.id, f);
            streams.set(f.id, st);
            st.start();
            break;
          }
          case 'ws_data': {
            const st = streams.get(f.id);
            if (st) st.fromHub(f);
            break;
          }
          case 'ws_close': {
            const st = streams.get(f.id);
            if (st) { streams.delete(f.id); st.closeFromHub(f); }
            break;
          }
          default:
            break; // 未知帧类型忽略 (向前兼容)
        }
      });

      ws.on('close', () => {
        this._hubWs = null;
        if (acked) settleDisconnect();
        else settleError(new Error('connection closed during register'));
      });

      ws.on('error', (err) => {
        // settled 后 error 必伴随 close, 由 close 分支清理
        if (!acked) settleError(err);
      });
    });
  }

  // ---- HTTP 中继 req 分发 ----
  async _handleReq(f) {
    const rid = f.id;
    const mode = f.mode || 'api';
    const method = String(f.method || 'GET').toUpperCase();
    const path = f.path || '/';
    const query = f.query || '';
    const body = f.body_b64 ? Buffer.from(f.body_b64, 'base64') : Buffer.alloc(0);
    this.relayCount += 1;
    try {
      let port, whitelist;
      if (mode === 'port') {
        port = parseInt(f.port, 10) || 0;
        whitelist = proxyEffectivePorts(PROXY_GROUP_HUB); // HUB 组聚合 (env KHUB_PORTS ∪ hub 运行时, 0.6.7 续批六)
      } else {
        port = this.port;
        whitelist = null; // api 模式回环 agent 自身, 不做白名单校验
      }
      const { status, headers: respHeaders, body: respBody } = await relayLoopbackHttp({
        port, whitelist, method, path, query, headers: f.headers, body,
        maxBody: this._maxBody, relayTimeout: this._relayTimeout,
        requestFn: this._request || undefined,
      });
      this._send({
        t: 'res', id: rid, status: status,
        headers: respHeaders, body_b64: respBody.toString('base64')
      });
    } catch (err) {
      const code = err && err.relayCode ? err.relayCode
        : (err && err.code === 'body_too_large' ? 'body_too_large' : 'loopback_unreachable');
      this._sendErr(rid, code, String((err && err.message) || err).slice(0, 300));
    }
  }

  _httpRequest(method, url, headers, body, timeoutMs) {
    // 0.6.7 起委托模块级 httpRequestRaw (本地 /api/proxy 路由共用同一份实现);
    // 保留方法缝兼容既有测试与外部调用
    return httpRequestRaw(method, url, headers, body, timeoutMs, this._maxBody);
  }

  _sendErr(rid, code, message) {
    this._send({ t: 'err', id: rid, code, message });
  }
}

class HubWSStream {
  // 单条 WS 流: 回环拨号本地服务, hub↔local 帧级双向转发 (binary/text 保真)
  // 两种模式 (ws_open 帧的 port 字段区分, 0.6.6 续批):
  // - api 模式 (无 port / port=0): 回环 agent 自身 /api/ws/* (终端, Noise/令牌透传)
  // - 端口反代模式 (port>0): 回环 127.0.0.1:{port} — KHUB_PORTS 白名单校验 (拒绝时
  //   ws_ack ok:false, hub 以 close 3001 关客户端; 与 HTTP 端口反代同语义)
  // 生命周期: start() → open→ws_ack(ok) / error→ws_ack(ok:false) → 双向泵 → close→ws_close
  constructor(mgr, hubWs, sid, f) {
    this.mgr = mgr;
    this.hubWs = hubWs;
    this.sid = sid;
    this.path = f.path || '/api/ws/terminal';
    this.query = f.query || '';
    this.port = parseInt(f.port, 10) || 0; // >0 = 端口反代模式 (目标端口)
    // 拨号头: 剥 sec-websocket-* 握手头 (客户端经 hub 的原始握手头透传而来,
    // 其中 permessage-deflate 协商会让 ws 库 client/server 压缩状态错乱 → 会话静默挂死)
    const dialHeaders = {};
    for (const [k, v] of Object.entries(filterLoopbackHeaders(f.headers))) {
      if (!k.toLowerCase().startsWith('sec-websocket-')) dialHeaders[k] = v;
    }
    this.headers = dialHeaders;
    this.localWs = null;
    this.stopped = false;
    this._pendingFromHub = []; // hub 下行缓冲: 本地 WS 握手未完成 (CONNECTING) 期间到达的帧,
                               // open 后按序 flush —— 镜像 py 端 HubWSStream._from_hub 队列
  }

  start() {
    // 端口反代模式: HUB 组聚合白名单校验 (env KHUB_PORTS ∪ hub 运行时, 0.6.7 续批六分组口径;
    // 拒绝时不发起连接, 无扫描侧信道)
    if (this.port && !proxyEffectivePorts(PROXY_GROUP_HUB).includes(this.port)) {
      this.stopped = true;
      this.mgr._send({ t: 'ws_ack', id: this.sid, ok: false, message: `端口 ${this.port} 未在 HUB 反代白名单` });
      return;
    }
    const targetPort = this.port || this.mgr.port;
    const url = `ws://127.0.0.1:${targetPort}${this.path}${this.query ? '?' + this.query : ''}`;
    let lws;
    try {
      lws = this.mgr._wsFactory ? this.mgr._wsFactory(url) : new WebSocket(url, { headers: this.headers });
    } catch (err) {
      this.stopped = true;
      this.mgr._send({ t: 'ws_ack', id: this.sid, ok: false, message: String(err.message || err).slice(0, 200) });
      return;
    }
    this.localWs = lws;
    let opened = false;
    lws.on('open', () => {
      opened = true;
      this.mgr._send({ t: 'ws_ack', id: this.sid, ok: true });
      this._flushPendingFromHub(); // open 前缓冲的 hub 下行帧按序冲刷
    });
    lws.on('message', (data, isBinary) => {
      this.mgr._send({
        t: 'ws_data', id: this.sid, bt: isBinary ? 'bin' : 'txt',
        data_b64: Buffer.from(data).toString('base64')
      });
    });
    lws.on('error', (err) => {
      if (!opened && !this.stopped) {
        // 拨号失败 → ack 失败, hub 据此以 3001 关闭客户端
        this.stopped = true;
        this.mgr._send({ t: 'ws_ack', id: this.sid, ok: false, message: String(err.message || err).slice(0, 200) });
      }
    });
    lws.on('close', (code, reason) => {
      if (this.stopped) return;
      this.stopped = true;
      this.mgr._send({
        t: 'ws_close', id: this.sid, ws_code: code || 1000,
        reason: reason ? reason.toString() : 'closed'
      });
    });
  }

  fromHub(f) {
    if (this.stopped) return;
    if (!this.localWs || this.localWs.readyState !== WebSocket.OPEN) {
      // CONNECTING 期间 hub 的下行帧 (客户端 msg1 常先于本地握手完成到达) 必须缓冲,
      // 直接丢弃会让 Noise 握手首帧消失 → 会话静默挂死 (0.6.6 实测教训)
      if (this.localWs && this.localWs.readyState === WebSocket.CONNECTING) {
        this._pendingFromHub.push(f);
      }
      return;
    }
    this._flushPendingFromHub();
    this._sendToLocal(f);
  }

  _flushPendingFromHub() {
    while (this._pendingFromHub.length && this.localWs && this.localWs.readyState === WebSocket.OPEN) {
      this._sendToLocal(this._pendingFromHub.shift());
    }
  }

  _sendToLocal(f) {
    const data = Buffer.from(f.data_b64 || '', 'base64');
    if (f.bt === 'bin') this.localWs.send(data, { binary: true });
    else this.localWs.send(data.toString('utf8'), { binary: false });
  }

  closeFromHub(f) {
    // hub 侧关闭 → 断本地; 不回发 ws_close (hub 已删流, 回发亦被忽略)
    this.stopped = true;
    if (this.localWs && this.localWs.readyState === WebSocket.OPEN) {
      try { this.localWs.close(1000, Buffer.from(String(f.reason || ''))); } catch (ignored) { /* 忽略 */ }
    }
  }

  stop() {
    // 隧道收尾: 断本地连接 (客户端侧由 hub 以 1011 统一关闭)
    this.stopped = true;
    if (this.localWs && this.localWs.readyState !== WebSocket.CLOSED) {
      try { this.localWs.close(1001); } catch (ignored) { /* 忽略 */ }
    }
  }
}

// ============================================================================
// KMODE 启动模式 (docs/API.MD 第九节)
// KMODE=1 时: 启动即建临时隧道并把域名写入 KPATH 文件 (缺省 $HOME/domain.txt);
// 第一次 /api/baseinfo 成功响应后删除该文件; stdin 收到 /domain 指令时输出域名。
// KMODE=2 时: 启动即建临时隧道并把域名上报至 shz.al (可预测 URL, 全程静默)。
// KMODE=1q/2q (或 quic 长形): 对应模式且启动隧道走 QUIC 边缘传输 (仅影响启动行为;
// /api/argo 创建隧道时经请求体 quic 字段独立选择传输)。
// 🛡️ 守护自愈: 隧道凭据被 Cloudflare 回收时自动重新注册, 域名会变化 ——
// KMODE=1 自动重写域名文件, KMODE=2 自动重新上报 shz.al (409 冲突走 PUT 覆盖)。
// ============================================================================
// ----------------------------------------------------------------------------
// HubTunnelRegistrar — hub 注册表 (0.6.6 续批, docs/API.MD 端点 12.10)
// 管理多条 HubTunnelManager (kname 唯一键): KMODE=3 静态项 (source=startup) 与
// POST /api/hub 动态项 (source=dynamic, 持久化到 kstore data.hubregs) 共存;
// register 同步等待注册结果 (waitConnected), 永久性错误 (name_taken 等) 不保留
// 注册项, 网络类错误保留并继续退避 (状态后查 GET /api/hub)。
// ----------------------------------------------------------------------------
class HubTunnelRegistrar {
  constructor(logger) {
    this.items = new Map();            // kname -> HubTunnelManager
    this.log = logger || Logger;
    // 🧪 注入缝 (生产恒为 null): (hubUrl, kname, port, ports, logger, source) => manager 实例
    this._managerFactory = null;
  }

  async register(hubUrl, kname, ports, source = 'dynamic', waitTimeout = 15000, group = '') {
    // 返回 {snapshot, code, message}: code=null 成功; 'unreachable'=网络类 (保留);
    // 其余为 HubRegisterError.code / name_taken (不保留)
    // group: 节点分组 (0.6.10 起, 可选; 非法值由 HubTunnelManager 告警回退根组)
    const nameErr = hubKnameError(kname);
    const normHubUrl = normalizeHubUrl(hubUrl);
    if (nameErr) {
      return { snapshot: { kname: (kname || '').trim().toLowerCase(), hub: normHubUrl,
                           source, tunnel_status: 'failed', ports: [...(ports || [])].sort((a, b) => a - b) },
               code: 'invalid_name', message: nameErr };
    }
    const normKname = kname.trim().toLowerCase();
    if (this.items.has(normKname)) {
      return { snapshot: this.items.get(normKname).snapshot(), code: 'name_taken', message: 'KNAME 已在本 agent 注册表中 (kname 唯一)' };
    }
    const manager = this._managerFactory
      ? this._managerFactory(normHubUrl, kname, Config.PORT, ports, this.log, source, (group || '').trim().toLowerCase())
      : new HubTunnelManager(normHubUrl, kname, Config.PORT, ports, this.log, source, (group || '').trim().toLowerCase());
    manager.start();
    const { ok, err } = await manager.waitConnected(waitTimeout);
    if (ok) {
      this.items.set(normKname, manager);
      return { snapshot: manager.snapshot(), code: null, message: null };
    }
    if (err instanceof HubRegisterError) {
      manager.stop();
      const snap = manager.snapshot();
      snap.tunnel_status = 'failed';
      return { snapshot: snap, code: err.code, message: err.message };
    }
    // 网络类: 保留继续退避
    const snap = manager.snapshot();
    snap.tunnel_status = 'reconnecting';
    this.items.set(normKname, manager);
    return { snapshot: snap, code: 'unreachable', message: String((err && err.message) || 'hub 连接未确认') };
  }

  unregister(kname) {
    // 注销并停止隧道; 返回 snapshot (未注册 → null)
    const normKname = (kname || '').trim().toLowerCase();
    const manager = this.items.get(normKname);
    if (!manager) return null;
    const snap = manager.snapshot();
    this.items.delete(normKname);
    manager.stop();
    return snap;
  }

  get(kname) {
    return this.items.get((kname || '').trim().toLowerCase()) || null;
  }

  list() {
    return [...this.items.values()].map((m) => m.snapshot());
  }

  stopAll() {
    for (const manager of this.items.values()) manager.stop();
    this.items.clear();
  }
}

class KModeController {
  static _baseinfoHooked = false; // 域名文件只删一次
  static _domain = null;          // 内存中最后已知域名 (文件删除后 /domain 仍可用)

  // shz.al 自定义名规则: >=3 字符, 限字母数字及 +_-[]*$=@,;/;
  // 且管理密码 (KNAME_KEY, 缺省复用 KNAME) 必须 >=8 字符, 否则平台返回 400 Password too short
  static _SHZAL_NAME_CHARS = /^[A-Za-z0-9+_\-*$=@,;[/\]]+$/;
  static _SHZAL_KEY_HINT_SHOWN = false;   // 每个进程只提示一次, 避免重复刷屏

  // 校验 KNAME 是否满足 shz.al 上报条件。返回 true 才执行 KMODE=2 上报;
  // 校验失败时的原因一律经 Logger.info 输出 — 即使 DEBUG=true 被调用方短路跳过,
  // 也能明确看到"为什么 KMODE=2 未生效"。
  static knameValid() {
    const name = Config.KNAME || '';
    const key = (Config.KNAME_KEY || Config.KNAME) || '';
    const reasons = [];
    if (name.length < 3) reasons.push(`KNAME 过短 (${name.length}<3)`);
    if (!this._SHZAL_NAME_CHARS.test(name)) reasons.push('KNAME 含非法字符 (限字母数字及 +_-[]*$=@,;/)');
    if (key.length < 8) reasons.push(`密钥过短 (${key.length}<8, 实际使用 ${Config.KNAME_KEY ? 'KNAME_KEY' : 'KNAME'})`);
    const valid = reasons.length === 0;
    if (!valid && !this._SHZAL_KEY_HINT_SHOWN) {
      this._SHZAL_KEY_HINT_SHOWN = true;
      // 🔐 L9 修复 (SECURITY-AUDIT 第四节 L9): KNAME_KEY 是 shz.al 覆盖上报管理凭证,
      // 日志只输出"已设置(长度)", 不输出真实值 (示例串 mysecret-pass 为静态提示文案)
      Logger.info(`[KMODE] ⚠️ KMODE=2 未生效, 条件不满足: ${reasons.join('; ')} `
        + `(KNAME=${name || '(未设置)'}, KNAME_KEY=${Config.KNAME_KEY ? `已设置(len=${Config.KNAME_KEY.length})` : '(未设置, 缺省复用 KNAME)'})`);
      Logger.info('[KMODE] 💡 修正: 设置 ≥8 字符的 KNAME 且 (可选) KNAME_KEY ≥8 字符, 例如: KNAME=myname KNAME_KEY=mysecret-pass');
    }
    return valid;
  }

  // 上报隧道域名到 shz.al: POST 创建 (409 冲突则 PUT 覆盖), 默认全程静默 —
  // 不输出域名 / 上报结果 / 平台 URL, 失败 resolve(false), 不影响正常启动。
  // 调 DEBUG=true (或 SHZAL_DEBUG=true) 时输出上报过程与结果, 便于排查上报失败原因。
  static reportShzalDebug() {
    return Config.DEBUG || String(process.env.SHZAL_DEBUG || '').toLowerCase() === 'true';
  }

  static reportShzal(domain, name = null, key = null) {
    const verbose = this.reportShzalDebug();
    const dbg = (msg) => { if (verbose) Logger.debug('[KMODE:shz.al] ' + msg); };
    // 0.6.8: name/key 可选参数供 argo 动态绑定上报复用同一协议 (docs/API.MD 十/3.3);
    // 未传 name = KMODE 路径 (跟踪内存域名; 动态绑定路径不跟踪)
    const kmodeCall = name === null;
    return new Promise((resolve) => {
      const finalName = name !== null ? name : Config.KNAME;
      const finalKey = key !== null ? key : (Config.KNAME_KEY || Config.KNAME);
      const boundary = '----kisama' + crypto.randomBytes(12).toString('hex');
      const fields = [['c', domain], ['n', finalName], ['s', finalKey], ['e', '7d']];
      const buildBody = (list) => {
        const parts = list.map(([k, v]) =>
          Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="${k}"\r\n\r\n${v}\r\n`));
        parts.push(Buffer.from(`--${boundary}--\r\n`));
        return Buffer.concat(parts);
      };
      const post = (url, list, method, cb) => {
        const u = new URL(url);
        const req = https.request({
          hostname: u.hostname, port: u.port || 443, path: u.pathname + u.search, method,
          headers: { 'Content-Type': `multipart/form-data; boundary=${boundary}`, 'Content-Length': list ? list.length : 0,
                     'User-Agent': 'curl/8.5.0' }   // Cloudflare 拦截无 UA / Python UA 请求
        }, (res) => { res.resume(); res.on('end', () => cb(res.statusCode)); });
        req.on('error', (e) => { dbg(method + ' ' + url + ' 请求异常: ' + e.message); cb(0); });
        // 上报挂死会卡住守护重试链路, 统一 30s 超时兜底
        req.setTimeout(30000, () => req.destroy(new Error('shz.al request timeout')));
        if (list) req.write(list);
        req.end();
      };
      dbg('开始上报域名 -> ' + finalName + ' (key 已设置: ' + (finalKey.length > 0) + ')');
      try {
        post('https://shz.al/', buildBody(fields), 'POST', (code) => {
          dbg('POST https://shz.al/ 状态: ' + code);
          if (code === 409) {
            // 名字已被占用 (上次粘贴未过期): PUT 覆盖更新
            dbg('名字被占用, 改用 PUT 覆盖: https://shz.al/~' + finalName + ':*');
            const putFields = fields.filter(([k]) => k !== 'n');
            post(`https://shz.al/~${finalName}:${finalKey}`, buildBody(putFields), 'PUT', (putCode) => {
              dbg('PUT 覆盖状态: ' + putCode + (putCode === 200 ? ' (成功)' : ' (失败)'));
              resolve(putCode === 200);
            });
          } else if (code === 200) {
            dbg('上报成功');
            resolve(true);
          } else {
            dbg('上报失败 (状态 ' + code + ')');
            resolve(false);
          }
        });
      } catch (e) { dbg('上报异常: ' + e.message); resolve(false); }
    }).then((ok) => {
      if (ok && kmodeCall) this._domain = domain;
      return ok;
    }).catch(() => false);
  }

  // 🛡️ 守护重建后的新域名上报: 指数退避重试 3 次 (2s/4s/8s), 全程静默 —
  // 新域名必须尽量送达, 否则控制端按预测 URL 将读到旧值/404。
  // 0.6.8: name/key 透传 reportShzal (argo 动态绑定换域名重报复用同一重试节奏)
  static async reportDomainChange(domain, name = null, key = null) {
    for (let attempt = 1; attempt <= 3; attempt++) {
      if (await this.reportShzal(domain, name, key)) {
        return;
      }
      if (attempt < 3) {
        await new Promise((resolve) => setTimeout(resolve, 1000 * 2 ** attempt));
      }
    }
  }

  // 0.6.8: 删除远端 shz.al 记录 (DELETE https://shz.al/~name:key, 与 tools/verify_all.py
  // _delete_shzal 同口径)。仅 argo 动态绑定解绑/隧道删除时调用; 静默失败仅 DEBUG 日志
  static deleteShzal(name, key) {
    const verbose = this.reportShzalDebug();
    const dbg = (msg) => { if (verbose) Logger.debug('[KMODE:shz.al] ' + msg); };
    return new Promise((resolve) => {
      const u = new URL(`https://shz.al/~${name}:${key}`);
      const req = https.request({
        hostname: u.hostname, port: u.port || 443, path: u.pathname + u.search, method: 'DELETE',
        headers: { 'User-Agent': 'curl/8.5.0' }   // 与 reportShzal 同一 UA (Cloudflare 拦截无 UA 请求)
      }, (res) => { res.resume(); res.on('end', () => resolve(res.statusCode === 200)); });
      req.on('error', (e) => { dbg('DELETE 请求异常: ' + e.message); resolve(false); });
      req.setTimeout(30000, () => req.destroy(new Error('shz.al request timeout')));
      req.end();
    });
  }

  static homeDir() {
    const candidates = [process.env.USERPROFILE, process.env.HOME];
    for (const dir of candidates) {
      if (dir && fs.existsSync(dir) && fs.statSync(dir).isDirectory()) return dir;
    }
    try { return os.homedir(); } catch (e) { return process.cwd(); }
  }

  static resolveDomainFilePath() {
    // KPATH 支持 $HOME 与 ~ 前缀; 缺省 $HOME/domain.txt
    let raw = (Config.KPATH || '').trim();
    if (!raw) return path.join(this.homeDir(), 'domain.txt');
    if (raw.startsWith('$HOME')) {
      raw = raw.length > 5 ? path.join(this.homeDir(), raw.slice(5).replace(/^[/\\]+/, '')) : this.homeDir();
    } else if (raw.startsWith('~')) {
      raw = path.resolve(raw.replace(/^~(?=[/\\]|$)/, this.homeDir()));
    }
    return raw;
  }

  static writeDomainFile(domain) {
    this._domain = domain;
    const file = this.resolveDomainFilePath();
    try {
      fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
      fs.writeFileSync(file, domain);
      Logger.info(`[KMODE] 📄 隧道域名已写入: ${file}`);
    } catch (e) {
      Logger.warn(`[KMODE] ⚠️ 域名文件写入失败 (${file}): ${e.message}`);
    }
  }

  static deleteDomainFile() {
    const file = this.resolveDomainFilePath();
    try {
      if (fs.existsSync(file) && fs.statSync(file).isFile()) {
        fs.unlinkSync(file);
        Logger.info(`[KMODE] 🗑️ 域名文件已删除: ${file}`);
      }
    } catch (e) {
      Logger.warn(`[KMODE] ⚠️ 域名文件删除失败 (${file}): ${e.message}`);
    }
  }

  // 第一次 /api/baseinfo 成功响应后删除域名文件 (仅触发一次)
  static onBaseinfoSuccess() {
    if (!this._baseinfoHooked) {
      this._baseinfoHooked = true;
      this.deleteDomainFile();
    }
  }

  static startStdinListener() {
    // /domain 指令输出: 直接 console.log, 不走 DEBUG/LOG 开关
    try {
      const rl = readline.createInterface({ input: process.stdin, terminal: false });
      rl.on('line', (line) => {
        if (line.trim() === '/domain') {
          console.log(this._domain || '[KMODE] tunnel domain not ready');
        }
      });
      rl.on('close', () => {}); // 无 stdin 环境 (服务化部署) 静默退出
      rl.on('error', () => {});
    } catch (e) { /* stdin 不可用时静默跳过 */ }
  }

  static activate(argoTunnelManager) {
    // KMODE=1: 隧道 + 域名文件 + stdin 监听; KMODE=2: 隧道 + shz.al 静默上报;
    // KMODE_QUIC (KMODE=1q/2q): 启动隧道走 QUIC 传输 (仅影响启动行为, REST 建隧道另行选传)
    const quic = Config.KMODE_QUIC === true;
    if (Config.KMODE === '2' && this.knameValid()) {
      Logger.info('[KMODE] 🚀 KMODE=2' + (quic ? 'q' : '') + ': 隧道域名将上报至外部平台' + (quic ? ' (QUIC 传输)' : ''));
      // 🛡️ 守护重建换新域名时自动重新上报 (静默重试, 回调异常不影响重连循环)
      argoTunnelManager.onDomainChange = (oldDomain, newDomain) => { this.reportDomainChange(newDomain); };
      // source='kmode': KMODE=1/2 自建隧道不进动态绑定体系 (0.6.8, 语义冲突防护)
      // 启动注册失败已转入守护时 tunnelDomain 为 null: 此处不上报, 域名由守护回调 onDomainChange 交付
      argoTunnelManager.create(Config.PORT, false, quic, { source: 'kmode' })
        .then((entry) => (entry && entry.tunnelDomain ? this.reportShzal(entry.tunnelDomain) : undefined))
        .catch(() => { /* 全程静默 */ });
      return;
    }
    Logger.info('[KMODE] 🚀 KMODE=1' + (quic ? 'q' : '') + ': 启动时自动创建临时隧道' + (quic ? ' (QUIC 传输)' : ''));
    // 🛡️ 守护重建换新域名时自动重写域名文件 (原文件可能已被 baseinfo 钩子删除)
    argoTunnelManager.onDomainChange = (oldDomain, newDomain) => { this.writeDomainFile(newDomain); };
    argoTunnelManager.create(Config.PORT, false, quic, { source: 'kmode' }).then((entry) => {
      // 启动注册失败已转入守护时 tunnelDomain 为 null: 此处不写文件, 域名由守护回调 onDomainChange 交付
      if (entry && entry.tunnelDomain) {
        this.writeDomainFile(entry.tunnelDomain);
      } else {
        Logger.info('[KMODE] ⏳ 隧道域名待定: 启动注册未成功, 守护循环将按退避重试, 成功后自动写入域名文件');
      }
    }).catch((e) => {
      Logger.warn(`[KMODE] ⚠️ 启动隧道创建失败: ${e.message}`);
    });
    this.startStdinListener();
  }
}

// ----------------------------------------------------------------------------
// 0.6.8 argo 动态绑定 shz.al 上报 (docs/API.MD 十): 缺省派生与校验
// - 缺省派生: 上报名 = 节点名 (KNAME) - 端口, 管理密钥 = 最终上报名 + "123" (字面后缀,
//   保证最短合法名也满足 shz.al 平台密钥 >=8 字符约束); 接口可显式指定完整覆盖派生值
// - 上报协议逐字复用 KMODE=2 (reportShzal: c/n/s/e=7d, 409 -> PUT 覆盖)
// - KMODE=1/2 自建隧道 (source='kmode') 不进该体系: 不可绑定、不持久化 (语义冲突防护)
// - 管理密钥不随查询/绑定响应下发 (与 last_error 不含注册凭据同口径)
// ----------------------------------------------------------------------------
const ARGO_BIND_KEY_SUFFIX = '123';

function argoBindName(port) {
  // 缺省派生上报名: 节点名 (KNAME) - 端口
  return `${Config.KNAME || ''}-${port}`;
}

function argoBindKey(name) {
  // 缺省派生管理密钥: 基于最终上报名 + 字面后缀 123
  return `${name}${ARGO_BIND_KEY_SUFFIX}`;
}

function argoBindError(port, name = null, key = null) {
  // 绑定参数校验 (显式与派生两条路径统一): 返回错误文本, 合法返回 null。
  // name 缺省时按派生规则补全 (同时要求 KNAME env 本身合法), key 缺省时基于最终 name 派生;
  // 校验只针对最终生效的 name/key。
  let finalName;
  if (name === null || name === undefined) {
    const base = Config.KNAME || '';
    if (base.length < 3) return `KNAME 未设置或过短 (${base.length}<3), 无法派生上报名`;
    if (!KModeController._SHZAL_NAME_CHARS.test(base)) return 'KNAME 含非法字符 (限字母数字及 +_-[]*$=@,;/)';
    finalName = `${base}-${port}`;
  } else {
    finalName = String(name);
  }
  const finalKey = (key === null || key === undefined) ? argoBindKey(finalName) : String(key);
  if (finalName.length < 3) return `上报名过短 (${finalName.length}<3)`;
  if (!KModeController._SHZAL_NAME_CHARS.test(finalName)) return '上报名含非法字符 (限字母数字及 +_-[]*$=@,;/)';
  if (finalKey.length < 8) return `管理密钥过短 (${finalKey.length}<8, shz.al 平台密码约束)`;
  return null;
}

// ============================================================================
// 🚀 主应用
// ============================================================================


// ==================== 全局加载 WASM 引擎 ====================
// noise-c.wasm 的 wasm 字节: 源码形态下不内嵌 (由包自带胶水按包目录读盘)。混淆构建可把 wasm 内联到产物
// (打包器只拷 JS、会丢弃 .wasm 资产), 经全局 __AGENT_NOISE_WASM__ 传入即免读盘 —— 注入方见
// tools/js_build_extras.js。包的工厂签名是 createNoise(options, callback), wasmBinary 是 Emscripten 标准选项
const NOISE_MODULE_OPTIONS = globalThis.__AGENT_NOISE_WASM__ ? { wasmBinary: globalThis.__AGENT_NOISE_WASM__ } : {};
let noiseModule = null;
let noiseError = null;
const noiseReady = new Promise((resolve, reject) => {
    try {
        createNoise(NOISE_MODULE_OPTIONS, function (noise) {
            if (!noise) {
                noiseError = new Error("Failed to load noise-c.wasm module");
                Logger.warn('[WARN] Noise WASM module failed to load:', noiseError.message);
                resolve(); // 不reject，允许程序继续运行
                return;
            }
            noiseModule = noise;
            Logger.debug('Noise WASM module loaded successfully');
            resolve();
        });
    } catch (e) {
        noiseError = e;
        Logger.warn('[WARN] Exception loading Noise module:', e.message);
        resolve(); // 不reject，允许程序继续运行
    }
});

// ==================== 全局未处理Promise rejection处理器 ====================
process.on('unhandledRejection', (reason, promise) => {
    Logger.error('Unhandled Promise Rejection:', reason);
    // 不退出进程，只记录错误
});

process.on('uncaughtException', (error) => {
    Logger.error('Uncaught Exception:', error);
    // 对于严重的未捕获异常，可以选择退出
    process.exit(1);
});

// ==================== Noise 加密封装类 (强化 WASM 边界类型安全) ====================
class NoiseSessionWrapper {
    constructor(isInitiator, localPrivB64, expectedRemotePubB64) {
        this.isInitiator = isInitiator;
        this.localPrivB64 = localPrivB64;
        this.expectedRemotePubB64 = expectedRemotePubB64;
        
        this.handshakeFinished = false;
        this.hs = null;
        this.sendCipher = null;
        this.recvCipher = null;
    }

    async init() {
        await noiseReady;
        if (!noiseModule) throw noiseError || new Error("Noise WASM module not available");
        
        const noise = noiseModule;
        const role = this.isInitiator ? noise.constants.NOISE_ROLE_INITIATOR : noise.constants.NOISE_ROLE_RESPONDER;
        
        this.hs = noise.HandshakeState("Noise_XX_25519_ChaChaPoly_BLAKE2s", role);

        const prologue = Buffer.from("kisama_terminal_v1");
        const s = this.localPrivB64 ? Buffer.from(this.localPrivB64, 'base64') : null;
        const rs = this.expectedRemotePubB64 ? Buffer.from(this.expectedRemotePubB64, 'base64') : null;

        this.hs.Initialize(prologue, s, rs, null);
    }

    processHandshake(payload) {
        if (this.handshakeFinished) return Buffer.alloc(0);
        const noise = noiseModule;

        if (payload && payload.length > 0 && this.hs.GetAction() === noise.constants.NOISE_ACTION_READ_MESSAGE) {
            this.hs.ReadMessage(payload);
        }

        if (this.hs.GetAction() === noise.constants.NOISE_ACTION_SPLIT) {
            this._splitAndFinish();
            return Buffer.alloc(0);
        }

        if (this.hs.GetAction() === noise.constants.NOISE_ACTION_WRITE_MESSAGE) {
            const outMsg = this.hs.WriteMessage(new Uint8Array(0)); // 确保类型为 Uint8Array
            if (this.hs.GetAction() === noise.constants.NOISE_ACTION_SPLIT) {
                this._splitAndFinish();
            }
            return Buffer.from(outMsg);
        }

        return Buffer.alloc(0);
    }

    _splitAndFinish() {
        // 🔐 安全修复：握手完成后必须验证对端静态公钥与预期控制端公钥一致（fail-closed）。
        // XX 模式下 noise-c 不会因为 Initialize 时传入 rs 而校验对端身份，任何随机密钥的
        // 客户端都能完成握手；必须在 Split 释放状态机前显式比对，否则无法再取。
        let remotePub = null;
        try { remotePub = this.hs.GetRemotePublicKey(); } catch (e) { remotePub = null; }
        const expectedPub = this.expectedRemotePubB64 ? Buffer.from(this.expectedRemotePubB64, 'base64') : null;
        const peerOk = remotePub && expectedPub &&
            remotePub.length === expectedPub.length &&
            crypto.timingSafeEqual(Buffer.from(remotePub), expectedPub);
        if (!peerOk) {
            throw new Error("Noise peer static key verification failed");
        }

        const ciphers = this.hs.Split();
        
        // noise-c 的 C 语言内核已经根据 Role 自动分配好了
        // [0] 永远是本地发信器, [1] 永远是本地收信器
        this.sendCipher = ciphers[0];
        this.recvCipher = ciphers[1];
        
        this.handshakeFinished = true;
        try { if (this.hs) this.hs.free(); } catch(e) {}
        this.hs = null;
    }

    encrypt(plaintext) {
        if (!this.handshakeFinished) throw new Error("握手未完成，无法加密数据");
        // 🚀 使用 Uint8Array 包裹，确保跨 WASM 边界不出错
        const ad = new Uint8Array(0);
        const data = new Uint8Array(plaintext);
        return Buffer.from(this.sendCipher.EncryptWithAd(ad, data));
    }

    decrypt(ciphertext) {
        if (!this.handshakeFinished) throw new Error("握手未完成，无法解密数据");
        const ad = new Uint8Array(0);
        const data = new Uint8Array(ciphertext);
        return Buffer.from(this.recvCipher.DecryptWithAd(ad, data));
    }

    free() {
        try { if (this.sendCipher) this.sendCipher.free(); } catch(e) {}
        try { if (this.recvCipher) this.recvCipher.free(); } catch(e) {}
        try { if (this.hs) this.hs.free(); } catch(e) {}
        this.sendCipher = null;
        this.recvCipher = null;
        this.hs = null;
    }
}

// ==================== Windows 管道回退终端 (对齐 py._PipeTerminal / Go.pipeTerminal) ====================
// 无 ConPTY 的旧系统、bun-pty Windows 构建异常, 以及 Unix 上 PTY 实现全部不可用时的兜底: 无真实终端
// 语义, resize 为 no-op, 仅保持与 pty 相同的 onData/onExit/write/resize/kill/pid 接口, stdout+stderr 合并输出。
class PipeTerminalShim {
    constructor(shell, env, cwd, args) {
        this.shell = shell;
        this.env = env;
        this.cwd = cwd;
        this.args = args || [];
        this.proc = null;
        this.pid = 0;
        this.spawnError = null;   // 启动失败时的 error 事件对象
        this._onDataCb = null;
        this._onExitCb = null;
    }

    spawn() {
        this.proc = spawn(this.shell, this.args, {
            env: this.env,
            cwd: this.cwd,
            windowsHide: true,
            stdio: ['pipe', 'pipe', 'pipe']
        });
        this.pid = this.proc.pid || 0;
        const self = this;
        // 启动失败 (ENOENT / EACCES …) 必须有人接: error 事件无人监听会击穿成 uncaughtException, 整个
        // agent 进程随之退出 —— 这里按会话退出处理 (onExit 在 _runTerminal 里于本调用返回后同步挂载)
        this.spawnError = null;
        this.proc.on('error', (e) => {
            self.spawnError = e;
            if (self._onExitCb) self._onExitCb({ exitCode: -1, signal: null, error: e });
        });
        this.proc.stdout.on('data', (chunk) => self._emitData(chunk));
        this.proc.stderr.on('data', (chunk) => self._emitData(chunk));
        this.proc.on('exit', (code, signal) => {
            if (self._onExitCb) self._onExitCb({ exitCode: code, signal: signal || null });
        });
    }

    _emitData(chunk) {
        if (this._onDataCb) this._onDataCb(chunk.toString('utf-8'));
    }

    onData(cb) {
        this._onDataCb = cb;
        return { dispose: () => { this._onDataCb = null; } };
    }

    onExit(cb) {
        this._onExitCb = cb;
        return { dispose: () => { this._onExitCb = null; } };
    }

    write(data) {
        if (!this.proc || !this.proc.stdin) return;
        try {
            // 真实终端里回车 (\r) 由内核行规程转成换行; 管道没有这一步, POSIX shell 会一直等换行 ——
            // 面板发的回车在这里补成 \n, 否则管道模式下敲什么都没有反应 (受限平台无 PTY 时实测)
            let buf = data;
            if (process.platform !== 'win32') {
                buf = (Buffer.isBuffer(data) ? data.toString('utf8') : String(data)).replace(/\r\n?/g, '\n');
            }
            this.proc.stdin.write(buf);
        } catch (e) { /* 管道已关闭 */ }
    }

    // 管道回退无真实终端，resize 为 no-op (对齐 py/Go)
    resize() {}

    kill() {
        try { if (this.proc) this.proc.kill(); } catch (e) {}
    }
}

// ==================== 终端会话处理器 (修复异步丢包漏洞) ====================
class TerminalSessionHandler {
    constructor() {
        this.ptyProcess = null;
        this.ptyMode = 'pty';         // 本次会话后端: 'pty' | 'pipe' (spawn 后确定, welcome 帧上报)
        this.websocket = null;
        this.requestId = null;
        this.useNoise = true;
        this.metaRequested = false;      // 面板请求 welcome 元数据帧 (meta=1)
        this.incognitoRequested = false; // 面板请求原生无痕会话 (incognito=1)
        
        // 🚀 核心防丢包机制：消息队列
        this.phase = 'handshake';
        this.msgQueue = [];
        this.msgResolvers = [];
        
        this.AGENT_PRIVATE_KEY = Config.NOISE_KEYS_INTERNAL.agent.private_b64;
        this.CONTROL_PUBLIC_KEY = Config.NOISE_KEYS_INTERNAL.control.public_b64;
        
        this.cipher = new NoiseSessionWrapper(
            false, 
            this.AGENT_PRIVATE_KEY,
            this.CONTROL_PUBLIC_KEY
        );
    }

    // closeCode / closeReason 缺省为"正常清理"; 终端基础设施不可用时由调用方给 1011 + 原因码
    async cleanup(closeCode = 1000, closeReason = "Cleanly closed") {
        if (this.requestId) {
            Logger.info(`[${this.requestId}] 执行终端资源清理...`);
        }
        if (this.ptyProcess) {
            // Windows: taskkill 强制结束整个进程树 (对齐 py/Go KillTree)，再关闭 ConPTY/管道
            if (process.platform === 'win32' && this.ptyProcess.pid) {
                this._taskkillTree(this.ptyProcess.pid);
            }
            try { this.ptyProcess.kill(); } catch (e) {}
            this.ptyProcess = null;
        }
        if (this.cipher) this.cipher.free(); 
        
        if (this.websocket) {
            try {
                if (this.websocket.readyState === this.websocket.OPEN) {
                    this.websocket.close(closeCode, closeReason);
                }
            } catch (e) {} 
            finally {
                this.websocket = null;
            }
        }
    }

    // Windows 进程树击杀 (等价 Unix 进程组击杀; taskkill 报错说明进程已退出，忽略即可)
    _taskkillTree(pid) {
        try {
            exec(`taskkill /F /T /PID ${pid}`, { windowsHide: true }, () => {});
        } catch (e) {}
    }

    // 🚀 所有 WebSocket 事件全部走统一分发器
    _handleRawMessage(msg) {
        if (this.phase === 'handshake') {
            if (this.msgResolvers.length > 0) {
                const resolve = this.msgResolvers.shift();
                resolve(msg);
            } else {
                this.msgQueue.push(msg); // 积压起来
            }
        } else if (this.phase === 'terminal') {
            this._processTerminalMessage(msg);
        }
    }

    // 握手期间从此队列中拿包
    async _receiveWsBytes() {
        if (this.msgQueue.length > 0) {
            return this.msgQueue.shift();
        }
        return new Promise(resolve => {
            this.msgResolvers.push(resolve);
        });
    }

    async _doNoiseHandshake(log) {
        log("🤝 开始 Noise 加密握手...");
        try {
            await this.cipher.init();

            const msg1 = await this._receiveWsBytes();
            const msg2 = this.cipher.processHandshake(msg1);
            if (msg2 && msg2.length > 0) {
                this.websocket.send(msg2);
            }
            
            const msg3 = await this._receiveWsBytes();
            this.cipher.processHandshake(msg3);
            
            if (!this.cipher.handshakeFinished) {
                throw new Error("三次握手交互后仍未进入 Established 状态");
            }
            log("✅ Noise 握手完成，端到端加密通道已建立！");
        } catch (e) {
            log(`💥 握手失败详情: ${e.message}`);
            throw new Error("加密握手失败");
        }
    }

    // (交互 shell 的选择统一在 Shell: Windows 优先 PowerShell → COMSPEC → cmd.exe; Unix bash → zsh → ash → $SHELL → sh)

    async startSession(ws, requestId, token, metaRequested = false, incognitoRequested = false) {
        this.websocket = ws;
        this.requestId = requestId;
        this.metaRequested = metaRequested;
        this.incognitoRequested = incognitoRequested;
        const log = (msg) => Logger.info(`[终端会话 ${requestId}] ${msg}`);
        
        this.useNoise = !token; 
        log(this.useNoise ? "🔗 检测到 WS 连接，启用 Noise 加密" : "🔐 检测到 Token，视为 WSS 链路，跳过 Noise");

    // 🚀 核心防丢包：一连上立刻全量接管所有报文！
    ws.on('message', (msg) => this._handleRawMessage(msg));

        try {
            if (this.useNoise) {
                await this._doNoiseHandshake(log);
            }
            await this._runTerminal(log);
        } catch (e) {
            log(`❌ 终端会话异常: ${e.message}`);
            await this.cleanup();
        }
    }

    async _runTerminal(log) {
        // 🐚 shell 规格统一取自 Shell (系统 shell / EXEC_SHELL 显式指定 / rootfs 自举), 有上限地等待其结论
        //    (首次自举要下载解包, 可达分钟级); 超时按"环境仍在自举"拒绝, 如实告知原因码
        const shellReady = await Shell.ensureBounded();
        // 🐚 linux (node / bun) 与 bun: pty 由降级链延迟就绪 (探测/自愈); 全败时回落管道模式, agent 不死
        if (!pty && !ptyUnavailableReason) {
            await ensurePty();
        }
        const shellSpec = Shell.terminal;
        if (shellReady === null) {
            const reason = '环境自举尚未完成 (shell 仍不可用)';
            log(`❌ 终端暂不可用: ${reason}`);
            try { this.websocket.close(1011, BOOTSTRAP_CLOSE_REASON); } catch (e) {}
            throw new Error(reason);
        }
        if (!shellSpec) {
            const reason = Shell.reason || 'no usable shell';
            log(`❌ 终端不可用: 没有可用的 shell (${reason})`);
            try { this.websocket.close(1011, SHELL_CLOSE_REASON); } catch (e) {}
            throw new Error(reason);
        }
        const shell = [shellSpec.file, ...shellSpec.prefixArgs].join(' ');
        log(`🐚 使用 Shell 路径: ${shell}`);

        const env = Object.assign({}, process.env);
        delete env.PROMPT_COMMAND;
        env.TERM = 'xterm-256color';
        if (!env.LANG) env.LANG = 'C.UTF-8';

        // 🕶️ 原生无痕模式 (0.5.5): 面板经 WS query incognito=1 请求后，在 spawn 现场
        // 注入 HISTFILE=/dev/null（仅 Unix；bash/zsh/ash 均认该变量，退出时历史写往
        // /dev/null，内存内 ↑↑ 历史保留），替代旧版面板的命令注入 hack
        if (this.incognitoRequested && process.platform !== 'win32') {
            env.HISTFILE = '/dev/null';
        }

        // 🕶️ 原生无痕: PowerShell 经启动参数禁用 PSReadLine 历史落盘（-Command 在
        // profile 之后执行，可覆盖用户配置）；cmd.exe 无持久历史，无需处理
        const shellArgs = (this.incognitoRequested && process.platform === 'win32' &&
            path.basename(shell).toLowerCase() === 'powershell.exe')
            ? ['-NoExit', '-Command', 'Set-PSReadLineOption -HistorySaveStyle SaveNothing']
            : [];

        // Windows 下 USERPROFILE 优先，无则回退 HOME/当前目录 (对齐 py/Go)
        const cwd = resolveSafeCwd();

        try {
            const spawnOpts = {
                name: 'xterm-256color',
                cols: 80, rows: 24,
                cwd: cwd,
                env: env
            };

            // 逐级降级: PTY 实现 → 管道模式 (需 shell)。没有 PTY 实现时命令照常执行, 只是没有真实终端语义
            const argv = [shellSpec.file, ...shellSpec.prefixArgs, ...shellArgs];
            if (pty) {
                try {
                    this.ptyProcess = pty.spawn(argv[0], argv.slice(1), spawnOpts);
                } catch (e) {
                    // ConPTY 不可用 / PTY 启动失败时回退管道模式 (对齐 py._PipeTerminal / Go.pipeTerminal)
                    log(`⚠️ PTY 启动失败，回退管道模式: ${e.message}`);
                    this.ptyProcess = new PipeTerminalShim(argv[0], env, cwd, argv.slice(1));
                    this.ptyProcess.spawn();
                }
            } else {
                if (!_terminalPipeNoticeLogged) {
                    _terminalPipeNoticeLogged = true;   // 真实原因只记一次 (ERROR 级, 默认日志级别下可见)
                    Logger.error(`[终端] 无可用 PTY 实现 (${ptyUnavailableReason || 'pty 实现不可用'}), 终端会话以管道模式运行`);
                }
                log('ℹ️ 无可用 PTY 实现, 本次会话以管道模式运行');
                this.ptyProcess = new PipeTerminalShim(argv[0], env, cwd, argv.slice(1));
                this.ptyProcess.spawn();
            }

            log(`🚀 终端进程已启动 (PID: ${this.ptyProcess.pid || 'unknown'})`);
            // 会话后端: 'pty' 真实终端 | 'pipe' 管道回退 (welcome 帧告知面板, 面板可据此禁用依赖 TTY 的操作)
            this.ptyMode = this.ptyProcess instanceof PipeTerminalShim ? 'pipe' : 'pty';

            // welcome 帧先于 onData 挂载与队列回放: 面板永远先拿到 shell 元数据再见到首字节回显
            if (this.metaRequested) {
                this._sendWelcome(shell);
            }

            // 🚀 状态切换：把握手期间积压的 Data 数据全部释放出来执行
            this.phase = 'terminal';
            while (this.msgQueue.length > 0) {
                const msg = this.msgQueue.shift();
                this._processTerminalMessage(msg);
            }

            // --- 发送端 (PTY -> WS) ---
            this.ptyProcess.onData((data) => {
                try {
                    let sendData = Buffer.from(data, 'utf-8');
                    if (this.useNoise && this.cipher && this.cipher.handshakeFinished) {
                        sendData = this.cipher.encrypt(sendData);
                    }
                    if (this.websocket.readyState === 1) { // WebSocket.OPEN
                        this.websocket.send(sendData);
                    }
                } catch (e) {}
            });

            this.ptyProcess.onExit(({ exitCode, signal, error }) => {
                if (error) {
                    // 管道模式下 shell 启动失败 (ENOENT / EACCES …): 真实原因进日志, 会话以明确原因码结束,
                    // 而不是当作"正常清理"静默关闭
                    Logger.error(`[终端会话 ${this.requestId}] shell 启动失败: ${error.code || ''} ${error.message}`);
                    this.cleanup(1011, SPAWN_CLOSE_REASON);
                    return;
                }
                log(`🔌 终端进程退出 (Code: ${exitCode}, Signal: ${signal})`);
                this.cleanup();
            });

            this.websocket.on('close', () => {
                log("🔌 客户端主动断开");
                this.cleanup();
            });

        } catch (e) {
            log(`💥 启动终端失败: ${e.message}`);
            await this.cleanup();
            throw e;
        }
    }

    // welcome 帧用的 shell 归一化名: basename + 去 .exe 后缀 (powershell.exe -> powershell)
    static normalizeShellName(shellPath) {
        let name = path.basename(String(shellPath || '').trim()).toLowerCase();
        if (name.endsWith('.exe')) name = name.slice(0, -4);
        return name || 'sh';
    }

    // 本次 spawn 的 shell 是否已满足无痕要求 (面板据此决定是否退回命令注入 hack)。
    // Windows: powershell 已带 SaveNothing 参数、cmd 本身无持久历史 -> true; 其余未知 shell -> false
    static incognitoNativeApplied(shellPath) {
        if (process.platform === 'win32') {
            const base = path.basename(String(shellPath || '')).toLowerCase();
            return base === 'powershell.exe' || base === 'cmd.exe';
        }
        return true;
    }

    // meta=1 时在 PTY 输出泵启动前主动推 welcome 元数据帧 (复刻心跳回包的加密发送路径)。
    // WS 帧有序: 面板保证先收到本帧再见到首字节 shell 回显
    _sendWelcome(shellPath) {
        try {
            let payload = Buffer.from(JSON.stringify({
                type: "welcome",
                shell: TerminalSessionHandler.normalizeShellName(shellPath),
                path: shellPath,
                incognito: !!(this.incognitoRequested && TerminalSessionHandler.incognitoNativeApplied(shellPath)),
                mode: this.ptyMode || 'pty',
            }));
            if (this.useNoise && this.cipher && this.cipher.handshakeFinished) {
                payload = this.cipher.encrypt(payload);
            }
            if (this.websocket && this.websocket.readyState === 1) { // WebSocket.OPEN
                this.websocket.send(payload);
            }
        } catch (e) {}
    }

    // 独立出数据处理逻辑，便于排队执行
    _processTerminalMessage(message) {
        if (!this.ptyProcess) return;

        try {
            const rawMsg = Buffer.from(message);
            let decrypted;
            
            if (this.useNoise) {
                // 如果遭遇丢包导致 MAC 错误，由于我们在握手前缓存了消息，此处 MAC 应 100% 成功
                decrypted = this.cipher.decrypt(rawMsg);
            } else {
                decrypted = rawMsg;
            }
            
            let isJson = false;
            let textMsg = decrypted.toString('utf-8');

            if (textMsg.trim().startsWith('{')) {
                try {
                    const data = JSON.parse(textMsg);
                    isJson = true;
                    
                    if (data.type === 'heartbeat') {
                        let reply = Buffer.from(JSON.stringify({ type: "heartbeat" }));
                        if (this.useNoise) reply = this.cipher.encrypt(reply);
                        this.websocket.send(reply);
                        return;
                    }
                    
                    if (data.type === 'resize') {
                        this.ptyProcess.resize(data.cols || 80, data.rows || 24);
                        return;
                    }

                    if (data.type === 'input' && data.data !== undefined) {
                        let inputStr = data.encoding === 'base64' 
                            ? Buffer.from(data.data, 'base64').toString('utf-8')
                            : data.data;
                        this.ptyProcess.write(inputStr);
                        return;
                    }
                } catch (err) {
                    isJson = false; 
                }
            }

            if (!isJson) {
                this.ptyProcess.write(decrypted.toString('utf-8'));
            }

        } catch (e) {
            Logger.info(`[终端会话 ${this.requestId}] ⚠️ 指令处理异常: ${e.message}`);
            if (this.useNoise) this.cleanup(); 
        }
    }
}

// ============================================================================
// 🔄 动态升级 (0.7.3 起, docs/API.MD 十五) —— 取得升级包的三个原语
// ----------------------------------------------------------------------------
// 校验与交棒逻辑在路由里 (/api/upgrade); 这里只负责: 数据目录内的路径解析、url 模式
// 下载、.new 原子落盘。错误统一为 __kisamaMgr.upgradeError(status, code, message)。
// ============================================================================
function resolveUpgradePath(p) {
  // path 模式: 目标必须是协议目录内的普通文件 (realpath 防符号链接逃逸)
  if (typeof p !== 'string' || !__kisamaMgrPath.isAbsolute(p)) {
    throw __kisamaMgr.upgradeError(422, 'invalid_path', 'path 必须是数据目录内文件的绝对路径');
  }
  const dataReal = __kisamaMgrFs.realpathSync(__kisamaMgr.dir());
  let real;
  try { real = __kisamaMgrFs.realpathSync(p); } catch (e) {
    throw __kisamaMgr.upgradeError(422, 'invalid_path', 'path 不存在');
  }
  const rel = __kisamaMgrPath.relative(dataReal, real);
  if (rel.startsWith('..') || __kisamaMgrPath.isAbsolute(rel)) {
    throw __kisamaMgr.upgradeError(422, 'invalid_path', `path 必须位于数据目录内: ${__kisamaMgr.dir()}`);
  }
  let stat;
  try { stat = __kisamaMgrFs.statSync(real); } catch (e) { stat = null; }
  if (!stat || !stat.isFile()) throw __kisamaMgr.upgradeError(422, 'invalid_path', 'path 不是普通文件');
  return real;
}

async function downloadUpgrade(url) {
  // url 模式: 手动跟随跳转 ≤5 次 (GitHub raw 会 302 到对象存储), 每跳缓冲并受 MAX_PAYLOAD
  // 约束 (httpRequestRaw 超限即中断); TLS 校验保持 https 模块默认开启。返回 { buffer, sha256 }
  let current = url;
  for (let hop = 0; hop <= 5; hop++) {
    let r;
    try {
      r = await httpRequestRaw('GET', current, {}, null, 60000, __kisamaMgr.MAX_PAYLOAD, {
        totalTimeoutMs: 600000,
        tooLargeError: __kisamaMgr.upgradeError(413, 'too_large', '升级包超过大小上限'),
        timeoutError: __kisamaMgr.upgradeError(502, 'download_failed', '下载超时'),
      });
    } catch (e) {
      throw (e && e.upgrade) ? e : __kisamaMgr.upgradeError(502, 'download_failed', `下载失败: ${e && e.message}`);
    }
    if (r.status >= 300 && r.status < 400 && r.headers.location) {
      const next = new URL(r.headers.location, current).href;
      if (!/^https?:$/.test(new URL(next).protocol)) {
        throw __kisamaMgr.upgradeError(502, 'download_failed', '跳转到了非 http/https 地址');
      }
      current = next;
      continue;
    }
    if (r.status !== 200) {
      throw __kisamaMgr.upgradeError(502, 'download_failed', `下载失败: HTTP ${r.status}`);
    }
    return { buffer: r.body, sha256: crypto.createHash('sha256').update(r.body).digest('hex') };
  }
  throw __kisamaMgr.upgradeError(502, 'download_failed', '跳转次数超过 5 次');
}

function isJsonObjectBody(raw) {
  // 请求体是否为 JSON 对象 (畸形 JSON / 数组 / 标量一律 false): express.text 把请求体读成字符串,
  // 未经解析器处理时为 {}, urlencoded 表单为普通对象
  try {
    const v = typeof raw === 'string' || Buffer.isBuffer(raw) ? JSON.parse(String(raw)) : raw;
    return v !== null && typeof v === 'object' && !Array.isArray(v);
  } catch (ignored) {
    return false;
  }
}

function writeUpgradeNew(raw) {
  // 校验/注入完成的新版本 → .new (同目录临时文件 + rename 覆盖, 遇瞬时占用自动重试), 调用方随后写 .switch 标记并退出交棒
  __kisamaMgr.atomicWrite(__kisamaMgr.path('.new'), raw);
}

/**
 * 启动主服务
 * @param {Object} [options] - 可选的配置参数对象
 * @param {number|string} [options.PORT] - 端口号
 * @param {string} [options.ECDSA_PUBLIC_KEY_PEM] - ECDSA 公钥
 * @param {string} [options.ECIES_PUBLIC_KEY_PEM] - ECIES 公钥
 * @param {number|string} [options.KMODE] - 启动模式: 0=普通启动, 1=隧道+域名文件+stdin /domain,
 *   2=隧道+shz.al 静默上报 (docs/API.MD 第九节); 非法取值回退 0
 * @param {string} [options.KNAME] - KMODE=2 的 shz.al 自定义名 (≥3 字符)
 * @param {string} [options.KNAME_KEY] - shz.al 管理密码 (≥8 字符, 缺省复用 KNAME)
 * @param {string} [options.KPATH] - KMODE=1 域名文件路径 (缺省 $HOME/domain.txt, 支持 $HOME / ~/ 前缀)
 */
// 加载 noble 曲线到模块级变量 (main 启动时调用; 测试场景可独立调用以启用 TempKeyManager 短格式派生)
async function loadCurves() {
  const curves = await import('@noble/curves/nist.js');
  p256 = curves.p256;
  const secpModule = await import('@noble/curves/secp256k1.js');
  secp256k1 = secpModule.secp256k1;
}

async function main(options = {}) {
  try {
    await loadCurves();
    Logger.debug('Starting main() function...');
    Config.merge(options);
    // 配置校验
    Logger.debug('Validating config...');
    Config.validate();
    Logger.debug('Config validated');

    // 初始化组件
    Logger.debug('Initializing CryptoManager...');
    const cryptoManager = new CryptoManager(Config.ECDSA_PUBLIC_KEY_PEM, Config.ECIES_PUBLIC_KEY_PEM);
    Logger.debug('CryptoManager initialized');

    // 🛡️ 启动熔断：非 DEBUG 模式下 ECDSA 公钥必须成功加载，否则拒绝启动。
    // (配置校验只查字符串非空，此处确认真正可解析，防止格式错误的密钥让验签形同虚设)
    if (!Config.DEBUG && !cryptoManager.ecdsaPubkey) {
      Logger.error('❌ 启动熔断: ECDSA 公钥缺失或解析失败，非 DEBUG 模式下拒绝启动');
      Logger.error('   请检查 ECDSA_PUBKEY 环境变量或 keys/agent_ecdsa_pub.pem 是否为合法 P-256 公钥 (PEM 或 33 字节压缩 Base64)');
      process.exit(1);
    }

    // 🆕 临时密钥管理器 (持久单实例, 供 /api/tempkey 与中间件临时验签/响应加密)
    Logger.debug('Initializing TempKeyManager...');
    const tempKeyManager = new TempKeyManager();
    // 🔐 凭证生命周期: tempkey 过期 → 轮换 SESSION_KEY 与控制端 Noise 密钥对
    tempKeyManager.onExpired = () => Config.rotateOperationalSecrets();
    Logger.debug('TempKeyManager initialized');
    
    Logger.debug('Initializing SystemInfoCollector...');
    const systemInfo = new SystemInfoCollector();
    Logger.debug('SystemInfoCollector initialized');

    // 创建Express应用
    Logger.debug('Creating Express app...');
    const app = express();
    expressWs(app);
    Logger.debug('Express app created and expressWs applied');
  // ============================================================================
    // 🌐 CORS 跨域策略配置 (替代 FastAPI 的 CORSMiddleware)
    // ============================================================================
    app.use((req, res, next) => {
      // 🔌 MCP 预检: 仅 POST + Bearer, 不使用 Cookie/凭证语义; 不复用全局宽松 CORS 头 (docs/mcp.MD)
      if (req.path === '/mcp' || req.path === '/api/mcp') {
        res.header('Access-Control-Allow-Origin', '*');
        res.header('Access-Control-Allow-Methods', 'POST, OPTIONS');
        res.header('Access-Control-Allow-Headers', 'Authorization, Content-Type, MCP-Protocol-Version, Mcp-Method, Mcp-Name, X-Target-Host');
        res.header('Access-Control-Max-Age', '600');
        if (req.method === 'OPTIONS') {
          return res.status(204).end();
        }
        return next();
      }

      // 允许的源 (allow_origins)
      res.header('Access-Control-Allow-Origin', '*'); 
      
      // 允许的方法 (allow_methods)
      res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      
      // 允许前端发送的请求头 (allow_headers)
      res.header(
        'Access-Control-Allow-Headers', 
        'content-type, user-agent, authorization, x-nonce, x-timestamp, x-auth-token, x-aes-encrypted, x-debug, x-file-path, x-file-name, x-chunk-id, x-total-chunks, mcp-protocol-version, mcp-method, mcp-name'
      );
      
      // 允许前端读取的响应头 (expose_headers)
      res.header(
        'Access-Control-Expose-Headers', 
        'x-encrypted, x-agent-version, x-file-size, x-original-path'
      );

      // 快速放行 OPTIONS 预检请求 (Preflight)
      if (req.method === 'OPTIONS') {
        // 📡 /api/proxy 前缀的普通 OPTIONS (无 Origin, 非浏览器预检) 穿透到反代路由转发上游
        // (0.6.7 续批, 四端语义统一); 带预检特征 (Origin) 的仍本地应答 —— agent 统一裁定 CORS
        if (req.path.startsWith('/api/proxy/') && !req.headers['origin']) {
          return next();
        }
        // 🌟 x-encrypted 模式位规范 (docs/API.MD 2.3)：DEBUG 模式预检响应也恒 false（生产不发送该头）
        if (Config.DEBUG) {
          res.set('x-encrypted', 'false');
        }
        return res.status(200).end();
      }

      next();
    });
  // 📡 本地端口反代路由 (0.6.7, docs/API.MD 11.2): /api/proxy 数据面请求体按原始字节
  // 读取 (Buffer 保真转发, 注册在 express.text 之前拦截), 超限 413 JSON 化。
  // /api/proxy/config 管理端点排除在外 (0.6.7 续批四): 走常规 express.text 管线 ——
  // raw 的 Buffer 会击穿阶段 1.5 的 string 门 (AES 密文体不解密 → 422), 且 config 与
  // 其他路由一样按十二节 v2 规范签真实 body, 无特例。
  app.use('/api/proxy', (req, res, next) => {
    if (req.path === '/config' || req.path.startsWith('/config/')) return next();
    express.raw({ type: () => true, limit: Math.max(1, Config.KISAMA_HUB_MAX_BODY) })(req, res, next);
  });
  app.use('/api/proxy', (err, req, res, next) => {
    if (err && (err.type === 'entity.too.large' || err.status === 413)) {
      return res.status(413).json({ status: 'error', code: 'body_too_large',
        message: `请求体超过 KISAMA_HUB_MAX_BODY (${Config.KISAMA_HUB_MAX_BODY} 字节)` });
    }
    next(err);
  });

  // 🚀 核心暴力修复：删掉 app.use(express.json()) !
  // 强制把所有请求体 (无论 Content-Type 是 application/json 还是别的) 都读取为纯字符串
  // 🛑 核心修复：显式拒绝拦截 /api/fileraw 接口，防止二进制流被提前转化为文本
  app.use(express.text({
    type: (req) => req.path !== '/api/fileraw',
    limit: '50mb'
  }));
  
  app.use(express.urlencoded({ extended: true }));
  
 
  app.use(authEncryptMiddleware(cryptoManager, tempKeyManager));

  // ==========================================================================
  // 🔌 MCP (Model Context Protocol) Streamable HTTP 适配 (docs/mcp.MD)
  // - 认证复用 /api/tempkey 扁平字段 mcp_token (Bearer 仅 /mcp 与 /api/mcp 有效)
  // - 无状态 JSON-RPC 2.0, application/json, 兼容 2026-07-28 与 2025-11-25
  // - 工具调用经本机回环复用既有 /api/* 路由 (临时 ECDSA 密钥签名 + AES 解密响应)
  // ==========================================================================
  const MCP_PROTOCOL_VERSIONS = ['2026-07-28', '2025-11-25'];
  const MCP_MODERN_VERSION = '2026-07-28';
  const MCP_MAX_REQUEST_BYTES = 8 * 1024 * 1024;
  const MCP_MAX_OUTPUT_BYTES = 1024 * 1024;
  class McpInvalidParams extends Error {}
  const mStr = (description) => ({ type: 'string', description });
  const mBool = (description, dflt) => ({ type: 'boolean', description, ...(dflt !== undefined ? { default: dflt } : {}) });
  const mInt = (description, dflt) => ({ type: 'integer', description, ...(dflt !== undefined ? { default: dflt } : {}) });
  const mArr = (description, items) => ({ type: 'array', items, description });
  const mObj = (description, additionalProperties) => ({ type: 'object', description, ...(additionalProperties ? { additionalProperties } : {}) });
  const mEnum = (description, values) => ({ type: 'string', enum: values, description });
  const mcpTool = (name, description, properties, required, method, path, opts = {}) => ({
    name,
    description,
    inputSchema: Object.assign({ type: 'object', properties: properties || {} },
      required && required.length ? { required: required.slice() } : {}),
    annotations: {
      title: name,
      readOnlyHint: !!opts.readonly,
      destructiveHint: !!opts.destructive,
      openWorldHint: false
    },
    _method: method,
    _path: path,
    _bodyMode: opts.bodyMode || null,
    _bodyField: opts.bodyField || null,
    _queryArgs: opts.queryArgs || []
  });
  const MCP_TOOLS = [
    mcpTool('kisama_baseinfo', '获取代理端基础信息 (已剥离 session_key/noise_key)',
      {}, [], 'GET', '/api/baseinfo', { readonly: true }),
    mcpTool('kisama_status', '获取代理端实时监控状态 (CPU/内存/磁盘/网络)',
      {}, [], 'GET', '/api/status', { readonly: true }),
    mcpTool('kisama_exec', '在代理端执行一条非交互式系统命令 (破坏性)',
      { cmd: mStr('要执行的命令'), cwd: mStr('工作目录 (可选)'), env: mObj('额外环境变量 (可选)', mStr('环境变量值')) },
      ['cmd'], 'POST', '/api/exec', { bodyMode: 'args', destructive: true }),
    mcpTool('kisama_file_list', '列出远程目录文件',
      { path: mStr('目录路径'), recursive: mBool('是否递归', false) },
      [], 'POST', '/api/file/list', { bodyMode: 'args', readonly: true }),
    mcpTool('kisama_file_cat', '查看远程文本文件内容',
      { path: mStr('文件路径') }, ['path'], 'POST', '/api/file/cat', { bodyMode: 'args', readonly: true }),
    mcpTool('kisama_file_authority_get', '查询远程路径权限',
      { paths: mArr('路径列表', mStr('路径')) }, ['paths'], 'POST', '/api/file/authority', { bodyMode: 'args', readonly: true }),
    mcpTool('kisama_file_authority_set', '设置远程路径权限 (破坏性)',
      { permissions: mObj('路径到权限模式 (如 644) 的映射', mStr('权限模式')), recursive: mBool('是否递归', false) },
      ['permissions'], 'PUT', '/api/file/authority', { bodyMode: 'args', destructive: true }),
    mcpTool('kisama_file_mkdir', '新建远程目录 (写入)',
      { path: mStr('新目录路径') }, ['path'], 'POST', '/api/file/new', { bodyMode: 'args', destructive: true }),
    mcpTool('kisama_file_move', '移动/重命名远程文件或目录 (破坏性)',
      { mapping: mObj('源路径到目标路径的映射', mStr('目标路径')) }, ['mapping'], 'PUT', '/api/file',
      { bodyMode: 'raw', bodyField: 'mapping', destructive: true }),
    mcpTool('kisama_file_copy', '复制远程文件或目录 (写入)',
      { mapping: mObj('源路径到目标路径的映射', mStr('目标路径')) }, ['mapping'], 'POST', '/api/file/cp',
      { bodyMode: 'raw', bodyField: 'mapping', destructive: true }),
    mcpTool('kisama_file_delete', '删除远程文件或目录 (破坏性)',
      { paths: mArr('待删除路径列表', mStr('路径')) }, ['paths'], 'DELETE', '/api/file', { bodyMode: 'args', destructive: true }),
    mcpTool('kisama_file_upload', '上传文件内容 (base64, 支持分块) (破坏性)',
      { path: mStr('目标目录或文件路径'), filename: mStr('文件名 (path 为目录时必填)'), content: mStr('文件内容 base64'),
        chunk_id: mInt('分块索引 (可选)'), total_chunks: mInt('总分块数 (可选)') },
      ['path', 'content'], 'POST', '/api/file', { bodyMode: 'args', destructive: true }),
    mcpTool('kisama_file_download', '下载远程文件 (返回 base64 内容)',
      { path: mStr('文件路径') }, ['path'], 'POST', '/api/file/download', { bodyMode: 'args', readonly: true }),
    mcpTool('kisama_file_zip', '创建或覆盖 ZIP 压缩包 (写入)',
      { path: mStr('目标 zip 路径'), items: mArr('待压缩条目', mStr('条目')), flat: mBool('目录内容不带顶层前缀', false) },
      ['path', 'items'], 'POST', '/api/file/zip', { bodyMode: 'args', destructive: true }),
    mcpTool('kisama_file_unzip', '解压 ZIP 压缩包 (破坏性)',
      { path: mStr('zip 路径'), dest_path: mStr('解压目标目录 (可选)'), overwrite: mBool('是否覆盖已有文件', true),
        entries: mArr('仅解压匹配条目', mStr('条目')) },
      ['path'], 'POST', '/api/file/unzip', { bodyMode: 'args', destructive: true }),
    mcpTool('kisama_task_onetime_get', '获取启动任务列表', {}, [], 'GET', '/api/task/onetime', { readonly: true }),
    mcpTool('kisama_task_onetime_set', '设置启动任务整表 (破坏性)',
      { tasks: mArr('启动任务脚本列表', mStr('脚本')) }, ['tasks'], 'POST', '/api/task/onetime',
      { bodyMode: 'raw', bodyField: 'tasks', destructive: true }),
    mcpTool('kisama_task_onetime_execute', '手动触发启动任务执行 (破坏性)',
      {}, [], 'POST', '/api/task/onetime/execute', { destructive: true }),
    mcpTool('kisama_task_cron_get', '获取定时任务映射', {}, [], 'GET', '/api/task/cron', { readonly: true }),
    mcpTool('kisama_task_cron_set', '设置定时任务整表 (破坏性)',
      { tasks: mObj('Cron 表达式到命令的映射', mStr('命令')) }, ['tasks'], 'POST', '/api/task/cron',
      { bodyMode: 'raw', bodyField: 'tasks', destructive: true }),
    mcpTool('kisama_task_status', '获取任务模块与持久化状态', {}, [], 'GET', '/api/task/status', { readonly: true }),
    mcpTool('kisama_task_log_get', '查询任务执行日志',
      { kind: mEnum('日志类型', ['onetime', 'cron']), limit: mInt('返回条数 1-100', 100) },
      ['kind'], 'GET', '/api/task/log/{kind}', { queryArgs: ['limit'], readonly: true }),
    mcpTool('kisama_task_log_clear', '清空任务执行日志 (破坏性)',
      { kind: mEnum('日志类型', ['onetime', 'cron']) }, ['kind'], 'DELETE', '/api/task/log/{kind}', { destructive: true }),
    mcpTool('kisama_task_log_summary', '获取任务日志统计摘要', {}, [], 'GET', '/api/task/log/summary', { readonly: true }),
    mcpTool('kisama_argo_list', '查询 Cloudflare 临时隧道列表', {}, [], 'GET', '/api/argo', { readonly: true }),
    mcpTool('kisama_argo_create', '创建 Cloudflare 临时隧道 (可绑定 shz.al 上报) (破坏性)',
      { port: mInt('转发端口 (缺省 agent 端口)'), duplicate: mBool('允许同端口重复创建'), quic: mBool('使用 QUIC 边缘'),
        shz: mBool('创建后上报 shz.al'), shz_name: mStr('shz 上报名 (可选)'), shz_key: mStr('shz 管理密钥 (可选)') },
      [], 'POST', '/api/argo', { bodyMode: 'args', destructive: true }),
    mcpTool('kisama_argo_delete', '删除指定端口的临时隧道 (破坏性)',
      { port: mInt('转发端口'), tunnel_domain: mStr('同端口多隧道时定位域名') },
      ['port'], 'DELETE', '/api/argo', { bodyMode: 'args', destructive: true }),
    mcpTool('kisama_argo_bind', '给隧道绑定 shz.al 上报 (破坏性)',
      { port: mInt('转发端口'), tunnel_domain: mStr('隧道域名 (可选)'), shz_name: mStr('shz 上报名 (可选)'), shz_key: mStr('shz 管理密钥 (可选)') },
      ['port'], 'POST', '/api/argo/bind', { bodyMode: 'args', destructive: true }),
    mcpTool('kisama_argo_unbind', '解绑隧道的 shz.al 上报 (破坏性)',
      { port: mInt('转发端口'), tunnel_domain: mStr('隧道域名 (可选)') },
      ['port'], 'DELETE', '/api/argo/bind', { bodyMode: 'args', destructive: true }),
    mcpTool('kisama_hub_status', '查询 kisama-hub 中继状态与动态注册列表', {}, [], 'GET', '/api/hub', { readonly: true }),
    mcpTool('kisama_hub_register', '动态注册到 kisama-hub (破坏性)',
      { hub: mStr('hub 地址 (http/https)'), kname: mStr('注册名'), ports: mArr('端口列表 (可选)', { type: 'integer' }), group: mStr('节点分组 (可选)') },
      ['hub', 'kname'], 'POST', '/api/hub', { bodyMode: 'args', destructive: true }),
    mcpTool('kisama_hub_unregister', '注销一条 kisama-hub 动态注册 (破坏性)',
      { kname: mStr('注册名') }, ['kname'], 'DELETE', '/api/hub', { bodyMode: 'args', destructive: true }),
    mcpTool('kisama_proxy_config_get', '查询本地端口反代白名单配置', {}, [], 'GET', '/api/proxy/config', { readonly: true }),
    mcpTool('kisama_proxy_config_set', '覆盖设置反代运行时端口白名单 (破坏性)',
      { ports: mArr('端口列表', { type: 'integer' }), scope: mEnum('分组 (缺省 local)', ['local', 'hub']) },
      ['ports'], 'POST', '/api/proxy/config', { bodyMode: 'args', destructive: true }),
    mcpTool('kisama_proxy_config_clear', '清空反代运行时端口白名单并回落 env (破坏性)',
      { scope: mEnum('分组 (缺省全部)', ['local', 'hub']) }, [], 'DELETE', '/api/proxy/config',
      { queryArgs: ['scope'], destructive: true })
  ];
  const MCP_TOOL_MAP = Object.fromEntries(MCP_TOOLS.map(t => [t.name, t]));
  const MCP_RESOURCES = [
    { uri: 'kisama-agent://baseinfo', name: 'baseinfo', description: '代理端基础信息 (已脱敏)', mimeType: 'application/json', _tool: 'kisama_baseinfo' },
    { uri: 'kisama-agent://status', name: 'status', description: '代理端实时状态', mimeType: 'application/json', _tool: 'kisama_status' },
    { uri: 'kisama-agent://task/log/summary', name: 'task-log-summary', description: '任务日志统计摘要', mimeType: 'application/json', _tool: 'kisama_task_log_summary' },
    { uri: 'kisama-agent://argo', name: 'argo', description: '临时隧道列表', mimeType: 'application/json', _tool: 'kisama_argo_list' },
    { uri: 'kisama-agent://hub', name: 'hub', description: 'hub 中继状态', mimeType: 'application/json', _tool: 'kisama_hub_status' },
    { uri: 'kisama-agent://proxy/config', name: 'proxy-config', description: '反代白名单配置', mimeType: 'application/json', _tool: 'kisama_proxy_config_get' }
  ];
  const MCP_RESOURCE_MAP = Object.fromEntries(MCP_RESOURCES.map(r => [r.uri, r]));

  function mcpValidateArgs(spec, args) {
    if (!args || typeof args !== 'object' || Array.isArray(args)) throw new McpInvalidParams('arguments must be an object');
    const props = spec.inputSchema.properties || {};
    for (const reqKey of (spec.inputSchema.required || [])) {
      if (args[reqKey] === undefined || args[reqKey] === null) throw new McpInvalidParams(`Missing required argument: ${reqKey}`);
    }
    for (const [key, value] of Object.entries(args)) {
      if (!props[key] || value === undefined || value === null) continue;
      const schema = props[key];
      const expected = schema.type;
      let ok = true;
      if (expected === 'string') ok = typeof value === 'string';
      else if (expected === 'boolean') ok = typeof value === 'boolean';
      else if (expected === 'integer') ok = typeof value === 'number' && Number.isInteger(value);
      else if (expected === 'number') ok = typeof value === 'number';
      else if (expected === 'array') ok = Array.isArray(value);
      else if (expected === 'object') ok = typeof value === 'object' && !Array.isArray(value);
      if (!ok) throw new McpInvalidParams(`Invalid type for argument: ${key}`);
      if (Array.isArray(schema.enum) && !schema.enum.includes(value)) throw new McpInvalidParams(`Invalid value for argument: ${key}`);
    }
  }

  function mcpLoopbackCall(method, reqPath, query, bodyObj) {
    return new Promise((resolve, reject) => {
      const srv = mcpServer;
      if (!srv || typeof srv.address !== 'function' || !srv.address()) {
        return reject(new Error('MCP internal loopback unavailable'));
      }
      const addr = srv.address();
      let host = '127.0.0.1';
      if (addr && addr.address && addr.address !== '0.0.0.0' && addr.address !== '::' && addr.address !== '127.0.0.1') host = addr.address;
      if (addr && addr.family === 'IPv6' && addr.address === '::') host = '::1';
      const port = addr.port;
      const publicRead = method === 'GET' && (reqPath === '/api/baseinfo' || reqPath === '/api/status');
      let bodyStr = '';
      if (bodyObj !== undefined && bodyObj !== null) bodyStr = JSON.stringify(bodyObj);
      const headers = {};
      if (bodyStr !== '') {
        headers['Content-Type'] = 'application/json';
        headers['Content-Length'] = Buffer.byteLength(bodyStr, 'utf8');
      }
      if (!publicRead) {
        const grant = tempKeyManager.getActiveGrant();
        if (!grant) return reject(new Error('No active temp key grant'));
        const timestamp = Math.floor(Date.now() / 1000).toString();
        const nonce = crypto.randomBytes(16).toString('hex');
        const bodyBuf = Buffer.from(bodyStr, 'utf8');
        const bodyHash = bodyBuf.length > 0 ? crypto.createHash('sha256').update(bodyBuf).digest('hex') : '';
        const message = BuildSignatureMessage(method, reqPath, bodyHash, nonce, timestamp);
        const signer = crypto.createSign('SHA256');
        signer.update(message);
        headers['x-nonce'] = nonce;
        headers['x-timestamp'] = timestamp;
        headers['x-auth-token'] = signer.sign(grant.ecdsa_private_key).toString('base64');
      }
      let fullPath = reqPath;
      if (query && Object.keys(query).length) {
        fullPath += '?' + new URLSearchParams(query).toString();
      }
      const req = http.request({ host, port, method, path: fullPath, headers }, (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          try {
            let raw = Buffer.concat(chunks);
            let text = raw.toString('utf8');
            const encrypted = String(res.headers['x-encrypted'] || '').toLowerCase() === 'true';
            if (encrypted) {
              text = cryptoManager.decryptData(text, Buffer.from(Config.SESSION_KEY, 'base64'));
              raw = Buffer.from(text, 'utf8');
            }
            const contentType = String(res.headers['content-type'] || '');
            let data;
            if (contentType.includes('application/json')) {
              try { data = text ? JSON.parse(text) : {}; } catch (_) { data = { raw: text }; }
            } else {
              data = {
                status: res.statusCode >= 200 && res.statusCode < 300 ? 'ok' : 'error',
                http_status: res.statusCode,
                content_type: contentType,
                encoding: 'base64',
                content: raw.toString('base64'),
                size: raw.length
              };
            }
            resolve({ statusCode: res.statusCode, data });
          } catch (e) { reject(e); }
        });
      });
      req.on('error', reject);
      if (bodyStr !== '') req.write(bodyStr);
      req.end();
    });
  }

  async function mcpCallTool(name, args) {
    const spec = MCP_TOOL_MAP[name];
    if (!spec) throw new McpInvalidParams(`Unknown tool: ${name}`);
    mcpValidateArgs(spec, args);
    const props = spec.inputSchema.properties || {};
    let reqPath = spec._path;
    reqPath = reqPath.replace(/\{(\w+)\}/g, (_, key) => String(args[key]));
    const query = {};
    for (const q of spec._queryArgs) {
      if (args[q] !== undefined && args[q] !== null) query[q] = String(args[q]);
    }
    let body;
    if (spec._bodyMode === 'args') {
      body = {};
      for (const [k, v] of Object.entries(args)) {
        if (props[k] && v !== undefined) body[k] = v;
      }
    } else if (spec._bodyMode === 'raw') {
      body = args[spec._bodyField];
      const expected = props[spec._bodyField].type;
      if (expected === 'object' && (typeof body !== 'object' || Array.isArray(body) || body === null)) {
        throw new McpInvalidParams(`Invalid type for argument: ${spec._bodyField}`);
      }
      if (expected === 'array' && !Array.isArray(body)) {
        throw new McpInvalidParams(`Invalid type for argument: ${spec._bodyField}`);
      }
    }
    const { statusCode, data } = await mcpLoopbackCall(spec._method, reqPath, query, body);
    if (name === 'kisama_baseinfo' && data && typeof data === 'object') {
      delete data.session_key;
      delete data.noise_key;
    }
    return { data, isError: statusCode >= 400 };
  }

  function mcpToolResult(data, isError = false) {
    let text = JSON.stringify(data);
    if (text === undefined) text = 'null';
    let truncated = false;
    if (Buffer.byteLength(text, 'utf8') > MCP_MAX_OUTPUT_BYTES) {
      text = Buffer.from(text, 'utf8').subarray(0, MCP_MAX_OUTPUT_BYTES).toString('utf8') + '\n...[truncated]';
      truncated = true;
    }
    const result = {
      content: [{ type: 'text', text }],
      isError: !!isError
    };
    if (truncated) {
      result.truncated = true;
      result.structuredContent = { truncated: true };
    } else {
      result.structuredContent = data;
    }
    return result;
  }

  function mcpServerCapabilities() {
    return {
      tools: { listChanged: false },
      resources: { subscribe: false, listChanged: false }
    };
  }
  function mcpServerInfo() {
    return { name: 'kisama-agent', version: Config.AGENT_VERSION };
  }

  const mcpHandler = async (req, res) => {
    const sendError = (id, code, message, httpStatus = 200) =>
      res.status(httpStatus).json({ jsonrpc: '2.0', id: id === undefined ? null : id, error: { code, message } });
    const sendSuccess = (id, result, modern) => {
      if (modern) result = Object.assign({}, result, { resultType: result.resultType || 'complete' });
      return res.json({ jsonrpc: '2.0', id, result });
    };
    let raw;
    if (Buffer.isBuffer(req.body)) raw = req.body.toString('utf8');
    else if (typeof req.body === 'string') raw = req.body;
    else if (req.body && typeof req.body === 'object') raw = JSON.stringify(req.body);
    else raw = '';
    // express.text 对空请求体可能给 {}; 空请求体按 Invalid Request (-32600)，非空非法 JSON 按 Parse error (-32700)
    if (raw && Buffer.byteLength(raw, 'utf8') > MCP_MAX_REQUEST_BYTES) {
      return sendError(null, -32600, 'Request body too large', 413);
    }
    if (typeof req.body === 'object' && req.body !== null && !Buffer.isBuffer(req.body) && Object.keys(req.body).length === 0) raw = '';
    if (raw === '') return sendError(null, -32600, 'Invalid Request', 400);
    let payload;
    try {
      payload = JSON.parse(raw);
    } catch (_) {
      return sendError(null, -32700, 'Parse error', 400);
    }
    if (Array.isArray(payload)) return sendError(null, -32600, 'Batch requests are not supported', 400);
    if (!payload || typeof payload !== 'object') return sendError(null, -32600, 'Invalid Request', 400);
    const isNotification = !Object.prototype.hasOwnProperty.call(payload, 'id');
    const reqId = payload.id === undefined ? null : payload.id;
    const method = payload.method;
    if (payload.jsonrpc !== '2.0' || typeof method !== 'string' || !method) {
      return sendError(reqId, -32600, 'Invalid Request', 400);
    }
    if (isNotification) return res.status(202).end();
    const protoHeader = String(req.headers['mcp-protocol-version'] || '');
    if (protoHeader && !MCP_PROTOCOL_VERSIONS.includes(protoHeader)) {
      return sendError(reqId, -32000, `Unsupported protocol version: ${protoHeader}`, 400);
    }
    let modern = protoHeader === MCP_MODERN_VERSION;
    const mcpMethodHeader = req.headers['mcp-method'];
    if (mcpMethodHeader && String(mcpMethodHeader) !== method) {
      return sendError(reqId, -32020, 'HeaderMismatch', 400);
    }
    const params = (payload.params === undefined || payload.params === null) ? {} : payload.params;
    if (typeof params !== 'object' || Array.isArray(params)) return sendError(reqId, -32602, 'Invalid params');
    const mcpNameHeader = req.headers['mcp-name'];
    if (mcpNameHeader) {
      const expectedName = method === 'tools/call' ? params.name : (method === 'resources/read' ? params.uri : undefined);
      if (expectedName !== undefined && String(mcpNameHeader) !== expectedName) {
        return sendError(reqId, -32020, 'HeaderMismatch', 400);
      }
    }
    try {
      if (method === 'initialize') {
        const requested = params.protocolVersion || MCP_PROTOCOL_VERSIONS[MCP_PROTOCOL_VERSIONS.length - 1];
        const negotiated = MCP_PROTOCOL_VERSIONS.includes(requested) ? requested : MCP_PROTOCOL_VERSIONS[MCP_PROTOCOL_VERSIONS.length - 1];
        if (requested === MCP_MODERN_VERSION) modern = true;
        return sendSuccess(reqId, {
          protocolVersion: negotiated,
          capabilities: mcpServerCapabilities(),
          serverInfo: mcpServerInfo()
        }, modern);
      }
      if (method === 'server/discover') {
        return sendSuccess(reqId, {
          protocolVersions: MCP_PROTOCOL_VERSIONS.slice(),
          capabilities: mcpServerCapabilities(),
          serverInfo: mcpServerInfo()
        }, true);
      }
      if (method === 'ping') return sendSuccess(reqId, {}, modern);
      if (method === 'tools/list') {
        return sendSuccess(reqId, {
          tools: MCP_TOOLS.map(t => {
            const pub = {};
            for (const [k, v] of Object.entries(t)) if (!k.startsWith('_')) pub[k] = v;
            return pub;
          }),
          ttlMs: 0,
          cacheScope: 'private'
        }, modern);
      }
      if (method === 'tools/call') {
        if (typeof params.name !== 'string' || !params.name) throw new McpInvalidParams('Missing tool name');
        const argumentsObj = params.arguments === undefined || params.arguments === null ? {} : params.arguments;
        const { data, isError } = await mcpCallTool(params.name, argumentsObj);
        return sendSuccess(reqId, mcpToolResult(data, isError), modern);
      }
      if (method === 'resources/list') {
        return sendSuccess(reqId, {
          resources: MCP_RESOURCES.map(r => {
            const pub = {};
            for (const [k, v] of Object.entries(r)) if (!k.startsWith('_')) pub[k] = v;
            return pub;
          }),
          ttlMs: 0,
          cacheScope: 'private'
        }, modern);
      }
      if (method === 'resources/read') {
        const uri = params.uri;
        const resource = typeof uri === 'string' ? MCP_RESOURCE_MAP[uri] : null;
        if (!resource) throw new McpInvalidParams(`Unknown resource: ${uri}`);
        const { data, isError } = await mcpCallTool(resource._tool, {});
        if (isError) return sendError(reqId, -32603, 'Resource read failed');
        return sendSuccess(reqId, {
          contents: [{ uri, mimeType: 'application/json', text: JSON.stringify(data) }]
        }, modern);
      }
      return sendError(reqId, -32601, `Method not found: ${method}`);
    } catch (e) {
      if (e instanceof McpInvalidParams) return sendError(reqId, -32602, e.message);
      Logger.error(`[MCP] 工具调用异常: ${e.message}`);
      return sendError(reqId, -32603, 'Internal error');
    }
  };
  app.post('/mcp', mcpHandler);
  app.post('/api/mcp', mcpHandler);

  Logger.debug('Middleware applied, setting up routes...');

  // 路由定义
  // 基础信息
  app.get('/api/baseinfo', async (req, res) => {
    try {
      // P 级只构建一次; local 30s 复用 P 级 virtualization; net 3600s
      const pInfo = await Config.getBaseInfoP();
      const localInfo = await Config.getBaseInfoLocal(pInfo.virtualization || '');
      const netInfo = await Config.getBaseInfoNet();
      const info = SystemInfoCollector.assembleBaseInfo(pInfo, localInfo, netInfo);

      // 根据中间件打上的 req.is_authenticated 认证状态，动态决定是否向前端下发敏感密钥
      // 默认拒绝：仅显式 true 才下发，防止中间件跳过路径(OPTIONS/HEAD 等)漏设状态导致密钥泄露
      if (req.is_authenticated === true) {
        info.session_key = Config.SESSION_KEY;
        info.noise_key = Config.NOISE_KEY;
        // 环境能力 (docs/API.MD 4.1 caps): 每请求读进程内状态、零探测, 不进 P/T 快照 (PTY 选择 / 自举的结论
        // 可能晚于首次 baseinfo, 进快照就永远停在 "pending")。只随已认证响应下发 —— 其中的自举 / 数据目录
        // 绝对路径属主机布局信息, 未认证请求 (baseinfo 在白名单内) 不必拿到; 与 session_key 同一门禁
        info.caps = hostCapabilities();
      } else {
        info.session_key = null;
        info.noise_key = null;
      }

      res.json(info);
      // KMODE=1: 第一次 /api/baseinfo 成功响应后删除域名文件 (KMODE=2 无文件操作)
      if (Config.KMODE === '1') {
        KModeController.onBaseinfoSuccess();
      }
    } catch (e) {
      res.status(500).json({ status: 'error', message: e.message });
    }
  });

  // 🔑 临时密钥对: GET /api/tempkey?ttl=<小时>&format=<full|short> (1~8760, 默认8760=365天, 超范围422)
  // - 有效期内重复请求返回同一密钥对 (幂等, 不重复生成)
  // - 过期后自动生成新的密钥对, 旧密钥立即作废
  // - 响应按验签来源加密: 静态密钥->控制端静态公钥, 临时密钥->当前临时 ECIES 公钥
  // - format=short 返回短格式 (0.5.8, AI 友好): ECDSA 私钥 64位hex、双公钥 33字节压缩点 Base64
  app.get('/api/tempkey', (req, res) => {
    let ttl = Config.TEMPKEY_DEFAULT_TTL_HOURS;
    if (req.query.ttl !== undefined) {
      const parsed = parseInt(req.query.ttl, 10);
      if (Number.isNaN(parsed) || parsed < 1 || parsed > Config.TEMPKEY_MAX_TTL_HOURS) {
        return res.status(422).json({ error: `ttl must be an integer between 1 and ${Config.TEMPKEY_MAX_TTL_HOURS}` });
      }
      ttl = parsed;
    }

    const rawFormat = typeof req.query.format === 'string' ? req.query.format.trim().toLowerCase() : '';
    let keyFormat;
    if (rawFormat === '' || rawFormat === 'full') {
      keyFormat = 'full';
    } else if (rawFormat === 'short') {
      keyFormat = 'short';
    } else {
      return res.status(422).json({ error: "format must be 'full' or 'short'" });
    }

    const key = tempKeyManager.getOrCreate(ttl);
    const iso = (t) => new Date(t * 1000).toISOString().replace('.000Z', 'Z');
    res.json({
      status: 'ok',
      key_id: key.key_id,
      ttl_seconds: key.ttl_seconds,
      created_at: iso(key.created_at),
      expires_at: iso(key.expires_at),
      mcp_token: key.mcp_token,
      mcp_expires_at: iso(key.expires_at),
      ecdsa: keyFormat === 'short' ? {
        private_key: key.ecdsa_private_hex,
        public_key: key.ecdsa_public_b64
      } : {
        private_key: key.ecdsa_private_key.trim(),
        public_key: key.ecdsa_public_key.trim()
      },
      ecies: keyFormat === 'short' ? {
        private_key: key.ecies_private_key,
        public_key: key.ecies_public_b64
      } : {
        private_key: key.ecies_private_key,
        public_key: key.ecies_public_key
      }
    });
  });

  // 实时状态
  app.get('/api/status', async (req, res) => {
    try {
      const now = Math.floor(Date.now() / 1000);

      // 1. 检查 30 秒防刷缓存是否失效
      if (!Config._status_cache || (now - Config._status_cache_time) > Config.STATUS_CACHE_TTL) {
        if (!Config._status_fetch_promise) {
          Config._status_fetch_promise = systemInfo.getRealtimeInfo().then(data => {
            Config._status_cache = data;
            Config._status_cache_time = Math.floor(Date.now() / 1000);
            Config._status_fetch_promise = null; // 释放锁
            Logger.debug("🔄 [Cache] Status 实时监控缓存已过期，已重新生成度量快照。");
            return data;
          }).catch(err => {
            Config._status_fetch_promise = null; // 释放锁
            throw err;
          });
        }
        await Config._status_fetch_promise;
      } else {
        Logger.debug("📦 [Cache] Status 命中监控缓存。");
      }

      // 同样克隆一份干净的副本丢给前端
      const statusInfo = { ...Config._status_cache };
      res.json(statusInfo);
    } catch (e) {
      res.status(500).json({ status: 'error', message: e.message });
    }
  });

  // 🔄 动态升级与重启 (0.7.3 起, docs/API.MD 十五) —— 管理器协议 · agent 侧。
  // 仅 KISAMA_MANAGED 存在 (管理器拉起) 时可写协议文件; --alone 下 GET 如实返回 mode=alone,
  // 两个 POST 一律 409。POST 仅接受控制端静态密钥签名 (tempkey / MCP 持有者一律 403)
  // —— 升级即替换运行代码, 权限对齐 exec。
  app.get('/api/upgrade', (req, res) => {
    // 升级状态: mode / 当前版本 / 进行中的切换 / 最近一次结果 / 数据目录与暂存路径;
    // switchable / switch_reason: 载荷可替换性预检结论 (只读探测: 目录可写 + 粘滞目录下文件属主), 控制端据此
    // 决定走 upgrade 还是改用 restart
    const data = __kisamaMgr.dir();
    const body = { status: 'ok', mode: data ? 'managed' : 'alone', version: Config.AGENT_VERSION,
      pid: data ? process.pid : null,     // 控制端据此确认"进程确实换过了" (restart 的可靠判据)
      pending: null, last: null, data_dir: null, staging: null,
      switchable: null, switch_reason: null };
    if (data) {
      Object.assign(body, { pending: __kisamaMgr.readJson(__kisamaMgr.path('.switch')),
        last: __kisamaMgr.readJson(__kisamaMgr.path('.last')), data_dir: data, staging: __kisamaMgr.path('.new') },
        __kisamaMgr.payloadSwitchable());
    } else {
      body.message = '当前为 --alone 单进程模式, 不支持在线升级/重启';
    }
    res.json(body);
  });

  app.post('/api/restart', (req, res) => {
    // 请求管理器重启本进程 (响应后退出交棒); 非管理器模式无法自重启
    if (__kisamaMgr.staticKeyRequired(req, res)) return;
    if (!__kisamaMgr.dir()) return __kisamaMgr.unsupported(res);
    __kisamaMgr.requestExit(__kisamaMgr.EXIT_RESTART);
    res.json({ status: 'ok', mode: 'managed', result: 'restarting' });
  });

  app.post('/api/upgrade', async (req, res) => {
    // 触发升级: 校验入参 → 取得升级包 (path 已上传 / url 下载) → 校验 sha256 → 补文件头
    // → 写 .new 与 .switch → 响应后退出交棒, 管理器负责落位、健康门控与失败回滚 (异步, 结果查 GET)
    if (__kisamaMgr.staticKeyRequired(req, res)) return;
    if (!__kisamaMgr.dir()) return __kisamaMgr.unsupported(res);
    const current = Config.AGENT_VERSION;
    const body = parseJsonBody(req.body);
    const bad = (status, code, message) => __kisamaMgr.upgradeError(status, code, message);
    try {
      // 畸形 JSON / 非对象请求体: 明确报 invalid_request (不交给后续字段校验, 五端同码)
      if (!isJsonObjectBody(req.body)) throw bad(422, 'invalid_request', '请求体必须是 JSON 对象');
      const version = String(body.version || '');
      if (!__kisamaMgr.VERSION_RE.test(version)) throw bad(422, 'invalid_version', 'version 仅允许 [0-9A-Za-z._-], 1~32 位');
      const expected = String(body.sha256 || '').trim().toLowerCase();
      if (!/^[0-9a-f]{64}$/.test(expected)) throw bad(422, 'invalid_sha256', 'sha256 必须是 64 位十六进制');
      if (Boolean(body.path) === Boolean(body.url)) throw bad(422, 'invalid_request', 'path 与 url 必须且只能提供一个');
      const overrides = {};
      for (const [k, v] of Object.entries(body.env || {})) {
        if (!__kisamaMgr.HEADER_KEYS.includes(k)) {
          throw bad(422, 'invalid_env', `env 仅允许以下键: ${__kisamaMgr.HEADER_KEYS.join(', ')}`);
        }
        overrides[k] = String(v);
      }
      const cmp = __kisamaMgr.compareVersions(version, current);
      if (cmp < 0 && !body.allow_downgrade) {
        throw bad(422, 'downgrade_not_allowed', `${version} 低于当前 ${current}; 确需降级请带 allow_downgrade=true`);
      }
      if (cmp === 0) return res.json({ status: 'ok', mode: 'managed', result: 'already_current', version: current });
      // 载荷可替换性预检 (进入切换窗口之前): 换不掉就明确拒绝并提示改用 restart, 不做一次注定失败的重启
      const sw = __kisamaMgr.payloadSwitchable();
      if (!sw.switchable) {
        throw bad(409, sw.switch_reason,
          `当前部署位置的载荷无法被替换 (${sw.switch_reason}): 在线升级不可用, 可改用 POST /api/restart 重启当前版本`);
      }
      let raw;
      let actual;
      if (body.path) {
        const src = resolveUpgradePath(body.path);
        if (__kisamaMgrFs.statSync(src).size > __kisamaMgr.MAX_PAYLOAD) throw bad(413, 'too_large', '升级包超过大小上限');
        raw = __kisamaMgrFs.readFileSync(src);
        actual = crypto.createHash('sha256').update(raw).digest('hex');
      } else {
        let parsed = null;
        try { parsed = new URL(String(body.url)); } catch (e) { parsed = null; }
        if (!parsed || !/^https?:$/.test(parsed.protocol)) throw bad(422, 'invalid_url', 'url 仅支持 http/https');
        ({ buffer: raw, sha256: actual } = await downloadUpgrade(parsed.href));
      }
      if (!crypto.timingSafeEqual(Buffer.from(actual, 'hex'), Buffer.from(expected, 'hex'))) {
        throw bad(422, 'sha256_mismatch', `sha256 不符 (实际 ${actual})`);
      }
      raw = __kisamaMgr.prepareText(raw, overrides);
      writeUpgradeNew(raw);
      // 切换标记用抛错版写入: 标记落不了盘就不能交棒 (否则响应了 switching, 管理器却只看到一次普通重启)
      __kisamaMgr.atomicWrite(__kisamaMgr.path('.switch'),
        JSON.stringify({ from: current, to: version, at: Math.floor(Date.now() / 1000) }));
    } catch (e) {
      if (e && e.upgrade) return res.status(e.status).json({ status: 'error', code: e.code, message: e.message });
      Logger.error(`[Upgrade] ❌ 暂存新版本失败: ${e && e.message}`);
      return res.status(500).json({ status: 'error', code: 'stage_failed', message: String((e && e.message) || e) });
    }
    __kisamaMgr.requestExit(__kisamaMgr.EXIT_SWITCH);
    res.json({ status: 'ok', mode: 'managed', result: 'switching', from: current, to: String(body.version) });
  });

  // 命令执行
  // exec 别名路由（0.5.7）：部分平台 WAF/审计规则对路径中的 exec 敏感，
  // 受限环境优先 /api/do，备选 /api/run、/api/work；与 /api/exec 完全等价（签名用实际请求路径）。
  const execHandler = async (req, res) => {
    try {
      let cmd = null;

      if (typeof req.body === 'string') {
        cmd = req.body.trim();
      } else if (req.body && typeof req.body === 'object') {
        cmd = req.body.cmd || '';
      }

      if (!cmd) {
        return res.status(400).json({ status: 'error', message: 'cmd required' });
      }

      const result = await CommandExecutor.execute(cmd, {
        cwd: req.body.cwd,
        env: req.body.env,
        timeout: Config.Rtimeout
      });

      res.json(result);
    } catch (e) {
      res.status(500).json({ status: 'error', message: e.message });
    }
  };
  app.post('/api/exec', execHandler);
  for (const execAlias of ['/api/do', '/api/run', '/api/work']) {
    app.post(execAlias, execHandler);
  }

  // 文件列表
  app.post('/api/file/list', async (req, res) => {
    try {
      const files = await FileManager.listFiles(req.body.path, req.body.recursive);
      res.json({
        status: 'ok',
        count: files.length,
        files
      });
    } catch (e) {
      res.status(500).json({ status: 'error', message: e.message });
    }
  });

  // 文件权限查询
  app.post('/api/file/authority', async (req, res) => {
    try {
      const files = await FileManager.getFilePermissions(req.body.paths || []);
      res.json({
        status: 'ok',
        files
      });
    } catch (e) {
      res.status(500).json({ status: 'error', message: e.message });
    }
  });

  // 文件权限设置
  app.put('/api/file/authority', async (req, res) => {
    try {
      const permissions = req.body.permissions || {};
      const recursive = req.body.recursive === true;

      const result = await FileManager.setFilePermissions(permissions, recursive);
      res.json(result);
    } catch (e) {
      res.status(500).json({ status: 'error', message: e.message });
    }
  });

  // 查看文件内容
  app.post('/api/file/cat', async (req, res) => {
    try {
      const result = await FileManager.readFile(req.body.path);
      res.json(result);
    } catch (e) {
      res.status(500).json({ status: 'error', message: e.message });
    }
  });

  // 上传文件
  app.post('/api/file', async (req, res) => {
    try {
      const result = await FileManager.uploadFile(
        req.body.path,
        req.body.filename,
        req.body.content,
        req.body.chunk_id,
        req.body.total_chunks
      );
      res.json(result);
    } catch (e) {
      res.status(500).json({ status: 'error', message: e.message, reason: fileErrorReason(e) });
    }
  });
  // ============================================================================
  // 🚀 新增：裸二进制流文件上传接口 (显式指定 express.raw 优先解析，规避文本污染)
  // ============================================================================
  app.post('/api/fileraw', express.raw({ type: 'application/octet-stream', limit: '50mb' }), async (req, res) => {
    try {
      // 从 HTTP Header 中提取元数据并执行 URL 安全解码
      const filePath = decodeURIComponent(req.headers['x-file-path'] || '');
      const filename = decodeURIComponent(req.headers['x-file-name'] || '');
      const chunkIdRaw = req.headers['x-chunk-id'];
      const totalChunksRaw = req.headers['x-total-chunks'];

      if (!filePath || !filename) {
        return res.status(400).json({ 
          status: 'error', 
          completed: false, 
          message: 'Missing required custom headers: X-File-Path and X-File-Name',
          reason: 'unknown'
        });
      }

      const chunkId = chunkIdRaw !== undefined ? parseInt(String(chunkIdRaw), 10) : null;
      const totalChunks = totalChunksRaw !== undefined ? parseInt(String(totalChunksRaw), 10) : null;

      // 此时 req.body 已被 express.raw 完美转换为了原生二进制 Buffer 对象
      const buffer = req.body;
      if (!Buffer.isBuffer(buffer)) {
        return res.status(400).json({ 
          status: 'error', 
          completed: false, 
          message: 'Invalid binary stream request body',
          reason: 'unknown'
        });
      }

      // 提交给核心驱动
      const result = await FileManager.uploadFileRaw(filePath, filename, buffer, chunkId, totalChunks);
      res.json(result);
    } catch (e) {
      res.status(500).json({ status: 'error', completed: false, message: e.message, reason: fileErrorReason(e) });
    }
  });
  // 下载文件
  app.post('/api/file/download', async (req, res) => {
    try {
      const result = await FileManager.downloadFile(req.body.path);
      // 🚀 0.5.6: downloadFile 已直返原始 Buffer, 去除 base64 解码往返
      res.set('x-file-size', result.size.toString());
      res.set('x-original-path', result.path);
      res.set('content-type', 'application/octet-stream');
      // 🔐 0.6.1 M10 修复: x-dl-enc:1 且 ≤ DOWNLOAD_ENCRYPT_MAX → AES-GCM(session_key) 容器;
      // 客户端一律按 x-encrypted 响应头分支 (docs/API.MD 端点 9 下载加密契约)。加密失败 fail-closed,
      // 与 JSON 通道模式位规范一致, 绝不静默降级明文。
      if (!Config.DEBUG && req.header('x-dl-enc') === '1' && Config.DOWNLOAD_ENCRYPT_MAX > 0 && result.size <= Config.DOWNLOAD_ENCRYPT_MAX) {
        try {
          const container = cryptoManager.encryptData(result.content, Buffer.from(Config.SESSION_KEY, 'base64'));
          res.set('x-encrypted', 'true');
          return res.send(container);
        } catch (encErr) {
          return res.status(500).json({ status: 'error', message: 'Download encryption failed' });
        }
      }
      return res.send(result.content);
    } catch (e) {
      res.status(500).json({ status: 'error', message: e.message });
    }
  });

  // 删除文件
  app.delete('/api/file', async (req, res) => {
    try {
      let paths = req.body.paths;
      if (!paths || !Array.isArray(paths)) {
        paths = [];
        if (req.body.path) paths.push(req.body.path);
        if (req.body.path2) paths.push(req.body.path2);
      }
      const results = await FileManager.deleteFiles(paths);
      res.json({ status: 'ok', results });
    } catch (e) {
      res.status(500).json({ status: 'error', message: e.message });
    }
  });

  // 移动/重命名文件
  app.put('/api/file', async (req, res) => {
    try {
      const body = req.body || {};
      const results = await FileManager.moveFiles(body.move_map || body);
      res.json(FileManager.batchResult(results));
    } catch (e) {
      res.status(500).json({ status: 'error', message: e.message, reason: fileErrorReason(e) });
    }
  });

  // 复制文件
  app.post('/api/file/cp', async (req, res) => {
    try {
      const results = await FileManager.copyFiles(req.body || {});
      res.json(FileManager.batchResult(results));
    } catch (e) {
      res.status(500).json({ status: 'error', message: e.message, reason: fileErrorReason(e) });
    }
  });

  // 新建目录
  app.post('/api/file/new', async (req, res) => {
    try {
      const result = await FileManager.createDirectory(req.body.path);
      res.json(result);
    } catch (e) {
      res.status(500).json({ status: 'error', message: e.message, reason: fileErrorReason(e) });
    }
  });

  // 压缩 ZIP 文件 (0.5.4, docs/API.MD 端点 12.2)
  app.post('/api/file/zip', async (req, res) => {
    try {
      const body = req.body || {};
      if (!body.path) return res.status(400).json({ error: 'path required', reason: 'unknown' });
      if (!Array.isArray(body.items) || body.items.length === 0) {
        return res.status(400).json({ error: 'items required (non-empty array)', reason: 'unknown' });
      }
      const result = await FileManager.zipItems(body.path, body.items, !!body.flat);
      res.json(result);
    } catch (e) {
      res.status(e.status || 500).json({
        status: 'error', error: e.message, message: e.message,
        reason: e.reason || fileErrorReason(e)
      });
    }
  });

  // 解压 ZIP 文件 (0.5.4, docs/API.MD 端点 12.1)
  app.post('/api/file/unzip', async (req, res) => {
    try {
      const body = req.body || {};
      if (!body.path) return res.status(400).json({ error: 'path required', reason: 'unknown' });
      const result = await FileManager.unzipArchive(
        body.path,
        body.dest_path,
        body.overwrite !== false,
        Array.isArray(body.entries) ? body.entries : null
      );
      res.json(result);
    } catch (e) {
      res.status(e.status || 500).json({
        status: 'error', error: e.message, message: e.message,
        reason: e.reason || fileErrorReason(e)
      });
    }
  });

  // 任务管理
  app.get('/api/task/onetime', (req, res) => {
    res.json(TaskManager.getOnetimeTasks());
  });

  app.post('/api/task/onetime', async (req, res) => {
    try {
      const result = await TaskManager.setOnetimeTasks(req.body);
      res.json(result);
    } catch (e) {
      res.status(e.status || 500).json({ status: 'error', message: e.message });
    }
  });

  app.get('/api/task/cron', (req, res) => {
    res.json(TaskManager.getCronTasks());
  });

  app.post('/api/task/cron', (req, res) => {
    try {
      const result = TaskManager.setCronTasks(req.body);
      res.json(result);
    } catch (e) {
      res.status(500).json({ status: 'error', message: e.message });
    }
  });

  // 任务状态
  app.get('/api/task/status', (req, res) => {
    res.json(TaskManager.getTaskStatus());
  });

  // 一次性任务日志
  app.get('/api/task/log/onetime', (req, res) => {
    let limit = parseInt(req.query.limit, 10) || 50;
    limit = Math.min(Math.max(limit, 1), 100);
    res.json(TaskManager.getOnetimeLogs(limit));
  });

  // 定时任务日志
  app.get('/api/task/log/cron', (req, res) => {
    let limit = parseInt(req.query.limit, 10) || 50;
    limit = Math.min(Math.max(limit, 1), 100);
    res.json(TaskManager.getCronLogs(limit));
  });

  // 清空一次性任务日志
  app.delete('/api/task/log/onetime', (req, res) => {
    res.json(TaskManager.clearOnetimeLogs());
  });

  // 清空定时任务日志
  app.delete('/api/task/log/cron', (req, res) => {
    res.json(TaskManager.clearCronLogs());
  });

  // 日志统计
  app.get('/api/task/log/summary', (req, res) => {
    res.json(TaskManager.getLogSummary());
  });

  // 手动触发一次性任务
  app.post('/api/task/onetime/execute', async (req, res) => {
    try {
      const result = await TaskManager.executeOnetimeTasks();
      res.json(result);
    } catch (e) {
      res.status(500).json({ status: 'error', message: e.message });
    }
  });

  // ============================================================================
  // 🚀 Argo 临时隧道管理 (复用 cftunnel-product.js 的 Quick Tunnel 协议实现)
  // ============================================================================
  const argoTunnelLogger = {
    debug: (...parts) => Logger.debug(parts.join(' ')),
    info: (...parts) => Logger.info(parts.join(' ')),
    warning: (...parts) => Logger.warn(parts.join(' '))
  };
  const argoTunnelManager = new ArgoTunnelManager(argoTunnelLogger);

  // KMODE=3: kisama-hub 出站隧道 (docs/API.MD 十二); KHUB/KNAME 缺失或非法时告警并保持普通启动。
  // 0.6.6 续批: 引入 HubTunnelRegistrar 注册表 — KMODE=3 静态项 (source=startup) 与动态注册项
  // (source=dynamic, 持久化于 kstore data.hubregs) 共存, GET/POST/DELETE /api/hub 管理。
  // start 统一延迟到 listen 回调 (回环目标就绪后), 恢复的动态注册项也在此点启动。
  const hubRegistrar = new HubTunnelRegistrar(argoTunnelLogger);
  const hubPendingRestore = [];   // kstore 恢复的动态注册项 (restoreFromStore 后填充, listen 回调执行)
  let hubTunnelManager = null;
  if (Config.KMODE === '3') {
    const nameErr = hubKnameError(Config.KNAME);
    if (!Config.KHUB) {
      Logger.warn('[KMODE3] ⚠️ KHUB 未设置, KMODE=3 未生效 (本地服务照常)');
    } else if (nameErr) {
      Logger.warn(`[KMODE3] ⚠️ ${nameErr}, KMODE=3 未生效 (本地服务照常)`);
    } else {
      if (!Config.KHUB_PORTS.length) {
        Logger.info('[KMODE3] 💡 KHUB_PORTS 未配置, 端口反代已禁用 (仅中继 /api 与终端)');
      }
      const manager = new HubTunnelManager(Config.KHUB, Config.KNAME, Config.PORT, Config.KHUB_PORTS, argoTunnelLogger, 'startup', Config.KHUB_GROUP);
      hubRegistrar.items.set(Config.KNAME.trim().toLowerCase(), manager); // 启动项不等待连接, 直接入表
      hubTunnelManager = manager;  // 兼容字段: GET /api/hub 的 tunnel 指向静态实例
    }
  }

  const persistHubregs = () => {
    // 注册表状态落盘到 kstore data.hubregs (KSTORE 未启用时 false, 注册仅内存)
    return TaskStore.saveHubregs(hubRegistrar.list().map((r) => ({ hub: r.hub, kname: r.kname, ports: r.ports, group: r.group })));
  };

  // 查询临时隧道列表
  app.get('/api/argo', (req, res) => {
    const tunnels = argoTunnelManager.list();
    res.json({ status: 'ok', count: tunnels.length, tunnels });
  });

  // KMODE=3 / 动态注册的 kisama-hub 隧道状态 (docs/API.MD 十二 12.8/12.10)。
  // additive 兼容: tunnel = KMODE=3 静态实例快照 (无则 null); registrations = 注册表全量列表。
  // 该端点走验签 (非白名单)
  app.get('/api/hub', (req, res) => {
    const registrations = hubRegistrar.list();
    if (!hubTunnelManager && registrations.length === 0) {
      return res.json({ status: 'ok', enabled: false, message: '无 hub 注册 (KMODE=3 或 POST /api/hub 动态注册)' });
    }
    res.json({
      status: 'ok',
      enabled: registrations.length > 0,
      tunnel: hubTunnelManager ? hubTunnelManager.snapshot() : null,
      registrations
    });
  });

  // 动态注册到 kisama-hub (docs/API.MD 端点 12.10): 同步等待注册结果 (15s), 永久性错误
  // (invalid_name/name_taken/full) 不保留注册项, 网络类失败保留并继续退避 (500, 后查 GET)。
  // 注册成功立即落盘 kstore data.hubregs (KSTORE 启用时), 重启自动恢复; 未启用 persisted=false。
  app.post('/api/hub', async (req, res) => {
    const body = parseJsonBody(req.body) || {};
    const hubUrl = normalizeHubUrl(body.hub);
    if (!/^https?:\/\//i.test(hubUrl)) {
      return res.status(422).json({ status: 'error', code: 'invalid_hub', message: 'hub 必须以 http:// 或 https:// 开头' });
    }
    const ports = Array.isArray(body.ports) ? body.ports.filter((p) => Number.isInteger(p) && p >= 1 && p <= 65535) : [];
    // group 节点分组 (0.6.10 起, 可选): 非法 422 invalid_group 不保留注册项 (校验契约同 12.4)
    const grpErr = hubGroupError(body.group);
    if (grpErr) {
      return res.status(422).json({ status: 'error', code: 'invalid_group', message: grpErr });
    }
    const { snapshot, code, message } = await hubRegistrar.register(hubUrl, String(body.kname || ''), ports, 'dynamic', 15000, String(body.group || '').trim().toLowerCase());
    if (code === null || code === 'unreachable') {
      // 注册端口并入 HUB 组运行时白名单 (0.6.7 续批六分组口径, docs/API.MD 12.9/11.2.8): 注册项
      // 成立 (含退避中) 即生效, 永久拒绝 (invalid_name/name_taken/full) 不并入; DELETE
      // /api/proxy/config?scope=hub 可整体收回, hubregs 恢复路径不重新并入 (与管理动作一致)
      if (ports.length) {
        proxyMergeRuntimePorts(PROXY_GROUP_HUB, ports);
        TaskStore.saveProxyports(proxyGroupsSnapshot());
      }
    }
    if (code === null) {
      const persisted = persistHubregs();
      return res.json({ status: 'ok', persisted, registration: snapshot });
    }
    if (code === 'unreachable') {
      // 网络类失败: 注册项保留继续退避 (意图落盘), 状态后查 GET /api/hub
      const persisted = persistHubregs();
      return res.status(500).json({ status: 'error', persisted, code, message, registration: snapshot });
    }
    const httpCode = code === 'name_taken' || code === 'full' ? 409 : 422;
    res.status(httpCode).json({ status: 'error', persisted: false, code, message, registration: snapshot });
  });

  // 注销一条注册 (stop 隧道 + 移出注册表 + 落盘同步删除); 未注册 → 404
  app.delete('/api/hub', (req, res) => {
    const body = parseJsonBody(req.body) || {};
    const kname = String(body.kname || '');
    const removed = hubRegistrar.unregister(kname);
    if (!removed) {
      return res.status(404).json({ status: 'error', message: `KNAME ${kname} 未注册` });
    }
    const persisted = persistHubregs();
    res.json({ status: 'ok', persisted, removed });
  });

  // 📡 反代白名单配置 (0.6.7 续批六分组口径, docs/API.MD 11.2.8): 验签管理端点 (中间件 bypass
  // 排除本路径); 注册在 /api/proxy/:port 之前 (express 顺序匹配, 避免 "config" 被当作端口段);
  // GET 返回 HUB 组/本地组各自 env/运行时/聚合三视图; POST scope 选组 ("local"|"hub", 缺省 local)
  // 整体覆盖; DELETE 无 scope 清两组回落各自 env, ?scope= 只清一组 (KSTORE data.proxyports 持久化)
  app.get('/api/proxy/config', (req, res) => {
    const st = TaskStore.state;
    res.json({
      status: 'ok',
      hub: { env_ports: [...new Set(Config.KHUB_PORTS || [])].sort((a, b) => a - b),
             runtime_ports: proxyRuntimePorts(PROXY_GROUP_HUB),
             effective_ports: proxyEffectivePorts(PROXY_GROUP_HUB) },
      local: { env_ports: [...new Set(Config.KPROXY_PORTS || [])].sort((a, b) => a - b),
               runtime_ports: proxyRuntimePorts(PROXY_GROUP_LOCAL),
               effective_ports: proxyEffectivePorts(PROXY_GROUP_LOCAL) },
      kstore_enabled: !!(st && st.enabled && !st.locked)
    });
  });
  app.post('/api/proxy/config', (req, res) => {
    const body = parseJsonBody(req.body) || {};
    const scope = body.scope || PROXY_GROUP_LOCAL;
    if (scope !== PROXY_GROUP_HUB && scope !== PROXY_GROUP_LOCAL) {
      return res.status(422).json({ status: 'error', code: 'invalid_scope',
        message: 'scope 必须为 "local" 或 "hub"' });
    }
    if (!Array.isArray(body.ports)) {
      return res.status(422).json({ status: 'error', code: 'invalid_ports',
        message: 'ports 必须为端口数组, 如 {"ports":[7788,9090]}' });
    }
    proxySetRuntimePorts(scope, body.ports);
    const persisted = TaskStore.saveProxyports(proxyGroupsSnapshot());
    res.json({ status: 'ok', persisted, scope, runtime_ports: proxyRuntimePorts(scope),
               effective_ports: proxyEffectivePorts(scope) });
  });
  app.delete('/api/proxy/config', (req, res) => {
    const scope = req.query.scope || '';
    if (scope && scope !== PROXY_GROUP_HUB && scope !== PROXY_GROUP_LOCAL) {
      return res.status(422).json({ status: 'error', code: 'invalid_scope',
        message: 'scope 必须为 "local" 或 "hub"' });
    }
    for (const grp of (scope ? [scope] : [PROXY_GROUP_HUB, PROXY_GROUP_LOCAL])) {
      proxySetRuntimePorts(grp, []);
    }
    const persisted = TaskStore.saveProxyports(proxyGroupsSnapshot());
    res.json({ status: 'ok', persisted, scope: scope || 'all',
               hub: { runtime_ports: proxyRuntimePorts(PROXY_GROUP_HUB),
                      effective_ports: proxyEffectivePorts(PROXY_GROUP_HUB) },
               local: { runtime_ports: proxyRuntimePorts(PROXY_GROUP_LOCAL),
                        effective_ports: proxyEffectivePorts(PROXY_GROUP_LOCAL) } });
  });

  // 📡 本地端口反代路由 (0.6.7, docs/API.MD 11.2): 不注册 hub 时, 控制端经 agent 自身
  // 路由访问本机端口 HTTP 服务。语义与 hub /{KNAME}/{PORT}/* 对齐: 本地组白名单
  // (env KPROXY_PORTS ∪ 本地运行时, 缺省空=禁用, 拒绝不发起连接无扫描侧信道)、缓冲全量、
  // KISAMA_HUB_MAX_BODY 双向限制; 回环转发核心与 hub req 帧共用 relayLoopbackHttp (一份实现两处消费)。
  const proxyRelayHandler = async (req, res) => {
    const port = parseInt(req.params.port, 10);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      return res.status(404).json({ status: 'error', code: 'invalid_port',
        message: `端口必须为 1-65535 的整数: ${req.params.port}` });
    }
    const headers = { ...req.headers };
    // agent 认证头不透传上游服务 (防密钥材料泄漏); hub 路径无此风险 (帧内无认证头)
    for (const h of PROXY_STRIPPED_AUTH_HEADERS) delete headers[h];
    const clientIp = (req.socket && req.socket.remoteAddress) || '';
    let status, respHeaders, upstream;
    try {
      // 流式转发原语 (0.6.7): 响应边收边回传, 响应体不受 KISAMA_HUB_MAX_BODY 限制 (SSE/大文件);
      // 白名单/请求体超限错误在响应头发出前抛出, 可回 JSON 错误体
      const prepared = relayLoopbackPrepare({
        port, whitelist: proxyEffectivePorts(PROXY_GROUP_LOCAL), method: req.method,
        path: '/' + (req.params[0] || ''),
        query: req.url.includes('?') ? req.url.slice(req.url.indexOf('?') + 1) : '',
        headers, body: req.body || Buffer.alloc(0),
        maxBody: Math.max(1, Config.KISAMA_HUB_MAX_BODY),
        relayTimeout: Math.max(5, Config.KISAMA_HUB_RELAY_TIMEOUT) * 1000,
        forwardedFor: clientIp || undefined,
      });
      ({ status, headers: respHeaders, res: upstream } = await httpRequestStream(
        req.method, prepared.url, prepared.headers, req.body || Buffer.alloc(0),
        Math.max(5, Config.KISAMA_HUB_RELAY_TIMEOUT) * 1000));
    } catch (err) {
      const code = err && err.relayCode ? err.relayCode : 'loopback_unreachable';
      const httpCode = code === 'port_not_allowed' ? 403 : (code === 'body_too_large' ? 413 : 502);
      return res.status(httpCode).json({ status: 'error', code,
        message: String((err && err.message) || err).slice(0, 300) });
    }
    res.status(status).set(filterProxyResponseHeaders(respHeaders)).flushHeaders();
    upstream.on('error', () => { if (!res.writableEnded) res.destroy(); });
    upstream.pipe(res);
  };
  // 📡 同路径 upgrade 嗅探 (0.6.7 续批三, Owner 拍板仅 py/js, docs/API.MD 11.2.6): 浏览器应用
  // 从页面 URL 派生 WS 地址, upgrade 与 HTTP 反代同路径直达 —— 同一 proxyWsRelayHandler 泵。
  // express-ws 机制 (实锤): upgrade 请求由 ws 包拦截后改写 url 加 /.websocket 后缀注入同一
  // 条 express 层栈, ws 路由实为 <route>/.websocket 的 GET 层 —— 必须注册在 app.all 之前,
  // 否则 upgrade 先被 HTTP 层吞掉; 普通 HTTP 不匹配 /.websocket 后缀, 落回 app.all (共存不
  // 互吞)。java/java11 的 Spark/Jetty WebSocketServlet 按路径前缀整树接管、与 HTTP 路由结
  // 构性二选一 (同路径实测 upgrade 被吞成 :port="ws" 404), 不支持同路径 —— 保持
  // /api/proxyws 专前缀 (URL 契约按端分叉, 矩阵如实标注)。
  app.ws('/api/proxy/:port/*', proxyWsRelayHandler);
  app.ws('/api/proxy/:port', proxyWsRelayHandler);
  app.all('/api/proxy/:port', proxyRelayHandler);
  app.all('/api/proxy/:port/*', proxyRelayHandler);

  // 📡 本地端口反代 WS 透传路由 (0.6.7, handler 见模块级 proxyWsRelayHandler)
  app.ws('/api/proxyws/:port/*', proxyWsRelayHandler);
  app.ws('/api/proxyws/:port', proxyWsRelayHandler);

  // 查询临时隧道列表
  app.get('/api/argo', (req, res) => {
    const tunnels = argoTunnelManager.list();
    res.json({ status: 'ok', count: tunnels.length, tunnels });
  });

  // 创建临时隧道
  app.post('/api/argo', async (req, res) => {
    try {
      const body = parseJsonBody(req.body);
      let port = body.port;
      if (port === undefined || port === null || port === '') {
        port = Config.PORT;
      }
      const portNum = Number(port);
      if (!Number.isInteger(portNum) || portNum < 1 || portNum > 65535) {
        return res.status(422).json({
          status: 'error',
          created: false,
          port,
          message: 'port must be an integer between 1 and 65535'
        });
      }
      const tunnel = await argoTunnelManager.create(
        portNum,
        body.duplicate === true,
        // 🚦 quic 字段按隧道选择边缘传输 (缺省 h2): 接受 true/1/'true', 其余按 h2
        body.quic === true || body.quic === 1 || String(body.quic).toLowerCase() === 'true',
        // 0.6.8 动态绑定 shz.al 上报 (docs/API.MD 十): shz=true 或 shz_name/shz_key 任一非空即创建后绑定
        {
          source: 'api',
          shz: body.shz === true || body.shz === 1 || String(body.shz).toLowerCase() === 'true',
          shzName: (body.shz_name === undefined || body.shz_name === null || body.shz_name === '') ? null : body.shz_name,
          shzKey: (body.shz_key === undefined || body.shz_key === null || body.shz_key === '') ? null : body.shz_key
        }
      );
      res.json({
        status: 'ok',
        created: true,
        tunnel_domain: tunnel.tunnelDomain,
        port: tunnel.port,
        created_at: tunnel.createdAt,
        transport: tunnel.transport,
        tunnel_status: tunnel.status || 'alive',
        last_error: tunnel.lastError ?? null,
        last_error_at: tunnel.lastErrorAt ?? null,
        consecutive_failures: tunnel.consecutiveFailures || 0,
        shz_name: tunnel.shzName ?? null,
        shz_url: tunnel.shzName ? 'https://shz.al/~' + tunnel.shzName : null
      });
    } catch (e) {
      res.status(e.status || 500).json({
        status: 'error',
        created: false,
        port: e.port ?? null,
        message: e.message
      });
    }
  });

  // 删除临时隧道
  app.delete('/api/argo', async (req, res) => {
    try {
      const body = parseJsonBody(req.body);
      const port = body.port;
      const portNum = Number(port);
      if (port === undefined || port === null || port === '' || !Number.isInteger(portNum) || portNum < 1 || portNum > 65535) {
        return res.status(422).json({
          status: 'error',
          deleted: 0,
          port: port ?? null,
          message: 'port is required and must be an integer between 1 and 65535'
        });
      }
      const result = await argoTunnelManager.remove(portNum, body.tunnel_domain);
      if (result.status === 'ok') {
        return res.json({ status: 'ok', deleted: result.deleted, port: portNum, tunnels: result.tunnels });
      }
      return res.status(result.status).json({
        status: 'error',
        deleted: 0,
        port: portNum,
        message: result.message
      });
    } catch (e) {
      res.status(500).json({ status: 'error', deleted: 0, message: e.message });
    }
  });

  // 0.6.8: 给已启动隧道绑定 shz.al 上报 (docs/API.MD 十) — 上报名/管理密钥缺省派生
  // (KNAME-端口 / 上报名+"123"), shz_name/shz_key 显式覆盖; KMODE 自建隧道不可绑定
  app.post('/api/argo/bind', async (req, res) => {
    try {
      const body = parseJsonBody(req.body);
      const port = body.port;
      const portNum = Number(port);
      if (port === undefined || port === null || port === '' || !Number.isInteger(portNum) || portNum < 1 || portNum > 65535) {
        return res.status(422).json({
          status: 'error',
          bound: false,
          port: port ?? null,
          message: 'port is required and must be an integer between 1 and 65535'
        });
      }
      const result = await argoTunnelManager.bind(
        portNum,
        (body.tunnel_domain === undefined || body.tunnel_domain === null || body.tunnel_domain === '') ? null : body.tunnel_domain,
        (body.shz_name === undefined || body.shz_name === null || body.shz_name === '') ? null : body.shz_name,
        (body.shz_key === undefined || body.shz_key === null || body.shz_key === '') ? null : body.shz_key
      );
      if (result.status === 'ok') {
        return res.json(result);
      }
      return res.status(result.status).json({
        status: 'error',
        bound: false,
        port: portNum,
        message: result.message
      });
    } catch (e) {
      res.status(500).json({ status: 'error', bound: false, message: e.message });
    }
  });

  // 0.6.8: 解绑指定隧道的 shz.al 上报 — 保留隧道, 清持久化条目, 远端记录异步删除
  app.delete('/api/argo/bind', async (req, res) => {
    try {
      const body = parseJsonBody(req.body);
      const port = body.port;
      const portNum = Number(port);
      if (port === undefined || port === null || port === '' || !Number.isInteger(portNum) || portNum < 1 || portNum > 65535) {
        return res.status(422).json({
          status: 'error',
          bound: false,
          port: port ?? null,
          message: 'port is required and must be an integer between 1 and 65535'
        });
      }
      const result = await argoTunnelManager.unbind(
        portNum,
        (body.tunnel_domain === undefined || body.tunnel_domain === null || body.tunnel_domain === '') ? null : body.tunnel_domain
      );
      if (result.status === 'ok') {
        return res.json(result);
      }
      return res.status(result.status).json({
        status: 'error',
        bound: false,
        port: portNum,
        message: result.message
      });
    } catch (e) {
      res.status(500).json({ status: 'error', bound: false, message: e.message });
    }
  });

  // WebSocket终端
  Logger.debug('Setting up WebSocket terminal route...');
  app.ws('/api/ws/*', async (ws, req) => {
    // req.params[0] 会捕获 '*' 匹配到的具体路径部分
    // 例如请求 /api/ws/terminal/user1，req.params[0] 就是 'terminal/user1'
    const subPath = req.params[0];
    
    Logger.debug(`WebSocket request URL: ${req.url}`);
    Logger.debug(`Matched Sub-path: ${subPath}`);

    const requestId = req.query.request_id;
    const token = req.query.token;
    // meta=1: 面板可解析控制帧, 请求 welcome 元数据帧; incognito=1: 请求原生无痕会话
    const metaFlag = req.query.meta === '1';
    const incognitoFlag = req.query.incognito === '1';

    Logger.debug(`WebSocket connection attempt with request_id: ${requestId}`);

    if (!requestId) {
      Logger.debug('Closing connection due to missing request_id');
      ws.close(1008, "Missing request_id");
      return;
    }

    // WSS 降级模式(token 认证)：token 必须等于 HMAC(SESSION_KEY) 降级令牌（常数时间比较）。
    // 🔐 安全修复：不再接受"agent 公钥"作 token —— 该值可被任意 Noise 握手发起方从 msg2 解出。
    if (token) {
      const expect = Config.wsDowngradeToken();
      const tokBuf = Buffer.from(String(token), 'utf-8');
      const expBuf = Buffer.from(expect, 'utf-8');
      const tokOk = tokBuf.length === expBuf.length && crypto.timingSafeEqual(tokBuf, expBuf);
      if (!tokOk) {
        Logger.warn(`[终端会话 ${requestId}] 🚨 认证失败，非法 Token！`);
        ws.close(1008, "Authentication failed: Invalid Token");
        return;
      }
    }

    const handler = new TerminalSessionHandler();
    await handler.startSession(ws, requestId, token, metaFlag, incognitoFlag);
  });
  Logger.debug('WebSocket route configured');

  // 💾 任务持久化恢复 (0.5.7, docs/API.MD 7.1): listen 之前恢复, 离线自治
  TaskManager.restoreFromStore();

  // 📡 反代运行时白名单恢复 (0.6.7 续批六分组口径, docs/API.MD 11.2.8): kstore data.proxyports
  // → 两组运行时列表 (getProxyports 恒返回对象形状, 旧平铺形状已在 load 兼容归入本地组)
  const restoredProxyports = TaskStore.getProxyports();
  if (restoredProxyports.hub.length || restoredProxyports.local.length) {
    if (restoredProxyports.hub.length) proxySetRuntimePorts(PROXY_GROUP_HUB, restoredProxyports.hub);
    if (restoredProxyports.local.length) proxySetRuntimePorts(PROXY_GROUP_LOCAL, restoredProxyports.local);
    Logger.info(`[ProxyRoute] 💡 已恢复反代运行时白名单: HUB 组 ${restoredProxyports.hub.length} 个, 本地组 ${restoredProxyports.local.length} 个`);
  }

  // 0.6.6 续批: kstore data.hubregs 的动态注册项读取暂存 (listen 回调统一启动——
  // 回环目标 (自身 HTTP 服务) 就绪后才拨本地; 与 KMODE=3 静态项同点)
  for (const reg of TaskStore.getHubregs()) {
    hubPendingRestore.push(reg);
  }

  // 启动服务器
  Logger.debug('Starting HTTP server...');
  const server = app.listen(Config.PORT, Config.HOST, () => {
    mcpServer = server;
    __kisamaMgr.notifyReady(Config.AGENT_VERSION);   // 监听已建立: 管理器据此判定启动成功 (docs/API.MD 十五)
    Logger.debug(`🚀 Kisama Agent Node.js v${Config.AGENT_VERSION} started on ${Config.HOST}:${Config.PORT}`);
    Logger.debug('Server listening successfully');
    // KMODE=1: 隧道 + 域名文件 + stdin 监听; KMODE=2: 隧道 + shz.al 静默上报 (docs/API.MD 第九节)
    // KMODE=2 但 KNAME 缺失/非法时退化为普通启动 (等同 KMODE=0)
    if (Config.KMODE === '1' || (Config.KMODE === '2' && KModeController.knameValid())) {
      KModeController.activate(argoTunnelManager);
    }
    // 📡 argo shz.al 绑定恢复 (0.6.8, docs/API.MD 十/7.1): kstore data.argobinds →
    // 逐条新建隧道 (source='restore') 并按持久化名称绑定上报 — 上报地址分毫不差;
    // KMODE=1/2 自建隧道不进该体系 (语义冲突防护), 端口被占用/创建失败仅告警、kstore 条目保留
    for (const bind of TaskStore.getArgobinds()) {
      argoTunnelManager.create(bind.port, false, false, { source: 'restore' })
        .then(() => argoTunnelManager.bind(bind.port, null, bind.name, bind.key ?? null))
        .then((res) => {
          if (res && res.status === 'ok') {
            Logger.info(`[ArgoBind] ✅ 已恢复绑定: ${bind.name} (port ${bind.port})`);
          } else {
            Logger.warn(`[ArgoBind] ⚠️ 恢复绑定 ${bind.name} (port ${bind.port}) 失败 (${res && res.message}), 条目保留`);
          }
        })
        .catch((e) => Logger.warn(`[ArgoBind] ⚠️ 恢复绑定 ${bind.name} (port ${bind.port}) 失败 (${e.message}), 条目保留`));
    }
    // KMODE=3: kisama-hub 出站隧道启动 (server 就绪后, 回环目标可达)
    if (Config.KMODE === '3' && hubTunnelManager) {
      hubTunnelManager.start();
    }
    // 启动任务子类型恢复: kstore hubregs 的动态注册项在此统一启动 (静态项 kname 冲突时跳过告警)
    for (const reg of hubPendingRestore) {
      const normKname = String(reg.kname || '').trim().toLowerCase();
      if (hubRegistrar.get(normKname)) {
        Logger.warn(`[KMODE3] ⚠️ 恢复注册项 ${normKname} 与静态项 KNAME 冲突, 跳过 (kstore 条目保留)`);
        continue;
      }
      const manager = new HubTunnelManager(reg.hub, reg.kname, Config.PORT, reg.ports, argoTunnelLogger, 'dynamic', reg.group);
      hubRegistrar.items.set(normKname, manager);
      manager.start();
      Logger.info(`[KMODE3] ✅ 已恢复动态注册项: ${normKname} → ${reg.hub}`);
    }
    // 🐚 启动即预取 pty 降级链 (linux 与 Bun; 含缺二进制时的自愈补装), 首个终端会话零等待;
    //    失败只记日志, 会话到来时回落管道模式
    if (!pty && !ptyUnavailableReason) {
      ensurePty().catch(() => {});
    }
    // 🐚 shell 解析与环境自举在后台进行 (系统无 shell 时从 Alpine minirootfs 自举, 需联网): 不阻塞监听;
    //    结论出来后打一行 [env] 汇总 (与 baseinfo.caps 同源)
    Shell.ensure().then((found) => {
      logEnvironmentSummary();
      if (!found) {
        Logger.warn(`[env] 无可用 shell (${Shell.reason || 'none'}): exec 与终端不可用 —— 可设 EXEC_SHELL=<shell 路径>,`
          + ' 或检查出网与 KISAMA_ROOTFS 设置');
      }
    }).catch(() => {});
  });

  // 监听失败 (端口被占 EADDRINUSE / 地址不可用等): 明确报错并非零退出。此前没有监听 error 事件, 它会
  // 击穿到 uncaughtException, 只留一句不带错误对象的标题, 管理器与平台看到的只是进程莫名消失
  server.on('error', (err) => {
    Logger.fatal(`HTTP 监听失败 ${Config.HOST}:${Config.PORT}:`, err);
    process.exit(1);
  });

  // 优雅关闭
  process.on('SIGINT', () => {
    Logger.debug('Shutting down...');
    server.close();
    process.exit(0);
  });
  
  Logger.debug('SIGINT handler registered');
  } catch (err) {
    Logger.fatal('Fatal error in main():', err);
    process.exit(1);
  }
}

// 启动应用。入口判定统一走文件末尾的 __kisamaIsEntryPoint() (直接执行 / ts-node 入口); main() reject 时带
// 堆栈非零退出 —— 此前只打一行标题就以退出码 0 结束, 平台侧表现为"静默退出"
if (__kisamaIsEntryPoint()) {
  main().catch((err) => {
    Logger.fatal('main() 未捕获异常, 进程退出:', err);
    process.exit(1);
  });
}

module.exports = { main, loadCurves, Config, Logger, CryptoManager, SystemInfoCollector, CommandExecutor, FileManager, fileErrorReason, TaskManager, TaskStore, ArgoTunnelManager, argoBackoffSeconds, argoTruncateError, argoRetryBaseSeconds, argoRetryMaxSeconds, argoReregisterAfter, argoBindName, argoBindKey, argoBindError, KModeController, HubTunnelManager, HubWSStream, HubRegisterError, HubTunnelRegistrar, hubKnameError, hubPublicUrlError, hubGroupError, isShzalHubAlias, shzalHubAliasError, validateResolvedHubUrl, resolveShzalHubUrl, deriveHubWsUrl, filterLoopbackHeaders, hubBackoffSeconds, parseHubPorts, PROXY_STRIPPED_AUTH_HEADERS, makeRelayError, httpRequestRaw, httpRequestStream, relayLoopbackPrepare, filterProxyResponseHeaders, relayLoopbackHttp, proxyRuntimePorts, proxyEffectivePorts, proxySetRuntimePorts, proxyMergeRuntimePorts, proxyGroupsSnapshot, cleanPortList, PROXY_GROUP_HUB, PROXY_GROUP_LOCAL, PROXY_RUNTIME_PORTS, proxyWsRelayHandler, ZipArchiver, TempKeyManager, SecureDns, installDnsHook, patchDnsLookup, QuicConnection, QuicSession, QuicTlsClient, QuicKeys, QuicReader, quicInitialKeys, quicNextKeys, quicWriteVarint, quicReadVarint, quicDecodePacketNumber, quicApplyProtection, quicRemoveProtection, quicEncodeTransportParameters, quicDecodeTransportParameters, quicEncodeAck, quicRangesFromAck, hkdfExpandLabel, CapnpBuilder, capnpMessages, capnpWords, capnpStruct, capnpText, capnpStructList, capnpReturnResult, capnpConnectRequest, capnpConnectResponse, connectEdgeQuic, buildQuicRequest, verifyEdgeQuicCertificate, QUIC_DATA_STREAM_PREAMBLE, QUIC_SERVER_NAME, QUIC_ALPN, __ptySelector: { detectLinuxLibc, ptyCandidateOrder, probePtyModule, ensurePty, selectPtyImplementation, qwqoPlatformBinaryPath, isBunRuntime, PTY_QWQO_VERSION, PTY_CLOSE_REASON, SHELL_CLOSE_REASON, SPAWN_CLOSE_REASON, BOOTSTRAP_CLOSE_REASON, getState: () => ({ ready: !!pty, reason: ptyUnavailableReason, impl: ptyImplName }),
      ensurePtyDeps, ptyDepSpecs, ptyPackageManager, ptyLoadFailureIsIncomplete, agentDataDirs, resetPtyDeps: () => { _ptyDepsTried = false; _ptyDepsState = 'idle'; _ptyDepsDir = null; },
      getDepsState: () => ({ state: _ptyDepsState, dir: _ptyDepsDir }) }, __hostEnv: { Shell, splitArgv, shellQuote, RootfsBootstrap, rootfsExtractTar, rootfsInflate, httpsFetch, parseSha256File, hostCapabilities, SHELL_WAIT_MS, ROOTFS_CA_BUNDLES, ROOTFS_RETRY_MS }, __kisamaMgr };   // __kisamaMgr: 管理器协议助手 (0.7.3), 供离线单测使用
}

// ==================== 入口判定 (单文件双模式共用) ====================
// 直接执行: require.main === module (常规 node / bun 直启, 管理器分支只认这一种 —— 子进程要以纯文件路径拉起)。
// 加载 agent 的入口判定另含 ts-node 入口 (require.main 是其加载器)。
// 不设 "process.argv[1] 等于本文件" 一类兜底: 被包装器 require 加载时 argv[1] 是包装器路径 (命中不了), 而本仓
// 单测的 `node -e "<script>" <agent.js 路径>` 把 agent.js 当库引用 (argv[1] 恰是本文件) 会被误判成入口而自启 ——
// 被单测 / 别的程序当库引用时必须不自启
function __kisamaIsDirectRun() {
  return require.main === module;
}

function __kisamaIsEntryPoint() {
  if (__kisamaIsDirectRun()) return true;
  const mainFile = require.main && require.main.filename;
  return typeof mainFile === 'string' && mainFile.includes('ts-node');
}

// 不带 --alone 的直接执行 = 管理器模式; 其余情况 (--alone / ts-node 入口 / 被 require 引入) → 加载 agent。
// 分流在文件末尾执行
if (__kisamaIsDirectRun() && !process.argv.slice(2).includes('--alone')) {
  const userArgs = process.argv.slice(2).filter((a) => a !== '--alone');
  __kisamaMgr.main(userArgs).then((code) => { process.exit(code); }).catch((e) => {
    // 看护循环自身有异常兜底, 走到这里的是其之外的错误 (如数据目录判定抛错): 留全堆栈后非零退出
    __kisamaMgr.logError(`管理器异常退出: ${e && e.stack || e}`);
    process.exit(1);
  });
} else {
  __kisamaLoadAgent();   // 管理器模式不走到这里: 本进程只有 __kisamaMgr 在跑
}