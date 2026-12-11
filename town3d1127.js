/* ==== town3d1127.js (설계4 11/27): 마을 화면을 3D 고을(설계2 확정 13판, town3d/)로
   - 마을(UI.mode==='town')을 그릴 때 2D 섬 대신 #view 위에 iframe(town3d/game.html)을 띄운다. 2D drawTown 은 작은 캔버스에 계속 돌려
     공사 시작(papercraft)·배치·걷는 사람 같은 곁일은 그대로 일어나게 한다.
   - 지금 도시 id·인구·지어진 건물(city.bld)·공사 중(city.bc)을 3D 로 넘긴다. 건물을 누르면 게임 openBuilding(id), 사람을 누르면 말 걸기(talkWalker + 소문 말풍선).
   - 2D 로 돌아가는 비상 스위치(어느 하나):
       localStorage.setItem('town3d','0')  → 2D (되돌리기: localStorage.removeItem('town3d'))
       주소 끝에 ?town3d=0  → 그 판만 2D
       아래 TOWN3D_ON 을 false 로 → 모두 2D
   - 3D 를 못 띄우면(WebGL 없음·파일 없음) 저절로 2D 로 돌아간다. */
(function () {
'use strict';
const TOWN3D_ON = true;
// 12/01 17:05 사용자: 웹판은 고을을 모두 2D(안드로이드 폰 게임으로 만들 때 3D 는 버벅임). itch 다운로드판은 모든 도시 3D(2GB 한도).
//   → 웹판 기본 [] = 3D 고을 없음. 다운로드판은 묶을 때 null 로 바꿈(= 모든 도시 3D). (예전 12/01 「개성만」 ['gaeseong'] 은 이것으로 바뀜)
// 시험: 주소 ?town3d=all 또는 localStorage town3d='all' 이면 웹판에서도 모든 도시 3D.
const TOWN3D_CITIES = [];
const SRC = 'town3d/game.html?v=1130lb';   // 1130lb: 설계3 이름표·카드
function cityOk() {
  if (!TOWN3D_CITIES) return true;
  try { if (/[?&]town3d=all\b/.test(location.search) || localStorage.getItem('town3d') === 'all') return true; } catch (e) {}
  try { return typeof G !== 'undefined' && !!G && !!G.p && TOWN3D_CITIES.includes(G.p.city); } catch (e) { return false; }
}
function off() {
  if (!TOWN3D_ON) return true;
  try { if (/[?&]town3d=0\b/.test(location.search)) return true; } catch (e) {}
  try { if (localStorage.getItem('town3d') === '0') return true; } catch (e) {}
  try { if (location.protocol === 'file:') return true; } catch (e) {}   // file:// 로 열면 3D 를 못 읽는다(게임_서버로_실행.bat 으로 열 것)
  if (!cityOk()) return true;
  return !!T.fail;
}
const T = { ifr: null, ready: false, fail: false, sig: '', psig: '', dummy: null, last2d: 0, walkers: {} };
window.T3BR = {
  ready() { T.ready = true; T.sig = ''; },
  open(id) {
    try { if (typeof UI !== 'undefined' && (UI.busy || (document.getElementById('msg') && !document.getElementById('msg').hidden))) return;
      const c = G.cities[G.p.city]; if (c && qOf(c, id) && !c.bld.includes(id)) { consPanel(c, id); return; }
      if (typeof openBuilding === 'function' && typeof BUILD !== 'undefined' && BUILD[id]) openBuilding(id); } catch (e) { console.error('[town3d]', e); }
  },
  talk(job, i, sx, sy) {
    try {
      if (typeof UI !== 'undefined' && (UI.busy || (document.getElementById('msg') && !document.getElementById('msg').hidden))) return;
      const r = T.ifr.getBoundingClientRect(), x = r.left + sx, y = r.top + sy - 40;
      const key = (G.p.city || '') + ':' + i;
      const w = T.walkers[key] || (T.walkers[key] = { k: job, sp: 0.4, axis: true, pos: 0, lane: 0, ph: 0 });
      if (window.SpRumor1126 && typeof SpRumor1126.talk === 'function') { try { bubble(x, y, SpRumor1126.talk('3d' + i + ':' + job)); } catch (e) {} }
      if (typeof talkWalker === 'function') talkWalker(w);
    } catch (e) { console.error('[town3d]', e); }
  },
  key(e) { try { document.dispatchEvent(new KeyboardEvent('keydown', { key: e.key, code: e.code, keyCode: e.keyCode, which: e.which, shiftKey: e.shiftKey, ctrlKey: e.ctrlKey, altKey: e.altKey, bubbles: true })); } catch (er) {} }
};
function bubble(x, y, text) {
  if (!text) return; const b = document.createElement('div'); b.className = 'rm1126'; b.textContent = text; b.style.left = x + 'px'; b.style.top = (y - 12) + 'px';
  document.body.appendChild(b); setTimeout(() => { b.style.opacity = '0'; }, 3800); setTimeout(() => b.remove(), 4200);
}
function webglOk() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
function ensure(cv) {
  if (T.ifr) return T.ifr;
  if (!webglOk()) { T.fail = true; return null; }
  const f = document.createElement('iframe'); f.id = 'town3d'; f.src = SRC; f.title = 'town 3D'; f.setAttribute('scrolling', 'no');
  f.style.cssText = 'position:absolute;border:0;margin:0;padding:0;display:none;background:transparent;z-index:0';
  cv.insertAdjacentElement('afterend', f); T.ifr = f;
  f.addEventListener('error', () => { T.fail = true; hide(); });
  // 준비가 안 되면(파일 실패·WebGL 문제) 2D 로: 실패 표시가 오면 바로, 아니면 45초 뒤
  const iv = setInterval(() => { if (T.ready) { clearInterval(iv); return; } let bad = false; try { const w = f.contentWindow; bad = !!(w && w.T3FAIL); } catch (e) { bad = true; }
    if (bad || performance.now() - T.t0 > 45000) { clearInterval(iv); T.fail = true; hide(); console.warn('[town3d] 3D 준비 실패 → 2D'); } }, 1000);
  T.t0 = performance.now();
  return f;
}
function place(cv) { const f = T.ifr; if (!f) return; const l = cv.offsetLeft + 'px', t = cv.offsetTop + 'px', w = cv.clientWidth + 'px', h = cv.clientHeight + 'px';
  if (f.style.left !== l) f.style.left = l; if (f.style.top !== t) f.style.top = t; if (f.style.width !== w) f.style.width = w; if (f.style.height !== h) f.style.height = h; }
function show(cv) { const f = T.ifr; if (!f) return; place(cv); if (f.style.display === 'none') { f.style.display = 'block'; try { f.contentWindow.T3G && f.contentWindow.T3G.pause(false); } catch (e) {} } }
function hide() { const f = T.ifr; if (!f || f.style.display === 'none') return; f.style.display = 'none'; try { f.contentWindow.T3G && f.contentWindow.T3G.pause(true); } catch (e) {} }
/* 공사 진행: 게임에는 공사가 두 단계로 있다 — ① 건설 창(buildWin)으로 지으면 navy.js 공사 대기열 c.cons [{b,done}] (buildDays 일),
   끝나면 c.bld 에 들어가고 ② papercraft1126.js 가 c.bc[b] {d0,dur}(durOf 일) 를 연다. 3D 는 한 번만 짓게 ①을 0~50%, ②를 50~100% 로 잇는다.
   ①을 거치지 않은 공사(②만)는 papercraft 진행 그대로 0~100%. */
const QMEMO = {};
function qOf(c, id) { return Array.isArray(c.cons) ? c.cons.find(e => e && e.b === id) : null; }
function qDur(c, id) { try { if (typeof buildDays === 'function') return Math.max(1, buildDays(id, c)); } catch (e) {} return 20; }
function prog(c, id) { const now = (G && G.p && G.p.days) || 0; const b = c.bc && c.bc[id];
  const k = c.id + ':' + id;
  if (b) { QMEMO[k + '#bc'] = 1; const p = Math.max(0, Math.min(1, (now - b.d0) / (b.dur || 1))); return QMEMO[k] ? 0.5 + 0.5 * p : p; }
  const q = qOf(c, id); if (q) { QMEMO[k] = 1; const d = qDur(c, id); return 0.5 * Math.max(0, Math.min(0.999, 1 - (q.done - now) / d)); }
  // ①이 막 끝나고 papercraft 가 ②를 열기 전(한 번 그릴 동안) — 3초까지는 50% 로 잡아 깜빡이지 않게
  if (QMEMO[k] && !QMEMO[k + '#bc']) { const t = QMEMO[k + '#t'] || (QMEMO[k + '#t'] = performance.now()); if (performance.now() - t < 3000) return 0.5; }
  return null; }
function eraOf() { const y = (G && G.y) || 1800; return y < 1650 ? 'early' : y >= 1895 ? 'modern' : 'late'; }
function cityData(c) {
  const ids = c.bld.filter(b => typeof BUILD === 'undefined' || BUILD[b]);
  for (const e of (Array.isArray(c.cons) ? c.cons : [])) if (e && e.b && !ids.includes(e.b) && (typeof BUILD === 'undefined' || BUILD[e.b])) ids.push(e.b);
  const shopLv = (G.p.shops || {})[c.id] || 0; if (shopLv) ids.push('myshop' + Math.min(3, shopLv));
  if (!ids.includes('hunt') && typeof BUILD !== 'undefined' && BUILD.hunt) ids.push('hunt');
  const names = {}, extra = [], cons = {};
  const B45 = new Set(['gwana','market','tavern','smith','cloth','pharmacy','dojo','academy','gamble','workshop','port','hunt','mansion','home','slum','well','hospital','school','factory','station','airfield','missile','snack','conv','theater','intel','police','clean','store','camp','shipyard','myfarm','ranch','bakery','cafe','clothworks','metalworks','powderworks','arsenal','motorworks','carworks','truckworks','langsch','zoo','greenhouse']);
  for (const id of ids) { const B = (typeof BUILD !== 'undefined' && BUILD[id]) || {}; names[id] = id === 'gwana' && c.nation === 'japan' ? (B.n || id) + '(城)' : (B.n || id);
    if (!B45.has(id)) extra.push({ id, n: names[id], spr: /^myshop/.test(id) ? (B.spr || 'market') : (B.spr || id) });
    const p = prog(c, id); if (p != null && p < 1) cons[id] = p; }
  const lang = (document.documentElement.lang || 'ko').slice(0, 2);
  return { id: c.id, n: c.name, prov: c.prov, size: c.size, pop: c.pop, nation: c.nation, port: c.port, bld: ids, names, extra, cons, era: eraOf(), pos: c.pos3d || null, houseWord: lang === 'ko' ? null : ((typeof BUILD !== 'undefined' && BUILD.home && BUILD.home.n) || 'House') };
}
function sync(c) {
  const f = T.ifr, w = f && f.contentWindow; if (!T.ready || !w || !w.T3G) return;
  const d = cityData(c);
  const sig = [d.id, d.bld.join(','), Object.keys(d.cons).sort().join(','), Math.max(15, Math.min(1600, Math.round(d.pop / 1000))), d.era, d.houseWord || '', JSON.stringify(d.pos || {})].join('|');
  if (sig !== T.sig) { T.sig = sig; T.psig = ''; try { w.T3G.setCity(d); } catch (e) { console.error('[town3d]', e); } return; }
  const ps = JSON.stringify(d.cons); if (ps !== T.psig) { T.psig = ps; try { w.T3G.setProg(d.cons); } catch (e) {} }
}
// 11/30 오너: 걷는 사람이 너무 빨라 2D 마을의 걷는 사람도 이동 속도를 반으로 (모든 언어판 공통 — 게임 묶음 파일은 그대로 두고 여기서 한 번만 줄임)
function halfWalk(UIST) { try { const L = UIST && UIST.walkers; if (!L) return; for (const w of L) if (w && !w._half1130 && typeof w.sp === 'number') { w.sp *= 0.5; w._half1130 = 1; } } catch (e) {} }
// 3D 를 미리 불러 둔다(게임 화면이 생기면 숨긴 채로) — 마을에 처음 들어갈 때 2D 가 먼저 보이지 않게
setInterval(() => { try { if (T.ifr || off() || typeof G === 'undefined' || !G || !G.p) return; const cv = document.getElementById('view'); if (cv && cv.parentElement) ensure(cv); } catch (e) {} }, 1000);
function hook() {
  if (typeof drawTown !== 'function' || typeof drawMap !== 'function') return false;
  if (window.__town3d1127) return true; window.__town3d1127 = 1;
  const _dt = drawTown;
  drawTown = function (cv, G2, UIST, t) {
    halfWalk(UIST);
    if (off()) { hide(); return _dt.apply(this, arguments); }
    const c = G2 && G2.cities && G2.p && G2.cities[G2.p.city];
    if (!c || !ensure(cv)) { hide(); return _dt.apply(this, arguments); }
    // 2D 곁일(공사 시작·배치·걷는 사람)은 작은 캔버스에서 0.3초마다
    const now = performance.now();
    if (now - T.last2d > 300) { T.last2d = now; if (!T.dummy) { T.dummy = document.createElement('canvas'); T.dummy.width = 160; T.dummy.height = 100; T.dummy._dpr = 1; }
      try { _dt.call(this, T.dummy, G2, UIST, t); } catch (e) {} }
    // 11/30: 3D 를 불러오는 동안에도 예전 2D 섬을 그리지 않고 3D 화면(불러오는 중 표시)을 띄운다 — 오너가 「마을이 2D 로 나온다」고 본 원인
    show(cv); if (T.ready) sync(c);
  };
  const _dm = drawMap; drawMap = function () { hide(); return _dm.apply(this, arguments); };
  setInterval(() => { try { const g = document.getElementById('game'); if (!g || g.hidden || typeof UI === 'undefined' || UI.mode !== 'town' || off()) hide(); } catch (e) {} }, 250);
  window.town3d = on => { try { if (on === false) localStorage.setItem('town3d', '0'); else localStorage.removeItem('town3d'); } catch (e) {} T.sig = ''; if (on === false) hide(); return !off(); };
  window.Town3D1127 = T;
  return true;
}
if (!hook()) { let n = 0; const iv = setInterval(() => { if (hook() || ++n > 80) clearInterval(iv); }, 250); }

/* ---- 11/27 공사 시뮬레이션과 함께: 게임의 진짜 짓기·투자 흐름에 잇기 (시안의 가짜 건설 띠·투자 창은 쓰지 않는다)
   - 짓기: 3D 고을 메뉴(오른쪽 클릭)의 「건설」 → 게임 buildWin(c) (관아 → 건설과 같은 창, 내 영지에서만). 지으면 navy.js 공사 대기열(c.cons) → 끝나면 c.bld + papercraft c.bc 공사.
   - 투자: 공사 중 건물을 누르면 뜨는 papercraft 공사 창(#pcbv) 아래에 「투자해서 빨리 짓기」 줄을 붙인다. 돈을 내면 c.bc[id].d0 를 당겨 실제 공사 기간이 줄어든다
     (하루 당기는 값 = 건설비 ÷ 공사 일수 × 1.6, 10냥 단위, 최소 10냥 — 시안 dayCost 와 같은 식). */
const LANG = () => (document.documentElement.lang || 'ko').slice(0, 2);
const TX = { build: { ko: '건설', en: 'Build', ja: '建設', zh: '建设' }, inv: { ko: '투자해서 빨리 짓기', en: 'Invest to build faster', ja: '投資して早く建てる', zh: '投资加快建设' },
  day: { ko: '일', en: 'd', ja: '日', zh: '天' }, nyang: { ko: '냥', en: ' nyang', ja: '両', zh: '两' }, poor: { ko: '돈이 모자란다', en: 'Not enough money', ja: 'お金が足りない', zh: '钱不够' }, wip: { ko: '공사 중', en: 'Under construction', ja: '建設中', zh: '施工中' } };
const tx = k => TX[k][LANG()] || TX[k].en;
function cInfo(c, id) { const now = (G.p && G.p.days) || 0; const bc = c.bc && c.bc[id];
  if (bc) return { dur: bc.dur || 30, rem: Math.max(0, Math.ceil(bc.dur - (now - bc.d0))), done: () => Math.min(bc.dur, Math.max(0, Math.floor(now - bc.d0))), cut: n => { bc.d0 -= n; } };
  const q = qOf(c, id); if (q) { const d = qDur(c, id); return { dur: d, rem: Math.max(0, Math.ceil(q.done - now)), done: () => Math.max(0, d - Math.ceil(q.done - ((G.p && G.p.days) || 0))), cut: n => { q.done -= n; } }; }
  return null; }
function dayCost(id, dur) { const cost = (typeof BUILD_COST !== 'undefined' && BUILD_COST[id]) || 1000; return Math.max(10, Math.round(cost / (dur || 30) * 1.6 / 10) * 10); }
function invest(c, id, n) {
  const I = cInfo(c, id); if (!I) return false; n = Math.min(n, I.rem); if (n <= 0) return false;
  const cost = n * dayCost(id, I.dur); if ((G.p.money || 0) < cost) { try { toast(tx('poor')); } catch (e) {} return false; }
  G.p.money -= cost; I.cut(n); try { G.news && G.news.push(`${(BUILD[id] && BUILD[id].n) || id} · ${tx('inv')} -${n}${tx('day')} (${cost}${tx('nyang')})`); } catch (e) {}
  try { sfx && sfx('coins'); } catch (e) {} try { refresh(); } catch (e) {} T.sig = ''; return true;
}
function investRow(c, id, onDone) {
  const row = document.createElement('div'); row.className = 't3inv';
  row.style.cssText = 'display:flex;gap:6px;align-items:center;flex-wrap:wrap;padding:6px 10px;color:#f3e2b8;font-size:13px;border-top:1px solid #6b4a28';
  const draw = () => { const I = cInfo(c, id); if (!I) { row.remove(); return; } const dc = dayCost(id, I.dur);
    row.innerHTML = `<b style="margin-right:auto">${tx('inv')}</b><span>${I.rem}${tx('day')} · 1${tx('day')}=${dc}${tx('nyang')}</span>` + [1, 5, 10].filter(n => n <= I.rem).map(n => `<button data-n="${n}" style="background:#3d7a5f;color:#fff;border:0;border-radius:4px;padding:3px 9px;cursor:pointer"${(G.p.money || 0) < n * dc ? ' disabled' : ''}>-${n}${tx('day')} (${n * dc}${tx('nyang')})</button>`).join('');
    row.querySelectorAll('button').forEach(bt => bt.addEventListener('click', e => { e.stopPropagation(); if (invest(c, id, +bt.dataset.n)) { onDone && onDone(cInfo(c, id)); draw(); } })); };
  draw(); return row;
}
function addInvestRow(o) {
  try {
    if (!o || o.dataset.t3inv || typeof G === 'undefined') return; const c = G.cities[G.p.city]; if (!c || !c.bc) return;
    const ttl = (o.querySelector('b') || {}).textContent || ''; const id = Object.keys(c.bc).find(b => ttl.startsWith(((BUILD[b] && BUILD[b].n) || b) + ' ')); if (!id) return;
    o.dataset.t3inv = '1';
    o.appendChild(investRow(c, id, I => { const b = o.querySelector('b'); if (I && b) b.textContent = b.textContent.replace(/\d+\/(\d+)/, I.done() + '/$1'); })); o.style.visibility = 'visible';
  } catch (e) { console.error('[town3d] invest', e); }
}
// ① 단계(공사 대기열) 건물을 눌렀을 때: 아직 건물이 없으니 들어가기 대신 공사 창(#pcbv 와 같은 모양)
function consPanel(c, id) {
  const old = document.getElementById('t3cons'); if (old) old.remove(); const I = cInfo(c, id); if (!I) return;
  const o = document.createElement('div'); o.id = 't3cons';
  o.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(520px,86vw);z-index:9000;background:#1d140c;border:2px solid #b0773a;border-radius:8px;box-shadow:0 16px 40px rgba(0,0,0,.6);overflow:hidden';
  const nm = (BUILD[id] && BUILD[id].n) || id;
  o.innerHTML = `<div style="display:flex;align-items:center;justify-content:space-between;padding:6px 10px;color:#f3e2b8;font-size:15px"><b></b><button style="background:none;border:0;color:#f3e2b8;font-size:18px;cursor:pointer">✕</button></div>`;
  const setT = J => { o.querySelector('b').textContent = `${nm} · ${tx('wip')} ${J ? J.done() : 0}/${J ? J.dur : I.dur}${tx('day')}`; }; setT(I);
  o.querySelector('button').addEventListener('click', e => { e.stopPropagation(); o.remove(); });
  o.appendChild(investRow(c, id, setT)); document.body.appendChild(o); try { sfx('click'); } catch (e) {}
}
new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.id === 'pcbv') setTimeout(() => addInvestRow(n), 0); }).observe(document.body, { childList: true });
/* ---- 11/27 오너 확정 조작: 메뉴는 평소 숨김 · 오른쪽 클릭/터치 길게 누르기로 누른 자리를 세로 가운데로 펼침 · 왼쪽 클릭/Esc 로 닫음 · 처음엔 「메뉴: 오른쪽 클릭」 안내
   (예전 오른쪽 아래 「건설」 단추는 이 메뉴 안으로 옮겼다)
   메뉴 항목: ① 누른 자리의 건물 「들어가기」(공사 중이면 공사 창) ② 건설(내 영지만, 게임 buildWin) ③ 처음 시점(F)
             ④ 게임 오른쪽 명령 줄에 지금 보이는 단추·묶음 제목(지역지도·세계지도·개인정보·도시경영·나라정보·부대·설정 등, 화면 순서, 이름은 그 글 그대로 → 언어판마다 맞음) */
