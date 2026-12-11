/* ==== logistics1210.js (12/10 설계3): 마을 안 모든 물류 이동 + 공사 자재 운반을 2D 마을에 보이게 (안드로이드판 2D)
   - 공사 자재(목재·기와·돌·흙)와 평소 물류(곡식·땔감·약초·공방 물건·어물·물·세금곡식·상인 짐)를 사람/수레/배로 나른다.
   - 운반 도구는 연도가 아니라 기술(p.techs)로 정한다. 기술을 얻는 즉시 섞여 다니고, 처음 한 번 화면 가운데 알림.
       기본(기술 없음)=지게·머리에 인 광주리 / breed=소달구지 / road=수레·인력거 / furnace=자전거 / industry=트럭 /
       steamship=포구 증기선 / railroad=기차(철도역 있는 고을) / 거중기=Crane1209.has(고을)이면 공사장에 거중기
   - 오가는 양은 실제 값에 비례: 농업(agri)·상업(biz)·인구(pop)·건물 유무. 값이 0이면 안 보임.
   - 보이는 곳만 자세히: 화면 밖이면 그리지 않고 만들지도 않음, 상한 N대.
   - 그림이 오기 전: 기존 사람 그림(IMG.p_porter/p_woman)과 단순 도형. 새 그림 도착 시 SPR 표에 키만 채우면 교체됨.
   assets.js(drawTown·sprB)·papercraft1126.js·consite1208.js 뒤에 로드. 저장 형식은 건드리지 않고 p.lg1210={tech:{id:첫날}} 만 추가. 소리 없음. */
