/* 救救小鸡 · 无限关卡生成器 v3
 * 每个 (周期, 难度, 关卡) 用固定种子现场生成，不依赖关卡表。
 * - 轻松 / 普通 / 困难 4 格卡槽，验证为多解；地狱 2 格，验证为唯一颜色解。
 * - v8 起不分难度：一条主线每 10000 关为一个周期；换周期时种子也换。
 * - 收藏鸡与老魔豆鸡都按 (周期,难度,关卡) 种子随机出现。
 */
(function (global) {
  'use strict';

  // v8：不再分难度，只有一条主线；旧的四个配置只留给旧存档记录兼容，不参与新关卡。
  const DIFF_ORDER = ['normal'];
  const DIFFS = {
    easy: {
      id: 'easy', name: '轻松', mark: '多解', slots: 4, tone: '#7fe0a2', theme: 'stone', themeName: '冷光石砖',
      desc: '4 格卡槽，多解。木板密布。',
      baseBoards: 16, boardGrowth: 1.0, tierBoost: 2, maxBoards: 26,
      baseLayers: 3, layerEvery: 22, maxLayers: 5,
      baseColors: 5, colorEvery: 28, maxColors: 6,
      attemptBase: 42, minBlocked: 1,
    },
    normal: {
      id: 'normal', name: '主线', mark: '多解', slots: 4, tone: '#78d7ee', theme: 'stone', themeName: '冷光石砖',
      desc: '4 格卡槽，多解。木板更密。',
      baseBoards: 24, boardGrowth: 1.2, tierBoost: 2, maxBoards: 34,
      baseLayers: 4, layerEvery: 20, maxLayers: 6,
      baseColors: 12, colorEvery: 25, maxColors: 12,
      attemptBase: 36, minBlocked: 2,
    },
    hard: {
      id: 'hard', name: '困难', mark: '多解', slots: 4, tone: '#ffb659', theme: 'stone', themeName: '冷光石砖',
      desc: '4 格卡槽，多解。木板叠得更高。',
      baseBoards: 20, boardGrowth: 1.4, tierBoost: 2, maxBoards: 30,
      baseLayers: 4, layerEvery: 16, maxLayers: 6,
      baseColors: 6, colorEvery: 16, maxColors: 8,
      attemptBase: 28, minBlocked: 2,
    },
    hell: {
      id: 'hell', name: '地狱', mark: '唯一解', slots: 2, tone: '#ff6b70', theme: 'stone', themeName: '冷光石砖',
      desc: '2 格卡槽，唯一解。救出等着你的小鸡！',
      baseBoards: 14, boardGrowth: 1.1, tierBoost: 2, maxBoards: 26,
      baseLayers: 3, layerEvery: 12, maxLayers: 5,
      baseColors: 6, colorEvery: 10, maxColors: 8,
      attemptBase: 20, minBlocked: 1,
    },
  };

  // 收藏鸡。look 对应 art.js 里的发型/表情套装。
  const SPECIALS = [
    { id: 'handsome', name: '帅气鸡', look: 'handsome', title: '鸡界第一帅哥', hint: '随机出现，遇见了就救它。' },
    { id: 'golden', name: '黄金鸡', look: 'golden', title: '金光闪闪的传说', hint: '随机出现的稀有收藏鸡。' },
    { id: 'curly', name: '卷卷鸡', look: 'curly', title: '一头小卷毛', hint: '随机出现，遇见了就救它。' },
    { id: 'nerd', name: '学霸鸡', look: 'nerd', title: '中分头 + 圆眼镜', hint: '随机出现，遇见了就救它。' },
    { id: 'spiky', name: '炸毛鸡', look: 'spiky', title: '今天也有点凶', hint: '随机出现，遇见了就救它。' },
    { id: 'pompadour', name: '背头鸡', look: 'pompadour', title: '大背头 + 挑眉', hint: '随机出现，遇见了就救它。' },
    { id: 'bun', name: '丸子头鸡', look: 'bun', title: '丸子头 + 星星眼', hint: '随机出现，遇见了就救它。' },
    { id: 'sleepy', name: '瞌睡鸡', look: 'sleepy', title: '睡乱头发 + 睁不开眼', hint: '随机出现，遇见了就救它。' },
    { id: 'mom', name: '妈妈鸡', look: 'mom', title: '怀着宝宝的准妈妈', hint: '随机出现，肚子圆滚滚的妈妈鸡。' },
    { id: 'chef', name: '大厨鸡', look: 'chef', title: '白帽一戴，今天掌勺', hint: '随机出现，遇见了就救它。' },
    { id: 'pirate', name: '海盗鸡', look: 'pirate', title: '独眼眼罩，谁都不爱', hint: '随机出现，遇见了就救它。' },
    { id: 'clown', name: '小丑鸡', look: 'clown', title: '红鼻子和七彩卷毛', hint: '随机出现，遇见了就救它。' },
    { id: 'wizard', name: '魔法鸡', look: 'wizard', title: '尖帽子上有星星', hint: '随机出现，遇见了就救它。' },
    { id: 'princess', name: '公主鸡', look: 'princess', title: '头戴亮晶晶的小皇冠', hint: '随机出现，遇见了就救它。' },
    { id: 'detective', name: '侦探鸡', look: 'detective', title: '放大镜已经拿好了', hint: '随机出现，遇见了就救它。' },
    { id: 'doctor', name: '医生鸡', look: 'doctor', title: '白帽一顶，今天出诊', hint: '随机出现，遇见了就救它。' },
    { id: 'gardener', name: '园丁鸡', look: 'gardener', title: '草帽上开着一朵小花', hint: '随机出现，遇见了就救它。' },
    { id: 'music', name: '音乐鸡', look: 'music', title: '大耳机一戴，踩着节拍', hint: '随机出现，遇见了就救它。' },
  ];
  const SPECIAL_BY_ID = Object.fromEntries(SPECIALS.map((s) => [s.id, s]));
  const SPECIAL_POOLS = {
    easy: ['curly', 'nerd', 'sleepy', 'bun', 'handsome', 'mom'],
    normal: SPECIALS.map(function (s) { return s.id; }),
    hard: ['handsome', 'pompadour', 'spiky', 'bun', 'nerd', 'mom'],
    hell: ['golden', 'handsome', 'pompadour', 'spiky', 'mom'],
  };

  // 老魔豆鸡不是收藏品：他随机闯进四档难度捣乱；你把这一关过了，他才会飞走。
  const DAD_DUCK = { id: 'dad', name: '老魔豆鸡', look: 'dad', title: '偷钉子的捣蛋鬼' };
  const SPECIAL_CHANCE = 0.24, DAD_CHANCE = 0.10;

  // 事件只由 (周期, 难度, 关卡) 决定：同一关重试还是同一只鸡，不会被刷新骗。
  function eventForStage(diffId, stage, cycle) {
    cycle = Math.max(1, Math.floor(Number(cycle) || 1));
    if (!DIFFS[diffId] || !Number.isInteger(stage) || stage < 1) return { special: null, dad: false };
    const sr = mulberry32(hashString('std-event-v3:special:' + diffId + ':' + cycle + ':' + stage));
    let special = null;
    if (sr() < SPECIAL_CHANCE) {
      const pool = SPECIAL_POOLS[diffId];
      special = SPECIAL_BY_ID[pool[Math.floor(sr() * pool.length) % pool.length]];
    }
    const dr = mulberry32(hashString('std-event-v3:dad:' + diffId + ':' + cycle + ':' + stage));
    const dad = dr() < DAD_CHANCE;
    return { special: special, dad: dad };
  }
  function specialForStage(diffId, stage, cycle) {
    return eventForStage(diffId, stage, cycle).special;
  }
  function dadForStage(diffId, stage, cycle) {
    return eventForStage(diffId, stage, cycle).dad;
  }

  /* ---------------- 数值与随机 ---------------- */
  function hashString(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    h ^= h >>> 16; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16;
    return h >>> 0;
  }
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function weightedPick(items, weights, rng) {
    let total = 0; for (const w of weights) total += w;
    let v = rng() * total;
    for (let i = 0; i < items.length; i++) { v -= weights[i]; if (v <= 0) return items[i]; }
    return items[items.length - 1];
  }

  function complexity(diffId, stage) {
    const d = DIFFS[diffId];
    const tier = Math.floor((stage - 1) / 30);
    const boards = Math.min(d.maxBoards, d.baseBoards + Math.floor(Math.sqrt(stage - 1) * d.boardGrowth) + tier * d.tierBoost);
    const layers = Math.min(boards, Math.min(d.maxLayers, d.baseLayers + Math.floor((stage - 1) / d.layerEvery)));
    const colors = Math.min(d.maxColors, d.baseColors + Math.floor((stage - 1) / d.colorEvery));
    return { boards, layers, colors, tier };
  }

  /* ---------------- 木板模板与几何 ---------------- */
  // 给妈妈看：木板和螺丝整体放大 15%，同时把可用场地等比放宽，密度保持不变。
  const BOUNDS = { x0: 40, x1: 1040, y0: 370, y1: 1165 };
  const BLOCK_PAD = 42; // 钉帽半径：只要还有一部分露在板外也算被前层压住
  const BOARD_SCALE = 1.60;
  const TEMPLATE_DEFS = [
    { shape: 'plank', w: 300, h: 58, nails: [[-112, 0], [112, 0]], weight: 15 },
    { shape: 'plank', w: 240, h: 54, nails: [[-89, 0], [89, 0]], weight: 10 },
    { shape: 'plank', w: 352, h: 63, nails: [[-132, 0], [132, 0]], weight: 9 },
    { shape: 'plank', w: 210, h: 58, nails: [[-73, -2], [76, 2]], weight: 8 },
    { shape: 'disc', w: 172, h: 172, r: 86, nails: [[-35, -31], [35, 31]], weight: 7 },
    { shape: 'disc', w: 198, h: 198, r: 99, nails: [[-48, 0], [48, 0]], weight: 6 },
    { shape: 'disc', w: 152, h: 152, r: 76, nails: [[0, -35], [0, 36]], weight: 5 },
    { shape: 'slab', w: 190, h: 100, r: 43, nails: [[-56, -20], [57, 22]], weight: 8 },
    { shape: 'slab', w: 200, h: 76, r: 32, nails: [[-63, 0], [63, 0]], weight: 8 },
    { shape: 'slab', w: 175, h: 110, r: 40, nails: [[-39, -29], [41, 30]], weight: 6 },
    { shape: 'slab', w: 148, h: 138, r: 38, nails: [[-30, -36], [30, 35]], weight: 5 },
  ];
  const TEMPLATES = TEMPLATE_DEFS.map(function (t) {
    const out = Object.assign({}, t);
    out.w = Math.round(t.w * BOARD_SCALE);
    out.h = Math.round(t.h * BOARD_SCALE);
    if (t.r !== undefined) out.r = Math.round(t.r * BOARD_SCALE);
    out.nails = t.nails.map(function (p) { return [Math.round(p[0] * BOARD_SCALE), Math.round(p[1] * BOARD_SCALE)]; });
    return out;
  });
  const rad = (d) => (d * Math.PI) / 180;
  function rot(x, y, a) { const c = Math.cos(rad(a)), s = Math.sin(rad(a)); return [x * c - y * s, x * s + y * c]; }
  function nailWorld(board, n) { const [dx, dy] = rot(n.x, n.y, board.angle); return [board.x + dx, board.y + dy]; }
  function boardCorners(board) {
    if (board.shape === 'disc') {
      const r = board.r;
      return [[-r, -r], [r, -r], [r, r], [-r, r]].map(([x, y]) => [board.x + x, board.y + y]);
    }
    const { w, h } = board;
    return [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([x, y]) => {
      const [dx, dy] = rot(x, y, board.angle); return [board.x + dx, board.y + dy];
    });
  }
  function bboxFits(board) {
    for (const [x, y] of boardCorners(board)) if (x < BOUNDS.x0 || x > BOUNDS.x1 || y < BOUNDS.y0 || y > BOUNDS.y1) return false;
    return true;
  }
  function coversPoint(board, px, py) {
    const dx0 = px - board.x, dy0 = py - board.y;
    const a = rad(-board.angle), c = Math.cos(a), s = Math.sin(a);
    const dx = dx0 * c - dy0 * s, dy = dx0 * s + dy0 * c;
    if (board.shape === 'disc') return dx * dx + dy * dy <= (board.r + BLOCK_PAD) ** 2;
    return Math.abs(dx) <= board.w / 2 + BLOCK_PAD && Math.abs(dy) <= board.h / 2 + BLOCK_PAD;
  }
  function inFront(a, b) { return a.layer > b.layer || (a.layer === b.layer && a.id > b.id); }
  function addNailBlockers(boards) {
    for (const b of boards) for (const n of b.nails) n.blockedByNails = [];
    for (const b of boards) for (const n of b.nails) {
      const [x, y] = nailWorld(b, n);
      for (const o of boards) {
        if (o.id === b.id || !inFront(o, b)) continue;
        for (let j = 0; j < 2; j++) {
          const [ox, oy] = nailWorld(o, o.nails[j]);
          if (Math.hypot(x - ox, y - oy) < 84) n.blockedByNails.push(o.id * 2 + j);
        }
      }
    }
  }

  function chooseBoards(cfg, rng) {
    const boards = [];
    for (let i = 0; i < cfg.boards; i++) {
      let placed = null;
      for (let attempt = 0; attempt < 2800 && !placed; attempt++) {
        const tw = weightedPick(TEMPLATES, TEMPLATES.map((t) => t.weight), rng);
        const b = {
          id: i, shape: tw.shape, x: 0, y: 0, angle: Math.floor(rng() * 360), layer: 1,
          w: tw.w, h: tw.h, nails: tw.nails.map(([x, y]) => ({ x, y, color: -1, blockedBy: [] })),
        };
        if (tw.r !== undefined) b.r = tw.r;
        const bw = BOUNDS.x1 - BOUNDS.x0, bh = BOUNDS.y1 - BOUNDS.y0;
        b.x = Math.round(BOUNDS.x0 + bw * 0.17 + rng() * bw * 0.66 + (rng() - 0.5) * 64);
        b.y = Math.round(BOUNDS.y0 + bh * 0.16 + rng() * bh * 0.68 + (rng() - 0.5) * 64);
        if (!bboxFits(b)) continue;
        const nw = b.nails.map((n) => nailWorld(b, n));
        if (nw.some(([x, y]) => x < BOUNDS.x0 || x > BOUNDS.x1 || y < BOUNDS.y0 || y > BOUNDS.y1)) continue;
        let clash = false;
        for (const other of boards) {
          for (const [x, y] of nw) for (const on of other.nails) {
            const [ox, oy] = nailWorld(other, on);
            if (Math.hypot(x - ox, y - oy) < 70) { clash = true; break; }
          }
          if (clash) break;
        }
        if (clash) continue;
        placed = b;
      }
      if (!placed) return null;
      boards.push(placed);
    }
    for (let i = 0; i < boards.length; i++) boards[i].layer = 1 + Math.floor((i * cfg.layers) / boards.length);
    const tonePool = [0, 0, 1, 1, 2, 2, 3];
    for (const b of boards) b.tone = tonePool[Math.floor(rng() * tonePool.length)];
    for (const b of boards) {
      for (const n of b.nails) {
        const [wx, wy] = nailWorld(b, n);
        for (const other of boards) {
          if (!inFront(other, b)) continue;
          if (coversPoint(other, wx, wy)) n.blockedBy.push(other.id);
        }
      }
    }
    addNailBlockers(boards);
    return boards;
  }

  /* 地狱难度：按“上一块木板盖住下一块的两颗螺丝”的方向拼接。
   * 每块木板两颗同色螺丝；每拆完一块只松开下一块，所以颜色走法唯一。
   * 拼不进去时返回 null，由调用方换随机种子再试。 */
  function chooseChainBoards(n, rng) {
    const boards = [];
    const worldNails = [];
    const MIN_NAIL_GAP = 66;
    for (let i = 0; i < n; i++) {
      const prev = boards[boards.length - 1];
      let placed = null;
      for (let attempt = 0; attempt < 1500; attempt++) {
        const tw = weightedPick(TEMPLATES, TEMPLATES.map((t) => t.weight), rng);
        const angle = prev ? prev.angle + (rng() - 0.5) * 70 : Math.floor(rng() * 360);
        const cx = prev ? prev.x + (rng() - 0.5) * 286 : 540 + (rng() - 0.5) * 220;
        const cy = prev ? prev.y + (rng() - 0.5) * 200 : (BOUNDS.y0 + BOUNDS.y1) / 2 + (rng() - 0.5) * 220;
        const b = {
          id: i, shape: tw.shape, x: Math.round(cx), y: Math.round(cy), angle: Math.round(angle),
          layer: n - i, w: tw.w, h: tw.h,
          nails: tw.nails.map(([x, y]) => ({ x, y, color: 0, blockedBy: [] })),
        };
        if (tw.r !== undefined) b.r = tw.r;
        if (!bboxFits(b)) continue;
        const nw = b.nails.map((n) => nailWorld(b, n));
        if (nw.some(([x, y]) => x < BOUNDS.x0 || x > BOUNDS.x1 || y < BOUNDS.y0 || y > BOUNDS.y1)) continue;
        if (prev && !nw.every(([x, y]) => coversPoint(prev, x, y))) continue;
        let clash = false;
        for (const [x, y] of nw) {
          for (const [ox, oy] of worldNails) if (Math.hypot(x - ox, y - oy) < MIN_NAIL_GAP) { clash = true; break; }
          if (clash) break;
        }
        if (clash) continue;
        placed = b;
        for (const p of nw) worldNails.push(p);
        break;
      }
      if (!placed) return null;
      boards.push(placed);
    }
    for (const b of boards) b.tone = Math.floor(rng() * 4);
    for (const b of boards) {
      for (const n of b.nails) {
        const [x, y] = nailWorld(b, n);
        for (const o of boards) if (inFront(o, b) && coversPoint(o, x, y)) n.blockedBy.push(o.id);
      }
    }
    addNailBlockers(boards);
    return boards;
  }

  function colorChainPairs(boards, colorsAllowed, rng) {
    const palette = Array.from({ length: colorsAllowed }, (_, i) => i);
    for (let i = palette.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [palette[i], palette[j]] = [palette[j], palette[i]]; }
    for (let i = 0; i < boards.length; i++) for (const n of boards[i].nails) n.color = palette[i % palette.length];
  }

  /* ---------------- 先构造成立顺序，再上色 ---------------- */
  function nailFree(i, remaining, blockedBy, removed, blockedByNails) {
    for (const x of blockedBy[i]) if (remaining[x] === 2) return false;
    for (const j of blockedByNails[i]) if (!removed[j]) return false;
    return true;
  }
  function constructOrder(boards, rng) {
    const B = boards.length, N = 2 * B;
    const blockedBy = boards.flatMap((b) => b.nails.map((n) => n.blockedBy));
    const blockedByNails = boards.flatMap((b) => b.nails.map((n) => n.blockedByNails || []));
    const remaining = new Array(B).fill(2);
    const removed = new Array(N).fill(false);
    const order = [];
    for (let step = 0; step < N; step++) {
      const acc = [];
      for (let i = 0; i < N; i++) {
        if (removed[i]) continue;
        if (nailFree(i, remaining, blockedBy, removed, blockedByNails)) acc.push(i);
      }
      if (!acc.length) return null;
      // 稍微偏向把已经松动的木板收掉，但保持顺序有随机性。
      const weights = acc.map((i) => (remaining[i >> 1] === 1 ? 3 : (nailFree(i ^ 1, remaining, blockedBy, removed, blockedByNails) ? 2 : 1)));
      const pick = weightedPick(acc, weights, rng);
      order.push(pick); removed[pick] = true; remaining[pick >> 1]--;
    }
    return order;
  }

  function assignColors(boards, order, colorsAllowed, maxSlots, rng) {
    const N = order.length;
    const buffer = maxSlots - 1;
    const cols = new Array(N).fill(-1);
    let at = 0;
    while (at < N) {
      const left = N - at;
      const half = Math.min(buffer, colorsAllowed, Math.floor(left / 2));
      if (half < 1) return null;
      const take = 2 * half;
      const pool = Array.from({ length: colorsAllowed }, (_, i) => i);
      for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
      for (let j = 0; j < half; j++) {
        cols[order[at + j]] = pool[j];
        // 相邻同色才消：先按 A-B-C 进槽，再倒着 C-B-A 回弹消掉。
        cols[order[at + take - 1 - j]] = pool[j];
      }
      at += take;
    }
    for (let b = 0; b < boards.length; b++) {
      boards[b].nails[0].color = cols[b * 2];
      boards[b].nails[1].color = cols[b * 2 + 1];
    }
    return cols;
  }

  function simulateOrder(boards, order, maxSlots) {
    const B = boards.length, N = 2 * B;
    const blockedBy = boards.flatMap((b) => b.nails.map((n) => n.blockedBy));
    const blockedByNails = boards.flatMap((b) => b.nails.map((n) => n.blockedByNails || []));
    const remaining = new Array(B).fill(2);
    const done = new Array(N).fill(false);
    // 卡槽是栈：新钉子只和槽顶比较，同色就弹出，否则压入（最多 maxSlots-1 个未配对）。
    let slot = 0, slotLen = 0;
    for (const i of order) {
      if (done[i] || remaining[i >> 1] <= 0) return false;
      if (!nailFree(i, remaining, blockedBy, done, blockedByNails)) return false;
      done[i] = true; remaining[i >> 1]--;
      const c = boards[i >> 1].nails[i & 1].color;
      const d = c + 1;
      if (slotLen && (slot & 15) === d) { slot >>= 4; slotLen--; }
      else {
        if (slotLen >= maxSlots - 1) return false;
        slot = (slot << 4) | d; slotLen++;
      }
    }
    return done.every(Boolean) && slotLen === 0;
  }

  function popcount(x) { let c = 0; while (x) { x &= x - 1; c++; } return c; }

  /* ---------------- 解的唯一性分析（按颜色走法） ---------------- */
  // 返回：数组 = 唯一的颜色走法；false = 至少两种颜色走法；null = 无解；'limit' = 超出搜索预算。
  function analyzeSolutions(boards, maxSlots, nodeLimit) {
    const B = boards.length, N = 2 * B;
    const colors = [];
    const blockedBy = [];
    const blockedByNails = [];
    for (const b of boards) for (const n of b.nails) { colors.push(n.color); blockedBy.push(n.blockedBy); blockedByNails.push(n.blockedByNails || []); }
    const boardBits = [];
    for (let b = 0; b < B; b++) boardBits.push(3n << BigInt(2 * b));
    const allMask = (1n << BigInt(N)) - 1n;
    const slotCap = maxSlots - 1;
    // 卡槽状态编码：每格4bit，从低到高是栈底→槽顶；颜色 c 存成 c+1（0 留作空）。
    const slotPushLimit = Math.pow(16, slotCap - 1);
    function nextSlot(slot, c) {
      const d = c + 1;
      if (slot && (slot & 15) === d) return slot >> 4;
      if (slot >= slotPushLimit) return -1;
      return (slot << 4) | d;
    }
    const canMemo = new Map(), uniqMemo = new Map();
    let nodes = 0;
    const limit = nodeLimit || 300000;

    function isFree(i, mask) {
      // 木板只要掉了第一颗螺丝就算松开，不再遮挡。只有完全没动过的木板（两颗都在）才挡。
      for (const x of blockedBy[i]) if ((mask & boardBits[x]) === 0n) return false;
      for (const j of blockedByNails[i]) if ((mask & (1n << BigInt(j))) === 0n) return false;
      return true;
    }

    function can(mask, slot) {
      if (mask === allMask) return slot === 0;
      const key = mask.toString(36) + ':' + slot;
      const known = canMemo.get(key);
      if (known !== undefined) return known;
      if (++nodes > limit) throw new Error('limit');
      for (let i = 0; i < N; i++) {
        const ib = 1n << BigInt(i);
        if (mask & ib) continue;
        if (!isFree(i, mask)) continue;
        const ns = nextSlot(slot, colors[i]);
        if (ns < 0) continue;
        if (can(mask | ib, ns)) { canMemo.set(key, true); return true; }
      }
      canMemo.set(key, false); return false;
    }

    function uniq(mask, slot) {
      if (mask === allMask) return slot === 0 ? [] : null;
      const key = mask.toString(36) + ':' + slot;
      const known = uniqMemo.get(key);
      if (known !== undefined) return known;
      if (++nodes > limit) throw new Error('limit');
      const winning = new Set();
      const acts = [];
      for (let i = 0; i < N; i++) {
        const ib = 1n << BigInt(i);
        if (mask & ib) continue;
        if (!isFree(i, mask)) continue;
        const ns = nextSlot(slot, colors[i]);
        if (ns < 0) continue;
        if (can(mask | ib, ns)) { winning.add(colors[i]); acts.push([i, ns]); }
      }
      let res;
      if (winning.size === 0) res = null;
      else if (winning.size > 1) res = false;
      else {
        const c = colors[acts[0][0]];
        let suffix = null;
        for (const [i, ns] of acts) {
          const sub = uniq(mask | (1n << BigInt(i)), ns);
          if (sub === false) { suffix = false; break; }
          if (sub === null) continue;
          if (suffix === null) suffix = [c].concat(sub);
          else if (suffix.length !== sub.length + 1 || suffix[0] !== c || suffix.slice(1).some((v, k) => v !== sub[k])) { suffix = false; break; }
        }
        res = suffix;
      }
      uniqMemo.set(key, res);
      return res;
    }

    try {
      const u = uniq(0n, 0);
      if (u === null) return { kind: 'none', nodes };
      if (u === false) return { kind: 'multi', nodes };
      return { kind: 'unique', sequence: u, nodes };
    } catch (e) {
      if (String(e.message) === 'limit') return { kind: 'limit', nodes };
      throw e;
    }
  }

  /* ---------------- 公共生成入口 ---------------- */
  function attachRopes(boards, diffId, stage, cycle) {
    // 原版主线由 getDuckMainLevelMechanics 的 ropeNails 开关启用：模板 17，即第 17、57、97… 关。
    // 原版每层组约 30% 概率出一条；这里保守简化为每个启绳关 1 条，且不改任何解的唯一性。
    if (stage < 17 || (stage - 17) % 40 !== 0) return [];
    const r = mulberry32(hashString('std-rope-v5:' + cycle + ':' + diffId + ':' + stage));
    const count = 1;
    const pairs = [], used = new Set();
    for (let tries = 0; tries < 300 && pairs.length < count; tries++) {
      const ai = Math.floor(r() * boards.length), an = Math.floor(r() * 2);
      const bi = Math.floor(r() * boards.length), bn = Math.floor(r() * 2);
      const a = ai * 2 + an, b = bi * 2 + bn;
      if (a === b || used.has(a) || used.has(b)) continue;
      used.add(a); used.add(b); pairs.push([a, b]);
    }
    return pairs;
  }

  const cache = new Map();
  function generate(diffId, stage, cycle, salt) {
    if (!DIFFS[diffId]) throw new Error('bad difficulty');
    if (!Number.isInteger(stage) || stage < 1) throw new Error('bad stage');
    cycle = Math.max(1, Math.floor(Number(cycle) || 1));
    salt = Math.max(0, Math.floor(Number(salt) || 0));
    const key = cycle + ':' + diffId + ':' + stage + ':' + salt;
    if (cache.has(key)) return cache.get(key);
    const d = DIFFS[diffId];
    const comp = complexity(diffId, stage);
    // 连锁布局在 24 块附近偶尔要多摇几次；多给重试，避免个别关卡生成失败。
    const maxAttempts = 280;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const rng = mulberry32(hashString('std-v3:c' + cycle + ':' + diffId + ':' + stage + ':s' + salt + ':' + attempt) ^ 0x9e3779b9);
      const cfg = { boards: comp.boards, layers: comp.layers };
      if (diffId === 'hell') {
        const boards = chooseChainBoards(comp.boards, rng);
        if (!boards) continue;
        colorChainPairs(boards, comp.colors, rng);
        const order = boards.flatMap((_, i) => [i * 2, i * 2 + 1]);
        const analysis = analyzeSolutions(boards, d.slots, 260000);
        if (analysis.kind !== 'unique') continue;
        const out = {
          diff: diffId, stage, cycle, config: comp,
          ropes: attachRopes(boards, diffId, stage, cycle),
          boards: boards.map((b) => ({
            id: b.id, shape: b.shape, x: b.x, y: b.y, angle: b.angle, layer: b.layer, tone: b.tone,
            w: b.w, h: b.h, ...(b.r !== undefined ? { r: b.r } : {}),
            nails: b.nails.map((n) => ({ x: n.x, y: n.y, color: n.color, blockedBy: n.blockedBy.slice(), blockedByNails: (n.blockedByNails || []).slice() })),
          })),
          solution: order, solutionKind: analysis.kind, analysisNodes: analysis.nodes,
        };
        if (cache.size > 24) cache.delete(cache.keys().next().value);
        cache.set(key, out);
        return out;
      }
      const boards = chooseBoards(cfg, rng);
      if (!boards) continue;
      const blockedNails = boards.reduce((s, b) => s + b.nails.filter((n) => n.blockedBy.length).length, 0);
      if (blockedNails < d.minBlocked) continue;
      const order = constructOrder(boards, rng);
      if (!order) continue;
      const assignedColors = assignColors(boards, order, comp.colors, d.slots, rng);
      if (!assignedColors) continue;
      if (new Set(assignedColors).size < comp.colors) continue; // 每关都要实际用满色板，不让颜色随机缩水
      if (!simulateOrder(boards, order, d.slots)) continue;
      const analysis = analyzeSolutions(boards, d.slots, 260000);
      if (diffId === 'hell') {
        if (analysis.kind !== 'unique') continue;
      } else {
        if (analysis.kind !== 'multi') continue; // 轻松/普通/困难要求“多解”
      }
      const out = {
        diff: diffId, stage, cycle, config: comp,
        ropes: attachRopes(boards, diffId, stage, cycle),
        boards: boards.map((b) => ({
          id: b.id, shape: b.shape, x: b.x, y: b.y, angle: b.angle, layer: b.layer, tone: b.tone,
          w: b.w, h: b.h, ...(b.r !== undefined ? { r: b.r } : {}),
          nails: b.nails.map((n) => ({ x: n.x, y: n.y, color: n.color, blockedBy: n.blockedBy.slice(), blockedByNails: (n.blockedByNails || []).slice() })),
        })),
        solution: order.slice(),
        solutionKind: analysis.kind,
        analysisNodes: analysis.nodes,
      };
      if (cache.size > 24) cache.delete(cache.keys().next().value);
      cache.set(key, out);
      return out;
    }
    throw new Error('无法生成合法关卡 ' + diffId + ' ' + stage);
  }

  function describe(diffId, stage, cycle) {
    const c = complexity(diffId, stage);
    const ev = eventForStage(diffId, stage, cycle);
    return { ...c, slots: DIFFS[diffId].slots, mark: DIFFS[diffId].mark, special: ev.special, dad: ev.dad };
  }
  function levelSignature(level) {
    const data = level.boards.map(function (b) {
      return [b.shape, b.x, b.y, b.angle, b.layer, b.w, b.h, b.r || 0, b.tone,
        b.nails.map(function (n) { return [n.x, n.y, n.color, n.blockedBy.slice().sort(), (n.blockedByNails || []).slice().sort()]; })];
    });
    return hashString(JSON.stringify([data, level.ropes || []])).toString(16).padStart(8, '0');
  }

  global.DuckGen = {
    DIFF_ORDER, DIFFS, SPECIALS, SPECIAL_BY_ID, SPECIAL_POOLS, DAD_DUCK, SPECIAL_CHANCE, DAD_CHANCE,
    specialForStage, dadForStage, eventForStage, levelSignature, complexity, describe, generate, analyzeSolutions, simulateOrder,
    _debug: { chooseBoards, chooseChainBoards, constructOrder, assignColors, hashString, mulberry32, TEMPLATES, coversPoint, bboxFits, nailWorld, rot },
  };
})(typeof window !== 'undefined' ? window : globalThis);
