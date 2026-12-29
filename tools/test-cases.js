/* ============================================================
 * 案件审讯 · 纯逻辑回归测试  运行: node tools/test-cases.js
 * 覆盖: 文本归一化/否定/错词容错、要点计分、三档结局、
 *       SRS 每日一次、provider 替换与失败回退
 * ============================================================ */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const root = path.join(__dirname, '..');

function makeCtx(extra) {
  const ctx = Object.assign({ window: {}, console: console, setTimeout: setTimeout, clearTimeout: clearTimeout, Promise: Promise, Date: Date }, extra || {});
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'js/case-engine.js'), 'utf8'), ctx, { filename: 'js/case-engine.js' });
  return ctx;
}

const tests = [];
function test(name, fn) { tests.push({ name: name, fn: fn }); }

/* ---------- 样例轮次 ---------- */
const ROUND = {
  id: 'r1', question: 'Where were you that night?', questionZh: '那天晚上你在哪里?',
  focus: ['accuse', 'testify'],
  facts: [
    { id: 'f1', label: '你指控了对方', weight: 1, phrases: ['I accuse him', 'I accused the man'] },
    { id: 'f2', label: '你会去作证', weight: 1, phrases: ['I will testify', 'I can testify in court'] }
  ],
  flags: [
    { id: 'x1', label: '承认撒谎', phrases: ['I lied to the police'], delta: 10 }
  ]
};
const VOCAB = {
  words: {
    accuse: { id: 'accuse', w: 'accuse' },
    testify: { id: 'testify', w: 'testify' },
    photograph: { id: 'photograph', w: 'photograph' },
    alibi: { id: 'alibi', w: 'alibi' }
  }
};

/* ---------- 文本匹配 ---------- */
test('词形归一与错词容错', function () {
  const E = makeCtx().window.CaseEngine;
  assert.strictEqual(E.stem('accused'), E.stem('accuse'));
  assert.strictEqual(E.stem('testified'), E.stem('testify'));
  assert.strictEqual(E.stem('photographs'), E.stem('photograph'));
  assert.strictEqual(E.tokMatch(E.stem('photograff'), E.stem('photograph')), true);
  assert.strictEqual(E.tokMatch(E.stem('know'), E.stem('no')), false);
});

test('否定句与 "No, ..." 的分句处理', function () {
  const E = makeCtx().window.CaseEngine;
  function hit(text, phrase) {
    const stream = E.tokenStream(text);
    return E.phraseHit(stream, stream.map(E.stem), phrase);
  }
  assert.strictEqual(hit("I did not go to the opera.", 'go to the opera'), false);
  assert.strictEqual(hit("No, I went to the opera.", 'went to the opera'), true);
  assert.strictEqual(hit("I never met Mr. Hyde.", 'met mr hyde'), false);
  assert.strictEqual(hit("I have no alibi.", 'have an alibi'), false);
  assert.strictEqual(hit("I never met Mr. Hyde.", 'never met mr hyde'), true);
  assert.strictEqual(hit("The receipt was not mine.", 'the receipt was mine'), false, '中间夹否定词不算命中');
  assert.strictEqual(hit("The receipt was not mine.", 'the receipt was not mine'), true);
  assert.strictEqual(hit("I saw the photograff.", 'saw the photograph'), true);
});

test('assessText 命中要点与红线', function () {
  const ctx = makeCtx({ window: { VOCAB: VOCAB } });
  const E = ctx.window.CaseEngine;
  const a = E.assessText(ROUND, 'I accused the man, and I will testify. I lied to the police.');
  assert.deepEqual(a.hitFacts.sort(), ['f1', 'f2']);
  assert.deepEqual(a.flags, ['x1']);
  const short = E.assessText(ROUND, 'I accuse');
  assert.deepEqual(short.hitFacts, [], '少于 3 个词不判命中');
});

test('目标词识别:只要说出来了就算用上(否定形式也算)', function () {
  const ctx = makeCtx({ window: { VOCAB: VOCAB } });
  const E = ctx.window.CaseEngine;
  assert.deepEqual(E.extractUsedWords(ROUND, 'I accuse him and I will testify.'), ['accuse', 'testify']);
  assert.deepEqual(E.extractUsedWords(ROUND, 'I have no alibi and I never testify.'), ['testify']);
});

