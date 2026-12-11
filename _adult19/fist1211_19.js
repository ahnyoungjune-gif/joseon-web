/* ==== fist1211_19.js — 맨손 격투 19금판 표현 (격투 3차 12/11) ====
   이 파일은 19금판 빌드에만 들어간다. 안드로이드판 web 원본에서는 _adult19\ 폴더(밑줄 폴더 = 포장 build_www.ps1 이 빼는 폴더)에 있고,
   19금판 포장(_adult19\build_www19.ps1)만 www 맨 위로 복사하고 index*.html 에 이 파일 줄을 넣는다. 청소년판 빌드에는 이 파일·injury19 그림이 없다.
   켜지는 조건 = 빌드 상수 FIST19_BUILD(이 파일 안) + 성인 인증 계정(AdultGate1211.verified() — 계정 쪽이 인증 결과를 넣음). window 변수 하나로는 안 켜진다.
   표현(오너 12/11 결정): 얼굴층 시트가 있으면 코덱스 injury19 층(칸마다 같은 자리, 상처가 쌓일수록 진하게) · 시트가 없을 때만 임시 캔버스 상처
   · 침 튐·땀(물방울) · 코피(머리 2번째·체력 60% 아래 머리·체력 30% 아래) · 얼굴 피부 상처 출혈(시트: frame_map 자리, 4차) · KO 눈 뒤집힘(임시 몸) · 타격 정지 3f/6f · 화면 흔들림 1.4배. 절단·뼈·피 웅덩이 없음. */
