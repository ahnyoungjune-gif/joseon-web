/* ==== rabies1211_19.js — 광견병 카드 19금판 표현 (격투 4차 12/11 분리) ====
   19금판 빌드에만 들어간다. 켜짐 = 빌드 상수 RABIES19_BUILD + 성인 인증 계정(adult19_gate.js 의 AdultGate1211).
   값은 원래 rabies1211.js 안에 있던 19금 값 그대로: 침 줄 더 길고 굵고 잦게 · 입꼬리 거품 조금 · 눈가 더 붉고 막 더 탁함. 피·상처 없음. */
(function () {
'use strict';
const RABIES19_BUILD = true;
function install() {
  const R = window.Rabies1211; if (!R || typeof R.useExt !== 'function' || window.Rabies1211_19) return !!window.Rabies1211_19;
  R.useExt({
    on: () => RABIES19_BUILD && !!(window.AdultGate1211 && window.AdultGate1211.verified()),
    eyeR: 7, droolP: 2300, droolFull: 28, droolW: 2.2,
    eyeStops(fg) { fg.addColorStop(0, 'rgba(118,126,132,.85)'); fg.addColorStop(.2, 'rgba(160,168,172,.85)'); fg.addColorStop(.42, 'rgba(214,220,222,.88)'); fg.addColorStop(.62, 'rgba(200,190,186,.8)'); fg.addColorStop(.76, 'rgba(176,72,64,.75)'); fg.addColorStop(.9, 'rgba(150,52,48,.4)'); fg.addColorStop(1, 'rgba(140,50,46,0)'); },
    foam(c, mx, my) {
      const foam = [[-2, -1, 1.3], [1, 1, 1.1], [3, -1, 0.9], [-1, 2, 0.8]];
      for (const [dx, dy, r] of foam) { c.fillStyle = 'rgba(25,40,55,.35)'; c.beginPath(); c.arc(mx + dx, my + dy, r + 0.6, 0, 7); c.fill(); c.fillStyle = 'rgba(250,252,255,.92)'; c.beginPath(); c.arc(mx + dx, my + dy, r, 0, 7); c.fill(); }
    }
  });
  window.Rabies1211_19 = { version: '1211f4' }; return true;
}
if (!install()) window.addEventListener('DOMContentLoaded', install);
})();
