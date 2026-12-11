/* ==== race1208.js (12/08 설계9): 탈것 경주 — 도시 간 레이스(안 B, 위에서 보는 길 레이스) · 안드로이드판 전용(체험판 제외: 12/15 뒤 사용자 확인) ====
   설계: 감시_인계\탈것경주_설계_1208.md. 코스는 따로 만든 경기장이 아니라 **게임의 실제 고을 두 곳 사이 지형**(고을 lon/lat · elevAt 고도 · isLand · 고을 road 길 상태)에서 뽑는다(같은 두 고을+연도는 같은 코스).
   - 참가 조건: 탈것 발명품(자전거·증기 수레·오토바이·자동차·트럭·전기 자전거·전기차)을 1대 이상 가짐 — 연도 제한 없음. 시장 건물 행동 「🏁 도시 간 레이스」(고을마다 90일에 한 번).
   - 개최: 탈것 테크를 익힐 때(finishTech) 내가 영주(내 고을 보유)면 「대회를 연다」 선택지.
   - 조작: ←→(A·D) 차선 · Space = 방해(게이지 가득일 때)/막기(진흙 경고 중) · 휴대폰은 화면 좌우 탭·끌기, 아래 「방해」 단추. 설명 단추(글씨 최소).
   - 방해: 깨끗이 달리면 게이지가 차고, 가득 차면 앞선 상대에게 진흙 튀기기. 상대도 가끔 내게 던지며 1초 전 경고 → Space 로 막음. 막기 여유는 무력으로 늘어남.
   - 보정(최대 35%): 지력=앞 장애물 예고 거리↑, 제조=구덩이 감속↓, 무력=막기 여유↑, 승마술 테크(있으면)=균형(좌우 흔들림↓). 부품: 타이어(속도 +3%/개, 최대 +15%)·체인(+2%/개, 최대 +10%)·브레이크(감속 −8%/개, 최대 −40%).
   - 상금: PRIZE 표(냥) 1위 기준, 2위 60%·3위 30%, 참가비 25%. 입상(1~2위) 때 부품 1개.
   소리 없음. window.Race1208 = { play, host, course, courseFromPts, designCourse, PRIZE }. 모든 숫자는 상수. */
