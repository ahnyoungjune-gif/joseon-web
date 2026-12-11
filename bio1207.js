/* ==== bio1207.js (12/07 설계3, 아이디어 대기열 가-8): 만난 동식물·곤충이 분야별 플러스 효과
   생물 카드(species1124.js, G.p.sp1124 = {생물id: {y,m}})로 만난 생물마다 어느 연구 분야에 도움이 되는지 정해
   그 분야 기술의 연구 비용을 조금씩 깎는다(분야마다 상한). 만난 수가 곧 효과다 — 저장 키를 새로 만들지 않는다(매번 계산).
   - 분류: 생물 id 의 이름 단서(범·곰·매→군사, 고래·갈매기→항해, 두꺼비·뱀→의학, 꿀벌→농업 …). 어디에도 안 맞으면 생물학.
   - 식물(고유 식물 6종)은 농업·의학 쪽으로 더 크게 친다.
   - 효과: techCost(t) × (1 − 그 기술이 속한 분야들 중 가장 큰 보너스). 상한 BONUS_CAP.
   - 보이기: 연구 창에 「생물 도감 효과」 한 줄(분야 이름은 게임의 TFIELDS 를 따라 각 나라 말로 나온다).
   + 숫자층(BioLayer1207): 고을·칸별 종류별 개체 수 — 「볼 때만 붕괴」 데이터층(window.BioLayer1207.cell/sample/take).
   기존 코드는 고치지 않고 techCost 와 researchWin 을 감싼다. 웹판 전용(체험판은 생물 카드가 없다). 수치는 상수 // 결정 대기(밸런스: 마스터봇). 글 18개 언어. */
