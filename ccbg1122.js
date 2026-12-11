/* 1122L: 동아시아 전체 CC3 지도(D 그림체, 실측 해안)로 교체 — 경도 99~146 · 위도 18~47.5 = 게임 지역지도 전체. 만든 곳 C:\cc3_sample\ea\ne\ccbg_ea_make.py
   1122j CC3+ 세계지도 밑그림 — 전략 지도(육각)와 세계지도의 동아시아 칸 아래에 CC3+ 로 그린 그림을 깐다.
   - 그림: img/cc_world2.webp (CC3+ 2차 시안, 테두리·맨 위 바다줄 잘라냄), 땅 가면: img/cc_world2_land.webp
   - 위경도 범위는 CC3+ 를 그릴 때 쓴 좌표식에서 계산 (_work1122j/ccbg_make.py). 게임 투영(MAP.YS=0.8)에 맞춰 늘려 그린다.
   - hexmap.js renderHexCache / drawMap 안의 ccBgDraw 갈고리에서 불린다. 갈고리가 없으면 아무 일도 안 한다. */
'use strict';
const CCBG = {
  SRC: 'img/cc_ea.webp?v=1122L',
  MASK: 'img/cc_ea_land.webp?v=1122L',
  LON0: 99.0, LON1: 146.0, LAT0: 18.0, LAT1: 47.5, // 그림이 덮는 위경도
  FEATHER: 0.012,      // 가장자리를 흐리게 섞는 폭(그림 크기 비율)
  DECOR_INSET: 0.0,   // 이 안쪽에서는 육각 꾸밈(산·나무 그림)을 그리지 않는다
  SEA_MUL: 'rgb(92,138,174)',    // 바다에 곱할 색 (게임 바다 #264e78 쪽으로)
  LAND_MUL: 'rgb(226,226,200)', // 땅에 곱할 색 (육각 지형의 풀빛과 차이를 줄임)
  // 계절별 땅 색 덧칠 [색, 합성 방식] — seasonIdx: 0 봄 1 여름 2 가을 3 겨울
  TINT: [null, null, ['rgba(214,150,60,0.22)', 'multiply'], ['rgba(238,242,246,0.55)', 'source-over']],
  img: null, mask: null, ready: false, maskReady: false, cv: null, cvSeason: -1,
};

function ccBgOn() {
  if (!CCBG.ready) return false;
  try { if (typeof G !== 'undefined' && G && G.settings && G.settings.ccbg === false) return false; } catch (e) { }
  return true;
}

// 계절 색과 가장자리 흐림을 입힌 그림 한 장 (계절이 바뀔 때만 다시 만든다, getImageData 를 안 써서 file:// 에서도 된다)
function ccBgCanvas(season) {
  if (CCBG.cv && CCBG.cvSeason === season) return CCBG.cv;
  const im = CCBG.img; if (!im || !im.naturalWidth) return null;
  const w = im.naturalWidth, h = im.naturalHeight;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d'); g.drawImage(im, 0, 0);
  // 바다를 게임 바다색 쪽으로 어둡게 → 그림 경계가 상자처럼 드러나지 않게
  if (CCBG.maskReady && CCBG.SEA_MUL) {
    const s = document.createElement('canvas'); s.width = w; s.height = h;
    const sg = s.getContext('2d'); sg.fillStyle = CCBG.SEA_MUL; sg.fillRect(0, 0, w, h);
    sg.globalCompositeOperation = 'destination-out'; sg.drawImage(CCBG.mask, 0, 0, w, h);
    g.globalCompositeOperation = 'multiply'; g.drawImage(s, 0, 0); g.globalCompositeOperation = 'source-over';
  }
  if (CCBG.maskReady && CCBG.LAND_MUL) {
    const l = document.createElement('canvas'); l.width = w; l.height = h;
    const lg = l.getContext('2d'); lg.drawImage(CCBG.mask, 0, 0, w, h);
    lg.globalCompositeOperation = 'source-in'; lg.fillStyle = CCBG.LAND_MUL; lg.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'multiply'; g.drawImage(l, 0, 0); g.globalCompositeOperation = 'source-over';
  }
  const tint = CCBG.TINT[season];
  if (tint && CCBG.maskReady) {
    const t = document.createElement('canvas'); t.width = w; t.height = h;
    const tg = t.getContext('2d'); tg.drawImage(CCBG.mask, 0, 0, w, h);
    tg.globalCompositeOperation = 'source-in'; tg.fillStyle = tint[0]; tg.fillRect(0, 0, w, h);
    g.globalCompositeOperation = tint[1]; g.drawImage(t, 0, 0); g.globalCompositeOperation = 'source-over';
  }
  // 가장자리를 투명하게 → 바깥 육각 지형과 자연스럽게 섞임
  g.globalCompositeOperation = 'destination-in';
  const f = CCBG.FEATHER;
  const gx = g.createLinearGradient(0, 0, w, 0);
  gx.addColorStop(0, 'rgba(0,0,0,0)'); gx.addColorStop(f, '#000'); gx.addColorStop(1 - f, '#000'); gx.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gx; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'destination-in';
  const gy = g.createLinearGradient(0, 0, 0, h);
  gy.addColorStop(0, 'rgba(0,0,0,0)'); gy.addColorStop(f * 1.3, '#000'); gy.addColorStop(1 - f * 1.3, '#000'); gy.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gy; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'source-over';
  CCBG.cv = cv; CCBG.cvSeason = season;
  return cv;
}

