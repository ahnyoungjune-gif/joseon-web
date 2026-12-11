/* ==== coronation1126.js (11/26): 주인공이 조선의 임금이 되는 순간(반정·선위)을 사건 화면으로 멋지게
   사용자: 「주인공이 왕이 되는 거면 멋지게 넣어 줘야지」
   - 영상 video/ev/coronation.mp4 (근정전 계단을 올라 옥좌에, 백관이 천세) + 6번 해설·백관 함성 snd/nar6/ko/vo_coronation.mp3
   - 다른 언어는 그 언어 6번 vo_king 해설. 대사(say)는 사건 화면 상자 안에 나온다(evcine.js 규칙).
   game.js 의 becomeKing 을 감싼다 → 반드시 game.js·evcine.js 뒤에 불러야 한다. */
(function () {
  'use strict';
  const TITLE = { ko: '즉위', en: 'Coronation', ja: '即位', 'zh-CN': '登基', 'zh-TW': '登基', es: 'Coronación', pt: 'Coroação', de: 'Krönung', fr: 'Couronnement',
    ru: 'Коронация', tr: 'Taç Giyme', id: 'Penobatan', pl: 'Koronacja', it: 'Incoronazione', uk: 'Коронація', th: 'ราชาภิเษก', ar: 'التتويج', vi: 'Đăng quang' };
  const VO_LEAD_MS = 600;          // 화면이 열리고 해설 시작까지
  const lang = () => { try { return window.LANG || ((location.pathname.match(/index_([A-Za-z-]+)\.html/) || [])[1]) || 'ko'; } catch (e) { return 'ko'; } };
  /* 12/08 설계8 (사용자): 새 즉위 영상(55초)의 마지막 제목 컷(48~55초)은 글자 없이 비워 두고,
     여기서 「<플레이어 이름> 국왕이 되다」를 영상 위에 겹친다. 18개 언어, 여성 주인공이면 성별 있는 언어는 여왕형. */
  const KING_LINE = {
    ko: (n, f) => `${n} ${f ? '여왕' : '국왕'}이 되다`, en: (n, f) => `${n} becomes ${f ? 'Queen' : 'King'}`, ja: (n, f) => `${n}、${f ? '女王' : '国王'}となる`,
    'zh-CN': (n, f) => `${n}成为${f ? '女王' : '国王'}`, 'zh-TW': (n, f) => `${n}成為${f ? '女王' : '國王'}`, es: (n, f) => `${n} se convierte en ${f ? 'reina' : 'rey'}`,
    pt: (n, f) => `${n} torna-se ${f ? 'rainha' : 'rei'}`, de: (n, f) => `${n} wird ${f ? 'Königin' : 'König'}`, fr: (n, f) => `${n} devient ${f ? 'reine' : 'roi'}`,
    ru: (n, f) => `${n} ${f ? 'становится королевой' : 'становится королём'}`, tr: (n, f) => `${n} ${f ? 'kraliçe' : 'kral'} oluyor`, id: (n, f) => `${n} menjadi ${f ? 'ratu' : 'raja'}`,
    pl: (n, f) => `${n} ${f ? 'zostaje królową' : 'zostaje królem'}`, it: (n, f) => `${n} diventa ${f ? 'regina' : 're'}`,
    uk: (n, f) => `${n} ${f ? 'стає королевою' : 'стає королем'}`, th: (n) => `${n} ขึ้นเป็นกษัตริย์`, ar: (n, f) => `${n} ${f ? 'تصبح ملكة' : 'يصبح ملكًا'}`,
    vi: (n, f) => `${n} trở thành ${f ? 'nữ vương' : 'quốc vương'}` };
  const TITLE_AT = 48.8, TITLE_END = 55, SEEK_TO = 48.2;   // 영상 초
  // 사건 화면 왼쪽 위 제목(12/08 사용자: 「즉위」 대신 「국왕이 되다」 계열, 여성이면 여왕형)
  const KING_HEAD = { ko: (f) => (f ? '여왕' : '국왕') + '이 되다', en: (f) => f ? 'Become Queen' : 'Become King', ja: (f) => (f ? '女王' : '国王') + 'となる',
    'zh-CN': (f) => '成为' + (f ? '女王' : '国王'), 'zh-TW': (f) => '成為' + (f ? '女王' : '國王'), es: (f) => 'Convertirse en ' + (f ? 'reina' : 'rey'),
    pt: (f) => 'Tornar-se ' + (f ? 'rainha' : 'rei'), de: (f) => (f ? 'Königin' : 'König') + ' werden', fr: (f) => 'Devenir ' + (f ? 'reine' : 'roi'),
    ru: (f) => f ? 'Стать королевой' : 'Стать королём', tr: (f) => (f ? 'Kraliçe' : 'Kral') + ' olmak', id: (f) => 'Menjadi ' + (f ? 'ratu' : 'raja'),
    pl: (f) => f ? 'Zostać królową' : 'Zostać królem', it: (f) => 'Diventare ' + (f ? 'regina' : 're'), uk: (f) => f ? 'Стати королевою' : 'Стати королем',
    th: () => 'ขึ้นเป็นกษัตริย์', ar: (f) => f ? 'أن تصبح ملكة' : 'أن تصبح ملكًا', vi: (f) => 'Trở thành ' + (f ? 'nữ vương' : 'quốc vương') };
  function kingHead(L) { const g = (typeof G !== 'undefined' && G) || null; const f = !!(g && g.p && g.p.sex === 'f'); return (KING_HEAD[L] || KING_HEAD.en)(f); }
  function kingLine(L) {
    const g = (typeof G !== 'undefined' && G) || null; const p = (g && g.p) || {}; const n = String(p.name || '').trim(); const f = p.sex === 'f';
    const s = (KING_LINE[L] || KING_LINE.en)(n, f); return n ? s : s.replace(/^[\s、]+/, '');
  }
  function attachKingTitle(L) {
    const w = document.getElementById('evs'); const pic = w && w.querySelector('.pic'); if (!pic) return;
    const d = document.createElement('div'); d.className = 'corKingTitle'; d.textContent = kingLine(L);
    if (L === 'ar') d.dir = 'rtl';
    d.style.cssText = 'position:absolute;left:4%;right:4%;top:29%;text-align:center;pointer-events:none;z-index:2;opacity:0;transition:opacity .8s;' +
      "font:700 clamp(26px,6vw,76px)/1.25 'Noto Serif KR','Nanum Myeongjo','Batang','Noto Serif',serif;color:#f5d78c;letter-spacing:.04em;" +
      'text-shadow:0 3px 6px rgba(0,0,0,.75),0 0 18px rgba(0,0,0,.45)';
    pic.appendChild(d);
    const tick = () => { const v = pic.querySelector('video'); if (!d.isConnected) return; const t = v ? v.currentTime : 0;
      d.style.opacity = (v && t >= TITLE_AT && t < TITLE_END) ? '1' : '0'; requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }
  window.corKingLine1208 = kingLine;   // 시험용
  // 12/08 설계8: game.js 의 G 는 `let G` 라 window.G 가 늘 비어 있었다 → 즉위 화면이 안 열리던 버그. 전역 G 를 직접 본다.
  const gG = () => { try { return (typeof G !== 'undefined' && G) || null; } catch (e) { return null; } };
  function wrap() {
    if (typeof window.becomeKing !== 'function' || window.becomeKing.__cor) return !!(window.becomeKing && window.becomeKing.__cor);
    const orig = window.becomeKing;
    const nb = async function (how) {
      const L = lang(); let opened = false;
      const v0 = window.voice;
      try {
        if (typeof evsOpen === 'function' && gG()) {
          evsOpen({ img: 'coronation', title: kingHead(L), date: `${G.y}${L === 'ko' ? '년 ' + G.m + '월' : '.' + G.m}`, brief: '' });
          opened = true; window.CORON_HOLD1208 = true;   // 카드 알림(ach1123·cardpop1126) 미룸
          try { const v = document.querySelector('#evs .pic video'); if (v && !/\?v=/.test(v.getAttribute('src') || '')) v.src = 'video/ev/coronation.mp4?v=1208k'; } catch (e) {}   // 새 영상 캐시 끊기
          try { attachKingTitle(L); } catch (e) {}
          // 원래 함수의 voice('king') 대신 즉위 해설(한국어는 백관 함성 들어간 것)
          window.voice = function (k) { if (k === 'king') return; return v0.apply(this, arguments); };
          setTimeout(() => { try { v0(L === 'ko' ? 'coronation' : 'king'); } catch (e) {} }, VO_LEAD_MS);
        }
      } catch (e) { opened = false; window.voice = v0; }
      // 12/08 설계8: 즉위 화면이 열린 동안 대사(say)를 한 줄씩 차례로 — 한양 깃발(navy.js 1.5초 감시)의 반지 대사가 동시에 끼어들면
      // 사건 상자 글이 덮여 앞 대사가 끝나지 않고 즉위가 멈추던 문제를 막는다. 끝나면 원래 say 로 되돌린다.
      let sq = null, s0 = null;
      if (opened && typeof say === 'function') {
        s0 = say; let chain = Promise.resolve();
        const run = (self, args) => { if (args[0] === '​__corKing__') { try { const v = document.querySelector('#evs .pic video'); if (v && v.currentTime < SEEK_TO) { v.currentTime = SEEK_TO; v.play && v.play().catch(() => {}); } } catch (e) {} return document.getElementById('evs') && typeof evsWrite === 'function' ? evsWrite(kingLine(L)) : null; } return s0.apply(self, args); };
        sq = function () { const self = this, args = arguments; const pr = chain.then(() => run(self, args)); chain = pr.catch(() => {}); return pr; };
        try { say = sq; } catch (e) { sq = null; }
      }
      try {
        const r = await orig.apply(this, arguments);
        // 12/08 감시 승인: 대사를 빨리 넘겨도 제목을 보게 — 마지막 「계속」 뒤 영상을 48초로 넘기고 「<이름> 국왕이 되다」를 상자에도 띄운다
        if (opened && document.getElementById('evs') && typeof evsWrite === 'function') {
          const seek = () => { try { const v = document.querySelector('#evs .pic video'); if (v && v.currentTime < SEEK_TO) { v.currentTime = SEEK_TO; v.play && v.play().catch(() => {}); } } catch (e) {} };
          try {
            if (sq) await sq.call(null, '​__corKing__');   // 앞 대사가 다 끝날 때까지 기다리는 자리(아래 s0 가로채기에서 처리)
            else { seek(); await evsWrite(kingLine(L)); }
          } catch (e) {}
        }
        return r;
      }
      finally { window.CORON_HOLD1208 = false; try { if (sq && say === sq) say = s0; } catch (e) {} window.voice = v0; if (opened && typeof evsClose === 'function') { try { evsClose(); } catch (e) {} } }
    };
    nb.__cor = true; window.becomeKing = nb;
    try { becomeKing = nb; } catch (e) {}
    return true;
  }
  if (!wrap()) { let n = 0; const t = setInterval(() => { if (wrap() || ++n > 40) clearInterval(t); }, 250); }
})();
