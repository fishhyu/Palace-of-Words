# 案件审讯室 · 第一视角背单词

你被列为一起案件的第一嫌疑人。先读你视角下的口供,再听警官用英文提问,用英语说出你的回答;每轮回答后嫌疑值上升或下降,5 轮之后决定你是摆脱嫌疑、证据不足,还是被批准逮捕。

纯前端网页,**双击 `index.html` 即可用**,不需要安装任何东西。整站只做这一件事:6 起原创案件、96 个目标词、跟着审讯进度走的背词复习。

**手机在线玩:** https://fishhyu.github.io/Palace-of-Words/ (可「添加到主屏幕」当 App 用,见 `部署指南.md`)

## 功能一览

| 功能 | 说明 |
|---|---|
| 案件大厅 | 第一屏选「当前案件」或「过往案件」。当前案件随机抽取并保留进度;过往案件是全部 6 本案卷,可重读、重玩 |
| 案件简报 | 第一人称英文口供(可切中文对照),目标词可点开看释义、读音、例句;点词即加入学习 |
| 英文审讯 | 每案 5 轮。警官英文问话自动朗读,可重听、慢速;字幕默认关闭,点右上角「字幕」可随时显示 |
| 语音回答 | 点麦克风说英语,实时转写;停止后可以改错字再提交。浏览器不支持、没权限或断网时,直接在文本框打字 |
| 嫌疑值 | 每轮按要点命中、目标词使用与不利供述计算升降;判决分三档:摆脱嫌疑 / 证据不足 / 逮捕 |
| 案件真相 | 判决后揭示完整真相与你的口供哪里不实;每个案件一开始都不告诉你自己是不是真凶 |
| 复习中心 | 到期词按熟练度用翻转卡片 / 四选一 / 拼写复习;新词全部从案件里来 |
| 语音与设置 | 可选英语发音声源、语速、自动发音、默认字幕;支持导出 / 导入备份与 Supabase 云同步(只同步单词进度) |

## 六起原创案件

| 案卷 | 你的身份 | 指控 | 目标词举例 |
|---|---|---|---|
| CASE-01 夜班收银台 | 夜班店员 陈米娅 | 收银机少了 800 元,监控恰好黑屏十分钟 | shift · register · shortage · alibi |
| CASE-02 消失的手表 | 合租室友 林妮娜 | 室友的金表从带锁抽屉里消失,你欠着三个月房租 | flatmate · valuables · pawn · witness |
| CASE-03 深夜跳车 | 网约车司机 陈屿 | 女乘客跳车受伤,指控你偏航并袭击她 | detour · dashcam · swerve · assault |
| CASE-04 泄露的名单 | 初级数据分析师 林哲 | 20 万客户记录被泄露,导出日志是你的账号 | confidential · phishing · breach · insider |
| CASE-05 画框里的赝品 | 画作修复师 沈岚 | 名画被指是赝品,只有你有保险库钥匙 | canvas · forgery · ultraviolet · authenticate |
| CASE-06 错误的剂量 | 夜班护士 何静 | 病人死于错误剂量,药瓶标签与医嘱对不上 | dosage · syringe · allergy · handover |

## 判分与背单词

- 嫌疑值初始 65,范围 0–100;5 轮后 ≤ 30 摆脱嫌疑,31–69 证据不足,≥ 70 批准逮捕。
- 每轮 2–3 个要点,按覆盖比例降低或升高嫌疑;本轮目标词说出来还能额外降低(堆词不中要点不算);自相矛盾或自认其罪的红线会抬高嫌疑。
- 匹配做了同义表达、词形归一、常见拼写 / 听写误差与否定句处理,例如 "I did not go to the opera" 不会命中 "go to the opera"。
- 每案 16 个目标词,六案共 96 个、互不重复(四级 60 / 六级 36),每次抽一案就是 16 个新词。
- 每轮结束:说出来了且这轮至少命中一个要点记 `ok`,否则记 `fuzzy`,全部进入艾宾浩斯复习曲线;同一个词每天只记一次,重玩 / 换案不会重复涨等级。
- 第一版使用**本地剧本引擎**:每轮预写问话,本地判分,不联网、不填 Key。以后接 AI 大模型只需实现 `nextQuestion` / `assessAnswer` 并调用 `CaseEngine.setProvider(provider)`,嫌疑值仍由引擎统一计算,页面不用改(见 `js/case-engine.js` 顶部注释)。真实调用需要后端代理,Key 不能放在静态页面里。

## 语音说明

- 朗读(警官问话 / 示范回答)用浏览器自带的英语语音包,可以离线发声。
- 警官问话按警官性别自动选声源:男警官用男声、女警官用女声(按语音包名字识别,如 David/Zira、Google UK English Male/Female、Samantha/Daniel);系统里找不到对应性别的声源时,退回默认英语声源并调整音高近似。设置里手选的声源在性别相符时优先。
- 语音识别用浏览器 `SpeechRecognition`,Chrome / Edge 支持最好,需要联网并允许麦克风。建议通过 `https://`(GitHub Pages)或 `http://localhost` 打开;直接双击 `file://` 时部分浏览器会拒绝麦克风或无法联网识别,页面会提示,直接在文本框输入英文照样能玩。
- 语音转写的文字只保存在本机进度与当前审讯里,本项目没有服务器。

