/* ==== wheelsta1210.js (12/11 설계4) — 바퀴 종류별 탈것 피로 (생고무 설계서 3절 · master 결정 Q5·Q6·Q7)
   - 걷기·하루 안에 닿는 길은 피로 없음. 하루 넘는 길(travelDays >= 2)을 바퀴 달린 탈것으로 갈 때만 길 끝에서 한 번 체력(p.sta)을 깎는다. 이동은 막지 않는다.
     피로 = round((뭍길 일수 − TUNE.freeDays) × TUNE.perDay × 바퀴 배율 × 탈것 배율), 0 ~ TUNE.maxTrip. 뱃길 몫은 뺀다.
   - 바퀴 배율: 설계3 WS1210.WHEEL[id].fat 을 읽고(없으면 TUNE.wheelFat). 바퀴 id = solid·spoke·iron·wrap·tire (+ 닳은 타이어 worn).
   - 어느 바퀴를 탔나: 설계3 기록 G.p.ws1210.vehicles[이름] 을 읽기만 한다 — mix {바퀴id: 대수} 가 있으면 대수 가중 평균, 없으면 wheel×count.
     기록보다 많이 가진 대수(산 탈것·옛 저장)는 시대 기본 바퀴: 자전거·오토바이·자동차·트럭·전기 탈것 = tire, 증기 수레·수레 = 1910 전 iron / 뒤 tire. 스키 = 바퀴 없음.
   - 고무 타이어는 길 TUNE.tireWearDays 일마다 가공품 「고무」 1(없으면 생고무 TUNE.tireRawSub, 그것도 없으면 무역길이 열려 있을 때 사 옴)을 쓴다.
     전쟁으로 막혔고 고무가 없으면 「닳은 고무 타이어」(worn, 쇠테만큼 흔들림). 고무가 다시 생기면 다달이 자동으로 갈아 끼운다.
   - 공방(설계3)에서 고무 타이어 탈것을 만들면 대당 「고무」 TUNE.tireRubber 개를 쓴다(WS1210.on('result') 훅, 설계3 코드는 고치지 않음).
   저장: G.p.wheel1210 = { v:1, worn:{이름:1}, wear:{이름:남은 일수} } (옛 저장엔 없으면 기본값). 설계3 키 G.p.ws1210 은 읽기만.
   기존 함수는 감싸기만: travel · cityWin · invWin · monthlyStock. 글 18개 언어(이 파일 TX). 체험판은 evnote1126.js 끝에 같은 코드. */