Object.assign(TX, { enter: { ko: '들어가기', en: 'Enter', ja: '入る', zh: '进入' }, home: { ko: '처음 시점 (F)', en: 'Reset view (F)', ja: '初期視点 (F)', zh: '初始视角 (F)' },
  hintM: { ko: '메뉴: 오른쪽 클릭', en: 'Menu: right-click', ja: 'メニュー: 右クリック', zh: '菜单: 右键' }, hintT: { ko: '메뉴: 길게 누르기', en: 'Menu: long-press', ja: 'メニュー: 長押し', zh: '菜单: 长按' },
  hintC: { ko: 'Ctrl+마우스: 방향·기울기 · F: 처음 시점', en: 'Ctrl+mouse: turn/tilt · F: reset view', ja: 'Ctrl+マウス: 向き・傾き · F: 初期視点', zh: 'Ctrl+鼠标: 方向·倾斜 · F: 初始视角' } });
/* 12/08 설계8: TX 에 13개 언어 추가(없으면 영어로 떨어지던 것) */
try { const ADD8 = {"build": {"es": "Construir", "pt": "Construir", "de": "Bauen", "fr": "Construire", "ru": "Строить", "tr": "İnşa et", "id": "Bangun", "pl": "Buduj", "it": "Costruisci", "uk": "Будувати", "th": "ก่อสร้าง", "ar": "بناء", "vi": "Xây dựng"}, "inv": {"es": "Invertir para construir más rápido", "pt": "Investir para construir mais rápido", "de": "Investieren, um schneller zu bauen", "fr": "Investir pour construire plus vite", "ru": "Вложиться, чтобы строить быстрее", "tr": "Daha hızlı inşa için yatırım yap", "id": "Investasi agar cepat selesai", "pl": "Zainwestuj, by budować szybciej", "it": "Investi per costruire più in fretta", "uk": "Вкласти, щоб будувати швидше", "th": "ลงทุนเพื่อสร้างให้เร็วขึ้น", "ar": "استثمر للبناء أسرع", "vi": "Đầu tư để xây nhanh hơn"}, "day": {"es": " d", "pt": " d", "de": " T", "fr": " j", "ru": " дн.", "tr": " gün", "id": " hr", "pl": " dni", "it": " g", "uk": " дн.", "th": " วัน", "ar": " يوم", "vi": " ngày"}, "poor": {"es": "No hay suficiente dinero", "pt": "Dinheiro insuficiente", "de": "Nicht genug Geld", "fr": "Pas assez d'argent", "ru": "Не хватает денег", "tr": "Yeterli para yok", "id": "Uang tidak cukup", "pl": "Za mało pieniędzy", "it": "Denaro insufficiente", "uk": "Бракує грошей", "th": "เงินไม่พอ", "ar": "المال لا يكفي", "vi": "Không đủ tiền"}, "wip": {"es": "En construcción", "pt": "Em construção", "de": "Im Bau", "fr": "En construction", "ru": "Строится", "tr": "Yapım aşamasında", "id": "Sedang dibangun", "pl": "W budowie", "it": "In costruzione", "uk": "Будується", "th": "กำลังก่อสร้าง", "ar": "قيد البناء", "vi": "Đang xây"}, "enter": {"es": "Entrar", "pt": "Entrar", "de": "Betreten", "fr": "Entrer", "ru": "Войти", "tr": "Gir", "id": "Masuk", "pl": "Wejdź", "it": "Entra", "uk": "Увійти", "th": "เข้าไป", "ar": "دخول", "vi": "Vào"}, "home": {"es": "Vista inicial (F)", "pt": "Vista inicial (F)", "de": "Ansicht zurücksetzen (F)", "fr": "Vue initiale (F)", "ru": "Исходный вид (F)", "tr": "Görünümü sıfırla (F)", "id": "Atur ulang tampilan (F)", "pl": "Widok początkowy (F)", "it": "Vista iniziale (F)", "uk": "Початковий вигляд (F)", "th": "มุมมองเริ่มต้น (F)", "ar": "إعادة ضبط العرض (F)", "vi": "Góc nhìn ban đầu (F)"}, "hintM": {"es": "Menú: clic derecho", "pt": "Menu: clique direito", "de": "Menü: Rechtsklick", "fr": "Menu : clic droit", "ru": "Меню: правый клик", "tr": "Menü: sağ tık", "id": "Menu: klik kanan", "pl": "Menu: prawy przycisk", "it": "Menu: clic destro", "uk": "Меню: правий клік", "th": "เมนู: คลิกขวา", "ar": "القائمة: نقرة يمنى", "vi": "Menu: nhấp chuột phải"}, "hintT": {"es": "Menú: mantener pulsado", "pt": "Menu: toque longo", "de": "Menü: lange drücken", "fr": "Menu : appui long", "ru": "Меню: долгое нажатие", "tr": "Menü: uzun bas", "id": "Menu: tekan lama", "pl": "Menu: przytrzymaj", "it": "Menu: tieni premuto", "uk": "Меню: довге натискання", "th": "เมนู: กดค้าง", "ar": "القائمة: ضغط مطوّل", "vi": "Menu: nhấn giữ"}, "hintC": {"es": "Ctrl+ratón: girar/inclinar · F: vista inicial", "pt": "Ctrl+mouse: girar/inclinar · F: vista inicial", "de": "Strg+Maus: drehen/neigen · F: Ansicht zurücksetzen", "fr": "Ctrl+souris : tourner/incliner · F : vue initiale", "ru": "Ctrl+мышь: поворот/наклон · F: исходный вид", "tr": "Ctrl+fare: döndür/eğ · F: görünümü sıfırla", "id": "Ctrl+mouse: putar/miringkan · F: atur ulang", "pl": "Ctrl+mysz: obrót/pochylenie · F: widok początkowy", "it": "Ctrl+mouse: ruota/inclina · F: vista iniziale", "uk": "Ctrl+миша: поворот/нахил · F: початковий вигляд", "th": "Ctrl+เมาส์: หมุน/เอียง · F: มุมมองเริ่มต้น", "ar": "Ctrl+الفأرة: تدوير/إمالة · F: إعادة الضبط", "vi": "Ctrl+chuột: xoay/nghiêng · F: góc nhìn ban đầu"}}; for (const k in ADD8) if (TX[k]) for (const l in ADD8[k]) if (!TX[k][l]) TX[k][l] = ADD8[k][l]; } catch (e) {}

