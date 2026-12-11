/* 1123 사용자: 나무꾼 「나무 심기」 — 조선 후기 헐벗은 산을 울창하게 가꾸면 사냥터 수확이 늘어난다 (웹·체험판 공통, 18개 언어)
   숲(c.m23forest, 0~100): 처음 값은 그 시대의 산림(17세기부터 땔감·화전·온돌로 줄어 19세기 말 크게 헐벗음) ± 고을마다 조금.
   나무 심기(나무꾼만, 사냥터, 하루·기력 10): 숲 +3~6 (체력에 따라). 나무하기: 솎아베기·가지치기라 숲 +0.5 (나무꾼은 +1) — 11/24 사용자.
   사냥·약초 수확 = 숲 배수 FOREST_MUL(숲): 30% 이하 ×1, 100% ×1.7. 숲 70% 이상이면 사냥에서 가죽을 하나 더 얻을 때가 있다. */
(function () {
'use strict';
if (!window.M23 || !window.M23.wrap) return;
const { wrap } = window.M23;
const PLANT_BASE = 3, PLANT_HP_DIV = 30, PLANT_MAX = 6;   // 한 번 심으면 숲 +3~6
const LOG_CUT = 0.5, LOG_CUT_WOOD = 1;                      // 나무하기(솎아베기)로 늘어나는 숲
const RICH = 70, EXTRA_PELT = 0.35;                         // 울창한 숲: 가죽 하나 더 나올 확률
const STA = 10;
const FOREST_BY_YEAR = [[0, 78], [1600, 70], [1700, 58], [1800, 45], [1860, 36], [1900, 30]];   // 그 시대 산림 (%)
const D = {
  ko: ['나무 심기 (숲 {0}%)', '나무를 심었다. {0}의 숲 {1}% → {2}%', '숲이 울창해 수확이 늘었다 (+{0}냥)', '울창한 숲에서 {0}을(를) 하나 더 얻었다', '숲 {0}% — 나무꾼이 나무를 심으면 울창해지고 사냥터 수확이 늘어난다', '숲이 울창해 약재를 {0}단 더 캤다'],
  en: ['Plant trees (forest {0}%)', 'You planted trees. Forest of {0}: {1}% → {2}%', 'The lush forest gave more (+{0} nyang)', 'The lush forest gave one more {0}', 'Forest {0}% — a woodcutter can plant trees to make it lush and raise hunting-ground harvests', 'The lush forest gave {0} more bundles of herbs'],
  ja: ['植林（森 {0}%）', '木を植えた。{0}の森 {1}% → {2}%', '森が茂って収穫が増えた（+{0}両）', '茂った森で{0}をもう一つ得た', '森 {0}% — 木こりが木を植えると茂り、狩り場の収穫が増える', '森が茂って薬草を{0}束多く採った'],
  'zh-CN': ['植树（森林 {0}%）', '种下了树。{0}的森林 {1}% → {2}%', '森林茂密，收获增加（+{0}两）', '在茂密的森林里多得到一张{0}', '森林 {0}% — 樵夫植树可让森林茂密，猎场收获增加', '森林茂密，多采了{0}捆药材'],
  'zh-TW': ['植樹（森林 {0}%）', '種下了樹。{0}的森林 {1}% → {2}%', '森林茂密，收穫增加（+{0}兩）', '在茂密的森林裡多得到一張{0}', '森林 {0}% — 樵夫植樹可讓森林茂密，獵場收穫增加', '森林茂密，多採了{0}捆藥材'],
  es: ['Plantar árboles (bosque {0}%)', 'Plantaste árboles. Bosque de {0}: {1}% → {2}%', 'El bosque frondoso dio más (+{0} nyang)', 'El bosque frondoso dio otra {0}', 'Bosque {0}%: un leñador puede plantar árboles para que crezca y aumente la caza', 'El bosque frondoso dio {0} manojos más de hierbas'],
  pt: ['Plantar árvores (floresta {0}%)', 'Você plantou árvores. Floresta de {0}: {1}% → {2}%', 'A floresta densa rendeu mais (+{0} nyang)', 'A floresta densa rendeu mais um(a) {0}', 'Floresta {0}% — um lenhador pode plantar árvores para adensá-la e aumentar a caça', 'A floresta densa rendeu {0} feixes a mais de ervas'],
  de: ['Bäume pflanzen (Wald {0} %)', 'Du hast Bäume gepflanzt. Wald von {0}: {1} % → {2} %', 'Der dichte Wald brachte mehr (+{0} Nyang)', 'Der dichte Wald brachte noch ein {0}', 'Wald {0} % — ein Holzfäller kann Bäume pflanzen, damit er dicht wird und das Jagdrevier mehr abwirft', 'Der dichte Wald brachte {0} Bündel Kräuter mehr'],
  fr: ['Planter des arbres (forêt {0} %)', 'Vous avez planté des arbres. Forêt de {0} : {1} % → {2} %', 'La forêt dense a rapporté plus (+{0} nyang)', 'La forêt dense a donné un(e) {0} de plus', 'Forêt {0} % — un bûcheron peut planter des arbres pour la densifier et augmenter la chasse', 'La forêt dense a donné {0} bottes d’herbes en plus'],
  ru: ['Сажать деревья (лес {0}%)', 'Вы посадили деревья. Лес у {0}: {1}% → {2}%', 'Густой лес дал больше (+{0} нян)', 'Густой лес дал ещё одну шкуру: {0}', 'Лес {0}% — дровосек может сажать деревья, чтобы лес загустел и охотничьи угодья давали больше', 'Густой лес дал ещё {0} пучков трав'],
  vi: ['Trồng cây (rừng {0}%)', 'Bạn đã trồng cây. Rừng ở {0}: {1}% → {2}%', 'Rừng rậm cho thu hoạch nhiều hơn (+{0} nyang)', 'Rừng rậm cho thêm một {0}', 'Rừng {0}% — tiều phu trồng cây sẽ làm rừng rậm hơn và bãi săn thu được nhiều hơn', 'Rừng rậm cho thêm {0} bó dược liệu'],
  id: ['Tanam pohon (hutan {0}%)', 'Kamu menanam pohon. Hutan {0}: {1}% → {2}%', 'Hutan lebat memberi hasil lebih (+{0} nyang)', 'Hutan lebat memberi satu {0} lagi', 'Hutan {0}% — penebang bisa menanam pohon agar hutan lebat dan hasil buruan bertambah', 'Hutan lebat memberi {0} ikat herba lagi'],
  tr: ['Ağaç dik (orman %{0})', 'Ağaç diktin. {0} ormanı: %{1} → %{2}', 'Gür orman daha çok verdi (+{0} nyang)', 'Gür ormandan bir {0} daha çıktı', 'Orman %{0} — oduncu ağaç dikerek ormanı gürleştirebilir ve av alanının verimini artırabilir', 'Gür orman {0} demet daha şifalı ot verdi'],
  pl: ['Sadź drzewa (las {0}%)', 'Posadziłeś drzewa. Las w {0}: {1}% → {2}%', 'Gęsty las dał więcej (+{0} nyang)', 'Gęsty las dał jeszcze jedną: {0}', 'Las {0}% — drwal może sadzić drzewa, by las zgęstniał, a łowisko dawało więcej', 'Gęsty las dał {0} pęczków ziół więcej'],
  it: ['Pianta alberi (foresta {0}%)', 'Hai piantato alberi. Foresta di {0}: {1}% → {2}%', 'La foresta rigogliosa ha reso di più (+{0} nyang)', 'La foresta rigogliosa ha dato un(a) {0} in più', 'Foresta {0}% — un taglialegna può piantare alberi per infoltirla e aumentare la caccia', 'La foresta rigogliosa ha dato {0} mazzi di erbe in più'],
  uk: ['Садити дерева (ліс {0}%)', 'Ви посадили дерева. Ліс біля {0}: {1}% → {2}%', 'Густий ліс дав більше (+{0} нян)', 'Густий ліс дав ще одну шкуру: {0}', 'Ліс {0}% — дроворуб може садити дерева, щоб ліс загустів і мисливські угіддя давали більше', 'Густий ліс дав ще {0} пучків трав'],
  th: ['ปลูกต้นไม้ (ป่า {0}%)', 'คุณปลูกต้นไม้แล้ว ป่าของ{0}: {1}% → {2}%', 'ป่าอุดมทำให้ได้มากขึ้น (+{0} นยาง)', 'ป่าอุดมให้{0}เพิ่มอีกหนึ่ง', 'ป่า {0}% — คนตัดไม้ปลูกต้นไม้ได้ ป่าจะอุดมขึ้นและล่าสัตว์ได้มากขึ้น', 'ป่าอุดมให้สมุนไพรเพิ่มอีก {0} มัด'],
  ar: ['ازرع أشجارًا (الغابة {0}%)', 'زرعت أشجارًا. غابة {0}: {1}% ← {2}%', 'الغابة الكثيفة أعطت أكثر (+{0} نيانغ)', 'الغابة الكثيفة أعطت {0} إضافيًا', 'الغابة {0}% — يستطيع الحطّاب زرع الأشجار فتكثف الغابة ويزيد صيد المصيد', 'الغابة الكثيفة أعطت {0} حزم أعشاب إضافية']
};
const lang = window.LANG1123 || (() => { for (const s of document.scripts) { const m = (s.src || '').match(/game_([A-Za-z-]+)\.js/); if (m) return m[1]; } return 'ko'; })();
const T = (i, ...a) => ((D[lang] || D.en)[i]).replace(/\{(\d)\}/g, (m, k) => a[+k]);
const hasG = () => typeof G !== 'undefined' && G && G.p;
function seed(id) { let h = 7; for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return (h % 21) - 10; }   // 고을마다 −10~+10
function baseOf(y) { let v = FOREST_BY_YEAR[0][1]; for (const [yy, f] of FOREST_BY_YEAR) if (y >= yy) v = f; return v; }
function forest(c) { if (!c) return 50; if (c.m23forest == null) c.m23forest = Math.max(10, Math.min(95, baseOf(G.y) + seed(c.id))); return c.m23forest; }
function mul(c) { const f = forest(c); return Math.max(1, 0.7 + f / 100); }   // 30% → ×1, 100% → ×1.7
window.Forest1123 = { forest, mul };
const here = () => hasG() ? G.cities[G.p.city] : null;
async function plant(c) {
  if (!(await useDay())) return;
  const p = G.p, f0 = forest(c), add = Math.min(PLANT_MAX, PLANT_BASE + Math.floor((p.st.hp || 50) / PLANT_HP_DIV));
  c.m23forest = Math.min(100, f0 + add); try { sfx('chop'); } catch (e) { }
  try { grow('hp', 0.6); } catch (e) { }
  G.news.push(T(1, c.name, Math.round(f0), Math.round(c.m23forest)));
  await spend(1, STA);
}
wrap('bActions', f => function (id, c) {
  const A = f.apply(this, arguments);
  try {
    if (!Array.isArray(A) || id !== 'hunt' || !c || !hasG()) return A;
    // 사냥터 기본 차례: [사냥, 가죽·약재 팔기, 나무하기, 약초 캐기, …] — 나무하기 글은 언어마다 달라서 자리로 찾는다
    const WOOD_IDX = 2, wa = A.length > WOOD_IDX + 1 ? A[WOOD_IDX] : null;
    if (wa && typeof wa.fn === 'function' && !wa._f1123) {   // 나무하기는 숲을 조금 줄인다
      const fn = wa.fn; wa._f1123 = 1;
      wa.fn = async function () { const d0 = G.p.days; const r = await fn.apply(this, arguments); if (G.p.days !== d0) c.m23forest = Math.min(100, forest(c) + (hasProf('wood') ? LOG_CUT_WOOD : LOG_CUT)); return r; };
    }
    if (typeof hasProf === 'function' && hasProf('wood')) A.splice(1, 0, { l: T(0, Math.round(forest(c))), fn: () => plant(c), day: 1, note: T(4, Math.round(forest(c))) });
  } catch (e) { console.error('[forest1123]', e); }
  return A;
});
// 사냥: 숲이 울창할수록 번 돈을 더 주고, 울창하면 가죽을 하나 더
if (typeof hunt === 'function') {
  const _h = hunt;
  window.hunt = hunt = async function () {
    const p = G.p, c = here(), m0 = p.money, g0 = Object.assign({}, p.goods); const r = await _h.apply(this, arguments);
    try {
      const m = mul(c), gain = p.money - m0;
      if (gain > 0 && m > 1) { const extra = Math.round(gain * (m - 1)); p.money += extra; G.news.push(T(2, extra)); }
      if (forest(c) >= RICH && Math.random() < EXTRA_PELT) for (const k of Object.keys(p.goods)) if ((p.goods[k] || 0) > (g0[k] || 0)) { p.goods[k]++; G.news.push(T(3, k)); break; }   // 이번 사냥에서 늘어난 가죽
    } catch (e) { console.error('[forest1123] hunt', e); }
    return r;
  };
}
if (typeof herb === 'function') {
  const _hb = herb;
  window.herb = herb = async function () {
    const p = G.p, c = here(), g0 = Object.assign({}, p.goods); const r = await _hb.apply(this, arguments);
    try { const m = mul(c); if (m > 1) for (const k of Object.keys(p.goods)) { const got = (p.goods[k] || 0) - (g0[k] || 0); if (got > 0) { const extra = Math.round(got * (m - 1)); if (extra > 0) { p.goods[k] += extra; G.news.push(T(5, extra)); } break; } } } catch (e) { }   // 이번에 늘어난 약재(이름은 언어마다 다름)
    return r;
  };
}
})();
