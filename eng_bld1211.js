/* eng_bld1211.js (설계4, 2026-12-11) — 공학자 건축물 41종 2단계: 데이터(eng_bld1211_data.js)를 게임에 잇는다. 안드로이드판·체험판 같은 코드.
   설계: D:\조선입지전_새프로젝트\설계4\공학자건축물_1211\설계서.md · 적용계획.md · 공학자설계도_1211\설계서.md 16절(의뢰)·19절.
   - 새로 19 + 비슷한 것 14 = eb_* 33종: BUILD·BUILD_COST·BUILD_DAYS·BUILD_FX·BUILD_REQ(기술 여럿이면 아직 안 한 첫 기술)·DAILY 에 등록.
     기존 건설 목록에서는 빼고, 건설창 아래 「공학 건축」 칸(탭 6개)에 카드로 보인다. 이미 있는 8종은 지금처럼 누구나 짓고 카드엔 안내만.
   - 누가 짓나(16-1): 내 고을(c.owner==='player') + 내가 공학자(G.p.prof==='eng') = 직접 짓기. 그 밖 = NPC 공학자에게 의뢰(G.p.bp1211.jobs, kind:'bld').
     내가 공학자면 남의 고을 NPC 의뢰를 받아 짓고 준공한 달 끝에 보수를 받는다. 60일 모집 기한·다시 올리기(1211l).
   - 공사일: BUILD_DAYS 에 JSON days 만 넣고 실제 값은 buildDays(id,c) — eng1211 이 감싼 공사일(일꾼·공학자 지휘)을 그대로 씀. 여기서는 따로 곱하지 않는다.
   - 매달: 재해 피해 되돌림(guard, 상한 0.6), 기술 뒤 효과 ×1.5(techBoost), 짝 건물(synergy), 준설 10년 반감(decay), 수표 경보(warn), 조총 공급(supply),
     밤 수입(night: DAILY 배율), 서원 과학(sci·sciTool: sciVal 감쌈), 의뢰 보수 정산. 나머지 특수(전투·이동·조운)는 카드 글만(적용계획 7절 2차).
   - 2D 큰 지도: s2.mapPin 6종(저수지·보·배다리·잔도·철교·댐)을 강·산 위 핀으로, 누르면 카드.
   - 저장: G.p.eng_bld1211 = {v:1, built:{고을:{id:{y,m,tb,syn,dec,decayAt,parts}}}, warned:{}, _d} · 의뢰 G.p.bp1211.jobs. 옛 저장엔 없으면 빈 값.
   - 체험판(window.EB1211_DEMO): 오너 결정 — 공학자 되기·공학자 일·건축 의뢰 걸기 금지 → TUNE.demoMode 'view' = 카드 보기만(등록 안 함, 저장 안 바뀜). 'npc' = 19절대로 NPC 의뢰.
   - 끄기: ?eb1211=0 · 바꾸기: window.EB1211_TUNE = {...} 를 이 파일보다 먼저. */
