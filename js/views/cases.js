/* ============================================================
 * 案件审讯室 · 案件审讯室界面
 * 大厅 → 案卷档案 → 简报 → 全屏审讯(5 轮) → 判决
 * 逻辑都在 CaseEngine;这里只管渲染、TTS / STT 与交互。
 * ============================================================ */
(function () {
  'use strict';
  window.VIEWS = window.VIEWS || {};

  let screen = 'hub';       // hub | archive | briefing | session | verdict
  let currentRun = null;
  let currentQ = null;      // { text, textZh } 当前这轮问话(反馈页复用)
  let askSeq = 0;           // 防止异步问到一半已离开/换题
  let listening = false;
  let answerManual = false;
  let accountZh = false;
  let micErr = '';
  let speakSeq = 0;         // 朗读状态令牌:旧朗读的回调不会影响新画面
  let speakTimer = null;    // 朗读动画的兜底计时(onend 不来时回待机)
  let micPending = false;   // 已按麦克风、还在等识别启动 / 授权
  let micWatch = null;      // 麦克风启动看门狗

  const OUTCOME_META = {
    cleared: { stamp: '摆脱嫌疑', title: '你洗清了嫌疑' },
    inconclusive: { stamp: '证据不足', title: '证据不足,暂时释放' },
    arrested: { stamp: '批准逮捕', title: '你被批准逮捕' }
  };

  function el() { return document.getElementById('view-cases'); }
  function esc(s) { return UI.esc(s); }

  function activate() {
    document.querySelectorAll('.view').forEach(function (v) { v.classList.remove('active'); });
    el().classList.add('active');
  }

  function cleanupAudio() {
    if (window.Speech) {
      try { Speech.stopListening(); } catch (e) { /* 忽略 */ }
      try { Speech.stop(); } catch (e2) { /* 忽略 */ }
    }
    listening = false;
    micPending = false;
    clearMicWatch();
    resetSpeakingUI();
    if (window.Officer) { try { Officer.cleanup(); } catch (e3) { /* 忽略 */ } }
  }

  /* ---------- 警官场景:状态辅助 ---------- */
  function officerOn() { return !!(window.Officer && typeof window.Officer.markup === 'function'); }

  function clearMicWatch() {
    if (micWatch) { clearTimeout(micWatch); micWatch = null; }
  }

  /* 复位"警官正在朗读"的视觉状态:作废旧回调 + 清兜底计时 + 回待机 */
  function resetSpeakingUI() {
    speakSeq++;
    if (speakTimer) { clearTimeout(speakTimer); speakTimer = null; }
    if (window.Officer) { try { Officer.setState('idle'); } catch (e) { /* 忽略 */ } }
  }

  /* 把刚渲染进 #view-cases 的场景挂到 Officer 控制器上(反馈/判决的一次性反应从这里开始) */
  function attachOfficer() {
    if (!officerOn()) return;
    const scene = el().querySelector('[data-officer-scene]');
    if (scene) { try { Officer.attach(scene); } catch (e) { /* 忽略 */ } }
  }

  function shortMean(mean) {
    return String(mean || '').split(/[;；]/)[0];
  }

  function wordChip(id, cls) {
    const w = VOCAB.words[id];
    if (!w) return '';
    return '<button type="button" class="word-link case-word-chip' + (cls ? ' ' + cls : '') + '" data-word="' + esc(id) + '">' +
      '<b>' + esc(w.w) + '</b><i>' + esc(shortMean(w.mean)) + '</i></button>';
  }

  /* ============================================================
   * 大厅
   * ============================================================ */
  function renderHub() {
    cleanupAudio();
    askSeq++;
    screen = 'hub';
    currentRun = null;
    currentQ = null;
    document.body.classList.remove('in-case');
    activate();

    const archive = CaseEngine.loadArchive();
    const run = CaseEngine.loadRun();
    const records = archive.records || {};
    let cleared = 0, inconclusive = 0, arrested = 0, resolved = 0;
    CASES.all.forEach(function (c) {
      const r = records[c.id];
      if (!r || !r.lastOutcome) return;
      resolved++;
      if (r.lastOutcome === 'cleared') cleared++;
      else if (r.lastOutcome === 'inconclusive') inconclusive++;
      else if (r.lastOutcome === 'arrested') arrested++;
    });

    let cur;
    if (run && CASES.byId[run.caseId]) {
      const c = CASES.byId[run.caseId];
      cur =
        '<button type="button" class="case-entry current frame" id="case-cur">' +
        '<span class="case-wax">第一嫌疑人</span>' +
        '<span class="case-entry-icon">' + UI.icon('shield') + '</span>' +
        '<span class="case-entry-kicker">当前案件 · ' + esc(c.no) + '</span>' +
        '<span class="case-entry-title">' + esc(c.title) + '</span>' +
        '<span class="case-entry-meta">进行中 · 第 ' + (run.roundIdx + 1) + ' / ' + c.rounds.length + ' 轮 · 嫌疑值 ' + run.suspicion + '</span>' +
        '<span class="case-entry-cta">' + UI.icon('arrow-right') + ' 继续审讯</span>' +
        '</button>';
    } else if (archive.current && CASES.byId[archive.current]) {
      const c = CASES.byId[archive.current];
      cur =
        '<button type="button" class="case-entry current frame" id="case-cur">' +
        '<span class="case-wax">第一嫌疑人</span>' +
        '<span class="case-entry-icon">' + UI.icon('shield') + '</span>' +
        '<span class="case-entry-kicker">当前案件 · ' + esc(c.no) + '</span>' +
        '<span class="case-entry-title">' + esc(c.title) + '</span>' +
        '<span class="case-entry-meta">随机指派 · ' + c.rounds.length + ' 轮审讯 · ' + c.targetWords.length + ' 个目标词</span>' +
        '<span class="case-entry-cta">' + UI.icon('arrow-right') + ' 查看案卷</span>' +
        '</button>';
    } else {
      cur =
        '<button type="button" class="case-entry current frame" id="case-cur">' +
        '<span class="case-wax">第一嫌疑人</span>' +
        '<span class="case-entry-icon">' + UI.icon('shield') + '</span>' +
        '<span class="case-entry-kicker">当前案件</span>' +
        '<span class="case-entry-title">随机指派一案</span>' +
        '<span class="case-entry-meta">从 ' + CASES.all.length + ' 本案卷中抽一案,先读你的版本,再接受审讯。</span>' +
        '<span class="case-entry-cta">' + UI.icon('arrow-right') + ' 抽取案件</span>' +
        '</button>';
    }

    const archiveCard =
      '<button type="button" class="case-entry archive frame" id="case-arc">' +
      '<span class="case-entry-icon">' + UI.icon('folder') + '</span>' +
      '<span class="case-entry-kicker">过往案件</span>' +
      '<span class="case-entry-title">翻阅案卷档案</span>' +
      '<span class="case-entry-meta">已审结 ' + resolved + ' / ' + CASES.all.length + ' 起<br>' +
      '摆脱嫌疑 ' + cleared + ' · 证据不足 ' + inconclusive + ' · 逮捕 ' + arrested + '</span>' +
      '<span class="case-entry-cta">' + UI.icon('arrow-right') + ' 翻阅全部案卷</span>' +
      '</button>';

    el().innerHTML =
      '<div class="hero case-hero">' +
      '<div class="sh-icon">' + UI.icon('shield') + '</div>' +
      '<h1 class="hero-title">案件审讯室</h1>' +
      '<div class="hero-sub">第一视角 · 英文口供 · 用目标词洗清你的嫌疑</div>' +
      '</div>' +
      '<div class="case-entry-grid">' + cur + archiveCard + '</div>' +
      '<div class="case-hub-note">' +
      '<b>怎么玩</b>　先读你视角下的经过 → 听警官用英文提问 → 点麦克风用英语回答 → 每轮看嫌疑值升降 → 5 轮后宣判。' +
      '案子里有 16 个目标词,用对了不仅加分,还会记进复习。' +
      '</div>';

    el().querySelector('#case-cur').onclick = function () {
      const active = CaseEngine.loadRun();
      if (active) { startSession(active); return; }
      const id = CaseEngine.ensureCurrent();
      if (id) renderBriefing(id); else UI.toast('暂时没有可用的案件');
    };
    el().querySelector('#case-arc').onclick = function () { renderArchive(); };
  }

  /* ============================================================
   * 过往案件
   * ============================================================ */
  function renderArchive() {
    cleanupAudio();
    askSeq++;
    screen = 'archive';
    currentRun = null;
    document.body.classList.remove('in-case');
    activate();

    const archive = CaseEngine.loadArchive();
    const records = archive.records || {};
    const active = CaseEngine.loadRun();

    const cards = CASES.all.map(function (c) {
      const r = records[c.id];
      let stamp = '<span class="case-stamp open">未结案</span>';
      if (r && r.lastOutcome && OUTCOME_META[r.lastOutcome]) {
        stamp = '<span class="case-stamp ' + r.lastOutcome + '">' + OUTCOME_META[r.lastOutcome].stamp + '</span>';
      }
      const extra = r && r.attempts > 1 ? '已审 ' + r.attempts + ' 次' : '';
      return '<button type="button" class="case-archive-card frame" data-case="' + esc(c.id) + '">' +
        '<span class="case-archive-top"><span class="case-archive-no">' + esc(c.no) + '</span>' + stamp + '</span>' +
        '<span class="case-archive-title">' + esc(c.title) + '</span>' +
        '<span class="case-archive-role">你是' + esc(c.role) + ' · ' + c.targetWords.length + ' 个目标词' + (extra ? ' · ' + extra : '') + '</span>' +
        '</button>';
    }).join('');

    el().innerHTML =
      '<div class="case-subhead">' +
      '<button type="button" class="btn ghost" id="case-back">' + UI.icon('arrow-left') + ' 大厅</button>' +
      '<h2>过往案件</h2><span class="case-subhead-note">全部 ' + CASES.all.length + ' 本案卷</span>' +
      '</div>' +
      (active ? '<div class="case-active-note">' + UI.icon('info') + ' 你还有一桩进行中的审讯:' + esc(CASES.byId[active.caseId].title) + '。查看旧案卷不会影响它;要从这里重玩别的案子,会先问你是否替换。</div>' : '') +
      '<div class="case-archive-grid">' + cards + '</div>' +
      '<div class="case-hub-note">案卷可以反复重读、重玩。同一个词每天只记一次复习,重玩不会刷高等级。</div>';

    el().querySelector('#case-back').onclick = renderHub;
    el().querySelectorAll('.case-archive-card').forEach(function (b) {
      b.onclick = function () { renderBriefing(b.dataset.case); };
    });
  }

  /* ============================================================
   * 案件简报
   * ============================================================ */
  function accountHtml(c, showZh) {
    return c.account.map(function (p) {
      return '<div class="case-account-p">' + UI.renderStoryText(p.en) +
        (showZh ? '<p class="case-zh">' + esc(p.zh) + '</p>' : '') + '</div>';
    }).join('');
  }

  function renderBriefing(caseId) {
    cleanupAudio();
    askSeq++;
    screen = 'briefing';
    currentRun = null;
    document.body.classList.remove('in-case');
    activate();

    const c = CASES.byId[caseId];
    if (!c) { renderHub(); return; }
    const active = CaseEngine.loadRun();
    const sameRun = active && active.caseId === c.id;
    const startLabel = sameRun ? '继续审讯(第 ' + (active.roundIdx + 1) + ' / ' + c.rounds.length + ' 轮)' : '我已了解,接受审讯';

    el().innerHTML =
      '<div class="case-subhead">' +
      '<button type="button" class="btn ghost" id="case-back">' + UI.icon('arrow-left') + ' 大厅</button>' +
      '<h2>案件简报</h2>' +
      '</div>' +

      '<div class="case-brief frame">' +
      '<div class="case-brief-meta"><span class="case-brief-no">' + esc(c.no) + (c.place ? ' · ' + esc(c.place) : '') + '</span>' +
      '<span class="case-stamp first">第一嫌疑人</span></div>' +
      '<h1 class="case-brief-title">' + esc(c.title) + '</h1>' +
      '<div class="case-brief-en">' + esc(c.titleEn) + '</div>' +
      '<div class="case-role-line"><b>你的身份</b>' + esc(c.role) + '</div>' +
      '<div class="case-charge">' + UI.icon('gavel') + '<span><b>指控</b>　' + esc(c.charge) + '</span></div>' +
      '<p class="case-hook">' + esc(c.hook) + '</p>' +
      '</div>' +

      '<div class="case-section-head"><h3>你的口供</h3><span>你记得的版本,不一定就是全部</span>' +
      '<button type="button" class="btn ghost case-zh-toggle' + (accountZh ? ' active' : '') + '" id="case-zh">' + UI.icon('book') + ' 中文对照</button></div>' +
      '<div class="story-text case-account frame" id="case-account-wrap">' + accountHtml(c, accountZh) + '</div>' +

      '<div class="case-section-head"><h3>本案目标词 · ' + c.targetWords.length + '</h3><span>点词看释义与发音</span></div>' +
      '<div class="case-word-chips case-target-list">' + c.targetWords.map(function (id) { return wordChip(id); }).join('') + '</div>' +

      '<div class="case-brief-actions">' +
      '<button type="button" class="btn primary big" id="case-start">' + UI.icon('shield') + ' ' + startLabel + '</button>' +
      '<div class="case-note">' + c.rounds.length + ' 轮英文审讯 · 建议戴耳机 · 语音输入需要麦克风权限,也可以直接打字回答</div>' +
      '</div>';

    el().querySelector('#case-back').onclick = renderHub;
    el().querySelector('#case-zh').onclick = function () {
      accountZh = !accountZh;
      el().querySelector('#case-account-wrap').innerHTML = accountHtml(c, accountZh);
      this.classList.toggle('active', accountZh);
    };
    el().querySelector('#case-start').onclick = function () {
      const existing = CaseEngine.loadRun();
      const go = function () {
        const use = (existing && existing.caseId === c.id) ? existing : CaseEngine.createRun(c.id);
        if (!use) { UI.toast('案件数据异常'); return; }
        startSession(use);
      };
      if (existing && existing.caseId !== c.id) {
        const old = CASES.byId[existing.caseId];
        UI.confirmModal(
          '替换当前审讯?',
          '你还有一桩未完成的审讯:' + (old ? old.title : existing.caseId) + '(第 ' + (existing.roundIdx + 1) + ' 轮)。开始本案会替换它,原进度不再保留。',
          go
        );
      } else go();
    };
  }

  /* ============================================================
   * 审讯室 · 通用外壳
   * ============================================================ */
  function topHtml(run) {
    const c = CASES.byId[run.caseId];
    const total = c.rounds.length;
    let bars = '';
    for (let i = 0; i < total; i++) {
      bars += '<i class="' + (i < run.roundIdx ? 'done' : (i === run.roundIdx ? 'now' : '')) + '"></i>';
    }
    return '<div class="case-top">' +
      '<button type="button" class="btn ghost case-exit" title="暂时离开" aria-label="暂时离开">' + UI.icon('arrow-left') + '</button>' +
      '<div class="case-top-mid"><div class="case-top-title">' + esc(c.no + ' · ' + c.title) + '</div>' +
      '<div class="case-top-round">第 ' + (run.roundIdx + 1) + ' / ' + total + ' 轮</div></div>' +
      '<button type="button" class="btn ghost case-sub-toggle' + (Store.settings.caseSubtitles ? ' active' : '') + '" title="显示 / 隐藏英文字幕" aria-label="切换字幕">' +
      UI.icon('eye') + '<span>字幕</span></button>' +
      '</div>' +
      '<div class="case-progress">' + bars + '</div>';
  }

  function suspicionHtml(value) {
    const tier = value <= CaseEngine.CLEAR_MAX ? 'low' : (value >= CaseEngine.ARREST_MIN ? 'high' : 'mid');
    const v = Math.max(0, Math.min(100, value));
    return '<div class="case-susp ' + tier + '">' +
      '<div class="case-susp-head"><span class="case-susp-name">嫌疑值</span><b class="case-susp-num">' + v + '</b></div>' +
      '<div class="case-susp-track">' +
      '<div class="case-susp-fill" style="width:' + v + '%"></div>' +
      '<span class="case-susp-tick" style="left:' + CaseEngine.CLEAR_MAX + '%"></span>' +
      '<span class="case-susp-tick" style="left:' + CaseEngine.ARREST_MIN + '%"></span>' +
      '</div>' +
      '<div class="case-susp-scale"><span>0 清白</span><span>' + CaseEngine.CLEAR_MAX + '</span><span>' + CaseEngine.ARREST_MIN + '</span><span>100 定罪</span></div>' +
      '</div>';
  }

  function questionCardHtml(q, revealed, opts) {
    opts = opts || {};
    let scene = '';
    if (officerOn()) {
      scene = Officer.markup({
        persona: opts.caseDef ? Officer.personaFor(opts.caseDef) : 'male',
        variant: opts.variant || 'question',
        mood: opts.mood || 'neutral',
        react: opts.react || ''
      });
    }
    return '<div class="case-question-card frame' + (scene ? ' has-scene' : '') + (revealed ? ' show-text' : '') + '"' + (revealed ? ' data-revealed="1"' : '') + '>' +
      scene +
      '<div class="case-officer-row"><span class="case-officer-badge">警官</span>' +
      '<div class="case-q-actions">' +
      '<button type="button" class="btn ghost case-play-slow">慢速</button>' +
      '<button type="button" class="btn ghost case-play">' + UI.icon('volume') + ' 重听</button>' +
      '</div></div>' +
      '<div class="case-question-text"><p class="en">' + esc(q.text) + '</p>' +
      (q.textZh ? '<p class="case-q-zh">' + esc(q.textZh) + '</p>' : '') + '</div>' +
      '<div class="case-question-mask">' + UI.icon('ear') + ' 先听警官问话。没听清可以重听;想边听边看,点右上角「字幕」。</div>' +
      '</div>';
  }

  function applySubtitle() {
    const card = el().querySelector('.case-question-card');
    if (!card) return;
    const show = !!Store.settings.caseSubtitles || card.dataset.revealed === '1';
    card.classList.toggle('show-text', show);
  }

  function bindTop(run) {
    const exitBtn = el().querySelector('.case-exit');
    if (exitBtn) exitBtn.onclick = askExit;
    const sub = el().querySelector('.case-sub-toggle');
    if (sub) sub.onclick = function () {
      Store.setSetting('caseSubtitles', !Store.settings.caseSubtitles);
      this.classList.toggle('active', !!Store.settings.caseSubtitles);
      applySubtitle();
    };
  }

  function playQuestion(slow) {
    if (!currentQ || !currentQ.text) return null;
    const base = Store.settings.rate || 0.9;
    const rate = slow ? Math.max(0.55, base - 0.22) : base;
    resetSpeakingUI();
    if (!window.Speech) return null;
    const seq = askSeq;
    const token = speakSeq;
    const words = String(currentQ.text).trim().split(/\s+/).length;
    /* 警官问话:男警官用男声,女警官用女声 */
    const cdef = currentRun && CASES.byId[currentRun.caseId];
    const persona = (window.Officer && cdef) ? Officer.personaFor(cdef) : 'male';
    return Speech.speak(currentQ.text, {
      rate: rate,
      persona: persona,
      onstart: function () {
        if (seq !== askSeq || token !== speakSeq) return;
        if (window.Officer) Officer.setState('speaking');
        // 仅视觉的兜底:个别浏览器 onend 不来时,按词数估算时长后自己回到待机
        const est = Math.max(2500, Math.min(30000, (words / Math.max(0.5, rate)) * 420 + 1500));
        if (speakTimer) clearTimeout(speakTimer);
        speakTimer = setTimeout(function () {
          if (seq !== askSeq || token !== speakSeq) return;
          speakTimer = null;
          if (window.Officer) Officer.setState('idle');
        }, est);
      },
      onend: function () {
        if (seq !== askSeq || token !== speakSeq) return;
        resetSpeakingUI();
      },
      onerror: function () {
        if (seq !== askSeq || token !== speakSeq) return;
        resetSpeakingUI();
      }
    });
  }

  function askExit() {
    if (screen !== 'session' || !currentRun) return;
    UI.confirmModal('暂时离开审讯?', '当前进度会保留。回到大厅后点「继续审讯」,就能从这一轮接着回答。', function () {
      cleanupAudio();
      askSeq++;
      currentRun = null;
      screen = 'hub';
      document.body.classList.remove('in-case');
      Router.go('#/cases');
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!document.body.classList.contains('in-case')) return;
    if (document.querySelector('.modal-mask')) return;
    e.preventDefault();
    askExit();
  });

  function startSession(run) {
    cleanupAudio();
    currentRun = run;
    screen = 'session';
    document.body.classList.add('in-case');
    activate();
    if (run.phase === 'feedback' && run.history && run.history.length) {
      renderFeedback(run, run.history[run.history.length - 1]);
    } else {
      loadRound(run);
    }
  }

  /* ============================================================
   * 审讯室 · 提问
   * ============================================================ */
  async function loadRound(run) {
    cleanupAudio();
    askSeq++;
    currentRun = run;
    screen = 'session';
    currentQ = null;
    answerManual = false;
    micErr = '';
    document.body.classList.add('in-case');
    activate();

    const seq = askSeq;
    el().innerHTML = topHtml(run) + suspicionHtml(run.suspicion) +
      '<div class="case-stage"><div class="case-loading">' + UI.icon('ear') + ' 警官正在翻阅案卷…</div></div>';
    bindTop(run);

    const q = await CaseEngine.getQuestion(run);
    if (seq !== askSeq || screen !== 'session' || currentRun !== run) return;
    currentQ = q;
    renderQuestion(run, q);
    setTimeout(function () {
      if (seq === askSeq && screen === 'session' && currentRun === run && !listening && !micPending && !answerManual) playQuestion(false);
    }, 300);
  }

  function micErrorText(code) {
    switch (code) {
      case 'not-allowed':
      case 'service-not-allowed': return '没有麦克风权限。请在浏览器地址栏允许麦克风,或直接输入英文。';
      case 'network': return '语音识别需要联网(由浏览器提供)。现在可以先用文字输入。';
      case 'no-speech': return '没听清,再说一次试试。';
      case 'audio-capture': return '没有检测到麦克风,请检查设备或直接输入。';
      case 'unsupported':
      case 'start-failed': return '语音识别没能启动,请直接输入英文。';
      default: return '语音识别中断了,可以再试一次,或直接输入英文。';
    }
  }

  function micRowHtml() {
    const stt = Speech.sttAvailable();
    return '<div class="case-mic-row">' +
      '<button type="button" class="case-mic" id="case-mic" aria-label="开始语音输入"' +
      (stt ? '' : ' disabled title="此浏览器不支持语音识别,请直接输入英文"') + '>' + UI.icon('mic') + '</button>' +
      '<div class="case-mic-side">' +
      '<div class="case-mic-title" id="case-mic-title">' + (stt ? '点一下,开口说英语' : '此浏览器不支持语音识别') + '</div>' +
      '<div class="case-mic-msg" id="case-mic-msg">' + (stt
        ? '语音由浏览器识别,需要联网;识别结果可以修改后再提交。'
        : '请直接在文本框输入英文;Chrome / Edge 支持语音输入。') + '</div>' +
      '</div>' +
      (stt ? '<button type="button" class="btn ghost case-retype" id="case-retype">' + UI.icon('replay') + ' 重说</button>' : '') +
      '</div>';
  }

  function renderQuestion(run, q) {
    const c = CASES.byId[run.caseId];
    const round = c.rounds[run.roundIdx];
    const focusHtml = round.focus.map(function (id) { return wordChip(id); }).join('');
    const hints = round.facts.map(function (f) { return '<li>' + esc(f.label) + '</li>'; }).join('');

    el().innerHTML = topHtml(run) + suspicionHtml(run.suspicion) +
      '<div class="case-stage">' +
      questionCardHtml(q, false, { caseDef: c, variant: 'question' }) +
      micRowHtml() +
      '<div class="case-words-row"><div class="case-words-label">' + UI.icon('target') + ' 本轮争取用上这些词</div>' +
      '<div class="case-word-chips">' + focusHtml + '</div></div>' +
      '<div class="case-hint-row"><button type="button" class="btn ghost case-hint-btn">' + UI.icon('info') + ' 回答提示(中文要点)</button></div>' +
      '<div class="case-hint" id="case-hint"><b>这题要交代清楚:</b><ul>' + hints + '</ul></div>' +
      '<div class="case-answer-wrap frame">' +
      '<div class="case-answer-label"><span>你的回答(英语)</span><span>语音转写后可修改文字</span></div>' +
      '<textarea id="case-answer" rows="3" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="点下方麦克风说英语,或直接在这里输入…"></textarea>' +
      '</div>' +
      '<div class="case-submit-row"><button type="button" class="btn primary big case-submit" id="case-submit" disabled>' + UI.icon('check') + ' 提交口供</button></div>' +
      '</div>';

    attachOfficer();
    bindTop(run);
    bindQuestion(run, round);
    applySubtitle();
  }

  function bindQuestion(run, round) {
    const ta = el().querySelector('#case-answer');
    const submit = el().querySelector('#case-submit');
    const hintBtn = el().querySelector('.case-hint-btn');
    const hint = el().querySelector('#case-hint');

    function sync() { submit.disabled = !ta.value.trim() || submit.dataset.busy === '1'; }
    function setListenUI(on) {
      listening = on;
      const mic = el().querySelector('#case-mic');
      if (mic) {
        mic.classList.toggle('listening', on);
        mic.setAttribute('aria-label', on ? '结束语音输入' : '开始语音输入');
      }
      const title = el().querySelector('#case-mic-title');
      if (title) title.textContent = on ? '正在听… 说完再点一下结束' : '点一下,开口说英语';
      if (window.Officer) Officer.setState(on ? 'listening' : 'idle');
    }
    function setMsg(text) {
      const m = el().querySelector('#case-mic-msg');
      if (m) m.textContent = text;
    }
    function stopListeningUI(msg) {
      micPending = false;
      clearMicWatch();
      try { Speech.stopListening(); } catch (e) { /* 忽略 */ }
      setListenUI(false);
      if (msg) setMsg(msg);
    }

    ta.addEventListener('input', function () { answerManual = true; sync(); });
    ta.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); submit.click(); }
    });
    sync();

    hintBtn.onclick = function () { hint.classList.toggle('open'); };

    function replayQuestion(slow) {
      if (listening || micPending) stopListeningUI(''); // 重听前先停识别,别把问题录进去
      playQuestion(slow);
    }
    el().querySelector('.case-play').onclick = function () { replayQuestion(false); };
    el().querySelector('.case-play-slow').onclick = function () { replayQuestion(true); };

    const mic = el().querySelector('#case-mic');
    const retype = el().querySelector('#case-retype');

    function startListening(clearFirst) {
      if (!Speech.sttAvailable()) return;
      Speech.stop(); // 别把警官的声音录进去
      resetSpeakingUI();
      clearMicWatch();
      if (clearFirst) { ta.value = ''; answerManual = false; sync(); }
      answerManual = false;
      micErr = '';
      const seq = askSeq;
      micPending = true;
      setMsg('正在请求麦克风…');
      // 看门狗:授权弹窗一直没人处理时复位,避免卡在"倾听"状态
      micWatch = setTimeout(function () {
        micWatch = null;
        if (seq !== askSeq || !micPending) return;
        micPending = false;
        try { Speech.stopListening(); } catch (e) { /* 忽略 */ }
        setListenUI(false);
        setMsg('麦克风一直没有响应。可以再点一次麦克风重试,或直接输入英文。');
      }, 10000);
      const ok = Speech.listen({
        lang: 'en-US',
        onStart: function () {
          if (seq !== askSeq) return;
          micPending = false;
          clearMicWatch();
          setListenUI(true);
          setMsg('正在听… 说完再点一下结束。');
        },
        onInterim: function (text) {
          if (seq !== askSeq) return;
          if (!answerManual && text) { ta.value = text; sync(); }
        },
        onError: function (code) {
          if (seq !== askSeq) return;
          micPending = false;
          clearMicWatch();
          micErr = micErrorText(code);
          setListenUI(false);
          setMsg(micErr);
        },
        onEnd: function (text) {
          if (seq !== askSeq) return;
          micPending = false;
          clearMicWatch();
          setListenUI(false);
          if (micErr) { setMsg(micErr); return; }
          if (!answerManual && text) { ta.value = text; sync(); }
          if (!ta.value.trim()) setMsg('没听清,可以再试一次,或直接输入英文。');
          else setMsg('识别完成,可以修改文字后再提交。');
        }
      });
      if (!ok) { micPending = false; clearMicWatch(); setListenUI(false); setMsg(micErrorText('start-failed')); }
      else if (window.Officer) Officer.setState('listening'); // 一按下就推近、进入倾听态
    }

    if (mic && Speech.sttAvailable()) {
      mic.onclick = function () {
        if (listening || micPending) {
          stopListeningUI('已停止录音,可以修改文字后再提交。');
        } else {
          startListening(false);
        }
      };
    }
    if (retype) {
      retype.onclick = function () { startListening(true); };
    }

    submit.onclick = async function () {
      if (submit.dataset.busy === '1') return;
      const text = ta.value.trim();
      if (!text) { UI.toast('先说点什么,或输入你的回答'); return; }
      if (listening || micPending) stopListeningUI('');
      resetSpeakingUI();
      Speech.stop();
      submit.dataset.busy = '1';
      submit.disabled = true;
      try {
        const entry = await CaseEngine.submitAnswer(run, text);
        if (screen !== 'session' || currentRun !== run) return;
        renderFeedback(run, entry);
      } catch (err) {
        submit.dataset.busy = '0';
        sync();
        UI.toast('提交失败,请再试一次');
      }
    };
  }

  /* ============================================================
   * 审讯室 · 本轮反馈
   * ============================================================ */
  function renderFeedback(run, entry) {
    cleanupAudio();
    askSeq++;
    screen = 'session';
    currentRun = run;
    document.body.classList.add('in-case');
    activate();

    const c = CASES.byId[run.caseId];
    const round = c.rounds[run.roundIdx];
    const q = (currentQ && currentQ.text) ? currentQ : { text: round.question, textZh: round.questionZh || '' };
    currentQ = q;
    const total = c.rounds.length;
    const last = run.roundIdx >= total - 1;

    const factHtml = round.facts.map(function (f) {
      const hit = entry.hitFacts.indexOf(f.id) >= 0;
      return '<li><span class="case-mark ' + (hit ? 'ok' : 'miss') + '">' + UI.icon(hit ? 'check' : 'cross') + '</span>' +
        '<span>' + esc(f.label) + '</span></li>';
    }).join('');
    const flagHtml = (entry.flags || []).map(function (id) {
      const f = (round.flags || []).find(function (x) { return x.id === id; });
      if (!f) return '';
      return '<li><span class="case-mark warn">' + UI.icon('bolt') + '</span><span><b>不利供述</b>　' + esc(f.label) + '</span></li>';
    }).join('');
    const wordHtml = round.focus.map(function (id) {
      return wordChip(id, entry.usedWords.indexOf(id) >= 0 ? 'used' : 'missed');
    }).join('');

    const d = entry.delta;
    const dCls = d < 0 ? 'down' : (d > 0 ? 'up' : 'flat');
    const dTxt = d < 0 ? (d + ' 嫌疑下降') : (d > 0 ? ('+' + d + ' 嫌疑上升') : '嫌疑不变');

    const cue = (officerOn() && Officer.feedbackCue) ? Officer.feedbackCue(entry) : { mood: 'neutral', react: '' };

    el().innerHTML = topHtml(run) + suspicionHtml(run.suspicion) +
      '<div class="case-stage">' +
      questionCardHtml(q, true, { caseDef: c, variant: 'feedback', mood: cue.mood, react: cue.react }) +
      '<div class="case-delta-row"><span class="case-delta ' + dCls + '">' + dTxt + '</span>' +
      '<span class="case-delta-note">当前嫌疑值 ' + run.suspicion + ' / 100' +
      (entry.calculatedDelta !== entry.delta ? '(已到边界)' : '') + '</span></div>' +
      '<div class="case-reply"><small>警官</small>' + esc(entry.reply) + '</div>' +

      '<div class="panel case-feedback"><div class="panel-title">' + UI.icon('quill') + ' 供词分析</div>' +
      '<div class="case-fb-sub">你交代的要点</div>' +
      '<ul class="case-fact-list">' + (factHtml + flagHtml) + '</ul>' +
      '<div class="case-fb-sub" style="margin-top:12px">本轮目标词(点词看释义)</div>' +
      '<div class="case-word-chips">' + wordHtml + '</div>' +
      '<div class="case-fb-note">用对 = 说出来了,并且这轮至少命中一个要点;否则记「模糊」。每个词每天只记一次。</div>' +
      '</div>' +

      '<div class="case-model">' +
      '<div class="case-model-head"><span>示范回答(不是唯一答案)</span>' +
      '<button type="button" class="btn ghost case-play-model">' + UI.icon('volume') + ' 听示范</button></div>' +
      '<div class="en">' + esc(round.model) + '</div>' +
      '<div class="zh">' + esc(round.modelZh || '') + '</div>' +
      '</div>' +

      '<div class="case-submit-row"><button type="button" class="btn primary big case-next" id="case-next">' +
      (last ? '查看判决' : '下一轮') + UI.icon('arrow-right') + '</button></div>' +
      '</div>';

    attachOfficer();
    bindTop(run);
    el().querySelector('.case-play').onclick = function () { playQuestion(false); };
    el().querySelector('.case-play-slow').onclick = function () { playQuestion(true); };
    el().querySelector('.case-play-model').onclick = function () {
      resetSpeakingUI(); // 示范不是警官的台词:保持待机
      Speech.speak(round.model, { rate: Store.settings.rate || 0.9 });
    };
    const nextBtn = el().querySelector('#case-next');
    nextBtn.onclick = function () {
      if (nextBtn.dataset.busy === '1') return;
      nextBtn.dataset.busy = '1';
      const res = CaseEngine.advance(run);
      if (res.done) finishToVerdict(res);
      else loadRound(run);
    };
  }

  /* ============================================================
   * 判决
   * ============================================================ */
  function finishToVerdict(summary) {
    cleanupAudio();
    askSeq++;
    currentRun = null;
    currentQ = null;
    document.body.classList.remove('in-case');
    renderVerdict(summary);
  }

  function renderVerdict(summary) {
    cleanupAudio();
    askSeq++;
    screen = 'verdict';
    currentRun = null;
    document.body.classList.remove('in-case');
    activate();

    const c = CASES.byId[summary.caseId];
    const meta = OUTCOME_META[summary.outcome] || OUTCOME_META.inconclusive;
    const okSet = {};
    summary.history.forEach(function (h) {
      if (h.hitFacts && h.hitFacts.length > 0) {
        (h.usedWords || []).forEach(function (w) { okSet[w] = 1; });
      }
    });
    const okWords = c.targetWords.filter(function (id) { return okSet[id]; });
    const todo = c.targetWords.filter(function (id) { return !okSet[id]; });

    let verdictScene = '';
    if (officerOn()) {
      const vc = Officer.verdictCue ? Officer.verdictCue(summary.outcome) : { mood: 'neutral', react: '' };
      verdictScene = Officer.markup({ persona: Officer.personaFor(c), variant: 'verdict', mood: vc.mood, react: vc.react });
    }

    el().innerHTML =
      '<div class="case-verdict frame">' +
      verdictScene +
      '<div class="case-brief-no">' + esc(c.no) + ' · 审讯结束</div>' +
      '<div class="case-verdict-stamp ' + summary.outcome + '">' + meta.stamp + '</div>' +
      '<h1 class="case-verdict-title">' + meta.title + '</h1>' +
      '<p class="case-verdict-sub">' + esc(c.endings[summary.outcome] || '') + '</p>' +
      '<div class="case-verdict-susp"><span>最终嫌疑值</span><b>' + summary.suspicion + '</b><span>/ 100</span></div>' +
      '</div>' +

      '<div class="panel case-truth"><div class="panel-title">' + UI.icon('eye') + ' 案件真相</div>' +
      '<p>' + esc(c.truth) + '</p></div>' +

      '<div class="panel"><div class="panel-title">' + UI.icon('target') + ' 本案 ' + c.targetWords.length + ' 个目标词</div>' +
      '<div class="case-report-sub">用对 <b class="ok">' + okWords.length + '</b> 个 · 待复习 <b class="todo">' + todo.length + '</b> 个</div>' +
      '<div class="case-word-chips case-report-chips">' +
      okWords.map(function (id) { return wordChip(id, 'used'); }).join('') +
      todo.map(function (id) { return wordChip(id, 'missed'); }).join('') +
      '</div>' +
      '<div class="case-fb-note">用对的词已记入复习;其余记为「模糊」,明天会再见到它们。同一天重玩不会重复记。</div>' +
      '</div>' +

      '<div class="case-brief-actions">' +
      '<button type="button" class="btn primary big" id="case-again">' + UI.icon('shield') + ' 再来一案</button>' +
      '<button type="button" class="btn big" id="case-hub">返回大厅</button>' +
      '</div>';

    attachOfficer();
    el().querySelector('#case-hub').onclick = renderHub;
    el().querySelector('#case-again').onclick = function () {
      const id = CaseEngine.ensureCurrent();
      if (id) renderBriefing(id); else renderHub();
    };
  }

  /* ============================================================
   * 入口
   * ============================================================ */
  window.VIEWS.cases = {
    render: function () {
      if (document.body.classList.contains('in-case')) return; // 审讯中不响应路由
      renderHub();
    }
  };
})();