/* ---------- 计分 ---------- */
test('覆盖度计分:全中 / 半中 / 全漏 + 目标词加分', function () {
  const E = makeCtx().window.CaseEngine;
  const full = E.scoreRound(ROUND, { hitFacts: ['f1', 'f2'], flags: [] }, ['accuse', 'testify']);
  assert.strictEqual(full.base, -12);
  assert.strictEqual(full.wordBonus, -4);
  assert.strictEqual(full.delta, -15, '单轮下限 -15');

  const half = E.scoreRound(ROUND, { hitFacts: ['f1'], flags: [] }, ['accuse', 'testify']);
  assert.strictEqual(half.base, -2);
  assert.strictEqual(half.wordBonus, -4);
  assert.strictEqual(half.delta, -6);

  const none = E.scoreRound(ROUND, { hitFacts: [], flags: [] }, ['accuse', 'testify']);
  assert.strictEqual(none.base, 8);
  assert.strictEqual(none.wordBonus, 0, '没命中要点时堆词不加分');
  assert.strictEqual(none.delta, 8);
});

test('权重、红线与上限', function () {
  const E = makeCtx().window.CaseEngine;
  const r = {
    facts: [
      { id: 'a', weight: 2, phrases: ['x'] },
      { id: 'b', weight: 1, phrases: ['y'] }
    ],
    flags: [{ id: 'f', delta: 10, phrases: ['z'] }]
  };
  const s = E.scoreRound(r, { hitFacts: ['a'], flags: ['f'] }, []);
  assert.ok(Math.abs(s.coverage - 2 / 3) < 1e-9);
  assert.strictEqual(s.base, -5);
  assert.strictEqual(s.flagDelta, 10);
  assert.strictEqual(s.delta, 5);

  const cap = E.scoreRound(ROUND, { hitFacts: ['f1', 'f2'], flags: ['x1'] }, []);
  assert.strictEqual(cap.flagDelta, 10);
  assert.strictEqual(cap.delta, -2);

  const up = E.scoreRound(r, { hitFacts: [], flags: ['f'] }, ['accuse']);
  assert.strictEqual(up.delta, 15, '单轮上限 +15');
});

test('三档结局阈值', function () {
  const E = makeCtx().window.CaseEngine;
  assert.strictEqual(E.outcomeOf(0), 'cleared');
  assert.strictEqual(E.outcomeOf(30), 'cleared');
  assert.strictEqual(E.outcomeOf(31), 'inconclusive');
  assert.strictEqual(E.outcomeOf(69), 'inconclusive');
  assert.strictEqual(E.outcomeOf(70), 'arrested');
  assert.strictEqual(E.outcomeOf(100), 'arrested');
});

/* ---------- 状态机 / SRS / Provider ---------- */
function makeGame() {
  const prog = {};
  const rates = [];
  const saved = {};
  const Store = {
    K: { cases: 'pal.cases', caseRun: 'pal.caseRun' },
    load: function (k, def) { return saved[k] === undefined ? def : saved[k]; },
    save: function (k, v) { saved[k] = v; },
    prog: function (id) { return prog[id]; },
    rate: function (id, grade, isNew) {
      rates.push({ id: id, grade: grade, isNew: isNew });
      const p = prog[id] || (prog[id] = { L: 0, due: 0, seen: 0, ok: 0, laps: 0 });
      p.seen++; p.t = Date.now();
      if (grade === 'ok') p.ok++;
    }
  };
  const caseDef = { id: 't', rounds: [ROUND], startSuspicion: 65 };
  const cases = { byId: { t: caseDef }, all: [caseDef] };
  const ctx = makeCtx({ Store: Store, CASES: cases, window: { VOCAB: VOCAB, CASES: cases } });
  return { E: ctx.window.CaseEngine, Store: Store, prog: prog, rates: rates, saved: saved, cases: cases };
}

