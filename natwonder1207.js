/* ==== natwonder1207.js (12/07 설계3, 아이디어 대기열 가-6): 거대 강·호수·바다·사막·산 같은 자연 불가사의 지정 + 경관 시설
   - 자연 불가사의 10곳(위·경도 + 반경). 내 고을이 그 반경 안에 있으면 관아에 「자연 불가사의: ○○」 버튼이 생긴다.
   - 지정(돈·명성 +): 그 고을이 매달 조금씩 좋아진다. 경관 시설을 지으면(돈) 효과 두 배.
   - 종류별 효과: 강→농업·상업, 호수→위생·교육, 사막→치안·상업, 산→치안·민심, 바다→상업·치안.
   - 저장: G.butterfly.wonders = { 불가사의id: { city, lv } }  (새 루트 키 없음). 옛 저장에 없으면 기본값.
   기존 코드는 고치지 않고 bActions·monthly 를 감싼다. 웹판 전용(체험판 제외). 수치는 상수 // 결정 대기(밸런스: 마스터봇). 글 18개 언어. */
(function () {
  'use strict';
  if (window.__NW1207) return; window.__NW1207 = true;
  if (typeof DEMO !== 'undefined' && DEMO && +DEMO.years <= 2) return;   // 체험판 제외(웹 외국어판 DEMO.years=5 는 체험판이 아님)

  const DESIGNATE_COST = 8000, BUILD_COST = 20000;   // 12/08 외부 검토 1-2(설계7): 2000·5000 → 본편 물가(시설 1~10만 냥)에 맞춤   // 냥
  const FAME_DESIGNATE = 20, FAME_BUILD = 25;        // 12/08: 40·40 → 1000냥당 명성 20 이 과거 장원(+50·하루)보다 너무 쌌음
  const MONTHLY_GAIN = 0.3;                          // 효과 1단계가 매달 올리는 수치(2단계는 두 배)
  const STAT_MAX = 100;
  /* [id, 위도, 경도, 반경(도), 종류] */
  const WONDERS = [
    ['baikal', 53.5, 108, 4, 'lake'], ['yangtze', 30.5, 114.3, 3, 'river'], ['nile', 26, 32.5, 3, 'river'], ['amazon', -3.1, -60, 4, 'river'],
    ['sahara', 27, 30, 6, 'desert'], ['gobi', 43, 105, 8, 'desert'], ['deadsea', 31.5, 35.5, 1.5, 'lake'], ['fuji', 35.36, 138.73, 1.5, 'mountain'],
    ['paektu', 42, 128.05, 2, 'mountain'], ['halla', 33.36, 126.53, 1.2, 'mountain']
  ];
  const EFFECT = { river: ['agri', 'biz'], lake: ['san', 'edu'], desert: ['safe', 'biz'], mountain: ['safe', 'mind'], sea: ['biz', 'safe'] };
  const NAMES = {
    ko: ['바이칼 호수', '양쯔강', '나일강', '아마존강', '사하라 사막', '고비 사막', '사해', '후지산', '백두산 천지', '한라산 백록담'],
    en: ['Lake Baikal', 'Yangtze River', 'Nile River', 'Amazon River', 'Sahara Desert', 'Gobi Desert', 'Dead Sea', 'Mount Fuji', 'Heaven Lake of Mount Baekdu', 'Hallasan Crater Lake'],
    ja: ['バイカル湖', '長江', 'ナイル川', 'アマゾン川', 'サハラ砂漠', 'ゴビ砂漠', '死海', '富士山', '白頭山天池', '漢拏山白鹿潭'],
    'zh-CN': ['贝加尔湖', '长江', '尼罗河', '亚马孙河', '撒哈拉沙漠', '戈壁沙漠', '死海', '富士山', '白头山天池', '汉拿山白鹿潭'],
    'zh-TW': ['貝加爾湖', '長江', '尼羅河', '亞馬遜河', '撒哈拉沙漠', '戈壁沙漠', '死海', '富士山', '白頭山天池', '漢拏山白鹿潭'],
    ar: ['بحيرة بايكال', 'نهر اليانغتسي', 'نهر النيل', 'نهر الأمازون', 'صحراء الصحراء الكبرى', 'صحراء جوبي', 'البحر الميت', 'جبل فوجي', 'بحيرة السماء في جبل بايكدو', 'فوهة هالاسان'],
    de: ['Baikalsee', 'Jangtsekiang', 'Nil', 'Amazonas', 'Sahara', 'Wüste Gobi', 'Totes Meer', 'Fuji', 'Himmelssee am Baekdu', 'Kratersee des Hallasan'],
    es: ['Lago Baikal', 'Río Yangtsé', 'Río Nilo', 'Río Amazonas', 'Desierto del Sahara', 'Desierto de Gobi', 'Mar Muerto', 'Monte Fuji', 'Lago Celestial del Baekdu', 'Lago del cráter del Hallasan'],
    fr: ['Lac Baïkal', 'Yangtsé', 'Nil', 'Amazone', 'Désert du Sahara', 'Désert de Gobi', 'Mer Morte', 'Mont Fuji', 'Lac Céleste du Baekdu', 'Lac du cratère du Hallasan'],
    id: ['Danau Baikal', 'Sungai Yangtze', 'Sungai Nil', 'Sungai Amazon', 'Gurun Sahara', 'Gurun Gobi', 'Laut Mati', 'Gunung Fuji', 'Danau Langit Gunung Baekdu', 'Danau Kawah Hallasan'],
    it: ['Lago Bajkal', 'Fiume Azzurro', 'Nilo', 'Rio delle Amazzoni', 'Deserto del Sahara', 'Deserto dei Gobi', 'Mar Morto', 'Monte Fuji', 'Lago Celeste del Baekdu', 'Lago del cratere dell\'Hallasan'],
    pl: ['Jezioro Bajkał', 'Jangcy', 'Nil', 'Amazonka', 'Sahara', 'Pustynia Gobi', 'Morze Martwe', 'Fudżi', 'Niebiańskie Jezioro Baekdu', 'Jezioro Kraterowe Hallasan'],
    pt: ['Lago Baikal', 'Rio Yangtzé', 'Rio Nilo', 'Rio Amazonas', 'Deserto do Saara', 'Deserto de Gobi', 'Mar Morto', 'Monte Fuji', 'Lago Celeste do Baekdu', 'Lago da Cratera do Hallasan'],
    ru: ['Озеро Байкал', 'Янцзы', 'Нил', 'Амазонка', 'Сахара', 'Пустыня Гоби', 'Мёртвое море', 'Фудзи', 'Небесное озеро Пэкту', 'Кратерное озеро Халласан'],
    th: ['ทะเลสาบไบคาล', 'แม่น้ำแยงซี', 'แม่น้ำไนล์', 'แม่น้ำอเมซอน', 'ทะเลทรายซาฮารา', 'ทะเลทรายโกบี', 'ทะเลเดดซี', 'ภูเขาไฟฟูจิ', 'ทะเลสาบสวรรค์แห่งภูเขาแพกดู', 'ทะเลสาบปล่องภูเขาฮัลลาซาน'],
    tr: ['Baykal Gölü', 'Yangtze Nehri', 'Nil Nehri', 'Amazon Nehri', 'Sahra Çölü', 'Gobi Çölü', 'Ölü Deniz', 'Fuji Dağı', 'Baekdu Cennet Gölü', 'Hallasan Krater Gölü'],
    uk: ['Озеро Байкал', 'Янцзи', 'Ніл', 'Амазонка', 'Сахара', 'Пустеля Гобі', 'Мертве море', 'Фудзі', 'Небесне озеро Пектусан', 'Кратерне озеро Халласан'],
    vi: ['Hồ Baikal', 'Sông Dương Tử', 'Sông Nile', 'Sông Amazon', 'Sa mạc Sahara', 'Sa mạc Gobi', 'Biển Chết', 'Núi Phú Sĩ', 'Hồ Thiên Trì núi Baekdu', 'Hồ miệng núi lửa Hallasan']
  };
  /* 화면 글: {w}=불가사의 이름 {cost} {f}=명성 */
  const UI = {
    ko: { btn: '자연 불가사의: {w}', ask: '{w}을(를) 이 고을의 자연 불가사의로 삼을까? 지정하면 이 고을이 매달 조금씩 좋아진다.', des: '지정한다 ({cost}냥)', bld: '경관 시설을 짓는다 ({cost}냥, 효과 두 배)', no: '그만둔다', done1: '{w}을(를) 자연 불가사의로 지정했다! 명성 +{f}', done2: '{w}에 경관 시설을 지었다. 효과가 커진다. 명성 +{f}', poor: '돈이 모자란다 ({cost}냥 필요).' },
    en: { btn: 'Natural wonder: {w}', ask: 'Make {w} this town\'s natural wonder? Once designated, the town improves a little every month.', des: 'Designate ({cost} nyang)', bld: 'Build scenic facilities ({cost} nyang, double effect)', no: 'Cancel', done1: '{w} is now a designated natural wonder! Fame +{f}', done2: 'Scenic facilities built at {w}. The effect grows. Fame +{f}', poor: 'Not enough money ({cost} nyang needed).' },
    ja: { btn: '自然の不思議：{w}', ask: '{w}をこの町の自然の不思議に指定しますか？指定すると町が毎月少しずつ良くなります。', des: '指定する（{cost}両）', bld: '景観施設を建てる（{cost}両、効果2倍）', no: 'やめる', done1: '{w}を自然の不思議に指定した！名声+{f}', done2: '{w}に景観施設を建てた。効果が大きくなる。名声+{f}', poor: '金が足りない（{cost}両必要）。' },
    'zh-CN': { btn: '自然奇观：{w}', ask: '要把{w}定为本城的自然奇观吗？指定后本城每月都会稍有改善。', des: '指定（{cost}两）', bld: '修建景观设施（{cost}两，效果翻倍）', no: '算了', done1: '已将{w}定为自然奇观！声望+{f}', done2: '在{w}修建了景观设施，效果增强。声望+{f}', poor: '钱不够（需要{cost}两）。' },
    'zh-TW': { btn: '自然奇觀：{w}', ask: '要把{w}定為本城的自然奇觀嗎？指定後本城每月都會稍有改善。', des: '指定（{cost}兩）', bld: '修建景觀設施（{cost}兩，效果加倍）', no: '算了', done1: '已將{w}定為自然奇觀！聲望+{f}', done2: '在{w}修建了景觀設施，效果增強。聲望+{f}', poor: '錢不夠（需要{cost}兩）。' },
    ar: { btn: 'أعجوبة طبيعية: {w}', ask: 'هل تجعل {w} أعجوبة طبيعية لهذه المدينة؟ بعد التعيين تتحسن المدينة قليلًا كل شهر.', des: 'تعيين ({cost} نيانغ)', bld: 'بناء منشآت سياحية ({cost} نيانغ، تأثير مضاعف)', no: 'إلغاء', done1: 'تم تعيين {w} أعجوبة طبيعية! الشهرة +{f}', done2: 'بُنيت منشآت سياحية في {w}. يزداد التأثير. الشهرة +{f}', poor: 'المال لا يكفي (يلزم {cost} نيانغ).' },
    de: { btn: 'Naturwunder: {w}', ask: '{w} zum Naturwunder dieser Stadt erklären? Danach verbessert sich die Stadt jeden Monat ein wenig.', des: 'Erklären ({cost} Nyang)', bld: 'Aussichtsanlagen bauen ({cost} Nyang, doppelte Wirkung)', no: 'Abbrechen', done1: '{w} ist nun ein Naturwunder! Ruf +{f}', done2: 'Aussichtsanlagen bei {w} gebaut. Die Wirkung wächst. Ruf +{f}', poor: 'Nicht genug Geld ({cost} Nyang nötig).' },
    es: { btn: 'Maravilla natural: {w}', ask: '¿Declarar {w} maravilla natural de esta ciudad? Una vez declarada, la ciudad mejora un poco cada mes.', des: 'Declarar ({cost} nyang)', bld: 'Construir instalaciones paisajísticas ({cost} nyang, efecto doble)', no: 'Cancelar', done1: '¡{w} es ahora una maravilla natural! Fama +{f}', done2: 'Instalaciones paisajísticas construidas en {w}. El efecto crece. Fama +{f}', poor: 'Dinero insuficiente (se necesitan {cost} nyang).' },
    fr: { btn: 'Merveille naturelle : {w}', ask: 'Faire de {w} la merveille naturelle de cette ville ? Une fois désignée, la ville s\'améliore un peu chaque mois.', des: 'Désigner ({cost} nyang)', bld: 'Construire des aménagements paysagers ({cost} nyang, effet doublé)', no: 'Annuler', done1: '{w} est désormais une merveille naturelle ! Renommée +{f}', done2: 'Aménagements construits à {w}. L\'effet grandit. Renommée +{f}', poor: 'Argent insuffisant ({cost} nyang requis).' },
    id: { btn: 'Keajaiban alam: {w}', ask: 'Jadikan {w} keajaiban alam kota ini? Setelah ditetapkan, kota membaik sedikit setiap bulan.', des: 'Tetapkan ({cost} nyang)', bld: 'Bangun fasilitas pemandangan ({cost} nyang, efek dua kali lipat)', no: 'Batal', done1: '{w} kini keajaiban alam! Ketenaran +{f}', done2: 'Fasilitas pemandangan dibangun di {w}. Efeknya bertambah. Ketenaran +{f}', poor: 'Uang tidak cukup (butuh {cost} nyang).' },
    it: { btn: 'Meraviglia naturale: {w}', ask: 'Designare {w} meraviglia naturale di questa città? Una volta designata, la città migliora un poco ogni mese.', des: 'Designa ({cost} nyang)', bld: 'Costruisci strutture panoramiche ({cost} nyang, effetto doppio)', no: 'Annulla', done1: '{w} è ora una meraviglia naturale! Fama +{f}', done2: 'Strutture panoramiche costruite a {w}. L\'effetto cresce. Fama +{f}', poor: 'Denaro insufficiente (servono {cost} nyang).' },
    pl: { btn: 'Cud natury: {w}', ask: 'Uznać {w} za cud natury tego miasta? Po uznaniu miasto co miesiąc nieco się poprawia.', des: 'Uznaj ({cost} nyang)', bld: 'Zbuduj obiekty krajobrazowe ({cost} nyang, podwójny efekt)', no: 'Anuluj', done1: '{w} jest teraz cudem natury! Sława +{f}', done2: 'Zbudowano obiekty krajobrazowe przy {w}. Efekt rośnie. Sława +{f}', poor: 'Za mało pieniędzy (potrzeba {cost} nyang).' },
    pt: { btn: 'Maravilha natural: {w}', ask: 'Declarar {w} maravilha natural desta cidade? Depois de declarada, a cidade melhora um pouco a cada mês.', des: 'Declarar ({cost} nyang)', bld: 'Construir instalações paisagísticas ({cost} nyang, efeito dobrado)', no: 'Cancelar', done1: '{w} agora é uma maravilha natural! Fama +{f}', done2: 'Instalações paisagísticas construídas em {w}. O efeito cresce. Fama +{f}', poor: 'Dinheiro insuficiente (precisa de {cost} nyang).' },
    ru: { btn: 'Чудо природы: {w}', ask: 'Объявить {w} чудом природы этого города? После объявления город понемногу улучшается каждый месяц.', des: 'Объявить ({cost} нянов)', bld: 'Построить ландшафтные объекты ({cost} нянов, двойной эффект)', no: 'Отмена', done1: '{w} теперь чудо природы! Слава +{f}', done2: 'У {w} построены ландшафтные объекты. Эффект растёт. Слава +{f}', poor: 'Не хватает денег (нужно {cost} нянов).' },
    th: { btn: 'สิ่งมหัศจรรย์ทางธรรมชาติ: {w}', ask: 'จะกำหนดให้ {w} เป็นสิ่งมหัศจรรย์ทางธรรมชาติของเมืองนี้หรือไม่? เมื่อกำหนดแล้วเมืองจะดีขึ้นเล็กน้อยทุกเดือน', des: 'กำหนด ({cost} นยาง)', bld: 'สร้างสิ่งอำนวยความสะดวกชมทิวทัศน์ ({cost} นยาง ผลเป็นสองเท่า)', no: 'ยกเลิก', done1: 'กำหนด {w} เป็นสิ่งมหัศจรรย์ทางธรรมชาติแล้ว! ชื่อเสียง +{f}', done2: 'สร้างสิ่งอำนวยความสะดวกที่ {w} แล้ว ผลเพิ่มขึ้น ชื่อเสียง +{f}', poor: 'เงินไม่พอ (ต้องใช้ {cost} นยาง)' },
    tr: { btn: 'Doğa harikası: {w}', ask: '{w} bu şehrin doğa harikası ilan edilsin mi? İlan edilince şehir her ay biraz düzelir.', des: 'İlan et ({cost} nyang)', bld: 'Manzara tesisleri kur ({cost} nyang, etki iki katı)', no: 'Vazgeç', done1: '{w} artık bir doğa harikası! Şöhret +{f}', done2: '{w} için manzara tesisleri kuruldu. Etki artıyor. Şöhret +{f}', poor: 'Yeterli para yok ({cost} nyang gerekli).' },
    uk: { btn: 'Диво природи: {w}', ask: 'Оголосити {w} дивом природи цього міста? Після оголошення місто потроху покращується щомісяця.', des: 'Оголосити ({cost} нянів)', bld: 'Збудувати ландшафтні об\'єкти ({cost} нянів, подвійний ефект)', no: 'Скасувати', done1: '{w} тепер диво природи! Слава +{f}', done2: 'Біля {w} збудовано ландшафтні об\'єкти. Ефект зростає. Слава +{f}', poor: 'Не вистачає грошей (потрібно {cost} нянів).' },
    vi: { btn: 'Kỳ quan thiên nhiên: {w}', ask: 'Công nhận {w} là kỳ quan thiên nhiên của thành này? Sau khi công nhận, thành sẽ khá lên một chút mỗi tháng.', des: 'Công nhận ({cost} nyang)', bld: 'Xây công trình cảnh quan ({cost} nyang, hiệu quả gấp đôi)', no: 'Hủy', done1: 'Đã công nhận {w} là kỳ quan thiên nhiên! Danh tiếng +{f}', done2: 'Đã xây công trình cảnh quan tại {w}. Hiệu quả tăng. Danh tiếng +{f}', poor: 'Không đủ tiền (cần {cost} nyang).' }
  };
  const lg = () => { const g = window.LANG || 'ko'; return UI[g] ? g : 'en'; };
  const T = () => UI[lg()];
  const nameOf = i => NAMES[lg()][i];
  const fmt = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => (o && o[k] != null ? o[k] : m));

  function st() {
    if (typeof G === 'undefined' || !G) return null;
    if (!G.butterfly || typeof G.butterfly !== 'object') G.butterfly = {};
    if (!G.butterfly.wonders || typeof G.butterfly.wonders !== 'object') G.butterfly.wonders = {};
    return G.butterfly.wonders;
  }
  const dist = (la, lo, w) => Math.hypot(la - w[1], (lo - w[2]) * Math.cos(la * Math.PI / 180));
  /** 고을 c 가 반경 안에 드는 자연 불가사의 인덱스(가장 가까운 것). 없으면 -1 */
  function wonderNear(c) {
    if (!c || typeof c.lat !== 'number') return -1; let best = -1, bd = 1e9;
    WONDERS.forEach((w, i) => { const d = dist(c.lat, c.lon, w); if (d <= w[3] && d < bd) { bd = d; best = i; } });
    if (best >= 0) return best;
    /* 제미나이 검토 R-19(12/08, 감시 결정 ①): 동아시아 160고을 밖의 불가사의(바이칼·나일·아마존·사하라·사해)는 정복·통치 중인 세계 도시가 반경 안에 있으면 열린다.
       그 경우 지금 머무는 내 고을(G.cities, 한 번에 하나)에서 지정·시설 건립을 할 수 있다 */
    try {
      if (c.owner === 'player' && typeof G !== 'undefined' && G && G.p && c.id === G.p.city && typeof WCITIES !== 'undefined' && typeof wOwner === 'function') {
        const mine = WCITIES.filter(wc => { try { return wOwner(wc) === 'player'; } catch (e) { return false; } });
        let bd2 = 1e9; WONDERS.forEach((w, i) => { for (const wc of mine) { const d = dist(wc.lat, wc.lon, w); if (d <= w[3] && d < bd2) { bd2 = d; best = i; } } });
      }
    } catch (e) { }
    return best;
  }

  /* 관아 행동 */
  async function wonderWin(c, i) {
    const s = st(); if (!s) return; const w = WONDERS[i], id = w[0], cur = s[id] && s[id].city === c.id ? s[id] : null, t = T();
    const nm = nameOf(i); const lv = cur ? cur.lv : 0;
    if (lv >= 2) { try { toast && toast(fmt(t.done2, { w: nm, f: 0 })); } catch (e) {} return; }
    const cost = lv === 0 ? DESIGNATE_COST : BUILD_COST;
    const k = (typeof ask === 'function') ? await ask(fmt(t.ask, { w: nm }), [lv === 0 ? fmt(t.des, { cost }) : fmt(t.bld, { cost }), t.no]) : 1;
    if (k !== 0) return;
    if ((G.p.money || 0) < cost) { try { await say(fmt(t.poor, { cost })); } catch (e) {} return; }
    G.p.money -= cost; const fame = lv === 0 ? FAME_DESIGNATE : FAME_BUILD; G.p.fame = (G.p.fame || 0) + fame;
    s[id] = { city: c.id, lv: lv + 1 };
    const msg = fmt(lv === 0 ? t.done1 : t.done2, { w: nm, f: fame }); try { G.news.push('!' + msg); await say(msg); } catch (e) {}
  }
  if (typeof bActions === 'function' && !bActions.__nw1207) {
    const _ba = bActions;
    const wr = function (id, c) {
      const A = _ba.apply(this, arguments);
      try { if (id === 'gwana' && Array.isArray(A) && c && c.owner === 'player') { const i = wonderNear(c); if (i >= 0) { const s = st(), cur = s && s[WONDERS[i][0]] && s[WONDERS[i][0]].city === c.id ? s[WONDERS[i][0]].lv : 0; A.push({ l: fmt(T().btn, { w: nameOf(i) }) + (cur ? ' ★'.repeat(cur) : ''), fn: () => wonderWin(c, i) }); } } } catch (e) {}
      return A;
    };
    wr.__nw1207 = true; window.bActions = bActions = wr;
  }

  /* 달마다: 지정된 불가사의의 고을 수치를 조금 올린다 */
  function monthlyNw() {
    const s = st(); if (!s || !G.cities) return;
    for (const w of WONDERS) { const e = s[w[0]]; if (!e) continue; const c = G.cities[e.city]; if (!c || c.owner !== 'player') continue;
      for (const k of EFFECT[w[4]] || []) if (typeof c[k] === 'number') c[k] = Math.min(STAT_MAX, c[k] + MONTHLY_GAIN * e.lv); }
  }
  if (typeof monthly === 'function' && !monthly.__nw1207) {
    const _mo = monthly;
    const wr = function () { const r = _mo.apply(this, arguments); const go = () => { try { monthlyNw(); } catch (e) { console.error(e); } }; if (r && typeof r.then === 'function') return r.then(v => { go(); return v; }); go(); return r; };
    wr.__nw1207 = true; window.monthly = monthly = wr;
  }
  window.NatWonder1207 = { wonderNear, wonders: WONDERS, monthly: monthlyNw, state: st, consts: { DESIGNATE_COST, BUILD_COST, MONTHLY_GAIN } };
})();
