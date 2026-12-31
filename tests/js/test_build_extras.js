// tools/js_build_extras.js (打包期兼容层) 单测:
// 1. buildBlock: wasm 内联 (惰性 getter, 解码结果 = noise-c.wasm 原字节, sha256 与钉住值一致) + 依赖清单
//    (js/package.json 全部 dependencies + 子路径 import); 全 ASCII / 无注释 / 无品牌词; 可被解析、可在隔离上下文求值
// 2. wrap: 插在 shebang 之后, 紧随的 "use strict" 仍留在最前; 无 shebang / CRLF 文本; 幂等; 剥块可原样还原
// 3. strip / check 对被改动过的产物报错 (缺结束标记 / 多个块 / 标记不在行首 / 清单不符 / wasm 校验不符)
// 4. CLI: 原地注入 (再跑一次结果不变) 与 --check
// 需要 js/node_modules 里的 noise-c.wasm (未安装依赖时跳过)。
// 运行: node tests/js/test_build_extras.js
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');
const assert = require('assert');
const { execFileSync, spawnSync } = require('child_process');

const TOOL = path.join(__dirname, '..', '..', 'tools', 'js_build_extras.js');
const X = require(TOOL);

const fail = (e) => { fs.writeSync(2, String((e && e.stack) || e) + '\n'); process.exit(1); };
const throws = (fn, re, label) => assert.throws(fn, (e) => re.test(e.message), `${label}: ${'(应匹配 ' + re + ')'}`);

function testBlock() {
  const wasm = X.readWasm();
  assert.strictEqual(crypto.createHash('sha256').update(wasm).digest('hex'), X.WASM_SHA256, '钉住的 sha256 = 包内 noise-c.wasm');
  assert.strictEqual(wasm.subarray(0, 4).toString('latin1'), '\0asm', '是 wasm 模块');
  const deps = X.manifestDeps();
  assert.ok(Array.isArray(deps) && deps.includes('express') && deps.includes('@noble/curves'), '清单取自 js/package.json');

  const block = X.buildBlock({ wasm, deps });
  assert.ok(block.startsWith(X.BEGIN + '\n') && block.endsWith(X.END + '\n'), '块以成对标记包住');

  // wasm: 惰性 getter, 解码结果逐字节等于原文件
  const m = /var __agentWasmB64 = "([A-Za-z0-9+/=]+)";/.exec(block);
  assert.ok(m, '块内含 base64 的 wasm');
  const decoded = Buffer.from(m[1], 'base64');
  assert.ok(decoded.equals(wasm), 'base64 解码结果 = noise-c.wasm 原字节');

  // 清单: 全部依赖 + 子路径, 都是明文字面量
  for (const d of deps) assert.ok(block.includes(`  require(${JSON.stringify(d)});`), `清单缺 ${d}`);
  for (const s of X.SUBPATH_IMPORTS) assert.ok(block.includes(`  import(${JSON.stringify(s)});`), `清单缺子路径 ${s}`);
  assert.ok(block.includes('function __agentDepsManifest() {'), '清单放在一个永不被调用的函数里');

  // npm 发布产物的约束
  assert.ok(/^[\x00-\x7f]*$/.test(block), '全 ASCII');
  assert.ok(!/kisama/i.test(block), '不含品牌词 (-n 品牌替换不受影响)');
  const skeleton = block.split('\n').filter((l) => !l.startsWith('var __agentWasmB64')).join('\n');
  assert.ok(!/\/\/|\/\*/.test(skeleton), '不含注释');

  // 可解析; 在隔离上下文求值: 定义 getter 时不解码, 首次访问才解码并缓存
  new vm.Script(block);
  const ctx = vm.createContext({ Buffer, Uint8Array, atob });
  vm.runInContext(block, ctx);
  const desc = Object.getOwnPropertyDescriptor(ctx, X.WASM_GLOBAL);
  assert.strictEqual(typeof desc.get, 'function', '首次访问前是 getter (未解码)');
  assert.strictEqual(desc.enumerable, false);
  const got = ctx[X.WASM_GLOBAL];
  assert.ok(Buffer.from(got).equals(wasm), 'getter 返回 wasm 字节');
  const after = Object.getOwnPropertyDescriptor(ctx, X.WASM_GLOBAL);
  assert.strictEqual(typeof after.get, 'undefined', '访问后换成数据属性 (缓存, 不重复解码)');
  assert.ok(Buffer.from(after.value).equals(wasm), '缓存值同为 wasm 字节');

  // 选项取舍
  const noWasm = X.buildBlock({ wasm: null, deps });
  assert.ok(!noWasm.includes('__agentWasmB64') && noWasm.includes('__agentDepsManifest'), '--no-wasm 只留清单');
  const noManifest = X.buildBlock({ wasm, deps: null });
  assert.ok(noManifest.includes('__agentWasmB64') && !noManifest.includes('__agentDepsManifest'), '--no-manifest 只留 wasm');

  // wasm 校验: 换一个文件即拒绝
  const bogus = path.join(os.tmpdir(), `kisama-bogus-wasm-${process.pid}`);
  fs.writeFileSync(bogus, Buffer.concat([Buffer.from('\0asm'), crypto.randomBytes(64)]));
  try {
    throws(() => X.readWasm(bogus), /校验值不符/, '非钉住版本的 wasm');
  } finally { fs.unlinkSync(bogus); }
  console.log('✅ buildBlock: wasm 内联 / 依赖清单 / ASCII 无注释无品牌词 / 惰性 getter / 校验钉住');
}

