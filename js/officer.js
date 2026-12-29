/* ============================================================
 * 案件审讯室 · 警官场景控制器(行为层,不含美术)
 * 只负责:生成场景外壳、切换 data-state / data-mood / data-react。
 * 图形完全由 OfficerArt 提供(js/officer-art.js + css/officer-art.css),
 * 以后换成 AI 立绘只需要替换那两个美术文件,这里不用动。
 * ============================================================ */
window.Officer = (function () {
  'use strict';

  const REACT_MS = 1100;      // 一次性反应(data-react)保留时长,略长于动画
  const STATES = { idle: 1, speaking: 1, listening: 1 };
  const MOODS = { neutral: 1, pleased: 1, stern: 1, doubtful: 1 };
  const REACTS = { nod: 1, shake: 1, slam: 1, sigh: 1 };
  const VARIANTS = { question: 1, feedback: 1, verdict: 1 };

  let root = null;
  let reactTimer = null;
  let uidSeq = 0;

  /* ---------- 纯函数(可在 Node 里单测) ---------- */

  /* 警官人选:案件可写 officer: 'male' | 'female';缺省按 order 奇偶兜底 */
  function personaFor(caseDef) {
    const v = caseDef && caseDef.officer;
    if (v === 'male' || v === 'female') return v;
    let order = caseDef ? Number(caseDef.order) : 0;
    if (!isFinite(order)) order = 0;
    return (Math.abs(Math.round(order)) % 2 === 0) ? 'male' : 'female';
  }

  /* 每轮反馈的表情反应:先匹配先生效 */
  function feedbackCue(entry) {
    entry = entry || {};
    const flags = entry.flags || [];
    const delta = Number(entry.delta) || 0;
    if (flags.length > 0) return { mood: 'stern', react: 'shake' };
    if (delta >= 8) return { mood: 'stern', react: 'slam' };
    if (delta > 0) return { mood: 'stern', react: 'shake' };
    if (delta < 0) return { mood: 'pleased', react: 'nod' };
    return { mood: 'neutral', react: '' };
  }

  /* 判决时的表情 */
  function verdictCue(outcome) {
    if (outcome === 'cleared') return { mood: 'pleased', react: 'nod' };
    if (outcome === 'arrested') return { mood: 'stern', react: 'slam' };
    return { mood: 'doubtful', react: 'sigh' };
  }

  /* ---------- 场景外壳 ---------- */
  function markup(opts) {
    opts = opts || {};
    if (!window.OfficerArt || typeof window.OfficerArt.sceneHtml !== 'function') return '';
    const persona = opts.persona === 'female' ? 'female' : 'male';
    const variant = VARIANTS[opts.variant] ? opts.variant : 'question';
    const mood = MOODS[opts.mood] ? opts.mood : 'neutral';
    const react = REACTS[opts.react] ? opts.react : '';
    const uid = 'o' + (++uidSeq);
    let art = '';
    try { art = window.OfficerArt.sceneHtml({ persona: persona, uid: uid, variant: variant }) || ''; }
    catch (e) { art = ''; }
    if (!art) return '';
    return '<div class="off-scene" data-officer-scene data-persona="' + persona + '" data-variant="' + variant + '"' +
      ' data-state="idle" data-shot="wide" data-mood="' + mood + '" data-react="' + react + '" aria-hidden="true">' +
      '<div class="off-camera">' + art + '</div></div>';
  }

  /* ---------- 实例控制 ---------- */
  function attach(sceneRoot) {
    cleanup();
    root = sceneRoot || null;
    if (!root) return;
    // 反馈 / 判决页把 reaction 直接写进了 markup:挂载后延时清掉
    const react = root.getAttribute('data-react');
    if (react) reactTimer = setTimeout(function () { clearReact(); }, REACT_MS);
  }

  function clearReact() {
    if (reactTimer) { clearTimeout(reactTimer); reactTimer = null; }
    if (root) root.setAttribute('data-react', '');
  }

  function setState(state) {
    if (!root) return;
    if (!STATES[state]) state = 'idle';
    root.setAttribute('data-state', state);
    root.setAttribute('data-shot', state === 'listening' ? 'close' : 'wide');
  }

  function setMood(mood) {
    if (!root) return;
    root.setAttribute('data-mood', MOODS[mood] ? mood : 'neutral');
  }

  function react(name) {
    if (!root || !REACTS[name]) return;
    if (reactTimer) { clearTimeout(reactTimer); reactTimer = null; }
    root.setAttribute('data-react', '');
    void root.offsetWidth; // 强制重排,让同一个动作可以连续重播
    root.setAttribute('data-react', name);
    reactTimer = setTimeout(function () { clearReact(); }, REACT_MS);
  }

  function cleanup() {
    if (reactTimer) { clearTimeout(reactTimer); reactTimer = null; }
    root = null;
  }

  return {
    markup: markup,
    attach: attach,
    setState: setState,
    setMood: setMood,
    react: react,
    cleanup: cleanup,
    personaFor: personaFor,
    feedbackCue: feedbackCue,
    verdictCue: verdictCue
  };
})();