(function () {
  'use strict';
  if (window.__LOG1210) return; window.__LOG1210 = true;
  const MAXC = 36, MAXC_LOW = 14;
  const today = () => (typeof G !== 'undefined' && G && G.p && G.p.days) || 0;
  const techs = () => { try { return G.p.techs || []; } catch (e) { return []; } };
  /* ---- 운반 도구 ↔ 기술 (master 결정 12/10) ---- */
  const TOOLS = {
    jige: { tech: null, load: 1, sp: 1.0 }, basket: { tech: null, load: .5, sp: 1.0 },
    oxcart: { tech: 'breed', load: 6, sp: .9, msg: '마을에 소달구지가 다니기 시작했다' },
    cart: { tech: 'road', load: 3, sp: 1.4, msg: '마을에 수레가 다니기 시작했다' },
    rickshaw: { tech: 'road', load: 1.5, sp: 1.5 },
    bike: { tech: 'furnace', load: 2, sp: 2.0, msg: '마을에 자전거가 다니기 시작했다' },
    truck: { tech: 'industry', load: 25, sp: 4.0, msg: '마을에 트럭이 다니기 시작했다' },
    boat: { tech: 'steamship', load: 30, sp: 3.0, msg: '포구에 증기선이 닿았다' },
    train: { tech: 'railroad', load: 40, sp: 6.0, msg: '마을에 기차가 들어왔다' }
  };
  const SPR = {};   // 그림봇 그림이 오면 SPR.oxcart = 'lg_oxcart' 처럼 IMG 키를 넣는다
  const ITEM = { grain: '#d8b94a', wood: '#8a5a2b', tile: '#6b6f7a', stone: '#a4a49c', soil: '#7a5a3a', fish: '#8fb6c8', goods: '#b66a4a', water: '#5aa0d0', fuel: '#5a3f22', herb: '#5a8a4a', cloth: '#c8c0a0', tax: '#e0c860', bag: '#9a7a50' };
  /* 12/10 master 검수: 그림 없는 운반 도구(수레·소달구지·트럭·배·기차 등)는 내지 않고 사람 운반으로 대신. 그림이 오면 SPR.<도구>='lg_..' 로 IMG 키를 채우면 켜짐 */
  const art = k => { if (k === 'jige' || k === 'basket') return true; try { const s = SPR[k], im = s && IMG && IMG[s]; return !!(im && im.complete && im.naturalWidth > 0); } catch (e) { return false; } };
  const have = k => { if (!art(k)) return false; const t = TOOLS[k]; if (!t) return false; if (!t.tech) return true; return techs().includes(t.tech); };   // 12/10 master: 기술을 얻는 즉시
  /* ---- 기술을 처음 얻은 날 기록 → 즉시 사용, 처음 한 번 가운데 알림 ---- */
  function banner(msg) {
    try {
      let el = document.getElementById('lg1210msg'); if (el) el.remove();
      el = document.createElement('div'); el.id = 'lg1210msg'; el.textContent = msg;
      el.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:9500;background:rgba(32,22,12,.92);color:#f6e6bb;border:2px solid #c99a4a;border-radius:10px;padding:14px 22px;font-size:20px;font-weight:700;pointer-events:none;transition:opacity .8s;opacity:1;text-align:center;max-width:80vw';
      document.body.appendChild(el); setTimeout(() => { el.style.opacity = '0'; }, 2600); setTimeout(() => el.remove(), 3500);
    } catch (e) { }
  }
  function trackTech() {
    try {
      const p = G.p; if (!p) return; const L = p.lg1210 = p.lg1210 || { tech: {}, shown: {} }; L.tech = L.tech || {}; L.shown = L.shown || {};
      for (const k in TOOLS) { const t = TOOLS[k].tech; if (!t || !techs().includes(t)) continue; if (L.tech[t] === undefined) L.tech[t] = (L.first && L.first[t]) !== undefined ? L.first[t] : today(); }
      for (const k in TOOLS) { const T = TOOLS[k]; if (T.msg && have(k) && !L.shown[k]) { L.shown[k] = 1; banner(T.msg); } }
    } catch (e) { }
  }
  /* ---- 건물 화면 위치 기록(sprB 를 감쌈) ---- */
  const POS = {};     // 이번 프레임 건물 id → {x,y,hw,hh}
  if (typeof sprB === 'function') {
    const _sb = sprB;
    sprB = function (g, o, x, y, hw, hh, UIST, city, t) { try { POS[o.id] = { x, y, hw, hh }; } catch (e) { } return _sb.apply(this, arguments); };
  }
  const st = { cars: [], last: 0, id: '', rnd: 1, seed: 1 };
  const rn = () => { st.seed = (st.seed * 1664525 + 1013904223) >>> 0; return st.seed / 4294967296; };
  /* ---- 흐름 정의: 값에 비례한 목표 대수 ---- */
  function flows(city, W, H) {
    const has = b => !!(POS[b]) && city.bld && city.bld.indexOf(b) >= 0;
    const E = { farm: { x: -14, y: H * .64 }, hill: { x: W + 14, y: H * .5 }, road: { x: W * .5, y: H + 14 } };
    const P = b => POS[b] || null;
    const agri = Math.max(0, Math.min(100, +city.agri || 0)) / 100, biz = Math.max(0, Math.min(100, +city.biz || 0)) / 100, pop = Math.max(0, +city.pop || 0);
    const popF = Math.min(1, Math.log10(1 + pop / 1000) / 2);   // 인구 1천~10만 → 0~1
    const F = [];
    const store = has('gwana') ? 'gwana' : null, mk = has('market') ? 'market' : null;
    const add = (a, b, items, n, extra) => { if (n > 0.05 && a && b) F.push(Object.assign({ a, b, items, n: n * 3.2 }, extra || {})); };
    if (store) add(E.farm, P(store), ['grain'], agri, { name: '수확→창고' });
    if (store) add(E.farm, P(store), ['tax'], popF * agri, { name: '세금곡식→관아' });
    if (store && mk) add(P(store), P(mk), ['grain', 'bag'], (agri + biz) / 2, { name: '창고→시장' });
    for (const b of ['workshop', 'smith', 'cloth', 'pharmacy']) if (has(b) && mk) add(P(b), P(mk), [b === 'cloth' ? 'cloth' : b === 'pharmacy' ? 'herb' : 'goods'], biz * .8 + .15, { name: '공방→시장' });
    if (has('port') && mk) add(P('port'), P(mk), ['fish'], .5 + biz * .5, { name: '포구→시장', boat: true });
    if (mk) add(P(mk), E.road, ['bag', 'goods'], biz, { name: '상인 짐', merchant: true });
    for (const b of ['smith', 'tavern']) if (has(b)) add(E.hill, P(b), ['fuel'], .4 + .3 * popF, { name: '땔감' });
    if (has('pharmacy')) add(E.hill, P('pharmacy'), ['herb'], .3, { name: '약초' });
    const wb = ['tavern', 'home', 'market'].find(has); if (wb && pop > 0) add({ x: W * .15, y: H * .8 }, P(wb), ['water'], .3 + popF * .4, { name: '물 긷기' });
    /* 공사: 자재가 공사장으로. 진척될수록 줄어드는 더미는 아래 draw 에서 */
    const cons = (window.ConSite1208 && ConSite1208.consOf) ? ConSite1208.consOf(city) : [];
    for (const e of cons) {
      const pp = POS[e.b]; if (!pp) continue; const sz = Math.max(1, Math.min(4, (BUILD[e.b] && BUILD[e.b].w || 1.6) * 1.1));
      const crane = (window.Crane1209 && Crane1209.has && Crane1209.has(city.id)) ? 1.5 : 1;
      const roof = BUILD[e.b] && BUILD[e.b].roof; const items = roof === 'giwa' ? ['wood', 'tile', 'stone'] : ['wood', 'soil', 'stone'];
      add(mk && P(mk) ? P(mk) : E.farm, pp, items, sz * .22 * crane, { name: '공사 자재', cons: e.b });
    }
    return F;
  }
  function pickTool(f, items) {
    const pool = [];
    const heavy = f.cons || f.boat || items[0] === 'grain' || items[0] === 'tax' || items[0] === 'fuel';
    if (f.boat && have('boat')) return 'boat';
    if (have('truck') && heavy) pool.push('truck', 'truck');
    if (have('oxcart') && heavy) pool.push('oxcart', 'oxcart');
    if (have('cart')) pool.push('cart', 'cart');
    if (have('bike') && !heavy) pool.push('bike');
    if (have('rickshaw') && !heavy) pool.push('rickshaw');
    pool.push('jige', 'basket');   // 기본 운반은 늘 섞여 있음
    return pool[Math.floor(rn() * pool.length)];
  }
  function ensure(city, W, H, now, low) {
    const F = flows(city, W, H); const cap = low ? MAXC_LOW : MAXC;
    for (const f of F) {
      const act = st.cars.filter(c => c.f === f.name + (f.cons || '')).length;
      const want = Math.floor(f.n + (rn() < (f.n % 1) ? 1 : 0));
      if (act >= want || st.cars.length >= cap) continue;
      const items = f.items, it = items[Math.floor(rn() * items.length)];
      let tool = f.merchant ? (have('cart') ? 'cart' : 'jige') : pickTool(f, items);
      const dist = Math.hypot(f.b.x - f.a.x, f.b.y - f.a.y) || 1;
      const dur = Math.max(2200, dist / (TOOLS[tool].sp * 55) * 1000);
      st.cars.push({ f: f.name + (f.cons || ''), a: f.a, b: f.b, ai: f.a, bi: f.b, t0: now, dur, tool, it, back: false, cons: f.cons, key: f });
    }
  }
  function figure(g, c, x, y, s, dir, tool, it, empty) {
    const sk = SPR[tool]; const im = sk && IMG && IMG[sk];
    const col = ITEM[it] || '#999';
    g.save(); g.translate(x, y);
    if (im && im.complete && im.naturalWidth > 0) { g.scale(dir < 0 ? -1 : 1, 1); g.drawImage(im, -s * 1.2, -s * 2.4, s * 2.4, s * 2.4); g.restore(); return; }
    const bob = Math.sin(performance.now() / 120 + x) * s * .06;
    if (tool === 'jige' || tool === 'basket') {
      const pi = IMG && IMG[tool === 'basket' ? 'p_woman' : 'p_porter'];
      if (pi && pi.complete && pi.naturalWidth > 0) { g.save(); g.scale(dir < 0 ? -1 : 1, 1); g.drawImage(pi, -s, -s * 2.2 + bob, s * 2, s * 2.2); g.restore(); }
      else { g.fillStyle = '#3a2f26'; g.beginPath(); g.arc(0, -s * 1.5 + bob, s * .28, 0, 7); g.fill(); g.fillRect(-s * .18, -s * 1.25 + bob, s * .36, s * .95); }
      if (!empty) { g.fillStyle = col; if (tool === 'jige') { g.fillRect(-s * (dir < 0 ? -.2 : .55), -s * 1.5, s * .35, s * .8); } else { g.beginPath(); g.ellipse(0, -s * 1.95 + bob, s * .42, s * .2, 0, 0, 7); g.fill(); } }
    } else if (tool === 'cart' || tool === 'oxcart') {
      g.fillStyle = '#6a4a2a'; g.fillRect(-s * .8, -s * .75, s * 1.6, s * .35); g.beginPath(); g.fillStyle = '#2f2418'; g.arc(-s * .5, -s * .3, s * .3, 0, 7); g.arc(s * .5, -s * .3, s * .3, 0, 7); g.fill();
      if (!empty) { g.fillStyle = col; g.fillRect(-s * .6, -s * 1.15, s * 1.2, s * .4); }
      if (tool === 'oxcart') { g.fillStyle = '#8a6a48'; g.fillRect(dir < 0 ? -s * 1.7 : s * .9, -s * 1.1, s * .8, s * .6); }
      else { g.fillStyle = '#3a2f26'; g.beginPath(); g.arc(dir < 0 ? -s * 1.1 : s * 1.1, -s * 1.1, s * .25, 0, 7); g.fill(); }
    } else if (tool === 'rickshaw') {
      g.fillStyle = '#4a3a2a'; g.fillRect(-s * .5, -s * 1.1, s, s * .6); g.beginPath(); g.fillStyle = '#222'; g.arc(0, -s * .3, s * .32, 0, 7); g.fill(); g.fillStyle = '#3a2f26'; g.beginPath(); g.arc(dir < 0 ? -s * 1.0 : s * 1.0, -s * 1.1, s * .25, 0, 7); g.fill();
    } else if (tool === 'bike') {
      g.strokeStyle = '#222'; g.lineWidth = Math.max(1, s * .1); g.beginPath(); g.arc(-s * .5, -s * .35, s * .3, 0, 7); g.arc(s * .5, -s * .35, s * .3, 0, 7); g.moveTo(-s * .5, -s * .35); g.lineTo(0, -s * .9); g.lineTo(s * .5, -s * .35); g.stroke();
      g.fillStyle = '#3a2f26'; g.beginPath(); g.arc(0, -s * 1.25, s * .25, 0, 7); g.fill(); if (!empty) { g.fillStyle = col; g.fillRect(-s * .35, -s * 1.05, s * .5, s * .3); }
    } else if (tool === 'truck') {
      g.fillStyle = '#5a6a58'; g.fillRect(-s * 1.1, -s * 1.1, s * 1.5, s * .8); g.fillStyle = '#44503f'; g.fillRect(s * (dir < 0 ? -1.7 : .4), -s * .95, s * 1.3, s * .65); g.fillStyle = '#111'; for (const px of [-.6, .1, .8]) { g.beginPath(); g.arc(s * px, -s * .25, s * .22, 0, 7); g.fill(); }
      if (!empty) { g.fillStyle = col; g.fillRect(-s * .9, -s * 1.4, s * 1.1, s * .35); }
    } else if (tool === 'boat') {
      g.fillStyle = '#4a4a55'; g.beginPath(); g.moveTo(-s * 1.4, -s * .4); g.lineTo(s * 1.4, -s * .4); g.lineTo(s, 0); g.lineTo(-s, 0); g.fill(); g.fillStyle = '#d8d0c0'; g.fillRect(-s * .3, -s * 1.1, s * .6, s * .7); g.fillStyle = '#333'; g.fillRect(s * .1, -s * 1.7, s * .2, s * .6);
    } else if (tool === 'train') {
      g.fillStyle = '#2f2f38'; for (let k = 0; k < 4; k++) g.fillRect(-s * 2.2 + k * s * 1.2, -s * 1.0, s * 1.05, s * .75); g.fillStyle = '#1a1a1f'; g.fillRect(s * 2.0, -s * 1.3, s * .8, s * 1.0);
    }
    g.restore();
  }
  function drawOverlay(cv, G2, UIST, t) {
    try {
      const city = G2 && G2.cities && G2.cities[G2.p.city]; if (!city) return;
      trackTech();
      const g = cv.getContext('2d'), W = cv.width, H = cv.height, now = performance.now(), low = !!(UIST && UIST.reduce);
      if (st.id !== city.id) { st.id = city.id; st.cars = []; st.seed = (city.seed || 1) * 7 + 13; }
      const dt = Math.min(100, now - (st.last || now)); st.last = now;
      const sz = Math.max(9, Math.min(24, (Object.values(POS)[0] && Object.values(POS)[0].hw || 24) * .6));
      ensure(city, W, H, now, low);
      // 공사 자재 더미(진척이 오를수록 줄어듦)
      const cons = (window.ConSite1208 && ConSite1208.consOf) ? ConSite1208.consOf(city) : [];
      for (const e of cons) {
        const pp = POS[e.b]; const bc = city.bc && city.bc[e.b]; if (!pp || !bc) continue;
        const pr = Math.max(0, Math.min(1, (today() - bc.d0) / bc.dur)); const left = 1 - pr; if (left <= 0.02) continue;
        const roof = BUILD[e.b] && BUILD[e.b].roof, cols = roof === 'giwa' ? [ITEM.wood, ITEM.tile, ITEM.stone] : [ITEM.wood, ITEM.soil, ITEM.stone];
        const n = Math.max(1, Math.round(left * 9));
        const pim = IMG && IMG[SPR.pile || 'lg_pile']; if (pim && pim.complete && pim.naturalWidth > 0) for (let i = 0; i < n && i < 6; i++) { g.drawImage(pim, pp.x + pp.hw * (1.0 + (i % 3) * .28), pp.y + pp.hh * (.5 - Math.floor(i / 3) * .35), sz * .9, sz * .6); }
        if (false) for (let i = 0; i < n; i++) { g.fillStyle = cols[i % 3]; const bx = pp.x + pp.hw * (1.0 + (i % 3) * .28), by = pp.y + pp.hh * (.8 - Math.floor(i / 3) * .35); g.fillRect(bx, by, sz * .55, sz * .32); }
        if (art('crane') && window.Crane1209 && Crane1209.has && Crane1209.has(city.id)) {   // 거중기: 대들보 + 매달린 짐
          g.strokeStyle = '#6a4a2a'; g.lineWidth = Math.max(2, sz * .14); g.beginPath(); g.moveTo(pp.x - pp.hw * 1.3, pp.y + pp.hh * .9); g.lineTo(pp.x - pp.hw * .9, pp.y - pp.hh * 1.8); g.lineTo(pp.x + pp.hw * .2, pp.y - pp.hh * 1.8); g.stroke();
          const sw = Math.sin(now / 700) * sz * .25; g.beginPath(); g.moveTo(pp.x + pp.hw * .2, pp.y - pp.hh * 1.8); g.lineTo(pp.x + pp.hw * .2 + sw, pp.y - pp.hh * 1.0); g.stroke(); g.fillStyle = ITEM.wood; g.fillRect(pp.x + pp.hw * .2 + sw - sz * .3, pp.y - pp.hh * 1.0, sz * .6, sz * .3);
        }
      }
      // 운반자 갱신·그리기
      let drawn = 0;
      for (let i = st.cars.length - 1; i >= 0; i--) {
        const c = st.cars[i];
        // 끝점은 매 프레임 최신 위치로(건물이 다시 배치돼도 따라감)
        let A = c.ai, B = c.bi; if (c.cons && POS[c.cons]) B = POS[c.cons];
        const k = (now - c.t0) / c.dur;
        if (k >= 1) { if (!c.back) { c.back = true; c.t0 = now; c.dur *= .8; continue; } else { st.cars.splice(i, 1); continue; } }
        const from = c.back ? B : A, to = c.back ? A : B;
        const x = from.x + (to.x - from.x) * k, y = from.y + (to.y - from.y) * k;
        if (x < -40 || x > W + 40 || y < -40 || y > H + 40) continue;     // 보이는 곳만
        figure(g, c, x, y, sz, to.x - from.x, c.tool, c.it, c.back);
        drawn++;
      }
      // 철도·기차: 철도 기술 + 철도역 있는 고을이면 아래쪽 선로를 가로지름
      if (have('train') && art('train') && city.bld && city.bld.indexOf('station') >= 0) {
        const per = 9000, kk = (now % per) / per; const y = H * .93; g.strokeStyle = 'rgba(60,50,40,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
        figure(g, null, -sz * 3 + (W + sz * 6) * kk, y, sz * .9, 1, 'train', 'goods', false);
      }
      window.Logistics1210.stat = { cars: st.cars.length, drawn };
    } catch (e) { console.warn('logistics1210', e); }
  }
  if (typeof drawTown === 'function') {
    const _dt = drawTown;
    drawTown = function (cv, G2, UIST, t) { const r = _dt.apply(this, arguments); drawOverlay(cv, G2, UIST, t); return r; };
  }

  /* ---- 운반이 빨라지는 효과를 값에 반영(임시 TUNE 한 곳) ----
     월 결산 때 고을 세수(monthly 의 tax 와 같은 식, 산업혁명 2배는 제외)에 기술별 가산을 더한다. 그림이 없어 화면에 안 나와도 효과는 기술을 얻는 즉시 적용. */
  const TUNE = { breed: 0.03, road: 0.05, furnace: 0.03, railroad: 0.08, steamship: 0.05, industry: 0.04, cap: 0.20 };
  function speedBonus(city) {
    let b = 0; const L = (G.p.lg1210 || {}).tech || {};
    for (const k in TUNE) { if (k === 'cap') continue; if (!techs().includes(k)) continue; if (k === 'steamship' && !(city.bld && city.bld.indexOf('port') >= 0)) continue; if (k === 'railroad' && !(city.bld && city.bld.indexOf('station') >= 0)) continue; b += TUNE[k]; }
    return Math.min(TUNE.cap, b);
  }
  if (typeof monthly === 'function') {
    const _m = monthly;
    monthly = function () {
      const before = G.p.money; const r = _m.apply(this, arguments);
      try {
        let extra = 0;
        for (const c of Object.values(G.cities)) if (c.owner === 'player') {
          const base = c.pop / POPK / 65 * (0.4 + c.biz / 90 + c.agri / 120); extra += base * speedBonus(c);
        }
        extra = Math.round(extra); if (extra > 0) { G.p.money += extra; if (G.news) G.news.push('운반 개선으로 월 수입 +' + extra + '냥'); }
      } catch (e) { console.warn('logistics1210 monthly', e); }
      return r;
    };
  }
  window.Logistics1210 = { TUNE, speedBonus, TOOLS, SPR, have, flows: () => { try { const c = G.cities[G.p.city]; return flows(c, 1200, 700); } catch (e) { return []; } }, stat: {} };
})();
