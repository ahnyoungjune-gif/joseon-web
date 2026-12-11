/* ==== vehicle1209.js (12/09 설계6b, 마스터봇·사용자 승인) — 탈것 정책 · 보급률 · 도난 · 도둑 잡기 미션
   분야 「교통」: 자전거·오토바이·자동차 이용 권장(각각 그 탈것 기술 bicycle·motorbike·car 가 있어야 정책이 나옴), 탈것 할인 판매, 탈것 무상 기증.
   보급률(c.veh = {bike, moto, car}, 고을별 인구의 %, 0~100): 달마다 기술이 있는 탈것이 늘고, 정책이 빠르게 한다. 보급률이 오르면 상업·도로가 오르고 세수가 늘며(생업 점수도 오름) 말·가마 일을 하던 장인은 서운해 한다.
   도난: 보급률이 높고 고을 치안이 낮을수록 도난 사건이 난다 → 피해 백성 만족↓ → 경찰서·관아 메뉴 「도둑 잡기」(단서 → 추격: chase1207 Chase1207.run 재사용 → 체포·되찾음·포상금·명성). 직업이 포졸·순검·경찰이면 내 고을의 도난은 바로 미션으로 들어온다.
   race1208.js 의 탈것(발명품 자전거·오토바이·자동차)과 같은 이름·기술을 쓴다. 저장: 고을 c.veh · G.vehTheft(미션 목록). 글 18개 언어, 단추에 괄호·시간 표시 없음. 수치는 아래 상수 한 곳 // 결정 대기(밸런스: 마스터봇). 업적 이벤트: Achv1207.event('vehadopt',{pct,kind}) (등록은 설계3d). */