function testWrap() {
  const opts = { deps: [] };
  const src = '#!/usr/bin/env node\nconsole.log(1);\nconst x = 2;\n';
  const r = X.wrap(src, opts);
  assert.ok(r.code.startsWith('#!/usr/bin/env node\n' + X.BEGIN + '\n'), 'shebang 留在第 1 行, extras 紧随其后');
  assert.ok(r.code.endsWith(src.slice('#!/usr/bin/env node\n'.length)), '原有代码原样在块之后');
  assert.ok(r.wasm && r.wasm.bytes > 0 && r.wasm.sha256 === X.WASM_SHA256);
  assert.deepStrictEqual(r.deps, []);
  assert.strictEqual(X.strip(r.code).code, src, '剥块后原样还原');
  assert.strictEqual(X.wrap(r.code, opts).code, r.code, '幂等: 再注入一次结果不变');

  // 紧随 shebang 的 "use strict" 指令必须留在最前
  const strict = '#!/usr/bin/env node\n"use strict";\nconsole.log(1);\n';
  const rs = X.wrap(strict, opts);
  assert.ok(rs.code.startsWith('#!/usr/bin/env node\n"use strict";\n' + X.BEGIN + '\n'), 'extras 在 "use strict" 之后');
  assert.strictEqual(X.strip(rs.code).code, strict);

  // 无 shebang
  const plain = 'const a = 1;\n';
  const rp = X.wrap(plain, opts);
  assert.ok(rp.code.startsWith(X.BEGIN + '\n'), '无 shebang 时放在文件开头');
  assert.strictEqual(X.strip(rp.code).code, plain);

  // CRLF 文本
  const crlf = '#!/usr/bin/env node\r\nconsole.log(1);\r\n';
  const rc = X.wrap(crlf, opts);
  assert.ok(rc.code.startsWith('#!/usr/bin/env node\r\n' + X.BEGIN + '\n'), 'CRLF: 插在首行之后');
  assert.strictEqual(X.strip(rc.code).code, crlf, 'CRLF 文本剥块后原样还原');

  // 只有 shebang 的文件
  const onlyShebang = X.wrap('#!/usr/bin/env node\n', { ...opts, noWasm: true, noManifest: true });
  const NOTE = '"Generated by tools/js_build_extras.js - do not edit.";\n';
  assert.strictEqual(onlyShebang.code, '#!/usr/bin/env node\n' + X.BEGIN + '\n' + NOTE + X.END + '\n');

  // 同一份参数给两个产物, 块内容一致
  const r2 = X.wrap('console.log(2);\n', opts);
  const blockOf = (code) => code.slice(code.indexOf(X.BEGIN), code.indexOf(X.END) + X.END.length);
  assert.strictEqual(blockOf(r.code), blockOf(r2.code), '同一组选项块一致');

  // 语法错误要在写入前被发现
  throws(() => X.wrap('this is not ( valid javascript\n', opts), /语法校验失败/, '坏产物');
  console.log('✅ wrap: 插入位置 / 幂等 / 可原样还原 / 写入前语法校验');
}

