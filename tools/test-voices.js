/* ============================================================
 * 语音声源性别选择单测  运行: node tools/test-voices.js
 * 在 VM 里用假的 speechSynthesis 加载 js/speech.js,检查:
 *  - 声源名 -> 性别判断(female/male,各平台常见命名)
 *  - 男警官 persona:'male' 选男声,女警官 persona:'female' 选女声
 *  - 设置里手选的声源:性别相符或无法判断时优先;相反性别时忽略
 *  - 没有对应性别声源时:退回默认英语声源 + 音高近似(男 0.7 / 女 1.28)
 *  - 不传 persona 时行为与原来一致(pitch = 1)
 * ============================================================ */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.join(__dirname, '..');

const FULL = [
  { name: 'Microsoft David - English (United States)', lang: 'en-US', voiceURI: 'David', localService: true },
  { name: 'Microsoft Zira - English (United States)', lang: 'en-US', voiceURI: 'Zira', localService: true },
  { name: 'Microsoft Mark - English (United States)', lang: 'en-US', voiceURI: 'Mark', localService: true },
  { name: 'Google US English', lang: 'en-US', voiceURI: 'GoogleUS', localService: false },
  { name: 'Google UK English Female', lang: 'en-GB', voiceURI: 'GUKF', localService: false },
  { name: 'Google UK English Male', lang: 'en-GB', voiceURI: 'GUKM', localService: false },
  { name: 'Microsoft Huihui - Chinese (Simplified, PRC)', lang: 'zh-CN', voiceURI: 'Huihui', localService: true }
];

function makeCtx(voiceList, voiceURI) {
  const spoken = [];
  function Utt(text) { this.text = text; this.voice = null; this.lang = ''; this.rate = 1; this.pitch = 1; }
  const ctx = {
    console: console,
    SpeechSynthesisUtterance: Utt,
    speechSynthesis: {
      getVoices: function () { return voiceList; },
      addEventListener: function () {},
      speak: function (u) { spoken.push(u); },
      cancel: function () {}
    },
    Store: { settings: { rate: 0.9, voiceURI: voiceURI || '' } },
    _spoken: spoken
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'js/speech.js'), 'utf8'), ctx, { filename: 'js/speech.js' });
  ctx.Speech.init();
  return ctx;
}

let pass = 0, fail = 0;
function ok(cond, name) {
  if (cond) { pass++; console.log('  PASS  ' + name); }
  else { fail++; console.error('  FAIL  ' + name); }
}
function say(ctx, opts) {
  ctx._spoken.length = 0;
  const u = ctx.Speech.speak('Hello there.', opts || {});
  return { u: u, last: ctx._spoken[ctx._spoken.length - 1] };
}
const uriOf = u => (u && u.voice && u.voice.voiceURI) || null;

/* ---------- 1. 声源名 -> 性别 ---------- */
console.log('声源名性别判断:');
{
  const ctx = makeCtx(FULL);
  const G = ctx.Speech.voiceGender;
  ok(G({ name: 'Microsoft David - English (United States)' }) === 'male', 'Microsoft David -> male');
  ok(G({ name: 'Microsoft Zira - English (United States)' }) === 'female', 'Microsoft Zira -> female');
  ok(G({ name: 'Google UK English Female' }) === 'female', 'Google UK English Female -> female(不被 male 误判)');
  ok(G({ name: 'Google UK English Male' }) === 'male', 'Google UK English Male -> male');
  ok(G({ name: 'Google US English' }) === 'female', 'Google US English -> female');
  ok(G({ name: 'Samantha' }) === 'female' && G({ name: 'Daniel' }) === 'male' && G({ name: 'Ting-Ting' }) === '', 'Apple 名字:Samantha 女 / Daniel 男 / Ting-Ting 未知');
  ok(G({ name: 'en-us-x-sfg#female_1-local' }) === 'female' && G({ name: 'en-us-x-tpd#male_2-local' }) === 'male', '安卓 #female_1 / #male_2 命名');
  ok(G({ name: 'Microsoft Huihui - Chinese (Simplified, PRC)' }) === '', '无性别线索的名字返回空');
}

