/* 救救小鸡 · 仿制可玩版
 * 核心玩法：点螺丝 → 下卡槽 → 前后相邻两颗同色自动消除 → 拆光木板救出小鸡。
 * 这是按公开玩法信息重新绘制的原创关卡版，不是原版程序。
 */
(function () {
  'use strict';

  const W = 1080, H = 1920, TAU = Math.PI * 2;
  const DG = window.DuckGen;
  const DIFF_ORDER = DG.DIFF_ORDER;
  const DIFFS = DG.DIFFS;
  const SPECIALS = DG.SPECIALS;
  const SPECIAL_BY_ID = DG.SPECIAL_BY_ID;
  const Art = window.Art;
  const SAVE_KEY = 'std_savetheduck_save_v3';
  const OLD_SAVE_KEY = 'std_savetheduck_save_v2';
  const STAGES_PER_DIFF = 10000; // v8：不分难度，一条主线每周期 10000 关
  const TIME_BLOCK_SPAN = Math.max(50, Math.ceil(STAGES_PER_DIFF / 20 / 50) * 50);
  const TOTAL_CYCLES = 8;
  const CYCLE_LEVELS = STAGES_PER_DIFF * DIFF_ORDER.length;
  // 八套盘面背景按关卡轮换：每25关换一次，200关轮完八套，再循环。
  // 每套主题绑定一个菜谱池（recipes），失败时从本主题池中掉落；hint 是局内菜谱线索，death 是失败文案。
  const BG_ROTATE_EVERY = 25;
  const BG_ROTATION = [
    { key: 'easy', name: '阳光花园', hint: '凉拌清爽', death: '被花园里的香草拌成了一盘凉菜', recipes: ['cold', 'jiaoma', 'bangbang', 'scallion', 'lemon'] },
    { key: 'normal', name: '暖灯厨房', hint: '家常热炒', death: '被端进厨房做成了一道家常热菜', recipes: ['air', 'braise', 'pan', 'stir', 'gongbao', 'cola', 'blackpepper', 'mala', 'potato'] },
    { key: 'hard', name: '月夜阁楼', hint: '盐焗熏香', death: '被阁楼里的盐、烟火和酒香入了味', recipes: ['salt', 'jiaohua', 'smoke', 'cured', 'wine'] },
    { key: 'hell', name: '火焰烤炉', hint: '炉火烤香', death: '被送进烤炉烤得金红流蜜', recipes: ['fire', 'air', 'wings', 'teriyaki', 'dezhou', 'charcoal'] },
    { key: 'oil', name: '翻滚油锅', hint: '油炸酥香', death: '下油锅炸得金黄酥脆', recipes: ['fry', 'popcorn', 'karaage', 'dezhou'] },
    { key: 'steam', name: '云雾蒸笼', hint: '清蒸原味', death: '被请进蒸笼蒸得鲜嫩多汁', recipes: ['steam', 'boil', 'herbsteam', 'lotussteam', 'wine'] },
    { key: 'stew', name: '咕噜砂锅', hint: '炖煮浓香', death: '放进砂锅咕嘟咕嘟炖到软烂', recipes: ['stew', 'curry', 'sanbei', 'dapan', 'claypot', 'taro', 'beer'] },
    { key: 'sauce', name: '老灶卤锅', hint: '卤酱入味', death: '泡进老灶卤锅卤得酱香四溢', recipes: ['lu', 'soy', 'dezhou', 'smoke', 'cured'] },
  ];
  function stageTheme(stageNo) {
    return BG_ROTATION[Math.floor((Math.max(1, stageNo) - 1) / BG_ROTATE_EVERY) % BG_ROTATION.length];
  }
  const DUCK_NAMES = [
    '白羽鸡', '青花椒鸡', '柠檬鸡', '盐水鸡', '卤味鸡',
    '脆皮鸡', '干锅鸡', '啤酒鸡', '老鸡汤', '甜皮鸡',
    '酱板鸡', '脆皮烤鸡', '盐焗鸡', '腊鸡', '香酥鸡',
    '酸萝卜鸡', '小黄鸡', '摸鱼鸡', '打工鸡', '鸡王',
  ];
  // 七种家常“失败菜谱”。做法参考大众家常菜：油温六成、烤鸡刷蜜、白切鸡冰水收紧鸡皮等。
  const RECIPES = [
    { id: 'fry', method: '油炸', name: '香酥炸鸡', icon: '🍗', how: '腌好后裹粉，六成油温炸到金黄再复炸。', color: '#ffb53d' },
    { id: 'fire', method: '火烧', name: '蜜汁烤鸡', icon: '🔥', how: '腌透后大火上色、转中小火烤，中途刷蜜。', color: '#ff7840' },
    { id: 'air', method: '空气炸锅', name: '脆皮空气炸鸡', icon: '🌀', how: '抹油预热，200℃热风烘到表皮金黄酥脆。', color: '#ffd55b' },
    { id: 'steam', method: '蒸', name: '清蒸鸡', icon: '💨', how: '姜葱垫底，水开后大火蒸熟，再淋一勺热油。', color: '#b7e2ee' },
    { id: 'boil', method: '煮', name: '白切鸡', icon: '🫧', how: '水开三提三浸，小火煮熟，立刻泡冰水。', color: '#cde4da' },
    { id: 'braise', method: '焖', name: '黄焖鸡', icon: '🍲', how: '姜蒜爆香、酱汁炒匀，加香菇小火焖到软烂。', color: '#d5b675' },
    { id: 'pan', method: '煎', name: '香煎鸡排', icon: '🍳', how: '拍松腌好，中小火两面煎到焦香再静置。', color: '#ffcb57' },
    { id: 'stew', method: '炖', name: '小鸡炖蘑菇', icon: '🍄', how: '鸡块焯水，姜葱爆香，加泡发的榛蘑和热水，小火慢炖 40 分钟。', color: '#cfaa77' },
    { id: 'lu', method: '卤', name: '卤鸡腿', icon: '🥚', how: '香料、生抽、老抽和冰糖煮成卤水，鸡腿小火卤 20 分钟，关火再浸。', color: '#b98458' },
    { id: 'stir', method: '炒', name: '辣子鸡', icon: '🌶️', how: '鸡丁煎到干香，干辣椒和花椒小火煸香，再回锅翻炒。', color: '#e54f3d' },
    { id: 'cold', method: '凉拌', name: '口水鸡', icon: '🥢', how: '鸡腿煮熟泡冰水，切块淋蒜末、红油、花生碎和花椒油。', color: '#ff966e' },
    { id: 'salt', method: '盐焗', name: '盐焗鸡', icon: '🧂', how: '盐焗鸡粉腌透，油纸包紧，粗盐炒热后埋起来焗熟。', color: '#ece4c4' },
    { id: 'curry', method: '咖喱', name: '咖喱鸡', icon: '🍛', how: '鸡块煎香，下土豆、胡萝卜和洋葱，加咖喱块和水煮到浓稠。', color: '#f5c348' },
    { id: 'cola', method: '可乐烧', name: '可乐鸡翅', icon: '🥤', how: '鸡翅煎黄，倒可乐和少许酱油，大火收汁到浓亮。', color: '#9b4e2e' },
    { id: 'dapan', method: '焖烧', name: '新疆大盘鸡', icon: '🥔', how: '鸡块炒香，加豆瓣酱、香料和啤酒，下土豆小火焖软，收汁拌宽面。', color: '#d8572a' },
    { id: 'gongbao', method: '爆炒', name: '宫保鸡丁', icon: '🥜', how: '鸡丁滑炒，干辣椒、花椒爆香，倒宫保汁大火收浓，最后拌入炸花生。', color: '#c3452f' },
    { id: 'sanbei', method: '砂锅焖', name: '三杯鸡', icon: '🍃', how: '麻油小火煸香姜蒜，下鸡块煎黄，加米酒、酱油和糖，盖盖收汁，关火拌九层塔。', color: '#8a5c3f' },
    { id: 'jiaoma', method: '手撕拌', name: '椒麻鸡', icon: '🌿', how: '鸡腿小火浸熟，泡冰水后撕条，淋藤椒油、青花椒和葱花拌匀。', color: '#57a67a' },
    { id: 'bangbang', method: '捶拌', name: '棒棒鸡', icon: '🪵', how: '鸡肉煮至刚熟过凉，用木棒轻捶松，撕丝淋红油芝麻酱汁。', color: '#d36b4a' },
    { id: 'scallion', method: '葱油', name: '葱油鸡', icon: '🧅', how: '鸡腿小火浸熟过凉斩件，铺葱丝，淋滚烫葱油，再浇豉油汁。', color: '#93b34d' },
    { id: 'jiaohua', method: '泥烤', name: '叫花鸡', icon: '🪷', how: '鸡肉腌好，荷叶裹紧再糊黄泥，炭火慢烤到泥壳干裂，敲开剥叶。', color: '#ad845d' },
    { id: 'dezhou', method: '扒制', name: '德州扒鸡', icon: '🥘', how: '鸡身抹糖色炸至金红，放老汤和香料，小火焖扒至酥烂脱骨。', color: '#bc732d' },
    { id: 'smoke', method: '烟熏', name: '茶香熏鸡', icon: '🍵', how: '鸡先炖熟晾干，锅底铺茶叶、红糖和大米，小火生烟，加盖熏上色。', color: '#88786f' },
    { id: 'wings', method: '烘烤', name: '奥尔良烤翅', icon: '🍖', how: '鸡翅划刀腌透，烤箱200℃烤到金黄出油，翻面刷蜜水再烤5分钟。', color: '#f18c32' },
    { id: 'teriyaki', method: '照烧', name: '照烧鸡腿', icon: '🍱', how: '鸡腿去骨煎至金黄，倒照烧汁，中小火收至浓亮，撒白芝麻。', color: '#a34a34' },
    { id: 'soy', method: '酱浸', name: '豉油鸡', icon: '🫙', how: '冰糖、生抽、老抽加香料熬汁，鸡下锅小火浸熟，反复提起淋汁上色，斩件。', color: '#8b4a34' },
    { id: 'lemon', method: '凉拌', name: '柠檬手撕鸡', icon: '🍋', how: '鸡胸肉煮熟放凉撕成丝，加柠檬汁、香菜和小米辣拌匀。', color: '#e4d44e' },
    { id: 'herbsteam', method: '蒸', name: '药膳蒸鸡', icon: '🌿', how: '鸡块铺在姜片上，加红枣、枸杞和米酒，大火蒸到鲜嫩。', color: '#9cba62' },
    { id: 'lotussteam', method: '蒸', name: '荷叶糯米鸡', icon: '🍙', how: '糯米泡透拌上香菇鸡丁，用荷叶包紧，上锅蒸熟。', color: '#7eaf62' },
    { id: 'popcorn', method: '油炸', name: '盐酥鸡', icon: '🧂', how: '鸡腿肉切丁腌制，裹上地瓜粉，下油锅炸两遍，撒椒盐和九层塔。', color: '#e6b95a' },
    { id: 'karaage', method: '油炸', name: '日式唐扬鸡块', icon: '🍢', how: '鸡腿肉用姜蒜酱油腌透，薄裹太白粉，中油温炸透再复炸。', color: '#daa24c' },
    { id: 'claypot', method: '煲', name: '啫啫鸡煲', icon: '🍲', how: '鸡块腌香，砂锅烧到滚烫后下锅，盖紧焗出焦香。', color: '#b76a43' },
    { id: 'taro', method: '炖', name: '芋儿鸡', icon: '🍠', how: '鸡块煸香，加豆瓣酱和芋头，添水小火炖到软糯入味。', color: '#b88a9f' },
    { id: 'beer', method: '焖', name: '啤酒鸡', icon: '🍺', how: '鸡块炒香，倒啤酒没过，加姜蒜和冰糖，盖锅焖到收汁。', color: '#d29b46' },
    { id: 'charcoal', method: '炭烤', name: '炭烤鸡腿', icon: '🔥', how: '鸡腿划刀腌制，放炭火上慢慢翻烤，中途刷一层蜂蜜。', color: '#d26935' },
    { id: 'cured', method: '风干', name: '腊味风干鸡', icon: '🌬️', how: '鸡腿抹盐和花椒腌一夜，挂在通风处风干，吃时蒸熟切片。', color: '#bd9671' },
    { id: 'blackpepper', method: '煎', name: '黑椒鸡排', icon: '🍳', how: '鸡腿排拍松腌入味，下锅煎到两面焦香，浇黑椒汁。', color: '#8c8173' },
    { id: 'mala', method: '干锅', name: '麻辣干锅鸡', icon: '🌶️', how: '鸡块炸干，锅里炒香干辣椒和花椒，加洋葱土豆片大火炒匀。', color: '#c34932' },
    { id: 'potato', method: '烧', name: '土豆烧鸡', icon: '🥔', how: '鸡块炒上糖色，加土豆和酱油，添水烧到汤汁浓稠。', color: '#c99649' },
    { id: 'wine', method: '醉', name: '花雕醉鸡', icon: '🍶', how: '鸡腿蒸熟切块，用花雕酒、枸杞和鸡汤浸冷入味。', color: '#b98b62' },
  ];
  const RECIPE_BY_ID = {};
  for (const rr of RECIPES) RECIPE_BY_ID[rr.id] = rr;
  // 出售成菜鸡的“获得方式”底价：越费火候，越值钱。
  const RECIPE_PRICE = {
    fry: 18, fire: 24, air: 16, steam: 18, boil: 16, braise: 24, pan: 20,
    stew: 28, lu: 22, stir: 26, cold: 20, salt: 24, curry: 26, cola: 22,
    dapan: 30, gongbao: 28, sanbei: 28, jiaoma: 22, bangbang: 24, scallion: 22,
    jiaohua: 32, dezhou: 30, smoke: 28, wings: 26, teriyaki: 24, soy: 24,
    lemon: 22, herbsteam: 26, lotussteam: 28, popcorn: 22, karaage: 24, claypot: 30,
    taro: 28, beer: 26, charcoal: 30, cured: 32, blackpepper: 26, mala: 28,
    potato: 24, wine: 32,
  };
  const ECON = { reviveCost: 120, passReviveCost: 3 };
  function recipeForAttempt(diff, stage, attemptNo) {
    const th = stageTheme(stage);
    const pool = (th.recipes || []).map(function (id) { return RECIPE_BY_ID[id]; }).filter(Boolean);
    if (pool.length) return pool[(Math.max(1, stage) + Math.max(1, attemptNo) - 2) % pool.length];
    const idx = (Math.max(1, attemptNo) + Math.max(1, stage) + Math.max(0, DIFF_ORDER.indexOf(diff)) * 2) % RECIPES.length;
    return RECIPES[idx];
  }
  // v5 的旧烤鸡流水没有存 recipe，只能按当时的 14 道菜谱公式还原。
  const LEGACY_RECIPE_IDS = ['fry', 'fire', 'air', 'steam', 'boil', 'braise', 'pan', 'stew', 'lu', 'stir', 'cold', 'salt', 'curry', 'cola'];
  function legacyRecipeId(diff, stage, attemptNo) {
    const idx = (Math.max(1, attemptNo) + Math.max(1, stage) + Math.max(0, DIFF_ORDER.indexOf(diff)) * 2) % LEGACY_RECIPE_IDS.length;
    return LEGACY_RECIPE_IDS[idx];
  }
  function recipeFxHtml(recipe) {
    let out = '';
    for (let i = 0; i < 12; i++) {
      out += '<i style="--x:' + (5 + (i * 29 + 13) % 88) + '%;--d:' + ((i % 4) * .17 + (i % 3) * .04).toFixed(2) + 's;--s:' + (.75 + (i % 3) * .2) + ';--r:' + ((i * 47) % 120 - 60) + 'deg"></i>';
    }
    return '<div class="cook-fx cf-' + recipe.id + '" aria-hidden="true">' + out + '</div>';
  }

  const COLORS = [
    // v9c 配色：12 色拉开差距（bright12）。明度也参与区分，不再有青柠/绿、紫/洋红这类近似成对。
    { hi: '#da989e', main: '#c25a6f', lo: '#6d323e', mark: 'x' }, // 玫瑰红
    { hi: '#ffbca2', main: '#ff9676', lo: '#8f5442', mark: '+' }, // 蜜桃橙
    { hi: '#d3a35b', main: '#b66c00', lo: '#663c00', mark: 'x' }, // 琥珀棕
    { hi: '#fed794', main: '#fdc35e', lo: '#8e6d35', mark: '+' }, // 金黄
    { hi: '#b4b55b', main: '#828900', lo: '#494d00', mark: 'x' }, // 橄榄绿
    { hi: '#d7e7a2', main: '#bcdd76', lo: '#697c42', mark: '+' }, // 嫩芽绿
    { hi: '#66be98', main: '#009865', lo: '#005539', mark: 'x' }, // 翡翠绿
    { hi: '#95efd7', main: '#4feacf', lo: '#2c8374', mark: '+' }, // 薄荷青
    { hi: '#8de0f4', main: '#41d1ff', lo: '#24758f', mark: 'x' }, // 天蓝
    { hi: '#86b2d6', main: '#3584cd', lo: '#1e4a73', mark: '+' }, // 湖蓝
    { hi: '#bfa4d1', main: '#946dc5', lo: '#533d6e', mark: 'x' }, // 紫罗兰
    { hi: '#ffc2df', main: '#ff9fdb', lo: '#8f597b', mark: '+' }, // 樱花粉
  ];
  const WOODS = [
    { light: '#f4c777', base: '#db9b4e', dark: '#9b5b22', grain: 'rgba(92,45,13,.55)' },
    { light: '#edb86b', base: '#d38840', dark: '#8e4a1d', grain: 'rgba(81,38,10,.55)' },
    { light: '#f7cf87', base: '#e1a355', dark: '#9e5825', grain: 'rgba(92,45,13,.52)' },
    { light: '#f0bd75', base: '#cd7e39', dark: '#84401a', grain: 'rgba(82,37,9,.55)' },
  ];

  const SLOT_BASE_Y = 1634;
  const SLOT_STEP = 100;
  const MAX_SLOT_SLOTS = 4; // 固定四个卡槽，不再画上方两个带铁链的锁定槽
  const NAIL_R = 42;
  const rad = (d) => (d * Math.PI) / 180;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

  const els = {};
  let stage, canvas, ctx;
  let homeBg = null;
  let screen = 'home';
  let game = null;
  let save = null;
  let toastTimer = null;
  let modalType = null;
  let modalPausedGame = false;
  let currentWhTab = 'roast';
  let lastHomeFxDiff = null;
  let renderScale = 1;
  let lowPower = false;
  let lastDraw = 0;
  const TILT_PIVOT_X = 540, TILT_PIVOT_Y = 840;
  const tiltState = {
    tx: 0, ty: 0, x: 0, y: 0,
    baseBeta: 0, baseGamma: 0, hasReading: false,
    listening: false, supported: false, permission: 'unknown', lastAt: 0,
  };
  const boardSpriteCache = new Map();
  const screwSpriteCache = new Map();
  const lockSpriteCache = new Map();
  const SILENT_MODE = (function () {
    try {
      if (/[?&]silent=1(?:&|$)/.test(location.search)) localStorage.setItem('stc-silent', '1');
      return localStorage.getItem('stc-silent') === '1';
    } catch (e) { return /[?&]silent=1(?:&|$)/.test(location.search); }
  })();

  /* ------------------------------------------------------------------
     基础工具
     ------------------------------------------------------------------ */
  function $(id) { return document.getElementById(id); }

  function fitStage() {
    const vw = (window.visualViewport && window.visualViewport.width) || window.innerWidth;
    const vh = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
    const s = Math.min(vw / W, vh / H);
    stage.style.transform = 'scale(' + s + ')';
    stage.style.left = Math.round((vw - W * s) / 2) + 'px';
    stage.style.top = Math.round((vh - H * s) / 2) + 'px';
  }

  /* 手机握持方向 → 整块木板区轻微偏转（画布和命中坐标共用同一变换）。 */
  function tiltAngleDeg() { return tiltState.x * 4.8 + tiltState.y * 1.2; }
  function tiltViewPoint(x, y) {
    const a = rad(tiltAngleDeg()), cs = Math.cos(a), sn = Math.sin(a);
    const dx = x - TILT_PIVOT_X, dy = y - TILT_PIVOT_Y;
    return {
      x: TILT_PIVOT_X + tiltState.x * 16 + dx * cs - dy * sn,
      y: TILT_PIVOT_Y + tiltState.y * 18 + dx * sn + dy * cs,
    };
  }
  function tiltToGamePoint(x, y) {
    const a = rad(tiltAngleDeg()), cs = Math.cos(a), sn = Math.sin(a);
    const dx = x - TILT_PIVOT_X - tiltState.x * 16;
    const dy = y - TILT_PIVOT_Y - tiltState.y * 18;
    return { x: TILT_PIVOT_X + dx * cs + dy * sn, y: TILT_PIVOT_Y - dx * sn + dy * cs };
  }
  function onDeviceOrientation(e) {
    if (!save || save.tilt === false) return;
    const beta = Number(e.beta), gamma = Number(e.gamma);
    if (!Number.isFinite(beta) || !Number.isFinite(gamma)) return;
    if (!tiltState.hasReading) {
      tiltState.baseBeta = beta; tiltState.baseGamma = gamma;
      tiltState.hasReading = true;
    }
    tiltState.tx = clamp((gamma - tiltState.baseGamma) / 26, -1, 1);
    tiltState.ty = clamp((beta - tiltState.baseBeta) / 28, -1, 1);
    tiltState.lastAt = Date.now();
  }
  function addTiltListener() {
    if (!window.DeviceOrientationEvent) return false;
    if (!tiltState.listening) {
      window.addEventListener('deviceorientation', onDeviceOrientation, { passive: true });
      tiltState.listening = true;
    }
    tiltState.supported = true;
    return true;
  }
  function enableTiltSensor(userGesture) {
    if (!save || save.tilt === false) return false;
    if (!window.DeviceOrientationEvent) { tiltState.supported = false; return false; }
    if (tiltState.listening) return true;
    if (typeof window.DeviceOrientationEvent.requestPermission === 'function') {
      if (!userGesture || tiltState.permission === 'denied') return true;
      try {
        window.DeviceOrientationEvent.requestPermission().then(function (result) {
          tiltState.permission = result;
          if (result === 'granted') addTiltListener();
          else if (result === 'denied') showToast('没有获得方向传感器权限，请到浏览器设置允许后重试', 2600);
        }).catch(function () {});
      } catch (e) {}
      return true;
    }
    tiltState.permission = 'granted';
    return addTiltListener();
  }
  function updateTilt(dt) {
    if (!save || save.tilt === false) {
      tiltState.tx = 0; tiltState.ty = 0;
    }
    const k = Math.min(1, dt * 11);
    tiltState.x += (tiltState.tx - tiltState.x) * k;
    tiltState.y += (tiltState.ty - tiltState.y) * k;
    if (Math.abs(tiltState.x) < 0.0005) tiltState.x = 0;
    if (Math.abs(tiltState.y) < 0.0005) tiltState.y = 0;
  }

  function showToast(msg, ms) {
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { els.toast.classList.remove('show'); }, ms || 1900);
  }

  function blankSave() {
    return {
      v: 4, difficulty: 'normal', cycle: 1, tilt: true,
      progress: { normal: 0 },
      collection: [], roastByLevel: {}, roastLog: [], recipes: {}, recipeLog: [], sound: true, lockedHints: true,
      coins: 0, reviveCoins: 0, passCoins: 0, passClears: {}, roastStock: [], economyLog: [],
      tutorialSeen: false, allDone: false, cycleStartedAt: Date.now(),
      cycleTimes: {}, cycleSignatures: {},
      dadStats: { visits: 0, defeated: 0, stolen: 0 },
      archives: [],
    };
  }

  function cleanTimeMap(o) {
    const out = {};
    if (!o || typeof o !== 'object') return out;
    for (const key of Object.keys(o)) {
      if (!/^(easy|normal|hard|hell):\d+$/.test(key)) continue;
      const v = Number(o[key]);
      if (Number.isFinite(v) && v > 0) out[key] = Math.round(v);
    }
    return out;
  }
  function cleanSigMap(o) {
    const out = {};
    if (!o || typeof o !== 'object') return out;
    for (const key of Object.keys(o)) {
      if (/^(easy|normal|hard|hell):\d+$/.test(key) && typeof o[key] === 'string' && /^[0-9a-f]{8}$/.test(o[key])) out[key] = o[key];
    }
    return out;
  }

  function loadSave() {
    const s = blankSave();
    try {
      let raw = localStorage.getItem(SAVE_KEY);
      if (!raw) raw = localStorage.getItem(OLD_SAVE_KEY); // v2 存档可无损带过来
      if (!raw) return s;
      const o = JSON.parse(raw);
      if (!o || typeof o !== 'object') return s;
      s.difficulty = 'normal';
      if (o.progress && typeof o.progress === 'object') {
        if (o.v >= 4) {
          const v = o.progress.normal;
          if (Number.isInteger(v) && v >= 0 && v < 1000000000) s.progress.normal = Math.min(STAGES_PER_DIFF, v);
        } else {
          // v7 及以前：把四档进度合并成同一条主线，累计已救数量不丢。
          let combined = 0;
          for (const d of ['easy', 'normal', 'hard', 'hell']) {
            const v = o.progress[d];
            if (Number.isInteger(v) && v >= 0) combined += Math.min(250, v);
          }
          s.progress.normal = Math.min(STAGES_PER_DIFF, combined);
        }
      }
      if (Array.isArray(o.collection)) for (const id of o.collection) {
        if (SPECIAL_BY_ID[id] && !s.collection.includes(id)) s.collection.push(id);
      }
      if (o.roastByLevel && typeof o.roastByLevel === 'object') {
        for (const key of Object.keys(o.roastByLevel)) {
          if (!/^(easy|normal|hard|hell):\d+$/.test(key)) continue;
          const v = o.roastByLevel[key];
          if (!v || !Number.isFinite(v.count) || v.count <= 0) continue;
          const lastAt = Number(v.lastAt) || 0;
          s.roastByLevel[key] = {
            count: Math.min(999999999, Math.floor(v.count)),
            firstAt: Number(v.firstAt) || lastAt,
            lastAt: lastAt,
          };
        }
      }
      if (Array.isArray(o.roastLog)) {
        s.roastLog = o.roastLog.filter(function (e) {
          return e && Number.isFinite(e.t) && DIFFS[e.diff] && Number.isInteger(e.stage) && Number.isInteger(e.n);
        }).slice(-2000);
      }
      const legacyRecipeByKey = new Map();
      if (Array.isArray(o.recipeLog)) {
        for (const e of o.recipeLog) {
          if (e && e.recipe && RECIPE_BY_ID[e.recipe] && Number.isFinite(e.t)) {
            legacyRecipeByKey.set([e.t, e.diff, e.stage, e.n].join('|'), e.recipe);
          }
        }
      }
      if (Array.isArray(o.roastStock)) {
        s.roastStock = o.roastStock.filter(function (e) {
          return e && Number.isFinite(e.t) && DIFFS[e.diff] && Number.isInteger(e.stage);
        }).map(function (e) {
          const it = {
            t: e.t, diff: e.diff, stage: e.stage, n: Number(e.n) || 1,
            duck: typeof e.duck === 'string' ? e.duck : '小鸡',
            recipe: e.recipe, soldAt: Number(e.soldAt) || 0, soldPrice: Number(e.soldPrice) || 0,
          };
          if (!RECIPE_BY_ID[it.recipe]) {
            it.recipe = legacyRecipeByKey.get([it.t, it.diff, it.stage, it.n].join('|')) || legacyRecipeId(it.diff, it.stage, it.n);
          }
          return it;
        });
      } else if (Array.isArray(o.roastLog)) {
        // 旧存档没有待售库存：把已有的烤鸡流水导入待售仓（未售出）。
        s.roastStock = s.roastLog.map(function (e) {
          const fromLog = legacyRecipeByKey.get([e.t, e.diff, e.stage, e.n].join('|'));
          return { t: e.t, diff: e.diff, stage: e.stage, n: e.n, duck: e.duck || '小鸡',
            recipe: RECIPE_BY_ID[e.recipe] ? e.recipe : (fromLog || legacyRecipeId(e.diff, e.stage, e.n)), soldAt: 0, soldPrice: 0 };
        });
      }
      s.coins = Math.max(0, Math.floor(Number(o.coins) || 0));
      s.reviveCoins = Math.max(0, Math.floor(Number(o.reviveCoins) || 0));
      s.passCoins = Math.max(0, Math.floor(Number(o.passCoins) || 0));
      s.passClears = cleanTimeMap(o.passClears);
      if (Array.isArray(o.economyLog)) {
        s.economyLog = o.economyLog.filter(function (e) { return e && typeof e === 'object' && typeof e.kind === 'string'; }).slice(-2000);
      }
    if (SILENT_MODE) s.sound = false;
    else s.sound = o.sound !== false;
      s.lockedHints = o.lockedHints !== false;
      s.tilt = o.tilt !== false;
      if (o.recipes && typeof o.recipes === 'object') {
        for (const r of RECIPES) {
          const v = Number(o.recipes[r.id]);
          if (Number.isFinite(v) && v > 0) s.recipes[r.id] = Math.min(999999, Math.floor(v));
        }
      }
      if (Array.isArray(o.recipeLog)) {
        s.recipeLog = o.recipeLog.filter(function (e) {
          return e && Number.isFinite(e.t) && RECIPES.some(function (r) { return r.id === e.recipe; });
        }).slice(-1000);
      }
      s.cycle = Number.isInteger(o.cycle) && o.cycle >= 1 && o.cycle <= TOTAL_CYCLES ? o.cycle : 1;
      s.tutorialSeen = o.tutorialSeen === true;
      s.allDone = o.allDone === true;
      s.cycleStartedAt = Number.isFinite(o.cycleStartedAt) ? Number(o.cycleStartedAt) : Date.now();
      s.cycleTimes = cleanTimeMap(o.cycleTimes);
      s.cycleSignatures = cleanSigMap(o.cycleSignatures);
      if (o.dadStats && typeof o.dadStats === 'object') {
        for (const k of ['visits', 'defeated', 'stolen']) {
          const v = Number(o.dadStats[k]);
          if (Number.isFinite(v) && v >= 0) s.dadStats[k] = Math.min(9999999, Math.floor(v));
        }
      }
      if (Array.isArray(o.archives)) {
        s.archives = o.archives.filter(function (a) { return a && Number.isInteger(a.cycle) && a.cycle >= 1; }).slice(-TOTAL_CYCLES);
      }
    } catch (e) { /* localStorage 不可用时，只影响持久化，不影响游玩 */ }
    return s;
  }

  function persistSave() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); return true; } catch (e) { return false; }
  }

  function roastTotal() {
    let n = 0;
    for (const k of Object.keys(save.roastByLevel)) n += save.roastByLevel[k].count || 0;
    return n;
  }
  function rescuedTotal() {
    let n = 0;
    for (const d of DIFF_ORDER) n += save.progress[d] || 0;
    return n;
  }
  function isCycleComplete() {
    for (const d of DIFF_ORDER) if ((save.progress[d] || 0) < STAGES_PER_DIFF) return false;
    return true;
  }
  function cycleClearedTotal() {
    let n = 0;
    for (const d of DIFF_ORDER) n += Math.min(STAGES_PER_DIFF, save.progress[d] || 0);
    return n;
  }
  function nextUnfinishedDifficulty(afterId) {
    const start = Math.max(0, DIFF_ORDER.indexOf(afterId || save.difficulty));
    for (let k = 1; k <= DIFF_ORDER.length; k++) {
      const d = DIFF_ORDER[(start + k) % DIFF_ORDER.length];
      if ((save.progress[d] || 0) < STAGES_PER_DIFF) return d;
    }
    return null;
  }
  function pad2(n) { return n < 10 ? '0' + n : String(n); }
  function fmtTime(t, withSec) {
    if (!t) return '—';
    const d = new Date(t);
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' +
      pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + (withSec ? ':' + pad2(d.getSeconds()) : '');
  }
  function fmtClearTime(ms) {
    ms = Math.max(0, Number(ms) || 0);
    if (ms >= 3600000) return fmtDuration(ms);
    if (ms < 60000) return (ms / 1000).toFixed(1) + ' 秒';
    const totalSec = Math.round(ms / 1000);
    return Math.floor(totalSec / 60) + ' 分 ' + (totalSec % 60) + ' 秒';
  }
  // 成菜鸡的出售价：做法底价 × 获得时间系数 × 同配方累计获得数系数。
  function roastPrice(item, at) {
    const recipe = RECIPE_BY_ID[item.recipe] || RECIPES[0];
    const base = RECIPE_PRICE[recipe.id] || 20;
    const now = at || Date.now();
    const ageMs = Math.max(0, now - (Number(item.t) || now));
    let timeMul = 1, timeLabel = '3 天内 · 原价';
    if (ageMs < 3600000) { timeMul = 1.2; timeLabel = '刚出锅 1 小时内 · +20%'; }
    else if (ageMs < 86400000) { timeMul = 1.1; timeLabel = '24 小时内 · +10%'; }
    else if (ageMs > 259200000) { timeMul = 0.85; timeLabel = '超过 3 天 · -15%'; }
    const sameCount = Math.max(1, Math.floor(Number(save.recipes[recipe.id]) || 1));
    let sameMul = 1, sameLabel = '同类第 2–3 只 · 原价';
    if (sameCount === 1) { sameMul = 1.2; sameLabel = '同类第 1 只 · +20%'; }
    else if (sameCount <= 3) { sameMul = 1; sameLabel = '同类第 2–3 只 · 原价'; }
    else if (sameCount <= 6) { sameMul = 0.85; sameLabel = '同类第 4–6 只 · -15%'; }
    else { sameMul = 0.65; sameLabel = '同类第 7 只起 · -35%'; }
    const price = Math.max(1, Math.round(base * timeMul * sameMul));
    return { recipe: recipe, base: base, timeMul: timeMul, timeLabel: timeLabel, sameCount: sameCount,
      sameMul: sameMul, sameLabel: sameLabel, price: price };
  }
  function addEconomyLog(entry) {
    entry.t = entry.t || Date.now();
    entry.cycle = save.cycle;
    save.economyLog.push(entry);
    if (save.economyLog.length > 2000) save.economyLog.splice(0, save.economyLog.length - 2000);
  }
  function walletHtml() {
    return '<div class="wallet-row"><span>🪙 代币 <b>' + save.coins + '</b></span>' +
      '<span>💗 复活币 <b>' + save.reviveCoins + '</b></span>' +
      '<span>🎫 通关币 <b>' + save.passCoins + '</b></span></div>';
  }
  function economyLogHtml(e) {
    const dn = DIFFS[e.diff] ? DIFFS[e.diff].name : (e.diff || '');
    if (e.kind === 'sale') {
      const r = RECIPE_BY_ID[e.recipe];
      return fmtTime(e.t, true) + ' · 卖出 ' + (r ? r.method + '·' + r.name : (e.recipeName || e.recipe)) +
        ' +' + e.price + ' 代币 <small>（底价 ' + e.base + ' × 时效 ' + e.timeMul + ' × 同类 ' + e.sameMul + '）</small>';
    }
    if (e.kind === 'buy-revive') return fmtTime(e.t, true) + ' · 花 ' + e.coinsSpent + ' 代币 → 复活币 +1（余 ' + e.reviveAfter + '）';
    if (e.kind === 'buy-pass') return fmtTime(e.t, true) + ' · 花 ' + e.reviveSpent + ' 复活币 → 通关币 +1（余 ' + e.passAfter + '）';
    if (e.kind === 'revive-use') return fmtTime(e.t, true) + ' · ' + dn + ' 第 ' + e.stage + ' 关用复活币续命（余 ' + e.reviveAfter + '）';
    if (e.kind === 'pass-clear') return fmtTime(e.t, true) + ' · ' + dn + ' 第 ' + e.stage + ' 关用通关币通过（用 1 枚，余 ' + e.passAfter + '）';
    return fmtTime(e.t, true) + ' · ' + e.kind;
  }
  function sellRoast(index) {
    const item = save.roastStock[index];
    if (!item || item.soldAt) return null;
    const p = roastPrice(item);
    const oldLogLen = save.economyLog.length;
    item.soldAt = Date.now();
    item.soldPrice = p.price;
    save.coins += p.price;
    addEconomyLog({
      kind: 'sale', recipe: item.recipe, recipeName: p.recipe.name, diff: item.diff, stage: item.stage, n: item.n,
      gotAt: item.t, base: p.base, timeMul: p.timeMul, sameCount: p.sameCount, sameMul: p.sameMul,
      price: p.price, coinsAfter: save.coins,
    });
    if (!persistSave()) {
      item.soldAt = 0; item.soldPrice = 0; save.coins -= p.price; save.economyLog.length = oldLogLen;
      return null;
    }
    updateHome();
    return p;
  }
  function sellAllRoasts() {
    let count = 0, total = 0;
    for (let i = 0; i < save.roastStock.length; i++) {
      if (save.roastStock[i].soldAt) continue;
      const p = sellRoast(i);
      if (p) { count++; total += p.price; }
    }
    return { count: count, total: total };
  }
  function buyReviveCoin() {
    if (save.coins < ECON.reviveCost) return false;
    const oldLogLen = save.economyLog.length;
    save.coins -= ECON.reviveCost;
    save.reviveCoins += 1;
    addEconomyLog({ kind: 'buy-revive', coinsSpent: ECON.reviveCost, coinsAfter: save.coins, reviveAfter: save.reviveCoins });
    if (!persistSave()) {
      save.coins += ECON.reviveCost; save.reviveCoins -= 1; save.economyLog.length = oldLogLen;
      return false;
    }
    updateHome();
    return true;
  }
  function buyPassCoin() {
    if (save.reviveCoins < ECON.passReviveCost) return false;
    const oldLogLen = save.economyLog.length;
    save.reviveCoins -= ECON.passReviveCost;
    save.passCoins += 1;
    addEconomyLog({ kind: 'buy-pass', reviveSpent: ECON.passReviveCost, reviveAfter: save.reviveCoins, passAfter: save.passCoins });
    if (!persistSave()) {
      save.reviveCoins += ECON.passReviveCost; save.passCoins -= 1; save.economyLog.length = oldLogLen;
      return false;
    }
    updateHome();
    return true;
  }
  function attemptFor(diff, stage) {
    const row = save.roastByLevel[diff + ':' + stage];
    return 1 + ((row && row.count) || 0);
  }
  function duckFor(diff, stage, attempt, ev) {
    ev = ev || DG.eventForStage(diff, stage, save.cycle);
    const sp = ev.special;
    if (sp) return { name: sp.name, special: sp, look: sp.look };
    const idx = (stage * 7 + DIFF_ORDER.indexOf(diff) * 5 + attempt - 1) % DUCK_NAMES.length;
    return { name: DUCK_NAMES[idx], special: null, look: '' };
  }
  function nextStageFor(diff) { return (save.progress[diff] || 0) + 1; }

  /* ------------------------------------------------------------------
     WebAudio 合成的小音效（没有外部音频文件）
     ------------------------------------------------------------------ */
  let actx = null;
  function getAudio() {
    if (SILENT_MODE) return null;
    if (!save || !save.sound) return null;
    try {
      if (!actx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        actx = new AC();
      }
      if (actx.state === 'suspended') actx.resume();
      return actx;
    } catch (e) { return null; }
  }

  function tone(freq, start, dur, vol, type, endFreq) {
    const ac = getAudio(); if (!ac) return;
    try {
      const t0 = ac.currentTime + (start || 0);
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type || 'triangle';
      o.frequency.setValueAtTime(freq, t0);
      if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, t0 + dur);
      g.gain.setValueAtTime(0.00008, t0);
      g.gain.linearRampToValueAtTime(vol || 0.05, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.00008, t0 + dur);
      o.connect(g); g.connect(ac.destination);
      o.start(t0); o.stop(t0 + dur + 0.035);
    } catch (e) {}
  }

  function sfx(name) {
    if (!save.sound) return;
    switch (name) {
      case 'click': tone(560, 0, .055, .035, 'triangle', 760); break;
      case 'error': tone(175, 0, .09, .04, 'square', 125); tone(140, .06, .12, .035, 'square', 95); break;
      case 'pop': tone(320, 0, .075, .045, 'triangle', 660); break;
      case 'creak': tone(120, 0, .12, .026, 'sawtooth', 84); break;
      case 'drop': tone(150, 0, .22, .05, 'sine', 53); break;
      case 'land': tone(380, 0, .06, .038, 'sine', 300); break;
      case 'match': tone(660, 0, .09, .045); tone(880, .065, .09, .04); tone(1320, .13, .14, .045); break;
      case 'shuffle': tone(420, 0, .07, .03, 'triangle', 880); tone(520, .06, .08, .03, 'triangle', 1020); tone(300, .13, .09, .03, 'triangle', 620); break;
      case 'win': [523, 659, 784, 1047, 1319, 1568].forEach(function (f, i) { tone(f, i * .105, .22, .045, 'triangle'); }); break;
      case 'lose': tone(330, 0, .16, .045, 'triangle', 262); tone(262, .15, .17, .045, 'triangle', 196); tone(196, .31, .26, .045, 'triangle', 131); break;
      case 'select': tone(430, 0, .06, .035, 'sine', 640); tone(640, .07, .09, .028, 'triangle', 880); break;
      case 'start': tone(392, 0, .1, .038, 'triangle', 523); tone(523, .09, .1, .038, 'triangle', 659); tone(659, .18, .18, .04, 'triangle', 988); break;
      case 'open': tone(520, 0, .06, .025, 'sine', 780); break;
      case 'close': tone(480, 0, .06, .022, 'sine', 300); break;
      case 'theft': tone(180, 0, .09, .04, 'sawtooth', 140); tone(250, .08, .08, .03, 'square', 170); tone(170, .16, .1, .025, 'sawtooth', 90); break;
      case 'shatter': tone(150, 0, .1, .05, 'square', 72); tone(410, .015, .055, .035, 'triangle', 230); tone(770, .045, .045, .026, 'square', 240); tone(96, .11, .2, .04, 'sine', 45); break;
      case 'rescue': [392, 523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * .055, .16, .045, 'square'); }); tone(1568, .3, .24, .04, 'triangle'); break;
      case 'scold': tone(660, 0, .05, .032, 'square', 610); tone(540, .07, .05, .032, 'square', 490); tone(760, .14, .08, .03, 'triangle', 920); break;
      case 'summary': [523, 659, 784].forEach(function (f, i) { tone(f, i * .09, .17, .04, 'triangle'); }); [1047, 1319, 1568].forEach(function (f, i) { tone(f, .28 + i * .085, .25, .038, 'sine'); }); break;
      case 'archive': tone(330, 0, .07, .03, 'square', 520); tone(700, .06, .09, .03, 'sine', 990); break;
      case 'cycle': [523, 659, 784, 1047, 1319, 1568, 2093].forEach(function (f, i) { tone(f, i * .08, .3, .04, 'triangle'); }); break;
      case 'final': [523, 659, 784, 1047, 1319, 1568, 2093, 2637].forEach(function (f, i) { tone(f, i * .11, .38, .045, 'triangle'); }); break;
    }
  }

  /* ------------------------------------------------------------------
     主题背景音乐：八个主题各一段 WebAudio 合成旋律（离线、不占文件）
     ------------------------------------------------------------------ */
  const BGM_TRACKS = {
    easy:   { root:72, step:.62, wave:'sine', dur:.76, vol:.016, seq:[0,null,4,null,7,null,9,null,7,null,4,null,2,null,0,null], bass:[0,-5,-7,-5], bassEvery:8, pad:[0,4,7], padEvery:16 },
    normal: { root:67, step:.58, wave:'triangle', dur:.72, vol:.015, seq:[0,null,4,null,7,null,11,null,9,null,7,null,4,null,2,null], bass:[0,-3,-7,-3], bassEvery:8, pad:[0,4,7], padEvery:16 },
    hard:   { root:69, step:.66, wave:'sine', dur:.85, vol:.016, seq:[0,null,3,null,7,null,8,null,7,null,3,null,2,null,0,null], bass:[0,-4,-7,-5], bassEvery:8, pad:[0,3,7], padEvery:16 },
    hell:   { root:62, step:.60, wave:'sine', dur:.78, vol:.015, seq:[0,null,3,null,7,null,10,null,12,null,10,null,7,null,3,null], bass:[0,-5,-7,-5], bassEvery:8, pad:[0,3,7], padEvery:16 },
    oil:    { root:65, step:.58, wave:'sine', dur:.74, vol:.015, seq:[0,null,4,null,7,null,9,null,12,null,9,null,7,null,4,null], bass:[0,-5,-7,-5], bassEvery:8, pad:[0,4,7], padEvery:16 },
    steam:  { root:74, step:.68, wave:'sine', dur:.9, vol:.017, seq:[0,null,4,null,7,null,9,null,12,null,9,null,7,null,4,null], bass:[0,-5,-7,-5], bassEvery:8, pad:[0,4,7], padEvery:16 },
    stew:   { root:60, step:.65, wave:'triangle', dur:.82, vol:.016, seq:[0,null,4,null,7,null,9,null,7,null,5,null,4,null,2,null], bass:[0,-5,-7,-5], bassShift:-12, bassEvery:8, pad:[0,4,7], padEvery:16 },
    sauce:  { root:64, step:.62, wave:'sine', dur:.8, vol:.016, seq:[0,null,4,null,7,null,11,null,9,null,7,null,4,null,2,null], bass:[0,-5,-7,-5], bassEvery:8, pad:[0,4,7], padEvery:16 },
  };
  let bgmTheme = null, bgmTimer = null, bgmStep = 0, bgmNext = 0, bgmScheduled = 0;
  function bgmHz(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }
  function stopBgm() {
    if (bgmTimer) clearInterval(bgmTimer);
    bgmTimer = null; bgmTheme = null; bgmStep = 0; bgmNext = 0;
  }
  function pumpBgm() {
    if (!bgmTheme || !save || !save.sound) return;
    if (screen !== 'game' || !game || game.paused || game.phase !== 'playing' || document.hidden) return;
    const ac = getAudio(); if (!ac) return;
    const tr = BGM_TRACKS[bgmTheme]; if (!tr) return;
    if (bgmNext < ac.currentTime + .05) bgmNext = ac.currentTime + .05;
    let guard = 0;
    while (bgmNext < ac.currentTime + 1.4 && guard++ < 16) {
      const i = bgmStep % tr.seq.length;
      const when = bgmNext - ac.currentTime;
      if (tr.seq[i] != null) tone(bgmHz(tr.root + tr.seq[i]), when, tr.dur, tr.vol, tr.wave);
      const be = tr.bassEvery || 4;
      if (i % be === 0) {
        const bo = tr.bass[Math.floor(i / be) % tr.bass.length];
        if (bo != null) tone(bgmHz(tr.root + bo + (tr.bassShift || -24)), when, tr.step * 2.9, .008, 'sine');
      }
      if (tr.pad && i % (tr.padEvery || 16) === 0) {
        for (const po of tr.pad) tone(bgmHz(tr.root - 12 + po), when, tr.step * 8, .005, 'sine');
      }
      bgmStep++; bgmNext += tr.step; bgmScheduled++;
    }
  }
  function startBgm(themeKey) {
    if (SILENT_MODE) return;
    if (!BGM_TRACKS[themeKey] || !save || !save.sound || screen !== 'game') return;
    if (bgmTimer) clearInterval(bgmTimer);
    bgmTheme = themeKey; bgmStep = 0; bgmNext = 0; bgmScheduled = 0;
    pumpBgm();
    bgmTimer = setInterval(pumpBgm, 160);
  }
  function syncBgm() {
    if (save && save.sound && screen === 'game' && game && game.phase === 'playing') startBgm(stageTheme(game.stage).key);
    else stopBgm();
  }

  /* ------------------------------------------------------------------
     弹窗
     ------------------------------------------------------------------ */
  function showModal(html, type) {
    els.modalCard.innerHTML = html;
    els.modalCard.scrollTop = 0;
    els.modalWrap.classList.remove('hidden');
    sfx('open');
    modalType = type;
    if (game && !game.paused) { game.paused = true; modalPausedGame = true; }
  }

  function closeModal() {
    if (els.modalWrap.classList.contains('hidden')) return;
    els.modalWrap.classList.add('hidden');
    els.modalCard.innerHTML = '';
    modalType = null;
    if (game && modalPausedGame) game.paused = false;
    modalPausedGame = false;
    sfx('close');
  }

  function modalHead(title) {
    return '<div class="modal-head"><h2 class="modal-title">' + title + '</h2>' +
      '<button class="modal-close" data-action="close" aria-label="关闭">×</button></div>';
  }

  function openSettings() {
    const inGame = screen === 'game' && !!game;
    const html = modalHead(inGame ? '暂停' : '设置') +
      '<div class="toggle-row"><div>静音 <small>打开后关闭全部音效和主题背景音乐（右上角 ♪ 也能切换）</small></div>' +
      '<button class="switch ' + (!save.sound ? 'on' : '') + '" data-action="toggle-sound" aria-label="静音开关" aria-pressed="' + (!save.sound) + '"></button></div>' +
      '<div class="toggle-row"><div>🌐 Language <small>界面语言 · 切换后自动刷新</small></div>' +
      '<select id="langSelect" aria-label="Language">' +
      [['zh', '简体中文'], ['en', 'English'], ['ja', '日本語'], ['ko', '한국어'], ['ru', 'Русский']].map(function (l) {
        return '<option value="' + l[0] + '"' + ((window.DSHI18N ? window.DSHI18N.current() : 'zh') === l[0] ? ' selected' : '') + '>' + l[1] + '</option>';
      }).join('') + '</select></div>' +
      '<div class="toggle-row"><div>📱 体感倾斜 <small>倾斜手机，木板会跟着握持方向偏转</small></div>' +
      '<button class="switch ' + (save.tilt ? 'on' : '') + '" data-action="toggle-tilt" aria-label="体感倾斜开关" aria-pressed="' + !!save.tilt + '"></button></div>' +
      '<div class="toggle-row"><div>锁住的钉子提示 <small>' + (save.lockedHints ? '显示小锁标记；点到被压住的钉子正常提示' : '已隐藏小锁；误点被压住的钉子会变红并左右晃动') + '</small></div>' +
      '<button class="switch ' + (save.lockedHints ? 'on' : '') + '" data-action="toggle-lock-hint" aria-label="锁住的钉子提示显示或隐藏" aria-pressed="' + save.lockedHints + '"></button></div>' +
      '<div class="toggle-row"><div>我的进度 <small>只保存在这台设备的浏览器里</small></div><b style="color:#ffd15a">第 ' + save.cycle + '/' + TOTAL_CYCLES + ' 周期 · 救 ' + rescuedTotal() + ' · 烤 ' + roastTotal() + '</b></div>' +
      (inGame ? '<div class="modal-actions"><button class="m-btn gold" data-action="close">继续游戏</button>' +
        '<button class="m-btn" data-action="restart">重玩本关</button></div>' : '') +
      '<div class="modal-actions"><button class="m-btn" data-action="open-tutorial">妈妈教程</button>' +
      '<button class="m-btn" data-action="open-help">玩法说明</button>' +
      '<button class="m-btn" data-action="open-warehouse" data-tab="roast">烤鸡仓</button>' +
      '<button class="m-btn" data-action="open-warehouse" data-tab="collection">收藏室</button>' +
      '<button class="m-btn" data-action="open-archives">周期档案</button>' +
      (inGame ? '<button class="m-btn red" data-action="go-home">回首页</button>' : '') + '</div>' +
      '<p class="modal-lead" style="margin-top:26px;margin-bottom:0;font-size:24px">' +
      '单机仿制练习版：不分难度，一条主线每 ' + STAGES_PER_DIFF + ' 关一周期，共 ' + TOTAL_CYCLES + ' 周期。每关 4 格卡槽；失败会烤鸡并记进烤鸡仓。</p>';
    showModal(html, 'settings');
  }

  function openHelp() {
    const html = modalHead('怎么玩') +
      '<p class="modal-lead">目标只有一个：<b>把压在小鸡牢房前的木板全部拆掉。</b></p>' +
      '<ul class="rule-list">' +
      '<li><span class="ri">1</span><div><b>点螺丝。</b>没被压住的螺丝会拧松、飞进下方卡槽。</div></li>' +
      '<li><span class="ri">2</span><div><b>相邻同色成对消除。</b>新螺丝进入卡槽后，只和紧挨它前面的槽顶比较：前后相邻两颗颜色相同才会“啪”地消掉；隔着其他颜色不算。</div></li>' +
      '<li><span class="ri">3</span><div><b>拆光木板才救鸡。</b>每块木板有两颗螺丝；两颗都卸掉，木板就会掉下去。全部拆完即可通关。</div></li>' +
      '<li><span class="ri">4</span><div><b>每关 4 格卡槽。</b>卡槽塞满不同颜色就失败。只有前后相邻的同色螺丝会成对消除；隔着颜色不能消，同色螺丝互换也不算另一种解。</div></li>' +
      '<li><span class="ri">5</span><div><b>先拆上层。</b>带小锁标记的螺丝被上层木板压住；把上层木板拆松（掉一颗就不再挡），或者整块拆掉。</div></li>' +
      '<li><span class="ri">6</span><div><b>绳结钉子（第 17、57、97…关）。</b>原版从第 17 关起每 40 关启用；两颗螺丝被一条麻绳连着，拆掉一端，另一端会被带得左右摇晃。不用甩手机，轻轻点就好。</div></li>' +
      '<li><span class="ri">7</span><div><b>失败变成菜谱！</b>每失败一次，当前关卡的那只鸡就会被做成一道菜（油炸、火烧、空气炸锅、蒸、煮、焖、煎等，共 ' + RECIPES.length + ' 种），并记进「烤鸡仓」和「失败菜谱」。下一只会刷新成新的一只，直到你过关。</div></li>' +
      '<li><span class="ri">8</span><div><b>收藏鸡与老魔豆鸡。</b>收藏鸡随机出现：帅气鸡、黄金鸡、大厨鸡等 ' + SPECIALS.length + ' 只。救下后进「收藏室」。<b>老魔豆鸡不能收藏</b>：他会偷走一对同色钉子，你过关后他就飞走。</div></li>' +
      '<li><span class="ri">🍳</span><div><b>主题菜谱线索。</b>每 25 关换一套主题：' + BG_ROTATION.map(function (t) { return t.name + '（' + t.hint + '）'; }).join('、') + '。每套主题还有自己的背景音乐，失败时从当前主题的菜谱池掉落，画面会写明这次是什么菜。</div></li>' +
      '<li><span class="ri">9</span><div><b>' + STAGES_PER_DIFF + ' 关一个周期。</b>一条主线共 ' + STAGES_PER_DIFF + ' 关；打完后弹出成绩单，归档后再换一批和上周期重复度低于 35% 的新关卡，一共 8 个周期。</div></li>' +
      '</ul>' +
      '<p class="modal-lead" style="margin-top:22px;font-size:24px;color:#9bb7c0">道具：消除 ×3、打乱 ×3、提示不限。消除会清掉卡槽顶 + 一颗同色螺丝；打乱会重新配色并保证仍可通关。</p>' +
      '<div class="modal-actions"><button class="m-btn gold" data-action="close">知道啦，去救鸡！</button></div>';
    showModal(html, 'help');
  }

  function openWarehouse(tab) {
    currentWhTab = tab === 'collection' ? 'collection' : tab === 'shop' ? 'shop' : 'roast';
    let body = '';
    if (currentWhTab === 'roast') {
      const keys = Object.keys(save.roastByLevel).map(function (key) {
        const parts = key.split(':'), v = save.roastByLevel[key];
        return { key: key, diff: parts[0], stage: Number(parts[1]), count: v.count, firstAt: v.firstAt, lastAt: v.lastAt };
      }).sort(function (a, b) { return b.lastAt - a.lastAt; });
      body += '<p class="wh-summary">第 ' + save.cycle + ' 周期 · 已烤了 <b>' + roastTotal() + '</b> 只鸡，来自 <b>' + keys.length + '</b> 个关卡。<br>同关失败一次就刷新一只，烤到过关为止。</p>';
      const unsoldIndexes = [];
      for (let si = 0; si < save.roastStock.length; si++) if (!save.roastStock[si].soldAt) unsoldIndexes.push(si);
      let stockTotal = 0;
      const priceNow = Date.now();
      for (const si of unsoldIndexes) stockTotal += roastPrice(save.roastStock[si], priceNow).price;
      if (unsoldIndexes.length) {
        let sellRows = '';
        for (let k = 0; k < Math.min(8, unsoldIndexes.length); k++) {
          const si = unsoldIndexes[unsoldIndexes.length - 1 - k], it = save.roastStock[si];
          const p = roastPrice(it, priceNow), rr = p.recipe, dn = DIFFS[it.diff] ? DIFFS[it.diff].name : it.diff;
          sellRows += '<div class="sell-row"><div class="sr-main"><b>' + rr.icon + ' ' + rr.method + ' · ' + rr.name + '</b><span>+' + p.price + ' 代币</span>' +
            '<div class="sr-sub">' + dn + ' 第 ' + it.stage + ' 关 · 第 ' + it.n + ' 只 · 获得 ' + fmtTime(it.t, true) + '</div>' +
            '<div class="sr-formula">底价 ' + p.base + ' × 时效 ' + p.timeMul + '（' + p.timeLabel + '）× 同类 ' + p.sameMul + '（' + p.sameLabel + '，累计 ' + p.sameCount + ' 只）</div>' +
            '<button class="sell-row-btn" data-action="sell-roast" data-index="' + si + '">卖出 +' + p.price + '</button></div></div>';
        }
        body += '<div class="sell-box"><div class="sell-head"><span>🧾 可出售的成菜鸡 <b>' + unsoldIndexes.length + '</b> 只 · 预计 <b>' + stockTotal + '</b> 代币</span>' +
          '<button class="m-btn gold sell-all" data-action="sell-all-roast">全部卖出 +' + stockTotal + '</button></div>' + sellRows +
          (unsoldIndexes.length > 8 ? '<p class="sell-hint">只列出最新 8 只，其余用「全部卖出」。</p>' : '') +
          '<p class="sell-hint">价格 = 获得方式底价 × 获得时间系数 × 同配方累计获得数系数。去「💰 交易所」可把代币换成复活币，再换通关币。</p></div>';
      }
      let recipeBook = '<div class="recipe-book"><div class="rb-head">📖 失败菜谱收集 <b>' + Object.keys(save.recipes).length + ' / ' + RECIPES.length + '</b> <small>每失败一次，学会一道家常菜</small></div><div class="rb-grid">';
      for (const rb of RECIPES) {
        const got = save.recipes[rb.id] || 0;
        recipeBook += '<div class="rb-item ' + (got ? 'got' : 'locked') + '"><span>' + rb.icon + '</span><b>' + rb.method + ' · ' + rb.name + '</b><small>' + (got ? '已收集 ' + got + ' 次' : '还没解锁') + '</small></div>';
      }
      body += recipeBook + '</div></div>';
      if (!keys.length) {
        body += '<div class="wh-empty">🍗 烤鸡仓还是空的。<br>卡槽塞满不同颜色，或走到无路可走，<br>小鸡就会变成一只香喷喷的烤鸡。</div>';
      } else {
        let rows = '';
        for (const r of keys) {
          const dn = DIFFS[r.diff] ? DIFFS[r.diff].name : r.diff;
          rows += '<div class="roast-row" title="首次 ' + fmtTime(r.firstAt) + ' · 最近 ' + fmtTime(r.lastAt) + '">' +
            '<span class="rr-badge">🔥</span>' +
            '<div class="rr-main"><div class="rr-name">' + dn + ' · 第 ' + r.stage + ' 关</div>' +
            '<div class="rr-sub">最近 ' + fmtTime(r.lastAt) + (r.firstAt && r.firstAt !== r.lastAt ? ' · 首次 ' + fmtTime(r.firstAt) : '') + '</div></div>' +
            '<div class="rr-count"><b>' + r.count + '</b> 只</div></div>';
        }
        body += '<div class="wh-list">' + rows + '</div>';
      }
      if (save.roastLog.length) {
        const recent = save.roastLog.slice(-6).reverse();
        body += '<div class="wh-logline">烤鸡流水（最近 ' + recent.length + ' 条）：<br>' +
          recent.map(function (e) { return fmtTime(e.t, true) + ' · ' + DIFFS[e.diff].name + ' 第 ' + e.stage + ' 关 · 第 ' + e.n + ' 只 · ' + e.duck; }).join('<br>') +
          '</div>';
      }
    } else if (currentWhTab === 'shop') {
      let ledger = save.economyLog.slice(-12).reverse().map(function (e) {
        return '<div class="econ-log-line">' + economyLogHtml(e) + '</div>';
      }).join('');
      body += walletHtml() +
        '<div class="shop-grid">' +
        '<div class="shop-card"><h3>💗 代币 → 复活币</h3><p>花 <b>' + ECON.reviveCost + '</b> 代币换 <b>1</b> 枚复活币。<br>失败结算时点「用复活币复活」：这只鸡不会被烤熟，重来本关。</p>' +
        '<button class="m-btn gold" data-action="buy-revive" ' + (save.coins < ECON.reviveCost ? 'disabled' : '') + '>兑换 1 枚复活币 · ' + ECON.reviveCost + ' 代币</button></div>' +
        '<div class="shop-card"><h3>🎫 复活币 → 通关币</h3><p>攒够 <b>' + ECON.passReviveCost + '</b> 枚复活币换 <b>1</b> 枚通关币。<br>关卡里点「🎫 通关币」按钮，1 枚直接过当前关。</p>' +
        '<button class="m-btn gold" data-action="buy-pass" ' + (save.reviveCoins < ECON.passReviveCost ? 'disabled' : '') + '>兑换 1 枚通关币 · ' + ECON.passReviveCost + ' 复活币</button></div>' +
        '</div>' +
        '<div class="shop-rule"><b>📐 出售价怎么算</b><br>' +
        '公式：<b>做法底价 × 获得时间系数 × 同配方累计获得数系数</b>（四舍五入）。<br>' +
        '时间：刚出锅 1 小时内 ×1.2；24 小时内 ×1.1；3 天内 ×1；超过 3 天 ×0.85。<br>' +
        '同配方累计：第 1 只 ×1.2；第 2–3 只 ×1；第 4–6 只 ×0.85；第 7 只起 ×0.65。<br>' +
        '底价按菜谱：' + RECIPES.map(function (r) { return r.name + ' ' + (RECIPE_PRICE[r.id] || 20); }).join(' / ') + '。</div>' +
        '<div class="shop-rule"><b>🧾 兑换和过关记录</b><br>120 代币 = 1 复活币；3 复活币 = 1 通关币。每次出售、兑换、复活、通关币过关都记在这里；周期成绩单里也会写“通关币跳过 X 关”。<br>' +
        (ledger || '<span class="econ-log-empty">还没有记录。</span>') + '</div>';
    } else {
      let cells = '';
      for (const sp of SPECIALS) {
        const got = save.collection.includes(sp.id);
        cells += '<div class="col-cell ' + (got ? 'unlocked' : 'locked') + '" data-look="' + sp.look + '">' +
          '<div class="cc-pic">' + Art.gooseSvg('col-' + sp.id, { look: sp.look }) + '</div>' +
          '<div class="cc-name">' + sp.name + '</div>' +
          '<div class="cc-note">' + (got ? sp.title : '未获得<br>' + sp.hint) + '</div>' +
          '<div class="cc-count">' + (got ? '已收藏' : '待解救') + '</div></div>';
      }
      body += '<p class="wh-summary">已收藏 <b>' + save.collection.length + ' / ' + SPECIALS.length + '</b> 只。救下特殊小鸡后，它会带着发型和表情住进这里。</p>' +
        '<div class="col-grid">' + cells + '</div>' +
        '<p class="wh-foot">收藏鸡随机出现：帅气鸡、黄金鸡、妈妈鸡等 ' + SPECIALS.length + ' 只都可能遇见。老魔豆鸡不是收藏品——他来偷钉子，过关后会飞走。</p>';
    }
    const html = modalHead('小鸡仓库') +
      '<div class="wh-tabs">' +
      '<button class="wh-tab ' + (currentWhTab === 'roast' ? 'active' : '') + '" data-action="wh-tab" data-tab="roast">🔥 烤鸡仓 ' + roastTotal() + '</button>' +
      '<button class="wh-tab ' + (currentWhTab === 'collection' ? 'active' : '') + '" data-action="wh-tab" data-tab="collection">✨ 收藏室 ' + save.collection.length + '/' + SPECIALS.length + '</button>' +
      '<button class="wh-tab ' + (currentWhTab === 'shop' ? 'active' : '') + '" data-action="wh-tab" data-tab="shop">💰 交易所</button>' +
      '</div>' + body +
      '<div class="modal-actions"><button class="m-btn gold" data-action="close">关上仓库</button></div>';
    showModal(html, 'warehouse');
  }

  /* ------------------------------------------------------------------
     妈妈教程：原版 vs 我们这一版
     ------------------------------------------------------------------ */
  function openTutorial() {
    save.tutorialSeen = true;
    persistSave();
    const html = modalHead('👩 妈妈教程') +
      '<p class="tut-lead"><b>妈，玩法还是那一个：</b>点螺丝 → 前后相邻同色消掉 → 拆光木板 → 救出小鸡。</p>' +
      '<div class="tut-compare">' +
      '<div class="tut-col old"><h3>原来的《救救我鸭》</h3><ul>' +
      '<li>关卡固定，一关一关往下走。</li>' +
      '<li>卡槽通常每关都一样。</li>' +
      '<li>点错一般就重来。</li>' +
      '<li>没有烤鸡仓、收藏室和周期成绩单。</li>' +
      '</ul></div>' +
      '<div class="tut-col ours"><h3>我这个仿制版</h3><ul>' +
      '<li>不分难度：一条主线共 <b>' + STAGES_PER_DIFF + ' 关</b>，每关都是 <b>4 格卡槽</b>；盘面按原版密度堆满，共 8 个周期。</li>' +
      '<li>每关自动生成，有多种颜色走法；新螺丝只和槽顶比较，前后相邻同色才能消掉，隔着别的颜色不能消；卡槽塞满不同颜色就失败。</li>' +
      '<li>失败会把那只鸡<b>烤熟</b>，记进烤鸡仓；同一关刷新成新的一只，直到过关。</li>' +
      '<li>收藏室有 <b>' + SPECIALS.length + ' 只收藏鸡</b>：妈妈鸡、帅气鸡、黄金鸡等随机出现。老魔豆鸡不能收藏，他来偷钉子，打赢就飞走。</li>' +
      '<li>每 ' + STAGES_PER_DIFF + ' 关有成绩单，之后归档并换上重复度 &lt;35% 的新关卡。8 个周期全部打完会有毕业感谢。</li>' +
      '</ul></div></div>' +
      '<div class="tut-warn"><div class="tut-warn-big">❗️最要紧的一句话：不要用力甩手机！</div>' +
      '<div>这个游戏<b>不用摇、不用甩</b>。把手机放在桌上，用手指轻轻点螺丝就行。眼睛累了就休息一下，不着急。</div></div>' +
      '<div class="modal-actions"><button class="m-btn gold" data-action="close">知道啦，开始救鸡！</button></div>';
    showModal(html, 'tutorial');
  }

  /* ------------------------------------------------------------------
     周期：成绩单 / 归档 / 重复度 / 终章感谢
     ------------------------------------------------------------------ */
  function fmtDuration(ms) {
    const s = Math.max(0, Math.round((ms || 0) / 1000));
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
    if (h) return h + ' 小时 ' + m + ' 分';
    if (m) return m + ' 分 ' + ss + ' 秒';
    return ss + ' 秒';
  }
  function cycleOverlap(pct) {
    if (pct == null) return '首次周期，暂无对比';
    return pct + '% ' + (pct < 35 ? '✓ 低于 35%' : '未达标');
  }
  function trendChart(values, labels, unit) {
    if (!values || values.length < 2) return '';
    const w = 760, h = 154, L = 38, R = 24, T = 28, B = 29;
    const max = Math.max.apply(null, values), min = Math.min.apply(null, values);
    let lo = Math.max(0, Math.floor(min * .9)), hi = Math.ceil(max * 1.08);
    if (hi <= lo) hi = lo + 1;
    const pts = values.map(function (v, i) {
      return { x: L + (w - L - R) * (i / (values.length - 1)), y: T + (h - T - B) * (1 - (v - lo) / (hi - lo)), v: v };
    });
    let grid = '';
    for (let k = 0; k < 3; k++) { const gy = T + (h - T - B) * (k / 2); grid += '<line x1="' + L + '" y1="' + gy + '" x2="' + (w - R) + '" y2="' + gy + '" stroke="rgba(255,255,255,.12)" stroke-width="2"/>'; }
    let dots = '', labelsHtml = '';
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      dots += '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="7" fill="#ffe17a" stroke="#352005" stroke-width="3"/>' +
        '<text x="' + p.x.toFixed(1) + '" y="' + (p.y - 13).toFixed(1) + '" text-anchor="middle" font-size="23" font-weight="800" fill="#fff0b5">' + (unit === 's' ? (Math.round(p.v * 10) / 10) : p.v) + '</text>';
      labelsHtml += '<text x="' + p.x.toFixed(1) + '" y="' + (h - 7) + '" text-anchor="middle" font-size="21" fill="#9ab8c2">' + labels[i] + '</text>';
    }
    const poly = pts.map(function (p) { return p.x.toFixed(1) + ',' + p.y.toFixed(1); }).join(' ');
    const area = pts[0].x.toFixed(1) + ',' + (h - B - 2) + ' ' + poly + ' ' + pts[pts.length - 1].x.toFixed(1) + ',' + (h - B - 2);
    return '<svg class="trend-svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="周期趋势小曲线图">' +
      '<polygon points="' + area + '" fill="rgba(255,209,95,.11)"/>' + grid +
      '<polyline points="' + poly + '" fill="none" stroke="#ffd15f" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>' +
      dots + labelsHtml + '</svg>';
  }
  function buildCycleReport() {
    const roastRows = Object.keys(save.roastByLevel).map(function (key) {
      const parts = key.split(':'), v = save.roastByLevel[key];
      return { key: key, diff: parts[0], stage: Number(parts[1]), count: v.count, lastAt: v.lastAt };
    }).sort(function (a, b) { return b.count - a.count || b.lastAt - a.lastAt; });
    const timeRows = Object.keys(save.cycleTimes).map(function (key) {
      const parts = key.split(':');
      return { key: key, diff: parts[0], stage: Number(parts[1]), ms: save.cycleTimes[key] };
    }).sort(function (a, b) { return b.ms - a.ms; });
    let totalTimeMs = 0;
    for (const t of timeRows) totalTimeMs += t.ms;
    const blockN = Math.ceil(STAGES_PER_DIFF / TIME_BLOCK_SPAN);
    const blockSum = Array(blockN).fill(0), blockCount = Array(blockN).fill(0);
    for (const key of Object.keys(save.cycleTimes)) {
      const parts = key.split(':'), st = Number(parts[1]);
      const block = Math.min(blockN - 1, Math.max(0, Math.floor((st - 1) / TIME_BLOCK_SPAN)));
      blockSum[block] += save.cycleTimes[key]; blockCount[block]++;
    }
    const blockAvgs = blockSum.map(function (s, i) { return blockCount[i] ? Math.round(s / blockCount[i] / 100) / 10 : 0; });
    const prev = save.archives.length ? save.archives[save.archives.length - 1] : null;
    let repetitionPct = null;
    if (prev && prev.signatures) {
      const prevSet = new Set(Object.values(prev.signatures));
      const curVals = Object.values(save.cycleSignatures);
      let same = 0;
      for (const v of curVals) if (prevSet.has(v)) same++;
      repetitionPct = curVals.length ? Math.round((same * 1000) / curVals.length) / 10 : 0;
    }
    const econRows = (save.economyLog || []).filter(function (e) { return e.cycle === save.cycle; });
    const soldRows = econRows.filter(function (e) { return e.kind === 'sale'; });
    let coinsEarned = 0;
    for (const e of soldRows) coinsEarned += Number(e.price) || 0;
    const boughtRevive = econRows.filter(function (e) { return e.kind === 'buy-revive'; }).length;
    const boughtPass = econRows.filter(function (e) { return e.kind === 'buy-pass'; }).length;
    const usedRevive = econRows.filter(function (e) { return e.kind === 'revive-use'; }).length;
    const usedPass = econRows.filter(function (e) { return e.kind === 'pass-clear'; }).length;
    return {
      cycle: save.cycle, startedAt: save.cycleStartedAt, finishedAt: Date.now(),
      cleared: cycleClearedTotal(), collectionIds: save.collection.slice(), collectionCount: save.collection.length,
      roastTotal: roastTotal(), roastByLevel: JSON.parse(JSON.stringify(save.roastByLevel)),
      mostRoasted: roastRows[0] || null, longest: timeRows[0] || null, shortest: timeRows.length ? timeRows[timeRows.length - 1] : null,
      totalTimeMs: totalTimeMs, blockAvgs: blockAvgs,
      dadStats: Object.assign({}, save.dadStats), repetitionPct: repetitionPct,
      signatures: Object.assign({}, save.cycleSignatures),
      passClears: Object.keys(save.passClears || {}).length,
      soldRoasts: soldRows.length, coinsEarned: coinsEarned, boughtRevive: boughtRevive,
      boughtPass: boughtPass, usedRevive: usedRevive, usedPass: usedPass,
      economyLog: JSON.parse(JSON.stringify(econRows)),
    };
  }
  function levelLabel(row) {
    if (!row) return '—';
    return (DIFFS[row.diff] ? DIFFS[row.diff].name : row.diff) + ' · 第 ' + row.stage + ' 关';
  }
  function dateOnly(t) { return fmtTime(t); }
  function cycleReportHtml(report) {
    const collectedNames = report.collectionIds.map(function (id) { return SPECIAL_BY_ID[id] ? SPECIAL_BY_ID[id].name : id; });
    const topRoast = report.mostRoasted
      ? '<b>' + levelLabel(report.mostRoasted) + '</b> —— 烤了 <b>' + report.mostRoasted.count + '</b> 只'
      : '<b>一只都没烤！</b> 妈妈太厉害了';
    const longest = report.longest
      ? '<b>' + levelLabel(report.longest) + '</b> —— 用时 <b>' + fmtDuration(report.longest.ms) + '</b>'
      : '<b>还没有记录</b>';
    const shortest = report.shortest
      ? '<b>' + levelLabel(report.shortest) + '</b> —— 用时 <b>' + fmtDuration(report.shortest.ms) + '</b>'
      : '<b>还没有记录</b>';
    const blockLabels = Array.from({ length: report.blockAvgs.length }, function (_, i) { return ((i * TIME_BLOCK_SPAN + 1) + '–' + Math.min(STAGES_PER_DIFF, (i + 1) * TIME_BLOCK_SPAN)); });
    const trend = report.blockAvgs && report.blockAvgs.some(function (v) { return v > 0; })
      ? '<div class="trend-box"><div class="trend-title">📈 每 ' + TIME_BLOCK_SPAN + ' 关平均用时（秒）的小曲线</div>' + trendChart(report.blockAvgs, blockLabels, 's') + '</div>'
      : '';
    return '<div class="cycle-headline"><div class="cycle-big">' + STAGES_PER_DIFF + ' / ' + STAGES_PER_DIFF + '</div><div class="cycle-sub">一条主线 · ' + STAGES_PER_DIFF + ' 关 · 全部通关！<br>妈妈辛苦啦，这是你的第 ' + report.cycle + ' 周期成绩单。</div></div>' +
      '<div class="cycle-grid">' +
      '<div class="cs-tile cs-rescue"><span>🦆 救出小鸡</span><b>' + report.cleared + '<small> 只</small></b></div>' +
      '<div class="cs-tile cs-collect"><span>✨ 收藏鸡</span><b>' + report.collectionCount + '<small> / ' + SPECIALS.length + '</small></b></div>' +
      '<div class="cs-tile cs-roast"><span>🔥 烤熟小鸡</span><b>' + report.roastTotal + '<small> 只</small></b></div>' +
      '</div>' +
      '<div class="cycle-highlight"><div class="ch-ico">🔥</div><div><div class="ch-label">烧得最多的一关</div><div class="ch-val">' + topRoast + '</div></div></div>' +
      '<div class="cycle-highlight"><div class="ch-ico">⏱</div><div><div class="ch-label">用时最长的一关</div><div class="ch-val">' + longest + '</div></div></div>' +
      '<div class="cycle-highlight"><div class="ch-ico">⚡</div><div><div class="ch-label">用时最短的一关</div><div class="ch-val">' + shortest + '</div></div></div>' +
      trend +
      '<div class="cycle-meta">本周期总用时：<b>' + fmtDuration(report.totalTimeMs) + '</b><br>' +
      '收藏到的小鸡：<b>' + (collectedNames.length ? collectedNames.join('、') : '还没收集到，没事，下周期再来！') + '</b><br>' +
      '老魔豆鸡来过 <b>' + report.dadStats.visits + '</b> 次，被赶走 <b>' + report.dadStats.defeated + '</b> 次，偷走 <b>' + report.dadStats.stolen + '</b> 颗钉子。<br>' +
      '与上一周期重复度：<b>' + cycleOverlap(report.repetitionPct) + '</b><br>' +
      '<span class="cycle-date">开始 ' + dateOnly(report.startedAt) + ' · 归档 ' + dateOnly(report.finishedAt) + '</span></div>' +
      '<div class="cycle-econ">💱 经济记录：出售成菜鸡 <b>' + report.soldRoasts + '</b> 只，得 <b>' + report.coinsEarned + '</b> 代币；' +
      '换入复活币 <b>' + report.boughtRevive + '</b> 枚、用掉 <b>' + report.usedRevive + '</b> 枚；' +
      '换入通关币 <b>' + report.boughtPass + '</b> 枚、用掉 <b>' + report.usedPass + '</b> 枚。<br>' +
      '🎫 通关币跳过 <b>' + report.passClears + '</b> 关（这些关不计入最长/最短用时）。</div>' +
      '<p class="cycle-next-note">📦 收下成绩单后，系统会把这一周期打包存进「周期档案」，再换一批新关卡（新种子，重复度低于 35%）。</p>';
  }
  function openCycleSummary() {
    if (!isCycleComplete()) { showToast(STAGES_PER_DIFF + ' 关全部通关后，就会弹出周期成绩单。', 2200); return; }
    const report = buildCycleReport();
    const action = save.cycle >= TOTAL_CYCLES ? '领取毕业感谢' : '归档本周期 · 开启第 ' + (save.cycle + 1) + ' 周期';
    showModal(modalHead('🎊 第 ' + save.cycle + ' 周期通关啦！') + cycleReportHtml(report) +
      '<div class="modal-actions"><button class="m-btn" data-action="download-cycle">⬇ 下载本周期成绩单</button>' +
      '<button class="m-btn gold" data-action="archive-cycle">📦 ' + action + '</button></div>', 'cycle-summary');
    sfx('summary');
  }
  function downloadCycleArchive() {
    const report = buildCycleReport();
    try {
      const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = '救救小鸡-第' + report.cycle + '周期-成绩单.json';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1200);
      showToast('成绩单已经打包下载啦！', 1600);
    } catch (e) { showToast('这个浏览器不让下载，没关系，归档还在本机。', 1800); }
    sfx('archive');
  }
  function archiveCycle() {
    if (!isCycleComplete()) return;
    const finished = save.cycle;
    const report = buildCycleReport();
    save.archives.push(report);
    if (finished >= TOTAL_CYCLES) {
      save.allDone = true;
      persistSave();
      goHome();
      sfx('final');
      openFinalThanks();
      return;
    }
    save.cycle = finished + 1;
    save.progress = { normal: 0 };
    save.collection = [];
    save.roastByLevel = {}; save.roastLog = [];
    save.cycleTimes = {}; save.passClears = {}; save.cycleSignatures = {};
    save.dadStats = { visits: 0, defeated: 0, stolen: 0 };
    save.cycleStartedAt = Date.now();
    save.difficulty = 'normal';
    persistSave();
    goHome();
    sfx('cycle');
    showToast('📦 第 ' + finished + ' 周期已归档；第 ' + save.cycle + ' 周期的新关卡已刷新！', 3200);
  }
  function openFinalThanks() {
    let totalRescued = 0, totalRoast = 0, totalCollect = 0;
    for (const a of save.archives) { totalRescued += a.cleared || 0; totalRoast += a.roastTotal || 0; totalCollect += a.collectionCount || 0; }
    const totalLevels = TOTAL_CYCLES * CYCLE_LEVELS;
    const cycleRoast = save.archives.map(function (a) { return Number(a.roastTotal) || 0; });
    const finalTrend = cycleRoast.length >= 2
      ? '<div class="trend-box final-trend"><div class="trend-title">📈 每个周期烤熟的小鸡数</div>' +
        trendChart(cycleRoast, cycleRoast.map(function (_, i) { return '周期 ' + (i + 1); }), 'n') + '</div>'
      : '';
    const html = modalHead('🎓 全部通关！') +
      '<div class="final-card">' +
      '<div class="final-icon">🐔👑</div>' +
      '<div class="final-big">谢谢妈妈！</div>' +
      '<div class="final-thanks">妈妈，谢谢你使用 DeepSeek Harness 和你的儿子一起制作的游戏。</div>' +
      '<p class="final-lead">' + TOTAL_CYCLES + ' 个周期 · ' + totalLevels + ' 关，<b>全部打完了！</b><br>' +
      '一共救出 <b>' + totalRescued + '</b> 只小鸡，收藏了 <b>' + totalCollect + '</b> 只收藏鸡，烤了 <b>' + totalRoast + '</b> 只小鸡。<br>' +
      '每一点的坚持都很了不起。眼睛累了就多看窗外，妈妈最棒！</p>' +
      finalTrend +
      '<div class="final-heart">❤️</div></div>' +
      '<div class="modal-actions"><button class="m-btn gold" data-action="close">收下感谢</button></div>';
    showModal(html, 'final-thanks');
    sfx('final');
  }
  function openArchives() {
    let body = '';
    if (!save.archives.length) body = '<div class="wh-empty">还没有归档的成绩单。<br>每完成一条主线的 ' + STAGES_PER_DIFF + ' 关，就会在这里多一份。</div>';
    else {
      const items = save.archives.slice().reverse().map(function (a) {
        const mr = a.mostRoasted ? levelLabel(a.mostRoasted) + ' · ' + a.mostRoasted.count + ' 只' : '没烤过';
        const lg = a.longest ? levelLabel(a.longest) + ' · ' + fmtDuration(a.longest.ms) : '—';
        const sh = a.shortest ? levelLabel(a.shortest) + ' · ' + fmtDuration(a.shortest.ms) : '—';
        return '<div class="archive-card"><div class="archive-title">📦 第 ' + a.cycle + ' 周期 · 已归档</div>' +
          '<div class="archive-line">救出 ' + a.cleared + ' 只 · 收藏 ' + a.collectionCount + ' / ' + SPECIALS.length + ' · 烤熟 ' + a.roastTotal + ' 只</div>' +
          '<div class="archive-line">烧得最多：' + mr + '</div><div class="archive-line">用时最长：' + lg + '</div><div class="archive-line">用时最短：' + sh + '</div>' +
          '<div class="archive-line">归档时间：' + fmtTime(a.finishedAt) + '</div></div>';
      }).join('');
      body = '<p class="wh-summary">这里存着你打完的每一个周期（每个周期 ' + STAGES_PER_DIFF + ' 关）。一共 <b>' + save.archives.length + '</b> 份成绩单。</p><div class="wh-list">' + items + '</div>';
    }
    showModal(modalHead('📚 周期档案') + body + '<div class="modal-actions"><button class="m-btn gold" data-action="close">关上档案</button></div>', 'archives');
  }

  function restartCurrent() {
    if (!game) return;
    const diff = game.diff, st = game.stage;
    closeModal();
    startStage(diff, st);
  }

  function goHome() {
    closeModal();
    stopBgm();
    screen = 'home';
    game = null;
    els.play.classList.add('hidden');
    els.successOverlay.classList.add('hidden');
    els.loseOverlay.classList.add('hidden');
    els.home.classList.remove('hidden');
    els.coach.classList.add('hidden');
    hideDadEvent();
    if (els.rescueLayer) { els.rescueLayer.classList.add('hidden'); if (els.rescueCast) els.rescueCast.innerHTML = ''; }
    canvas.style.cursor = 'default';
    if (homeBg) { ctx.clearRect(0, 0, W, H); ctx.drawImage(homeBg, 0, 0); }
    updateHome();
  }

  function renderHomeFx(diff) {
    if (!els.homeFx) return;
    if (lastHomeFxDiff === diff && els.homeFx.childElementCount) return;
    lastHomeFxDiff = diff;
    let html = '';
    for (let i = 0; i < 18; i++) {
      const x = (i * 47 + 13) % 100, y = 18 + (i * 31 + 7) % 70;
      const delay = ((i * 137) % 100) / 100 * 4.3, dur = 3.8 + ((i * 53) % 35) / 10;
      const drift = ((i % 2 ? 1 : -1) * (50 + (i * 19) % 170));
      html += '<i style="left:' + x + '%;top:' + y + '%;animation-delay:' + delay.toFixed(2) + 's;animation-duration:' + dur.toFixed(1) + 's;--drift:' + drift + 'px"></i>';
    }
    els.homeFx.className = 'home-fx fx-' + diff;
    els.homeFx.innerHTML = html;
    els.home.dataset.diff = diff;
  }

  function updateHome() {
    const d = DIFFS[save.difficulty];
    const st = Math.min(STAGES_PER_DIFF, nextStageFor(d.id));
    if (save.allDone) els.levelPillText.textContent = '🏆 8 个周期全部通关！';
    else if (isCycleComplete()) els.levelPillText.textContent = '第 ' + save.cycle + ' 周期完成 · 查看成绩单';
    else if ((save.progress[d.id] || 0) >= STAGES_PER_DIFF) els.levelPillText.textContent = '本周期已通关';
    else els.levelPillText.textContent = '第 ' + st + ' 关 · ' + d.mark;
    els.homeStats.textContent = save.allDone
      ? '全部 ' + TOTAL_CYCLES + ' 个周期通关 · 感谢您游玩'
      : '第 ' + save.cycle + '/' + TOTAL_CYCLES + ' 周期 · 已救 ' + rescuedTotal() + ' · 已烤 ' + roastTotal();
    els.homeRoastCount.textContent = String(roastTotal());
    els.homeCollectionCount.textContent = String(save.collection.length);
    const homeCollectionTotal = document.getElementById('homeCollectionTotal');
    if (homeCollectionTotal) homeCollectionTotal.textContent = String(SPECIALS.length);
    els.homeSound.classList.toggle('muted', !save.sound);
    els.homeSound.textContent = save.sound ? '♪' : '✕';
    els.homeSound.title = save.sound ? '点击静音' : '点击取消静音';
    els.homeSound.setAttribute('aria-label', save.sound ? '静音' : '取消静音');
    renderHomeFx(save.difficulty);
    if (els.startText) els.startText.textContent = save.allDone ? '查看感谢信'
      : isCycleComplete() ? '查看成绩单' : '开始游戏';
  }

  function startFromHome() {
    sfx('click');
    if (save.allDone) { openFinalThanks(); return; }
    if (isCycleComplete()) { openCycleSummary(); return; }
    let d = save.difficulty;
    if ((save.progress[d] || 0) >= STAGES_PER_DIFF) {
      const nd = nextUnfinishedDifficulty(d);
      if (nd) {
        save.difficulty = nd; persistSave(); updateHome();
        showToast(DIFFS[d].name + '已经通关啦，换到「' + DIFFS[nd].name + '」继续！', 2200);
        d = nd;
      } else { openCycleSummary(); return; }
    }
    startStage(d, nextStageFor(d));
  }

  function pickDifficulty(id) {
    if (!DIFFS[id]) return;
    if (save.difficulty === id) { sfx('click'); return; }
    save.difficulty = id; persistSave(); updateHome(); sfx('select');
    showToast(DIFFS[id].name + '：' + DIFFS[id].desc, 2400);
  }

  function handleModalAction(action, btn) {
    switch (action) {
      case 'close': closeModal(); break;
      case 'toggle-sound': {
        save.sound = !save.sound; persistSave(); updateHome();
        syncBgm();
        if (save.sound) sfx('click');
        if (modalType === 'settings') openSettings(); else closeModal();
        break;
      }
      case 'toggle-lock-hint': {
        save.lockedHints = !save.lockedHints; persistSave(); updateHome();
        sfx('click');
        if (modalType === 'settings') openSettings();
        break;
      }
      case 'toggle-tilt': {
        save.tilt = !save.tilt; persistSave();
        if (save.tilt) {
          tiltState.baseBeta = 0; tiltState.baseGamma = 0; tiltState.hasReading = false;
          if (!enableTiltSensor(true)) {
            save.tilt = false; persistSave();
            showToast('这台设备没有提供方向传感器', 2200);
          } else {
            showToast('已开启体感倾斜：倾斜手机，木板会跟着握持方向偏转', 2200);
          }
        } else {
          tiltState.tx = 0; tiltState.ty = 0; tiltState.x = 0; tiltState.y = 0;
          showToast('体感倾斜已关闭', 1300);
        }
        sfx('click');
        if (modalType === 'settings') openSettings();
        break;
      }
      case 'open-help': closeModal(); openHelp(); break;
      case 'open-tutorial': closeModal(); openTutorial(); break;
      case 'open-warehouse': closeModal(); openWarehouse(btn.dataset.tab || 'roast'); break;
      case 'open-archives': closeModal(); openArchives(); break;
      case 'wh-tab': openWarehouse(btn.dataset.tab); break;
      case 'sell-roast': {
        const p = sellRoast(Number(btn.dataset.index));
        if (p) { showToast('卖掉了 ' + p.recipe.name + '，+' + p.price + ' 代币！', 1800); openWarehouse('roast'); }
        else showToast('存档写入失败：本次没有卖出，请检查浏览器存储空间。', 2200);
        break;
      }
      case 'sell-all-roast': {
        const sum = sellAllRoasts();
        if (sum.count) { showToast('卖出 ' + sum.count + ' 只成菜鸡，+' + sum.total + ' 代币！', 2200); openWarehouse('roast'); }
        break;
      }
      case 'buy-revive':
        if (buyReviveCoin()) { showToast('换到 1 枚复活币！失败时可以让鸡不烤熟、重来本关。', 2400); openWarehouse('shop'); }
        else showToast('存档写入失败，没有扣代币；请检查浏览器存储空间。', 2200);
        break;
      case 'buy-pass':
        if (buyPassCoin()) { showToast('换到 1 枚通关币！关卡里点右上角「通关币」就能直接过关。', 2500); openWarehouse('shop'); }
        else showToast('存档写入失败，没有扣复活币；请检查浏览器存储空间。', 2200);
        break;
      case 'confirm-pass-coin': closeModal(); usePassCoin(); break;
      case 'restart': restartCurrent(); break;
      case 'go-home': closeModal(); goHome(); break;
      case 'download-cycle': downloadCycleArchive(); break;
      case 'archive-cycle': archiveCycle(); break;
    }
  }

  /* ------------------------------------------------------------------
     关卡状态
     ------------------------------------------------------------------ */
  function slotY(i) { return SLOT_BASE_Y - i * SLOT_STEP; }

  function nailWorld(board, n) {
    const a = rad(board.angle), c = Math.cos(a), s = Math.sin(a);
    return { x: board.x + n.x * c - n.y * s, y: board.y + n.x * s + n.y * c };
  }

  function nailIsBlocked(n) {
    if (!game) return false;
    for (const bid of n.blockedBy) {
      if (game.boards[bid] && game.boards[bid].remaining === 2) return true;
    }
    for (const nid of n.blockedByNails || []) {
      const bb = game.boards[Math.floor(nid / 2)];
      const bn = bb && bb.nails[nid % 2];
      if (bn && bn.state === 'board') return true;
    }
    return false;
  }

  function getAccessibleNails() {
    const out = [];
    if (!game) return out;
    for (const b of game.boards) {
      if (b.remaining <= 0) continue;
      for (const n of b.nails) {
        if (n.state === 'board' && !nailIsBlocked(n)) out.push(n);
      }
    }
    return out;
  }

  function updateHud() {
    if (!game) return;
    const d = DIFFS[game.diff];
    els.levelTitle.textContent = '第 ' + game.stage + ' 关';
    let onBoard = 0;
    for (const b of game.boards) onBoard += b.remaining;
    const pct = Math.min(100, Math.floor(((game.totalNails - onBoard) / game.totalNails) * 100 + 0.00001));
    els.progressPct.textContent = pct + '%';
    els.progressFill.style.width = pct + '%';
    els.clearCount.textContent = '×' + Math.max(0, game.props.clear);
    els.shuffleCount.textContent = '×' + Math.max(0, game.props.shuffle);
    const playing = game.phase === 'playing';
    els.btnClear.disabled = !playing || game.props.clear <= 0;
    els.btnShuffle.disabled = !playing || game.props.shuffle <= 0 || game.diff === 'hell';
    els.btnShuffle.title = game.diff === 'hell' ? '地狱保持唯一解，不能打乱' : '打乱剩余螺丝的颜色';
    els.hintBtn.disabled = !playing;
    const tail = game.duck.special ? '收藏鸡：' + game.duck.special.name : game.duck.name;
    els.levelName.textContent = stageTheme(game.stage).name + ' · ' + tail + (game.attemptNo > 1 ? ' · 第 ' + game.attemptNo + ' 只' : '') +
      (game.ropes && game.ropes.length ? ' · 绳结×' + game.ropes.length : '');
    if (els.themeHint) els.themeHint.textContent = '菜谱线索：' + stageTheme(game.stage).hint;
    els.slotInfo.textContent = '卡槽 ' + game.maxSlots + ' 格';
    if (els.slotRule) els.slotRule.textContent = '第 ' + save.cycle + '/' + TOTAL_CYCLES + ' 周期 · ' + d.mark;
    els.slotIndicator.classList.toggle('hell', game.diff === 'hell');
    els.passCoinCount.textContent = save.passCoins;
    els.btnPassCoin.classList.toggle('has-coin', save.passCoins > 0);
    els.btnPassCoin.title = save.passCoins > 0 ? '1 枚通关币直接通过本关' : '没有通关币：去仓库交易所兑换';
  }

  function buildGame(diff, stage, data) {
    boardSpriteCache.clear();
    const boards = data.boards.map(function (src, bi) {
      const b = Object.assign({}, src);
      b.remaining = 2; b.alive = true; b.mode = 'fixed'; b.swing = null; b.fall = null;
      b.nails = src.nails.map(function (sn, ni) {
        return Object.assign({}, sn, { id: bi * 2 + ni, boardId: bi, state: 'board', shake: 0 });
      });
      return b;
    });
    const attemptNo = attemptFor(diff, stage);
    const ev = DG.eventForStage(diff, stage, save.cycle);
    const duck = duckFor(diff, stage, attemptNo, ev);
    const gdata = Object.assign({}, data, { solution: data.solution.slice() });
    const ropes = (data.ropes || []).map(function (pair, i) {
      const a = boards[Math.floor(pair[0] / 2)].nails[pair[0] % 2], b = boards[Math.floor(pair[1] / 2)].nails[pair[1] % 2];
      if (a) a.ropeId = i; if (b) b.ropeId = i;
      return { id: i, a: pair[0], b: pair[1] };
    });
    return {
      diff: diff, stage: stage, levelId: stage, cycle: save.cycle, data: gdata, boards: boards,
      ropes: ropes,
      totalNails: boards.length * 2, removedCount: 0,
      slots: [], flights: [], clearFx: [], particles: [], splinters: [],
      maxSlots: DIFFS[diff].slots, props: { clear: 3, shuffle: 3 },
      phase: 'playing', paused: false, time: 0, usedPassCoin: false,
      hint: null, hoverId: null, coach: null,
      winTimer: 0, loseTimer: 0, winShown: false, loseShown: false,
      attemptNo: attemptNo, duck: duck, special: duck.special, newCollect: false,
      dad: ev.dad, heroRescuer: null, dadDefeated: false, dadStolen: 0, dadStolenIds: [],
      dadSuppressed: false, clearMs: 0, theme: stageTheme(stage),
      // 不用难度决定背景：按关卡区块轮换前几版的四套主题。
      bg: Art.makeGameBackground(stageTheme(stage).key),
    };
  }

  function hideCoach() {
    if (game && game.coach) game.coach = null;
    els.coach.classList.add('hidden');
  }

  function refreshCoach() {
    if (!game || !game.coach) { els.coach.classList.add('hidden'); return; }
    let target = null;
    for (const b of game.boards) for (const n of b.nails) if (n.id === game.coach.nailId) target = n;
    if (!target || target.state !== 'board') { hideCoach(); return; }
    const p = nailWorld(game.boards[target.boardId], target);
    els.coachText.textContent = game.coach.text;
    els.coach.classList.remove('hidden');
    els.coach.style.left = clamp(p.x - 180, 18, 702) + 'px';
    els.coach.style.top = Math.max(332, p.y - 186) + 'px';
  }

  /* ------------------------------------------------------------------
     老魔豆鸡：四档难度随机来捣乱。
     普通/轻松/困难：偷走一对同色钉子（去掉一个合法色对，依然有解）。
     地狱：只此一个颜色解，若收藏室有帅气鸡/妈妈鸡，它们会来救场把老魔豆赶走。
     （没有救场鸡时不让老魔豆进地狱，保证唯一解不被破坏。）
     ------------------------------------------------------------------ */
  function sleep(ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); }
  function animWait(el, frames, options) {
    try { if (el && el.animate) el.animate(frames, options); } catch (e) {}
    return sleep((options && options.duration) || 300);
  }
  function pickHellHero() {
    const options = [];
    if (save.collection.includes('handsome')) options.push('handsome');
    if (save.collection.includes('mom')) options.push('mom');
    if (!options.length) return null;
    if (options.length === 1) return options[0];
    return options[(save.cycle + game.stage) % 2];
  }
  function showDadEvent(text) {
    if (!els.dadEvent) return;
    if (els.dadAvatar.dataset.signature !== 'dad') {
      els.dadAvatar.innerHTML = Art.gooseSvg('dad-live', { look: 'dad' });
      els.dadAvatar.dataset.signature = 'dad';
    }
    els.dadBubble.textContent = text || '老魔豆鸡来偷钉子啦！';
    els.dadEvent.classList.remove('hidden');
    try { els.dadEvent.animate([{ transform: 'translateX(260px) rotate(6deg)', opacity: 0 }, { transform: 'translateX(0) rotate(0)', opacity: 1 }], { duration: 340, easing: 'cubic-bezier(.2,.9,.35,1.1)' }); } catch (e) {}
  }
  function hideDadEvent() { if (els.dadEvent) els.dadEvent.classList.add('hidden'); }

  function startDadTheft() {
    if (!game || !game.dad || game.dadStolen > 0 || game.diff === 'hell') return;
    const sol = game.data.solution;
    if (!sol || sol.length < 2) return;
    const firstId = sol[0];
    const nailById = function (id) { const b = game.boards[Math.floor(id / 2)]; return b ? b.nails[id % 2] : null; };
    const n0 = nailById(firstId);
    if (!n0) return;
    let secondId = -1;
    for (let i = 1; i < sol.length; i++) {
      const nn = nailById(sol[i]);
      if (nn && nn.color === n0.color) { secondId = sol[i]; break; }
    }
    if (secondId < 0) return;
    const ids = [firstId, secondId];
    const touched = new Set();
    for (const id of ids) {
      const b = game.boards[Math.floor(id / 2)], n = b && b.nails[id % 2];
      if (!b || !n || n.state !== 'board') continue;
      n.state = 'stolen';
      n.shake = 0;
      b.remaining--;
      game.removedCount++;
      game.dadStolen++;
      touched.add(b);
    }
    for (const b of touched) {
      if (b.remaining === 1) startSwing(b);
      else if (b.remaining <= 0) { b.alive = false; startFall(b); }
    }
    game.dadStolenIds = ids.slice();
    game.data.solution = sol.filter(function (id) { return ids.indexOf(id) < 0; });
    save.dadStats.stolen += ids.length;
    persistSave();
    sfx('theft');
    updateHud();
    if (els.dadBubble) els.dadBubble.textContent = '嘿嘿，偷到一对同色钉子啦！剩下的关卡还能通关～';
    // 偷钉子提示只放进左下角自己的气泡，不再用会遮住卡槽的居中大提示条。
    checkFlowState();
  }

  function runHellRescue(hero) {
    const current = game;
    if (!current) return;
    current.paused = true;
    current.rescueActive = true;
    const isKick = hero === 'handsome';
    els.dadBubble.textContent = '老魔豆鸡：嘿嘿，这根钉子归我啦！';
    els.rescueCast.innerHTML =
      '<div class="rescue-kicker">' + (isKick ? '👊 帅气鸡来救场！' : '🗣 妈妈鸡来救场！') + '</div>' +
      '<div class="rescue-dad" id="rescueDad">' + Art.gooseSvg('rescue-dad-' + current.stage, { look: 'dad' }) + '</div>' +
      '<div class="rescue-nail" id="rescueNail">🔩</div>' +
      '<div class="rescue-hero" id="rescueHero">' + Art.gooseSvg('rescue-hero-' + hero + '-' + current.stage, { look: hero }) + '</div>' +
      '<div class="rescue-word" id="rescueWord">' + (isKick ? '帅气鸡：休想偷走唯一解！' : '妈妈鸡：你怎么能偷孩子的钉子！') + '</div>';
    els.rescueLayer.classList.remove('hidden');
    els.rescueLayer.dataset.hero = hero;
    (async function () {
      await sleep(260);
      if (game !== current) return;
      sfx(isKick ? 'rescue' : 'scold');
      const heroEl = document.getElementById('rescueHero');
      const dadEl = document.getElementById('rescueDad');
      const nailEl = document.getElementById('rescueNail');
      const wordEl = document.getElementById('rescueWord');
      if (isKick) {
        await animWait(heroEl, [{ transform: 'translateX(-820px) rotate(-10deg)' }, { transform: 'translateX(0) rotate(0)' }], { duration: 360, easing: 'cubic-bezier(.2,.92,.25,1.1)', fill: 'forwards' });
        if (game !== current) return;
        await animWait(heroEl, [{ transform: 'translateX(0) rotate(0)' }, { transform: 'translateX(125px) rotate(-14deg)' }, { transform: 'translateX(0) rotate(0)' }], { duration: 420, easing: 'ease-in-out' });
        await animWait(dadEl, [{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: 'translate(290px,-470px) rotate(540deg) scale(.45)', opacity: 0 }], { duration: 480, easing: 'cubic-bezier(.15,.7,.3,1)' });
        await animWait(nailEl, [{ transform: 'translate(0,0) scale(1)' }, { transform: 'translate(-170px,38px) scale(1.35)' }], { duration: 300, easing: 'ease-out', fill: 'forwards' });
        if (wordEl) wordEl.textContent = '帅气鸡一脚把老魔豆鸡踢飞，钉子夺回来啦！';
      } else {
        await animWait(heroEl, [{ transform: 'translateX(-820px)' }, { transform: 'translateX(0)' }], { duration: 360, easing: 'cubic-bezier(.2,.92,.25,1.1)', fill: 'forwards' });
        if (game !== current) return;
        await animWait(heroEl, [{ transform: 'scale(1) rotate(0)' }, { transform: 'scale(1.07) rotate(-3deg)' }, { transform: 'scale(1) rotate(3deg)' }, { transform: 'scale(1) rotate(0)' }], { duration: 460, easing: 'ease-in-out' });
        await animWait(dadEl, [{ transform: 'translateX(0)' }, { transform: 'translateX(-11px)' }, { transform: 'translateX(11px)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }], { duration: 300, easing: 'linear' });
        await animWait(dadEl, [{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(370px,40px) scale(.35)', opacity: 0 }], { duration: 460, easing: 'ease-in' });
        await animWait(nailEl, [{ transform: 'translate(0,0) scale(1)' }, { transform: 'translate(-170px,38px) scale(1.3)' }], { duration: 300, easing: 'ease-out', fill: 'forwards' });
        if (wordEl) wordEl.textContent = '妈妈鸡把老魔豆鸡骂走了，钉子也乖乖回来啦！';
      }
      await sleep(760);
      if (game !== current) return;
      els.rescueLayer.classList.add('hidden');
      els.rescueCast.innerHTML = '';
      current.paused = false;
      current.rescueActive = false;
      current.dad = false;
      current.heroRescuer = null;
      current.dadDefeated = true;
      current.dadRescued = hero;
      save.dadStats.defeated++;
      persistSave();
      hideDadEvent();
      showToast(isKick ? '帅气鸡把老魔豆鸡踢飞，钉子夺回来啦！' : '妈妈鸡把老魔豆鸡骂走了，钉子也回来了！', 2500);
    })();
  }

  function startStage(diffId, stage) {
    if (!DIFFS[diffId]) diffId = save.difficulty;
    stage = Math.max(1, Math.floor(Number(stage) || 1));
    if (stage > STAGES_PER_DIFF) {
      showToast('本周期已经通关啦，去查看成绩单吧！', 2000);
      return;
    }
    if (save.allDone) { openFinalThanks(); return; }
    closeModal();
    let data;
    let sig = '';
    try {
      const prev = save.archives.length ? save.archives[save.archives.length - 1] : null;
      const prevSigSet = prev && prev.signatures ? new Set(Object.values(prev.signatures)) : null;
      let salt = 0;
      for (; salt < 12; salt++) {
        data = DG.generate(diffId, stage, save.cycle, salt);
        sig = DG.levelSignature(data);
        if (!prevSigSet || !prevSigSet.has(sig)) break;
      }
    } catch (err) {
      showToast('关卡生成失败，请再试一次。', 2200);
      if (window.console && console.error) console.error(err);
      return;
    }
    save.cycleSignatures[diffId + ':' + stage] = sig;
    game = buildGame(diffId, stage, data);
    if (game.dad && game.diff === 'hell') {
      const hero = pickHellHero();
      if (hero) game.heroRescuer = hero;
      else { game.dad = false; game.dadSuppressed = true; }
    }
    if (game.dad) save.dadStats.visits++;
    persistSave();
    screen = 'game';
    els.home.classList.add('hidden');
    els.play.classList.remove('hidden');
    els.play.classList.remove('ended');
    els.successOverlay.classList.add('hidden');
    els.loseOverlay.classList.add('hidden');
    els.coach.classList.add('hidden');
    canvas.style.cursor = 'default';
    updateHud();
    drawGame(); // 先画好新主题一帧；救场动画期间会暂停主循环
    sfx('start');
    startBgm(stageTheme(stage).key);
    if (game.dad) {
      showDadEvent();
      if (game.heroRescuer) runHellRescue(game.heroRescuer);
      else if (game.diff !== 'hell') startDadTheft();
    } else {
      hideDadEvent();
      if (game.dadSuppressed) showToast('地狱只留唯一解：现在还没有帅气鸡或妈妈鸡来救场，老魔豆鸡没敢来。', 2600);
    }
  }

  function markStageCleared(stage) {
    save.progress[game.diff] = Math.max(save.progress[game.diff] || 0, stage);
    const timeKey = game.diff + ':' + stage;
    if (game.usedPassCoin) {
      save.passClears[timeKey] = Date.now();
      delete save.cycleTimes[timeKey];
    } else {
      save.cycleTimes[timeKey] = game.clearMs || Math.max(1, Math.round(game.time * 1000));
      delete save.passClears[timeKey];
    }
    if (game.special) {
      if (!save.collection.includes(game.special.id)) {
        save.collection.push(game.special.id);
        game.newCollect = true;
      }
    }
    if (game.dad && !game.dadDefeated) {
      game.dadDefeated = true;
      save.dadStats.defeated++;
    }
    persistSave();
    updateHome();
  }

  function triggerWin() {
    if (!game || game.phase !== 'playing') return;
    stopBgm();
    game.clearMs = game.usedPassCoin ? 0 : Math.max(1, Math.round(game.time * 1000));
    game.phase = 'win';
    els.play.classList.add('ended');
    game.winShown = false;
    game.winTimer = 1.05;
    game.hoverId = null;
    canvas.style.cursor = 'default';
    hideCoach();
    markStageCleared(game.stage);
    sfx('win');
    updateHud();
  }

  function usePassCoin() {
    if (!game || game.phase !== 'playing') return false;
    if (game.paused || game.rescueActive) return false;
    if (save.passCoins < 1) { showToast('还没有通关币，去仓库交易所看看。', 1900); return false; }
    const oldLogLen = save.economyLog.length;
    save.passCoins -= 1;
    game.usedPassCoin = true;
    addEconomyLog({ kind: 'pass-clear', diff: game.diff, stage: game.stage, passAfter: save.passCoins });
    if (!persistSave()) {
      save.passCoins += 1; game.usedPassCoin = false; save.economyLog.length = oldLogLen;
      showToast('存档写入失败，通关币没有生效，请检查浏览器存储空间。', 2200);
      return false;
    }
    updateHome();
    triggerWin();
    return true;
  }
  function openPassCoinConfirm() {
    if (!game || game.phase !== 'playing') return;
    if (game.paused || game.rescueActive) { showToast('先等眼前的过场结束，再用通关币也不迟～', 1800); return; }
    if (save.passCoins < 1) { showToast('还没有通关币，去仓库交易所看看。', 1900); return; }
    showModal(modalHead('🎫 使用通关币') +
      '<p class="modal-lead">当前是 <b>' + DIFFS[game.diff].name + ' · 第 ' + game.stage + ' 关</b>。<br>' +
      '会用掉 <b>1 枚通关币</b>，直接通过这一关（还剩 ' + save.passCoins + ' 枚）。<br>' +
      '记录会写上「通关币跳过」，本关<b>不计用时</b>，也不会进入最长/最短用时统计。</p>' +
      '<div class="modal-actions"><button class="m-btn gold" data-action="confirm-pass-coin">用 1 枚通关币过关</button>' +
      '<button class="m-btn" data-action="close">先不用</button></div>', 'pass-confirm');
  }

  function recordRoast() {
    const now = Date.now();
    const key = game.diff + ':' + game.stage;
    const prevRow = save.roastByLevel[key] ? JSON.parse(JSON.stringify(save.roastByLevel[key])) : null;
    const rec = save.roastByLevel[key] || { count: 0, firstAt: now, lastAt: now };
    rec.count += 1;
    rec.lastAt = now;
    if (!rec.firstAt) rec.firstAt = now;
    save.roastByLevel[key] = rec;
    const recipe = game.recipe || recipeForAttempt(game.diff, game.stage, rec.count);
    game.recipe = recipe;
    game.roastUndo = {
      key: key, row: prevRow, recipeId: recipe.id, oldRecipeCount: save.recipes[recipe.id] || 0,
      recipeLogLen: save.recipeLog.length, roastLogLen: save.roastLog.length, roastStockLen: save.roastStock.length,
    };
    save.recipes[recipe.id] = (save.recipes[recipe.id] || 0) + 1;
    save.recipeLog.push({ t: now, diff: game.diff, stage: game.stage, n: rec.count, recipe: recipe.id });
    if (save.recipeLog.length > 1000) save.recipeLog.splice(0, save.recipeLog.length - 1000);
    save.roastLog.push({ t: now, diff: game.diff, stage: game.stage, n: rec.count, duck: game.duck.name, recipe: recipe.id });
    if (save.roastLog.length > 2000) save.roastLog.splice(0, save.roastLog.length - 2000);
    save.roastStock.push({ t: now, diff: game.diff, stage: game.stage, n: rec.count, duck: game.duck.name,
      recipe: recipe.id, soldAt: 0, soldPrice: 0 });
    game.roastRecord = rec;
    game.roastAt = now;
    persistSave();
    updateHome();
  }

  function undoLastRoast() {
    if (!game || !game.roastUndo) return false;
    const u = game.roastUndo;
    if (u.row) save.roastByLevel[u.key] = u.row; else delete save.roastByLevel[u.key];
    if (u.oldRecipeCount > 0) save.recipes[u.recipeId] = u.oldRecipeCount; else delete save.recipes[u.recipeId];
    save.recipeLog.length = u.recipeLogLen;
    save.roastLog.length = u.roastLogLen;
    save.roastStock.length = u.roastStockLen;
    game.roastUndo = null;
    game.roastRecord = null;
    game.roastAt = 0;
    return true;
  }

  function useReviveCoin() {
    if (!game || game.phase !== 'lose') return false;
    if (save.reviveCoins < 1) { showToast('还没有复活币：去烤鸡仓 → 💰 交易所兑换。', 2200); return false; }
    const u = game.roastUndo;
    const lastStock = u && save.roastStock.length === u.roastStockLen + 1 ? save.roastStock[u.roastStockLen] : null;
    if (!u || (lastStock && lastStock.soldAt)) {
      showToast('这只鸡已经进仓出售，不能复活了；点「再来一只」继续。', 2200);
      return false;
    }
    const snapshot = JSON.stringify(save);
    const oldRoastAt = game.roastAt;
    save.reviveCoins -= 1;
    addEconomyLog({ kind: 'revive-use', diff: game.diff, stage: game.stage, reviveAfter: save.reviveCoins });
    undoLastRoast();
    const d = game.diff, st = game.stage;
    if (!persistSave()) {
      save = JSON.parse(snapshot);
      game.roastUndo = u;
      game.roastRecord = save.roastByLevel[d + ':' + st] || null;
      game.roastAt = oldRoastAt;
      showToast('存档写入失败，复活没有生效，你的复活币还在。', 2400);
      return false;
    }
    updateHome();
    showToast('💗 复活成功！这只鸡没被烤，重来本关。', 2300);
    startStage(d, st);
    return true;
  }

  function triggerLose(reason) {
    if (!game || game.phase !== 'playing') return;
    stopBgm();
    game.phase = 'lose';
    els.play.classList.add('ended');
    game.loseShown = false;
    game.loseTimer = 0.7;
    game.loseReason = reason || 'slot-full';
    game.hoverId = null;
    canvas.style.cursor = 'default';
    hideCoach();
    recordRoast();
    sfx('lose');
    updateHud();
  }

  function checkFlowState() {
    if (!game || game.phase !== 'playing') return;
    if (game.flights.length > 0) return;
    let remaining = 0;
    for (const b of game.boards) remaining += b.remaining;
    if (remaining === 0) {
      if (game.slots.length === 0) triggerWin();
      else triggerLose('stuck');
      return;
    }
    if (getAccessibleNails().length === 0) triggerLose('stuck');
  }

  /* ------------------------------------------------------------------
     螺丝点击、飞行和木板摆动
     ------------------------------------------------------------------ */
  function hingeRestAngle(h) {
    // 屏幕竖直时重力朝下(0,1)；手机左右倾斜时重力在屏幕平面的分量跟着变。
    const gx = tiltState.x * 2.2, gy = 1 - tiltState.y * 0.25;
    return Math.atan2(gy, gx) - Math.atan2(-h.ny, -h.nx);
  }
  function startSwing(b) {
    const n = b.nails.find(function (x) { return x.state === 'board'; });
    if (!n) return;
    const cur = rad(b.angle);
    const wx = n.x * Math.cos(cur) - n.y * Math.sin(cur);
    const wy = n.x * Math.sin(cur) + n.y * Math.cos(cur);
    const pivotX = b.x + wx, pivotY = b.y + wy;
    b.hinge = { pivotX: pivotX, pivotY: pivotY, nx: n.x, ny: n.y };
    let target = hingeRestAngle(b.hinge);
    target += Math.round((cur - target) / TAU) * TAU;
    let delta = target - cur;
    if (Math.abs(delta) < 0.05) delta = delta >= 0 ? 0.05 : -0.05;
    b.swing = { t: 0, dur: 0.62, cur: cur, target: cur + delta, pivotX: pivotX, pivotY: pivotY, nx: n.x, ny: n.y };
    b.mode = 'swinging';
  }

  function startFall(b) {
    b.swing = null;
    b.mode = 'falling';
    b.fall = {
      vx: (b.x - 540) * 0.24 + (Math.random() - 0.5) * 80,
      vy: -70 - Math.random() * 40,
      omega: (b.x < 540 ? -1 : 1) * (70 + Math.random() * 170),
      t: 0,
    };
  }

  function shatterBoard(b) {
    if (!game || !b || b.mode !== 'falling') return;
    b.mode = 'shatter'; b.shatterT = 0; b.fall = null;
    const wood = WOODS[(b.tone || 0) % WOODS.length];
    const cols = [wood.light, wood.base, wood.dark];
    const bw = b.shape === 'disc' ? b.r * 2 : b.w, bh = b.shape === 'disc' ? b.r * 2 : b.h;
    for (let i = 0; i < 22; i++) {
      const a = -Math.PI / 2 + (Math.random() - .5) * 2.9, sp = 130 + Math.random() * 470;
      game.splinters.push({
        x: b.x + (Math.random() - .5) * Math.min(220, bw), y: b.y + (Math.random() - .5) * Math.min(120, bh),
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 130, t: 0, life: .62 + Math.random() * .68,
        w: i < 13 ? 9 + Math.random() * 23 : 4 + Math.random() * 6, h: i < 13 ? 4 + Math.random() * 11 : 2 + Math.random() * 4,
        rot: Math.random() * TAU, spin: (Math.random() - .5) * 17, color: cols[i % 3], kind: i % 3,
      });
    }
    sfx('shatter');
  }

  function launchNail(n) {
    if (!game || game.phase !== 'playing') return;
    const b = game.boards[n.boardId];
    if (n.state !== 'board' || b.remaining <= 0) return;
    if (game.slots.length + game.flights.length >= game.maxSlots) {
      showToast('卡槽装不下啦，先等螺丝落稳吧！', 1200);
      return;
    }
    const w = nailWorld(b, n);
    n.state = 'flying';
    if (n.ropeId != null && game.ropes[n.ropeId]) {
      const rp = game.ropes[n.ropeId], pid = rp.a === n.id ? rp.b : rp.a;
      const pn = game.boards[Math.floor(pid / 2)] && game.boards[Math.floor(pid / 2)].nails[pid % 2];
      if (pn && pn.state === 'board') pn.ropeSwing = 1.1;
    }
    b.remaining--;
    game.removedCount++;
    game.hint = null;
    const slotIndex = Math.min(game.maxSlots - 1, game.slots.length + game.flights.length);
    game.flights.push({
      nailId: n.id, color: n.color, fromX: w.x, fromY: w.y, t: 0, dur: 0.96,
      targetY: slotY(slotIndex), spin: 5.6 * (n.id % 2 ? 1 : -1),
    });
    if (b.remaining === 1) { startSwing(b); sfx('creak'); }
    else if (b.remaining === 0) { b.alive = false; startFall(b); sfx('drop'); }
    hideCoach();
    sfx('pop');
    updateHud();
  }

  function flightPosition(f) {
    const k = clamp(f.t / f.dur, 0, 1);
    const side = f.fromX < 540 ? -1 : 1;
    const ramp = function (px) { return 977 + ((px < 540 ? px : 1080 - px) + 20) * (346 / 498); };
    const contactX = side < 0 ? clamp(f.fromX, 40, 478) : clamp(f.fromX, 602, 1040);
    const endX = side < 0 ? 478 : 602;
    let x, y;
    if (f.fromY < ramp(contactX)) {
      if (k < 0.18) {
        const u = k / 0.18;
        x = f.fromX + (contactX - f.fromX) * u;
        y = f.fromY + (ramp(contactX) - f.fromY) * (u * u);
      } else if (k < 0.64) {
        const u = (k - 0.18) / 0.46;
        x = contactX + (endX - contactX) * (u * u);
        y = ramp(x);
      } else {
        const u = (k - 0.64) / 0.36;
        x = endX + (540 - endX) * Math.min(1, u * 2.4);
        y = ramp(endX) + (f.targetY - ramp(endX)) * Math.pow(u, 1.8);
      }
    } else {
      // 已在坡口下方：直接落入中央槽。
      const u = clamp((k - 0.16) / 0.84, 0, 1);
      x = f.fromX + (540 - f.fromX) * Math.min(1, u / 0.48);
      y = f.fromY + (f.targetY - f.fromY) * Math.pow(u, 1.8);
    }
    return { x: x, y: y, rot: f.spin * easeOutCubic(k) };
  }

  function burst(x, y, color, count) {
    if (!game) return;
    for (let i = 0; i < (count || 16); i++) {
      const a = Math.random() * TAU, sp = 80 + Math.random() * 330;
      game.particles.push({
        x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 90,
        t: 0, life: 0.45 + Math.random() * 0.38,
        size: 4 + Math.random() * 7, color: color == null ? 0 : color,
      });
    }
  }

  function finishFlight(f) {
    const fromBoard = game.boards[Math.floor(f.nailId / 2)];
    if (fromBoard) {
      const fromNail = fromBoard.nails[f.nailId % 2];
      if (fromNail && fromNail.state === 'flying') fromNail.state = 'removed';
    }
    const item = { color: f.color, enter: 0 };
    game.slots.push(item);
    const idx = game.slots.length - 1;
    // 只有卡槽里前后相邻的两颗同色螺丝才能消除；隔着别的颜色不能消。
    let mi = idx > 0 && game.slots[idx - 1].color === item.color ? idx - 1 : -1;
    if (mi >= 0) {
      const yA = slotY(mi), yB = slotY(idx);
      const other = game.slots[mi];
      game.slots = game.slots.filter(function (s) { return s !== other && s !== item; });
      game.clearFx.push({ color: item.color, x: 540, y: yA, t: 0, dur: 0.48 });
      game.clearFx.push({ color: item.color, x: 540, y: yB, t: 0, dur: 0.48 });
      burst(540, yB, item.color, 20);
      sfx('match');
    } else {
      sfx('land');
      if (game.slots.length >= game.maxSlots && game.flights.length === 0) {
        triggerLose('slot-full');
      }
    }
    updateHud();
    checkFlowState();
  }

  function updateGame(dt) {
    if (!game) return;
    game.time += dt;
    updateTilt(dt);
    // 木板摆动：绕着仅剩的一颗螺丝转
    for (const b of game.boards) {
      if (b.swing) {
        const sw = b.swing;
        sw.t += dt;
        const k = Math.min(1, sw.t / sw.dur);
        const e = easeOutCubic(k);
        const ang = sw.cur + (sw.target - sw.cur) * e;
        b.angle = ang * 180 / Math.PI;
        const c = Math.cos(ang), s = Math.sin(ang);
        b.x = sw.pivotX - (sw.nx * c - sw.ny * s);
        b.y = sw.pivotY - (sw.nx * s + sw.ny * c);
        if (k >= 1) { b.swing = null; if (b.remaining === 1) b.mode = 'loose'; }
      }
      if (b.mode === 'loose' && b.hinge && b.remaining === 1) {
        let cur = rad(b.angle), want = hingeRestAngle(b.hinge);
        want += Math.round((cur - want) / TAU) * TAU;
        const ang = cur + (want - cur) * Math.min(1, dt * 6.5);
        b.angle = ang * 180 / Math.PI;
        b.x = b.hinge.pivotX - (b.hinge.nx * Math.cos(ang) - b.hinge.ny * Math.sin(ang));
        b.y = b.hinge.pivotY - (b.hinge.nx * Math.sin(ang) + b.hinge.ny * Math.cos(ang));
      }
      if (b.fall) {
        const f = b.fall;
        f.t += dt; f.vy += 2500 * dt;
        b.x += f.vx * dt; b.y += f.vy * dt; b.angle += f.omega * dt;
        if (b.y > 1540) shatterBoard(b);
        else if (b.y > 2320 || b.x < -480 || b.x > 1560) b.mode = 'gone';
      }
      if (b.mode === 'shatter') {
        b.shatterT += dt;
        if (b.shatterT > .2) b.mode = 'gone';
      }
    }
    for (const b of game.boards) for (const n of b.nails) if (n.shake > 0) n.shake = Math.max(0, n.shake - dt * 4);
    for (const b of game.boards) for (const n of b.nails) if (n.lockShake > 0) n.lockShake = Math.max(0, n.lockShake - dt);
    for (const b of game.boards) for (const n of b.nails) if (n.ropeSwing > 0) n.ropeSwing = Math.max(0, n.ropeSwing - dt);

    // 飞行中的螺丝（倒序以便删除）
    for (let i = game.flights.length - 1; i >= 0; i--) {
      const f = game.flights[i];
      f.t += dt;
      if (f.t >= f.dur) {
        game.flights.splice(i, 1);
        finishFlight(f);
        if (game.phase !== 'playing' && game.phase !== 'win') break;
      }
    }

    // 消除光效和粒子
    for (let i = game.clearFx.length - 1; i >= 0; i--) {
      const fx = game.clearFx[i]; fx.t += dt;
      if (fx.t >= fx.dur) game.clearFx.splice(i, 1);
    }
    for (let i = game.particles.length - 1; i >= 0; i--) {
      const p = game.particles[i]; p.t += dt;
      p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.t >= p.life) game.particles.splice(i, 1);
    }
    for (let i = game.splinters.length - 1; i >= 0; i--) {
      const s = game.splinters[i]; s.t += dt; s.vy += 1700 * dt;
      s.x += s.vx * dt; s.y += s.vy * dt; s.rot += s.spin * dt;
      if (s.t >= s.life) game.splinters.splice(i, 1);
    }
    if (game.hint) { game.hint.t -= dt; if (game.hint.t <= 0) game.hint = null; }
    if (game.coach) {
      let n = null;
      for (const b of game.boards) for (const k of b.nails) if (k.id === game.coach.nailId) n = k;
      if (!n || n.state !== 'board') hideCoach();
    }

    if (game.phase === 'win' && !game.winShown) {
      game.winTimer -= dt;
      if (game.winTimer <= 0) showSuccessOverlay();
    }
    if (game.phase === 'lose' && !game.loseShown) {
      game.loseTimer -= dt;
      if (game.loseTimer <= 0) showLoseOverlay();
    }
  }

  /* ------------------------------------------------------------------
     操作：提示 / 消除 / 打乱
     ------------------------------------------------------------------ */
  function useHint() {
    if (!game || game.phase !== 'playing' || game.paused) return;
    if (game.diff === 'hell') { showToast('地狱难度不提供提示：唯一解要靠自己找。', 1800); return; }
    const acc = getAccessibleNails();
    if (!acc.length) { showToast('没有可以拧的螺丝了，重玩本关试试吧。'); return; }
    const topColor = game.slots.length ? game.slots[game.slots.length - 1].color : null;
    let picks = [];
    if (topColor != null) for (const n of acc) if (n.color === topColor) { picks = [n]; break; }
    if (!picks.length) {
      const by = new Map();
      for (const n of acc) { if (!by.has(n.color)) by.set(n.color, []); by.get(n.color).push(n); }
      for (const arr of by.values()) if (arr.length >= 2 && arr[0].color !== topColor) { picks = [arr[0], arr[1]]; break; }
    }
    if (!picks.length) picks = [acc[0]];
    game.hint = { ids: picks.map(function (n) { return n.id; }), t: 2.8 };
    sfx('click');
    showToast(picks.length > 1 ? '看这两颗同色螺丝～' : '看看闪光的螺丝！', 1100);
  }

  function useClear() {
    if (!game || game.phase !== 'playing' || game.paused) return;
    if (game.props.clear <= 0) { showToast('「消除」次数用完啦～'); return; }
    if (game.flights.length || game.clearFx.length) { showToast('等螺丝落稳再用吧～', 1000); return; }
    if (!game.slots.length) { showToast('卡槽里还没有螺丝可以消除哦～', 1200); return; }
    const si = game.slots.length - 1;
    const item = game.slots[si];
    const color = item.color;
    let candidates = [];
    for (const b of game.boards) {
      if (b.remaining <= 0) continue;
      for (const n of b.nails) if (n.state === 'board' && n.color === color) candidates.push(n);
    }
    let hit = candidates.find(function (n) { return !nailIsBlocked(n); }) || candidates[0] || null;
    game.slots.splice(si, 1);
    game.clearFx.push({ color: color, x: 540, y: slotY(si), t: 0, dur: 0.48 });
    burst(540, slotY(si), color, 12);
    if (hit) {
      const b = game.boards[hit.boardId];
      const wp = nailWorld(b, hit);
      burst(wp.x, wp.y, color, 16);
      hit.state = 'gone';
      b.remaining--;
      if (b.remaining === 1) startSwing(b);
      else if (b.remaining === 0) { b.alive = false; startFall(b); sfx('drop'); }
    }
    game.props.clear--;
    game.hint = null;
    sfx('match');
    updateHud();
    showToast(hit ? '✨ 同色螺丝，直接消除！' : '✨ 清掉了一颗卡槽螺丝', 1100);
    checkFlowState();
  }

  function useShuffle() {
    if (!game || game.phase !== 'playing' || game.paused) return;
    if (game.diff === 'hell') { showToast('地狱保持唯一解，不能打乱。', 1500); return; }
    if (game.props.shuffle <= 0) { showToast('「打乱」次数用完啦～'); return; }
    if (game.flights.length || game.clearFx.length) { showToast('等螺丝落稳再打乱吧～', 1000); return; }
    const remain = [];
    for (const b of game.boards) for (const n of b.nails) if (n.state === 'board') remain.push(n);
    if (!remain.length) { showToast('已经没有能打乱的螺丝啦～', 1000); return; }

    // 1) 从当前局面构造一个一定走得通的螺丝顺序。
    const rem = game.boards.map(function (b) { return b.remaining; });
    const pool = new Set(remain.map(function (n) { return n.id; }));
    const order = [];
    while (pool.size) {
      const free = [];
      for (const id of pool) {
        const n = remain.find(function (x) { return x.id === id; });
        let blocked = false;
        for (const bid of n.blockedBy) if (rem[bid] === 2) { blocked = true; break; }
        if (!blocked) free.push(n);
      }
      if (!free.length) return;
      const pick = free[Math.floor(Math.random() * free.length)];
      pool.delete(pick.id); order.push(pick.id);
      rem[pick.boardId]--;
    }

    // 2) 相邻同色才能消：先按倒序把当前卡槽从顶到底逐颗配对清空，再用回文式色组铺完剩余钉子。
    //    （回文 A-B-C-C-B-A 的每一步：压栈→压栈→压栈→槽顶同色弹出→弹出→弹出，始终不超过4格。）
    const colors = new Array(game.totalNails).fill(-1);
    const slotColors = game.slots.map(function (s) { return s.color; });
    let at = 0;
    for (let i = slotColors.length - 1; i >= 0; i--) colors[order[at++]] = slotColors[i];
    const buffer = game.maxSlots - 1;
    const all = Array.from({ length: COLORS.length }, function (_, i) { return i; });
    while (at < order.length) {
      const left = order.length - at;
      const half = Math.min(buffer, all.length, Math.floor(left / 2));
      if (half < 1) return;
      const take = 2 * half;
      const p = all.slice();
      for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
      for (let j = 0; j < half; j++) {
        colors[order[at + j]] = p[j];
        colors[order[at + take - 1 - j]] = p[j];
      }
      at += take;
    }
    for (const n of remain) if (colors[n.id] >= 0) n.color = colors[n.id];
    game.data.solution = order.slice(); // 打乱后的可通关顺序（也便于后续提示与回归）
    game.props.shuffle--;
    game.hint = null;
    sfx('shuffle');
    updateHud();
    showToast('🌀 颜色已重洗，仍然保证可通关！', 1400);
    try {
      els.play.animate(
        [{ transform: 'translateX(0)' }, { transform: 'translateX(-11px) rotate(-1deg)' }, { transform: 'translateX(10px) rotate(1deg)' }, { transform: 'translateX(0)' }],
        { duration: 260, iterations: 1 }
      );
    } catch (e) {}
  }

  /* ------------------------------------------------------------------
     指针
     ------------------------------------------------------------------ */
  function eventPoint(e) {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
    return { x: x, y: y };
  }

  function getNailAt(x, y) {
    if (!game) return null;
    let best = null, bestD = (NAIL_R + 12) * (NAIL_R + 12); // 螺丝画大了，手指也更容易点中
    for (const b of game.boards) {
      if (b.remaining <= 0) continue;
      for (const n of b.nails) {
        if (n.state !== 'board') continue;
        const p = nailWorld(b, n);
        const dx = p.x - x, dy = p.y - y, d = dx * dx + dy * dy;
        if (d < bestD) { bestD = d; best = n; }
      }
    }
    return best;
  }

  function onPointerMove(e) {
    if (screen !== 'game' || !game || game.paused || game.phase !== 'playing') { if (canvas.style.cursor !== 'default') canvas.style.cursor = 'default'; return; }
    const p = eventPoint(e);
    const n = getNailAt(p.x, p.y);
    game.hoverId = n ? n.id : null;
    canvas.style.cursor = n ? (nailIsBlocked(n) ? 'not-allowed' : 'pointer') : 'default';
  }

  function onPointerDown(e) {
    if (screen !== 'game' || !game || game.paused || game.phase !== 'playing') return;
    e.preventDefault();
    const p = eventPoint(e);
    const n = getNailAt(p.x, p.y);
    if (!n) return;
    if (nailIsBlocked(n)) {
      sfx('error');
      if (save.lockedHints) {
        showToast('被上层木板压住了，先拆松上面那块！', 1300);
      } else {
        n.lockShake = 1;
        showToast('这颗钉子被压住了——变红的钉子在左右晃！', 1100);
        drawGame();
      }
      return;
    }
    if (game.slots.length + game.flights.length >= game.maxSlots) {
      showToast('卡槽就要满了，先想办法配对再点吧！', 1300);
      return;
    }
    launchNail(n);
  }

  /* ------------------------------------------------------------------
     成功 / 失败面板
     ------------------------------------------------------------------ */
  function showSuccessOverlay() {
    if (!game) return;
    game.winShown = true;
    hideDadEvent();
    const sp = game.special;
    els.successDuck.innerHTML = Art.gooseSvg('success-' + game.diff + '-' + game.stage, { look: sp ? sp.look : '' });
    els.successName.textContent = sp ? sp.name : game.duck.name;
    let sub;
    if (sp) sub = game.newCollect ? '✨ 新收藏！已收入收藏室' : '已收入收藏室 · 又救了一次';
    else sub = '第 ' + game.stage + ' 关小鸡获救';
    if (game.dadRescued === 'handsome') sub += ' · 帅气鸡把老魔豆鸡踢飞啦！';
    else if (game.dadRescued === 'mom') sub += ' · 妈妈鸡把老魔豆鸡骂走啦！';
    else if (game.dad) sub += ' · 老魔豆鸡被你赶跑啦！';
    if (game.usedPassCoin) sub = '🎫 通关币通过 · 本关用时不计入纪录';
    els.successSub.textContent = sub;
    els.successTime.textContent = game.usedPassCoin ? '⏱ 本关用时：—（通关币跳过）' : '⏱ 本关用时 ' + fmtClearTime(game.clearMs || Math.round(game.time * 1000));
    els.successProgressLabel.textContent = '特殊鸡收藏 ' + save.collection.length + ' / ' + SPECIALS.length;
    els.successProgressFill.style.width = Math.max(4, save.collection.length / SPECIALS.length * 100) + '%';
    els.btnNext.textContent = isCycleComplete() ? '看成绩单' : '下一关';
    els.successOverlay.classList.remove('hidden');
    els.successOverlay.dataset.look = sp ? sp.id : '';
    if (els.successTime && els.successSub.offsetHeight) {
      els.successTime.style.top = (els.successSub.offsetTop + els.successSub.offsetHeight + 4) + 'px';
      els.successProgress.style.top = (els.successTime.offsetTop + els.successTime.offsetHeight + 10) + 'px';
    }
    sfx('win');
  }

  function showLoseOverlay() {
    if (!game) return;
    game.loseShown = true;
    const sp = game.special;
    const rec = game.roastRecord || save.roastByLevel[game.diff + ':' + game.stage] || { count: 1, lastAt: game.roastAt || Date.now() };
    const recipe = game.recipe || recipeForAttempt(game.diff, game.stage, rec.count);
    els.loseOverlay.dataset.recipe = recipe.id;
    els.loseDuck.innerHTML = Art.gooseSvg('roast-' + game.diff + '-' + game.stage, { look: sp ? sp.look : '' }) +
      '<i class="roast-plate"></i><i class="steam s1"></i><i class="steam s2"></i><i class="steam s3"></i>' + recipeFxHtml(recipe);
    const loseTheme = game.theme || stageTheme(game.stage);
    els.loseTitle.textContent = recipe.name + '！';
    els.loseDesc.innerHTML = '<b>' + game.duck.name + '</b> 没救下来，' + loseTheme.death + '。<br>' +
      loseTheme.name + '（' + loseTheme.hint + '）· 第 ' + game.stage + ' 关 · 本关累计烤了 <b>' + rec.count + '</b> 只<br>' +
      '<div class="recipe-pop"><div class="rp-head">' + recipe.icon + ' 今日菜谱 · <b>' + recipe.method + ' ' + recipe.name + '</b></div><div>' + recipe.how + '</div><small>📖 已收集 ' + (save.recipes[recipe.id] || 1) + ' 次 · 菜谱 ' + (RECIPES.findIndex(function (r) { return r.id === recipe.id; }) + 1) + ' / ' + RECIPES.length + '</small></div>' +
      '<span style="font-size:24px;color:#81652d">下一只会刷新成新的一只，直到你过关。</span>';
    els.loseStamp.textContent = '已记入烤鸡仓和菜谱 · ' + fmtTime(game.roastAt || rec.lastAt) + ' · 第 ' + rec.count + ' 只';
    els.btnLoseRevive.textContent = '💗 复活币 ×' + save.reviveCoins;
    els.btnLoseRevive.title = save.reviveCoins > 0 ? '用 1 枚复活币：这只鸡不烤熟，重来本关' : '没有复活币：去仓库交易所兑换';
    els.btnLoseRevive.classList.toggle('ready', save.reviveCoins > 0);
    els.loseOverlay.classList.remove('hidden');
  }

  function shareScore() {
    const text = '我在《救救小鸡》无限仿制版里救出了 ' + rescuedTotal() + ' 只鸡，烤了 ' + roastTotal() + ' 只鸡（不许笑）。来试试这堆拧不完的螺丝！';
    const done = function () { showToast('已复制分享文案，快去炫耀吧！', 1500); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () { fallbackCopy(text); done(); });
    } else { fallbackCopy(text); done(); }
  }

  function fallbackCopy(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
    } catch (e) {}
  }

  /* ------------------------------------------------------------------
     绘制：木板、螺丝、粒子
     ------------------------------------------------------------------ */
  function boardPath(c, b) {
    c.beginPath();
    if (b.shape === 'disc') {
      c.arc(0, 0, b.r, 0, TAU);
    } else {
      const r = b.r == null ? Math.min(b.w, b.h) / 2 : b.r;
      Art.roundRect(c, -b.w / 2, -b.h / 2, b.w, b.h, Math.min(r, b.h / 2, b.w / 2));
    }
  }

  function frac(x) { return x - Math.floor(x); }

  // 真实横截面的年轮：偏心髓心、宽窄不均的闭合环、轻微摆动 + 少量放射细裂纹。
  function drawTreeRings(c, b, wood) {
    const R = b.r;
    const seed = (b.id + 1) * 7.31;
    const rnd = (n) => frac(Math.sin(seed + n * 12.9898) * 43758.5453);
    const cx = (rnd(1) - .5) * R * .30, cy = (rnd(2) - .5) * R * .24;
    const phase = rnd(3) * TAU;
    c.save();
    c.strokeStyle = wood.grain;
    c.lineCap = 'round';
    let rr = R * .07;
    let i = 0;
    while (rr < R * .92 && i < 24) {
      // 年景好坏让年轮宽窄交替，不是等距同心圆。
      rr += R * (.040 + .060 * rnd(10 + i * 3));
      if (rr > R * .945) break;
      const a1 = rnd(50 + i), a2 = rnd(120 + i), a3 = rnd(190 + i);
      c.beginPath();
      for (let j = 0; j <= 64; j++) {
        const a = j / 64 * TAU;
        const rad = rr * (1 + .034 * Math.sin(3 * a + phase + a1) + .018 * Math.sin(7 * a + phase * 1.7 + a2) + .009 * Math.sin(13 * a + a3));
        const x = cx + Math.cos(a) * rad;
        const y = cy + Math.sin(a) * rad * .94;
        if (j === 0) c.moveTo(x, y); else c.lineTo(x, y);
      }
      c.closePath();
      c.lineWidth = i % 4 === 0 ? 2.4 : 1.5;
      c.globalAlpha = .70 + .25 * rnd(250 + i);
      c.stroke();
      i++;
    }
    c.globalAlpha = 1;
    // 髓心一小点深色，不在圆盘几何中心。
    c.fillStyle = 'rgba(72,34,14,.64)';
    c.beginPath(); c.ellipse(cx, cy, R * .036, R * .050, .4, 0, TAU); c.fill();
    // 年轮间少量细放射裂纹（沿髓心向外）。
    const rays = 4 + Math.floor(rnd(400) * 3);
    for (let k = 0; k < rays; k++) {
      const a = rnd(500 + k) * TAU;
      const r0 = R * (.24 + .22 * rnd(600 + k));
      const r1 = Math.min(R * .93, r0 + R * (.28 + .26 * rnd(700 + k)));
      c.strokeStyle = 'rgba(92,49,22,' + (.14 + .14 * rnd(800 + k)).toFixed(2) + ')';
      c.lineWidth = 1.2 + rnd(900 + k) * 1.3;
      c.beginPath(); c.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      c.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); c.stroke();
    }
    c.restore();
  }

  function drawBoardRaw(c, b) {
    const wood = WOODS[b.tone % WOODS.length];
    const isDisc = b.shape === 'disc';
    const w = isDisc ? b.r * 2 : b.w;
    const h = isDisc ? b.r * 2 : b.h;
    const half = h / 2;
    c.save();
    c.translate(b.x, b.y);
    c.rotate(rad(b.angle));
    // 不加强厚侧壁；保留无黑边，只加更实的分层投影（上层画在下层之后，影会落在下层上）。
    const lift = Math.min(8, Math.max(0, (b.layer || 1) - 1) * 0.8);
    c.save();
    c.shadowColor = 'rgba(0, 0, 0, .74)'; c.shadowBlur = 19 + lift * 3; c.shadowOffsetY = 12 + lift;
    c.fillStyle = wood.base; boardPath(c, b); c.fill();
    c.restore();
    const lg = c.createLinearGradient(0, -half, 0, half);
    lg.addColorStop(0, wood.light); lg.addColorStop(.46, wood.base); lg.addColorStop(1, wood.dark);
    c.fillStyle = lg; boardPath(c, b); c.fill();
    // 纹理
    c.save(); boardPath(c, b); c.clip();
    if (isDisc) {
      const r = b.r;
      drawTreeRings(c, b, wood);
      c.strokeStyle = 'rgba(255,228,162,.30)'; c.lineWidth = 5;
      c.beginPath(); c.arc(0, 0, r * .82, -2.76, -1.92); c.stroke();
      c.fillStyle = 'rgba(255,231,180,.13)'; c.beginPath(); c.ellipse(-r * .3, -r * .44, r * .48, r * .22, -.4, 0, TAU); c.fill();
    } else {
      const cnt = 7 + (b.id % 3);
      c.lineWidth = 3.2; c.strokeStyle = wood.grain; c.lineCap = 'round';
      for (let i = 0; i < cnt; i++) {
        const fy = -half + 11 + (i + .3) * (h - 22) / cnt;
        const x1 = -w / 2 + 15, x2 = w / 2 - 15;
        const k1 = (frac(Math.sin(b.id * 4.31 + i * 7.3) * 113) - .5) * 8;
        const k2 = (frac(Math.sin(b.id * 6.17 + i * 3.1) * 51) - .5) * 5;
        c.beginPath(); c.moveTo(x1, fy + k1 * .16);
        c.bezierCurveTo(x1 + w * .22, fy + k1, x1 + w * .57, fy - k2, x2, fy + k2 * .3); c.stroke();
      }
      c.fillStyle = 'rgba(255,241,205,.18)';
      Art.roundRect(c, -w / 2 + 12, -half + 7, w - 24, Math.max(8, h * .16), Math.max(4, h * .07)); c.fill();
      c.fillStyle = 'rgba(0,0,0,.09)'; c.fillRect(-w / 2, half - 13, w, 13);
      c.strokeStyle = 'rgba(255,232,177,.36)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-w / 2 + 18, -half + 17); c.lineTo(w / 2 - 29, -half + 17); c.stroke();
      c.strokeStyle = 'rgba(255,222,160,.25)'; c.lineWidth = 8; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-w * .34, half * .5); c.lineTo(-w * .18, -half * .5); c.stroke();
    }
    c.restore();
    // 不再描黑边：只留内沿亮边与下方暗线，让材质本身成形。
    c.save();
    boardPath(c, b); c.clip();
    c.strokeStyle = 'rgba(47,24,11,.52)'; c.lineWidth = 10;
    if (isDisc) { c.beginPath(); c.arc(0, 0, b.r - 1, 0, TAU); c.stroke(); }
    else {
      const rr = (b.r == null ? Math.min(w, h) / 2 : b.r) - 1;
      Art.roundRect(c, -w / 2 + 1, -h / 2 + 1, w - 2, h - 2, Math.max(4, rr)); c.stroke();
    }
    c.restore();
    boardPath(c, b);
    c.lineWidth = 3.4; c.strokeStyle = 'rgba(255,240,190,.50)';
    if (isDisc) { c.beginPath(); c.arc(0, 0, b.r - 7.5, 0, TAU); c.stroke(); }
    else {
      const rr = (b.r == null ? Math.min(w, h) / 2 : b.r) - 6;
      Art.roundRect(c, -w / 2 + 6, -h / 2 + 6, w - 12, h - 12, Math.max(4, rr)); c.stroke();
    }
    c.restore();
  }

  function getBoardSprite(b) {
    const w = b.shape === 'disc' ? b.r * 2 : b.w;
    const h = b.shape === 'disc' ? b.r * 2 : b.h;
    const key = [b.shape, w, h, b.r || 0, b.tone || 0, b.id, b.layer || 1].join('|');
    let sp = boardSpriteCache.get(key);
    if (sp) return sp;
    const sw = Math.ceil(w + 96), sh = Math.ceil(h + 96);
    const cv = document.createElement('canvas'); cv.width = sw; cv.height = sh;
    const g = cv.getContext('2d');
    const fake = Object.assign({}, b, { x: sw / 2, y: sh / 2, angle: 0 });
    drawBoardRaw(g, fake);
    sp = { canvas: cv, cx: sw / 2, cy: sh / 2 };
    boardSpriteCache.set(key, sp);
    return sp;
  }
  function drawBoard(c, b) {
    const sp = getBoardSprite(b);
    c.save();
    c.translate(b.x, b.y);
    c.rotate(rad(b.angle));
    c.drawImage(sp.canvas, -sp.cx, -sp.cy);
    c.restore();
  }

  function drawScrewRaw(c, x, y, color, r, opt) {
    opt = opt || {};
    const col = COLORS[((color % COLORS.length) + COLORS.length) % COLORS.length];
    c.save();
    c.translate(x, y);
    if (opt.rot) c.rotate(opt.rot);
    if (opt.scale) c.scale(opt.scale, opt.scale);
    if (opt.alpha != null) c.globalAlpha = opt.alpha;
    // 去黑边：不堆厚侧壁，用下方短投影让螺丝压在木板上；材质靠金属高光而不是黑圈。
    c.save();
    c.shadowColor = 'rgba(0,0,0,.62)'; c.shadowBlur = 12; c.shadowOffsetY = 6;
    c.fillStyle = col.lo; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
    c.restore();
    // 彩色盘面
    const g = c.createRadialGradient(-r * .38, -r * .42, r * .08, 0, 0, r * 1.05);
    g.addColorStop(0, col.hi); g.addColorStop(.22, col.main); g.addColorStop(.78, col.main); g.addColorStop(1, col.lo);
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
    // 金属斜向反光带（只属于螺丝，木板没有这种硬亮面）。
    c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
    const sheen = c.createLinearGradient(-r * .9, -r, -r * .05, r * .6);
    sheen.addColorStop(0, 'rgba(255,255,255,.34)'); sheen.addColorStop(.35, 'rgba(255,255,255,.10)'); sheen.addColorStop(.55, 'rgba(255,255,255,0)');
    c.fillStyle = sheen; c.fillRect(-r, -r, r * 2, r * 2);
    c.restore();
    // 金属亮边 + 高光：让螺丝像一颗卡通罐头盖
    c.strokeStyle = 'rgba(255,248,214,.62)'; c.lineWidth = Math.max(2.5, r * .065);
    c.beginPath(); c.arc(0, 0, r * .91, 0, TAU); c.stroke();
    // 底部暗面
    c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
    c.fillStyle = 'rgba(0,0,0,.16)'; c.beginPath(); c.ellipse(0, r * .62, r * .92, r * .55, 0, 0, TAU); c.fill(); c.restore();
    // 内环
    c.strokeStyle = 'rgba(41,8,4,.36)'; c.lineWidth = Math.max(2.4, r * .11);
    c.beginPath(); c.arc(0, 0, r * .77, 0, TAU); c.stroke();
    // 左上高光弧
    c.strokeStyle = 'rgba(255,255,255,.78)'; c.lineWidth = Math.max(2.8, r * .12); c.lineCap = 'round';
    c.beginPath(); c.arc(0, 0, r * .81, -2.63, -1.55); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.44)'; c.lineWidth = Math.max(2, r * .075);
    c.beginPath(); c.arc(0, 0, r * .84, -.9, -.43); c.stroke();
    // 十字/叉字槽
    c.save();
    if (col.mark === 'x') c.rotate(Math.PI / 4);
    const d = r * .31;
    c.strokeStyle = 'rgba(35,12,5,.74)'; c.lineWidth = Math.max(4.5, r * .22); c.lineCap = 'round';
    c.beginPath(); c.moveTo(-d, 0); c.lineTo(d, 0); c.moveTo(0, -d); c.lineTo(0, d); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.15)'; c.lineWidth = Math.max(1.2, r * .045);
    c.beginPath(); c.moveTo(-d * .85, -r * .055); c.lineTo(d * .85, -r * .055); c.stroke();
    c.restore();
    c.fillStyle = 'rgba(255,255,255,.82)';
    c.beginPath(); c.arc(-r * .36, -r * .45, r * .125, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.28)';
    c.beginPath(); c.arc(r * .34, r * .39, r * .055, 0, TAU); c.fill();
    c.restore();
  }

  function getScrewSprite(color, r) {
    const ci = ((color % COLORS.length) + COLORS.length) % COLORS.length;
    const key = ci + '|' + r;
    let sp = screwSpriteCache.get(key);
    if (sp) return sp;
    const pad = Math.ceil(28 + r * 0.12);
    const side = Math.ceil((r + pad) * 2);
    const cv = document.createElement('canvas'); cv.width = side; cv.height = side;
    drawScrewRaw(cv.getContext('2d'), side / 2, side / 2, ci, r, {});
    sp = { canvas: cv, cx: side / 2, cy: side / 2 };
    screwSpriteCache.set(key, sp);
    return sp;
  }
  function drawScrew(c, x, y, color, r, opt) {
    opt = opt || {};
    const sp = getScrewSprite(color, r);
    c.save();
    c.translate(x, y);
    if (opt.rot) c.rotate(opt.rot);
    if (opt.scale) c.scale(opt.scale, opt.scale);
    if (opt.alpha != null) c.globalAlpha = opt.alpha;
    c.drawImage(sp.canvas, -sp.cx, -sp.cy);
    c.restore();
  }

  function drawLockBadgeRaw(c, x, y, scale) {
    c.save(); c.translate(x, y);
    if (scale) c.scale(scale, scale);
    c.fillStyle = 'rgba(7,13,18,.92)'; c.strokeStyle = '#f4c05a'; c.lineWidth = 2.5;
    c.beginPath(); c.arc(0, 0, 15, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = '#ffdc84'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.arc(0, -2, 5, Math.PI, 0); c.stroke();
    c.fillStyle = '#ffdc84'; Art.roundRect(c, -7, -1.5, 14, 11, 3); c.fill();
    c.restore();
  }

  function drawLockBadge(c, x, y, scale) {
    let sp = lockSpriteCache.get(1);
    if (!sp) {
      const side = 64;
      const cv = document.createElement('canvas'); cv.width = side; cv.height = side;
      drawLockBadgeRaw(cv.getContext('2d'), side / 2, side / 2, 1);
      sp = { canvas: cv, cx: side / 2, cy: side / 2 };
      lockSpriteCache.set(1, sp);
    }
    const sc = scale || 1;
    const w = sp.canvas.width * sc, h = sp.canvas.height * sc;
    c.drawImage(sp.canvas, x - w / 2, y - h / 2, w, h);
  }

  function drawHintRing(c, x, y, t, nr) {
    const pulse = 0.75 + 0.25 * Math.sin(t * 9);
    c.save();
    c.strokeStyle = 'rgba(255,229,110,' + (0.88 * pulse) + ')';
    c.lineWidth = 7; c.beginPath(); c.arc(x, y, (nr || NAIL_R) + 15 + 5 * Math.sin(t * 7), 0, TAU); c.stroke();
    c.strokeStyle = 'rgba(255,244,175,' + (0.28 * pulse) + ')';
    c.lineWidth = 18; c.beginPath(); c.arc(x, y, (nr || NAIL_R) + 24, 0, TAU); c.stroke();
    c.restore();
  }

  // 固定四个卡槽位；旧的锁槽分支已不再绘制。
  function drawSlotFrame(c, i, locked, t) {
    const y = slotY(i), x = 540;
    c.save(); c.translate(x, y);
    c.save();
    c.fillStyle = locked ? 'rgba(18,24,29,.88)' : 'rgba(7,34,39,.68)';
    c.strokeStyle = locked ? 'rgba(121,137,143,.52)' : (i < 2 && game.diff === 'hell' ? 'rgba(255,186,120,.52)' : 'rgba(255,226,146,.46)');
    c.lineWidth = 5; c.setLineDash(locked ? [] : [11, 12]);
    c.beginPath(); c.ellipse(0, 0, 64, 58, 0, 0, TAU); c.fill(); c.stroke();
    c.restore();
    if (locked) {
      c.save(); c.rotate(i % 2 ? 0.55 : -0.55);
      for (let k = -2; k <= 2; k++) {
        c.save(); c.translate(k * 22, 0); if (k % 2 === 0) c.rotate(Math.PI / 2);
        c.fillStyle = '#9aa6ad'; c.strokeStyle = '#232b31'; c.lineWidth = 4;
        Art.roundRect(c, -13, -7, 26, 14, 7); c.fill(); c.stroke();
        c.fillStyle = 'rgba(255,255,255,.34)'; Art.roundRect(c, -9, -5, 13, 4, 2); c.fill();
        c.restore();
      }
      c.restore();
      c.save(); c.fillStyle = '#ffd76a'; c.strokeStyle = '#3b2a0c'; c.lineWidth = 3;
      Art.roundRect(c, -14, -4, 28, 22, 5); c.fill(); c.stroke();
      c.strokeStyle = '#3b2a0c'; c.lineWidth = 4; c.beginPath(); c.arc(0, -3, 8, Math.PI, 0); c.stroke();
      c.fillStyle = '#3b2a0c'; c.beginPath(); c.arc(0, 5, 3, 0, TAU); c.fill(); c.restore();
    } else if (Math.sin(t * 2.4 + i * .8) > 0.4) {
      c.fillStyle = 'rgba(255,248,205,.16)'; c.beginPath(); c.ellipse(0, 0, 50, 45, 0, 0, TAU); c.fill();
    }
    c.restore();
  }

  function drawRopes(c) {
    if (!game || !game.ropes) return;
    for (const rope of game.ropes) {
      const na = game.boards[Math.floor(rope.a / 2)].nails[rope.a % 2];
      const nb = game.boards[Math.floor(rope.b / 2)].nails[rope.b % 2];
      if (!na || !nb || na.state !== 'board' || nb.state !== 'board') continue;
      const pa = nailWorld(game.boards[na.boardId], na), pb = nailWorld(game.boards[nb.boardId], nb);
      const dist = Math.hypot(pb.x - pa.x, pb.y - pa.y) || 1;
      const sag = Math.min(90, 22 + dist * .12) + Math.sin(game.time * 2.5 + rope.id) * 4;
      const sway = Math.sin(game.time * 4.2 + rope.id) * Math.min(7, dist * .025);
      c.save();
      c.lineCap = 'round';
      c.strokeStyle = '#3d1d0b'; c.lineWidth = 22;
      c.beginPath(); c.moveTo(pa.x, pa.y); c.quadraticCurveTo((pa.x + pb.x) / 2 + sway, (pa.y + pb.y) / 2 + sag, pb.x, pb.y); c.stroke();
      c.strokeStyle = '#ffd45d'; c.lineWidth = 14; c.stroke();
      c.strokeStyle = '#a74f22'; c.lineWidth = 5; c.setLineDash([5, 10]); c.stroke();
      c.restore();
    }
  }

  function drawGame() {
    if (!game) return;
    const c = ctx;
    const nr = game.diff === 'hell' ? 35 : NAIL_R; // 地狱木板叠得密，螺丝略小一点
    c.clearRect(0, 0, W, H);
    if (!game.bgScene) {
      const sc = document.createElement('canvas'); sc.width = W; sc.height = H;
      const sg = sc.getContext('2d');
      sg.drawImage(game.bg, 0, 0);
      Art.drawThemeScene(sg, 'easy', 0);
      game.bgScene = sc;
    }
    c.drawImage(game.bgScene, 0, 0);

    const ordered = game.boards.slice().sort(function (a, b) { return a.layer - b.layer || a.id - b.id; });
    const layerOrder = [];
    for (const b of ordered) if (layerOrder.indexOf(b.layer) < 0) layerOrder.push(b.layer);
    layerOrder.sort(function (a, b) { return a - b; });
    const hov = game.hoverId;

    // 同一层严格按 id 前后画：前层木板和它的钉帽会挡住后层，前后关系和判定共用 (layer,id)。
    for (const b of ordered) {
      if (b.alive || b.mode === 'falling') drawBoard(c, b);
      else if (b.mode === 'shatter') {
        c.save(); c.globalAlpha = Math.max(0, 1 - b.shatterT / .2); drawBoard(c, b); c.restore();
      }
      if (!b.alive) continue;
      for (const n of b.nails) {
        if (n.state !== 'board' || nailIsBlocked(n)) continue;
        const p = nailWorld(b, n);
        const sh = (n.shake > 0 ? Math.sin(n.shake * 35) * 8 * n.shake : 0) +
          (n.lockShake > 0 ? Math.sin(n.lockShake * 75) * 13 * Math.min(1, n.lockShake * 2.8) : 0) +
          (n.ropeSwing > 0 ? Math.sin(n.ropeSwing * 68) * 12 * Math.min(1, n.ropeSwing * 1.5) : 0);
        if (hov === n.id) {
          c.save(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 4;
          c.beginPath(); c.arc(p.x, p.y, nr + 10, 0, TAU); c.stroke(); c.restore();
        }
        drawScrew(c, p.x + sh, p.y, n.color, nr, { rot: b.angle * 0.02 });
      }
    }
    drawRopes(c);

    // 被上层板压住的螺丝本体已经藏在上层板下面；只在最上层留小锁提示与变红反馈。
    for (const b of ordered) {
      if (!b.alive) continue;
      for (const n of b.nails) {
        if (n.state !== 'board' || !nailIsBlocked(n)) continue;
        const p = nailWorld(b, n);
        const sh = (n.lockShake > 0 ? Math.sin(n.lockShake * 75) * 13 * Math.min(1, n.lockShake * 2.8) : 0);
        if (save.lockedHints) drawLockBadge(c, p.x + sh + 23, p.y - 24, 1.22);
        if (n.lockShake > 0) {
          c.save(); c.globalAlpha = Math.min(1, n.lockShake * 1.8);
          c.fillStyle = 'rgba(255,58,44,.38)'; c.beginPath(); c.arc(p.x + sh, p.y, nr + 5, 0, TAU); c.fill();
          c.strokeStyle = '#ffd7c7'; c.lineWidth = 6; c.stroke(); c.restore();
        }
      }
    }

    if (game.hint && game.hint.t > 0) {
      for (const id of game.hint.ids) {
        const b = game.boards[Math.floor(id / 2)], n = b.nails[id % 2];
        if (n.state === 'board') { const p = nailWorld(b, n); drawHintRing(c, p.x, p.y, game.time, nr); }
      }
    }

    // 正在飞的螺丝
    for (const f of game.flights) {
      const p = flightPosition(f);
      const k = clamp(f.t / f.dur, 0, 1);
      const sc = 1 - 0.08 * Math.sin(k * Math.PI);
      drawScrew(c, p.x, p.y, f.color, nr + 1.5, { rot: p.rot, scale: sc });
    }

    // 固定四个卡槽位，不画锁链或额外锁定槽。
    for (let si = MAX_SLOT_SLOTS - 1; si >= 0; si--) drawSlotFrame(c, si, si >= game.maxSlots, game.time);
    // 卡槽里的螺丝
    for (let i = 0; i < game.slots.length; i++) {
      drawScrew(c, 540, slotY(i), game.slots[i].color, nr + 1.5, {});
    }
    // 刚配对消失的残影
    for (const fx of game.clearFx) {
      const k = clamp(fx.t / fx.dur, 0, 1);
      drawScrew(c, fx.x, fx.y, fx.color, nr + 1.5, { alpha: 1 - k * k, scale: 1 + 0.32 * k, rot: k * 2.6 });
      if (k < .44) {
        c.save(); c.globalAlpha = .65 * (1 - k / .44); c.strokeStyle = '#fff4a9'; c.lineWidth = 5;
        c.beginPath(); c.arc(fx.x, fx.y, 34 + k * 190, 0, TAU); c.stroke(); c.restore();
      }
    }
    // 星屑
    for (const p of game.particles) {
      const k = clamp(p.t / p.life, 0, 1);
      c.save(); c.globalAlpha = 1 - k; c.fillStyle = COLORS[p.color % COLORS.length].hi;
      c.translate(p.x, p.y); c.rotate(p.t * 7);
      c.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      c.restore();
    }
    // 木板摔碎的木屑：飞出、翻滚、淡出
    for (const s of game.splinters) {
      const k = clamp(s.t / s.life, 0, 1);
      c.save(); c.globalAlpha = 1 - k * k; c.translate(s.x, s.y); c.rotate(s.rot); c.fillStyle = s.color;
      if (s.kind === 0) {
        Art.roundRect(c, -s.w / 2, -s.h / 2, s.w, s.h, 2); c.fill();
      } else {
        c.beginPath(); c.moveTo(-s.w / 2, s.h / 2); c.lineTo(s.w / 2, -s.h / 2); c.lineTo(s.w * .12, s.h / 2); c.closePath(); c.fill();
      }
      c.restore();
    }
  }

  /* ------------------------------------------------------------------
     事件绑定和启动
     ------------------------------------------------------------------ */
  function bindEvents() {
    els.heroGoose.innerHTML = Art.gooseSvg('hero');
    els.heroPigeon.innerHTML = Art.pigeonSvg('hero');

    els.startBtn.addEventListener('click', startFromHome);
    els.homeHelp.addEventListener('click', function () { sfx('click'); openHelp(); });
    els.homeTutorial.addEventListener('click', function () { sfx('click'); openTutorial(); });
    els.homeArchivesLink.addEventListener('click', function () { sfx('click'); openArchives(); });
    els.homeWarehouseLink.addEventListener('click', function () { sfx('click'); openWarehouse('roast'); });
    els.homeCollectionLink.addEventListener('click', function () { sfx('click'); openWarehouse('collection'); });
    els.btnRoastHome.addEventListener('click', function () { sfx('click'); openWarehouse('roast'); });
    els.btnCollectionHome.addEventListener('click', function () { sfx('click'); openWarehouse('collection'); });

    els.homeSettings.addEventListener('click', function () { sfx('click'); openSettings(); });
    els.playGear.addEventListener('click', function () { sfx('click'); openSettings(); });
    els.homeSound.addEventListener('click', function () {
      save.sound = !save.sound; persistSave(); updateHome();
      syncBgm();
      if (save.sound) sfx('click');
    });

    els.modalCard.addEventListener('click', function (e) {
      const b = e.target.closest('[data-action]');
      if (!b) return;
      sfx('click');
      handleModalAction(b.dataset.action, b);
    });
    els.modalWrap.addEventListener('click', function (e) {
      if (e.target === els.modalWrap) closeModal();
    });
    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modalType) closeModal();
    });

    els.hintBtn.addEventListener('click', function () { sfx('click'); useHint(); });
    els.btnPassCoin.addEventListener('click', function () { sfx('click'); openPassCoinConfirm(); });
    els.btnClear.addEventListener('click', function () { sfx('click'); useClear(); });
    els.btnShuffle.addEventListener('click', function () { sfx('click'); useShuffle(); });

    els.btnNext.addEventListener('click', function () {
      if (!game) { goHome(); return; }
      sfx('click');
      if (isCycleComplete()) { openCycleSummary(); return; }
      const cur = game.diff;
      if ((save.progress[cur] || 0) >= STAGES_PER_DIFF) {
        const nd = nextUnfinishedDifficulty(cur);
        if (nd) {
          save.difficulty = nd; persistSave(); goHome();
          showToast('「' + DIFFS[cur].name + '」通关啦，换「' + DIFFS[nd].name + '」继续！', 2400);
        } else openCycleSummary();
        return;
      }
      startStage(cur, nextStageFor(cur));
    });
    els.btnHomeFromSuccess.addEventListener('click', function () { sfx('click'); goHome(); });
    els.btnBookFromSuccess.addEventListener('click', function () { sfx('click'); openWarehouse('collection'); });
    els.btnShareFromSuccess.addEventListener('click', shareScore);
    els.btnLoseRetry.addEventListener('click', function () {
      if (!game) return;
      const diff = game.diff, st = game.stage;
      sfx('click');
      startStage(diff, st);
    });
    els.btnLoseRevive.addEventListener('click', function () { sfx('click'); useReviveCoin(); });
    els.btnLoseHome.addEventListener('click', function () { sfx('click'); goHome(); });
    els.btnLoseWarehouse.addEventListener('click', function () { sfx('click'); openWarehouse('roast'); });

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerleave', function () { if (game) game.hoverId = null; canvas.style.cursor = 'default'; });
    canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });

    window.addEventListener('resize', fitStage);
    if (window.visualViewport) window.visualViewport.addEventListener('resize', fitStage);
    window.addEventListener('orientationchange', function () { setTimeout(fitStage, 150); });
    window.addEventListener('pointerdown', function () { getAudio(); }, { once: true });
    window.addEventListener('pointerdown', function () { if (save && save.tilt) enableTiltSensor(true); }, { passive: true });
  }

  function init() {
    if (SILENT_MODE) document.documentElement.classList.add('silent-mode');
    const ids = [
      'stage', 'game', 'home', 'play', 'homeSettings', 'homeSound', 'homeFx', 'heroGoose', 'heroPigeon',
      'diffRow', 'levelPill', 'levelPillText', 'homeStats', 'startBtn', 'homeHelp',
      'homeWarehouseLink', 'homeCollectionLink', 'btnRoastHome', 'btnCollectionHome',
      'homeRoastCount', 'homeCollectionCount', 'levelTitle', 'progressPct', 'progressFill',
      'levelName', 'playGear', 'hintBtn', 'btnPassCoin', 'passCoinCount', 'btnClear', 'clearCount', 'btnShuffle', 'shuffleCount',
      'slotIndicator', 'slotInfo', 'coach', 'coachText', 'coachArrow', 'successOverlay',
      'homeTutorial', 'homeArchivesLink', 'slotRule', 'themeHint', 'dadEvent', 'dadAvatar', 'dadBubble', 'rescueLayer', 'rescueCast',
      'successDuck', 'successName', 'successSub', 'successTime', 'successProgress', 'successProgressLabel', 'successProgressFill',
      'btnHomeFromSuccess', 'btnBookFromSuccess', 'btnShareFromSuccess', 'btnNext',
      'loseOverlay', 'loseDuck', 'loseTitle', 'loseDesc', 'loseStamp', 'btnLoseHome', 'btnLoseRevive',
      'btnLoseRetry', 'btnLoseWarehouse', 'modalWrap', 'modalCard', 'toast',
    ];
    for (const id of ids) if (!els[id]) els[id] = $(id);
    els.startText = els.startBtn.querySelector('.start-text');
    stage = els.stage; canvas = els.game;

    // 低端机：画布从 1080×1920 降到 720×1280，并锁 30fps；所有坐标仍按 1080 设计稿写。
    // 从中学到中端手机开始做：不再为低端机把画布/关卡砍半；只对明确极低内存设备降级。
    lowPower = typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 2;
    renderScale = lowPower ? 2 / 3 : 1;
    if (renderScale !== 1) {
      canvas.width = Math.round(W * renderScale);
      canvas.height = Math.round(H * renderScale);
    }
    ctx = canvas.getContext('2d');
    ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);

    save = loadSave();
    homeBg = Art.makeHomeBackground();
    if (save.tilt !== false) enableTiltSensor(false);
    bindEvents();
    fitStage();
    updateHome();
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(homeBg, 0, 0);
    if (!save.tutorialSeen) openTutorial();

    requestAnimationFrame(function loop(now) {
      if (loop.last == null) loop.last = now;
      const gap = now - loop.last;
      if (lowPower && gap < 31) { requestAnimationFrame(loop); return; }
      const dt = Math.min(0.05, Math.max(0, gap / 1000));
      loop.last = now;
      if (screen === 'game' && game && !game.paused) {
        updateGame(dt);
        drawGame();
      }
      requestAnimationFrame(loop);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  // 调试 / 自动化接口（不参与正常游玩）
  window.__STD__ = {
    getGame: function () { return game; },
    getSave: function () { return save; },
    startStage: startStage,
    startLevel: function (n) { startStage(save.difficulty, n); },
    goHome: goHome,
    getAccessibleNails: getAccessibleNails,
    nailIsBlocked: nailIsBlocked,
    nailWorld: nailWorld,
    flightPosition: flightPosition,
    slotY: slotY,
    useHint: useHint,
    useClear: useClear,
    useShuffle: useShuffle,
    launchNail: launchNail,
    openWarehouse: openWarehouse,
    specialForStage: DG.specialForStage,
    openTutorial: openTutorial,
    openCycleSummary: openCycleSummary,
    buildCycleReport: buildCycleReport,
    roastPrice: roastPrice,
    sellRoast: sellRoast,
    sellAllRoasts: sellAllRoasts,
    buyReviveCoin: buyReviveCoin,
    buyPassCoin: buyPassCoin,
    useReviveCoin: useReviveCoin,
    usePassCoin: usePassCoin,
    archiveCycle: archiveCycle,
    openArchives: openArchives,
    openFinalThanks: openFinalThanks,
    TOTAL_CYCLES: TOTAL_CYCLES,
    STAGES_PER_DIFF: STAGES_PER_DIFF,
    CYCLE_LEVELS: CYCLE_LEVELS,
    getMusicState: function () { return { theme: bgmTheme, timer: !!bgmTimer, step: bgmStep, scheduled: bgmScheduled, contextState: actx ? actx.state : null }; },
    getThemeInfo: function () { return BG_ROTATION.map(function (t) { return Object.assign({}, t); }); },
    recipeForAttempt: recipeForAttempt,
    RECIPES: RECIPES,
    getRenderScale: function () { return renderScale; },
    isLowPower: function () { return lowPower; },
    getTilt: function () { return { x: tiltState.x, y: tiltState.y, tx: tiltState.tx, ty: tiltState.ty, angle: tiltAngleDeg(), hasReading: tiltState.hasReading, listening: tiltState.listening, supported: tiltState.supported, permission: tiltState.permission }; },
    tiltViewPoint: tiltViewPoint,
  };
})();
