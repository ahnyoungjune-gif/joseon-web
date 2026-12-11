/* ==== well1211.js (12/11 설계봇1, 오너 결정 아이템 425) — 건설창 「우물」(공동 우물) 짓기
   - 건물 id 'well' (기존 그림 그대로: 안드로이드판 img/well.webp · 체험판 3D town3d/models/gem_16.glb·b45/well.webp, 새 모양 없음).
   - 고을당 여러 개: 첫 우물은 보통 건설 목록, 그 뒤엔 건설창에 「우물 하나 더 파기 · n/m」 줄이 붙는다(최대 1+고을 크기, 5개까지).
   - 값은 SPEC 한 곳. 효과(근거는 설계봇1\우물건설_1211\보고.md):
       첫 우물 BUILD_FX 위생+2 민심+1 · 더 판 우물마다 위생+1 (12/11 master 확정: 아래 효과는 우물 2개까지만)
       돌림병·위생 사건(질병 disease·위생 sanit) 생길 확률 ×(1−0.15×개수), 최대 −30%
       가축 전염병 확률 ×(1−0.08×개수), 최대 −16%   ← livestock1211.js probs() 한 줄 훅
       계층 만족도 +1×개수, 최대 +2                   ← policy1209.js target() 한 줄 훅
       가뭄 피해(인구·농업·민심) 15%×개수 되돌림, 최대 30% · 역병 피해 10%×개수, 최대 20%
       파괴하면 더 판 우물의 위생 +1 몫도 뺀다
   - nation.js disasters()·game.js spawnIssue() 는 언어별 game_xx.js 묶음 27개에 복사돼 있어 고치지 않고 여기서 감싼다
     (재해는 eng_bld1211.js 와 같은 「소식 줄로 알아내고 되돌림」 방식).
   - 저장: c.wellN(판 우물 수)·c.wellPend(더 파는 중) — 옛 저장에 없으면 0/1 로 읽는다. ==== */
