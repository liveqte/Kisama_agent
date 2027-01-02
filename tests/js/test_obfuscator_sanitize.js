// tools/obfuscator.js (npm 发布清洗工具) 单测: 以 js/agent.js 为输入验证清洗器的三处状态机缺陷不再复发。
// 工具本身是脚本 (末尾直接 main()), 这里读到它的源码、去掉入口调用后在隔离上下文里求值, 取出内部函数。
// 1. regexAllowed 的判据是"最近一个非空白字符": `) /` 里的除号不得被当成正则起始 (曾吞掉整行与模板收尾反引号)
// 2. 字面量里的非 ASCII 改写成 \uXXXX 转义 (不再删除): 产物纯 ASCII, 且提示文案的值逐字不变
// 3. assertNoComments 能跳过插值里嵌套的模板字符串: 模板文本中的 "http://" 不再被误报为行注释
// 4. 端到端: 清洗 js/agent.js → 三项断言 → 追加打包期兼容层 → 语法可解析; -n 品牌替换同样成立
// 5. 修复前对照: 设 KISAMA_TEST_OBFUSCATOR_OLD=<旧版 tools/obfuscator.js 路径> 时, 用同一组最小用例证明旧版确实失败
//    (tools/obfuscator.js 现已不入库; 最后入库的版本可由 `git show 7cd4b2b^:tools/obfuscator.js` 取得)
// 运行: node tests/js/test_obfuscator_sanitize.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const TOOL = path.join(__dirname, '..', '..', 'tools', 'obfuscator.js');
const SRC = path.join(__dirname, '..', '..', 'js', 'agent.js');
const X = require(path.join(__dirname, '..', '..', 'tools', 'js_build_extras.js'));

// tools/obfuscator.js 不入库 (本地 npm 发布清洗工具): 干净 checkout (如 GitHub Actions e2e 矩阵) 上跳过
if (!fs.existsSync(TOOL)) {
  console.log('⏭ SKIP: tools/obfuscator.js 未入库, 跳过 (npm 发布清洗工具, 仅本机构建时存在)');
  process.exit(0);
}

// 加载清洗工具的源码 (去掉入口调用), 在隔离上下文里求值并取出内部函数。file 缺省为仓库里的当前版本
function loadTools(file = TOOL) {
  const code = fs.readFileSync(file, 'utf8').replace(/\nmain\(\);\s*$/, '\n');
  const exportTail = '\n;({ sanitize, assertAscii, assertNoComments, replaceBrand });\n';
  const ctx = { require, __dirname: path.dirname(file), module: { exports: {} }, exports: {}, console };
  // 工具在加载时读 js/package.json 并解析参数: 给一份无参数的 argv
  ctx.process = { argv: ['node', file], exit: (c) => { throw new Error('unexpected exit ' + c); }, execPath: process.execPath };
  return vm.runInNewContext(code + exportTail, ctx, { filename: 'obfuscator_lib.js' });
}

const fail = (e) => { fs.writeSync(2, String((e && e.stack) || e) + '\n'); process.exit(1); };

// 最小用例: 每条精确对应一处缺陷
const CASE_DIVISION = {
  src: 'const a = (b - c) / 1000;\nconst t = `x ${a} y`; // note\n',          // 除号在右括号 + 空格之后
  want: 'const a = (b - c) / 1000;\nconst t = `x ${a} y`; \n',
};
// 提示文案里的中文夹在符号之间: 直接删除会拼出 "//"
const CASE_CJK = 'return `KNAME limit 2-63 \u5b57\u7b26/\u6570\u5b57`;';
// 插值里嵌套模板, 内层模板文本含 "http://"
const CASE_NESTED = 'function f(u) { return `url ${u ? `${u} ok` : `see http://x`} end`; }\n';

function checkCases(L, label) {
  const d = L.sanitize(CASE_DIVISION.src);
  assert.strictEqual(d, CASE_DIVISION.want, `${label}: 除号不得被当成正则起始`);
  const c = L.sanitize(CASE_CJK);
  L.assertAscii(c);
  L.assertNoComments(c);
  const val = (s) => vm.runInNewContext('(function () { ' + s + ' })', {});
  assert.strictEqual(val(c)(), val(CASE_CJK)(), `${label}: 中文转义后字符串的值应逐字不变`);
  L.assertNoComments(L.sanitize(CASE_NESTED));
}

