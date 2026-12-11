/* noticeq1210.js — 미니게임·공방 창이 열려 있는 동안 가운데 알림(toast)을 줄 세워 두었다가 닫힌 뒤 차례로 보여 준다. (12/10 오너·master) */
(function () {
  'use strict';
  if (window.NOTICEQ1210) return;
  const BUSY = '#win:not([hidden]), .mg1207, #ws1210, .mg-stage, [data-mg-open]';
  const Q = []; let timer = 0, flushing = false;
  const busy = () => { try { return !!document.querySelector(BUSY); } catch (e) { return false; } };
  function install() {
    const t0 = window.toast;
    if (typeof t0 !== 'function' || t0.__nq1210) return !!(t0 && t0.__nq1210);
    const w = function (t, ms) { if (busy() || Q.length) { Q.push([t, ms]); arm(); return; } return t0.apply(this, arguments); };
    w.__nq1210 = 1; w.orig = t0; window.toast = w;
    try { if (typeof toast !== 'undefined') toast = w; } catch (e) {}
    return true;
  }
  function arm() { if (timer) return; timer = setInterval(() => { if (flushing || busy()) return; const x = Q.shift(); if (!x) { clearInterval(timer); timer = 0; return; } flushing = true; try { (window.toast.orig || window.toast)(x[0], x[1] || 3000); } catch (e) {} setTimeout(() => { flushing = false; }, (x[1] || 3000) + 350); }, 400); }
  // 이미 떠 있던 알림이 창·미니게임 위에 겹치면 숨겼다가 닫힌 뒤 다시 보여 준다
  setInterval(() => { try { if (!busy()) return; const tz = document.getElementById('toast'); if (tz && !tz.hidden && tz.textContent) { Q.unshift([tz.textContent, 3000]); tz.hidden = true; clearTimeout(tz._t); arm(); } } catch (e) {} }, 120);
  window.NOTICEQ1210 = { Q, busy, install };
  if (!install()) { let n = 0; const iv = setInterval(() => { if (install() || ++n > 60) clearInterval(iv); }, 500); }
})();
