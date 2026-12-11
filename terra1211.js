/* ==== terra1211.js (12/11 설계4) 지형 변화 공사 — 안드로이드판 전용(체험판 제외)
   설계: D:\조선입지전_새프로젝트\설계4\지형변화_1211\설계서.md (master 확인 Q1~Q10 추천대로)
   - 기존 즉시 「지형 문지르기」(citypatch1130 의 #tf-brush-bar · 칸 창 높이기/낮추기)는 끄고, 공사(날수·일꾼·돈·장비)로 바꾼다. citypatch1130 파일은 고치지 않음.
   - 토목 장비 9종은 공학자(G.p.prof==='eng')만 만든다. 쓰기: 공학자+영주/사또 = 직접, 공학자 남의 땅 = 직접+관가 시비, 영주/사또(공학자 아님) = 의뢰, 그 밖 = 못 함.
   - 칸 지형 원본은 G.terMod[j](기존 키) 그대로. 되돌리기·효과·공사 줄은 G.p.terra1211.
   - 칸이 바뀌는 건 불러올 때 한 번·완공 때 한 번만(hexOwners·ROUTE_HEX·HEXCACHE). 하루 고리에서는 진척 숫자만.
   - 글은 terra1211_txt.js(26개 언어). 이모지·개발용 글 없음. 화면 메시지는 게임 say/ask/toast(msgcenter1126 가 정중앙). */
