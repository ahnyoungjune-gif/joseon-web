/* lmtemple1207.js (12/07) — 보강안 Phase 1-③: 여주 신륵사 명소 카드 + 절(temple1202.js) ↔ 명소 카드 연결
   - M23_LM 맨 끝에 「sls 신륵사」를 붙인다(맨 끝이라 기존 카드 그림 번호·hQ 순서는 그대로). 그림은 cards1123 이 지도 조각으로 대신 그린다.
   - 고을 안의 절(tp_*)에 들어가면 짝이 되는 명소 카드를 얻는다(이미 있으면 아무 일 없음).
   - memo1123.js · world1123.js · cards1123.js · temple1202.js 뒤에 불러야 한다. 체험판(M23_IS_DEMO)은 건드리지 않는다. */
(function () {
  'use strict';
  if (window.M23_IS_DEMO) return;
  // ---- 설정 ----
  const SLS = ['sls', '신륵사|Silleuksa Temple|神勒寺|神勒寺|神勒寺|Templo Silleuksa|Templo Silleuksa|Tempel Silleuksa|Temple Silleuksa|Храм Silleuksa|Chùa Silleuksa|Kuil Silleuksa|Silleuksa Tapınağı|Świątynia Silleuksa|Tempio Silleuksa|Храм Silleuksa|วัด Silleuksa|معبد Silleuksa|शिल्लुक्सा मंदिर|Silleuksa Temple|Silleuksa Temple|Silleuksa Temple|Silleuksa Temple|Silleuksa Temple|Silleuksa Temple|Silleuksa Temple', 37.299, 127.655, 580];   // [id, 이름(ko|en|ja|zh), 위도, 경도, 세운 해]
  const LINK = { tp_silleuk: 'sls', tp_bulguk: 'bgs', tp_buseok: 'bss', tp_naksan: 'ngs' };   // 절 건물 id → 명소 카드 id
  const NAME_EN_IDX = 1;   // 이름 칸에서 영어 위치
  const KO = (window.LANG || 'ko') === 'ko';
  const TOAST18 = '명소 카드를 얻었다|Landmark card found|名所カードを入手|获得名胜卡片|獲得名勝卡片|Tarjeta de lugar obtenida|Cartão de local obtido|Ortskarte erhalten|Carte de lieu obtenue|Получена карточка достопримечательности|Nhận thẻ danh thắng|Kartu tempat bersejarah didapat|Mekân kartı kazanıldı|Zdobyto kartę zabytku|Carta del luogo ottenuta|Отримано картку пам’ятки|ได้รับการ์ดสถานที่|تم الحصول على بطاقة معلم|दर्शनीय स्थल का कार्ड मिला|Landmark card found|Landmark card found|Landmark card found|Landmark card found|Landmark card found|Landmark card found|Landmark card found'.split('|');


  // 명소 목록 끝에 신륵사 붙이기 (world1123 이 DOMContentLoaded 에 세계 명소를 붙인 뒤에도 맨 끝이 되도록 load 에서 한 번 더 본다)

  // 1209: 이름 칸이 18개 언어(ko|en|ja|zh-CN|zh-TW|es|pt|de|fr|ru|vi|id|tr|pl|it|uk|th|ar)가 됐으므로, 지금 언어의 이름을 번역 표(I18N1123.lm)에 넣어 카드 이름 조회가 그대로 쓰게 한다(설명 칸은 비워 둠)
  const LGS18 = (window.TJ_LANG_ORDER1210||['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar']);
  function injectNames(rows) {
    try {
      const li = LGS18.indexOf(window.LANG || 'ko'); if (li < 0) return;
      const T = window.I18N1123; if (!T) return; if (!T.lm) T.lm = {};
      for (const r of rows) { const p = String(r[1]).split('|'); const nm = p[li] || p[1] || p[0]; const old = T.lm[r[0]]; if (!old || !old[0]) T.lm[r[0]] = [nm, (old && old[1]) || '']; }
    } catch (e) { }
  }
  function addSls() {
    const L = window.M23_LM;
    if (!Array.isArray(L)) return;
    if (L.some(x => x && x[0] === SLS[0])) return;
    L.push(SLS.slice());
    injectNames([SLS]);
  }
  addSls();
  document.addEventListener('DOMContentLoaded', addSls);
  window.addEventListener('load', addSls);

  // 카드 이름 (한국어/영어만 — 다른 말은 영어)
  function cardName(id) {
    const L = window.M23_LM || [];
    const x = L.find(v => v && v[0] === id);
    if (!x) return id;
    const t18 = window.I18N1123 && window.I18N1123.lm && window.I18N1123.lm[id]; if (t18 && t18[0]) return t18[0];
    const p = String(x[1] || id).split('|');
    const li = LGS18.indexOf(window.LANG || 'ko');
    return p[li >= 0 ? li : NAME_EN_IDX] || p[NAME_EN_IDX] || p[0];
  }

  // 절에 들어가면 짝 명소 카드를 얻는다
  function grant(bid) {
    const lid = LINK[bid];
    if (!lid || typeof G === 'undefined' || !G || !G.p) return;
    addSls();
    if (!G.p.m23lm) G.p.m23lm = {};
    if (G.p.m23lm[lid]) return;
    G.p.m23lm[lid] = { y: G.y, m: G.m };
    const nm = cardName(lid);
    try { if (Array.isArray(G.news)) G.news.push('!' + (TOAST18[Math.max(0, LGS18.indexOf(window.LANG || 'ko'))] || TOAST18[1]) + ': ' + nm); } catch (e) { console.error('[lmtemple1207]', e); }
    try {
      const L = window.M23_LM || [];
      const i = L.findIndex(v => v && v[0] === lid);
      if (window.CardPop1126 && window.lmArt1123 && i >= 0) window.CardPop1126('lm', nm, window.lmArt1123(lid, i));
    } catch (e) { console.error('[lmtemple1207]', e); }
  }

  if (typeof openBuilding === 'function') {
    const _ob = openBuilding;
    openBuilding = function (id) {
      try { grant(id); } catch (e) { console.error('[lmtemple1207]', e); }
      return _ob.apply(this, arguments);
    };
  }
  window.LmTemple1207 = { LINK, grant };
})();