## 数据与备份

- 案件档案、进行中的审讯、单词复习进度与设置都存在**本机浏览器 localStorage**。
- 首次打开新版会清空旧版「单词宫殿」的本地数据,从零开始。
- 「设置 → 导出备份」会带上单词进度、设置与案件档案;换设备可用导入恢复。
- 云同步(Supabase,可选)只合并单词进度与连续学习记录,不同步案件档案与进行中的审讯。

## 文件结构

```
index.html          入口(只有一个页面:案件大厅)
manifest.webmanifest  添加到主屏幕的配置(应用名、图标、主题色)
icons/              应用图标(SVG + 180 / 192 / 512 PNG,零外部依赖)
css/
  theme.css         羊皮纸 / 绛红 / 烫金主题变量
  layout.css        顶栏、导航、视图容器
  components.css    按钮、卡片、学习会话、弹窗等通用样式
  cases.css         案件大厅 / 简报 / 审讯室 / 判决样式
  officer.css       警官场景外壳(相机推近 / 响应式高度)
  officer-art.css   警官场景美术样式与动画(状态 / 表情 / 反应)
js/
  data.js           词库注册表(VOCAB)
  case-data.js      案件注册表(CASES)
  store.js          localStorage、SRS、云同步合并规则
  cloud.js          Supabase 云同步(可选)
  speech.js         朗读 + 语音识别(SpeechRecognition)封装
  officer-art.js    警官场景美术:内联 SVG 审讯室 + 男警 / 女警(纯矢量)
  officer.js        警官场景控制器:说话 / 倾听 / 表情 / 反应状态(不含美术)
  ui.js             图标 / toast / 弹词卡 / 确认框
  session.js        复习会话引擎(卡片 / 四选一 / 拼写)
  case-engine.js    审讯状态机 / 要点匹配判分 / 本地 provider / AI 接口
  views/
    cases.js        案件大厅、档案、简报、审讯室、判决页
    review.js       复习中心
    settings.js     设置、备份、云同步
data/
  words.js          96 个词条(6 案 × 16 词)
  cases.js          6 起案件的口供、30 轮问话、要点、红线、示范回答、真相(含每案警官人选 officer)
tools/
  check.js          数据一致性检查(node tools/check.js)
  test-cases.js     判分与案件回归(node tools/test-cases.js)
  test-merge.js     云同步合并规则单测(node tools/test-merge.js)
  test-officer.js   警官场景控制器单测(node tools/test-officer.js)
  test-voices.js    警官性别 → 男声 / 女声声源选择单测(node tools/test-voices.js)
  officer-preview.html  警官场景预览页(开发预览,不链接在游戏里)
  supabase-setup.sql
部署指南.md          云同步 + GitHub Pages + 语音说明
```

## 警官场景(美术与行为分层)

- 审讯 / 反馈 / 判决页里,警官常驻坐在桌子对面;点麦克风时镜头推近、前倾进入「倾听」态;提交后按嫌疑升降做表情反应(满意 / 严肃 / 怀疑 + 点头 / 摇头 / 拍桌 / 叹气);判决页按结局反应。
- 每案用哪位警官写在 `data/cases.js` 的 `officer: "male" | "female"`(缺省按 `order` 奇偶兜底)。
- 美术全在 `js/officer-art.js` + `css/officer-art.css`(内联 SVG + CSS 动画,零外部素材);行为在 `js/officer.js` + `css/officer.css`。以后想换成 AI 立绘,只替换这两个美术文件、保持根属性 `data-state / data-mood / data-react / data-shot` 即可,不用动游戏逻辑。
- 改美术后打开 `tools/officer-preview.html` 看各状态和各表情;保持 `tools/test-officer.js` 通过。

## 改词库 / 加案件

- 词条写在 `data/words.js`:通过 `window.CASES.register({ words: [...] })` 注册,字段 `id, w, ipa, pos, lv, mean, ex, exZh`(可选 `note, root`);`id` 与 `w` 小写一致。
- 案件写在 `data/cases.js`:每案 `targetWords` 16 个、`rounds` 5 轮;每轮有 `question`(警官问话)、`questionZh`、`goal`、`focus`(本轮目标词)、`facts`(要点 + 同义短语)、`flags`(红线)、`model`(示范回答)。口供段落用 `[[word-id]]` 标出目标词。
- 改完运行:
  - `node tools/check.js`:字段、格式、16 词、focus 覆盖、自述标记、短语实词数等;
  - `node tools/test-cases.js`:每案示范回答应能洗清、只答一个要点应落在证据不足、乱答应被逮捕;
  - `node tools/test-merge.js`:云同步合并规则。
  - `node tools/test-voices.js`:警官性别 → 男声 / 女声的声源选择与兜底。
- 以后接 AI:实现带 `nextQuestion` / `assessAnswer` 的 provider,调用 `CaseEngine.setProvider(provider)`;`goal / facts / flags` 就是给模型用的评分细则。