(function () {
  'use strict';
  if (window.Race1208) return;
  if (window.DEMO && window.DEMO.years <= 2) return;   // 체험판 제외
  const W = 640, H = 360, LANES = 3, TRACK = 1000, NOMINAL_SEC = 38, COOLDOWN_DAYS = 90, RIVALS = 3;
  const PRIZE = { '자전거': 100000, '전기 자전거': 150000, '증기 수레': 150000, '트럭': 200000, '오토바이': 250000, '자동차': 400000, '전기차': 500000 };   // 1위 상금(냥) — 12/08 사용자 확정: 환산 없이 「냥」을 현대 원처럼 씀, 기준 10만 냥(자전거)
  const PRIZE_SHARE = [1, 0.6, 0.3, 0], FEE_RATE = 0.25, EMOJI = { '자전거': '🚲', '전기 자전거': '🚲', '증기 수레': '🚂', '트럭': '🚚', '오토바이': '🏍️', '자동차': '🚗', '전기차': '🚙' };
  const LANGS = (window.TJ_LANG_ORDER1210||['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar']);
  const LG = () => ((window.LANG || document.documentElement.lang || 'ko') + '').replace('_', '-');
  const idx = () => { const l = LG(); const i = LANGS.indexOf(l); return i >= 0 ? i : Math.max(0, LANGS.indexOf(l.split('-')[0])); };
  const T = {
    // ---- 12/09 대회 연결 글(언어별 하나만) ----
    cancel: ['그만둔다', 'Cancel', 'やめる', '取消', '取消', 'Cancelar', 'Cancelar', 'Abbrechen', 'Annuler', 'Отмена', 'Hủy', 'Batal', 'İptal', 'Anuluj', 'Annulla', 'Скасувати', 'ยกเลิก', 'إلغاء'],
    division: ['부문', 'Division', '部門', '组别', '組別', 'División', 'Categoria', 'Klasse', 'Catégorie', 'Класс', 'Hạng mục', 'Kategori', 'Kategori', 'Kategoria', 'Categoria', 'Клас', 'ประเภท', 'الفئة'],
    first: ['1위 {m}냥', '1st {m} nyang', '1位 {m}両', '第一名 {m}两', '第一名 {m}兩', '1.º {m} nyang', '1º {m} nyang', 'Platz 1: {m} Nyang', '1er : {m} nyang', '1-е: {m} нян', 'Hạng 1: {m} nyang', 'Juara 1: {m} nyang', '1.: {m} nyang', '1.: {m} nyang', '1º: {m} nyang', '1-е: {m} нян', 'อันดับ 1: {m} นยาง', 'الأول: {m} نيانغ'],
    fee: ['참가비 {m}냥', 'Entry fee {m} nyang', '参加費{m}両', '报名费{m}两', '報名費{m}兩', 'Inscripción {m} nyang', 'Inscrição {m} nyang', 'Startgeld {m} Nyang', 'Inscription {m} nyang', 'Взнос {m} нян', 'Phí tham gia {m} nyang', 'Biaya {m} nyang', 'Katılım {m} nyang', 'Wpisowe {m} nyang', 'Iscrizione {m} nyang', 'Внесок {m} нян', 'ค่าสมัคร {m} นยาง', 'رسوم {m} نيانغ'],
    host: ['대회를 연다', 'Host the race', '大会を開く', '举办大赛', '舉辦大賽', 'Organizar la carrera', 'Sediar a corrida', 'Rennen ausrichten', 'Organiser la course', 'Провести гонку', 'Tổ chức cuộc đua', 'Selenggarakan balapan', 'Yarışı düzenle', 'Zorganizuj wyścig', 'Organizza la corsa', 'Провести перегони', 'จัดการแข่ง', 'تنظيم السباق'],
    hostQ: ['「{v}」 — 대회를 열까?', '"{v}" — Host a race?', '「{v}」— 大会を開く?', '「{v}」— 举办大赛?', '「{v}」— 舉辦大賽?', '«{v}» — ¿Organizar una carrera?', '«{v}» — Sediar uma corrida?', '„{v}“ — Rennen ausrichten?', '« {v} » — Organiser une course ?', '«{v}» — Провести гонку?', '"{v}" — Tổ chức cuộc đua?', '"{v}" — Selenggarakan balapan?', '"{v}" — Yarış düzenlensin mi?', '„{v}” — Zorganizować wyścig?', '«{v}» — Organizzare una corsa?', '«{v}» — Провести перегони?', '"{v}" — จัดการแข่งไหม?', '"{v}" — هل تنظّم سباقاً؟'],
    later: ['나중에', 'Later', '後で', '以后', '以後', 'Luego', 'Depois', 'Später', 'Plus tard', 'Позже', 'Để sau', 'Nanti', 'Sonra', 'Później', 'Più tardi', 'Пізніше', 'ไว้ทีหลัง', 'لاحقاً'],
    onlyLord: ['영주가 된 뒤에만 대회를 열 수 있다.', 'Only a lord can host a race.', '領主になってからのみ大会を開ける。', '成为领主后才能举办大赛。', '成為領主後才能舉辦大賽。', 'Solo un señor puede organizar una carrera.', 'Só um senhor pode sediar uma corrida.', 'Nur ein Lehnsherr kann ein Rennen ausrichten.', 'Seul un seigneur peut organiser une course.', 'Только правитель может провести гонку.', 'Chỉ lãnh chúa mới tổ chức được cuộc đua.', 'Hanya penguasa yang dapat menyelenggarakan balapan.', 'Yalnızca bir lord yarış düzenleyebilir.', 'Tylko władca może zorganizować wyścig.', 'Solo un signore può organizzare una corsa.', 'Лише володар може провести перегони.', 'เฉพาะเจ้าเมืองเท่านั้นที่จัดการแข่งได้', 'لا يستطيع تنظيم السباق إلا اللورد.'],
    recent: ['이 고을 대회는 얼마 전에 열렸다.', 'A race was held here recently.', 'この町では最近大会が開かれた。', '此城最近刚办过大赛。', '此城最近剛辦過大賽。', 'Hace poco hubo una carrera aquí.', 'Houve uma corrida aqui há pouco.', 'Hier fand kürzlich ein Rennen statt.', 'Une course a eu lieu ici récemment.', 'Здесь недавно проходила гонка.', 'Thị trấn này vừa tổ chức cuộc đua.', 'Balapan baru saja digelar di sini.', 'Burada yakın zamanda yarış yapıldı.', 'Niedawno odbył się tu wyścig.', 'Qui si è tenuta da poco una corsa.', 'Тут нещодавно відбулися перегони.', 'เพิ่งมีการแข่งที่นี่ไม่นานมานี้', 'أُقيم سباق هنا مؤخراً.'],
    noFee: ['참가비가 모자란다.', 'Not enough for the entry fee.', '参加費が足りない。', '报名费不足。', '報名費不足。', 'No alcanza para la inscripción.', 'Não há dinheiro para a inscrição.', 'Das Startgeld reicht nicht.', 'Pas assez pour l’inscription.', 'Недостаточно денег на взнос.', 'Không đủ tiền phí tham gia.', 'Uang tidak cukup untuk biaya.', 'Katılım ücreti için yetersiz.', 'Brak na wpisowe.', 'Non basta per l’iscrizione.', 'Не вистачає на внесок.', 'เงินไม่พอค่าสมัคร', 'لا يكفي المال لرسوم المشاركة.'],
    unit: ['냥', 'nyang', '両', '两', '兩', 'nyang', 'nyang', 'Nyang', 'nyang', 'нян', 'nyang', 'nyang', 'nyang', 'nyang', 'nyang', 'нян', 'นยาง', 'نيانغ'],
    fame: ['명성', 'Fame', '名声', '声望', '聲望', 'Fama', 'Fama', 'Ruf', 'Renommée', 'Слава', 'Danh tiếng', 'Pamor', 'Şöhret', 'Sława', 'Fama', 'Слава', 'ชื่อเสียง', 'السمعة'],
    tire: ['타이어', 'Tire', 'タイヤ', '轮胎', '輪胎', 'Neumático', 'Pneu', 'Reifen', 'Pneu', 'Шина', 'Lốp', 'Ban', 'Lastik', 'Opona', 'Pneumatico', 'Шина', 'ยาง', 'إطار'],
    chain: ['체인', 'Chain', 'チェーン', '链条', '鏈條', 'Cadena', 'Corrente', 'Kette', 'Chaîne', 'Цепь', 'Xích', 'Rantai', 'Zincir', 'Łańcuch', 'Catena', 'Ланцюг', 'โซ่', 'سلسلة'],
    brake: ['브레이크', 'Brake', 'ブレーキ', '刹车', '煞車', 'Freno', 'Freio', 'Bremse', 'Frein', 'Тормоз', 'Phanh', 'Rem', 'Fren', 'Hamulec', 'Freno', 'Гальмо', 'เบรก', 'فرامل'],
    hostCost: ['개최 비용', 'Host cost', '開催費用', '办赛费用', '辦賽費用', 'Coste de organización', 'Custo de organização', 'Ausrichtungskosten', 'Coût d’organisation', 'Расходы на проведение', 'Chi phí tổ chức', 'Biaya penyelenggaraan', 'Düzenleme gideri', 'Koszt organizacji', 'Costo di organizzazione', 'Витрати на проведення', 'ค่าจัดงาน', 'تكلفة التنظيم'],
    btn: ['🏁 도시 간 레이스', '🏁 Inter-town race', '🏁 町対抗レース', '🏁 城际赛', '🏁 城際賽', '🏁 Carrera entre pueblos', '🏁 Corrida entre cidades', '🏁 Städterennen', '🏁 Course inter-villes', '🏁 Гонка между городами', '🏁 Đua giữa các thị trấn', '🏁 Balap antarkota', '🏁 Şehirler arası yarış', '🏁 Wyścig między miastami', '🏁 Corsa tra città', '🏁 Перегони між містами', '🏁 แข่งระหว่างเมือง', '🏁 سباق بين المدن'],
    title: ['도시 간 레이스', 'Inter-town race', '町対抗レース', '城际赛', '城際賽', 'Carrera entre pueblos', 'Corrida entre cidades', 'Städterennen', 'Course inter-villes', 'Гонка между городами', 'Đua giữa các thị trấn', 'Balap antarkota', 'Şehirler arası yarış', 'Wyścig między miastami', 'Corsa tra città', 'Перегони між містами', 'แข่งระหว่างเมือง', 'سباق بين المدن'],
    jam: ['방해 (Space)', 'Splash! (Space)', '泥はね (Space)', '溅泥 (Space)', '濺泥 (Space)', '¡Salpicar! (Space)', 'Espirrar! (Space)', 'Spritzen! (Space)', 'Éclabousser ! (Space)', 'Грязь! (Space)', 'Văng bùn! (Space)', 'Cipratkan! (Space)', 'Çamur! (Space)', 'Chlapnij! (Space)', 'Schizza! (Space)', 'Бризнути! (Space)', 'สาดโคลน! (Space)', 'ارشّ الطين! (Space)'],
    warn: ['진흙이 날아온다! 막아라 (B)', 'Mud incoming! Block (B)', '泥が飛んでくる! 防げ (B)', '泥巴飞来! 快挡 (B)', '泥巴飛來! 快擋 (B)', '¡Viene barro! Bloquea (B)', 'Vem lama! Bloqueie (B)', 'Schlamm kommt! Abwehren (B)', 'De la boue ! Pare (B)', 'Летит грязь! Блок (B)', 'Bùn bay tới! Chặn (B)', 'Lumpur datang! Tangkis (B)', 'Çamur geliyor! Engelle (B)', 'Leci błoto! Zablokuj (B)', 'Arriva fango! Para (B)', 'Летить бруд! Блок (B)', 'โคลนมา! กัน (B)', 'طين قادم! صدّ (B)'],
    blocked: ['막았다!', 'Blocked!', '防いだ!', '挡住了!', '擋住了!', '¡Bloqueado!', 'Bloqueado!', 'Abgewehrt!', 'Paré !', 'Отбито!', 'Đã chặn!', 'Tertangkis!', 'Engellendi!', 'Zablokowane!', 'Parato!', 'Відбито!', 'กันได้!', 'تم الصد!'],
    hit: ['진흙을 뒤집어썼다', 'Splattered!', '泥をかぶった', '被泥溅到', '被泥濺到', '¡Salpicado!', 'Espirrado!', 'Bespritzt!', 'Éclaboussé !', 'Забрызгало!', 'Bị văng bùn', 'Terciprat!', 'Çamur sıçradı!', 'Obryzgany!', 'Schizzato!', 'Забризкало!', 'โดนโคลน', 'تلطخت بالطين'],
    hint: ['←→ 차선 · Space 방해 · B 막기 · 휴대폰은 좌우 탭', '←→ lanes · Space jam · B block · tap left/right on phones', '←→ 車線 · Space 妨害/防御', '←→ 车道 · Space 干扰/格挡', '←→ 車道 · Space 干擾/格擋', '←→ carriles · Space', '←→ faixas · Space', '←→ Spur · Space', '←→ voies · Space', '←→ полосы · Space', '←→ làn · Space', '←→ jalur · Space', '←→ şerit · Space', '←→ pasy · Space', '←→ corsie · Space', '←→ смуги · Space', '←→ เลน · Space', '←→ المسارات · Space'],
    explain: ['실제 고을 사이 길을 달린다. 바위·구덩이·진흙을 피하고(좌우 이동), 깨끗이 달려 게이지를 채우면 Space 로 앞선 상대에게 진흙을 튀긴다. 상대가 던질 땐 경고가 뜨니 B 키(또는 「막기」 단추)로 막는다. 내리막·길 상태·날씨(계절)가 속도에 영향을 준다. 1위·2위는 부품을 얻는다.', 'Race along the real road between two towns. Dodge rocks, holes and mud (move left/right); run clean to fill the gauge, then Space splashes the rival ahead. When a rival throws, a warning shows—block with B (or the Block button). Downhills, road quality and season change your speed. Top two win a part.', '実在の町の間の道を走る。岩・穴・泥をよけ(左右移動)、きれいに走ってゲージをためSpaceで前の相手に泥を飛ばす。相手が投げる時は警告が出るのでSpaceで防ぐ。下り坂・道の状態・季節が速度に影響する。1・2位は部品を得る。', '沿两座真实城镇间的道路竞速。躲开岩石、坑洼和泥(左右移动),干净驾驶可蓄满计量条,按Space向前方对手溅泥。对手出手时会预警,用Space格挡。下坡、路况与季节影响速度。前两名可得零件。', '沿兩座真實城鎮間的道路競速。躲開岩石、坑洞和泥(左右移動),乾淨駕駛可蓄滿計量條,按Space向前方對手濺泥。對手出手時會預警,用Space格擋。下坡、路況與季節影響速度。前兩名可得零件。', 'Corre por el camino real entre dos pueblos. Esquiva rocas, baches y barro (izq./der.); si corres limpio llenas el medidor y Space salpica al rival de delante. Cuando te lanzan, hay aviso: bloquea con Space. Bajadas, estado del camino y estación cambian la velocidad. Los dos primeros ganan una pieza.', 'Corra pela estrada real entre duas cidades. Desvie de pedras, buracos e lama (esq./dir.); correndo limpo você enche o medidor e Space espirra lama no rival à frente. Quando lançam em você há aviso: bloqueie com Space. Descidas, estado da estrada e estação mudam a velocidade. Os dois primeiros ganham uma peça.', 'Fahre auf der echten Straße zwischen zwei Städten. Weiche Steinen, Löchern und Schlamm aus (links/rechts); saubere Fahrt füllt die Leiste, dann spritzt Space den Vordermann an. Wirft ein Gegner, erscheint eine Warnung — mit Space abwehren. Gefälle, Straßenzustand und Jahreszeit beeinflussen das Tempo. Die ersten zwei erhalten ein Teil.', 'Roule sur la vraie route entre deux villes. Évite pierres, trous et boue (gauche/droite) ; une conduite propre remplit la jauge, puis Space éclabousse le rival devant. Quand on te vise, un avertissement s’affiche : pare avec Space. Descentes, état de la route et saison changent la vitesse. Les deux premiers gagnent une pièce.', 'Гонись по настоящей дороге между двумя городами. Объезжай камни, ямы и грязь (влево/вправо); чистая езда заполняет шкалу, затем Space забрызгивает соперника впереди. Когда бросают в тебя — предупреждение, блок на Space. Спуски, состояние дороги и сезон влияют на скорость. Первые двое получают деталь.', 'Đua trên con đường thật giữa hai thị trấn. Tránh đá, ổ gà và bùn (trái/phải); chạy sạch sẽ đầy thanh, rồi Space văng bùn vào đối thủ phía trước. Khi bị ném sẽ có cảnh báo, chặn bằng Space. Dốc xuống, chất lượng đường và mùa ảnh hưởng tốc độ. Hai người đầu nhận một linh kiện.', 'Balap di jalan nyata antara dua kota. Hindari batu, lubang, dan lumpur (kiri/kanan); berkendara bersih mengisi meter, lalu Space mencipratkan lumpur ke lawan di depan. Saat dilempar ada peringatan, tangkis dengan Space. Turunan, kondisi jalan, dan musim memengaruhi kecepatan. Dua teratas mendapat suku cadang.', 'İki kasaba arasındaki gerçek yolda yarış. Taşlardan, çukurlardan ve çamurdan kaç (sol/sağ); temiz sürüş göstergeyi doldurur, sonra Space öndeki rakibe çamur sıçratır. Sana atıldığında uyarı çıkar, Space ile engelle. İniş, yol durumu ve mevsim hızı etkiler. İlk ikiye parça verilir.', 'Ścigaj się prawdziwą drogą między dwoma miastami. Omijaj kamienie, dziury i błoto (lewo/prawo); czysta jazda napełnia pasek, wtedy Space ochlapuje rywala z przodu. Gdy rzucają w ciebie, pojawia się ostrzeżenie — zablokuj Space. Zjazdy, stan drogi i pora roku wpływają na prędkość. Dwóch pierwszych dostaje część.', 'Corri sulla vera strada tra due città. Evita sassi, buche e fango (sinistra/destra); guida pulita riempie la barra, poi Space schizza il rivale davanti. Quando ti colpiscono c’è un avviso: para con Space. Discese, stato della strada e stagione cambiano la velocità. I primi due ottengono un pezzo.', 'Мчи справжньою дорогою між двома містами. Об’їжджай каміння, ями й бруд (вліво/вправо); чисте водіння наповнює шкалу, тоді Space забризкує суперника попереду. Коли кидають у тебе — попередження, блок на Space. Спуски, стан дороги й сезон впливають на швидкість. Перші двоє отримують деталь.', 'ขับบนถนนจริงระหว่างสองเมือง หลบหิน หลุม และโคลน (ซ้าย/ขวา) ขับสะอาดจะเติมมาตรวัด แล้วกด Space สาดโคลนใส่คู่แข่งด้านหน้า เมื่อถูกขว้างจะมีคำเตือน กัน้ด้วย Space ทางลง สภาพถนน และฤดูกาลมีผลต่อความเร็ว สองอันดับแรกได้อะไหล่', 'سابق على الطريق الحقيقي بين مدينتين. تجنّب الصخور والحفر والطين (يسار/يمين)؛ القيادة النظيفة تملأ المقياس ثم يرشّ Space الطين على المنافس الأمامي. عند رميك يظهر تحذير فاصدّ بـ Space. المنحدرات وحالة الطريق والموسم تؤثر في السرعة. أول اثنين ينالان قطعة.'],
    rank: ['{n}위', '#{n}', '{n}位', '第{n}名', '第{n}名', '{n}.º', '{n}º', 'Platz {n}', '{n}e', '{n}-е', 'Hạng {n}', 'Ke-{n}', '{n}.', '{n}.', '{n}º', '{n}-е', 'อันดับ {n}', 'المركز {n}'],
    design: ['🗺 코스 설계', '🗺 Design course', '🗺 コース設計', '🗺 设计赛道', '🗺 設計賽道', '🗺 Diseñar ruta', '🗺 Criar percurso', '🗺 Strecke entwerfen', '🗺 Tracer le parcours', '🗺 Свой маршрут', '🗺 Thiết kế đường', '🗺 Rancang rute', '🗺 Parkur tasarla', '🗺 Zaprojektuj trasę', '🗺 Disegna percorso', '🗺 Свій маршрут', '🗺 ออกแบบเส้นทาง', '🗺 صمّم المسار'],
    dTitle: ['코스 설계: 출발 → 경유 → 도착을 찍으세요', 'Design: tap start → waypoints → finish', 'コース設計:出発→経由→到着をタップ', '设计赛道:依次点出发、途经、终点', '設計賽道:依序點出發、途經、終點', 'Ruta: toca salida → puntos → meta', 'Percurso: toque saída → pontos → chegada', 'Strecke: Start → Zwischenpunkte → Ziel tippen', 'Parcours : touche départ → étapes → arrivée', 'Маршрут: старт → точки → финиш', 'Đường: chạm xuất phát → điểm qua → đích', 'Rute: ketuk start → titik → finis', 'Parkur: başlangıç → ara → bitiş', 'Trasa: start → punkty → meta', 'Percorso: tocca partenza → punti → arrivo', 'Маршрут: старт → точки → фініш', 'เส้นทาง: แตะจุดเริ่ม → จุดผ่าน → เส้นชัย', 'المسار: ابدأ → نقاط → النهاية'],
    undo: ['↩ 되돌리기', '↩ Undo', '↩ 戻す', '↩ 撤销', '↩ 復原', '↩ Deshacer', '↩ Desfazer', '↩ Zurück', '↩ Annuler', '↩ Отмена', '↩ Hoàn tác', '↩ Urungkan', '↩ Geri al', '↩ Cofnij', '↩ Annulla', '↩ Скасувати', '↩ ย้อนกลับ', '↩ تراجع'],
    ok: ['✔ 확정', '✔ Confirm', '✔ 決定', '✔ 确定', '✔ 確定', '✔ Confirmar', '✔ Confirmar', '✔ OK', '✔ Valider', '✔ Готово', '✔ Xong', '✔ Oke', '✔ Tamam', '✔ OK', '✔ Conferma', '✔ Готово', '✔ ตกลง', '✔ تأكيد'],
    tooShort: ['너무 짧다(최소 {n}km)', 'Too short (min {n} km)', '短すぎる(最低{n}km)', '太短(至少{n}公里)', '太短(至少{n}公里)', 'Muy corta (mín. {n} km)', 'Curta demais (mín. {n} km)', 'Zu kurz (min. {n} km)', 'Trop court (min. {n} km)', 'Слишком коротко (мин. {n} км)', 'Quá ngắn (tối thiểu {n} km)', 'Terlalu pendek (min. {n} km)', 'Çok kısa (en az {n} km)', 'Za krótka (min. {n} km)', 'Troppo corto (min {n} km)', 'Закоротко (мін. {n} км)', 'สั้นเกินไป (อย่างน้อย {n} กม.)', 'قصير جدًا (الحد الأدنى {n} كم)'],
    tooLong: ['너무 길다(최대 {n}km)', 'Too long (max {n} km)', '長すぎる(最大{n}km)', '太长(最多{n}公里)', '太長(最多{n}公里)', 'Muy larga (máx. {n} km)', 'Longa demais (máx. {n} km)', 'Zu lang (max. {n} km)', 'Trop long (max {n} km)', 'Слишком длинно (макс. {n} км)', 'Quá dài (tối đa {n} km)', 'Terlalu panjang (maks {n} km)', 'Çok uzun (en çok {n} km)', 'Za długa (maks. {n} km)', 'Troppo lungo (max {n} km)', 'Задовго (макс. {n} км)', 'ยาวเกินไป (สูงสุด {n} กม.)', 'طويل جدًا (الحد الأقصى {n} كم)'],
    sea: ['바다·못 가는 땅은 지날 수 없다', 'No sea or impassable land', '海・通れない土地は不可', '不能穿过海洋或无法通行之地', '不能穿過海洋或無法通行之地', 'Sin mar ni tierra intransitable', 'Sem mar ou terra intransitável', 'Kein Meer / unpassierbares Land', 'Pas de mer ni de terrain infranchissable', 'Нельзя через море и непроходимые земли', 'Không qua biển / đất không đi được', 'Tak boleh laut/tanah tak bisa dilewati', 'Deniz/geçilmez arazi olmaz', 'Bez morza i terenów nieprzejezdnych', 'Niente mare o terra impraticabile', 'Не через море й непрохідні землі', 'ห้ามผ่านทะเล/ที่ผ่านไม่ได้', 'لا بحر ولا أرض غير سالكة'],
    saved: ['💾 저장한 코스', '💾 Saved courses', '💾 保存したコース', '💾 已存赛道', '💾 已存賽道', '💾 Rutas guardadas', '💾 Percursos salvos', '💾 Gespeicherte Strecken', '💾 Parcours enregistrés', '💾 Сохранённые', '💾 Đường đã lưu', '💾 Rute tersimpan', '💾 Kayıtlı parkurlar', '💾 Zapisane trasy', '💾 Percorsi salvati', '💾 Збережені', '💾 เส้นทางที่บันทึก', '💾 المسارات المحفوظة'],
    blockBtn: ['막기 (B)', 'Block (B)', '防ぐ (B)', '格挡 (B)', '格擋 (B)', 'Bloquear (B)', 'Bloquear (B)', 'Abwehren (B)', 'Parer (B)', 'Блок (B)', 'Chặn (B)', 'Tangkis (B)', 'Engelle (B)', 'Zablokuj (B)', 'Para (B)', 'Блок (B)', 'กัน (B)', 'صدّ (B)'],
    info: ['설명', 'Info', '説明', '说明', '說明', 'Info', 'Info', 'Info', 'Info', 'Справка', 'Giải thích', 'Info', 'Bilgi', 'Info', 'Info', 'Довідка', 'คำอธิบาย', 'شرح']
  };
  const tx = k => (T[k] || [])[idx()] || (T[k] || [])[1] || '';
  const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const stat = k => { try { return typeof eff === 'function' ? eff(k) : (G.p.st && G.p.st[k]) || 0; } catch (e) { return 0; } };
  const P = () => { try { return G.p; } catch (e) { return null; } };
  /* 12/09: 탈것 이름은 언어마다 다르다(Bicycle…). VEH 순서가 같으므로 한국어 이름표(PRIZE·EMOJI)를 그 언어 이름으로도 찾게 별칭을 단다 */
  const KO_V = ['자전거', '증기 수레', '오토바이', '자동차', '트럭', '전기 자전거', '전기차'];
  const alias = () => { try { const ks = Object.keys(VEH); KO_V.forEach((k, i) => { if (ks[i] && !PRIZE[ks[i]]) { PRIZE[ks[i]] = PRIZE[k]; EMOJI[ks[i]] = EMOJI[k]; } }); } catch (e) { } };
  const vehicles = () => { alias(); try { return (typeof myVeh === 'function' ? myVeh() : []).map(v => v[0]).filter(n => PRIZE[n]); } catch (e) { return []; } };
  const bestV = () => { alias(); try { const b = typeof bestVeh === 'function' ? bestVeh() : null; if (b && PRIZE[b]) return b; } catch (e) { } return vehicles()[0] || null; };
  const vspd = n => { try { return (VEH && VEH[n] && VEH[n].spd) || 1; } catch (e) { return 1; } };   // 작을수록 빠름
  const parts = () => { const p = P(); if (!p) return { tire: 0, chain: 0, brake: 0 }; return p.raceParts1208 || (p.raceParts1208 = { tire: 0, chain: 0, brake: 0 }); };
  const horsemanship = () => { try { const t = Object.values(TECH).find(x => x && /승마/.test(x.n || '')); return t && P().techs.indexOf(t.id) >= 0 ? 1 : 0; } catch (e) { return 0; } };
  /* ---- 코스: 두 고을 사이 실제 지형 ---- */
  function course(a, b) { return courseFromPts([[a.lon, a.lat], [b.lon, b.lat]], (a.name || a.n || a.id) + ' \u2192 ' + (b.name || b.n || b.id)); }
  const MIN_KM = 8, MAX_KM = 150, MAX_PTS = 6;
  const kmOf = (p, q) => Math.hypot((p[0] - q[0]) * Math.cos((p[1] + q[1]) / 2 * Math.PI / 180) * 111, (p[1] - q[1]) * 111);
  const landAt = (lon, lat) => { try { return typeof isLand !== 'function' || isLand(lon, lat); } catch (e) { return true; } };
  const segSea = (p, q) => { let sea = 0; const n = 12; for (let i = 1; i < n; i++) if (!landAt(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n)) sea++; return sea / (n - 1); };
  /** 점들(경도·위도 배열) → 코스. 못 가는 땅(바다 10% 이상 구간)이 있으면 null */
  function courseFromPts(pts, title) {
    try {
      let km = 0; for (let i = 1; i < pts.length; i++) { if (segSea(pts[i - 1], pts[i]) > 0.1) return null; km += kmOf(pts[i - 1], pts[i]); }
      const n = 30, el = [], cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + kmOf(pts[i - 1], pts[i]));
      for (let i = 0; i <= n; i++) { const d = km * i / n; let j = 1; while (j < pts.length - 1 && cum[j] < d) j++; const f = cum[j] > cum[j - 1] ? clamp((d - cum[j - 1]) / (cum[j] - cum[j - 1]), 0, 1) : 0; const lon = pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * f, lat = pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * f; el.push(typeof elevAt === 'function' ? elevAt(lon, lat) : 0); }
      const span = Math.max(1, Math.max(...el) - Math.min(...el)), rd = (c => { const q = (c.road != null ? c.road : 40); return q; });
      const cs = cities(), near = p => cs.reduce((b, c) => (!b || kmOf([c.lon, c.lat], p) < kmOf([b.lon, b.lat], p)) ? c : b, null), q = ((near(pts[0]) ? rd(near(pts[0])) : 40) + (near(pts[pts.length - 1]) ? rd(near(pts[pts.length - 1])) : 40)) / 2;
      let seed = 7; pts.forEach(p => { seed = (seed * 31 + Math.round(p[0] * 1000) * 7 + Math.round(p[1] * 1000)) >>> 0; }); const rnd0 = mulberry(seed), segs = []; let climb = 0; for (let i = 1; i < el.length; i++) climb += Math.max(0, el[i] - el[i - 1]);
      for (let sI = 0; sI < 5; sI++) { const i0 = Math.floor(sI * n / 5), i1 = Math.floor((sI + 1) * n / 5), sl = clamp((el[i1] - el[i0]) / span, -1, 1); let m = 0; for (let i = i0 + 1; i <= i1; i++) m += Math.abs(el[i] - el[i - 1]); segs.push({ slope: sl, rough: clamp(m / span, 0, 1), surface: q >= 60 ? 0 : q >= 35 ? 1 : 2, seed: Math.floor(rnd0() * 1e9) }); }
      return { pts, km: Math.round(km), climb: Math.round(climb), segs, title: title || '' };
    } catch (e) { return null; }
  }
  const seasonMul = () => { try { const m = (G.m != null ? G.m : (G.month || 6)); return (m >= 12 || m <= 2) ? 0.9 : (m >= 6 && m <= 8) ? 0.95 : 1; } catch (e) { return 1; } };   // 겨울·장마 약간 느림
  /** 한 판: opt { course, vehicle } → Promise<{ rank, time } | null> */
  async function play(opt) {
    const o = opt || {}, M = window.Minigame1207; if (!M || !M.session || !o.course) return null;
    const veh = o.vehicle || bestV(); if (!veh) return null;
    const s = M.session({ title: tx('title') + ' · ' + o.course.title, opp: 'crowd' }); if (!s) return null;
    return await new Promise(resolve => {
      const pt = parts(), cra = stat('cra'), intel = stat('int'), str = stat('str');
      const nominal = 1 / Math.max(0.3, vspd(veh)), speedMul = nominal * (1 + Math.min(0.15, pt.tire * 0.03) + Math.min(0.10, pt.chain * 0.02)) * seasonMul() * (window.Eom1209 ? window.Eom1209.speedMul() : 1);   /* 설계6c: 엄복뚱 가신 탈것 속도 ×1.2 */
      const holeDamp = 1 - Math.min(0.35, cra / 100 * 0.35), brakeDamp = 1 - Math.min(0.40, pt.brake * 0.08), preview = 90 + intel / 100 * 70, blockWin = 1.0 + str / 100 * 0.35, sway = horsemanship() ? 0.6 : 1;
      const base = TRACK / (NOMINAL_SEC * clamp((o.course.km || 40) / 40, 0.7, 2.4)), seg = o.course.segs, rr = mulberry((seg[0].seed ^ 0x9e3779b1) >>> 0);
      // 장애물(코스 구간별 거칠기·길 상태로 개수): 위치·차선·종류(0 바위 1 구덩이 2 진흙)
      const obs = []; seg.forEach((sg, i) => { const cnt = 3 + Math.round(sg.rough * 6) + sg.surface * 2, a0 = i * 200; for (let k = 0; k < cnt; k++) obs.push({ pos: a0 + 20 + rr() * 170, lane: Math.floor(rr() * LANES), kind: rr() < 0.4 ? 0 : rr() < 0.6 ? 1 : 2, hit: false }); }); obs.sort((x, y) => x.pos - y.pos);
      const wrap = document.createElement('div'); wrap.style.cssText = 'position:relative;width:100%;max-width:' + W + 'px;margin:0 auto;user-select:none;touch-action:none'; if (/^ar/.test(LG())) wrap.dir = 'rtl';
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.style.cssText = 'display:block;margin:0 auto;width:auto;height:auto;max-width:100%;max-height:calc(100vh - 150px);background:#2b2a1f;border-radius:6px'; wrap.appendChild(cv);
      const info = document.createElement('button'); info.textContent = '? ' + tx('info'); info.style.cssText = 'position:absolute;right:6px;top:6px;font-size:12px;padding:2px 8px;opacity:.9'; wrap.appendChild(info);
      const ex = document.createElement('div'); ex.style.cssText = 'display:none;position:absolute;left:6%;right:6%;top:14%;background:rgba(30,24,12,.94);color:#f6e7c4;padding:10px 12px;border-radius:6px;font-size:13px;line-height:1.5'; ex.textContent = tx('explain'); wrap.appendChild(ex);
      info.addEventListener('click', e => { e.stopPropagation(); ex.style.display = ex.style.display === 'none' ? 'block' : 'none'; });
      const jamBtn = document.createElement('button'); jamBtn.textContent = tx('jam'); jamBtn.style.cssText = 'position:absolute;left:6px;bottom:6px;font-size:13px;padding:4px 10px'; wrap.appendChild(jamBtn);
      s.body.appendChild(wrap); const g = cv.getContext('2d');
      let pos = 0, lane = 1, laneX = 1, slow = 0, slowK = 1, gauge = 0, cleanSince = 0, hits = 0, mudUntil = -9, warnAt = -9, warnDone = true, nextThrow = 10 + rr() * 6, jamMsg = '', jamMsgT = -9, done = false, raf = 0, t0 = performance.now(), last = t0, finishT = 0;
      const riv = []; for (let i = 0; i < RIVALS; i++) riv.push({ pos: 0, k: 0.93 + i * 0.045 + (rr() - 0.5) * 0.04, slow: 0, em: ['🧑', '👨', '👩'][i] });
      const now = () => (performance.now() - t0) / 1000;
      const finish = ok => { if (done) return; done = true; cancelAnimationFrame(raf); document.removeEventListener('keydown', onKey, true); try { offT(); } catch (e) { } off(); try { s.close(); } catch (e) { } if (!ok) return resolve(null); const rank = 1 + riv.filter(r => r.pos >= TRACK).length + riv.filter(r => r.pos < TRACK && r.pos > pos).length * 0; resolve({ rank: 1 + riv.filter(r => r.pos >= TRACK).length, time: finishT, hits }); };
      const off = s.onAbort(() => finish(false));
      const doBlock = () => { const t = now(); if (warnAt > 0 && t >= warnAt - 0.05 && t <= warnAt + blockWin) { warnAt = -9; warnDone = true; jamMsg = tx('blocked'); jamMsgT = t; } }; const press = () => { const t = now(); if (gauge >= 1) { gauge = 0; const tg = riv.filter(r => r.pos > pos && r.pos < TRACK).sort((a, b) => a.pos - b.pos)[0] || riv.filter(r => r.pos < TRACK).sort((a, b) => b.pos - a.pos)[0]; if (tg) { tg.slow = 2.2; jamMsg = '🟤 → ' + tg.em; jamMsgT = t; try { if (window.MGAngry) MGAngry.sound('m'); } catch (e) {} } } };
      const onKey = e => { const k = (e.key || '').toLowerCase(); if (k === 'arrowleft' || k === 'a') { lane = Math.max(0, lane - 1); e.preventDefault(); e.stopPropagation(); } else if (k === 'arrowright' || k === 'd') { lane = Math.min(LANES - 1, lane + 1); e.preventDefault(); e.stopPropagation(); } else if (k === ' ' || k === 'spacebar') { e.preventDefault(); e.stopPropagation(); press(); } else if (k === 'b') { e.preventDefault(); e.stopPropagation(); doBlock(); } };
      const offT = window.MGTouch ? MGTouch.show(['left', 'right', 'jam', 'block']) : () => {};   // 12/08 휴대폰 손가락 단추(설계7 mgtouch1208)
      document.addEventListener('keydown', onKey, true);
      cv.addEventListener('pointerdown', e => { const rc = cv.getBoundingClientRect(), x = (e.clientX - rc.left) / rc.width; lane = clamp(Math.floor(x * LANES), 0, LANES - 1); }); cv.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') { const rc = cv.getBoundingClientRect(), x = (e.clientX - rc.left) / rc.width; lane = clamp(Math.floor(x * LANES), 0, LANES - 1); } });
      jamBtn.addEventListener('click', e => { e.stopPropagation(); press(); });
      const blkBtn = document.createElement('button'); blkBtn.textContent = tx('blockBtn'); blkBtn.style.cssText = 'position:absolute;right:6px;bottom:6px;font-size:13px;padding:4px 10px'; wrap.appendChild(blkBtn); blkBtn.addEventListener('click', e => { e.stopPropagation(); doBlock(); });
      window.Race1208._st = () => ({ pos, lane, gauge, hits, riv: riv.map(r => r.pos), obs, done });
      function frame() {
        if (done) return; const tn = performance.now(), dt = Math.min(0.1, (tn - last) / 1000); last = tn; const t = now();
        const si = clamp(Math.floor(pos / 200), 0, 4), sg = seg[si];
        // 내 속도: 기본 × 경사(내리막 +, 오르막 −) × 길 상태 × 감속
        slow = Math.max(0, slow - dt); const surf = [1, 0.9, 0.78][sg.surface], slopeK = 1 + clamp(-sg.slope, -1, 1) * 0.25;
        const sp = base * speedMul * slopeK * surf * (slow > 0 ? slowK : 1) * (t < mudUntil ? 0.8 : 1);
        pos += sp * dt; laneX += (lane - laneX) * Math.min(1, dt * 9 * (1 / sway)); cleanSince += dt;
        for (const o2 of obs) if (!o2.hit && o2.pos < pos + 10 && o2.pos > pos - 4) { o2.hit = true; if (Math.abs(laneX - o2.lane) < 0.6) { hits++; cleanSince = 0; slow = 1.1; slowK = (o2.kind === 0 ? 0.5 : o2.kind === 1 ? 0.62 : 0.75) + (1 - brakeDamp) * 0.3 + (o2.kind === 1 ? 1 - holeDamp : 0) * 0.3; slowK = clamp(slowK, 0.4, 0.95); } }
        if (cleanSince > 0.4) gauge = Math.min(1, gauge + dt * 0.16);
        for (const r of riv) { r.slow = Math.max(0, r.slow - dt); r.pos += base * speedMul * r.k * (r.slow > 0 ? 0.55 : 1) * (0.95 + Math.sin(t * 1.3 + r.k * 9) * 0.07) * dt; }
        if (t > nextThrow && warnDone) { warnAt = t + 1.0; warnDone = false; nextThrow = t + 11 + rr() * 6; }
        if (!warnDone && t >= warnAt + blockWin) { warnDone = true; warnAt = -9; mudUntil = t + 1.6; jamMsg = tx('hit'); jamMsgT = t; slow = Math.max(slow, 0.8); slowK = Math.min(slowK, 0.8); hits++; }
        // 그리기
        g.fillStyle = '#3d4a2c'; g.fillRect(0, 0, W, H); const rx = W * 0.22, rw = W * 0.56; g.fillStyle = ['#8a7b5c', '#6f6a58', '#5b4a35'][sg.surface]; g.fillRect(rx, 0, rw, H);
        g.strokeStyle = 'rgba(240,230,190,.35)'; g.setLineDash([18, 22]); g.lineDashOffset = -(pos * 3) % 40; for (let i = 1; i < LANES; i++) { const x = rx + rw * i / LANES; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } g.setLineDash([]);
        const view = 130 + preview, pxPer = (H * 0.78) / view;
        for (const o2 of obs) { const d = o2.pos - pos; if (d < -8 || d > view) continue; const y = H * 0.84 - d * pxPer, x = rx + rw * (o2.lane + 0.5) / LANES; g.font = '28px sans-serif'; g.textAlign = 'center'; g.fillText(['🪨', '🕳️', '🟤'][o2.kind], x, y); }
        g.font = '34px sans-serif'; g.fillText(EMOJI[veh] || '🚲', rx + rw * (laneX + 0.5) / LANES, H * 0.9);
        // 진행 막대: 나 + 상대 3
        g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(W * 0.84, 20, 8, H - 60); const bar = (p, em, c) => { const y = H - 40 - (H - 60) * clamp(p / TRACK, 0, 1); g.font = '16px sans-serif'; g.textAlign = 'left'; g.fillStyle = c; g.fillText(em, W * 0.84 + 12, y + 6); }; riv.forEach(r => bar(r.pos, r.em, '#ddd')); bar(pos, '⭐', '#ffe08a');
        g.fillStyle = '#fff'; g.font = 'bold 15px sans-serif'; g.textAlign = 'left'; g.fillText(o.course.km + 'km' + (o.course.climb != null ? ' \u2191' + o.course.climb : ''), 10, 22); g.textAlign = 'center'; g.fillText(Math.round(clamp(pos / TRACK, 0, 1) * 100) + '%', W / 2, 22);
        g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(W * 0.2, H - 20, W * 0.5, 10); g.fillStyle = gauge >= 1 ? '#7dff9a' : '#9aa'; g.fillRect(W * 0.2, H - 20, W * 0.5 * gauge, 10);
        if (!warnDone) { g.fillStyle = '#ffd24a'; g.font = 'bold 18px sans-serif'; g.textAlign = 'center'; g.fillText('⚠️ ' + tx('warn'), W / 2, 50); }
        if (t - jamMsgT < 1.3) { g.fillStyle = '#ffe08a'; g.font = 'bold 22px sans-serif'; g.textAlign = 'center'; g.fillText(jamMsg, W / 2, H * 0.45); }
        if (t < mudUntil) { g.fillStyle = 'rgba(80,50,20,.55)'; g.fillRect(0, 0, W, H * 0.6); }
        g.fillStyle = 'rgba(255,240,200,.65)'; g.font = '11px sans-serif'; g.textAlign = 'center'; g.fillText(tx('hint'), W / 2, H - 4);
        if (pos >= TRACK) { finishT = t; finish(true); return; } raf = requestAnimationFrame(frame);
      }
      frame();
    });
  }
  /* ---- 대회 흐름 ---- */
  const nyang = n => (typeof fmt === 'function' ? fmt(n) : n);
  const cities = () => { try { return Object.values(G.cities); } catch (e) { return []; } };
  const dist = (a, b) => Math.hypot((a.lon - b.lon) * Math.cos((a.lat + b.lat) / 2 * Math.PI / 180), a.lat - b.lat);
  const saySafe = async txt => { try { if (typeof say === 'function') await say(txt); } catch (e) { } };
  async function settle(co, veh, rank, hostPaysPrize, viaContest) {
    const p = P(), pr = PRIZE[veh] || 40, prize = Math.round(pr * (PRIZE_SHARE[rank - 1] || 0)), fame = ([6, 3, 1, 0][rank - 1] || 0) * (pr >= 400000 ? 3 : pr >= 200000 ? 2 : 1), lines = [];
    p.money = (p.money || 0) + prize; p.fame = (p.fame || 0) + fame; lines.push(tx('rank').replace('{n}', rank) + ' · +' + nyang(prize) + tx('unit') + (fame ? ' · ' + tx('fame') + ' +' + fame : ''));
    if (rank <= 2) { const k = ['tire', 'chain', 'brake'][Math.floor(Math.random() * 3)]; parts()[k]++; lines.push('+' + tx(k)); }
    try { const A = window.Achv1207; if (A && A.event) { if (!viaContest) { A.event(hostPaysPrize ? 'ct_host' : 'ct_join', {}); if (rank === 1) A.event('ct_win', { kind: 'race' }); } if (rank === 1) A.event('race_win', { veh }); } } catch (e) { }
    if (hostPaysPrize && rank !== 1) { const pay = Math.round(pr * PRIZE_SHARE[0]); p.money = Math.max(0, p.money - pay); lines.push(tx('hostCost') + ' −' + nyang(pay) + tx('unit')); }
    try { if (G.news) G.news.push(co.title + ': ' + lines.join(' · ')); } catch (e) { }
    await saySafe(co.title + '\n' + lines.join('\n')); try { if (typeof refresh === 'function') refresh(); } catch (e) { }
  }
  /* ---- 코스 설계 화면: 실제 이어진 지형 지도(바다·고도) 위에 출발·경유점·도착을 찍는다 ---- */
  async function designCourse(c0) {
    const M = window.Minigame1207; if (!M || !M.session) return null;
    const s = M.session({ title: tx('design') }); if (!s) return null;
    return await new Promise(resolve => {
      const lonSpan = 2.6, latSpan = lonSpan * Math.cos(c0.lat * Math.PI / 180) * (H / W), lon0 = c0.lon - lonSpan / 2, lat1 = c0.lat + latSpan / 2;
      const toXY = p => [(p[0] - lon0) / lonSpan * W, (lat1 - p[1]) / latSpan * H], toLL = (x, y) => [lon0 + x / W * lonSpan, lat1 - y / H * latSpan];
      const wrap = document.createElement('div'); wrap.style.cssText = 'position:relative;width:100%;max-width:' + W + 'px;margin:0 auto;user-select:none;touch-action:none';
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.style.cssText = 'display:block;margin:0 auto;width:auto;height:auto;max-width:100%;max-height:calc(100vh - 150px);background:#1d3b52;border-radius:6px'; wrap.appendChild(cv);
      const bar = document.createElement('div'); bar.style.cssText = 'display:flex;gap:6px;margin-top:6px;flex-wrap:wrap;justify-content:center'; wrap.appendChild(bar);
      const mk = (txt, fn) => { const b = document.createElement('button'); b.textContent = txt; b.style.cssText = 'font-size:13px;padding:4px 10px'; b.addEventListener('click', e => { e.stopPropagation(); fn(); }); bar.appendChild(b); return b; };
      s.body.appendChild(wrap); const g = cv.getContext('2d');
      // 지도 바탕: 격자 샘플(육지=고도 음영, 바다=파랑) 한 번만 그려 둠
      const base = document.createElement('canvas'); base.width = W; base.height = H; { const bg = base.getContext('2d'), gx = 80, gy = 45; let mx = 1; const cell = []; for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) { const ll = toLL((i + 0.5) * W / gx, (j + 0.5) * H / gy), land = landAt(ll[0], ll[1]), e = land && typeof elevAt === 'function' ? elevAt(ll[0], ll[1]) : 0; mx = Math.max(mx, e); cell.push([land, e]); }
        for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) { const [land, e] = cell[j * gx + i]; bg.fillStyle = land ? 'rgb(' + Math.round(70 + 110 * e / mx) + ',' + Math.round(120 + 60 * (1 - e / mx)) + ',' + Math.round(60 + 40 * e / mx) + ')' : '#1d3b52'; bg.fillRect(i * W / gx, j * H / gy, W / gx + 1, H / gy + 1); } }
      const pts = []; let msg = '', msgT = 0, done = false, saveName = null;
      const cs = cities().filter(c => c.lon > lon0 && c.lon < lon0 + lonSpan && c.lat < lat1 && c.lat > lat1 - latSpan);
      const info = () => { let km = 0; for (let i = 1; i < pts.length; i++) km += kmOf(pts[i - 1], pts[i]); const co = pts.length >= 2 ? courseFromPts(pts, '') : null; return { km: Math.round(km), climb: co ? co.climb : 0, rough: co ? Math.round(co.segs.reduce((a, x) => a + x.rough, 0) / 5 * 100) : 0 }; };
      const say2 = t => { msg = t; msgT = performance.now(); };
      const finish = r => { if (done) return; done = true; cancelAnimationFrame(raf); off(); try { s.close(); } catch (e) { } resolve(r); };
      const off = s.onAbort(() => finish(null));
      cv.addEventListener('pointerdown', e => {
        const rc = cv.getBoundingClientRect(), x = (e.clientX - rc.left) * W / rc.width, y = (e.clientY - rc.top) * H / rc.height; let ll = toLL(x, y);
        const near = cs.find(c => { const q = toXY([c.lon, c.lat]); return Math.hypot(q[0] - x, q[1] - y) < 14; }); if (near) ll = [near.lon, near.lat];
        if (!landAt(ll[0], ll[1])) { say2(tx('sea')); return; } if (pts.length >= MAX_PTS) return;
        if (pts.length && segSea(pts[pts.length - 1], ll) > 0.1) { say2(tx('sea')); return; }
        if (pts.length && info().km + kmOf(pts[pts.length - 1], ll) > MAX_KM) { say2(tx('tooLong').replace('{n}', MAX_KM)); return; }
        pts.push(ll);
      });
      mk(tx('undo'), () => { pts.pop(); });
      const okB = mk(tx('ok'), () => { const i = info(); if (pts.length < 2 || i.km < MIN_KM) { say2(tx('tooShort').replace('{n}', MIN_KM)); return; } const co = courseFromPts(pts, ''); if (!co) { say2(tx('sea')); return; }
        const nm = (c => c ? (c.name || c.n || c.id) : '?'), a = cs.reduce((b, c) => (!b || kmOf([c.lon, c.lat], pts[0]) < kmOf([b.lon, b.lat], pts[0])) ? c : b, null), z = cs.reduce((b, c) => (!b || kmOf([c.lon, c.lat], pts[pts.length - 1]) < kmOf([b.lon, b.lat], pts[pts.length - 1])) ? c : b, null);
        co.title = nm(a) + ' \u2192 ' + nm(z) + (pts.length > 2 ? ' (' + (pts.length - 2) + ')' : ''); const P0 = P(); if (P0) { const L = P0.raceCourses1208 || (P0.raceCourses1208 = []); L.unshift({ pts: pts.map(q => q.slice()), title: co.title }); L.length = Math.min(L.length, 8); } finish(co); });
      let raf = 0;
      (function fr() {
        if (done) return; g.drawImage(base, 0, 0);
        cs.forEach(c => { const q = toXY([c.lon, c.lat]); g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(q[0], q[1], 4, 0, 7); g.fill(); g.font = '11px sans-serif'; g.textAlign = 'left'; g.fillStyle = 'rgba(0,0,0,.65)'; g.fillText(c.name || c.n || c.id, q[0] + 6, q[1] + 4); g.fillStyle = '#fff'; g.fillText(c.name || c.n || c.id, q[0] + 5, q[1] + 3); });
        g.strokeStyle = '#ffd24a'; g.lineWidth = 3; g.beginPath(); pts.forEach((p, i) => { const q = toXY(p); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.stroke();
        pts.forEach((p, i) => { const q = toXY(p); g.fillStyle = i === 0 ? '#5cff8a' : i === pts.length - 1 && pts.length > 1 ? '#ff6a5c' : '#ffd24a'; g.beginPath(); g.arc(q[0], q[1], 6, 0, 7); g.fill(); g.strokeStyle = '#222'; g.lineWidth = 1.5; g.stroke(); });
        const i = info(); g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 0, W, 26); g.fillStyle = i.km >= MIN_KM || !pts.length ? '#fff' : '#ff9a8a'; g.font = 'bold 14px sans-serif'; g.textAlign = 'left'; g.fillText(tx('dTitle').split(':')[0] + ' · ' + i.km + 'km  \u2191' + i.climb + '  ' + '\u26F0 ' + i.rough + '%', 8, 18);
        if (performance.now() - msgT < 2200 && msg) { g.fillStyle = 'rgba(160,40,30,.9)'; g.fillRect(W * 0.12, H * 0.42, W * 0.76, 34); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = 'bold 15px sans-serif'; g.fillText(msg, W / 2, H * 0.42 + 22); }
        raf = requestAnimationFrame(fr);
      })();
      window.Race1208._d = { pts, add: p => pts.push(p), info };
    });
  }
  async function pickCourse(c0, hostMode) {
    const near = cities().filter(x => x.id !== c0.id && x.lon != null).sort((x, y) => dist(c0, x) - dist(c0, y)).slice(0, 8), opts = [];
    for (const x of near) { const co = course(c0, x); if (co) opts.push(co); if (opts.length >= 3) break; }
    const saved = ((P() && P().raceCourses1208) || []).map(r => courseFromPts(r.pts, '\uD83D\uDCBE ' + r.title)).filter(Boolean).slice(0, 4);
    let veh = bestV(); const vs = vehicles();
    if (vs.length > 1) {   // 부문 선택: 가진(해금한) 탈것 종류별. 부문마다 상금·참가비가 다르다
      let kv = 0; try { kv = typeof ask === 'function' ? await ask(tx('title') + ' — ' + tx('division'), vs.map(n => (EMOJI[n] || '') + ' ' + n + ' — ' + tx('first').replace('{m}', PRIZE[n])).concat([tx('cancel')])) : 0; } catch (e) { kv = 0; }
      if (kv == null || kv >= vs.length) return null; veh = vs[kv];
    }
    const pr = PRIZE[veh] || 40, fee = Math.round(pr * FEE_RATE);
    const labels = opts.map(co => co.title + ' (' + co.km + 'km)').concat(saved.map(co => co.title + ' (' + co.km + 'km)')); labels.push(tx('design')); labels.push(tx('cancel'));
    let k = 0; try { k = typeof ask === 'function' ? await ask((hostMode ? tx('host') + ': ' : '') + tx('title') + ' ' + (EMOJI[veh] || '') + '\n' + tx('first').replace('{m}', pr) + (hostMode ? '' : ' · ' + tx('fee').replace('{m}', fee)), labels) : 0; } catch (e) { k = 0; }
    if (k == null || k >= labels.length - 1) return null;
    let co = null; if (k < opts.length) co = opts[k]; else if (k < opts.length + saved.length) co = saved[k - opts.length]; else co = await designCourse(c0);
    if (!co) return null; return { co, veh, fee, pr };
  }
  async function host(c, tech) {
    const p = P(); if (!p || !c) return; if (c.owner !== 'player') { await saySafe(tx('onlyLord')); return; }
    const st = p.raceDay1208 || (p.raceDay1208 = {}), days = p.days || 0; if (st[c.id] != null && days - st[c.id] < COOLDOWN_DAYS) { await saySafe(tx('recent')); return; }
    const pick = await pickCourse(c, true); if (!pick) return; if (typeof useDay === 'function' && !(await useDay())) return; st[c.id] = days;
    const r = await play({ course: pick.co, vehicle: pick.veh }); if (!r) return; await settle(pick.co, pick.veh, r.rank, true);   // 우승 = 성공(상금 1위), 지면 실패(개최 비용만 나감)
    try { if (typeof spend === 'function') await spend(1, 10); } catch (e) { }
  }
  /* ---- 천하제일 탈것 경주대회(contest1207 달력 연동, 연 1회): 부문 고르고 한 판. 점수는 contest 쪽이 아니라 여기 PRIZE 로 정산 ---- */
  const available = () => { try { return (G.y || 0) >= 1890 && vehicles().length > 0; } catch (e) { return false; } };
  async function contestRun(hosting) {
    const p = P(), c0 = p && G.cities && G.cities[p.city]; if (!c0) return null;
    const pick = await pickCourse(c0, !!hosting); if (!pick) return null;
    if (!hosting) { if ((p.money || 0) < pick.fee) { await saySafe(tx('noFee')); return null; } p.money -= pick.fee; }
    const r = await play({ course: pick.co, vehicle: pick.veh });
    return { rank: r ? r.rank : 4, veh: pick.veh, co: pick.co };
  }
  /* ---- 설치: ① 시장 건물 행동 ② 탈것 테크 익힐 때 개최 제안 ---- */
  function install() {
    if (typeof bActions !== 'function' || bActions.__race1208) return !!(bActions && bActions.__race1208);
    const _ba = bActions;
    const wrapped = function (id, c) {
      const A = _ba.apply(this, arguments) || [];
      try { if (id === 'gwana' && c && c.owner === 'player' && vehicles().length && !A.some(a => a && a.__race1208)) A.push({ l: tx('btn'), fn: () => host(c), day: 1, __race1208: true }); } catch (e) { }   // 대회는 주인공(영주)만 연다 — 다른 영주의 대회는 없음
      return A;
    };
    wrapped.__race1208 = true; bActions = wrapped; return true;
  }
  function hookTech() {
    if (typeof finishTech !== 'function' || finishTech.__race1208) return !!(finishTech && finishTech.__race1208);
    const _ft = finishTech;
    const w = function (t, quiet) {
      const had = P() && P().techs.indexOf(t.id) >= 0, r = _ft.apply(this, arguments);
      try { alias(); const p = P(); if (!had && p && t && t.prod && PRIZE[t.prod.n]) { const c = G.cities && G.cities[p.city]; if (c && c.owner === 'player') setTimeout(async () => { try { if (typeof ask === 'function') { const k = await ask(tx('hostQ').replace('{v}', t.prod.n), [tx('host'), tx('later')]); if (k === 0) await host(c, t); } } catch (e) { } }, 1500); } } catch (e) { }
      return r;
    };
    w.__race1208 = true; finishTech = w; window.finishTech = w; return true;
  }
  install(); hookTech(); { let n = 0; const iv = setInterval(() => { const a = install(), b = hookTech(); if ((a && b) || ++n > 40) clearInterval(iv); }, 500); }
  window.Race1208 = { play, host, course, PRIZE, version: 2, available, contestRun, settle: (co, veh, rank, hosting) => settle(co, veh, rank, hosting, true) };
})();
