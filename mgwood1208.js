/* ==== mgwood1208.js (12/08 설계9): 공방 미니게임 「목공 짜맞추기」 — 공방 「제조」 창에서 「N개 만들기」를 누를 때 시작 ====
   - 주인 대사 「집중력이 좋다면 더 많은 상품이 나올걸세」 → 나무 조각 6개를 시간 안에 알맞은 홈에 끼운다(끌어서 놓기, 조각을 누르면 회전 / R·Space·←→ 키, 마우스·터치 모두).
   - 옆에 상대 장인이 같은 시간 동안 짜맞추며 겨룬다. 내가 느리면 상대가 해학 도발 대사(18개 언어). 맞춘 개수와 정확도 → 보너스 상품(재료비 없음).
   - 보정: 제조(cra)+지력(int) → 제한 시간·끼움 허용 범위가 늘어난다(최대 +30%·+40%).
   - 공방(자택 제외)의 craftWin 을 로드할 때 한 번 고쳐 끼운다(문자열 치환; 맞지 않으면 원래대로). window.MGWood1208 = { play(opt) → Promise<{bonus, placed, acc}|null> }.
   - 글씨 최소화(제목·남은 시간·개수만) + 「설명」 단추. 그림은 도형(나무 결 색)이라 따로 그림 요청 없음. 소리는 안 냄. */
