/* ============================================================
 * 案件审讯室 · 词库注册表
 * data/words.js 通过 window.VOCAB.register({ words: [...] }) 注册词条;
 * 所有词都来自案件(data/words.js),不再有按故事分组的词表。
 * ============================================================ */
window.VOCAB = (function () {
  'use strict';
  const words = {};
  const _seen = {};

  function register(batch) {
    ((batch && batch.words) || []).forEach(function (w) {
      if (!w || !w.id || !w.w || !w.mean) { console.warn('[VOCAB] 词条字段不全:', w && w.id); return; }
      if (_seen[w.id]) { console.warn('[VOCAB] 重复单词 id:', w.id); return; }
      _seen[w.id] = 1;
      w.caseOnly = true;
      words[w.id] = w;
    });
  }

  function finalize() {
    console.info('[VOCAB] 词库就绪: ' + Object.keys(words).length + ' 个单词');
  }

  return { register: register, finalize: finalize, words: words };
})();
