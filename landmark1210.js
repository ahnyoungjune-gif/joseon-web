/* ==== landmark1210.js (12/10 오너, 항목 261): 명소 카드·비석은 명소 건물을 눌러야만 ====
   - 도시 도착·게임 시작·?test=lord 로는 명소 카드를 주지 않는다(memo1123 의 도착 검사는 껐다).
   - 마을 안 명소(도시에서 가까운 것): 마을 화면 왼쪽 아래에 명소 건물 칸(그림+이름표). 누르면 그때 카드와 비석 한 번.
   - 마을 밖 명소: 전략 지도에 흐린 「?」 칸. 누르면 이동(날짜·체력), 도착하면 그 자리에 명소 건물이 보이고, 그 건물을 눌러야 카드와 비석 한 번.
   - 도시에서 다른 도시로 이동하는 길 둘레에 명소가 있으면 「들르기(오른쪽) · 지나가기(왼쪽)」를 묻는다.
   - 탐험 직업만 넓은 반경. 숫자는 아래 TUNE 에서만 고친다(임시값).
   - 비석 창은 stele1124.js 가 카드 생기는 걸 보고 띄운다(체험판은 비석 파일이 없어 카드 알림만). */
(function () {
  'use strict';
  const TUNE = {
    TOWN_R: 0.12,            // 도시에서 이 거리(도) 안 명소 = 마을 안 명소
    PASS_R: 0.06,            // 이동 경로가 지나는 칸 자체(도)
    PASS_R_EXPL: 0.30,       // 탐험 직업은 경로 옆 1칸 정도
    EXPLORERS: ['explorer', 'cartog', 'natural', 'tiger', 'wood'],   // 탐험 직업(직업표에서 탐험 성격) — 임시
    KM_PER_DAY: 40, STA_PER_DAY: 3, MAX_DAYS: 12,
    RUMOR_N: 2,              // 주막 한 번에 소문으로 알려 주는 명소 수
    MARK_PX: 9,
    SHOW_R: 3.0, SHOW_R_EXPL: 6.0     // 지도에 흐린 ? 로 보이는 반경(도): 내 도시 둘레만(전부 보이면 어지럽다)
  };
  window.LM1210_TUNE = TUNE;
  const $ = s => document.querySelector(s);
  const ok = () => typeof G !== 'undefined' && G && G.p && window.M23_LM && window.M23;
  const LI = () => Math.max(0, ['ko', 'en', 'ja', 'zh-CN', 'zh-TW'].indexOf(window.M23.LG));
  const nameOf = x => { const a = String(x[1]).split('|'); return a[LI()] || a[1] || a[0]; };
  const S = () => { if (!G.p.m23lm) G.p.m23lm = {}; return G.p.m23lm; };
  const km = (la1, lo1, la2, lo2) => Math.hypot((la1 - la2) * 111, (lo1 - lo2) * 111 * Math.cos(la1 * Math.PI / 180));
  const dd = (la1, lo1, la2, lo2) => Math.hypot(la1 - la2, (lo1 - lo2) * Math.cos(la1 * Math.PI / 180));
  const yearOk = x => !(x[4] > 0) || x[4] <= G.y;   // 그 해에 이미 있던 명소만(생긴 해 x[4]); 없어진 해 표는 LM1210_GONE 에 따로
  // 불타거나 헐려 없던 기간 [시작해, 끝해] (아는 것만; 지금도 있는 것은 비움). 임진왜란 1592 소실 → 중건
  window.LM1210_GONE = window.LM1210_GONE || { gbg: [[1592, 1867]], cdg: [[1592, 1609]], ckg: [[1592, 1615]], jmy: [[1592, 1607]] };
  const alive = x => yearOk(x) && !(window.LM1210_GONE[x[0]] || []).some(r => G.y >= r[0] && G.y <= r[1]) && (typeof window.LM_VIS1211 !== 'function' || window.LM_VIS1211(x)); /* arch1211 숨은 명소 */
  const HEARD = () => { if (!G.p.lm1210) G.p.lm1210 = { heard: {} }; return G.p.lm1210.heard; };   // 소문·길가에서 알게 된 명소(흐린 ?)
  const hasArt = x => { const i = window.M23_LM.indexOf(x); if (i < 0) return false; if (i < 84) return true; return /^hQ\d+$/.test(x[0]) && !!window.lmArt1123 && /sheet_/.test(lmArt1123(x[0], i) || ''); };
  const fbSpr = x => { const n = String(x[1]).split('|')[0]; return /궁|사당|묘|사$|절|암$|탑/.test(n) ? 'mansion' : /성균|서원|향교|학/.test(n) ? 'academy' : 'gwana'; };
  const artCss = x => hasArt(x) && window.lmArt1123 ? lmArt1123(x[0], window.M23_LM.indexOf(x)) : 'background-image:url(img/' + fbSpr(x) + '.webp);background-size:contain;background-repeat:no-repeat;background-position:center';
  const isExpl = () => { try { return TUNE.EXPLORERS.includes(G.p.prof); } catch (e) { return false; } };

  /* ---------- 마을 안/밖 구분 (한 번 계산) ---------- */
  let TOWNMAP = null, TG = null;
  function classify() {
    if (TOWNMAP && TG === G) return TOWNMAP; TG = G; TOWNMAP = {};
    const cs = Object.values(G.cities);
    for (const x of window.M23_LM) {
      let best = null, bd = 1e9;
      for (const c of cs) { const d = dd(x[2], x[3], c.lat, c.lon); if (d < bd) { bd = d; best = c; } }
      TOWNMAP[x[0]] = bd <= TUNE.TOWN_R ? best.id : null;
    }
    return TOWNMAP;
  }

  /* ---------- 카드 주기(누른 뒤에만) ---------- */
  function grant(x) {
    try {
      const s = S(); if (s[x[0]]) return false;
      s[x[0]] = { y: G.y, m: G.m };
      const L = window.M23.L, nm = nameOf(x);
      G.news.push('!' + L('lmGot', nm));
      const i = window.M23_LM.indexOf(x);
      if (window.CardPop1126) CardPop1126('lm', nm, window.lmArt1123 ? lmArt1123(x[0], i) : '', () => { if (window.m23CardView) m23CardView(window.M23_LM, i, y => nameOf(y), () => true); });
      else if (typeof toast === 'function') toast(L('lmGot', nm), 4000);
      try { refresh(); } catch (e) { }   // 카드가 생긴 걸 stele1124 가 바로 보고 비석을 띄우게
      return true;
    } catch (e) { console.error('[landmark1210]', e); return false; }
  }

  /* ---------- 마을 안: 명소 건물 칸 ---------- */
  // 고을 그림 땅의 빈 칸(길·집·건물·나무가 없는 칸)을 안쪽부터 고르게 골라 화면 자리로 바꾼다 — render.js drawTown 과 같은 투영
  function freeSpots(cv, n) {
    try {
      const L = UI.layout, N = TOWN.N, dpr = cv._dpr || 1, W = cv.width, H = cv.height;
      const sc = Math.min(W / (N * 64 + 30), H / (N * 32 + 110)), hw = 32 * sc, hh = 16 * sc, ox = W / 2, oy = (H - N * 2 * hh) / 2 + 30 * sc;
      const P = (gx, gy) => [ox + (gx - gy) * hw, oy + (gx + gy) * hh];
      const occ = new Set(), K = (a, b) => a + ',' + b;
      for (const o of L.objs) { const cx = Math.floor(o.gx), cy = Math.floor(o.gy), r = o.type === 'b' ? 1 : 0; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) occ.add(K(cx + a, cy + b)); }
      const cells = [];
      for (let i = 1; i < N - 1; i++) for (let j = 1; j < N - 1; j++) {
        if (occ.has(K(i, j))) continue; let road = false; try { road = L.road.has(typeof key === 'function' ? key(i, j) : K(i, j)); } catch (e) { }
        if (!road) cells.push([i, j]);
      }
      const pick = [], c0 = (N - 1) / 2;
      cells.sort((a, b) => Math.hypot(a[0] - c0, a[1] - c0) - Math.hypot(b[0] - c0, b[1] - c0));
      for (const c of cells) { if (pick.length >= n) break; if (pick.every(q => Math.hypot(q[0] - c[0], q[1] - c[1]) >= 2.2)) pick.push(c); }
      for (const c of cells) { if (pick.length >= n) break; if (!pick.includes(c)) pick.push(c); }
      const off = [cv.offsetLeft, cv.offsetTop];
      return pick.map(c => { const q = P(c[0] + 0.5, c[1] + 0.5); return [off[0] + q[0] / dpr, off[1] + q[1] / dpr + hh / dpr]; });
    } catch (e) { console.error('[landmark1210 spots]', e); return []; }
  }

  function townPanel() {
    let p = $('#lm1210-town');
    if (!ok() || typeof UI === 'undefined' || UI.mode !== 'town' || $('#game') && $('#game').hidden) { if (p) p.style.display = 'none'; return; }
    const cid = G.p.city, tm = classify(), s = S();
    const list = window.M23_LM.filter(x => tm[x[0]] === cid && !s[x[0]] && alive(x));
    if (!list.length) { if (p) p.style.display = 'none'; return; }
    const cv = $('#view'); if (!cv) return;
    if (!UI.layout || String(UI.layoutFor || '').indexOf(cid + ':') !== 0) return;   // 고을 그림 배치가 만들어진 뒤에만
    if (!p) { p = document.createElement('div'); p.id = 'lm1210-town'; p.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;z-index:5;pointer-events:none'; cv.parentElement.appendChild(p); }
    const sig = cid + ':' + list.map(x => x[0]).join(',') + ':' + cv.width + 'x' + cv.height + ':' + (UI.layoutFor || '');
    if (p._sig !== sig) {
      p._sig = sig; p.innerHTML = '';
      // 고을 그림 바닥(아랫쪽 땅)에 건물처럼 흩어 세운다. 자리는 명소 id 로 정해져 늘 같다.
      const spots = freeSpots(cv, list.length);
      list.forEach((x, k) => {
        const sl = spots[k] || [50, 70];
        const t = document.createElement('div'); t.className = 'lm1210-b';
        t.style.cssText = 'position:absolute;left:' + sl[0] + 'px;top:' + sl[1] + 'px;transform:translate(-50%,-100%);pointer-events:auto;cursor:pointer;text-align:center;width:72px;font:700 12px "Gowun Batang",serif;color:#fff2d0;text-shadow:0 1px 3px #000;filter:drop-shadow(0 3px 4px #000a)';
        const im = document.createElement('div'); im.style.cssText = 'width:72px;height:60px;background-color:transparent;background-image:url(img/' + fbSpr(x) + '.webp);background-size:contain;background-repeat:no-repeat;background-position:center bottom';   // 사진 조각 대신 배경 없는 건물 그림(그림봇의 명소 건물 그림이 오면 바꿈)
        const lb = document.createElement('div'); lb.textContent = '?'; lb.style.cssText = 'margin-top:1px;background:#000a;border-radius:8px;padding:0 7px;display:inline-block';
        t.appendChild(im); t.appendChild(lb); t.addEventListener('click', e => { e.stopPropagation(); grant(x); }); p.appendChild(t);
      });
    }
    p.style.display = 'block';
  }

  /* ---------- 마을 밖: 전략 지도 표시 ---------- */
  function outList(all) { const tm = classify(), s = S(), h = HEARD(); return window.M23_LM.filter(x => !tm[x[0]] && !s[x[0]] && alive(x) && (all || h[x[0]])); }   // 못 찾은 명소는 지도에 안 보이고, 소문·길가에서 알게 된 것만 흐린 ?
  if (typeof drawMap === 'function') {
    const _dm = drawMap;
    drawMap = function (cv, Gobj, UIST) {
      _dm.apply(this, arguments);
      try {
        if (!ok() || typeof CAM === 'undefined') return;
        const g = cv.getContext('2d'), W = cv.width, H = cv.height, dpr = cv._dpr || 1, z = CAM.z * dpr;
        g.setTransform(z, 0, 0, z, W / 2 - CAM.x * z, H / 2 - CAM.y * z);
        const k = 1 / CAM.z, vx0 = CAM.x - W / 2 / z - 30 * k, vx1 = CAM.x + W / 2 / z + 30 * k, vy0 = CAM.y - H / 2 / z - 30 * k, vy1 = CAM.y + H / 2 / z + 30 * k;
        const r = TUNE.MARK_PX * k; g.font = '700 ' + (11 * k) + 'px "Gowun Batang",serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        for (const x of outList()) {
          const px = wx(x[3]), py = wy(x[2]) - elevAt(x[3], x[2]) * MAP.EH; if (px < vx0 || px > vx1 || py < vy0 || py > vy1) continue;
          g.fillStyle = 'rgba(30,20,10,.38)'; g.strokeStyle = 'rgba(255,240,200,.55)'; g.lineWidth = 1 * k;
          g.beginPath(); g.arc(px, py, r, 0, 6.283); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,240,200,.8)'; g.fillText('?', px, py + 0.5 * k);
        }
      } catch (e) { if (!window.__lm1210err) { window.__lm1210err = 1; console.error('[landmark1210 map]', e); } }
    };
  }
  function mapHit(cv, sx, sy) {
    const [wx0, wy0] = screenToWorld(cv, sx, sy), rr = (TUNE.MARK_PX + 6) / CAM.z;
    let best = null, bd = rr;
    for (const x of outList()) { const px = wx(x[3]), py = wy(x[2]) - elevAt(x[3], x[2]) * MAP.EH, d = Math.hypot(px - wx0, py - wy0); if (d < bd) { bd = d; best = x; } }
    return best;
  }

  /* ---------- 명소 칸으로 가기 · 도착한 건물 · 돌아오기 ---------- */
  function daysTo(x) { const c = G.cities[G.p.city]; return Math.max(1, Math.min(TUNE.MAX_DAYS, Math.ceil(km(c.lat, c.lon, x[2], x[3]) / TUNE.KM_PER_DAY))); }
  async function visit(x, asked) {
    const days = daysTo(x), sta = days * TUNE.STA_PER_DAY, back = days;
    if (G.p.sta < sta + 5) { try { await say('몸이 너무 지쳐 그리로 갈 수 없다. 쉬어야 한다.'); } catch (e) { } return false; }
    if (!asked) { const k = await ask('이 칸(?)으로 가시겠습니까? (' + days + '일 · 체력 ' + sta + ')', ['취소', '가기']); if (k !== 1) return false; }
    UI.busy = true; try { closeWin(); } catch (e) { }
    try { G.p.sta = Math.max(0, G.p.sta - sta); await passDays(days); } finally { UI.busy = false; }
    try { let nc = null, nd = 1e9; for (const c of Object.values(G.cities)) { const d = dd(x[2], x[3], c.lat, c.lon); if (d < nd) { nd = d; nc = c; } } if (nc && typeof fogMark === 'function') fogMark(nc.id); } catch (e) { }   // 걸어서 닿은 땅 둘레는 안개가 걷힌다(뒤 지도가 비어 보이지 않게)
    try { CAM.x = wx(x[3]); CAM.y = wy(x[2]) - elevAt(x[3], x[2]) * MAP.EH; } catch (e) { }   // 도착 칸이 화면에 보이게(뒤 지도 그대로)
    await arrival(x, back);
    return true;
  }
  function arrival(x, backDays) {
    return new Promise(res => {
      // 뒤 지도는 그대로 보이게: 어두운 막 없이, 가운데 작은 창만 둔다(창 밖은 눌림이 지도로 통과)
      const o = document.createElement('div'); o.id = 'lm1210-arr'; o.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:9998;display:flex;align-items:center;justify-content:center;pointer-events:none;font-family:"Gowun Batang",serif;color:#fff2d0';
      const box = document.createElement('div'); box.style.cssText = 'pointer-events:auto;width:min(70vw,320px);background:rgba(32,22,12,.92);border:2px solid #c9a86a;border-radius:10px;padding:12px;box-shadow:0 6px 24px #000a;display:flex;flex-direction:column;gap:8px;align-items:center';
      const t = document.createElement('div'); t.textContent = '?'; t.style.cssText = 'font-size:20px;font-weight:700'; box.appendChild(t);
      const im = document.createElement('div'); im.style.cssText = 'width:100%;height:min(40vw,190px);border-radius:6px;cursor:pointer;background-color:transparent;' + artCss(x); box.appendChild(im);
      const h = document.createElement('div'); h.textContent = '눈앞에 건물이 서 있다. 눌러서 살펴보자.'; h.style.cssText = 'font-size:13px'; box.appendChild(h);
      const row = document.createElement('div'); row.style.cssText = 'width:100%;display:flex;justify-content:flex-start';
      const bk = document.createElement('button'); bk.textContent = '돌아가기 (' + backDays + '일)'; bk.style.cssText = 'padding:6px 14px;font-size:14px'; row.appendChild(bk); box.appendChild(row);   // 뒤로는 창 안 왼쪽 아래
      im.addEventListener('click', () => { t.textContent = nameOf(x); h.textContent = '둘러보았다.'; grant(x); });
      bk.addEventListener('click', async () => { o.remove(); try { UI.busy = true; await passDays(backDays); } finally { UI.busy = false; } try { refresh(); } catch (e) { } res(); });
      o.appendChild(box); document.body.appendChild(o);
    });
  }

  /* ---------- 지도 눌림 가로채기(명소 칸) ---------- */
  function bind() {
    const cv = $('#view'); if (!cv || cv.__lm1210) return !!cv; cv.__lm1210 = 1; let dn = null;
    cv.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY]; }, true);
    cv.addEventListener('pointerup', e => {
      try {
        if (!ok() || UI.mode !== 'map' || UI.busy || UI.foundMode || !dn) return;
        if (Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 6) return;
        const r = cv.getBoundingClientRect(), x = mapHit(cv, e.clientX - r.left, e.clientY - r.top); if (!x) return;
        e.stopImmediatePropagation(); e.preventDefault(); visit(x, false);
      } catch (er) { console.error('[landmark1210]', er); }
    }, true);
    return true;
  }

  /* ---------- 이동 도중 길가 명소: 들르기(오른쪽) · 지나가기(왼쪽) ---------- */
  function nearPath(pathIds, rad) {
    const pts = pathIds.map(id => G.cities[id]).filter(Boolean), tm = classify(), s = S(), out = [];
    for (const x of window.M23_LM) {
      if (tm[x[0]] || s[x[0]] || !alive(x)) continue; let best = 1e9;
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], n = 12;
        for (let t = 0; t <= n; t++) best = Math.min(best, dd(x[2], x[3], a.lat + (b.lat - a.lat) * t / n, a.lon + (b.lon - a.lon) * t / n));
      }
      if (best <= rad) out.push([best, x]);
    }
    return out.sort((p, q) => p[0] - q[0]).map(p => p[1]);
  }
  if (typeof travel === 'function' && typeof findPath === 'function') {
    const _tr = travel;
    travel = async function (to) {
      try {
        if (ok() && !window.__lmSkip) {
          const r = findPath(G.p.city, to);
          if (r) {
            const list = nearPath(r.path, isExpl() ? TUNE.PASS_R_EXPL : TUNE.PASS_R).slice(0, 2);
            for (const x of list) {
              HEARD()[x[0]] = 1;
              const k = await ask('길을 가다 길가에서 무언가 눈에 띈다. 들러 보시겠습니까? (' + daysTo(x) + '일)', ['지나가기', '들르기']);
              if (k === 1) await visit(x, true);
            }
          }
        }
      } catch (e) { console.error('[landmark1210 pass]', e); }
      return _tr.apply(this, arguments);
    };
  }

  /* ---------- 주막 소문: 둘레 명소 한두 곳을 흐린 ?로 알려 준다 ---------- */
  if (typeof openBuilding === 'function') {
    const _ob = openBuilding;
    openBuilding = function (id) {
      try {
        if (ok() && /tavern|inn|jumak/.test(String(id))) {
          const c = G.cities[G.p.city], tm = classify(), s = S(), h = HEARD(), R = isExpl() ? TUNE.SHOW_R_EXPL : TUNE.SHOW_R;
          const cand = window.M23_LM.filter(x => !tm[x[0]] && !s[x[0]] && !h[x[0]] && alive(x) && dd(x[2], x[3], c.lat, c.lon) <= R).sort(() => Math.random() - .5).slice(0, TUNE.RUMOR_N);
          if (cand.length) { cand.forEach(x => { h[x[0]] = 1; }); try { toast('주막에서 이 근처에 볼만한 곳이 있다는 소문을 들었다. 지도에 흐린 ?가 생겼다.', 4500); } catch (e) { } }
        }
      } catch (e) { }
      return _ob.apply(this, arguments);
    };
  }
  if (typeof toast === 'function') {   // 게임 중 알림은 화면 정중앙(msgcenter1126 규칙)
    const _to = toast;
    toast = function () { const r = _to.apply(this, arguments); try { const el = document.getElementById('toast'); if (el) { for (const k of ['top', 'bottom', 'left', 'transform', 'text-align', 'max-width', 'white-space']) el.style.removeProperty(k); /* 12/11 지도발견4: 자리·크기는 msgcenter1126.js 한 곳(모든 언어 같게). 한국어판에만 박히던 글자 칸 속성을 걷음 */ } } catch (e) { } return r; };
  }
  /* ---------- 뼈대 ---------- */
  let n = 0; const iv = setInterval(() => { if (bind() || ++n > 120) { if (n > 120) clearInterval(iv); } }, 500);
  setInterval(() => { try { townPanel(); } catch (e) { } }, 500);
  window.LM1210 = { spots: freeSpots, heard: HEARD, near: nearPath, hasArt, noArt: () => window.M23_LM.filter(x => !hasArt(x)).map(x => [x[0], String(x[1]).split('|')[0], x[4]]), grant: id => { const x = window.M23_LM.find(y => y[0] === id); return x ? grant(x) : false; }, visit: id => { const x = window.M23_LM.find(y => y[0] === id); return x ? visit(x, true) : false; }, outList, classify };
})();
