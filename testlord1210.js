/* 12/10 오너 급지시: 건설 시험용 영주 시작.
   index.html?test=lord → 제목 화면 건너뛰고 바로 시작, 지금 도시=내 영지(owner=player), 돈 100만 냥, 건설창 열림.
   설정창 테스트 칸(` 키)에 「지금 도시를 내 영지로」 단추도 둔다. */
(function () {
  'use strict';
  function makeLord(open) {
    try {
      const c = G.cities[G.p.city]; if (!c) return false;
      c.owner = 'player'; if (G.p.money < 1000000) G.p.money = 1000000;
      try { refresh(); } catch (e) { }
      try { toast(c.name + '을(를) 내 영지로 삼았다. 돈 100만 냥.'); } catch (e) { }
      if (open) { try { UI.busy = false; closeWin(); } catch (e) { } try { buildWin(c); } catch (e) { } }
      return true;
    } catch (e) { console.error('[testlord]', e); return false; }
  }
  window.makeLord1210 = makeLord;
  // 설정창 테스트 칸에 단추
  try {
    const _sw = settingsWin;
    settingsWin = function () {
      _sw.apply(this, arguments);
      const box = document.getElementById('st-cheatbox'); if (!box || box.querySelector('#st-lord')) return;
      const b = document.createElement('button'); b.id = 'st-lord'; b.textContent = '지금 도시를 내 영지로'; b.style.cssText = 'display:block;margin-top:6px';
      b.addEventListener('click', () => makeLord(false)); box.appendChild(b);
    };
  } catch (e) { }
  if (!/[?&]test=lord\b/.test(location.search)) return;
  let n = 0;
  const iv = setInterval(() => {
    if (++n > 100) return clearInterval(iv);
    if (typeof startGame !== 'function' || typeof intro !== 'function' || typeof ERAS === 'undefined') return;
    clearInterval(iv);
    const _intro = intro; intro = function () { };      // 시작 낭독 건너뜀
    try { startGame(); } finally { intro = _intro; }
    try { UI.busy = false; } catch (e) { }
    setTimeout(() => makeLord(true), 400);
  }, 200);
})();