// 갈고리: 육각 지형을 칠한 뒤, 영토·고을을 그리기 전에 불린다 (g 는 월드 좌표계)
function ccBgDraw(g, season) {
  if (!ccBgOn() || typeof wx !== 'function' || typeof wy !== 'function') return;
  const cv = ccBgCanvas(season); if (!cv) return;
  const x0 = wx(CCBG.LON0), y0 = wy(CCBG.LAT1), x1 = wx(CCBG.LON1), y1 = wy(CCBG.LAT0);
  const sx = cv.width / (x1 - x0), sy = cv.height / (y1 - y0); // 그림 px / 월드 px
  // 화면에 보이는 부분만 잘라 그린다 (가까이 볼 때 큰 그림 전체를 매 프레임 그리지 않도록)
  const m = g.getTransform(); let vx0 = x0, vy0 = y0, vx1 = x1, vy1 = y1;
  if (m.a > 0 && m.d > 0 && !m.b && !m.c) {
    vx0 = Math.max(x0, (0 - m.e) / m.a); vx1 = Math.min(x1, (g.canvas.width - m.e) / m.a);
    vy0 = Math.max(y0, (0 - m.f) / m.d); vy1 = Math.min(y1, (g.canvas.height - m.f) / m.d);
    if (vx1 <= vx0 || vy1 <= vy0) return;
  }
  const down = m.a * (x1 - x0) < cv.width * 0.6; // 많이 줄여 그릴 때만 고품질
  g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = down ? 'high' : 'low';
  g.drawImage(cv, (vx0 - x0) * sx, (vy0 - y0) * sy, (vx1 - vx0) * sx, (vy1 - vy0) * sy, vx0, vy0, vx1 - vx0, vy1 - vy0);
  g.restore();
}

// 그림 안쪽인지 (월드 좌표)
function ccBgInside(x, y) {
  if (!ccBgOn() || typeof xyToLonLat !== 'function') return false;
  const [lon, lat] = xyToLonLat(x, y);
  const dl = (CCBG.LON1 - CCBG.LON0) * CCBG.DECOR_INSET, da = (CCBG.LAT1 - CCBG.LAT0) * CCBG.DECOR_INSET;
  return lon > CCBG.LON0 + dl && lon < CCBG.LON1 - dl && lat > CCBG.LAT0 + da && lat < CCBG.LAT1 - da;
}

// 그림 안쪽에서는 육각 꾸밈(산·숲 기호)을 건너뛴다 — CC3+ 그림에 이미 산·숲이 있다
if (typeof hexDecor === 'function') {
  const _ccHexDecor = hexDecor;
  hexDecor = function (g, i, c, r, x, y) { if (ccBgInside(x, y)) return; return _ccHexDecor.apply(this, arguments); };
}

