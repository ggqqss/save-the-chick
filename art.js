/* 救救小鸡 · 仿制可玩版 — 原创矢量角色与场景绘制 */
(function () {
  'use strict';
  const W = 1080, H = 1920;

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hexToRgb(hex) {
    const h = hex.replace('#', '');
    const v = h.length === 3 ? h.split('').map((x) => x + x).join('') : h;
    return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)];
  }
  function mix(hexA, hexB, t) {
    const a = hexToRgb(hexA), b = hexToRgb(hexB);
    return 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',') + ')';
  }
  function rgba(hex, a) {
    const c = hexToRgb(hex);
    return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  }
  function roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /* ============================================================
     原创角色：白鹅「小救星」与蓝鸽「看守」
     ============================================================ */
  function starPath(cx, cy, outer, inner) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? inner : outer;
      pts.push((cx + Math.cos(a) * r).toFixed(1) + ',' + (cy + Math.sin(a) * r).toFixed(1));
    }
    return 'M' + pts.join(' L') + ' Z';
  }

  function gooseSvg(id, opts) {
    const p = id || 'g';
    const look = (opts && opts.look) || '';
    return styleGooseSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 640" role="img" aria-label="一只白色长脖子小鸡">
  <defs>
    <linearGradient id="${p}-body" x1="0" y1="0" x2="0.75" y2="1">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".58" stop-color="#f7fbfc"/><stop offset="1" stop-color="#c8dce3"/>
    </linearGradient>
    <linearGradient id="${p}-beak" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffbe46"/><stop offset="1" stop-color="#ee7420"/>
    </linearGradient>
    <linearGradient id="${p}-bean" x1="0" y1="0" x2="0.8" y2="1">
      <stop offset="0" stop-color="#c5ef74"/><stop offset=".5" stop-color="#7bca48"/><stop offset="1" stop-color="#3e8e34"/>
    </linearGradient>
    <linearGradient id="${p}-rainbow" x1="0" y1="0" x2="1" y2="0.4">
      <stop offset="0" stop-color="#ff4b57"/><stop offset=".17" stop-color="#ff9d32"/><stop offset=".34" stop-color="#ffe34e"/>
      <stop offset=".51" stop-color="#58dd78"/><stop offset=".68" stop-color="#39d9e8"/><stop offset=".84" stop-color="#577cff"/><stop offset="1" stop-color="#cb62f5"/>
    </linearGradient>
  </defs>
  <ellipse cx="224" cy="555" rx="155" ry="21" fill="rgba(0,0,0,.34)"/>
  <!-- 橘色脚 -->
  <g transform="translate(0 -60)">
  <g fill="none" stroke="#ff8b2d" stroke-width="17" stroke-linecap="round" stroke-linejoin="round">
    <path d="M148 514 L143 574"/>
    <path d="M143 574 L101 581 M143 574 L139 596 M143 574 L186 582"/>
    <path d="M271 522 L283 573"/>
    <path d="M283 573 L242 580 M283 573 L286 598 M283 573 L321 580"/>
  </g>
  </g>
  <!-- 长脖子 -->
  <path d="M241 355 C234 286 256 219 275 157 C288 122 303 87 342 78 C384 69 416 100 414 143 C412 187 377 204 360 236 C337 278 346 327 356 367 Z"
        fill="url(#${p}-body)" stroke="#0e171e" stroke-width="16" stroke-linejoin="round"/>
  <!-- 身体 -->
  <g transform="translate(0 -60)">
  <path d="M90 411 C45 353 67 284 137 260 C211 234 306 253 344 325 C380 393 352 491 268 524 C204 549 134 513 98 466 C85 448 82 429 90 411 Z"
        fill="url(#${p}-body)" stroke="#0e171e" stroke-width="16" stroke-linejoin="round"/>
  <!-- 翅膀 -->
  <path d="M188 367 C222 326 297 316 333 358 C369 405 341 475 286 487 C242 496 210 462 195 423 C186 399 180 381 188 367 Z"
        fill="#f2f8fa" stroke="#0e171e" stroke-width="13" stroke-linejoin="round"/>
  <path d="M226 376 C251 351 297 355 314 383 M227 404 C255 386 296 390 317 417 M229 437 C253 424 283 426 301 444"
        fill="none" stroke="#c4d9e0" stroke-width="5" stroke-linecap="round"/>
  </g>
  <!-- 头和脖子合成一条轮廓：只画头的上半圈，不再用横线把脖子切成两截 -->
  <ellipse data-head="1" cx="349" cy="108" rx="57" ry="59" fill="url(#${p}-body)"/>
  <path d="M293.2 116 A 57 59 0 1 1 406 106" fill="none" stroke="#0e171e" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
  <!-- 小鸡的鸡冠和肉垂 -->
  <path d="M314 66 C309 43 327 32 338 47 C339 22 364 18 369 41 C380 20 405 29 398 54 C412 43 422 61 411 79 Z" fill="#e85d4a" stroke="#7d241b" stroke-width="8" stroke-linejoin="round"/>
  <path d="M379 137 C377 157 386 173 398 167 C405 159 402 145 396 137 Z" fill="#ea5d4a" stroke="#7d241b" stroke-width="6" stroke-linejoin="round"/>
  <!-- 眼睛 -->
  <ellipse cx="333" cy="87" rx="18" ry="20" fill="#fff" stroke="#0e171e" stroke-width="6"/>
  <ellipse cx="382" cy="91" rx="15" ry="18" fill="#fff" stroke="#0e171e" stroke-width="6"/>
  <circle cx="340" cy="91" r="8.5" fill="#10181d"/><circle cx="386" cy="94" r="7.5" fill="#10181d"/>
  <circle cx="337" cy="88" r="2.3" fill="#fff"/><circle cx="384" cy="91" r="2" fill="#fff"/>
  <!-- 嘴 -->
  <path d="M383 107 C415 94 446 103 445 119 C438 132 409 134 381 125 Z" fill="url(#${p}-beak)" stroke="#1c120c" stroke-width="11" stroke-linejoin="round"/>
  <path d="M388 121 C408 119 427 121 437 125 C420 145 394 142 383 128 Z" fill="#f18a28" stroke="#1c120c" stroke-width="9" stroke-linejoin="round"/>
  <!-- 头顶羽毛 -->
  <path d="M331 55 C329 37 341 28 351 23 M353 53 C360 36 374 28 386 30 M374 52 C383 40 399 37 407 47"
        fill="none" stroke="#0e171e" stroke-width="10" stroke-linecap="round"/>
  <!-- 腮红 -->
  <ellipse cx="306" cy="118" rx="12" ry="6" fill="#ffb1a1" opacity=".7"/>
</svg>`, p, look);
  }

  /* 收藏鸡的外观套装：换发型、换眼睛/表情，身体仍是同一只白色小鸡。 */
  function styleGooseSvg(svg, p, look) {
    if (!look) return svg;
    const eyeRe = /  <!-- 眼睛 -->\n[\s\S]*?  <!-- 嘴 -->/;
    const hairRe = /  <!-- 头顶羽毛 -->\n[\s\S]*?  <!-- 腮红 -->/;
    const eyeEnd = '\n  <!-- 嘴 -->';
    const hairEnd = '\n  <!-- 腮红 -->';
    let eyeBlock = null, hairBlock = null;

    if (look === 'handsome') {
      eyeBlock = `  <!-- 眼睛：帅气墨镜 -->
  <g stroke="#0b131a" stroke-linejoin="round">
    <rect x="306" y="75" width="50" height="29" rx="12" fill="#111d25" stroke-width="6"/>
    <rect x="364" y="78" width="44" height="28" rx="12" fill="#111d25" stroke-width="6"/>
    <path d="M355 84 Q360 79 365 85" fill="none" stroke-width="6"/>
    <path d="M314 82 L331 95 M373 85 L388 96" fill="none" stroke="#b9e0ee" stroke-width="4" stroke-linecap="round" opacity=".6"/>
  </g>` + eyeEnd;
      hairBlock = `  <!-- 帅气鸡：一头七彩长发 -->
  <g stroke="#171522" stroke-width="7" stroke-linejoin="round">
    <path d="M295 77 C281 107 276 145 287 181 C268 195 279 236 301 241 C292 218 307 196 311 169 C307 133 305 104 314 77 Z" fill="#ef4f5f"/>
    <path d="M304 58 C286 86 291 118 308 145 C292 153 295 187 312 199 C306 166 323 149 326 126 C319 105 322 84 335 68 Z" fill="#ff9d32"/>
    <path d="M304 63 C300 35 329 16 352 21 C381 13 418 33 423 64 C408 52 387 53 370 48 C347 61 323 70 304 63 Z" fill="url(#${p}-rainbow)"/>
    <path d="M344 45 C329 72 324 106 333 136 C315 149 319 185 338 200 C334 168 351 150 354 123 C347 98 355 72 369 55 Z" fill="#ffe34e"/>
    <path d="M366 45 C352 73 348 101 357 128 C341 145 348 173 362 188 C358 162 373 142 377 120 C370 96 378 67 391 53 Z" fill="#58dd78"/>
    <path d="M381 47 C376 75 389 106 383 135 C399 151 391 187 378 202 C377 173 358 158 362 128 C356 102 351 78 350 48 Z" fill="#39d9e8"/>
    <path d="M397 54 C416 83 412 114 391 141 C413 154 406 189 388 205 C395 174 373 151 374 124 C371 101 360 71 355 48 Z" fill="#577cff"/>
    <path d="M408 70 C430 104 422 143 403 162 C423 185 404 213 385 217 C404 185 398 158 386 137 C405 114 401 88 379 53 Z" fill="#cb62f5"/>
  </g>
  <path d="M314 54 C336 32 373 26 406 43" fill="none" stroke="rgba(255,255,255,.65)" stroke-width="5" stroke-linecap="round"/>
  <path d="M303 89 C295 120 297 147 302 170 M390 78 C410 111 412 142 400 165" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="4" stroke-linecap="round"/>` + hairEnd;
    } else if (look === 'golden') {
      eyeBlock = `  <!-- 眼睛：金光星星眼 -->
  <ellipse cx="333" cy="87" rx="18" ry="20" fill="#fffbe0" stroke="#3a2302" stroke-width="6"/>
  <ellipse cx="382" cy="91" rx="15" ry="18" fill="#fffbe0" stroke="#3a2302" stroke-width="6"/>
  <path d="${starPath(339, 91, 12.5, 5)}" fill="#f39a12"/>
  <path d="${starPath(385, 94, 10.5, 4.3)}" fill="#f39a12"/>
  <circle cx="335" cy="85" r="2.4" fill="#fff"/>` + eyeEnd;
      hairBlock = `  <!-- 头顶：黄金皇冠 -->
  <path d="M303 63 L302 19 L329 43 L350 4 L369 41 L402 17 L404 64 Z" fill="#ffd94b" stroke="#5b3304" stroke-width="9" stroke-linejoin="round"/>
  <path d="M306 62 Q352 51 402 62" fill="none" stroke="#80500b" stroke-width="7"/>
  <circle cx="350" cy="28" r="6.5" fill="#ff6b66" stroke="#77241a" stroke-width="3"/>
  <path d="M316 21 L313 48 M384 21 L389 49" fill="none" stroke="#fff2a2" stroke-width="4" opacity=".7"/>` + hairEnd;
    } else if (look === 'curly') {
      eyeBlock = `  <!-- 眼睛：眯眼笑 -->
  <path d="M313 94 Q330 75 350 94" fill="none" stroke="#0e171e" stroke-width="8" stroke-linecap="round"/>
  <path d="M367 97 Q383 80 399 97" fill="none" stroke="#0e171e" stroke-width="8" stroke-linecap="round"/>
  <path d="M314 113 Q324 120 335 114 M365 117 Q377 124 390 117" fill="none" stroke="#ff897d" stroke-width="4" stroke-linecap="round"/>` + eyeEnd;
      hairBlock = `  <!-- 头顶羽毛：小卷毛 -->
  <g fill="#57351e" stroke="#211208" stroke-width="8">
    <circle cx="311" cy="56" r="20"/><circle cx="335" cy="32" r="23"/>
    <circle cx="366" cy="30" r="23"/><circle cx="392" cy="52" r="20"/>
  </g>
  <path d="M304 54 Q316 43 328 49 M331 28 Q345 18 358 26 M360 26 Q374 17 386 27 M385 49 Q398 39 410 53" fill="none" stroke="#a17856" stroke-width="4" stroke-linecap="round" opacity=".75"/>` + hairEnd;
    } else if (look === 'nerd') {
      eyeBlock = `  <!-- 眼睛：学霸圆眼镜 -->
  <ellipse cx="333" cy="87" rx="18" ry="20" fill="#fff" stroke="#0e171e" stroke-width="6"/>
  <ellipse cx="382" cy="91" rx="15" ry="18" fill="#fff" stroke="#0e171e" stroke-width="6"/>
  <circle cx="340" cy="91" r="8.5" fill="#10181d"/><circle cx="386" cy="94" r="7.5" fill="#10181d"/>
  <circle cx="337" cy="88" r="2.3" fill="#fff"/><circle cx="384" cy="91" r="2" fill="#fff"/>
  <g fill="none" stroke="#172329" stroke-width="6">
    <circle cx="333" cy="88" r="28"/><circle cx="383" cy="92" r="25"/>
    <path d="M359 88 Q363 83 368 88 M305 88 L294 84 M407 92 L418 93"/>
  </g>` + eyeEnd;
      hairBlock = `  <!-- 头顶羽毛：中分小锅盖 -->
  <path d="M292 82 C290 42 322 19 359 22 C400 22 423 48 418 84 C398 67 373 61 346 64 C324 66 308 74 292 82 Z" fill="#302820" stroke="#16100c" stroke-width="8" stroke-linejoin="round"/>
  <path d="M296 79 Q352 54 414 80" fill="none" stroke="#6b5942" stroke-width="4" stroke-linecap="round" opacity=".8"/>
  <path d="M351 22 L354 60" fill="none" stroke="#1c1510" stroke-width="5"/>` + hairEnd;
    } else if (look === 'spiky') {
      eyeBlock = `  <!-- 眼睛：炸毛的瞪眼 -->
  <ellipse cx="333" cy="87" rx="18" ry="20" fill="#fff" stroke="#0e171e" stroke-width="6"/>
  <ellipse cx="382" cy="91" rx="15" ry="18" fill="#fff" stroke="#0e171e" stroke-width="6"/>
  <circle cx="340" cy="91" r="8.5" fill="#10181d"/><circle cx="386" cy="94" r="7.5" fill="#10181d"/>
  <circle cx="337" cy="88" r="2.3" fill="#fff"/><circle cx="384" cy="91" r="2" fill="#fff"/>
  <path d="M306 65 L349 79 M402 68 L365 81" fill="none" stroke="#0b1318" stroke-width="9" stroke-linecap="round"/>` + eyeEnd;
      hairBlock = `  <!-- 头顶羽毛：炸毛 -->
  <path d="M307 67 L291 20 L318 41 L325 6 L346 40 L365 11 L378 45 L405 22 L407 66 Z" fill="#251b17" stroke="#0d0808" stroke-width="8" stroke-linejoin="round"/>` + hairEnd;
    } else if (look === 'pompadour') {
      eyeBlock = `  <!-- 眼睛：眨眼挑眉 -->
  <ellipse cx="333" cy="87" rx="18" ry="20" fill="#fff" stroke="#0e171e" stroke-width="6"/>
  <circle cx="340" cy="91" r="8.5" fill="#10181d"/><circle cx="337" cy="88" r="2.3" fill="#fff"/>
  <path d="M364 97 Q382 81 399 95" fill="none" stroke="#0e171e" stroke-width="8" stroke-linecap="round"/>
  <path d="M306 64 L344 64 M363 68 Q383 60 405 69" fill="none" stroke="#111920" stroke-width="7" stroke-linecap="round"/>` + eyeEnd;
      hairBlock = `  <!-- 头顶羽毛：大背头 -->
  <path d="M292 80 C280 34 322 10 357 14 C389 7 423 32 423 68 C403 48 374 45 351 60 C331 73 313 82 292 80 Z" fill="#30211a" stroke="#130c09" stroke-width="9" stroke-linejoin="round"/>
  <path d="M306 51 C334 27 382 23 411 43" fill="none" stroke="#876752" stroke-width="5" stroke-linecap="round" opacity=".65"/>` + hairEnd;
    } else if (look === 'bun') {
      eyeBlock = `  <!-- 眼睛：星星眼 -->
  <ellipse cx="333" cy="87" rx="18" ry="20" fill="#fff" stroke="#0e171e" stroke-width="6"/>
  <ellipse cx="382" cy="91" rx="15" ry="18" fill="#fff" stroke="#0e171e" stroke-width="6"/>
  <path d="${starPath(339, 91, 12, 4.8)}" fill="#2b6fb3"/>
  <path d="${starPath(385, 94, 10, 4)}" fill="#2b6fb3"/>` + eyeEnd;
      hairBlock = `  <!-- 头顶羽毛：丸子头 -->
  <circle cx="350" cy="23" r="25" fill="#4a2c1b" stroke="#1b0e08" stroke-width="9"/>
  <path d="M302 79 C299 49 323 32 350 32 C383 31 408 55 409 79 C384 60 332 60 302 79 Z" fill="#4a2c1b" stroke="#1b0e08" stroke-width="8" stroke-linejoin="round"/>
  <path d="M328 25 Q350 15 373 25" fill="none" stroke="#a27a56" stroke-width="4" stroke-linecap="round" opacity=".75"/>` + hairEnd;
    } else if (look === 'sleepy') {
      eyeBlock = `  <!-- 眼睛：困困的闭眼 -->
  <path d="M313 90 Q332 102 350 91" fill="none" stroke="#0e171e" stroke-width="8" stroke-linecap="round"/>
  <path d="M368 95 Q384 104 400 94" fill="none" stroke="#0e171e" stroke-width="8" stroke-linecap="round"/>
  <path d="M413 37 H431 L413 58 H431 M413 66 H426 L413 82 H426" fill="none" stroke="#e1f3fa" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M314 112 Q323 118 333 113 M366 117 Q377 122 389 116" fill="none" stroke="#ff897d" stroke-width="4" stroke-linecap="round"/>` + eyeEnd;
      hairBlock = `  <!-- 头顶羽毛：睡乱的头发 -->
  <path d="M301 73 C292 49 303 34 314 27 L311 10 L329 33 C338 20 352 13 367 19 L373 2 L382 34 C397 22 414 36 419 56 L399 47 C373 45 351 55 332 67 Z" fill="#3d2b1b" stroke="#1b0e08" stroke-width="8" stroke-linejoin="round"/>` + hairEnd;
    } else if (look === 'mom') {
      eyeBlock = `  <!-- 眼睛：温柔的妈妈眼 -->
  <ellipse cx="333" cy="87" rx="18" ry="20" fill="#fff" stroke="#0e171e" stroke-width="6"/>
  <ellipse cx="382" cy="91" rx="15" ry="18" fill="#fff" stroke="#0e171e" stroke-width="6"/>
  <circle cx="339" cy="92" r="8.5" fill="#20120d"/><circle cx="385" cy="95" r="7.5" fill="#20120d"/>
  <circle cx="336" cy="88" r="2.5" fill="#fff"/><circle cx="383" cy="91" r="2.2" fill="#fff"/>
  <path d="M312 72 Q329 61 348 70 M366 76 Q383 66 401 76" fill="none" stroke="#5e3621" stroke-width="5" stroke-linecap="round"/>
  <path d="M310 107 Q321 116 335 108 M365 115 Q377 123 393 114" fill="none" stroke="#ff948a" stroke-width="4" stroke-linecap="round"/>` + eyeEnd;
    } else if (look === 'chef') {
      hairBlock = `  <!-- 头顶：大厨鸡的厨师帽 -->
  <path d="M296 82 C278 61 284 30 309 28 C316 10 349 10 360 29 C390 18 416 41 414 68 C397 77 378 72 358 76 C333 79 311 87 296 82 Z" fill="#fffaf0" stroke="#403326" stroke-width="8" stroke-linejoin="round"/>
  <path d="M309 68 Q357 43 405 67" fill="none" stroke="#cdbd9d" stroke-width="5" stroke-linecap="round"/>
  <path d="M311 45 Q316 28 334 27 M366 26 Q390 25 397 47" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>` + hairEnd;
    } else if (look === 'pirate') {
      eyeBlock = `  <!-- 眼睛：海盗的独眼眼罩 -->
  <ellipse cx="333" cy="87" rx="18" ry="20" fill="#fff" stroke="#0e171e" stroke-width="6"/>
  <circle cx="340" cy="91" r="8.5" fill="#10181d"/><circle cx="337" cy="88" r="2.3" fill="#fff"/>
  <path d="M355 76 L416 70" fill="none" stroke="#1a1314" stroke-width="6"/>
  <path d="M358 81 Q386 69 417 86 Q397 114 363 109 Q352 98 358 81 Z" fill="#20191b" stroke="#0e171e" stroke-width="5"/>
  <path d="M367 92 Q386 85 405 95" fill="none" stroke="#bd9858" stroke-width="3" opacity=".7"/>` + eyeEnd;
      hairBlock = `  <!-- 头顶：海盗的红头巾和羽毛 -->
  <path d="M289 80 C294 42 329 21 360 23 C402 20 426 46 423 80 C394 57 328 55 289 80 Z" fill="#9c2a36" stroke="#2e1115" stroke-width="8" stroke-linejoin="round"/>
  <path d="M290 80 L258 88 L276 69 Z" fill="#9c2a36" stroke="#2e1115" stroke-width="7" stroke-linejoin="round"/>
  <path d="M307 51 C335 38 372 36 402 47" fill="none" stroke="#e17d84" stroke-width="5" stroke-linecap="round"/>
  <path d="M404 33 Q428 21 438 41 Q421 38 406 51 Z" fill="#e4b650" stroke="#4a2c10" stroke-width="5" stroke-linejoin="round"/>` + hairEnd;
    } else if (look === 'clown') {
      hairBlock = `  <!-- 头顶：小丑鸡的七彩卷发 -->
  <g stroke="#291521" stroke-width="7">
    <circle cx="300" cy="61" r="24" fill="#ff4f57"/><circle cx="318" cy="32" r="25" fill="#ff9b32"/>
    <circle cx="352" cy="18" r="26" fill="#ffe34e"/><circle cx="382" cy="31" r="24" fill="#4fd4d2"/>
    <circle cx="407" cy="54" r="22" fill="#ad65e9"/>
  </g>
  <circle cx="350" cy="58" r="14" fill="#ff3c47" stroke="#7a1618" stroke-width="5"/>
  <path d="M306 48 Q320 31 338 36 M360 28 Q381 20 394 39 M397 47 Q410 41 419 56" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"/>` + hairEnd;
    } else if (look === 'wizard') {
      hairBlock = `  <!-- 头顶：魔法鸡的星星尖帽 -->
  <path d="M293 51 C321 47 359 22 395 3 C403 29 412 44 434 58 Z" fill="#603bc0" stroke="#2b1650" stroke-width="8" stroke-linejoin="round"/>
  <path d="M279 76 Q354 50 438 78 Q358 101 279 76 Z" fill="#744ad2" stroke="#2b1650" stroke-width="8" stroke-linejoin="round"/>
  <path d="${starPath(355, 39, 16, 6)}" fill="#ffe46a" stroke="#4a236c" stroke-width="4"/>
  <path d="M311 57 Q341 44 366 31" fill="none" stroke="#b797ff" stroke-width="5" stroke-linecap="round" opacity=".8"/>` + hairEnd;
    } else if (look === 'princess') {
      hairBlock = `  <!-- 头顶：公主鸡的金发和小皇冠 -->
  <path d="M294 80 C286 40 320 17 357 18 C400 16 430 41 424 82 C395 61 331 62 294 80 Z" fill="#e5b753" stroke="#6c4914" stroke-width="8" stroke-linejoin="round"/>
  <path d="M319 34 L328 10 L348 27 L370 3 L387 26 L406 9 L414 37 Z" fill="#ffe577" stroke="#6c4914" stroke-width="6" stroke-linejoin="round"/>
  <circle cx="370" cy="25" r="6" fill="#ff6b9e"/><circle cx="333" cy="24" r="4" fill="#6bd1ff"/><circle cx="398" cy="26" r="4" fill="#6bd1ff"/>
  <path d="M304 66 Q330 44 357 42" fill="none" stroke="#ffe6a1" stroke-width="5" stroke-linecap="round" opacity=".8"/>` + hairEnd;
    } else if (look === 'detective') {
      eyeBlock = `  <!-- 眼睛：侦探鸡的放大镜 -->
  <ellipse cx="333" cy="87" rx="18" ry="20" fill="#fff" stroke="#0e171e" stroke-width="6"/>
  <circle cx="340" cy="91" r="8.5" fill="#10181d"/><circle cx="337" cy="88" r="2.3" fill="#fff"/>
  <ellipse cx="383" cy="91" rx="15" ry="18" fill="#fff" stroke="#0e171e" stroke-width="6"/>
  <circle cx="386" cy="94" r="7.5" fill="#10181d"/><circle cx="384" cy="91" r="2" fill="#fff"/>
  <circle cx="383" cy="92" r="27" fill="none" stroke="#d5b55f" stroke-width="7"/>
  <path d="M404 114 L425 141" fill="none" stroke="#3d2a18" stroke-width="10" stroke-linecap="round"/>` + eyeEnd;
      hairBlock = `  <!-- 头顶：侦探鸡的猎鹿帽 -->
  <path d="M292 65 C304 29 353 16 391 29 C428 32 439 56 422 77 L389 68 L382 48 L329 49 L320 70 Z" fill="#7b5939" stroke="#2e1d11" stroke-width="8" stroke-linejoin="round"/>
  <path d="M283 78 Q354 56 431 78 L417 90 Q351 80 291 89 Z" fill="#5e412a" stroke="#2e1d11" stroke-width="7" stroke-linejoin="round"/>
  <path d="M321 44 L349 30 L349 68 M372 32 L397 48 L388 66" fill="none" stroke="#b89569" stroke-width="4" stroke-linecap="round"/>` + hairEnd;
    } else if (look === 'doctor') {
      hairBlock = `  <!-- 头顶：医生鸡的白色小帽 -->
  <path d="M299 80 C295 38 327 20 366 22 C402 20 425 45 421 80 C385 63 337 63 299 80 Z" fill="#f8faf0" stroke="#3d4440" stroke-width="8" stroke-linejoin="round"/>
  <path d="M350 29 L350 54 M337 41 L364 41" fill="none" stroke="#d84d45" stroke-width="11" stroke-linecap="round"/>` + hairEnd;
    } else if (look === 'gardener') {
      hairBlock = `  <!-- 头顶：园丁鸡的草帽和小花 -->
  <path d="M270 80 Q352 38 438 82 Q358 106 270 80 Z" fill="#e3c06a" stroke="#6a451c" stroke-width="8" stroke-linejoin="round"/>
  <path d="M317 73 C317 41 347 21 371 23 C405 23 425 48 417 75 Z" fill="#e3c06a" stroke="#6a451c" stroke-width="8" stroke-linejoin="round"/>
  <path d="M322 47 Q362 37 406 48 M326 61 Q365 51 411 61" fill="none" stroke="#a77c36" stroke-width="4" stroke-linecap="round"/>
  <path d="M390 49 L390 36 M390 49 L400 40 M390 49 L381 40" fill="none" stroke="#4f943e" stroke-width="6" stroke-linecap="round"/>
  <circle cx="390" cy="31" r="13" fill="#ffdc53" stroke="#7b521a" stroke-width="4"/>` + hairEnd;
    } else if (look === 'music') {
      hairBlock = `  <!-- 头顶：音乐鸡的大耳机 -->
  <path d="M288 83 C272 38 301 14 350 13 C401 12 428 39 431 86" fill="none" stroke="#2f405e" stroke-width="18" stroke-linecap="round"/>
  <rect x="273" y="63" width="37" height="58" rx="13" fill="#ff9a3c" stroke="#48240b" stroke-width="8"/>
  <rect x="407" y="68" width="37" height="58" rx="13" fill="#ff9a3c" stroke="#48240b" stroke-width="8"/>
  <path d="M282 77 L282 105 M417 82 L417 110" fill="none" stroke="#ffd77b" stroke-width="5" stroke-linecap="round"/>
  <path d="M267 135 L267 173 M267 141 L281 138 L281 166 M281 171 C281 180 265 182 267 171" fill="none" stroke="#ffe9a3" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>` + hairEnd;
    } else if (look === 'dad') {
      eyeBlock = `  <!-- 眼睛：老魔豆鸡的粗眉毛 -->
  <ellipse cx="333" cy="88" rx="17" ry="19" fill="#fff" stroke="#0e171e" stroke-width="6"/>
  <ellipse cx="382" cy="92" rx="15" ry="17" fill="#fff" stroke="#0e171e" stroke-width="6"/>
  <circle cx="339" cy="94" r="8.5" fill="#15110f"/><circle cx="385" cy="97" r="7.5" fill="#15110f"/>
  <circle cx="336" cy="90" r="2.5" fill="#fff"/><circle cx="383" cy="93" r="2.2" fill="#fff"/>
  <path d="M303 68 L349 80 M400 71 L365 82" fill="none" stroke="#0e171e" stroke-width="10" stroke-linecap="round"/>
  <path d="M313 111 Q325 119 337 112 M366 117 Q379 124 393 116" fill="none" stroke="#ff948a" stroke-width="4" stroke-linecap="round"/>` + eyeEnd;
      hairBlock = `  <!-- 头顶：老魔豆鸡的绿豆芽 -->
  <path d="M342 59 C335 35 320 19 294 20 C296 43 313 58 337 64 Z" fill="#86cf52" stroke="#214d1f" stroke-width="7" stroke-linejoin="round"/>
  <path d="M350 59 C355 32 372 18 396 21 C393 42 376 58 352 64 Z" fill="#a4df62" stroke="#214d1f" stroke-width="7" stroke-linejoin="round"/>
  <path d="M342 61 Q350 31 359 21" fill="none" stroke="#1f511d" stroke-width="6" stroke-linecap="round"/>` + hairEnd;
    }

    if (eyeBlock) svg = svg.replace(eyeRe, eyeBlock);
    if (hairBlock) svg = svg.replace(hairRe, hairBlock);
    if (look === 'golden') {
      svg = svg.split('#ffffff').join('#fff1a0')
        .split('#f7fbfc').join('#ffe351')
        .split('#c8dce3').join('#c99a22')
        .split('#f2f8fa').join('#ffe181')
        .split('#c4d9e0').join('#b27b14');
    }
    if (look === 'mom') {
      // 圆滚滚的宝宝肚子 + 爱心：一眼能看出是怀孕的妈妈鸡。
      svg = svg.replace('</svg>',
        '  <!-- 准妈妈的圆肚子 -->\n' +
        '  <ellipse cx="271" cy="398" rx="92" ry="100" fill="#ffe3c1" stroke="#0e171e" stroke-width="13"/>\n' +
        '  <ellipse cx="270" cy="399" rx="69" ry="77" fill="#fff1da" opacity=".9"/>\n' +
        '  <path d="M270 440 C247 421 230 400 244 384 C254 374 266 383 270 394 C273 382 287 374 300 385 C315 399 294 421 270 440 Z" fill="#ff8fa6" stroke="#ad3f58" stroke-width="4"/>\n' +
        '  <path d="M270 392 C259 371 246 360 250 346 C252 335 267 331 277 345 C283 336 297 334 304 346 C311 359 296 377 287 393 Z" fill="#ffb9b7" opacity=".7"/>\n' +
        '</svg>');
    }
    if (look === 'dad') {
      // 老魔豆鸡：鸡头是一颗绿豆，再配两撇小胡子。
      svg = svg.replace('data-head="1" cx="349" cy="108" rx="57" ry="59" fill="url(#' + p + '-body)"',
        'data-head="1" cx="349" cy="108" rx="57" ry="59" fill="url(#' + p + '-bean)"');
      svg = svg.replace('</svg>',
        '  <!-- 老魔豆鸡的小胡子 -->\n' +
        '  <path d="M378 126 Q394 137 409 125 Q421 135 437 123" fill="none" stroke="#4b3428" stroke-width="11" stroke-linecap="round"/>\n' +
        '  <path d="M386 144 Q399 153 414 143" fill="none" stroke="#3a261d" stroke-width="5" stroke-linecap="round"/>\n' +
        '  <g fill="#4b3428"><circle cx="301" cy="126" r="3"/><circle cx="294" cy="133" r="2.5"/><circle cx="307" cy="134" r="2.5"/></g>\n' +
        '  <path d="M314 36 Q329 26 342 33 M362 27 Q377 20 391 30" fill="none" stroke="#4b3428" stroke-width="4" stroke-linecap="round"/>\n' +
        '</svg>');
    }
    return svg;
  }

  function pigeonSvg(id) {
    const p = id || 'p';
    return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 460" role="img" aria-label="一只拿着小刀子的蓝鸽子">
  <defs>
    <linearGradient id="${p}-plum" x1="0" y1="0" x2="0.2" y2="1">
      <stop offset="0" stop-color="#5689b1"/><stop offset=".52" stop-color="#345c88"/><stop offset="1" stop-color="#243d62"/>
    </linearGradient>
    <linearGradient id="${p}-belly" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#86b4d1"/><stop offset="1" stop-color="#4f7da6"/>
    </linearGradient>
  </defs>
  <ellipse cx="208" cy="431" rx="145" ry="23" fill="rgba(0,0,0,.33)"/>
  <!-- 腿 -->
  <g fill="none" stroke="#ff8b2d" stroke-width="16" stroke-linecap="round">
    <path d="M170 382 L157 426"/><path d="M157 426 L127 431 M157 426 L158 445 M157 426 L187 433"/>
    <path d="M269 388 L270 426"/><path d="M270 426 L242 433 M270 426 L274 444 M270 426 L302 432"/>
  </g>
  <!-- 翅膀与小刀 -->
  <path d="M310 145 L396 58 L426 90 L345 185 Z" fill="#d8e1e4" stroke="#0d171e" stroke-width="12" stroke-linejoin="round"/>
  <path d="M385 70 L421 101" fill="none" stroke="#f6fdff" stroke-width="3" opacity=".7"/>
  <path d="M311 151 L332 179 L297 211 L272 182 Z" fill="#7c3d18" stroke="#0d171e" stroke-width="10" stroke-linejoin="round"/>
  <path d="M307 156 L321 173" fill="none" stroke="#ffbd54" stroke-width="5" stroke-linecap="round"/>
  <!-- 身体 -->
  <path d="M70 288 C69 227 122 190 203 189 C288 186 361 218 374 279 C388 344 327 408 225 413 C140 417 75 365 70 288 Z"
        fill="url(#${p}-plum)" stroke="#0c161e" stroke-width="16"/>
  <!-- 肚子 -->
  <ellipse cx="222" cy="326" rx="125" ry="83" fill="url(#${p}-belly)" opacity=".9"/>
  <!-- 胸色 -->
  <ellipse cx="212" cy="255" rx="60" ry="50" fill="#4e3c7a" opacity=".9"/>
  <!-- 翅膀 -->
  <path d="M70 261 C104 222 179 227 211 272 C226 294 208 320 178 326 C124 335 82 307 70 261 Z"
        fill="#284c78" stroke="#0c161e" stroke-width="13"/>
  <path d="M88 286 C113 276 142 285 156 303 M106 309 C127 302 151 310 164 323" fill="none" stroke="#638eb3" stroke-width="5" stroke-linecap="round"/>
  <!-- 头部 -->
  <circle cx="212" cy="139" r="91" fill="#2c4469" stroke="#0c161e" stroke-width="16"/>
  <path d="M142 112 C159 72 210 53 256 76 C222 65 170 77 142 112 Z" fill="#39577e" opacity=".8"/>
  <!-- 眼睛 -->
  <circle cx="177" cy="127" r="29" fill="#f6b82c" stroke="#0c161e" stroke-width="7"/>
  <circle cx="260" cy="125" r="28" fill="#f6b82c" stroke="#0c161e" stroke-width="7"/>
  <circle cx="180" cy="128" r="13" fill="#10171d"/><circle cx="259" cy="126" r="13" fill="#10171d"/>
  <circle cx="176" cy="123" r="4" fill="#fff"/><circle cx="255" cy="121" r="4" fill="#fff"/>
  <!-- 嘴 -->
  <path d="M193 152 C207 141 229 137 244 143 C232 160 214 166 196 162 Z" fill="#0c141a"/>
  <path d="M202 145 C212 142 224 142 232 147" fill="none" stroke="#bfced9" stroke-width="3" stroke-linecap="round" opacity=".65"/>
  <!-- 小脚阴影 -->
  <ellipse cx="196" cy="431" rx="103" ry="12" fill="rgba(0,0,0,.22)"/>
</svg>`;
  }

  /* ============================================================
     首页背景（预渲染）
     ============================================================ */
  function makeHomeBackground() {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'); const rnd = mulberry32(90210);
    // 天与地
    let gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, '#3d6571'); gr.addColorStop(0.36, '#2b4b55'); gr.addColorStop(0.58, '#1c3741'); gr.addColorStop(1, '#13252e');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    // 远处城市剪影
    g.fillStyle = 'rgba(20, 48, 58, .72)';
    const blocks = [[80,300,240,570],[330,225,210,640],[520,270,175,610],[682,180,250,710],[930,340,170,560]];
    for (const [x,y,w,h] of blocks) { roundRect(g,x,y,w,h,18); g.fill(); }
    g.fillStyle = 'rgba(87, 133, 142, .25)';
    for (let i=0;i<28;i++) { const x=106+((i*137)%860), y=330+((i*211)%480); g.fillRect(x,y,18+((i*13)%25),32+((i*7)%25)); }
    // 一道斜斜的远景光
    let gl = g.createLinearGradient(0,0,760,600);
    gl.addColorStop(0,'rgba(186,229,226,.22)'); gl.addColorStop(.65,'rgba(186,229,226,0)');
    g.fillStyle=gl; g.beginPath(); g.moveTo(0,0); g.lineTo(500,0); g.lineTo(900,700); g.lineTo(300,760); g.closePath(); g.fill();
    // 地面
    g.fillStyle = 'rgba(8, 19, 26, .42)'; g.fillRect(0, 867, W, H-867);
    g.fillStyle = 'rgba(5, 12, 17, .6)'; g.fillRect(0, 867, W, 16);
    g.fillStyle = 'rgba(205,235,231,.12)'; g.fillRect(0, 863, W, 5);
    // 地面的石板缝
    g.strokeStyle = 'rgba(120, 165, 170, .09)'; g.lineWidth = 3;
    for (let y=950; y<H; y+=114) { g.beginPath(); g.moveTo(0,y); g.lineTo(W,y); g.stroke(); }
    // 挂锁与锁链剪影
    g.strokeStyle = 'rgba(8, 19, 24, .55)'; g.lineWidth = 15; g.lineCap='round';
    g.beginPath(); g.moveTo(-30, 660); g.quadraticCurveTo(490, 760, 1110, 615); g.stroke();
    g.fillStyle = 'rgba(8, 19, 24, .55)';
    for (const [x,y,s] of [[254,706,1],[705,700,1.14],[936,642,.75]]) {
      g.save(); g.translate(x,y); g.scale(s,s); roundRect(g,-26,0,52,54,11); g.fill(); g.beginPath(); g.arc(0,-2,24,Math.PI,0); g.lineWidth=12; g.strokeStyle='rgba(8, 19, 24, .55)'; g.stroke(); g.restore();
    }
    // 薄雾
    gl = g.createLinearGradient(0, 590, 0, 910);
    gl.addColorStop(0,'rgba(150,205,208,0)'); gl.addColorStop(.65,'rgba(150,205,208,.13)'); gl.addColorStop(1,'rgba(150,205,208,0)');
    g.fillStyle=gl; g.fillRect(0,590,W,330);
    // 暗角
    const vg = g.createRadialGradient(540, 780, 260, 540, 900, 1260);
    vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(.62,'rgba(0,0,0,.08)'); vg.addColorStop(1,'rgba(0,0,0,.6)');
    g.fillStyle=vg; g.fillRect(0,0,W,H);
    // 细颗粒
    for (let i=0;i<1100;i++) { g.fillStyle='rgba(255,255,255,'+(0.01+rnd()*0.025)+')'; g.fillRect(rnd()*W, rnd()*H, 1+rnd()*3, 1+rnd()*3); }
    return c;
  }

  /* ============================================================
     闯关背景（每个主题预渲染一次）
     ============================================================ */
  const THEMES = [
    { top:'#2a4755', bot:'#101f29', wall:'#1d2d38', wallHi:'#304b59', line:'#08121a', shaftA:'#1a3745', shaftB:'#10222d',
      col:'#486270', colHi:'#627e89', rim:'#b3c1c4', rimHi:'#e1eceb', channelA:'#1a3743', channelB:'#0c1a23', beam:'rgba(180,228,242,.30)' },
    { top:'#1e2e3a', bot:'#101922', wall:'#223342', wallHi:'#3d5365', line:'#050b12', shaftA:'#304553', shaftB:'#1c2b38',
      col:'#3c4e5e', colHi:'#657382', rim:'#9ca7b3', rimHi:'#e4edf4', channelA:'#1a2e3b', channelB:'#0d1b25', beam:'rgba(195,225,245,.30)' },
    { top:'#4a3b2d', bot:'#1d1611', wall:'#30271e', wallHi:'#514235', line:'#150d08', shaftA:'#3a2e25', shaftB:'#1e1711',
      col:'#655343', colHi:'#88705b', rim:'#c9bda7', rimHi:'#f2e8d2', channelA:'#32271d', channelB:'#16100d', beam:'rgba(255,225,155,.25)' },
    { top:'#2d2b4d', bot:'#141122', wall:'#24213c', wallHi:'#3e3a63', line:'#0b0918', shaftA:'#262a4e', shaftB:'#12142b',
      col:'#54547c', colHi:'#7777a0', rim:'#b9b8d3', rimHi:'#eeeaff', channelA:'#222147', channelB:'#0f0e21', beam:'rgba(201,196,255,.25)' },
    { top:'#58251d', bot:'#200b0c', wall:'#3d1c19', wallHi:'#663029', line:'#170506', shaftA:'#421916', shaftB:'#260a0b',
      col:'#6d3229', colHi:'#964736', rim:'#dfb094', rimHi:'#ffe4c1', channelA:'#421815', channelB:'#160607', beam:'rgba(255,190,93,.34)' },
    { top:'#3d2a10', bot:'#130b04', wall:'#30210c', wallHi:'#604516', line:'#190f04', shaftA:'#412d11', shaftB:'#211407',
      col:'#6d5020', colHi:'#a27a34', rim:'#dfc079', rimHi:'#ffedac', channelA:'#3b290e', channelB:'#150d04', beam:'rgba(255,220,118,.30)' },
    { top:'#173e3a', bot:'#071a1a', wall:'#143632', wallHi:'#2d6158', line:'#051515', shaftA:'#285a50', shaftB:'#10312e',
      col:'#497166', colHi:'#7ca799', rim:'#bad8c9', rimHi:'#edfff4', channelA:'#1d433d', channelB:'#092021', beam:'rgba(207,255,236,.30)' },
    { top:'#452b28', bot:'#1a0e0d', wall:'#35221f', wallHi:'#603b34', line:'#180909', shaftA:'#402722', shaftB:'#1e100e',
      col:'#6a463c', colHi:'#966253', rim:'#d9b6a0', rimHi:'#ffe9d0', channelA:'#402620', channelB:'#190c0a', beam:'rgba(255,207,154,.27)' },
    { top:'#35212e', bot:'#130b16', wall:'#281a26', wallHi:'#4e3141', line:'#110810', shaftA:'#33202c', shaftB:'#180f19',
      col:'#513849', colHi:'#79596e', rim:'#c5ab89', rimHi:'#ffe7c3', channelA:'#32212b', channelB:'#150d17', beam:'rgba(255,220,160,.24)' },
  ];
  const THEME_BY_DIFF = { easy: 1, normal: 2, hard: 3, hell: 4, oil: 5, steam: 6, stew: 7, sauce: 8 };

  function drawBrickArea(g, x, y, w, h, theme, rnd, bw, bh, lw) {
    g.save();
    g.beginPath(); g.rect(x, y, w, h); g.clip();
    let row = 0;
    for (let by = y - (y % bh); by < y + h; by += bh, row++) {
      const offset = (row % 2) * (bw / 2);
      for (let bx = x - offset - bw; bx < x + w + bw; bx += bw) {
        const n = rnd();
        g.fillStyle = mix(theme.wall, theme.wallHi, 0.12 + n * 0.32);
        roundRect(g, bx + 3, by + 3, bw - 6, bh - 6, 7);
        g.fill();
        g.lineWidth = lw; g.strokeStyle = theme.line; g.stroke();
        g.lineWidth = Math.max(2, lw * 0.36); g.strokeStyle = 'rgba(255,255,255,.09)';
        g.beginPath(); g.moveTo(bx + 14, by + 10); g.lineTo(bx + bw - 16, by + 10); g.stroke();
      }
    }
    g.restore();
  }

  function drawColumn(g, cx, y0, y1, theme, rnd) {
    const cw = 106;
    let row = 0;
    for (let y = y0; y < y1; y += 92, row++) {
      const x = cx - cw / 2 + (row % 2 ? 5 : -5);
      const hh = 86;
      g.save();
      g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 11; g.shadowOffsetY = 7;
      g.fillStyle = mix(theme.col, theme.colHi, 0.12 + rnd() * 0.42);
      roundRect(g, x, y, cw, hh, 18); g.fill();
      g.shadowColor = 'transparent';
      g.lineWidth = 7; g.strokeStyle = theme.line; g.stroke();
      g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,.14)';
      g.beginPath(); g.moveTo(x + 18, y + 15); g.lineTo(x + cw - 18, y + 15); g.stroke();
      g.fillStyle = 'rgba(0,0,0,.16)';
      roundRect(g, x + 10, y + hh - 20, cw - 20, 9, 4); g.fill();
      // 裂纹小细节
      if (rnd() < 0.33) { g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; g.beginPath(); const px = x + 22 + rnd() * 44; g.moveTo(px, y + 25); g.lineTo(px + 13, y + 43); g.lineTo(px + 7, y + 60); g.stroke(); }
      g.restore();
    }
  }

  function drawWoodBlock(g, x, y, w, h) {
    g.save();
    g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 16; g.shadowOffsetY = 10;
    const gr = g.createLinearGradient(x, y, x + w, y + h);
    gr.addColorStop(0, '#d08a4c'); gr.addColorStop(0.5, '#b96b33'); gr.addColorStop(1, '#713814');
    g.fillStyle = gr; roundRect(g, x, y, w, h, 16); g.fill();
    g.shadowColor = 'transparent';
    g.lineWidth = 8; g.strokeStyle = '#1b110a'; g.stroke();
    g.save(); roundRect(g, x, y, w, h, 16); g.clip();
    g.strokeStyle = 'rgba(74,35,10,.45)'; g.lineWidth = 4; g.lineCap = 'round';
    for (let i=0; i<8; i++) { const yy = y + 16 + i * (h - 26) / 8; g.beginPath(); g.moveTo(x + 10, yy); g.bezierCurveTo(x + w*0.3, yy-7, x + w*0.65, yy+8, x + w - 12, yy-1); g.stroke(); }
    g.fillStyle = 'rgba(255,202,136,.25)';
    g.fillRect(x+8, y+7, w-18, 8);
    g.restore(); g.restore();
  }

  function drawFlower(g, x, y, r, petal, heart) {
    g.save(); g.translate(x, y);
    for (let i = 0; i < 6; i++) {
      g.rotate(Math.PI / 3);
      g.fillStyle = petal; g.beginPath(); g.ellipse(0, -r * .68, r * .41, r * .56, 0, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = heart; g.beginPath(); g.arc(0, 0, r * .34, 0, Math.PI * 2); g.fill();
    g.restore();
  }

  function decorateGameTheme(g, diff, rnd) {
    g.save();
    if (diff === 'easy') {
      // 阳光花园：两旁的墙和柱子缠着花朵和叶子
      const spots = [[76, 330, 33], [1004, 420, 39], [78, 760, 28], [1001, 820, 32], [116, 1120, 34], [964, 1100, 34], [55, 1540, 40], [1021, 1600, 37]];
      for (const [x, y, r] of spots) {
        g.strokeStyle = 'rgba(78,153,92,.82)'; g.lineWidth = 10; g.lineCap = 'round';
        g.beginPath(); g.moveTo(x, y + 70); g.bezierCurveTo(x - 28, y + 25, x + 27, y + 10, x, y - 5); g.stroke();
        g.fillStyle = 'rgba(101,181,98,.8)'; g.beginPath(); g.ellipse(x + 25, y + 44, 22, 10, .8, 0, Math.PI * 2); g.fill();
        g.fillStyle = 'rgba(101,181,98,.65)'; g.beginPath(); g.ellipse(x - 24, y + 34, 20, 9, -.9, 0, Math.PI * 2); g.fill();
        drawFlower(g, x, y, r, ['#ffd96b', '#ff9caf', '#fff5cb'][Math.floor(rnd() * 3)], '#bd7320');
      }
      // 暖阳
      const sun = g.createRadialGradient(540, 152, 8, 540, 152, 210);
      sun.addColorStop(0, 'rgba(255,248,190,.5)'); sun.addColorStop(1, 'rgba(255,248,190,0)');
      g.fillStyle = sun; g.fillRect(300, 0, 480, 400);
    } else if (diff === 'normal') {
      // 暖灯厨房：顶上的小暖灯和挂着的汤勺
      for (const lx of [130, 950]) {
        g.strokeStyle = '#22130c'; g.lineWidth = 7; g.beginPath(); g.moveTo(lx, 0); g.lineTo(lx, 260); g.stroke();
        const gl = g.createRadialGradient(lx, 320, 8, lx, 320, 170);
        gl.addColorStop(0, 'rgba(255,218,123,.55)'); gl.addColorStop(1, 'rgba(255,218,123,0)');
        g.fillStyle = gl; g.beginPath(); g.arc(lx, 320, 170, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#ffd771'; g.strokeStyle = '#3c2412'; g.lineWidth = 8;
        g.beginPath(); g.moveTo(lx - 55, 270); g.lineTo(lx + 55, 270); g.lineTo(lx + 34, 328); g.lineTo(lx - 34, 328); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#fff2b0'; g.beginPath(); g.ellipse(lx - 18, 287, 16, 9, -.4, 0, Math.PI * 2); g.fill();
      }
      // 一点暖暖的厨房油烟光
      g.fillStyle = 'rgba(255,192,103,.09)';
      g.beginPath(); g.ellipse(540, 990, 310, 170, 0, 0, Math.PI * 2); g.fill();
    } else if (diff === 'hard') {
      // 月夜阁楼：月亮、星星和角落的蛛网
      const moon = g.createRadialGradient(130, 180, 5, 130, 180, 150);
      moon.addColorStop(0, 'rgba(229,220,255,.4)'); moon.addColorStop(1, 'rgba(229,220,255,0)');
      g.fillStyle = moon; g.fillRect(0, 20, 290, 350);
      g.fillStyle = '#d7cff5'; g.beginPath(); g.arc(130, 180, 51, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#2c2947'; g.beginPath(); g.arc(149, 163, 48, 0, Math.PI * 2); g.fill();
      for (let i = 0; i < 66; i++) {
        const x = 20 + rnd() * 1040, y = 20 + rnd() * 1780, r = 1.5 + rnd() * 3.4;
        g.fillStyle = 'rgba(223,218,255,' + (0.24 + rnd() * 0.58) + ')'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
      }
      g.strokeStyle = 'rgba(218,214,244,.25)'; g.lineWidth = 2.5;
      for (const sx of [0, 1080]) {
        g.save(); g.translate(sx, 0); if (sx) g.scale(-1, 1);
        for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(24 + k * 31, 188); g.stroke(); g.beginPath(); g.moveTo(0, 0); g.lineTo(188, 24 + k * 31); g.stroke(); }
        g.restore();
      }
    } else if (diff === 'hell') {
      // 火焰烤炉：炉火的光、热浪和裂纹
      for (const gx of [70, 1010]) {
        const gl = g.createRadialGradient(gx, 1600, 20, gx, 1600, 390);
        gl.addColorStop(0, 'rgba(255,122,49,.48)'); gl.addColorStop(.55, 'rgba(255,102,38,.13)'); gl.addColorStop(1, 'rgba(255,102,38,0)');
        g.fillStyle = gl; g.fillRect(gx - 390, 1180, 780, 740);
      }
      g.strokeStyle = 'rgba(255,165,70,.65)'; g.lineWidth = 8; g.lineCap = 'round'; g.lineJoin = 'round';
      for (let i = 0; i < 8; i++) {
        let x = 24 + rnd() * 180, y = 380 + rnd() * 1300;
        g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (rnd() - .5) * 84; y += 26 + rnd() * 42; g.lineTo(x, y); } g.stroke();
      }
    } else if (diff === 'oil') {
      // 翻滚油锅：左右金黄油锅和油泡
      for (const side of [0, 1]) {
        g.save(); if (side) { g.translate(1080, 0); g.scale(-1, 1); }
        const glow = g.createRadialGradient(100, 1450, 20, 100, 1450, 330);
        glow.addColorStop(0, 'rgba(255,214,78,.44)'); glow.addColorStop(1, 'rgba(255,214,78,0)');
        g.fillStyle = glow; g.fillRect(-260, 1100, 620, 780);
        g.save(); g.translate(92, 1450); g.rotate(-.14);
        g.fillStyle = '#160f09'; g.strokeStyle = '#e0ae46'; g.lineWidth = 10;
        g.beginPath(); g.ellipse(0, 0, 152, 67, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = '#8d5d1a'; g.beginPath(); g.ellipse(0, -4, 126, 45, 0, 0, Math.PI * 2); g.fill();
        for (const [bx, by, br] of [[-68, -10, 16], [-25, -25, 10], [35, -17, 19], [68, 5, 8], [-10, 10, 7]]) {
          g.fillStyle = 'rgba(255,205,90,.55)'; g.strokeStyle = 'rgba(255,241,177,.8)'; g.lineWidth = 4;
          g.beginPath(); g.arc(bx, by, br, 0, Math.PI * 2); g.fill(); g.stroke();
        }
        g.restore();
        g.strokeStyle = 'rgba(250,196,77,.72)'; g.lineWidth = 7; g.lineCap = 'round';
        for (const [bx, by, br] of [[61, 605, 19], [107, 520, 11], [1006, 790, 18], [963, 880, 9]]) {
          g.beginPath(); g.arc(side ? 1080 - bx : bx, by, br, 0, Math.PI * 2); g.stroke();
        }
        g.restore();
      }
    } else if (diff === 'steam') {
      // 云雾蒸笼：竹蒸笼、白雾和竹气压
      for (const side of [0, 1]) {
        g.save(); if (side) { g.translate(1080, 0); g.scale(-1, 1); }
        g.translate(88, 642);
        for (let i = 2; i >= 0; i--) {
          g.fillStyle = '#b69859'; g.strokeStyle = '#3d2b18'; g.lineWidth = 7;
          g.beginPath(); g.ellipse(0, i * 28, 92, 26, 0, 0, Math.PI * 2); g.fill(); g.stroke();
          g.strokeStyle = '#e3ce91'; g.lineWidth = 3;
          g.beginPath(); g.ellipse(0, i * 28 - 4, 81, 17, 0, 0, Math.PI * 2); g.stroke();
        }
        g.strokeStyle = 'rgba(226,255,247,.42)'; g.lineWidth = 13; g.lineCap = 'round';
        g.beginPath(); g.moveTo(-26, -35); g.bezierCurveTo(-65, -110, 20, -125, -8, -220); g.stroke();
        g.beginPath(); g.moveTo(35, -42); g.bezierCurveTo(9, -109, 68, -152, 25, -245); g.stroke();
        g.restore();
        g.strokeStyle = 'rgba(214,255,245,.22)'; g.lineWidth = 22; g.lineCap = 'round';
        g.beginPath(); g.moveTo(side ? 1060 : 20, 1010); g.bezierCurveTo(side ? 800 : 280, 905, side ? 830 : 250, 1120, side ? 1070 : 10, 1140); g.stroke();
      }
    } else if (diff === 'stew') {
      // 咕噜砂锅：棕色砂锅盖、汤气和咕噜气泡
      for (const side of [0, 1]) {
        g.save(); if (side) { g.translate(1080, 0); g.scale(-1, 1); }
        const glow = g.createRadialGradient(96, 1430, 24, 96, 1430, 320);
        glow.addColorStop(0, 'rgba(255,145,79,.36)'); glow.addColorStop(1, 'rgba(255,145,79,0)');
        g.fillStyle = glow; g.fillRect(-260, 1120, 600, 760);
        g.translate(92, 1438); g.rotate(.08);
        g.fillStyle = '#8b4f36'; g.strokeStyle = '#e5b48a'; g.lineWidth = 9;
        roundRect(g, -136, -54, 272, 132, 43); g.fill(); g.stroke();
        g.beginPath(); g.ellipse(0, -62, 128, 31, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = '#b16b45'; g.beginPath(); g.ellipse(0, -66, 107, 19, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#76412f'; g.strokeStyle = '#e5b48a'; g.lineWidth = 8;
        g.beginPath(); g.ellipse(0, -91, 23, 16, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.strokeStyle = 'rgba(255,212,157,.7)'; g.lineWidth = 5; g.lineCap = 'round';
        g.beginPath(); g.moveTo(-28, -120); g.bezierCurveTo(-58, -165, 15, -189, -9, -238); g.stroke();
        g.beginPath(); g.moveTo(28, -121); g.bezierCurveTo(9, -168, 62, -192, 34, -252); g.stroke();
        for (const [bx, by, br] of [[-70, 20, 11], [57, -6, 8], [86, 37, 6]]) {
          g.fillStyle = 'rgba(255,190,120,.48)'; g.strokeStyle = 'rgba(255,232,199,.72)'; g.lineWidth = 3;
          g.beginPath(); g.arc(bx, by, br, 0, Math.PI * 2); g.fill(); g.stroke();
        }
        g.restore();
      }
    } else if (diff === 'sauce') {
      // 老灶卤锅：八角、桂皮和深色卤汁锅
      for (const side of [0, 1]) {
        g.save(); if (side) { g.translate(1080, 0); g.scale(-1, 1); }
        g.save(); g.translate(84, 470); g.rotate(-.25);
        g.fillStyle = '#8e4d31'; g.strokeStyle = '#33190f'; g.lineWidth = 9;
        g.beginPath(); g.fill(new Path2D(starPath(0, 0, 56, 24))); g.stroke(new Path2D(starPath(0, 0, 56, 24)));
        g.fillStyle = '#d39d55'; g.beginPath(); g.arc(0, 0, 11, 0, Math.PI * 2); g.fill();
        g.restore();
        g.strokeStyle = 'rgba(199,146,89,.72)'; g.lineWidth = 10; g.lineCap = 'round';
        g.beginPath(); g.moveTo(27, 280); g.quadraticCurveTo(65, 430, 42, 610); g.stroke();
        g.beginPath(); g.moveTo(46, 294); g.quadraticCurveTo(87, 418, 58, 560); g.stroke();
        g.fillStyle = '#a15f3b'; g.strokeStyle = '#31170f'; g.lineWidth = 8;
        roundRect(g, 53, 330, 39, 78, 12); g.fill(); g.stroke();
        const glow = g.createRadialGradient(96, 1450, 22, 96, 1450, 320);
        glow.addColorStop(0, 'rgba(222,116,61,.24)'); glow.addColorStop(1, 'rgba(222,116,61,0)');
        g.fillStyle = glow; g.fillRect(-240, 1120, 600, 760);
        g.translate(90, 1450);
        g.fillStyle = '#3a1e19'; g.strokeStyle = '#d49a54'; g.lineWidth = 9;
        g.beginPath(); g.ellipse(0, 0, 156, 70, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = '#58302a'; g.beginPath(); g.ellipse(0, -6, 130, 49, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#d49a54'; g.lineWidth = 7;
        g.beginPath(); g.arc(0, -4, 163, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
        for (const [bx, by, br] of [[-56, -15, 14], [8, -27, 10], [47, 9, 16]]) {
          g.fillStyle = 'rgba(128,66,42,.75)'; g.strokeStyle = 'rgba(236,178,100,.68)'; g.lineWidth = 3;
          g.beginPath(); g.arc(bx, by, br, 0, Math.PI * 2); g.fill(); g.stroke();
        }
        g.restore();
      }
    }
    g.restore();
  }

  const gameBgCache = {};
  function makeGameBackground(diffOrLevel) {
    const isDiff = typeof diffOrLevel === 'string' && THEME_BY_DIFF[diffOrLevel] !== undefined;
    const themeIndex = isDiff ? THEME_BY_DIFF[diffOrLevel] : ((Math.max(1, Number(diffOrLevel) || 1) - 1) % 4);
    const cacheKey = isDiff ? diffOrLevel : String(themeIndex);
    if (gameBgCache[cacheKey]) return gameBgCache[cacheKey];
    const th = THEMES[themeIndex];
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'); const rnd = mulberry32(4231 + themeIndex * 89);
    let gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, th.top); gr.addColorStop(1, th.bot); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    // 外圈砖墙
    drawBrickArea(g, 0, 0, W, H, th, rnd, 128, 62, 5);
    // 中央井道
    gr = g.createLinearGradient(0, 0, 0, 1280);
    gr.addColorStop(0, th.shaftA); gr.addColorStop(1, th.shaftB);
    g.fillStyle = gr; roundRect(g, 275, -24, 530, 1250, 36); g.fill();
    g.lineWidth = 10; g.strokeStyle = th.line; g.stroke();
    // 井道内隐约的砖线
    g.save(); roundRect(g, 275, -24, 530, 1250, 36); g.clip();
    g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 4;
    for (let y=70; y<1200; y+=86) { g.beginPath(); g.moveTo(275, y); g.lineTo(805,y); g.stroke(); const off = (Math.round(y/86)%2)?36:0; for (let x=320+off;x<800;x+=95) { g.beginPath(); g.moveTo(x,y); g.lineTo(x,y+86); g.stroke(); } }
    g.restore();
    // 两侧石柱
    drawColumn(g, 306, 10, 1120, th, rnd);
    drawColumn(g, 774, 10, 1120, th, rnd);
    // 顶部打光
    g.save();
    const bg = g.createLinearGradient(0, 0, 0, 990);
    bg.addColorStop(0, th.beam); bg.addColorStop(0.62, 'rgba(0,0,0,0)'); bg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = bg;
    g.beginPath(); g.moveTo(395, 0); g.lineTo(685, 0); g.lineTo(780, 1030); g.lineTo(300, 1030); g.closePath(); g.fill();
    g.globalCompositeOperation = 'lighter';
    const halo = g.createRadialGradient(540, 110, 20, 540, 230, 430);
    halo.addColorStop(0, 'rgba(210,240,255,.27)'); halo.addColorStop(1, 'rgba(210,240,255,0)');
    g.fillStyle = halo; g.fillRect(180, 0, 720, 720);
    g.restore();
    // 漏斗斜墙（左右各一）
    for (const side of [0, 1]) {
      g.save();
      if (side) { g.translate(W, 0); g.scale(-1, 1); }
      // 填充墙
      g.beginPath(); g.moveTo(-30, 988); g.lineTo(470, 1328); g.lineTo(470, 1950); g.lineTo(-30, 1950); g.closePath();
      g.fillStyle = th.wall; g.fill();
      g.save(); g.clip(); drawBrickArea(g, 0, 960, 500, 1000, th, rnd, 130, 60, 5); g.restore();
      g.beginPath(); g.moveTo(-30, 988); g.lineTo(470, 1328); g.lineTo(470, 1950); g.lineTo(-30, 1950);
      g.lineWidth = 10; g.strokeStyle = th.line; g.stroke();
      // 石质斜檐（先粗描边再填色）
      g.lineCap = 'butt'; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(-20, 984); g.lineTo(478, 1330);
      g.lineWidth = 64; g.strokeStyle = th.line; g.stroke();
      g.lineWidth = 46; g.strokeStyle = th.rim; g.stroke();
      g.beginPath(); g.moveTo(-20, 977); g.lineTo(478, 1323);
      g.lineWidth = 11; g.strokeStyle = th.rimHi; g.globalAlpha = .82; g.stroke(); g.globalAlpha = 1;
      // 边缘高光水滴/缺口
      g.fillStyle = 'rgba(255,255,255,.15)';
      g.beginPath(); g.ellipse(260, 1158, 74, 10, Math.atan2(350, 500), 0, 6.283); g.fill();
      g.restore();
    }
    // 中央竖槽
    gr = g.createLinearGradient(0, 1300, 0, 1920);
    gr.addColorStop(0, th.channelA); gr.addColorStop(1, th.channelB);
    g.fillStyle = gr; g.fillRect(471, 1310, 138, 620);
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(471, 1310, 18, 620); g.fillRect(591, 1310, 18, 620);
    g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(505, 1310, 38, 620);
    g.strokeStyle = th.line; g.lineWidth = 10;
    g.beginPath(); g.moveTo(471, 1312); g.lineTo(471, 1920); g.moveTo(609, 1312); g.lineTo(609, 1920); g.stroke();
    // 槽口处的横向暗线
    g.fillStyle = 'rgba(0,0,0,.17)'; g.fillRect(489, 1389, 102, 4); g.fillRect(489, 1493, 102, 4); g.fillRect(489, 1597, 102, 4);
    // 底部木塞
    drawWoodBlock(g, 468, 1662, 144, 158);
    drawWoodBlock(g, 474, 1805, 132, 132);
    // 底部一抹水光
    gr = g.createLinearGradient(0, 1878, 0, 1920);
    gr.addColorStop(0, 'rgba(10,55,62,0)'); gr.addColorStop(1, 'rgba(26,120,130,.52)');
    g.fillStyle = gr; g.fillRect(0, 1878, W, 42);
    // 按关卡轮换的旧版四主题装饰（花园/厨房/阁楼/烤炉）
    if (isDiff) decorateGameTheme(g, diffOrLevel, rnd);
    // 暗角
    let vg = g.createRadialGradient(540, 760, 300, 540, 760, 1240);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(.68, 'rgba(0,0,0,.1)'); vg.addColorStop(1, 'rgba(0,0,0,.58)');
    g.fillStyle = vg; g.fillRect(0,0,W,H);
    // 颗粒
    for (let i=0; i<850; i++) { g.fillStyle='rgba(255,255,255,'+(0.01+rnd()*0.02)+')'; g.fillRect(rnd()*W, rnd()*H, 1+rnd()*2, 1+rnd()*2); }
    gameBgCache[cacheKey] = c;
    return c;
  }

  // 原型验证用：把蓝鸽囚在看板后面，用简单几何画一些羽毛轮廓（不依赖图片加载）。
  function drawJailedPigeon(g, cx, cy, size) {
    g.save(); g.translate(cx, cy); g.scale(size, size); g.globalAlpha = 0.96;
    // 脚
    g.strokeStyle = '#ff8b2d'; g.lineWidth = 13; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-35, 126); g.lineTo(-44, 172); g.moveTo(-44, 172); g.lineTo(-70, 176); g.moveTo(-44,172); g.lineTo(-42,189); g.moveTo(-44,172); g.lineTo(-14,178);
    g.moveTo(50,126); g.lineTo(59,170); g.moveTo(59,170); g.lineTo(33,177); g.moveTo(59,170); g.lineTo(62,188); g.moveTo(59,170); g.lineTo(86,176); g.stroke();
    // 身体
    let gr=g.createLinearGradient(-120,-90,90,160); gr.addColorStop(0,'#5b8eb7'); gr.addColorStop(.55,'#335b87'); gr.addColorStop(1,'#263f62');
    g.fillStyle=gr; g.strokeStyle='#0c161e'; g.lineWidth=15;
    g.beginPath(); g.ellipse(0, 42, 146, 132, 0, 0, 6.283); g.fill(); g.stroke();
    g.fillStyle='#80accb'; g.beginPath(); g.ellipse(12, 92, 100, 60, 0, 0, 6.283); g.fill();
    // 头
    g.fillStyle='#31496e'; g.beginPath(); g.arc(5, -78, 88, 0, 6.283); g.fill(); g.stroke();
    // 眼
    g.fillStyle='#f3b62c'; g.lineWidth=7; g.beginPath(); g.arc(-30,-102,27,0,6.283); g.fill(); g.stroke(); g.beginPath(); g.arc(52,-100,26,0,6.283); g.fill(); g.stroke();
    g.fillStyle='#0e171d'; g.beginPath(); g.arc(-28,-101,12,0,6.283); g.fill(); g.beginPath(); g.arc(50,-99,12,0,6.283); g.fill();
    g.fillStyle='#fff'; g.beginPath(); g.arc(-31,-105,3.5,0,6.283); g.fill(); g.beginPath(); g.arc(47,-103,3.5,0,6.283); g.fill();
    // 喙
    g.fillStyle='#0c141a'; g.beginPath(); g.moveTo(-15,-80); g.lineTo(2,-57); g.lineTo(21,-80); g.closePath(); g.fill();
    g.restore();
  }

  // 卡通小鸡（不依赖图片加载，直接画在 Canvas 背景上）
  function drawCuteDuck(g, cx, cy, s, opts) {
    opts = opts || {};
    const scared = !!opts.scared;
    g.save(); g.translate(cx, cy); g.scale(s, s);
    g.lineJoin = 'round'; g.lineCap = 'round';
    g.fillStyle = 'rgba(0,0,0,.25)';
    g.beginPath(); g.ellipse(0, 142, 142, 22, 0, 0, Math.PI * 2); g.fill();
    // 橘色小脚
    g.strokeStyle = '#ff8b2d'; g.lineWidth = 15; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-53, 122); g.lineTo(-63, 163); g.moveTo(-63, 163); g.lineTo(-96, 169); g.moveTo(-63, 163); g.lineTo(-61, 183); g.moveTo(-63, 163); g.lineTo(-32, 167); g.stroke();
    g.beginPath(); g.moveTo(53, 122); g.lineTo(64, 163); g.moveTo(64, 163); g.lineTo(95, 168); g.moveTo(64, 163); g.lineTo(63, 183); g.moveTo(64, 163); g.lineTo(33, 166); g.stroke();
    // 圆滚滚的身体
    let bg = g.createLinearGradient(0, -70, 0, 142);
    bg.addColorStop(0, '#fffaf0'); bg.addColorStop(.55, '#ffe9b8'); bg.addColorStop(1, '#e9aa4c');
    g.fillStyle = bg; g.strokeStyle = '#21130c'; g.lineWidth = 14;
    g.beginPath(); g.ellipse(0, 32, 126, 108, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#fff2c9'; g.beginPath(); g.ellipse(12, 75, 70, 58, -.12, 0, Math.PI * 2); g.fill();
    // 小翅膀
    g.fillStyle = '#ffe6a3'; g.strokeStyle = '#21130c'; g.lineWidth = 9;
    g.beginPath(); g.ellipse(-86, 47, 51, 67, .42, 0, Math.PI * 2); g.fill(); g.stroke();
    g.strokeStyle = '#cb8b30'; g.lineWidth = 5;
    g.beginPath(); g.arc(-83, 40, 27, .1, 2.1); g.stroke();
    // 头
    let hd = g.createLinearGradient(0, -136, 0, 6);
    hd.addColorStop(0, '#fffdf1'); hd.addColorStop(1, '#ffe7b0');
    g.fillStyle = hd; g.strokeStyle = '#21130c'; g.lineWidth = 14;
    g.beginPath(); g.ellipse(0, -64, 79, 71, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    // 头顶小呆毛
    g.strokeStyle = '#21130c'; g.lineWidth = 9; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-15, -132); g.quadraticCurveTo(-27, -162, -51, -151); g.moveTo(4, -134); g.quadraticCurveTo(2, -171, 23, -167); g.stroke();
    // 眼睛
    if (scared) {
      g.fillStyle = '#fff'; g.strokeStyle = '#171412'; g.lineWidth = 6;
      g.beginPath(); g.ellipse(-30, -70, 24, 27, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(31, -70, 23, 26, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = '#151719'; g.beginPath(); g.arc(-29, -66, 6, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(32, -66, 6, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#171412'; g.lineWidth = 6; g.beginPath(); g.moveTo(-56, -100); g.lineTo(-18, -92); g.moveTo(54, -98); g.lineTo(19, -92); g.stroke();
      g.fillStyle = '#8bd4ff'; g.beginPath(); g.ellipse(67, -105, 9, 15, .45, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#f58a2c'; g.strokeStyle = '#1c120c'; g.lineWidth = 8;
      g.beginPath(); g.ellipse(0, -21, 19, 24, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = '#bf4a28'; g.beginPath(); g.ellipse(0, -10, 10, 10, 0, 0, Math.PI * 2); g.fill();
    } else {
      g.fillStyle = '#fff'; g.strokeStyle = '#171412'; g.lineWidth = 5.5;
      g.beginPath(); g.ellipse(-29, -72, 18, 21, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(30, -72, 17, 20, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = '#171412'; g.beginPath(); g.arc(-26, -70, 8, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(31, -70, 7.5, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(-29, -74, 2.5, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(28, -74, 2.2, 0, Math.PI * 2); g.fill();
    }
    // 嘴
    g.fillStyle = '#ffb33f'; g.strokeStyle = '#1c120c'; g.lineWidth = 8;
    g.beginPath(); g.moveTo(-28, -41); g.quadraticCurveTo(0, -50, 29, -40); g.quadraticCurveTo(22, -21, 0, -20); g.quadraticCurveTo(-20, -23, -28, -41); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ee8125'; g.strokeStyle = '#1c120c'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(-17, -24); g.quadraticCurveTo(2, -15, 20, -25); g.quadraticCurveTo(4, -4, -17, -24); g.fill(); g.stroke();
    // 腮红
    g.fillStyle = 'rgba(255,130,118,.55)'; g.beginPath(); g.ellipse(-55, -40, 13, 7, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(55, -40, 12, 6.5, 0, 0, Math.PI * 2); g.fill();
    if (opts.chef) {
      // 暖灯厨房：白厨师帽
      g.fillStyle = '#fffdf5'; g.strokeStyle = '#241910'; g.lineWidth = 10;
      g.beginPath(); g.ellipse(-37, -132, 38, 35, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(2, -152, 40, 37, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(43, -132, 37, 34, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = '#fffdf5'; g.beginPath(); g.ellipse(0, -119, 51, 19, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    }
    g.restore();
  }

  function drawFlame(g, x, y, w, h, phase, seed) {
    const sway = Math.sin(phase * 4.2 + seed * 2.1) * w * .15;
    g.save(); g.translate(x, y);
    let fg = g.createLinearGradient(0, 0, 0, -h);
    fg.addColorStop(0, '#ff7a24'); fg.addColorStop(.55, '#ffd23c'); fg.addColorStop(1, '#fff6b0');
    g.fillStyle = fg;
    g.beginPath(); g.moveTo(-w * .5, 0);
    g.bezierCurveTo(-w * .7, -h * .25, -w * .35, -h * .45, -sway, -h);
    g.bezierCurveTo(w * .3, -h * .5, w * .63, -h * .32, w * .48, 0);
    g.closePath(); g.fill();
    g.restore();
  }

  function drawThemeScene(g, diff, t) {
    if (diff === 'hell') {
      g.save(); g.translate(540, 806);
      let gl = g.createRadialGradient(0, 20, 30, 0, 20, 290);
      gl.addColorStop(0, 'rgba(255,171,63,.4)'); gl.addColorStop(.7, 'rgba(255,75,24,.11)'); gl.addColorStop(1, 'rgba(255,75,24,0)');
      g.fillStyle = gl; g.beginPath(); g.arc(0, 20, 290, 0, Math.PI * 2); g.fill();
      for (let i = 0; i < 7; i++) drawFlame(g, -156 + i * 52, 190, 72 + (i % 3) * 18, 130 + (i % 2) * 38, t || 0, i);
      g.scale(.92, .92);
      drawCuteDuck(g, 0, 0, 0.92, { scared: true });
      // 铁笼
      g.strokeStyle = '#130d0c'; g.lineWidth = 17; g.lineCap = 'round';
      for (let i = -2; i <= 2; i++) {
        const x = i * 49;
        g.beginPath(); g.moveTo(x, -139); g.quadraticCurveTo(x, -188, 0, -196); g.stroke();
        g.beginPath(); g.moveTo(x, -130); g.lineTo(x, 168); g.stroke();
      }
      g.beginPath(); g.moveTo(-120, -140); g.lineTo(120, -140); g.stroke();
      g.beginPath(); g.moveTo(-130, 167); g.lineTo(130, 167); g.stroke();
      g.strokeStyle = 'rgba(255,199,119,.38)'; g.lineWidth = 4;
      for (let i = -2; i <= 2; i++) { const x = i * 49 - 4; g.beginPath(); g.moveTo(x, -122); g.lineTo(x, 153); g.stroke(); }
      // “马上就烤”的小木牌
      g.save(); g.translate(0, -382); g.rotate(-.045);
      g.fillStyle = '#3b180e'; g.strokeStyle = '#f6bb62'; g.lineWidth = 5; roundRect(g, -160, -37, 320, 74, 17); g.fill(); g.stroke();
      g.fillStyle = '#ffe6a4'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 35px "Microsoft YaHei", "PingFang SC", sans-serif';
      g.fillText('🔥 马上开烤 🔥', 0, 2);
      g.restore();
      g.restore();
    } else if (diff === 'easy') {
      drawCuteDuck(g, 540, 812, .92, {});
      g.save(); g.font = '34px "Segoe UI Emoji", sans-serif'; g.textAlign = 'center'; g.fillText('🌼', 288, 520); g.fillText('🌷', 792, 970); g.restore();
    } else if (diff === 'normal') {
      drawCuteDuck(g, 540, 812, .92, { chef: true });
      g.save(); g.font = '34px "Segoe UI Emoji", sans-serif'; g.textAlign = 'center'; g.fillText('🍲', 294, 820); g.fillText('🥄', 790, 570); g.restore();
    } else if (diff === 'hard') {
      g.save(); g.globalAlpha = .72; drawCuteDuck(g, 540, 812, .92, {}); g.restore();
      g.save(); g.strokeStyle = 'rgba(231,223,255,.26)'; g.lineWidth = 9;
      for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(540 + i * 54, 620); g.lineTo(540 + i * 54, 1050); g.stroke(); }
      g.restore();
    }
  }

  window.Art = {
    W, H,
    gooseSvg, pigeonSvg,
    makeHomeBackground, makeGameBackground, drawJailedPigeon, drawThemeScene,
    mix, rgba, roundRect,
  };
})();