(function () {
  'use strict';
  if (window.__VEH1209) return; window.__VEH1209 = true;
  /* ---------- 상수 ---------- */
  const KINDS = [['bike', 'bicycle', 0.3, 0.4], ['moto', 'motorbike', 0.15, 0.8], ['car', 'car', 0.08, 1.2]];   // [키, 기술 id, 월 기본 증가(%p), 효과 지수]
  const POL_BOOST = { p_bike: ['bike', 1.2], p_moto: ['moto', 0.8], p_car: ['car', 0.5] };
  const SALE_MUL = 2, GIFT_ADD = 2.5;                  // 할인 판매: 증가 ×2 · 무상 기증: 기술 있는 모든 탈것 +2.5%p
  const IDX_MAX = 240;                                 // 100×(0.4+0.8+1.2) — 보급 지수 최대
  const BIZ_PER_MONTH = 0.2, ROAD_PER_MONTH = 0.15, TAX_PER_MONTH = 0.15;   // 지수 최대일 때 월 효과
  const WORK_BONUS_MAX = 8;                            // 개인 창 생업 점수에 더하는 최대치
  const HORSE_ANGER_AT = 30, HORSE_ANGER = 0.3;        // 오토바이+자동차 보급률이 이 값을 넘으면 장인(말·가마 업종) 보정 월 -0.3
  const THEFT_K = 0.6, THEFT_MAX = 0.4, MISSION_CAP = 8;
  const REWARD_RATE = 0.5, FAME_WIN = 3, MILESTONES = [10, 50, 100];
  const VALUE = { bike: 120, moto: 800, car: 3000 };   // 도난 피해 값(냥)
  /* ---------- 글 ---------- */
  const LANGS = (window.TJ_LANG_ORDER1210||['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar']);
  const TX = {
    n_p_bike: '자전거 이용 권장|Encourage bicycles|自転車の利用奨励|鼓励使用自行车|鼓勵使用自行車|Fomentar la bicicleta|Incentivar a bicicleta|Fahrräder fördern|Encourager le vélo|Поощрять велосипеды|Khuyến khích xe đạp|Dorong penggunaan sepeda|Bisiklet kullanımını teşvik et|Zachęcać do rowerów|Incentivare la bicicletta|Заохочувати велосипеди|ส่งเสริมการใช้จักรยาน|تشجيع استخدام الدراجات|साइकिल के उपयोग को प्रोत्साहन|Encourage bicycles|Encourage bicycles|Encourage bicycles|Encourage bicycles|Encourage bicycles|Encourage bicycles|Encourage bicycles',
    n_p_moto: '오토바이 이용 권장|Encourage motorbikes|オートバイの利用奨励|鼓励使用摩托车|鼓勵使用摩托車|Fomentar la motocicleta|Incentivar a motocicleta|Motorräder fördern|Encourager la moto|Поощрять мотоциклы|Khuyến khích xe máy|Dorong penggunaan motor|Motosiklet kullanımını teşvik et|Zachęcać do motocykli|Incentivare la moto|Заохочувати мотоцикли|ส่งเสริมการใช้มอเตอร์ไซค์|تشجيع استخدام الدراجات النارية|मोटरसाइकिल के उपयोग को प्रोत्साहन|Encourage motorbikes|Encourage motorbikes|Encourage motorbikes|Encourage motorbikes|Encourage motorbikes|Encourage motorbikes|Encourage motorbikes',
    n_p_car: '자동차 이용 권장|Encourage automobiles|自動車の利用奨励|鼓励使用汽车|鼓勵使用汽車|Fomentar el automóvil|Incentivar o automóvel|Autos fördern|Encourager l’automobile|Поощрять автомобили|Khuyến khích ô tô|Dorong penggunaan mobil|Otomobil kullanımını teşvik et|Zachęcać do samochodów|Incentivare l’automobile|Заохочувати автомобілі|ส่งเสริมการใช้รถยนต์|تشجيع استخدام السيارات|कार के उपयोग को प्रोत्साहन|Encourage automobiles|Encourage automobiles|Encourage automobiles|Encourage automobiles|Encourage automobiles|Encourage automobiles|Encourage automobiles',
    n_p_vsale: '탈것 할인 판매|Discounted vehicle sales|乗り物の割引販売|载具折价销售|載具折價銷售|Venta de vehículos con descuento|Venda de veículos com desconto|Fahrzeuge mit Rabatt verkaufen|Vente de véhicules à prix réduit|Продажа транспорта со скидкой|Bán phương tiện giảm giá|Penjualan kendaraan diskon|İndirimli araç satışı|Sprzedaż pojazdów ze zniżką|Vendita scontata di veicoli|Продаж транспорту зі знижкою|ลดราคาขายยานพาหนะ|بيع المركبات بخصم|वाहनों की रियायती बिक्री|Discounted vehicle sales|Discounted vehicle sales|Discounted vehicle sales|Discounted vehicle sales|Discounted vehicle sales|Discounted vehicle sales|Discounted vehicle sales',
    n_p_vgift: '탈것 무상 기증|Free vehicle grants|乗り物の無償供与|无偿赠送载具|無償贈送載具|Entrega gratuita de vehículos|Doação gratuita de veículos|Kostenlose Fahrzeugspenden|Dons gratuits de véhicules|Бесплатная раздача транспорта|Tặng phương tiện miễn phí|Hibah kendaraan gratis|Ücretsiz araç bağışı|Bezpłatne przekazanie pojazdów|Donazione gratuita di veicoli|Безкоштовна роздача транспорту|แจกยานพาหนะฟรี|منح المركبات مجانا|निःशुल्क वाहन वितरण|Free vehicle grants|Free vehicle grants|Free vehicle grants|Free vehicle grants|Free vehicle grants|Free vehicle grants|Free vehicle grants',
    f_move: '교통|Transport|交通|交通|交通|Transporte|Transporte|Verkehr|Transport|Транспорт|Giao thông|Transportasi|Ulaşım|Transport|Trasporti|Транспорт|การคมนาคม|النقل|परिवहन|Transport|Transport|Transport|Transport|Transport|Transport|Transport',
    v_bike: '자전거|bicycle|自転車|自行车|自行車|bicicleta|bicicleta|Fahrrad|vélo|велосипед|xe đạp|sepeda|bisiklet|rower|bicicletta|велосипед|จักรยาน|دراجة|साइकिल|bicycle|bicycle|bicycle|bicycle|bicycle|bicycle|bicycle',
    v_moto: '오토바이|motorbike|オートバイ|摩托车|摩托車|motocicleta|motocicleta|Motorrad|moto|мотоцикл|xe máy|motor|motosiklet|motocykl|moto|мотоцикл|มอเตอร์ไซค์|دراجة نارية|मोटरसाइकिल|motorbike|motorbike|motorbike|motorbike|motorbike|motorbike|motorbike',
    v_car: '자동차|automobile|自動車|汽车|汽車|automóvil|automóvel|Auto|automobile|автомобиль|ô tô|mobil|otomobil|samochód|automobile|автомобіль|รถยนต์|سيارة|कार|automobile|automobile|automobile|automobile|automobile|automobile|automobile',
    theft: '!{c}: {v} 도난 사건이 났다. 백성들이 불안해한다.|!{c}: A {v} was stolen. The people are uneasy.|!{c}：{v}の盗難事件が起きた。民が不安がっている。|!{c}：发生{v}被盗事件，百姓不安。|!{c}：發生{v}被盜事件，百姓不安。|!{c}: Robaron una {v}. La gente está inquieta.|!{c}: Roubaram uma {v}. O povo está inquieto.|!{c}: Ein {v} wurde gestohlen. Die Leute sind beunruhigt.|!{c} : Un {v} a été volé. La population s’inquiète.|!{c}: Украден {v}. Люди встревожены.|!{c}: Một chiếc {v} bị trộm. Dân chúng lo lắng.|!{c}: Sebuah {v} dicuri. Warga resah.|!{c}: Bir {v} çalındı. Halk tedirgin.|!{c}: Skradziono {v}. Ludzie są niespokojni.|!{c}: È stata rubata una {v}. La gente è inquieta.|!{c}: Викрадено {v}. Люди стривожені.|!{c}: {v} ถูกขโมย ผู้คนวิตกกังวล|!{c}: سُرقت {v}. الناس قلقون.|!{c}: {v} चोरी हो गई। प्रजा चिंतित है।|!{c}: A {v} was stolen. The people are uneasy.|!{c}: A {v} was stolen. The people are uneasy.|!{c}: A {v} was stolen. The people are uneasy.|!{c}: A {v} was stolen. The people are uneasy.|!{c}: A {v} was stolen. The people are uneasy.|!{c}: A {v} was stolen. The people are uneasy.|!{c}: A {v} was stolen. The people are uneasy.',
    m_btn: '도둑 잡기 {n}건|Catch the thief: {n} cases|泥棒捕り {n}件|捉拿窃贼 {n} 件|捉拿竊賊 {n} 件|Atrapar al ladrón: {n} casos|Pegar o ladrão: {n} casos|Diebe fangen: {n} Fälle|Attraper le voleur : {n} affaires|Поймать вора: дел {n}|Bắt trộm: {n} vụ|Tangkap pencuri: {n} kasus|Hırsızı yakala: {n} dosya|Złap złodzieja: {n} spraw|Cattura il ladro: {n} casi|Спіймати злодія: справ {n}|จับขโมย {n} คดี|القبض على اللص: {n} قضايا|चोर पकड़ें: {n} मामले|Catch the thief: {n} cases|Catch the thief: {n} cases|Catch the thief: {n} cases|Catch the thief: {n} cases|Catch the thief: {n} cases|Catch the thief: {n} cases|Catch the thief: {n} cases',
    m_ask: '{c}: {v} 도둑을 쫓겠는가?|{c}: Will you chase the {v} thief?|{c}：{v}泥棒を追うか？|{c}：要追捕{v}窃贼吗？|{c}：要追捕{v}竊賊嗎？|{c}: ¿Perseguirás al ladrón de la {v}?|{c}: Vai perseguir o ladrão da {v}?|{c}: Willst du den {v}-Dieb verfolgen?|{c} : Poursuivrez-vous le voleur de {v} ?|{c}: Будете преследовать вора ({v})?|{c}: Bạn có đuổi tên trộm {v} không?|{c}: Mau mengejar pencuri {v}?|{c}: {v} hırsızını kovalayacak mısın?|{c}: Ścigać złodzieja ({v})?|{c}: Inseguirai il ladro di {v}?|{c}: Переслідуватимете злодія ({v})?|{c}: จะไล่ตามขโมย {v} หรือไม่|{c}: هل ستطارد سارق {v}؟|{c}: क्या {v} के चोर का पीछा करेंगे?|{c}: Will you chase the {v} thief?|{c}: Will you chase the {v} thief?|{c}: Will you chase the {v} thief?|{c}: Will you chase the {v} thief?|{c}: Will you chase the {v} thief?|{c}: Will you chase the {v} thief?|{c}: Will you chase the {v} thief?',
    m_chase: '직접 쫓는다|Chase him myself|自ら追う|亲自追捕|親自追捕|Perseguirlo yo mismo|Persegui-lo pessoalmente|Selbst verfolgen|Le poursuivre moi-même|Преследовать лично|Tự mình đuổi|Kejar sendiri|Kendim kovalarım|Ścigać osobiście|Inseguirlo di persona|Переслідувати особисто|ไล่ตามเอง|أطارده بنفسي|खुद पीछा करें|Chase him myself|Chase him myself|Chase him myself|Chase him myself|Chase him myself|Chase him myself|Chase him myself',
    m_auto: '순검에게 맡긴다|Leave it to the constables|巡検に任せる|交给巡检|交給巡檢|Dejarlo a los alguaciles|Deixar com os guardas|Den Wachen überlassen|Laisser aux gardes|Поручить стражникам|Giao cho nha dịch|Serahkan pada petugas|Muhafızlara bırak|Zostawić strażnikom|Lasciarlo alle guardie|Доручити вартовим|มอบให้เจ้าหน้าที่|أتركه للحراس|सिपाहियों को सौंपें|Leave it to the constables|Leave it to the constables|Leave it to the constables|Leave it to the constables|Leave it to the constables|Leave it to the constables|Leave it to the constables',
    m_ok: '도둑을 붙잡아 물건을 되찾았다. 되찾은 것: {v}. 포상금 {m}냥, 명성 +{f}|The thief was caught and the {v} recovered. Reward {m} coins, fame +{f}|泥棒を捕らえ{v}を取り戻した。報奨金{m}両、名声+{f}|抓获窃贼，追回{v}。奖金{m}两，名声+{f}|抓獲竊賊，追回{v}。獎金{m}兩，名聲+{f}|Se atrapó al ladrón y se recuperó la {v}. Recompensa {m} monedas, fama +{f}|O ladrão foi preso e a {v} recuperada. Recompensa {m} moedas, fama +{f}|Der Dieb wurde gefasst, das {v} zurückgeholt. Belohnung {m} Münzen, Ruhm +{f}|Le voleur est pris et le {v} récupéré. Prime {m} pièces, renommée +{f}|Вор пойман, {v} возвращён. Награда {m} монет, слава +{f}|Đã bắt trộm và thu hồi {v}. Thưởng {m} đồng, danh tiếng +{f}|Pencuri tertangkap dan {v} kembali. Hadiah {m} koin, ketenaran +{f}|Hırsız yakalandı, {v} geri alındı. Ödül {m} sikke, ün +{f}|Złodzieja schwytano, odzyskano {v}. Nagroda {m} monet, sława +{f}|Il ladro è stato preso e la {v} recuperata. Taglia {m} monete, fama +{f}|Злодія спіймано, {v} повернуто. Нагорода {m} монет, слава +{f}|จับขโมยได้และได้ {v} คืน รางวัล {m} เหรียญ ชื่อเสียง +{f}|قُبض على اللص واستُرجعت {v}. المكافأة {m} عملة والسمعة +{f}|चोर पकड़ा गया और सामान वापस मिल गया। बरामद वस्तु: {v}। इनाम {m} न्यांग, प्रतिष्ठा +{f}|The thief was caught and the {v} recovered. Reward {m} coins, fame +{f}|The thief was caught and the {v} recovered. Reward {m} coins, fame +{f}|The thief was caught and the {v} recovered. Reward {m} coins, fame +{f}|The thief was caught and the {v} recovered. Reward {m} coins, fame +{f}|The thief was caught and the {v} recovered. Reward {m} coins, fame +{f}|The thief was caught and the {v} recovered. Reward {m} coins, fame +{f}|The thief was caught and the {v} recovered. Reward {m} coins, fame +{f}',
    m_fail: '도둑을 놓쳤다. 피해를 입은 백성의 불만이 커졌다.|The thief got away. The anger of the victims grew.|泥棒を逃がした。被害を受けた民の不満が高まった。|窃贼逃脱，受害百姓的不满加深。|竊賊逃脫，受害百姓的不滿加深。|El ladrón escapó. Creció la ira de las víctimas.|O ladrão escapou. A ira das vítimas cresceu.|Der Dieb entkam. Der Zorn der Geschädigten wuchs.|Le voleur s’est échappé. La colère des victimes grandit.|Вор ушёл. Гнев пострадавших вырос.|Tên trộm trốn thoát. Nỗi bất bình của nạn nhân tăng.|Pencuri lolos. Kemarahan korban bertambah.|Hırsız kaçtı. Mağdurların öfkesi büyüdü.|Złodziej uciekł. Gniew poszkodowanych wzrósł.|Il ladro è fuggito. La rabbia delle vittime è cresciuta.|Злодій утік. Гнів постраждалих зріс.|ขโมยหนีไปได้ ความไม่พอใจของผู้เสียหายเพิ่มขึ้น|هرب اللص وزاد غضب المتضررين.|चोर भाग निकला। पीड़ित प्रजा का असंतोष बढ़ गया।|The thief got away. The anger of the victims grew.|The thief got away. The anger of the victims grew.|The thief got away. The anger of the victims grew.|The thief got away. The anger of the victims grew.|The thief got away. The anger of the victims grew.|The thief got away. The anger of the victims grew.|The thief got away. The anger of the victims grew.',
    thief: '도둑|Thief|泥棒|窃贼|竊賊|Ladrón|Ladrão|Dieb|Voleur|Вор|Tên trộm|Pencuri|Hırsız|Złodziej|Ladro|Злодій|ขโมย|لص|चोर|Thief|Thief|Thief|Thief|Thief|Thief|Thief'
  };
  const lang0 = () => { try { return typeof TJ_LANG1210 === 'object' ? TJ_LANG1210.cur() : typeof lang === 'function' ? lang() : (typeof LANG === 'string' && LANG ? LANG : 'ko'); } catch (e) { return 'ko'; } };
  const IDX = () => { const i = LANGS.indexOf(lang0()); return i < 0 ? 1 : i; };
  function L(k, o) { const row = TX[k]; if (!row) return k; const a = row.split('|'); let s = a[IDX()] || a[1] || a[0]; if (o) for (const x in o) s = s.split('{' + x + '}').join(o[x]); return s; }
  const cl = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
  const fm = n => Math.round(n).toLocaleString('en-US');
  const mine = () => (G && G.cities ? Object.values(G.cities).filter(c => c.owner === 'player') : []);
  const news = s => { try { if (G && G.news) G.news.push(s); } catch (e) { } };
  const hasTech = id => !!(G && G.p && G.p.techs && G.p.techs.indexOf(id) >= 0);
  const polOn = id => !!(G && Array.isArray(G.policies) && G.policies.indexOf(id) >= 0);
  const veh = c => c.veh || (c.veh = { bike: 0, moto: 0, car: 0 });
  const index = c => { const v = veh(c); return KINDS.reduce((a, k) => a + v[k[0]] * k[3], 0); };
  /* ---------- 정책 등록 ---------- */
  function register() {
    const P = window.Policy1209; if (!P || !P.extend || register.done) return; register.done = true;
    const any = () => KINDS.some(k => hasTech(k[1]));
    P.extend({ id: 'p_bike', field: 'move', fieldName: TX.f_move, name: TX.n_p_bike, upkeep: -200, pref: { worker: 6, merchant: 6, farmer: 3, unemp: 4 }, eff: { veh: { bike: 1.2 } }, need: () => hasTech('bicycle') });
    P.extend({ id: 'p_moto', field: 'move', name: TX.n_p_moto, upkeep: -300, pref: { merchant: 8, worker: 2, scholar: -3 }, eff: { veh: { moto: 0.8 } }, need: () => hasTech('motorbike') });
    P.extend({ id: 'p_car', field: 'move', name: TX.n_p_car, upkeep: -400, pref: { merchant: 10, worker: -4, scholar: -2 }, eff: { veh: { car: 0.5 } }, need: () => hasTech('car') });
    P.extend({ id: 'p_vsale', field: 'move', name: TX.n_p_vsale, upkeep: -800, pref: { worker: 8, merchant: 6, farmer: 6, unemp: 6 }, eff: { vehMul: 2 }, need: any });
    P.extend({ id: 'p_vgift', field: 'move', name: TX.n_p_vgift, upkeep: -2000, pref: { worker: 12, farmer: 10, unemp: 14, merchant: -6 }, eff: { vehAdd: 2.5 }, need: any });
  }
  /* ---------- 월 처리(policy1209 월 처리 뒤에 불림) ---------- */
  function growth(c) {
    const v = veh(c), aff = cl((c.biz || 40) / 60, 0.3, 1.5);
    for (const [k, tech, base] of KINDS) {
      if (!hasTech(tech)) continue; let r = base;
      for (const id in POL_BOOST) if (polOn(id) && POL_BOOST[id][0] === k) r += POL_BOOST[id][1];
      if (polOn('p_vsale')) r *= SALE_MUL; try { if (window.Registry1209) r *= window.Registry1209.shopMul(c, k); } catch (e) { } if (polOn('p_vgift')) r += GIFT_ADD;
      v[k] = cl(v[k] + r * aff, 0, 100);
    }
  }
  const natl = () => { const cs = mine(); const tot = cs.reduce((a, c) => a + (c.pop || 0), 0) || 1; const o = { bike: 0, moto: 0, car: 0 }; for (const c of cs) { const v = veh(c); for (const k in o) o[k] += v[k] * (c.pop || 0) / tot; } return o; };
  function monthly(cs) {
    if (!G || !G.p) return; register();
    const before = natl();
    for (const c of cs) {
      growth(c); const idx = index(c) / IDX_MAX;
      if (idx > 0) { c.biz = cl((c.biz || 50) + BIZ_PER_MONTH * idx); c.road = cl((c.road || 40) + ROAD_PER_MONTH * idx);
        const base = (c.pop || 0) / (typeof POPK === 'number' ? POPK : 30) / 65 * (0.4 + (c.biz || 50) / 90 + (c.agri || 50) / 120); G.p.money += base * TAX_PER_MONTH * idx; }
      const v = veh(c); if (v.moto + v.car > HORSE_ANGER_AT) { c.t5_mod = c.t5_mod || {}; c.t5_mod.worker = cl((c.t5_mod.worker || 0) - HORSE_ANGER, -35, 35); }
      theft(c);
    }
    const now = natl();
    for (const [k] of KINDS) for (const m of MILESTONES) if (before[k] < m && now[k] >= m) { try { if (window.Achv1207 && window.Achv1207.event) window.Achv1207.event('vehadopt', { pct: m, kind: k }); } catch (e) { } }
    const all = (now.bike + now.moto + now.car) / 3; try { if (window.Achv1207 && window.Achv1207.event) window.Achv1207.event('vehall', { pct: Math.round(all) }); } catch (e) { }
    G.p._vehPct = { bike: Math.round(now.bike), moto: Math.round(now.moto), car: Math.round(now.car) };
  }
  /* ---------- 도난 · 도둑 잡기 ---------- */
  function missions() { if (!G.vehTheft) G.vehTheft = []; return G.vehTheft; }
  function theft(c) {
    const v = veh(c), exposure = (v.bike * 0.5 + v.moto * 1.2 + v.car * 2) / 100, p = cl(exposure * (1 - (c.safe || 50) / 100) * THEFT_K * 0.2 * (window.Registry1209 ? window.Registry1209.theftMul(c) : 1), 0, THEFT_MAX);
    if (Math.random() > p) return;
    const pool = KINDS.filter(k => v[k[0]] > 0).map(k => k[0]); if (!pool.length) return; const kind = pool[Math.floor(Math.random() * pool.length)];
    news(L('theft', { c: c.name, v: L('v_' + kind) })); c.t5_mod = c.t5_mod || {}; c.t5_mod.worker = cl((c.t5_mod.worker || 0) - 3, -35, 35); c.t5_mod.merchant = cl((c.t5_mod.merchant || 0) - 2, -35, 35);
    const m = missions(); m.push({ id: 'th' + (G.y || 0) + '_' + (G.m || 0) + '_' + Math.floor(Math.random() * 1e6), c: c.id, kind, loss: VALUE[kind] }); if (m.length > MISSION_CAP) m.shift();
    const job = (G.p && (G.p.job || G.p.jobName || '')) + ''; if (/포졸|순검|경찰|police/i.test(job) && c.id === G.p.city) setTimeout(() => { const t = m[m.length - 1]; if (t) runMission(t.id); }, 800);
  }
  async function runMission(id) {
    const list = missions(), i = list.findIndex(x => x.id === id); if (i < 0) return; const t = list[i], c = G.cities[t.c]; if (!c) { list.splice(i, 1); return; }
    const vn = L('v_' + t.kind); let how = 1; const rb = (cc, auto) => { try { return window.Registry1209 ? window.Registry1209.catchBonus(cc, auto) : 0; } catch (e) { return 0; } };
    if (typeof ask === 'function') how = await ask(L('m_ask', { c: c.name, v: vn }), [L('m_chase'), L('m_auto')]);
    let caught;
    if (how === 0 && window.Chase1207 && typeof window.Chase1207.run === 'function') {
      try { const r = await window.Chase1207.run({ opp: t.kind === 'car' ? 'expert' : t.kind === 'moto' ? 'gambler2' : 'gambler1', name: L('thief'), stake: Math.round(t.loss * 0.3) }); caught = !!(r && r.caught); } catch (e) { caught = Math.random() < 0.5 + rb(c, how !== 0); }
    } else caught = Math.random() < 0.5 + rb(c, how !== 0);
    const k = list.findIndex(x => x.id === id); if (k >= 0) list.splice(k, 1);
    if (caught) { let back = 0; try { back = window.Registry1209 ? window.Registry1209.recover(c, t.loss) : 0; } catch (e) { } const m = Math.round(t.loss * REWARD_RATE) + back; G.p.money += m; G.p.fame = (G.p.fame || 0) + FAME_WIN; c.t5_mod = c.t5_mod || {}; c.t5_mod.worker = cl((c.t5_mod.worker || 0) + 3, -35, 35); c.safe = cl((c.safe || 50) + 1); const t2 = L('m_ok', { v: vn, m: fm(m), f: FAME_WIN }); news(t2); try { if (typeof say === 'function') await say(t2); } catch (e) { } }
    else { c.t5_mod = c.t5_mod || {}; c.t5_mod.worker = cl((c.t5_mod.worker || 0) - 2, -35, 35); const t2 = L('m_fail'); news(t2); try { if (typeof say === 'function') await say(t2); } catch (e) { } }
    try { if (typeof refresh === 'function') refresh(); } catch (e) { }
  }
  function hook() {
    if (typeof bActions === 'function' && !bActions.__veh) {
      const _b = bActions; const w = function (id, c) {
        const A = _b.apply(this, arguments);
        try { if (c && c.owner === 'player' && (id === 'police' || id === 'gwana')) { const n = missions().filter(x => x.c === c.id).length; if (n) A.push({ l: L('m_btn', { n }), note: '', fn: () => { const t = missions().find(x => x.c === c.id); if (t) runMission(t.id); } }); } } catch (e) { }
        return A;
      }; w.__veh = true; bActions = w;
    }
  }
  window.Vehicle1209 = { version: 1, monthly, register, rate: natl, workBonus: c => { try { return WORK_BONUS_MAX * index(c) / IDX_MAX; } catch (e) { return 0; } }, runMission, missions, L };
  hook(); setTimeout(hook, 1500); setTimeout(hook, 5000); setTimeout(register, 400); setTimeout(register, 2000);
})();
