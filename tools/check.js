/* ============================================================
 * 数据一致性检查器  运行: node tools/check.js
 * 加载 data/words.js + data/cases.js,检查:
 * 语法 / 词条字段 / 案件结构 / 16 个目标词 / focus 覆盖 /
 * 要点与红线短语 / 自述标记 / 示范回答字段 / 引号污染
 * ============================================================ */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const files = ['js/data.js', 'js/case-data.js', 'data/words.js', 'data/cases.js'];

console.log('加载文件:', files.join(', '));

const ctx = { console: console };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of files) {
  const code = fs.readFileSync(path.join(root, f), 'utf8');
  try {
    vm.runInContext(code, ctx, { filename: f });
  } catch (e) {
    console.error('[语法错误] ' + f + ' -> ' + e.message);
    process.exit(1);
  }
}

const V = ctx.VOCAB, C = ctx.CASES;
if (!V) { console.error('VOCAB 未定义'); process.exit(1); }
if (!C) { console.error('CASES 未定义'); process.exit(1); }
V.finalize();
C.finalize();

let err = 0;
function errMsg(msg) { console.error(msg); err++; }
const W = V.words;
const LEVELS = ['四级', '六级'];
const EXPECT_WORDS = 96;
const EXPECT_CASES = 6;
const EXPECT_ROUNDS = 5;
const EXPECT_TARGETS = 16;