test('整轮:全对扣分、SRS 记账一次;同日重玩不重复记', async function () {
  const g = makeGame();
  const run = g.E.createRun('t');
  assert.strictEqual(run.suspicion, 65);
  const fb = await g.E.submitAnswer(run, 'I accused the man, and I will testify.');
  assert.deepEqual(fb.hitFacts.sort(), ['f1', 'f2']);
  assert.deepEqual(fb.usedWords.sort(), ['accuse', 'testify']);
  assert.strictEqual(fb.delta, -15);
  assert.strictEqual(run.suspicion, 50);
  assert.strictEqual(run.phase, 'feedback');
  assert.strictEqual(g.rates.length, 2);
  assert.deepEqual(g.rates.map(function (r) { return r.grade; }), ['ok', 'ok']);

  const done = g.E.advance(run);
  assert.strictEqual(done.done, true);
  assert.strictEqual(done.outcome, 'inconclusive');
  assert.strictEqual(g.saved['pal.caseRun'], null, '判决后清掉进行中的审讯');
  assert.strictEqual(g.saved['pal.cases'].records.t.attempts, 1);

  const run2 = g.E.createRun('t');
  await g.E.submitAnswer(run2, 'I accuse him and I will testify.');
  assert.strictEqual(g.rates.length, 2, '同一个词同一天不再记 SRS');
});

test('乱答 / 少于 3 词:嫌疑上升且不记用词', async function () {
  const g = makeGame();
  const run = g.E.createRun('t');
  const fb = await g.E.submitAnswer(run, 'banana');
  assert.strictEqual(fb.delta, 8);
  assert.deepEqual(fb.usedWords, []);
  assert.ok(g.rates.every(function (r) { return r.grade === 'fuzzy'; }));
});

test('provider 可替换,失败时回退本地', async function () {
  const g = makeGame();
  let asked = 0, assessed = 0;
  g.E.setProvider({
    nextQuestion: function (ctx) { asked++; return Promise.resolve({ text: 'AI question about ' + ctx.round.id }); },
    assessAnswer: function () { assessed++; return Promise.resolve({ hitFacts: ['f1'], flags: [] }); }
  });
  const run = g.E.createRun('t');
  const q = await g.E.getQuestion(run);
  assert.strictEqual(q.text, 'AI question about r1');
  assert.strictEqual(asked, 1);
  const fb = await g.E.submitAnswer(run, 'Something completely different but long enough.');
  assert.strictEqual(assessed, 1);
  assert.deepEqual(fb.hitFacts, ['f1'], '按 provider 的判定计分');

  g.E.setProvider({
    nextQuestion: function () { return Promise.reject(new Error('offline')); },
    assessAnswer: function () { return Promise.reject(new Error('offline')); }
  });
  const run2 = g.E.createRun('t');
  const q2 = await g.E.getQuestion(run2);
  assert.strictEqual(q2.text, ROUND.question, 'provider 失败时用本地问话');
  const fb2 = await g.E.submitAnswer(run2, 'I accused the man, and I will testify.');
  assert.deepEqual(fb2.hitFacts.sort(), ['f1', 'f2'], 'provider 失败时本地匹配兜底');
  g.E.setProvider(null);
  assert.strictEqual(g.E.getProvider().id, 'local');
});

