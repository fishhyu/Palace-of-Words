/* ============================================================
 * 案件审讯室 · 案件注册表
 * data/words.js 注册词条;data/cases.js 注册案件。
 * 案件的 targetWords 必须都来自词库;每案 5 轮。
 * ============================================================ */
window.CASES = (function () {
  'use strict';
  const cases = [];
  const byId = {};
  const seen = {};

  function register(batch) {
    if (batch && batch.words && batch.words.length) VOCAB.register({ words: batch.words });

    ((batch && batch.cases) || []).forEach(function (c) {
      if (!c || !c.id || !c.title || !c.rounds) {
        console.warn('[CASES] 案件字段不全:', c && c.id);
        return;
      }
      if (seen[c.id]) {
        console.warn('[CASES] 重复案件 id:', c.id);
        return;
      }
      seen[c.id] = 1;
      if (typeof c.order !== 'number') c.order = cases.length;
      c.targetSet = {};
      (c.targetWords || []).forEach(function (id) { c.targetSet[id] = 1; });
      cases.push(c);
      byId[c.id] = c;
    });
  }

  /* 运行时只做轻量告警,严格校验在 tools/check.js */
  function finalize() {
    cases.sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    cases.forEach(function (c) {
      if (!c.rounds || c.rounds.length !== 5) console.warn('[CASES] 案件应为 5 轮:', c.id);
      (c.rounds || []).forEach(function (r) {
        (r.focus || []).forEach(function (id) {
          if (!VOCAB.words[id]) console.warn('[CASES] 轮次目标词不存在:', c.id, r.id, '->', id);
          else if (!c.targetSet[id]) console.warn('[CASES] 轮次目标词不在本案词表:', c.id, r.id, '->', id);
        });
      });
    });
    console.info('[CASES] 案件就绪: ' + cases.length + ' 起 / ' +
      cases.reduce(function (n, c) { return n + (c.rounds ? c.rounds.length : 0); }, 0) + ' 轮审讯');
  }

  return { register: register, finalize: finalize, all: cases, byId: byId };
})();
