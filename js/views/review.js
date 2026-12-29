/* ============================================================
 * 案件审讯室 · 复习中心
 * 只复习到期的词;新词都从案件审讯里来。
 * 内部仍按熟练度混合使用卡片 / 四选一 / 拼写三种题型。
 * ============================================================ */
window.VIEWS = window.VIEWS || {};
window.VIEWS.review = {
  render: function () {
    const el = document.getElementById('view-review');
    const due = Store.dueList();
    const total = due.length;
    const b = Store.bands();

    let html =
      '<div class="hero"><div class="sh-icon">' + UI.icon('refresh') + '</div>' +
      '<h1 class="hero-title">复习中心</h1>' +
      '<div class="hero-sub">按艾宾浩斯记忆曲线,在快忘记的时候再见一面</div></div>';

    if (!total) {
      html +=
        '<div class="panel empty-box" style="margin-top:18px">' + UI.icon('check') +
        '<div style="margin-top:8px">今天没有到期词。新词都从案件里来——去抽一案吧。</div>' +
        '<div style="margin-top:14px"><button type="button" class="btn primary" data-nav="#/cases">' + UI.icon('shield') + ' 去案件大厅</button></div>' +
        '</div>';
    } else {
      html +=
        '<div class="panel" style="margin-top:16px">' +
        '<div class="panel-title">' + UI.icon('refresh') + '今天到期 · ' + total + ' 词</div>' +
        '<div class="stat-big" style="margin:4px 0 16px">' +
        '<div class="stat-cell"><b>' + b[0].length + '</b><span>生疏 (L0-1)</span></div>' +
        '<div class="stat-cell"><b>' + b[1].length + '</b><span>半熟 (L2-3)</span></div>' +
        '<div class="stat-cell"><b>' + b[2].length + '</b><span>较熟 (L4+)</span></div>' +
        '</div>' +
        '<button type="button" class="btn primary big" id="rv-start" style="width:100%">' +
        UI.icon('bolt') + ' 开始复习 </button>' +
        '<div class="case-note" style="margin-top:10px">生疏词用翻转卡片,半熟词做四选一,较熟词练拼写;答错的词当天会再出现。</div>' +
        '</div>';
    }

    el.innerHTML = html;
    const start = el.querySelector('#rv-start');
    if (start) start.onclick = function () {
      Session.run({ mode: 'mixed', ids: Store.dueList(), title: '到期复习 · ' + Store.dueCount() + ' 词' });
    };
  }
};
