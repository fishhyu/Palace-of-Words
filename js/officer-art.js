/* ============================================================
 * 案件审讯室 · 警官场景美术(纯矢量,零外部素材)
 * 全局 OfficerArt.sceneHtml({ persona, uid, variant }) -> HTML 字符串
 * 只输出 .off-camera 里的画面:审讯室 + 坐在对面的男警 / 女警。
 * 不做任何 DOM 操作;所有状态(说话/倾听/表情/反应)由外层
 * .off-scene 上的 data-* 属性经 css/officer-art.css 驱动。
 * 所有渐变 / 裁切 id 都带 uid 前缀,同一页面可以放多个场景。
 * ============================================================ */
window.OfficerArt = (function () {
  'use strict';

  function safeUid(uid) {
    return String(uid == null ? 'o' : uid).replace(/[^a-zA-Z0-9_-]/g, '') || 'o';
  }

  /* ---------- 渐变 / 裁切 ---------- */
  function defs(u, female) {
    /* 男警:肤色偏深偏暖;女警:更白净 */
    const skin = female
      ? ['#fbe0c0', '#f0c8a6', '#cfa07f', '#a87a60']
      : ['#efbe90', '#d69e70', '#ab7451', '#82533b'];
    const neck = female
      ? [[0, '#96654c'], [.55, '#bd8a6a'], [1, '#d5a383']]
      : [[0, '#7f5039'], [.55, '#a06c4d'], [1, '#b98361']];
    /* 女警:暖栗色长发(比男警亮一档,刘海在深色背景里也看得清);男警:深棕短发 */
    const hairA = female ? '#7c5338' : '#4b3a30';
    const hairB = female ? '#301b13' : '#1a1310';
    const s = (id, x1, y1, x2, y2, stops) =>
      '<linearGradient id="' + u + '-' + id + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '">' +
      stops.map(st => '<stop offset="' + st[0] + '" stop-color="' + st[1] + '"' + (st[2] != null ? ' stop-opacity="' + st[2] + '"' : '') + '/>').join('') +
      '</linearGradient>';
    const r = (id, cx, cy, rr, stops) =>
      '<radialGradient id="' + u + '-' + id + '" cx="' + cx + '" cy="' + cy + '" r="' + rr + '">' +
      stops.map(st => '<stop offset="' + st[0] + '" stop-color="' + st[1] + '"' + (st[2] != null ? ' stop-opacity="' + st[2] + '"' : '') + '/>').join('') +
      '</radialGradient>';
    return '<defs>' +
      s('wall', 0, 0, 0, 1, [[0, '#42312b'], [.55, '#2c1f19'], [1, '#1c1411']]) +
      s('skin', 0, 0, 1, 0, [[0, skin[0]], [.36, skin[1]], [.72, skin[2]], [1, skin[3]]]) +
      s('neck', 0, 0, 0, 1, neck) +
      s('hand', 0, 0, 1, 0, [[0, skin[1]], [1, skin[2]]]) +
      s('hair', 0, 0, 1, 1, [[0, hairA], [1, hairB]]) +
      /* 男警:藏青衬衫 / 领带 / 蓝灰西装袖 */
      s('shirt', 0, 0, 1, 0, [[0, '#354a63'], [.5, '#243447'], [1, '#131d29']]) +
      s('sleeve', 0, 0, 1, 1, [[0, '#31455e'], [1, '#101823']]) +
      s('tie', 0, 0, 1, 0, [[0, '#873049'], [.5, '#6a2337'], [1, '#3f1320']]) +
      /* 女警:酒红西装 / 米色衬衫 */
      s('blazer', 0, 0, 1, 1, [[0, '#8a3550'], [.5, '#66243a'], [1, '#3a1421']]) +
      s('sleeve-f', 0, 0, 1, 1, [[0, '#7a2d46'], [1, '#33111e']]) +
      s('blouse', 0, 0, 1, 1, [[0, '#f4e9d2'], [1, '#cbb894']]) +
      /* 房间与道具 */
      s('paper', 0, 0, 1, 1, [[0, '#f7ecd4'], [1, '#d6c19d']]) +
      s('paper2', 0, 0, 1, 1, [[0, '#f2e5cb'], [1, '#cdb691']]) +
      s('wood', 0, 0, 0, 1, [[0, '#462e1d'], [.45, '#2e1d13'], [1, '#170e0a']]) +
      s('brass', 0, 0, 1, 1, [[0, '#f0c877'], [.45, '#c99a4a'], [1, '#87601f']]) +
      s('night', 0, 0, 0, 1, [[0, '#1b2638'], [1, '#0c111a']]) +
      s('top', 0, 0, 0, 1, [[0, '#050302', .5], [1, '#050302', 0]]) +
      s('cone', 0, 0, 0, 1, [[0, '#ffc880', .30], [.45, '#ffc880', .10], [1, '#ffc880', .02]]) +
      s('grade', 0, 0, 1, 0, [[0, '#ff9a4a', .07], [.5, '#000000', 0], [1, '#1e3c78', .12]]) +
      r('iris', .4, .35, .7, [[0, '#7d532b'], [.6, '#4a2e17'], [1, '#2a180c']]) +
      r('glow', .5, .5, .5, [[0, '#ffcd82', .55], [.55, '#ffcd82', .18], [1, '#ffcd82', 0]]) +
      r('pool', .5, .5, .5, [[0, '#ffbe73', .32], [.6, '#ffbe73', .10], [1, '#ffbe73', 0]]) +
      r('vig', .5, .42, .78, [[0, '#070403', 0], [.55, '#070403', 0], [.82, '#070403', .42], [1, '#070403', .82]]) +
      '<clipPath id="' + u + '-clip"><rect x="0" y="0" width="800" height="288"/></clipPath>' +
      '</defs>';
  }

  /* ---------- 房间(两人共用) ---------- */
  function room(u) {
    let slats = '';
    for (let i = 0; i < 11; i++) {
      const y = (28 + i * 13.4).toFixed(1);
      slats += '<rect x="596" y="' + y + '" width="170" height="6.4" fill="#27303f"/>' +
        '<rect x="596" y="' + y + '" width="170" height="1.4" fill="#4a576d" opacity=".5"/>';
    }
    let panels = '';
    for (let x = 72; x < 800; x += 72) {
      panels += '<line x1="' + x + '" y1="212" x2="' + x + '" y2="292" stroke="#0d0806" stroke-width="2" opacity=".35"/>';
    }
    return '<g class="off-room">' +
      '<rect x="0" y="0" width="800" height="304" fill="url(#' + u + '-wall)"/>' +
      '<ellipse cx="310" cy="120" rx="260" ry="130" fill="#ffb96e" opacity=".07"/>' +
      '<rect x="0" y="204" width="800" height="100" fill="#120c09" opacity=".45"/>' +
      '<line x1="0" y1="204" x2="800" y2="204" stroke="#634835" stroke-width="2" opacity=".7"/>' +
      '<line x1="0" y1="210" x2="800" y2="210" stroke="#0c0806" stroke-width="1.2" opacity=".7"/>' +
      panels +
      '<g transform="rotate(-1.6 104 86)">' +
        '<rect x="56" y="46" width="96" height="80" rx="2" fill="#1f1511" stroke="#6b4c34" stroke-width="4"/>' +
        '<rect x="64" y="54" width="80" height="64" fill="#d9c6a0"/>' +
        '<rect x="64" y="54" width="80" height="9" fill="#5d1f31" opacity=".85"/>' +
        '<path d="M70 70h40M70 76h52M70 82h34M70 88h48M70 94h40M70 100h50M70 106h30" fill="none" stroke="#7a6448" stroke-width="1.6" opacity=".6"/>' +
        '<rect x="112" y="88" width="26" height="24" fill="#b8a17a" stroke="#8d7554" stroke-width="1"/>' +
        '<circle cx="125" cy="97" r="4" fill="#5a4632"/><path d="M117 112c2-6 14-6 16 0" fill="#5a4632"/>' +
      '</g>' +
    '</g>' +
    /* 百叶窗:夜里透进一点冷光 */
    '<g class="off-blinds">' +
      '<rect x="588" y="16" width="188" height="164" rx="3" fill="#101620" stroke="#4d3828" stroke-width="5"/>' +
      '<rect x="593" y="21" width="178" height="154" fill="url(#' + u + '-night)"/>' +
      '<ellipse cx="738" cy="52" rx="36" ry="22" fill="#9db4d6" opacity=".10"/>' +
      slats +
      '<line x1="682" y1="20" x2="682" y2="176" stroke="#3b2b20" stroke-width="4" opacity=".85"/>' +
      '<rect x="588" y="16" width="188" height="164" rx="3" fill="none" stroke="#5a4230" stroke-width="1.5" opacity=".6"/>' +
    '</g>' +
    /* 吊灯 */
    '<g class="off-lamp">' +
      '<line x1="300" y1="0" x2="300" y2="24" stroke="#15100d" stroke-width="3.5"/>' +
      '<ellipse cx="300" cy="88" rx="86" ry="54" fill="url(#' + u + '-glow)"/>' +
      '<path d="M262 54 L272 24 L328 24 L338 54 Z" fill="#25211f" stroke="#463d35" stroke-width="1.5"/>' +
      '<path d="M270 29 L282 29" stroke="#5c5148" stroke-width="2" opacity=".7"/>' +
      '<rect x="261" y="51" width="78" height="6" rx="3" fill="#ffc987"/>' +
      '<ellipse cx="300" cy="59" rx="36" ry="5.5" fill="#ffe3b2" opacity=".9"/>' +
    '</g>' +
    /* 椅子 */
    '<g class="off-chair">' +
      '<rect x="300" y="72" width="200" height="200" rx="24" fill="#2a1b15"/>' +
      '<rect x="300" y="72" width="200" height="200" rx="24" fill="none" stroke="#472f22" stroke-width="2"/>' +
      '<path d="M322 90 C 344 82 372 78 400 78" fill="none" stroke="#5a3d2b" stroke-width="2" opacity=".5"/>' +
    '</g>';
  }

  /* ---------- 男警:宽肩、方下巴、短发灰鬓角、胡渣、藏青衬衫 + 领带 ---------- */
  function personMale(u) {
    return '<g class="off-person">' +
      '<g class="off-breathe">' +
        /* 脖子(粗) */
        '<path d="M372 166 L372 216 C 382 226 418 226 428 216 L428 166 Z" fill="url(#' + u + '-neck)"/>' +
        '<ellipse cx="400" cy="192" rx="28" ry="9" fill="#553122" opacity=".45"/>' +
        /* 宽肩藏青衬衫 */
        '<path d="M400 212 C 358 212 314 224 286 246 C 268 260 258 278 254 304 L 546 304 C 542 278 532 260 514 246 C 486 224 442 212 400 212 Z" fill="url(#' + u + '-shirt)"/>' +
        '<path d="M288 246 C 314 228 350 216 390 213" fill="none" stroke="#ffc98c" stroke-width="3" opacity=".38" stroke-linecap="round"/>' +
        /* 肩章 */
        '<path d="M292 246 L 330 229 L 338 237 L 300 254 Z" fill="#2b3c53" stroke="#c9a35a" stroke-width="1.2" opacity=".9"/>' +
        '<path d="M508 246 L 470 229 L 462 237 L 500 254 Z" fill="#22303f" stroke="#c9a35a" stroke-width="1.2" opacity=".8"/>' +
        '<path d="M302 243 L 306 249 M310 239 L 314 245 M494 241 L 490 247" fill="none" stroke="#e0b466" stroke-width="1.6" opacity=".85"/>' +
        /* 领子 */
        '<path d="M366 207 L 400 238 L 383 247 L 349 219 Z" fill="#3e526f"/>' +
        '<path d="M434 207 L 400 238 L 417 247 L 451 219 Z" fill="#33465f"/>' +
        /* 领带 */
        '<path d="M389 227 L 411 227 L 407 244 L 393 244 Z" fill="#6a2337"/>' +
        '<path d="M393 244 L 407 244 L 417 272 L 400 304 L 383 272 Z" fill="url(#' + u + '-tie)"/>' +
        '<path d="M395 247 L 397 268" fill="none" stroke="#a34a63" stroke-width="2" opacity=".65"/>' +
        /* 金徽章 */
        '<g class="off-badge">' +
          '<path d="M466 234 L 478 239 L 478 251 C 478 259 472 264 466 266 C 460 264 454 259 454 251 L 454 239 Z" fill="url(#' + u + '-brass)" stroke="#7a5a1f" stroke-width="1"/>' +
          '<circle cx="466" cy="249" r="4.2" fill="#5d1f31" opacity=".85"/>' +
          '<circle cx="466" cy="249" r="1.6" fill="#f3d38a"/>' +
        '</g>' +
        /* 头 */
        '<g class="off-head">' +
          '<ellipse cx="345" cy="128" rx="9" ry="13.5" fill="url(#' + u + '-skin)"/>' +
          '<ellipse cx="455" cy="128" rx="9" ry="13.5" fill="url(#' + u + '-skin)"/>' +
          '<path d="M342 122 C 339 128 340 134 344 138" fill="none" stroke="#8a583e" stroke-width="1.6" opacity=".7"/>' +
          '<path d="M458 122 C 461 128 460 134 456 138" fill="none" stroke="#7c4c36" stroke-width="1.6" opacity=".7"/>' +
          /* 脸(更宽、方下巴) */
          '<path d="M400 56 C 440 56 458 84 458 117 C 458 141 453 160 442 174 C 432 186 417 193 400 193 C 383 193 368 186 358 174 C 347 160 342 141 342 117 C 342 84 360 56 400 56 Z" fill="url(#' + u + '-skin)"/>' +
          /* 右侧阴影 + 左额暖光 + 胡渣 + 唇上胡青 */
          '<path d="M440 74 C 456 92 460 126 450 157 C 442 176 424 189 400 193 C 421 183 436 165 442 140 C 446 120 446 94 440 74 Z" fill="#3a2016" opacity=".24"/>' +
          '<ellipse cx="379" cy="87" rx="20" ry="9" transform="rotate(-14 379 87)" fill="#ffe0b3" opacity=".28"/>' +
          '<path d="M360 160 C 370 180 388 190 400 190 C 412 190 430 180 440 160 C 431 172 416 181 400 181 C 384 181 369 172 360 160 Z" fill="#2b1a13" opacity=".26"/>' +
          '<path d="M380 158 Q 400 149 420 158 Q 400 159 380 158 Z" fill="#2b1a13" opacity=".22"/>' +
          /* 短发 + 灰鬓角(更明显) */
          '<path d="M342 128 C 334 80 360 42 400 42 C 440 42 466 80 458 128 C 456 112 453 100 446 92 C 437 80 420 75 403 75 C 383 75 364 84 353 101 C 348 110 344 118 342 128 Z" fill="url(#' + u + '-hair)"/>' +
          '<path d="M346 104 C 348 114 350 124 354 134 L 358 133 C 355 122 352 112 350 102 Z" fill="#a89e91" opacity=".58"/>' +
          '<path d="M454 104 C 452 114 450 124 446 134 L 442 133 C 445 122 448 112 450 102 Z" fill="#a89e91" opacity=".5"/>' +
          '<path d="M344 108 L 350 108 L 354 142 L 346 140 Z" fill="#241a14"/>' +
          '<path d="M456 108 L 450 108 L 446 142 L 454 140 Z" fill="#241a14"/>' +
          '<path d="M364 74 C 382 57 414 50 442 62" fill="none" stroke="#6b5848" stroke-width="2.4" opacity=".5" stroke-linecap="round"/>' +
          '<path d="M356 98 C 363 86 375 76 390 71" fill="none" stroke="#6b5848" stroke-width="2" opacity=".3" stroke-linecap="round"/>' +
          /* 粗直眉(眉压眼,眉头略低) */
          '<path class="off-brow off-brow-l" d="M358 112 Q 378 106 396 114" fill="none" stroke="#2a1f19" stroke-width="5.8" stroke-linecap="round"/>' +
          '<path class="off-brow off-brow-r" d="M442 112 Q 422 106 404 114" fill="none" stroke="#2a1f19" stroke-width="5.8" stroke-linecap="round"/>' +
          /* 窄长眼:比女警小一号,深眼窝、眼袋、眼角纹 */
          '<g class="off-eyes">' +
            '<g class="off-eye off-eye-l">' +
              '<path d="M368 128 Q 381 119 394 128 Q 381 135 368 128 Z" fill="#eadfc8"/>' +
              '<circle cx="381" cy="128" r="4.8" fill="url(#' + u + '-iris)"/>' +
              '<circle cx="381" cy="128" r="2.2" fill="#150e0a"/>' +
              '<circle cx="379" cy="126.4" r="1.3" fill="#fff6e6" opacity=".9"/>' +
              '<path d="M368 128 Q 381 119 394 128" fill="none" stroke="#2a1c15" stroke-width="2.8" stroke-linecap="round"/>' +
              '<path d="M368 128 L 363 127.4" fill="none" stroke="#2a1c15" stroke-width="1.6" opacity=".55" stroke-linecap="round"/>' +
              '<path d="M370 135 Q 381 140 392 135" fill="none" stroke="#3a2318" stroke-width="1.4" opacity=".42"/>' +
              '<path d="M372 138.5 Q 381 142 390 138.5" fill="none" stroke="#3a2318" stroke-width="1.1" opacity=".24"/>' +
            '</g>' +
            '<g class="off-eye off-eye-r">' +
              '<path d="M406 128 Q 419 119 432 128 Q 419 135 406 128 Z" fill="#eadfc8"/>' +
              '<circle cx="419" cy="128" r="4.8" fill="url(#' + u + '-iris)"/>' +
              '<circle cx="419" cy="128" r="2.2" fill="#150e0a"/>' +
              '<circle cx="417" cy="126.4" r="1.3" fill="#fff6e6" opacity=".9"/>' +
              '<path d="M406 128 Q 419 119 432 128" fill="none" stroke="#2a1c15" stroke-width="2.8" stroke-linecap="round"/>' +
              '<path d="M432 128 L 437 127.4" fill="none" stroke="#2a1c15" stroke-width="1.6" opacity=".55" stroke-linecap="round"/>' +
              '<path d="M408 135 Q 419 140 430 135" fill="none" stroke="#3a2318" stroke-width="1.4" opacity=".42"/>' +
              '<path d="M410 138.5 Q 419 142 428 138.5" fill="none" stroke="#3a2318" stroke-width="1.1" opacity=".24"/>' +
            '</g>' +
          '</g>' +
          /* 大鼻子:长鼻梁、宽鼻翼 */
          '<path d="M405 121 C 408 132 410 143 407 149" fill="none" stroke="#9c6a4c" stroke-width="2.6" opacity=".55" stroke-linecap="round"/>' +
          '<path d="M397 122 L 397 146" stroke="#ffe4bf" stroke-width="2.4" opacity=".22" stroke-linecap="round"/>' +
          '<path d="M387 151 Q 394 159 403 156 Q 409 154 414 151" fill="none" stroke="#7c4c36" stroke-width="2.7" opacity=".7" stroke-linecap="round"/>' +
          '<path d="M386 148 Q 383 152 387 155 M415 148 Q 418 152 414 155" fill="none" stroke="#7c4c36" stroke-width="1.8" opacity=".5" stroke-linecap="round"/>' +
          /* 下颌线 */
          '<path d="M446 160 C 438 178 422 190 400 193" fill="none" stroke="#6e4630" stroke-width="2" opacity=".35" stroke-linecap="round"/>' +
          /* 嘴:薄而宽(线描,不上唇色)四种静态 + 说话张口 + 下巴沟 */
          '<path class="off-mouth-closed off-mouth-neutral" d="M382 169 Q 400 172 418 169" fill="none" stroke="#6f4034" stroke-width="3.2" stroke-linecap="round"/>' +
          '<path class="off-mouth-closed off-mouth-smile" d="M377 165 Q 400 184 423 165" fill="none" stroke="#6f4034" stroke-width="3.4" stroke-linecap="round"/>' +
          '<path class="off-mouth-closed off-mouth-frown" d="M382 174 Q 400 160 418 174" fill="none" stroke="#6f4034" stroke-width="3.4" stroke-linecap="round"/>' +
          '<path class="off-mouth-closed off-mouth-smirk" d="M383 172 Q 400 168 416 169 Q 421 168 423 164" fill="none" stroke="#6f4034" stroke-width="3.2" stroke-linecap="round"/>' +
          '<path d="M391 179 Q 400 183 409 179" fill="none" stroke="#a06a55" stroke-width="2.2" opacity=".45" stroke-linecap="round"/>' +
          '<path d="M395 186 Q 400 188.5 405 186" fill="none" stroke="#8a583e" stroke-width="1.6" opacity=".35" stroke-linecap="round"/>' +
          /* 眉间川字纹(严肃/怀疑时显示) + 笑纹(满意时显示) */
          '<g class="off-crease"><path d="M398 114 L 399 123 M402 114 L 401 123" fill="none" stroke="#7c4c36" stroke-width="1.8" stroke-linecap="round"/></g>' +
          '<g class="off-smile-lines"><path d="M373 163 Q 370 158 372 154 M427 163 Q 430 158 428 154" fill="none" stroke="#8a583e" stroke-width="1.8" stroke-linecap="round"/></g>' +
          '<g class="off-mouth-open">' +
            '<ellipse cx="400" cy="171" rx="12.5" ry="8.4" fill="#2a1210"/>' +
            '<ellipse cx="400" cy="175.4" rx="7" ry="2.8" fill="#7a3a34"/>' +
            '<path d="M390 167.5 Q 400 164 410 167.5" fill="none" stroke="#e9dcc5" stroke-width="2" opacity=".85"/>' +
          '</g>' +
        '</g>' +
      '</g>' +
    '</g>';
  }

  /* ---------- 女警:披肩长发、细肩、酒红西装 + 米色衬衫、细眉大眼红唇 ---------- */
  function personFemale(u) {
    return '<g class="off-person">' +
      '<g class="off-breathe">' +
        /* 短发后层:齐下巴的波波头,垫在脖子与肩后(两侧比脸宽出一圈,发尾垂到下巴) */
        '<g class="off-hair-back">' +
          '<path d="M400 36 C 444 36 468 68 470 106 C 472 142 472 174 460 196 C 449 212 430 214 412 208 L 388 208 C 370 214 351 212 340 196 C 328 174 328 142 330 106 C 332 68 356 36 400 36 Z" fill="url(#' + u + '-hair)"/>' +
          '<path d="M344 128 C 339 156 341 180 351 198" fill="none" stroke="#a06a48" stroke-width="2.4" opacity=".45" stroke-linecap="round"/>' +
          '<path d="M456 128 C 461 156 459 180 449 198" fill="none" stroke="#7a4a30" stroke-width="2.2" opacity=".4" stroke-linecap="round"/>' +
          '<path d="M342 194 C 348 206 360 210 372 208 M458 194 C 452 206 440 210 428 208" fill="none" stroke="#3a241c" stroke-width="3.4" stroke-linecap="round"/>' +
        '</g>' +
        /* 细脖子 */
        '<path d="M380 166 L380 216 C 388 224 412 224 420 216 L420 166 Z" fill="url(#' + u + '-neck)"/>' +
        '<ellipse cx="400" cy="192" rx="22" ry="8" fill="#5a3628" opacity=".38"/>' +
        /* 酒红西装(窄肩) */
        '<path d="M400 214 C 372 214 344 226 322 244 C 310 256 304 274 300 304 L 500 304 C 496 274 490 256 478 244 C 456 226 428 214 400 214 Z" fill="url(#' + u + '-blazer)"/>' +
        '<path d="M324 244 C 346 228 372 218 396 215" fill="none" stroke="#ffc98c" stroke-width="3" opacity=".36" stroke-linecap="round"/>' +
        /* 米色衬衫领口 */
        '<path d="M400 214 C 385 214 373 222 368 236 C 381 237 392 241 400 250 C 408 241 419 237 432 236 C 427 222 415 214 400 214 Z" fill="url(#' + u + '-blouse)"/>' +
        '<path d="M400 214 L 400 250" stroke="#a8957a" stroke-width="1.4" opacity=".6"/>' +
        /* 西装翻领(亮一档的酒红) + 门襟 + 纽扣 */
        '<path d="M362 206 L 385 238 L 400 252 L 398 228 L 383 204 Z" fill="#9a3d5c"/>' +
        '<path d="M438 206 L 415 238 L 400 252 L 402 228 L 417 204 Z" fill="#83314b"/>' +
        '<path d="M363 207 L 386 238" fill="none" stroke="#c06a88" stroke-width="1.4" opacity=".5"/>' +
        '<path d="M400 252 L 400 304" stroke="#1f0a12" stroke-width="2" opacity=".55"/>' +
        '<circle cx="400" cy="268" r="2.2" fill="#e0b466"/><circle cx="400" cy="286" r="2.2" fill="#e0b466"/>' +
        /* 翻领上的金针 */
        '<circle cx="381" cy="233" r="2.8" fill="url(#' + u + '-brass)"/>' +
        /* 金徽章 */
        '<g class="off-badge">' +
          '<path d="M458 236 L 470 241 L 470 253 C 470 261 464 266 458 268 C 452 266 446 261 446 253 L 446 241 Z" fill="url(#' + u + '-brass)" stroke="#7a5a1f" stroke-width="1"/>' +
          '<circle cx="458" cy="251" r="4" fill="#5d1f31" opacity=".85"/>' +
          '<circle cx="458" cy="251" r="1.5" fill="#f3d38a"/>' +
        '</g>' +
        /* 头 */
        '<g class="off-head">' +
          /* 小耳朵 + 金耳钉 */
          '<ellipse cx="352" cy="128" rx="7" ry="10" fill="url(#' + u + '-skin)"/>' +
          '<ellipse cx="448" cy="128" rx="7" ry="10" fill="url(#' + u + '-skin)"/>' +
          '<circle cx="351" cy="142" r="3" fill="url(#' + u + '-brass)"/>' +
          '<circle cx="350.2" cy="141" r="1.1" fill="#fff3d0"/>' +
          '<circle cx="449" cy="142" r="3" fill="url(#' + u + '-brass)"/>' +
          '<circle cx="448.2" cy="141" r="1.1" fill="#fff3d0"/>' +
          /* 脸(窄、尖下巴) */
          '<path d="M400 62 C 430 62 446 86 446 115 C 446 138 441 156 431 171 C 422 184 412 191 400 191 C 388 191 378 184 369 171 C 359 156 354 138 354 115 C 354 86 370 62 400 62 Z" fill="url(#' + u + '-skin)"/>' +
          /* 右侧轻阴影 + 左额暖光 */
          '<path d="M431 76 C 444 92 448 124 440 152 C 433 171 419 184 400 190 C 418 180 429 163 434 139 C 438 119 437 95 431 76 Z" fill="#3a2016" opacity=".18"/>' +
          '<ellipse cx="380" cy="92" rx="16" ry="8" transform="rotate(-14 380 92)" fill="#ffe0b3" opacity=".28"/>' +
          /* 短发顶 + 盖住额头的斜刘海(到眉毛上方) + 耳前的短鬓发(一侧略长,别在耳后) */
          '<path d="M350 124 C 346 82 366 42 400 40 C 436 42 456 80 452 124 C 450 114 448 106 442 100 C 434 92 424 92 416 96 C 406 100 398 101 390 97 C 382 93 374 95 366 100 C 360 104 354 112 350 124 Z" fill="url(#' + u + '-hair)"/>' +
          '<path d="M378 56 C 392 72 410 86 432 96" fill="none" stroke="#1f130e" stroke-width="1.6" opacity=".55" stroke-linecap="round"/>' +
          '<path d="M364 84 C 381 67 410 58 436 66" fill="none" stroke="#c0895f" stroke-width="2.4" opacity=".5" stroke-linecap="round"/>' +
          '<path d="M347 108 C 343 118 342 130 345 140" fill="none" stroke="#3a241c" stroke-width="4.5" stroke-linecap="round"/>' +
          '<path d="M453 108 C 457 120 458 136 454 156 C 452 166 448 174 443 180" fill="none" stroke="#301d16" stroke-width="4.5" stroke-linecap="round"/>' +
          /* 腮红 + 右脸颊的痣 */
          '<ellipse cx="366" cy="151" rx="9" ry="4.5" fill="#e08a84" opacity=".26"/>' +
          '<ellipse cx="434" cy="151" rx="9" ry="4.5" fill="#e08a84" opacity=".22"/>' +
          '<circle cx="430" cy="158" r="1.5" fill="#6b4030" opacity=".75"/>' +
          /* 细高挑眉(明显拱形) */
          '<path class="off-brow off-brow-l" d="M367 112 Q 380 103 394 110" fill="none" stroke="#4a2f22" stroke-width="3" stroke-linecap="round"/>' +
          '<path class="off-brow off-brow-r" d="M433 112 Q 420 103 406 110" fill="none" stroke="#4a2f22" stroke-width="3" stroke-linecap="round"/>' +
          /* 大圆眼:眼影 + 双眼皮 + 长睫毛(外眼角两根) */
          '<ellipse cx="381" cy="120" rx="15" ry="4.6" fill="#8a5648" opacity=".26"/>' +
          '<ellipse cx="419" cy="120" rx="15" ry="4.6" fill="#8a5648" opacity=".24"/>' +
          '<g class="off-eyes">' +
            '<g class="off-eye off-eye-l">' +
              '<path d="M364 127 Q 381 111 398 127 Q 381 139 364 127 Z" fill="#faf1e2"/>' +
              '<circle cx="381" cy="127" r="6.4" fill="url(#' + u + '-iris)"/>' +
              '<circle cx="381" cy="127" r="3" fill="#150e0a"/>' +
              '<circle cx="378.2" cy="124.2" r="1.9" fill="#fff6e6" opacity=".95"/>' +
              '<path d="M364 127 Q 381 111 398 127" fill="none" stroke="#1c120e" stroke-width="3.2" stroke-linecap="round"/>' +
              '<path d="M365 126 L 359 121.5 M369 120.5 L 364 115" fill="none" stroke="#1c120e" stroke-width="2" stroke-linecap="round"/>' +
              '<path d="M367 117.5 Q 381 107 395 117.5" fill="none" stroke="#6a4230" stroke-width="1.3" opacity=".55"/>' +
              '<path d="M369 136.5 Q 381 142.5 393 136.5" fill="none" stroke="#3a2318" stroke-width="1.2" opacity=".3"/>' +
            '</g>' +
            '<g class="off-eye off-eye-r">' +
              '<path d="M402 127 Q 419 111 436 127 Q 419 139 402 127 Z" fill="#faf1e2"/>' +
              '<circle cx="419" cy="127" r="6.4" fill="url(#' + u + '-iris)"/>' +
              '<circle cx="419" cy="127" r="3" fill="#150e0a"/>' +
              '<circle cx="416.2" cy="124.2" r="1.9" fill="#fff6e6" opacity=".95"/>' +
              '<path d="M402 127 Q 419 111 436 127" fill="none" stroke="#1c120e" stroke-width="3.2" stroke-linecap="round"/>' +
              '<path d="M435 126 L 441 121.5 M431 120.5 L 436 115" fill="none" stroke="#1c120e" stroke-width="2" stroke-linecap="round"/>' +
              '<path d="M405 117.5 Q 419 107 433 117.5" fill="none" stroke="#6a4230" stroke-width="1.3" opacity=".55"/>' +
              '<path d="M407 136.5 Q 419 142.5 431 136.5" fill="none" stroke="#3a2318" stroke-width="1.2" opacity=".3"/>' +
            '</g>' +
          '</g>' +
          /* 小巧的鼻:只画鼻头一小段 + 鼻尖高光 */
          '<path d="M398 145 Q 400 152 406 150" fill="none" stroke="#8a5a44" stroke-width="2" opacity=".6" stroke-linecap="round"/>' +
          '<circle cx="397.5" cy="145.5" r="2" fill="#fff0d8" opacity=".38"/>' +
          /* 饱满红唇(填充唇形):中性 / 笑 / 撇嘴 / 歪嘴 + 说话张口 */
          '<g class="off-mouth-closed off-mouth-neutral">' +
            '<path d="M385 168 Q 393 162.5 400 165.5 Q 407 162.5 415 168 Q 409 176.5 400 177.5 Q 391 176.5 385 168 Z" fill="#b04a60"/>' +
            '<path d="M388 169.5 Q 400 172 412 169.5" fill="none" stroke="#7e2e40" stroke-width="1.4" stroke-linecap="round"/>' +
          '</g>' +
          '<g class="off-mouth-closed off-mouth-smile">' +
            '<path d="M379 162 Q 389 164.5 400 167 Q 411 164.5 421 162 Q 413 179 400 181 Q 387 179 379 162 Z" fill="#b04a60"/>' +
            '<path d="M385 167 Q 400 172.5 415 167" fill="none" stroke="#7e2e40" stroke-width="1.4" stroke-linecap="round"/>' +
            '<path d="M392 176.5 Q 400 179.5 408 176.5" fill="none" stroke="#eaa7b1" stroke-width="1.6" opacity=".75" stroke-linecap="round"/>' +
          '</g>' +
          '<g class="off-mouth-closed off-mouth-frown">' +
            '<path d="M384 176 Q 392 169.5 400 170 Q 408 169.5 416 176 Q 411 184 400 185 Q 389 184 384 176 Z" fill="#b04a60"/>' +
            '<path d="M387 177 Q 400 171 413 177" fill="none" stroke="#7e2e40" stroke-width="1.4" stroke-linecap="round"/>' +
          '</g>' +
          '<g class="off-mouth-closed off-mouth-smirk">' +
            '<path d="M385 173 Q 394 168.5 402 170 Q 410 166.5 416 168 Q 420 164.5 422 162 Q 419 172.5 408 175 Q 395 177 385 173 Z" fill="#b04a60"/>' +
            '<path d="M390 173 Q 404 170 416 166" fill="none" stroke="#7e2e40" stroke-width="1.4" stroke-linecap="round"/>' +
          '</g>' +
          '<g class="off-crease"><path d="M398 114 L 399 123 M402 114 L 401 123" fill="none" stroke="#8a583e" stroke-width="1.7" stroke-linecap="round"/></g>' +
          '<g class="off-smile-lines"><path d="M373 162 Q 370 157 372 153 M427 162 Q 430 157 428 153" fill="none" stroke="#9c6a58" stroke-width="1.7" stroke-linecap="round"/></g>' +
          '<g class="off-mouth-open">' +
            '<ellipse cx="400" cy="171" rx="11.5" ry="8.4" fill="#3a161c" stroke="#b04a60" stroke-width="2.4"/>' +
            '<ellipse cx="400" cy="175.4" rx="6.2" ry="2.8" fill="#8a4048"/>' +
            '<path d="M390 167.5 Q 400 164.5 410 167.5" fill="none" stroke="#f0e4cf" stroke-width="2" opacity=".9"/>' +
          '</g>' +
        '</g>' +
      '</g>' +
    '</g>';
  }

  /* ---------- 桌子 + 桌上物品 ---------- */
  function desk(u) {
    return '<g class="off-desk">' +
        '<rect x="0" y="288" width="800" height="72" fill="url(#' + u + '-wood)"/>' +
        '<rect x="0" y="288" width="800" height="2.6" fill="#ffc386" opacity=".3"/>' +
        '<rect x="0" y="291" width="800" height="1.2" fill="#0b0605" opacity=".55"/>' +
        '<ellipse cx="315" cy="324" rx="235" ry="36" fill="url(#' + u + '-pool)"/>' +
        '<path d="M20 322 C 180 310 420 312 780 300" fill="none" stroke="#120a07" stroke-width="2" opacity=".25"/>' +
        '<path d="M40 344 C 240 332 520 338 770 324" fill="none" stroke="#120a07" stroke-width="2" opacity=".2"/>' +
      '</g>' +
      '<g class="off-desk-items">' +
        /* 摊开的案卷 */
        '<path d="M176 303 L 350 297 L 345 345 L 188 348 Z" fill="#4a2326"/>' +
        '<path d="M190 305 L 266 301 L 272 339 L 198 343 Z" fill="url(#' + u + '-paper)"/>' +
        '<path d="M266 301 L 344 304 L 337 341 L 272 339 Z" fill="url(#' + u + '-paper2)"/>' +
        '<path d="M266 301 L 272 339" stroke="#5a3c28" stroke-width="1.6" opacity=".45"/>' +
        '<path d="M202 314 L 254 311 M203 320 L 258 317 M204 326 L 250 323 M205 332 L 256 329 M206 338 L 240 335" fill="none" stroke="#7b6547" stroke-width="2" opacity=".55" stroke-linecap="round"/>' +
        '<path d="M278 310 L 330 313 M279 316 L 336 319 M280 322 L 322 325 M281 328 L 334 331" fill="none" stroke="#7b6547" stroke-width="2" opacity=".55" stroke-linecap="round"/>' +
        /* 录音笔 */
        '<g class="off-recorder">' +
          '<rect x="464" y="299" width="86" height="27" rx="5" fill="#20242b" stroke="#4a5160" stroke-width="1.5"/>' +
          '<rect x="472" y="304" width="24" height="10" rx="1.5" fill="#0c1016"/>' +
          '<path d="M475 311 L 478 307 M480 311 L 483 307 M485 311 L 488 307 M490 311 L 493 307" fill="none" stroke="#3d6c58" stroke-width="1.2" opacity=".8"/>' +
          '<circle cx="506" cy="313" r="2.6" fill="#3c424e"/><circle cx="514" cy="313" r="2.6" fill="#3c424e"/>' +
          '<path d="M524 306 h 14 M524 310 h 14 M524 314 h 14 M524 318 h 14" fill="none" stroke="#3e444f" stroke-width="1.4" opacity=".8"/>' +
          '<g class="off-rec-dot"><circle cx="541" cy="311" r="7" fill="#ff5a45" opacity=".25"/><circle cx="541" cy="311" r="3" fill="#ff6a52"/></g>' +
        '</g>' +
        /* 名牌 */
        '<g class="off-nameplate">' +
          '<path d="M594 303 L 708 303 L 718 331 L 584 331 Z" fill="#33221a"/>' +
          '<path d="M599 305 L 704 305 L 712 327 L 592 327 Z" fill="url(#' + u + '-brass)"/>' +
          '<path d="M602 307 L 701 307 L 708 325 L 596 325 Z" fill="none" stroke="#5d3f16" stroke-width="1.2" opacity=".75"/>' +
          '<text x="652" y="321" text-anchor="middle" font-family="Georgia, \'Times New Roman\', serif" font-size="11" letter-spacing="2.2" fill="#3d260f" opacity=".82">CASE ROOM</text>' +
        '</g>' +
      '</g>';
  }

  /* ---------- 搭在桌上的手臂(在桌子之后,压在桌面上) ---------- */
  function arm(u, female) {
    const sleeve = 'url(#' + u + (female ? '-sleeve-f' : '-sleeve') + ')';
    const cuff = female ? '#e3d5bc' : '#b9c4d2';
    /* 男警肩更宽、手臂起点更靠外;女警窄肩,手臂起点靠里 */
    const armPath = female
      ? 'M322 246 C 296 256 272 272 262 290 C 256 299 262 307 274 308 L 326 308 C 330 300 330 292 326 287 C 310 286 300 270 310 250 Z'
      : 'M304 244 C 278 254 258 270 250 288 C 244 298 250 307 262 308 L 326 308 C 330 300 330 292 326 287 C 308 286 294 268 302 250 Z';
    return '<g class="off-arm">' +
      '<path d="' + armPath + '" fill="' + sleeve + '"/>' +
      '<path d="M256 292 C 278 286 304 286 326 289" fill="none" stroke="#0e1722" stroke-width="1.6" opacity=".45"/>' +
      '<g class="off-hand-desk">' +
        '<rect x="324" y="286" width="11" height="22" rx="2.5" fill="' + cuff + '"/>' +
        '<path d="M335 287 C 350 282 366 284 377 290 C 387 295 386 304 376 307 L 335 307 Z" fill="url(#' + u + '-hand)"/>' +
        '<path d="M367 291 L 380 294 M365 297 L 381 300 M362 303 L 376 305" fill="none" stroke="#8a5a40" stroke-width="1.2" opacity=".55" stroke-linecap="round"/>' +
        '<path d="M340 289 C 348 285 355 285 360 288" fill="none" stroke="#8a5a40" stroke-width="1.2" opacity=".5" stroke-linecap="round"/>' +
      '</g>' +
    '</g>';
  }

  /* ---------- 灯光与氛围(压在人物之上) ---------- */
  function atmosphere(u) {
    return '<polygon class="off-cone" points="268,56 332,56 540,332 80,332" fill="url(#' + u + '-cone)"/>' +
      '<rect x="0" y="0" width="800" height="70" fill="url(#' + u + '-top)"/>' +
      '<rect x="0" y="0" width="800" height="360" fill="url(#' + u + '-grade)"/>' +
      '<rect class="off-vignette" x="0" y="0" width="800" height="360" fill="url(#' + u + '-vig)"/>';
  }

  function sceneHtml(opts) {
    opts = opts || {};
    const female = opts.persona === 'female';
    const u = safeUid(opts.uid);
    return '<div class="off-art">' +
      '<svg class="off-svg" viewBox="0 0 800 360" preserveAspectRatio="xMidYMid slice" focusable="false" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">' +
        defs(u, female) +
        room(u) +
        '<g clip-path="url(#' + u + '-clip)">' + (female ? personFemale(u) : personMale(u)) + '</g>' +
        desk(u) +
        arm(u, female) +
        atmosphere(u) +
      '</svg>' +
    '</div>';
  }

  return { sceneHtml: sceneHtml };
})();