/* ---------- 真实案件数据集成测试 ---------- */
function makeDataGame() {
  const prog = {}, rates = [], saved = {};
  const Store = {
    K: { cases: 'pal.cases', caseRun: 'pal.caseRun' },
    load: function (k, def) { return saved[k] === undefined ? def : saved[k]; },
    save: function (k, v) { saved[k] = v; },
    prog: function (id) { return prog[id]; },
    rate: function (id, grade, isNew) {
      rates.push({ id: id, grade: grade, isNew: isNew });
      const p = prog[id] || (prog[id] = { L: 0, due: 0, seen: 0, ok: 0, laps: 0 });
      p.seen++;
      if (grade === 'ok') p.ok++;
      p.t = Date.now();
    }
  };
  const ctx = {
    console: { log: console.log, warn: console.warn, error: console.error, info: function () {} },
    Store: Store, setTimeout: setTimeout, clearTimeout: clearTimeout, Promise: Promise, Date: Date
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  ['js/data.js', 'js/case-data.js', 'data/words.js', 'data/cases.js', 'js/case-engine.js']
    .forEach(function (f) {
      vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
    });
  vm.runInContext('VOCAB.finalize(); CASES.finalize();', ctx);
  return { ctx: ctx, E: ctx.CaseEngine, C: ctx.CASES, V: ctx.VOCAB, rates: rates, prog: prog, saved: saved };
}

async function playCase(g, c, pick) {
  const run = g.E.createRun(c.id);
  const fbs = [];
  for (let i = 0; i < c.rounds.length; i++) {
    const fb = await g.E.submitAnswer(run, pick(c.rounds[i], i));
    fbs.push(fb);
    if (i < c.rounds.length - 1) g.E.advance(run);
  }
  const done = g.E.advance(run);
  return { run: run, fbs: fbs, done: done };
}

test('真实数据: 96 词、6 案各 16 词,一案一组互不重复', function () {
  const g = makeDataGame();
  const all = Object.keys(g.V.words);
  assert.strictEqual(all.length, 96);
  all.forEach(function (id) { assert.strictEqual(g.V.words[id].caseOnly, true, id + ' 应为案件词'); });
  assert.strictEqual(g.C.all.length, 6);
  const used = {};
  g.C.all.forEach(function (c) {
    assert.strictEqual(c.rounds.length, 5);
    assert.strictEqual(new Set(c.targetWords).size, 16);
    const focus = [];
    c.rounds.forEach(function (r) { r.focus.forEach(function (id) { focus.push(id); }); });
    assert.deepEqual(focus.slice().sort(), c.targetWords.slice().sort(), c.id + ' focus 并集应等于目标词');
    c.targetWords.forEach(function (id) {
      assert.ok(!used[id], id + ' 不应在两个案件里重复作为目标词');
      used[id] = c.id;
    });
  });
  assert.strictEqual(Object.keys(used).length, 96, '96 个词都应被某一案使用');
});

test('真实数据: 每案示范回答按顺序作答都能洗清并记满 16 词', async function () {
  for (const c of makeDataGame().C.all) {
    const g = makeDataGame();
    const c2 = g.C.byId[c.id];
    const res = await playCase(g, c2, function (r) { return r.model; });
    res.fbs.forEach(function (fb, i) {
      const r = c2.rounds[i];
      assert.strictEqual(fb.hitFacts.length, r.facts.length, c.id + ' ' + r.id + ' 示范回答应覆盖全部要点');
      assert.strictEqual(fb.flags.length, 0, c.id + ' ' + r.id + ' 示范回答不应触发红线');
      r.focus.forEach(function (w) {
        assert.ok(fb.usedWords.indexOf(w) >= 0, c.id + ' ' + r.id + ' 示范回答应使用 ' + w);
      });
    });
    assert.strictEqual(res.done.outcome, 'cleared', c.id + ' 示范回答应洗清嫌疑');
    assert.strictEqual(res.run.rated.length, 16, c.id + ' 16 个目标词都应进入 SRS');
    assert.strictEqual(g.rates.length, 16);
    assert.ok(g.rates.every(function (x) { return x.grade === 'ok'; }), c.id + ' 示范回答应全部记为 ok');
  }
});

test('真实数据: 每轮只答一个要点 → 证据不足; 乱答 → 逮捕', async function () {
  for (const c of makeDataGame().C.all) {
    const g1 = makeDataGame();
    const partial = await playCase(g1, g1.C.byId[c.id], function (r) {
      return r.facts[0].phrases[0] + ' ' + r.focus[0] + ' ' + r.focus[1];
    });
    assert.strictEqual(partial.done.outcome, 'inconclusive', c.id + ' 部分回答应落在证据不足');

    const g2 = makeDataGame();
    const junk = await playCase(g2, g2.C.byId[c.id], function () {
      return 'The weather is nice today and I like apples very much.';
    });
    assert.strictEqual(junk.done.outcome, 'arrested', c.id + ' 乱答应被逮捕');
    junk.fbs.forEach(function (fb) {
      assert.strictEqual(fb.hitFacts.length, 0);
      assert.strictEqual(fb.usedWords.length, 0);
      assert.strictEqual(fb.base, 8);
      assert.ok(fb.delta > 0, '乱答每轮嫌疑都上升(接近 100 时会被钳制)');
    });
  }
});

(async function runAll() {
  let failed = 0;
  for (const t of tests) {
    try {
      await t.fn();
      console.log('  ✔ ' + t.name);
    } catch (e) {
      failed++;
      console.error('  ✘ ' + t.name);
      console.error('    ' + (e && e.stack ? e.stack.split('\n').slice(0, 4).join('\n    ') : e));
    }
  }
  console.log('─────────────────────────────');
  if (failed) { console.error('失败 ' + failed + ' / ' + tests.length); process.exit(1); }
  console.log('全部通过: ' + tests.length + ' 项');
})();