const MENU = { el: null, open: false };
function menuEl() {
  if (MENU.el) return MENU.el; const st = document.createElement('style');
  st.textContent = '#t3menu{position:fixed;z-index:9500;min-width:190px;max-width:min(300px,90vw);background:rgba(36,22,15,.96);border:2px solid #c9a24a;border-radius:6px;box-shadow:0 10px 28px rgba(0,0,0,.55);padding:4px;display:none}'
    + '#t3menu button{display:block;width:100%;text-align:left;font:inherit;font-size:14px;color:#f3e7cc;background:none;border:0;border-radius:4px;padding:7px 12px;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '#t3menu button:hover,#t3menu button:focus{background:#4d3020;color:#f6dfa0;outline:none}#t3menu hr{border:0;border-top:1px solid rgba(201,162,74,.45);margin:3px 6px}#t3menu button.hot{color:#f6dfa0;font-weight:700}'
    + '#t3hint{position:absolute;z-index:2;pointer-events:none;background:rgba(36,22,15,.88);color:#f6dfa0;border:1px solid #c9a24a;border-radius:16px;padding:6px 16px;font-size:14px;transition:opacity .6s;white-space:nowrap}';
  document.head.appendChild(st); const m = document.createElement('div'); m.id = 't3menu'; m.setAttribute('role', 'menu'); document.body.appendChild(m); MENU.el = m;
  return m;
}
function menuClose() { if (MENU.el) MENU.el.style.display = 'none'; MENU.open = false; }
function menuItems(bid) {
  const out = []; const c = G.cities[G.p.city];
  if (bid) { const nm = (BUILD[bid] && BUILD[bid].n) || bid; out.push({ l: `${nm} — ${tx('enter')}`, hot: 1, f: () => window.T3BR.open(bid) }); }
  if (c && c.owner === 'player' && typeof buildWin === 'function') out.push({ l: tx('build'), f: () => { try { if (UI.busy) return; sfx('click'); } catch (e) {} buildWin(c); } });
  out.push({ l: tx('home'), f: () => { try { T.ifr.contentWindow.T3CTRL.goHome(); } catch (e) {} } });
  document.body.classList.add('tui-cmdmeasure');   // 설계3 11/30: 3D 마을에선 단추판이 숨어 있어 잴 때만 보이게(같은 틀이라 화면엔 안 그려짐)
  let cmds; try { cmds = [...document.querySelectorAll('#cmd button, #cmd summary')].filter(b => { if (b.dataset.mode === 'town' || b.disabled || !b.textContent.trim()) return false;   // 단추와 묶음 제목(개인정보·도시경영·나라정보 등, 누르면 오른쪽 묶음이 펼쳐짐)   // 화면에 실제로 보이는 명령 단추만
    const r = b.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.top > innerHeight) return false; const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!e && (e === b || b.contains(e)); }); } finally { document.body.classList.remove('tui-cmdmeasure'); }
  if (cmds.length) out.push(null);
  for (const b of cmds) out.push({ l: b.textContent.trim(), f: () => { if (b.tagName === 'SUMMARY') document.body.classList.add('tui-cmdshow'); b.click(); } });   // 묶음 제목: 펼친 단추판을 잠시 보여 줌
  return out;
}
function menuOpenAt(px, py, bid) {
  if (typeof UI !== 'undefined' && UI.busy) return; const m = menuEl(); m.innerHTML = '';
  for (const it of menuItems(bid)) { if (!it) { m.appendChild(document.createElement('hr')); continue; } const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'menuitem'); b.textContent = it.l; if (it.hot) b.className = 'hot';
    b.addEventListener('click', e => { e.stopPropagation(); menuClose(); try { it.f(); } catch (er) { console.error('[town3d] menu', er); } }); m.appendChild(b); }
  m.style.display = 'block'; m.style.left = '0px'; m.style.top = '0px'; const w = m.offsetWidth, h = m.offsetHeight, vw = innerWidth, vh = innerHeight, pad = 6;
  const x = Math.max(pad, Math.min(px + 2, vw - w - pad)); const top = Math.max(pad, Math.min(py - h / 2, vh - h - pad));   // 누른 자리 = 세로 가운데, 끝에서는 안쪽으로
  m.style.left = x + 'px'; m.style.top = top + 'px'; MENU.open = true; hideHint(true);
}
Object.assign(window.T3BR, {
  menu(x, y, bid) { try { const r = T.ifr.getBoundingClientRect(); menuOpenAt(r.left + x, r.top + y, bid); } catch (e) { console.error('[town3d] menu', e); } },
  menuOpen: () => MENU.open, menuClose
});
document.addEventListener('keydown', e => { if (MENU.open && (e.key === 'Escape' || e.code === 'Escape')) { menuClose(); e.stopImmediatePropagation(); e.preventDefault(); } }, true);
document.addEventListener('pointerdown', e => { if (MENU.open && !(MENU.el && MENU.el.contains(e.target))) menuClose(); }, true);
document.addEventListener('contextmenu', e => { if (MENU.open && MENU.el && MENU.el.contains(e.target)) e.preventDefault(); }, true);
// 처음 들어오면 안내
const HINT = { el: null, shown: false, t: 0 };
function hideHint(now) { if (!HINT.el) return; clearTimeout(HINT.t); HINT.el.style.opacity = '0'; if (now) HINT.el.style.display = 'none'; }
function showHint(cv) {
  if (HINT.shown) return; HINT.shown = true; menuEl(); const h = document.createElement('div'); h.id = 't3hint';
  const touch = (navigator.maxTouchPoints || 0) > 0 && matchMedia && matchMedia('(pointer:coarse)').matches;
  h.innerHTML = `<b>${tx(touch ? 'hintT' : 'hintM')}</b>${touch ? '' : ` <span style="opacity:.8;font-size:12px;margin-left:8px">${tx('hintC')}</span>`}`;
  cv.parentElement.appendChild(h); HINT.el = h;
  const place = () => { h.style.left = (cv.offsetLeft + (cv.clientWidth - h.offsetWidth) / 2) + 'px'; h.style.top = (cv.offsetTop + cv.clientHeight - h.offsetHeight - 18) + 'px'; }; place();
  HINT.t = setTimeout(() => hideHint(false), 7000);
}
function viewFree(f) { try { const m = document.getElementById('msg'); if (m && !m.hidden) return false; if (document.getElementById('ci8-intro')) return false;
  const r = f.getBoundingClientRect(); const x = r.left + Math.min(r.width, innerWidth - r.left) / 2, y = r.top + Math.min(r.height, innerHeight - r.top) / 2; return document.elementFromPoint(x, y) === f; } catch (e) { return false; } }
