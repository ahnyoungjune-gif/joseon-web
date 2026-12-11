/* ==== sphab1126.js (11/26): 생물 카드에 「사는 곳」 한 줄
   사용자 11/26: 「생물은 어디서 사는지도 더빙과 글씨로 알려주고」「일본원숭이처럼 이름에 사는 곳이 든 것은 빼고」
   - 글: data/sphab/<언어>.json {id: "지역 — 사는 터"} (837종). 더빙은 6번 해설 끝에 한 문장 이어 붙임(sphab_dub_1126.py).
   - LM1124.show(id, 칸, 얻음, 'sp') 를 감싸 카드 설명(.d) 아래에 붙인다. lm1124.js · species1124.js 뒤에 불러야 한다. */
(function () {
'use strict';
if (!window.LM1124 || window.M23_IS_DEMO) return;
const LABEL = { ko: '사는 곳', en: 'Habitat', ja: '生息地', 'zh-CN': '栖息地', 'zh-TW': '棲息地', es: 'Hábitat', pt: 'Habitat', de: 'Lebensraum', fr: 'Habitat', ru: 'Ареал', vi: 'Nơi sống', id: 'Habitat', tr: 'Yaşam alanı', pl: 'Siedlisko', it: 'Habitat', uk: 'Ареал', th: 'ถิ่นที่อยู่', ar: 'الموطن' };
const lang = () => String(window.LANG1123 || window.LANG || 'ko');
const cache = {};
const load = L => cache[L] || (cache[L] = fetch(`data/sphab/${L}.json?v=1126hb`).then(r => r.ok ? r.json() : {}).catch(() => ({})));
const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const st = document.createElement('style');
st.textContent = '#lmv .hab1126{margin-top:6px;font-size:13px;color:#6a4a20}#lmv .hab1126 b{color:#8a5a10;margin-right:6px}';
document.head.appendChild(st);
const _show = window.LM1124.show;
window.LM1124.show = function (id, box, got, kind) {
  const r = _show.apply(this, arguments);
  try {
    if (kind === 'sp' && got) {
      const L = lang(); const card = box && box.closest ? box.closest('#lmv') : null;
      load(L).then(H => {
        const t = H[id]; if (!t || !card) return;
        const d = card.querySelector('.d'); if (!d || d.querySelector('.hab1126')) return;
        const el = document.createElement('div'); el.className = 'hab1126'; el.innerHTML = `<b>${esc(LABEL[L] || LABEL.en)}</b>${esc(t)}`; d.appendChild(el);
      });
    }
  } catch (e) { console.error('[sphab1126]', e); }
  return r;
};
window.SpHab1126 = { get: id => load(lang()).then(H => H[id] || '') };
})();
