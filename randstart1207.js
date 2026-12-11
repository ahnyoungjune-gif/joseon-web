/* ==== randstart1207.js (12/07 설계3, 아이디어 대기열 가-1): 랜덤 선택 시 조선 밖 지역에서 시작
   - 캐릭터 만들기 화면 「도착 지점」에 「세계 어디든 무작위(조선 밖)」 선택지를 더한다.
   - 「전부 무작위」(randomizeCC)를 누르면 RANDOM_WORLD_P 확률로 그 선택지가 고른다.
   - 시작 때(startGame) 그 선택지면 조선이 아닌 고을 하나를 뽑아 그곳에서 시작한다. 시작 뒤 소식 한 줄.
   기존 game.js 는 고치지 않고 renderCreate·randomizeCC·startGame 을 감싼다. 저장 키 없음(CC 는 만드는 중 값). 체험판은 제외(체험판 넣을것·뺄것 1207).
   수치는 상수 // 결정 대기(밸런스: 마스터봇). 글은 18개 언어. */
(function () {
  'use strict';
  if (window.__RS1207) return; window.__RS1207 = true;
  /* 체험판(DEMO.years<=2)이면 아무것도 하지 않는다 */
  if (typeof DEMO !== 'undefined' && DEMO && +DEMO.years <= 2) return;

  const RANDOM_WORLD_P = 0.5;       // 「전부 무작위」가 조선 밖 시작을 고를 확률
  const WORLD_VALUE = 'world';      // 도착 지점 선택값
  const HOME_NATION = 'joseon';

  const LABEL = {
    ko: '세계 어디든 무작위 (조선 밖)', en: 'Anywhere in the world (outside Joseon)', ja: '世界のどこかランダム（朝鮮の外）', 'zh-CN': '世界任意地点（朝鲜之外）', 'zh-TW': '世界任意地點（朝鮮之外）',
    ar: 'أي مكان في العالم (خارج جوسون)', de: 'Irgendwo auf der Welt (außerhalb Joseons)', es: 'Cualquier lugar del mundo (fuera de Joseon)', fr: 'N\'importe où dans le monde (hors de Joseon)',
    id: 'Di mana saja di dunia (di luar Joseon)', it: 'Ovunque nel mondo (fuori da Joseon)', pl: 'Gdziekolwiek na świecie (poza Joseon)', pt: 'Qualquer lugar do mundo (fora de Joseon)',
    ru: 'Где угодно в мире (за пределами Чосона)', th: 'ที่ใดก็ได้ในโลก (นอกโชซอน)', tr: 'Dünyanın herhangi bir yeri (Joseon dışı)', uk: 'Будь-де у світі (поза Чосоном)', vi: 'Bất kỳ đâu trên thế giới (ngoài Joseon)' };
  const WAKE = {
    ko: '{c}에서 눈을 떴다. 조선은 아득히 멀다.', en: 'You wake up in {c}. Joseon is far away.', ja: '{c}で目を覚ました。朝鮮は遥か遠い。', 'zh-CN': '你在{c}醒来。朝鲜远在天边。', 'zh-TW': '你在{c}醒來。朝鮮遠在天邊。',
    ar: 'استيقظتَ في {c}. جوسون بعيدة جدًا.', de: 'Ihr erwacht in {c}. Joseon ist weit entfernt.', es: 'Despiertas en {c}. Joseon queda muy lejos.', fr: 'Vous vous réveillez à {c}. Joseon est très loin.',
    id: 'Anda terbangun di {c}. Joseon sangat jauh.', it: 'Ti svegli a {c}. Joseon è molto lontana.', pl: 'Budzisz się w {c}. Joseon jest bardzo daleko.', pt: 'Você acorda em {c}. Joseon fica muito longe.',
    ru: 'Вы просыпаетесь в {c}. Чосон очень далеко.', th: 'ท่านตื่นขึ้นที่ {c} โชซอนอยู่ไกลแสนไกล', tr: '{c} şehrinde uyanıyorsunuz. Joseon çok uzakta.', uk: 'Ви прокидаєтесь у {c}. Чосон дуже далеко.', vi: 'Bạn tỉnh dậy ở {c}. Joseon rất xa.' };
  const lg = () => { const g = (window.LANG || 'ko'); return LABEL[g] ? g : 'en'; };   // 한국어판은 LANG 이 비어 있음 → ko
  const pickOne = a => a[Math.floor(Math.random() * a.length)];

  /* 조선이 아닌 고을 후보(CITY_DEF 의 d[9] = 나라) */
  function foreignIds() {
    try { return (typeof CITY_DEF !== 'undefined' ? CITY_DEF : []).filter(d => d && d[9] && d[9] !== HOME_NATION).map(d => d[0]); } catch (e) { return []; }
  }

  /* 1) 도착 지점 선택지 더하기 — 선택 칸(#cc-start)이 화면에 나타날 때마다 한 번 붙인다(만들기 화면이 단계별로 그려져도 따라간다) */
  function ensureOption() {
    try {
      const sel = document.getElementById('cc-start');
      if (!sel) return;
      if (!sel.querySelector('option[value="' + WORLD_VALUE + '"]')) {
        const o = document.createElement('option'); o.value = WORLD_VALUE; o.textContent = LABEL[lg()];
        const first = sel.querySelector('option[value="random"]'); if (first && first.nextSibling) sel.insertBefore(o, first.nextSibling); else sel.appendChild(o);
      }
      if (typeof CC !== 'undefined' && CC && CC.start === WORLD_VALUE) sel.value = WORLD_VALUE;
    } catch (e) {}
  }
  try { new MutationObserver(ensureOption).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
  if (typeof renderCreate === 'function' && !renderCreate.__rs1207) {
    const _rc = renderCreate;
    const w = function () { const r = _rc.apply(this, arguments); ensureOption(); return r; };
    w.__rs1207 = true; window.renderCreate = renderCreate = w;
  }
  /* 2) 「전부 무작위」: 일정 확률로 세계 시작 */
  if (typeof randomizeCC === 'function' && !randomizeCC.__rs1207) {
    const _rz = randomizeCC;
    const w = function () {
      const r = _rz.apply(this, arguments);
      try { if (typeof CC !== 'undefined' && CC && Math.random() < RANDOM_WORLD_P && foreignIds().length) CC.start = WORLD_VALUE; } catch (e) {}
      return r;
    };
    w.__rs1207 = true; window.randomizeCC = randomizeCC = w;
  }
  /* 3) 시작 때: 세계 시작이면 조선 밖 고을을 뽑아 그곳으로 */
  if (typeof startGame === 'function' && !startGame.__rs1207) {
    const _sg = startGame;
    const w = function () {
      let wake = null, saved = null;
      try {
        if (typeof CC !== 'undefined' && CC && CC.start === WORLD_VALUE) {
          const ids = foreignIds(); if (ids.length) { saved = CC.start; CC.start = pickOne(ids); wake = CC.start; }
          else CC.start = 'random';
        }
      } catch (e) {}
      let r;
      try { r = _sg.apply(this, arguments); } finally { try { if (saved != null) CC.start = saved; } catch (e) {} }
      /* 원래 startGame 안/뒤에서 시작 고을이 시대 기본 고을로 바뀌는 경우가 있어(예: 1894년 → 고부) 뽑은 고을로 다시 맞춘다 */
      try { if (wake && G && G.p && G.cities && G.cities[wake] && G.p.city !== wake) { G.p.city = wake; if (typeof UI !== 'undefined' && UI) { UI.layout = null; UI.path = null; } if (G.p.known && Array.isArray(G.p.known) && G.p.known.indexOf(wake) < 0) G.p.known.push(wake); } } catch (e) {}
      try { if (wake && G && G.cities && G.cities[wake] && Array.isArray(G.news)) G.news.push('!' + WAKE[lg()].replace('{c}', G.cities[wake].name)); } catch (e) {}
      return r;
    };
    w.__rs1207 = true; window.startGame = startGame = w;
  }
  window.RandStart1207 = { foreignIds, consts: { RANDOM_WORLD_P, WORLD_VALUE } };
})();