(function () {
  'use strict';
  if (window.Well1211) return;
  const SPEC = {
    cost: 2500,          // 안드로이드판·체험판 건물비 10배 기준(주막·놀이판 4000 · 약방 6000 위생+3) → 작은 시설
    days: 8,             // 공사 날 (놀이판 10 · 주막 12 보다 짧게)
    seats: [2, '머슴'],  // 일꾼 자리 (workers1209 SEATS 형식)
    span: 1.6,           // 2D 건물 폭 칸(2D만). 3D는 12/11 master 0.5배: town_game B45 16 = 1.13 → 바닥 폭 3.36
    fx: { san: 2, mind: 1 }, fxMore: { san: 1 },
    maxBase: 1, maxCap: 5,                 // 고을당 최대 = 1 + 고을 크기, 5 넘지 않음
    // 12/11 master 확정: 효과는 우물 2개까지만(그 이상은 위생 +1씩만)
    issueCut: 0.15, issueCap: 0.30,        // 질병·위생 사건
    vetCut: 0.08, vetCap: 0.16,            // 가축 전염병
    sat: 1, satCap: 2,                     // 계층 만족도
    guard: { drought: [0.15, 0.30], plague: [0.10, 0.20] }
  };
  const LANGS = (window.TJ_LANG_ORDER1210 || ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar', 'hi', 'ms', 'nl', 'sv', 'cs', 'hu', 'fil', 'ro']);
  /* 26개 언어 새 키 표 (순서 ko en ja zh-CN zh-TW es pt de fr ru vi id tr pl it uk th ar hi ms nl sv cs hu fil ro) — JLoc.LANGS 는 건드리지 않음 */
  const TX = {
    b_well: '우물|Well|井戸|水井|水井|Pozo|Poço|Brunnen|Puits|Колодец|Giếng|Sumur|Kuyu|Studnia|Pozzo|Криниця|บ่อน้ำ|بئر|कुआँ|Perigi|Put|Brunn|Studna|Kút|Balon|Fântână',
    bd_well: '마을 사람이 함께 쓰는 돌우물. 깨끗한 물로 돌림병이 줄고 가뭄을 견딘다. 고을에 여러 개 팔 수 있다.|A stone well shared by the village. Clean water means fewer epidemics and better drought survival. A town can dig several.|村人が共に使う石の井戸。きれいな水で疫病が減り、日照りに耐えられる。町に何本も掘れる。|村民共用的石井。干净的水让疫病减少，也能抵御干旱。一座城镇可以挖好几口。|村民共用的石井。乾淨的水讓疫病減少，也能抵禦乾旱。一座城鎮可以挖好幾口。|Un pozo de piedra compartido por el pueblo. El agua limpia reduce las epidemias y ayuda a resistir la sequía. Se pueden cavar varios por ciudad.|Um poço de pedra partilhado pela aldeia. Água limpa reduz epidemias e ajuda a resistir à seca. Cada cidade pode cavar vários.|Ein steinerner Dorfbrunnen für alle. Sauberes Wasser bedeutet weniger Seuchen und mehr Halt in Dürrezeiten. Eine Stadt kann mehrere graben.|Un puits de pierre partagé par le village. L’eau propre réduit les épidémies et aide à tenir pendant la sécheresse. Une ville peut en creuser plusieurs.|Общий каменный колодец для всей деревни. Чистая вода — меньше эпидемий и легче пережить засуху. В городе можно вырыть несколько.|Giếng đá chung của cả làng. Nước sạch giúp giảm dịch bệnh và chống chịu hạn hán. Mỗi thành có thể đào nhiều giếng.|Sumur batu yang dipakai bersama warga desa. Air bersih mengurangi wabah dan membantu bertahan saat kemarau. Satu kota bisa menggali beberapa.|Köyün ortak kullandığı taş kuyu. Temiz su salgınları azaltır ve kuraklığa dayanmayı sağlar. Bir kasabada birkaç tane kazılabilir.|Kamienna studnia wspólna dla całej wsi. Czysta woda to mniej zaraz i łatwiejsze przetrwanie suszy. W mieście można wykopać kilka.|Un pozzo di pietra condiviso dal villaggio. L’acqua pulita riduce le epidemie e aiuta a resistere alla siccità. Ogni città può scavarne diversi.|Спільна кам’яна криниця для всього села. Чиста вода — менше епідемій і легше пережити посуху. У місті можна викопати кілька.|บ่อน้ำหินที่ชาวบ้านใช้ร่วมกัน น้ำสะอาดช่วยลดโรคระบาดและช่วยให้ผ่านภัยแล้งได้ เมืองหนึ่งขุดได้หลายบ่อ|بئر حجرية يتشاركها أهل القرية. الماء النظيف يقلل الأوبئة ويساعد على الصمود في الجفاف. يمكن حفر عدة آبار في المدينة.|गाँव का साझा पत्थर का कुआँ। साफ़ पानी से महामारी घटती है और सूखे में सहारा मिलता है। एक नगर में कई कुएँ खोदे जा सकते हैं।|Perigi batu yang dikongsi penduduk kampung. Air bersih mengurangkan wabak dan membantu bertahan ketika kemarau. Sebuah bandar boleh menggali beberapa.|Een stenen dorpsput voor iedereen. Schoon water betekent minder epidemieën en beter bestand zijn tegen droogte. Een stad kan er meerdere graven.|En stenbrunn som hela byn delar. Rent vatten ger färre farsoter och hjälper mot torka. En stad kan gräva flera.|Kamenná studna společná pro celou vesnici. Čistá voda znamená méně epidemií a snazší přečkání sucha. Ve městě jich lze vykopat několik.|Az egész falu közös kőkútja. A tiszta víz kevesebb járványt jelent, és segít átvészelni az aszályt. Egy városban több is ásható.|Batong balon na pinagsasaluhan ng buong nayon. Ang malinis na tubig ay nagpapababa ng salot at tumutulong sa tagtuyot. Puwedeng maghukay ng ilan sa isang bayan.|O fântână de piatră folosită de tot satul. Apa curată înseamnă mai puține molime și rezistență la secetă. Un oraș poate săpa mai multe.',
    w_more: '우물 하나 더 파기 · {n}/{m}|Dig another well · {n}/{m}|井戸をもう一つ掘る · {n}/{m}|再挖一口井 · {n}/{m}|再挖一口井 · {n}/{m}|Cavar otro pozo · {n}/{m}|Cavar outro poço · {n}/{m}|Noch einen Brunnen graben · {n}/{m}|Creuser un autre puits · {n}/{m}|Вырыть ещё колодец · {n}/{m}|Đào thêm một giếng · {n}/{m}|Gali sumur lagi · {n}/{m}|Bir kuyu daha kaz · {n}/{m}|Wykop kolejną studnię · {n}/{m}|Scava un altro pozzo · {n}/{m}|Викопати ще криницю · {n}/{m}|ขุดบ่อน้ำเพิ่มอีกบ่อ · {n}/{m}|احفر بئرًا أخرى · {n}/{m}|एक और कुआँ खोदें · {n}/{m}|Gali satu lagi perigi · {n}/{m}|Nog een put graven · {n}/{m}|Gräv en brunn till · {n}/{m}|Vykopat další studnu · {n}/{m}|Még egy kút ásása · {n}/{m}|Maghukay ng isa pang balon · {n}/{m}|Sapă încă o fântână · {n}/{m}',
    w_btn: '파기|Dig|掘る|挖掘|挖掘|Cavar|Cavar|Graben|Creuser|Рыть|Đào|Gali|Kaz|Kop|Scava|Копати|ขุด|احفر|खोदें|Gali|Graven|Gräv|Kopat|Ásás|Hukayin|Sapă',
    w_busy: '공사 중|Under construction|工事中|施工中|施工中|En obras|Em obras|Im Bau|En chantier|Строится|Đang xây|Sedang dibangun|İnşaatta|W budowie|In costruzione|Будується|กำลังก่อสร้าง|قيد البناء|निर्माणाधीन|Dalam pembinaan|In aanbouw|Under uppförande|Ve výstavbě|Építés alatt|Ginagawa|În construcție',
    w_full: '다 팠다|All dug|掘り終えた|已挖满|已挖滿|Completo|Completo|Alle gegraben|Complet|Все вырыты|Đã đủ|Sudah penuh|Tamamlandı|Komplet|Completo|Усі викопано|ครบแล้ว|اكتمل|पूरे हो गए|Sudah penuh|Alles gegraven|Alla grävda|Hotovo|Mind kiásva|Kumpleto na|Complet',
    w_dig: '{c}에 우물을 하나 더 판다 — {d}일|{c}: digging another well — {d} days|{c}で井戸をもう一つ掘る — {d}日|{c}再挖一口井 — {d}天|{c}再挖一口井 — {d}天|{c}: se cava otro pozo — {d} días|{c}: cavando outro poço — {d} dias|{c}: ein weiterer Brunnen wird gegraben — {d} Tage|{c} : un autre puits est creusé — {d} jours|{c}: роют ещё колодец — {d} дн.|{c}: đang đào thêm giếng — {d} ngày|{c}: menggali sumur lagi — {d} hari|{c}: bir kuyu daha kazılıyor — {d} gün|{c}: kopiemy kolejną studnię — {d} dni|{c}: si scava un altro pozzo — {d} giorni|{c}: копають ще криницю — {d} дн.|{c}: กำลังขุดบ่อน้ำเพิ่ม — {d} วัน|{c}: يجري حفر بئر أخرى — {d} يومًا|{c}: एक और कुआँ खुद रहा है — {d} दिन|{c}: menggali satu lagi perigi — {d} hari|{c}: er wordt nog een put gegraven — {d} dagen|{c}: en brunn till grävs — {d} dagar|{c}: kope se další studna — {d} dní|{c}: újabb kút ásása — {d} nap|{c}: naghuhukay ng isa pang balon — {d} araw|{c}: se sapă încă o fântână — {d} zile',
    w_relief: '!{c}: 우물 {n}개 덕에 {d} 피해가 {p}% 줄었다|!{c}: {n} wells cut the {d} damage by {p}%|!{c}：井戸{n}つのおかげで{d}の被害が{p}%減った|!{c}：多亏{n}口井，{d}的损失减少了{p}%|!{c}：多虧{n}口井，{d}的損失減少了{p}%|!{c}: gracias a {n} pozos, los daños de {d} bajaron un {p}%|!{c}: graças a {n} poços, os danos de {d} caíram {p}%|!{c}: Dank {n} Brunnen sank der Schaden durch {d} um {p}%|!{c} : grâce à {n} puits, les dégâts de {d} ont baissé de {p}%|!{c}: колодцев {n} — ущерб от «{d}» меньше на {p}%|!{c}: nhờ {n} giếng, thiệt hại do {d} giảm {p}%|!{c}: berkat {n} sumur, kerusakan akibat {d} turun {p}%|!{c}: {n} kuyu sayesinde {d} zararı %{p} azaldı|!{c}: studnie, {n} szt., zmniejszyły szkody od {d} o {p}%|!{c}: grazie a {n} pozzi, i danni da {d} sono calati del {p}%|!{c}: криниць {n} — шкода від «{d}» менша на {p}%|!{c}: บ่อน้ำ {n} บ่อช่วยลดความเสียหายจาก{d} {p}%|!{c}: بفضل {n} آبار انخفضت أضرار {d} بنسبة {p}%|!{c}: {n} कुओं के कारण {d} का नुकसान {p}% कम हुआ|!{c}: berkat {n} perigi, kerosakan {d} berkurang {p}%|!{c}: dankzij {n} putten was de schade door {d} {p}% kleiner|!{c}: tack vare {n} brunnar minskade skadan av {d} med {p}%|!{c}: díky studním, celkem {n}, byly škody od {d} menší o {p}%|!{c}: {n} kútnak köszönhetően a(z) {d} kára {p}%-kal csökkent|!{c}: dahil sa {n} balon, bumaba nang {p}% ang pinsala ng {d}|!{c}: datorită celor {n} fântâni, pagubele de la {d} au scăzut cu {p}%',
    w_san: '위생|Sanitation|衛生|卫生|衛生|Higiene|Higiene|Hygiene|Hygiène|Санитария|Vệ sinh|Sanitasi|Hijyen|Higiena|Igiene|Санітарія|สุขอนามัย|النظافة|स्वच्छता|Kebersihan|Hygiëne|Hygien|Hygiena|Higiénia|Kalinisan|Igienă'
  };
  const lang0 = () => { try { if (typeof TJ_LANG1210 === 'object' && TJ_LANG1210.cur) return TJ_LANG1210.cur(); const m = location.pathname.match(/index_([A-Za-z-]+)\.html/); if (m) return m[1]; if (typeof LANG === 'string' && LANG) return LANG; return (document.documentElement.lang || 'ko'); } catch (e) { return 'ko'; } };
  const IDX = () => { const i = LANGS.indexOf(lang0()); return i < 0 ? 1 : i; };
  function L(k, o) { const row = TX[k]; if (!row) return k; const a = row.split('|'); let s = a[IDX()] || a[1] || a[0]; if (o) for (const q in o) s = s.split('{' + q + '}').join(o[q]); return s; }
  const cl = (v) => Math.max(0, Math.min(100, Math.round(v)));
  const fm = (n) => { try { return typeof fmt === 'function' ? fmt(n) : Math.round(n).toLocaleString('en-US'); } catch (e) { return String(n); } };

  /* ---------- 등록 ---------- */
  let SCALE = 1;
  function regBld() {
    try {
      if (typeof BUILD === 'undefined' || typeof BUILD_COST === 'undefined') return false;
      SCALE = (BUILD_COST.workshop || 8000) >= 2000 ? 1 : 0.1;    // eng_bld1211 과 같은 규칙(건물비 10배 판 여부)
      if (!BUILD.well) BUILD.well = { get n() { return L('b_well'); }, spr: 'well', get d() { return L('bd_well'); } };
      if (!BUILD_COST.well) BUILD_COST.well = Math.round(SPEC.cost * SCALE);
      if (typeof BUILD_FX !== 'undefined' && !BUILD_FX.well) BUILD_FX.well = Object.assign({}, SPEC.fx);
      if (typeof BUILD_DAYS !== 'undefined' && BUILD_DAYS.well == null) BUILD_DAYS.well = SPEC.days;
      if (typeof BSPAN !== 'undefined' && BSPAN.well == null) BSPAN.well = SPEC.span;
      if (typeof IMG !== 'undefined' && !IMG.well && typeof loadImg === 'function') loadImg('well', 'img/well.webp');
      return true;
    } catch (e) { console.warn('well1211 bld', e); return true; }
  }
  function regSeats() { try { const W = window.Workers1209; if (!W) return !document.querySelector('script[src*="workers1209"]'); if (W.SEATS && !W.SEATS.well) W.SEATS.well = SPEC.seats.slice(); return true; } catch (e) { return true; } }

  /* ---------- 개수 ---------- */
  function maxOf(c) { return Math.min(SPEC.maxCap, SPEC.maxBase + Math.max(1, (c && c.size) || 1)); }
  function count(c) {
    if (!c || !Array.isArray(c.bld)) return 0;
    if (!c.bld.includes('well')) {   // 파괴(철거)됨: 철거는 첫 우물 몫(위생+2 민심+1)만 빼므로 더 판 우물 몫(위생+1씩)도 여기서 뺀다
      if ((c.wellN || 0) > 1) { for (const [k, v] of Object.entries(SPEC.fxMore)) c[k] = cl((c[k] || 0) - v * (c.wellN - 1)); }
      if (Array.isArray(c.cons) && c.cons.some(e => e && e.b === 'well' && e.wx)) c.cons = c.cons.filter(e => !(e && e.b === 'well' && e.wx));   // 파던 우물도 거둠
      if (c.wellN) c.wellN = 0; c.wellPend = 0; return 0;
    }
    const pend = (c.cons || []).filter(e => e && e.b === 'well' && e.wx).length;
    let n = Math.max(1, c.wellN || 1);
    if ((c.wellPend || 0) > pend) { n += (c.wellPend - pend); }   // 더 판 우물이 다 지어짐(consTick 이 c.cons 에서 뺌)
    c.wellPend = pend; c.wellN = Math.min(maxOf(c), n);
    return c.wellN;
  }
  const lin = (n, k, cap) => Math.min(cap, k * n);

  /* ---------- 훅 값(다른 파일에서 한 줄로 부름) ---------- */
  function satMod(c /*, group */) { const n = count(c); return n ? Math.min(SPEC.satCap, SPEC.sat * n) : 0; }
  function vetMul(c) { return 1 - lin(count(c), SPEC.vetCut, SPEC.vetCap); }
  function issueCut(c) { return lin(count(c), SPEC.issueCut, SPEC.issueCap); }
  function guard(c, dis) { const g = SPEC.guard[dis]; return g ? lin(count(c), g[0], g[1]) : 0; }

  /* ---------- 질병·위생 사건: game.js spawnIssue 감싸기 ---------- */
  function wrapIssue() {
    if (typeof spawnIssue !== 'function' || spawnIssue.__well) return typeof spawnIssue === 'function';
    const _sp = spawnIssue;
    const f = function (c, type) {
      const n0 = c && Array.isArray(c.issues) ? c.issues.length : 0; const r = _sp.apply(this, arguments);
      try { if (!type && c && c.issues && c.issues.length > n0) { const is = c.issues[c.issues.length - 1]; if (is && (is.type === 'disease' || is.type === 'sanit') && Math.random() < issueCut(c)) c.issues.pop(); } } catch (e) { }
      return r;
    };
    f.__well = 1; try { window.spawnIssue = f; } catch (e) { } spawnIssue = f; return true;   // eslint-disable-line no-global-assign
  }

  /* ---------- 가뭄·역병 피해 되돌림: monthly 감싸기 (nation.js disasters() 는 닫힌 함수 → 소식 줄로 알아냄) ---------- */
  function ownedC() { try { return typeof owned === 'function' ? owned() : Object.values(G.cities).filter(c => c.owner === 'player'); } catch (e) { return []; } }
  function hasT(id) { try { return (G.p.techs || []).includes(id); } catch (e) { return false; } }
  function pre() { const s = { n0: (G && G.news) ? G.news.length : 0, c: {} }; for (const c of ownedC()) if (count(c)) s.c[c.id] = { pop: c.pop || 0 }; return s; }
  function post(s) {
    const DL = window.DISASTERS || []; if (!DL.length || !G || !G.news) return;
    const lines = G.news.slice(s.n0).filter(t => typeof t === 'string' && t[0] === '!');
    for (const c of ownedC()) {
      const sn = s.c[c.id]; if (!sn) continue;
      for (const d of DL) {
        const g = guard(c, d.id); if (!(g > 0)) continue;
        if (!lines.some(t => t.indexOf(d.n) >= 0 && t.indexOf(c.name) > t.indexOf(d.n))) continue;
        const prep = (d.guard || []).filter(hasT).length / Math.max(1, (d.guard || []).length) * 0.85;
        const lost = Math.round(sn.pop * d.loss * (1 - prep)), back = Math.round(lost * g);
        c.pop = (c.pop || 0) + back; for (const [k, v] of Object.entries(d.fx || {})) c[k] = cl((c[k] || 0) - v * (1 - prep) * g);
        G.news.push(L('w_relief', { c: c.name, n: count(c), d: d.n, p: Math.round(g * 100) }));
        (window.Well1211.log || (window.Well1211.log = [])).push({ y: G.y, m: G.m, c: c.id, d: d.id, g: +g.toFixed(2), back });
      }
    }
  }
  let mDepth = 0;
  function wrapMonthly() {
    if (typeof monthly !== 'function' || monthly.__well) return typeof monthly === 'function';
    const _m = monthly;
    const f = function () {
      if (mDepth > 0) return _m.apply(this, arguments);   // 다른 모듈이 감싼 뒤 다시 감쌌을 때 되돌림이 두 번 되지 않게
      mDepth++; let s = null; try { if (G && G.p) s = pre(); } catch (e) { }
      let out; try { out = _m.apply(this, arguments); } catch (e) { mDepth--; throw e; }
      const fin = () => { mDepth = Math.max(0, mDepth - 1); try { if (s) post(s); } catch (e) { console.warn('well1211 post', e); } };
      if (out && typeof out.then === 'function') return out.then(v => { fin(); return v; }, e => { mDepth = Math.max(0, mDepth - 1); throw e; });
      fin(); return out;
    };
    f.__well = 1; try { window.monthly = f; } catch (e) { } monthly = f; return true;   // eslint-disable-line no-global-assign
  }

  /* ---------- 건설창: 우물이 이미 있으면 「하나 더 파기」 줄 ---------- */
  let curC = null;
  function discCost() {
    const base = BUILD_COST.well || Math.round(SPEC.cost * SCALE); let off = 0; const t = (G.p && G.p.techs) || [];
    if (t.includes('eng_2_2')) off += 0.05; if (t.includes('eng_4_2')) off += 0.08; if (t.includes('eng_6_2')) off += 0.10; if (t.includes('arch_8_2')) off += 0.15;   // citypatch1130 calcDiscCost 와 같은 할인
    try { if (window.HeroMod1207) off += Math.max(0, 1 - HeroMod1207.get('town').mul.buildCost); } catch (e) { }
    return Math.max(100, Math.round(base * (1 - Math.min(0.4, off))));
  }
  function inject() {
    try {
      const c = curC; const w = document.getElementById('win'); if (!c || !w || !G || !G.p) return;
      if (w.dataset && w.dataset.title && c.name && w.dataset.title.indexOf(c.name) < 0) return;   // 다른 고을·다른 창
      const btn0 = w.querySelector('button[data-do-build]'); const tbl = btn0 ? btn0.closest('table') : null; if (!tbl || !w.querySelector('button[data-cat]')) return;
      const act = w.querySelector('button[data-cat][style*="7a5428"]'); if (act && ['all', 'prod'].indexOf(act.dataset.cat) < 0) return;
      if (w.querySelector('[data-well-more]')) return;
      const n = count(c); if (!n) return;
      const m = maxOf(c), busy = (c.cons || []).some(e => e && e.b === 'well'), cost = discCost();
      const days = typeof buildDays === 'function' ? buildDays('well', c) : SPEC.days;
      const full = n >= m, dis = full || busy || G.p.money < cost;
      const tr = document.createElement('tr'); tr.setAttribute('data-well-row', '1');
      // 값·날 칸은 옆 줄의 글꼴·단위(냥/일, 언어별)를 그대로 따라 숫자만 바꾼다
      const ref = btn0.closest('tr') && btn0.closest('tr').children[1]; let k = 0;
      const costCell = ref ? ref.innerHTML.replace(/\d(?:[\d,.  ]*\d)?/g, s => (++k === 1 ? fm(cost) : k === 2 ? String(days) : s)) : `<small>${fm(cost)}냥<br>${days}일</small>`;
      tr.innerHTML = `<td><b>${L('w_more', { n, m })}</b></td><td>${costCell}</td><td><small>${L('w_san')}+${SPEC.fxMore.san}</small></td><td><button data-well-more="1"${dis ? ' disabled' : ''}>${full ? L('w_full') : busy ? L('w_busy') : L('w_btn')}</button></td>`;
      const head = tbl.querySelector('tr'); head.parentNode.insertBefore(tr, head.nextSibling);
      tr.querySelector('button').onclick = () => dig(c);
    } catch (e) { console.warn('well1211 inject', e); }
  }
  function dig(c) {
    const p = G.p; const n = count(c); if (!n || n >= maxOf(c) || (c.cons || []).some(e => e && e.b === 'well')) return;
    const cost = discCost(); if (p.money < cost) return; p.money -= cost;
    const d = typeof buildDays === 'function' ? buildDays('well', c) : SPEC.days;
    let cheat = false; try { cheat = typeof cheatOn === 'function' && cheatOn(); } catch (e) { }
    if (cheat || typeof consList !== 'function') { c.wellN = n + 1; for (const [k, v] of Object.entries(SPEC.fxMore)) c[k] = cl((c[k] || 0) + v); }
    else { consList(c).push({ b: 'well', done: p.days + d, fx: Object.assign({}, SPEC.fxMore), left: d, total: d, wx: 1 }); c.wellPend = (c.wellPend || 0) + 1; }
    try { if (typeof sfx === 'function') sfx('coins'); } catch (e) { }
    try { if (typeof toast === 'function') toast(L('w_dig', { c: c.name, d })); } catch (e) { }
    try { if (typeof UI !== 'undefined') UI.layout = null; if (typeof refresh === 'function') refresh(); } catch (e) { }
    try { buildWin(c); } catch (e) { }
  }
  function wrapBuildWin() {
    if (typeof buildWin !== 'function') return false; if (buildWin.__well) return true;
    const _bw = buildWin;
    const f = function (c) { curC = c; const r = _bw.apply(this, arguments); setTimeout(inject, 0); return r; };
    f.__well = 1; try { window.buildWin = f; } catch (e) { } buildWin = f;   // eslint-disable-line no-global-assign
    try { new MutationObserver(() => { if (curC && document.getElementById('win') && !document.querySelector('[data-well-more]')) inject(); }).observe(document.body, { childList: true, subtree: true }); } catch (e) { }
    return true;
  }

  /* ---------- 3D 고을(체험판): 「하나 더 파기」로 판 우물도 따로 세운다 (12/11 master) ----------
     - 첫 우물은 3D 건물(GEMGLB 16 = prop_well.glb). 더 판 우물(개수−1)은 같은 prop_well.glb 를 첫 우물 둘레 빈 마당에 하나씩 놓는다.
     - 자리: 첫 우물에서 가까운 순서로 고리 모양으로 찾는다. 길(ter.H kind 1)·논(paddyOf)·개울(streamD<5)·다른 건물/민가 터·다른 우물과 겹치는 곳은 피한다.
       못 찾으면 Well1211.log 와 console 에 남기고, 건물과 겹치지 않는 가장 가까운 자리를 쓴다(길·논은 허용).
     - 자리는 c.wellPos 에 저장(같은 자리 유지). 파괴되면(개수 0) 같이 사라진다. 3D 파일(town3d/*)은 고치지 않고 iframe 장면에 바깥에서 붙인다. */
  const X3 = { grp: null, sig: '', model: null, loading: false, w: null };
  function t3Win() { try { const f = document.getElementById('town3d'); if (!f || f.style.display === 'none') return null; const w = f.contentWindow; return (w && w.T3G && w.T3G.W && w.T3G.W.L && w.OW && w.OW.root && w.THREE) ? w : null; } catch (e) { return null; } }
  function t3Model(w) {
    if (X3.model && X3.w === w) return X3.model; if (X3.loading) return null; X3.loading = true; X3.w = w;
    try {
      const Lr = new w.THREE.GLTFLoader(); if (w.MeshoptDecoder) Lr.setMeshoptDecoder(w.MeshoptDecoder);
      Lr.load('models/prop_well.glb', g => {
        const CF = { sat: 0.72, r: 0.95, g: 0.99, b: 1.06 };   // town_game.js COLFIX 와 같은 색 보정(3D 건물과 같은 빛깔)
        const fix = m => { m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n{float lm=dot(diffuseColor.rgb,vec3(.299,.587,.114));diffuseColor.rgb=mix(vec3(lm),diffuseColor.rgb,' + CF.sat.toFixed(3) + ')*vec3(' + CF.r.toFixed(3) + ',' + CF.g.toFixed(3) + ',' + CF.b.toFixed(3) + ');}'); }; m.customProgramCacheKey = () => 'cf' + CF.sat; m.needsUpdate = true; };
        const sc = g.scene; sc.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; [].concat(o.material).forEach(m => { if (m.map) m.map.encoding = w.THREE.LinearEncoding; m.roughness = Math.max(0.7, m.roughness || 0); m.metalness = 0; fix(m); }); } });
        const bb = new w.THREE.Box3().setFromObject(sc), sz = bb.getSize(new w.THREE.Vector3()); sc.position.set(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2);
        const wrap = new w.THREE.Group(); wrap.add(sc); wrap.userData.size = sz; X3.model = wrap; X3.loading = false; X3.sig = '';
      }, undefined, e => { X3.loading = false; console.warn('well1211 3D prop_well', e); });
    } catch (e) { X3.loading = false; }
    return null;
  }
  function t3Spots(w, c, h0, need) {
    const W = w.T3G.W, ter = w.OW.ter, fw = ((h0.b && h0.b.w) || 4.75) / Math.SQRT2 /* 본체 fpOf 와 같은 바닥 폭(BASE45 에 우물 없음 → b.w/√2) = 3.36 */, info = {}, out = [], log = [];
    const blds = W.L.houses.filter(h => h !== h0), half = fw / 2;
    // 건물·민가 터(lot = [x0,x1,z0,z1]) 와 겹침 — 터가 없으면 폭(b.w)으로
    const hitsBld = (x, z, taken) => blds.some(h => { const L = h.lot; if (L) return x + half + 1 > L[0] && x - half - 1 < L[1] && z + half + 1 > L[2] && z - half - 1 < L[3]; const s = ((h.b && h.b.w) || 8); return Math.abs(h.x - x) < (s + fw) / 2 + 1 && Math.abs(h.z - z) < (s + fw) / 2 + 1; })
      || [[h0.x, h0.z]].concat(taken).some(p => Math.abs(p[0] - x) < fw + 1 && Math.abs(p[1] - z) < fw + 1);
    // 길: 고을 안 길 격자는 3D 밖에서 안 보여, 집 문 앞(문은 길 쪽)을 길로 본다 — 문에서 6m 안·성 밖 길(ter.H kind 1)·논·개울은 피함
    const doors = blds.filter(h => h.door).map(h => h.door).concat(h0.door ? [h0.door] : []);
    // 12/11: town_game.js 가 T3G.isRoad(x,z)(고을 길 격자 S 1·7·8)를 노출하면 우물 발자국 전체(±반폭+1m)를 1m 간격으로 검사
    const isRoad = typeof w.T3G.isRoad === 'function' ? w.T3G.isRoad : null;
    const onRoad = (x, z) => { if (!isRoad) return false; for (let dz = -half - 1; dz <= half + 1; dz += 1) for (let dx = -half - 1; dx <= half + 1; dx += 1) if (isRoad(x + dx, z + dz)) return true; return false; };
    const bad = (x, z) => { try { if (onRoad(x, z)) return 'road'; if (doors.some(d => Math.hypot(d[0] - x, d[1] - z) < half + 4)) return 'road'; ter.H(x, z, info); if (info.kind === 1) return 'road'; if (ter.paddyOf && ter.paddyOf(x, z)) return 'paddy'; if (ter.streamD && ter.streamD(x, z) < 5) return 'stream'; } catch (e) { } return ''; };
    const saved = Array.isArray(c.wellPos) ? c.wellPos : [];
    for (let i = 0; i < need; i++) {
      const sv = saved[i]; if (sv && !hitsBld(sv[0], sv[1], out) && !bad(sv[0], sv[1])) { out.push([sv[0], sv[1]]); continue; }
      let got = null, loose = null;
      for (let r = fw + 2; r < 90 && !got; r += 1.5) for (let a = 0; a < 24 && !got; a++) { const x = Math.round((h0.x + r * Math.cos(a * Math.PI / 12)) * 2) / 2, z = Math.round((h0.z + r * Math.sin(a * Math.PI / 12)) * 2) / 2; if (hitsBld(x, z, out)) continue; if (!loose && !onRoad(x, z)) loose = [x, z]; if (!bad(x, z)) got = [x, z]; }
      if (!got) { got = loose || [h0.x + fw + 2 + i * (fw + 1), h0.z]; log.push({ c: c.id, i, msg: '빈 마당 자리 없음 → 가장 가까운 자리', at: got }); }
      out.push(got);
    }
    c.wellPos = out.map(p => [p[0], p[1]]);
    if (log.length) { (window.Well1211.log || (window.Well1211.log = [])).push(...log); console.info('[well1211] 3D 추가 우물 자리 부족', JSON.stringify(log)); }
    return out;
  }
  function t3Sync() {
    try {
      if (typeof G === 'undefined' || !G || !G.p || typeof UI === 'undefined' || UI.mode !== 'town') return;
      const w = t3Win(); const c = G.cities[G.p.city];
      const drop = () => { if (X3.grp && X3.grp.parent) X3.grp.parent.remove(X3.grp); X3.grp = null; X3.sig = ''; };
      if (!w || !c) { drop(); return; }
      const n = count(c), need = Math.max(0, n - 1); const h0 = need ? w.T3G.W.L.houses.find(h => h.b && h.b.id === 'well') : null;
      if (!need || !h0) { drop(); if (!n && c.wellPos) delete c.wellPos; return; }
      const m = t3Model(w); if (!m) return;
      const sig = [c.id, need, h0.x, h0.z, w.T3G.W.L.houses.length].join('|');
      if (X3.sig === sig && X3.grp && X3.grp.parent === w.OW.root) return;
      drop(); const spots = t3Spots(w, c, h0, need), fw = ((h0.b && h0.b.w) || 4.75) / Math.SQRT2 /* 본체 fpOf 와 같은 바닥 폭(BASE45 에 우물 없음 → b.w/√2) = 3.36 */, k = fw / Math.max(m.userData.size.x, m.userData.size.z);
      const grp = new w.THREE.Group(); grp.name = 'well1211_extra';
      for (const [x, z] of spots) { const o = m.clone(true); let y = h0.y || 0; try { y = w.OW.ter.H(x, z, {}); } catch (e) { } o.position.set(x, y, z); o.scale.setScalar(k); grp.add(o); }
      w.OW.root.add(grp); X3.grp = grp; X3.sig = sig;
    } catch (e) { console.warn('well1211 3D', e); }
  }
  setInterval(t3Sync, 1000);

  window.Well1211 = { SPEC, L, TX, LANGS, count, maxOf, satMod, vetMul, issueCut, guard, dig, inject, _pre: pre, _post: post, _t3: X3, t3Sync, version: 2 };
  let done = {};
  function tryAll() {
    if (!done.b) done.b = regBld(); if (!done.s) done.s = regSeats(); if (!done.i) done.i = wrapIssue(); if (!done.m) done.m = wrapMonthly();
    if (!done.w && document.body) done.w = wrapBuildWin();
    return done.b && done.s && done.i && done.m && done.w;
  }
  // 다른 모듈이 buildWin·monthly 를 나중에 바꿔 끼울 수 있어 로드 뒤에 감싼다
  if (!tryAll()) { document.addEventListener('DOMContentLoaded', tryAll); let k = 0; const iv = setInterval(() => { if (tryAll() || ++k > 150) clearInterval(iv); }, 100); }
  // 늦게 불리는 모듈(policy1209 등)이 monthly·buildWin 을 다시 바꿔 끼우면 2분 동안 5초마다 다시 감싼다(겹침은 mDepth 로 막음)
  let rk = 0; const rw = setInterval(() => { try { if (typeof buildWin === 'function' && !buildWin.__well) { done.w = false; tryAll(); } if (typeof monthly === 'function' && !monthly.__well) { done.m = false; tryAll(); } } catch (e) { } if (++rk > 24) clearInterval(rw); }, 5000);
})();
