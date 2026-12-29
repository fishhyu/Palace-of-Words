/* ============================================================
 * 案件审讯室 · 案件审讯引擎(无 DOM,可在 Node 中测试)
 *
 * 职责:
 *  - 文本归一化 / 短语匹配 / 目标词识别 / 嫌疑值计算
 *  - 审讯状态机(question → feedback → 下一轮 / 判决)与存档
 *  - Provider 接口:本地规则判分,以后可替换为 AI 大模型
 *    provider.nextQuestion(ctx)  -> Promise<{text, textZh?}>
 *    provider.assessAnswer(ctx)   -> Promise<{hitFacts:[id], flags:[id]}>
 *    嫌疑值永远由本引擎计算,provider 只负责理解语言。
 * ============================================================ */
window.CaseEngine = (function () {
  'use strict';

  const START_SUSPICION = 65;
  const CLEAR_MAX = 30;
  const ARREST_MIN = 70;
  const ROUND_MIN = -15;
  const ROUND_MAX = 15;
  const PROVIDER_TIMEOUT = 10000;

  /* ============================================================
   * 一、文本处理
   * ============================================================ */
  const STOP = {};
  ('a an the to of in on at for with and or but is am are was were be been being i you he she it we they ' +
    'me him her us them my your his its our their this that these those there here do does did have has had ' +
    'will would can could shall should may might must as by from about into over after before than then so if ' +
    'very just also too').split(' ').forEach(function (w) { STOP[w] = 1; });

  const NEG = {};
  ('not never no nothing nobody none neither nor without hardly barely rarely').split(' ')
    .forEach(function (w) { NEG[w] = 1; });

  /* 展开缩写,保留标点供后面切分句界 */
  function expandText(text) {
    let s = String(text == null ? '' : text).toLowerCase().replace(/[’‘`]/g, "'");
    s = s.replace(/\bcannot\b/g, 'can not');
    /* 语音识别常把缩写写成不带撇号的形式 */
    const bare = {
      dont: 'do not', doesnt: 'does not', didnt: 'did not', wasnt: 'was not', werent: 'were not',
      isnt: 'is not', arent: 'are not', cant: 'can not', couldnt: 'could not', wont: 'will not',
      wouldnt: 'would not', shouldnt: 'should not', havent: 'have not', hasnt: 'has not', hadnt: 'had not'
    };
    s = s.replace(/\b(dont|doesnt|didnt|wasnt|werent|isnt|arent|cant|couldnt|wont|wouldnt|shouldnt|havent|hasnt|hadnt)\b/g,
      function (m) { return bare[m] || m; });
    s = s.replace(/\b([a-z]+)n't\b/g, function (m, base) {
      const fix = { ca: 'can', wo: 'will', sha: 'shall' };
      return (fix[base] || base) + ' not';
    });
    s = s.replace(/\b(i|you|we|they|he|she|it|that|there|who|what|here)'s\b/g, '$1 is');
    s = s.replace(/\b(i)'m\b/g, 'i am');
    s = s.replace(/\b(i|you|we|they)'ve\b/g, '$1 have');
    s = s.replace(/\b(i|you|we|they|he|she|it)'ll\b/g, '$1 will');
    s = s.replace(/\b(i|you|we|they|he|she|it)'d\b/g, '$1 had');
    s = s.replace(/\b(you|we|they)'re\b/g, '$1 are');
    s = s.replace(/'s\b/g, ''); // 所有格 Jekyll's -> jekyll
    return s;
  }

  /* 缩写里的句点不是句界:Mr. Hyde 要连在一起 */
  function prepareText(text) {
    return expandText(text).replace(/\b(mr|mrs|ms|dr|st)\./g, '$1 ');
  }

  /* 返回 token 数组(不带分句界;表达短语用) */
  function tokenize(text) {
    let s = prepareText(text);
    s = s.replace(/[^a-z0-9'|]+/g, function (m) { return /[.!?;,—–]/.test(m) ? ' | ' : ' '; });
    s = s.replace(/'/g, ' ');
    return s.split(/\s+/).filter(function (t) { return t && t !== '|'; });
  }

  /* 带分句界的完整 token 流(匹配用) */
  function tokenStream(text) {
    let s = prepareText(text);
    s = s.replace(/[^a-z0-9'|]+/g, function (m) { return /[.!?;,—–]/.test(m) ? ' | ' : ' '; });
    s = s.replace(/'/g, ' ');
    return s.split(/\s+/).filter(Boolean);
  }

  /* 轻量词形归一:让 accuse/accused、testify/testified、photograph/photographs 等能互相对上 */
  function stem(w) {
    if (!w || w === '|' || w.length < 4) return w;
    if (/ied$/.test(w)) return w.slice(0, -3) + 'y';
    if (/ing$/.test(w) && w.length > 5) {
      let x = w.slice(0, -3);
      if (/([bdfgmnprt])\1$/.test(x)) x = x.slice(0, -1);
      return x;
    }
    if (/ed$/.test(w) && w.length > 4) {
      let x = w.slice(0, -2);
      if (/([bdfgmnprt])\1$/.test(x)) x = x.slice(0, -1);
      return x;
    }
    if (/ies$/.test(w) && w.length > 4) return w.slice(0, -3) + 'y';
    if (/es$/.test(w) && w.length > 4) return w.slice(0, -2);
    if (/s$/.test(w) && !/(ss|us|is|ous)$/.test(w) && w.length > 3) return w.slice(0, -1);
    if (/e$/.test(w) && w.length > 4) return w.slice(0, -1);
    return w;
  }

  function levenshtein(a, b) {
    const m = a.length, n = b.length;
    if (Math.abs(m - n) > 1) return 2;
    const prev = [];
    for (let j = 0; j <= n; j++) prev[j] = j;
    for (let i = 1; i <= m; i++) {
      let last = prev[0];
      prev[0] = i;
      for (let j = 1; j <= n; j++) {
        const tmp = prev[j];
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, last + cost);
        last = tmp;
      }
    }
    return prev[n];
  }

  /* 常见拼写/听写变体折叠:ph→f、ck→k、连续重复字母压成一个 */
  function fold(s) {
    return String(s || '').replace(/ph/g, 'f').replace(/ck/g, 'k').replace(/([a-z])\1+/g, '$1');
  }

  function tokMatch(a, b) {
    if (!a || !b || a === '|' || b === '|') return false;
    if (a === b) return true;
    const fa = fold(a), fb = fold(b);
    if (fa === fb) return true;
    if (fa.length >= 5 && fb.length >= 5 && Math.abs(fa.length - fb.length) <= 1) {
      return levenshtein(fa, fb) <= 1;
    }
    return false;
  }

  function isNegated(tokens, idx, window) {
    window = window || 3;
    for (let j = idx - 1; j >= Math.max(0, idx - window); j--) {
      if (tokens[j] === '|') break;
      if (NEG[tokens[j]]) return true;
    }
    return false;
  }

  /* 判断一条同义表达是否出现在回答里 */
  function phraseHit(stream, stems, phrase) {
    const pRaw = tokenize(phrase);
    if (!pRaw.length) return false;
    const pStem = pRaw.map(stem);
    const pPos = [];
    for (let i = 0; i < pRaw.length; i++) {
      if (!STOP[pRaw[i]]) pPos.push(i); // 否定词不在 STOP 里,会一起参与匹配
    }
    if (!pPos.length) return false;
    const phraseNeg = pRaw.some(function (t) { return NEG[t]; });

    const first = pStem[pPos[0]];
    for (let start = 0; start < stems.length; start++) {
      if (stream[start] === '|') continue;
      if (!tokMatch(stems[start], first)) continue;
      if (!phraseNeg && isNegated(stream, start)) continue;
      let ai = start, ok = true;
      for (let k = 1; k < pPos.length; k++) {
        const want = pStem[pPos[k]];
        let found = -1;
        for (let j = ai + 1; j < stems.length && j <= ai + 6; j++) {
          if (stream[j] === '|') break;
          // 肯定表达中间夹进否定词,整段不算命中(the receipt was not mine != the receipt was mine)
          if (!phraseNeg && NEG[stream[j]]) { ok = false; break; }
          if (tokMatch(stems[j], want)) { found = j; break; }
        }
        if (found < 0) { ok = false; break; }
        ai = found;
      }
      if (ok) return true;
    }
    return false;
  }

  /* 目标词是否被说出(不能是否定形式,如 no alibi / don't have an alibi) */
  function wordFormHit(stream, stems, form) {
    const fRaw = tokenize(form);
    if (!fRaw.length) return false;
    const fStem = fRaw.map(stem);
    for (let start = 0; start < stems.length; start++) {
      if (stream[start] === '|') continue;
      if (!tokMatch(stems[start], fStem[0])) continue;
      let ok = true;
      for (let k = 1; k < fStem.length; k++) {
        if (stems[start + k] === undefined || stream[start + k] === '|' ||
          !tokMatch(stems[start + k], fStem[k])) { ok = false; break; }
      }
      if (ok) return true;
    }
    return false;
  }

  function extractUsedWords(round, answer) {
    const stream = tokenStream(answer);
    const wordsOnly = stream.filter(function (t) { return t !== '|'; });
    const out = [];
    if (!round || wordsOnly.length < 3) return out;
    const stems = stream.map(stem);
    (round.focus || []).forEach(function (id) {
      if (out.indexOf(id) >= 0) return;
      const w = (window.VOCAB && window.VOCAB.words) ? window.VOCAB.words[id] : null;
      if (!w) return;
      const forms = [w.w].concat(w.variants || []);
      if (forms.some(function (f) { return wordFormHit(stream, stems, f); })) out.push(id);
    });
    return out;
  }

  function assessText(round, answer) {
    const stream = tokenStream(answer);
    const wordsOnly = stream.filter(function (t) { return t !== '|'; });
    const res = { hitFacts: [], flags: [] };
    if (!round || wordsOnly.length < 3) return res;
    const stems = stream.map(stem);
    (round.facts || []).forEach(function (f) {
      if ((f.phrases || []).some(function (p) { return phraseHit(stream, stems, p); })) res.hitFacts.push(f.id);
    });
    (round.flags || []).forEach(function (f) {
      if ((f.phrases || []).some(function (p) { return phraseHit(stream, stems, p); })) res.flags.push(f.id);
    });
    return res;
  }

  /* ============================================================
   * 二、计分(纯函数)
   * ============================================================ */
  function uniq(a) {
    const seen = {}, out = [];
    (a || []).forEach(function (x) { if (!seen[x]) { seen[x] = 1; out.push(x); } });
    return out;
  }

  function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }

  function scoreRound(round, assessment, usedWords) {
    const facts = (round && round.facts) || [];
    const totalW = facts.reduce(function (s, f) { return s + (f.weight || 1); }, 0);
    const hits = (assessment && assessment.hitFacts) || [];
    const factResults = facts.map(function (f) {
      return { id: f.id, label: f.label || f.id, weight: f.weight || 1, hit: hits.indexOf(f.id) >= 0 };
    });
    const hitW = factResults.reduce(function (s, x) { return s + (x.hit ? x.weight : 0); }, 0);
    const f = totalW ? hitW / totalW : 0;

    const base = Math.round(-12 * f + 8 * (1 - f));
    const used = uniq(usedWords);
    const wordBonus = f > 0 ? -Math.min(4, 2 * used.length) : 0;

    const flagDefs = (round && round.flags) || [];
    const wantFlags = (assessment && assessment.flags) || [];
    const trig = [];
    wantFlags.forEach(function (id) {
      const def = flagDefs.find(function (x) { return x.id === id; });
      if (def && trig.indexOf(def) < 0) trig.push(def);
    });
    const flagRaw = trig.reduce(function (s, x) { return s + (x.delta || 8); }, 0);
    const flagDelta = Math.min(12, flagRaw);

    const rawDelta = base + wordBonus + flagDelta;
    const delta = clamp(rawDelta, ROUND_MIN, ROUND_MAX);
    return {
      delta: delta, rawDelta: rawDelta, coverage: f,
      base: base, wordBonus: wordBonus, flagDelta: flagDelta,
      factResults: factResults,
      triggeredFlags: trig.map(function (x) { return x.id; })
    };
  }

  function outcomeOf(suspicion) {
    if (suspicion <= CLEAR_MAX) return 'cleared';
    if (suspicion >= ARREST_MIN) return 'arrested';
    return 'inconclusive';
  }

  /* ============================================================
   * 三、Provider(本地默认;以后可替换成 AI)
   * ============================================================ */
  const localProvider = {
    id: 'local',
    nextQuestion: function (ctx) {
      return Promise.resolve({ text: ctx.round.question, textZh: ctx.round.questionZh || '' });
    },
    assessAnswer: function (ctx) {
      return Promise.resolve(assessText(ctx.round, ctx.answer));
    }
  };

  let provider = localProvider;

  function setProvider(p) { provider = p || localProvider; }
  function getProvider() { return provider; }

  function callProvider(fn) {
    return new Promise(function (resolve, reject) {
      let done = false;
      const timer = setTimeout(function () {
        if (done) return;
        done = true;
        reject(new Error('provider timeout'));
      }, PROVIDER_TIMEOUT);
      if (timer && typeof timer.unref === 'function') timer.unref();
      Promise.resolve().then(fn).then(function (v) {
        if (done) return;
        done = true;
        clearTimeout(timer);
        resolve(v);
      }, function (e) {
        if (done) return;
        done = true;
        clearTimeout(timer);
        reject(e);
      });
    });
  }

  function validAssessment(round, res) {
    if (!res || typeof res !== 'object' || !Array.isArray(res.hitFacts)) return null;
    const factIds = (round.facts || []).map(function (f) { return f.id; });
    const flagIds = (round.flags || []).map(function (f) { return f.id; });
    const flags = Array.isArray(res.flags) ? res.flags : [];
    return {
      hitFacts: uniq(res.hitFacts.filter(function (id) { return factIds.indexOf(id) >= 0; })),
      flags: uniq(flags.filter(function (id) { return flagIds.indexOf(id) >= 0; }))
    };
  }

  async function getQuestion(run) {
    const c = (window.CASES && CASES.byId) ? CASES.byId[run.caseId] : null;
    if (!c) return { text: '', textZh: '' };
    const round = c.rounds[run.roundIdx];
    try {
      const q = await callProvider(function () {
        return provider.nextQuestion({ caseDef: c, round: round, roundIndex: run.roundIdx, history: (run.history || []).slice() });
      });
      if (!q || typeof q.text !== 'string' || !q.text.trim()) throw new Error('bad question');
      return { text: q.text.trim(), textZh: (typeof q.textZh === 'string' ? q.textZh : '') || round.questionZh || '' };
    } catch (e) {
      return { text: round.question, textZh: round.questionZh || '' };
    }
  }

  /* ============================================================
   * 四、存档与 SRS
   * ============================================================ */
  function hasStore() {
    return typeof Store !== 'undefined' && Store && Store.K && typeof Store.load === 'function' && typeof Store.save === 'function';
  }

  function loadArchive() {
    let a = hasStore() ? Store.load(Store.K.cases, null) : null;
    if (!a || typeof a !== 'object') a = {};
    if (!a.records || typeof a.records !== 'object') a.records = {};
    if (a.current === undefined) a.current = null;
    return a;
  }

  function saveArchive(a) {
    if (hasStore()) Store.save(Store.K.cases, a);
  }

  function loadRun() {
    if (!hasStore()) return null;
    const r = Store.load(Store.K.caseRun, null);
    if (!r || !window.CASES || !CASES.byId[r.caseId]) return null;
    const c = CASES.byId[r.caseId];
    if (!c.rounds || r.roundIdx < 0 || r.roundIdx >= c.rounds.length) return null;
    if (r.phase !== 'question' && r.phase !== 'feedback') return null;
    return r;
  }

  function saveRun(run) {
    if (run) run.savedAt = Date.now();
    if (hasStore()) Store.save(Store.K.caseRun, run || null);
  }

  function clearRun() {
    if (hasStore()) Store.save(Store.K.caseRun, null);
  }

  function createRun(caseId) {
    const c = (window.CASES && CASES.byId) ? CASES.byId[caseId] : null;
    if (!c) return null;
    const run = {
      caseId: caseId, roundIdx: 0, phase: 'question',
      suspicion: typeof c.startSuspicion === 'number' ? c.startSuspicion : START_SUSPICION,
      history: [], rated: [], startedAt: Date.now(), savedAt: Date.now()
    };
    saveRun(run);
    return run;
  }

  function ensureCurrent() {
    const a = loadArchive();
    if (a.current && CASES.byId[a.current]) return a.current;
    const all = CASES.all.map(function (c) { return c.id; });
    const unplayed = all.filter(function (id) { return !a.records[id]; });
    const pool = unplayed.length ? unplayed : all;
    if (!pool.length) return null;
    const id = pool[Math.floor(Math.random() * pool.length)];
    a.current = id;
    saveArchive(a);
    return id;
  }

  function recordCase(caseId, outcome, suspicion) {
    const a = loadArchive();
    const r = a.records[caseId] || (a.records[caseId] = {
      attempts: 0, lastOutcome: null, bestSuspicion: null, cleared: 0, arrested: 0, lastAt: 0
    });
    r.attempts = (r.attempts || 0) + 1;
    r.lastOutcome = outcome;
    r.lastAt = Date.now();
    if (outcome === 'cleared') r.cleared = (r.cleared || 0) + 1;
    if (outcome === 'arrested') r.arrested = (r.arrested || 0) + 1;
    r.bestSuspicion = (r.bestSuspicion == null) ? suspicion : Math.min(r.bestSuspicion, suspicion);
    if (a.current === caseId) a.current = null;
    saveArchive(a);
    return a;
  }

  function sameLocalDay(ts, now) {
    const a = new Date(ts), b = new Date(now || Date.now());
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }

  /* 每轮结算:每个 focus 词每天最多入一次 SRS;用出来且命中要点 ok,否则 fuzzy */
  function rateFocus(run, round, entry) {
    if (typeof Store === 'undefined' || !Store || typeof Store.rate !== 'function') return;
    run.rated = run.rated || [];
    (round.focus || []).forEach(function (id) {
      if (run.rated.indexOf(id) >= 0) return;
      if (!window.VOCAB || !window.VOCAB.words || !window.VOCAB.words[id]) return;
      const p = Store.prog ? Store.prog(id) : null;
      if (p && p.seen > 0 && p.t && sameLocalDay(p.t)) { run.rated.push(id); return; }
      const used = entry.usedWords.indexOf(id) >= 0;
      const hasHit = entry.hitFacts.length > 0;
      Store.rate(id, (used && hasHit) ? 'ok' : 'fuzzy', !p || !p.seen);
      run.rated.push(id);
    });
  }

  /* ============================================================
   * 五、状态机
   * ============================================================ */
  const GENERIC_REPLIES = {
    strong: ['That matches what we have so far.', 'Good. That answers my question.', 'You are giving me a clear picture.'],
    partial: ['You have told me part of it. What else?', 'That helps a little. Go on.', 'I need the rest of the story.'],
    weak: ['That does not answer my question.', 'Try again. Tell me what actually happened.', 'That is not what I asked.']
  };

  function pickReply(round, coverage, roundIdx) {
    const tier = coverage >= 0.85 ? 'strong' : (coverage >= 0.3 ? 'partial' : 'weak');
    const authored = round.officerReplies && round.officerReplies[tier];
    if (authored) return authored;
    const arr = GENERIC_REPLIES[tier];
    return arr[(roundIdx || 0) % arr.length];
  }

  async function submitAnswer(run, answer) {
    if (!run || run.phase !== 'question') throw new Error('not in question phase');
    const c = CASES.byId[run.caseId];
    const round = c.rounds[run.roundIdx];
    const text = String(answer == null ? '' : answer).trim();
    const wordsOnly = tokenStream(text).filter(function (t) { return t !== '|'; });

    let assessment;
    if (wordsOnly.length < 3) {
      assessment = { hitFacts: [], flags: [] };
    } else {
      try {
        const res = await callProvider(function () {
          return provider.assessAnswer({ caseDef: c, round: round, answer: text, history: (run.history || []).slice() });
        });
        const cleaned = validAssessment(round, res);
        if (!cleaned) throw new Error('bad assessment');
        assessment = cleaned;
      } catch (e) {
        assessment = assessText(round, text);
      }
    }

    const usedWords = wordsOnly.length < 3 ? [] : extractUsedWords(round, text);
    const scored = scoreRound(round, assessment, usedWords);
    const before = run.suspicion;
    const after = clamp(before + scored.delta, 0, 100);
    run.suspicion = after;

    const entry = {
      roundId: round.id,
      roundIdx: run.roundIdx,
      answer: text,
      hitFacts: scored.factResults.filter(function (x) { return x.hit; }).map(function (x) { return x.id; }),
      missedFacts: scored.factResults.filter(function (x) { return !x.hit; }).map(function (x) { return x.id; }),
      flags: scored.triggeredFlags.slice(),
      usedWords: usedWords.slice(),
      delta: after - before, calculatedDelta: scored.delta,
      base: scored.base, wordBonus: scored.wordBonus, flagDelta: scored.flagDelta,
      coverage: scored.coverage,
      suspicionBefore: before, suspicionAfter: after,
      reply: pickReply(round, scored.coverage, run.roundIdx)
    };
    run.history.push(entry);
    run.phase = 'feedback';
    rateFocus(run, round, entry);
    saveRun(run);
    return entry;
  }

  function advance(run) {
    if (!run || run.phase !== 'feedback') throw new Error('not in feedback phase');
    const c = CASES.byId[run.caseId];
    if (run.roundIdx >= c.rounds.length - 1) {
      const outcome = outcomeOf(run.suspicion);
      const summary = {
        done: true, caseId: c.id, outcome: outcome, suspicion: run.suspicion,
        history: run.history.slice(), rated: (run.rated || []).slice()
      };
      recordCase(c.id, outcome, run.suspicion);
      clearRun();
      return summary;
    }
    run.roundIdx++;
    run.phase = 'question';
    saveRun(run);
    return { done: false, run: run };
  }

  return {
    START_SUSPICION: START_SUSPICION, CLEAR_MAX: CLEAR_MAX, ARREST_MIN: ARREST_MIN,
    tokenize: tokenize, tokenStream: tokenStream, stem: stem, phraseHit: phraseHit, tokMatch: tokMatch,
    assessText: assessText, extractUsedWords: extractUsedWords, scoreRound: scoreRound, outcomeOf: outcomeOf,
    localProvider: localProvider, setProvider: setProvider, getProvider: getProvider,
    loadArchive: loadArchive, saveArchive: saveArchive, ensureCurrent: ensureCurrent, recordCase: recordCase,
    loadRun: loadRun, saveRun: saveRun, clearRun: clearRun, createRun: createRun,
    getQuestion: getQuestion, submitAnswer: submitAnswer, advance: advance, sameLocalDay: sameLocalDay
  };
})();
