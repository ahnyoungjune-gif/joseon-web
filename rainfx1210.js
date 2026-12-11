/* ==== rainfx1210.js (12/10 오너): 비 올 때 마을 사람 반응(2D, 안드로이드판·체험판 2D 마을) ====
   예전엔 비가 오면 모두 똑같이 지우산을 썼다. 이제 사람마다(걷는 사람 번호 w.c 로 정해져 늘 같음):
   지우산 · 손으로 머리 가리기 · 웅크려 걷기 · 뛰어가기(빠르게, 몸이 앞으로 기욺). 모두 옷 색이 비에 젖어 짙어진다.
   3D판(설계봇1)과 맞출 행동 목록: umbrella / hands_over_head / hunch / run_for_cover / wet_dark.
   숫자는 TUNE 에서만 고친다(임시). 전투 장면은 아직(2D 전투 그림 함수는 따로).
   12/10 추가: 신분별 비 가림 — 양반·부녀자 일부는 지우산(걷는다), 서민은 삿갓·도롱이 또는 머리 가리기·웅크림·뛰어가기.
   뛰어가는 사람은 건물 처마 밑에 닿으면 멈춰 서고, 사람마다 한 번 투덜거린다(짧은 말풍선). 대사는 설계봇1 목록이 오면 맞춘다(임시 목록). */
