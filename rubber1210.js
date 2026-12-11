/* ==== rubber1210.js (12/11 설계4) — 생고무 얻는 길: ① 산지 정기 무역 ② 산지 점령 ③ 파라고무나무 옮겨심기(고무 농장)
   설계: D:\조선입지전_새프로젝트\설계4\생고무_1210\설계서.md (master 결정 Q1~Q7). 수치는 모두 [가정] — 아래 TUNE 한 곳.
   ① 정기 무역: 산지 고을(말라카·싱가포르·바타비아·아유타야)의 주인 나라와 「통상」(무역 협정 · 불가침 · 동맹) + 원양 배 + 전쟁으로 막히지 않음.
      매달 산지 수량 × 시대 배율만큼, 값 RAWM 생고무 값 × 0.85 를 내고 자원 창고(p.mats)에. 기존 상단 조달(rawWin)은 그대로(시대 배율 없음 — Q1).
      세계 나라 통상: diplo1207 의 저장(G.diplomacy.n[나라].treaties.trade)을 그대로 쓰는 「최소 무역 협정」 — 네덜란드·영국·시암·포르투갈(원양 교역을 한 번 한 나라).
      왕국 시대(12/11 오너 결정): 말라카 왕국(1511 전)·자와 왕국(1619 전)은 협정 없이 원양 교역 한 번이면 거래, 양 ×0.5 · 값 할인 없음. 유럽 점령 → 멈춤 → 협정 → 이어짐. 체험판도 이 왕국 거래만 켠다.
   ② 점령: 세계 고을 주인이 player 면 돈 없이 점령 수량(전쟁으로 바닷길이 막히면 반). 기존 조공(냥)은 그대로.
   ③ 옮겨심기: 도감 G.p.sp1124.rubbertree 가 있으면 열림(아마존 탐험 또는 1877 뒤 동남아 식물원 모종 — Q4). 묘목 한 번 + 칸마다 심고 몇 해 뒤 수액.
      땅별 배율·자라는 해·겨울 쉼(대만 남부·북부, 류큐 슈리, 제주, 열대 점령지). 제주 노지는 1월에 냉해. 유리 온실 기술이 있으면 온실 칸.
   저장: G.p.rub1210 = { v:1, deals:{cid:{since,paused,owner}}, seed:{y,m,via}|null, farms:[{cid,w,cells:[{py,pm,gh,dead}],acc}], inflow3:[n,n,n], cur }
         도감 경로 ② 는 G.p.sp1124.rubbertree = {y,m,via:'sea',at} (기존 키에 칸만 더함). 옛 저장에 없으면 기본값.
   기존 함수는 감싸기만: wcWin · rawWin · tradeVoyage · warVoyage · monthlyStock · dailyTick · bActions · openWin(외교 창 덧붙이기).
   언어판 번들(game_XX.js)은 자원·물건 이름이 번역돼 있으므로 생고무 키는 RAW_FIELD.phys[1], 가공품 「고무」 키는 RAW_NAME 에서 찾는다.
   글 18개 언어(이 파일 TX). 체험판: 정기 무역(외교 조회만)·옮겨심기(생물 카드 없음)는 숨기고 점령 생고무만 — evnote1126.js 끝에 같은 코드. */
