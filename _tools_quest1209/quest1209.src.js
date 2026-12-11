/* ==== quest1209.js (12/09 설계15, 사용자 지시): 시대별 퀘스트 + 게임 화면 왼쪽 아래 작은 띠
   - 시대(G.era)마다 고증에 맞춘 퀘스트 줄기 6~8개. 차례대로 2개씩 띠에 보인다(아이콘 + 한 줄 목표 + 진행 n/m, 기한 있으면 남은 날).
   - 진행은 몇 초마다 G 상태를 보고 잰다(돈 벌기·명성·기술·가신·만난 사람·일거리·전투·건물·고을 가기·민심). 다른 파일은 고치지 않는다.
   - 다 하면 보상(냥·명성·약·연구 진척), 기한을 넘기면 명성 조금 깎고 다음 퀘스트로. 시대 줄기를 다 마치면 시대 업적(Achv1207.register, 18언어).
   - 조선국왕전(allstar)은 새 퀘스트를 만들지 않고 kingquest1201.js 의 운명 과제(KQ1201)를 띠에 보여 준다. 제목은 여기 18언어 표로 덮는다(kingquest1201.js 는 안 고침).
   - 글은 _tools_quest1209/i18n.json → build.py 가 이 파일에 넣는다. 원본은 _tools_quest1209/quest1209.src.js
   - 자리: #center 왼쪽 아래. 건설 잠김 띠(#tb-lock-b/#tb-lock-d)·지식 칩이 왼쪽 아래에 있으면 그 위로 올린다(설계8c 와 맞춤). 새 화면 없음. */
