/* ============================================================
 * 案件审讯室 · 语音封装
 * 朗读用浏览器内置 SpeechSynthesis;听写用 SpeechRecognition / webkitSpeechRecognition。
 * 识别需要浏览器支持、麦克风授权,通常还需要联网;没有时由界面退回文字输入。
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

  /* ---------- 朗读 ---------- */
  function speak(text, opts) {
    if (!available || !text) return null;
    opts = opts || {};
    try {
      speechSynthesis.cancel(); // 防排队堆叠
      const u = new SpeechSynthesisUtterance(text);
      const v = pickVoice();
      if (v) u.voice = v;
      u.lang = v ? v.lang : 'en-US';
      u.rate = opts.rate || Store.settings.rate || 0.9;
      u.pitch = opts.pitch || 1;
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
    available: function () { return available; }
  };
})();