// 对照: 修复前的工具清洗不了当前 js/agent.js。判定依据只有这一条 —— 三处缺陷是链式触发的 (除号误判 → 模板收尾
// 反引号被吞 → 状态栈错位 → 其后的中文漏过断言), 单独喂最小用例时旧版会把中文删掉而"通过", 隔离不出来;
// 最小用例的作用是给修复后的版本做回归保护 (见 checkCases)。另报告: 旧版把提示文案的中文直接删除 (值被改坏)
function checkOldFails(file) {
  const L = loadTools(file);
  let full = '';
  try {
    const o = L.sanitize(fs.readFileSync(SRC, 'utf8'));
    L.assertAscii(o);
    L.assertNoComments(o);
  } catch (e) { full = String(e.message).split('\n')[0].slice(0, 110); }
  console.log('   旧版 · 完整 agent.js: ' + (full ? '失败: ' + full : '通过'));
  assert.ok(full, '旧版清洗当前 agent.js 应当失败 (否则本项修复失去对照意义)');
  const val = (s) => vm.runInNewContext('(function () { ' + s + ' })', {})();
  const oldText = val(L.sanitize(CASE_CJK));
  const newText = val(loadTools().sanitize(CASE_CJK));
  console.log('   旧版 · 提示文案: ' + JSON.stringify(oldText) + '  →  新版: ' + JSON.stringify(newText));
  assert.notStrictEqual(oldText, val(CASE_CJK), '旧版会改坏提示文案 (删除中文)');
  assert.strictEqual(newText, val(CASE_CJK), '新版保持提示文案逐字不变');
  console.log('✅ 修复前对照: 旧版清洗当前源码失败且改坏提示文案; 新版两者皆通过');
}

