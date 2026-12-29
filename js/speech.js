/* ============================================================
 * 案件审讯室 · 语音封装
 * 朗读用浏览器内置 SpeechSynthesis;听写用 SpeechRecognition / webkitSpeechRecognition。
 * 识别需要浏览器支持、麦克风授权,通常还需要联网;没有时由界面退回文字输入。
 * 警官问话朗读支持 opts.persona='male'|'female':按警官性别自动挑男声/女声,
 * 找不到对应声源时退回默认英语声源并调整音高近似。
 * ============================================================ */
window.Speech = (function () {
  'use strict';
  let voices = [];
  const available = ('speechSynthesis' in window) && typeof SpeechSynthesisUtterance !== 'undefined';
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;

  let rec = null;
  let listenToken = 0;

  function init() {
    if (!available) return;
    const grab = function () {
      voices = speechSynthesis.getVoices() || [];
    };
    grab();
    speechSynthesis.addEventListener('voiceschanged', grab);
  }

  function pickVoice() {
    const uri = Store.settings.voiceURI;
    if (uri) {
      const hit = voices.find(function (v) { return v.voiceURI === uri; });
      if (hit) return hit;
    }
    const en = voices.filter(function (v) { return /^en/i.test(v.lang); });
    return en.find(function (v) { return /en[-_]US/i.test(v.lang); }) || en[0] || null;
  }

  /* ---------- 按警官性别挑声源(男警官 -> 男声,女警官 -> 女声) ---------- */
  /* 各平台语音包命名不统一:先看名字里的 female/male/女/男,再看常见声源名 */
  const FEMALE_NAMES = /female|woman|女|zira|aria|jenny|michelle|\bana\b|sara|sarah|nancy|emma|linda|samantha|victoria|karen|moira|tessa|fiona|serena|kate|allison|ava|susan|hazel|heera|catherine|sonia|libby|natasha|clara|martha|shelley|sandy|flo|grandma|nicky|veena|swara|neerja|kalpana|amelie|audrey|denise|eloise|julie|lea\b|celine|jacqueline|manon|chantal|gabrielle|marie|vivienne|google us english/i;
  const MALE_NAMES = /male|man\b|男|david|mark|guy|ryan|christopher|eric|roger|steffan|thomas|alex\b|daniel|fred|tom\b|aaron|ralph|rishi|reed|rocko|eddy|grandpa|george|james|william|liam|brian|matthew|joey|justin|oliver|arthur|gordon|hemant|madhur|ravi|sean|malcolm|prabhat|jamie|lee\b/i;

  function voiceGender(v) {
    const n = String((v && v.name) || '').toLowerCase();
    if (!n) return '';
    if (FEMALE_NAMES.test(n)) return 'female'; // 注意:female 里含 male,必须先判女声
    if (MALE_NAMES.test(n)) return 'male';
    return '';
  }

  function pickVoiceFor(persona) {
    const en = voices.filter(function (v) { return /^en/i.test(v.lang); });
    // 设置里手选的声源:性别相符(或无法判断性别)时优先
    const uri = Store.settings && Store.settings.voiceURI;
    if (uri) {
      const hit = en.find(function (v) { return v.voiceURI === uri; });
      if (hit) {
        const g = voiceGender(hit);
        if (!g || g === persona) return { voice: hit, matched: true };
      }
    }
    const same = en.filter(function (v) { return voiceGender(v) === persona; });
    if (same.length) {
      const score = function (v) {
        const l = String(v.lang || '').toLowerCase().replace('_', '-');
        let s = 0;
        if (l === 'en-us') s += 4;
        else if (l === 'en-gb') s += 3;
        else if (/^en/.test(l)) s += 2;
        if (v.localService) s += 1; // 本地声源不依赖网络,更稳
        if (/natural|online|neural/i.test(String(v.name || ''))) s += 1;
        return s;
      };
      same.sort(function (a, b) { return score(b) - score(a); });
      return { voice: same[0], matched: true };
    }
    // 找不到对应性别的声源:用默认英语声源,并在音高上近似
    return { voice: pickVoice(), matched: false };
  }

  /* ---------- 朗读 ---------- */
  function speak(text, opts) {
    if (!available || !text) return null;
    opts = opts || {};
    try {
      speechSynthesis.cancel(); // 防排队堆叠
      const u = new SpeechSynthesisUtterance(text);
      const persona = (opts.persona === 'male' || opts.persona === 'female') ? opts.persona : '';
      let v = null, matched = true;
      if (persona) {
        const sel = pickVoiceFor(persona);
        v = sel.voice;
        matched = sel.matched;
      } else {
        v = pickVoice();
      }
      if (v) u.voice = v;
      u.lang = v ? v.lang : 'en-US';
      u.rate = opts.rate || Store.settings.rate || 0.9;
      if (opts.pitch) u.pitch = opts.pitch;
      else if (persona === 'male') u.pitch = matched ? 0.92 : 0.7;
      else if (persona === 'female') u.pitch = matched ? 1.06 : 1.28;
      else u.pitch = 1;
      if (typeof opts.onstart === 'function') u.onstart = opts.onstart;
      if (typeof opts.onboundary === 'function') u.onboundary = opts.onboundary;
      if (typeof opts.onend === 'function') u.onend = opts.onend;
      if (typeof opts.onerror === 'function') u.onerror = opts.onerror;
      speechSynthesis.speak(u);
      return u;
    } catch (e) { return null; }
  }

  function stop() {
    if (!available) return;
    try { speechSynthesis.cancel(); } catch (e) { /* 静默降级 */ }
  }

  /* ---------- 识别 ---------- */
  function sttAvailable() { return !!SR; }

  /* 停止并作废当前识别实例;迟到的回调会被 token 忽略 */
  function stopListening() {
    listenToken++;
    const r = rec;
    rec = null;
    if (!r) return;
    try {
      r.onstart = r.onresult = r.onerror = r.onend = null;
      r.abort();
    } catch (e) {
      try { r.stop(); } catch (e2) { /* 忽略 */ }
    }
  }

  /*
   * opts: { lang, onStart, onInterim(displayText), onFinal(finalText), onError(code), onEnd(finalText) }
   * 返回 true 表示已尝试启动。
   */
  function listen(opts) {
    opts = opts || {};
    if (!SR) {
      if (opts.onError) opts.onError('unsupported');
      return false;
    }
    stopListening();
    const token = ++listenToken;
    let r;
    try { r = new SR(); }
    catch (e) {
      if (opts.onError) opts.onError('unsupported');
      return false;
    }
    r.lang = opts.lang || 'en-US';
    r.continuous = false;
    r.interimResults = true;
    r.maxAlternatives = 1;

    let finalText = '';
    let gotError = '';

    r.onstart = function () {
      if (token !== listenToken) return;
      if (opts.onStart) opts.onStart();
    };
    r.onresult = function (e) {
      if (token !== listenToken) return;
      let fin = '', inter = '';
      for (let i = 0; i < e.results.length; i++) {
        const t = (e.results[i] && e.results[i][0] && e.results[i][0].transcript) || '';
        if (e.results[i].isFinal) fin += t + ' ';
        else inter += t + ' ';
      }
      finalText = fin.replace(/\s+/g, ' ').trim();
      const shown = (finalText + ' ' + inter.replace(/\s+/g, ' ').trim()).trim();
      if (opts.onInterim) opts.onInterim(shown || finalText);
    };
    r.onerror = function (e) {
      if (token !== listenToken) return;
      gotError = (e && e.error) || 'unknown';
      if (opts.onError) opts.onError(gotError);
    };
    r.onend = function () {
      if (token !== listenToken) return;
      rec = null;
      if (opts.onFinal && finalText) opts.onFinal(finalText);
      if (opts.onEnd) opts.onEnd(finalText, gotError);
    };

    rec = r;
    try {
      r.start();
      return true;
    } catch (e) {
      rec = null;
      if (opts.onError) opts.onError('start-failed');
      return false;
    }
  }

  return {
    init: init,
    speak: speak,
    stop: stop,
    listen: listen,
    stopListening: stopListening,
    sttAvailable: sttAvailable,
    voices: function () { return voices; },
    available: function () { return available; },
    voiceGender: voiceGender,
    pickVoiceFor: pickVoiceFor
  };
})();