(function () {
'use strict';
const FIST19_BUILD = true;   // 빌드 상수: 이 파일이 들어간 빌드 = 19금판
const F = window.Fist1211; if (!F || typeof F.useExt !== 'function' || window.Fist1211_19) return;
const A = F.api;
const SRC = (document.currentScript && document.currentScript.src) || '';
const BASE = SRC ? SRC.replace(/[^/]*$/, '') : '';   // 포장본: www 맨 위 · 개발 web: _adult19/
const INJ_DIR = BASE + F.ART.dir;                      // injury19 층 = 몸 층과 같은 판(FIST_ART_DIR 한 곳)
const TUNE19 = { hitstopS: 3, hitstopL: 6, shake: 1.4, injFull: 6 };

// 성인 인증 계정 문: adult19_gate.js 의 AdultGate1211 하나를 격투·석전·광견병이 같이 본다(격투 4차: 문 정의를 그 파일로 옮김. 실제 인증은 나중에 공통 고용 계정 — 구글·스팀 로그인)
const gateOk = () => !!(window.AdultGate1211 && window.AdultGate1211.verified());
const INJ = {};
function loadInj(sex) {
  if (INJ[sex]) return; INJ[sex] = 'wait';
  const im = new Image(); im.onload = () => { INJ[sex] = im; }; im.onerror = () => { INJ[sex] = 'none'; };
  im.src = INJ_DIR + F.ART.name[sex] + '_injury19.png';
}
const injOf = sex => { const v = INJ[sex === 'f' ? 'f' : 'm']; return v && v.naturalWidth ? v : null; };

// 상처 쌓기(한 대결 동안): 부위 head·torso·armF·legF, 단계 1 긁힘 · 2 찢김 · 3 깊게 찢김
const WOUND_MAX = 12, DRIP_MAX = [0, 5, 12, 18];
function drops(S, x, y, dir, n, col, r) { for (let i = 0; i < n; i++) S.fx.push({ k: 'drop', x, y, vx: dir * A.rnd(1.5, 4.5), vy: A.rnd(-4, -1), t: 0, dur: A.rnd(0.3, 0.5), c: col, r: A.rnd(1.2, r || 2.6) }); }   // 게임 난수(R01)를 쓰지 않음 → 청소년판과 같은 판
function onHit(S, f, t2, m, dmg, hy) {
  const R = () => A.rnd(0, 1);
  const ws = t2.wounds || (t2.wounds = []); t2.headHits = t2.headHits || 0;
  const part = m.hi === 'hi' ? (R() < 0.65 ? 'head' : 'torso') : m.hi === 'lo' ? 'legF' : (R() < 0.7 ? 'torso' : 'armF');
  const lv0 = dmg >= 12 ? 2 : 1;
  const near = ws.find(w => w.part === part && R() < 0.55);
  if (near) { near.lv = Math.min(3, near.lv + 1); near.at = t2.anim; }
  else if (ws.length < WOUND_MAX) ws.push({ part, u: A.rnd(0.1, 0.9), v: A.rnd(-0.8, 0.8), lv: lv0, at: t2.anim });
  else { const w = A.pick(ws); w.lv = Math.min(3, w.lv + 1); w.at = t2.anim; }
  const hpK = t2.hpMax ? t2.hp / t2.hpMax : 1;
  if (part === 'head') {
    t2.headHits++; drops(S, t2.x - f.face * 6, A.RING.G - 222 * t2.k, f.face, 4, 'rgba(240,248,255,.9)');   // 침 튐
    if (t2.noseAt == null && (t2.headHits >= 2 || hpK < 0.6)) t2.noseAt = t2.anim;                          // 코피: 머리 2번째 또는 체력 60% 아래 머리
    if (t2.noseAt != null) drops(S, t2.x - f.face * 10, A.RING.G - 205 * t2.k, f.face, 3, 'rgba(165,14,10,.9)', 2.2);   // 맞은 순간 코피 방울(공중에서 사라짐, 바닥 고임 없음)
    addCut(t2, Math.min(3, Math.floor(t2.headHits / 2)));
  }
  addCut(t2, hpK < 0.3 ? 2 : hpK < 0.6 ? 1 : 0);
  if (R() < 0.5) drops(S, t2.x, A.RING.G - 190 * t2.k, f.face, 3, 'rgba(190,225,255,.75)');   // 땀
  S.hitstop = Math.max(S.hitstop || 0, dmg >= 12 ? TUNE19.hitstopL : TUNE19.hitstopS);
  S.wounds19 = (S.wounds19 || 0) + 1;
}
// 얼굴 피부 상처(시트용): 눈썹 → 광대 → 입술 순서로 하나씩. at = 생긴 때(피 줄기가 이때부터 흘러내림)
const CUT_SLOT = ['brow', 'cheek', 'lip'];
function addCut(f, n) { const c = f.cuts19 || (f.cuts19 = []); while (c.length < Math.min(3, n)) c.push({ slot: CUT_SLOT[c.length], at: f.anim || 0 }); }
const woundScore = f => (f.wounds || []).reduce((a, w) => a + w.lv, 0) + (f.noseAt != null ? 1 : 0);

// 얼굴 자리표: 코덱스 frame_map.csv(칸마다 머리 중심·기울기·배율·시점) — 몸 층과 같은 판. 청소년판에도 있는 자리표(피 그림 아님)
const FM = {}; let fmState = 0;
function loadFM() {
  if (fmState) return; fmState = 1;
  try { fetch(F.ART.dir + 'frame_map.csv').then(r => r.ok ? r.text() : '').then(t => {
    const L = t.replace(/^\uFEFF/, '').trim().split(/\r?\n/), hd = L.shift().split(',');
    const ix = k => hd.indexOf(k);
    for (const ln of L) { const c = ln.split(','); FM[c[ix('portrait')] + ':' + c[ix('frame')]] = { view: c[ix('view')], rot: +c[ix('rotation_ccw')], hx: +c[ix('head_center_x')], hy: +c[ix('head_center_y')], H: 74 * (+c[ix('scale')]) / 0.256944 }; }
    fmState = 2; }).catch(() => { fmState = 3; }); } catch (e) { fmState = 3; }
}
// 얼굴 위 점(머리 높이 단위, 오른쪽 보는 얼굴, 기울기 전) — 시점별로 눈으로 맞춤(4차 보정 그림 cal4)
const FACE = {
  side:    { nose: [0.40, 0.19], nost: [0.35, 0.22], lip: [0.34, 0.30], chin: [0.27, 0.44], brow: [0.26, 0.00], cheek: [0.17, 0.17] },
  up:      { nose: [0.20, 0.14], nost: [0.18, 0.18], lip: [0.17, 0.27], chin: [0.12, 0.40], brow: [0.17, -0.10], cheek: [0.00, 0.14] },
  quarter: { nose: [0.12, 0.31], nost: [0.11, 0.34], lip: [0.12, 0.43], chin: [0.12, 0.55], brow: [0.17, 0.08], cheek: [0.22, 0.24] }
};
function facePt(fm, key) { const o = (FACE[fm.view] || FACE.side)[key], a = fm.rot * A.D2R, x = o[0] * fm.H, y = o[1] * fm.H; return [fm.hx + x * Math.cos(a) + y * Math.sin(a), fm.hy - x * Math.sin(a) + y * Math.cos(a)]; }
function stroke2(ctx, pts, w, dark, lit) {   // 피 줄기: 검붉은 테 + 밝은 속
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let j = 1; j < pts.length; j++) ctx.lineTo(pts[j][0], pts[j][1]);
  ctx.strokeStyle = dark; ctx.lineWidth = w; ctx.stroke(); ctx.strokeStyle = lit; ctx.lineWidth = w * 0.45; ctx.stroke();
}
function along(pts, t) {   // 경로 앞쪽 t(0~1)만큼
  const seg = []; let tot = 0; for (let j = 1; j < pts.length; j++) { const l = Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]); seg.push(l); tot += l; }
  let left = tot * A.clamp01(t); const out = [pts[0]];
  for (let j = 1; j < pts.length && left > 0; j++) { const l = seg[j - 1], k = Math.min(1, left / (l || 1)); out.push([A.lerp(pts[j - 1][0], pts[j][0], k), A.lerp(pts[j - 1][1], pts[j][1], k)]); left -= l; }
  return out;
}
function drawBlood(ctx, f, d) {
  loadFM(); const fm = FM[F.ART.name[f.sex === 'f' ? 'f' : 'm'] + ':' + d.i]; if (!fm) return;
  const frame = f.anim || 0, u = fm.H / 74, hpK = f.hpMax ? f.hp / f.hpMax : 1;
  if (hpK < 0.3) { addCut(f, 2); if (f.noseAt == null) f.noseAt = frame; }   // 체력 30% 아래: 코피 + 상처 둘은 반드시 보임
  ctx.save(); ctx.translate(-d.w / 2, -d.footY); ctx.scale(d.w / F.ART.cellW, d.h / F.ART.cellH); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const c of f.cuts19 || []) {   // 피부 상처: 짧게 찢긴 금 + 아래로 흐르는 피
    const p = facePt(fm, c.slot), age = frame - c.at, L = 4.5 * u, ang = c.slot === 'brow' ? 0.25 : c.slot === 'cheek' ? -0.5 : 0.1;
    const ca = Math.cos(ang) * L * 0.5, sa = Math.sin(ang) * L * 0.5;
    ctx.fillStyle = 'rgba(120,10,7,.55)'; ctx.beginPath(); ctx.ellipse(p[0], p[1], L * 0.62, L * 0.26, ang, 0, Math.PI * 2); ctx.fill();   // 피가 밴 둘레
    stroke2(ctx, [[p[0] - ca, p[1] - sa], [p[0] + ca, p[1] + sa]], 1.6 * u, '#4a0604', '#b3120c');                                          // 찢긴 금(가늘게)
    const dl = Math.min(c.slot === 'lip' ? 6 : c.slot === 'cheek' ? 11 : 15, 3 + age / 25) * u, sx = p[0] + ca * 0.6, sy = p[1] + Math.abs(sa) * 0.6 + 0.6 * u;   // 금 아래쪽 끝에서 흐름
    const tr = [[sx, sy], [sx + 0.9 * u, sy + dl * 0.35], [sx + 0.3 * u, sy + dl * 0.7], [sx + 0.7 * u, sy + dl]];
    stroke2(ctx, tr.slice(0, 2), 2.0 * u, 'rgba(105,8,6,.9)', 'rgba(196,22,14,.85)'); stroke2(ctx, tr.slice(1), 1.5 * u, 'rgba(105,8,6,.85)', 'rgba(190,20,12,.8)');   // 점점 가늘게
    ctx.fillStyle = 'rgba(140,10,7,.92)'; ctx.beginPath(); ctx.ellipse(tr[3][0], tr[3][1] + 0.4 * u, 1.0 * u, 1.4 * u, 0, 0, Math.PI * 2); ctx.fill();
  }
  if (f.noseAt != null) {   // 코피: 콧구멍 → 윗입술 → 턱, 시간이 갈수록 길어짐
    const t = A.clamp01((frame - f.noseAt) / 70 + 0.25), a = facePt(fm, 'nost'), b = facePt(fm, 'lip'), c = facePt(fm, 'chin');
    const path = along([a, [b[0] + 0.5 * u, b[1]], [c[0] + 2 * u, c[1]]], t);
    stroke2(ctx, path, 3.4 * u, 'rgba(100,6,4,.97)', 'rgba(205,22,14,.95)');
    const e = path[path.length - 1]; ctx.fillStyle = 'rgba(140,10,7,.97)'; ctx.beginPath(); ctx.arc(e[0], e[1] + 0.6 * u, 1.9 * u, 0, Math.PI * 2); ctx.fill();
    const b2 = along([[a[0] - 1.6 * u, a[1] + 0.4 * u], [b[0] - 1.2 * u, b[1] + 0.5 * u]], Math.min(1, t * 1.3));   // 두 번째 가는 줄기
    stroke2(ctx, b2, 2.2 * u, 'rgba(100,6,4,.9)', 'rgba(190,20,12,.85)');
  }
  ctx.restore();
}
// 시트: injury19 층을 같은 칸에 같은 크기로 얹음. 진하기 = 쌓인 상처(첫 상처 0.35 → injFull 단계에서 1) + 그 위에 코피·얼굴 상처 출혈
function drawSheet(ctx, f, d) {
  const im = injOf(f.sex), sc = woundScore(f);
  if (im && sc > 0) {
    const fw = im.width / 18, fh = im.height;
    ctx.save(); ctx.globalAlpha *= A.clamp(0.35 + 0.65 * (sc - 1) / Math.max(1, TUNE19.injFull - 1), 0.35, 1);
    ctx.drawImage(im, fw * d.i, 0, fw, fh, -d.w / 2, -d.footY, d.w, d.h); ctx.restore();
  }
  if (sc > 0 || (f.cuts19 && f.cuts19.length)) drawBlood(ctx, f, d);
}