(function () {
  'use strict';
  if (window.MGWood1208) return;
  const W = 640, H = 360, N = 6, BASE_SEC = 150, BONUS_MAX = 0.6, LANGS = (window.TJ_LANG_ORDER1210||['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar']);
  const LG = () => ((window.LANG || document.documentElement.lang || 'ko') + '').replace('_', '-');
  const T = {
    title: ['목공 짜맞추기', 'Woodwork Fit', '木工はめ込み', '木工拼接', '木工拼接', 'Ensamblado', 'Encaixe de madeira', 'Holz-Puzzle', 'Assemblage', 'Столярная сборка', 'Ghép gỗ', 'Rakit kayu', 'Ahşap geçirme', 'Składanie drewna', 'Incastro', 'Столярне складання', 'ประกอบไม้', 'تركيب الخشب'],
    owner: ['집중력이 좋다면 더 많은 상품이 나올걸세.', 'Keep your focus and you’ll turn out more goods.', '集中できれば、もっと多くの品が出来るぞ。', '专心的话,能做出更多货品。', '專心的話,能做出更多貨品。', 'Si te concentras, saldrán más productos.', 'Com foco, sairão mais produtos.', 'Mit Konzentration entstehen mehr Waren.', 'Avec de la concentration, tu feras plus de produits.', 'Будешь сосредоточен — выйдет больше товаров.', 'Tập trung thì ra nhiều hàng hơn.', 'Kalau fokus, hasilnya lebih banyak.', 'Odaklanırsan daha çok ürün çıkar.', 'Jak się skupisz, wyjdzie więcej towaru.', 'Con la concentrazione escono più prodotti.', 'Зосередишся — вийде більше товару.', 'ถ้าตั้งใจ จะได้ของมากขึ้น', 'إن ركّزت خرجت بضائع أكثر.'],
    hint: ['끌어서 홈에 끼우기 · 누르면 회전', 'Drag into the slot · tap to rotate', 'ドラッグではめる・タップで回転', '拖到槽里 · 点按旋转', '拖到槽裡 · 點按旋轉', 'Arrastra al hueco · toca para girar', 'Arraste ao encaixe · toque para girar', 'In die Nut ziehen · Tippen = drehen', 'Glisse dans l’encoche · touche = tourner', 'Тащи в паз · касание — поворот', 'Kéo vào rãnh · chạm để xoay', 'Seret ke lubang · ketuk untuk putar', 'Oluğa sürükle · dokun = döndür', 'Przeciągnij do gniazda · dotknij = obrót', 'Trascina nell’incavo · tocca per ruotare', 'Тягни в паз · дотик — поворот', 'ลากใส่ร่อง · แตะเพื่อหมุน', 'اسحب إلى الفتحة · المس للتدوير'],
    explain: ['나무 조각을 같은 모양의 홈에 끌어다 놓고, 모양이 안 맞으면 조각을 눌러 돌린다(R·Space 키도 됨). 많이·정확히 끼울수록 보너스 상품이 늘어난다. 제조·지력이 높으면 시간과 허용 범위가 늘어난다.', 'Drag each wooden piece to the slot of the same shape; tap it (or press R/Space) to rotate. The more you fit, and the more accurately, the more bonus goods. Crafting and intellect add time and tolerance.', '木片を同じ形の溝へドラッグし、合わなければタップ(R/Space)で回す。多く正確にはめるほどボーナス品が増える。製造・知力で時間と許容が増す。', '把木片拖到同形的槽中,不合就点按(或按 R/空格)旋转。拼得越多越准,奖励货品越多。制造与智力越高,时间与容差越大。', '把木片拖到同形的槽中,不合就點按(或按 R/空白鍵)旋轉。拼得越多越準,獎勵貨品越多。製造與智力越高,時間與容差越大。', 'Arrastra cada pieza al hueco de su forma; toca (o R/Espacio) para girar. Cuantas más y más precisas, más productos extra. Fabricación e intelecto dan tiempo y margen.', 'Arraste cada peça ao encaixe da mesma forma; toque (ou R/Espaço) para girar. Quanto mais e melhor, mais produtos extras. Fabricação e intelecto dão tempo e folga.', 'Ziehe jedes Holzstück in die gleichförmige Nut; Tippen (oder R/Leertaste) dreht. Je mehr und genauer, desto mehr Bonuswaren. Handwerk und Intellekt geben Zeit und Spielraum.', 'Glisse chaque pièce dans l’encoche de même forme ; touche (ou R/Espace) pour tourner. Plus il y en a et plus c’est précis, plus de produits bonus. Fabrication et intellect donnent temps et marge.', 'Перетащи каждую деталь в паз такой же формы; касание (или R/пробел) — поворот. Чем больше и точнее, тем больше бонусных товаров. Ремесло и ум дают время и допуск.', 'Kéo mỗi mảnh gỗ vào rãnh cùng hình; chạm (hoặc R/Space) để xoay. Càng nhiều và chính xác, càng nhiều hàng thưởng. Chế tạo và trí lực cho thêm thời gian và dung sai.', 'Seret tiap potongan ke lubang berbentuk sama; ketuk (atau R/Spasi) untuk memutar. Makin banyak dan tepat, makin banyak barang bonus. Kerajinan dan intelek menambah waktu dan toleransi.', 'Her parçayı aynı şekilli oluğa sürükle; dokun (veya R/Boşluk) ile döndür. Ne kadar çok ve doğru olursa o kadar bonus ürün. Zanaat ve zekâ süre ve tolerans ekler.', 'Przeciągnij każdy element do gniazda o tym samym kształcie; dotknięcie (lub R/Spacja) obraca. Im więcej i dokładniej, tym więcej towaru premii. Rzemiosło i intelekt dają czas i tolerancję.', 'Trascina ogni pezzo nell’incavo della stessa forma; tocca (o R/Spazio) per ruotare. Più ne metti e più precisi, più prodotti bonus. Manifattura e intelletto danno tempo e margine.', 'Перетягни кожну деталь у паз тієї ж форми; дотик (або R/пробіл) — поворот. Чим більше і точніше, тим більше бонусних товарів. Ремесло та розум дають час і допуск.', 'ลากชิ้นไม้ไปยังร่องรูปเดียวกัน แตะ (หรือ R/Space) เพื่อหมุน ยิ่งใส่ได้มากและแม่นยำ ยิ่งได้ของโบนัสมาก การประดิษฐ์และสติปัญญาเพิ่มเวลาและความคลาดเคลื่อน', 'اسحب كل قطعة إلى الفتحة بالشكل نفسه؛ المس (أو R/مسافة) للتدوير. كلما أكثرت وأتقنت زادت البضائع الإضافية. الحرفة والذكاء يزيدان الوقت والتسامح.'],
    taunt: [['어허, 아직도 첫 조각이오?', '내 손이 먼저 끝나겠소이다!', '느긋하시구려, 해가 지겠소.'], ['Still on the first piece?', 'My hands will finish first!', 'Take your time—the sun is setting.'], ['まだ一つ目か?', '先に終わらせてやろう!', 'のんびりだな、日が暮れるぞ。'], ['还在第一块吗?', '我先做完啦!', '慢悠悠的,天都黑了。'], ['還在第一塊嗎?', '我先做完啦!', '慢悠悠的,天都黑了。'], ['¿Aún con la primera pieza?', '¡Acabaré primero!', 'Con calma, que anochece.'], ['Ainda na primeira peça?', 'Termino primeiro!', 'Sem pressa, vai escurecer.'], ['Noch beim ersten Stück?', 'Ich bin zuerst fertig!', 'Lass dir Zeit—es wird dunkel.'], ['Déjà la première pièce ?', 'Je finis avant toi !', 'Prends ton temps, la nuit tombe.'], ['Всё ещё с первой деталью?', 'Я закончу первым!', 'Не спеши — стемнеет.'], ['Vẫn còn miếng đầu à?', 'Tay ta xong trước!', 'Từ từ thôi, trời tối mất.'], ['Masih potongan pertama?', 'Aku selesai duluan!', 'Santai saja, hari mau gelap.'], ['Hâlâ ilk parçada mısın?', 'Ben önce bitiririm!', 'Acele etme, hava kararır.'], ['Wciąż przy pierwszym?', 'Skończę pierwszy!', 'Nie spiesz się, zmierzcha.'], ['Ancora al primo pezzo?', 'Finirò prima io!', 'Con calma, sta facendo buio.'], ['Досі з першою деталлю?', 'Я закінчу першим!', 'Не поспішай — смеркає.'], ['ยังชิ้นแรกอยู่หรือ?', 'มือข้าเสร็จก่อนแน่!', 'ช้าจริง เดี๋ยวก็มืด'], ['ما زلت في القطعة الأولى؟', 'سأنتهي قبلك!', 'على مهلك فالشمس تغرب.']],
    bonus: ['보너스 +{n}', 'Bonus +{n}', 'ボーナス +{n}', '奖励 +{n}', '獎勵 +{n}', 'Bonus +{n}', 'Bônus +{n}', 'Bonus +{n}', 'Bonus +{n}', 'Бонус +{n}', 'Thưởng +{n}', 'Bonus +{n}', 'Bonus +{n}', 'Premia +{n}', 'Bonus +{n}', 'Бонус +{n}', 'โบนัส +{n}', 'مكافأة +{n}'],
    lose: ['상대 장인이 먼저 끝냈다. 이번엔 보너스 없음.', 'The rival finished first—no bonus this time.', '相手の職人が先に終えた。今回はボーナスなし。', '对方工匠先完成了,这次没有奖励。', '對方工匠先完成了,這次沒有獎勵。', 'El rival terminó antes: sin bonus esta vez.', 'O rival terminou primeiro: sem bônus desta vez.', 'Der Rivale war schneller — diesmal kein Bonus.', 'Le rival a fini avant : pas de bonus cette fois.', 'Соперник закончил первым — бонуса нет.', 'Đối thủ xong trước — lần này không có thưởng.', 'Lawan selesai lebih dulu — tanpa bonus.', 'Rakip önce bitirdi — bu sefer bonus yok.', 'Rywal skończył pierwszy — tym razem bez premii.', 'Il rivale ha finito prima: nessun bonus.', 'Суперник закінчив першим — бонусу немає.', 'คู่แข่งเสร็จก่อน ครั้งนี้ไม่มีโบนัส', 'أنهى المنافس أولاً — لا مكافأة هذه المرة.'],
    info: ['설명', 'Info', '説明', '说明', '說明', 'Info', 'Info', 'Info', 'Info', 'Справка', 'Giải thích', 'Info', 'Bilgi', 'Info', 'Info', 'Довідка', 'คำอธิบาย', 'شرح']
  };
  const idx = () => Math.max(0, LANGS.indexOf(LG()) >= 0 ? LANGS.indexOf(LG()) : LANGS.indexOf(LG().split('-')[0]));
  const tx = k => (T[k] || [])[idx()] || (T[k] || [])[1] || '';
  const stat = k => { try { return typeof eff === 'function' ? eff(k) : (G.p.st && G.p.st[k]) || 0; } catch (e) { return 0; } };
  const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
  const rot = (cells, r) => { let c = cells.map(p => p.slice()); for (let i = 0; i < r; i++) c = c.map(([x, y]) => [-y, x]); const mx = Math.min(...c.map(p => p[0])), my = Math.min(...c.map(p => p[1])); return c.map(([x, y]) => [x - mx, y - my]); };
  // ===== 12/08 개정: 「떨어지는 나무 부재 맞추기」 — 판 9×16(10×20 아님), 조각은 장부·턱 있는 각목 7종(2~5칸, 네모 4칸 일곱 조각 세트 아님) =====
  const COLS = 9, ROWS = 16, CELL = 19, GOAL = 8;   // GOAL: 보너스 만점이 되는 짜맞춤(줄) 수
  const PIECES = [
    { n: 'bar2', c: [[0, 0], [1, 0]] },                                   // 짧은 각목
    { n: 'bar3', c: [[0, 0], [1, 0], [2, 0]] },                           // 각목
    { n: 'beam5', c: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]] },          // 긴 들보
    { n: 'corner3', c: [[0, 0], [1, 0], [0, 1]] },                        // 모서리 턱
    { n: 'ell5', c: [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]] },           // 큰 ㄴ 턱
    { n: 'tenon5', c: [[0, 0], [1, 0], [2, 0], [1, 1], [1, 2]] },         // 장부(丁)
    { n: 'notch5', c: [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1]] }          // 홈 파인 턱(凵)
  ];
  const WOOD = ['#c8934a', '#b07a38', '#d9a65e', '#9c6b2e', '#c08a45', '#a97635', '#8f6a3a'];
  const COL = WOOD;
  const key = c => c.map(p => p.join(',')).sort().join(';');
  Object.assign(T, {
    explain: ['나무 부재가 위에서 떨어진다. ←→ 이동 · ↑ 또는 R 돌리기 · ↓ 빨리 내리기. 한 줄이 꽉 차면 짜맞춤 완성으로 사라지고 상품이 늘어난다. 방해는 Space, 막기는 B.', 'Timbers fall from above. ←→ move · ↑ or R rotate · ↓ drop faster. Fill a row to join it—each joined row adds goods. Space jams the rival, B blocks.', '木材が上から落ちてくる。←→移動 · ↑かRで回転 · ↓で加速。一列そろうと組み上がり、品が増える。Spaceで妨害、Bで防ぐ。', '木料从上方落下。←→移动 · ↑或R旋转 · ↓加速。填满一行即拼接完成,货品增加。Space干扰,B格挡。', '木料從上方落下。←→移動 · ↑或R旋轉 · ↓加速。填滿一行即拼接完成,貨品增加。Space干擾,B格擋。', 'Caen piezas de madera. ←→ mover · ↑ o R girar · ↓ bajar rápido. Cada fila completa suma productos. Espacio molesta al rival, B bloquea.', 'Peças de madeira caem. ←→ mover · ↑ ou R girar · ↓ descer rápido. Cada fileira completa rende produtos. Espaço atrapalha o rival, B bloqueia.', 'Holzteile fallen herab. ←→ bewegen · ↑ oder R drehen · ↓ schneller. Jede volle Reihe bringt Ware. Leertaste stört den Rivalen, B wehrt ab.', 'Des pièces de bois tombent. ←→ déplacer · ↑ ou R tourner · ↓ accélérer. Chaque rangée complète donne des produits. Espace gêne le rival, B pare.', 'Сверху падают бруски. ←→ двигать · ↑ или R вращать · ↓ быстрее. Каждый полный ряд даёт товар. Пробел мешает сопернику, B блокирует.', 'Các thanh gỗ rơi xuống. ←→ di chuyển · ↑ hoặc R xoay · ↓ rơi nhanh. Mỗi hàng đầy tăng thêm hàng hóa. Space quấy rối đối thủ, B chặn.', 'Potongan kayu jatuh. ←→ geser · ↑ atau R putar · ↓ turun cepat. Tiap baris penuh menambah barang. Spasi mengganggu lawan, B menangkis.', 'Ahşap parçalar düşer. ←→ hareket · ↑ veya R döndür · ↓ hızlandır. Her dolu sıra ürün kazandırır. Boşluk rakibi rahatsız eder, B savuşturur.', 'Spadają drewniane elementy. ←→ ruch · ↑ lub R obrót · ↓ szybciej. Każdy pełny rząd daje towar. Spacja przeszkadza rywalowi, B blokuje.', 'Cadono pezzi di legno. ←→ muovi · ↑ o R ruota · ↓ scendi veloce. Ogni riga completa dà prodotti. Spazio disturba il rivale, B para.', 'Зверху падають бруски. ←→ рух · ↑ або R обертання · ↓ швидше. Кожен повний ряд дає товар. Пробіл заважає суперникові, B блокує.', 'ชิ้นไม้ตกลงมา ←→ เลื่อน · ↑ หรือ R หมุน · ↓ ลงเร็ว แถวเต็มทุกแถวได้สินค้าเพิ่ม Space รบกวนคู่แข่ง B ป้องกัน', 'تسقط قطع الخشب من الأعلى. ←→ تحريك · ↑ أو R تدوير · ↓ أسرع. كل صف ممتلئ يزيد البضائع. Space يزعج الخصم وB يصدّ.']
  });
  T.hint = Array(18).fill('←→ · ↑ R · ↓ · Space · B');
  T.joined = ['짜맞춤!', 'Joined!', '組めた!', '拼好了!', '拼好了!', '¡Encajado!', 'Encaixou!', 'Gefügt!', 'Assemblé !', 'Собрано!', 'Khớp!', 'Terpasang!', 'Oturdu!', 'Złożone!', 'Incastrato!', 'Складено!', 'ประกอบแล้ว!', 'تم التركيب!'];
  const IMGS = {}; const img = (src) => { if (!IMGS[src]) { const im = new Image(); im.decoding = 'async'; im.src = src; IMGS[src] = im; } const im = IMGS[src]; return im.complete && im.naturalWidth > 0 ? im : null; };
  const myKey = () => { try { return typeof playerPt === 'function' ? playerPt(G.p) : (G.p.sex === 'f' ? 'f_common' : 'm_common'); } catch (e) { return 'm_common'; } };
  const OPP = 'img/mg1208/opp_carpenter.webp';   // 상대 장인 초상: 목수(ally 12/08)
  const CARP = ['목수', 'Carpenter', '大工', '木匠', '木匠', 'Carpintero', 'Carpinteiro', 'Zimmermann', 'Charpentier', 'Плотник', 'Thợ mộc', 'Tukang kayu', 'Marangoz', 'Cieśla', 'Falegname', 'Тесля', 'ช่างไม้', 'نجار'];
  // 소리: WebAudio 합성(대패 슥, 끼움 탁). 게임 소리를 끄면 안 난다.
  let AC = null;
  function sfx(kind) {
    try {
      if (window.AUD && AUD.on === false) return; AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
      const t = AC.currentTime, vol = 0.1;
      if (kind === 'plane') { const len = 0.35, b = AC.createBuffer(1, AC.sampleRate * len, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); const s = AC.createBufferSource(); s.buffer = b; const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(3200, t + len); const g = AC.createGain(); g.gain.value = vol * 1.4; s.connect(f); f.connect(g); g.connect(AC.destination); s.start(t); }
      else { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'square'; o.frequency.setValueAtTime(kind === 'lock' ? 180 : 120, t); o.frequency.exponentialRampToValueAtTime(60, t + 0.08); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.1); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + 0.12); }
    } catch (e) { }
  }
  function drawWoodCell(g, x, y, col, edge) { g.fillStyle = col; g.fillRect(x, y, CELL - 1, CELL - 1); g.strokeStyle = 'rgba(60,35,12,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 2, y + 5.5); g.lineTo(x + CELL - 3, y + 6.5); g.moveTo(x + 2, y + 11.5); g.lineTo(x + CELL - 3, y + 10.5); g.moveTo(x + 2, y + 15.5); g.lineTo(x + CELL - 3, y + 15); g.stroke(); g.strokeStyle = edge || '#3a2610'; g.lineWidth = 1.5; g.strokeRect(x + 0.5, y + 0.5, CELL - 2, CELL - 2); }
  /** opt: { seconds, label, grade(0~3 상대 실력), n2(만들 개수, 보너스 계산용), noSession } → { bonus, placed(=짜맞춤 줄 수), acc, rate, won, foe } | null(건너뜀) */
  async function play(opt) {
    const o = opt || {}, M = window.Minigame1207; if (!M || !M.session) return null;
    const s = M.session({ title: tx('title'), opp: 'crowd' }); if (!s) return null;
    return await new Promise(resolve => {
      const cra = stat('cra'), intel = stat('int'), skill = Math.min(1, (cra + intel) / 200), secBase = +o.seconds > 5 ? +o.seconds : BASE_SEC;
      const SEC = secBase * (1 + 0.3 * skill), grade = Math.max(0, Math.min(3, o.grade | 0));
      const rnd = mulberry((Date.now() & 0xffff) + 31);
      const wrap = document.createElement('div'); wrap.style.cssText = 'position:relative;width:100%;max-width:' + W + 'px;margin:0 auto;user-select:none;touch-action:none'; if (/^ar/.test(LG())) wrap.dir = 'rtl';
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.style.cssText = 'display:block;margin:0 auto;width:auto;height:auto;max-width:100%;max-height:calc(100vh - 150px);background:#2a1d10;border-radius:6px'; wrap.appendChild(cv);
      const info = document.createElement('button'); info.textContent = '? ' + tx('info'); info.style.cssText = 'position:absolute;right:6px;top:6px;font-size:12px;padding:2px 8px;opacity:.9'; wrap.appendChild(info);
      const ex = document.createElement('div'); ex.style.cssText = 'display:none;position:absolute;left:8%;right:8%;top:14%;background:rgba(30,20,10,.94);color:#f6e7c4;padding:10px 12px;border-radius:6px;font-size:13px;line-height:1.5'; ex.textContent = tx('explain') + '\n' + tx('hint'); ex.style.whiteSpace = 'pre-line'; wrap.appendChild(ex);
      info.addEventListener('click', e => { e.stopPropagation(); ex.style.display = ex.style.display === 'none' ? 'block' : 'none'; });
      s.body.appendChild(wrap); const g = cv.getContext('2d');
      // ---- 판 상태 ----
      const board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));   // 칸: 색 문자열 | null
      let cur = null, nextIdx = Math.floor(rnd() * PIECES.length), lines = 0, gameOver = false, done = false, raf = 0, last = performance.now();
      let fall = 0, gauge = 0, foeLines = 0, foeJamAt = 14 + rnd() * 8, warnAt = -9, warnT = -9, blockedMsgT = -9, jamMsgT = -9, taunt = '', tauntT = -9, lastTauntAt = -9, flashRows = [], flashT = -9, softDrop = false, wrong = 0, chips = [], joinT = -9, angryT = -9;
      const t0 = performance.now(), now = () => (performance.now() - t0) / 1000;
      const foeEvery = Math.max(6, (SEC / GOAL) * (1.25 - 0.07 * grade));   // 상대 장인은 이 간격마다 한 줄
      const foeCols = Array(COLS).fill(0), foeSeed = mulberry(7 + grade * 13);
      const interval = () => Math.max(0.12, 0.75 - lines * 0.04 - now() / SEC * 0.25);
      const fits = (cells, px, py) => cells.every(([cx, cy]) => { const x = px + cx, y = py + cy; return x >= 0 && x < COLS && y < ROWS && (y < 0 || !board[y][x]); });
      function spawn() {
        const idx = nextIdx; nextIdx = Math.floor(rnd() * PIECES.length); const P = PIECES[idx], cells = P.c, w = Math.max(...cells.map(p => p[0])) + 1;
        cur = { idx, cells, x: Math.floor((COLS - w) / 2), y: -Math.max(...cells.map(p => p[1])) - 1 + 1 }; cur.y = 0;
        if (!fits(cur.cells, cur.x, cur.y)) { gameOver = true; }
      }
      function lockPiece() {
        for (const [cx, cy] of cur.cells) { const y = cur.y + cy, x = cur.x + cx; if (y >= 0) board[y][x] = WOOD[cur.idx]; else gameOver = true; }
        sfx('lock'); const full = []; for (let y = 0; y < ROWS; y++) if (board[y].every(Boolean)) full.push(y);
        if (full.length) { flashRows = full; flashT = now(); joinT = now(); sfx('plane'); for (const y of full) for (let k = 0; k < 16; k++) chips.push({ x: BX + Math.random() * COLS * CELL, y: BY + y * CELL + CELL / 2, vx: (Math.random() - 0.5) * 140, vy: -40 - Math.random() * 110, life: 0.8 + Math.random() * 0.4, a: 0, c: WOOD[Math.floor(Math.random() * WOOD.length)] }); lines += full.length; gauge = Math.min(1, gauge + 0.34 * full.length); for (const y of full) { board.splice(y, 1); board.unshift(Array(COLS).fill(null)); } }
        else wrong++;
        cur = null; spawn();
      }
      const move = dx => { if (cur && fits(cur.cells, cur.x + dx, cur.y)) cur.x += dx; };
      const turn = () => { if (!cur) return; const c = rot(cur.cells, 1); for (const k of [0, -1, 1, -2, 2]) if (fits(c, cur.x + k, cur.y)) { cur.cells = c; cur.x += k; return; } };
      const drop1 = () => { if (!cur) return; if (fits(cur.cells, cur.x, cur.y + 1)) { cur.y++; return true; } lockPiece(); return false; };
      function jamFoe() { if (gauge < 0.34) return; gauge -= 0.34; foeLines = Math.max(0, foeLines - 0); foeNextAt += foeEvery * 0.5; jamMsgT = now(); angryT = now(); try { if (window.MGAngry) MGAngry.sound('m'); } catch (e) { } }   // 상대 판에 나뭇조각 하나 → 상대가 한 줄 늦어진다
      function block() { const t = now(); if (warnAt > 0 && t >= warnAt - 0.05 && t <= warnAt + 0.6) { warnAt = -9; blockedMsgT = t; } }
      let foeNextAt = foeEvery;
      const finish = ok => { if (done) return; done = true; cancelAnimationFrame(raf); document.removeEventListener('keydown', onKey, true); document.removeEventListener('keyup', onKeyUp, true); try { offT(); } catch (e) { } off(); try { s.close(); } catch (e) { } if (!ok) return resolve(null);
        const won = lines >= foeLines && lines > 0, acc = lines + wrong > 0 ? lines / (lines + wrong) : 0, rate = Math.max(0, Math.min(1, lines / GOAL)), n2 = Math.max(1, +o.n2 || 1), bonus = won ? Math.round(n2 * rate * BONUS_MAX) : 0;
        resolve({ bonus, placed: lines, acc, rate, won, foe: foeLines }); };
      const off = s.onAbort(() => finish(false));
      const onKey = e => { const k = (e.key || '').toLowerCase(); if (done) return;
        if (k === 'arrowleft' || k === 'a') { e.preventDefault(); e.stopPropagation(); move(-1); } else if (k === 'arrowright' || k === 'd') { e.preventDefault(); e.stopPropagation(); move(1); }
        else if (k === 'arrowup' || k === 'r' || k === 'w') { e.preventDefault(); e.stopPropagation(); turn(); } else if (k === 'arrowdown' || k === 's') { e.preventDefault(); e.stopPropagation(); softDrop = true; }
        else if (k === ' ' || k === 'spacebar') { e.preventDefault(); e.stopPropagation(); jamFoe(); } else if (k === 'b') { e.preventDefault(); e.stopPropagation(); block(); } };
      const onKeyUp = e => { const k = (e.key || '').toLowerCase(); if (k === 'arrowdown' || k === 's') softDrop = false; };
      document.addEventListener('keydown', onKey, true); document.addEventListener('keyup', onKeyUp, true);
      const offT = window.MGTouch ? MGTouch.show(['left', 'right', 'up', 'down', 'jam', 'block']) : () => {};   // 12/08 휴대폰 손가락 단추(설계7 mgtouch1208)
      // 마우스·터치: 왼쪽 1/3 = 왼쪽, 오른쪽 1/3 = 오른쪽, 가운데 = 돌리기, 아래로 끌기 = 빨리
      let dn = null; const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
      cv.addEventListener('pointerdown', e => { dn = pos(e); }); cv.addEventListener('pointerup', e => { if (!dn) return; const [x, y] = pos(e); if (y - dn[1] > 30) { while (cur && drop1() && fits(cur.cells, cur.x, cur.y + 1)) { } } else if (x < BX) move(-1); else if (x < BX + COLS * CELL / 2 - 20) move(-1); else if (x > BX + COLS * CELL) { if (x > W - 120 && y > H - 60) jamFoe(); else move(1); } else turn(); dn = null; });
      const BX = 104, BY = 34, FX = W - 104 - COLS * CELL;   // 12/08 사용자: 초상을 구석에 크게 → 판 두 개를 안쪽으로(칸 크기 19 그대로)
      spawn(); window.MGWood1208._st = () => ({ lines, foeLines, gauge, board, cur, gameOver });
      function frame() {
        if (done) return; const t = now(), nowMs = performance.now(), dt = Math.min(0.1, (nowMs - last) / 1000); last = nowMs;
        fall += dt; const iv = softDrop ? 0.05 : interval(); while (fall >= iv && !gameOver) { fall -= iv; drop1(); }
        while (t >= foeNextAt && foeLines < GOAL * 2) { foeLines++; foeNextAt += foeEvery; for (let i = 0; i < COLS; i++) foeCols[i] = Math.floor(foeSeed() * 8); }
        if (t >= foeJamAt && warnAt < 0) { warnAt = t + 1; warnT = t; }
        if (warnAt > 0 && t > warnAt + 0.6) { warnAt = -9; foeJamAt = t + 12 + rnd() * 10 - grade * 1.5; const x = Math.floor(rnd() * COLS); let y = 0; while (y < ROWS && !board[y][x]) y++; if (y > 0) board[y - 1][x] = '#6b5230'; }   // 막지 못하면 내 판에 나뭇조각 하나
        if (blockedMsgT > 0 && t - blockedMsgT < 0.1) foeJamAt = t + 12 + rnd() * 10 - grade * 1.5;
        if (lines < foeLines - 1 && t - lastTauntAt > 7 && t > 6) { lastTauntAt = t; taunt = (T.taunt[idx()] || T.taunt[1])[Math.floor(rnd() * 3)]; tauntT = t; }
        // ---- 그리기 ----
        g.fillStyle = '#2a1d10'; g.fillRect(0, 0, W, H); const bgIm = img('img/mg1208/pd_wood_bg.webp'); if (bgIm) { const k = Math.max(W / bgIm.naturalWidth, H / bgIm.naturalHeight); g.drawImage(bgIm, (W - bgIm.naturalWidth * k) / 2, (H - bgIm.naturalHeight * k) / 2, bgIm.naturalWidth * k, bgIm.naturalHeight * k); } g.fillStyle = 'rgba(20,12,4,.45)'; g.fillRect(0, 0, W, H);
        g.fillStyle = 'rgba(58,40,20,.8)'; g.fillRect(BX - 6, BY - 6, COLS * CELL + 12, ROWS * CELL + 12); g.fillRect(FX - 6, BY - 6, COLS * CELL + 12, ROWS * CELL + 12);
        g.fillStyle = 'rgba(26,16,8,.62)'; g.fillRect(BX, BY, COLS * CELL, ROWS * CELL); g.fillRect(FX, BY, COLS * CELL, ROWS * CELL);
        for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (board[y][x]) drawWoodCell(g, BX + x * CELL, BY + y * CELL, board[y][x]);
        if (cur) { let gy = cur.y; while (fits(cur.cells, cur.x, gy + 1)) gy++; for (const [cx, cy] of cur.cells) { g.strokeStyle = 'rgba(255,240,200,.35)'; g.strokeRect(BX + (cur.x + cx) * CELL + 1, BY + (gy + cy) * CELL + 1, CELL - 3, CELL - 3); } for (const [cx, cy] of cur.cells) if (cur.y + cy >= 0) drawWoodCell(g, BX + (cur.x + cx) * CELL, BY + (cur.y + cy) * CELL, WOOD[cur.idx], '#fff6c8'); }
        if (t - flashT < 0.35) { g.fillStyle = 'rgba(255,240,180,.55)'; for (const y of flashRows) g.fillRect(BX, BY + y * CELL, COLS * CELL, CELL); }
        // 상대 판: 쌓인 높이(시간에 따라 흔들림)
        for (let x = 0; x < COLS; x++) { const hh = 1 + ((foeCols[x] + Math.floor(t * 0.3 + x)) % 4) + Math.min(3, foeLines % 3); for (let k = 0; k < hh; k++) drawWoodCell(g, FX + x * CELL, BY + (ROWS - 1 - k) * CELL, WOOD[(x + k) % WOOD.length], '#3a2610'); }
        // 가운데: 시간·다음 조각·점수·방해 게이지
        g.textAlign = 'center'; g.fillStyle = '#ffe08a'; g.font = 'bold 18px sans-serif'; g.fillText(Math.max(0, Math.ceil(SEC - t)) + 's', W / 2, 30);
        g.font = 'bold 18px sans-serif'; g.fillText(String(lines), BX + COLS * CELL / 2, 24); g.fillText(String(foeLines), FX + COLS * CELL / 2, 24);
        const face = (k, x, col, label, shake) => { const fw = 90, fh = 111, fy = 40, im = img(String(k).indexOf('/') >= 0 ? k : 'img/pt_' + k + '.webp'); g.save(); g.fillStyle = 'rgba(20,12,6,.75)'; g.fillRect(x - 3 + shake, fy - 3, fw + 6, fh + 6); if (im) { const sc = Math.max(fw / im.naturalWidth, fh / im.naturalHeight); g.beginPath(); g.rect(x + shake, fy, fw, fh); g.clip(); g.drawImage(im, x + shake + (fw - im.naturalWidth * sc) / 2, fy, im.naturalWidth * sc, im.naturalHeight * sc); } g.restore(); g.lineWidth = 3; g.strokeStyle = col; g.strokeRect(x + shake - 1, fy - 1, fw + 2, fh + 2); g.fillStyle = col; g.fillRect(x + shake - 3, fy + fh + 2, fw + 6, 20); g.fillStyle = '#fff'; g.font = 'bold 12px sans-serif'; g.textAlign = 'center'; g.fillText(String(label || '').slice(0, 10), x + shake + fw / 2, fy + fh + 17); };
        const ak = (t - angryT) / 0.9, ash = window.MGAngry && ak >= 0 && ak < 1 ? MGAngry.shake(ak) : 0; let myName = ''; try { myName = G.p.name || ''; } catch (e) { } let oppName = ''; oppName = CARP[Math.max(0, LANGS.indexOf(LG()))] || CARP[1];
        face(myKey(), 8, '#5b8def', myName, 0); face(OPP, W - 8 - 90, '#e0574a', oppName, ash); if (window.MGAngry && ak >= 0 && ak < 1) MGAngry.canvas(g, W - 8 - 90 + ash, 40, 90, 111, ak);
        g.textAlign = 'center';
        const nc = PIECES[nextIdx].c; for (const [cx, cy] of nc) drawWoodCell(g, W / 2 - 40 + cx * 16 - 0, 170 + cy * 16, WOOD[nextIdx], '#3a2610');
        g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(W / 2 - 50, H - 70, 100, 12); g.fillStyle = gauge >= 0.34 ? '#7dff99' : '#99aaaa'; g.fillRect(W / 2 - 50, H - 70, 100 * gauge, 12); g.fillStyle = 'rgba(255,240,200,.8)'; g.font = '12px sans-serif'; g.fillText('🪵 Space', W / 2, H - 76);
        
        if (warnAt > 0) { g.fillStyle = '#ffd0a0'; g.font = 'bold 15px sans-serif'; g.fillText('🪵 → B !', W / 2, H - 100); }
        if (t - blockedMsgT < 1) { g.fillStyle = '#9cffb0'; g.font = 'bold 16px sans-serif'; g.fillText('B ✔', W / 2, H - 120); }
        if (t - jamMsgT < 1) { g.fillStyle = '#ffe08a'; g.font = 'bold 16px sans-serif'; g.fillText('🪵 ✔', W / 2, H - 120); }
        for (const c of chips) { c.life -= dt; c.vy += 260 * dt; c.x += c.vx * dt; c.y += c.vy * dt; if (c.life > 0) { g.fillStyle = c.c; g.fillRect(c.x, c.y, 4, 3); } } chips = chips.filter(c => c.life > 0);
        if (t - joinT < 0.9) { g.save(); g.globalAlpha = 1 - (t - joinT) / 0.9; g.fillStyle = '#ffe9a0'; g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 6; g.font = 'bold 22px sans-serif'; g.textAlign = 'center'; g.fillText(tx('joined'), BX + COLS * CELL / 2, H * 0.45 - (t - joinT) * 30); g.restore(); }
        if (t - tauntT < 3.2 && taunt) { g.fillStyle = 'rgba(250,238,210,.95)'; g.fillRect(W * 0.5 - 70, H * 0.4, 140, 56); g.fillStyle = '#4a2c10'; g.font = 'bold 12px sans-serif'; const parts = taunt.length > 14 ? [taunt.slice(0, Math.ceil(taunt.length / 2)), taunt.slice(Math.ceil(taunt.length / 2))] : [taunt]; parts.forEach((p, i) => g.fillText(p, W / 2, H * 0.4 + 22 + i * 16)); }
        if (gameOver || t >= SEC) { finish(true); return; } raf = requestAnimationFrame(frame);
      }
      frame();
    }).finally(() => { });
  }
  /* ---- 공방 「제조」 창에 끼우기: craftWin 을 한 겹 싸서, 「N개 만들기」 단추를 누르면(캡처 단계) 한 판 → 원래 처리 → 생산된 뒤 보너스 개수를 더한다 ---- */
  let busy = false, lastC = null;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  function attach() {
    const win = document.getElementById('win'); if (!win) return;
    win.querySelectorAll('[data-c]').forEach(btn => {
      if (btn.__mgw) return; btn.__mgw = true;
      btn.addEventListener('click', async e => {
        if (btn.__pass) { btn.__pass = false; return; }
        e.stopImmediatePropagation(); e.preventDefault(); if (busy || btn.disabled) return; busy = true;
        try {
          const t = TECH[btn.dataset.c], name = t && t.prod && t.prod.n, p = G.p, m = (btn.textContent || '').match(/\d+/), n2 = m ? +m[0] : 1;
          const before = (p.prods && p.prods[name]) || 0; let bonus = 0;
          try { bonus = await run(t, n2) || 0; } catch (er) { bonus = 0; }
          let b2 = btn;   // 미니게임 창이 공방 창을 덮었으면 단추가 사라진다 → 공방 창을 다시 열어 같은 단추를 찾는다
          if (!b2.isConnected) { try { if (typeof window.craftWin === 'function') window.craftWin(lastC, false); } catch (er) { } await sleep(200); b2 = document.querySelector('#win [data-c="' + btn.dataset.c + '"]') || null; if (b2) { b2.__mgw = true; } }
          for (let k = 0; k < 25 && typeof UI !== 'undefined' && UI.busy; k++) await sleep(120);   // 미니게임 창이 닫히며 잡고 있던 busy 가 풀릴 때까지
          b2.__pass = true; b2.click();   // 원래 만들기 처리
          for (let i = 0; i < 80; i++) { await sleep(100); if (((p.prods && p.prods[name]) || 0) > before) { if (bonus > 0) { p.prods[name] += bonus; try { G.news.push(API.bonusLine(bonus) + ' · ' + name); if (typeof refresh === 'function') refresh(); } catch (er) { } } break; } }
        } finally { busy = false; }
      }, true);
    });
  }
  function hook() {
    try {
      if (typeof craftWin !== 'function' || craftWin.__mgwood) return;
      const orig = craftWin, w = function (c, home) { const r = orig.apply(this, arguments); if (!home) { lastC = c; setTimeout(attach, 0); } return r; }; w.__mgwood = true; window.craftWin = w;
    } catch (e) { /* 맞지 않으면 원래대로 */ }
  }
  async function run(t, n2) {   // craftWin 에서 부름: 주인 대사 → 한 판 → 보너스 개수(건너뛰면 0)
    try { if (typeof say === 'function') await say(tx('owner')); } catch (e) { }
    const r = await play({ n2, grade: Math.min(3, Math.floor((((typeof G !== 'undefined' && G.p && G.p.prods) ? 0 : 0) + (Math.random() * 2)))) });
    if (r && r.won === false) { try { if (typeof say === 'function') await say(tx('lose')); } catch (e) { } }
    return r ? r.bonus : 0;
  }
  const API = { play, run, bonusLine: n => tx('bonus').replace('{n}', n), hook, consts: { N, BASE_SEC } }; window.MGWood1208 = API; API._cells = p => rot(p.cells, p.rot);
  hook(); setTimeout(hook, 1500); setTimeout(hook, 5000);   // 묶음이 늦게 올라와도 한 번 더
})();