function main() {
  const L = loadTools();
  const raw = fs.readFileSync(SRC, 'utf8');
  const out = L.sanitize(raw);

  // ---- 1~3. 最小用例 ----
  checkCases(L, '当前版本');
  // 真正的正则仍按正则处理 (其中的 // 不被当成注释)
  const re = 'const r = /a\\/\\/b/;\nconst q = x.replace(/\\/+/g, "");\n';
  assert.strictEqual(L.sanitize(re), re, '正则字面量原样保留');
  assert.throws(() => L.assertNoComments('const a = 1; // real comment\n'), /注释残留/, '真实注释仍应被检出');
  console.log('✅ npm 清洗工具最小用例: 除号判定 / 非 ASCII 转义 / 嵌套模板');

  // ---- 完整源码: 三项断言 + 源码里确实存在的触发行 ----
  L.assertAscii(out);
  L.assertNoComments(out);
  assert.ok(out.includes('${Math.floor((now - started) / 1000)}s'), '除号两侧带空白的表达式应原样保留 (0.7.3 管理器日志行)');
  // 取含 needle 的那一整行 (行首到行尾), 保证是合法语句
  const lineOf = (s, needle) => {
    const i = s.indexOf(needle);
    assert.ok(i >= 0, '缺少: ' + needle);
    return s.slice(s.lastIndexOf('\n', i) + 1, s.indexOf('\n', i));
  };
  const fnOf = (line, args) => vm.runInNewContext('(function (' + args + ') { ' + line + ' })', {});
  // KNAME 校验的报错文案: 中文夹在 "/" 两侧, 直接删除会拼出 "//"
  const srcLine = lineOf(raw, "return `KNAME '${name}");
  const outLine = lineOf(out, "return `KNAME '${name}");
  assert.ok(/^[\x00-\x7f]*$/.test(outLine) && /\\u[0-9a-f]{4}/.test(outLine), '中文以 \\uXXXX 出现: ' + outLine);
  assert.ok(!/\/\//.test(outLine), '转义后不得拼出注释符: ' + outLine);
  assert.strictEqual(fnOf(outLine, 'name')('ab'), fnOf(srcLine, 'name')('ab'), '提示文案的值逐字不变');
  // 含 BMP 内 emoji (✅ U+2705) 的日志行: 单个 \uXXXX, 值逐字不变
  const emojiSrc = lineOf(raw, '已切换到 ${info.to}');
  const emojiOut = lineOf(out, '\\u2705');
  assert.ok(emojiOut.includes('\\u2705'), 'BMP 内 emoji 写成单个 \\uXXXX: ' + emojiOut);
  // 该行是 this.log(`…`): 以记录参数的 this 调用, 比较传给 log 的字符串
  const logged = (line) => {
    const got = [];
    fnOf(line, 'info, nowSec').call({ log: (m) => got.push(m) }, { to: '1', from: '0' }, 0);
    return got[0];
  };
  assert.strictEqual(logged(emojiOut), logged(emojiSrc), '含 emoji 的日志文案值逐字不变');
  // BMP 外字符 (🚀 U+1F680) → 代理对 \ud83d\ude80, 值逐字还原
  const astralSrc = 'const s = `\u{1f680} started`;';
  const astralOut = L.sanitize(astralSrc);
  assert.ok(/^[\x00-\x7f]*$/.test(astralOut) && /\\ud83d\\ude80/i.test(astralOut), 'BMP 外字符写成代理对: ' + astralOut);
  assert.strictEqual(vm.runInNewContext(astralOut + '\n;s'), '\u{1f680} started', '代理对还原为原字符');
  // 源码里真实出现的 BMP 外字符: 逐个验证所有含它们的模板行都能逐字还原
  let astralLines = 0;
  for (const line of raw.split('\n')) {
    if (!/[\u{10000}-\u{10ffff}]/u.test(line) || !line.includes('`') || /^\s*\/\//.test(line)) continue;
    const o = L.sanitize(line);
    assert.ok(/^[\x00-\x7f]*$/.test(o), '含 BMP 外字符的行应转义为纯 ASCII: ' + o.slice(0, 80));
    astralLines++;
    if (astralLines <= 5) {
      // 只比较值不执行副作用: 把整行包进函数体不求值, 仅在它是单纯 return 语句时才比较
      if (/^\s*return `/.test(line)) assert.strictEqual(fnOf(o, 'x')(0), fnOf(line, 'x')(0), 'BMP 外文案值逐字不变: ' + o.slice(0, 60));
    }
  }
  console.log('✅ npm 清洗工具完整源码: 三项断言 / 文案逐字保留 / emoji 代理对 (' + astralLines + ' 行含 BMP 外字符)');

  // ---- 4. 端到端: 清洗 + 断言 + 打包期兼容层 ----
  const wrapped = X.wrap(out, { label: 'js/npm/index.js' });
  new vm.Script(wrapped.code.replace(/^#![^\n]*\n/, ''), { filename: 'index.js' });
  assert.ok(wrapped.code.includes('require("express");'), '依赖清单已追加');
  assert.strictEqual(X.check(wrapped.code).deps.length, Object.keys(JSON.parse(fs.readFileSync(path.join(path.dirname(SRC), 'package.json'), 'utf8')).dependencies).length,
    '清单覆盖 js/package.json 的全部依赖');
  // -n 品牌替换: 白名单标识保留, 其余品牌词全部替换
  const branded = L.sanitize(L.replaceBrand(raw, 'acme'));
  L.assertAscii(branded);
  L.assertNoComments(branded);
  for (const keep of ['kisama_terminal_v1', 'kisama-ws-token-v1', 'KISAMA_EDGE_INSECURE']) assert.ok(branded.includes(keep), '白名单标识应保留: ' + keep);
  assert.ok(!/kisama/i.test(branded.replace(/kisama_terminal_v1|kisama-ws-token-v1|KISAMA_EDGE_INSECURE/g, '')), '其余品牌词应全部替换');
  new vm.Script(X.wrap(branded, { label: 'branded.js' }).code.replace(/^#![^\n]*\n/, ''));
  console.log('✅ 端到端: 清洗 → 断言 → 打包期兼容层 → 可解析; -n 品牌替换');

  // ---- 5. 修复前对照 (可选) ----
  const old = process.env.KISAMA_TEST_OBFUSCATOR_OLD;
  if (old && fs.existsSync(old)) checkOldFails(path.resolve(old));
}

try { main(); console.log('🎉 test_obfuscator_sanitize 全部通过'); } catch (e) { fail(e); }