function testTamper() {
  const opts = { deps: ['express'] };
  const good = X.wrap('#!/usr/bin/env node\nconsole.log(1);\n', opts).code;
  assert.strictEqual(X.check(good, opts).deps[0], 'express', 'check 返回块信息');

  throws(() => X.check('#!/usr/bin/env node\nconsole.log(1);\n', opts), /不含 build extras/, '未注入的产物');
  throws(() => X.check(X.wrap('#!/usr/bin/env node\nconsole.log(1);\n', { deps: ['ws'] }).code, opts), /不一致/, '清单与预期不符');
  throws(() => X.check(X.wrap('#!/usr/bin/env node\nconsole.log(1);\n', { ...opts, noWasm: true }).code, opts), /没有 wasm 内联/, '缺 wasm 内联');

  throws(() => X.strip(good.replace(X.END, '"oops";')), /找不到结束标记/, '结束标记被改');
  throws(() => X.strip(good + good), /多个 extras 块/, '两个块');
  throws(() => X.strip(good.replace(X.BEGIN, 'var z = 1; ' + X.BEGIN)), /不在行首/, '起始标记被挤到行中');
  throws(() => X.strip(good.replace(X.END, X.END + ' var q = 2;')), /结束标记之后同行还有内容/, '结束标记后同行有内容');
  throws(() => X.strip('console.log(1);\n' + X.END), /只有 extras 结束标记/, '只有结束标记');
  console.log('✅ strip / check: 对被改动的产物报错');
}

function testCli() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kisama-extras-cli-'));
  try {
    const file = path.join(tmp, 'artifact.js');
    const src = '#!/usr/bin/env node\nconsole.log(1);\n';
    fs.writeFileSync(file, src);
    const run = (args) => spawnSync(process.execPath, [TOOL, ...args], { encoding: 'utf8' });
    let r = run([file]);
    assert.strictEqual(r.status, 0, `原地注入: ${r.stderr}`);
    const once = fs.readFileSync(file, 'utf8');
    assert.ok(once.includes(X.BEGIN), '文件已含块');
    r = run([file]);
    assert.strictEqual(r.status, 0, `再跑一次: ${r.stderr}`);
    assert.strictEqual(fs.readFileSync(file, 'utf8'), once, '再跑一次结果不变 (幂等)');

    r = run(['--check', file]);
    assert.strictEqual(r.status, 0, `--check 已注入产物: ${r.stderr}`);
    const bare = path.join(tmp, 'bare.js');
    fs.writeFileSync(bare, src);
    r = run(['--check', bare]);
    assert.strictEqual(r.status, 1, '--check 未注入产物应失败');
    assert.ok(/不含 build extras/.test(r.stderr), r.stderr);

    r = run(['--no-wasm', '--no-manifest', bare]);
    assert.strictEqual(r.status, 0, `--no-wasm --no-manifest: ${r.stderr}`);
    const both = fs.readFileSync(bare, 'utf8');
    assert.ok(both.includes(X.BEGIN) && !both.includes('__agentWasmB64') && !both.includes('__agentDepsManifest'));
    new vm.Script(both.replace(/^#![^\n]*\n/, ''));

    r = run(['--check', bare]);
    assert.strictEqual(r.status, 1, '按缺省预期校验 --no-* 产物应不一致');
    r = run([path.join(tmp, 'missing.js')]);
    assert.strictEqual(r.status, 1, '文件不存在应失败');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  console.log('✅ CLI: 原地注入 / 幂等 / --check / --no-* 选项');
}

if (!fs.existsSync(X.DEFAULT_WASM_PATH)) {
  console.log(`⏭ 跳过: 未安装 js/node_modules (缺 ${X.DEFAULT_WASM_PATH})`);
} else {
  try {
    testBlock();
    testWrap();
    testTamper();
    testCli();
    console.log('🎉 test_build_extras 全部通过');
  } catch (e) { fail(e); }
}