/* ---------- 2. 男警官 -> 男声,女警官 -> 女声 ---------- */
console.log('按警官性别选声源:');
{
  const ctx = makeCtx(FULL);
  let r = say(ctx, { persona: 'male' });
  ok(uriOf(r.last) === 'David', '男警官 -> 男声 (Microsoft David)', uriOf(r.last));
  ok(Math.abs(r.last.pitch - 0.92) < 1e-9, '男声命中时 pitch 0.92', r.last.pitch);

  r = say(ctx, { persona: 'female' });
  ok(uriOf(r.last) === 'Zira', '女警官 -> 女声 (Microsoft Zira)', uriOf(r.last));
  ok(Math.abs(r.last.pitch - 1.06) < 1e-9, '女声命中时 pitch 1.06', r.last.pitch);

  r = say(ctx, {});
  ok(uriOf(r.last) === 'David' && r.last.pitch === 1, '不传 persona:默认首个 en-US, pitch 1', uriOf(r.last) + ' / ' + r.last.pitch);
}

/* ---------- 3. 设置里手选的声源 ---------- */
console.log('设置里手选的声源:');
{
  let ctx = makeCtx(FULL, 'Zira');
  let r = say(ctx, { persona: 'female' });
  ok(uriOf(r.last) === 'Zira', '选了女声 + 女警官:沿用手选', uriOf(r.last));
  r = say(ctx, { persona: 'male' });
  ok(uriOf(r.last) === 'David', '选了女声 + 男警官:忽略手选,自动挑男声', uriOf(r.last));

  const withGeneric = FULL.concat([{ name: 'English (United States)', lang: 'en-US', voiceURI: 'Generic', localService: true }]);
  ctx = makeCtx(withGeneric, 'Generic');
  r = say(ctx, { persona: 'female' });
  ok(uriOf(r.last) === 'Generic' && Math.abs(r.last.pitch - 1.06) < 1e-9, '手选声源无法判断性别:优先沿用手选', uriOf(r.last));
}

/* ---------- 4. 没有对应性别声源:兜底 ---------- */
console.log('找不到对应性别声源时:');
{
  const noMale = FULL.filter(v => v.voiceURI !== 'David' && v.voiceURI !== 'Mark' && v.voiceURI !== 'GUKM');
  let ctx = makeCtx(noMale);
  let r = say(ctx, { persona: 'male' });
  ok(uriOf(r.last) === 'Zira' && Math.abs(r.last.pitch - 0.7) < 1e-9, '全是女声 + 男警官:退回默认声源 + pitch 0.7', uriOf(r.last) + ' / ' + r.last.pitch);

  const noFemale = FULL.filter(v => v.voiceURI !== 'Zira' && v.voiceURI !== 'GoogleUS' && v.voiceURI !== 'GUKF');
  ctx = makeCtx(noFemale);
  r = say(ctx, { persona: 'female' });
  ok(uriOf(r.last) === 'David' && Math.abs(r.last.pitch - 1.28) < 1e-9, '全是男声 + 女警官:退回默认声源 + pitch 1.28', uriOf(r.last) + ' / ' + r.last.pitch);

  const onlyGB = [
    { name: 'Google UK English Male', lang: 'en-GB', voiceURI: 'GUKM', localService: false },
    { name: 'Microsoft Zira - English (United States)', lang: 'en-US', voiceURI: 'Zira', localService: true }
  ];
  ctx = makeCtx(onlyGB);
  r = say(ctx, { persona: 'male' });
  ok(uriOf(r.last) === 'GUKM', '没有 en-US 男声时退而用 en-GB 男声', uriOf(r.last));
}

/* ---------- 5. 其他参数 ---------- */
console.log('参数兼容:');
{
  const ctx = makeCtx(FULL);
  let r = say(ctx, { persona: 'male', pitch: 1.3 });
  ok(r.last.pitch === 1.3, '显式 pitch 优先于性别音高', r.last.pitch);
  r = say(ctx, { persona: 'robot' });
  ok(uriOf(r.last) === 'David' && r.last.pitch === 1, '非法 persona 当没传处理', uriOf(r.last) + ' / ' + r.last.pitch);
  r = say(ctx, { persona: 'female', rate: 0.7 });
  ok(r.last.rate === 0.7 && uriOf(r.last) === 'Zira', 'rate 透传不受影响', r.last.rate);
}

console.log('─────────────────────────────');
console.log('语音声源性别单测: ' + pass + ' 通过, ' + fail + ' 失败');
process.exit(fail === 0 ? 0 : 1);