(function () {
  'use strict';
  if (window.__BIO1207) return; window.__BIO1207 = true;
  if (!window.M23 || window.M23_IS_DEMO) return;   // 생물 카드가 없는 판(체험판)은 건너뜀

  const PER_SPECIES = 0.0015;      // 생물 한 종이 그 분야 연구 비용을 깎는 비율(0.15%)
  const PER_PLANT = 0.004;         // 식물 한 종(농업·의학)
  const BONUS_CAP = 0.25;          // 한 분야 최대(−25%)
  const SHOW_TOP = 4;              // 연구 창에 보여 줄 분야 수
  const PLANT_IDS = { geumgang: 'agri', koreanfir: 'med', jejucherry: 'agri', rafflesia: 'med', baobab: 'agri', sequoia: 'eng',
    geumgangpine: 'eng', ginkgo: 'med', mugunghwa: 'cul', miseon: 'bio', wildginseng: 'med', camellia: 'biz', bamboo: 'craft', hallorchid: 'agri',
    dragonblood: 'med', welwitschia: 'bio', venusflytrap: 'bio', titanarum: 'bio', cacao: 'food', coffeetree: 'food', rubbertree: 'chem', teaplant: 'food', persimmon: 'agri', jujube: 'med', chestnut: 'agri', pear: 'agri', peach: 'agri', apricot: 'med' };   // 12/10 열매나무 6종(분야는 임시: 마스터 결정 대기)   // 3차(세계 식물)   // 1207 보강안 식물(species_batch1)

  /* 이름 단서 → 분야. 앞에 있는 묶음이 먼저 맞는다. 어디에도 안 맞으면 bio */
  const RULES = [
    ['sea', ['whale', 'seal', 'sea', 'tern', 'gull', 'penguin', 'gannet', 'albatross', 'petrel', 'dolphin', 'turtle', 'kittiwa', 'razorbill', 'murre', 'cormorant', 'pelican', 'skua', 'jaeger', 'walrus', 'gangchi', 'shearwater', 'puffin', 'loon', 'manta', 'nautilus', 'coelacanth']],
    ['mil', ['tiger', 'lion', 'leopard', 'cheetah', 'wolf', 'bear', 'eagle', 'hawk', 'falcon', 'kite', 'condor', 'buzzard', 'harrier', 'osprey', 'hyena', 'crocodile', 'alligator', 'rhino', 'elephant', 'kestrel', 'sparrowhawk', 'goshawk', 'jaguar', 'panther', 'coyote', 'badger']],
    ['animal', ['horse', 'cattle', 'ox', 'yak', 'sheep', 'pig', 'boar', 'buffalo', 'camel', 'llama', 'alpaca', 'donkey', 'chicken', 'junglefowl', 'turkey', 'goose', 'duck', 'jindo', 'zebra', 'impala', 'springbok', 'reddeer', 'roe', 'deer', 'dog', 'chikso', 'donggyeong']],
    ['med', ['toad', 'frog', 'snake', 'viper', 'cobra', 'gecko', 'lizard', 'tortoise', 'salamander', 'leech', 'moonbear', 'muskdeer', 'musk', 'gureong', 'namsaeng', 'horseshoe']],
    ['agri', ['bee', 'apis', 'honey', 'earthworm', 'sparrow', 'lark', 'bunting', 'quail', 'pigeon', 'dove', 'finch', 'pheasant', 'hare', 'rabbit', 'squirrel', 'dormouse', 'vole']],
    ['edu', ['owl', 'crane', 'heron', 'stork', 'swan', 'nightingale', 'thrush', 'warbler', 'robin', 'magpie', 'raven', 'crow', 'jay', 'parrot', 'myna', 'rook', 'spoonbill', 'ibis', 'bluethroat', 'whinchat', 'redstart', 'wheatear']],
    ['craft', ['weaver', 'woodpecker', 'nuthatch', 'oriole', 'bowerbird', 'kingfisher', 'peacock', 'peafowl', 'tit', 'creeper', 'waxwing', 'roller', 'hoopoe', 'toucan', 'hornbill', 'jewel', 'silkworm']],
    ['phys', ['bat', 'pipistrelle', 'serotine', 'swift', 'swallow', 'martin', 'nightjar', 'wagtail', 'pipit', 'firefly']],
    ['biz', ['mink', 'sable', 'fox', 'beaver', 'ermine', 'marten', 'civet', 'otter', 'badger', 'lynx', 'cat', 'bobcat', 'wildcat']],
    ['eng', ['ant', 'termite', 'spider', 'goliath', 'sloth', 'armadillo', 'porcupine', 'mole', 'vulture']],
    ['cul', ['gibbon', 'macaque', 'baboon', 'chimp', 'orangutan', 'siamang', 'langur', 'monkey', 'gelada', 'bonobo', 'kea', 'cockatiel', 'greyparrot', 'paradise']],
    ['food', ['trout', 'salmon', 'carp', 'eel', 'crab', 'shrimp', 'cod', 'perch', 'pike', 'sturgeon', 'goby', 'bream', 'minnow', 'eoreum', 'yeolmok', 'ssogari', 'miho', 'swiri']],
    ['chem', ['wasp', 'hornet', 'skunk', 'scorpion', 'stinging']],
    ['arch', ['swallow', 'martin', 'beaver', 'termite', 'weaver']]
  ];
  const FIELD_OVERRIDE = { horseshoecrab: 'med' };   // 이름 단서가 다른 분야에 먼저 걸리는 것('horse'→축산 등)
  const memo = {};
  function fieldOf(id) {
    if (memo[id]) return memo[id];
    let f = PLANT_IDS[id] || FIELD_OVERRIDE[id] || null;
    if (!f) { const s = String(id).toLowerCase(); for (const [fld, keys] of RULES) { if (keys.some(k => s.indexOf(k) >= 0)) { f = fld; break; } } }
    return (memo[id] = f || 'bio');
  }

  /* 만난 생물 → 분야별 보너스(0~BONUS_CAP). 만난 수가 바뀔 때만 다시 센다 */
  let cacheKey = -1, cache = {};
  function bonuses() {
    try {
      const p = G && G.p; const sp = p && p.sp1124; if (!sp) return {};
      const ids = Object.keys(sp); if (ids.length === cacheKey && cacheKey >= 0) return cache;
      const b = {};
      for (const id of ids) { const f = fieldOf(id); b[f] = (b[f] || 0) + (PLANT_IDS[id] ? PER_PLANT : PER_SPECIES); }
      for (const f of Object.keys(b)) b[f] = Math.min(BONUS_CAP, b[f]);
      cacheKey = ids.length; cache = b; return b;
    } catch (e) { return {}; }
  }
  const bonusFor = t => { const b = bonuses(); let m = 0; for (const f of (t && t.f) || []) if (b[f] > m) m = b[f]; return m; };

  /* 기술 비용 감싸기 */
  if (typeof techCost === 'function' && !techCost.__bio1207) {
    const _tc = techCost;
    const w = function (t) { const c = _tc.apply(this, arguments); const m = bonusFor(t); return m > 0 ? Math.max(1, Math.round(c * (1 - m))) : c; };
    w.__bio1207 = true; window.techCost = techCost = w;
  }

  /* 연구 창 한 줄 */
  const HEAD = {
    ko: '생물 도감 효과', en: 'Species codex effects', ja: '生物図鑑の効果', 'zh-CN': '生物图鉴效果', 'zh-TW': '生物圖鑑效果', ar: 'تأثيرات موسوعة الكائنات', de: 'Effekte des Tierlexikons', es: 'Efectos del códice de especies',
    fr: 'Effets du codex des espèces', id: 'Efek kodeks spesies', it: 'Effetti del codice delle specie', pl: 'Efekty kodeksu gatunków', pt: 'Efeitos do códice de espécies', ru: 'Эффекты кодекса видов',
    th: 'ผลของสมุดบันทึกสิ่งมีชีวิต', tr: 'Tür kodeksi etkileri', uk: 'Ефекти кодексу видів', vi: 'Hiệu ứng sổ sinh vật' };
  const head = () => { const g = window.LANG || 'ko'; return HEAD[g] || HEAD.en; };
  const fieldName = f => { try { const r = (typeof TFIELDS !== 'undefined') ? TFIELDS.find(x => x[0] === f) : null; return r ? r[1] : f; } catch (e) { return f; } };
  function summaryHtml() {
    const b = bonuses(); const rows = Object.keys(b).filter(f => b[f] > 0).sort((x, y) => b[y] - b[x]).slice(0, SHOW_TOP);
    if (!rows.length) return '';
    return '<div class="bio1207" style="margin:6px 0">🐾 <b>' + head() + '</b> ' + rows.map(f => fieldName(f) + ' −' + (Math.round(b[f] * 1000) / 10) + '%').join(' · ') + '</div>';
  }
  if (typeof researchWin === 'function' && !researchWin.__bio1207) {
    const _rw = researchWin;
    const w = function () { const r = _rw.apply(this, arguments); try { const win = document.querySelector('#win'); const h = summaryHtml(); if (win && h && !win.querySelector('.bio1207')) { const sub = win.querySelector('.sub'); if (sub) sub.insertAdjacentHTML('afterend', h); } } catch (e) {} return r; };
    w.__bio1207 = true; window.researchWin = researchWin = w;
  }


  /* ================== 숫자층 (BioLayer1207): 고을·칸별 생물 개체 수 — 「볼 때만 붕괴」용 데이터층 ==================
     「동물 수천 마리를 하나도 시뮬레이션하지 않는다」: 각 고을·칸(chunk)은 종류별 개체 수 숫자만 가진다.
     - 달마다(게으른 따라잡기: 불러낼 때 지난 달 수만큼 한꺼번에 계산) 로지스틱 성장 + 포식자-먹이 + 계절·우기/건기.
     - 붕괴(sample): 같은 칸·같은 날·같은 시드면 늘 같은 표본(개체 id + 칸 안 위치 0~1)을 돌려준다 → 웹 3D(설계4)·유니티(설계1)가 시야 안에서만 꺼내 쓴다.
     - 잡거나 죽이면 take() 로 숫자에서 뺀다. 저장: G.butterfly.bio = { cells: { 칸키: { m: 갱신한 달, s: { 생물id: 개체 수 } } } } (불러낸 칸만 기록됨)
     생물 카드 자료(Species1124.list: [id, 위도, 경도, 반경, 'a'|'p', 크기값])와 같은 데이터를 쓰고, 분야 분류는 위의 fieldOf 를 같이 쓴다. */
  const CHUNK_DEG = 2;                 // 칸 한 변(도)
  const CITY_R = 0.6;                  // 고을 칸 반경(도): 생물 서식 반경에 이만큼 더해서 겹침 판정
  const K_BASE = 20, K_PER_SIZE = 1.2; // 수용력 K = K_BASE + 생물 크기값 × K_PER_SIZE
  const START_FILL = 0.6;              // 처음 개체 수 = K × 이 비율
  const BIRTH_PREY = 0.12, BIRTH_PRED = 0.05, BIRTH_OTHER = 0.08, BIRTH_PLANT = 0.1;   // 월 출생(성장)률
  const DEATH_BASE = 0.03, DEATH_WINTER_EXTRA = 0.04;                                   // 월 사망률(겨울 추가)
  const SEASON_BIRTH = [1.2, 1.2, 1.0, 0.4];                                            // 봄·여름·가을·겨울 출생 배율 (게임 달력: 1~3 봄 …)
  const WET_BIRTH = 1.2, DRY_BIRTH = 0.8;                                               // 열대 우기/건기
  const PRED_RATE = 0.015, PRED_PREY_RATIO = 10, PRED_PRESSURE_MAX = 3;           // 먹이 대비 포식자가 많을수록(먹이 10 : 포식자 1 이 기준=1배, 상한 3배) 먹이가 줄어드는 정도
  const PREY_HALF = 20;                                                                 // 포식자 성장이 먹이 수에 의존하는 정도(반포화)
  const EXTINCT_BELOW = 0.5, RECOLONIZE_P = 0.01;                                       // 멸종 한계와 이웃에서 되돌아올 확률(월)
  const MAX_CATCHUP = 24;                                                               // 한 번에 따라잡는 최대 달 수
  const VIS_FRAC = 0.2;                                                                 // 붕괴 표본 수 = 총 개체 수 × 이 비율(상한 max)
  let SPCACHE = null;
  const spList = () => { if (SPCACHE) return SPCACHE; try { SPCACHE = (window.Species1124 && Species1124.list) ? Species1124.list() : []; } catch (e) { SPCACHE = []; } return SPCACHE; };
  const bl = () => { if (typeof G === 'undefined' || !G) return null; if (!G.butterfly || typeof G.butterfly !== 'object') G.butterfly = {}; if (!G.butterfly.bio || typeof G.butterfly.bio !== 'object') G.butterfly.bio = { cells: {} }; if (!G.butterfly.bio.cells) G.butterfly.bio.cells = {}; return G.butterfly.bio; };
  const monthNow = () => (G.y || 0) * 12 + (G.m || 0);
  function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { let a = hashStr(String(seed)); return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const isPlant = x => x[4] === 'p';
  const isPred = x => !isPlant(x) && fieldOf(x[0]) === 'mil';
  const capOf = x => K_BASE + (+x[5] || 10) * K_PER_SIZE;

  /** 칸 인수: 고을 id / 고을 객체 / {lat,lon} → {key, lat, lon, r, city} */
  function cellRef(arg) {
    if (typeof arg === 'string') { const c = G && G.cities && G.cities[arg]; if (c) return { key: 'c:' + c.id, lat: +c.lat, lon: +c.lon, r: CITY_R, city: c }; }
    if (arg && typeof arg === 'object' && arg.id && typeof arg.lat === 'number') return { key: 'c:' + arg.id, lat: +arg.lat, lon: +arg.lon, r: CITY_R, city: arg };
    if (arg && typeof arg.lat === 'number' && typeof arg.lon === 'number') { const a = Math.floor(arg.lat / CHUNK_DEG), o = Math.floor(arg.lon / CHUNK_DEG); return { key: 'k:' + a + ',' + o, lat: (a + 0.5) * CHUNK_DEG, lon: (o + 0.5) * CHUNK_DEG, r: CHUNK_DEG * 0.7, city: null }; }
    return null;
  }
  const present = (ref, x) => Math.hypot(x[1] - ref.lat, (x[2] - ref.lon) * Math.cos(ref.lat * Math.PI / 180)) <= x[3] + ref.r;
  function seasonMul(ref, m) {
    try {
      const W = window.Weather1207; const c = ref.city || { lat: ref.lat, lon: ref.lon, id: ref.key };
      if (W && W.seasonOf) { const s = W.seasonOf(c, m); return s.idx >= 0 ? { b: SEASON_BIRTH[s.idx], winter: s.idx === 3 } : { b: s.wet ? WET_BIRTH : DRY_BIRTH, winter: false }; }
    } catch (e) {}
    const si = m <= 3 ? 0 : m <= 6 ? 1 : m <= 9 ? 2 : 3; return { b: SEASON_BIRTH[si], winter: si === 3 };
  }
  /** 한 달 한 걸음: s = {id: n}, list = 이 칸에 사는 SP 항목들 */
  function step(ref, cell, list, m, seed) {
    let pred = 0, prey = 0; for (const x of list) { const n = cell.s[x[0]] || 0; if (isPlant(x)) continue; if (isPred(x)) pred += n; else prey += n; }
    const sm = seasonMul(ref, m), next = {}, rnd = rng(seed + ':' + m);
    for (const x of list) {
      const id = x[0]; let n = cell.s[id] || 0; const K = capOf(x), r = rnd();
      if (n < EXTINCT_BELOW) { next[id] = (r < RECOLONIZE_P) ? 1 : 0; continue; }
      const death = DEATH_BASE + (sm.winter ? DEATH_WINTER_EXTRA : 0);
      let dn;
      if (isPlant(x)) dn = BIRTH_PLANT * sm.b * n * (1 - n / K) - death * n * 0.3;
      else if (isPred(x)) dn = BIRTH_PRED * sm.b * n * (prey / (prey + PREY_HALF)) * (1 - n / K) - death * n;
      else dn = BIRTH_PREY * sm.b * n * (1 - n / K) - death * n - PRED_RATE * n * Math.min(PRED_PRESSURE_MAX, pred / Math.max(1, prey / PRED_PREY_RATIO));
      n = Math.max(0, Math.min(K * 1.2, n + dn)); next[id] = n;
    }
    cell.s = next;
  }
  /** 칸 숫자를 지금 달까지 갱신해서 돌려준다 */
  function cell(arg) {
    const B = bl(), ref = cellRef(arg); if (!B || !ref) return null;
    const list = spList().filter(x => present(ref, x));
    let c = B.cells[ref.key];
    if (!c) { c = B.cells[ref.key] = { m: monthNow(), s: {} }; for (const x of list) c.s[x[0]] = Math.round(capOf(x) * START_FILL * 10) / 10; }
    else for (const x of list) if (c.s[x[0]] == null) c.s[x[0]] = Math.round(capOf(x) * START_FILL * 10) / 10;   // 새로 서식 범위에 든 생물
    const now = monthNow(); let from = c.m, guard = 0;
    if (from > now) from = now;
    while (from < now && guard++ < MAX_CATCHUP) { from++; step(ref, c, list, from % 12 === 0 ? 12 : from % 12, ref.key); }
    c.m = now;
    const sp = list.map(x => { const n = c.s[x[0]] || 0; return { id: x[0], n: Math.round(n), K: Math.round(capOf(x)), role: isPlant(x) ? 'plant' : isPred(x) ? 'predator' : 'prey', field: fieldOf(x[0]), birth: isPred(x) ? BIRTH_PRED : isPlant(x) ? BIRTH_PLANT : BIRTH_PREY, death: DEATH_BASE }; }).filter(e => e.n > 0);
    return { key: ref.key, lat: ref.lat, lon: ref.lon, month: now, species: sp, total: sp.reduce((a, e) => a + e.n, 0) };
  }
  /** 붕괴: 같은 칸·같은 날·같은 시드면 늘 같은 표본. 개체마다 {id, x, y}(칸 안 위치 0~1). max 는 호출하는 쪽 상한(웹 3D 200, 유니티 근거리 500 …) */
  function sample(arg, seed, max) {
    const c = cell(arg); if (!c || !c.total) return [];
    const cap = Math.max(0, max == null ? 200 : max), want = Math.min(cap, Math.round(c.total * VIS_FRAC)); if (!want) return [];
    const r = rng(c.key + ':' + G.y + ':' + G.m + ':' + (G.d || 1) + ':' + (seed == null ? '' : seed)), out = [];
    for (let i = 0; i < want; i++) { let t = r() * c.total, pick = c.species[0]; for (const e of c.species) { t -= e.n; if (t <= 0) { pick = e; break; } } out.push({ id: pick.id, x: r(), y: r() }); }
    return out;
  }
  /** 잡거나 죽인 개체를 숫자에서 뺀다. 빼낸 수를 돌려준다 */
  function take(arg, id, k) {
    const B = bl(), ref = cellRef(arg); if (!B || !ref) return 0; cell(arg); const c = B.cells[ref.key]; if (!c || !(c.s[id] > 0)) return 0;
    const q = Math.min(Math.max(1, k | 0), Math.floor(c.s[id])); c.s[id] -= q; return q;
  }
  /* 달마다 지금 있는 고을의 칸을 갱신(불러낼 때 따라잡으므로 눈에 안 보이는 칸은 건드리지 않는다) */
  if (typeof monthly === 'function' && !monthly.__bl1207) {
    const _mo = monthly;
    const w = function () { const r = _mo.apply(this, arguments); const go = () => { try { if (G && G.p && G.p.city) cell(G.p.city); } catch (e) { console.error(e); } }; if (r && typeof r.then === 'function') return r.then(v => { go(); return v; }); go(); return r; };
    w.__bl1207 = true; window.monthly = monthly = w;
  }
  window.BioLayer1207 = { cell, sample, take, consts: { CHUNK_DEG, CITY_R, K_BASE, VIS_FRAC } };

  window.Bio1207 = { fieldOf, bonuses, bonusFor, consts: { PER_SPECIES, PER_PLANT, BONUS_CAP } };
})();