(function () {
'use strict';
if (window.__QUEST1209) return; window.__QUEST1209 = true;
const T = /*I18N*/null;
const LANGS = ['ko','en','ja','zh-CN','zh-TW','es','pt','de','fr','ru','vi','id','tr','pl','it','uk','th','ar'];
const POLL_MS = 3000;
const PEN_FAME = 10;
/* 퀘스트 줄기: [id, 종류, 목표값, 기한(연,월) 또는 null, 보상{m:냥,f:명성,x:'med'|'rs'}]
   종류: visit(고을 id, 그 고을에 있기) · met(새로 만난 사람) · ret(가신 수 더) · tech(새 기술 수) · techId(그 기술) · solved(일거리 풀기)
         battles(싸움 이김) · earn(번 돈 합) · money(가진 돈) · fame(명성 더) · build(건물·가게 더) · mind(지금 고을 민심) */
const CH = {
  early: [['e1','visit','hanyang',null,{m:200,f:10}], ['e2','met',2,null,{m:300,f:15}], ['e3','tech',1,null,{m:300,f:20,x:'rs'}], ['e4','solved',3,null,{m:500,f:20}],
          ['e5','battles',2,null,{m:600,f:25,x:'med'}], ['e6','ret',2,null,{m:500,f:20}], ['e7','fame',200,[1446,9],{m:1500,f:50,x:'rs'}]],
  mid:   [['m1','earn',2000,[1592,3],{m:500,f:20,x:'med'}], ['m2','ret',2,null,{m:500,f:25}], ['m3','battles',3,null,{m:800,f:30}], ['m4','visit','jinju',[1592,10],{m:500,f:30}],
          ['m5','tech',1,null,{m:400,f:20,x:'rs'}], ['m6','solved',3,null,{m:600,f:25,x:'med'}], ['m7','met',3,null,{m:500,f:20}], ['m8','visit','hanyang',[1593,4],{m:1200,f:50}]],
  famine:[['f1','earn',1500,[1671,6],{m:400,f:25}], ['f2','solved',3,null,{m:500,f:30,x:'med'}], ['f3','build',1,null,{m:600,f:20}], ['f4','techId','potato',null,{m:600,f:30,x:'rs'}],
          ['f5','met',2,null,{m:400,f:15,x:'med'}], ['f6','mind',60,null,{m:500,f:30}], ['f7','money',5000,null,{m:1000,f:40}]],
  late:  [['l1','visit','hanyang',null,{m:200,f:10}], ['l2','met',3,null,{m:400,f:20}], ['l3','tech',2,null,{m:500,f:25,x:'rs'}], ['l4','earn',3000,null,{m:600,f:20}],
          ['l5','ret',3,null,{m:600,f:25}], ['l6','visit','suwon',[1796,9],{m:1200,f:40}], ['l7','fame',300,null,{m:1500,f:50,x:'rs'}]],
  end:   [['n1','solved',3,null,{m:500,f:25}], ['n2','tech',2,null,{m:500,f:25,x:'rs'}], ['n3','met',3,null,{m:400,f:20}], ['n4','build',1,null,{m:800,f:20}],
          ['n5','earn',5000,[1897,11],{m:1000,f:40}], ['n6','battles',3,null,{m:1000,f:35,x:'med'}], ['n7','techId','railroad',null,{m:2000,f:60}]],
  colonial:[['c1','met',3,null,{m:400,f:20}], ['c2','earn',3000,null,{m:600,f:25}], ['c3','visit','hanyang',[1919,3],{m:800,f:40}], ['c4','ret',3,null,{m:600,f:25}],
          ['c5','battles',3,null,{m:1000,f:35,x:'med'}], ['c6','build',1,null,{m:800,f:25}], ['c7','fame',300,null,{m:1500,f:50,x:'rs'}]],
  rift:  [['r1','met',3,null,{m:400,f:20}], ['r2','ret',3,null,{m:600,f:25}], ['r3','battles',3,null,{m:1000,f:35,x:'med'}], ['r4','solved',3,null,{m:600,f:25}],
          ['r5','tech',2,null,{m:600,f:30,x:'rs'}], ['r6','fame',400,null,{m:2000,f:60}]],
};
const ACH_API = { early:'ACH_Q_ERA_EARLY', mid:'ACH_Q_ERA_MID', famine:'ACH_Q_ERA_FAMINE', late:'ACH_Q_ERA_LATE', end:'ACH_Q_ERA_END', colonial:'ACH_Q_ERA_COLONIAL', rift:'ACH_Q_ERA_RIFT', allstar:'ACH_Q_ERA_ALLSTAR' };
/* ---- 글 ---- */
const lang = () => { try { const l = window.LANG || 'ko'; return LANGS.includes(l) ? l : 'en'; } catch (e) { return 'ko'; } };
const pick = o => (o && (o[lang()] || o.en || o.ko)) || '';
const U = (k, n) => String(pick(T.ui[k]) || k).replace('{n}', n == null ? '' : n);
const QT = id => (pick(T.q[id]) || [id, ''])[0];
const QD = id => (pick(T.q[id]) || ['', ''])[1];
const KT = q => pick(T.kq[q.id]) || q.t;
const nf = n => { try { return Math.round(n).toLocaleString(); } catch (e) { return String(Math.round(n)); } };
const cityN = id => { try { return (G.cities[id] && G.cities[id].name) || id; } catch (e) { return id; } };
/* ---- 상태 재기 ---- */
const hasG = () => typeof G !== 'undefined' && G && G.p && G.cities;
const mi = (y, m) => y * 12 + m;
function builds() {
  const p = G.p; let n = (p.home || []).length + Object.keys(p.shops || {}).length;
  try { for (const c of Object.values(G.cities)) if (c && c.owner === 'player' && Array.isArray(c.bld)) n += c.bld.length; } catch (e) {}
  return n;
}
function measure(kind, val) {
  const p = G.p;
  switch (kind) {
    case 'met': return (G.met || []).length;
    case 'ret': return (G.ret || []).length;
    case 'tech': return (p.techs || []).length;
    case 'techId': return (p.techs || []).includes(val) ? 1 : 0;
    case 'solved': return +p.solved || 0;
    case 'battles': return +p.battles || 0;
    case 'fame': return +p.fame || 0;
    case 'money': return +p.money || 0;
    case 'build': return builds();
    case 'visit': return p.city === val ? 1 : 0;
    case 'mind': { const c = G.cities[p.city]; return c ? Math.round(c.mind == null ? 50 : +c.mind) : 0; }
  }
  return 0;
}
const DELTA = { met: 1, ret: 1, tech: 1, solved: 1, battles: 1, fame: 1, build: 1 };
/* 퀘스트 하나의 진행: [지금, 목표] */
function prog(def, st) {
  const [, kind, val] = def;
  if (kind === 'earn') return [Math.min(val, st.earn || 0), val];
  if (kind === 'visit' || kind === 'techId') return [measure(kind, val), 1];
  if (kind === 'money' || kind === 'mind') return [Math.min(val, measure(kind)), val];
  return [Math.max(0, Math.min(val, measure(kind) - (st.b || 0))), val];
}
/* ---- 저장(G.qs1209 에 함께 저장된다) ---- */
function state() {
  if (!G.qs1209 || G.qs1209.era !== G.era) G.qs1209 = { era: G.era, st: {}, done: {}, ach: false, y0: G.y, m0: G.m };
  return G.qs1209;
}
/* 체험판(DEMO.years<=2): 체험 기간 안에 깰 수 있는 퀘스트만 — 기한이 체험 끝보다 뒤인 것과 철도 기술은 뺀다 */
const IS_DEMO = () => !!(window.DEMO && +window.DEMO.years <= 2);
const DEMO_SKIP_TECH = { railroad: 1 };
function chain() {
  const L = CH[G.era]; if (!L || !IS_DEMO()) return L || null;
  const S = state(), end = mi(S.y0 || G.y, S.m0 || G.m) + 12 * (+window.DEMO.years || 2);
  return L.filter(d => !(d[3] && mi(d[3][0], d[3][1]) > end) && !(d[1] === 'techId' && DEMO_SKIP_TECH[d[2]]));
}
function activate(S, def) {
  const [id, kind] = def;
  if (S.st[id]) return S.st[id];
  const s = S.st[id] = {};
  if (DELTA[kind]) s.b = measure(kind);
  if (kind === 'earn') { s.earn = 0; s.last = +G.p.money || 0; }
  return s;
}
const daysLeft = dl => dl ? (mi(dl[0], dl[1]) - mi(G.y, G.m)) * 30 + 30 - (G.d || 1) + 1 : null;
function active() {
  const L = chain(); if (!L) return [];
  const S = state(), out = [];
  for (const d of L) { if (S.done[d[0]]) continue; out.push(d); if (out.length >= 2) break; }
  return out;
}
/* ---- 보상·벌 ---- */
function giveReward(r) {
  const p = G.p, parts = [];
  if (r.m) { p.money = (+p.money || 0) + r.m; parts.push(nf(r.m) + U('nyang')); }
  if (r.f) { p.fame = (+p.fame || 0) + r.f; parts.push(U('fame') + ' +' + r.f); }
  if (r.x === 'med') { p.meds = p.meds || {}; p.meds.ssang = (p.meds.ssang || 0) + 1; parts.push(U('med') + ' +1'); }
  if (r.x === 'rs') {
    try {
      if (typeof TECHS !== 'undefined' && typeof techCost === 'function') {
        p.research = p.research || {};
        const L = TECHS.filter(t => t && !(p.techs || []).includes(t.id));
        let t = L.filter(t => (p.research[t.id] || 0) > 0).sort((a, b) => (p.research[b.id] / techCost(b)) - (p.research[a.id] / techCost(a)))[0];
        if (!t) t = L.filter(t => (p.known || []).includes(t.id))[0];
        if (t) { const c = techCost(t); p.research[t.id] = Math.min(c - 1, (p.research[t.id] || 0) + Math.round(c * 0.25)); parts.push(U('rs') + ' +25%'); }
      }
    } catch (e) {}
  }
  return parts.join(' · ');
}
function say1(msg) { try { if (typeof toast === 'function') toast(msg, 4200); } catch (e) {} }
function sfx1(n) { try { if (typeof sfx === 'function') sfx(n); } catch (e) {} }
function refreshTop() { try { if (typeof refresh === 'function' && !(window.UI && UI.busy)) refresh(); } catch (e) {} }
/* ---- 업적 ---- */
let achReg = false;
function regAch() {
  if (achReg || !window.Achv1207 || typeof window.Achv1207.register !== 'function') return;
  const defs = Object.keys(ACH_API).map(e => ({ api: ACH_API[e], cat: 'quest', hidden: false,
    name: LANGS.map(l => (T.ach[e][l] || T.ach[e].en)[0]).join('|'), desc: LANGS.map(l => (T.ach[e][l] || T.ach[e].en)[1]).join('|') }));
  try { window.Achv1207.register(defs); achReg = true; } catch (e) {}
}
function giveAch(era) { regAch(); try { if (window.Achv1207 && ACH_API[era]) window.Achv1207.unlock(ACH_API[era]); } catch (e) {} }
/* ---- 수시 퀘스트(12/09 아이디어 15·16·18 — 실제 규칙은 politics1207.js, 여기는 띠·구출 퀘스트만) ----
   · 구출: 달마다 RS_P 확률로 가까운 고을에 산적 납치 소식 → 그 고을에 가면 산적 소굴 싸움(fight 라벨 '산적' → politics1207 구출이 그대로 돎).
     이기면 완료(보상), 지면 다시 올 때 또 싸움, RS_DAYS 일 넘기면 그 고을 민심 -RS_FAIL_MIND.
   · 수도 비움(왕): 원정 중 수도를 맡길 사람을 안 정했으면 「수도를 맡길 사람 정하기」, 누르면 고르기 창. 정하면 사라짐.
   · 제국 선포 안건이 올라와 있으면 「안건 살피기」, 처리되면 사라짐. */
const RS_P = 0.25, RS_DAYS = 60, RS_FAIL_MIND = 5, RS_REWARD = { m: 600, f: 20 }, RS_MIN_PATH = 2, RS_MAX_PATH = 20;
/* 수도를 맡길 사람: 왕이 수도를 비웠는데 아직 안 정했으면 띠에 — 누르면 politics1207 의 고르기 창 */
const dayIdx = () => (G.y * 12 + G.m) * 30 + (G.d || 1);
const poS = () => { try { return window.Politics1207 && typeof window.Politics1207.state === 'function' ? window.Politics1207.state() : null; } catch (e) { return null; } };
function evS() { const S = state(); if (!S.ev) S.ev = {}; return S.ev; }
const busyNow = () => { try { if (typeof UI !== 'undefined' && UI && UI.busy) return true; const m = document.getElementById('msg'); if (m && !m.hidden) return true; } catch (e) {} return false; };
function spawnRescue() {
  const E = evS(); if (E.rescue || Math.random() >= RS_P) return false;
  if (typeof findPath !== 'function') return false;
  const L = Object.values(G.cities).filter(c => c && c.id !== G.p.city && (c.owner === 'joseon' || c.owner === 'player')).sort(() => Math.random() - 0.5).slice(0, 12);
  for (const c of L) {
    let r = null; try { r = findPath(G.p.city, c.id); } catch (e) {}
    if (!r || r.days < RS_MIN_PATH || r.days > RS_MAX_PATH) continue;
    E.rescue = { c: c.id, pow: 35 + Math.round(Math.random() * 30) + (G.y >= 1800 ? 10 : 0), end: dayIdx() + RS_DAYS, here: false };
    say1(String(U('rsNews')).replace('{c}', cityN(c.id))); return true;
  }
  return false;
}
let rsRunning = false;
async function denFight(R) {
  rsRunning = true; R.here = true;
  try {
    if (typeof UI !== 'undefined' && UI) UI.busy = true;
    try { if (typeof say === 'function') await say(String(U('rsDen')).replace('{c}', cityN(R.c))); } catch (e) {}
    let ok = false; try { ok = typeof fight === 'function' ? !!(await fight(R.pow, '산적')) : false; } catch (e) { console.error('[quest1209]', e); }
    const E = evS();
    if (ok && E.rescue === R) {
      E.rescue = null; const rtxt = giveReward(RS_REWARD); sfx1('coin');
      say1(U('done') + ' · ' + QT('ev_rescue') + (rtxt ? '\n' + U('reward') + ' ' + rtxt : ''));
    } else if (!ok) say1(U('rsLose'));
  } finally { if (typeof UI !== 'undefined' && UI) UI.busy = false; rsRunning = false; try { refreshTop(); } catch (e) {} render(); }
}
function tickEvents() {
  const S = state(), E = evS(), mk = mi(G.y, G.m);
  if (S.evM == null) S.evM = mk;
  if (S.evM !== mk) { S.evM = mk; spawnRescue(); }
  const R = E.rescue;
  if (R) {
    if (dayIdx() > R.end) {
      E.rescue = null; const c = G.cities[R.c]; if (c) c.mind = Math.max(0, (c.mind == null ? 50 : +c.mind) - RS_FAIL_MIND);
      say1(String(U('rsFail')).replace('{c}', cityN(R.c)));
    } else if (G.p.city !== R.c) R.here = false;
    else if (!R.here && !rsRunning && !busyNow() && visible()) denFight(R);
  }
}
function evRows() {
  const out = [], E = evS(), R = E.rescue;
  if (R) out.push({ id: 'ev_rescue', ic: 'battles', t: QT('ev_rescue'), n: '0/1', left: Math.max(1, R.end - dayIdx()), tip: QD('ev_rescue').replace('{c}', cityN(R.c)) });
  const P = poS();
  if (P && G.king && (+P.away || 0) > 0 && window.Politics1207 && typeof window.Politics1207.regentDecided === 'function' && !window.Politics1207.regentDecided()) out.push({ id: 'ev_regent', ic: 'ret', t: QT('ev_regent'), n: '', left: null, tip: QD('ev_regent'), act: 'regent' });
  if (P && P.agendaPending && !P.empire) out.push({ id: 'ev_empire', ic: 'king', t: QT('ev_empire'), n: '', left: null, tip: QD('ev_empire') });
  return out;
}
/* ---- 한 번 돌기 ---- */
function tick() {
  if (!hasG()) return;
  try { tickEvents(); } catch (e) { console.error('[quest1209] ev', e); }
  if (G.era === 'allstar') { tickKQ(); return; }
  const L = chain(); if (!L) return;
  const S = state(); let changed = false;
  for (const d of active()) {
    const [id, kind, , dl, rw] = d;
    const left = daysLeft(dl);
    const st = S.st[id];
    if (!st) {
      if (dl && left <= 0) { S.done[id] = 'skip'; changed = true; continue; }   // 기한이 이미 지난 뒤 차례가 오면 벌 없이 넘김
      activate(S, d); changed = true; continue;
    }
    if (kind === 'earn') { const m = +G.p.money || 0; if (m > st.last) st.earn = (st.earn || 0) + (m - st.last); st.last = m; }
    const [a, b] = prog(d, st);
    if (a >= b) {
      S.done[id] = 'ok'; changed = true;
      const rtxt = giveReward(rw); sfx1('coin');
      say1('✦ ' + U('done') + ' · ' + QT(id) + (rtxt ? '\n' + U('reward') + ' ' + rtxt : ''));
      refreshTop();
    } else if (dl && left <= 0) {
      S.done[id] = 'fail'; changed = true;
      G.p.fame = Math.max(0, (+G.p.fame || 0) - PEN_FAME);
      say1(U('fail') + ' · ' + QT(id) + '\n' + U('penalty', PEN_FAME));
    }
  }
  if (!S.ach && L.every(d => S.done[d[0]])) {
    S.ach = true;
    if (L.every(d => S.done[d[0]] === 'ok' || S.done[d[0]] === 'skip')) giveAch(G.era);
    say1(U('allDone')); changed = true;
  }
  if (changed) render(); else renderLight();
}
/* 조선국왕전: 운명 과제(KQ1201)를 띠에 보여 준다 */
function kqList() {
  try { if (!window.KQ1201 || !G.kq) return []; return (KQ1201.list() || []).filter(q => !(G.kq.done || {})[q.id]); } catch (e) { return []; }
}
function tickKQ() {
  try {
    if (!window.KQ1201 || !G.kq) return render();
    const all = KQ1201.list() || [], dn = G.kq.done || {};
    const S = state();
    if (all.length && !S.ach && all.every(q => dn[q.id])) { S.ach = true; if (all.every(q => dn[q.id] === 'ok')) giveAch('allstar'); }
  } catch (e) {}
  renderLight();
}
/* ---- 그리기 ---- */
const SVG = {
  visit: '<path d="M7 21V4M7 4h10l-3 4 3 4H7"/>',
  met: '<circle cx="12" cy="8" r="3.5"/><path d="M5 21c0-4 3-7 7-7s7 3 7 7"/>',
  ret: '<circle cx="8.5" cy="8" r="3"/><circle cx="16" cy="9" r="2.6"/><path d="M3 20c0-3.5 2.5-6 5.5-6s5.5 2.5 5.5 6M14 14.5c3 0 6 2 6 5.5"/>',
  tech: '<path d="M6 4h9l3 3v13H6z"/><path d="M9 10h6M9 14h6M9 17h4"/>',
  techId: '<path d="M6 4h9l3 3v13H6z"/><path d="M9 10h6M9 14h6M9 17h4"/>',
  solved: '<path d="M5 13l4 4 10-10"/>',
  battles: '<path d="M5 19L17 5M14 5h3v3M19 19L7 5M7 5H4v3M8 16l-2 2M16 16l2 2"/>',
  earn: '<circle cx="12" cy="12" r="8"/><rect x="9.5" y="9.5" width="5" height="5"/>',
  money: '<circle cx="12" cy="12" r="8"/><rect x="9.5" y="9.5" width="5" height="5"/>',
  fame: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',
  build: '<path d="M2 11l10-6 10 6M4 10c2 1 14 1 16 0M6 11v9h12v-9M10 20v-5h4v5"/>',
  mind: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
  king: '<path d="M4 17l2-9 4 4 2-6 2 6 4-4 2 9z"/><path d="M4 20h16"/>',
};
const icon = k => '<svg viewBox="0 0 24 24" aria-hidden="true">' + (SVG[k] || SVG.solved) + '</svg>';
const CSS = `
#qs1209{position:absolute;left:8px;bottom:8px;z-index:4;display:flex;flex-direction:column;gap:3px;width:min(310px,calc(100% - 16px));pointer-events:none;font-family:inherit}
#qs1209[hidden]{display:none}
#qs1209 .qs-hd{display:flex;align-items:center;gap:5px;font-size:11px;letter-spacing:.08em;color:#f0dca6;text-shadow:0 1px 2px #000;padding-left:3px;pointer-events:auto}
#qs1209 .qs-hd b{font-weight:700}
#qs1209 .qs-help{width:16px;height:16px;border-radius:50%;border:1px solid #c9a24a;background:rgba(36,22,15,.85);color:#e6c76e;font-size:11px;line-height:14px;text-align:center;cursor:pointer;padding:0}
#qs1209 .qs-row{display:flex;align-items:center;gap:7px;min-height:30px;padding:3px 8px 3px 4px;border-radius:6px;cursor:pointer;pointer-events:auto;
  background:linear-gradient(90deg,rgba(243,232,204,.95),rgba(232,216,180,.93));border:1px solid #8a6d2f;box-shadow:0 2px 0 rgba(58,36,20,.55),inset 0 0 0 1px rgba(255,250,235,.5);color:#2b1a0f}
#qs1209 .qs-ic{flex:0 0 24px;height:24px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#8a5a34,#5a3820);border:1px solid #3a2414;display:flex;align-items:center;justify-content:center}
#qs1209 .qs-ic svg{width:15px;height:15px;fill:none;stroke:#f3e1b0;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
#qs1209 .qs-t{flex:1 1 auto;min-width:0;font-size:12.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#qs1209 .qs-n{flex:0 0 auto;font-size:11.5px;font-weight:700;color:#6b3a14;font-variant-numeric:tabular-nums}
#qs1209 .qs-d{flex:0 0 auto;font-size:10.5px;font-weight:700;color:#fff3d6;background:#9a3b25;border-radius:8px;padding:1px 6px}
#qs1209 .qs-d.warn{background:#c2361b}
#qs1209 .qs-row.qs-act{border-color:#b8432f;box-shadow:0 2px 0 rgba(58,36,20,.55),inset 0 0 0 1px rgba(184,67,47,.45)}
#qs1209 .qs-row.qs-act .qs-t{color:#8a2a1a}
#qs1209 .qs-pop{pointer-events:auto;max-width:100%;padding:7px 10px;font-size:12px;line-height:1.45;color:#f3e8cc;background:rgba(36,22,15,.94);border:1px solid #c9a24a;border-radius:6px}
#qs1209 .qs-pop[hidden]{display:none}
@media (max-width:520px){#qs1209{width:min(250px,calc(100% - 16px))}#qs1209 .qs-t{font-size:11.5px}}
`;
let box = null, pop = null, openId = null, lastSig = '';
function mount() {
  const center = document.getElementById('center'); if (!center) return false;
  if (!document.getElementById('qs1209-css')) { const s = document.createElement('style'); s.id = 'qs1209-css'; s.textContent = CSS; document.head.appendChild(s); }
  box = document.getElementById('qs1209');
  if (!box) { box = document.createElement('div'); box.id = 'qs1209'; box.hidden = true; center.appendChild(box); }
  box.addEventListener('click', ev => {
    const h = ev.target.closest('.qs-help'); if (h) { showPop('help', U('help')); ev.stopPropagation(); return; }
    const r = ev.target.closest('.qs-row'); if (!r) return; ev.stopPropagation();
    if (r.dataset.act === 'regent' && window.Politics1207 && typeof window.Politics1207.pickRegent === 'function' && !busyNow()) { openId = null; if (pop) pop.hidden = true; window.Politics1207.pickRegent().then(() => render()).catch(() => {}); return; }
    showPop(r.dataset.id, r.dataset.tip || '');
  });
  document.addEventListener('click', ev => { if (openId && box && !box.contains(ev.target)) { openId = null; if (pop) pop.hidden = true; } }, true);
  return true;
}
function showPop(id, txt) {
  if (!pop) return;
  if (openId === id) { openId = null; pop.hidden = true; return; }
  openId = id; pop.textContent = txt; pop.hidden = false;
}
function visible() {
  try {
    if (!hasG()) return false;
    const g = document.getElementById('game'); if (!g || g.hidden) return false;
    if (window.DEMO && window.QUEST1209_OFF) return false;
    return true;
  } catch (e) { return false; }
}
/* 왼쪽 아래에 이미 있는 것(건설 잠김 띠·지식 칩) 위로 올린다 */
function placeAbove() {
  if (!box) return;
  const center = document.getElementById('center'); if (!center) return;
  const cr = center.getBoundingClientRect(); let need = 8;
  const sel = ['#town-act-bar', '#tb-lock-b', '#tb-lock-d', '[data-qs-avoid]'];
  for (const s of sel) for (const el of document.querySelectorAll(s)) {
    if (!el || el.hidden || !el.getClientRects().length) continue;
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
    if (r.left - cr.left > 300 || r.bottom < cr.bottom - 160) continue;     // 왼쪽 아래 영역에 있는 것만
    need = Math.max(need, cr.bottom - r.top + 6);
  }
  box.style.bottom = Math.round(need) + 'px';
  /* 왼쪽 가장자리에 떠 있는 작은 단추(체험판 가문·외교 탭 등)가 띠를 덮으면 그 오른쪽으로 비킨다 */
  box.style.left = '8px';
  const br = box.getBoundingClientRect(); let left = 8;
  for (let y = br.top + 6; y < br.bottom; y += 14) {
    const el = document.elementFromPoint(br.left + 4, y);
    if (!el || box.contains(el) || el.tagName === 'CANVAS' || el === center || el.closest('#win')) continue;
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.width < 160 && r.left - cr.left < 60) left = Math.max(left, r.right - cr.left + 6);
  }
  if (left !== 8) box.style.left = Math.round(left) + 'px';
}
function rowsData() {
  let ev = []; try { ev = evRows(); } catch (e) {}
  return ev.concat(rowsMain()).slice(0, 2);
}
function rowsMain() {
  const out = [];
  if (G.era === 'allstar') {
    for (const q of kqList().slice(0, 2)) {
      let a = 0, b = 0; try { const s = KQ1201.status(q); b = s.length; a = s.filter(x => x.ok).length; } catch (e) {}
      const left = daysLeft([q.y, q.m]);
      out.push({ id: q.id, ic: 'king', t: KT(q), n: a + '/' + b, left, tip: KT(q) + ' · ' + q.y + '.' + q.m + '\n' + U('kqGoal') });
    }
    return out;
  }
  const S = state();
  for (const d of active()) {
    const st = S.st[d[0]] || {}; const [a, b] = prog(d, st);
    const n = (d[1] === 'earn' || d[1] === 'money') ? nf(a) + '/' + nf(b) : a + '/' + b;
    let tip = QD(d[0]); if (d[1] === 'visit') tip += ' · ' + cityN(d[2]);
    out.push({ id: d[0], ic: d[1], t: QT(d[0]), n, left: daysLeft(d[3]), tip });
  }
  return out;
}
function render() {
  if (!box && !mount()) return;
  if (!visible()) { box.hidden = true; return; }
  const rows = rowsData();
  if (!rows.length) { box.hidden = true; return; }
  const sig = lang() + '|' + rows.map(r => r.id + ':' + r.n + ':' + r.left + ':' + r.t).join('|');
  box.hidden = false; placeAbove();
  if (sig === lastSig) return; lastSig = sig;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  box.innerHTML = '<div class="qs-pop" hidden></div><div class="qs-hd"><b>' + esc(U('head')) + '</b><button type="button" class="qs-help" aria-label="?">?</button></div>'
    + rows.map(r => '<div class="qs-row' + (r.act ? ' qs-act' : '') + '" data-id="' + esc(r.id) + '" data-tip="' + esc(r.tip) + '"' + (r.act ? ' data-act="' + esc(r.act) + '"' : '') + '><span class="qs-ic">' + icon(r.ic) + '</span><span class="qs-t">' + esc(r.t) + '</span><span class="qs-n">' + esc(r.n) + '</span>'
      + (r.left != null && r.left > 0 ? '<span class="qs-d' + (r.left <= 30 ? ' warn' : '') + '">' + esc(U('left', r.left)) + '</span>' : '') + '</div>').join('');
  pop = box.querySelector('.qs-pop');
  if (openId) { const r = rows.find(x => x.id === openId); if (r || openId === 'help') { pop.textContent = openId === 'help' ? U('help') : r.tip; pop.hidden = false; } else openId = null; }
}
const renderLight = render;
/* ---- 시작 ---- */
function loop() { try { tick(); } catch (e) { console.error('[quest1209]', e); } }
setInterval(loop, POLL_MS);
setInterval(() => { try { if (box && !box.hidden) placeAbove(); else if (visible()) render(); } catch (e) {} }, 1000);
setTimeout(regAch, 1500);
window.Quest1209 = { tick: loop, render, ev: () => (hasG() ? evS() : null), spawnRescue: () => (hasG() ? spawnRescue() : false), chains: () => CH, active: () => (hasG() ? rowsData() : []), state: () => (hasG() ? G.qs1209 : null), T: () => T };
})();