(function () {
  'use strict';
  const TUNE = { UMB_UPPER: 0.45, HAT_COMMON: 0.45, P_COVER: 0.34, P_HUNCH: 0.33, DARK: 0.80, HUNCH_SCALE: 0.90, RUN_SPEED: 1.8, RUN_LEAN: 0.17, GRUMBLE_P: 0.7, GRUMBLE_MS: 2600, SHELTER_PAD: 0.35 };
  window.RAINFX1210_TUNE = TUNE;
  const LINES = ['에이, 비가 오네.', '옷 다 젖겠네.', '하필 오늘 비냐.', '쯧, 빨래는 다 틀렸군.', '비 피할 데가 없나.', '장마철이라 지긋지긋해.', '아이고, 이 비에 어디 가라고.', '발이 다 젖었네.'];
  const rainy = () => { try { return typeof townRainy === 'function' && townRainy(); } catch (e) { return false; } };
  const upper = w => /yangban|woman|gisaeng/.test(String(w && w.k));
  // 사람마다 정해진 반응: umbrella(지우산: 양반·부녀자 일부) · gat(삿갓+도롱이: 서민 일부) · cover · hunch · run
  const kind = w => {
    const c = (w && w.c != null) ? w.c : 0.5, u = (c * 37.7) % 1;
    if (upper(w)) { if (u < TUNE.UMB_UPPER) return 'umbrella'; const v = (u - TUNE.UMB_UPPER) / (1 - TUNE.UMB_UPPER); return v < 0.4 ? 'cover' : v < 0.7 ? 'hunch' : 'run'; }
    if (u < TUNE.HAT_COMMON) return 'gat'; const v = (u - TUNE.HAT_COMMON) / (1 - TUNE.HAT_COMMON); return v < TUNE.P_COVER ? 'cover' : v < TUNE.P_COVER + TUNE.P_HUNCH ? 'hunch' : 'run';
  };
  window.RAINFX1210_KIND = kind;
  if (typeof drawUmbrella === 'function') {
    const _du = drawUmbrella;
    drawUmbrella = function (g, x, top, R, c) {
      const k = kind({ c, k: window.__rfxK });
      if (k === 'umbrella') return _du.apply(this, arguments);
      if (k === 'gat') {   // 삿갓(원뿔 모자) + 도롱이(짚 어깨 덮개)
        g.save(); g.fillStyle = '#c9a766'; g.strokeStyle = '#6b4a22'; g.lineWidth = Math.max(1, R * 0.05);
        g.beginPath(); g.moveTo(x - R * 0.95, top + R * 1.25); g.lineTo(x, top + R * 0.35); g.lineTo(x + R * 0.95, top + R * 1.25); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#a58545'; g.beginPath(); g.moveTo(x - R * 0.7, top + R * 1.9); g.lineTo(x - R * 0.45, top + R * 1.3); g.lineTo(x + R * 0.45, top + R * 1.3); g.lineTo(x + R * 0.7, top + R * 1.9); g.closePath(); g.fill(); g.stroke();
        g.restore(); return;
      }
      if (k === 'cover') {
        g.save(); g.strokeStyle = '#e0b890'; g.lineCap = 'round'; g.lineWidth = Math.max(2, R * 0.14);
        g.beginPath(); g.moveTo(x - R * 0.55, top + R * 1.15); g.quadraticCurveTo(x - R * 0.55, top + R * 0.45, x - R * 0.05, top + R * 0.5); g.stroke();
        g.beginPath(); g.moveTo(x + R * 0.55, top + R * 1.15); g.quadraticCurveTo(x + R * 0.55, top + R * 0.45, x + R * 0.05, top + R * 0.5); g.stroke();
        g.restore();
      }
    };
  }
  function bubble(g, x, y, txt, fs) {
    g.save(); g.font = '700 ' + fs + 'px "Gowun Batang",serif'; const tw = g.measureText(txt).width, pad = 6, bh = fs + 8;
    g.fillStyle = 'rgba(255,248,230,.95)'; g.strokeStyle = '#6b4a22'; g.lineWidth = 1.2;
    g.beginPath(); g.rect(x - tw / 2 - pad, y - bh, tw + pad * 2, bh); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + 4, y); g.lineTo(x, y + 6); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#2a1a0c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, x, y - bh / 2); g.restore();
  }
  function sheltered(x, y, hh) {   // 건물 누름 칸(처마) 아래 가장자리에 닿았나
    try { for (const h of (UI.hits || [])) { if (!h.id || h.bs1209) continue; const padX = (h.x1 - h.x0) * TUNE.SHELTER_PAD; if (x > h.x0 - padX * 0.2 && x < h.x1 + padX * 0.2 && y > h.y1 - hh * 1.2 && y < h.y1 + hh * 0.8) return true; } } catch (e) { }
    return false;
  }
  if (typeof sprPerson === 'function') {
    const _sp = sprPerson;
    sprPerson = function (g, w, x, y, hh, t, still) {
      try { if (window.__pfeet && w && Math.abs(w.sp) > 0.05) window.__pfeet.push([x, y]); } catch (e) { }
      if (!rainy()) { if (w) { if (w.__sp0 != null) { w.sp = w.__sp0; w.__sp0 = null; } w.__said = false; w.__shel = false; } return _sp.apply(this, arguments); }
      const k = kind(w); window.__rfxK = w && w.k;
      if (w) {
        if (k === 'run') {   // 뛰어가다가 처마 밑에 닿으면 멈춰 선다
          if (w.__sp0 == null && !w.talk) w.__sp0 = w.sp;
          if (w.__sp0 != null && !w.talk) { if (!w.__shel && sheltered(x, y, hh)) w.__shel = true; w.sp = w.__shel ? 1e-6 * (w.__sp0 < 0 ? -1 : 1) : w.__sp0 * TUNE.RUN_SPEED; }
        } else if (w.__sp0 != null) { w.sp = w.__sp0; w.__sp0 = null; }
        if (!w.__said) { w.__said = true; if (((w.c * 91.7) % 1) < TUNE.GRUMBLE_P) { w.__say = { t0: t + ((w.c * 53.1) % 1) * 4000, txt: LINES[Math.floor(((w.c * 19.9) % 1) * LINES.length)] }; } else w.__say = null; }
      }
      g.save(); let r;
      try {
        const sheltering = w && w.__shel;
        const lean = (k === 'run' && !sheltering) ? TUNE.RUN_LEAN * (w && w.sp < 0 ? -1 : 1) : 0, sy = ((k === 'hunch' || k === 'cover') || sheltering) ? TUNE.HUNCH_SCALE : 1;
        g.translate(x, y); if (lean) g.rotate(lean); g.scale(1, sy); g.translate(-x, -y);
        try { g.filter = 'brightness(' + TUNE.DARK + ') saturate(1.05)'; } catch (e) { }
        r = _sp.apply(this, arguments);
      } finally { try { g.filter = 'none'; } catch (e) { } g.restore(); }
      try { const sy2 = w && w.__say; if (sy2 && t >= sy2.t0 && t < sy2.t0 + TUNE.GRUMBLE_MS) bubble(g, x, y - hh * 2.9, sy2.txt, Math.max(11, Math.min(15, hh * 0.65))); } catch (e) { }
      return r;
    };
  }

  /* ---------- 비 그친 뒤 물웅덩이(2D): 흙길 안쪽 낮은 곳에만, 불규칙한 모양, 주변 흙보다 어두운 물빛에 하늘이 흐리게 비친다 ---------- */
  const PUD = { N: 12, GROW_MS: 20000, DRY_MS: 90000, off: window.RAINFX1210_NOPUD !== false };
  window.RAINFX1210_PUD = PUD;
  let rainSince = 0, rainEnd = 0, pudKey = '', pudSpots = [];
  window.__pfeet = [];
  const amount = now => {
    if (rainy()) { if (!rainSince) rainSince = now; rainEnd = 0; return Math.min(1, (now - rainSince) / PUD.GROW_MS) * 0.6; }
    if (rainSince) { rainEnd = now; rainSince = 0; }
    if (!rainEnd) return 0; return Math.max(0, 0.6 * (1 - (now - rainEnd) / PUD.DRY_MS));
  };
  function spots(L, N) {
    const key = L.objs.length + ':' + N; if (pudKey === key) return pudSpots; pudKey = key; pudSpots = []; window.__pudSpots = pudSpots;
    const R = (i, j) => L.road.has(i + ',' + j), cells = [];
    for (let i = 1; i < N - 1; i++) for (let j = 1; j < N - 1; j++) if (R(i, j) && (R(i + 1, j) + R(i - 1, j) + R(i, j + 1) + R(i, j - 1)) >= 4) cells.push([i, j]);   // 길 한복판(둘레가 모두 길)만
    let seed = 7919 + cells.length * 31; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    for (let n = 0; n < PUD.N && cells.length; n++) {
      const c = cells.splice(Math.floor(rnd() * cells.length), 1)[0], m = 9 + Math.floor(rnd() * 4), pts = [];
      const big = rnd() < 0.3 ? 1.0 : 0.55 + rnd() * 0.35, el = 0.6 + rnd() * 0.9, rot = rnd() * 6.283;
      for (let q = 0; q < m; q++) pts.push([q / m * 6.283, 0.6 + rnd() * 0.55]);   // 울퉁불퉁한 가장자리
      pudSpots.push({ gx: c[0] + 0.2 + rnd() * 0.6, gy: c[1] + 0.2 + rnd() * 0.6, big, el, rot, pts, p: rnd() });
    }
    return pudSpots;
  }
  const blob = (g, s, sx, sy, k) => { g.beginPath(); s.pts.forEach(([a, r], q) => { const A = a + s.rot, x = sx + Math.cos(A) * s.rx * r * k, y = sy + Math.sin(A) * s.ry * r * k * 0.75; q ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); };
  if (typeof drawTown === 'function' && !PUD.off) {
    const _dt2 = drawTown;
    drawTown = function (cv, Gobj, UIST, t) {
      const r = _dt2.apply(this, arguments);
      try {
        const a = amount(performance.now()); if (a <= 0.02 || !UIST.layout) { window.__pfeet.length = 0; return r; }
        const g = cv.getContext('2d'), W = cv.width, H = cv.height, N = TOWN.N;
        const sc = Math.min(W / (N * 64 + 30), H / (N * 32 + 110)), hw = 32 * sc, hh = 16 * sc, ox = W / 2, oy = (H - N * 2 * hh) / 2 + 30 * sc;
        g.save();
        for (const s of spots(UIST.layout, N)) {
          const x = ox + (s.gx - s.gy) * hw, y = oy + (s.gx + s.gy) * hh, k = Math.min(1, a * (0.5 + s.p) * 1.4);
          s.rx = hw * 0.95 * s.big * s.el; s.ry = hh * 0.8 * s.big * (2 - s.el) * 0.8; s.sx = x; s.sy = y; s.k = k;
          g.fillStyle = 'rgba(70,48,30,' + (0.34 * k) + ')'; blob(g, s, x, y, 1.28); g.fill();            // 젖어 짙어진 흙 테두리
          g.fillStyle = 'rgba(52,58,62,' + (0.72 * k) + ')'; blob(g, s, x, y, 1); g.fill();                 // 흙보다 어두운 물빛
          g.save(); blob(g, s, x, y, 1); g.clip();
          const gr = g.createLinearGradient(x, y - s.ry, x, y + s.ry); gr.addColorStop(0, 'rgba(150,168,184,' + (0.38 * k) + ')'); gr.addColorStop(0.6, 'rgba(110,122,132,' + (0.12 * k) + ')'); gr.addColorStop(1, 'rgba(40,38,34,' + (0.2 * k) + ')');
          g.fillStyle = gr; g.fillRect(x - s.rx * 1.5, y - s.ry * 1.5, s.rx * 3, s.ry * 3);                  // 하늘이 흐리게 비침
          g.fillStyle = 'rgba(30,24,20,' + (0.18 * k) + ')'; g.fillRect(x - s.rx * 0.5, y - s.ry * 0.9, s.rx * 0.6, s.ry * 1.2);   // 건물 그림자 흐릿
          g.restore();
        }
        for (const f of window.__pfeet) for (const s of pudSpots) {   // 밟으면 물이 튄다
          if (!s.sx || s.k < 0.15) continue; const dx = (f[0] - s.sx) / (s.rx * 0.9), dy = (f[1] - s.sy) / (s.ry * 0.9);
          if (dx * dx + dy * dy < 1) { const ph = (t / 70) % 6.283; g.fillStyle = 'rgba(205,220,232,.9)'; g.strokeStyle = 'rgba(205,220,232,.7)'; g.lineWidth = Math.max(1, sc * 0.8);
            for (let q = -3; q <= 3; q++) { const u = ((ph / 6.283) + q * 0.13 + 1) % 1, ax = f[0] + q * sc * 3.2, ay = f[1] - Math.sin(u * 3.14) * sc * 9; g.beginPath(); g.arc(ax, ay, Math.max(1.4, sc * 1.1), 0, 6.283); g.fill(); }
            g.beginPath(); g.ellipse(f[0], f[1], sc * 10 * (1 + ph % 1), sc * 4 * (1 + ph % 1), 0, 0, 6.283); g.stroke(); break; }
        }
        window.__pfeet.length = 0;
        g.restore();
      } catch (e) { if (!window.__pudErr) { window.__pudErr = 1; console.error('[rainfx pud]', e); } }
      return r;
    };
  }

  /* ---------- 비 올 때 동물 울음소리(소·말·개·닭·돼지): 설계봇1 weather_sound1210.js 의 동물 층만 쓴다(실제 녹음 CC0) ----------
     쿨다운(수십 초에 한 번)·거리 감쇠·효과음 볼륨은 그 모듈이 한다. 2D 마을엔 동물 그림이 없어 거리는 고정(마을 밖에서 들리는 소리). */
  const ANI = { on: !window.RAINFX1210_NOANIMALS, dist: { cow: 60, horse: 40, dog: 20, chicken: 8, pig: 30 } };
  window.RAINFX1210_ANI = ANI; window.__animalLog = [];
  let wsState = 0;   // 0 안 불러옴 · 1 불러오는 중 · 2 시작됨
  function aniLoad() {
    if (wsState) return; wsState = 1;
    const go = () => { try {
      const WS = window.WeatherSound; WS.init({ base: 'snd/weather1210/', thunder: false, only: 'animals' });
            WS.start().then(() => { wsState = 2; ANI.fb = !Object.keys(WS.buffers).some(k => WS.buffers[k]); aniSync(); }); } catch (e) { console.warn('[rainfx animals]', e); } };
    if (window.WeatherSound) go(); else { const sc = document.createElement('script'); sc.src = 'weather_sound1210.js?v=1210c'; sc.onload = go; document.head.appendChild(sc); }
  }
  /* 울음 예산(오너 12/10): 모든 동물이 함께 1분 창에서 재생 길이 합 5~10초, 한 번에 한 마리, 울음 사이 최소 8초, 비 시작 뒤 첫 울음은 15~30초 뒤, 시점은 무작위 */
  Object.assign(ANI, { MIN_PER: [5, 10], GAP_MIN: 8, GAP_RAND: 20, FIRST: [15, 30] });
  const DUR = { cow: { 0: 6.5, 1: 3.6, 2: 2.1, 3: 3.1, 4: 1.6 }, horse: { 0: 1.8, 1: 1.3, 2: 2.5, 3: 4.5, 4: 2.1 }, dog: { 0: 5.4, 1: 3.6, 2: 1.6, 3: 1.5, 4: 2.3 }, chicken: { 0: 1.9, 1: 0.95, 2: 0.95, 3: 1.5 }, pig: { 0: 1.4, 1: 2.1, 2: 1.7, 3: 3.0, 4: 2.2 } };
  const hist = []; let rainT0 = 0, nextAt = 0, busyUntil = 0, lastKind = '', budget = 7;
  const rr = (a, b) => a + Math.random() * (b - a);
  function aniTick() {
    const now = performance.now() / 1000, WS = window.WeatherSound;
    if (!rainy()) { rainT0 = 0; return; }
    if (!rainT0) { rainT0 = now; nextAt = now + rr(ANI.FIRST[0], ANI.FIRST[1]); budget = rr(ANI.MIN_PER[0], ANI.MIN_PER[1]); }
    if (wsState !== 2 || now < nextAt || now < busyUntil) return;
    while (hist.length && hist[0][0] < now - 60) hist.shift();
    const used = hist.reduce((a, h) => a + h[1], 0), kinds = Object.keys(ANI.dist).filter(k => k !== lastKind), cand = [];
    for (const k of kinds) for (const q in DUR[k]) if (used + DUR[k][q] <= budget) cand.push([k, +q]);
    if (!cand.length) { nextAt = now + 3; return; }
    const [k, q] = cand[Math.floor(Math.random() * cand.length)], d = DUR[k][q], M = WS.MIX.animals.kinds[k];
    let rec = { t: +now.toFixed(1), kind: k, file: M.files[q][0], dur: d };
    if (ANI.fb) { const P = WS.animalParams(k, ANI.dist[k], 2), vol = Math.max(0, Math.min(1, WS.readSfxVolume() * Math.min(1, P.gain) * 0.9));
      try { const a = new Audio('snd/weather1210/animals/' + M.files[q][0]); a.volume = vol; const pr = a.play(); if (pr && pr.catch) pr.catch(() => { }); rec.via = 'audio'; rec.vol = +vol.toFixed(3); } catch (e) { } }
    else { const x = WS.playAnimal(k, ANI.dist[k], { force: true, pick: q }); if (!x) { nextAt = now + 3; return; } rec.via = 'webaudio'; rec.gain = +x.gain.toFixed(3); }
    window.__animalLog.push(rec); hist.push([now, d]); lastKind = k; busyUntil = now + d;
    nextAt = now + d + ANI.GAP_MIN + Math.random() * ANI.GAP_RAND; budget = rr(ANI.MIN_PER[0], ANI.MIN_PER[1]);
  }
  function aniSync() { const WS = window.WeatherSound; if (wsState !== 2 || !WS) return; WS.setAnimals(null); }   // 자동 울음은 쓰지 않음(위 예산 스케줄러만)
  if (ANI.on) {
    const arm = () => { if (rainy()) aniLoad(); };   // 소리는 첫 입력 뒤에만(브라우저 규칙)
    ['pointerdown', 'keydown', 'touchstart'].forEach(ev => window.addEventListener(ev, arm, { capture: true, passive: true }));
    setInterval(() => { if (rainy() && wsState === 0 && window.__userTouched) aniLoad(); aniSync(); aniTick(); try { if (window.WeatherSound && window.WeatherSound.refreshVolume) window.WeatherSound.refreshVolume(); } catch (e) { } }, 1000);
    ['pointerdown', 'keydown', 'touchstart'].forEach(ev => window.addEventListener(ev, () => { window.__userTouched = true; }, { capture: true, passive: true }));
  }
})();
