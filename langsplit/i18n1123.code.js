/* i18n1123.code.js — 생성물(split_lang1207.js). 원본 i18n1123.js 에서 18개 언어 표만 뺀 것. 같은 언어의 i18n1123.<언어>.js 를 먼저 불러야 한다. 직접 고치지 말 것. */
/* 1123 카드·새 도시·명소 이름 18개 언어 (한 파일 — 체험판 파일 수 때문) — build_world.py → slim_web.py */
(function () {
const ALL = (window.__L1207 && window.__L1207.i18n1123) || {};
const lang = (() => { for (const s of document.scripts) { const m = (s.src || '').match(/game_([A-Za-z-]+)\.js/); if (m) return m[1]; } return 'ko'; })();
window.LANG1123 = lang; window.I18N1123 = ALL[lang] || ALL.en;
})();