setInterval(() => {
  try { const f = T.ifr, cv = document.getElementById('view'); const on = !!(f && f.style.display !== 'none');
    if (on && cv && !HINT.shown && viewFree(f)) showHint(cv); if (!on) { menuClose(); if (HINT.el) hideHint(true); } } catch (e) {}
}, 300);
// F = 처음 시점 (3D 가 보이고 글 입력 중이 아닐 때, 부모 창에 초점이 있어도)
document.addEventListener('keydown', e => { try { if (e.code !== 'KeyF' || e.ctrlKey || e.altKey || e.metaKey) return; const f = T.ifr; if (!f || f.style.display === 'none') return;
  const t = e.target; if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return; f.contentWindow.T3CTRL.goHome(); } catch (er) {} });
window.town3dHintReset = () => { if (HINT.el) HINT.el.remove(); HINT.el = null; HINT.shown = false; };
window.Town3D1127Invest = invest;
/* 12/01 설계4(master): 건설 창에서 「건설」을 누르면 3D 고을에서 자리를 직접 고른다(고스트: 초록=놓을 수 있음, 빨강=안 됨, R 돌리기, 클릭 놓기).
   고른 자리·방향은 c.pos3d[id]=[x,z,각도] 로 게임 저장에 남는다. pos3d 가 없는 옛 저장·처음 시작 건물은 예전처럼 도시 씨앗 자리.
   3D 가 안 보이거나 오픈월드가 꺼져 있으면(T3G.pickSpot 없음) 예전 그대로 바로 착공. */
