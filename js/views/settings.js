/* ============================================================
 * 案件审讯室 · 设置与数据备份 + 云同步(Supabase)
 * ============================================================ */
window.VIEWS = window.VIEWS || {};
window.VIEWS.settings = {
  render: function () {
    const el = document.getElementById('view-settings');
    const st = Store.settings;
    const cf = Cloud.getConfig();

    /* 发音声源列表 */
    let voiceOpts = '<option value="">浏览器默认</option>';
    Speech.voices().filter(function (v) { return /^en/i.test(v.lang); }).forEach(function (v) {
      voiceOpts += '<option value="' + UI.esc(v.voiceURI) + '"' +
        (st.voiceURI === v.voiceURI ? ' selected' : '') + '>' + UI.esc(v.name) + '</option>';
    });

    el.innerHTML =
      '<div class="hero"><div class="sh-icon">' + UI.icon('gear') + '</div>' +
      '<h1 class="hero-title">设置</h1></div>' +

      '<div class="panel" style="margin-bottom:14px"><div class="panel-title">' + UI.icon('gear') + '学习偏好</div>' +

      '<div class="set-row"><div class="sr-label"><b>自动发音</b><span>卡片出现时自动朗读单词</span></div>' +
      '<div class="switch' + (st.autoSpeak ? ' on' : '') + '" id="set-say"></div></div>' +

      '<div class="set-row"><div class="sr-label"><b>审讯默认显示英文字幕</b><span>关闭时先听后看,提交回答后才显示问话原文</span></div>' +
      '<div class="switch' + (st.caseSubtitles ? ' on' : '') + '" id="set-case-sub"></div></div>' +

      '<div class="set-row"><div class="sr-label"><b>朗读语速</b><span>当前 ' + st.rate.toFixed(1) + 'x</span></div>' +
      '<input type="range" id="set-rate" min="0.6" max="1.3" step="0.1" value="' + st.rate + '"></div>' +

      '<div class="set-row"><div class="sr-label"><b>发音声源</b><span>警官按性别自动选男声 / 女声;这里选中的声源在性别相符时优先</span></div>' +
      '<select id="set-voice">' + voiceOpts + '</select></div>' +

      '<div class="set-row"><div class="sr-label"><b>复习选择题方向</b><span>复习时四选一看什么选什么</span></div>' +
      '<select id="set-dir"><option value="en2zh"' + (st.quizDir !== 'zh2en' ? ' selected' : '') + '>英文 → 中文</option>' +
      '<option value="zh2en"' + (st.quizDir === 'zh2en' ? ' selected' : '') + '>中文 → 英文</option></select></div>' +
      '</div>' +

      /* ---------- 云同步 ---------- */
      '<div class="panel" style="margin-bottom:14px"><div class="panel-title">' + UI.icon('refresh') + '云同步(手机 / 电脑进度一致)</div>' +
      '<div class="sync-status-row"><span class="sync-dot" id="cf-dot"></span><span id="cf-status">读取状态中…</span></div>' +
      '<div class="set-row"><div class="sr-label"><b>Supabase URL</b><span>Supabase 面板 → Project Settings → API → Project URL</span></div>' +
      '<input class="sync-input" id="cf-url" placeholder="https://xxxx.supabase.co" spellcheck="false" value="' + UI.esc(cf.url) + '"></div>' +
      '<div class="set-row"><div class="sr-label"><b>anon key</b><span>同一页面里的 anon public key(可公开的密钥)</span></div>' +
      '<input class="sync-input" id="cf-key" placeholder="eyJhbGciOi..." spellcheck="false" value="' + UI.esc(cf.key) + '"></div>' +
      '<div class="set-row"><div class="sr-label"><b>同步码</b><span>两台设备必须相同;相当于密码,别告诉别人</span></div>' +
      '<input class="sync-input" id="cf-code" placeholder="PAL-XXXX-XXXX-XXXX" spellcheck="false" value="' + UI.esc(cf.code) + '"></div>' +
      '<div class="sync-btns">' +
      '<button class="btn" id="cf-gen">' + UI.icon('refresh') + ' 生成同步码</button>' +
      '<button class="btn" id="cf-test">' + UI.icon('target') + ' 测试连接</button>' +
      '<button class="btn primary" id="cf-save">' + UI.icon('check') + ' 保存并启用同步</button>' +
      '</div>' +
      '<div class="set-row"><div class="sr-label"><b>启用云同步</b><span>每次评分后自动上传,打开页面/切回时自动合并最新进度</span></div>' +
      '<div class="switch' + (cf.enabled && cf.url && cf.key && cf.code ? ' on' : '') + '" id="cf-switch"></div></div>' +
      '<div class="set-row"><div class="sr-label"><b>同步配置串</b><span>一台设备点「复制配置」发给另一台设备,点「粘贴配置」自动填好上面三项</span></div>' +
      '<button class="btn" id="cf-copy">' + UI.icon('arrow-right') + ' 复制配置</button>' +
      '<button class="btn" id="cf-paste">' + UI.icon('arrow-left') + ' 粘贴配置</button></div>' +
      '</div>' +

      '<div class="panel" style="margin-bottom:14px"><div class="panel-title">' + UI.icon('info') + '数据备份</div>' +
      '<div class="set-row"><div class="sr-label"><b>导出备份</b><span>学习进度保存为 JSON 文件,建议每周备份一次</span></div>' +
      '<button class="btn" id="bk-out">' + UI.icon('arrow-right') + ' 导出</button></div>' +
      '<div class="set-row"><div class="sr-label"><b>导入备份</b><span>用备份文件恢复进度(覆盖当前)</span></div>' +
      '<button class="btn" id="bk-in">' + UI.icon('arrow-left') + ' 导入</button>' +
      '<input type="file" id="bk-file" accept=".json" style="display:none"></div>' +
      '<div class="set-row"><div class="sr-label"><b>清空学习数据</b><span>删除全部进度,重新开始(不影响词库)</span></div>' +
      '<button class="btn danger" id="bk-reset">' + UI.icon('cross') + ' 清空</button></div>' +
      '</div>' +

      '<div class="panel"><div class="panel-title">' + UI.icon('book') + '使用说明</div>' +
      '<div style="font-size:13px;color:var(--ink-dim);line-height:2">' +
      '建议节奏:到「案件」抽一案 → 读口供 → 听警官英文问话 → 用语音或打字回答 → 5 轮后看判决;一案 16 个目标词会自动进入复习曲线。<br>' +
      '到期词去「复习」清空。复习快捷键:空格翻面,1 = 不认识,2 = 模糊,3 = 认识;选择题 1-4 选项;拼写题回车提交。<br>' +
      '评分会驱动艾宾浩斯复习间隔:认识 → 间隔变长;模糊 → 明天再见;不认识 → 当天重现并重置。同一个词每天只记一次。<br>' +
      '数据保存在本机浏览器 localStorage,清除浏览器记录会丢进度;开启「云同步」后电脑手机自动同步单词进度,案件档案请用「导出备份」。</div></div>';

    /* ---------- 学习偏好事件 ---------- */
    el.querySelector('#set-say').onclick = function () {
      Store.setSetting('autoSpeak', !Store.settings.autoSpeak);
      this.classList.toggle('on', Store.settings.autoSpeak);
    };
    el.querySelector('#set-case-sub').onclick = function () {
      Store.setSetting('caseSubtitles', !Store.settings.caseSubtitles);
      this.classList.toggle('on', Store.settings.caseSubtitles);
    };
    el.querySelector('#set-rate').oninput = function () {
      Store.setSetting('rate', +this.value);
      this.closest('.set-row').querySelector('.sr-label span').textContent = '当前 ' + (+this.value).toFixed(1) + 'x';
    };
    el.querySelector('#set-rate').onchange = function () { Speech.speak('curious'); };
    el.querySelector('#set-voice').onchange = function () {
      Store.setSetting('voiceURI', this.value);
      Speech.speak('curious');
    };
    el.querySelector('#set-dir').onchange = function () { Store.setSetting('quizDir', this.value); UI.toast('已保存'); };

    /* ---------- 云同步状态显示 ---------- */
    function pad2(n) { return String(n).padStart(2, '0'); }
    function fmtTime(ts) {
      const d = new Date(ts);
      return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    }
    function refreshCloudStatus() {
      const dot = el.querySelector('#cf-dot');
      const txt = el.querySelector('#cf-status');
      if (!dot || !txt) return;
      const s = Cloud.status();
      let cls = 'sync-dot', msg = '';
      if (s.state === 'off' || !s.configured) { msg = '未开启云同步:学习进度只保存在本机'; }
      else if (s.state === 'idle') { msg = '已配置,尚未启用(打开右侧开关即可)'; cls += ' idle'; }
      else if (s.state === 'syncing') { msg = '同步中…'; cls += ' idle'; }
      else if (s.state === 'synced') { msg = '已同步 · 上次 ' + (s.lastSync ? fmtTime(s.lastSync) : '刚刚'); cls += ' ok'; }
      else { msg = '同步失败:' + (s.error || '未知错误') + '(会自动重试)'; cls += ' err'; }
      dot.className = cls;
      txt.textContent = msg;
    }
    Cloud.onStatus = refreshCloudStatus;
    refreshCloudStatus();

    const urlEl = el.querySelector('#cf-url');
    const keyEl = el.querySelector('#cf-key');
    const codeEl = el.querySelector('#cf-code');
    const swEl = el.querySelector('#cf-switch');
    function readInputs() {
      return { url: urlEl.value.trim(), key: keyEl.value.trim(), code: codeEl.value.trim() };
    }
    function saveInputs() {
      const v = readInputs();
      Cloud.update({ url: v.url, key: v.key, code: v.code });
    }
    function inputOk() {
      if (!urlEl.value.trim() || !keyEl.value.trim() || !codeEl.value.trim()) { UI.toast('请先填写 Supabase URL、anon key 和同步码'); return false; }
      if (!/^https?:\/\//i.test(urlEl.value.trim())) { UI.toast('Supabase URL 应以 https:// 开头'); return false; }
      return true;
    }

    el.querySelector('#cf-gen').onclick = function () {
      codeEl.value = Cloud.genCode();
      UI.toast('已生成新同步码,记得点「保存并启用同步」');
    };
    el.querySelector('#cf-test').onclick = function () {
      if (!inputOk()) return;
      saveInputs();
      UI.toast('正在测试连接…');
      Cloud.test().then(function (r) { UI.toast(r.msg); refreshCloudStatus(); });
    };
    el.querySelector('#cf-save').onclick = function () {
      if (!inputOk()) return;
      Cloud.update({ url: urlEl.value.trim(), key: keyEl.value.trim(), code: codeEl.value.trim(), enabled: true });
      swEl.classList.add('on');
      UI.toast('已保存,正在同步…');
      refreshCloudStatus();
    };
    swEl.onclick = function () {
      const cfg = Cloud.getConfig();
      if (!cfg.enabled && !(cfg.url && cfg.key && cfg.code)) {
        UI.toast('请先填好 URL、Key、同步码并点「保存并启用同步」');
        return;
      }
      const on = !(cfg.enabled && cfg.url && cfg.key && cfg.code);
      Cloud.setEnabled(on);
      swEl.classList.toggle('on', on);
      refreshCloudStatus();
    };
    el.querySelector('#cf-copy').onclick = function () {
      if (!Cloud.getConfig().url || !Cloud.getConfig().key || !Cloud.getConfig().code) { UI.toast('上面三项填好并保存后再复制'); return; }
      const str = Cloud.encodeConfig();
      function fallback() {
        const ta = document.createElement('textarea');
        ta.value = str; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); UI.toast('已复制配置串,发到另一台设备后点「粘贴配置」'); }
        catch (e) { UI.toast('复制失败,请手动长按输入框复制'); }
        ta.remove();
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(str).then(function () { UI.toast('已复制配置串,发到另一台设备后点「粘贴配置」'); }, fallback);
      } else fallback();
    };
    el.querySelector('#cf-paste').onclick = function () {
      const m = UI.modal(
        '<h3>粘贴同步配置</h3>' +
        '<div class="modal-sub">把另一台设备「复制配置」得到的一串文字粘贴到这里(形如 https://…|eyJ…|PAL-…)</div>' +
        '<textarea class="sync-textarea" id="cf-paste-txt" placeholder="在这里粘贴"></textarea>' +
        '<div class="modal-actions"><button class="btn ghost cf-pm-no">取消</button>' +
        '<button class="btn primary cf-pm-ok">导入</button></div>');
      const ta = m.querySelector('#cf-paste-txt');
      setTimeout(function () { ta.focus(); }, 50);
      m.querySelector('.cf-pm-no').onclick = function () { UI.closeModal(); };
      m.querySelector('.cf-pm-ok').onclick = function () {
        const ok = Cloud.decodeConfig(ta.value);
        UI.closeModal();
        if (!ok) { UI.toast('配置串格式不对,请确认完整复制了整串文字'); return; }
        Cloud.update({ enabled: true });
        UI.toast('配置已导入,正在同步…');
        window.VIEWS.settings.render();
      };
    };

    /* ---------- 备份事件 ---------- */
    el.querySelector('#bk-out').onclick = function () {
      const blob = new Blob([Store.exportAll()], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'palace-backup-' + Store.todayStr() + '.json';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
      UI.toast('备份已下载');
    };
    el.querySelector('#bk-in').onclick = function () { el.querySelector('#bk-file').click(); };
    el.querySelector('#bk-file').onchange = function () {
      const f = this.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = function () {
        try {
          const ok = Store.importAll(JSON.parse(reader.result));
          if (ok) { UI.toast('导入成功,刷新页面'); setTimeout(function () { location.reload(); }, 800); }
          else UI.toast('备份文件格式不对');
        } catch (e) { UI.toast('备份文件解析失败'); }
      };
      reader.readAsText(f);
    };
    el.querySelector('#bk-reset').onclick = function () {
      UI.confirmModal('清空全部学习数据?', '案件档案、复习进度和设置都会删除且无法恢复。', function () {
        Store.resetAll();
        UI.toast('已清空');
        Router.go('#/cases');
      });
    };
  }
};