(function ccBgLoad() {
  const redraw = () => { try { if (typeof HEXCACHE !== 'undefined') HEXCACHE = null; } catch (e) { } CCBG.cv = null; };
  const im = new Image();
  im.onload = () => { CCBG.img = im; CCBG.ready = true; redraw(); };
  im.onerror = () => { console.warn('[ccbg] 밑그림을 못 읽음', CCBG.SRC); };
  im.src = CCBG.SRC;
  const mk = new Image();
  mk.onload = () => { CCBG.mask = mk; CCBG.maskReady = true; redraw(); };
  mk.onerror = () => { console.warn('[ccbg] 땅 가면을 못 읽음', CCBG.MASK); };
  mk.src = CCBG.MASK;
})();

// 1122L 확인용: 주소에 ?nofog 를 붙이면 전장 안개를 끈다 (예: index.html?nofog). 새 게임·불러오기로 G 가 바뀌어도 다시 끈다
(function ccNoFog() {
  try { if (!/[?&]nofog\b/.test(location.search)) return; } catch (e) { return; }
  setInterval(() => {
    try {
      if (typeof G === 'undefined' || !G) return;
      G.settings = G.settings || {};
      if (G.settings.fog !== false) { G.settings.fog = false; try { HEXCACHE = null; } catch (e) { } try { refresh(); } catch (e) { } }
    } catch (e) { }
  }, 500);
})();

// 1122L 세계지도 CC3+ 밑그림 — 같은 D 그림체로 그린 세계 전체(경도 -180~180, 위도 80~-58.56 = 게임 WF 육각 범위와 같음).
//   만든 곳: C:\cc3_sample\ea\ne\wgen.py → CC3+ 세 판 → stitch_w.py → ccworld_make.py
//   world.js 의 wfDrawLand(육각 땅)를 이 그림으로 바꿔 그린다. 그림을 못 불러오면 예전 육각 그대로.
const CCW = { SRC: 'img/cc_world.webp?v=1122L', LON0: -180, LON1: 180, LAT0: 80 - 640 * (1.5 * 2 / Math.sqrt(3)) / 8, LAT1: 80, img: null, ready: false };
function ccWorldOn() {
  if (!CCW.ready) return false;
  try { if (typeof G !== 'undefined' && G && G.settings && G.settings.ccbg === false) return false; } catch (e) { }
  return true;
}
function ccWorldDraw(g, vx0, vx1, vy0, vy1) {
  const im = CCW.img, x0 = wx2(CCW.LON0), x1 = x0 + 360 * WM.PP, y0 = wy2(CCW.LAT1), y1 = wy2(CCW.LAT0);
  const sx = im.naturalWidth / (x1 - x0), sy = im.naturalHeight / (y1 - y0);
  const a = Math.max(x0, vx0 - 2), b = Math.min(x1, vx1 + 2), c = Math.max(y0, vy0 - 2), d = Math.min(y1, vy1 + 2);
  if (b <= a || d <= c) return;
  const m = g.getTransform();
  g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = m.a * (b - a) < (b - a) * sx * 0.6 ? 'high' : 'low';
  g.drawImage(im, (a - x0) * sx, (c - y0) * sy, (b - a) * sx, (d - c) * sy, a, c, b - a, d - c);
  g.restore();
}
(function ccWorldHook() {
  const im = new Image();
  im.onload = () => { CCW.img = im; CCW.ready = true; };
  im.onerror = () => { console.warn('[ccworld] 세계 밑그림을 못 읽음', CCW.SRC); };
  im.src = CCW.SRC;
  const tryHook = () => {
    if (typeof wfDrawLand !== 'function' || wfDrawLand._cc) return false;
    const orig = wfDrawLand;
    wfDrawLand = function (g, vx0, vx1, vy0, vy1, zpx) {
      if (!ccWorldOn()) return orig.apply(this, arguments);
      g.fillStyle = 'rgb(30,72,112)'; ccWorldDraw(g, vx0, vx1, vy0, vy1);
    };
    wfDrawLand._cc = true; return true;
  };
  if (!tryHook()) { const t = setInterval(() => { if (tryHook()) clearInterval(t); }, 300); setTimeout(() => clearInterval(t), 30000); }
})();
