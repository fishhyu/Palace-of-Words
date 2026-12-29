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
    const skin = female
      ? ['#f8d6b2', '#e8ba93', '#c38e6b', '#98684d']
      : ['#f2c396', '#dca97c', '#b67e59', '#8b5940'];
    const hairA = female ? '#402c23' : '#4b3a30';
    const hairB = female ? '#150e0b' : '#1a1310';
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
      s('neck', 0, 0, 0, 1, [[0, '#7f5039'], [.55, '#a06c4d'], [1, '#b98361']]) +
      s('hand', 0, 0, 1, 0, [[0, skin[1]], [1, skin[2]]]) +
      s('hair', 0, 0, 1, 1, [[0, hairA], [1, hairB]]) +
      s('shirt', 0, 0, 1, 0, [[0, '#354a63'], [.5, '#243447'], [1, '#131d29']]) +
      s('sleeve', 0, 0, 1, 1, [[0, '#31455e'], [1, '#101823']]) +
      s('tie', 0, 0, 1, 0, [[0, '#873049'], [.5, '#6a2337'], [1, '#3f1320']]) +
      s('blazer', 0, 0, 1, 0, [[0, '#3a4763'], [.5, '#283349'], [1, '#141a28']]) +
      s('sleeve-f', 0, 0, 1, 1, [[0, '#36435e'], [1, '#131826']]) +
      s('blouse', 0, 0, 1, 1, [[0, '#f4e9d2'], [1, '#cbb894']]) +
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

  /* ---------- 男警 ---------- */
  function personMale(u) {
    return '<g class="off-person">' +
      '<g class="off-breathe">' +
        /* 脖子 */
        '<path d="M374 166 L374 216 C 384 226 416 226 426 216 L426 166 Z" fill="url(#' + u + '-neck)"/>' +
        '<ellipse cx="400" cy="192" rx="26" ry="9" fill="#553122" opacity=".45"/>' +
        /* 藏青衬衫 */
        '<path d="M400 212 C 362 212 322 226 296 248 C 280 262 270 278 266 304 L 534 304 C 530 278 520 262 504 248 C 478 226 438 212 400 212 Z" fill="url(#' + u + '-shirt)"/>' +
        '<path d="M298 248 C 322 230 356 218 392 214" fill="none" stroke="#ffc98c" stroke-width="3" opacity=".38" stroke-linecap="round"/>' +
        /* 肩章 */
        '<path d="M302 246 L 338 230 L 346 238 L 310 254 Z" fill="#2b3c53" stroke="#c9a35a" stroke-width="1.2" opacity=".9"/>' +
        '<path d="M498 246 L 462 230 L 454 238 L 490 254 Z" fill="#22303f" stroke="#c9a35a" stroke-width="1.2" opacity=".8"/>' +
        '<path d="M312 243 L 316 249 M320 239 L 324 245 M486 241 L 482 247" fill="none" stroke="#e0b466" stroke-width="1.6" opacity=".85"/>' +
        /* 领子 */
        '<path d="M366 207 L 400 238 L 383 247 L 349 219 Z" fill="#3e526f"/>' +
        '<path d="M434 207 L 400 238 L 417 247 L 451 219 Z" fill="#33465f"/>' +
        /* 领带 */
        '<path d="M390 227 L 410 227 L 406 244 L 394 244 Z" fill="#6a2337"/>' +
        '<path d="M394 244 L 406 244 L 415 272 L 400 304 L 385 272 Z" fill="url(#' + u + '-tie)"/>' +
        '<path d="M395 247 L 397 268" fill="none" stroke="#a34a63" stroke-width="2" opacity=".65"/>' +
        /* 金徽章 */
        '<g class="off-badge">' +
          '<path d="M462 234 L 474 239 L 474 251 C 474 259 468 264 462 266 C 456 264 450 259 450 251 L 450 239 Z" fill="url(#' + u + '-brass)" stroke="#7a5a1f" stroke-width="1"/>' +
          '<circle cx="462" cy="249" r="4.2" fill="#5d1f31" opacity=".85"/>' +
          '<circle cx="462" cy="249" r="1.6" fill="#f3d38a"/>' +
        '</g>' +
        /* 头 */
        '<g class="off-head">' +
          '<ellipse cx="348" cy="128" rx="8.5" ry="12.5" fill="url(#' + u + '-skin)"/>' +
          '<ellipse cx="452" cy="128" rx="8.5" ry="12.5" fill="url(#' + u + '-skin)"/>' +
          '<path d="M346 122 C 343 128 344 134 348 138" fill="none" stroke="#8a583e" stroke-width="1.6" opacity=".7"/>' +
          '<path d="M454 122 C 457 128 456 134 452 138" fill="none" stroke="#7c4c36" stroke-width="1.6" opacity=".7"/>' +
          '<path d="M400 58 C 437 58 455 85 455 118 C 455 141 450 159 438 173 C 429 184 415 191 400 191 C 385 191 371 184 362 173 C 350 159 345 141 345 118 C 345 85 363 58 400 58 Z" fill="url(#' + u + '-skin)"/>' +
          /* 右侧阴影 + 左额暖光 + 胡影 */
          '<path d="M437 76 C 453 93 457 126 447 156 C 439 175 422 187 400 191 C 420 181 434 163 440 139 C 444 119 443 95 437 76 Z" fill="#3a2016" opacity=".22"/>' +
          '<ellipse cx="379" cy="88" rx="19" ry="9" transform="rotate(-14 379 88)" fill="#ffe0b3" opacity=".28"/>' +
          '<path d="M363 159 C 373 178 388 188 400 188 C 412 188 427 178 437 159 C 429 171 416 180 400 180 C 384 180 371 171 363 159 Z" fill="#2b1a13" opacity=".22"/>' +
          '<path d="M381 158 Q 400 150 419 158 Q 400 159 381 158 Z" fill="#2b1a13" opacity=".18"/>' +
          /* 短发 + 灰鬓角 */
          '<path d="M345 128 C 338 82 362 44 400 44 C 438 44 462 82 455 128 C 453 112 450 100 443 92 C 434 80 418 75 402 75 C 383 75 365 84 355 101 C 350 110 347 118 345 128 Z" fill="url(#' + u + '-hair)"/>' +
          '<path d="M349 106 C 351 115 353 124 356 133 L 359 132 C 356 122 354 113 352 104 Z" fill="#9b9285" opacity=".5"/>' +
          '<path d="M451 106 C 449 115 447 124 444 133 L 441 132 C 444 122 446 113 448 104 Z" fill="#9b9285" opacity=".42"/>' +
          '<path d="M347 108 L 352 108 L 355 138 L 349 136 Z" fill="#241a14"/>' +
          '<path d="M453 108 L 448 108 L 445 138 L 451 136 Z" fill="#241a14"/>' +
          '<path d="M366 74 C 382 58 412 52 438 62" fill="none" stroke="#6b5848" stroke-width="2.4" opacity=".5" stroke-linecap="round"/>' +
          '<path d="M358 96 C 365 84 376 75 390 70" fill="none" stroke="#6b5848" stroke-width="2" opacity=".3" stroke-linecap="round"/>' +
          /* 眉 */
          '<path class="off-brow off-brow-l" d="M362 114 Q 379 105 396 112" fill="none" stroke="#2a1f19" stroke-width="5" stroke-linecap="round"/>' +
          '<path class="off-brow off-brow-r" d="M438 114 Q 421 105 404 112" fill="none" stroke="#2a1f19" stroke-width="5" stroke-linecap="round"/>' +
          /* 眼 */
          '<g class="off-eyes">' +
            '<g class="off-eye off-eye-l">' +
              '<path d="M367 127 Q 381 116 395 127 Q 381 136 367 127 Z" fill="#f4ead7"/>' +
              '<circle cx="381" cy="127" r="5.4" fill="url(#' + u + '-iris)"/>' +
              '<circle cx="381" cy="127" r="2.5" fill="#150e0a"/>' +
              '<circle cx="378.7" cy="125" r="1.5" fill="#fff6e6" opacity=".9"/>' +
              '<path d="M367 127 Q 381 116 395 127" fill="none" stroke="#2a1c15" stroke-width="2.4" stroke-linecap="round"/>' +
              '<path d="M370 133 Q 381 138 392 133" fill="none" stroke="#3a2318" stroke-width="1.2" opacity=".32"/>' +
            '</g>' +
            '<g class="off-eye off-eye-r">' +
              '<path d="M405 127 Q 419 116 433 127 Q 419 136 405 127 Z" fill="#f4ead7"/>' +
              '<circle cx="419" cy="127" r="5.4" fill="url(#' + u + '-iris)"/>' +
              '<circle cx="419" cy="127" r="2.5" fill="#150e0a"/>' +
              '<circle cx="416.7" cy="125" r="1.5" fill="#fff6e6" opacity=".9"/>' +
              '<path d="M405 127 Q 419 116 433 127" fill="none" stroke="#2a1c15" stroke-width="2.4" stroke-linecap="round"/>' +
              '<path d="M408 133 Q 419 138 430 133" fill="none" stroke="#3a2318" stroke-width="1.2" opacity=".32"/>' +
            '</g>' +
          '</g>' +
          /* 鼻 */
          '<path d="M404 123 C 406 133 408 142 405 148" fill="none" stroke="#9c6a4c" stroke-width="2.2" opacity=".5" stroke-linecap="round"/>' +
          '<path d="M398 122 L 398 145" stroke="#ffe4bf" stroke-width="2.2" opacity=".2" stroke-linecap="round"/>' +
          '<path d="M390 151 Q 397 158 404 155 Q 408 153 411 151" fill="none" stroke="#7c4c36" stroke-width="2.3" opacity=".65" stroke-linecap="round"/>' +
          /* 嘴:四种静态(中性 / 笑 / 皱眉 / 怀疑歪嘴) + 说话张口 */
          '<path class="off-mouth-closed off-mouth-neutral" d="M385 169 Q 400 172 415 169" fill="none" stroke="#6f4034" stroke-width="3" stroke-linecap="round"/>' +
          '<path class="off-mouth-closed off-mouth-smile" d="M380 165 Q 400 183 420 165" fill="none" stroke="#6f4034" stroke-width="3.4" stroke-linecap="round"/>' +
          '<path class="off-mouth-closed off-mouth-frown" d="M384 174 Q 400 160 416 174" fill="none" stroke="#6f4034" stroke-width="3.3" stroke-linecap="round"/>' +
          '<path class="off-mouth-closed off-mouth-smirk" d="M384 172 Q 400 168 414 169 Q 419 168 421 164" fill="none" stroke="#6f4034" stroke-width="3.2" stroke-linecap="round"/>' +
          '<path d="M391 178 Q 400 182 409 178" fill="none" stroke="#a06a55" stroke-width="2.2" opacity=".45" stroke-linecap="round"/>' +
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

  /* ---------- 女警 ---------- */
  function personFemale(u) {
    return '<g class="off-person">' +
      '<g class="off-breathe">' +
        /* 脖子 */
        '<path d="M377 166 L377 216 C 386 225 414 225 423 216 L423 166 Z" fill="url(#' + u + '-neck)"/>' +
        '<ellipse cx="400" cy="192" rx="24" ry="8.5" fill="#553122" opacity=".42"/>' +
        /* 深色西装外套 */
        '<path d="M400 214 C 366 214 332 226 308 246 C 294 258 288 276 284 304 L 516 304 C 512 276 506 258 492 246 C 468 226 434 214 400 214 Z" fill="url(#' + u + '-blazer)"/>' +
        '<path d="M310 246 C 332 229 362 219 396 215" fill="none" stroke="#ffc98c" stroke-width="3" opacity=".36" stroke-linecap="round"/>' +
        /* 衬衫领口 */
        '<path d="M400 214 C 383 214 371 222 366 236 C 380 237 391 241 400 250 C 409 241 420 237 434 236 C 429 222 417 214 400 214 Z" fill="url(#' + u + '-blouse)"/>' +
        '<path d="M400 214 L 400 250" stroke="#a8957a" stroke-width="1.4" opacity=".6"/>' +
        /* 西装翻领(盖在衬衫外沿) + 门襟 */
        '<path d="M360 206 L 384 238 L 400 252 L 398 228 L 382 204 Z" fill="#4b5977"/>' +
        '<path d="M440 206 L 416 238 L 400 252 L 402 228 L 418 204 Z" fill="#404d69"/>' +
        '<path d="M361 207 L 385 238" fill="none" stroke="#66748f" stroke-width="1.4" opacity=".55"/>' +
        '<path d="M400 252 L 400 304" stroke="#0d1320" stroke-width="2" opacity=".55"/>' +
        '<circle cx="400" cy="268" r="2.2" fill="#8a6424"/><circle cx="400" cy="286" r="2.2" fill="#8a6424"/>' +
        /* 翻领上的金针 */
        '<circle cx="381" cy="233" r="2.6" fill="url(#' + u + '-brass)"/>' +
        /* 金徽章 */
        '<g class="off-badge">' +
          '<path d="M460 236 L 472 241 L 472 253 C 472 261 466 266 460 268 C 454 266 448 261 448 253 L 448 241 Z" fill="url(#' + u + '-brass)" stroke="#7a5a1f" stroke-width="1"/>' +
          '<circle cx="460" cy="251" r="4" fill="#5d1f31" opacity=".85"/>' +
          '<circle cx="460" cy="251" r="1.5" fill="#f3d38a"/>' +
        '</g>' +
        /* 头 */
        '<g class="off-head">' +
          /* 盘发发髻(在脑后) */
          '<g class="off-hair-back">' +
            '<ellipse cx="455" cy="108" rx="15" ry="19" fill="#1c1310"/>' +
            '<path d="M448 96 C 454 94 460 100 461 109" fill="none" stroke="#5a3d2c" stroke-width="2" opacity=".6"/>' +
          '</g>' +
          '<ellipse cx="351" cy="128" rx="7.5" ry="11" fill="url(#' + u + '-skin)"/>' +
          '<ellipse cx="449" cy="128" rx="7.5" ry="11" fill="url(#' + u + '-skin)"/>' +
          '<circle cx="350" cy="142" r="2.6" fill="url(#' + u + '-brass)"/>' +
          '<circle cx="450" cy="142" r="2.6" fill="url(#' + u + '-brass)"/>' +
          '<path d="M400 60 C 433 60 449 85 449 116 C 449 140 444 158 433 172 C 424 183 412 190 400 190 C 388 190 376 183 367 172 C 356 158 351 140 351 116 C 351 85 367 60 400 60 Z" fill="url(#' + u + '-skin)"/>' +
          '<path d="M433 76 C 447 92 451 124 442 152 C 435 170 420 183 400 189 C 419 179 431 162 436 138 C 440 119 439 95 433 76 Z" fill="#3a2016" opacity=".2"/>' +
          '<ellipse cx="380" cy="88" rx="18" ry="9" transform="rotate(-14 380 88)" fill="#ffe0b3" opacity=".3"/>' +
          /* 盘发 + 侧发丝 */
          '<path d="M350 124 C 346 82 366 46 400 44 C 436 46 458 82 452 126 C 450 112 446 100 438 90 C 426 78 406 74 388 78 C 372 82 358 96 353 113 C 351 117 350 121 350 124 Z" fill="url(#' + u + '-hair)"/>' +
          '<path d="M352 112 C 349 124 350 136 355 145" fill="none" stroke="#241812" stroke-width="3" stroke-linecap="round"/>' +
          '<path d="M448 112 C 451 124 450 136 445 145" fill="none" stroke="#1c1310" stroke-width="3" stroke-linecap="round"/>' +
          '<path d="M366 70 C 384 56 414 54 436 64" fill="none" stroke="#6e4c39" stroke-width="2.2" opacity=".5" stroke-linecap="round"/>' +
          /* 眉 */
          '<path class="off-brow off-brow-l" d="M364 112 Q 380 104 395 110" fill="none" stroke="#33231b" stroke-width="3.6" stroke-linecap="round"/>' +
          '<path class="off-brow off-brow-r" d="M436 112 Q 420 104 405 110" fill="none" stroke="#33231b" stroke-width="3.6" stroke-linecap="round"/>' +
          /* 眼 */
          '<g class="off-eyes">' +
            '<g class="off-eye off-eye-l">' +
              '<path d="M367 127 Q 381 116 395 127 Q 381 136 367 127 Z" fill="#f4ead7"/>' +
              '<circle cx="381" cy="127" r="5.6" fill="url(#' + u + '-iris)"/>' +
              '<circle cx="381" cy="127" r="2.6" fill="#150e0a"/>' +
              '<circle cx="378.7" cy="125" r="1.5" fill="#fff6e6" opacity=".9"/>' +
              '<path d="M367 127 Q 381 116 395 127" fill="none" stroke="#221610" stroke-width="2.7" stroke-linecap="round"/>' +
              '<path d="M370 133 Q 381 138 392 133" fill="none" stroke="#3a2318" stroke-width="1.2" opacity=".3"/>' +
            '</g>' +
            '<g class="off-eye off-eye-r">' +
              '<path d="M405 127 Q 419 116 433 127 Q 419 136 405 127 Z" fill="#f4ead7"/>' +
              '<circle cx="419" cy="127" r="5.6" fill="url(#' + u + '-iris)"/>' +
              '<circle cx="419" cy="127" r="2.6" fill="#150e0a"/>' +
              '<circle cx="416.7" cy="125" r="1.5" fill="#fff6e6" opacity=".9"/>' +
              '<path d="M405 127 Q 419 116 433 127" fill="none" stroke="#221610" stroke-width="2.7" stroke-linecap="round"/>' +
              '<path d="M408 133 Q 419 138 430 133" fill="none" stroke="#3a2318" stroke-width="1.2" opacity=".3"/>' +
            '</g>' +
          '</g>' +
          /* 鼻 */
          '<path d="M403 124 C 405 133 406 141 404 147" fill="none" stroke="#9c6a4c" stroke-width="2" opacity=".42" stroke-linecap="round"/>' +
          '<path d="M398 123 L 398 144" stroke="#ffe4bf" stroke-width="2" opacity=".22" stroke-linecap="round"/>' +
          '<path d="M391 150 Q 397 156 403 154 Q 407 152 410 150" fill="none" stroke="#7c4c36" stroke-width="2.1" opacity=".58" stroke-linecap="round"/>' +
          /* 嘴(唇色):四种静态 + 说话张口 */
          '<path class="off-mouth-closed off-mouth-neutral" d="M386 168.5 Q 400 172 414 168.5" fill="none" stroke="#9c4f58" stroke-width="3.2" stroke-linecap="round"/>' +
          '<path class="off-mouth-closed off-mouth-smile" d="M381 165 Q 400 183 419 165" fill="none" stroke="#9c4f58" stroke-width="3.6" stroke-linecap="round"/>' +
          '<path class="off-mouth-closed off-mouth-frown" d="M385 174 Q 400 161 415 174" fill="none" stroke="#9c4f58" stroke-width="3.5" stroke-linecap="round"/>' +
          '<path class="off-mouth-closed off-mouth-smirk" d="M385 172 Q 400 168 413 169 Q 418 168 420 164" fill="none" stroke="#9c4f58" stroke-width="3.4" stroke-linecap="round"/>' +
          '<path d="M392 178 Q 400 182 408 178" fill="none" stroke="#c98a8e" stroke-width="2.2" opacity=".5" stroke-linecap="round"/>' +
          '<g class="off-crease"><path d="M398 114 L 399 123 M402 114 L 401 123" fill="none" stroke="#8a583e" stroke-width="1.7" stroke-linecap="round"/></g>' +
          '<g class="off-smile-lines"><path d="M374 163 Q 371 158 373 154 M426 163 Q 429 158 427 154" fill="none" stroke="#9c6a58" stroke-width="1.7" stroke-linecap="round"/></g>' +
          '<g class="off-mouth-open">' +
            '<ellipse cx="400" cy="171" rx="11" ry="7.6" fill="#34151a" stroke="#9c4f58" stroke-width="1.8"/>' +
            '<ellipse cx="400" cy="175" rx="6" ry="2.6" fill="#7f3c42"/>' +
            '<path d="M391 168 Q 400 165 409 168" fill="none" stroke="#e9dcc5" stroke-width="1.9" opacity=".85"/>' +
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
    return '<g class="off-arm">' +
      '<path d="M312 244 C 286 254 264 270 254 288 C 248 298 254 307 266 308 L 326 308 C 330 300 330 292 326 287 C 308 286 300 268 310 250 Z" fill="' + sleeve + '"/>' +
      '<path d="M258 292 C 280 286 304 286 326 289" fill="none" stroke="#0e1722" stroke-width="1.6" opacity=".5"/>' +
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