(function () {
'use strict';
if (window.EngBld1211) return;
try { if (/[?&]eb1211=0/.test(location.search)) return; } catch (e) { }
const D = window.ENG_BLD1211; if (!D || !D.list) return;
const DEMO = !!window.EB1211_DEMO;
const DT = D.tune || {}, JT = DT.job || {};
const TUNE = Object.assign({
  on: true,
  demoMode: DT.demoMode || 'view',       // 체험판: 'view' 카드만 | 'npc' NPC 공학자 의뢰(19절)
  showDam: true,                          // Q1 master: 댐 넣음(숨기지 않음)
  ysFix: !DEMO, ysCost: (DT.yeongseonsoCost || {}).v || 12000,   // Q2 master: 영선소 값 단위 맞춤(안드로이드)
  guardCap: DT.guardCap || 0.6, upMul: DT.upgradeCostMul || 0.7,
  feeDesign: (DT.fee || {}).design || 0.2, feeMin: (DT.fee || {}).min || 20, dayPay: (DT.fee || {}).dayPay || [10, 20, 35, 60],   // Q4: 판 돈 단위 배율은 아래 MUL
  lvCh: DT.lvByChapter || [0, 3, 6, 9], chLen: 22,
  postDays: JT.postDays || 60, repostMax: JT.repostMax != null ? JT.repostMax : 2, repostFeeMul: JT.repostFeeMul || 1.1, offerMax: JT.offerMax || 1.5,
  mineRepost: !!JT.mineRepost, npcPick: JT.npcPick || [1, 5], dueMul: JT.dueMul || 2, dueAdd: JT.dueAdd || 30, lateCut: JT.lateCut || 0.5,
  selfFame: JT.selfFame || 3, npcPerMonth: JT.npcPerMonth || 0.10, minCity: JT.minCity || 2, maxTaken: JT.maxTaken || 3,
  npcOpenMax: 6, npcRangeDeg: 2.5, riverDeg: 0.45, pinDeg: 0.7, pinMax: 0.14, pinGap: 0.055, noMoneyDays: 30, keepHist: 30,
  machTech: DT.machTech || { nolo: ['eng_1_1'], geojunggi: ['eng_1_0', 'eng_1_1'] },
  machAlias: DT.machAlias || { yeongseonso: ['yeongseonso', 'gongjakso'] },
  supplyItem: '조총',
  bldAlias: { smith: ['smith', 'workshop'] }   // 불러올 때 game.js migrateBld 가 대장간(smith)을 공방(workshop)으로 바꿈 → 둘 다 인정
}, window.EB1211_TUNE || {});
const VIEW = DEMO && TUNE.demoMode === 'view';

/* ---- 글 ---- */
const LANGS = D.txLangs || window.TJ_LANG_ORDER1210 || ['ko', 'en'];
const lang = () => { try { return typeof TJ_LANG1210 === 'object' ? TJ_LANG1210.cur() : (window.LANG || ((location.pathname.match(/index_([A-Za-z-]+)\.html/) || [])[1]) || document.documentElement.lang || 'ko'); } catch (e) { return 'ko'; } };
const isKo = () => String(lang()).slice(0, 2) === 'ko';
function L(k, o) {
  const row = (D.tx || {})[k]; let s = k;
  if (row != null) { const a = row.split('|'), i = LANGS.indexOf(lang()); s = (i >= 0 && a[i]) || a[1] || a[0] || k; }
  if (o) s = s.replace(/\{(\w+)\}/g, (m, n) => (o[n] != null ? o[n] : m));
  return s;
}
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const fm = v => { try { return typeof fmt === 'function' ? fmt(v) : Math.round(v).toLocaleString('en-US'); } catch (e) { return String(Math.round(v)); } };
const cl = (v, a = 0, b = 100) => Math.max(a, Math.min(b, Math.round(v)));
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

/* ---- 데이터 ---- */
const BY = {}; for (const e of D.list) BY[e.id] = e;
const vis = e => !(e.ownerCheck && !TUNE.showDam) && !(e.id === 'eb_dam' && !TUNE.showDam);
const EB = () => D.list.filter(e => e.status !== 'exist' && vis(e));   // 등록하는 33종
const isEb = id => !!(BY[id] && BY[id].status !== 'exist');
const TABS = JT.tabs || ['bridge', 'water', 'mil', 'store', 'astro', 'modern'];
const TAB_OF = JT.tabOfGroup || { road: 'bridge', water: 'water', mil: 'mil', store: 'store', astro: 'astro', modern: 'modern' };
const tabOf = e => TAB_OF[e.group] || 'water';
let SCALE = 1;   // JSON 값(공방 8,000 눈금) → 판 눈금. 안드로이드·체험판 모두 공방 8,000 → 1
const MUL = () => SCALE * 10;   // 의뢰 일당·설계비 하한(체험판 눈금으로 적힌 값) → 판 돈 단위(Q4)
function nm(e, part) {
  if (part) return isKo() ? part.ko : (L('eb_p_' + part.id) || part.en);
  if (e.status === 'exist') { if (e.id === 'bridge:stone') return isKo() ? e.name.ko : e.name.en; try { return BUILD[e.id].n; } catch (x) { return e.name.en; } }
  if (isKo()) return e.name.ko;
  const k = e.i18n && e.i18n.n; const t = k ? L(k) : ''; return t && t !== k ? t : e.name.en;
}
function histTxt(e) { const k = 'eb_hist_' + e.id, t = L(k); if (t !== k) return t; const y = (e.hist && e.hist.y) || ''; return !isKo() && /[가-힣]/.test(y) ? '' : y; }   /* 「고증」 줄: 번역 키 우선, 없으면 한국어 원문은 한국어판에서만 */
function desc(e) { const k = e.i18n && e.i18n.d; if (k) { const t = L(k); if (t !== k) return t; } try { const d = BUILD[e.id].d || ''; return !isKo() && /[가-힣]/.test(d) ? '' : d; } catch (x) { return ''; } }   /* 게임 쪽 설명이 아직 한국어뿐이면 다른 언어에선 비움 */

/* ---- 상태(저장) ---- */
function st() {
  const p = G.p; let s = p.eng_bld1211;
  if (!s || typeof s !== 'object') s = p.eng_bld1211 = {};
  if (!s.v) s.v = 1; if (!s.built || typeof s.built !== 'object') s.built = {}; if (!s.warned || typeof s.warned !== 'object') s.warned = {};
  return s;
}
function jobs() {
  const p = G.p; let b = p.bp1211; if (!b || typeof b !== 'object') b = p.bp1211 = {};
  let j = b.jobs; if (!j || typeof j !== 'object' || !Array.isArray(j.list)) j = b.jobs = { seq: (j && j.seq) || 0, list: [], hist: (j && j.hist) || [] };
  if (!Array.isArray(j.hist)) j.hist = []; if (!(j.seq >= 0)) j.seq = 0; return j;
}
function led(type, dir, amt, job) { try { const b = G.p.bp1211; const a = b.led || (b.led = []); a.push({ type, dir, amt, y: G.y, m: G.m, job }); while (a.length > 120) a.shift(); } catch (e) { } }
function rec(cid, id, make) { const b = st().built; if (!b[cid]) { if (!make) return null; b[cid] = {}; } let r = b[cid][id]; if (!r && make) r = b[cid][id] = { y: G.y, m: G.m, q: 1 }; return r || null; }
const day = () => (G.p && G.p.days) || 0;
const techs = () => (G.p && G.p.techs) || [];
const hasT = t => techs().includes(t);
const techName = t => { try { return (TECH[t] && TECH[t].n) || t; } catch (e) { return t; } };
const cities = () => { try { return Object.values(G.cities || {}); } catch (e) { return []; } };
const ownedC = () => cities().filter(c => c && c.owner === 'player');
const news = (t, bang) => { try { G.news && G.news.push((bang ? '!' : '') + t); } catch (e) { } };
const toastT = (t, ms) => { try { typeof toast === 'function' && toast(t, ms || 3000); } catch (e) { } };

/* ---- 공학자 ---- */
const isEng = () => { try { return !DEMO && G.p.prof === 'eng'; } catch (e) { return false; } };
function myLv() { let n = 0; try { n = (G.lq1209 && G.lq1209.jq && G.lq1209.jq.eng) | 0; } catch (e) { } const ch = Math.floor(n / TUNE.chLen); let lv = 0; for (const x of TUNE.lvCh) if (ch >= x) lv++; return Math.max(1, Math.min(4, lv)); }
function lvName(lv) {
  try { const Q = window.__QJ1209 || {}; const o = Q[lang() + '/eng'] || (isKo() ? Q['ko/eng'] : null); const ch = o && o.chapters && o.chapters[TUNE.lvCh[Math.max(0, lv - 1)]]; if (ch) return ch; } catch (e) { }
  return L('eb_lv_n', { n: lv });
}
function npcLv(c) { return c.id === 'hanyang' ? 4 : Math.max(1, Math.min(3, c.size | 0 || 1)); }
function npcList(c, need) {   // 가까운 NPC 공학자(서원·관아 있는 고을) — 수준 need 이상, 가까운 순
  const out = [];
  for (const x of cities()) { if (!x || x.lat == null) continue; const d = Math.hypot(x.lat - c.lat, (x.lon - c.lon) * Math.cos(c.lat * Math.PI / 180)); if (d > TUNE.npcRangeDeg) continue; if (npcLv(x) >= need) out.push({ c: x, d, lv: npcLv(x) }); }
  return out.sort((a, b) => a.d - b.d);
}

/* ---- 자리·조건 ---- */
function segD(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy; let t = L2 ? ((px - ax) * dx + (py - ay) * dy) / L2 : 0; t = Math.max(0, Math.min(1, t)); const x = ax + t * dx, y = ay + t * dy; return [Math.hypot(px - x, py - y), x, y, t]; }
function nearRiver(c) {   // [거리(도), lon, lat, 강 번호, t]
  let best = [1e9]; try { const R = typeof RIVERS !== 'undefined' ? RIVERS : []; R.forEach((ln, i) => { for (let k = 0; k + 1 < ln.length; k++) { const r = segD(c.lon, c.lat, ln[k][0], ln[k][1], ln[k + 1][0], ln[k + 1][1]); if (r[0] < best[0]) best = [r[0], r[1], r[2], i, (k + r[3]) / (ln.length - 1)]; } }); } catch (e) { }
  return best;
}
const isMt = c => { try { return !!(window.Mountain1207 && Mountain1207.mountainous(c)); } catch (e) { return false; } };
const W = {
  any: () => true, road: () => true,
  river: c => !!(c.riverPort || nearRiver(c)[0] <= TUNE.riverDeg),
  coast: c => !!(c.port || c.coast || (c.bld || []).includes('port')),
  mountain: c => isMt(c), wall: c => (c.wall || 0) >= 1, capital: c => c.id === 'hanyang'
};
function whereOk(c, w) { return String(w || 'any').split('+').every(k => (W[k] || W.any)(c)); }
const whereTxt = w => String(w || 'any').split('+').filter(k => k !== 'any' && k !== 'road').map(k => L('eb_w_' + k)).join(' · ');
/* 기계 이름(영어·그 밖 언어): eng1211.js 영어 글과 같게 — 영선소 = Yeongseon Works, 거중기 = crane, 녹로 = hoist */
const MACH_EN = { nolo: 'Hoist (nokro)', geojunggi: 'Crane (geojunggi)', yeongseonso: 'Yeongseon Works' };
function machOk(c, m) {   // [ok, 글]
  const al = TUNE.machAlias[m] || [m], mn = isKo() ? ((D.mach || {})[m] || m) : (MACH_EN[m] || m);
  if (al.some(a => typeof BUILD !== 'undefined' && BUILD[a])) return [al.some(a => (c.bld || []).includes(a)), isKo() ? mn : (BUILD[al.find(a => BUILD[a])] || {}).n || mn];
  const tt = TUNE.machTech[m] || []; const miss = tt.filter(t => !hasT(t));
  return [!miss.length, L('eb_mach_tech', { m: mn, t: tt.map(techName).join('·') })];
}
function discCost(base) {
  let off = 0; const t = techs(); if (t.includes('eng_2_2')) off += .05; if (t.includes('eng_4_2')) off += .08; if (t.includes('eng_6_2')) off += .10; if (t.includes('arch_8_2')) off += .15;
  try { if (window.HeroMod1207) off += Math.max(0, 1 - HeroMod1207.get('town').mul.buildCost); } catch (e) { }
  return Math.max(100, Math.round(base * (1 - Math.min(.4, off))));
}
function special(e, k) { return (e.special || []).find(s => s.k === k); }
function costOf(e, c, part) {
  let base = part ? Math.round(part.cost * SCALE) : ((typeof BUILD_COST !== 'undefined' && BUILD_COST[e.id]) || Math.round(e.cost * SCALE));
  const rp = special(e, 'replaces'); if (rp && c && (c.bld || []).includes(rp.bld)) base = Math.round(base * (rp.costMul || TUNE.upMul));
  return discCost(base);
}
function daysOf(e, c, part) {
  if (e.id === 'bridge:stone') return e.days;
  let d = e.days; try { if (typeof buildDays === 'function' && c) d = buildDays(e.id, c); } catch (x) { }   // eng1211 이 감싼 값 그대로(한 번만)
  if (part) d = Math.max(3, Math.round(part.days * d / Math.max(1, e.days)));
  return d;
}
function feeOf(e, c, part) { const lv = (part && part.lv) || e.eng.lv || 1; const cost = costOf(e, c, part); return Math.round(Math.max(TUNE.feeMin * MUL(), cost * TUNE.feeDesign) + (TUNE.dayPay[lv - 1] || 10) * MUL() * daysOf(e, c, part)); }
const inCons = (c, id, part) => (c.cons || []).some(x => x.b === id && (!part || (x.eb && x.eb.part === part)));
const openJob = (c, id, part) => jobs().list.some(j => j.city === c.id && j.what === id && (j.part || null) === (part || null) && ['open', 'taken', 'building'].includes(j.st));
function partsN(c, pid) { const r = rec(c.id, 'eb_wallparts'); return (r && r.parts && r.parts[pid]) || 0; }
/* 조건 검사 → 이유 목록(비면 가능). how: 'self' | 'req' | 'take' */
function reasons(e, c, how, part) {
  const R = [], p = G.p, id = e.id;
  const tech = part ? part.tech : e.tech;
  const miss = (tech || []).filter(t => !hasT(t)); if (miss.length) R.push(L('eb_req_tech', { t: miss.map(techName).join('·') }));
  if (!whereOk(c, e.where)) R.push(L('eb_where_bad', { w: whereTxt(e.where) }));
  const en = e.eng || {};
  const hasB = (x, b) => (TUNE.bldAlias[b] || [b]).some(k => (x.bld || []).includes(k));
  for (const b of en.needBld || []) if (!hasB(c, b)) R.push(L('eb_need_bld', { b: (BY[b] ? nm(BY[b]) : (BUILD[b] || {}).n || b) }));
  for (const b of en.needNation || []) if (!ownedC().some(x => hasB(x, b))) R.push(L('eb_need_nation', { b: (BUILD[b] || {}).n || b }));
  if (en.needStat && en.needStat.wall && (c.wall || 0) < en.needStat.wall) R.push(L('eb_need_wall', { v: en.needStat.wall }));
  if (part) { const n = partsN(c, part.id); if (n >= part.max) R.push(L('eb_part_full', { p: nm(e, part) })); if (inCons(c, id, part.id) || openJob(c, id, part.id)) R.push(L('eb_building', { d: '…' })); }
  else {
    if ((c.bld || []).includes(id)) R.push(L('eb_built')); else if (inCons(c, id) || openJob(c, id)) R.push(L('eb_pin_job'));
    if (en.limit === 'nation1' && ownedC().some(x => x !== c && ((x.bld || []).includes(id) || inCons(x, id) || openJob(x, id)))) R.push(L('eb_limit_nation'));
  }
  const lv = (part && part.lv) || en.lv || 1, mach = (part && part.mach) || en.mach || [];
  if (how === 'self' || how === 'take') {
    if (myLv() < lv) R.push(L('eb_need_lv', { lv: lvName(lv) }));
    if (how === 'take') { const tk = jobs().list.filter(j => j.eng === 'me' && ['taken', 'building'].includes(j.st)).length; if (tk >= TUNE.maxTaken) R.push(L('eb_job_max')); }
  }
  for (const m of mach) { const [ok, t] = machOk(c, m); if (!ok) R.push(L('eb_need_mach', { m: t })); }
  if (how === 'req' && !npcList(c, lv).length) R.push(L('eb_npc_none'));
  if (how !== 'take' && p.money < costOf(e, c, part)) R.push(L('eb_no_money'));
  return R;
}

/* ---- 등록 ---- */
let regDone = false;
function register() {
  if (regDone) return true;
  if (typeof BUILD === 'undefined' || typeof BUILD_COST === 'undefined' || typeof TECH === 'undefined') return false;
  SCALE = (BUILD_COST.workshop || 8000) >= 2000 ? 1 : 0.1;
  if (TUNE.ysFix && BUILD.yeongseonso && BUILD_COST.yeongseonso && BUILD_COST.yeongseonso < TUNE.ysCost / 2) BUILD_COST.yeongseonso = Math.round(TUNE.ysCost * SCALE);   // Q2
  if (VIEW) { regDone = true; return true; }   // 체험판 보기만: 게임 표에 넣지 않음
  for (const e of EB()) {
    const id = e.id; if (BUILD[id]) continue;
    const spr = (e.s2 && e.s2.spr) || 'workshop';
    BUILD[id] = { get n() { return nm(e); }, get d() { return desc(e); }, spr, inn: spr };
    BUILD_COST[id] = Math.round(e.cost * SCALE);
    try { if (typeof BUILD_DAYS !== 'undefined') BUILD_DAYS[id] = e.days; } catch (x) { }
    try { if (typeof BUILD_FX !== 'undefined') BUILD_FX[id] = Object.assign({}, e.fx || {}); } catch (x) { }
    try { if (typeof BUILD_REQ !== 'undefined') Object.defineProperty(BUILD_REQ, id, { enumerable: true, configurable: true, get: () => (e.tech.find(t => !hasT(t)) || e.tech[e.tech.length - 1]) }); } catch (x) { }
    try { if (typeof BSPAN !== 'undefined') BSPAN[id] = ['eb_jeeon', 'eb_jeongsu', 'eb_dam'].includes(id) ? 2.6 : (BSPAN[spr] || 2.1); } catch (x) { }
    try { if (e.daily && typeof DAILY !== 'undefined') { const a = e.daily[0] * SCALE, k = e.daily[1] * SCALE; DAILY[id] = c => a + (c.size || 1) * k; } } catch (x) { }
  }
  regDone = true; return true;
}
/* 밤 수입(night): DAILY 배율. 한 번만 감쌈 */
function nightPct(c) { let v = 0; for (const b of (c && c.bld) || []) { const e = BY[b]; const s = e && special(e, 'night'); if (s) v += s.pct / 100; } return v; }
let dailyWrapped = false;
/* 감싼 함수 기록: 뒤 모듈이 같은 함수를 다시 감싸 __eb 표가 가려져도(다시 시도할 때) 두 번 감싸지 않는다 */
const WR = {};
function wrapDaily() { if (dailyWrapped || VIEW || typeof DAILY === 'undefined') return; for (const k of Object.keys(DAILY)) { const f = DAILY[k]; if (typeof f !== 'function' || f.__eb) continue; const g = c => { const r = f(c); try { const n = nightPct(c); return n ? r * (1 + n) : r; } catch (x) { return r; } }; g.__eb = 1; DAILY[k] = g; } dailyWrapped = true; }

/* ---- 짓기·의뢰 ---- */
function pushCons(c, e, part, tag, days) {
  const fx = part ? Object.assign({}, part.fx) : Object.assign({}, (typeof BUILD_FX !== 'undefined' && BUILD_FX[e.id]) || e.fx || {});
  if (typeof consList === 'function') consList(c).push({ b: e.id, done: day() + days, fx, left: days, total: days, eb: tag });
  else { c.bld.push(e.id); for (const [k, v] of Object.entries(fx)) c[k] = cl((c[k] || 0) + v); onDone(c, { b: e.id, eb: tag }); }
}
function removeReplaced(c, e) { const rp = special(e, 'replaces'); if (!rp || !(c.bld || []).includes(rp.bld)) return; c.bld = c.bld.filter(x => x !== rp.bld); for (const [k, v] of Object.entries((BUILD_FX || {})[rp.bld] || {})) c[k] = cl((c[k] || 0) - v); try { delete st().built[c.id][rp.bld]; } catch (x) { } }
function selfBuild(c, id, pid) {   // 내 고을 공학자: 직접 짓기
  const e = BY[id]; if (!e || VIEW) return false; const part = pid ? (e.parts || []).find(x => x.id === pid) : null;
  if (!(c.owner === 'player' && isEng()) || reasons(e, c, 'self', part).length) return false;
  const cost = costOf(e, c, part), d = daysOf(e, c, part); G.p.money -= cost; removeReplaced(c, e);
  pushCons(c, e, part, { how: 'self', part: part ? part.id : null }, d);
  toastT(L('eb_self_go', { c: c.name, b: nm(e, part), d })); try { UI.layout = null; refresh(); } catch (x) { } return true;
}
function post(c, id, pid, offerMul) {   // 의뢰 걸기 (영주·사또가 공학자가 아닐 때 / 누구든 'open' 건물)
  const e = BY[id]; if (!e || (VIEW)) return null; const part = pid ? (e.parts || []).find(x => x.id === pid) : null;
  if (reasons(e, c, 'req', part).length) return null;
  const J = jobs(), d0 = day(), days = daysOf(e, c, part), base = feeOf(e, c, part), lv = (part && part.lv) || e.eng.lv || 1;
  const nr = nearRiver(c);
  const j = { id: 'jb_' + (++J.seq), by: { who: 'me', role: c.owner === 'player' ? 'lord' : 'other' }, eng: null, city: c.id,
    spot: (e.s2 && e.s2.mapPin && nr[0] < 9) ? { x: null, s2: { river: nr[3], t: +nr[4].toFixed(3) } } : null,
    kind: 'bld', what: id, part: part ? part.id : null, tab: tabOf(e), cost: { wood: 0, stone: 0, gold: costOf(e, c, part) }, days, need: lv,
    fee: { base, offer: Math.round(base * Math.max(0.8, Math.min(TUNE.offerMax, offerMul || 1))), final: null }, hag: 0,
    st: 'open', t0: d0, due0: d0 + TUNE.postDays, due: d0 + days * TUNE.dueMul + TUNE.dueAdd, start: null, end: null, re: 0, pickAt: d0 + rnd(TUNE.npcPick[0], TUNE.npcPick[1]) };
  J.list.push(j); news(L('eb_job_posted', { c: c.name, b: nm(e, part) }), true); toastT(L('eb_job_posted', { c: c.name, b: nm(e, part) }));
  return j;
}
function withdraw(jid) { const J = jobs(), j = J.list.find(x => x.id === jid); if (!j || j.by.who !== 'me' || !['open', 'taken'].includes(j.st)) return false; j.st = 'withdrawn'; j.end = day(); return true; }
function jobStart(j) {   // 착공: 공사비를 의뢰자가 냄
  const c = G.cities[j.city], e = BY[j.what]; if (!c || !e) return false; const part = j.part ? (e.parts || []).find(x => x.id === j.part) : null;
  if (j.by.who === 'me') { if (G.p.money < j.cost.gold) return false; G.p.money -= j.cost.gold; }
  removeReplaced(c, e);
  const d = daysOf(e, c, part); pushCons(c, e, part, { how: 'job', job: j.id, part: j.part }, d);
  j.st = 'building'; j.start = day(); j.days = d;
  const who = j.eng === 'me' ? (isKo() ? '나' : 'You') : L('eb_npc_eng', { c: (G.cities[String(j.eng).split(':')[2]] || {}).name || '' });
  news(L('eb_job_started', { e: who, c: c.name, b: nm(e, part) })); return true;
}
function take(jid) { const j = jobs().list.find(x => x.id === jid); if (!j || j.st !== 'open' || j.by.who === 'me' || !isEng()) return false; const c = G.cities[j.city], e = BY[j.what]; const part = j.part ? (e.parts || []).find(x => x.id === j.part) : null; if (reasons(e, c, 'take', part).filter(r => r !== L('eb_pin_job')).length) return false; j.eng = 'me'; j.st = 'taken'; j.tk = day(); return true; }
function engStart(jid) { const j = jobs().list.find(x => x.id === jid); if (!j || j.eng !== 'me' || j.st !== 'taken') return false; if (G.p.city !== j.city) { toastT(L('eb_job_here')); return false; } return jobStart(j); }
function upgrade(c, id) {   // 고쳐 짓기(upgradeTo): 값 ×0.7
  const e = BY[id], u = e && special(e, 'upgradeTo'); if (!u || !(c.bld || []).includes(id) || !hasT(u.tech) || !BUILD[u.bld] || (c.bld || []).includes(u.bld) || inCons(c, u.bld)) return false;
  const cost = discCost(Math.round((BUILD_COST[u.bld] || 0) * (u.costMul || TUNE.upMul))); if (G.p.money < cost) return false; G.p.money -= cost;
  c.bld = c.bld.filter(x => x !== id); for (const [k, v] of Object.entries(BUILD_FX[id] || {})) c[k] = cl((c[k] || 0) - v);
  let d = 20; try { d = buildDays(u.bld, c); } catch (x) { }
  consList(c).push({ b: u.bld, done: day() + d, fx: BUILD_FX[u.bld] || {}, left: d, total: d, eb: { how: 'up', from: id } });
  try { delete st().built[c.id][id]; } catch (x) { } try { UI.layout = null; refresh(); } catch (x) { } return true;
}
function redo(c) {   // 다시 준설(decay)
  const e = BY.eb_junchon, r = rec(c.id, 'eb_junchon'), s = special(e, 'decay'); if (!r || !r.dec || !(c.bld || []).includes('eb_junchon') || inCons(c, 'eb_junchon')) return false;
  const cost = discCost(Math.round((BUILD_COST.eb_junchon || e.cost) * (s.redoMul || 0.5))); if (G.p.money < cost) return false; G.p.money -= cost;
  const fx = {}; for (const [k, v] of Object.entries(e.fx)) fx[k] = v - Math.round(v * (s.to || 0.5));
  const d = Math.max(3, Math.round(daysOf(e, c) / 2)); consList(c).push({ b: 'eb_junchon', done: day() + d, fx, left: d, total: d, eb: { how: 'redo' } }); return true;
}

/* ---- 준공 ---- */
function onDone(c, ent) {
  const id = ent.b, tg = ent.eb || {}, e = BY[id];
  if (tg.how === 'up') return;
  if (!e || e.status === 'exist') { if (tg.job) finishJob(tg.job); return; }
  const r = rec(c.id, id, true);
  if (tg.part) { r.parts = r.parts || {}; r.parts[tg.part] = (r.parts[tg.part] || 0) + 1; }
  if (tg.how === 'redo') { r.dec = 0; r.decayAt = (G.y || 0) + ((special(e, 'decay') || {}).years || 10); }
  const dc = special(e, 'decay'); if (dc && !r.decayAt) r.decayAt = (G.y || 0) + (dc.years || 10);
  if (tg.how === 'self') { try { G.p.fame = (G.p.fame || 0) + TUNE.selfFame; } catch (x) { } }
  if (tg.job) finishJob(tg.job);
  applyOnce(c);
}
function finishJob(jid) { const j = jobs().list.find(x => x.id === jid); if (!j || j.st === 'done') return; j.st = 'done'; j.end = day(); if (j.end > j.due) j.late = 1; }
/* 기술 뒤 ×mul, 짝 건물 — 한 번만 */
function applyOnce(c) {
  for (const id of c.bld || []) {
    const e = BY[id]; if (!e || e.status === 'exist') continue; const r = rec(c.id, id, true);
    const tb = special(e, 'techBoost'); if (tb && !r.tb && hasT(tb.tech)) { for (const [k, v] of Object.entries(e.fx || {})) c[k] = cl((c[k] || 0) + Math.round(v * (tb.mul - 1))); r.tb = 1; }
    const sy = special(e, 'synergy'); if (sy && !r.syn && (c.bld || []).includes(sy.with)) { for (const [k, v] of Object.entries(sy.fx || {})) c[k] = cl((c[k] || 0) + v); r.syn = 1; }
    const dc = special(e, 'decay'); if (dc && !r.decayAt) r.decayAt = (r.y || G.y) + (dc.years || 10);
  }
}
/* consTick 감싸기: 끝난 eb 공사 알아냄 */
function wrapCons() {
  if (WR.consTick) return true; if (typeof window.consTick !== 'function' || window.consTick.__eb) return typeof window.consTick === 'function';
  const _ct = window.consTick;
  const f = function () {
    const before = [];
    try { for (const c of cities()) for (const e of c.cons || []) if (e.eb || BY[e.b]) before.push([c, e]); } catch (x) { }
    const r = _ct.apply(this, arguments);
    try { for (const [c, e] of before) if (!(c.cons || []).includes(e)) onDone(c, e); } catch (x) { console.error('[eng_bld1211]', x); }
    return r;
  };
  Object.assign(f, _ct); f.__eb = 1; window.consTick = f; WR.consTick = 1; return true;
}

/* ---- 하루·매달 ---- */
function dayStep() {
  const J = jobs(), d = day();
  for (const j of J.list) {
    const c = G.cities[j.city], e = BY[j.what]; if (!c || !e) { if (['open', 'taken'].includes(j.st)) j.st = 'expired'; continue; }
    const part = j.part ? (e.parts || []).find(x => x.id === j.part) : null;
    if (j.st === 'open' && j.by.who === 'me' && !j.eng && d >= j.pickAt) {   // NPC 공학자가 받음(1~5일)
      const n = npcList(c, j.need)[0]; if (n) { j.eng = 'npc:eng:' + n.c.id; j.st = 'taken'; j.tk = d; }
    }
    if (j.st === 'taken' && j.eng !== 'me') { if (!jobStart(j) && d > (j.tk || d) + TUNE.noMoneyDays) { j.st = 'expired'; j.end = d; news(L('eb_job_expired', { c: c.name, b: nm(e, part) }), true); } }
    if (j.st === 'open' && d > j.due0) {   // 1211l 모집 기한
      if (j.by.who === 'me' && !TUNE.mineRepost) { j.st = 'expired'; j.end = d; j.noEng = 1; news(L('eb_job_expired', { c: c.name, b: nm(e, part) }), true); }
      else if (j.re < TUNE.repostMax && !(c.bld || []).includes(j.what) && !inCons(c, j.what, j.part) && !J.list.some(o => o !== j && o.city === j.city && o.what === j.what && (o.part || null) === (j.part || null) && ['open', 'taken', 'building'].includes(o.st))) {
        j.re++; j.t0 = d; j.due0 = d + TUNE.postDays; j.due = d + j.days * TUNE.dueMul + TUNE.dueAdd; j.fee.offer = Math.min(Math.round(j.fee.base * TUNE.offerMax), Math.round(j.fee.offer * TUNE.repostFeeMul));
        if (isEng()) news(L('eb_job_reposted', { c: c.name, b: nm(e, part) }));
      } else { j.st = 'expired'; j.end = d; if (isEng()) news(L('eb_job_gone', { c: c.name, b: nm(e, part) })); }
    }
    if (j.st === 'building' && !(c.cons || []).some(x => x.eb && x.eb.job === j.id)) {   // J10 저장 뒤 고침
      if (j.part ? true : (c.bld || []).includes(j.what)) finishJob(j.id); else { j.st = 'expired'; j.end = d; }
    }
  }
}
function tick() {
  try { if (VIEW || !G || !G.p) return; register(); const s = st(), now = day(); if (s._d == null) { s._d = now; return; } let k = 0; while (s._d < now && k++ < 800) { s._d++; dayStep(); } if (s._d > now) s._d = now; }
  catch (e) { console.error('[eng_bld1211]', e); }
}
function guardOf(c, dis) { let g = 0; for (const b of c.bld || []) { const e = BY[b]; if (!e || !e.guard || !e.guard[dis]) continue; let v = e.guard[dis]; const r = rec(c.id, b); const dc = special(e, 'decay'); if (dc && r && r.dec) v *= (dc.to || 0.5); g += v; } return Math.min(TUNE.guardCap, g); }
function afterMonthly(snap, n0) {
  const s = st(), y = G.y, m = G.m;
  // 1) 재해 피해 되돌림 — nation.js disasters() 는 닫힌 함수라 소식 줄(「!재해 — 고을」)로 알아내고 같은 식으로 되돌림
  const DIS = window.DISASTERS || [];
  const lines = (G.news || []).slice(n0).filter(t => typeof t === 'string' && t[0] === '!');
  for (const c of ownedC()) {
    const sn = snap[c.id]; if (!sn) continue;
    for (const d of DIS) {
      if (!lines.some(t => t.indexOf(d.n) >= 0 && t.indexOf(c.name) >= 0 && t.indexOf(d.n) < t.indexOf(c.name))) continue;
      const g = guardOf(c, d.id); if (!(g > 0)) continue;
      const prep = (d.guard || []).filter(hasT).length / Math.max(1, (d.guard || []).length) * 0.85;
      const lost = Math.round(sn.pop * d.loss * (1 - prep)), back = Math.round(lost * g);
      c.pop = (c.pop || 0) + back; for (const [k, v] of Object.entries(d.fx || {})) c[k] = cl((c[k] || 0) - v * (1 - prep) * g);
      const bs = (c.bld || []).filter(b => BY[b] && BY[b].guard && BY[b].guard[d.id]).map(b => nm(BY[b])).join('·');
      news(L('eb_g_news', { c: c.name, b: bs, d: d.n, p: Math.round(g * 100) }));
      (s.log || (s.log = [])).push({ y, m, c: c.id, d: d.id, g: +g.toFixed(2), back }); while (s.log.length > 20) s.log.shift();
    }
  }
  // 2) 건물별 달 일
  for (const c of cities()) {
    if (!c || !(c.bld || []).some(b => isEb(b))) continue;
    applyOnce(c);
    for (const b of c.bld) {
      const e = BY[b]; if (!e || e.status === 'exist') continue; const r = rec(c.id, b, true);
      const dc = special(e, 'decay'); if (dc && !r.dec && r.decayAt && y >= r.decayAt) { r.dec = 1; for (const [k, v] of Object.entries(e.fx || {})) c[k] = cl((c[k] || 0) - Math.round(v * (1 - (dc.to || 0.5)))); if (c.owner === 'player') news(L('eb_decay', { c: c.name }), true); }
      if (c.owner !== 'player') continue;
      const wn = special(e, 'warn'); if (wn) { const fd = DIS.find(x => x.id === wn.dis); const nx = (m % 12) + 1; const key = c.id + ':' + y + ':' + m; if (fd && fd.mon.includes(nx) && !s.warned[key]) { s.warned[key] = 1; news(L('eb_warn_flood', { c: c.name }), true); } }
      const sp = special(e, 'supply'); if (sp) { try { const P = G.p.prods || (G.p.prods = {}); P[TUNE.supplyItem] = (P[TUNE.supplyItem] || 0) + sp.perMonth; } catch (x) { } }
    }
  }
  for (const k of Object.keys(s.warned)) { const yy = +k.split(':')[1]; if (yy < y - 1) delete s.warned[k]; }
  // 3) 의뢰 보수 정산(준공한 달 끝, type:'job')
  const J = jobs();
  for (const j of J.list) {
    if (j.st === 'done' && j.fee.final == null) {
      let amt = j.fee.offer; if (j.eng === 'me' && j.late) amt = Math.round(amt * TUNE.lateCut);
      if (j.by.who === 'me') { G.p.money -= amt; led('job', 'out', amt, j.id); news(L('eb_job_paid', { f: fm(amt) })); }
      else if (j.eng === 'me') { G.p.money += amt; led('job', 'in', amt, j.id); news(L('eb_job_earn', { f: fm(amt) })); }
      j.fee.final = amt;
    }
  }
  const keep = [], gone = [];
  for (const j of J.list) ((['done', 'expired', 'withdrawn', 'refused'].includes(j.st) && (j.st !== 'done' || j.fee.final != null) && !(j.noEng && j.by.who === 'me' && j.end > day() - 60)) ? gone : keep).push(j);
  J.list = keep; J.hist = J.hist.concat(gone).slice(-TUNE.keepHist);
  // 4) NPC 사또·상인의 의뢰 — 내가 공학자일 때만
  if (isEng() && J.list.filter(j => j.by.who !== 'me' && j.st === 'open').length < TUNE.npcOpenMax && Math.random() < Math.min(0.9, TUNE.npcPerMonth * 6)) npcPost();
}
function npcPost(force) {
  const cand = cities().filter(c => c && c.owner !== 'player' && (c.size | 0) >= TUNE.minCity);
  for (let tries = 0; tries < 12 && cand.length; tries++) {
    const c = cand[rnd(0, cand.length - 1)];
    const list = EB().filter(e => !(e.parts) && !(c.bld || []).includes(e.id) && reasons(e, c, 'npc').filter(r => r !== L('eb_no_money')).length === 0);
    if (!list.length) continue;
    const e = list[rnd(0, list.length - 1)], J = jobs(), d0 = day(), days = daysOf(e, c), base = feeOf(e, c);
    const j = { id: 'jb_' + (++J.seq), by: { who: 'npc:satto:' + c.id, role: Math.random() < 0.7 ? 'satto' : 'merchant' }, eng: null, city: c.id, spot: null, kind: 'bld', what: e.id, part: null, tab: tabOf(e),
      cost: { wood: 0, stone: 0, gold: costOf(e, c) }, days, need: e.eng.lv || 1, fee: { base, offer: Math.round(base * (0.9 + Math.random() * 0.3)), final: null }, hag: 0,
      st: 'open', t0: d0, due0: d0 + TUNE.postDays, due: d0 + days * TUNE.dueMul + TUNE.dueAdd, start: null, end: null, re: 0 };
    J.list.push(j); news(L('eb_job_new', { n: 1 }) + ' — ' + c.name + ' ' + nm(e)); return j;
  }
  return null;
}
function wrapMonthly() {
  if (WR.monthly) return true; if (typeof window.monthly !== 'function' || window.monthly.__eb) return typeof window.monthly === 'function';
  const _m = window.monthly;
  const f = function () {
    let snap = null, n0 = 0;
    try { snap = {}; for (const c of ownedC()) snap[c.id] = { pop: c.pop }; n0 = (G.news || []).length; } catch (x) { }
    const r = _m.apply(this, arguments);
    try { if (!VIEW && G && G.p) { register(); tick(); afterMonthly(snap || {}, n0); WR.mRuns = (WR.mRuns || 0) + 1; } } catch (x) { console.error('[eng_bld1211]', x); }
    return r;
  };
  Object.assign(f, _m); f.__eb = 1; window.monthly = f; WR.monthly = 1; return true;
}
function wrapSci() {
  if (WR.sciVal || typeof window.sciVal !== 'function' || window.sciVal.__eb) return;
  const _sv = window.sciVal;
  const f = function (cid) {
    let v = _sv.apply(this, arguments);
    try { const c = G.cities[cid]; if (c && !VIEW) { let T = null; try { T = SCI_TOOLS; } catch (x) { } const have = (G.p.sci && G.p.sci[cid] && G.p.sci[cid].tools) || {};
      for (const b of c.bld || []) { const e = BY[b]; if (!e || e.status === 'exist') continue; for (const s of e.special || []) { if (s.k === 'sci') v += s.v || 0; if (s.k === 'sciTool' && T) { const t = T.find(x => x.k === s.tool); if (t && !(have[t.k] > 0)) v += t.sci || 0; } } } } } catch (x) { }
    return v;
  };
  Object.assign(f, _sv); f.__eb = 1; window.sciVal = f; WR.sciVal = 1;
}

/* ---- 카드 ---- */
const CSS = `.eb11{margin-top:10px;border-top:2px solid #c9a05a;padding-top:6px}.eb11 .ebtabs{display:flex;gap:4px;flex-wrap:wrap;margin:6px 0}.eb11 .ebtabs button{padding:4px 10px;font-size:13.5px;border-radius:5px}
.eb11 .ebtabs button.on{background:#7a5428;color:#fff;font-weight:700}.eb11 .ebgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(330px,100%),1fr));gap:7px;max-height:430px;overflow-y:auto;padding-right:2px}
.ebc{display:flex;gap:7px;align-items:flex-start;border:1px solid rgba(160,135,95,.45);border-radius:7px;padding:6px;background:rgba(255,250,235,.05)}.ebc.lock{opacity:.66}
.ebc img{width:46px;height:46px;object-fit:contain;flex:0 0 46px;border-radius:5px;background:rgba(0,0,0,.08)}.ebc .ebb{flex:1 1 auto;min-width:0;font-size:14px;line-height:1.4}
.ebc .ebb b{font-size:15px}.ebc small{display:block;font-size:12.5px;white-space:normal;word-break:keep-all;overflow-wrap:anywhere}.ebc .why{color:#b3261e}.ebc .ok{color:#2c5e3b}.ebc .ebact{display:flex;flex-direction:column;gap:4px;flex:0 0 auto;align-items:flex-end}
.ebtmp{display:inline-block;font-size:10px;border:1px solid #c9a05a;color:#8a6c3c;border-radius:4px;padding:0 4px;margin-left:4px;vertical-align:1px}.ebc details summary{cursor:pointer;font-size:12.5px;color:#8a7a60}
.ebpart{display:flex;justify-content:space-between;align-items:center;gap:6px;border-top:1px dashed rgba(160,135,95,.4);margin-top:3px;padding-top:3px}.ebjob{border:1px dashed rgba(160,135,95,.6);border-radius:6px;padding:5px;margin:4px 0;font-size:14px;display:flex;justify-content:space-between;gap:6px;align-items:center}.ebjob small{font-size:12.5px}
#win.eb-wide{left:50%!important;top:50%!important;right:auto!important;bottom:auto!important;transform:translate(-50%,-50%)!important;width:min(920px,calc(100% - 16px))!important;max-width:none!important;max-height:calc(100% - 16px)!important}`;
function css() { if (document.getElementById('eb1211css')) return; const s = document.createElement('style'); s.id = 'eb1211css'; s.textContent = CSS; document.head.appendChild(s); }
function fxTxt(fx) { return Object.entries(fx || {}).map(([k, v]) => { let n = k; try { const dv = DEV.find(d => d[0] === k); if (dv) n = dv[1]; } catch (x) { } return n + '+' + v; }).join(' '); }
function specTxt(e) {
  const out = [];
  for (const s of e.special || []) {
    let t = '';
    switch (s.k) {
      case 'techBoost': t = L('eb_s_techboost', { t: techName(s.tech), m: s.mul }); break;
      case 'synergy': t = L('eb_s_synergy', { b: BY[s.with] ? nm(BY[s.with]) : s.with, fx: fxTxt(s.fx) }); break;
      case 'decay': t = L('eb_s_decay', { y: s.years, p: Math.round((s.redoMul || .5) * 100) }); break;
      case 'warn': t = L('eb_s_warn'); break;
      case 'sciTool': { let n = s.tool; try { n = (SCI_TOOLS.find(x => x.k === s.tool) || {}).n || n; } catch (x) { } t = L('eb_s_scitool', { t: n }); break; }
      case 'sci': t = L('eb_sci', { v: s.v }); break;
      case 'upgradeTo': t = L('eb_s_upgrade', { t: techName(s.tech), b: (BUILD[s.bld] || {}).n || s.bld, p: Math.round((s.costMul || .7) * 100) }); break;
      case 'replaces': t = L('eb_s_replaces', { b: BY[s.bld] ? nm(BY[s.bld]) : s.bld, p: Math.round((s.costMul || .7) * 100) }); break;
      case 'night': t = L('eb_night', { p: s.pct }); break;
      case 'supply': t = L('eb_supply', { item: isKo() ? s.item : (({ '조총': 'Muskets' })[s.item] || s.item), n: s.perMonth }); break;
      case 'summerFood': t = L('eb_food', { p: s.pct }) + ' · ' + L('eb_s_later'); break;
      case 'siegeDef': t = L('eb_siege', { p: s.pct }) + ' · ' + L('eb_s_later'); break;
      case 'navyFire': t = L('eb_navy', { p: s.pct }) + ' · ' + L('eb_s_later'); break;
      case 'armyMove': case 'travel': t = L('eb_move', { d: Math.abs(s.days) }) + ' · ' + L('eb_s_later'); break;
      case 'railRiver': t = L('eb_s_railriver', { d: Math.abs(s.days) }) + ' · ' + L('eb_s_later'); break;
      case 'newsFast': t = L('eb_newsfast', { d: s.days }) + ' · ' + L('eb_s_later'); break;
      case 'warWarn': t = L('eb_s_warwarn', { m: s.months }) + ' · ' + L('eb_s_later'); break;
      case 'unitCost': t = L('eb_s_unitcost', { u: s.unit === 'gun' ? (isKo() ? '조총병' : 'Musketeer') : s.unit, p: s.pct }) + ' · ' + L('eb_s_later'); break;
      case 'unitPow': t = L('eb_s_unitpow', { u: s.unit === 'gun' ? (isKo() ? '조총병' : 'Musketeer') : s.unit, p: s.pct }) + ' · ' + L('eb_s_later'); break;
      case 'jounLeak': t = L('eb_s_joun', { p: Math.round(s.delta * 100) }) + ' · ' + L('eb_s_later'); break;
      case 'actPay': t = L('eb_s_actpay', { p: s.pct }) + ' · ' + L('eb_s_later'); break;
      case 'bridgeKind': t = L('eb_s_bridge', { k: s.kind === 'pontoon' ? (isKo() ? '배다리' : 'pontoon') : s.kind === 'iron' ? (isKo() ? '철교' : 'iron') : s.kind }); break;
      default: t = s.k;
    }
    out.push(t);
  }
  return out;
}
function guardTxt(e) { return Object.entries(e.guard || {}).map(([k, v]) => L('eb_g_' + k, { p: Math.round(v * 100) })).join(' · '); }
function engLine(e, c, part) {
  const lv = (part && part.lv) || e.eng.lv || 1, mach = (part && part.mach) || e.eng.mach || [];
  let s = esc(L('eb_need_lv', { lv: lvName(lv) }));
  for (const m of mach) { const [ok, t] = machOk(c, m); s += ' · ' + `<span class="${ok ? 'ok' : 'why'}">${esc(L('eb_need_mach', { m: t }))}</span>`; }
  return s;
}
function modeOf(e, c) {
  if (VIEW) return 'demo';
  if (e.id === 'bridge:stone') return 'info3d';
  if (e.status === 'exist') return 'open';
  if (c.owner !== 'player') return 'none';
  return isEng() ? 'self' : 'req';
}
function icon(e) { let spr = (e.s2 && e.s2.spr) || 'workshop'; const OK = window.EB1211_SPR_OK; if (OK && !OK[spr]) spr = 'workshop'; /* 체험판: 들어 있는 그림만(demo_append.py 가 목록을 넣음) */ const ic = (e.s2 && e.s2.iconReady && e.s2.icon) || ''; /* 새 그림(img/eb/*.webp)이 들어와 s2.iconReady=true 가 될 때까지는 있는 그림(spr)만: 없는 파일 요청(콘솔 404) 막음 */ return `<img alt="" src="${esc(ic || 'img/' + spr + '.webp')}" onerror="this.onerror=null;this.src='img/${esc(spr)}.webp'">`; }
function card(e, c) {
  const md = modeOf(e, c), part0 = null;
  const cost = e.id === 'bridge:stone' ? Math.round(e.cost * SCALE) : costOf(e, c, part0), days = daysOf(e, c, part0);
  const why = (md === 'self' || md === 'req') && !e.parts ? reasons(e, c, md) : (md === 'demo' ? [] : []);
  const built = (c.bld || []).includes(e.id), cons = (c.cons || []).find(x => x.b === e.id), job = jobs().list.find(j => j.city === c.id && j.what === e.id && !j.part && ['open', 'taken', 'building'].includes(j.st));
  const tmp = '';   /* master 검수(12/11): 임시 그림 여부는 데이터(s2.temp)에만 — 게이머 화면에 「임시」 글 없음 */
  const lines = [];
  lines.push(`<small>${esc(L('eb_cost', { c: fm(cost), d: days }))}</small>`);
  const fx = fxTxt(e.fx); if (fx) lines.push(`<small>${esc(L('eb_fx'))}: ${esc(fx)}</small>`);
  const gd = guardTxt(e); if (gd) lines.push(`<small>${esc(gd)}</small>`);
  if (e.daily) lines.push(`<small>${esc(L('eb_daily', { v: fm(e.daily[0] * SCALE + (c.size || 1) * e.daily[1] * SCALE) }))}</small>`);
  for (const t of specTxt(e)) lines.push(`<small>· ${esc(t)}</small>`);
  if (e.status !== 'exist') lines.push(`<small>${engLine(e, c, null)}</small>`);
  if (e.eng.limit === 'nation1') lines.push(`<small>${esc(L('eb_limit_nation'))}</small>`); else if (e.eng.limit === 'city1') lines.push(`<small>${esc(L('eb_limit_city'))}</small>`);
  if (e.where && !['any', 'road'].includes(e.where)) lines.push(`<small>${esc(L('eb_place'))}: ${esc(whereTxt(e.where))}</small>`);
  let act = '';
  if (md === 'demo') act = `<small class="why">${esc(L('eb_demo'))}</small>`;
  else if (md === 'info3d') act = `<small>${esc(L('eb_3d_only'))}</small>`;
  else if (md === 'none') act = '';
  else if (built && !e.parts) {
    act = `<small class="ok">${esc(L('eb_built'))}</small>`;
    const u = special(e, 'upgradeTo'); if (u && hasT(u.tech) && BUILD[u.bld] && !(c.bld || []).includes(u.bld) && !inCons(c, u.bld)) act += `<button data-eb-act="up" data-eb-id="${e.id}">${esc(L('eb_upgrade_btn'))}</button>`;
    const r = rec(c.id, e.id); if (special(e, 'decay') && r && r.dec && !inCons(c, e.id)) act += `<button data-eb-act="redo" data-eb-id="${e.id}">${esc(L('eb_redo'))}</button>`;
  }
  else if (cons && !e.parts) act = `<small>${esc(L('eb_building', { d: Math.max(0, cons.done - day()) }))}</small>`;
  else if (job) act = `<small>${esc(job.st === 'open' ? L('eb_job_open', { d: Math.max(0, job.due0 - day()) }) : L('eb_job_taken', { e: job.eng === 'me' ? (isKo() ? '나' : 'You') : L('eb_npc_eng', { c: (G.cities[String(job.eng).split(':')[2]] || {}).name || '' }) }))}</small>` + (job.st === 'open' ? `<button data-eb-act="wd" data-eb-id="${job.id}">${esc(L('eb_job_withdraw'))}</button>` : '');
  else if (md === 'open') act = `<small>${esc(L('eb_open_note'))}</small>` + (!isEng() && BUILD[e.id] && !reasons(e, c, 'req').length ? `<button data-eb-act="req" data-eb-id="${e.id}">${esc(L('eb_request'))}</button>` : '');
  else if (!e.parts) act = md === 'self' ? `<button data-eb-act="self" data-eb-id="${e.id}"${why.length ? ' disabled' : ''} style="background:#2c5e3b;color:#fff;font-weight:700">${esc(L('eb_self'))}</button>`
    : `<button data-eb-act="req" data-eb-id="${e.id}"${why.length ? ' disabled' : ''} style="background:#7a5428;color:#fff;font-weight:700">${esc(L('eb_request'))}</button>` + `<small>${esc(L('eb_job_fee', { f: fm(feeOf(e, c)) }))}</small>`;
  // 성벽 부속: 부속마다 줄
  let parts = '';
  if (e.parts && md !== 'demo' && md !== 'none') {
    for (const p of e.parts) {
      const n = partsN(c, p.id), how = md === 'self' ? 'self' : 'req', w = reasons(e, c, how, p), pc = (c.cons || []).find(x => x.b === e.id && x.eb && x.eb.part === p.id), pj = jobs().list.find(j => j.city === c.id && j.what === e.id && j.part === p.id && ['open', 'taken', 'building'].includes(j.st));
      parts += `<div class="ebpart"><small><b>${esc(nm(e, p))}</b> ${n}/${p.max} · ${fm(costOf(e, c, p))} · ${daysOf(e, c, p)}${isKo() ? '일' : ' d'} · ${esc(fxTxt(p.fx))}<br>${engLine(e, c, p)}${w.length && !pc && !pj ? `<br><span class="why">${esc(w.join(' · '))}</span>` : ''}</small>`
        + (pc ? `<small>${esc(L('eb_building', { d: Math.max(0, pc.done - day()) }))}</small>` : pj ? `<small>${esc(L('eb_pin_job'))}</small>` : `<button data-eb-act="${how}" data-eb-id="${e.id}" data-eb-part="${p.id}"${w.length ? ' disabled' : ''}>${esc(L('eb_part_add', { p: nm(e, p), n, max: p.max }))}</button>`) + '</div>';
    }
  } else if (e.parts && md === 'demo') parts = `<small>${e.parts.map(p => esc(nm(e, p)) + ' ' + p.max).join(' · ')}</small>`;
  const hist = e.hist && e.hist.y ? `<details><summary>ⓘ ${esc(L('eb_hist'))}</summary><small>${esc(histTxt(e))}${(e.hist.src || []).length ? '' : ' · ' + esc(L('eb_hist_none'))}</small>${(e.hist.src || []).map(u => `<small><a href="${esc(u)}" target="_blank" rel="noopener">${esc(u.replace(/^https?:\/\//, '').slice(0, 42))}</a></small>`).join('')}</details>` : '';
  const lock = why.length && !built && !cons && !job && md !== 'open';
  return `<div class="ebc${lock || md === 'demo' ? ' lock' : ''}" data-eb-card="${esc(e.id)}">${icon(e)}<div class="ebb"><b>${esc(nm(e))}</b>${tmp}<small>${esc(desc(e))}</small>${lines.join('')}${why.length && !built && !cons && !job ? `<small class="why">${esc(why.join(' · '))}</small>` : ''}${parts}${hist}</div><div class="ebact">${act}</div></div>`;
}
let curTab = 'water', showJobs = false;
function panelHtml(c) {
  const list = D.list.filter(e => vis(e) && tabOf(e) === curTab);
  const tabs = TABS.map(t => `<button data-eb-tab="${t}" class="${t === curTab ? 'on' : ''}">${esc(L('eb_tab_' + t))} ${D.list.filter(e => vis(e) && tabOf(e) === t).length}</button>`).join('');
  const who = VIEW ? L('eb_demo') : isEng() ? L('eb_my_lv', { lv: lvName(myLv()) }) + (c.owner === 'player' ? ' · ' + L('eb_self') + ' · ' + L('eb_eng_bonus') : '') : L('eb_not_eng');
  const J = VIEW ? [] : jobs().list; const nNew = J.filter(j => j.by.who !== 'me' && j.st === 'open').length;
  const jbtn = VIEW ? '' : `<button data-eb-act="jobs" style="margin-left:auto">${esc(L('eb_job_list'))}${nNew && isEng() ? ' · ' + esc(L('eb_job_new', { n: nNew })) : ''}</button>`;
  return `<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><b>${esc(L('eb_title'))}</b><small>${esc(who)}</small>${jbtn}</div>
   <div class="ebtabs">${tabs}</div>${showJobs && !VIEW ? jobsHtml() : ''}<div class="ebgrid">${list.map(e => card(e, c)).join('') || `<small>${esc(L('eb_none_tab'))}</small>`}</div>`;
}
function jobsHtml() {
  const J = jobs(), rows = [];
  const mine = J.list.filter(j => j.by.who === 'me').concat(J.hist.filter(j => j.by.who === 'me' && j.noEng).slice(-3));
  const npc = isEng() ? J.list.filter(j => j.by.who !== 'me' && (j.st === 'open' || j.eng === 'me')) : [];
  const nmJ = j => { const e = BY[j.what]; const p = j.part && e ? (e.parts || []).find(x => x.id === j.part) : null; return e ? nm(e, p) : j.what; };
  for (const j of npc) {
    const c = G.cities[j.city] || {}, e = BY[j.what]; const p = j.part && e ? (e.parts || []).find(x => x.id === j.part) : null;
    const w = j.st === 'open' && e ? reasons(e, c, 'take', p).filter(r => r !== L('eb_pin_job') && r !== L('eb_built')) : [];
    const btn = j.st === 'open' ? `<button data-eb-act="take" data-eb-id="${j.id}"${w.length ? ' disabled' : ''}>${esc(L('eb_job_take'))}</button>` : j.st === 'taken' ? `<button data-eb-act="estart" data-eb-id="${j.id}"${G.p.city !== j.city ? ' disabled' : ''}>${esc(L('eb_job_start'))}</button>` : `<small>${esc(j.st === 'building' ? L('eb_building', { d: '…' }) : j.st)}</small>`;
    rows.push(`<div class="ebjob"><div><b>${esc(L('eb_job_by', { c: c.name || j.city }))}</b> · ${esc(nmJ(j))}<br><small>${esc(L('eb_job_fee', { f: fm(j.fee.offer) }))} · ${esc(L('eb_need_lv', { lv: lvName(j.need) }))} · ${esc(L('eb_job_open', { d: Math.max(0, j.due0 - day()) }))}${w.length ? ' · <span class="why">' + esc(w.join(' · ')) + '</span>' : ''}${j.st === 'taken' && G.p.city !== j.city ? ' · ' + esc(L('eb_job_here')) : ''}</small></div>${btn}</div>`);
  }
  for (const j of mine) {
    const c = G.cities[j.city] || {};
    const stt = j.st === 'open' ? L('eb_job_open', { d: Math.max(0, j.due0 - day()) }) : j.st === 'taken' || j.st === 'building' ? L('eb_job_taken', { e: L('eb_npc_eng', { c: (G.cities[String(j.eng).split(':')[2]] || {}).name || '' }) }) : j.noEng ? L('eb_job_none') : j.st;
    const btn = j.st === 'open' ? `<button data-eb-act="wd" data-eb-id="${j.id}">${esc(L('eb_job_withdraw'))}</button>` : j.noEng ? `<button data-eb-act="again" data-eb-id="${j.id}">${esc(L('eb_job_again'))}</button>` : '';
    rows.push(`<div class="ebjob"><div>${btn}</div><div style="flex:1"><b>${esc(L('eb_job_mine'))}</b> · ${esc(c.name || '')} ${esc(nmJ(j))}<br><small>${esc(stt)} · ${esc(L('eb_job_fee', { f: fm(j.fee.offer) }))}</small></div></div>`);
  }
  return `<div class="ebjobs" style="margin:4px 0 8px"><b>${esc(L('eb_job_list'))}</b>${rows.join('') || `<small> ${esc(L('eb_job_empty'))}</small>`}</div>`;
}
async function confirmReq(c, e, part) {
  const t = L('eb_confirm_req', { b: nm(e, part), c: fm(costOf(e, c, part)), f: fm(feeOf(e, c, part)) });
  try { if (typeof ask === 'function') { const k = await ask(t, [L('eb_no'), L('eb_yes')]); return k === 1; } } catch (x) { }
  try { return window.confirm(t); } catch (x) { return true; }
}
function bindPanel(box, c) {
  box.querySelectorAll('[data-eb-tab]').forEach(b => b.onclick = () => { curTab = b.dataset.ebTab; draw(box, c); });
  box.querySelectorAll('[data-eb-act]').forEach(b => b.onclick = async () => {
    const a = b.dataset.ebAct, id = b.dataset.ebId, pid = b.dataset.ebPart || null; let ok = false;
    try {
      if (a === 'jobs') { showJobs = !showJobs; ok = true; }
      else if (a === 'self') ok = selfBuild(c, id, pid);
      else if (a === 'req') { const e = BY[id]; const part = pid ? e.parts.find(x => x.id === pid) : null; if (await confirmReq(c, e, part)) ok = !!post(c, id, pid); }
      else if (a === 'wd') ok = withdraw(id);
      else if (a === 'again') { const j = jobs().hist.concat(jobs().list).find(x => x.id === id); if (j) { const cc = G.cities[j.city]; const e = BY[j.what]; const part = j.part ? e.parts.find(x => x.id === j.part) : null; if (cc && await confirmReq(cc, e, part)) { ok = !!post(cc, j.what, j.part); if (ok) j.noEng = 0; } } }
      else if (a === 'take') ok = take(id);
      else if (a === 'estart') ok = engStart(id);
      else if (a === 'up') ok = upgrade(c, id);
      else if (a === 'redo') ok = redo(c);
    } catch (x) { console.error('[eng_bld1211]', x); }
    if (ok) { try { refresh(); } catch (x) { } }
    draw(box, c);
  });
}
function draw(box, c) { box.innerHTML = panelHtml(c); bindPanel(box, c); }
function inject(win) {
  try {
    const any = win.querySelector('button[data-do-build]'); const h4b = [...win.querySelectorAll('h4')].find(h => /🏗️/.test(h.textContent)); if (!any && !h4b) return;
    if (win.querySelector('.eb11')) return;
    const c = G.cities[G.p.city]; if (!c) return;
    // 기존 목록에서 eb_* 빼기(공학 건축 칸에서만 짓는다)
    win.querySelectorAll('button[data-do-build]').forEach(b => { if (isEb(b.dataset.doBuild)) { const tr = b.closest('tr'); tr && tr.remove(); } });
    const names = new Set(EB().map(e => nm(e)));
    win.querySelectorAll('details tr').forEach(tr => { const t = tr.cells[0] && tr.cells[0].textContent.trim(); if (names.has(t)) tr.remove(); });
    win.querySelectorAll('button[data-del],button[data-inv]').forEach(x => { /* 보유 건물 관리는 그대로 */ });
    css();
    const host = any ? any.closest('div[style*="min-width:260px"]') : h4b.parentElement; const lay = host && host.parentElement;
    try { win.classList.add('eb-wide'); } catch (x) { }   // 글자 키운 만큼 창 넓혀 정중앙
    const box = document.createElement('div'); box.className = 'eb11';
    if (lay && lay.parentElement) lay.insertAdjacentElement('afterend', box); else (win.querySelector('.win-body') || win).appendChild(box);
    draw(box, c);
  } catch (e) { console.error('[eng_bld1211]', e); }
}
function wrapWin() {
  if (WR.openWin) return true; if (typeof window.openWin !== 'function' || window.openWin.__eb) return typeof window.openWin === 'function';
  const OW = window.openWin;
  const f = function (title, html, bind) { try { const w0 = document.getElementById('win'); if (w0) w0.classList.remove('eb-wide'); } catch (x) { } return OW.call(this, title, html, function (w) { const r = bind ? bind.apply(this, arguments) : undefined; try { if (w && w.querySelector) inject(w); } catch (e) { } return r; }); };
  Object.assign(f, OW); f.__eb = 1; window.openWin = f; WR.openWin = 1; return true;
}
function cardWin(e, c) {   // 지도 핀을 누르면
  css(); const html = `<div class="eb11" style="border:0">${card(e, c)}</div><div style="display:flex;justify-content:flex-start;margin-top:8px"><button id="eb-close">${esc(L('eb_close'))}</button></div>`;
  try { window.openWin(c.name + ' · ' + nm(e), html, w => { const b = w.querySelector('#eb-close'); if (b) b.onclick = () => { try { closeWin(); } catch (x) { w.hidden = true; } }; const box = w.querySelector('.eb11'); if (box) box.querySelectorAll('[data-eb-act]').forEach(x => x.remove()); }); } catch (x) { console.error(x); }
}

/* ---- 2D 큰 지도 핀 ---- */
/* 핀 그림: 새 핀 그림(s2.pin, 그림봇)이 들어와 s2.pinReady=true 가 될 때까지는 그 건물의 기존 건물 그림(s2.spr)을 작게 — 없는 파일은 부르지 않음 */
const PINIMG = {};
function pinImg(e) {
  const spr = (e.s2 && e.s2.spr) || 'workshop', src = (e.s2 && e.s2.pinReady && e.s2.pin) || ('img/' + spr + '.webp');
  if (!e.s2 || !e.s2.pinReady) { try { const im = window.IMG && IMG[spr]; if (im && im.complete && im.naturalWidth) return im; } catch (x) { } }
  let o = PINIMG[src]; if (!o) { o = PINIMG[src] = new Image(); o.onerror = () => { o.bad = 1; }; o.src = src; }
  return o.complete && o.naturalWidth && !o.bad ? o : null;
}
function pins() {
  const out = []; if (VIEW) return out;
  const add = (c, e, kind) => { const k = c.id + ':' + e.id; if (out.some(o => o.k === k)) return; out.push({ k, c, e, kind, lon: c.lon + TUNE.pinMax, lat: c.lat }); };   /* 고을 그림 바로 오른쪽 한 줄(강·산은 글자 표지로) — 옆 고을로 넘어가 보이지 않게 */
  for (const c of cities()) { if (!c) continue; for (const b of c.bld || []) { const e = BY[b]; if (e && e.s2 && e.s2.mapPin && e.status !== 'exist') add(c, e, 'done'); } for (const x of c.cons || []) { const e = BY[x.b]; if (e && e.s2 && e.s2.mapPin && e.status !== 'exist') add(c, e, 'cons'); } }
  try { for (const j of jobs().list) { const e = BY[j.what], c = G.cities[j.city]; if (e && c && e.s2 && e.s2.mapPin && ['open', 'taken'].includes(j.st) && (j.by.who === 'me' || isEng())) add(c, e, 'job'); } } catch (x) { }
  /* 같은 자리(0.05° 안)에 핀이 여럿이면 세로로 늘어세움 — 이름표가 겹치지 않게(이름표는 핀 오른쪽) */
  const grp = []; for (const o of out) { const g = grp.find(q => Math.abs(q.lon - o.lon) < 0.05 && Math.abs(q.lat - o.lat) < 0.05); if (g) g.m.push(o); else grp.push({ lon: o.lon, lat: o.lat, m: [o] }); }
  for (const g of grp) g.m.forEach((o, i) => { o.lat = g.lat + ((g.m.length - 1) / 2 - i) * TUNE.pinGap; });
  return out;
}
function wrapMap() {
  if (WR.drawMap) return true; if (typeof window.drawMap !== 'function' || window.drawMap.__eb) return typeof window.drawMap === 'function';
  const _dm = window.drawMap;
  const f = function (cv) {
    const r = _dm.apply(this, arguments);
    try {
      if (VIEW || !G || !G.p || typeof CAM === 'undefined' || typeof wx !== 'function') return r;
      const P = pins(); if (!P.length) return r;
      const g = cv.getContext('2d'), Wd = cv.width, H = cv.height, dpr = cv._dpr || 1, z = CAM.z * dpr;
      g.save(); g.setTransform(z, 0, 0, z, Wd / 2 - CAM.x * z, H / 2 - CAM.y * z);
      const k = 1 / CAM.z, rr = 9 * k; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (const p of P) {
        const px = wx(p.lon), py = wy(p.lat) - (typeof elevAt === 'function' && typeof MAP !== 'undefined' ? elevAt(p.lon, p.lat) * MAP.EH : 0);
        g.globalAlpha = p.kind === 'done' ? 1 : 0.6;
        const im = pinImg(p.e); if (im) { const s2 = rr * 2.6, a = im.naturalWidth / im.naturalHeight, w = a >= 1 ? s2 : s2 * a, h = a >= 1 ? s2 / a : s2; g.drawImage(im, px - w / 2, py - h / 2, w, h); }
        g.font = '700 ' + (10 * k) + 'px "Gowun Batang",serif'; g.fillStyle = '#fff2d0'; g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 3 * k;
        const lb = nm(p.e).replace(/\s*[(（][^)）]*[)）]/g, '') + (p.kind === 'job' ? ' · ' + L('eb_pin_job') : ''); g.textAlign = 'left'; g.strokeText(lb, px + rr * 1.4 + 4 * k, py); g.fillText(lb, px + rr * 1.4 + 4 * k, py); g.textAlign = 'center';
        g.globalAlpha = 1;
      }
      g.restore();
    } catch (e) { if (!window.__eb1211maperr) { window.__eb1211maperr = 1; console.error('[eng_bld1211 map]', e); } }
    return r;
  };
  Object.assign(f, _dm); f.__eb = 1; window.drawMap = f; WR.drawMap = 1; return true;
}
function mapHit(cv, sx, sy) {
  try { const [x0, y0] = screenToWorld(cv, sx, sy), rr = 14 / CAM.z; let best = null, bd = rr; for (const p of pins()) { const px = wx(p.lon), py = wy(p.lat) - (typeof elevAt === 'function' ? elevAt(p.lon, p.lat) * MAP.EH : 0); const d = Math.hypot(px - x0, py - y0); if (d < bd) { bd = d; best = p; } } return best; } catch (e) { return null; }
}
function bindMap() {
  const cv = document.getElementById('view'); if (!cv || cv.__eb1211) return !!cv; cv.__eb1211 = 1; let dn = null;
  cv.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY]; }, true);
  cv.addEventListener('pointerup', e => { try { if (VIEW || !G || !G.p || (typeof UI !== 'undefined' && (UI.mode !== 'map' || UI.busy)) || !dn) return; if (Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 6) return; const r = cv.getBoundingClientRect(), p = mapHit(cv, e.clientX - r.left, e.clientY - r.top); if (!p) return; e.stopPropagation(); cardWin(p.e, p.c); } catch (x) { } }, true);
  return true;
}

/* ---- 하루 흐름 걸기 ---- */
function wrapDays() {
  if (window.__eb1211days) return; window.__eb1211days = 1;
  if (typeof window.passDays === 'function') { const _pd = window.passDays; window.passDays = async function () { const r = await _pd.apply(this, arguments); tick(); return r; }; Object.assign(window.passDays, _pd); }
  if (typeof window.dailyTick === 'function') { const _dt = window.dailyTick; window.dailyTick = function () { const r = _dt.apply(this, arguments); tick(); return r; }; Object.assign(window.dailyTick, _dt); }
}
let hooked = false;
function tryAll() {
  const a = register(); if (!a) return false;
  if (VIEW) { hooked = wrapWin(); return hooked; }   // 체험판 보기만: 건설창 카드만(달·재해·지도 걸지 않음)
  wrapDaily(); wrapSci();
  const b = wrapWin(), m = wrapMonthly(), k = wrapCons(), d = wrapMap(); wrapDays(); bindMap();
  hooked = a && b && m && k && d; return hooked;
}
if (!tryAll()) { document.addEventListener('DOMContentLoaded', tryAll); let n = 0; const iv = setInterval(() => { if (tryAll() || ++n > 150) clearInterval(iv); }, 100); }

window.EngBld1211 = { D, TUNE, BY, L, st, jobs, reasons, costOf, daysOf, feeOf, selfBuild, post, withdraw, take, engStart, upgrade, redo, tick, dayStep, afterMonthly, npcPost, guardOf, myLv, lvName, isEng, whereOk, nearRiver, machOk, pins, cardWin, register, tryAll, card, panelHtml, get SCALE() { return SCALE; }, get VIEW() { return VIEW; }, get WR() { return Object.assign({}, WR, { hooked }); }, version: 'eb1211a' };
})();