/* ---------- 词条 ---------- */
const wordIds = Object.keys(W);
if (wordIds.length !== EXPECT_WORDS) errMsg('[词条总数] 应为 ' + EXPECT_WORDS + ',实际 ' + wordIds.length);
for (const id of wordIds) {
  const w = W[id];
  for (const k of ['id', 'w', 'ipa', 'pos', 'lv', 'mean', 'ex', 'exZh']) {
    if (w[k] === undefined || w[k] === '') errMsg('[缺字段] word ' + id + ' -> ' + k);
  }
  if (!/^[a-z0-9-]+$/.test(id)) errMsg('[id 非法] ' + id);
  if (w.id !== (w.w || '').toLowerCase()) errMsg('[id 与 w 不一致] ' + id + ' vs ' + w.w);
  if (!LEVELS.includes(w.lv)) errMsg('[lv 非法] ' + id + ' -> ' + w.lv);
  if (!w.caseOnly) errMsg('[词条未标记为案件词] ' + id);
  for (const k of ['mean', 'note', 'ex', 'exZh', 'ipa', 'pos', 'root', 'w']) {
    if (w[k] && /["\\]/.test(String(w[k]))) {
      errMsg('[引号/反斜杠污染] word ' + id + '.' + k + ' -> ' + String(w[k]).slice(0, 60));
    }
  }
}

/* ---------- 案件 ---------- */
const STOP = {};
('a an the to of in on at for with and or but is am are was were be been being i you he she it we they ' +
  'me him her us them my your his its our their this that these those there here do does did have has had ' +
  'will would can could shall should may might must as by from about into over after before than then so if ' +
  'very just also too').split(' ').forEach(w => { STOP[w] = 1; });

function contentCount(phrase) {
  let s = String(phrase || '').toLowerCase().replace(/\b(mr|mrs|ms|dr|st)\./g, '$1 ');
  s = s.replace(/[^a-z0-9']+/g, ' ').replace(/'s\b/g, '').replace(/'/g, ' ');
  return s.split(/\s+/).filter(t => t && !STOP[t]).length;
}

if (C.all.length !== EXPECT_CASES) errMsg('[案件数量] 应为 ' + EXPECT_CASES + ',实际 ' + C.all.length);

const targetUse = {};
const caseNos = {};
const caseIds = {};

for (const c of C.all) {
  if (caseIds[c.id]) errMsg('[案件 id 重复] ' + c.id);
  caseIds[c.id] = 1;
  if (!c.no || !/^CASE-\d\d$/.test(c.no)) errMsg('[案件编号格式] ' + c.id + ' -> ' + c.no);
  if (caseNos[c.no]) errMsg('[案件编号重复] ' + c.no);
  caseNos[c.no] = 1;

  for (const k of ['id', 'order', 'no', 'place', 'title', 'titleEn', 'role', 'charge', 'hook', 'targetWords', 'account', 'rounds', 'truth', 'endings']) {
    if (c[k] === undefined || c[k] === '') errMsg('[缺字段] case ' + c.id + ' -> ' + k);
  }
  for (const k of ['title', 'titleEn', 'role', 'charge', 'hook', 'truth', 'place']) {
    if (c[k] && /["\\]/.test(c[k])) errMsg('[引号/反斜杠污染] case ' + c.id + '.' + k);
  }
  /* 警官人选(可选):male / female,缺省时页面按 order 奇偶兜底 */
  if (c.officer === undefined) console.warn('[缺少警官人选(可选,已按 order 兜底)] case ' + c.id);
  else if (c.officer !== 'male' && c.officer !== 'female') errMsg('[警官人选不合法] case ' + c.id + ' -> ' + c.officer);
  if (!c.endings || !c.endings.cleared || !c.endings.inconclusive || !c.endings.arrested) {
    errMsg('[结局文案不全] case ' + c.id);
  }

  /* 自述 */
  if (!Array.isArray(c.account) || !c.account.length) errMsg('[自述为空] case ' + c.id);
  else {
    const re = /\[\[([a-z0-9-]+)(?:\|[^\]]*)?\]\]/g;
    const marked = {};
    c.account.forEach((p, i) => {
      if (!p || !p.en || !p.zh) { errMsg('[自述段落缺 en/zh] ' + c.id + ' #' + i); return; }
      if (/["\\]/.test(p.en) || /["\\]/.test(p.zh)) errMsg('[引号/反斜杠污染] case ' + c.id + '.account[' + i + ']');
      let m;
      while ((m = re.exec(p.en))) {
        if (!W[m[1]]) errMsg('[自述标记无词条] ' + c.id + ' -> ' + m[1]);
        else if (!(c.targetWords || []).includes(m[1])) errMsg('[自述标记不在本案词表] ' + c.id + ' -> ' + m[1]);
        else if (marked[m[1]]) console.warn('[自述标记重复] ' + c.id + ' -> ' + m[1]);
        marked[m[1]] = 1;
      }
    });
    (c.targetWords || []).forEach(id => {
      if (!marked[id]) errMsg('[目标词未在自述中标记] ' + c.id + ' -> ' + id);
    });
  }

  /* 目标词 */
  const tw = c.targetWords || [];
  if (tw.length !== EXPECT_TARGETS) errMsg('[目标词数量] ' + c.id + ' 应为 16,实际 ' + tw.length);
  if (new Set(tw).size !== tw.length) errMsg('[目标词重复] ' + c.id);
  for (const id of tw) {
    if (!W[id]) errMsg('[目标词不存在] ' + c.id + ' -> ' + id);
    else if (!W[id].caseOnly) errMsg('[目标词不是案件词] ' + c.id + ' -> ' + id);
    if (targetUse[id]) errMsg('[目标词被多个案件共用] ' + id + ' -> ' + targetUse[id] + ' / ' + c.id);
    targetUse[id] = c.id;
  }

  /* 轮次 */
  const rounds = c.rounds || [];
  if (rounds.length !== EXPECT_ROUNDS) errMsg('[轮次数量] ' + c.id + ' 应为 5,实际 ' + rounds.length);
  const focusSeen = {};
  const roundIds = {};
  rounds.forEach((r, ri) => {
    const rid = r.id || ('#' + ri);
    if (!r.id) errMsg('[轮次缺 id] ' + c.id + ' #' + ri);
    if (roundIds[r.id]) errMsg('[轮次 id 重复] ' + c.id + ' -> ' + r.id);
    roundIds[r.id] = 1;
    for (const k of ['goal', 'question', 'questionZh', 'focus', 'facts', 'model', 'modelZh']) {
      if (r[k] === undefined || (typeof r[k] === 'string' && !r[k].trim())) errMsg('[轮次缺字段] ' + c.id + ' ' + rid + ' -> ' + k);
    }
    for (const k of ['goal', 'question', 'questionZh', 'model', 'modelZh']) {
      if (r[k] && /["\\]/.test(String(r[k]))) errMsg('[引号/反斜杠污染] ' + c.id + ' ' + rid + '.' + k);
    }
    if (!Array.isArray(r.focus) || r.focus.length < 2 || r.focus.length > 4) errMsg('[focus 数量应为 2-4] ' + c.id + ' ' + rid);
    (r.focus || []).forEach(id => {
      if (!tw.includes(id)) errMsg('[focus 不在目标词表] ' + c.id + ' ' + rid + ' -> ' + id);
      if (focusSeen[id]) errMsg('[focus 跨轮重复] ' + c.id + ' -> ' + id);
      focusSeen[id] = 1;
    });

    const facts = r.facts || [];
    if (facts.length < 2 || facts.length > 3) errMsg('[要点数量应为 2-3] ' + c.id + ' ' + rid + ' 实际 ' + facts.length);
    const fids = {};
    facts.forEach(f => {
      if (!f.id || !f.label) errMsg('[要点缺 id/label] ' + c.id + ' ' + rid);
      if (fids[f.id]) errMsg('[要点 id 重复] ' + c.id + ' ' + rid + ' -> ' + f.id);
      fids[f.id] = 1;
      if (typeof f.weight !== 'number' || f.weight <= 0) errMsg('[要点权重非法] ' + c.id + ' ' + rid + ' ' + f.id);
      if (!Array.isArray(f.phrases) || f.phrases.length < 2) errMsg('[要点短语不足 2 条] ' + c.id + ' ' + rid + ' ' + f.id);
      (f.phrases || []).forEach(p => {
        if (/["\\]/.test(String(p))) errMsg('[引号/反斜杠污染] ' + c.id + ' ' + rid + ' ' + f.id);
        if (contentCount(p) < 2) errMsg('[短语实词不足 2 个] ' + c.id + ' ' + rid + ' ' + f.id + ' -> ' + p);
      });
    });
    const flags = r.flags || [];
    if (flags.length > 2) errMsg('[红线数量应不超过 2] ' + c.id + ' ' + rid);
    const xids = {};
    flags.forEach(f => {
      if (!f.id || !f.label) errMsg('[红线缺 id/label] ' + c.id + ' ' + rid);
      if (xids[f.id]) errMsg('[红线 id 重复] ' + c.id + ' ' + rid + ' -> ' + f.id);
      xids[f.id] = 1;
      if (typeof f.delta !== 'number' || f.delta < 5 || f.delta > 12) errMsg('[红线 delta 应为 5-12] ' + c.id + ' ' + rid + ' ' + f.id);
      if (!Array.isArray(f.phrases) || !f.phrases.length) errMsg('[红线缺短语] ' + c.id + ' ' + rid + ' ' + f.id);
      (f.phrases || []).forEach(p => {
        if (/["\\]/.test(String(p))) errMsg('[引号/反斜杠污染] ' + c.id + ' ' + rid + ' ' + f.id);
        if (contentCount(p) < 2) errMsg('[红线短语实词不足 2 个] ' + c.id + ' ' + rid + ' ' + f.id + ' -> ' + p);
      });
    });
  });
  const lost = tw.filter(id => !focusSeen[id]);
  if (lost.length) errMsg('[目标词未分配到任何一轮 focus] ' + c.id + ' -> ' + lost.join(', '));
}

wordIds.forEach(id => { if (!targetUse[id]) errMsg('[词条没有被任何案件使用] ' + id); });

/* ---------- 汇总 ---------- */
console.log('─────────────────────────────');
C.all.forEach(c => console.log('  ' + c.no + ' ' + c.title + ' (' + c.id + ') - ' + c.rounds.length + ' 轮 / ' + c.targetWords.length + ' 词'));
console.log('─────────────────────────────');
const lvCount = { '四级': 0, '六级': 0 };
wordIds.forEach(id => { lvCount[W[id].lv] = (lvCount[W[id].lv] || 0) + 1; });
console.log('词库: ' + wordIds.length + ' 词(四级 ' + lvCount['四级'] + ' / 六级 ' + lvCount['六级'] + ')  案件: ' + C.all.length +
  '  轮次: ' + C.all.reduce((n, c) => n + c.rounds.length, 0) + '  错误: ' + err);
console.log(err === 0 ? '✔ 检查通过' : '✘ 存在错误,必须修复');
process.exit(err === 0 ? 0 : 1);