(function () {
  'use strict';
  if (window.__RUBBER1210) return; window.__RUBBER1210 = true;

  /* ---------- 조절 값 한 곳 [가정] ---------- */
  const TUNE = {
    era: [[1877, 0.3], [1900, 0.6], [99999, 1.0]],   // [이 해 전까지, 배율] — 매달 들어오는 생고무(정기 무역·점령)에만 곱한다
    src: { malacca: { deal: 20, occ: 40 }, singapore: { deal: 10, occ: 20 }, batavia: { deal: 20, occ: 40 }, ayutthaya: { deal: 8, occ: 16 } },
    dealPriceMul: 0.85,         // 정기 무역 값 = 생고무 값 × 0.85 (Q2)
    pirateMul: 0.5,             // 해적: 남만 위험(RAW_RISK) × 0.5 확률로 그달 수량 반
    blockOccMul: 0.5,           // 전쟁으로 바닷길이 막히면 점령지 수량 반
    tradeNations: ['ned', 'eng', 'sia', 'por'],   // 최소 무역 협정을 맺을 수 있는 세계 나라
    // 12/11 오너 결정: 유럽 점령 전 왕국과도 정기 거래 — 말라카 왕국(mlk, 1511 전 말라카) · 자와 왕국(jav, 1619 전 바타비아).
    // 협정 없이 그 고을과 원양 교역 한 번이면 열린다. 숲 야생 수액이라 양은 협정 거래의 반, 값은 할인 없는 생고무 값.
    // 유럽이 고을을 차지하면 거래가 멈추고, 그 나라와 무역 협정을 맺으면 협정 거래로 이어진다.
    kingdomNations: ['mlk', 'jav'],
    kingdomMul: 0.5,            // 왕국 거래 양 = 산지 정기 거래 수량 × 시대 배율 × 0.5
    kingdomPriceMul: 1.0,       // 왕국 거래 값 = 생고무 값 × 1.0 (협정 할인 0.85 없음)
    treatyCost: 1000, treatyYears: 5, treatyTrust: 30,   // diplo1207 ACT.trade 와 같은 값
    seedCost: 5000, cellCost: 800, ghCellCost: 1500, cellUp: 15, cellMax: 10, tapPerCell: 3,
    seaDexYear: 1877, seaDexAt: { ayutthaya: 1899 },     // 동남아 식물원 모종(경로 ②) 해 — 아유타야는 샴 남부 대신이라 1899
    land: {
      malacca: { mul: 1.0, gh: 1.0, yrs: 6, winter: [], why: 'tropic', world: 1 },
      batavia: { mul: 1.0, gh: 1.0, yrs: 6, winter: [], why: 'tropic', world: 1 },
      singapore: { mul: 1.0, gh: 1.0, yrs: 6, winter: [], why: 'tropic', world: 1 },
      tainan: { mul: 0.6, gh: 0.7, yrs: 7, winter: [], why: 'twS' },
      danshui: { mul: 0.3, gh: 0.4, yrs: 8, winter: [1], why: 'twN' },
      shuri: { mul: 0.15, gh: 0.25, yrs: 9, winter: [1, 2], why: 'oki' },
      jeju: { mul: 0.03, gh: 0.10, yrs: 10, ghYrs: 8, winter: [12, 1, 2, 3], why: 'jeju', frost: 0.1 }
    }
  };
  const eraMul = y => { for (const [u, m] of TUNE.era) if (y < u) return m; return 1; };

  /* ---------- 글 (ko|en|ja|zh-CN|zh-TW|es|pt|de|fr|ru|vi|id|tr|pl|it|uk|th|ar) ---------- */
  const LANGS = ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar'];
  const TX = {
    rb_src: '생고무 산지|Raw rubber source|生ゴムの産地|生橡胶产地|生橡膠產地|Origen del caucho crudo|Origem da borracha bruta|Herkunft des Rohkautschuks|Source de caoutchouc brut|Источник сырого каучука|Nơi sản xuất cao su thô|Sumber karet mentah|Ham kauçuk kaynağı|Źródło surowego kauczuku|Fonte di gomma grezza|Джерело сирого каучуку|แหล่งผลิตยางดิบ|مصدر المطاط الخام',
    rb_src_sub: '정기 거래 월 {d}개 · 점령하면 월 {o}개|Regular trade {d}/month · if occupied {o}/month|定期取引 月{d}個 · 占領すれば月{o}個|定期交易 每月{d}个 · 占领后每月{o}个|定期交易 每月{d}個 · 佔領後每月{o}個|Comercio regular {d}/mes · si se ocupa {o}/mes|Comércio regular {d}/mês · se ocupado {o}/mês|Regelmäßiger Handel {d}/Monat · bei Besetzung {o}/Monat|Commerce régulier {d}/mois · si occupé {o}/mois|Регулярная торговля {d}/мес. · при захвате {o}/мес.|Giao thương định kỳ {d}/tháng · nếu chiếm đóng {o}/tháng|Dagang rutin {d}/bulan · jika diduduki {o}/bulan|Düzenli ticaret ayda {d} · işgal edilirse ayda {o}|Stały handel {d}/mies. · po zajęciu {o}/mies.|Commercio regolare {d}/mese · se occupata {o}/mese|Регулярна торгівля {d}/міс. · якщо захопити {o}/міс.|ค้าขายประจำ {d}/เดือน · หากยึดครอง {o}/เดือน|تجارة منتظمة {d}/شهر · عند الاحتلال {o}/شهر',
    rb_money: '가진 돈 {m}냥|Money {m} coins|所持金 {m}両|持有 {m}两|持有 {m}兩|Dinero {m} monedas|Dinheiro {m} moedas|Geld {m} Münzen|Argent {m} pièces|Деньги {m} монет|Tiền {m} lượng|Uang {m} keping|Para {m} sikke|Pieniądze {m} monet|Denaro {m} monete|Гроші {m} монет|เงิน {m} ตำลึง|المال {m} قطعة',
    rb_kd_note: '{n} 시대: 협정 없이 원양 교역 한 번이면 거래한다 · 숲에서 모은 야생 수액이라 양은 협정 거래의 반, 값 할인 없음|{n} era: one ocean trade voyage opens trade, no treaty needed · wild forest latex, so half the treaty amount and no price discount|{n}の時代: 条約なしで遠洋交易を一度すれば取引できる · 森で集めた野生の樹液なので量は条約取引の半分、値引きなし|{n}时代: 无需条约，远洋交易一次即可交易 · 林中采集的野生树液，数量为条约贸易的一半，无折扣|{n}時代: 無需條約，遠洋交易一次即可交易 · 林中採集的野生樹液，數量為條約貿易的一半，無折扣|Época de {n}: un viaje comercial de ultramar basta para comerciar, sin tratado · látex silvestre del bosque: la mitad que con tratado y sin descuento|Época de {n}: uma viagem comercial ultramarina basta para comerciar, sem tratado · látex silvestre da floresta: metade do comércio com tratado e sem desconto|Zeit von {n}: eine Überseehandelsfahrt genügt, kein Vertrag nötig · wilder Waldlatex, daher halbe Vertragsmenge und kein Rabatt|Époque de {n} : un voyage commercial outre-mer suffit, sans traité · latex sauvage de la forêt, donc moitié de la quantité sous traité et sans remise|Эпоха: {n} · хватит одного заморского торгового плавания, договор не нужен · дикий лесной латекс: вдвое меньше, чем по договору, без скидки|Thời {n}: chỉ cần một chuyến buôn viễn dương, không cần hiệp ước · nhựa cây rừng hoang nên chỉ bằng nửa buôn theo hiệp ước, không giảm giá|Masa {n}: cukup satu pelayaran dagang samudra, tanpa perjanjian · getah liar dari hutan, jadi separuh jumlah dagang perjanjian dan tanpa potongan harga|{n} dönemi: anlaşma gerekmez, bir okyanus ticaret seferi yeter · ormandan toplanan yabani lateks; anlaşmalı ticaretin yarısı, indirim yok|Epoka: {n} · wystarczy jedna zamorska wyprawa handlowa, bez traktatu · dziki lateks z lasu, więc połowa ilości z traktatu i bez zniżki|Epoca di {n}: basta un viaggio commerciale oltremare, senza trattato · lattice selvatico della foresta, quindi metà della quantità con trattato e nessuno sconto|Доба: {n} · досить одного заморського торговельного плавання, договір не потрібен · дикий лісовий латекс: удвічі менше, ніж за договором, без знижки|ยุค{n}: ค้าขายได้เพียงเดินเรือค้าขายข้ามสมุทรหนึ่งครั้ง ไม่ต้องมีสนธิสัญญา · เป็นน้ำยางป่า ปริมาณจึงเป็นครึ่งหนึ่งของการค้าตามสนธิสัญญาและไม่มีส่วนลด|عهد {n}: تكفي رحلة تجارية بحرية واحدة دون معاهدة · لاتكس بري من الغابة، لذا الكمية نصف تجارة المعاهدة ولا خصم',
    rb_kd_need: '{n}과 정기 거래를 하려면 먼저 그 고을과 원양 교역을 한 번 해야 한다|To trade regularly with {n}, first make one ocean trade voyage to that town|{n}と定期取引をするには、まずその町と遠洋交易を一度しなければならない|要与{n}定期交易，须先与该城远洋交易一次|要與{n}定期交易，須先與該城遠洋交易一次|Para comerciar con regularidad con {n}, primero haz un viaje comercial de ultramar a esa ciudad|Para comerciar regularmente com {n}, faça primeiro uma viagem comercial ultramarina a essa cidade|Für regelmäßigen Handel mit {n} zuerst eine Überseehandelsfahrt in diese Stadt machen|Pour commercer régulièrement avec {n}, faites d’abord un voyage commercial outre-mer vers cette ville|Чтобы регулярно торговать с {n}, сначала совершите одно заморское торговое плавание в этот город|Muốn buôn định kỳ với {n}, trước hết phải buôn viễn dương một lần với thành đó|Untuk berdagang rutin dengan {n}, lakukan dulu satu pelayaran dagang samudra ke kota itu|{n} ile düzenli ticaret için önce o şehre bir okyanus ticaret seferi yapın|Aby regularnie handlować z {n}, najpierw odbądź jedną zamorską wyprawę handlową do tego miasta|Per commerciare regolarmente con {n}, fai prima un viaggio commerciale oltremare in quella città|Щоб регулярно торгувати з {n}, спершу здійсніть одне заморське торговельне плавання до цього міста|จะค้าขายประจำกับ{n} ต้องเดินเรือค้าขายข้ามสมุทรไปเมืองนั้นก่อนหนึ่งครั้ง|للتجارة المنتظمة مع {n}، قم أولاً برحلة تجارية بحرية واحدة إلى تلك المدينة',
    rb_deal_resume_hint: '{n}와 무역 협정을 맺으면 다시 이어진다|a trade agreement with {n} will resume it|{n}と貿易協定を結べば再開する|与{n}签订贸易协定即可恢复|與{n}簽訂貿易協定即可恢復|un acuerdo comercial con {n} lo reanudará|um acordo comercial com {n} o retomará|ein Handelsabkommen mit {n} setzt ihn fort|un accord commercial avec {n} le relancera|торговый договор с {n} возобновит её|ký hiệp định thương mại với {n} sẽ nối lại|perjanjian dagang dengan {n} akan melanjutkannya|{n} ile ticaret anlaşması yapılırsa yeniden başlar|umowa handlowa z {n} go wznowi|un accordo commerciale con {n} lo farà riprendere|торговельний договір з {n} відновить її|หากทำข้อตกลงการค้ากับ{n} จะกลับมาค้าต่อ|اتفاقية تجارية مع {n} ستستأنفها',
    rb_deal_resumed: '{c} 생고무 정기 거래가 {n}와의 무역 협정으로 다시 이어졌다|The regular raw rubber trade with {c} has resumed under the trade agreement with {n}|{c}の生ゴム定期取引が{n}との貿易協定で再開した|{c}的生橡胶定期交易因与{n}的贸易协定而恢复|{c}的生橡膠定期交易因與{n}的貿易協定而恢復|El comercio regular de caucho en bruto con {c} se reanudó gracias al acuerdo comercial con {n}|O comércio regular de borracha bruta com {c} foi retomado pelo acordo comercial com {n}|Der regelmäßige Rohkautschukhandel mit {c} läuft dank des Handelsabkommens mit {n} wieder|Le commerce régulier de caoutchouc brut avec {c} a repris grâce à l’accord commercial avec {n}|Регулярная торговля сырым каучуком с {c} возобновлена по торговому договору с {n}|Buôn cao su thô định kỳ với {c} đã nối lại nhờ hiệp định thương mại với {n}|Dagang karet mentah rutin dengan {c} berlanjut lewat perjanjian dagang dengan {n}|{c} ile düzenli ham kauçuk ticareti {n} ile yapılan ticaret anlaşmasıyla yeniden başladı|Regularny handel kauczukiem surowym z {c} wznowiono dzięki umowie handlowej z {n}|Il commercio regolare di gomma grezza con {c} è ripreso grazie all’accordo commerciale con {n}|Регулярну торгівлю сирим каучуком з {c} відновлено за торговельним договором з {n}|การค้ายางดิบประจำกับ{c}กลับมาแล้วด้วยข้อตกลงการค้ากับ{n}|استؤنفت التجارة المنتظمة للمطاط الخام مع {c} بموجب الاتفاقية التجارية مع {n}',
    rb_src_occonly:'점령하면 월 {o}개|If occupied {o}/month|占領すれば月{o}個|占领后每月{o}个|佔領後每月{o}個|Si se ocupa {o}/mes|Se ocupado {o}/mês|Bei Besetzung {o}/Monat|Si occupé {o}/mois|При захвате {o}/мес.|Nếu chiếm đóng {o}/tháng|Jika diduduki {o}/bulan|İşgal edilirse ayda {o}|Po zajęciu {o}/mies.|Se occupata {o}/mese|Якщо захопити {o}/міс.|หากยึดครอง {o}/เดือน|عند الاحتلال {o}/شهر',
    rb_deal_btn: '생고무 정기 거래|Regular raw rubber trade|生ゴムの定期取引|生橡胶定期交易|生橡膠定期交易|Comercio regular de caucho crudo|Comércio regular de borracha bruta|Regelmäßiger Rohkautschukhandel|Commerce régulier de caoutchouc brut|Регулярная торговля сырым каучуком|Giao thương cao su thô định kỳ|Dagang rutin karet mentah|Düzenli ham kauçuk ticareti|Stały handel surowym kauczukiem|Commercio regolare di gomma grezza|Регулярна торгівля сирим каучуком|ค้าขายยางดิบประจำ|تجارة منتظمة في المطاط الخام',
    rb_deal_sub: '매달 생고무 {n}개 · 개당 {p}냥|{n} raw rubber a month · {p} coins each|毎月生ゴム{n}個 · 1個{p}両|每月生橡胶{n}个 · 每个{p}两|每月生橡膠{n}個 · 每個{p}兩|{n} de caucho crudo al mes · {p} monedas c/u|{n} de borracha bruta por mês · {p} moedas cada|{n} Rohkautschuk im Monat · je {p} Münzen|{n} de caoutchouc brut par mois · {p} pièces pièce|{n} сырого каучука в месяц · по {p} монет|{n} cao su thô mỗi tháng · {p} đồng mỗi cái|{n} karet mentah per bulan · {p} koin per buah|Ayda {n} ham kauçuk · tanesi {p} sikke|{n} surowego kauczuku miesięcznie · po {p} monet|{n} di gomma grezza al mese · {p} monete l’una|{n} сирого каучуку на місяць · по {p} монет|ยางดิบ {n} ชิ้นต่อเดือน · ชิ้นละ {p} เหรียญ|{n} من المطاط الخام شهريًا · {p} عملة للواحد',
    rb_deal_end: '정기 거래 그만두기|End the regular trade|定期取引をやめる|终止定期交易|終止定期交易|Terminar el comercio regular|Encerrar o comércio regular|Regelmäßigen Handel beenden|Mettre fin au commerce régulier|Прекратить регулярную торговлю|Chấm dứt giao thương định kỳ|Hentikan dagang rutin|Düzenli ticareti bitir|Zakończ stały handel|Termina il commercio regolare|Припинити регулярну торгівлю|ยกเลิกการค้าขายประจำ|إنهاء التجارة المنتظمة',
    rb_deal_on: '{c}와 생고무 정기 거래를 맺었다|Signed a regular raw rubber trade with {c}|{c}と生ゴムの定期取引を結んだ|与{c}签订了生橡胶定期交易|與{c}簽訂了生橡膠定期交易|Se firmó un comercio regular de caucho crudo con {c}|Foi firmado comércio regular de borracha bruta com {c}|Regelmäßiger Rohkautschukhandel mit {c} vereinbart|Commerce régulier de caoutchouc brut conclu avec {c}|Заключена регулярная торговля сырым каучуком с {c}|Đã ký giao thương cao su thô định kỳ với {c}|Menjalin dagang rutin karet mentah dengan {c}|{c} ile düzenli ham kauçuk ticareti kuruldu|Zawarto stały handel surowym kauczukiem z {c}|Concluso un commercio regolare di gomma grezza con {c}|Укладено регулярну торгівлю сирим каучуком з {c}|ทำสัญญาค้ายางดิบประจำกับ {c} แล้ว|تم إبرام تجارة منتظمة في المطاط الخام مع {c}',
    rb_deal_stop: '{c} 생고무 정기 거래를 그만둔다|The regular raw rubber trade with {c} has ended|{c}との生ゴム定期取引をやめた|与{c}的生橡胶定期交易已终止|與{c}的生橡膠定期交易已終止|El comercio regular de caucho crudo con {c} ha terminado|O comércio regular de borracha bruta com {c} terminou|Der regelmäßige Rohkautschukhandel mit {c} ist beendet|Le commerce régulier de caoutchouc brut avec {c} a pris fin|Регулярная торговля сырым каучуком с {c} прекращена|Giao thương cao su thô định kỳ với {c} đã chấm dứt|Dagang rutin karet mentah dengan {c} telah berakhir|{c} ile düzenli ham kauçuk ticareti sona erdi|Stały handel surowym kauczukiem z {c} dobiegł końca|Il commercio regolare di gomma grezza con {c} è terminato|Регулярну торгівлю сирим каучуком з {c} припинено|การค้ายางดิบประจำกับ {c} สิ้นสุดลงแล้ว|انتهت التجارة المنتظمة في المطاط الخام مع {c}',
    rb_deal_nomoney: '돈이 모자라 이달 {c} 생고무를 받지 못했다|Short of money, this month\'s raw rubber from {c} was not taken|資金不足で、今月の{c}の生ゴムを受け取れなかった|资金不足,本月未能收下来自{c}的生橡胶|資金不足,本月未能收下來自{c}的生橡膠|Sin dinero, no se recibió el caucho crudo de {c} de este mes|Sem dinheiro, não se recebeu a borracha bruta de {c} deste mês|Mangels Geld wurde der Rohkautschuk von {c} diesen Monat nicht abgenommen|Faute d’argent, le caoutchouc brut de {c} n’a pas été pris ce mois-ci|Из-за нехватки денег сырой каучук из {c} в этом месяце не получен|Thiếu tiền nên tháng này không nhận được cao su thô từ {c}|Kekurangan uang, karet mentah dari {c} bulan ini tidak diterima|Para yetmediği için bu ay {c} ham kauçuğu alınamadı|Z braku pieniędzy nie odebrano w tym miesiącu surowego kauczuku z {c}|Per mancanza di denaro, la gomma grezza di {c} di questo mese non è stata ritirata|Через брак грошей сирий каучук із {c} цього місяця не отримано|เงินไม่พอ จึงไม่ได้รับยางดิบจาก {c} ของเดือนนี้|لنقص المال لم يُستلم مطاط {c} الخام لهذا الشهر',
    rb_deal_blocked: '전쟁으로 바닷길이 막혀 {c} 생고무가 오지 않았다|War has closed the sea lanes; no raw rubber came from {c}|戦争で海路が塞がれ、{c}の生ゴムが届かなかった|战争封锁了海路,{c}的生橡胶没有运到|戰爭封鎖了海路,{c}的生橡膠沒有運到|La guerra cerró las rutas marítimas; no llegó caucho crudo de {c}|A guerra fechou as rotas marítimas; não chegou borracha bruta de {c}|Der Krieg hat die Seewege gesperrt; kein Rohkautschuk aus {c}|La guerre a fermé les routes maritimes ; aucun caoutchouc brut de {c}|Война закрыла морские пути; сырой каучук из {c} не пришёл|Chiến tranh chặn đường biển; cao su thô từ {c} không đến|Perang menutup jalur laut; karet mentah dari {c} tidak datang|Savaş deniz yollarını kapattı; {c} ham kauçuğu gelmedi|Wojna zamknęła szlaki morskie; surowy kauczuk z {c} nie dotarł|La guerra ha chiuso le rotte marittime; nessuna gomma grezza da {c}|Війна закрила морські шляхи; сирий каучук із {c} не надійшов|สงครามปิดเส้นทางเดินเรือ ยางดิบจาก {c} จึงไม่มา|أغلقت الحرب الطرق البحرية؛ لم يصل مطاط خام من {c}',
    rb_deal_in: '{c} 정기 거래로 생고무 {n}개가 들어왔다 · {m}냥|{n} raw rubber arrived from {c} by regular trade · {m} coins|{c}との定期取引で生ゴム{n}個が届いた · {m}両|通过与{c}的定期交易运来生橡胶{n}个 · {m}两|透過與{c}的定期交易運來生橡膠{n}個 · {m}兩|Llegaron {n} de caucho crudo de {c} por comercio regular · {m} monedas|Chegaram {n} de borracha bruta de {c} por comércio regular · {m} moedas|{n} Rohkautschuk aus {c} durch regelmäßigen Handel eingetroffen · {m} Münzen|{n} de caoutchouc brut sont arrivés de {c} par commerce régulier · {m} pièces|Из {c} по регулярной торговле прибыло {n} сырого каучука · {m} монет|{n} cao su thô từ {c} đã về nhờ giao thương định kỳ · {m} đồng|{n} karet mentah tiba dari {c} lewat dagang rutin · {m} koin|{c} ile düzenli ticaretle {n} ham kauçuk geldi · {m} sikke|Dzięki stałemu handlowi dotarło z {c} {n} surowego kauczuku · {m} monet|Sono arrivati {n} di gomma grezza da {c} con il commercio regolare · {m} monete|Із {c} за регулярною торгівлею надійшло {n} сирого каучуку · {m} монет|ยางดิบ {n} ชิ้นมาจาก {c} ตามการค้าประจำ · {m} เหรียญ|وصل {n} من المطاط الخام من {c} عبر التجارة المنتظمة · {m} عملة',
    rb_pirate: '해적에게 절반을 잃었다|half was lost to pirates|半分を海賊に奪われた|一半被海盗劫走了|一半被海盜劫走了|la mitad se perdió por los piratas|metade foi perdida para os piratas|die Hälfte ging an Piraten verloren|la moitié a été perdue aux pirates|половина потеряна из-за пиратов|một nửa bị hải tặc cướp mất|separuh hilang dirampas bajak laut|yarısı korsanlara kaptırıldı|połowę utracono na rzecz piratów|metà è andata persa per i pirati|половину втрачено через піратів|เสียไปครึ่งหนึ่งให้โจรสลัด|ضاع النصف على يد القراصنة',
    rb_occ_in: '해외 영지 {c}에서 생고무 {n}개가 들어왔다|{n} raw rubber came in from the overseas domain of {c}|海外領地{c}から生ゴム{n}個が届いた|海外领地{c}运来生橡胶{n}个|海外領地{c}運來生橡膠{n}個|Llegaron {n} de caucho crudo del dominio de ultramar de {c}|Chegaram {n} de borracha bruta do domínio ultramarino de {c}|{n} Rohkautschuk aus der Überseeherrschaft {c} eingetroffen|{n} de caoutchouc brut sont arrivés du domaine d’outre-mer de {c}|Из заморского владения {c} прибыло {n} сырого каучука|{n} cao su thô từ lãnh địa hải ngoại {c} đã về|{n} karet mentah tiba dari wilayah seberang laut {c}|Denizaşırı toprak {c} üzerinden {n} ham kauçuk geldi|Z zamorskiej domeny {c} dotarło {n} surowego kauczuku|Sono arrivati {n} di gomma grezza dal dominio d’oltremare di {c}|Із заморського володіння {c} надійшло {n} сирого каучуку|ยางดิบ {n} ชิ้นมาจากแดนโพ้นทะเล {c}|وصل {n} من المطاط الخام من أراضي {c} فيما وراء البحار',
    rb_occ_row: '내 영지라 매달 생고무 {n}개가 들어온다|As your domain, it sends {n} raw rubber every month|自領なので毎月生ゴム{n}個が届く|作为你的领地,每月运来生橡胶{n}个|作為你的領地,每月運來生橡膠{n}個|Al ser su dominio, envía {n} de caucho crudo cada mes|Sendo seu domínio, envia {n} de borracha bruta por mês|Als Ihr Gebiet liefert es jeden Monat {n} Rohkautschuk|Étant votre domaine, il envoie {n} de caoutchouc brut chaque mois|Как ваше владение, оно присылает {n} сырого каучука каждый месяц|Là lãnh địa của bạn, mỗi tháng gửi về {n} cao su thô|Sebagai wilayah Anda, mengirim {n} karet mentah tiap bulan|Sizin topraklarınız olduğundan her ay {n} ham kauçuk gönderir|Jako twoja domena przysyła co miesiąc {n} surowego kauczuku|Essendo un tuo dominio, invia {n} di gomma grezza ogni mese|Як ваше володіння, воно щомісяця присилає {n} сирого каучуку|เมื่อเป็นดินแดนของคุณ จะส่งยางดิบ {n} ชิ้นทุกเดือน|بما أنها أرضك، ترسل {n} من المطاط الخام كل شهر',
    rb_era_wild: '— 이때 동남아에는 파라고무나무가 없었고, 숲에서 야생 나무 수액을 모았다|— Para rubber trees did not yet grow in Southeast Asia; latex was gathered from wild forest trees|— この頃の東南アジアにはパラゴムノキはなく、森の野生の木から樹液を集めていた|— 此时东南亚还没有三叶橡胶树,人们从森林里的野生树木采集树液|— 此時東南亞還沒有三葉橡膠樹,人們從森林裡的野生樹木採集樹液|— Aún no había hevea en el Sudeste Asiático; el látex se recogía de árboles silvestres del bosque|— O Sudeste Asiático ainda não tinha seringueiras; o látex era colhido de árvores selvagens da floresta|— In Südostasien wuchs noch kein Parakautschukbaum; der Latex wurde von wilden Waldbäumen gesammelt|— L’hévéa ne poussait pas encore en Asie du Sud-Est ; le latex était récolté sur des arbres sauvages de la forêt|— В Юго-Восточной Азии гевеи ещё не было; латекс собирали с диких лесных деревьев|— Khi ấy Đông Nam Á chưa có cây cao su Para; người ta lấy nhựa từ cây rừng hoang dã|— Saat itu Asia Tenggara belum punya pohon karet Para; getah dikumpulkan dari pohon liar di hutan|— O sırada Güneydoğu Asya’da Para kauçuk ağacı yoktu; lateks ormandaki yabani ağaçlardan toplanırdı|— W Azji Południowo-Wschodniej nie rosły jeszcze kauczukowce; lateks zbierano z dzikich drzew leśnych|— Nel Sud-est asiatico non cresceva ancora l’albero della gomma Para; il lattice si raccoglieva da alberi selvatici della foresta|— У Південно-Східній Азії гевеї ще не було; латекс збирали з диких лісових дерев|— ตอนนั้นเอเชียตะวันออกเฉียงใต้ยังไม่มียางพารา จึงเก็บน้ำยางจากต้นไม้ป่า|— لم تكن أشجار المطاط البارا تنمو بعد في جنوب شرق آسيا؛ كان اللاتكس يُجمع من أشجار الغابة البرية',
    rb_era_trial: '— 파라고무나무가 막 옮겨 심어진 시험 재배기다|— Para rubber trees have only just been transplanted here; these are trial plantings|— パラゴムノキが移植されたばかりの試験栽培期である|— 三叶橡胶树刚刚移植到这里,正处于试种阶段|— 三葉橡膠樹剛剛移植到這裡,正處於試種階段|— La hevea acaba de trasplantarse aquí; son plantaciones de prueba|— A seringueira acabou de ser transplantada aqui; são plantios de teste|— Parakautschukbäume wurden gerade erst verpflanzt; es sind Versuchspflanzungen|— L’hévéa vient d’être transplanté ici ; ce sont des plantations d’essai|— Гевеи только что пересадили сюда; это опытные посадки|— Cây cao su Para vừa mới được chuyển đến; đây là giai đoạn trồng thử|— Pohon karet Para baru dipindahkan ke sini; ini masa penanaman percobaan|— Para kauçuk ağaçları daha yeni nakledildi; bunlar deneme dikimleridir|— Kauczukowce dopiero co tu przesadzono; to uprawy próbne|— L’albero della gomma Para è stato appena trapiantato qui; sono piantagioni di prova|— Гевеї щойно пересадили сюди; це дослідні насадження|— ยางพาราเพิ่งถูกย้ายมาปลูก เป็นช่วงทดลองปลูก|— زُرعت أشجار المطاط البارا هنا حديثًا؛ هذه مزارع تجريبية',
    rb_monthly_row: '정기 입하 월 {n}개|Regular inflow {n}/month|定期入荷 月{n}個|定期到货 每月{n}个|定期到貨 每月{n}個|Entrada regular {n}/mes|Entrada regular {n}/mês|Regelmäßiger Eingang {n}/Monat|Arrivage régulier {n}/mois|Регулярный приход {n}/мес.|Nhập định kỳ {n}/tháng|Pasokan rutin {n}/bulan|Düzenli giriş ayda {n}|Stały dopływ {n}/mies.|Arrivo regolare {n}/mese|Регулярне надходження {n}/міс.|นำเข้าประจำ {n}/เดือน|وارد منتظم {n}/شهر',
    rb_tp_title: '고무나무 옮겨심기|Transplant rubber trees|ゴムノキの移植|移栽橡胶树|移植橡膠樹|Trasplantar árboles de caucho|Transplantar seringueiras|Kautschukbäume verpflanzen|Transplanter des hévéas|Пересадка каучуковых деревьев|Chuyển cây cao su|Pindahkan pohon karet|Kauçuk ağaçlarını nakletme|Przesadzanie kauczukowców|Trapianta alberi della gomma|Пересадка каучукових дерев|ย้ายปลูกต้นยาง|نقل أشجار المطاط',
    rb_tp_locked: '도감에서 파라고무나무를 발견하면 열린다|Opens once the Para rubber tree is found in the species cards|図鑑でパラゴムノキを見つけると解放される|在图鉴中发现三叶橡胶树后开启|在圖鑑中發現三葉橡膠樹後開啟|Se desbloquea al hallar la hevea en las fichas de especies|Desbloqueia ao encontrar a seringueira nas fichas de espécies|Wird freigeschaltet, sobald der Parakautschukbaum in den Artenkarten entdeckt wird|S’ouvre dès que l’hévéa est découvert dans les fiches d’espèces|Открывается, когда гевея найдена в карточках видов|Mở khi tìm thấy cây cao su Para trong thẻ loài|Terbuka setelah pohon karet Para ditemukan di kartu spesies|Para kauçuk ağacı tür kartlarında bulununca açılır|Odblokowuje się po znalezieniu kauczukowca w kartach gatunków|Si sblocca quando l’albero della gomma Para è trovato nelle schede delle specie|Відкривається, коли гевею знайдено в картках видів|ปลดล็อกเมื่อพบต้นยางพาราในสมุดภาพ|يُفتح عند العثور على شجرة المطاط البارا في بطاقات الأنواع',
    rb_tp_note: '— 파라고무나무는 아마존이 원산으로 1876년에야 아시아로 옮겨졌다. 조선 시대에 조선 땅에는 없었다 — 게임에서만 옮겨 심는다|— The Para rubber tree is native to the Amazon and reached Asia only in 1876. It never grew in Joseon — it is transplanted only in the game|— パラゴムノキはアマゾン原産で、アジアへ移されたのは1876年のこと。朝鮮の地にはなく、ゲームの中でだけ移植する|— 三叶橡胶树原产亚马孙,1876年才被移到亚洲。朝鲜从未有过,只在游戏中移栽|— 三葉橡膠樹原產亞馬遜,1876年才被移到亞洲。朝鮮從未有過,只在遊戲中移植|— La hevea es originaria del Amazonas y llegó a Asia solo en 1876. Nunca creció en Joseon; solo se trasplanta en el juego|— A seringueira é nativa da Amazônia e chegou à Ásia só em 1876. Nunca existiu em Joseon; só é transplantada no jogo|— Der Parakautschukbaum stammt vom Amazonas und kam erst 1876 nach Asien. In Joseon wuchs er nie; er wird nur im Spiel verpflanzt|— L’hévéa est originaire de l’Amazonie et n’est arrivé en Asie qu’en 1876. Il n’a jamais poussé à Joseon ; il n’est transplanté que dans le jeu|— Гевея родом из Амазонии и попала в Азию лишь в 1876 году. В Чосоне её никогда не было; пересаживать её можно только в игре|— Cây cao su Para có nguồn gốc Amazon, đến châu Á chỉ năm 1876. Joseon chưa từng có; chỉ chuyển trồng trong trò chơi|— Pohon karet Para asli Amazon dan baru sampai di Asia pada 1876. Tidak pernah tumbuh di Joseon; hanya dipindahkan di dalam game|— Para kauçuk ağacı Amazon kökenlidir ve Asya’ya ancak 1876’da ulaştı. Joseon’da hiç yetişmedi; yalnızca oyunda nakledilir|— Kauczukowiec pochodzi z Amazonii, a do Azji trafił dopiero w 1876 roku. W Joseon nigdy nie rósł; przesadza się go tylko w grze|— L’albero della gomma Para è originario dell’Amazzonia e arrivò in Asia solo nel 1876. A Joseon non è mai cresciuto; si trapianta solo nel gioco|— Гевея родом з Амазонії й потрапила до Азії лише 1876 року. У Чосоні її ніколи не було; пересаджують її лише в грі|— ยางพาราถิ่นกำเนิดอยู่ที่อเมซอน และเข้าเอเชียในปี 1876 เท่านั้น ในโชซอนไม่เคยมี — ย้ายปลูกได้เฉพาะในเกม|— شجرة المطاط البارا أصلها من الأمازون ولم تصل إلى آسيا إلا عام 1876. لم تنمُ في جوسون قط — تُنقل في اللعبة فقط',
    rb_seed_btn: '묘목 들여오기|Import seedlings|苗木を取り寄せる|引进树苗|引進樹苗|Importar plantones|Importar mudas|Setzlinge einführen|Importer des plants|Завезти саженцы|Nhập cây giống|Impor bibit|Fide ithal et|Sprowadź sadzonki|Importa piantine|Завезти саджанці|นำเข้าต้นกล้า|استيراد الشتلات',
    rb_seed_sub: '한 번 {m}냥|One-time {m} coins|一度に{m}両|一次性{m}两|一次性{m}兩|Pago único de {m} monedas|Pagamento único de {m} moedas|Einmalig {m} Münzen|{m} pièces, une seule fois|Единоразово {m} монет|Một lần {m} đồng|Sekali bayar {m} koin|Tek seferlik {m} sikke|Jednorazowo {m} monet|Una tantum {m} monete|Одноразово {m} монет|จ่ายครั้งเดียว {m} เหรียญ|مرة واحدة {m} عملة',
    rb_seed_done: '파라고무나무 묘목을 들여왔다|Para rubber seedlings have been imported|パラゴムノキの苗木を取り寄せた|已引进三叶橡胶树苗|已引進三葉橡膠樹苗|Se importaron plantones de hevea|Mudas de seringueira foram importadas|Parakautschuk-Setzlinge wurden eingeführt|Des plants d’hévéa ont été importés|Саженцы гевеи завезены|Đã nhập cây giống cao su Para|Bibit karet Para telah diimpor|Para kauçuk fideleri ithal edildi|Sprowadzono sadzonki kauczukowca|Sono state importate piantine di albero della gomma Para|Саджанці гевеї завезено|นำเข้าต้นกล้ายางพาราแล้ว|تم استيراد شتلات المطاط البارا',
    rb_farm: '고무 농장|Rubber plantation|ゴム農園|橡胶种植园|橡膠種植園|Plantación de caucho|Plantação de seringueiras|Kautschukplantage|Plantation d’hévéas|Каучуковая плантация|Đồn điền cao su|Perkebunan karet|Kauçuk plantasyonu|Plantacja kauczukowa|Piantagione di gomma|Каучукова плантація|สวนยางพารา|مزرعة مطاط',
    rb_farm_d: '줄지어 선 파라고무나무에서 수액을 받는다|Latex is tapped from rows of Para rubber trees|並んだパラゴムノキから樹液を採る|从成排的三叶橡胶树上割取胶乳|從成排的三葉橡膠樹上割取膠乳|Se extrae látex de hileras de heveas|O látex é extraído de fileiras de seringueiras|Aus Reihen von Parakautschukbäumen wird Latex gezapft|Le latex est saigné sur des rangées d’hévéas|Латекс собирают с рядов гевей|Mủ được cạo từ những hàng cây cao su Para|Getah disadap dari barisan pohon karet Para|Sıra sıra Para kauçuk ağaçlarından lateks sağılır|Lateks pozyskuje się z rzędów kauczukowców|Il lattice viene prelevato da file di alberi della gomma Para|Латекс збирають із рядів гевей|กรีดน้ำยางจากต้นยางพาราที่ปลูกเป็นแถว|يُستخرج اللاتكس من صفوف أشجار المطاط البارا',
    rb_cell_add: '칸 +1|Plot +1|区画 +1|地块 +1|地塊 +1|Parcela +1|Lote +1|Parzelle +1|Parcelle +1|Участок +1|Thêm lô +1|Petak +1|Parsel +1|Działka +1|Lotto +1|Ділянка +1|แปลง +1|قطعة +1',
    rb_cell_add_gh: '온실 칸 +1|Greenhouse plot +1|温室区画 +1|温室地块 +1|溫室地塊 +1|Parcela de invernadero +1|Lote de estufa +1|Gewächshausparzelle +1|Parcelle de serre +1|Участок в теплице +1|Thêm lô nhà kính +1|Petak rumah kaca +1|Sera parseli +1|Działka szklarniowa +1|Lotto in serra +1|Ділянка в теплиці +1|แปลงเรือนกระจก +1|قطعة بيت زجاجي +1',
    rb_cell_sub: '{m}냥 · 매달 관리비 {u}냥|{m} coins · upkeep {u} coins a month|{m}両 · 毎月の管理費{u}両|{m}两 · 每月维护费{u}两|{m}兩 · 每月維護費{u}兩|{m} monedas · mantenimiento {u} monedas al mes|{m} moedas · manutenção {u} moedas por mês|{m} Münzen · Unterhalt {u} Münzen im Monat|{m} pièces · entretien {u} pièces par mois|{m} монет · содержание {u} монет в месяц|{m} đồng · phí bảo trì {u} đồng mỗi tháng|{m} koin · biaya perawatan {u} koin per bulan|{m} sikke · aylık bakım {u} sikke|{m} monet · utrzymanie {u} monet miesięcznie|{m} monete · manutenzione {u} monete al mese|{m} монет · утримання {u} монет на місяць|{m} เหรียญ · ค่าดูแลเดือนละ {u} เหรียญ|{m} عملة · صيانة {u} عملة شهريًا',
    rb_cell_wait: '수액까지 {y}년 {m}달|{y} yr {m} mo until tapping|採液まで{y}年{m}か月|距割胶还有{y}年{m}个月|距割膠還有{y}年{m}個月|{y} a {m} m hasta el sangrado|{y} a {m} m até a sangria|{y} J. {m} Mon. bis zum Zapfen|{y} an {m} mois avant la saignée|{y} г. {m} мес. до сбора|Còn {y} năm {m} tháng đến khi cạo mủ|{y} thn {m} bln hingga penyadapan|Sağıma {y} yıl {m} ay|{y} r. {m} mies. do zbioru|{y} anni {m} mesi alla raccolta|{y} р. {m} міс. до збору|อีก {y} ปี {m} เดือนจึงกรีดยางได้|{y} سنة {m} شهر حتى الاستخراج',
    rb_cell_tap: '수액 받는 중 · 월 {n}|Tapping · {n}/month|採液中 · 月{n}|割胶中 · 每月{n}|割膠中 · 每月{n}|Sangrando · {n}/mes|Sangrando · {n}/mês|Wird gezapft · {n}/Monat|Saignée en cours · {n}/mois|Идёт сбор · {n}/мес.|Đang cạo mủ · {n}/tháng|Sedang disadap · {n}/bulan|Sağılıyor · ayda {n}|Zbiór trwa · {n}/mies.|In raccolta · {n}/mese|Триває збір · {n}/міс.|กำลังกรีดยาง · {n}/เดือน|قيد الاستخراج · {n}/شهر',
    rb_cell_dead: '냉해로 나무가 죽었다|The tree died of frost|冷害で木が枯れた|树木冻死了|樹木凍死了|El árbol murió por la helada|A árvore morreu com a geada|Der Baum ist erfroren|L’arbre est mort de froid|Дерево погибло от мороза|Cây chết vì sương giá|Pohon mati karena beku|Ağaç dondan öldü|Drzewo zginęło od mrozu|L’albero è morto per il gelo|Дерево загинуло від морозу|ต้นไม้ตายเพราะน้ำค้างแข็ง|ماتت الشجرة بسبب الصقيع',
    rb_replant: '다시 심기|Replant|植え直す|重新种植|重新種植|Replantar|Replantar|Neu pflanzen|Replanter|Посадить заново|Trồng lại|Tanam ulang|Yeniden dik|Posadź ponownie|Ripianta|Посадити знову|ปลูกใหม่|إعادة الزراعة',
    rb_gh: '온실|Greenhouse|温室|温室|溫室|Invernadero|Estufa|Gewächshaus|Serre|Теплица|Nhà kính|Rumah kaca|Sera|Szklarnia|Serra|Теплиця|เรือนกระจก|بيت زجاجي',
    rb_winter: '겨울이라 수액이 나오지 않는다|No latex flows in winter|冬は樹液が出ない|冬天不出胶乳|冬天不出膠乳|En invierno no fluye látex|No inverno o látex não escorre|Im Winter fließt kein Latex|En hiver, le latex ne coule pas|Зимой латекс не течёт|Mùa đông mủ không chảy|Getah tidak mengalir di musim dingin|Kışın lateks akmaz|Zimą lateks nie płynie|In inverno il lattice non scorre|Узимку латекс не тече|หน้าหนาวน้ำยางไม่ไหล|لا يسيل اللاتكس في الشتاء',
    rb_why_tropic: '원산지와 같은 열대라 잘 자란다|Tropical like its homeland, it grows well|原産地と同じ熱帯でよく育つ|与原产地同为热带,长势良好|與原產地同為熱帶,長勢良好|Tropical como su tierra natal, crece bien|Tropical como sua terra natal, cresce bem|Tropisch wie die Heimat, es gedeiht gut|Tropical comme sa patrie, il pousse bien|Тропики, как на родине, — растёт хорошо|Nhiệt đới như quê hương nên phát triển tốt|Tropis seperti tanah asalnya, tumbuh subur|Anavatanı gibi tropik olduğundan iyi büyür|Tropiki jak w ojczyźnie, rośnie dobrze|Tropicale come la sua terra d’origine, cresce bene|Тропіки, як на батьківщині, — росте добре|เขตร้อนเหมือนถิ่นกำเนิด จึงเติบโตดี|استوائي مثل موطنه الأصلي فينمو جيدًا',
    rb_why_twS: '열대 끝자락이라 제법 자란다|On the edge of the tropics, it grows fairly well|熱帯の端なのでまずまず育つ|位于热带边缘,长势尚可|位於熱帶邊緣,長勢尚可|En el borde del trópico, crece bastante bien|No limite dos trópicos, cresce razoavelmente|Am Rand der Tropen gedeiht es recht gut|En lisière des tropiques, il pousse assez bien|На краю тропиков растёт довольно хорошо|Ở rìa nhiệt đới nên phát triển khá tốt|Di tepi tropis, tumbuh cukup baik|Tropiklerin kıyısında olduğundan oldukça iyi büyür|Na skraju tropików rośnie całkiem dobrze|Ai margini dei tropici, cresce abbastanza bene|На краю тропіків росте досить добре|อยู่ชายขอบเขตร้อน จึงเติบโตได้ค่อนข้างดี|على أطراف المدارية فينمو بشكل جيد نسبيًا',
    rb_why_twN: '겨울이 서늘해 더디 자란다|Cool winters slow its growth|冬が涼しく成長が遅い|冬季凉爽,生长缓慢|冬季涼爽,生長緩慢|Los inviernos frescos frenan su crecimiento|Invernos frescos retardam o crescimento|Kühle Winter bremsen das Wachstum|Les hivers frais ralentissent sa croissance|Прохладные зимы замедляют рост|Mùa đông mát làm cây lớn chậm|Musim dingin yang sejuk memperlambat pertumbuhan|Serin kışlar büyümeyi yavaşlatır|Chłodne zimy spowalniają wzrost|Gli inverni freschi ne rallentano la crescita|Прохолодні зими уповільнюють ріст|ฤดูหนาวเย็นทำให้โตช้า|الشتاء البارد يبطئ نموه',
    rb_why_oki: '아열대라 겨울 찬바람과 태풍에 약하다|Subtropical; it suffers from cold winter winds and typhoons|亜熱帯なので冬の寒風と台風に弱い|属亚热带,不耐冬季寒风和台风|屬亞熱帶,不耐冬季寒風和颱風|Subtropical; sufre con los vientos fríos de invierno y los tifones|Subtropical; sofre com ventos frios de inverno e tufões|Subtropisch; leidet unter kalten Winterwinden und Taifunen|Subtropical ; il souffre des vents froids d’hiver et des typhons|Субтропики; страдает от зимних холодных ветров и тайфунов|Cận nhiệt đới; yếu trước gió lạnh mùa đông và bão|Subtropis; rentan terhadap angin dingin musim dingin dan topan|Subtropikal; kışın soğuk rüzgârlardan ve tayfunlardan zarar görür|Subtropiki; cierpi z powodu zimnych wiatrów i tajfunów|Subtropicale; soffre i venti freddi invernali e i tifoni|Субтропіки; страждає від зимових холодних вітрів і тайфунів|กึ่งเขตร้อน จึงอ่อนแอต่อลมหนาวและพายุไต้ฝุ่น|شبه استوائي؛ يتضرر من رياح الشتاء الباردة والأعاصير',
    rb_why_jeju: '겨울 서리에 거의 자라지 않는다. 온실 칸만 조금 거둔다|Winter frost barely lets it grow. Only greenhouse plots yield a little|冬の霜でほとんど育たない。温室区画だけ少し収穫できる|冬季霜冻下几乎不长。只有温室地块略有收成|冬季霜凍下幾乎不長。只有溫室地塊略有收成|La helada invernal casi no le deja crecer. Solo las parcelas de invernadero dan algo|A geada de inverno quase não deixa crescer. Só os lotes de estufa rendem um pouco|Winterfrost lässt es kaum wachsen. Nur Gewächshausparzellen bringen etwas Ertrag|Le gel hivernal l’empêche presque de pousser. Seules les parcelles de serre donnent un peu|Зимние заморозки почти не дают расти. Немного урожая дают только участки в теплицах|Sương giá mùa đông gần như không cho cây lớn. Chỉ lô nhà kính thu được chút ít|Embun beku musim dingin nyaris menghambat tumbuh. Hanya petak rumah kaca yang menghasilkan sedikit|Kış donu neredeyse büyümesine izin vermez. Yalnızca sera parselleri biraz verir|Zimowy mróz prawie nie pozwala mu rosnąć. Tylko działki szklarniowe dają trochę plonu|Il gelo invernale ne impedisce quasi la crescita. Solo i lotti in serra rendono un po’|Зимові заморозки майже не дають рости. Трохи врожаю дають лише ділянки в теплицях|น้ำค้างแข็งหน้าหนาวทำให้แทบไม่โต ได้ผลผลิตเล็กน้อยเฉพาะแปลงเรือนกระจก|يكاد صقيع الشتاء يمنع نموه. تعطي قطع البيوت الزجاجية القليل فقط',
    rb_why_cold: '너무 추워 자라지 않는다|Too cold for it to grow|寒すぎて育たない|太冷,无法生长|太冷,無法生長|Hace demasiado frío para que crezca|Frio demais para crescer|Zu kalt zum Wachsen|Trop froid pour pousser|Слишком холодно для роста|Quá lạnh nên không phát triển|Terlalu dingin untuk tumbuh|Büyümek için çok soğuk|Za zimno, by rosło|Troppo freddo per crescere|Надто холодно для росту|หนาวเกินไปจึงไม่เติบโต|شديد البرودة فلا ينمو',
    rb_gh_bonus: '유리 온실로 조금 나아졌다|Glass greenhouses help a little|ガラス温室で少し改善した|玻璃温室带来了些许改善|玻璃溫室帶來了些許改善|Los invernaderos de cristal ayudan un poco|As estufas de vidro ajudam um pouco|Glasgewächshäuser helfen ein wenig|Les serres en verre aident un peu|Стеклянные теплицы немного помогают|Nhà kính bằng kính giúp được một chút|Rumah kaca membantu sedikit|Cam seralar biraz yardımcı olur|Szklarnie trochę pomagają|Le serre di vetro aiutano un po’|Скляні теплиці трохи допомагають|เรือนกระจกช่วยได้เล็กน้อย|البيوت الزجاجية تساعد قليلًا',
    rb_mult: '수확 배율 ×{m} · 심고 수액까지 {y}년 · 칸 {c}/{x}|Yield ×{m} · {y} years from planting to tapping · plots {c}/{x}|収穫倍率 ×{m} · 植えて採液まで{y}年 · 区画 {c}/{x}|收成倍率 ×{m} · 从种植到割胶{y}年 · 地块 {c}/{x}|收成倍率 ×{m} · 從種植到割膠{y}年 · 地塊 {c}/{x}|Rendimiento ×{m} · {y} años de la siembra al sangrado · parcelas {c}/{x}|Rendimento ×{m} · {y} anos do plantio à sangria · lotes {c}/{x}|Ertrag ×{m} · {y} Jahre von Pflanzung bis Zapfen · Parzellen {c}/{x}|Rendement ×{m} · {y} ans de la plantation à la saignée · parcelles {c}/{x}|Урожай ×{m} · {y} лет от посадки до сбора · участки {c}/{x}|Sản lượng ×{m} · {y} năm từ trồng đến cạo mủ · lô {c}/{x}|Hasil ×{m} · {y} tahun dari tanam hingga sadap · petak {c}/{x}|Verim ×{m} · dikimden sağıma {y} yıl · parseller {c}/{x}|Plon ×{m} · {y} lat od sadzenia do zbioru · działki {c}/{x}|Resa ×{m} · {y} anni dalla semina alla raccolta · lotti {c}/{x}|Урожай ×{m} · {y} років від посадки до збору · ділянки {c}/{x}|ผลผลิต ×{m} · {y} ปีตั้งแต่ปลูกถึงกรีดยาง · แปลง {c}/{x}|المحصول ×{m} · {y} سنوات من الزراعة إلى الاستخراج · القطع {c}/{x}',
    rb_deal_need_trade: '{n}와 통상해야 정기 거래를 할 수 있다|You need a trade agreement with {n} for regular trade|定期取引には{n}との通商が必要|需与{n}通商才能进行定期交易|需與{n}通商才能進行定期交易|Necesitas un acuerdo comercial con {n} para el comercio regular|É preciso um acordo comercial com {n} para o comércio regular|Für regelmäßigen Handel brauchst du ein Handelsabkommen mit {n}|Il faut un accord commercial avec {n} pour le commerce régulier|Для регулярной торговли нужен торговый договор с {n}|Cần thông thương với {n} mới giao thương định kỳ được|Perlu perjanjian dagang dengan {n} untuk dagang rutin|Düzenli ticaret için {n} ile ticaret anlaşması gerekir|Do stałego handlu potrzebna jest umowa handlowa z {n}|Serve un accordo commerciale con {n} per il commercio regolare|Для регулярної торгівлі потрібен торговий договір із {n}|ต้องมีข้อตกลงการค้ากับ {n} จึงค้าขายประจำได้|تحتاج إلى اتفاقية تجارية مع {n} للتجارة المنتظمة',
    rb_deal_owner_changed: '{c}의 주인이 {n}(으)로 바뀌어 정기 거래가 멈췄다|{c} has passed to {n}; the regular trade is suspended|{c}の持ち主が{n}に変わり、定期取引が止まった|{c}的主人换成了{n},定期交易已中止|{c}的主人換成了{n},定期交易已中止|{c} ha pasado a {n}; el comercio regular queda suspendido|{c} passou para {n}; o comércio regular foi suspenso|{c} ist an {n} übergegangen; der regelmäßige Handel ruht|{c} est passé à {n} ; le commerce régulier est suspendu|{c} перешёл к {n}; регулярная торговля приостановлена|{c} đã thuộc về {n}; giao thương định kỳ bị tạm dừng|{c} beralih ke {n}; dagang rutin ditangguhkan|{c} {n} eline geçti; düzenli ticaret askıya alındı|{c} przeszło w ręce {n}; stały handel wstrzymano|{c} è passato a {n}; il commercio regolare è sospeso|{c} перейшов до {n}; регулярну торгівлю призупинено|{c} ตกเป็นของ {n} การค้าประจำจึงหยุดชะงัก|انتقلت {c} إلى {n}؛ عُلّقت التجارة المنتظمة',
    rb_dex_sea: '{c} 식물원에서 파라고무나무 모종을 보았다|Saw Para rubber seedlings at the botanic garden in {c}|{c}の植物園でパラゴムノキの苗を見た|在{c}的植物园见到了三叶橡胶树苗|在{c}的植物園見到了三葉橡膠樹苗|Vimos plantones de hevea en el jardín botánico de {c}|Vimos mudas de seringueira no jardim botânico de {c}|Im botanischen Garten von {c} Parakautschuk-Setzlinge gesehen|Plants d’hévéa vus au jardin botanique de {c}|В ботаническом саду {c} увидели саженцы гевеи|Đã thấy cây giống cao su Para ở vườn bách thảo {c}|Melihat bibit karet Para di kebun raya {c}|{c} botanik bahçesinde Para kauçuk fideleri görüldü|W ogrodzie botanicznym w {c} zobaczono sadzonki kauczukowca|Avvistate piantine di albero della gomma Para all’orto botanico di {c}|У ботанічному саду {c} побачили саджанці гевеї|เห็นต้นกล้ายางพาราที่สวนพฤกษศาสตร์ {c}|شوهدت شتلات المطاط البارا في الحديقة النباتية في {c}',
    rb_no_ship: '먼바다를 건널 원양 배가 필요하다|An ocean-going ship is needed|遠洋を渡れる船が必要|需要一艘远洋船|需要一艘遠洋船|Se necesita un barco oceánico|É preciso um navio oceânico|Ein Hochseeschiff wird benötigt|Il faut un navire de haute mer|Нужен океанский корабль|Cần một tàu viễn dương|Diperlukan kapal samudra|Okyanusa açılabilen bir gemi gerekir|Potrzebny jest statek oceaniczny|Serve una nave d’altura|Потрібен океанський корабель|ต้องมีเรือเดินมหาสมุทร|مطلوب سفينة عابرة للمحيطات',
    rb_no_money: '돈이 모자란다|Not enough money|資金が足りない|钱不够|錢不夠|Dinero insuficiente|Dinheiro insuficiente|Nicht genug Geld|Pas assez d’argent|Не хватает денег|Không đủ tiền|Uang tidak cukup|Para yetersiz|Za mało pieniędzy|Denaro insufficiente|Не вистачає грошей|เงินไม่พอ|المال غير كافٍ',
    rb_harvest: '고무 농장: 생고무 {n}개를 거뒀다 · 관리비 {u}냥|Rubber plantations: harvested {n} raw rubber · upkeep {u} coins|ゴム農園: 生ゴム{n}個を収穫 · 管理費{u}両|橡胶种植园:收获生橡胶{n}个 · 维护费{u}两|橡膠種植園:收穫生橡膠{n}個 · 維護費{u}兩|Plantaciones de caucho: se cosecharon {n} de caucho crudo · mantenimiento {u} monedas|Plantações de seringueiras: colhidas {n} de borracha bruta · manutenção {u} moedas|Kautschukplantagen: {n} Rohkautschuk geerntet · Unterhalt {u} Münzen|Plantations d’hévéas : {n} de caoutchouc brut récoltés · entretien {u} pièces|Каучуковые плантации: собрано {n} сырого каучука · содержание {u} монет|Đồn điền cao su: thu hoạch {n} cao su thô · phí bảo trì {u} đồng|Perkebunan karet: memanen {n} karet mentah · perawatan {u} koin|Kauçuk plantasyonları: {n} ham kauçuk hasat edildi · bakım {u} sikke|Plantacje kauczukowe: zebrano {n} surowego kauczuku · utrzymanie {u} monet|Piantagioni di gomma: raccolti {n} di gomma grezza · manutenzione {u} monete|Каучукові плантації: зібрано {n} сирого каучуку · утримання {u} монет|สวนยางพารา: เก็บเกี่ยวยางดิบ {n} ชิ้น · ค่าดูแล {u} เหรียญ|مزارع المطاط: حُصد {n} من المطاط الخام · صيانة {u} عملة',
    rb_frost: '{c} 고무 농장: 겨울 냉해로 나무 {n}그루가 죽었다|{c} rubber plantation: {n} trees died of winter frost|{c}のゴム農園: 冬の冷害で木が{n}本枯れた|{c}橡胶种植园:冬季冻害致{n}棵树死亡|{c}橡膠種植園:冬季凍害致{n}棵樹死亡|Plantación de caucho de {c}: {n} árboles murieron por la helada invernal|Plantação de seringueiras de {c}: {n} árvores morreram com a geada de inverno|Kautschukplantage {c}: {n} Bäume sind im Winterfrost erfroren|Plantation d’hévéas de {c} : {n} arbres sont morts du gel hivernal|Каучуковая плантация {c}: {n} деревьев погибло от зимних морозов|Đồn điền cao su {c}: {n} cây chết vì sương giá mùa đông|Perkebunan karet {c}: {n} pohon mati karena embun beku musim dingin|{c} kauçuk plantasyonu: {n} ağaç kış donunda öldü|Plantacja kauczukowa {c}: {n} drzew zginęło od zimowego mrozu|Piantagione di gomma di {c}: {n} alberi morti per il gelo invernale|Каучукова плантація {c}: {n} дерев загинуло від зимових морозів|สวนยางพารา {c}: ต้นไม้ {n} ต้นตายเพราะน้ำค้างแข็งหน้าหนาว|مزرعة مطاط {c}: ماتت {n} أشجار بسبب صقيع الشتاء',
    rb_tr_title: '세계 나라 통상 · 원양|Overseas trade agreements|世界の国々との通商 · 遠洋|世界各国通商 · 远洋|世界各國通商 · 遠洋|Acuerdos comerciales de ultramar|Acordos comerciais ultramarinos|Überseehandelsabkommen|Accords commerciaux d’outre-mer|Заморские торговые договоры|Hiệp ước thương mại hải ngoại|Perjanjian dagang seberang laut|Denizaşırı ticaret anlaşmaları|Zamorskie umowy handlowe|Accordi commerciali d’oltremare|Заморські торгові договори|ข้อตกลงการค้าโพ้นทะเล|اتفاقيات التجارة عبر البحار',
    rb_tr_sign: '무역 협정 맺기 · {m}냥|Sign a trade agreement · {m} coins|通商協定を結ぶ · {m}両|签订贸易协定 · {m}两|簽訂貿易協定 · {m}兩|Firmar acuerdo comercial · {m} monedas|Assinar acordo comercial · {m} moedas|Handelsabkommen schließen · {m} Münzen|Signer un accord commercial · {m} pièces|Заключить торговый договор · {m} монет|Ký hiệp ước thương mại · {m} đồng|Tanda tangani perjanjian dagang · {m} koin|Ticaret anlaşması imzala · {m} sikke|Podpisz umowę handlową · {m} monet|Firma un accordo commerciale · {m} monete|Підписати торговий договір · {m} монет|ลงนามข้อตกลงการค้า · {m} เหรียญ|توقيع اتفاقية تجارية · {m} عملة',
    rb_tr_has: '통상 중 · {y}년까지|Trade agreement until {y}|通商中 · {y}年まで|通商中 · 至{y}年|通商中 · 至{y}年|Acuerdo comercial hasta {y}|Acordo comercial até {y}|Handelsabkommen bis {y}|Accord commercial jusqu’en {y}|Торговый договор до {y} г.|Thông thương đến năm {y}|Perjanjian dagang hingga {y}|{y} yılına kadar ticaret anlaşması|Umowa handlowa do {y}|Accordo commerciale fino al {y}|Торговий договір до {y} р.|ข้อตกลงการค้าถึงปี {y}|اتفاقية تجارية حتى {y}',
    rb_tr_need: '그 나라 고을과 원양 교역을 한 번 해야 한다|First make one ocean trade voyage to a town of that nation|まずその国の町と遠洋交易を一度行う必要がある|须先与该国城镇进行一次远洋贸易|須先與該國城鎮進行一次遠洋貿易|Primero haz un viaje comercial oceánico a una ciudad de esa nación|Primeiro faça uma viagem comercial oceânica a uma cidade dessa nação|Zuerst muss eine Überseehandelsfahrt zu einer Stadt dieser Nation unternommen werden|Il faut d’abord faire un voyage commercial de haute mer vers une ville de cette nation|Сначала совершите одно океанское торговое плавание в город этой страны|Trước tiên phải thực hiện một chuyến buôn viễn dương đến một thị trấn của nước đó|Lakukan dulu satu pelayaran dagang samudra ke kota negara itu|Önce o ulusun bir kentine bir okyanus ticaret seferi yapılmalı|Najpierw trzeba odbyć jeden oceaniczny rejs handlowy do miasta tego państwa|Prima occorre fare un viaggio commerciale d’altura verso una città di quella nazione|Спершу потрібно здійснити один океанський торговий рейс до міста цієї країни|ต้องเดินเรือค้าขายมหาสมุทรไปยังเมืองของประเทศนั้นสักครั้งก่อน|يجب أولًا القيام برحلة تجارية عبر المحيط إلى مدينة تلك الدولة',
    rb_tr_ok: '{n}와 무역 협정을 맺었다|Signed a trade agreement with {n}|{n}と通商協定を結んだ|与{n}签订了贸易协定|與{n}簽訂了貿易協定|Se firmó un acuerdo comercial con {n}|Foi assinado um acordo comercial com {n}|Handelsabkommen mit {n} geschlossen|Accord commercial signé avec {n}|Заключён торговый договор с {n}|Đã ký hiệp ước thương mại với {n}|Perjanjian dagang dengan {n} telah ditandatangani|{n} ile ticaret anlaşması imzalandı|Podpisano umowę handlową z {n}|Firmato un accordo commerciale con {n}|Підписано торговий договір із {n}|ลงนามข้อตกลงการค้ากับ {n} แล้ว|تم توقيع اتفاقية تجارية مع {n}',
    rb_tr_demo: '체험판에서는 조약을 조회만 한다|In the trial, treaties can only be viewed|体験版では条約は閲覧のみ|试玩版中条约仅可查看|試玩版中條約僅可查看|En la versión de prueba, los tratados solo se pueden consultar|Na versão de teste, os tratados só podem ser consultados|In der Testversion können Verträge nur eingesehen werden|Dans la version d’essai, les traités sont en consultation seule|В пробной версии договоры можно только просматривать|Bản dùng thử chỉ xem được hiệp ước|Di versi percobaan, perjanjian hanya bisa dilihat|Deneme sürümünde anlaşmalar yalnızca görüntülenebilir|W wersji próbnej traktaty można tylko przeglądać|Nella versione di prova i trattati si possono solo consultare|У пробній версії договори можна лише переглядати|ในรุ่นทดลองดูสนธิสัญญาได้เท่านั้น|في النسخة التجريبية يمكن عرض المعاهدات فقط',
    rb_none: '없음|none|なし|无|無|ninguno|nenhum|keine|aucun|нет|không có|tidak ada|yok|brak|nessuno|немає|ไม่มี|لا شيء'
  };
  const lang0 = () => { try { return typeof TJ_LANG1210 === 'object' ? TJ_LANG1210.cur() : (typeof LANG === 'string' && LANG ? LANG : 'ko'); } catch (e) { return 'ko'; } };
  const IDX = () => { const i = LANGS.indexOf(lang0()); return i < 0 ? 1 : i; };
  // 한국어 조사: 자리 값 뒤의 와/과·을/를·이/가·은/는·(으)로 를 받침에 맞춘다
  const JS = { '와': ['과', '와'], '과': ['과', '와'], '을': ['을', '를'], '를': ['을', '를'], '이': ['이', '가'], '가': ['이', '가'], '은': ['은', '는'], '는': ['은', '는'], '(으)로': ['으로', '로'] };
  function josa(v, j) { const c = String(v).trim().slice(-1).charCodeAt(0); if (!(c >= 0xAC00 && c <= 0xD7A3)) return j === '(으)로' ? '(으)로' : j; const f = (c - 0xAC00) % 28; if (j === '(으)로') return f === 0 || f === 8 ? '로' : '으로'; return JS[j][f ? 0 : 1]; }
  function L(k, o) { const row = TX[k]; if (!row) return k; const a = row.split('|'); const i = IDX(); let s = a[i] || a[1] || a[0]; if (o) for (const x in o) { if (i === 0) s = s.replace(new RegExp('\\{' + x + '\\}(\\(으\\)로|와|과|을|를|이|가|은|는)', 'g'), (m, j) => o[x] + josa(o[x], j)); s = s.split('{' + x + '}').join(o[x]); } return s; }
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));

  /* ---------- 도우미 ---------- */
  const hasG = () => { try { return typeof G !== 'undefined' && !!G && !!G.p; } catch (e) { return false; } };
  const isDemo = () => { try { return !!window.M23_IS_DEMO || !!(window.DEMO && window.DEMO.years <= 2); } catch (e) { return false; } };
  const news = s => { try { G.news.push(s); } catch (e) { } };
  const tst = s => { try { if (typeof toast === 'function') toast(s, 5200); } catch (e) { } };
  const fm = n => { try { return typeof fmt === 'function' ? fmt(n) : String(Math.round(n)); } catch (e) { return String(n); } };
  const ym = () => G.y * 12 + G.m;
  function RK() {   // 생고무 키(언어판 번들은 번역된 이름)
    let raw = '생고무'; try { if (typeof RAW_FIELD === 'object' && RAW_FIELD.phys && RAW_FIELD.phys[1]) raw = RAW_FIELD.phys[1]; } catch (e) { }
    return raw;
  }
  const rawP = () => { try { return RAWM[RK()].p; } catch (e) { return 90; } };
  const rawRisk = () => { try { return RAW_RISK[RAWM[RK()].src] || 0.1; } catch (e) { return 0.1; } };
  function S() {
    const p = G.p; let o = p.rub1210; if (!o || typeof o !== 'object') o = p.rub1210 = {};
    o.v = 1; if (!o.deals || typeof o.deals !== 'object') o.deals = {}; if (o.seed === undefined) o.seed = null;
    if (!Array.isArray(o.farms)) o.farms = []; if (!Array.isArray(o.inflow3)) o.inflow3 = [0, 0, 0]; if (typeof o.cur !== 'number') o.cur = 0;
    return o;
  }
  const WCok = () => typeof WC === 'object' && typeof wOwner === 'function';
  const wc = id => (WCok() ? WC[id] : null);
  const ownerOf = id => { const c = wc(id); return c ? wOwner(c) : ''; };
  const natName = n => { try { if (n === 'player') return nationName('player'); const s = (WN[n] && WN[n].n(G.y)) || n; return String(s).replace(/\s*[\(（][^\)）]*[\)）]/g, '').trim() || s; } catch (e) { return n; } };
  const cityName = id => { const c = wc(id); if (c) return c.n; try { return G.cities[id].name; } catch (e) { return id; } };
  function blocked() {   // 공방(설계3) o.sit.blocked 와 같은 판정
    try {
      const st = ym();
      if (typeof INVASIONS !== 'undefined') for (const iv of INVASIONS) { const e0 = iv.end[0] * 12 + iv.end[1]; if (G.inv && G.inv[iv.id] && !G.inv[iv.id].done && st < e0) return true; }
      if (G.wars) for (const k in G.wars) if (G.wars[k] && k !== 'joseon') return true;
      if (G.rebel) return true;
    } catch (e) { }
    return false;
  }
  const supplyMul = () => (hasG() && S().inflow3.some(n => n > 0) ? 1.0 : ((window.WheelSta1210 && WheelSta1210.TUNE.noSupplyMul) || 1.6));
  const ship = () => { try { return typeof shipLevel === 'function' ? shipLevel() : 0; } catch (e) { return 0; } };

  /* ---------- 세계 나라 통상 (diplo1207 저장을 그대로) ---------- */
  function dget(n) {
    try { if (window.Diplo1207 && typeof Diplo1207.get === 'function') { const s = Diplo1207.get(n); if (s) return s; } } catch (e) { }
    if (!G.diplomacy || typeof G.diplomacy !== 'object') G.diplomacy = { n: {} }; if (!G.diplomacy.n) G.diplomacy.n = {};
    const s = G.diplomacy.n[n] || (G.diplomacy.n[n] = {}); if (!s.treaties) s.treaties = {}; if (typeof s.trust !== 'number') s.trust = 50; return s;
  }
  const isKingdom = n => TUNE.kingdomNations.indexOf(n) >= 0;
  // 왕국은 협정 없이 원양 교역 한 번이면 통상. 유럽 나라는 diplo1207 협정(무역·불가침·동맹)
  function hasTrade(n) { if (!n || n === 'player') return false; if (isKingdom(n)) return eligible(n); const s = dget(n), t = s.treaties || {}; return ['trade', 'nonaggr', 'alliance'].some(k => t[k] && t[k] >= G.y); }
  function tradeUntil(n) { const t = dget(n).treaties || {}; return Math.max(t.trade || 0, t.nonaggr || 0, t.alliance || 0); }
  function eligible(n) { if (!WCok() || (TUNE.tradeNations.indexOf(n) < 0 && !isKingdom(n))) return false; return WCITIES.some(c => wExists(c) && wOwner(c) === n && (wcState(c.id).trips || 0) > 0); }
  const dealQty = (cid, o) => Math.round(TUNE.src[cid].deal * eraMul(G.y) * (isKingdom(o) ? TUNE.kingdomMul : 1));
  const dealUnit = o => Math.round(rawP() * (isKingdom(o) ? TUNE.kingdomPriceMul : TUNE.dealPriceMul));
  const needMsg = o => (isKingdom(o) ? L('rb_kd_need', { n: natName(o) }) : L('rb_deal_need_trade', { n: natName(o) }));
  // 체험판: 정기 거래는 왕국 거래만(협정 경로는 숨김)
  const dealOk = o => !isDemo() || isKingdom(o);
  function signTrade(n) {
    if (isDemo()) return L('rb_tr_demo');
    if (hasTrade(n)) return L('rb_tr_has', { y: tradeUntil(n) });
    if (!eligible(n)) return L('rb_tr_need');
    const s = dget(n); if ((s.trust || 0) < TUNE.treatyTrust) return L('rb_tr_need');
    if (G.p.money < TUNE.treatyCost) return L('rb_no_money');
    G.p.money -= TUNE.treatyCost; s.treaties.trade = G.y + TUNE.treatyYears; s.trust = Math.min(100, (s.trust || 50) + 4);
    const m = L('rb_tr_ok', { n: natName(n) }); news(m); return m;
  }

  /* ---------- 도감 경로 ② : 동남아 식물원 모종 ---------- */
  function seaDex(cid) {
    if (!hasG() || isDemo() || !TUNE.src[cid]) return false;
    if (G.y < (TUNE.seaDexAt[cid] || TUNE.seaDexYear)) return false;
    const p = G.p; if (!p.sp1124 || typeof p.sp1124 !== 'object') p.sp1124 = {};
    if (p.sp1124.rubbertree) return false;
    try { if (window.Species1124 && typeof Species1124.find === 'function') Species1124.find('rubbertree'); } catch (e) { }
    p.sp1124.rubbertree = { y: G.y, m: G.m, via: 'sea', at: cid };
    const s = L('rb_dex_sea', { c: cityName(cid) }); news(s); tst(s); return true;
  }
  const known = () => { try { return !!(G.p.sp1124 && G.p.sp1124.rubbertree); } catch (e) { return false; } };

  /* ---------- 고무 농장 ---------- */
  const landOf = cid => TUNE.land[cid] || null;
  const hasGH = () => { try { return G.p.techs.includes('greenhouse'); } catch (e) { return false; } };
  function canFarm(cid) {   // 내 땅인가
    const Ld = landOf(cid); if (!Ld) return false;
    if (Ld.world) return ownerOf(cid) === 'player';
    try { return G.cities[cid] && G.cities[cid].owner === 'player'; } catch (e) { return false; }
  }
  function farmOf(cid, make) { const F = S().farms; let f = F.find(x => x.cid === cid); if (!f && make) { f = { cid, w: landOf(cid) && landOf(cid).world ? 1 : 0, cells: [], acc: 0 }; F.push(f); } return f; }
  const cellYrs = (Ld, c) => (c.gh && Ld.ghYrs ? Ld.ghYrs : Ld.yrs);
  const cellMul = (Ld, c) => (c.gh ? Ld.gh : Ld.mul);
  const cellAge = c => ym() - (c.py * 12 + c.pm);
  const mature = (Ld, c) => !c.dead && cellAge(c) >= cellYrs(Ld, c) * 12;
  const r2 = v => Math.round(v * 100) / 100;
  function farmWin(cid) {
    if (!hasG() || typeof openWin !== 'function') return;
    const Ld = landOf(cid), p = G.p, st = S(); const name = cityName(cid);
    const draw = msg => {
      const f = farmOf(cid, false), cells = f ? f.cells : [];
      const ic = (n, w) => `<img src="img/${n}.webp" alt="" style="width:${w || 28}px;height:${w || 28}px;vertical-align:middle;margin-right:4px" onerror="this.remove()">`;
      let head = `<p class="sub">${ic('rubfarm', 40)}<b>${esc(L('rb_why_' + Ld.why))}</b>${hasGH() && Ld.gh > Ld.mul ? ' · ' + esc(L('rb_gh_bonus')) : ''}<br>${esc(L('rb_mult', { m: Ld.mul + (hasGH() && Ld.gh > Ld.mul ? '/' + Ld.gh : ''), y: Ld.yrs, c: cells.length, x: TUNE.cellMax }))} · ${esc(L('rb_money', { m: fm(p.money) }))}</p><p class="note">${esc(L('rb_tp_note'))}</p>`;
      let body = '';
      if (!st.seed) {
        body = `<div class="acts"><button class="act" id="rb-seed"${p.money < TUNE.seedCost ? ' disabled' : ''}><span>${ic('ic_rub_seedling')}${esc(L('rb_seed_btn'))}</span><small>${esc(L('rb_seed_sub', { m: fm(TUNE.seedCost) }))}</small></button></div>`;
      } else {
        const rows = cells.map((c, i) => {
          let s;
          if (c.dead) s = `${ic('ic_rub_frost', 22)}${esc(L('rb_cell_dead'))} <button class="mini-btn" data-rp="${i}"${p.money < TUNE.cellCost ? ' disabled' : ''}>${esc(L('rb_replant'))} ${fm(TUNE.cellCost)}</button>`;
          else if (mature(Ld, c)) s = `${ic('ic_rub_tap', 22)}${esc(L('rb_cell_tap', { n: r2(TUNE.tapPerCell * cellMul(Ld, c)) }))}${Ld.winter.indexOf(G.m) >= 0 ? ' · ' + esc(L('rb_winter')) : ''}`;
          else { const left = cellYrs(Ld, c) * 12 - cellAge(c); s = `${ic('ic_rub_wait', 22)}${esc(L('rb_cell_wait', { y: Math.floor(left / 12), m: left % 12 }))}`; }
          return `<tr><td>${i + 1}${c.gh ? ' <small>' + esc(L('rb_gh')) + '</small>' : ''}</td><td>${s}</td></tr>`;
        }).join('');
        const full = cells.length >= TUNE.cellMax, ghOk = hasGH() && Ld.gh > Ld.mul;
        body = `<div class="acts"><button class="act" id="rb-add"${full || p.money < TUNE.cellCost ? ' disabled' : ''}><span>${esc(L('rb_cell_add'))}</span><small>${esc(L('rb_cell_sub', { m: fm(TUNE.cellCost), u: TUNE.cellUp }))}</small></button>${ghOk ? `<button class="act" id="rb-addgh"${full || p.money < TUNE.cellCost + TUNE.ghCellCost ? ' disabled' : ''}><span>${esc(L('rb_cell_add_gh'))}</span><small>${esc(L('rb_cell_sub', { m: fm(TUNE.cellCost + TUNE.ghCellCost), u: TUNE.cellUp }))}</small></button>` : ''}</div>${rows ? `<div class="tscroll" style="max-height:300px"><table class="tbl">${rows}</table></div>` : ''}`;
      }
      openWin(`${esc(name)} · ${esc(L('rb_farm'))}`, `${msg ? `<p><b>${esc(msg)}</b></p>` : ''}${head}${body}`, w => {
        const b0 = w.querySelector('#rb-seed'); b0 && b0.addEventListener('click', () => { if (p.money < TUNE.seedCost) return draw(L('rb_no_money')); p.money -= TUNE.seedCost; st.seed = { y: G.y, m: G.m, via: (p.sp1124.rubbertree && p.sp1124.rubbertree.via) || 'dex' }; news(L('rb_seed_done')); refreshSafe(); draw(L('rb_seed_done')); });
        const add = gh => { if (!canFarm(cid)) return; const f = farmOf(cid, true); const cost = TUNE.cellCost + (gh ? TUNE.ghCellCost : 0); if (f.cells.length >= TUNE.cellMax) return; if (p.money < cost) return draw(L('rb_no_money')); p.money -= cost; f.cells.push({ py: G.y, pm: G.m, gh: gh ? 1 : 0, dead: 0 }); markBld(cid); refreshSafe(); draw(); };
        const b1 = w.querySelector('#rb-add'); b1 && b1.addEventListener('click', () => add(0));
        const b2 = w.querySelector('#rb-addgh'); b2 && b2.addEventListener('click', () => add(1));
        w.querySelectorAll('[data-rp]').forEach(b => b.addEventListener('click', () => { const f = farmOf(cid, false); const c = f && f.cells[+b.dataset.rp]; if (!c || p.money < TUNE.cellCost) return; p.money -= TUNE.cellCost; c.py = G.y; c.pm = G.m; c.dead = 0; refreshSafe(); draw(); }));
      });
    };
    draw();
  }
  const refreshSafe = () => { try { if (typeof refresh === 'function') refresh(); } catch (e) { } };
  function markBld(cid) { try { const c = G.cities[cid]; if (c && Array.isArray(c.bld) && !c.bld.includes('rubfarm')) { c.bld.push('rubfarm'); if (typeof UI === 'object') UI.layout = null; } } catch (e) { } }
  // 이 달 들어올 생고무 어림(rawWin 줄)
  function expectMonthly() {
    if (!hasG() || !WCok()) return 0; const st = S(), em = eraMul(G.y), bl = blocked(); let n = 0;
    for (const cid in TUNE.src) { const c = wc(cid); if (!c || !wExists(c)) continue; const o = wOwner(c);
      if (o === 'player') n += Math.round(TUNE.src[cid].occ * em * (bl ? TUNE.blockOccMul : 1));
      else if (st.deals[cid] && dealOk(o) && hasTrade(o) && !bl && ship() > 0) n += dealQty(cid, o); }
    for (const f of st.farms) { const Ld = landOf(f.cid); if (!Ld || !canFarm(f.cid)) continue; for (const c of f.cells) if (mature(Ld, c)) n += TUNE.tapPerCell * cellMul(Ld, c); }
    return Math.round(n);
  }

  /* ---------- 다달이 ---------- */
  function monthlyRub() {
    if (!hasG()) return; const p = G.p, st = S(), RAW = RK(), em = eraMul(G.y), bl = blocked();
    p.mats = p.mats || {}; let inflow = st.cur || 0; st.cur = 0;
    if (WCok()) {
      // ① 정기 무역
      for (const cid of Object.keys(st.deals)) {
        const d = st.deals[cid], c = wc(cid); if (!c || !TUNE.src[cid] || !wExists(c)) continue;
        const o = wOwner(c);
        if (o === 'player') { delete st.deals[cid]; continue; }   // 점령하면 계약은 자동 끝
        if (d.owner && d.owner !== o && (!hasTrade(o) || !dealOk(o))) {   // 왕국 → 유럽 점령: 멈추고, 협정을 맺으면 이어진다
          if (!d.paused) news(L('rb_deal_owner_changed', { c: c.n, n: natName(o) }) + (TUNE.tradeNations.indexOf(o) >= 0 && !isDemo() ? ' · ' + L('rb_deal_resume_hint', { n: natName(o) }) : ''));
          d.paused = 1; d.owner = o; continue;
        }
        d.owner = o;
        if (!dealOk(o)) { d.paused = 1; continue; }
        if (!hasTrade(o) || ship() <= 0) { if (!d.paused) news(needMsg(o)); d.paused = 1; continue; }
        if (d.paused && d.kd && !isKingdom(o)) news(L('rb_deal_resumed', { c: c.n, n: natName(o) }));
        d.paused = 0; d.kd = isKingdom(o) ? 1 : 0;
        if (bl) { news(L('rb_deal_blocked', { c: c.n })); continue; }
        let q = dealQty(cid, o); if (q <= 0) continue;
        const cost = Math.round(rawP() * (isKingdom(o) ? TUNE.kingdomPriceMul : TUNE.dealPriceMul) * q);
        if (p.money < cost) { news(L('rb_deal_nomoney', { c: c.n })); continue; }
        p.money -= cost; let note = '';
        if (Math.random() < rawRisk() * TUNE.pirateMul) { q = Math.ceil(q / 2); note = ' · ' + L('rb_pirate'); }
        p.mats[RAW] = (p.mats[RAW] || 0) + q; inflow += q;
        news(L('rb_deal_in', { c: c.n, n: q, m: fm(cost) }) + note);
        seaDex(cid);
      }
      // ② 점령
      for (const cid in TUNE.src) {
        const c = wc(cid); if (!c || !wExists(c) || wOwner(c) !== 'player') continue;
        const q = Math.round(TUNE.src[cid].occ * em * (bl ? TUNE.blockOccMul : 1)); if (q <= 0) continue;
        p.mats[RAW] = (p.mats[RAW] || 0) + q; inflow += q; news(L('rb_occ_in', { c: c.n, n: q })); seaDex(cid);
      }
    }
    // ③ 고무 농장
    let got = 0, up = 0;
    for (const f of st.farms) {
      const Ld = landOf(f.cid); if (!Ld || !canFarm(f.cid)) continue;
      if (!f.w && f.cells.length) markBld(f.cid);
      let dead = 0;
      if (G.m === 1 && Ld.frost) for (const c of f.cells) if (!c.dead && !c.gh && Math.random() < Ld.frost) { c.dead = 1; dead++; }
      if (dead) news(L('rb_frost', { c: cityName(f.cid), n: dead }));
      up += TUNE.cellUp * f.cells.length;
      if (Ld.winter.indexOf(G.m) >= 0) continue;
      let raw = 0; for (const c of f.cells) if (mature(Ld, c)) raw += TUNE.tapPerCell * cellMul(Ld, c);
      f.acc = (f.acc || 0) + raw; const q = Math.floor(f.acc + 1e-9); if (q <= 0) continue; f.acc -= q;
      if (f.w) p.mats[RAW] = (p.mats[RAW] || 0) + q;
      else { const w = typeof wareOf === 'function' ? wareOf(f.cid) : (p.mats); let room = q; try { if (typeof wareCap === 'function') room = Math.max(0, Math.min(q, wareCap(f.cid) - wareLoad(f.cid))); } catch (e) { } w[RAW] = (w[RAW] || 0) + room; if (room < q) f.acc += q - room; }
      got += q; inflow += q;
    }
    if (up) p.money = Math.max(0, p.money - up);
    if (got || up) news(L('rb_harvest', { n: got, u: fm(up) }));
    st.inflow3.push(inflow); while (st.inflow3.length > 3) st.inflow3.shift();
  }

  /* ---------- 끼우기 ---------- */
  // 전역 함수(function 선언 = window 속성)를 감싼다. 다른 모듈도 같은 전역 이름으로 부르므로 window[name] 을 바꾸면 된다.
  const wrap = (name, mk) => { try { const f0 = window[name]; if (typeof f0 !== 'function' || f0.__rub1210) return; const f = mk(f0); f.__rub1210 = 1; window[name] = f; } catch (e) { console.warn('rubber1210 wrap ' + name, e); } };
  // 다달이
  wrap('monthlyStock', _ms => function () { const r = _ms.apply(this, arguments); try { monthlyRub(); } catch (e) { console.error('rubber1210', e); } return r; });
  // 날마다: 상단 조달로 들어온 생고무도 「입하」로 센다(공급 배율용)
  wrap('dailyTick', _dt => function () { let b = 0; try { if (hasG() && G.p.mats) b = G.p.mats[RK()] || 0; } catch (e) { } const r = _dt.apply(this, arguments); try { if (hasG() && G.p.mats) { const a = G.p.mats[RK()] || 0; if (a > b) S().cur += a - b; } } catch (e) { } return r; });
  // 세계 고을 창: 생고무 산지 칸
  wrap('wcWin', _wc => function (c) {
    const r = _wc.apply(this, arguments);
    try {
      if (!c || !TUNE.src[c.id] || !wExists(c) || !hasG()) return r;
      const w = document.getElementById('win'); const acts = w && w.querySelector('.acts'); if (!acts) return r;
      const st = S(), src = TUNE.src[c.id], em = eraMul(G.y), o = wOwner(c), mine = o === 'player';
      const box = document.createElement('div'); box.id = 'rub1210-wc';
      const ic = `<img src="img/ic_raw_rubber.webp" alt="" style="width:28px;height:28px;vertical-align:middle;margin-right:4px" onerror="this.remove()">`;
      const kd = isKingdom(o);
      let h = `<p class="note">${ic}<b>${esc(L('rb_src'))}</b> · ${esc(!dealOk(o) ? L('rb_src_occonly', { o: Math.round(src.occ * em) }) : L('rb_src_sub', { d: dealQty(c.id, o), o: Math.round(src.occ * em) }))}${em < 0.6 ? ' ' + esc(L('rb_era_wild')) : em < 1 ? ' ' + esc(L('rb_era_trial')) : ''}${kd ? '<br>' + esc(L('rb_kd_note', { n: natName(o) })) : ''}</p><div class="acts">`;
      if (mine) {
        h += `<button class="act" disabled><span>${esc(L('rb_occ_row', { n: Math.round(src.occ * em) }))}</span></button>`;
        if (!isDemo() && landOf(c.id)) h += `<button class="act" id="rb-farm"${known() ? '' : ' disabled'}><span>${esc(L('rb_farm'))}</span><small>${esc(known() ? L('rb_why_' + landOf(c.id).why) : L('rb_tp_locked'))}</small></button>`;
      } else if (dealOk(o)) {
        const d = st.deals[c.id], tr = hasTrade(o), sh = ship() > 0, bl = blocked();
        const sub = () => L('rb_deal_sub', { n: dealQty(c.id, o), p: dealUnit(o) });
        if (d) h += `<button class="act" id="rb-deal-end"><span>${esc(L('rb_deal_end'))}</span><small>${esc(d.paused ? needMsg(o) : sub())}</small></button>`;
        else h += `<button class="act" id="rb-deal"${tr && sh && !bl ? '' : ' disabled'}><img src="img/ic_rub_deal.webp" alt="" style="width:24px;height:24px;vertical-align:middle" onerror="this.remove()"><span>${esc(L('rb_deal_btn'))}</span><small>${esc(!tr ? needMsg(o) : !sh ? L('rb_no_ship') : bl ? L('rb_deal_blocked', { c: c.n }) : sub())}</small></button>`;
        if (!tr && !isDemo() && TUNE.tradeNations.indexOf(o) >= 0) h += `<button class="act" id="rb-sign"${eligible(o) && G.p.money >= TUNE.treatyCost ? '' : ' disabled'}><span>${esc(L('rb_tr_sign', { m: fm(TUNE.treatyCost) }))}</span><small>${esc(natName(o))}${eligible(o) ? '' : ' · ' + esc(L('rb_tr_need'))}</small></button>`;
      }
      h += '</div>'; box.innerHTML = h; acts.after(box);
      const reopen = m => { if (m) tst(m); refreshSafe(); window.wcWin(c); };
      const b1 = box.querySelector('#rb-deal'); b1 && b1.addEventListener('click', () => { st.deals[c.id] = { since: ym(), paused: 0, owner: o }; news(L('rb_deal_on', { c: c.n })); seaDex(c.id); reopen(L('rb_deal_on', { c: c.n })); });
      const b2 = box.querySelector('#rb-deal-end'); b2 && b2.addEventListener('click', () => { delete st.deals[c.id]; reopen(L('rb_deal_stop', { c: c.n })); });
      const b3 = box.querySelector('#rb-sign'); b3 && b3.addEventListener('click', () => reopen(signTrade(o)));
      const b4 = box.querySelector('#rb-farm'); b4 && b4.addEventListener('click', () => farmWin(c.id));
    } catch (e) { console.warn('rubber1210 wcWin', e); }
    return r;
  });
  // 원양 교역·원정: 경로 ② (식물원 모종) — 들렀거나 점령했을 때
  wrap('tradeVoyage', _tv => async function (c) { const before = c && hasG() && WCok() ? (wcState(c.id).trips || 0) : 0; const r = await _tv.apply(this, arguments); try { if (c && TUNE.src[c.id] && (wcState(c.id).trips || 0) > before) seaDex(c.id); } catch (e) { } return r; });
  wrap('warVoyage', _wv => async function (c) { const r = await _wv.apply(this, arguments); try { if (c && TUNE.src[c.id] && wOwner(c) === 'player') { seaDex(c.id); if (S().deals[c.id]) delete S().deals[c.id]; } } catch (e) { } return r; });
  // 자원 창고: 생고무 줄에 「정기 입하 월 N개」
  wrap('rawWin', _rw => function () {
    const r = _rw.apply(this, arguments);
    try { const n = expectMonthly(); if (n > 0) { const RAW = RK(); document.querySelectorAll('#win td > b').forEach(b => { if (b.textContent === RAW && !b.parentNode.querySelector('.rub1210')) { const s = document.createElement('small'); s.className = 'rub1210'; s.style.color = '#5a6a3a'; s.innerHTML = '<br><img src="img/ic_raw_rubber.webp" alt="" style="width:16px;height:16px;vertical-align:middle" onerror="this.remove()">' + esc(L('rb_monthly_row', { n })); b.parentNode.appendChild(s); } }); } } catch (e) { }
    return r;
  });
  // 마을 건물: 고무 농장 · 관아 「고무나무 옮겨심기」
  try {
    if (typeof BUILD === 'object' && !BUILD.rubfarm) {
      BUILD.rubfarm = { n: L('rb_farm'), d: L('rb_farm_d') };
      try { if (typeof BSPAN === 'object') BSPAN.rubfarm = 2.3; } catch (e) { }
      try { if (typeof loadImg === 'function') { loadImg('rubfarm', 'img/rubfarm.webp'); IMG.rubfarm.addEventListener('error', () => { BUILD.rubfarm.spr = 'myfarm'; }, { once: true }); } } catch (e) { }
      BUILD.rubfarm.inn = 'myfarm';
    }
    if (window.Haul1209 && Haul1209.SPEC && Array.isArray(Haul1209.SPEC.producers) && Haul1209.SPEC.producers.indexOf('rubfarm') < 0) Haul1209.SPEC.producers.push('rubfarm');
  } catch (e) { console.warn('rubber1210 build', e); }
  wrap('bActions', _ba => function (id, c) {
    const A = _ba.apply(this, arguments);
    try {
      if (isDemo() || !c || !hasG()) return A;
      const Ld = landOf(c.id);
      if (id === 'rubfarm' && Ld) return [{ l: L('rb_farm'), note: (farmOf(c.id, false) || { cells: [] }).cells.length + '/' + TUNE.cellMax, fn: () => farmWin(c.id) }, ...A];
      if (id === 'gwana' && c.owner === 'player') {
        if (Ld && known()) A.push({ l: L('rb_tp_title'), note: L('rb_why_' + Ld.why), fn: () => farmWin(c.id) });
        else if (Ld) A.push({ l: L('rb_tp_title'), note: L('rb_tp_locked'), dis: true, fn: () => { try { say(L('rb_tp_locked')); } catch (e) { } } });
        else if (known()) A.push({ l: L('rb_tp_title'), note: L('rb_why_cold'), dis: true, fn: () => { try { say(L('rb_why_cold') + ' ' + L('rb_tp_note')); } catch (e) { } } });
      }
    } catch (e) { console.warn('rubber1210 bActions', e); }
    return A;
  });
  // 외교 창: 세계 나라 통상 표 덧붙이기 (diplo1207 창 제목일 때)
  wrap('openWin', _ow => function (title) {
    const r = _ow.apply(this, arguments);
    try {
      if (!hasG() || !window.Diplo1207 || !Diplo1207.TX || !WCok()) return r;
      if (!Object.keys(Diplo1207.TX).some(k => Diplo1207.TX[k] && Diplo1207.TX[k].title === title)) return r;
      const body = document.querySelector('#win .win-body') || document.getElementById('win'); if (!body || body.querySelector('#rub1210-dip')) return r;
      const rows = TUNE.tradeNations.map(n => { const has = hasTrade(n), el = eligible(n); return `<tr><td><b>${esc(natName(n))}</b></td><td>${has ? esc(L('rb_tr_has', { y: tradeUntil(n) })) : isDemo() ? esc(L('rb_tr_demo')) : el ? `<button class="mini-btn" data-rbs="${n}"${G.p.money < TUNE.treatyCost ? ' disabled' : ''}>${esc(L('rb_tr_sign', { m: fm(TUNE.treatyCost) }))}</button>` : `<small>${esc(L('rb_tr_need'))}</small>`}</td></tr>`; }).join('');
      const box = document.createElement('div'); box.id = 'rub1210-dip'; box.innerHTML = `<h4>${esc(L('rb_tr_title'))}</h4><table class="tbl">${rows}</table>`; body.appendChild(box);
      box.querySelectorAll('[data-rbs]').forEach(b => b.addEventListener('click', () => { const m = signTrade(b.dataset.rbs); tst(m); try { Diplo1207.open(m); } catch (e) { } refreshSafe(); }));
    } catch (e) { }
    return r;
  });

  window.Rubber1210 = { TUNE, TX, L, eraMul, state: () => (hasG() ? S() : null), monthly: monthlyRub, seaDex, signTrade, hasTrade, eligible, farmWin, farmOf, canFarm, expectMonthly, blocked, supplyMul, rawKey: RK, isDemo, isKingdom, dealQty, dealUnit, version: 1 };
})();
