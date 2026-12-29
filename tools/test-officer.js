/* ============================================================
 * 警官场景控制器单测  运行: node tools/test-officer.js
 * 加载 js/officer-art.js + js/officer.js(+ 案件数据),检查:
 *  - 案件 → 警官人选映射与缺省兜底
 *  - 反馈 / 判决表情 cue 的优先级
 *  - 场景标记:渐变/裁切 ID 唯一且都被引用、必需部件齐全
 *  - 缺少 OfficerArt / 生成出错时安全降级为空串
 *  - 非法参数被白名单拦下
 * ============================================================ */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');

function newCtx(withArt) {
  const ctx = { console: console };
  ctx.window = ctx;
  vm.createContext(ctx);
  const load = f => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
  if (withArt) load('js/officer-art.js');
  load('js/officer.js');
  return ctx;
}

let pass = 0, fail = 0;
function ok(cond, name) {
  if (cond) { pass++; console.log('  PASS  ' + name); }
  else { fail++; console.error('  FAIL  ' + name); }
}

/* ---------- 1. 案件数据里的警官人选 ---------- */
console.log('案件 → 警官:');
{
  const ctx = newCtx(false);
  ['js/data.js', 'js/case-data.js', 'data/words.js', 'data/cases.js'].forEach(f =>
    vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f }));
  ctx.CASES.finalize();
  const expect = { store: 'male', flat: 'female', ride: 'male', leak: 'female', gallery: 'male', ward: 'female' };
  let male = 0, female = 0;
  ctx.CASES.all.forEach(c => {
    const p = ctx.Officer.personaFor(c);
    ok(p === expect[c.id] && (c.officer === 'male' || c.officer === 'female'), c.no + ' ' + c.id + ' -> ' + p);
    if (p === 'male') male++; else female++;
  });
  ok(male === 3 && female === 3, '男警 / 女警各 3 案 (' + male + ' / ' + female + ')');
}

/* ---------- 2. 纯函数 ---------- */
const ctx = newCtx(true);
const O = ctx.Officer;

console.log('personaFor 兜底:');
ok(O.personaFor({ officer: 'female' }) === 'female', '显式 female');
ok(O.personaFor({ officer: 'male' }) === 'male', '显式 male');
ok(O.personaFor({ officer: 'alien', order: 0 }) === 'male', '非法值按 order=0 -> male');
ok(O.personaFor({ officer: 'alien', order: 1 }) === 'female', '非法值按 order=1 -> female');
ok(O.personaFor({ order: 4 }) === 'male' && O.personaFor({ order: 5 }) === 'female', '缺省按 order 奇偶');
ok(O.personaFor(null) === 'male' && O.personaFor({}) === 'male', '无案件对象不报错');

console.log('feedbackCue 优先级:');
const eq = (a, b) => a.mood === b.mood && a.react === b.react;
ok(eq(O.feedbackCue({ flags: ['x1'], delta: -6 }), { mood: 'stern', react: 'shake' }), 'flags 优先于 delta<0');
ok(eq(O.feedbackCue({ flags: [], delta: 8 }), { mood: 'stern', react: 'slam' }), 'delta>=8 -> stern/slam');
ok(eq(O.feedbackCue({ delta: 3 }), { mood: 'stern', react: 'shake' }), '0<delta<8 -> stern/shake');
ok(eq(O.feedbackCue({ delta: -1 }), { mood: 'pleased', react: 'nod' }), 'delta<0 -> pleased/nod');
ok(eq(O.feedbackCue({ delta: 0 }), { mood: 'neutral', react: '' }), 'delta=0 -> neutral');
ok(eq(O.feedbackCue(null), { mood: 'neutral', react: '' }), '空 entry 不报错');

