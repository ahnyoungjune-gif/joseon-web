/* ==== techui_fix1210.js (12/10 설계4, master 검수 3가지)
   (1) 기술 효과 글에 영어 키가 그대로 나오던 것(「영지 safe +4」·「영지 order +2」 — 높은 탑·참호·함무라비 법전 등)을 18개 언어 이름으로 바꾼다.
       아래 KEYS 표 = 효과 키 전부(영지 city 키 8개 + 나라 키 5개) × 18개 언어(언어마다 한 줄). techFxText 를 감싸 남은 영어 키만 바꾼다(기존 문구는 그대로).
   (2) 기술 트리 등 창(#win)이 열려 있으면 마을 위 명소 건물 표시(#lm1210-town, z-index 5 — 창과 같은 층이라 창 위로 떴다)를 숨긴다.
   (3) 창이 열려 있으면 화면 아래 「건설 잠김 · 파괴·철거 잠김」 띠(#town-act-bar, fixed z-index 40)를 숨긴다. 창을 닫으면 그대로 돌아온다.
   techs.js·techtree.js·game_xx.js 는 고치지 않는다. */
(function () {
'use strict';
if (window.__TECHUI_FIX1210) return; window.__TECHUI_FIX1210 = true;
const LANGS = (window.TJ_LANG_ORDER1210||['ko','en','ja','zh-CN','zh-TW','es','pt','de','fr','ru','vi','id','tr','pl','it','uk','th','ar']);
const ORDER = ['agri','san','biz','road','edu','mind','safe','order','mil','rs','trade','tax','sea'];
/* 효과 키 표 — 순서: 농업|위생|상업|도로|교육|민심|치안|질서|군사력|연구|교역|세수|뱃길 */
const KEYS = {
 ko: '농업|위생|상업|도로|교육|민심|치안|질서|군사력|연구|교역|세수|뱃길',
 en: 'Agriculture|Sanitation|Commerce|Roads|Education|Sentiment|Safety|Public Order|Military|Research|Trade|Tax|Sea routes',
 ja: '農業|衛生|商業|道路|教育|民心|治安|秩序|軍事力|研究|交易|税収|航路',
 'zh-CN': '农业|卫生|商业|道路|教育|民心|治安|秩序|军力|研究|贸易|税收|航路',
 'zh-TW': '農業|衛生|商業|道路|教育|民心|治安|秩序|軍力|研究|貿易|稅收|航路',
 es: 'Agricultura|Sanidad|Comercio|Caminos|Educación|Ánimo|Seguridad|Orden público|Fuerza militar|Investigación|Comercio exterior|Impuestos|Rutas marítimas',
 pt: 'Agricultura|Saneamento|Comércio|Estradas|Educação|Ânimo|Segurança|Ordem pública|Força militar|Pesquisa|Comércio exterior|Impostos|Rotas marítimas',
 de: 'Landwirtschaft|Hygiene|Handel|Straßen|Bildung|Stimmung|Sicherheit|Ordnung|Militärkraft|Forschung|Außenhandel|Steuern|Seewege',
 fr: 'Agriculture|Hygiène|Commerce|Routes|Éducation|Moral|Sécurité|Ordre public|Force militaire|Recherche|Échanges|Impôts|Routes maritimes',
 ru: 'Земледелие|Санитария|Торговля|Дороги|Образование|Настроение|Безопасность|Порядок|Военная сила|Исследования|Внешняя торговля|Налоги|Морские пути',
 vi: 'Nông nghiệp|Vệ sinh|Thương mại|Đường sá|Giáo dục|Lòng dân|Trị an|Trật tự|Quân lực|Nghiên cứu|Giao thương|Thuế|Đường biển',
 id: 'Pertanian|Sanitasi|Dagang|Jalan|Pendidikan|Sentimen|Keamanan|Ketertiban|Kekuatan militer|Riset|Perdagangan|Pajak|Jalur laut',
 tr: 'Tarım|Sağlık|Ticaret|Yollar|Eğitim|Halk morali|Asayiş|Kamu düzeni|Askerî güç|Araştırma|Dış ticaret|Vergi|Deniz yolları',
 pl: 'Rolnictwo|Higiena|Handel|Drogi|Edukacja|Nastroje|Bezpieczeństwo|Porządek|Siła militarna|Badania|Wymiana|Podatki|Szlaki morskie',
 it: 'Agricoltura|Igiene|Commercio|Strade|Istruzione|Morale|Sicurezza|Ordine pubblico|Forza militare|Ricerca|Scambi|Tasse|Rotte marittime',
 uk: 'Землеробство|Санітарія|Торгівля|Дороги|Освіта|Настрій|Безпека|Порядок|Військова сила|Дослідження|Зовнішня торгівля|Податки|Морські шляхи',
 th: 'เกษตร|สุขาภิบาล|การค้า|ถนน|การศึกษา|ขวัญประชาชน|ความปลอดภัย|ความสงบเรียบร้อย|กำลังทหาร|การวิจัย|การค้าต่างประเทศ|ภาษี|เส้นทางทะเล',
 ar: 'الزراعة|الصحة العامة|التجارة|الطرق|التعليم|المعنويات|الأمن|النظام العام|القوة العسكرية|البحث|التبادل التجاري|الضرائب|الطرق البحرية',
};
const TAB = {}; for (const l of LANGS) { const a = String(KEYS[l] || '').split('|'); TAB[l] = {}; ORDER.forEach((k, i) => { TAB[l][k] = a[i]; }); }
const curLang = () => { try { return (typeof TJ_LANG1210 === 'object' ? TJ_LANG1210.cur() : typeof lang === 'function' ? lang() : window.LANG) || 'ko'; } catch (e) { return window.LANG || 'ko'; } };
const label = k => { const l = curLang(); return (TAB[l] && TAB[l][k]) || TAB.en[k] || k; };
/* 빠진 키 검사: 실제 TECHS 가 쓰는 영지 키 + 나라 키가 18개 언어 표에 모두 있는지 */
function missing() {
  const used = new Set(['mil','rs','trade','tax','sea']);
  try { for (const t of TECHS) if (t.city) for (const k in t.city) used.add(k); } catch (e) {}
  const miss = []; for (const l of LANGS) for (const k of used) if (!TAB[l] || !TAB[l][k]) miss.push(l + ':' + k);
  return { used: [...used], miss };
}

/* (1) 효과 글: 남은 영어 키를 그 언어 이름으로 */
function wrapFx() {
  if (typeof techFxText !== 'function' || techFxText.__fx1210) return;
  const _tf = techFxText;
  techFxText = function (t) {
    let s = _tf.apply(this, arguments);
    try { if (s && t && t.city) for (const k of Object.keys(t.city)) { const re = new RegExp('(^|[^A-Za-z])' + k + '(?![A-Za-z])', 'g'); if (re.test(s)) s = s.replace(re, (m, p) => p + label(k)); } } catch (e) {}
    return s;
  };
  techFxText.__fx1210 = true;
}
wrapFx();
// 뒤에 불리는 파일이 techFxText 를 다시 감싸도 바깥에 한 번 더 씌운다
window.addEventListener('load', wrapFx);
setTimeout(wrapFx, 3000);

/* (2)(3) 창이 열리면 명소 건물 표시와 아래 띠를 숨긴다 */
const st = document.createElement('style');
st.textContent = 'body.win1210-open #lm1210-town{visibility:hidden!important}' +
  'body.win1210-open #town-act-bar{display:none!important}' +
  '#win:not([hidden]) ~ #lm1210-town{visibility:hidden!important}';
document.head.appendChild(st);
function sync() {
  const w = document.getElementById('win');
  const open = !!(w && !w.hidden && w.getClientRects().length);
  document.body && document.body.classList.toggle('win1210-open', open);
}
let mo = null;
function watch() {
  const w = document.getElementById('win');
  if (!w) { setTimeout(watch, 500); return; }
  if (mo) mo.disconnect();
  mo = new MutationObserver(sync);
  mo.observe(w, { attributes: true, attributeFilter: ['hidden', 'style', 'class'] });
  sync();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
setInterval(sync, 700);   // 창이 새로 만들어지는 경우도 따라간다(가벼운 검사)

window.TechUIFix1210 = { KEYS: TAB, LANGS, ORDER, missing, label };
})();
