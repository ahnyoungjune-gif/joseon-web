/* ==== seokjeon1211_19.js — 석전 19금판 표현 (격투 4차 12/11 분리) ====
   19금판 빌드에만 들어간다. 켜짐 = 빌드 상수 SEOKJEON19_BUILD + 성인 인증 계정(adult19_gate.js 의 AdultGate1211).
   표현은 원래 seokjeon1211.js 안에 있던 19금 그대로: 맞으면 휘청임 0.4초 · 머리 멍이 작게 끝까지 쌓임(최대 3) ·
   이마·얼굴·팔 찢긴 상처(피가 배고 아래로 조금 흐름, 판 동안 쌓임, 최대 6). 절단·뼈·피 웅덩이 없음.
   바뀐 점: 상처 자리 뽑기에 게임 난수(R01) 대신 화면 전용 Math.random → 같은 씨앗이면 청소년판과 같은 판. */
(function () {
'use strict';
const SEOKJEON19_BUILD = true;
const COL = { cut: '#6e0c0c', blood: '#a3161a', bruiseA: '#5a3a6a' };
const rnd = (a, b) => a + Math.random() * (b - a);
function onHit(S, u, head) {
  u.wobT = 0.4;
  if (head) u.bruise = Math.min(3, (u.bruise || 0) + 1);
  const part = head ? (Math.random() < 0.55 ? 'brow' : 'face') : (Math.random() < 0.6 ? 'arm' : null);
  const ws = u.wounds || (u.wounds = []);
  if (part && ws.length < 6) ws.push({ part, a: rnd(-0.6, 0.6), side: Math.random() < 0.5 ? -1 : 1, t: 0 });
}
function drawUnit(g, u, d) {
  const { hx, hy, hr, ax, ay, r, hidden } = d, PI = Math.PI;
  if (u.bruise > 0) { g.fillStyle = COL.bruiseA; g.globalAlpha = 0.7; for (let k = 0; k < u.bruise; k++) { g.beginPath(); g.arc(hx - hr * 0.4 + k * hr * 0.4, hy - hr * 0.1, hr * 0.22, 0, 2 * PI); g.fill(); } g.globalAlpha = 1; }
  for (const w of u.wounds || []) {
    let px, py, len;
    if (w.part === 'brow') { px = hx + w.a * hr * 0.6; py = hy - hr * 0.55; len = hr * 0.7; }
    else if (w.part === 'face') { px = hx + w.side * hr * 0.35; py = hy + hr * 0.05; len = hr * 0.55; }
    else { if (hidden) continue; px = ax; py = ay; len = r * 0.4; }
    g.fillStyle = COL.blood; g.globalAlpha = 0.75; g.beginPath(); g.ellipse(px, py, len * 0.55, len * 0.28, w.a, 0, 2 * PI); g.fill(); g.globalAlpha = 1;
    g.strokeStyle = COL.cut; g.lineWidth = 1.4; g.beginPath(); g.moveTo(px - Math.cos(w.a) * len / 2, py - Math.sin(w.a) * len / 2); g.lineTo(px + Math.cos(w.a) * len / 2, py + Math.sin(w.a) * len / 2); g.stroke();
    const drip = Math.min(6, w.t * 4); if (drip > 0.5) { g.strokeStyle = COL.blood; g.lineWidth = 1.2; g.beginPath(); g.moveTo(px, py); g.lineTo(px + 0.5, py + drip); g.stroke(); }
  }
}
function install() {
  const SJ = window.Seokjeon1211; if (!SJ || typeof SJ.useExt !== 'function' || window.Seokjeon1211_19) return !!window.Seokjeon1211_19;
  SJ.useExt({ on: () => SEOKJEON19_BUILD && !!(window.AdultGate1211 && window.AdultGate1211.verified()), onHit, drawUnit });
  window.Seokjeon1211_19 = { version: '1211f4' }; return true;
}
if (!install()) window.addEventListener('DOMContentLoaded', install);
})();