document.addEventListener('click', e => { try {
  const b = e.target && e.target.closest && e.target.closest('button[data-do-build]'); if (!b || b.disabled || b._t3ok) return;
  const f = T.ifr, w = f && f.contentWindow; if (!f || f.style.display === 'none' || !w || !w.T3G || !w.T3G.pickSpot) return;
  const c = G && G.cities && G.cities[G.p.city]; const id = b.dataset.doBuild; if (!c || (c.bld || []).includes(id)) return;
  const win = document.getElementById('win');
  const ok = w.T3G.pickSpot(id, (BUILD && BUILD[id] && BUILD[id].n) || id, pos => {
    if (win) win.style.visibility = '';
    if (!pos) return;   // 취소: 돈도 안 나가고 창만 다시
    c.pos3d = c.pos3d || {}; c.pos3d[id] = [Math.round(pos.x * 10) / 10, Math.round(pos.z * 10) / 10, Math.round(pos.ry * 1000) / 1000];
    b._t3ok = 1; b.click(); b._t3ok = 0; });
  if (!ok) return;
  e.stopImmediatePropagation(); e.preventDefault(); if (win) win.style.visibility = 'hidden';
} catch (er) { console.error('[town3d pick]', er); } }, true);
document.addEventListener('keydown', e => { try { const w = T.ifr && T.ifr.contentWindow; if (w && w.OWPICKKEY && w.OWPICKKEY(e.code)) { e.stopImmediatePropagation(); e.preventDefault(); } } catch (er) {} }, true);   // 자리 고르는 중 R 돌리기·Esc 취소
})();