console.log('verdictCue:');
ok(eq(O.verdictCue('cleared'), { mood: 'pleased', react: 'nod' }), 'cleared -> pleased/nod');
ok(eq(O.verdictCue('arrested'), { mood: 'stern', react: 'slam' }), 'arrested -> stern/slam');
ok(eq(O.verdictCue('inconclusive'), { mood: 'doubtful', react: 'sigh' }), 'inconclusive -> doubtful/sigh');
ok(eq(O.verdictCue('???'), { mood: 'doubtful', react: 'sigh' }), '未知结局按 inconclusive');

/* ---------- 3. 场景标记 ---------- */
console.log('场景标记:');
['male', 'female'].forEach((persona, idx) => {
  const m = O.markup({ persona: persona, variant: 'question', mood: 'neutral', react: '' });
  const ids = (m.match(/ id="([^"]+)"/g) || []).map(s => s.slice(5, -1));
  const uniq = new Set(ids);
  ok(m.length > 8000 && ids.length >= 20, persona + ': 有内容且 id 数量正常 (' + m.length + ' 字节 / ' + ids.length + ' id)');
  ok(uniq.size === ids.length, persona + ': id 无重复(' + uniq.size + '/' + ids.length + ')');
  const refs = (m.match(/url\(#([^)]+)\)/g) || []).map(s => s.slice(5, -1));
  ok(refs.length > 0 && refs.every(r => uniq.has(r)), persona + ': 所有 url(#id) 引用都有定义 (' + refs.length + ')');
  const u0 = ids[0].split('-')[0];
  ok(u0 === 'o' + (idx + 1), persona + ': id 带本实例 uid 前缀 (' + u0 + ')');
  ['off-scene', 'off-camera', 'off-art', 'off-person', 'off-head', 'off-eyes', 'off-brow-l', 'off-brow-r',
    'off-mouth-neutral', 'off-mouth-smile', 'off-mouth-frown', 'off-mouth-smirk', 'off-mouth-open',
    'off-hand-desk', 'off-rec-dot', 'off-desk-items', 'off-crease', 'off-smile-lines', 'data-shot="wide"',
    'aria-hidden="true"'].forEach(tok => {
      if (m.indexOf(tok) < 0) ok(false, persona + ': 缺少 ' + tok);
    });
  ok(true, persona + ': 关键部件/类名齐全');
});

const a = O.markup({ persona: 'male' });
const b = O.markup({ persona: 'female', variant: 'verdict', mood: 'pleased', react: 'nod' });
const aId = (a.match(/ id="([^"]+)"/) || [])[1] || '';
const bId = (b.match(/ id="([^"]+)"/) || [])[1] || '';
ok(aId && bId && aId.split('-')[0] !== bId.split('-')[0], '两次 markup 的 id 前缀不同 (' + aId + ' vs ' + bId + ')');
ok(b.indexOf('data-mood="pleased"') > 0 && b.indexOf('data-react="nod"') > 0 && b.indexOf('data-variant="verdict"') > 0, 'mood / react / variant 写进根属性');

console.log('白名单与降级:');
const bad = O.markup({ persona: 'robot', variant: 'evil', mood: 'angry', react: 'boom' });
ok(bad.indexOf('data-persona="male"') > 0 && bad.indexOf('data-variant="question"') > 0 &&
  bad.indexOf('data-mood="neutral"') > 0 && bad.indexOf('data-react=""') > 0, '非法参数被白名单归一');
const ctxNo = newCtx(false);
ok(ctxNo.Officer.markup({ persona: 'male' }) === '', '缺少 OfficerArt 时返回空串(卡片退回旧样子)');
ctx.OfficerArt = { sceneHtml: function () { throw new Error('boom'); } };
ok(O.markup({ persona: 'male' }) === '', 'OfficerArt 出错时返回空串');

/* ---------- 汇总 ---------- */
console.log('─────────────────────────────');
console.log('警官场景单测: ' + pass + ' 通过, ' + fail + ' 失败');
process.exit(fail === 0 ? 0 : 1);