(function () {
  'use strict';
  if (window.Terra1211) return;
  if ((typeof DEMO !== 'undefined' && DEMO) || window.DEMO) return;   // 체험판 제외
  if (typeof TER === 'undefined' || typeof tileWin !== 'function' || typeof buildHex !== 'function') return;

  /* ---- 조정값(시험 뒤 조정 — Q4) ---- */
  const TUNE = {
    wage: 3, levyMind: 1, capPer: 2, capMin: 2, oldPct: 0.3, oldMul: 1.2, engSpeed: 1.3, perW: 0.02, maxW: 0.2,
    tier: [['tf_nano', 60], ['tf_heavy', 200], ['tf_dynamite', 500], ['tf_geojung', 1000], ['tf_earth', 1600]], tierNone: 1600,
    fee: { pct: 0.25, perDay: 10 }, npcDeg: 2.5, npcPick: [1, 5], npcGiveUp: 60,
    nature: { p: 0.4, mind: 3, pay: 200, fame: 1 }, feng: { mind: 10, fame: 3, bibo: 500, biboMind: 3, weakP: 0.2, weakMind: 2 },
    fisher: { p: 0.3, mind: 3, pay: 200 }, saltMonths: 36, riverDeg: 0.25,
    drainLink: { eb_baesu1: 0.8, eb_baesu2: 0.65, eb_baesu3: 0.5 },   // 배수 펌프장(eb_baesu1~3, 배수 작업자 a18ae6b3) 2칸 안 늪→논 날수 배수 — 읽기만
    terraClaim: { base: 0.25, max: 0.6, days: 7, sato: 0.6, ajeon: 0.4, yangban: 0.5, bribe: 0.3, permitDays: 30, permitPct: 0.05, permitMul: 0.3,
      suitWin: 0.35, suitWinPermit: 0.8, resistRel: -15, resistDays: 1.5, resistTake: 0.3, resistMonths: 12, connBase: 0.3, appealPct: 0.05, appealDays: 60,
      appealS: { sato: 30, ajeon: 15, yangban: 40 } }
  };
  /* ---- 토목 장비 9종(설계서 2절) — 재료: goods(목재·철·구리·한지·면포) / pm: prods(화약·다이너마이트·시멘트) ---- */
  const ITEMS = {
    tr_heuk: { era: 1, tech: ['tf_earth'], mat: { 목재: 4, 철: 1 }, cost: 8, bp: 28, days: 3, dur: 10 },
    tr_suregeo: { era: 2, tech: ['tf_geojung'], mat: { 목재: 12, 철: 4 }, cost: 16, bp: 56, days: 8, dur: 15 },
    tr_jean: { era: 3, tech: ['eng_3_1', 'eng_3_0'], mat: { 목재: 10, 철: 1, 면포: 2 }, cost: 20, bp: 80, days: 6, dur: 6 },
    tr_hwayak: { era: 3, tech: ['chem_3_2', 'tf_earth'], mat: { 한지: 1 }, pm: { 화약: 3 }, cost: 24, bp: 84, days: 2, dur: 1, once: 1, guess: 1 },
    tr_steamdig: { era: 4, tech: ['tf_dynamite'], mat: { 철: 20, 목재: 4, 구리: 2 }, cost: 32, bp: 112, days: 20, dur: 30 },
    tr_tunnel: { era: 5, tech: ['eng_5_2'], mat: { 철: 25, 목재: 15 }, cost: 40, bp: 140, days: 15, dur: 5 },
    tr_dynamite: { era: 6, tech: ['chem_6_0'], mat: { 한지: 1 }, pm: { 다이너마이트: 2 }, cost: 30, bp: 150, days: 2, dur: 1, once: 1 },
    tr_seawall: { era: 6, tech: ['agri_6_2', 'tf_dynamite'], mat: { 철: 30, 목재: 10 }, pm: { 시멘트: 5 }, cost: 48, bp: 168, days: 25, dur: 20 },
    tr_heavy: { era: 6, tech: ['tf_heavy'], mat: { 철: 60, 구리: 5 }, pm: { 다이너마이트: 2 }, cost: 48, bp: 168, days: 30, dur: 80 }
  };
  /* ---- 칸 전환 9종(설계서 3-1): opts = [[장비들], 기본 날수] 빠른 순 ---- */
  const CONV = {
    cut: { from: [17], to: 16, opts: [[['tr_heavy'], 8], [['tr_dynamite'], 25], [['tr_hwayak'], 60], [['tr_suregeo'], 90]], mul: 2, w: 10, feng: 1 },
    tunnel: { from: [17], to: 21, opts: [[['tr_heavy', 'tr_dynamite'], 20], [['tr_tunnel', 'tr_dynamite'], 50], [['tr_tunnel', 'tr_hwayak'], 120]], mul: 4, w: 15, feng: 1, noRevert: 1 },
    level: { from: [16], to: 10, opts: [[['tr_heavy'], 4], [['tr_suregeo'], 30], [['tr_heuk'], 40]], mul: 1, w: 5 },
    raise: { from: [10, 11, 12, 13, 14, 15], to: 16, opts: [[['tr_heavy'], 4], [['tr_heuk'], 40]], mul: 1, w: 5 },
    drain: { from: [18], to: 19, opts: [[['tr_heavy'], 6], [['tr_jean'], 60], [['tr_heuk'], 90]], mul: 1.5, w: 8 },
    reclaim: { from: [2], to: 20, opts: [[['tr_heavy'], 15], [['tr_seawall'], 45], [['tr_steamdig'], 60], [['tr_jean'], 120]], mul: 3, w: 20, fisher: 1, revMul: 0.3 },
    landfill: { from: [2], to: 11, opts: [[['tr_heavy'], 20]], mul: 4, w: 25, fisher: 1 },
    river: { opts: [[['tr_heavy'], 12], [['tr_steamdig'], 40], [['tr_jean'], 90]], mul: 2, w: 10 },
    canal: { opts: [[['tr_heavy'], 15], [['tr_steamdig'], 40]], mul: 3, w: 20 }
  };
  const KINDS = Object.keys(CONV);
  /* ---- 늪 칸 고정 목록(Q2): 강어귀·서남해 연안 낮은 땅 [칸 번호, 경도, 위도] — _도구/t_marsh.js 로 한 번 뽑음(지도 크기가 바뀌면 경위도로 다시 찾음) ---- */
  const MARSH = window.TERRA1211_MARSH || [];
  /* 새 지형 번호(hexmap.js TER 에 더함, 파일은 안 고침) */
  const NEWTER = { 18: { k: 'ter_marsh', c: [84, 110, 70], mv: 2.0 }, 19: { k: 'ter_paddy', c: [120, 170, 80], mv: 1.0 }, 20: { k: 'ter_reclaim', c: [170, 160, 120], mv: 1.0 }, 21: { k: 'ter_tunnel', c: [128, 118, 104], mv: 1.2 } };

  /* ---- 글 ---- */
  const lang = () => { try { return typeof TJ_LANG1210 === 'object' ? TJ_LANG1210.cur() : (window.LANG || ((location.pathname.match(/index_([A-Za-z-]+)\.html/) || [])[1]) || 'ko'); } catch (e) { return 'ko'; } };
  function L(k, o) {
    const T = window.TERRA1211_TX || {}, lg = lang();
    let s = (T[lg] && T[lg][k]) || (lg === 'ko' ? null : (T.en && T.en[k])) || (T.ko && T.ko[k]) || k;
    if (o) s = s.replace(/\{(\w+)\}/g, (m, n) => (o[n] != null ? o[n] : m));
    return s;
  }
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const fm = v => { try { return typeof fmt === 'function' ? fmt(v) : String(Math.round(v)); } catch (e) { return String(Math.round(v)); } };
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const day = () => (G.p && G.p.days) || 0;
  const mon = () => (G.y || 0) * 12 + (G.m || 1);
  const techs = () => (G.p && G.p.techs) || [];
  const hasT = t => techs().includes(t);
  const techName = t => { try { return (TECH[t] && TECH[t].n) || t; } catch (e) { return t; } };
  const news = (t, bang) => { try { G.news && G.news.push((bang ? '!' : '') + t); } catch (e) { } };
  const toastT = (t, ms) => { try { typeof toast === 'function' && toast(t, ms || 3200); } catch (e) { } };
  const isEng = () => { try { return G.p.prof === 'eng'; } catch (e) { return false; } };
  const terName = t => { try { return NEWTER[t] ? L(NEWTER[t].k) : TER[t].n; } catch (e) { return String(t); } };
  const itemName = id => L(id);
  const kindName = k => L('tw_' + k);
  const cityById = id => (G.cities || {})[id];
  /* 물건 이름은 언어판마다 GOODS 키가 다르다(game_en.js 는 "Timber"…) → 한국어 GOODS 순서로 찾음. 제품(화약·다이너마이트·시멘트)은 그 테크의 prod 이름 */
  const KO_GOODS = ['쌀', '소금', '인삼', '비단', '면포', '한지', '철', '목재', '건어물', '모피', '도자기', '차', '은', '구리'];
  const PROD_T = { 화약: 'chem_3_2', 다이너마이트: 'chem_6_0', 시멘트: 'chem_6_2' };
  const gk = ko => { try { const i = KO_GOODS.indexOf(ko); const ks = typeof GOODS !== 'undefined' ? Object.keys(GOODS) : []; return (i >= 0 && ks[i]) || ko; } catch (e) { return ko; } };
  const pk = ko => { try { const t = TECH[PROD_T[ko]]; return (t && t.prod && t.prod.n) || ko; } catch (e) { return ko; } };

  /* ---- 상태(저장) ---- */
  function st() {
    const p = G.p; let s = p.terra1211;
    if (!s || typeof s !== 'object' || Array.isArray(s)) s = p.terra1211 = {};
    if (!s.v) s.v = 1;
    for (const k of ['cells', 'rv', 'canal', 'ev', 'items', 'permits', 'cap', 'rel']) if (!s[k] || typeof s[k] !== 'object' || Array.isArray(s[k])) s[k] = {};
    if (!Array.isArray(s.jobs)) s.jobs = [];
    for (const k of ['have', 'used']) if (!s.items[k] || typeof s.items[k] !== 'object') s.items[k] = {};
    for (const k of ['claim', 'nature', 'fengshui']) if (!s.ev[k] || typeof s.ev[k] !== 'object') s.ev[k] = {};
    if (!(s.seq >= 0)) s.seq = 0;
    return s;
  }

  /* ---- 칸 기하 ---- */
  const cols = () => HEX.cols;
  const cr = j => [j % HEX.cols, (j / HEX.cols) | 0];
  const toCube = (c, r) => { const x = c - (r - (r & 1)) / 2; return [x, -x - r, r]; };
  function hexDist(a, b) { const [ac, ar] = cr(a), [bc, br] = cr(b); const A = toCube(ac, ar), B = toCube(bc, br); return Math.max(Math.abs(A[0] - B[0]), Math.abs(A[1] - B[1]), Math.abs(A[2] - B[2])); }
  const nbs = j => { const [c, r] = cr(j), o = []; for (let k = 0; k < 6; k++) { const q = hexIdx(...hexNb(c, r, k)); if (q >= 0) o.push(q); } return o; };
  const cellLL = j => { const [x, y] = hexCenter(...cr(j)); return xyToLonLat(x, y); };
  const cityCell = ct => { const [c, r] = cityHex(ct); return hexIdx(c, r); };
  const tileOwner = j => { const o = HEX.own[j]; return o >= 0 && typeof HEX_CITIES !== 'undefined' ? HEX_CITIES[o] : null; };
  function citiesNear(j, R) { const out = []; for (const ct of Object.values(G.cities || {})) { const q = cityCell(ct); if (q >= 0 && hexDist(q, j) <= R) out.push(ct); } return out; }
  function fxCities(j) { const out = citiesNear(j, 2), o = tileOwner(j); if (o && !out.includes(o)) out.push(o); return out; }   // 둘레 2칸 고을 + 그 칸 주인 고을
  function placeCity(j) { const ct = tileOwner(j); if (ct) return ct; let best = null, bd = 99; for (const x of Object.values(G.cities || {})) { const q = cityCell(x); if (q < 0) continue; const d = hexDist(q, j); if (d < bd) { bd = d; best = x; } } return best; }
  function segD(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy; let t = L2 ? ((px - ax) * dx + (py - ay) * dy) / L2 : 0; t = cl(t, 0, 1); return Math.hypot(px - (ax + t * dx), py - (ay + t * dy)); }
  function riverNear(lon, lat) {   // [거리(도), 강 번호, 구간 번호]
    let best = [1e9, -1, -1]; try { RIVERS.forEach((ln, i) => { for (let k = 0; k + 1 < ln.length; k++) { const d = segD(lon, lat, ln[k][0], ln[k][1], ln[k + 1][0], ln[k + 1][1]); if (d < best[0]) best = [d, i, k]; } }); } catch (e) { }
    return best;
  }
  const cellDeg = () => HX.W / MAP.PPD;   // 칸 하나 폭(도)

  /* ---- 원래 지도(뽑을 때 한 번 찍어 둠) ---- */
  let PR = null; const TOUCH = new Set(); let MARSHJ = new Set();
  function snapPR() { if (!HEX) return; PR = { ter: HEX.ter.slice(), land: HEX.land.slice(), forest: HEX.forest.slice(), res: HEX.res.slice(), cols: HEX.cols, rows: HEX.rows }; }
  const _bh = buildHex;
  buildHex = function () { const r = _bh.apply(this, arguments); try { snapPR(); lastHEX = null; } catch (e) { } return r; };
  function ensurePR() {
    if (PR && PR.cols === HEX.cols && PR.ter.length === HEX.ter.length) return;
    const cur = HEX; _bh(); snapPR(); HEX = cur; try { hexOwners(true); } catch (e) { }   // 늦게 실린 경우: 원래 지도를 한 번 다시 뽑아 찍고 지금 지도로 돌림
  }
  function marshSet() {
    const s = new Set(); if (!HEX) return s;
    for (const m of MARSH) { let j = m[0]; const [lon, lat] = m.length > 2 ? [m[1], m[2]] : [0, 0];
      if (!(j >= 0 && j < HEX.ter.length) || (m.length > 2 && Math.hypot(cellLL(j)[0] - lon, cellLL(j)[1] - lat) > cellDeg())) { const [c, r] = hexAt(wx(lon), wy(lat)); j = hexIdx(c, r); }
      if (j >= 0 && PR.land[j] && !HEX.city[j] && (PR.ter[j] === 10 || PR.ter[j] === 11)) s.add(j); }
    return s;
  }
  const baseTer = j => (MARSHJ.has(j) ? 18 : PR.ter[j]);
  const baseForest = j => (MARSHJ.has(j) ? 0 : PR.forest[j]);
  const RIV0 = (() => { try { return RIVERS.map(l => l.map(p => p.slice())); } catch (e) { return []; } })();
  function clearRoutes() { try { for (const k of Object.keys(ROUTE_HEX)) delete ROUTE_HEX[k]; } catch (e) { } }
  function setTerNames() { for (const [t, d] of Object.entries(NEWTER)) TER[t] = { n: L(d.k), c: d.c, mv: d.mv }; try { for (const k of ['paddy', 'farm']) if (window.IMPS && IMPS[k] && IMPS[k].ter && !IMPS[k].ter.includes(19)) IMPS[k].ter.push(19, 20); } catch (e) { } }
  function applyRivers(s) {
    try {
      RIVERS.length = RIV0.length; for (let i = 0; i < RIV0.length; i++) RIVERS[i] = RIV0[i].map(p => p.slice());
      const rv = Object.values(s.rv).sort((a, b) => a.jid - b.jid);
      for (const x of rv) { const ln = RIVERS[x.i]; if (!ln) continue; let k = -1, bd = 1e9; for (let q = 0; q + 1 < ln.length; q++) { const d = Math.hypot(ln[q][0] - x.a[0], ln[q][1] - x.a[1]) + Math.hypot(ln[q + 1][0] - x.b[0], ln[q + 1][1] - x.b[1]); if (d < bd) { bd = d; k = q; } } if (k >= 0) ln.splice(k + 1, 0, x.pt.slice()); }
      for (const k of Object.keys(s.canal).sort((a, b) => a - b)) { const x = s.canal[k]; if (x && x.line) RIVERS.push(x.line.map(p => p.slice())); }
    } catch (e) { }
  }
  let lastG = null, lastHEX = null, DECOR = [];
  const PERF = { load: 0, done: 0 };
  function rebuildDecor() { try { if (typeof MODX !== 'undefined' && MODX) MODX.ti = null; } catch (e) { } REAL.clear(); DECOR = []; PAINT = []; DONOR.clear(); PATCH.clear(); for (const j of TOUCH) { if (HEX.ter[j] >= 18 && HEX.ter[j] <= 21) { DECOR.push(j); REAL.set(j, HEX.ter[j]); } if (HEX.ter[j] !== PR.ter[j] && DONOR_T[HEX.ter[j]]) PAINT.push(j); } }
  /* 지도 그림(ccbg1122 손그림 지도) 위 바뀐 칸: 단색 도형 대신 둘레에서 같은 지형으로 그려진 칸의 그림을 옮겨 그린다.
     논·간척지·매립지 → 평야(없으면 초원), 산 깎기·돋우기 → 언덕, 고르기 → 초원. 늪·터널 산은 아직 그림이 없어 원래 칸 그림 그대로(그림목록.md). */
  /* 새 지형은 그림이 따로 없으니 지도에서는 닮은 기존 지형의 칸 그림(색·수채 무늬·산 그림)으로 그린다: 늪→초원, 논·간척지→평야(밭 무늬), 터널 산→산. 늪·터널 입구 그림은 그림목록.md */
  const LOOK = { 18: 10, 19: 11, 20: 11, 21: 17 };
  const REAL = new Map();
  /* 새 그림 연결(그림의뢰_타일5종.md): window.TERRA1211_ART 에 파일 이름이 있을 때만 img/terra/<이름>.webp 를 불러 그 칸에 그림.
     이름이 없거나 불러오기에 실패하면 지금처럼 닮은 기존 지형 칸 그림(LOOK) — 없는 파일을 부르지 않으므로 콘솔 오류도 없음. */
  const ART = { tile_marsh: { t: 18 }, tile_paddy: { t: 19 }, tile_reclaim: { t: 20 }, mark_tunnel: { t: 21 }, mark_oldriver: {} };
  function artList() { const a = window.TERRA1211_ART; return Array.isArray(a) ? a : []; }
  function artSrc(name) { for (const e of artList()) { if (e === name) return 'img/terra/' + name + '.webp?v=tr1211a'; if (e && typeof e === 'object' && e.name === name && e.src) return e.src; } return null; }
  function artGet(name) {
    const o = ART[name]; if (!o) return null; const src = artSrc(name);
    if (!src) { o.st = null; o.im = null; o.src = null; return null; }
    if (o.src !== src) { o.src = src; o.st = 'wait'; o.im = null; o.pat = null; const im = new Image(); im.onload = () => { if (o.src !== src) return; o.st = 'ok'; o.im = im; try { HEXCACHE = null; } catch (e) { } }; im.onerror = () => { if (o.src === src) o.st = 'none'; }; im.src = src; }
    return o.st === 'ok' ? o : null;
  }
  const ARTN = { 18: 'tile_marsh', 19: 'tile_paddy', 20: 'tile_reclaim' };
  function artPass(g, cache) {   // 수채 무늬 층 바로 뒤: 늪·논·간척지 칸에 새 무늬(있을 때만)
    if (!DECOR.length) return; let vis = () => true;
    if (!cache && typeof CAM !== 'undefined') { const cv = g.canvas, dpr = cv._dpr || 1, z = CAM.z * dpr, W = cv.width, H = cv.height; const a = CAM.x - W / 2 / z - HX.W, b = CAM.x + W / 2 / z + HX.W, c = CAM.y - H / 2 / z - HX.V, d = CAM.y + H / 2 / z + HX.V; vis = (x, y) => x >= a && x <= b && y >= c && y <= d; }
    for (const j of DECOR) {
      const nm = ARTN[REAL.get(j)]; if (!nm) continue; const o = artGet(nm); if (!o) continue; const [x, y] = hexXY(j); if (!vis(x, y)) continue;
      if (!o.pat || o.pat._g !== g) { o.pat = g.createPattern(o.im, 'repeat'); o.pat._g = g; const sc = HX.W * 3.2 / o.im.width; if (o.pat.setTransform) o.pat.setTransform(new DOMMatrix().scaleSelf(sc, sc)); }
      g.save(); g.globalAlpha = 0.92; g.fillStyle = o.pat; hexPath(g, x, y, HX.R + (cache ? 0.25 : 0.06)); g.fill(); g.restore();
    }
  }
  const DONOR_T = { 19: [11, 10], 20: [11, 10], 11: [11, 10], 16: [16], 10: [10, 11] };
  let PAINT = []; const DONOR = new Map(), PATCH = new Map();
  function donorOf(j) {
    if (DONOR.has(j)) return DONOR.get(j);
    const want = DONOR_T[HEX.ter[j]] || [], [c0, r0] = cr(j), [x0, y0] = hexXY(j); let best = -1, bs = 1e9;
    for (let dr = -8; dr <= 8; dr++) for (let dc = -8; dc <= 8; dc++) {
      const c = c0 + dc, r = r0 + dr; if (c < 0 || r < 0 || c >= HEX.cols || r >= HEX.rows) continue; const q = r * HEX.cols + c;
      if (q === j || TOUCH.has(q) || HEX.city[q] || !PR.land[q] || PR.forest[q]) continue; const ti = want.indexOf(PR.ter[q]); if (ti < 0) continue;
      const [x, y] = hexXY(q); if (typeof ccBgInside === 'function' && !ccBgInside(x, y)) continue;
      const sc = Math.hypot(x - x0, y - y0) + ti * 6 * HX.W + (HEX.ter[j] === 19 && PR.res[q] !== '쌀' ? HX.W : 0); if (sc < bs) { bs = sc; best = q; }
    }
    DONOR.set(j, best); return best;
  }
  function patchOf(j, season, cv) {   // 칸 하나 그림(가장자리 흐림) — 계절이 바뀔 때만 다시
    const key = j + ':' + season; if (PATCH.has(key)) return PATCH.get(key);
    const d = donorOf(j); if (d < 0) { PATCH.set(key, null); return null; }
    const X0 = wx(CCBG.LON0), Y0 = wy(CCBG.LAT1), sx = cv.width / (wx(CCBG.LON1) - X0), sy = cv.height / (wy(CCBG.LAT0) - Y0);
    const hw = HX.W / 2 + 0.6, hh = HX.R + 0.6, [dx, dy] = hexXY(d);
    const pw = Math.max(8, Math.round(2 * hw * sx)), ph = Math.max(8, Math.round(2 * hh * sy));
    const p = document.createElement('canvas'); p.width = pw; p.height = ph; const g = p.getContext('2d');
    g.drawImage(cv, (dx - hw - X0) * sx, (dy - hh - Y0) * sy, 2 * hw * sx, 2 * hh * sy, 0, 0, pw, ph);
    g.globalCompositeOperation = 'destination-in'; g.setTransform(pw / (2 * hw), 0, 0, ph / (2 * hh), pw / 2, ph / 2);
    const gr = g.createRadialGradient(0, 0, HX.R * 0.78, 0, 0, HX.R * 1.08); gr.addColorStop(0, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; hexPath(g, 0, 0, HX.R * 1.08); g.fill();
    const out = { cv: p, hw, hh }; PATCH.set(key, out); return out;
  }
  function paintCells(g, season) {
    if (!PAINT.length || typeof CCBG === 'undefined' || typeof ccBgOn !== 'function' || !ccBgOn() || typeof ccBgCanvas !== 'function') return;
    const cv = ccBgCanvas(season); if (!cv) return;
    const m = g.getTransform(); const vis = (x, y) => { if (!(m.a > 0 && m.d > 0)) return true; const px = m.a * x + m.e, py = m.d * y + m.f, pad = HX.W * m.a; return px > -pad && py > -pad && px < g.canvas.width + pad && py < g.canvas.height + pad; };
    g.save(); g.imageSmoothingEnabled = true;
    for (const j of PAINT) { const [x, y] = hexXY(j); if (!vis(x, y) || (typeof ccBgInside === 'function' && !ccBgInside(x, y))) continue; const p = patchOf(j, season, cv); if (p) g.drawImage(p.cv, x - p.hw, y - p.hh, 2 * p.hw, 2 * p.hh); }
    g.restore();
  }
  /* 불러올 때(G 나 HEX 가 바뀌면) 한 번: 원래 지도로 돌린 뒤 늪·G.terMod·칸 기록을 넣음 */
  function applyAll(force) {
    if (typeof HEX === 'undefined' || !HEX || typeof G === 'undefined' || !G || !G.p) return false;
    if (!force && G === lastG && HEX === lastHEX) return false;
    const t0 = performance.now();
    ensurePR(); setTerNames(); MARSHJ = marshSet();
    const s = st(); let landCh = false;
    const put = (j, ter, land, forest, res) => { if (HEX.land[j] !== land) landCh = true; HEX.ter[j] = ter; HEX.land[j] = land; if (forest != null) HEX.forest[j] = forest; if (res !== undefined) HEX.res[j] = res; };
    for (const j of TOUCH) put(j, PR.ter[j], PR.land[j], PR.forest[j], PR.res[j]);
    for (const j of MARSHJ) { TOUCH.add(j); put(j, 18, 1, 0, PR.res[j]); }
    const tm = G.terMod && typeof G.terMod === 'object' ? G.terMod : {};
    for (const k of Object.keys(tm)) { const j = +k, v = +tm[k]; if (!(j >= 0 && j < HEX.ter.length) || !TER[v]) continue; TOUCH.add(j); put(j, v, v >= 10 ? 1 : 0); }
    for (const [k, c] of Object.entries(s.cells)) { const j = +k; if (!(j >= 0 && j < HEX.ter.length) || !c) continue; TOUCH.add(j); if (c.o == null) c.o = baseTer(j); if (c.f0 == null) c.f0 = baseForest(j); if (c.nf != null) HEX.forest[j] = c.nf; if ('nr' in c) HEX.res[j] = c.nr || undefined; }
    applyRivers(s);
    if (landCh) { try { hexOwners(true); } catch (e) { } }
    clearRoutes(); try { HEXCACHE = null; } catch (e) { }
    rebuildDecor();
    lastG = G; lastHEX = HEX; PERF.load = Math.round((performance.now() - t0) * 10) / 10;
    return true;
  }
  /* 완공·되돌림 때 칸 하나만 */
  function setCell(j, ter, forest, res) {
    TOUCH.add(j); const land = ter >= 10 ? 1 : 0, lc = HEX.land[j] !== land;
    HEX.ter[j] = ter; HEX.land[j] = land; if (forest != null) HEX.forest[j] = forest; if (res !== undefined) HEX.res[j] = res || undefined;
    G.terMod = G.terMod && typeof G.terMod === 'object' ? G.terMod : {};
    if (ter === baseTer(j)) delete G.terMod[j]; else G.terMod[j] = ter;
    if (lc) { try { hexOwners(true); } catch (e) { } }
    clearRoutes(); try { HEXCACHE = null; } catch (e) { } rebuildDecor();
  }

  /* ---- 누가·어디 ---- */
  function modeOf(j) {   // 'self' | 'claim' | 'req' | 'none' | 'foreign'
    const ct = tileOwner(j), lord = !!(ct && ct.owner === 'player');
    if (ct && !lord && ct.nation && ct.nation !== 'joseon') return 'foreign';
    if (isEng()) return lord || !ct ? 'self' : 'claim';
    return lord ? 'req' : 'none';
  }
  function tierCost() { for (const [t, c] of TUNE.tier) if (hasT(t)) return c; return TUNE.tierNone; }
  const capN = () => { let n = 0; try { for (const c of Object.values(G.cities)) if (c.owner === 'player' && (c.bld || []).includes('yeongseonso')) n++; } catch (e) { } return Math.max(TUNE.capMin, n * TUNE.capPer); };
  const activeJobs = () => st().jobs.filter(x => x.kind !== 'craft' && ['run', 'open', 'claim', 'appeal'].includes(x.st));
  const jobAt = j => st().jobs.find(x => x.kind !== 'craft' && x.j === j && ['run', 'open', 'claim', 'appeal'].includes(x.st));
  const YEAR_ERA = [[1592, 1], [1700, 2], [1876, 3], [1910, 4], [1945, 5], [1990, 6], [2030, 7]];
  const curEra = () => { try { if (typeof eraNow === 'function') return eraNow(); } catch (e) { } const y = (G && Number.isFinite(G.y)) ? G.y : 1590; for (const [a, e] of YEAR_ERA) if (y < a) return e; return 8; };
  const itemEraOk = id => ITEMS[id].era <= curEra();   // 그 시대에 없는 장비는 안 보이고 못 씀
  const kindEraOk = k => CONV[k].opts.some(o => o[0].every(itemEraOk));
  const itemTechOk = id => itemEraOk(id) && ITEMS[id].tech.every(hasT);
  const itemHave = id => { const s = st().items; return ITEMS[id].once ? (s.have[id] | 0) > 0 : ((s.have[id] | 0) > 0 || (s.used[id] | 0) > 0); };
  function portBlock(j) {   // 항구 고을 칸에 닿은 마지막 바다 칸이면 막음
    for (const q of nbs(j)) { const nm = HEX.city[q]; if (!nm) continue; const ct = Object.values(G.cities).find(c => cityCell(c) === q); if (!ct || !ct.port) continue; const sea = nbs(q).filter(x => !HEX.land[x]); if (sea.length <= 1 && sea.includes(j)) return true; }
    return false;
  }
  function kindsAt(j) {   // 이 칸에서 가능한 전환 [{k, why}] — why 가 있으면 막힘(이유 한 줄)
    const t = HEX.ter[j], out = [];
    if (HEX.city[j]) return [{ k: null, why: L('tw_why_city') }];
    const [lon, lat] = cellLL(j); const rn = riverNear(lon, lat), cd = cellDeg();
    for (const k of KINDS) {
      const C = CONV[k];
      if (k === 'river') { if (HEX.land[j] && t >= 10 && t <= 16 && rn[0] > cd * 0.35 && rn[0] < cd * 1.6 && !st().cells[j]) out.push({ k }); continue; }
      if (k === 'canal') {
        if (!HEX.land[j] || t < 10 || t > 16 || rn[0] <= cd * 0.35 || st().canal[j]) continue;
        const wet = nbs(j).some(q => !HEX.land[q] || st().canal[q]) || rn[0] < cd * 1.2;
        out.push(wet ? { k } : { k, why: L('tw_why_water') }); continue;
      }
      if (!C.from.includes(t)) continue;
      if (k === 'reclaim' || k === 'landfill') { if (!nbs(j).some(q => HEX.land[q])) { out.push({ k, why: L('tw_why_shore') }); continue; } if (portBlock(j)) { out.push({ k, why: L('tw_why_port') }); continue; } }
      out.push({ k });
    }
    return out;
  }
  function pickOpt(k, j, mode) {   // [장비들, 날수, 이유]
    const C = CONV[k]; let opts = C.opts;
    if (k === 'reclaim') opts = opts.filter(o => !(o[0][0] === 'tr_jean' && !nbs(j).some(q => PR.land[q])));   // 조선식 언 쌓기는 원래 육지에 닿은 칸만
    const eraOk = opts.filter(o => o[0].every(itemEraOk)); if (!eraOk.length) return [null, 0, null];   // 그 시대에 맞는 방법이 없으면 칸 창에 안 나옴
    const techOk = eraOk.filter(o => o[0].every(itemTechOk));
    if (!techOk.length) { const o = eraOk[eraOk.length - 1]; const miss = [...new Set(o[0].flatMap(i => ITEMS[i].tech))].filter(t => !hasT(t)); return [null, 0, L('tw_why_tech', { t: miss.map(techName).join(' · ') })]; }
    if (mode === 'req') return [techOk[0][0], techOk[0][1], null];   // 의뢰: NPC 공학자가 장비를 가져옴
    const ok = techOk.find(o => o[0].every(itemHave));
    if (!ok) return [null, 0, L('tw_why_item', { i: techOk[techOk.length - 1][0].map(itemName).join(' + ') })];
    return [ok[0], ok[1], null];
  }
  function workersFor(need) { const e = G.p.eng1211; let have = 0; if (e && e.state === 'peace' && !e.conv) have = e.workers | 0; const busy = activeJobs().reduce((a, x) => a + (x.w | 0), 0); const w = Math.max(0, Math.min(need, have - busy)); return [w, need - w]; }
  function drainMul(j) { let m = 1; for (const ct of citiesNear(j, 2)) for (const [b, v] of Object.entries(TUNE.drainLink)) if ((ct.bld || []).includes(b)) m = Math.min(m, v); return m; }
  function planOf(k, j, mode) {   // 착공 계획(돈·날수·일꾼·장비) + 막힌 까닭
    const [items, base, why0] = pickOpt(k, j, mode); const C = CONV[k];
    const need = C.w, [w, levy] = workersFor(need);
    let days = base * (1 - Math.min(TUNE.maxW, TUNE.perW * need)) / TUNE.engSpeed;
    if (items && mode !== 'req') { const u = st().items.used; if (items.some(i => !ITEMS[i].once && (u[i] | 0) > 0 && (u[i] | 0) < ITEMS[i].dur * TUNE.oldPct)) days *= TUNE.oldMul; }
    if (k === 'drain') days *= drainMul(j);
    days = Math.max(1, Math.round(days));
    const cost = Math.round(tierCost() * C.mul), fee = mode === 'req' ? Math.round(cost * TUNE.fee.pct + days * TUNE.fee.perDay) : 0;
    const why = [];
    if (why0) why.push(why0); else if (!items) why.push(L('tw_why_item', { i: CONV[k].opts.map(o => o[0].map(itemName).join(' + ')).join(' / ') }));
    if (jobAt(j)) why.push(L('tw_why_busy'));
    if (activeJobs().length >= capN()) why.push(L('tw_why_cap', { n: capN() }));
    if (G.p.money < cost + fee) why.push(L('tw_why_money'));
    if (mode === 'req' && !npcNear(j)) why.push(L('tw_why_npc'));
    return { k, j, mode, items, base, days, cost, fee, w, levy, need, why };
  }
  function npcNear(j) {
    const [lon, lat] = cellLL(j); let best = null, bd = 1e9;
    for (const x of Object.values(G.cities || {})) { if (!x || x.lat == null) continue; if (x.nation && x.nation !== 'joseon') continue; const d = Math.hypot(x.lat - lat, (x.lon - lon) * Math.cos(lat * Math.PI / 180)); if (d <= TUNE.npcDeg && (x.size | 0) >= 2 && d < bd) { bd = d; best = x; } }
    return best;
  }

  /* ---- 주산(主山)·효과 ---- */
  function jusanOf(ct) {   // 고을 칸 2칸 안 가장 높은 산(17) 칸 하나(높이 같으면 북쪽)
    const q = cityCell(ct); if (q < 0) return -1; let best = -1, bh = -1e9, br = 1e9;
    for (let dr = -2; dr <= 2; dr++) for (let dc = -3; dc <= 3; dc++) { const [c, r] = cr(q); const x = hexIdx(c + dc, r + dr); if (x < 0 || hexDist(x, q) > 2) continue; if (baseTer(x) !== 17) continue; const [lon, lat] = cellLL(x); const h = typeof elevAt === 'function' ? elevAt(lon, lat) : 0; const rr = (x / HEX.cols) | 0; if (h > bh + 1e-9 || (Math.abs(h - bh) < 1e-9 && rr < br)) { bh = h; br = rr; best = x; } }
    return best;
  }
  const jusanCity = j => citiesNear(j, 2).find(ct => jusanOf(ct) === j) || null;
  function addFx(list, ct, key, v, capKey, cap) {
    if (!ct || !v) return; const s = st();
    if (capKey) { const cc = s.cap[ct.id] || (s.cap[ct.id] = {}); const cur = cc[capKey] || 0; const nv = cl(cur + v, -cap, cap); v = nv - cur; if (!v) return; cc[capKey] = nv; }
    let real = v;
    if (key === 'terraFlood') { ct.terraFlood = Math.max(0, (ct.terraFlood || 0) + v); }
    else { const b = typeof ct[key] === 'number' ? ct[key] : 0; const a = cl(b + v, 0, 100); real = a - b; ct[key] = a; }
    if (real) list.push([ct.id, key, real, capKey || null]);
  }
  function undoFx(list) { const s = st(); for (const [cid, key, v, capKey] of list || []) { const ct = cityById(cid); if (!ct) continue; if (key === 'terraFlood') ct.terraFlood = Math.max(0, (ct.terraFlood || 0) - v); else ct[key] = cl((ct[key] || 0) - v, 0, 100); if (capKey && s.cap[cid]) s.cap[cid][capKey] = (s.cap[cid][capKey] || 0) - v; } }
  function fxText(list) { const sum = {}; for (const [, k, v] of list || []) { const n = k === 'terraFlood' ? 'flood' : k; sum[n] = (sum[n] || 0) + v; } return Object.entries(sum).filter(x => x[1]).map(([k, v]) => `${L('fx_' + k)} ${v > 0 ? '+' : ''}${v}${k === 'flood' ? '%' : ''}`).join(' · '); }

  /* ---- 착공 ---- */
  function useItems(items) {   // 장비 내구 쓰기: 소모품은 하나 없앰, 나머지는 쓰던 것의 내구 −1(다 쓰면 새 것을 엶)
    const s = st().items;
    for (const i of items) { if (ITEMS[i].once) { s.have[i] = Math.max(0, (s.have[i] | 0) - 1); continue; } if (!((s.used[i] | 0) > 0)) { s.have[i] = Math.max(0, (s.have[i] | 0) - 1); s.used[i] = ITEMS[i].dur; } s.used[i] = (s.used[i] | 0) - 1; }
  }
  const PENDING = []; let pendBusy = false;
  async function runPending() {
    if (pendBusy) return; pendBusy = true;
    try { while (PENDING.length) { const f = PENDING.shift(); try { await f(); } catch (e) { console.error('[terra1211]', e); } } } finally { pendBusy = false; }
  }
  const kick = () => setTimeout(runPending, 30);
  async function choose(text, opts) { try { if (typeof ask === 'function') { const r = await ask(text, opts); return typeof r === 'number' ? r : opts.indexOf(r); } } catch (e) { } return 0; }
  async function tell(text) { try { if (typeof say === 'function') { await say(text); return; } } catch (e) { } toastT(text); }

  async function start(k, j, revertOf) {
    applyAll();
    const mode0 = modeOf(j); const mode = mode0 === 'foreign' || mode0 === 'none' ? null : mode0;
    if (!mode) return false;
    const P = revertOf ? revertPlan(j) : planOf(k, j, mode);
    if (!P || P.why.length) return false;
    const s = st(), ct = placeCity(j), jid = ++s.seq;
    G.p.money -= P.cost + P.fee;
    if (P.items && mode !== 'req') useItems(P.items);
    const jb = { jid, kind: revertOf ? 'revert' : 'conv', conv: k, j, items: P.items, days: P.days, left: P.days, w: P.w, levy: P.levy, cost: P.cost, fee: P.fee, start: day(), by: mode, st: mode === 'req' ? 'open' : 'run', city: ct ? ct.id : null, owner: (tileOwner(j) || {}).id || null };
    if (mode === 'req') jb.pickAt = day() + rnd(TUNE.npcPick[0], TUNE.npcPick[1]);
    if (mode === 'claim' && !revertOf) { const pm = s.permits[j]; jb.permit = !!(pm && day() >= pm.ready); jb.claimAt = day() + rnd(1, Math.max(1, Math.min(TUNE.terraClaim.days, P.days - 1))); }   // 짧은 공사도 끝나기 전에 한 번 검사
    s.jobs.push(jb);
    if (P.levy > 0) news(L('tw_levy', { n: P.levy }));
    news(L('tw_started', { c: ct ? ct.name : '', k: kindName(k), d: P.days }));
    if (mode === 'req') toastT(L('tw_req_wait')); else toastT(L('tw_started', { c: ct ? ct.name : '', k: kindName(k), d: P.days }));
    if (!revertOf) await startEvents(jb);
    try { if (typeof refresh === 'function') refresh(); } catch (e) { }
    return true;
  }
  function stopJob(jb, refundPct) { const back = Math.round((jb.cost + (jb.fee || 0)) * refundPct); G.p.money += back; jb.st = 'stopped'; jb.end = day(); return back; }
  async function startEvents(jb) {
    const j = jb.j, ct = placeCity(j), s = st(), nm = ct ? ct.name : '';
    const natureCell = jb.conv !== 'tunnel' && jb.conv !== 'river' && (HEX.forest[j] || HEX.ter[j] === 17);
    // 풍수: 주산이면 반드시(Q10), 아니면 산 칸 20% 약한 말
    if (CONV[jb.conv].feng) {
      const jc = jusanCity(j);
      if (jc) {
        const i = await choose(L('ev_fengshui', { c: jc.name }), [L('ev_bibo', { m: fm(TUNE.feng.bibo) }), L('ev_ignore'), L('ev_stop')]);
        s.ev.fengshui[jc.id] = { y: G.y, m: G.m, j, pick: i };
        if (i === 2) { const b = stopJob(jb, 0.5); toastT(L('tw_stopped', { m: fm(b) })); return; }
        if (i === 0 && G.p.money >= TUNE.feng.bibo) { G.p.money -= TUNE.feng.bibo; jc.mind = cl((jc.mind || 0) - TUNE.feng.biboMind, 0, 100); }
        else { jc.mind = cl((jc.mind || 0) - TUNE.feng.mind, 0, 100); G.p.fame = (G.p.fame || 0) - TUNE.feng.fame; }
        jb.jusan = jc.id;
      } else if (Math.random() < TUNE.feng.weakP && ct) { ct.mind = cl((ct.mind || 0) - TUNE.feng.weakMind, 0, 100); news(L('ev_fengshui_weak', { c: nm })); }
    }
    if (natureCell && ct && Math.random() < TUNE.nature.p) {
      s.ev.nature[j] = 1;
      const i = await choose(L('ev_nature', { c: nm }), [L('ev_nature_pay', { m: fm(TUNE.nature.pay) }), L('ev_push'), L('ev_stop')]);
      if (i === 2) { const b = stopJob(jb, 0.5); toastT(L('tw_stopped', { m: fm(b) })); return; }
      if (i === 0 && G.p.money >= TUNE.nature.pay) G.p.money -= TUNE.nature.pay; else { ct.mind = cl((ct.mind || 0) - TUNE.nature.mind, 0, 100); G.p.fame = (G.p.fame || 0) - TUNE.nature.fame; }
    }
    if (CONV[jb.conv].fisher && ct && Math.random() < TUNE.fisher.p) {
      const i = await choose(L('ev_fisher', { c: nm }), [L('ev_nature_pay', { m: fm(TUNE.fisher.pay) }), L('ev_push'), L('ev_stop')]);
      if (i === 2) { const b = stopJob(jb, 0.5); toastT(L('tw_stopped', { m: fm(b) })); return; }
      if (i === 0 && G.p.money >= TUNE.fisher.pay) G.p.money -= TUNE.fisher.pay; else ct.mind = cl((ct.mind || 0) - TUNE.fisher.mind, 0, 100);
    }
  }

  /* ---- 관가 시비(6절) ---- */
  function claimP(jb) {
    if (G.king) return 0; const T = TUNE.terraClaim, ct = cityById(jb.owner) || placeCity(jb.j);
    const val = cl(jb.cost / 2000, 0.5, 2), mind = ct && ct.mind < 40 ? 1.3 : ct && ct.mind > 70 ? 0.8 : 1, fame = (G.p.fame || 0) > 300 ? 0.8 : 1, rank = cl(1 - 0.05 * (G.p.rank | 0), 0.6, 1);
    return cl(T.base * val * mind * fame * rank * (jb.permit ? T.permitMul : 1), 0, T.max);
  }
  function claimWho(jb) { const T = TUNE.terraClaim; if (jusanCity(jb.j) && Math.random() < T.yangban) return 'yangban'; return Math.random() < T.sato / (T.sato + T.ajeon) ? 'sato' : 'ajeon'; }
  function loseJob(jb) { jb.st = 'lost'; jb.end = day(); news(L('cl_lose'), true); }
  async function claimEvent(jb) {
    const T = TUNE.terraClaim, ct = cityById(jb.owner) || placeCity(jb.j), who = jb.claimBy, nm = L('cl_' + who, { c: ct ? ct.name : '' });
    const bribe = Math.max(100, Math.round(jb.cost * T.bribe)); const opts = [], ids = [];
    if (G.p.money >= bribe) { opts.push(L('cl_bribe', { m: fm(bribe) })); ids.push('bribe'); }
    opts.push(L('cl_suit')); ids.push('suit'); opts.push(L('cl_restore')); ids.push('restore'); opts.push(L('cl_resist')); ids.push('resist'); opts.push(L('cl_conn')); ids.push('conn');
    const pick = ids[Math.max(0, await choose(L('ev_claim', { n: nm }), opts))] || 'suit';
    const s = st(); s.ev.claim[jb.jid] = { who, pick, y: G.y, m: G.m };
    if (pick === 'bribe') { G.p.money -= bribe; jb.st = 'run'; await tell(L('cl_paid')); return; }
    if (pick === 'restore') { const b = Math.round(jb.cost * 0.5); G.p.money += b; jb.st = 'stopped'; jb.end = day(); await tell(L('cl_restored')); return; }
    if (pick === 'resist') { s.rel[jb.owner || '-'] = (s.rel[jb.owner || '-'] || 0) + T.resistRel; jb.left = Math.ceil(jb.left * T.resistDays); jb.take = 1; jb.st = 'run'; await tell(L('cl_resisted')); return; }
    let win;
    if (pick === 'conn') win = Math.random() < cl(T.connBase + 0.1 * ((G.p.rank | 0) - 3), 0.1, 0.8);
    else win = Math.random() < cl((jb.permit ? T.suitWinPermit : T.suitWin) + (G.p.fame || 0) / 2000, 0.05, 0.9);
    if (win) { jb.st = 'run'; await tell(L('cl_win')); return; }
    const fee = Math.max(50, Math.round(jb.cost * T.appealPct));
    const a = G.p.money >= fee ? await choose(L('cl_lose'), [L('cl_appeal', { m: fm(fee) }), L('cl_accept')]) : 1;
    if (a === 0) { G.p.money -= fee; jb.st = 'appeal'; jb.appealAt = day() + T.appealDays; await tell(L('cl_appeal_go')); return; }
    loseJob(jb);
  }
  function appealResolve(jb) {
    const T = TUNE.terraClaim; const S = T.appealS[jb.claimBy] || 20;
    const p = cl(0.20 + 0.15 * (jb.permit ? 1 : 0) + (G.p.fame || 0) / 1000 + 0.02 * (G.p.rank | 0) - S / 300, 0.05, 0.60);
    if (Math.random() < p) { jb.st = 'run'; G.p.fame = (G.p.fame || 0) + 3; news(L('cl_appeal_win'), true); PENDING.push(() => tell(L('cl_appeal_win'))); }
    else { G.p.fame = (G.p.fame || 0) - 2; jb.st = 'lost'; jb.end = day(); news(L('cl_appeal_lose'), true); PENDING.push(() => tell(L('cl_appeal_lose'))); }
  }

  /* ---- 완공 ---- */
  function finish(jb) {
    const t0 = performance.now(), s = st(), j = jb.j, ct = placeCity(j);
    if (jb.kind === 'revert') { doRevert(jb); jb.st = 'done'; jb.end = day(); PERF.done = Math.round((performance.now() - t0) * 10) / 10; return; }
    const k = jb.conv, C = CONV[k], fx = [], near = fxCities(j);
    const rec = s.cells[j] || (s.cells[j] = { o: baseTer(j), f0: baseForest(j), ll: cellLL(j).map(v => +v.toFixed(3)), hist: [] });
    if (!Array.isArray(rec.hist)) rec.hist = [];
    const h = { k, o: HEX.ter[j], f: HEX.forest[j], r: HEX.res[j] || null, item: jb.items, days: jb.days, jid: jb.jid, y: G.y, m: G.m };
    let nf = HEX.forest[j], nr = HEX.res[j] || null;
    if (k === 'river') {
      const [lon, lat] = cellLL(j), rn = riverNear(lon, lat); const ln = RIVERS[rn[1]];
      if (ln) {
        const before = {}; for (const c of Object.values(G.cities)) before[c.id] = cityRiverD(c);
        s.rv[jb.jid] = { jid: jb.jid, i: rn[1], a: ln[rn[2]].slice(), b: ln[rn[2] + 1].slice(), pt: [+lon.toFixed(3), +lat.toFixed(3)], j, y: G.y, m: G.m };
        applyRivers(s);
        for (const c of Object.values(G.cities)) { const b0 = before[c.id], a0 = cityRiverD(c); if (b0 > TUNE.riverDeg && a0 <= TUNE.riverDeg) { addFx(fx, c, 'agri', 2, 'river_agri', 6); addFx(fx, c, 'terraFlood', 20); } else if (b0 <= TUNE.riverDeg && a0 > TUNE.riverDeg) { addFx(fx, c, 'agri', -2, 'river_agri', 6); addFx(fx, c, 'mind', -5); } }
      }
    } else if (k === 'canal') {
      const [lon, lat] = cellLL(j); let from = null;
      const wq = nbs(j).find(q => !HEX.land[q] || s.canal[q]); if (wq != null) from = cellLL(wq); else { const rn = riverNear(lon, lat); const ln = RIVERS[rn[1]]; if (ln) from = ln[rn[2]]; }
      s.canal[j] = { line: [[+from[0].toFixed(3), +from[1].toFixed(3)], [+lon.toFixed(3), +lat.toFixed(3)]], jid: jb.jid };
      applyRivers(s); nf = 0;
      for (const c of near) addFx(fx, c, 'biz', 2, 'canal_biz', 6);
    } else {
      const to = C.to; if (k !== 'tunnel') nf = 0;
      if (k === 'drain' && !nr) nr = gk('쌀');
      if (k === 'reclaim' || k === 'landfill') nr = null;
      setCell(j, to, nf, nr);
      if (k === 'cut') for (const c of near) addFx(fx, c, 'terraFlood', 3);
      if (k === 'level') for (const c of near) { addFx(fx, c, 'agri', 1, 'level_agri', 6); addFx(fx, c, 'terraFlood', 2); addFx(fx, c, 'mind', 1); }
      if (k === 'raise') for (const c of near) addFx(fx, c, 'wall', 1, 'raise_wall', 3);
      if (k === 'drain') for (const c of near) { addFx(fx, c, 'agri', 3, 'drain_agri', 9); addFx(fx, c, 'terraFlood', 5); addFx(fx, c, 'mind', 2); }
      if (k === 'reclaim') { rec.salt = mon() + TUNE.saltMonths; for (const c of near) addFx(fx, c, 'terraFlood', 10); }
      if (k === 'landfill') for (const c of near) addFx(fx, c, 'biz', 2, 'landfill_biz', 6);
      if (k === 'tunnel') for (const c of near) { addFx(fx, c, 'road', 3, 'tunnel_road', 6); addFx(fx, c, 'mind', 2); }
    }
    if (jb.take) { rec.take = { until: mon() + TUNE.terraClaim.resistMonths, fx: [] }; for (const f of fx.slice()) if (f[2] > 0 && f[1] !== 'terraFlood') { const back = Math.round(f[2] * TUNE.terraClaim.resistTake); if (!back) continue; const c = cityById(f[0]); if (!c) continue; c[f[1]] = cl((c[f[1]] || 0) - back, 0, 100); f[2] -= back; rec.take.fx.push([f[0], f[1], back]); } }
    h.fx = fx; rec.hist.push(h); rec.n = k === 'river' || k === 'canal' ? HEX.ter[j] : C.to; rec.nf = nf; rec.nr = nr; rec.by = jb.by; rec.jid = jb.jid; rec.own = jb.owner; rec.y = G.y; rec.m = G.m;
    if (k === 'river' || k === 'canal') { HEX.forest[j] = nf; try { HEXCACHE = null; } catch (e) { } }
    jb.st = 'done'; jb.end = day(); jb.fx = fxText(fx);
    news(L('tw_done', { c: ct ? ct.name : '', k: kindName(k) }) + (jb.fx ? ' ' + L('tw_fx', { t: jb.fx }) : ''), true);
    toastT(L('tw_done', { c: ct ? ct.name : '', k: kindName(k) }));
    PERF.done = Math.round((performance.now() - t0) * 10) / 10;
  }
  function cityRiverD(c) { if (c.lon == null) return 9; return riverNear(c.lon, c.lat)[0]; }
  function revertPlan(j) {
    const s = st(), rec = s.cells[j], mode = modeOf(j); if (!rec || !mode || mode === 'none' || mode === 'foreign') return null;
    const hs = rec.hist || [], h = hs[hs.length - 1]; const why = [];
    const k = h ? h.k : 'level'; if (h && CONV[k] && CONV[k].noRevert) return null;
    let items = h && h.item ? h.item.slice() : ['tr_heuk']; let base = h ? h.days : 30;
    if (h && CONV[k] && CONV[k].revMul) base = Math.max(1, Math.round(base * CONV[k].revMul));
    if (mode === 'req') { if (!items.every(itemTechOk)) why.push(L('tw_why_tech', { t: [...new Set(items.flatMap(i => ITEMS[i].tech))].filter(t => !hasT(t)).map(techName).join(' · ') })); if (!npcNear(j)) why.push(L('tw_why_npc')); }
    else if (!items.every(itemHave)) why.push(L('tw_why_item', { i: items.map(itemName).join(' + ') }));
    const C = CONV[k] || CONV.level, [w, levy] = workersFor(C.w), cost = Math.round(tierCost() * C.mul), fee = mode === 'req' ? Math.round(cost * TUNE.fee.pct + base * TUNE.fee.perDay) : 0;
    if (jobAt(j)) why.push(L('tw_why_busy')); if (activeJobs().length >= capN()) why.push(L('tw_why_cap', { n: capN() })); if (G.p.money < cost + fee) why.push(L('tw_why_money'));
    return { k, j, mode, items: mode === 'req' ? null : items, base, days: base, cost, fee, w, levy, need: C.w, why };
  }
  function doRevert(jb) {
    const s = st(), j = jb.j, rec = s.cells[j]; if (!rec) return; const h = (rec.hist || []).pop();
    if (h) {
      undoFx(h.fx);
      if (h.k === 'river') { delete s.rv[h.jid]; applyRivers(s); }
      else if (h.k === 'canal') { delete s.canal[j]; applyRivers(s); HEX.forest[j] = h.f; }
      else setCell(j, h.o, h.f, h.r);
      if (rec.take) { delete rec.take; }
      if (h.k === 'reclaim') delete rec.salt;
    } else { setCell(j, rec.o != null ? rec.o : baseTer(j), rec.f0 != null ? rec.f0 : baseForest(j), PR.res[j]); }
    if (!rec.hist || !rec.hist.length) delete s.cells[j]; else { const t = rec.hist[rec.hist.length - 1]; rec.n = HEX.ter[j]; rec.nf = HEX.forest[j]; rec.nr = HEX.res[j] || null; rec.jid = t.jid; }
    const ct = placeCity(j); news(L('tw_done', { c: ct ? ct.name : '', k: L('tw_revert') }), true); toastT(L('tw_done', { c: ct ? ct.name : '', k: L('tw_revert') }));
  }

  /* ---- 장비 만들기(공학자만) ---- */
  function craftWhy(id) {
    const I = ITEMS[id], p = G.p, why = [];
    if (!isEng()) why.push(L('tr_need_eng'));
    const miss = I.tech.filter(t => !hasT(t)); if (miss.length) why.push(L('tw_why_tech', { t: miss.map(techName).join(' · ') }));
    const lack = []; for (const [g, n] of Object.entries(I.mat || {})) if (((p.goods || {})[gk(g)] | 0) < n) lack.push(`${gk(g)} ${n}`); for (const [g, n] of Object.entries(I.pm || {})) if (((p.prods || {})[pk(g)] | 0) < n) lack.push(`${pk(g)} ${n}`);
    if (lack.length) why.push(L('tr_mat', { g: lack.join(', ') }));
    if (p.money < craftCost(id)) why.push(L('tw_why_money'));
    if (st().jobs.some(x => x.kind === 'craft' && x.st === 'run')) why.push(L('tr_busy'));
    return why;
  }
  const craftCost = id => ITEMS[id].cost + ITEMS[id].days * TUNE.wage;
  const matText = id => { const I = ITEMS[id]; return Object.entries(I.mat || {}).map(([g, n]) => `${gk(g)} ${n}`).concat(Object.entries(I.pm || {}).map(([g, n]) => `${pk(g)} ${n}`)).join(', '); };
  function craft(id) {
    if (craftWhy(id).length) return false; const I = ITEMS[id], p = G.p, s = st();
    for (const [g, n] of Object.entries(I.mat || {})) p.goods[gk(g)] -= n; for (const [g, n] of Object.entries(I.pm || {})) p.prods[pk(g)] -= n;
    p.money -= craftCost(id); s.jobs.push({ jid: ++s.seq, kind: 'craft', item: id, days: I.days, left: I.days, start: day(), st: 'run', cost: craftCost(id) });
    toastT(L('tr_making', { i: itemName(id), d: I.days })); return true;
  }

  /* ---- 하루·달 ---- */
  function dayStep() {
    const s = st(), d = day();
    for (const jb of s.jobs) {
      if (jb.st === 'open') {
        if (d >= jb.pickAt) { const n = npcNear(jb.j); if (n) { jb.st = 'run'; jb.npc = n.id; news(L('tw_req_taken', { n: n.name })); } else if (d >= jb.start + TUNE.npcGiveUp) { G.p.money += jb.cost + jb.fee; jb.st = 'stopped'; jb.end = d; news(L('tw_req_none')); } }
        continue;
      }
      if (jb.st === 'appeal') { if (d >= jb.appealAt) { appealResolve(jb); kick(); } continue; }
      if (jb.st !== 'run') continue;
      if (jb.kind === 'craft') { if (--jb.left <= 0) { const it = st().items; it.have[jb.item] = (it.have[jb.item] | 0) + 1; jb.st = 'done'; jb.end = d; news(L('tr_made', { i: itemName(jb.item) }), true); toastT(L('tr_made', { i: itemName(jb.item) })); } continue; }
      if (jb.claimAt != null && !jb.claimed && d >= jb.claimAt) { jb.claimed = 1; if (Math.random() < claimP(jb)) { jb.claimBy = claimWho(jb); jb.st = 'claim'; PENDING.push(() => claimEvent(jb)); kick(); continue; } }
      const wage = (jb.w | 0) * TUNE.wage;
      if (wage > 0) { if (G.p.money < wage) { if (!jb.unpaidNote) { jb.unpaidNote = 1; news(L('tw_unpaid'), true); } continue; } G.p.money -= wage; jb.paid = (jb.paid || 0) + wage; }
      if (--jb.left <= 0) finish(jb);
    }
    if (s.jobs.length > 60) s.jobs = s.jobs.filter(x => !['done', 'stopped', 'lost'].includes(x.st) || d - (x.end || 0) < 120);
  }
  function tick() {
    try {
      if (typeof G === 'undefined' || !G || !G.p) return; applyAll();
      const s = st(), now = day(); if (s._d == null) { s._d = now; return; }
      let k = 0; while (s._d < now && k++ < 800) { s._d++; dayStep(); } if (s._d > now) s._d = now;
    } catch (e) { console.error('[terra1211]', e); }
  }
  function monthStep() {
    const s = st(), m = mon();
    for (const jb of activeJobs()) if ((jb.levy | 0) > 0 && jb.st === 'run') { const c = cityById(jb.owner) || placeCity(jb.j); if (c) c.mind = cl((c.mind || 0) - TUNE.levyMind, 0, 100); }
    for (const [k, rec] of Object.entries(s.cells)) {
      const j = +k;
      if (rec.salt && m >= rec.salt) { const h = (rec.hist || []).slice().reverse().find(x => x.k === 'reclaim'); const fx = h ? h.fx : []; for (const c of fxCities(j)) addFx(fx, c, 'agri', 2, 'reclaim_agri', 6); delete rec.salt; }
      if (rec.take && m >= rec.take.until) { for (const [cid, key, v] of rec.take.fx) { const c = cityById(cid); if (c) c[key] = cl((c[key] || 0) + v, 0, 100); const h = rec.hist[rec.hist.length - 1]; if (h) { const f = h.fx.find(x => x[0] === cid && x[1] === key); if (f) f[2] += v; } } delete rec.take; }
    }
  }

  /* ---- 칸 창(tileWin) ---- */
  function css() {
    if (document.getElementById('tr1211css')) return; const s = document.createElement('style'); s.id = 'tr1211css';
    s.textContent = '#tf-brush-bar{display:none!important}'
      + '#win.tr-wide{left:50%!important;right:auto!important;top:50%!important;bottom:auto!important;transform:translate(-50%,-50%);width:min(980px,calc(100% - 16px))!important;max-height:calc(100% - 16px)!important}'
      + '#win.tr-wide .win-body{overflow:auto;font-size:15px}'
      + '.tr1211{margin-top:10px;padding-top:8px;border-top:1px dashed #c8b89a;font-size:15px}.tr1211 h4{margin:0 0 6px;font-size:17px}'
      + '.tr1211 .why{color:#a33}.tr1211 .ok{color:#2e6b2e}.tr1211 .tr-sub{margin:10px 0 4px;font-weight:700;font-size:16px}.tr1211 small{display:block;font-size:13.5px;line-height:1.45}'
      + '.tr1211 .tr-row{display:flex;align-items:center;gap:12px;margin:6px 0;padding:8px 10px;border:1px solid rgba(120,90,50,.35);border-left:4px solid #2e6b4a;background:rgba(255,250,235,.55)}'
      + '.tr1211 .tr-row.off{border-left-color:#a08060}.tr1211 .tr-txt{flex:1;min-width:0}.tr1211 .tr-txt b{display:block;font-size:15.5px}'
      + '.tr1211 .tr-btn{flex:none;min-width:120px;max-width:260px;padding:9px 14px;font-weight:700;font-size:14.5px;font-family:inherit;border:2px solid var(--gold,#c9a24a);background:var(--lacquer3,#7a2a1a);color:#fbe9c0;border-radius:6px;cursor:pointer}'
      + '.tr1211 .tr-btn:disabled{background:#9b8f80;border-color:#b9ada0;color:#f2ede6;cursor:default}.tr1211 .tr-btn.sec{background:#5a4a3a}'
      + '.tr1211 .tr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:2px 14px}.tr1211 .tr-grid p{margin:2px 0}';
    (document.head || document.documentElement).appendChild(s);
  }
  function boxHtml(j) {
    const s = st(), t = HEX.ter[j], mode = modeOf(j), rows = [];
    const jb = jobAt(j);
    if (jb) {
      const pct = Math.round(100 * (1 - jb.left / Math.max(1, jb.days)));
      const lab = jb.st === 'open' ? L('tw_req_wait') : jb.st === 'appeal' ? L('cl_appeal_go') : L('tw_prog', { k: jb.kind === 'revert' ? L('tw_revert') : kindName(jb.conv), p: pct, d: jb.left });
      const unpaid = jb.unpaidNote && G.p.money < (jb.w | 0) * TUNE.wage ? `<small class="why">${esc(L('tw_unpaid'))}</small>` : '';
      if (jb.st === 'run' || jb.st === 'open') rows.push(`<div class="tr-row"><button class="tr-btn sec" data-tr-stop="${jb.jid}">${esc(L('tw_stop'))}</button><div class="tr-txt"><b>${esc(lab)}</b>${unpaid}</div></div>`);
      else rows.push(`<p>${esc(lab)}${unpaid}</p>`);
    }
    const rec = s.cells[j];
    if (rec && ((rec.hist && rec.hist.length) || (rec.by === 'old' && HEX.ter[j] !== baseTer(j)))) {
      const h = (rec.hist && rec.hist[rec.hist.length - 1]) || { k: 'old', fx: [] };
      rows.push(`<p><small>${esc(L('tw_changed', { a: terName(rec.o != null ? rec.o : baseTer(j)) }))}${h.fx && h.fx.length ? ' · ' + esc(L('tw_fx', { t: fxText(h.fx) })) : ''}</small>${rec.salt ? `<small>${esc(L('tw_salt', { n: Math.max(0, rec.salt - mon()) }))}</small>` : ''}</p>`);
      if (!jb && mode !== 'none' && mode !== 'foreign') {
        if (CONV[h.k] && CONV[h.k].noRevert) rows.push(`<p><small>${esc(L('tw_norevert'))}</small></p>`);
        else { const P = revertPlan(j); if (P) rows.push(btn('tr-rev', 'rev', L('tw_revert'), P)); }
      }
    }
    if (!jb) {
      if (mode === 'foreign') rows.push(`<p class="why">${esc(L('tw_why_foreign'))}</p>`);
      else if (mode === 'none') { if (kindsAt(j).some(x => x.k)) rows.push(`<p class="why"><small>${esc(L('tw_why_none'))}</small></p>`); }
      else for (const x of kindsAt(j)) {
        if (!x.k) { rows.push(`<p class="why"><small>${esc(x.why)}</small></p>`); continue; }
        if (!kindEraOk(x.k)) continue;
        const P = planOf(x.k, j, mode); if (x.why) P.why.unshift(x.why);
        const ab = CONV[x.k].to != null ? ' — ' + L('tw_ab', { a: terName(t), b: terName(CONV[x.k].to) }) : '';
        rows.push(btn('tr-go', x.k, kindName(x.k) + ab, P));
      }
      if (mode === 'claim' && kindsAt(j).some(x => x.k && !x.why)) {
        const pm = s.permits[j]; const pc = Math.max(50, Math.round(tierCost() * TUNE.terraClaim.permitPct * 4));
        if (!pm) rows.push(`<div class="tr-row"><div class="tr-txt"><small>${esc(L('tw_go_claim').split(' — ').slice(1).join(' — '))}</small></div><button class="tr-btn" data-tr-permit="${j}"${G.p.money < pc ? ' disabled' : ''}>${esc(L('tw_permit', { m: fm(pc) }))}</button></div>`);
        else rows.push(`<p><small class="${day() >= pm.ready ? 'ok' : ''}">${esc(day() >= pm.ready ? L('tw_permit_ok') : L('tw_permit_wait', { d: pm.ready - day() }))}</small></p>`);
      }
    }
    // 장비(공학자만 보임)
    if (isEng()) {
      const it = s.items, own = Object.keys(ITEMS).filter(id => itemEraOk(id) && ((it.have[id] | 0) > 0 || (it.used[id] | 0) > 0));
      const mk = s.jobs.find(x => x.kind === 'craft' && x.st === 'run');
      rows.push(`<p class="tr-sub">${esc(L('tr_cat'))}</p>`);
      if (mk) rows.push(`<p><small>${esc(L('tr_making', { i: itemName(mk.item), d: mk.left }))}</small></p>`);
      const ownRows = [];
      for (const id of own) ownRows.push(`<p><small>${esc(itemName(id))}: ${esc((u => u > 0 ? L('tr_have', { n: it.have[id] | 0, u }) : L('tr_have', { n: it.have[id] | 0, u: 0 }).split(' · ')[0])(it.used[id] | 0))}</small></p>`);
      if (ownRows.length) rows.push(`<div class="tr-grid">${ownRows.join('')}</div>`);
      for (const id of Object.keys(ITEMS)) {
        if (!itemEraOk(id) || !ITEMS[id].tech.every(hasT)) continue;   // 시대·연구가 안 열린 장비는 숨김
        const why = craftWhy(id), I = ITEMS[id];
        const mk2 = L('tr_make', { d: I.days, m: fm(craftCost(id)), g: matText(id) }).split(' · ');
        rows.push(`<div class="tr-row${why.length ? ' off' : ''}"><div class="tr-txt"><b>${esc(itemName(id))}${I.guess ? ' (' + esc(L('tr_guess')) + ')' : ''}</b><small>${esc(mk2.slice(1).join(' · '))} · ${esc(I.once ? L('tr_once') : L('tr_dur', { n: I.dur }))}</small>${why.length ? `<small class="why">${esc(why.join(' / '))}</small>` : ''}</div><button class="tr-btn" data-tr-craft="${id}"${why.length ? ' disabled' : ''}>${esc(mk2[0])}</button></div>`);
      }
    }
    if (!rows.length) return '';
    return `<div class="tr1211" id="tr1211box"><h4>${esc(L('tw_title'))}</h4>${rows.join('')}</div>`;
  }
  function btn(attr, k, title, P) {
    const go = attr === 'tr-rev' ? L('tw_revert') : P.mode === 'req' ? L('tw_go_req', { m: fm(P.fee) }) : P.mode === 'claim' ? L('tw_go_claim').split(' — ')[0] : L('tw_go_self');
    const note = P.mode === 'claim' && attr !== 'tr-rev' ? L('tw_go_claim').split(' — ').slice(1).join(' — ') : '';
    const it = P.items ? ' · ' + L('tw_with', { i: P.items.map(itemName).join(' + ') }) : '';
    return `<div class="tr-row${P.why.length ? ' off' : ''}"><div class="tr-txt"><b>${esc(title)}</b><small>${esc(L('tw_cost', { d: P.days, w: P.need, m: fm(P.cost + P.fee) }))}${esc(it)}</small>${note ? `<small>${esc(note)}</small>` : ''}${P.why.length ? `<small class="why">${esc(P.why.join(' / '))}</small>` : ''}</div><button class="tr-btn" data-${attr}="${k}"${P.why.length ? ' disabled' : ''}>${esc(go)}</button></div>`;
  }

  let busyClick = false;
  function inject(j) {
    try {
      const w = document.querySelector('#win'); if (!w) return;
      const old = w.querySelector('#tf-up'); if (old) { let b = old; while (b && b.parentElement && b.parentElement !== w && !(b.parentElement.classList && b.parentElement.classList.contains('win-body'))) b = b.parentElement; if (b && b !== w) b.remove(); }
      const ob = w.querySelector('#tr1211box'); if (ob) ob.remove();
      if (!HEX || !(j >= 0)) return;
      const html = boxHtml(j); if (!html) { w.classList.remove('tr-wide'); return; }
      const host = w.querySelector('.win-body') || w; host.insertAdjacentHTML('beforeend', html); w.classList.add('tr-wide');
      const box = host.querySelector('#tr1211box');
      const again = () => { try { tileWin(j); } catch (e) { } };
      const run = f => async () => { if (busyClick) return; busyClick = true; try { await f(); } finally { busyClick = false; } again(); };
      box.querySelectorAll('[data-tr-go]').forEach(b => b.addEventListener('click', run(() => start(b.dataset.trGo, j))));
      box.querySelectorAll('[data-tr-rev]').forEach(b => b.addEventListener('click', run(() => start(((st().cells[j].hist || []).slice(-1)[0] || {}).k || 'level', j, true))));
      box.querySelectorAll('[data-tr-stop]').forEach(b => b.addEventListener('click', run(async () => { const jb = st().jobs.find(x => x.jid === +b.dataset.trStop); if (jb) toastT(L('tw_stopped', { m: fm(stopJob(jb, 0.5)) })); })));
      box.querySelectorAll('[data-tr-craft]').forEach(b => b.addEventListener('click', run(async () => craft(b.dataset.trCraft))));
      box.querySelectorAll('[data-tr-permit]').forEach(b => b.addEventListener('click', run(async () => { const pc = Math.max(50, Math.round(tierCost() * TUNE.terraClaim.permitPct * 4)); if (G.p.money < pc) return; G.p.money -= pc; st().permits[j] = { ready: day() + TUNE.terraClaim.permitDays }; })));
    } catch (e) { console.error('[terra1211 tileWin]', e); }
  }

  /* ---- 지도 덧그림: 늪·논·간척지·터널 칸(목록만), 공사 중 칸, 옛 물길 — 화면 밖은 건너뜀 ---- */
  function overlay(cv) {
    if (typeof UI !== 'undefined' && UI.mode !== 'map') return; if (!HEX) return;
    const s = st(), jobs = activeJobs(), rv = Object.values(s.rv); const tun = artGet('mark_tunnel') ? DECOR.filter(j => REAL.get(j) === 21) : []; if (!jobs.length && !rv.length && !tun.length) return;
    const g = cv.getContext('2d'), W = cv.width, H = cv.height, dpr = cv._dpr || 1, z = CAM.z * dpr, scr = HX.R * z, k = 1 / CAM.z;
    if (scr < 6) return;
    g.save(); g.setTransform(z, 0, 0, z, W / 2 - CAM.x * z, H / 2 - CAM.y * z);
    const vx0 = CAM.x - W / 2 / z - HX.W, vx1 = CAM.x + W / 2 / z + HX.W, vy0 = CAM.y - H / 2 / z - HX.V, vy1 = CAM.y + H / 2 / z + HX.V;
    const inV = (x, y) => x >= vx0 && x <= vx1 && y >= vy0 && y <= vy1;
    if (scr >= 9) { const o = artGet('mark_tunnel'); if (o) for (const j of tun) { const [x, y] = hexXY(j); if (!inV(x, y)) continue; const s2 = HX.R * 1.1; g.drawImage(o.im, x - s2 / 2, y - s2 / 2, s2, s2); } }
    for (const jb of jobs) {
      const [x, y] = hexXY(jb.j); if (!inV(x, y)) continue; const p = cl(1 - jb.left / Math.max(1, jb.days), 0, 1);
      g.strokeStyle = 'rgba(244,211,107,.95)'; g.lineWidth = 1.2 * k; g.setLineDash([2 * k, 1.5 * k]); hexPath(g, x, y, HX.R * 0.9); g.stroke(); g.setLineDash([]);
      g.strokeStyle = 'rgba(40,30,20,.55)'; g.lineWidth = 1.6 * k; g.beginPath(); g.arc(x, y, HX.R * 0.55, 0, 7); g.stroke();
      g.strokeStyle = '#f4d36b'; g.lineWidth = 1.6 * k; g.beginPath(); g.arc(x, y, HX.R * 0.55, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); g.stroke();
      if (scr >= 9) { const lab = `${jb.kind === 'revert' ? L('tw_revert') : kindName(jb.conv)} ${Math.round(p * 100)}%`; const fs = 11 * k; g.font = `700 ${fs}px "Gowun Batang",serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const tw = g.measureText(lab).width; g.fillStyle = 'rgba(28,18,10,.8)'; g.fillRect(x - tw / 2 - 3 * k, y - HX.R - fs, tw + 6 * k, fs + 4 * k); g.fillStyle = '#f6e7b8'; g.fillText(lab, x, y - HX.R - fs / 2 + 2 * k); }
    }
    const orv = rv.length ? artGet('mark_oldriver') : null;
    if (orv) { for (const x of rv) { const ax = wx(x.a[0]), ay = wy(x.a[1]), bx = wx(x.b[0]), by = wy(x.b[1]), len = Math.hypot(bx - ax, by - ay), h = HX.R * 0.35, n = Math.max(1, Math.round(len / (h * 4))); g.save(); g.translate(ax, ay); g.rotate(Math.atan2(by - ay, bx - ax)); for (let q = 0; q < n; q++) g.drawImage(orv.im, q * len / n, -h / 2, len / n, h); g.restore(); } }
    if (rv.length && !orv) { g.strokeStyle = 'rgba(120,160,190,.55)'; g.lineWidth = Math.max(0.3, 1.4 * k); g.setLineDash([3 * k, 3 * k]); for (const x of rv) { g.beginPath(); g.moveTo(wx(x.a[0]), wy(x.a[1])); g.lineTo(wx(x.b[0]), wy(x.b[1])); g.stroke(); if (scr >= 9) { g.setLineDash([]); g.font = `${10 * k}px "Gowun Batang",serif`; g.fillStyle = 'rgba(200,225,240,.9)'; g.textAlign = 'center'; g.fillText(L('old_river'), (wx(x.a[0]) + wx(x.b[0])) / 2, (wy(x.a[1]) + wy(x.b[1])) / 2 - 2 * k); g.setLineDash([3 * k, 3 * k]); } } g.setLineDash([]); }
    g.restore();
  }

  /* ---- 걸기 ---- */
  const WR = {};
  function hook() {
    css();
    try { if (typeof UI !== 'undefined' && UI.tfBrush) UI.tfBrush = null; } catch (e) { }
    if (!WR.tw && typeof tileWin === 'function') { const _tw = tileWin; tileWin = function (j) { try { applyAll(); } catch (e) { } const r = _tw.apply(this, arguments); inject(j); return r; }; WR.tw = 1; }
    if (!WR.dm && typeof drawMap === 'function') { const _dm = drawMap; const f = function (cv, Gobj, UIST) { try { applyAll(); } catch (e) { } let tm = null; if (Gobj && Gobj.terMod && typeof Gobj.terMod === 'object' && Object.keys(Gobj.terMod).length) { tm = Gobj.terMod; Gobj.terMod = {}; } const sw = []; if (HEX) for (const j of DECOR) { const t = HEX.ter[j], l = LOOK[t]; if (l != null) { sw.push(j, t); HEX.ter[j] = l; } }   // 그리는 동안만 닮은 기존 지형 그림으로
      let r; try { r = _dm.apply(this, arguments); } finally { if (tm) Gobj.terMod = tm; for (let q = 0; q < sw.length; q += 2) HEX.ter[sw[q]] = sw[q + 1]; } try { overlay(cv); } catch (e) { if (!window.__tr1211maperr) { window.__tr1211maperr = 1; console.error('[terra1211 map]', e); } } return r; }; Object.assign(f, _dm); f.__tr = 1; drawMap = f; WR.dm = 1; }
    if (!WR.ow && typeof openWin === 'function') { const _ow = openWin; openWin = function () { const w = document.getElementById('win'); if (w) w.classList.remove('tr-wide'); return _ow.apply(this, arguments); }; Object.assign(openWin, _ow); WR.ow = 1; }
    if (!WR.tp && typeof texPass === 'function') { const _tp = texPass; texPass = function (g, cache) { const r = _tp.apply(this, arguments); try { artPass(g, cache); } catch (e) { if (!window.__tr1211arterr) { window.__tr1211arterr = 1; console.error('[terra1211 art]', e); } } return r; }; WR.tp = 1; }
    if (!WR.bg && typeof ccBgDraw === 'function') { const _bg = ccBgDraw; ccBgDraw = function (g, season) { const r = _bg.apply(this, arguments); try { paintCells(g, season); } catch (e) { if (!window.__tr1211bgerr) { window.__tr1211bgerr = 1; console.error('[terra1211 bg]', e); } } return r; }; WR.bg = 1; }
    if (!WR.days) {
      if (typeof window.passDays === 'function') { const _pd = window.passDays; window.passDays = async function () { const r = await _pd.apply(this, arguments); tick(); await runPending(); return r; }; Object.assign(window.passDays, _pd); }
      if (typeof window.dailyTick === 'function') { const _dt = window.dailyTick; window.dailyTick = function () { const r = _dt.apply(this, arguments); tick(); return r; }; Object.assign(window.dailyTick, _dt); }
      WR.days = 1;
    }
    if (!WR.mo && typeof window.monthly === 'function') { const _m = window.monthly; const f = function () { const r = _m.apply(this, arguments); try { if (G && G.p) { tick(); monthStep(); } } catch (e) { console.error('[terra1211]', e); } return r; }; Object.assign(f, _m); f.__tr = 1; window.monthly = f; WR.mo = 1; }
    try { for (const t of ['tf_earth', 'tf_geojung', 'tf_dynamite', 'tf_heavy', 'tf_nano']) if (typeof TECH !== 'undefined' && TECH[t]) { const its = Object.keys(ITEMS).filter(i => ITEMS[i].tech.includes(t)).map(itemName); TECH[t].d = L('tf_desc') + (its.length ? ' (' + its.join(', ') + ')' : ''); } } catch (e) { }
    return WR.tw && WR.dm && WR.mo;
  }
  if (!hook()) { let n = 0; const iv = setInterval(() => { if (hook() || ++n > 100) clearInterval(iv); }, 150); }

  window.Terra1211 = { TUNE, ITEMS, CONV, NEWTER, L, st, applyAll, setCell, modeOf, kindsAt, planOf, revertPlan, start, finish, craft, craftWhy, dayStep, tick, monthStep, claimP, claimEvent, appealResolve, jusanOf, jusanCity, citiesNear, hexDist, tierCost, capN, runPending, PENDING, PERF, gk, pk, baseTer: j => baseTer(j), get PR() { return PR; }, get MARSHJ() { return MARSHJ; }, get DECOR() { return DECOR; }, WR, artGet, ART, artList, version: 'tr1211a' };
})();
