/* ==== nameparen1209.js (설계3c 12/09 — 사용자 규칙 「단추·메뉴 글에 괄호 설명 금지」): 기술 이름의 「이름 (설명)」 꼴에서 괄호 설명을 떼어 설명 글(d) 앞으로 옮긴다.
   캐릭터 만들기 ④ 기억 기술 단추·연구 나무 단추 글이 이름만 남는다. 18개 언어 같은 규칙(전각 （ ） 포함). 한 번 하면 괄호가 없으므로 다시 해도 변화 없음. ==== */
(function () {
  'use strict';
  const RX = /^(.*?)\s*[(（]([^()（）]*)[)）]\s*$/;
  function fix() {
    let n = 0;
    try {
      if (typeof TECHS !== 'undefined' && Array.isArray(TECHS)) TECHS.forEach(t => {
        if (!t || typeof t.n !== 'string') return; const m = RX.exec(t.n); if (!m || !m[1]) return;
        t.n = m[1]; const g = m[2].trim(); if (g && typeof t.d === 'string' && t.d.indexOf(g) < 0) t.d = g + ' · ' + t.d; n++;
      });
    } catch (e) { }
    return n;
  }
  fix(); document.addEventListener('DOMContentLoaded', fix); setTimeout(fix, 300); setTimeout(fix, 2000);
  window.NameParen1209 = { fix };
})();