// 시트가 없을 때만: 임시 몸(뼈대) 위 캔버스 상처
function partPt(k, part, u, v) {
  const B = A.BODY, L2 = (a, b, t) => [A.lerp(a[0], b[0], t), A.lerp(a[1], b[1], t)];
  if (part === 'head') return [k.head[0] + v * B.head * 0.55, k.head[1] - B.head * 0.2 + u * B.head * 0.7];
  if (part === 'torso') { const p = L2([0, -6], [k.neck[0] * 0.9, k.neck[1] * 0.9], 0.15 + u * 0.75); return [p[0] + v * B.wB * 0.32, p[1]]; }
  if (part === 'armF') return u < 0.5 ? L2(k.sh, k.elF, u * 2) : L2(k.elF, k.hdF, (u - 0.5) * 2 * 0.8);
  return u < 0.5 ? L2([0, 0], k.kneeF, 0.2 + u * 1.6) : L2(k.kneeF, k.footF, (u - 0.5) * 2 * 0.8);
}
function drawBody(ctx, f, gy, sc, alpha, p) {
  const ws = f.wounds || [], k = A.skel(p), look = A.LOOK[f.side < 0 ? 'me' : 'opp'], frame = f.anim || 0;
  ctx.save(); if (alpha != null) ctx.globalAlpha = alpha; ctx.translate(f.x, gy); ctx.scale(f.face * sc, sc);
  if (p.rot) { ctx.translate(0, -14); ctx.rotate(p.rot * A.D2R); } ctx.translate(p.sx || 0, -k.low); ctx.lineCap = 'round';
  for (const w of ws.filter(x => x.part === 'torso' && x.lv >= 2).slice(0, 4)) {   // 겉옷 찢김
    const q = partPt(k, 'torso', w.u, w.v); ctx.fillStyle = look.skin; ctx.strokeStyle = A.shade(look.top, -0.35); ctx.lineWidth = 1.5; ctx.beginPath();
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, r = (i % 2 ? 6 : 11) + w.lv * 1.5; ctx.lineTo(q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r * 0.8); } ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  for (const w of ws) {
    const q = partPt(k, w.part, w.u, w.v), age = frame - w.at;
    if (age < 50) { const g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], 16); g.addColorStop(0, `rgba(220,40,30,${0.55 * (1 - age / 50)})`); g.addColorStop(1, 'rgba(220,40,30,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q[0], q[1], 16, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = 'rgba(170,30,25,.85)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < (w.lv >= 2 ? 2 : 3); i++) { ctx.beginPath(); ctx.moveTo(q[0] - 6 + i * 3, q[1] - 5 + i * 2); ctx.lineTo(q[0] + 4 + i * 3, q[1] + 3 + i * 2); ctx.stroke(); }
    if (w.lv >= 2) {
      const len = 7 + w.lv * 3; ctx.strokeStyle = '#5a0a08'; ctx.lineWidth = 2 + w.lv * 0.8; ctx.beginPath(); ctx.moveTo(q[0] - len / 2, q[1] - 2); ctx.quadraticCurveTo(q[0], q[1] + 2, q[0] + len / 2, q[1] - 1); ctx.stroke();
      ctx.strokeStyle = '#b3120c'; ctx.lineWidth = 1.2; ctx.stroke();
      const dl = Math.min(DRIP_MAX[w.lv], age / 40);
      if (dl > 0.5) { ctx.strokeStyle = 'rgba(150,12,10,.9)'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(q[0] + 1, q[1]); ctx.lineTo(q[0] + 1.5, q[1] + dl); ctx.stroke(); ctx.fillStyle = 'rgba(150,12,10,.9)'; ctx.beginPath(); ctx.arc(q[0] + 1.5, q[1] + dl, 1.8, 0, Math.PI * 2); ctx.fill(); }
    }
  }
  if (f.noseAt != null) { const nx = k.head[0] + 17, ny = k.head[1] + 7, dl = Math.min(14, (frame - f.noseAt) / 30); ctx.strokeStyle = 'rgba(160,10,8,.95)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(nx, ny); ctx.lineTo(nx - 1, ny + dl); ctx.stroke(); }   // 코피
  if (f.st === 'ko') { const ex = k.head[0] + 9 - k.t[0] * 3, ey = k.head[1] + 1; ctx.fillStyle = '#fbf8f0'; ctx.strokeStyle = '#2b1d10'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(ex, ey, 4.2, 3, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#2b1d10'; ctx.fillRect(ex - 3, ey - 3.4, 6, 1.4); }   // KO 눈 뒤집힘
  ctx.restore();
}

F.useExt({ on: () => FIST19_BUILD && gateOk(), onHit, drawSheet, drawBody, shake: TUNE19.shake, prep(sexes) { loadFM(); (sexes || []).forEach(x => loadInj(x === 'f' ? 'f' : 'm')); } });
window.Fist1211_19 = { version: '1211f4', TUNE19, INJ_DIR, gate: () => window.AdultGate1211 };
})();