(function () {
  'use strict';
  if (window.__WHEELSTA1210) return; window.__WHEELSTA1210 = true;

  /* ---------- 조절 값 한 곳 [가정] ---------- */
  const TUNE = {
    on: true,             // 끄면 피로 없음(시험용)
    perDay: 2,            // 하루 넘는 길의 하루당 피로(바퀴 1.0 · 탈것 1.0 기준)
    freeDays: 1,          // 첫 며칠은 피로 없음
    minDays: 2,           // 이 일수 이상인 길만 셈(하루 넘는 길)
    maxTrip: 35,          // 한 번 이동에서 깎이는 최대 (12/11 master 결정 C6: 20→35, perDay 그대로 — 먼 길에서도 바퀴 차이가 보이게)
    vehMul: { '수레': 1.0, '증기 수레': 0.7, '자전거': 0.9, '오토바이': 0.6, '자동차': 0.4, '트럭': 0.5, '전기 자전거': 0.8, '전기차': 0.35, '전기 트럭': 0.45 },
    wheelFat: { solid: 1.15, spoke: 1.15, iron: 1.0, wrap: 0.75, tire: 0.5, worn: 1.0 },   // 설계3 WS1210.WHEEL[id].fat 이 있으면 그 값
    eraTireYear: 1910,    // 산 수레·증기 수레의 시대 기본 바퀴: 이 해 전 iron, 뒤 tire [근10]
    tireWearDays: 30,     // 타이어 탈것으로 이만큼 길을 가면 고무 1
    tireRubber: 2,        // 공방 고무 타이어 탈것 1대에 드는 가공품 「고무」
    tireRawSub: 2,        // 「고무」가 없으면 생고무 이만큼으로 대신 [가정]
    noSupplyMul: 1.6,     // 지난 석 달 생고무 입하가 없으면 사 오는 값 배율
    buyMul: 1.0           // 타이어 고무 사 오는 값 = 생고무 값 × tireRawSub × buyMul × 공급 배율
  };
  // vehicles.js VEH 순서(언어판 번들에서는 이름이 번역돼 있어 순서로 맞춘다)
  const KO_VEH = ['자전거', '증기 수레', '오토바이', '자동차', '트럭', '전기 자전거', '전기차', '전기 트럭', '스키'];
  const ERA_WHEEL_VEH = { '증기 수레': 1, '수레': 1 };   // 시대 기본 바퀴를 쓰는 탈것(나머지는 처음부터 고무 타이어)
  const NO_WHEEL = { '스키': 1 };
  const OLD_ID = { wood: 'spoke', hide: 'wrap', rubber: 'tire', wheel_wood: 'spoke', wheel_iron: 'iron', wheel_hide: 'wrap', wheel_rubber: 'tire' };   // 읽을 때만 바꿈(저장은 설계3 몫)

  /* ---------- 글 (ko|en|ja|zh-CN|zh-TW|es|pt|de|fr|ru|vi|id|tr|pl|it|uk|th|ar) ---------- */
  const LANGS = ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar'];
  const TX = {
    wh_solid: '통바퀴|Solid wheel|一枚板の車輪|整体实心轮|整體實心輪|Rueda maciza|Roda maciça|Vollrad|Roue pleine|Сплошное колесо|Bánh đặc|Roda pejal|Tam tekerlek|Koło pełne|Ruota piena|Суцільне колесо|ล้อตัน|عجلة صلبة',
    wh_spoke: '나무 살바퀴|Wooden spoked wheel|木のスポーク車輪|木制辐条轮|木製輻條輪|Rueda de radios de madera|Roda de raios de madeira|Speichenrad aus Holz|Roue à rayons en bois|Деревянное колесо со спицами|Bánh xe nan hoa gỗ|Roda jari-jari kayu|Ahşap kollu tekerlek|Drewniane koło szprychowe|Ruota a raggi di legno|Дерев’яне колесо зі спицями|ล้อซี่ไม้|عجلة خشبية بأسلاك',
    wh_iron: '나무 살바퀴+쇠테|Spoked wheel with iron tyre|木のスポーク車輪+鉄輪|木制辐条轮+铁箍|木製輻條輪+鐵箍|Rueda de radios con llanta de hierro|Roda de raios com aro de ferro|Speichenrad mit Eisenreifen|Roue à rayons avec cerclage en fer|Колесо со спицами и железным ободом|Bánh nan hoa có vành sắt|Roda jari-jari dengan pelek besi|Demir çemberli kollu tekerlek|Koło szprychowe z żelazną obręczą|Ruota a raggi con cerchione di ferro|Колесо зі спицями та залізним обідом|ล้อซี่ไม้พร้อมห่วงเหล็ก|عجلة بأسلاك مع إطار حديدي',
    wh_wrap: '가죽·명주 감은 바퀴|Leather-and-silk wrapped wheel|革と絹を巻いた車輪|包裹皮革和丝绸的车轮|包裹皮革和絲綢的車輪|Rueda envuelta en cuero y seda|Roda envolta em couro e seda|Mit Leder und Seide umwickeltes Rad|Roue enveloppée de cuir et de soie|Колесо, обмотанное кожей и шёлком|Bánh bọc da và lụa|Roda berbalut kulit dan sutra|Deri ve ipekle sarılı tekerlek|Koło owinięte skórą i jedwabiem|Ruota avvolta in cuoio e seta|Колесо, обмотане шкірою та шовком|ล้อที่พันด้วยหนังและผ้าไหม|عجلة ملفوفة بالجلد والحرير',
    wh_tire: '고무 타이어|Rubber tyre|ゴムタイヤ|橡胶轮胎|橡膠輪胎|Neumático de caucho|Pneu de borracha|Gummireifen|Pneu en caoutchouc|Резиновая шина|Lốp cao su|Ban karet|Lastik tekerlek|Opona gumowa|Pneumatico di gomma|Гумова шина|ยางล้อ|إطار مطاطي',
    wh_worn: '닳은 고무 타이어|Worn rubber tyre|すり減ったゴムタイヤ|磨损的橡胶轮胎|磨損的橡膠輪胎|Neumático de caucho gastado|Pneu de borracha gasto|Abgenutzter Gummireifen|Pneu en caoutchouc usé|Изношенная резиновая шина|Lốp cao su mòn|Ban karet aus|Aşınmış lastik tekerlek|Zużyta opona gumowa|Pneumatico di gomma consumato|Зношена гумова шина|ยางล้อสึกหรอ|إطار مطاطي متآكل',
    wh_cart: '수레|Cart|荷車|大车|大車|Carreta|Carroça|Karren|Charrette|Телега|Xe kéo|Gerobak|Araba|Wóz|Carro|Віз|เกวียน|عربة',
    wh_info: '바퀴: {w} · 피로 ×{m}|Wheels: {w} · fatigue ×{m}|車輪: {w} · 疲労 ×{m}|车轮:{w} · 疲劳 ×{m}|車輪:{w} · 疲勞 ×{m}|Ruedas: {w} · fatiga ×{m}|Rodas: {w} · fadiga ×{m}|Räder: {w} · Ermüdung ×{m}|Roues : {w} · fatigue ×{m}|Колёса: {w} · усталость ×{m}|Bánh xe: {w} · mệt mỏi ×{m}|Roda: {w} · kelelahan ×{m}|Tekerlekler: {w} · yorgunluk ×{m}|Koła: {w} · zmęczenie ×{m}|Ruote: {w} · fatica ×{m}|Колеса: {w} · втома ×{m}|ล้อ: {w} · ความเหนื่อย ×{m}|العجلات: {w} · التعب ×{m}',
    wh_go: '피로 −{n}|Fatigue −{n}|疲労 −{n}|疲劳 −{n}|疲勞 −{n}|Fatiga −{n}|Fadiga −{n}|Ermüdung −{n}|Fatigue −{n}|Усталость −{n}|Mệt mỏi −{n}|Kelelahan −{n}|Yorgunluk −{n}|Zmęczenie −{n}|Fatica −{n}|Втома −{n}|ความเหนื่อย −{n}|التعب −{n}',
    wh_tired: '먼 길에 지쳤다 · 체력 −{n}|The long road has worn you out · stamina −{n}|長旅で疲れた · 体力 −{n}|长途跋涉累坏了 · 体力 −{n}|長途跋涉累壞了 · 體力 −{n}|El largo camino te ha agotado · aguante −{n}|A longa estrada te esgotou · energia −{n}|Der lange Weg hat dich erschöpft · Ausdauer −{n}|Le long chemin t’a épuisé · endurance −{n}|Долгая дорога вас вымотала · выносливость −{n}|Đường xa làm bạn kiệt sức · thể lực −{n}|Perjalanan jauh membuatmu lelah · stamina −{n}|Uzun yol seni yordu · dayanıklılık −{n}|Daleka droga cię wyczerpała · wytrzymałość −{n}|Il lungo viaggio ti ha sfinito · resistenza −{n}|Довга дорога вас виснажила · витривалість −{n}|การเดินทางไกลทำให้เหนื่อยล้า · พละกำลัง −{n}|أنهكتك الطريق الطويلة · القدرة −{n}',
    wh_rest_hint: '주막에서 쉬면 회복된다|Rest at the inn to recover|宿屋で休むと回復する|在客栈休息即可恢复|在客棧休息即可恢復|Descansa en la posada para recuperarte|Descanse na estalagem para se recuperar|Ruhe dich im Gasthaus aus, um dich zu erholen|Repose-toi à l’auberge pour récupérer|Отдохните на постоялом дворе, чтобы восстановиться|Nghỉ ở quán trọ để hồi phục|Beristirahatlah di penginapan untuk pulih|Dinlenmek için handa kal|Odpocznij w karczmie, by wrócić do sił|Riposa alla locanda per recuperare|Відпочиньте в корчмі, щоб відновитися|พักที่โรงเตี๊ยมเพื่อฟื้นตัว|استرح في النزل لتتعافى',
    wh_rubber_left: '남은 고무 {n}|Rubber left: {n}|残りのゴム {n}|剩余橡胶 {n}|剩餘橡膠 {n}|Caucho restante: {n}|Borracha restante: {n}|Restlicher Gummi: {n}|Caoutchouc restant : {n}|Осталось каучука: {n}|Cao su còn lại: {n}|Sisa karet: {n}|Kalan kauçuk: {n}|Pozostały kauczuk: {n}|Gomma rimasta: {n}|Залишилось каучуку: {n}|ยางที่เหลือ {n}|المطاط المتبقي: {n}',
    wh_need_rubber: '고무가 없어 타이어가 닳았다. 덜컹거린다|With no rubber the tyres have worn down. The ride is bumpy|ゴムがなくタイヤがすり減った。ガタガタ揺れる|没有橡胶,轮胎磨损了。车身颠簸|沒有橡膠,輪胎磨損了。車身顛簸|Sin caucho, los neumáticos se han gastado. El viaje es incómodo|Sem borracha, os pneus se desgastaram. A viagem balança muito|Ohne Gummi sind die Reifen abgenutzt. Die Fahrt ruckelt|Sans caoutchouc, les pneus sont usés. Ça secoue|Без каучука шины износились. Трясёт|Hết cao su nên lốp bị mòn. Xe xóc lắm|Tanpa karet, ban aus. Perjalanan jadi berguncang|Kauçuk olmadığından lastikler aşındı. Yolculuk sarsıntılı|Bez kauczuku opony się zużyły. Jazda jest szarpana|Senza gomma i pneumatici si sono consumati. Il viaggio è scosso|Без каучуку шини зносилися. Трясе|ไม่มียางจึงสึกหรอ นั่งสะเทือนมาก|لا مطاط فتآكلت الإطارات. الرحلة وعرة',
    wh_refit: '고무 타이어를 새로 갈아 끼웠다|Fitted new rubber tyres|ゴムタイヤを新しく付け替えた|换上了新的橡胶轮胎|換上了新的橡膠輪胎|Se montaron neumáticos de caucho nuevos|Foram instalados pneus de borracha novos|Neue Gummireifen aufgezogen|De nouveaux pneus en caoutchouc ont été montés|Установлены новые резиновые шины|Đã thay lốp cao su mới|Ban karet baru telah dipasang|Yeni lastik tekerlekler takıldı|Założono nowe opony gumowe|Montati nuovi pneumatici di gomma|Встановлено нові гумові шини|เปลี่ยนยางล้อใหม่แล้ว|تم تركيب إطارات مطاطية جديدة',
    wh_buy: '타이어 고무를 사서 때웠다 · {m}냥|Bought rubber to patch the tyres · {m} coins|タイヤ用のゴムを買って補修した · {m}両|买了橡胶修补轮胎 · {m}两|買了橡膠修補輪胎 · {m}兩|Se compró caucho para reparar los neumáticos · {m} monedas|Comprou-se borracha para remendar os pneus · {m} moedas|Gummi gekauft, um die Reifen zu flicken · {m} Münzen|Du caoutchouc acheté pour réparer les pneus · {m} pièces|Куплен каучук для починки шин · {m} монет|Đã mua cao su để vá lốp · {m} đồng|Membeli karet untuk menambal ban · {m} koin|Lastikleri yamamak için kauçuk alındı · {m} sikke|Kupiono kauczuk do załatania opon · {m} monet|Comprata gomma per rattoppare i pneumatici · {m} monete|Куплено каучук для лагодження шин · {m} монет|ซื้อยางมาปะล้อ · {m} เหรียญ|اشتُري مطاط لترقيع الإطارات · {m} عملة',
    wh_wrap_why: '— 가죽·명주로 바퀴를 감은 조선 수레 실물은 확인되지 않았다 — 게임 가정|— No surviving Joseon cart with leather-and-silk wrapped wheels is known — a game assumption|— 革と絹を巻いた朝鮮の荷車の実物は確認されていない — ゲーム上の仮定|— 未发现用皮革和丝绸包裹车轮的朝鲜大车实物 — 游戏设定|— 未發現用皮革和絲綢包裹車輪的朝鮮大車實物 — 遊戲設定|— No se conoce ninguna carreta de Joseon con ruedas envueltas en cuero y seda; es una suposición del juego|— Não se conhece nenhuma carroça de Joseon com rodas envoltas em couro e seda; é uma suposição do jogo|— Kein erhaltener Joseon-Karren mit leder- und seidenumwickelten Rädern ist bekannt – eine Spielannahme|— Aucune charrette de Joseon aux roues enveloppées de cuir et de soie n’est connue ; c’est une hypothèse du jeu|— Не известно ни одной чосонской телеги с колёсами, обмотанными кожей и шёлком, — это допущение игры|— Chưa xác nhận có xe Joseon nào bọc bánh bằng da và lụa — giả định của trò chơi|— Tidak ada gerobak Joseon berroda berbalut kulit dan sutra yang diketahui — asumsi game|— Deri ve ipekle sarılı tekerlekli bir Joseon arabası bilinmiyor — oyun varsayımıdır|— Nie znamy żadnego wozu z Joseon z kołami owiniętymi skórą i jedwabiem — to założenie gry|— Non si conosce alcun carro di Joseon con ruote avvolte in cuoio e seta: è un’ipotesi del gioco|— Жодного чосонського воза з колесами, обмотаними шкірою та шовком, невідомо — це припущення гри|— ไม่พบเกวียนโชซอนที่พันล้อด้วยหนังและผ้าไหมจริง — เป็นข้อสมมติของเกม|— لا تُعرف عربة من جوسون بعجلات ملفوفة بالجلد والحرير — افتراض خاص باللعبة',
    wh_tire_why: '— 조선에 고무 타이어가 들어온 것은 1890년대 말 이후다|— Rubber tyres reached Joseon only after the late 1890s|— 朝鮮にゴムタイヤが入ったのは1890年代末以降|— 橡胶轮胎传入朝鲜是1890年代末以后的事|— 橡膠輪胎傳入朝鮮是1890年代末以後的事|— Los neumáticos de caucho llegaron a Joseon solo después de finales de la década de 1890|— Os pneus de borracha chegaram a Joseon só depois do final da década de 1890|— Gummireifen kamen erst nach Ende der 1890er Jahre nach Joseon|— Les pneus en caoutchouc ne sont arrivés à Joseon qu’après la fin des années 1890|— Резиновые шины попали в Чосон лишь после конца 1890-х годов|— Lốp cao su chỉ đến Joseon sau cuối thập niên 1890|— Ban karet baru masuk ke Joseon setelah akhir 1890-an|— Lastik tekerlekler Joseon’a ancak 1890’ların sonundan sonra ulaştı|— Opony gumowe dotarły do Joseon dopiero po końcu lat 90. XIX wieku|— I pneumatici di gomma arrivarono a Joseon solo dopo la fine degli anni 1890|— Гумові шини потрапили до Чосону лише після кінця 1890-х років|— ยางล้อเข้ามาในโชซอนหลังช่วงปลายทศวรรษ 1890 เท่านั้น|— لم تصل الإطارات المطاطية إلى جوسون إلا بعد أواخر تسعينيات القرن التاسع عشر',
    wh_ws_use: '공방: 고무 타이어에 고무 {n}개를 썼다|Workshop: used {n} rubber for the tyres|工房: ゴムタイヤにゴムを{n}個使った|作坊:橡胶轮胎用掉橡胶{n}个|作坊:橡膠輪胎用掉橡膠{n}個|Taller: se usaron {n} de caucho en los neumáticos|Oficina: foram usadas {n} de borracha nos pneus|Werkstatt: {n} Gummi für die Reifen verbraucht|Atelier : {n} de caoutchouc utilisés pour les pneus|Мастерская: на шины израсходовано {n} каучука|Xưởng: dùng {n} cao su cho lốp|Bengkel: memakai {n} karet untuk ban|Atölye: lastikler için {n} kauçuk kullanıldı|Warsztat: zużyto {n} kauczuku na opony|Bottega: usati {n} di gomma per i pneumatici|Майстерня: на шини витрачено {n} каучуку|โรงงาน: ใช้ยาง {n} ชิ้นกับยางล้อ|الورشة: استُخدم {n} من المطاط للإطارات',
    wh_ws_short: '공방: 고무가 모자라 타이어를 비싸게 들여왔다 · +{m}냥|Workshop: short of rubber, the tyres were imported at a premium · +{m} coins|工房: ゴムが足りずタイヤを高値で輸入した · +{m}両|作坊:橡胶不足,高价进口了轮胎 · +{m}两|作坊:橡膠不足,高價進口了輪胎 · +{m}兩|Taller: faltó caucho y los neumáticos se importaron a precio alto · +{m} monedas|Oficina: faltou borracha e os pneus foram importados a preço alto · +{m} moedas|Werkstatt: Gummi knapp, die Reifen wurden teuer importiert · +{m} Münzen|Atelier : manque de caoutchouc, pneus importés à prix fort · +{m} pièces|Мастерская: каучука не хватило, шины ввезли втридорога · +{m} монет|Xưởng: thiếu cao su nên nhập lốp giá cao · +{m} đồng|Bengkel: karet kurang, ban diimpor dengan harga mahal · +{m} koin|Atölye: kauçuk yetmedi, lastikler pahalıya ithal edildi · +{m} sikke|Warsztat: zabrakło kauczuku, opony sprowadzono drogo · +{m} monet|Bottega: gomma insufficiente, pneumatici importati a caro prezzo · +{m} monete|Майстерня: каучуку не вистачило, шини завезли дорого · +{m} монет|โรงงาน: ยางไม่พอ จึงนำเข้ายางล้อราคาสูง · +{m} เหรียญ|الورشة: نقص المطاط فاستُوردت الإطارات بسعر مرتفع · +{m} عملة'
  };
  const lang0 = () => { try { return typeof TJ_LANG1210 === 'object' ? TJ_LANG1210.cur() : (typeof LANG === 'string' && LANG ? LANG : 'ko'); } catch (e) { return 'ko'; } };
  const IDX = () => { const i = LANGS.indexOf(lang0()); return i < 0 ? 1 : i; };
  // 한국어 조사: 자리 값 뒤의 와/과·을/를·이/가·은/는·(으)로 를 받침에 맞춘다
  const JS = { '와': ['과', '와'], '과': ['과', '와'], '을': ['을', '를'], '를': ['을', '를'], '이': ['이', '가'], '가': ['이', '가'], '은': ['은', '는'], '는': ['은', '는'], '(으)로': ['으로', '로'] };
  function josa(v, j) { const c = String(v).trim().slice(-1).charCodeAt(0); if (!(c >= 0xAC00 && c <= 0xD7A3)) return j === '(으)로' ? '(으)로' : j; const f = (c - 0xAC00) % 28; if (j === '(으)로') return f === 0 || f === 8 ? '로' : '으로'; return JS[j][f ? 0 : 1]; }
  function L(k, o) { const row = TX[k]; if (!row) return k; const a = row.split('|'); const i = IDX(); let s = a[i] || a[1] || a[0]; if (o) for (const x in o) { if (i === 0) s = s.replace(new RegExp('\\{' + x + '\\}(\\(으\\)로|와|과|을|를|이|가|은|는)', 'g'), (m, j) => o[x] + josa(o[x], j)); s = s.split('{' + x + '}').join(o[x]); } return s; }

  /* ---------- 도우미 ---------- */
  const hasG = () => { try { return typeof G !== 'undefined' && !!G && !!G.p; } catch (e) { return false; } };
  const news = s => { try { G.news.push(s); } catch (e) { } };
  const tst = s => { try { if (typeof toast === 'function') toast(s, 5200); } catch (e) { } };
  const r2 = v => Math.round(v * 100) / 100;
  function W() { const p = G.p; let o = p.wheel1210; if (!o || typeof o !== 'object') o = p.wheel1210 = {}; o.v = 1; if (!o.worn || typeof o.worn !== 'object') o.worn = {}; if (!o.wear || typeof o.wear !== 'object') o.wear = {}; return o; }
  const vehKeys = () => { try { return typeof VEH === 'object' ? Object.keys(VEH) : []; } catch (e) { return []; } };
  function koName(n) { const i = vehKeys().indexOf(n); return i >= 0 && KO_VEH[i] ? KO_VEH[i] : n; }
  function cartName() { try { if (typeof TECH === 'object' && TECH.cart && TECH.cart.prod && TECH.cart.prod.n) return TECH.cart.prod.n; } catch (e) { } return '수레'; }
  const normId = k => OLD_ID[k] || k;
  function fatOf(id) {
    if (id === 'worn') return TUNE.wheelFat.worn;
    try { const T = window.WS1210 && WS1210.WHEEL; if (T && T[id] && typeof T[id].fat === 'number') return T[id].fat; } catch (e) { }
    return TUNE.wheelFat[id] != null ? TUNE.wheelFat[id] : 1;
  }
  const eraWheel = () => (G.y >= TUNE.eraTireYear ? 'tire' : 'iron');
  function wsVeh(name) { try { const v = G.p.ws1210 && G.p.ws1210.vehicles; if (!v) return null; return v[name] || (name === cartName() ? v['수레'] : null) || null; } catch (e) { return null; } }
  // 이 탈것(이름)의 바퀴 섞임: { mix:{id:대수}, fat, main, tire(타이어 대수) }
  function wheelMix(name, owned, defId) {
    const rec = wsVeh(name), mix = {};
    if (rec) {
      const m = rec.mix;
      if (Array.isArray(m)) m.forEach(x => { if (!x) return; const k = normId(x.id || x.wheel || ''), n = +(x.count != null ? x.count : x.n) || 0; if (k && n > 0) mix[k] = (mix[k] || 0) + n; });
      else if (m && typeof m === 'object') for (const k in m) { const n = +m[k] || 0; if (n > 0) mix[normId(k)] = (mix[normId(k)] || 0) + n; }
      else if (rec.wheel) mix[normId(rec.wheel)] = Math.max(1, +rec.count || owned || 1);
    }
    let made = Object.values(mix).reduce((a, b) => a + b, 0);
    if (owned > 0 && made > owned) { for (const k in mix) mix[k] = mix[k] * owned / made; made = owned; }
    const rest = Math.max(0, owned - made); if (rest > 0 || made === 0) mix[defId] = (mix[defId] || 0) + (rest || 1);
    if (W().worn[name] && mix.tire) { mix.worn = (mix.worn || 0) + mix.tire; delete mix.tire; }
    let sum = 0, f = 0, main = defId, best = -1;
    for (const k in mix) { sum += mix[k]; f += mix[k] * fatOf(k); if (mix[k] > best) { best = mix[k]; main = k; } }
    return { mix, fat: sum ? f / sum : fatOf(defId), main, tire: (mix.tire || 0) + (mix.worn || 0) };
  }
  // 지금 타는 탈것: bestVeh(가장 빠른 것) 그대로. 없으면 수레(p.carts). 바퀴 없으면 null
  function ride() {
    if (!hasG()) return null; const p = G.p;
    const b = typeof bestVeh === 'function' ? bestVeh() : null;
    if (b) { const ko = koName(b); if (NO_WHEEL[ko]) return null; const def = ERA_WHEEL_VEH[ko] ? eraWheel() : 'tire'; const w = wheelMix(b, (p.prods && p.prods[b]) || 0, def); return Object.assign({ name: b, ko, vm: TUNE.vehMul[ko] != null ? TUNE.vehMul[ko] : 1 }, w); }
    if ((p.carts || 0) > 0) { const n = cartName(); const w = wheelMix(n, p.carts, eraWheel()); return Object.assign({ name: n, ko: '수레', vm: TUNE.vehMul['수레'] }, w); }
    return null;
  }
  // 길 계획: {days, land, fat, ride}
  function plan(from, to) {
    if (!hasG() || typeof findPath !== 'function') return null;
    const r = findPath(from, to); if (!r) return null;
    const days = typeof travelDays === 'function' ? travelDays(r.days) : r.days;
    let land = 0, all = 0;
    try { for (let i = 0; i < r.path.length - 1; i++) { const e = adj(r.path[i]).find(([v]) => v === r.path[i + 1]); if (!e) continue; const d = typeof edgeDays === 'function' ? edgeDays(e[1]) : 1; all += d; if (!e[1].sea) land += d; } } catch (e) { all = land = 1; }
    const eff = days * (all > 0 ? land / all : 1), rd = ride();
    let fat = 0;
    if (TUNE.on && rd && days >= TUNE.minDays && eff > 0) fat = Math.max(0, Math.min(TUNE.maxTrip, Math.round((eff - TUNE.freeDays) * TUNE.perDay * rd.fat * rd.vm)));
    return { days, eff, fat, ride: rd };
  }

  /* ---------- 고무 쓰기 (타이어) ---------- */
  function rubKeys() {
    let raw = '생고무', proc = '고무';
    try { if (typeof RAW_FIELD === 'object' && RAW_FIELD.phys && RAW_FIELD.phys[1]) raw = RAW_FIELD.phys[1]; } catch (e) { }
    try { if (typeof RAW_NAME === 'object') for (const k in RAW_NAME) if (RAW_NAME[k] && RAW_NAME[k][0] === raw) { proc = k; break; } } catch (e) { }
    return { raw, proc };
  }
  function procHave() { const p = G.p, K = rubKeys(); return ((p.prods && p.prods[K.proc]) || 0) + ((p.goods && p.goods[K.proc]) || 0); }
  function procTake(n) { const p = G.p, K = rubKeys(); let left = n; for (const box of [p.prods, p.goods]) { if (!box || left <= 0) continue; const a = Math.min(left, box[K.proc] || 0); if (a > 0) { box[K.proc] -= a; if (!box[K.proc]) delete box[K.proc]; left -= a; } } return n - left; }
  function blocked() {   // 공방 o.sit.blocked 와 같은 판정: 전쟁(침략·외국 전쟁·반란) 중이면 먼 무역길이 막힘
    try { if (window.Rubber1210 && Rubber1210.blocked) return Rubber1210.blocked(); } catch (e) { }
    try { const st = G.y * 12 + G.m; if (typeof INVASIONS !== 'undefined') for (const iv of INVASIONS) { const e0 = iv.end[0] * 12 + iv.end[1]; if (G.inv && G.inv[iv.id] && !G.inv[iv.id].done && st < e0) return true; } if (G.wars) for (const k in G.wars) if (G.wars[k] && k !== 'joseon') return true; if (G.rebel) return true; } catch (e) { }
    return false;
  }
  const supplyMul = () => { try { if (window.Rubber1210 && Rubber1210.supplyMul) return Rubber1210.supplyMul(); } catch (e) { } return TUNE.noSupplyMul; };
  function rawPrice() { try { return RAWM[rubKeys().raw].p; } catch (e) { return 90; } }
  // 고무 1 몫: 가공품 → 생고무 → (막히지 않았으면) 사 옴. 돌려줌: 'proc'|'raw'|'buy'|''
  function useRubber() {
    const p = G.p, K = rubKeys();
    if (procHave() >= 1) { procTake(1); return 'proc'; }
    try { if (typeof matHave === 'function' && matHave(K.raw) >= TUNE.tireRawSub) { matTake(K.raw, TUNE.tireRawSub); return 'raw'; } } catch (e) { }
    if (!blocked()) { const m = Math.round(rawPrice() * TUNE.tireRawSub * TUNE.buyMul * supplyMul()); if (p.money >= m) { p.money -= m; useRubber.last = m; return 'buy'; } }
    return '';
  }
  function refitWorn() {   // 닳은 타이어: 고무가 생기면 갈아 끼움
    const st = W(); const out = [];
    for (const n of Object.keys(st.worn)) { if (!st.worn[n]) { delete st.worn[n]; continue; } const k = useRubber(); if (!k) break; delete st.worn[n]; st.wear[n] = TUNE.tireWearDays; out.push(n + ': ' + L('wh_refit') + (k === 'buy' ? ' · ' + L('wh_buy', { m: useRubber.last }) : '')); }
    return out;
  }
  function wear(rd, eff) {
    if (!rd || !(rd.tire > 0) || !(eff > 0)) return [];
    const st = W(), n = rd.name, out = [];
    if (st.worn[n]) { const k = useRubber(); if (k) { delete st.worn[n]; st.wear[n] = TUNE.tireWearDays; out.push(L('wh_refit')); } else return out; }
    let left = typeof st.wear[n] === 'number' ? st.wear[n] : TUNE.tireWearDays; left -= eff;
    let guard = 0;
    while (left <= 0 && guard++ < 20) { const k = useRubber(); if (k) { left += TUNE.tireWearDays; if (k === 'buy') out.push(L('wh_buy', { m: useRubber.last })); } else { st.worn[n] = 1; left = TUNE.tireWearDays; out.push(L('wh_need_rubber')); break; } }
    st.wear[n] = left; return out;
  }
  // 도착 뒤 한 번: 체력 깎기 + 타이어 닳기
  function apply(pl, to) {
    if (!pl || !hasG()) return 0; const p = G.p; const lines = [];
    if (pl.fat > 0) { p.sta = Math.max(0, (p.sta || 0) - pl.fat); let s = L('wh_tired', { n: pl.fat }); try { const c = G.cities[to]; if (c && c.bld && c.bld.includes('tavern')) s += ' · ' + L('wh_rest_hint'); } catch (e) { } lines.push(s); }
    lines.push(...wear(pl.ride, pl.eff));
    if (lines.length) { const s = lines.join(' · '); tst(s); news(s); }
    return pl.fat;
  }
  const wheelLabel = id => L('wh_' + (TX['wh_' + id] ? id : 'iron'));

  /* ---------- 끼우기 ---------- */
  // 이동: 길 끝에서 피로
  if (typeof travel === 'function' && !travel.__wsta1210) {
    const _tr = travel;
    const f = async function (to) {
      let pl = null, from = null;
      try { if (hasG()) { from = G.p.city; pl = plan(from, to); } } catch (e) { pl = null; }
      const r = await _tr.apply(this, arguments);
      try { if (pl && hasG() && G.p.city === to && from !== to) { apply(pl, to); if (typeof refresh === 'function') refresh(); } } catch (e) { console.warn('wheelsta1210', e); }
      return r;
    };
    f.__wsta1210 = 1; travel = f; try { window.travel = f; } catch (e) { }
  }
  // 고을 창 이동 단추: 「5일 · 자동차 · 피로 −3」
  if (typeof cityWin === 'function' && !cityWin.__wsta1210) {
    const _cw = cityWin;
    const f = function (ct) {
      const r = _cw.apply(this, arguments);
      try { const em = document.querySelector('#cw-go em'); if (em && ct && hasG() && ct.id !== G.p.city) { const pl = plan(G.p.city, ct.id); if (pl && pl.fat > 0 && !em.dataset.wsta) { em.dataset.wsta = 1; em.textContent += ' · ' + L('wh_go', { n: pl.fat }); } } } catch (e) { }
      return r;
    };
    f.__wsta1210 = 1; cityWin = f; try { window.cityWin = f; } catch (e) { }
  }
  // 소지품: 탈것 줄에 바퀴·피로 배율
  if (typeof invWin === 'function' && !invWin.__wsta1210) {
    const _iw = invWin;
    const f = function () {
      const r = _iw.apply(this, arguments);
      try {
        const rd = ride(); const body = document.querySelector('#win .win-body');
        if (rd && body) {
          const d = document.createElement('p'); d.className = 'note'; d.id = 'wsta1210-info';
          const tot = r2(rd.fat * rd.vm);
          const ic = ['iron', 'wrap', 'tire'].includes(rd.main) ? `<img src="img/ic_wheel_${rd.main}.webp" alt="" style="width:20px;height:20px;vertical-align:middle;margin-right:3px" onerror="this.remove()">` : '';
          let why = rd.main === 'wrap' ? ' <small>' + L('wh_wrap_why') + '</small>' : (rd.main === 'tire' && G.y < 1900) ? ' <small>' + L('wh_tire_why') + '</small>' : '';
          d.innerHTML = `${ic}<b>${rd.ko === '수레' && !(typeof bestVeh === 'function' && bestVeh()) ? L('wh_cart') + ' · ' : ''}</b>${L('wh_info', { w: wheelLabel(rd.main), m: tot })} = ${r2(rd.fat)}×${rd.vm}${rd.tire ? ' · ' + L('wh_rubber_left', { n: procHave() }) : ''}${why}`;
          const old = body.querySelector('#wsta1210-info'); if (old) old.remove();
          const first = body.firstChild; if (first && first.nextSibling) body.insertBefore(d, first.nextSibling); else body.appendChild(d);
        }
      } catch (e) { }
      return r;
    };
    f.__wsta1210 = 1; invWin = f; try { window.invWin = f; } catch (e) { }
  }
  // 다달이: 닳은 타이어 갈아 끼우기
  if (typeof monthlyStock === 'function' && !monthlyStock.__wsta1210) {
    const _ms = monthlyStock;
    const f = function () { const r = _ms.apply(this, arguments); try { if (hasG() && G.p.wheel1210 && Object.keys(G.p.wheel1210.worn || {}).length) { const o = refitWorn(); if (o.length) news(o.join(' · ')); } } catch (e) { console.warn('wheelsta1210', e); } return r; };
    f.__wsta1210 = 1; monthlyStock = f; try { window.monthlyStock = f; } catch (e) { }
  }
  // 공방(설계3) 고무 타이어 탈것: 대당 「고무」 TUNE.tireRubber 개
  function onWsResult(out) {
    try {
      if (!out || out.wheel !== 'tire' || !(out.made > 0) || !hasG()) return;
      const need = TUNE.tireRubber * out.made; const got = procTake(Math.min(need, procHave()));
      if (got > 0) news(L('wh_ws_use', { n: got }));
      const short = need - got;
      if (short > 0) { const sm = supplyMul(); if (sm > 1) { const m = Math.round(short * rawPrice() * (sm - 1)); G.p.money = Math.max(0, G.p.money - m); news(L('wh_ws_short', { m })); } }
    } catch (e) { console.warn('wheelsta1210 ws', e); }
  }
  (function hookWs() { let n = 0; const tryIt = () => { try { if (window.WS1210 && typeof WS1210.on === 'function') { if (!WS1210.__wsta1210) { WS1210.__wsta1210 = 1; WS1210.on('result', onWsResult); } return true; } } catch (e) { } return false; }; if (!tryIt()) { const iv = setInterval(() => { if (tryIt() || ++n > 120) clearInterval(iv); }, 500); } })();

  window.WheelSta1210 = { TUNE, TX, L, plan, ride, wheelMix, fatOf, apply, wear, refitWorn, useRubber, state: () => (hasG() ? W() : null), koName, rubKeys, blocked, version: 1 };
})();
