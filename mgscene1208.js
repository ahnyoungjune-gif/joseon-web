/* ==== mgscene1208.js (12/08 설계7, 사용자: 「미니게임이 다 똑같잖아. 적어도 그 종목에 그림이라도 그릴 것이지」) ====
   미니게임 공통 틀(minigame1207.js)의 「종목 무대」. 종목마다 그 종목다운 화면과 손맛으로 돌린다.
   - 약속: Minigame1207 의 timingBar·reaction·mash·sequence 가 부를 때 window.MGScene1208.take(kind, s, o) 를 먼저 묻는다.
     그 종목 그림이 다 있으면 무대 함수를 돌려주고(0~1 점수 | null=건너뛰기), 없으면 null → 옛 화면 그대로.
     battle·quiz·choice(o.scene) 는 deco(kind, s, o) 로 위에 그림 무대만 얹는다(계산은 그대로).
   - 그림은 이미지 모델이 그린 파일만 쓴다(코드로 그림을 그리지 않는다). 있는 파일 목록 = mgart1208.js(window.MGART1208, 도구가 폴더를 읽어 만든다)
     → 목록에 없는 그림은 아예 부르지 않는다(404 없음). 그림 이름·크기·설명은 아래 ART 표 = 그림요청서의 원본.
   - 점수는 0~1 로 같고, 결과·보상·건너뛰기·도발 더빙은 부르는 쪽 그대로. 무대에서 오류가 나면 옛 화면으로 떨어진다.
   - 종목: 활쏘기(목전 240보·철전 80보, 경국대전 무과) · 기사 · 기창 · 격구 · 조총(장전 손동작 + 30/60/100보) · 맨손 격투(12/11 씨름 대신 — fist1211.js 가 그림, 여기는 SCENES.fist 연결만) · 장터 흥정 ·
           생산(대장간 망치질·짐 나르기·도끼질/톱질·베 짜기·물레·약 썰기/달이기·주막 국밥 나르기) · 사냥(숲·짐승) · 공무(모내기·조련·몰이·둑 쌓기) ·
           유학 배틀/실학 시험/주막 손님(그림 무대). 공연·사물놀이 리듬은 mgrhythm1208.js(설계2b)로 넘긴다.
   minigame1207.js 뒤, mgart1208.js 뒤에 불러야 한다. 글 18개 언어. */
(function () {
'use strict';
const MG = () => window.Minigame1207;
const DIR = 'img/mg1208/';
const W = 1280, H = 720, DECO_H = 500;
const LOAD_TIMEOUT_MS = 7000;   // 12/08: 2.5초 안에 못 받으면 옛 막대 화면으로 넘어가 그림이 빠져 보였음 → 7초(그동안 「…」), 그림도 webp 로 가볍게
const KEYP = [' ', 'Enter', 'Spacebar'];
const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
const AIM_KEY_SPEED = 520;          // 화살표 조준 속도(px/초)
const ROUND_TIMEOUT_S = 10;         // 한 번 쏘기 제한(조준 시간 포함)
const SHOW_S = 1.1;                 // 맞은 자리 보여 주는 시간
const REACT_FAST_S = 0.22, REACT_WAIT = [0.9, 2.6];
const BAR_IN_ZONE_MIN = 0.5;
const TWO_PI = Math.PI * 2;
const FX = { arrow: 'bt_arrows', gun: 'bt_gun', anvil: 'sfx_anvil', chop: 'sfx_chop', coins: 'sfx_coins', crowd: 'sfx_crowd', horse: 'bt_horse', craft: 'sfx_craft' };

/* ---------- 글 (ko|en|ja|zh-CN|zh-TW|es|pt|de|fr|ru|vi|id|tr|pl|it|uk|th|ar) ---------- */
const TXT = {
 sc_aim:'끌거나 화살표로 조준 · 누르고 있으면 당기고, 떼면 쏜다|Drag or use arrows to aim · hold to draw, release to shoot|ドラッグか矢印で狙う・押し続けて引き、離して射る|拖动或用方向键瞄准 · 按住拉弓，松开放箭|拖曳或用方向鍵瞄準 · 按住拉弓，放開射箭|Arrastra o usa las flechas para apuntar · mantén para tensar, suelta para disparar|Arraste ou use as setas para mirar · segure para puxar, solte para atirar|Ziehen oder Pfeiltasten zum Zielen · halten zum Spannen, loslassen zum Schießen|Glissez ou flèches pour viser · maintenez pour bander, relâchez pour tirer|Целься мышью или стрелками · держи, чтобы натянуть, отпусти — выстрел|Kéo hoặc dùng phím mũi tên để ngắm · giữ để kéo dây, thả để bắn|Seret atau panah untuk membidik · tahan untuk menarik, lepas untuk menembak|Sürükle ya da oklarla nişan al · basılı tut gerdir, bırak at|Przeciągnij lub strzałki, by celować · przytrzymaj, by naciągnąć, puść, by strzelić|Trascina o usa le frecce per mirare · tieni premuto per tendere, rilascia per tirare|Цілься мишею або стрілками · тримай — натягнути, відпусти — постріл|ลากหรือใช้ปุ่มลูกศรเล็ง · กดค้างเพื่อง้าง ปล่อยเพื่อยิง|اسحب أو استخدم الأسهم للتصويب · اضغط مطوّلًا للشدّ وأفلت للرمي|खींचकर या तीर कुंजियों से निशाना लगाएँ · दबाए रखने पर प्रत्यंचा खिंचेगी, छोड़ने पर तीर छूटेगा|Drag or use arrows to aim · hold to draw, release to shoot|Drag or use arrows to aim · hold to draw, release to shoot|Drag or use arrows to aim · hold to draw, release to shoot|Drag or use arrows to aim · hold to draw, release to shoot|Drag or use arrows to aim · hold to draw, release to shoot|Drag or use arrows to aim · hold to draw, release to shoot|Drag or use arrows to aim · hold to draw, release to shoot',
 sc_wind:'바람을 보고 바람 반대쪽으로 비껴 겨눈다|Read the wind flag and aim into the wind|風の旗を見て、風上へずらして狙う|看风旗，往逆风方向偏着瞄|看風旗，往逆風方向偏著瞄|Mira la bandera y apunta contra el viento|Veja a bandeira e mire contra o vento|Achte auf die Windfahne und halte gegen den Wind|Lisez le fanion et visez contre le vent|Смотри на флаг и бери поправку против ветра|Nhìn cờ gió, ngắm lệch về phía ngược gió|Lihat bendera angin, bidik melawan arah angin|Rüzgâr bayrağına bak, rüzgâra karşı nişan al|Patrz na chorągiewkę i celuj pod wiatr|Guarda la bandiera e mira controvento|Дивись на прапорець і бери поправку проти вітру|ดูธงลม แล้วเล็งเผื่อสวนลม|انظر إلى راية الريح وصوّب عكس اتجاهها|हवा देखकर उसके विपरीत दिशा में थोड़ा हटकर निशाना लगाएँ|Read the wind flag and aim into the wind|Read the wind flag and aim into the wind|Read the wind flag and aim into the wind|Read the wind flag and aim into the wind|Read the wind flag and aim into the wind|Read the wind flag and aim into the wind|Read the wind flag and aim into the wind',
 sc_dist:'{d}보|{d} paces|{d}歩|{d}步|{d}步|{d} pasos|{d} passos|{d} Schritt|{d} pas|{d} шагов|{d} bước|{d} langkah|{d} adım|{d} kroków|{d} passi|{d} кроків|{d} ก้าว|{d} خطوة|{d} कदम|{d} paces|{d} paces|{d} paces|{d} paces|{d} paces|{d} paces|{d} paces',
 sc_power:'당김|Draw|引き|拉力|拉力|Tensión|Tensão|Zug|Tension|Натяг|Lực kéo|Tarikan|Germe|Naciąg|Tensione|Натяг|แรงง้าง|الشدّ|खिंचाव|Draw|Draw|Draw|Draw|Draw|Draw|Draw',
 sc_hong:'홍심!|Bullseye!|紅心！|红心！|紅心！|¡Diana!|Na mosca!|Ins Schwarze!|En plein cœur !|В яблочко!|Hồng tâm!|Tepat di tengah!|Tam isabet!|W dziesiątkę!|Centro!|У яблучко!|กลางเป้า!|في المركز!|ठीक बीच में!|Bullseye!|Bullseye!|Bullseye!|Bullseye!|Bullseye!|Bullseye!|Bullseye!',
 sc_gwan:'관중!|Hit!|的中！|中靶！|中靶！|¡Blanco!|Acertou!|Treffer!|Touché !|Попал!|Trúng đích!|Kena!|İsabet!|Trafiony!|Colpito!|Влучив!|เข้าเป้า!|إصابة!|निशाना लगा!|Hit!|Hit!|Hit!|Hit!|Hit!|Hit!|Hit!',
 sc_miss:'빗나갔다|Missed|外れた|没射中|沒射中|Fallaste|Errou|Daneben|Raté|Мимо|Trượt rồi|Meleset|Iska|Pudło|Mancato|Мимо|พลาด|أخطأت|निशाना चूक गया|Missed|Missed|Missed|Missed|Missed|Missed|Missed',
 sc_jav:'←→ 번갈아 눌러 달리고, 선 앞에서 Enter·클릭을 길게 눌러 각도를 올렸다 떼어 던진다 — 선을 넘으면 반칙|Alternate ←→ to run, then hold Enter or click before the line to raise the angle and release to throw — crossing the line is a foul|←→を交互に押して走り、線の手前でEnter・クリックを長押しして角度を上げ、離して投げる — 線を越えたら反則|交替按←→助跑，在线前长按回车或点击抬高角度，松开投出——越线犯规|交替按←→助跑，在線前長按Enter或點擊抬高角度，放開投出——越線犯規|Alterna ←→ para correr; antes de la línea mantén Intro o clic para subir el ángulo y suelta para lanzar — pisar la línea es falta|Alterne ←→ para correr; antes da linha segure Enter ou clique para subir o ângulo e solte para lançar — passar a linha é falta|←→ abwechselnd zum Anlauf, vor der Linie Eingabe oder Klick halten für den Winkel, loslassen zum Werfen — Übertreten ist ein Foul|Alterne ←→ pour courir, avant la ligne maintiens Entrée ou clic pour lever l’angle et relâche pour lancer — mordre la ligne est une faute|Чередуй ←→ для разбега, перед линией держи Enter или клик для угла и отпусти — заступ за линию это фол|Bấm xen kẽ ←→ để chạy, trước vạch giữ Enter hoặc nhấp để nâng góc rồi thả để ném — vượt vạch là phạm quy|Tekan ←→ bergantian untuk berlari, sebelum garis tahan Enter atau klik untuk menaikkan sudut lalu lepas — melewati garis itu pelanggaran|Koşmak için ←→ sırayla bas, çizgiden önce Enter ya da tıklamayı basılı tutup açıyı yükselt, bırakıp at — çizgiyi geçmek faul|Naprzemiennie ←→ by biec, przed linią przytrzymaj Enter lub klik, by podnieść kąt, i puść — przekroczenie linii to faul|Alterna ←→ per correre, prima della linea tieni premuto Invio o clic per alzare l’angolo e rilascia per lanciare — superare la linea è fallo|Чергуй ←→ для розбігу, перед лінією тримай Enter або клік для кута й відпусти — заступ за лінію це фол|กด ←→ สลับกันเพื่อวิ่ง ก่อนถึงเส้นกด Enter หรือคลิกค้างเพื่อยกมุมแล้วปล่อยพุ่ง — เหยียบเส้นฟาวล์|بدّل ←→ للركض، وقبل الخط اضغط Enter أو انقر مطولًا لرفع الزاوية ثم أفلت لترمي — تجاوز الخط خطأ|दौड़ने के लिए ←→ बारी-बारी दबाएँ, रेखा से पहले Enter या क्लिक दबाए रखकर कोण बढ़ाएँ, फिर छोड़कर फेंकें — रेखा पार करना फ़ाउल है|Alternate ←→ to run, then hold Enter or click before the line to raise the angle and release to throw — crossing the line is a foul|Alternate ←→ to run, then hold Enter or click before the line to raise the angle and release to throw — crossing the line is a foul|Alternate ←→ to run, then hold Enter or click before the line to raise the angle and release to throw — crossing the line is a foul|Alternate ←→ to run, then hold Enter or click before the line to raise the angle and release to throw — crossing the line is a foul|Alternate ←→ to run, then hold Enter or click before the line to raise the angle and release to throw — crossing the line is a foul|Alternate ←→ to run, then hold Enter or click before the line to raise the angle and release to throw — crossing the line is a foul|Alternate ←→ to run, then hold Enter or click before the line to raise the angle and release to throw — crossing the line is a foul',
 sc_jav_foul:'반칙!|Foul!|反則！|犯规！|犯規！|¡Falta!|Falta!|Foul!|Faute !|Фол!|Phạm quy!|Pelanggaran!|Faul!|Faul!|Fallo!|Фол!|ฟาวล์!|خطأ!|फ़ाउल!|Foul!|Foul!|Foul!|Foul!|Foul!|Foul!|Foul!',
 sc_jav_dist:'{d}보|{d} paces|{d}歩|{d}步|{d}步|{d} pasos|{d} passos|{d} Schritt|{d} pas|{d} шагов|{d} bước|{d} langkah|{d} adım|{d} kroków|{d} passi|{d} кроків|{d} ก้าว|{d} خطوة|{d} कदम|{d} paces|{d} paces|{d} paces|{d} paces|{d} paces|{d} paces|{d} paces',
 sc_jav_speed:'속도|Speed|速さ|速度|速度|Velocidad|Velocidade|Tempo|Vitesse|Скорость|Tốc độ|Kecepatan|Hız|Prędkość|Velocità|Швидкість|ความเร็ว|السرعة|गति|Speed|Speed|Speed|Speed|Speed|Speed|Speed',
 sc_gisa2:'말은 저절로 달린다 — 고리가 과녁 크기와 맞을 때 누른다 · 엔터·클릭·터치|Your horse runs by itself — press when the ring matches the target · Enter, click or tap|馬は自然に走る — 輪が的の大きさと重なった時に押す · Enter・クリック・タップ|马会自己跑——圆圈和靶子一样大时按下 · 回车、点击或轻触|馬會自己跑——圓圈和靶子一樣大時按下 · Enter、點擊或輕觸|El caballo corre solo: pulsa cuando el anillo coincida con la diana · Intro, clic o toque|O cavalo corre sozinho: aperte quando o anel ficar do tamanho do alvo · Enter, clique ou toque|Das Pferd läuft von selbst — drück, wenn der Ring die Scheibe trifft · Eingabe, Klick oder Tippen|Le cheval court tout seul : appuie quand l’anneau épouse la cible · Entrée, clic ou toucher|Конь скачет сам — жми, когда кольцо совпадёт с мишенью · Enter, клик или касание|Ngựa tự chạy — bấm khi vòng khớp với bia · Enter, nhấp hoặc chạm|Kuda berlari sendiri — tekan saat lingkaran pas dengan sasaran · Enter, klik atau ketuk|At kendi koşar — halka hedefle aynı boya gelince bas · Enter, tıkla ya da dokun|Koń biegnie sam — naciśnij, gdy pierścień zrówna się z tarczą · Enter, klik lub dotyk|Il cavallo corre da solo: premi quando l’anello coincide col bersaglio · Invio, clic o tocco|Кінь скаче сам — тисни, коли кільце збіжиться з мішенню · Enter, клік або дотик|ม้าวิ่งเอง — กดเมื่อวงตรงกับเป้า · Enter คลิก หรือแตะ|الحصان يجري وحده — اضغط حين تطابق الحلقة الهدف · Enter أو نقر أو لمس|घोड़ा अपने-आप दौड़ता है — घेरा लक्ष्य के आकार से मेल खाए तो दबाएँ · Enter·क्लिक·टच|Your horse runs by itself — press when the ring matches the target · Enter, click or tap|Your horse runs by itself — press when the ring matches the target · Enter, click or tap|Your horse runs by itself — press when the ring matches the target · Enter, click or tap|Your horse runs by itself — press when the ring matches the target · Enter, click or tap|Your horse runs by itself — press when the ring matches the target · Enter, click or tap|Your horse runs by itself — press when the ring matches the target · Enter, click or tap|Your horse runs by itself — press when the ring matches the target · Enter, click or tap',
 sc_great:'대명중!|Perfect hit!|大的中！|正中靶心！|正中靶心！|¡Impacto perfecto!|Acerto perfeito!|Volltreffer!|Coup parfait !|Точно в цель!|Trúng tuyệt đối!|Tepat sempurna!|Tam isabet!|Idealne trafienie!|Colpo perfetto!|Точно в ціль!|เข้าเป้าเต็มๆ!|إصابة مثالية!|सटीक निशाना!|Perfect hit!|Perfect hit!|Perfect hit!|Perfect hit!|Perfect hit!|Perfect hit!|Perfect hit!',
 sc_gyeok2:'상대가 마주 달려온다 — 신호가 내려치기면 ▲, 올려치기면 ▼ 로 막거나, 엇갈리기 직전 엔터·클릭으로 먼저 친다|Your rival charges head-on — block with ▲ against a downswing or ▼ against an upswing, or strike first with Enter or click just before you pass|相手が正面から来る — 振り下ろしなら▲、振り上げなら▼で防ぐか、すれ違う直前にEnter・クリックで先に打つ|对手迎面冲来——下劈按▲、上挑按▼挡住，或在交错前按回车或点击抢先出手|對手迎面衝來——下劈按▲、上挑按▼擋住，或在交錯前按Enter或點擊搶先出手|El rival carga de frente: bloquea con ▲ si golpea hacia abajo o ▼ si golpea hacia arriba, o golpea antes con Intro o clic|O rival vem de frente: bloqueie com ▲ contra golpe de cima ou ▼ contra golpe de baixo, ou bata antes com Enter ou clique|Der Gegner kommt frontal — gegen Hieb von oben ▲, von unten ▼ abwehren oder kurz vorher mit Eingabe oder Klick zuerst schlagen|L’adversaire charge de face : pare avec ▲ un coup d’en haut, ▼ un coup d’en bas, ou frappe d’abord avec Entrée ou clic|Соперник скачет навстречу — удар сверху блокируй ▲, снизу ▼, или бей первым Enter или кликом|Đối thủ lao tới trước mặt — chém xuống thì đỡ ▲, hất lên thì đỡ ▼, hoặc đánh trước bằng Enter hay nhấp|Lawan datang dari depan — tangkis ▲ untuk pukulan ke bawah, ▼ untuk pukulan ke atas, atau pukul duluan dengan Enter atau klik|Rakip karşıdan geliyor — yukarıdan vuruşa ▲, aşağıdan vuruşa ▼ ile karşı koy ya da Enter veya tıklamayla önce vur|Rywal szarżuje z przodu — blokuj ▲ cios z góry, ▼ cios z dołu albo uderz pierwszy Enterem lub kliknięciem|Il rivale arriva di fronte: para con ▲ il colpo dall’alto, ▼ quello dal basso, o colpisci prima con Invio o clic|Суперник мчить назустріч — удар згори блокуй ▲, знизу ▼, або бий першим Enter чи кліком|คู่แข่งพุ่งมาตรงหน้า — ฟาดลงกัน ▲ ฟาดขึ้นกัน ▼ หรือตีก่อนด้วย Enter หรือคลิก|المنافس يندفع نحوك — صدّ الضربة من الأعلى بـ ▲ ومن الأسفل بـ ▼ أو اضرب أولًا بـ Enter أو النقر|प्रतिद्वंद्वी सामने से दौड़ता आता है — ऊपर से वार का संकेत हो तो ▲ और नीचे से वार का हो तो ▼ से रोकें, या पास से गुज़रने से ठीक पहले Enter या क्लिक से पहला वार करें|Your rival charges head-on — block with ▲ against a downswing or ▼ against an upswing, or strike first with Enter or click just before you pass|Your rival charges head-on — block with ▲ against a downswing or ▼ against an upswing, or strike first with Enter or click just before you pass|Your rival charges head-on — block with ▲ against a downswing or ▼ against an upswing, or strike first with Enter or click just before you pass|Your rival charges head-on — block with ▲ against a downswing or ▼ against an upswing, or strike first with Enter or click just before you pass|Your rival charges head-on — block with ▲ against a downswing or ▼ against an upswing, or strike first with Enter or click just before you pass|Your rival charges head-on — block with ▲ against a downswing or ▼ against an upswing, or strike first with Enter or click just before you pass|Your rival charges head-on — block with ▲ against a downswing or ▼ against an upswing, or strike first with Enter or click just before you pass',
 sc_gk_steal:'공을 빼앗았다!|Ball stolen!|球を奪った！|抢到球了！|搶到球了！|¡Robaste la pelota!|Roubou a bola!|Ball erobert!|Balle volée !|Мяч отбит!|Cướp được bóng!|Bola direbut!|Topu kaptın!|Piłka przejęta!|Palla rubata!|М’яч відбито!|แย่งลูกได้!|انتزعت الكرة!|गेंद छीन ली!|Ball stolen!|Ball stolen!|Ball stolen!|Ball stolen!|Ball stolen!|Ball stolen!|Ball stolen!',
 sc_gk_lost:'공을 뺏겼다|Ball lost|球を奪われた|球被抢了|球被搶了|Te robaron la pelota|Perdeu a bola|Ball verloren|Balle perdue|Мяч потерян|Bị cướp bóng|Bola terebut|Topu kaptırdın|Piłka stracona|Palla persa|М’яч втрачено|เสียลูก|خسرت الكرة|गेंद छिन गई|Ball lost|Ball lost|Ball lost|Ball lost|Ball lost|Ball lost|Ball lost',
 sc_combo:'콤보 {n}!|Combo {n}!|コンボ {n}！|连击 {n}！|連擊 {n}！|¡Combo {n}!|Combo {n}!|Kombo {n}!|Combo {n} !|Комбо {n}!|Combo {n}!|Kombo {n}!|Kombo {n}!|Kombo {n}!|Combo {n}!|Комбо {n}!|คอมโบ {n}!|سلسلة {n}!|कॉम्बो {n}!|Combo {n}!|Combo {n}!|Combo {n}!|Combo {n}!|Combo {n}!|Combo {n}!|Combo {n}!',
 sc_ride:'누르고 있으면 당기고, 과녁이 앞에 올 즈음 뗀다 — 말이 달리니 조금 먼저|Hold to draw, release as the target comes up — lead it, the horse is running|押して引き、的が来る少し前に離す — 馬が走っている|按住拉弓，靶子快到时松开——马在跑，要提前|按住拉弓，靶子快到時放開——馬在跑，要提前|Mantén para tensar y suelta cuando llegue el blanco — adelántate, el caballo corre|Segure para puxar e solte quando o alvo chegar — antecipe, o cavalo corre|Halten zum Spannen, loslassen wenn das Ziel kommt — vorhalten, das Pferd läuft|Maintenez pour bander, relâchez à l’approche de la cible — anticipez, le cheval court|Держи, чтобы натянуть, отпусти, когда мишень подходит — с упреждением, конь скачет|Giữ để kéo, thả khi bia tới — bắn sớm một chút vì ngựa đang chạy|Tahan untuk menarik, lepas saat sasaran mendekat — lebih awal, kuda berlari|Basılı tut gerdir, hedef gelirken bırak — at koşuyor, önden al|Przytrzymaj, by naciągnąć, puść, gdy cel nadjeżdża — z wyprzedzeniem, koń gna|Tieni per tendere, rilascia quando arriva il bersaglio — anticipa, il cavallo corre|Тримай, щоб натягнути, відпусти, коли мішень наближається — з випередженням|กดค้างเพื่อง้าง ปล่อยเมื่อเป้าใกล้มา — ยิงล่วงหน้า ม้ากำลังวิ่ง|اضغط للشدّ وأفلت حين يقترب الهدف — قدّم الرمية فالحصان يعدو|प्रत्यंचा खींचने के लिए दबाए रखें और लक्ष्य सामने आने के समय छोड़ें — घोड़ा दौड़ रहा है, इसलिए थोड़ा पहले छोड़ें|Hold to draw, release as the target comes up — lead it, the horse is running|Hold to draw, release as the target comes up — lead it, the horse is running|Hold to draw, release as the target comes up — lead it, the horse is running|Hold to draw, release as the target comes up — lead it, the horse is running|Hold to draw, release as the target comes up — lead it, the horse is running|Hold to draw, release as the target comes up — lead it, the horse is running|Hold to draw, release as the target comes up — lead it, the horse is running',
 sc_thrust:'허수아비가 창끝 선에 닿는 순간 찌른다 · 엔터·터치|Thrust the moment the dummy reaches your spear tip · Enter or tap|かかしが槍先の線に来た瞬間に突く · エンター・タップ|稻草人碰到枪尖线的瞬间刺出 · 回车或点按|稻草人碰到槍尖線的瞬間刺出 · Enter鍵或點按|Golpea cuando el muñeco llegue a la punta de tu lanza · Intro o toque|Golpeie quando o boneco chegar à ponta da lança · Enter ou toque|Stoß zu, wenn die Puppe deine Speerspitze erreicht · Eingabetaste oder Tippen|Frappez quand le mannequin atteint la pointe · Entrée ou toucher|Коли, когда чучело дойдёт до острия · Enter или касание|Đâm khi hình nộm chạm mũi giáo · Enter hoặc chạm|Tusuk saat boneka mencapai ujung tombak · Enter atau ketuk|Kukla mızrak ucuna gelince vur · Enter ya da dokun|Pchnij, gdy kukła dojdzie do grotu · Enter lub dotyk|Colpisci quando il fantoccio arriva alla punta · Invio o tocco|Коли, коли опудало дійде до вістря · Enter або дотик|แทงทันทีที่หุ่นฟางถึงปลายหอก · Enter หรือแตะ|اطعن لحظة وصول الدمية إلى رأس رمحك · Enter أو لمس|पुतला भाले की नोक की रेखा तक पहुँचे तो तुरंत भोंकें · Enter·टच|Thrust the moment the dummy reaches your spear tip · Enter or tap|Thrust the moment the dummy reaches your spear tip · Enter or tap|Thrust the moment the dummy reaches your spear tip · Enter or tap|Thrust the moment the dummy reaches your spear tip · Enter or tap|Thrust the moment the dummy reaches your spear tip · Enter or tap|Thrust the moment the dummy reaches your spear tip · Enter or tap|Thrust the moment the dummy reaches your spear tip · Enter or tap',
 sc_polo:'공이 장시 끝에 올 때 친다 · 엔터·터치|Strike when the ball reaches your stick · Enter or tap|毬が杖の先に来たら打つ · エンター・タップ|球到球杖头时击打 · 回车或点按|球到球杖頭時擊打 · Enter鍵或點按|Golpea cuando la bola llegue al mazo · Intro o toque|Bata quando a bola chegar ao taco · Enter ou toque|Schlag, wenn der Ball am Schläger ist · Eingabetaste oder Tippen|Frappez quand la balle arrive au maillet · Entrée ou toucher|Бей, когда мяч у клюшки · Enter или касание|Đánh khi bóng tới đầu gậy · Enter hoặc chạm|Pukul saat bola sampai di tongkat · Enter atau ketuk|Top sopaya gelince vur · Enter ya da dokun|Uderz, gdy piłka dotrze do kija · Enter lub dotyk|Colpisci quando la palla arriva alla mazza · Invio o tocco|Бий, коли м’яч біля ключки · Enter або дотик|ตีเมื่อลูกมาถึงปลายไม้ · Enter หรือแตะ|اضرب حين تصل الكرة إلى عصاك · Enter أو لمس|गेंद डंडे के सिरे पर आए तो मारें · Enter·टच|Strike when the ball reaches your stick · Enter or tap|Strike when the ball reaches your stick · Enter or tap|Strike when the ball reaches your stick · Enter or tap|Strike when the ball reaches your stick · Enter or tap|Strike when the ball reaches your stick · Enter or tap|Strike when the ball reaches your stick · Enter or tap|Strike when the ball reaches your stick · Enter or tap',
 sc_goal:'골!|Goal!|ゴール！|进球！|進球！|¡Gol!|Gol!|Tor!|But !|Гол!|Vào!|Gol!|Gol!|Gol!|Gol!|Гол!|ประตู!|هدف!|गोल!|Goal!|Goal!|Goal!|Goal!|Goal!|Goal!|Goal!',
 sc_left:'골문까지 {n}|{n} to the goal|ゴールまで {n}|离球门还差 {n}|離球門還差 {n}|{n} para la meta|{n} até o gol|Noch {n} bis zum Tor|Encore {n} jusqu’au but|До ворот {n}|Còn {n} tới cầu môn|{n} lagi ke gawang|Kaleye {n}|Do bramki {n}|{n} alla porta|До воріт {n}|อีก {n} ถึงประตู|{n} حتى المرمى|गोल तक {n}|{n} to the goal|{n} to the goal|{n} to the goal|{n} to the goal|{n} to the goal|{n} to the goal|{n} to the goal',
 sc_musket:'끌거나 화살표로 조준 · 누르면 화승이 타들어 가 잠시 뒤 터진다|Drag or arrows to aim · press and the match burns down, firing a moment later|ドラッグか矢印で狙う・押すと火縄が燃えて少し後に撃つ|拖动或方向键瞄准 · 按下后火绳燃烧，片刻后击发|拖曳或方向鍵瞄準 · 按下後火繩燃燒，片刻後擊發|Arrastra o flechas para apuntar · pulsa y la mecha arde: dispara un instante después|Arraste ou setas para mirar · aperte e o pavio queima: dispara logo depois|Ziehen oder Pfeile zum Zielen · drücken, die Lunte brennt, kurz danach Schuss|Glissez ou flèches pour viser · appuyez, la mèche brûle et le coup part peu après|Целься мышью или стрелками · нажми — фитиль догорит и грянет выстрел|Kéo hoặc phím mũi tên để ngắm · bấm, dây cháy rồi súng nổ sau một chút|Seret atau panah untuk membidik · tekan, sumbu terbakar lalu meletus sesaat kemudian|Sürükle ya da oklarla nişan al · basınca fitil yanar, az sonra ateş eder|Przeciągnij lub strzałki, by celować · naciśnij, lont się pali, chwilę potem strzał|Trascina o frecce per mirare · premi, la miccia brucia e spara poco dopo|Цілься мишею або стрілками · натисни — ґніт догорить і пролунає постріл|ลากหรือปุ่มลูกศรเล็ง · กดแล้วชนวนจะไหม้ ยิงออกในอีกครู่|اسحب أو الأسهم للتصويب · اضغط فيحترق الفتيل وتنطلق الرصاصة بعد لحظة|खींचकर या तीर कुंजियों से निशाना लगाएँ · दबाने पर बत्ती जलेगी और थोड़ी देर बाद गोली चलेगी|Drag or arrows to aim · press and the match burns down, firing a moment later|Drag or arrows to aim · press and the match burns down, firing a moment later|Drag or arrows to aim · press and the match burns down, firing a moment later|Drag or arrows to aim · press and the match burns down, firing a moment later|Drag or arrows to aim · press and the match burns down, firing a moment later|Drag or arrows to aim · press and the match burns down, firing a moment later|Drag or arrows to aim · press and the match burns down, firing a moment later',
 sc_load:'장전 손동작을 순서대로 누른다 (그림·숫자)|Press the loading steps in order (picture or number)|装填の手順を順に押す（絵・数字）|按顺序点装填动作（图或数字）|按順序點裝填動作（圖或數字）|Pulsa los pasos de carga en orden (imagen o número)|Aperte os passos de carga em ordem (imagem ou número)|Drücke die Ladeschritte der Reihe nach (Bild oder Zahl)|Appuyez les étapes de chargement dans l’ordre (image ou chiffre)|Нажимай шаги заряжания по порядку (картинка или цифра)|Bấm các bước nạp đạn theo thứ tự (hình hoặc số)|Tekan langkah mengisi secara berurutan (gambar atau angka)|Doldurma adımlarına sırayla bas (resim ya da sayı)|Naciskaj kroki ładowania po kolei (obrazek lub cyfra)|Premi i passi di carica in ordine (immagine o numero)|Натискай кроки заряджання по черзі (малюнок або цифра)|กดขั้นตอนบรรจุตามลำดับ (ภาพหรือตัวเลข)|اضغط خطوات التعبئة بالترتيب (صورة أو رقم)|भरने की क्रियाएँ क्रम से दबाएँ (चित्र·संख्या)|Press the loading steps in order (picture or number)|Press the loading steps in order (picture or number)|Press the loading steps in order (picture or number)|Press the loading steps in order (picture or number)|Press the loading steps in order (picture or number)|Press the loading steps in order (picture or number)|Press the loading steps in order (picture or number)',
 sc_patience:'상인 인내심|Merchant’s patience|商人の我慢|商人的耐心|商人的耐心|Paciencia del mercader|Paciência do mercador|Geduld des Händlers|Patience du marchand|Терпение торговца|Kiên nhẫn của thương nhân|Kesabaran pedagang|Tüccarın sabrı|Cierpliwość kupca|Pazienza del mercante|Терпіння торговця|ความอดทนของพ่อค้า|صبر التاجر|व्यापारी का धैर्य|Merchant’s patience|Merchant’s patience|Merchant’s patience|Merchant’s patience|Merchant’s patience|Merchant’s patience|Merchant’s patience',
 sc_forge:'고리가 쇠에 닿을 때 내리친다 — 쇠가 식기 전에|Strike as the ring meets the metal — before it cools|輪が鉄に重なる時に打つ — 冷める前に|圈套住铁块时落锤——趁铁还热|圈套住鐵塊時落錘——趁鐵還熱|Golpea cuando el aro toque el metal, antes de que se enfríe|Bata quando o anel tocar o metal, antes que esfrie|Schlag, wenn der Ring das Eisen trifft — bevor es abkühlt|Frappez quand l’anneau touche le métal, avant qu’il refroidisse|Бей, когда кольцо сойдётся на металле — пока не остыл|Đập khi vòng chạm khối sắt — trước khi sắt nguội|Pukul saat lingkaran menyentuh besi — sebelum dingin|Halka demire değince vur — soğumadan|Uderz, gdy pierścień spotka metal — zanim ostygnie|Colpisci quando l’anello tocca il metallo, prima che si raffreddi|Бий, коли кільце зійдеться на металі — поки не вистиг|ตีเมื่อวงแหวนแตะเหล็ก — ก่อนเหล็กเย็น|اطرق حين تلامس الحلقة المعدن — قبل أن يبرد|घेरा लोहे को छुए तो चोट मारें — लोहा ठंडा होने से पहले|Strike as the ring meets the metal — before it cools|Strike as the ring meets the metal — before it cools|Strike as the ring meets the metal — before it cools|Strike as the ring meets the metal — before it cools|Strike as the ring meets the metal — before it cools|Strike as the ring meets the metal — before it cools|Strike as the ring meets the metal — before it cools',
 sc_heat:'쇠 온도|Heat|鉄の熱|铁温|鐵溫|Calor|Calor|Hitze|Chaleur|Жар|Độ nóng|Panas|Isı|Żar|Calore|Жар|ความร้อน|الحرارة|लोहे का तापमान|Heat|Heat|Heat|Heat|Heat|Heat|Heat',
 sc_dent:'찌그러졌다!|Dented!|歪んだ！|砸歪了！|砸歪了！|¡Abollado!|Amassou!|Verbeult!|Cabossé !|Погнул!|Móp rồi!|Penyok!|Ezildi!|Wgnieciony!|Ammaccato!|Зім’яв!|บุบแล้ว!|انبعج!|पिचक गया!|Dented!|Dented!|Dented!|Dented!|Dented!|Dented!|Dented!',
 sc_perfect:'완벽!|Perfect!|完璧！|完美！|完美！|¡Perfecto!|Perfeito!|Perfekt!|Parfait !|Идеально!|Hoàn hảo!|Sempurna!|Mükemmel!|Idealnie!|Perfetto!|Ідеально!|เพอร์เฟกต์!|ممتاز!|एकदम सही!|Perfect!|Perfect!|Perfect!|Perfect!|Perfect!|Perfect!|Perfect!',
 sc_good:'좋다|Good|良し|不错|不錯|Bien|Bom|Gut|Bien|Хорошо|Tốt|Bagus|İyi|Dobrze|Bene|Добре|ดี|جيد|अच्छा|Good|Good|Good|Good|Good|Good|Good',
 sc_chop:'고리가 닿을 때 작두를 누른다|Press the herb cutter as the ring closes|輪が重なる時に押し切りを下ろす|圈合上时按下铡刀|圈合上時按下鍘刀|Baja la cuchilla cuando el aro se cierre|Desça a guilhotina quando o anel fechar|Drück das Kräutermesser, wenn sich der Ring schließt|Abaissez le hachoir quand l’anneau se referme|Опускай резак, когда кольцо сойдётся|Ấn dao cầu khi vòng khép lại|Tekan pisau saat lingkaran menutup|Halka kapanınca bıçağa bas|Opuść nóż, gdy pierścień się zamknie|Abbassa la taglierina quando l’anello si chiude|Опускай різак, коли кільце зійдеться|กดมีดหั่นเมื่อวงแหวนบรรจบ|اضغط المقصلة حين تنغلق الحلقة|घेरा छूते ही काटने का ब्लेड दबाएँ|Press the herb cutter as the ring closes|Press the herb cutter as the ring closes|Press the herb cutter as the ring closes|Press the herb cutter as the ring closes|Press the herb cutter as the ring closes|Press the herb cutter as the ring closes|Press the herb cutter as the ring closes',
 sc_boil:'누르면 불이 세진다 — 불꽃을 붉은 칸 안에 지킨다|Press to stoke the fire — keep the flame in the red band|押すと火が強まる — 炎を赤い枠に保つ|按下火变旺——把火候保持在红格内|按下火變旺——把火候保持在紅格內|Pulsa para avivar el fuego — mantén la llama en la franja roja|Aperte para atiçar o fogo — mantenha a chama na faixa vermelha|Drücken schürt das Feuer — halte die Flamme im roten Band|Appuyez pour attiser — gardez la flamme dans la bande rouge|Жми — огонь сильнее; держи пламя в красной полосе|Bấm để lửa mạnh lên — giữ ngọn lửa trong dải đỏ|Tekan untuk membesarkan api — jaga nyala di pita merah|Bas, ateş harlansın — alevi kırmızı bantta tut|Naciśnij, by podsycić ogień — trzymaj płomień w czerwonym pasie|Premi per ravvivare il fuoco — tieni la fiamma nella banda rossa|Тисни — вогонь сильніший; тримай полум’я в червоній смузі|กดเพื่อเร่งไฟ — คุมเปลวไฟให้อยู่ในแถบแดง|اضغط لتأجيج النار — أبقِ اللهب في الشريط الأحمر|दबाने से आग तेज़ होती है — लौ को लाल खाने के भीतर रखें|Press to stoke the fire — keep the flame in the red band|Press to stoke the fire — keep the flame in the red band|Press to stoke the fire — keep the flame in the red band|Press to stoke the fire — keep the flame in the red band|Press to stoke the fire — keep the flame in the red band|Press to stoke the fire — keep the flame in the red band|Press to stoke the fire — keep the flame in the red band',
 sc_tap:'연타! · 엔터·터치|Mash! · Enter or tap|連打！ · エンター・タップ|连按！ · 回车或点按|連按！ · Enter鍵或點按|¡Pulsa rápido! · Intro o toque|Aperte rápido! · Enter ou toque|Hämmern! · Eingabetaste oder Tippen|Martelez ! · Entrée ou toucher|Жми часто! · Enter или касание|Bấm liên tục! · Enter hoặc chạm|Tekan cepat! · Enter atau ketuk|Hızlı bas! · Enter ya da dokun|Klikaj! · Enter lub dotyk|Premi rapido! · Invio o tocco|Тисни часто! · Enter або дотик|กดรัว! · Enter หรือแตะ|اضغط بسرعة! · Enter أو لمس|बार-बार दबाएँ! · Enter·टच|Mash! · Enter or tap|Mash! · Enter or tap|Mash! · Enter or tap|Mash! · Enter or tap|Mash! · Enter or tap|Mash! · Enter or tap|Mash! · Enter or tap',
 sc_timing:'붉은 칸에 올 때 누른다 · 엔터·터치|Press when it reaches the red mark · Enter or tap|赤い印に来たら押す · エンター・タップ|到红色标记时按下 · 回车或点按|到紅色標記時按下 · Enter鍵或點按|Pulsa cuando llegue a la marca roja · Intro o toque|Aperte quando chegar à marca vermelha · Enter ou toque|Drücke an der roten Markierung · Eingabetaste oder Tippen|Appuyez sur la marque rouge · Entrée ou toucher|Жми у красной отметки · Enter или касание|Bấm khi tới vạch đỏ · Enter hoặc chạm|Tekan saat sampai tanda merah · Enter atau ketuk|Kırmızı işarete gelince bas · Enter ya da dokun|Naciśnij przy czerwonym znaku · Enter lub dotyk|Premi al segno rosso · Invio o tocco|Тисни біля червоної позначки · Enter або дотик|กดเมื่อถึงขีดแดง · Enter หรือแตะ|اضغط عند العلامة الحمراء · Enter أو لمس|लाल खाने में आए तो दबाएँ · Enter·टच|Press when it reaches the red mark · Enter or tap|Press when it reaches the red mark · Enter or tap|Press when it reaches the red mark · Enter or tap|Press when it reaches the red mark · Enter or tap|Press when it reaches the red mark · Enter or tap|Press when it reaches the red mark · Enter or tap|Press when it reaches the red mark · Enter or tap',
 sc_quick:'신호가 오면 바로 누른다 · 엔터·터치|Press the instant the moment comes · Enter or tap|合図が来たらすぐ押す · エンター・タップ|时机一到立刻按 · 回车或点按|時機一到立刻按 · Enter鍵或點按|Pulsa en cuanto llegue el momento · Intro o toque|Aperte assim que chegar a hora · Enter ou toque|Drücke sofort im richtigen Moment · Eingabetaste oder Tippen|Appuyez dès que le moment arrive · Entrée ou toucher|Жми в тот же миг · Enter или касание|Bấm ngay khi tới lúc · Enter hoặc chạm|Tekan begitu saatnya tiba · Enter atau ketuk|An gelince hemen bas · Enter ya da dokun|Naciśnij w tej samej chwili · Enter lub dotyk|Premi nell’istante giusto · Invio o tocco|Тисни тієї ж миті · Enter або дотик|กดทันทีเมื่อถึงจังหวะ · Enter หรือแตะ|اضغط في اللحظة نفسها · Enter أو لمس|संकेत मिलते ही दबाएँ · Enter·टच|Press the instant the moment comes · Enter or tap|Press the instant the moment comes · Enter or tap|Press the instant the moment comes · Enter or tap|Press the instant the moment comes · Enter or tap|Press the instant the moment comes · Enter or tap|Press the instant the moment comes · Enter or tap|Press the instant the moment comes · Enter or tap',
 sc_q0:'망친 물건|Botched work|出来損ない|做坏了|做壞了|Pieza estropeada|Peça estragada|Pfusch|Travail raté|Брак|Hàng hỏng|Barang gagal|Bozuk iş|Partactwo|Lavoro rovinato|Брак|ของเสีย|عمل فاسد|बिगड़ी हुई वस्तु|Botched work|Botched work|Botched work|Botched work|Botched work|Botched work|Botched work',
 sc_q1:'쓸 만한 물건|Decent work|まずまずの品|还算能用|還算能用|Pieza aceptable|Peça razoável|Ordentliche Arbeit|Travail correct|Сносно|Hàng tạm được|Barang lumayan|İdare eder|Przyzwoita robota|Lavoro discreto|Стерпно|ของพอใช้|عمل مقبول|काम की वस्तु|Decent work|Decent work|Decent work|Decent work|Decent work|Decent work|Decent work',
 sc_q2:'훌륭한 물건!|Fine work!|見事な品！|上等好货！|上等好貨！|¡Gran pieza!|Ótima peça!|Feine Arbeit!|Bel ouvrage !|Отличная работа!|Hàng tuyệt hảo!|Barang bagus!|Harika iş!|Świetna robota!|Ottimo lavoro!|Чудова робота!|ของชั้นดี!|عمل رائع!|उत्कृष्ट वस्तु!|Fine work!|Fine work!|Fine work!|Fine work!|Fine work!|Fine work!|Fine work!',
 sc_hit:'맞혔다!|Got it!|仕留めた！|命中！|命中！|¡Acertaste!|Acertou!|Getroffen!|Touché !|Попал!|Trúng rồi!|Kena!|Vurdun!|Trafiony!|Preso!|Влучив!|โดนแล้ว!|أصبته!|लग गया!|Got it!|Got it!|Got it!|Got it!|Got it!|Got it!|Got it!',
 sc_heckle:'고함|Shout|野次|喝倒彩|喝倒彩|Abucheo|Vaia|Zwischenruf|Huées|Крик|La ó|Sorak|Yuhalama|Okrzyk|Fischio|Окрик|โห่|صيحة|चिल्लाएँ|Shout|Shout|Shout|Shout|Shout|Shout|Shout',
 sc_block:'막기|Block|防ぐ|挡住|擋住|Bloquear|Bloquear|Abwehren|Parer|Отбить|Chặn|Tangkis|Engelle|Blok|Para|Відбити|กัน|صدّ|रोकें|Block|Block|Block|Block|Block|Block|Block',
 sc_win:'이겼다!|Victory!|勝った！|赢了！|贏了！|¡Victoria!|Vitória!|Sieg!|Victoire !|Победа!|Thắng rồi!|Menang!|Kazandın!|Wygrana!|Vittoria!|Перемога!|ชนะ!|فزت!|जीत गए!|Victory!|Victory!|Victory!|Victory!|Victory!|Victory!|Victory!',
 sc_lose:'졌다…|Defeated…|負けた……|输了……|輸了……|Derrota…|Derrota…|Verloren…|Défaite…|Поражение…|Thua rồi…|Kalah…|Kaybettin…|Przegrana…|Sconfitta…|Поразка…|แพ้…|خسرت…|हार गए…|Defeated…|Defeated…|Defeated…|Defeated…|Defeated…|Defeated…|Defeated…',
 sc_toy:'장난감 화살|Toy arrow|おもちゃの矢|玩具箭|玩具箭|Flecha de juguete|Flecha de brinquedo|Spielzeugpfeil|Flèche jouet|Игрушечная стрела|Mũi tên đồ chơi|Panah mainan|Oyuncak ok|Zabawkowa strzała|Freccia giocattolo|Іграшкова стріла|ลูกธนูของเล่น|سهم لعبة|खिलौना तीर|Toy arrow|Toy arrow|Toy arrow|Toy arrow|Toy arrow|Toy arrow|Toy arrow',
 sc_straw:'짚단|Straw bale|藁束|草捆|草捆|Paja|Palha|Strohbündel|Botte de paille|Сноп соломы|Bó rơm|Ikatan jerami|Saman demeti|Snopek słomy|Covone di paglia|Сніп соломи|ฟางมัด|حزمة قش|पुआल का गट्ठर|Straw bale|Straw bale|Straw bale|Straw bale|Straw bale|Straw bale|Straw bale',
 sc_coal:'숯 빼기|Pull coals|炭を抜く|抽走炭火|抽走炭火|Quitar brasas|Tirar brasas|Kohle ziehen|Retirer les braises|Вынуть угли|Rút than|Ambil arang|Kömürü çek|Wyjmij węgle|Togli le braci|Витягти вугілля|ดึงถ่าน|سحب الفحم|कोयला निकालें|Pull coals|Pull coals|Pull coals|Pull coals|Pull coals|Pull coals|Pull coals',
 sc_own1:'어허! 이걸 어쩌나, 대장간을 쓰겠다는 사람이 많아서 말이야|Well now! Too many folks want my forge today|おや！困ったな、鍛冶場を使いたい者が多くてな|哎呀！这可怎么办，想用铁匠铺的人太多了|哎呀！這可怎麼辦，想用鐵匠鋪的人太多了|¡Vaya! Hoy hay demasiada gente que quiere mi fragua|Ora essa! Tem gente demais querendo a minha forja|Na so was! Zu viele wollen heute meine Schmiede|Eh bien ! Trop de monde veut ma forge aujourd’hui|Вот беда! Слишком многие хотят мою кузницу|Ối chà! Nhiều người muốn dùng lò rèn quá|Waduh! Terlalu banyak yang mau pakai bengkel ini|Vay vay! Demirhanemi kullanmak isteyen çok|Ojej! Zbyt wielu chce dziś mojej kuźni|Accidenti! Troppi vogliono la mia forgia oggi|Ой лихо! Забагато охочих до моєї кузні|โอ้โห! คนอยากใช้โรงตีเหล็กเยอะเหลือเกิน|يا للعجب! كثيرون يريدون حدادتي اليوم|अरे भई! क्या करूँ, आज बहुत लोग मेरी भट्ठी इस्तेमाल करना चाहते हैं|Well now! Too many folks want my forge today|Well now! Too many folks want my forge today|Well now! Too many folks want my forge today|Well now! Too many folks want my forge today|Well now! Too many folks want my forge today|Well now! Too many folks want my forge today|Well now! Too many folks want my forge today',
 sc_own2:'한 판 겨뤄서 이긴 사람이 먼저 쓰시오!|Have a match — the winner uses it first!|一勝負して、勝った者から使いなされ！|比一场，赢的人先用！|比一場，贏的人先用！|¡Compitan: quien gane la usa primero!|Façam uma disputa — quem vencer usa primeiro!|Tragt einen Wettkampf aus — der Sieger darf zuerst!|Affrontez-vous — le vainqueur passe en premier !|Посоревнуйтесь — победитель работает первым!|Thi một trận đi — ai thắng dùng trước!|Bertanding dulu — pemenangnya pakai duluan!|Bir maç yapın — kazanan önce kullansın!|Zmierzcie się — zwycięzca pierwszy!|Sfidatevi: chi vince la usa per primo!|Позмагайтеся — переможець працює першим!|แข่งกันสักตา ใครชนะได้ใช้ก่อน!|تنافسوا — الفائز يستخدمها أولًا!|एक बाज़ी भिड़ लो, जो जीते वह पहले इस्तेमाल करे!|Have a match — the winner uses it first!|Have a match — the winner uses it first!|Have a match — the winner uses it first!|Have a match — the winner uses it first!|Have a match — the winner uses it first!|Have a match — the winner uses it first!|Have a match — the winner uses it first!',
 sc_tuho:'누르고 있으면 힘이 차고, 떼면 화살을 던진다 — 병 입에 넣으면 점수|Hold to build strength, release to toss the arrow — land it in the pot’s mouth to score|押すと力がたまり、離すと矢を投げる — 壺の口に入れば得点|按住蓄力，松开投箭 — 投进壶口得分|按住蓄力，鬆開投箭 — 投進壺口得分|Mantén para cargar fuerza y suelta para lanzar la flecha: métela en la boca del jarrón|Segure para ganhar força e solte para lançar a flecha — acerte a boca do jarro|Halten zum Kraftsammeln, loslassen zum Werfen — triff die Topföffnung|Maintenez pour prendre de la force, relâchez pour lancer — visez le col du vase|Держите, чтобы набрать силу, отпустите, чтобы бросить стрелу — попадите в горлышко|Giữ để lấy sức, thả để ném tên — ném vào miệng bình là ghi điểm|Tahan untuk mengumpulkan tenaga, lepas untuk melempar — masukkan ke mulut guci|Güç toplamak için basılı tut, atmak için bırak — testinin ağzına sok|Przytrzymaj, by nabrać siły, puść, by rzucić — trafiaj w szyjkę dzbana|Tieni premuto per caricare, rilascia per lanciare — centra la bocca del vaso|Тримайте, щоб набрати силу, відпустіть, щоб кинути — влучте в шийку глека|กดค้างเพื่อเพิ่มแรง ปล่อยเพื่อโยนลูกศร — ลงปากไหได้คะแนน|اضغط مطوّلًا لجمع القوة وأفلِت لرمي السهم — أدخله في فم الجرّة|दबाए रखने से ताक़त बढ़ेगी, छोड़ने पर तीर फेंकेंगे — घड़े के मुँह में डालने पर अंक मिलेंगे|Hold to build strength, release to toss the arrow — land it in the pot’s mouth to score|Hold to build strength, release to toss the arrow — land it in the pot’s mouth to score|Hold to build strength, release to toss the arrow — land it in the pot’s mouth to score|Hold to build strength, release to toss the arrow — land it in the pot’s mouth to score|Hold to build strength, release to toss the arrow — land it in the pot’s mouth to score|Hold to build strength, release to toss the arrow — land it in the pot’s mouth to score|Hold to build strength, release to toss the arrow — land it in the pot’s mouth to score',
 sc_tuho_in:'쏙!|In!|入った！|进了！|進了！|¡Dentro!|Entrou!|Drin!|Dedans !|Есть!|Vào!|Masuk!|Girdi!|Wpadła!|Dentro!|Є!|ลง!|دخل!|अंदर!|In!|In!|In!|In!|In!|In!|In!', sc_tuho_rim:'걸쳤다|On the rim|縁に掛かった|挂在壶边|掛在壺邊|En el borde|Na borda|Am Rand|Sur le bord|На краю|Mắc ở miệng|Di bibir guci|Kenarda|Na brzegu|Sul bordo|На краю|ค้างที่ขอบ|على الحافة|किनारे पर अटका|On the rim|On the rim|On the rim|On the rim|On the rim|On the rim|On the rim', tuho_title:'투호|Tuho|投壺|投壶|投壺|Tuho|Tuho|Tuho|Tuho|Тухо|Đầu hồ|Tuho|Tuho|Tuho|Tuho|Тухо|ทูโฮ|توهو|तुहो|Tuho|Tuho|Tuho|Tuho|Tuho|Tuho|Tuho',
 sc_lure:'사람이 많을 때 들어간 손님은 한 번 고른다 — 얼굴을 눌러도 된다|Pick a guest — you can tap a face|客を選ぶ — 顔を押してもよい|选一位客人——也可以点脸|選一位客人——也可以點臉|Elige a un cliente — puedes tocar su cara|Escolha um cliente — pode tocar no rosto|Wähle einen Gast — du kannst aufs Gesicht tippen|Choisissez un client — touchez un visage|Выбери гостя — можно нажать на лицо|Chọn một vị khách — có thể chạm vào mặt|Pilih tamu — bisa ketuk wajahnya|Bir müşteri seç — yüzüne dokunabilirsin|Wybierz gościa — możesz dotknąć twarzy|Scegli un cliente — puoi toccare il volto|Обери гостя — можна натиснути на обличчя|เลือกแขก — แตะที่ใบหน้าก็ได้|اختر زبونًا — يمكنك لمس وجهه|भीड़ के समय आए मेहमानों में से एक चुनें — चेहरे पर भी क्लिक कर सकते हैं|Pick a guest — you can tap a face|Pick a guest — you can tap a face|Pick a guest — you can tap a face|Pick a guest — you can tap a face|Pick a guest — you can tap a face|Pick a guest — you can tap a face|Pick a guest — you can tap a face'
};

/* ---------- 그림 표 (그림요청서 원본) ----------
   f 파일 이름(확장자 없이, img/mg1208/ 안) · k bg=배경(불투명) | spr=투명 한 장 | sheet=투명 가로 n칸 같은 크기 · w×h 권장 크기 · p 순위 · ko 설명 · en 그림 모델 프롬프트 */
const ART = [
 // 활쏘기(목전·철전)
 { f: 'ar_bg', k: 'bg', w: 1280, h: 720, p: 1, g: '활쏘기', ko: '활터(사대)에서 본 먼 과녁터. 가운데 먼 곳 흙둔덕(과녁 자리, 과녁은 그리지 말 것), 양옆 소나무·깃대 자리, 맑은 하늘', en: 'Joseon royal archery range seen from the shooting line, long grassy field leading to a distant earthen mound in the centre (leave the mound empty, no target), pine trees on both sides, clear sky, wide establishing shot' },
 { f: 'ar_target', k: 'spr', w: 512, h: 640, p: 1, g: '활쏘기', ko: '조선 과녁(관혁) 정면: 세로로 긴 나무판, 가운데 붉은 홍심과 둘레 고리, 두 다리 받침', en: 'front view of a traditional Joseon archery target board (gwanhyeok): tall rectangular wooden board on two legs, concentric painted rings with a red bullseye in the centre, isolated' },
 { f: 'ar_flag', k: 'sheet', n: 2, w: 512, h: 256, p: 1, g: '활쏘기', ko: '바람 깃발(장대 끝 붉은 삼각기) 펄럭임 2칸, 깃발이 오른쪽으로 날림', en: '2-frame sprite sheet: small red triangular wind flag on a bamboo pole fluttering to the right, two flutter poses side by side' },
 { f: 'ar_archer', k: 'sheet', n: 3, w: 1536, h: 768, p: 1, g: '활쏘기', ko: '조선 무관 궁수 뒷모습 3/4(어깨 너머) 3칸: 서 있음 / 시위 당김 / 쏜 직후', en: '3-frame sprite sheet: Joseon military archer in hanbok and jeollip hat seen from behind over the shoulder, holding a Korean composite bow: 1 standing ready, 2 full draw, 3 follow-through after release' },
 { f: 'ar_arrow', k: 'spr', w: 512, h: 64, p: 1, g: '활쏘기', ko: '나무 화살 옆모습(촉 오른쪽), 깃 달림', en: 'single wooden arrow in side view pointing right, feather fletching, thin, isolated' },
 { f: 'ar_stuck', k: 'spr', w: 128, h: 128, p: 1, g: '활쏘기', ko: '과녁에 꽂힌 화살 꼬리(정면에서 본 깃)', en: 'tail of an arrow stuck in a board, seen from the front: small fletching and shaft end, isolated' },
 // 기사·기창
 { f: 'gs_bg', k: 'bg', w: 2048, h: 720, p: 1, g: '기사·기창', ko: '강무장 들판 가로 긴 배경(좌우 이어 붙여도 이음새 없게), 흙 주로, 먼 산', en: 'wide horizontally tileable side-scrolling background: Joseon military training field, dirt riding track along the bottom third, grass, distant mountains, seamless left-right edges' },
 { f: 'gs_rider', k: 'sheet', n: 4, w: 2048, h: 512, p: 1, g: '기사·기창', ko: '말 달리며 활 쏘는 무관 측면(오른쪽 향함) 4칸: 달리기 3 + 쏘는 순간 1', en: '4-frame sprite sheet: Joseon mounted archer galloping to the right, side view, frames 1-3 gallop cycle with bow raised, frame 4 releasing an arrow' },
 { f: 'gs_target', k: 'spr', w: 256, h: 512, p: 1, g: '기사·기창', ko: '기둥 위 짚 과녁(기사용 추인 표적) 측면', en: 'straw archery target on a wooden post for mounted archery practice, side-front view, isolated' },
 { f: 'gc_rider', k: 'sheet', n: 4, w: 2048, h: 512, p: 1, g: '기사·기창', ko: '말 달리며 창 든 무관 측면(오른쪽) 4칸: 달리기 3 + 창 찌르기 1', en: '4-frame sprite sheet: Joseon cavalry officer galloping to the right holding a long spear, side view, frames 1-3 gallop, frame 4 thrusting the spear forward' },
 { f: 'gc_dummy', k: 'sheet', n: 2, w: 512, h: 512, p: 1, g: '기사·기창', ko: '짚 허수아비 2칸: 서 있음 / 찔려 기울어 쓰러짐', en: '2-frame sprite sheet: straw training dummy on a post, 1 standing, 2 knocked and toppling' },
 // 격구
 { f: 'gk_bg', k: 'bg', w: 2048, h: 720, p: 1, g: '격구', ko: '격구 마당 가로 긴 배경(이어 붙이기), 흙 마당, 구경꾼 천막 멀리', en: 'wide horizontally tileable background: Joseon gyeokgu polo ground, packed dirt field, spectator tents and banners far behind, seamless edges' },
 { f: 'gk_rider', k: 'sheet', n: 4, w: 2048, h: 512, p: 1, g: '격구', ko: '장시(공채) 든 격구 기수 측면(오른쪽) 4칸: 달리기 3 + 공 치기 1', en: '4-frame sprite sheet: Joseon polo rider on horseback holding a long curved stick (jangsi), side view facing right, frames 1-3 gallop, frame 4 swinging the stick low' },
 { f: 'gk_ball', k: 'spr', w: 96, h: 96, p: 1, g: '격구', ko: '붉게 칠한 나무 공', en: 'small red-painted wooden polo ball, isolated' },
 { f: 'gk_goal', k: 'spr', w: 512, h: 512, p: 1, g: '격구', ko: '격구 구문(붉은 문 기둥 둘과 위 가로대)', en: 'Joseon gyeokgu goal gate: two red wooden posts with a crossbeam and small flags, isolated' },
 // 조총
 { f: 'jc_bg', k: 'bg', w: 1280, h: 720, p: 1, g: '조총', ko: '사격장 1인칭: 들판 끝 흙둔덕(과녁 자리 비움), 낮은 담', en: 'first-person view of a Joseon musket firing range: open field ending at an earthen backstop mound (leave empty), low stone wall, overcast' },
 { f: 'jc_target', k: 'spr', w: 512, h: 512, p: 1, g: '조총', ko: '사격용 둥근 나무 과녁판(고리·붉은 가운데)', en: 'round wooden shooting target board with painted rings and red centre on a stand, isolated' },
 { f: 'jc_gun', k: 'spr', w: 768, h: 768, p: 1, g: '조총', ko: '1인칭 조총: 화면 아래서 위로 뻗은 총신과 가늠쇠, 두 손(총신 끝이 그림 맨 위 가운데)', en: 'first-person view of a Joseon matchlock musket held by two hands, barrel pointing straight up the image toward the top centre, front sight at the very top centre, burning slow match, isolated' },
 { f: 'jc_smoke', k: 'spr', w: 512, h: 512, p: 1, g: '조총', ko: '총구 화염과 흰 연기 뭉게', en: 'musket muzzle flash with a thick puff of white gunpowder smoke, isolated' },
 { f: 'jc_load', k: 'sheet', n: 4, w: 2048, h: 512, p: 1, g: '조총', ko: '조총 장전 손동작 4칸: 화약 붓기 / 탄환 넣기 / 꽂을대 다지기 / 화승 끼우기', en: '4-panel sheet of close-up hands loading a matchlock musket: 1 pouring gunpowder into the muzzle, 2 dropping a lead ball, 3 ramming with a ramrod, 4 clamping the slow match' },
 // 씨름(12/11 격투로 바뀜: ss_bg 는 투호·격투 배경으로 계속 씀, ss_pair 는 이제 안 부름)
 { f: 'ss_bg', k: 'bg', w: 1280, h: 720, p: 1, g: '씨름', ko: '모래판 씨름 마당, 둘러앉은 구경꾼(단오), 가운데 비움', en: 'Joseon Dano festival ssireum ring: round sand pit in the centre (empty), villagers sitting around watching, folk festival banners' },
 { f: 'ss_pair', k: 'sheet', n: 5, w: 2560, h: 512, p: 1, g: '씨름', ko: '샅바 잡은 두 장사(왼쪽=나 흰 바지, 오른쪽=상대 푸른 바지) 5칸: 맞섬 / 내가 밀어붙임 / 상대가 밀어붙임 / 내가 넘김 / 내가 넘어감', en: '5-frame sprite sheet of two ssireum wrestlers gripping each other’s satba belts, left wrestler white trousers, right wrestler blue: 1 locked even, 2 left pushing right back, 3 right pushing left back, 4 left throwing right to the sand, 5 left being thrown' },
 // 흥정
 { f: 'hg_bg', k: 'bg', w: 1280, h: 720, p: 1, g: '흥정', ko: '장터 가게 좌판 앞(물건·항아리·천막), 가운데 상인 자리 비움', en: 'Joseon market stall front: wooden counter with goods, jars and cloth awning, empty space in the centre for the merchant' },
 { f: 'hg_merchant', k: 'sheet', n: 3, w: 1536, h: 768, p: 1, g: '흥정', ko: '장사꾼 상반신 정면 3칸: 무표정 / 못마땅(찌푸림) / 솔깃(웃음)', en: '3-frame sheet: middle-aged Joseon market merchant, waist-up front view: 1 neutral, 2 frowning displeased, 3 smiling interested' },
 { f: 'hg_scale', k: 'spr', w: 384, h: 512, p: 1, g: '흥정', ko: '저울 기둥과 받침(저울대 없이)', en: 'wooden balance scale stand only (post and base, no beam), isolated' },
 { f: 'hg_beam', k: 'spr', w: 768, h: 256, p: 1, g: '흥정', ko: '저울대와 양쪽 접시(수평)', en: 'balance scale beam with two hanging brass pans, level, isolated' },
 { f: 'hg_goods', k: 'spr', w: 256, h: 256, p: 1, g: '흥정', ko: '물건 보따리(비단 꾸러미)', en: 'small bundle of silk goods wrapped in cloth, isolated' },
 { f: 'hg_coins', k: 'spr', w: 256, h: 256, p: 1, g: '흥정', ko: '엽전 꾸러미(상평통보 꿰미)', en: 'strings of Joseon brass coins (sangpyeong tongbo) piled, isolated' },
 // 유학 배틀·실학 시험·주막 손님
 { f: 'yb_bg', k: 'bg', w: 1280, h: 500, p: 1, g: '유학 배틀', ko: '과장(대청 마루) — 왼쪽·오른쪽 마주 앉을 자리, 병풍·서안', en: 'Joseon examination hall interior, wide wooden maru floor, folding screen and low writing desks, empty seats facing each other left and right' },
 { f: 'yb_me', k: 'spr', w: 512, h: 512, p: 1, g: '유학 배틀', ko: '앉은 선비(나) 측면 오른쪽 봄, 책 펼침', en: 'young Joseon scholar in white robe and gat hat sitting cross-legged, side view facing right, open book, isolated' },
 { f: 'yb_foe', k: 'sheet', n: 3, w: 1536, h: 512, p: 1, g: '유학 배틀', ko: '앉은 상대 측면 왼쪽 봄 3칸: 젊은 유생 / 노련한 진사(수염) / 시관(관복·사모)', en: '3-frame sheet of seated debaters, side view facing left: 1 young Confucian student, 2 older bearded jinsa scholar, 3 examiner official in red robe and samo hat' },
 { f: 'sh_bg', k: 'bg', w: 1280, h: 500, p: 2, g: '실학 시험', ko: '갑오개혁 뒤 시험장: 교실 책상·칠판·서양식 창', en: 'late-19th-century Korean modern exam room after the Gabo reform: wooden desks, blackboard, western-style windows' },
 { f: 'sh_examiner', k: 'sheet', n: 2, w: 1024, h: 512, p: 2, g: '실학 시험', ko: '개화기 시험관 상반신 2칸: 무표정 / 고개 끄덕임', en: '2-frame sheet: 1890s Korean examiner in modern official uniform, waist-up: 1 neutral, 2 nodding approvingly' },
 { f: 'tv_clerk', k: 'spr', w: 256, h: 420, p: 2, g: '주막 손님', ko: '아전 전신(기존 인물 그림 화풍)', en: 'Joseon government clerk (ajeon), full body standing, carved-wood figurine look like the other townsfolk sprites, isolated' },
 { f: 'tv_swordsman', k: 'spr', w: 256, h: 420, p: 2, g: '주막 손님', ko: '떠돌이 검객 전신', en: 'wandering Joseon swordsman with a sheathed sword and straw hat, full body standing, carved-wood figurine look, isolated' },
 { f: 'tv_gambler', k: 'spr', w: 256, h: 420, p: 2, g: '주막 손님', ko: '말판꾼 전신(투전 패 든)', en: 'shifty Joseon gambler holding tujeon cards, full body standing, carved-wood figurine look, isolated' },
 // 생산
 { f: 'pd_forge_metal', k: 'sheet', n: 4, w: 2048, h: 512, p: 1, g: '대장간', ko: '모루 위 쇳덩이 모양 4단계(옆에서): 덩어리 / 늘어남 / 낫 모양 / 다 된 낫', en: '4-frame sheet, side view of a piece of iron on an anvil being forged: 1 rough billet, 2 drawn out bar, 3 rough sickle shape, 4 finished sickle blade; plain grey iron (no glow)' },
 { f: 'pd_forge_hammer', k: 'spr', w: 512, h: 512, p: 1, g: '대장간', ko: '대장장이 팔과 망치(손잡이 아래 왼쪽, 머리 위 오른쪽)', en: 'blacksmith forearm gripping a heavy hammer, hammer head top right, handle bottom left, isolated' },
 { f: 'pd_spark', k: 'spr', w: 512, h: 512, p: 1, g: '대장간', ko: '망치에 튀는 불꽃 다발', en: 'burst of bright orange forge sparks radiating outward from the centre, isolated' },
 { f: 'pd_forge_res', k: 'sheet', n: 3, w: 1536, h: 512, p: 1, g: '대장간', ko: '완성품 낫 3칸: 찌그러진 / 보통 / 날이 선 명품', en: '3-frame sheet of finished sickles on cloth: 1 bent warped botched, 2 plain usable, 3 superb polished gleaming edge' },
 { f: 'pd_porter', k: 'sheet', n: 2, w: 1024, h: 512, p: 2, g: '짐 나르기', ko: '지게에 짐 진 일꾼 걷기 2칸(오른쪽)', en: '2-frame walk cycle: Joseon porter carrying a jige A-frame loaded with sacks, walking right, side view' },
 { f: 'pd_sacks', k: 'sheet', n: 4, w: 2048, h: 512, p: 2, g: '짐 나르기', ko: '쌓인 짐 더미 4단계(적음→많음)', en: '4-frame sheet: pile of grain sacks and crates growing from small to large' },
 { f: 'pd_wood_bg', k: 'bg', w: 1280, h: 720, p: 2, g: '나무', ko: '산 속 벌목·제재 마당(통나무 받침대 자리 가운데)', en: 'Joseon mountain logging yard with stacked timber, chopping block area in the centre, pine forest' },
 { f: 'pd_log', k: 'sheet', n: 3, w: 1536, h: 512, p: 2, g: '나무', ko: '통나무 3칸: 통째 / 반쯤 쪼개짐(톱 자국) / 장작 더미', en: '3-frame sheet: 1 whole log on a block, 2 log half split, 3 neat pile of split firewood' },
 { f: 'pd_axe', k: 'spr', w: 512, h: 512, p: 2, g: '나무', ko: '도끼(자루 아래, 날 위)', en: 'wood-cutting axe, handle at bottom, blade at top, isolated' },
 { f: 'pd_saw', k: 'spr', w: 768, h: 256, p: 2, g: '나무', ko: '큰 톱(가로)', en: 'large two-man crosscut saw, horizontal, isolated' },
 { f: 'pd_loom', k: 'spr', w: 1024, h: 640, p: 2, g: '베 짜기', ko: '베틀 정면(날실 가로로 넓게)', en: 'traditional Korean wooden loom (betl) front view with wide warp threads, isolated' },
 { f: 'pd_shuttle', k: 'spr', w: 256, h: 96, p: 2, g: '베 짜기', ko: '북(배 모양 나무 북)', en: 'boat-shaped wooden weaving shuttle, isolated' },
 { f: 'pd_cloth_res', k: 'sheet', n: 3, w: 1536, h: 512, p: 2, g: '베 짜기', ko: '짠 천 3칸: 엉성한 / 보통 무명 / 고운 비단', en: '3-frame sheet of folded woven cloth: 1 loose uneven, 2 plain cotton, 3 fine lustrous silk' },
 { f: 'pd_clay', k: 'sheet', n: 3, w: 1536, h: 512, p: 2, g: '물레', ko: '물레 위 흙 3단계: 덩이 / 올라옴 / 항아리 꼴', en: '3-frame sheet: clay on a potter’s wheel, 1 lump, 2 raised cylinder, 3 shaped jar' },
 { f: 'pd_hands', k: 'spr', w: 512, h: 384, p: 2, g: '물레', ko: '흙을 감싸 쥔 두 손(가운데 비움)', en: 'two potter’s hands cupped as if shaping clay, gap in the middle, isolated' },
 { f: 'pd_pot_res', k: 'sheet', n: 3, w: 1536, h: 512, p: 2, g: '물레', ko: '완성 그릇 3칸: 찌그러진 / 보통 옹기 / 고운 백자 항아리', en: '3-frame sheet: 1 lopsided cracked pot, 2 plain onggi jar, 3 elegant white porcelain moon jar' },
 { f: 'pd_jakdu', k: 'sheet', n: 2, w: 1024, h: 512, p: 2, g: '약방', ko: '작두 2칸: 날 들림 / 날 내림', en: '2-frame sheet: Korean herbal medicine cutter (jakdu), 1 blade raised, 2 blade pressed down' },
 { f: 'pd_herb', k: 'sheet', n: 2, w: 1024, h: 512, p: 2, g: '약방', ko: '약재 2칸: 뿌리·나무껍질 다발 / 고르게 썬 약재', en: '2-frame sheet: 1 bundle of medicinal roots and bark, 2 neatly sliced herbs' },
 { f: 'pd_yaktang', k: 'spr', w: 512, h: 512, p: 2, g: '약방', ko: '화로 위 약탕기(불꽃 없이)', en: 'clay herbal medicine pot (yaktanggi) on a small charcoal brazier, no flame, isolated' },
 { f: 'pd_flame', k: 'sheet', n: 2, w: 512, h: 256, p: 2, g: '약방', ko: '숯불 불꽃 2칸(일렁임)', en: '2-frame sheet: small charcoal fire flames flickering' },
 { f: 'pd_ph_res', k: 'sheet', n: 3, w: 1536, h: 512, p: 2, g: '약방', ko: '탕약 사발 3칸: 탁하고 탄 / 보통 / 맑고 진한', en: '3-frame sheet of herbal decoction bowls: 1 murky burnt, 2 ordinary, 3 clear rich amber' },
 { f: 'pd_guest', k: 'sheet', n: 2, w: 1024, h: 512, p: 2, g: '주막 일', ko: '주막 평상에 앉은 손님 2칸: 가만 / 손 들고 부름', en: '2-frame sheet: Joseon tavern customer sitting at a low table, 1 waiting, 2 raising a hand calling' },
 { f: 'pd_gukbap', k: 'spr', w: 256, h: 256, p: 2, g: '주막 일', ko: '국밥 그릇(김 남)', en: 'steaming bowl of gukbap rice soup on a small tray, isolated' },
 // 사냥
 { f: 'hn_forest', k: 'bg', w: 1280, h: 720, p: 2, g: '사냥', ko: '조선 산숲(덤불·나무 사이 빈 터)', en: 'Korean mountain forest clearing with shrubs, pine and oak trees, open ground in the middle, morning light' },
 { f: 'hn_pheasant', k: 'sheet', n: 2, w: 1024, h: 512, p: 2, g: '사냥', ko: '꿩 날기 2칸(오른쪽)', en: '2-frame flying cycle: Korean ring-necked pheasant flying right, side view' },
 { f: 'hn_hare', k: 'sheet', n: 2, w: 1024, h: 512, p: 2, g: '사냥', ko: '산토끼 뛰기 2칸(오른쪽)', en: '2-frame hop cycle: brown mountain hare running right, side view' },
 { f: 'hn_fox', k: 'sheet', n: 2, w: 1024, h: 512, p: 2, g: '사냥', ko: '여우 달리기 2칸', en: '2-frame trot: red fox trotting right, side view' },
 { f: 'hn_deer', k: 'sheet', n: 2, w: 1024, h: 512, p: 2, g: '사냥', ko: '노루·사슴 2칸: 걷기 / 멈춰 고개 듦', en: '2-frame sheet: roe deer side view facing right, 1 walking, 2 standing alert head up' },
 { f: 'hn_boar', k: 'sheet', n: 2, w: 1024, h: 512, p: 2, g: '사냥', ko: '멧돼지 정면 쪽 달려옴 2칸', en: '2-frame sheet: wild boar charging toward the viewer, three-quarter front view' },
 { f: 'hn_crane', k: 'sheet', n: 2, w: 1024, h: 512, p: 3, g: '사냥', ko: '두루미 날기 2칸', en: '2-frame flying cycle: red-crowned crane flying right' },
 { f: 'hn_bush', k: 'sheet', n: 2, w: 1024, h: 512, p: 3, g: '사냥', ko: '덤불 2칸: 가만 / 흔들림', en: '2-frame sheet: dense bush, 1 still, 2 shaking with leaves flying' },
 { f: 'hn_spear', k: 'sheet', n: 2, w: 1024, h: 512, p: 2, g: '사냥', ko: '1인칭 창 든 두 손 2칸: 겨눔 / 내지름', en: '2-frame first-person sheet: hands gripping a hunting spear, 1 braced, 2 thrusting forward' },
 // 공무
 { f: 'dt_paddy', k: 'bg', w: 1280, h: 720, p: 3, g: '공무', ko: '모내기 논(물 찬 논, 못줄)', en: 'flooded Korean rice paddy at planting time with a guide rope across, villagers far away' },
 { f: 'dt_seedling', k: 'sheet', n: 2, w: 512, h: 256, p: 3, g: '공무', ko: '모 한 포기 2칸: 곧게 / 비뚤게', en: '2-frame sheet: rice seedling clump, 1 planted upright, 2 planted crooked' },
 { f: 'dt_drill_bg', k: 'bg', w: 1280, h: 720, p: 3, g: '공무', ko: '고을 군사 조련장(깃발·장대)', en: 'Joseon county troop drill ground with banners and a command platform' },
 { f: 'dt_soldiers', k: 'sheet', n: 2, w: 2048, h: 512, p: 3, g: '공무', ko: '창 든 군사 대열 2칸: 세워 듦 / 일제히 찌름', en: '2-frame sheet: row of Joseon spearmen, 1 spears upright, 2 all thrusting forward in unison' },
 { f: 'dt_flood_bg', k: 'bg', w: 1280, h: 720, p: 3, g: '공무', ko: '불어난 강가 둑(흙탕물)', en: 'swollen muddy river in flood beside an earthen levee, rain clouds' },
 { f: 'dt_sandbag', k: 'spr', w: 256, h: 160, p: 3, g: '공무', ko: '흙 채운 가마니', en: 'straw sack filled with earth (sandbag), isolated' },
 // 추격 (그림요청_1207 의 「추격전 지도 1 + 숨는 곳 8」 줄에 파일 이름을 정함 + 달리기 3)
 { f: 'ch_map', k: 'bg', w: 1280, h: 720, p: 2, g: '추격', ko: '고을 조감 지도(위에서 비스듬히, 4×2 칸에 숨을 곳이 놓일 빈 터, 글자 없음)', en: 'top-down three-quarter view map of a small Joseon market town, painted like a folk map, dirt lanes dividing it into a loose 4-by-2 grid of open lots (leave the lots empty), no text' },
 { f: 'ch_sp_alley', k: 'spr', w: 256, h: 256, p: 2, g: '추격', ko: '숨는 곳 아이콘: 좁은 골목', en: 'icon: narrow Joseon back alley between stone walls, isolated' },
 { f: 'ch_sp_house', k: 'spr', w: 256, h: 256, p: 2, g: '추격', ko: '숨는 곳 아이콘: 초가집', en: 'icon: small thatched-roof cottage, isolated' },
 { f: 'ch_sp_market', k: 'spr', w: 256, h: 256, p: 2, g: '추격', ko: '숨는 곳 아이콘: 장터 좌판', en: 'icon: market stall with awning and goods, isolated' },
 { f: 'ch_sp_tavern', k: 'spr', w: 256, h: 256, p: 2, g: '추격', ko: '숨는 곳 아이콘: 주막 뒤뜰(항아리)', en: 'icon: tavern backyard with large crocks, isolated' },
 { f: 'ch_sp_well', k: 'spr', w: 256, h: 256, p: 2, g: '추격', ko: '숨는 곳 아이콘: 우물가', en: 'icon: stone village well with bucket, isolated' },
 { f: 'ch_sp_haystack', k: 'spr', w: 256, h: 256, p: 2, g: '추격', ko: '숨는 곳 아이콘: 짚단 더미', en: 'icon: pile of rice-straw bundles, isolated' },
 { f: 'ch_sp_smithy', k: 'spr', w: 256, h: 256, p: 2, g: '추격', ko: '숨는 곳 아이콘: 대장간 뒤', en: 'icon: back of a small smithy with chimney smoke, isolated' },
 { f: 'ch_sp_shrine', k: 'spr', w: 256, h: 256, p: 2, g: '추격', ko: '숨는 곳 아이콘: 서낭당(돌무더기·오색천 나무)', en: 'icon: seonangdang village shrine, stone cairn and tree tied with five-colour cloth, isolated' },
 { f: 'ch_run_bg', k: 'bg', w: 2048, h: 720, p: 2, g: '추격', ko: '고을 골목 가로 긴 배경(이어 붙이기)', en: 'wide horizontally tileable side view of a Joseon town lane with walls, gates and eaves, seamless left-right edges' },
 { f: 'ch_me', k: 'sheet', n: 2, w: 1024, h: 512, p: 2, g: '추격', ko: '쫓는 나(포졸풍 복장) 달리기 2칸(오른쪽)', en: '2-frame run cycle: young Joseon man in plain hanbok with headband running right, side view' },
 { f: 'ch_fug', k: 'sheet', n: 2, w: 1024, h: 512, p: 2, g: '추격', ko: '도망치는 말판꾼 달리기 2칸(오른쪽, 뒤돌아봄)', en: '2-frame run cycle: shifty Joseon gambler fleeing to the right, glancing back over his shoulder, side view' }
];
// 활쏘기 고증: 경국대전 무과 초시 — 목전 240보·철전 80보·편전 130보(멀리 쏘기), 기사·기창·격구. 무대는 「먼 과녁을 맞히기」로 보여 준다(사용자 지시).
const DIST = { mok: 240, cheol: 80 };
// 난이도 표(12/08 설계7 맞춤: 모의 입력 서툰·보통·잘함 → 보통 0.5~0.7 · 잘함 0.85+, _tools_mg1208/tune_sim.js 가 이 표를 읽는다)
const TUNE = {
  gisa: { xs: 780, fly: 0.32, zh: 40, drawT: 0.7, minPow: 0.6 },
  gichang: { reach: 700 },
  polo: { need: 6, zh: 30, back: 300, extraSec: 3, lostSec: 0.6, behind: 110 },
  forge: { n: 6, beat: 0.8, lead: 1.0, coolPad: 0.6, win: [0.045, 0.1, 0.24], q: [1, 0.75, 0.45], heatBase: 0.78, dent: 0.06 },
  pharm: { n: 4, beat: 0.85, lead: 0.9, win: [0.045, 0.1, 0.22], q: [1, 0.75, 0.45], boil: 5, zone: [0.6, 0.695], up: 0.55, down: 0.32 }
};

/* ---------- 도우미 ---------- */
const clamp01 = v => Math.max(0, Math.min(1, v));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const lerp = (a, b, t) => a + (b - a) * t;
const wait = ms => new Promise(r => setTimeout(r, ms));
const L = (k, o) => (MG() ? MG().L(k, o) : k);
function el(tag, css, text) { const e = document.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; return e; }
function tri(x) { const m = ((x % 2) + 2) % 2; return m < 1 ? m : 2 - m; }
function barScore(pos, c, w) { const d = Math.abs(pos - c), h = w / 2; return d <= h ? 1 - BAR_IN_ZONE_MIN * (d / h) : clamp01(BAR_IN_ZONE_MIN - (d - h) / w); }
function sfx(n, v) { try { if (typeof AUD !== 'undefined' && AUD && AUD.on && typeof AUD.play === 'function') AUD.play('snd/' + n + '.mp3', v == null ? 0.6 : v); } catch (e) {} }
const FONT = () => { try { return getComputedStyle(document.body).fontFamily || 'sans-serif'; } catch (e) { return 'sans-serif'; } };

/* ---------- 그림 불러오기 (있는 파일만) ---------- */
const IM = {}, cache = {};
const artFiles = () => (window.MGART1208 && window.MGART1208.files) || {};
function urlOf(n) { if (n.indexOf('img/') === 0) return n; const f = artFiles()[n]; return f ? DIR + f : null; }
function load(n) {
  if (cache[n]) return cache[n];
  const u = urlOf(n); if (!u) return Promise.resolve(null);
  return (cache[n] = new Promise(res => { const im = new Image(); im.onload = () => { IM[n] = im; res(im); }; im.onerror = () => { delete cache[n]; res(null); }; im.src = u; }));
}
function ready(names) {
  if (!names || names.some(n => !urlOf(n))) return Promise.resolve(false);
  return Promise.race([Promise.all(names.map(load)).then(a => a.every(Boolean)), wait(LOAD_TIMEOUT_MS).then(() => false)]);
}
const have = names => !!names && names.every(n => !!urlOf(n));
// 그림이 다 있는데 아직 덜 불러왔으면 그동안 창이 비지 않게 「…」만 띄운다(곧 무대로 바뀜)
function readyIn(s, names) {
  if (!have(names)) return Promise.resolve(false);
  if (!names.every(n => IM[n]) && s && s.body) { s.clear(); s.body.appendChild(el('div', 'text-align:center;padding:40px 0;font-size:22px;opacity:.6', '…')); }
  return ready(names);
}

/* ---------- 무대(캔버스) ---------- */
function stage(parent, before, h) {
  const hh = h || H;
  const wrap = el('div', `position:relative;box-sizing:border-box;width:100%;max-width:calc((100vh - 150px) * ${W} / ${hh});aspect-ratio:${W}/${hh};margin:6px auto 4px;border:2px solid #7a2a1a;border-radius:8px;overflow:hidden;background:#1b140c;touch-action:none;user-select:none;-webkit-user-select:none;cursor:crosshair`);
  wrap.className = 'mg1208-stage';
  const cv = document.createElement('canvas'); cv.width = W; cv.height = hh; cv.style.cssText = 'width:100%;height:100%;display:block';
  wrap.appendChild(cv);
  if (before) parent.insertBefore(wrap, before); else parent.appendChild(wrap);
  const st = { wrap, cv, ctx: cv.getContext('2d'), H: hh, live: true, raf: 0, px: W / 2, py: hh / 2, pmoved: false, held: new Set(), offs: [], font: FONT() };
  st.stop = () => { st.live = false; cancelAnimationFrame(st.raf); st.offs.splice(0).forEach(f => { try { f(); } catch (e) {} }); };
  st.remove = () => { st.stop(); if (wrap.parentNode) wrap.parentNode.removeChild(wrap); };
  return st;
}
function loop(st, fn) {
  let last = performance.now();
  const f = now => {
    if (!st.live) return;
    if (!st.wrap.isConnected) { st.stop(); return; }                 // 창이 지워지면 스스로 멈춘다
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
    try { fn(dt, now); } catch (e) { console.warn('[mgscene1208]', e); if (st.onErr) st.onErr(e); return; }
    if (st.live) st.raf = requestAnimationFrame(f);
  };
  st.raf = requestAnimationFrame(f);
}
// 입력: 스페이스·엔터·누르기(down/up), 화살표(조준), 끌기(조준), 그 밖 키(key)
function input(st, h) {
  let spAlt = false;   // 12/08 사용자: 겨루는 판에선 Space = 방해(H) — 주 동작은 Enter·클릭·터치
  const kd = e => {
    if (e.key === ' ' && h.key) { if (e.repeat && spAlt) { e.preventDefault(); e.stopPropagation(); return; } if (!e.repeat && h.key({ key: 'h', space: true }) === true) { spAlt = true; e.preventDefault(); e.stopPropagation(); return; } }
    if (KEYP.includes(e.key)) { if (!e.repeat && h.down) h.down(); e.preventDefault(); e.stopPropagation(); return; }
    if (ARROWS[e.key] && h.aim) { st.held.add(e.key); e.preventDefault(); e.stopPropagation(); return; }
    if (h.key && !e.repeat && h.key(e) === true) { e.preventDefault(); e.stopPropagation(); }
  };
  const ku = e => {
    if (e.key === ' ' && spAlt) { spAlt = false; e.preventDefault(); e.stopPropagation(); return; }
    if (KEYP.includes(e.key)) { if (h.up) h.up(); e.preventDefault(); e.stopPropagation(); return; }
    if (ARROWS[e.key]) st.held.delete(e.key);
  };
  const pos = e => { const r = st.cv.getBoundingClientRect(); if (!r.width) return; st.px = (e.clientX - r.left) * W / r.width; st.py = (e.clientY - r.top) * st.H / r.height; st.pmoved = true; };
  const pd = e => { pos(e); try { st.wrap.setPointerCapture(e.pointerId); } catch (x) {} if (h.down) h.down(e); e.preventDefault(); };
  const pm = e => { if (h.aim || h.hover) pos(e); };
  const pu = () => { if (h.up) h.up(); };
  document.addEventListener('keydown', kd, true); document.addEventListener('keyup', ku, true);
  st.wrap.addEventListener('pointerdown', pd); st.wrap.addEventListener('pointermove', pm); st.wrap.addEventListener('pointerup', pu); st.wrap.addEventListener('pointercancel', pu);
  st.offs.push(() => { document.removeEventListener('keydown', kd, true); document.removeEventListener('keyup', ku, true); });
}
function aimStep(st, A, dt) {
  if (st.pmoved) { A.x = st.px; A.y = st.py; st.pmoved = false; }
  st.held.forEach(k => { const d = ARROWS[k]; if (d) { A.x += d[0] * AIM_KEY_SPEED * dt; A.y += d[1] * AIM_KEY_SPEED * dt; } });
  A.x = clamp(A.x, 0, W); A.y = clamp(A.y, 0, st.H);
}

/* ---------- 그리기 도우미 (그림 파일을 놓고 움직이기만 한다) ---------- */
function cover(ctx, im, hh, dim) {
  const h = hh || H, r = Math.max(W / im.width, h / im.height), w = im.width * r, ht = im.height * r;
  ctx.drawImage(im, (W - w) / 2, (h - ht) / 2, w, ht);
  if (dim) { ctx.fillStyle = `rgba(0,0,0,${dim})`; ctx.fillRect(0, 0, W, h); }
}
function tile(ctx, im, off, hh) {
  const h = hh || H, tw = im.width * h / im.height; let x = -(((off % tw) + tw) % tw);
  for (; x < W; x += tw) ctx.drawImage(im, x, 0, tw + 1, h);
}
function spr(ctx, im, x, y, w, o) {
  if (!im) return; o = o || {};
  const n = o.n || 1, i = clamp(o.i | 0, 0, n - 1), fw = im.width / n, fh = im.height;
  const h = o.h || w * fh / fw, ax = o.ax == null ? 0.5 : o.ax, ay = o.ay == null ? 0.5 : o.ay;
  ctx.save(); if (o.a != null) ctx.globalAlpha = clamp01(o.a); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); if (o.flip) ctx.scale(-1, 1); if (o.sx) ctx.scale(o.sx, 1);
  ctx.drawImage(im, fw * i, 0, fw, fh, -ax * w, -ay * h, w, h); ctx.restore();
}
function txt(st, t, x, y, o) {
  const ctx = st.ctx; o = o || {}; ctx.save(); ctx.font = `bold ${o.size || 34}px ${st.font}`; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle';
  if (o.a != null) ctx.globalAlpha = clamp01(o.a);
  ctx.lineWidth = o.size ? Math.max(4, o.size / 6) : 6; ctx.strokeStyle = 'rgba(20,10,0,.8)'; ctx.strokeText(t, x, y); ctx.fillStyle = o.color || '#fff7e0'; ctx.fillText(t, x, y); ctx.restore();
}
// 막대 게이지(UI): v 0~1, zone [a,b], 세로면 vert
function gauge(ctx, x, y, w, h, v, o) {
  o = o || {}; ctx.save(); ctx.fillStyle = 'rgba(30,20,10,.65)'; ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
  ctx.fillStyle = 'rgba(239,227,200,.25)'; ctx.fillRect(x, y, w, h);
  if (o.zone) { ctx.fillStyle = 'rgba(198,40,40,.75)'; if (o.vert) ctx.fillRect(x, y + h * (1 - o.zone[1]), w, h * (o.zone[1] - o.zone[0])); else ctx.fillRect(x + w * o.zone[0], y, w * (o.zone[1] - o.zone[0]), h); }
  ctx.fillStyle = o.color || '#f6c453';
  if (o.needle) { ctx.fillStyle = '#fff'; if (o.vert) ctx.fillRect(x - 4, y + h * (1 - v) - 3, w + 8, 6); else ctx.fillRect(x + w * v - 3, y - 4, 6, h + 8); }
  else if (o.vert) ctx.fillRect(x, y + h * (1 - v), w, h * v); else ctx.fillRect(x, y, w * v, h);
  ctx.restore();
}
function ringCue(ctx, x, y, r, r0, good) {
  ctx.save(); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(x, y, r0, 0, TWO_PI); ctx.stroke();
  ctx.strokeStyle = good ? '#ffd54f' : '#ffffff'; ctx.beginPath(); ctx.arc(x, y, Math.max(2, r), 0, TWO_PI); ctx.stroke(); ctx.restore();
}
function reticle(ctx, x, y, r, col) {
  ctx.save(); ctx.strokeStyle = col || 'rgba(255,255,255,.9)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TWO_PI); ctx.moveTo(x - r - 10, y); ctx.lineTo(x - r + 6, y); ctx.moveTo(x + r - 6, y); ctx.lineTo(x + r + 10, y); ctx.moveTo(x, y - r - 10); ctx.lineTo(x, y - r + 6); ctx.moveTo(x, y + r - 6); ctx.lineTo(x, y + r + 10); ctx.stroke(); ctx.restore();
}
const AR_EYE = 0.588, JC_EYE = 0.3884;   /* 12/09 설계7c: ally 목각 과녁 홍심 높이 — ar_target 조선 관혁(0.406) · jc_target(0.388) */   // 과녁 그림 안 홍심 높이 비율(ar_target 512×640 · jc_target 512×512, 12/08 그림에서 잼)
const quake = (t, amp) => (t > 0 ? Math.sin(t * 70) * amp * t : 0);

/* ---------- 한 판 틀: 창 안에 제목·설명·무대·알림 ---------- */
function play(s, body) {
  return new Promise(resolve => {
    let fin = false; const cl = [];
    const end = v => { if (fin) return; fin = true; cl.splice(0).forEach(f => { try { f(); } catch (e) {} }); offA(); resolve(v); };
    const offA = s.onAbort(() => end(null));
    const g = {
      end, on: f => cl.push(f),
      layout(label, ins, h) {
        s.clear();
        const lab = el('div', 'font-size:16px;font-weight:bold;margin:4px 0', label || ''); s.body.appendChild(lab);
        const insE = el('div', 'font-size:13px;opacity:.85;margin:2px 0', ins || ''); insE.className = 'mg-ins'; s.body.appendChild(insE);
        const st = stage(s.body, null, h); st.onErr = () => end(undefined); cl.push(st.stop);
        const fb = el('div', 'min-height:22px;margin-top:4px;font-weight:bold;text-align:center'); s.body.appendChild(fb);
        return { st, lab, ins: insE, fb };
      }
    };
    try { body(g); } catch (e) { console.warn('[mgscene1208]', e); end(undefined); }
  });
}
const avg = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const ROUND = (r, n) => L('round', { i: r + 1, n });
const lab2 = (o, r, n) => (o.label ? o.label + '  ·  ' : '') + ROUND(r, n);
function fbSet(fb, sc, extra) { fb.textContent = (extra ? extra + '  ' : '') + L('pts', { s: Math.round(sc * 100) }); fb.style.color = sc >= BAR_IN_ZONE_MIN ? '#2e7d32' : '#b71c1c'; }

/* ================= 1. 조준해 쏘기 (활쏘기·조총·사냥 활) =================
   조준점 = 끌기/화살표 + 흔들림(무력이 높을수록 작다). 활: 누르는 동안 당김이 차고, 다 찬 뒤 오래 끌면 팔이 떨려 흔들림이 커진다.
   뗄 때 당김이 모자라면 아래로 떨어지고, 바람만큼 옆으로 휜다. 조총: 누르면 화승이 타는 동안(0.25초) 조준이 흔들린 채로 발사.
   맞은 자리가 과녁 중심에서 얼마나 먼지(d = 거리/과녁 반지름)로 점수: 홍심 1 · 관중 0.55~0.85 · 빗나감 0~0.3. */
function ringScore(d) { if (d <= 0.25) return 1; if (d <= 0.55) return 0.85; if (d <= 0.8) return 0.7; if (d <= 1) return 0.55; if (d <= 1.6) return 0.3 * (1.6 - d) / 0.6; return 0; }
/* ---------- 번갈아 겨루기 + 방해 (12/08 사용자 확정 — 감시_인계/미니게임_능력치보정_1208.md §4·§5) ----------
   내 차례 → 상대 차례 → … 합계로 승부(글 없이 점수 두 칸: 파랑 = 나, 빨강 = 상대). 잘하면 방해 게이지가 차고, 상대 차례에 방해 단추(H·누르기).
   상대(AI)도 게이지가 차면 내 차례에 방해 → 신호가 뜬 뒤 0.5초 안에 「막기」(B·누르기)면 막음, 못 막으면 잠깐 크게 흔들림. 능력치 보정(o.__bn)이 높을수록 덜 받음.
   돌려주는 점수는 전처럼 내 점수(0~1) — 부르는 쪽 규칙 그대로. 겨룬 결과는 s.vsResult = { me, opp, win }. */
const VS = { gHit: 0.5, gOk: 0.25, aiFill: 0.4, cueWin: 0.5, effSec: 1.2, effMul: 2.0, oppSkill: 0.6, heckleCut: 0.28, endShow: 1.3 };
function vsState(s) { if (!s) return null; if (!s.__vsP) s.__vsP = { me: window.__vsDebug ? 1 : 0, ai: window.__vsDebug ? 1 : 0, mine: [], opp: [] }; return s.__vsP; }   // 한 창(여러 발) 내내 이어지는 게이지·점수 (__vsDebug = 시험용, 게이지를 처음부터 채움)
/* 좌우 초상(12/08 사용자 「좌우에 초상화 넣어」): 점수판 왼쪽 = 내 초상(playerPt), 오른쪽 = 상대 직업 초상(x_g — 결정_캐릭초상_3D_1208: 직업별 1장, X 표시 뺀 것만) */
const FACE = { W: 180, H: 222, Y: 50, LX: 20, RX: 1080, BAND: 30 };   // 12/08 2차: 구석·약 2배·이름 띠
const FACE_TX = { fj_opp_champion: '무관|Military officer|武官|武官|武官|Oficial militar|Oficial militar|Militäroffizier|Officier militaire|Военный чиновник|Võ quan|Perwira militer|Askerî memur|Oficer wojskowy|Ufficiale militare|Військовий урядник|ขุนนางฝ่ายทหาร|ضابط عسكري|सैन्य अधिकारी|Military officer|Military officer|Military officer|Military officer|Military officer|Military officer|Military officer', fj_opp_expert: '고수|Master|達人|高手|高手|Maestro|Mestre|Meister|Maître|Мастер|Cao thủ|Jagoan|Usta|Mistrz|Maestro|Майстер|ยอดฝีมือ|المتمرّس|उस्ताद|Master|Master|Master|Master|Master|Master|Master', fj_opp_gambler2: '장사|Strongman|力士|大力士|大力士|Forzudo|Homem forte|Kraftprotz|Colosse|Силач|Lực sĩ|Orang kuat|Pehlivan|Siłacz|Forzuto|Силач|จอมพลัง|رجل قوي|बलवान|Strongman|Strongman|Strongman|Strongman|Strongman|Strongman|Strongman', fj_opp_carpenter: '장인|Artisan|職人|匠人|匠人|Artesano|Artesão|Handwerker|Artisan|Мастеровой|Thợ cả|Pengrajin|Usta zanaatkâr|Rzemieślnik|Artigiano|Ремісник|ช่างฝีมือ|حِرَفي|कारीगर|Artisan|Artisan|Artisan|Artisan|Artisan|Artisan|Artisan', fj_opp_patron: '손님|Guest|客|客人|客人|Huésped|Hóspede|Gast|Hôte|Гость|Khách|Tamu|Misafir|Gość|Ospite|Гість|แขก|ضيف|मेहमान|Guest|Guest|Guest|Guest|Guest|Guest|Guest', fj_x_g_m_general_05: '무관|Military officer|武官|武官|武官|Oficial militar|Oficial militar|Militäroffizier|Officier militaire|Военный чиновник|Võ quan|Perwira militer|Askerî memur|Oficer wojskowy|Ufficiale militare|Військовий урядник|ขุนนางฝ่ายทหาร|ضابط عسكري|सैन्य अधिकारी|Military officer|Military officer|Military officer|Military officer|Military officer|Military officer|Military officer', fj_x_g_podol_01: '포졸|Constable|捕卒|捕快|捕快|Alguacil|Meirinho|Büttel|Sergent du guet|Стражник|Lính bắt|Opas|Zaptiye|Pachołek|Sbirro|Стражник|ตำรวจหลวง|شرطي|सिपाही|Constable|Constable|Constable|Constable|Constable|Constable|Constable', fj_x_g_hunter_05: '포수|Hunter|猟師|猎人|獵人|Cazador|Caçador|Jäger|Chasseur|Охотник|Thợ săn|Pemburu|Avcı|Myśliwy|Cacciatore|Мисливець|นายพราน|صياد|शिकारी|Hunter|Hunter|Hunter|Hunter|Hunter|Hunter|Hunter', fj_x_g_smith_01: '대장장이|Blacksmith|鍛冶屋|铁匠|鐵匠|Herrero|Ferreiro|Schmied|Forgeron|Кузнец|Thợ rèn|Pandai besi|Demirci|Kowal|Fabbro|Коваль|ช่างตีเหล็ก|حداد|लोहार|Blacksmith|Blacksmith|Blacksmith|Blacksmith|Blacksmith|Blacksmith|Blacksmith', fj_x_g_farmer_01: '장사|Strongman|力士|大力士|大力士|Forzudo|Homem forte|Kraftprotz|Colosse|Силач|Lực sĩ|Orang kuat|Pehlivan|Siłacz|Forzuto|Силач|จอมพลัง|رجل قوي|बलवान|Strongman|Strongman|Strongman|Strongman|Strongman|Strongman|Strongman', fj_x_g_m_common_01: '놀이꾼|Player|遊び手|玩家|玩家|Jugador|Jogador|Spieler|Joueur|Игрок|Người chơi|Pemain|Oyuncu|Gracz|Giocatore|Гравець|ผู้เล่น|لاعب|खिलाड़ी|Player|Player|Player|Player|Player|Player|Player' };
if (MG()) MG().addDict(FACE_TX); else addEventListener('load', () => { if (MG()) MG().addDict(FACE_TX); });
function myFaceLabel() { try { const p = G.p, pr = typeof profById === 'function' ? profById(p.prof) : null; return (p.name || '') + (pr && pr.n ? ' · ' + pr.n : ''); } catch (e) { return ''; } }
const FACE_IM = {};
function faceIm(k) { if (!k) return null; if (!FACE_IM[k]) { const im = new Image(); im.decoding = 'async'; im.src = k.indexOf('opp_') === 0 ? 'img/mg1208/' + k + '.webp' : 'img/pt_' + k + '.webp'; FACE_IM[k] = im; } const im = FACE_IM[k]; return im.complete && im.naturalWidth > 0 ? im : null; }
function myFaceKey() { try { const p = G.p; return typeof playerPt === 'function' ? playerPt(p) : (p.pt || (p.sex === 'f' ? 'f_common' : 'm_common')); } catch (e) { return 'm_common'; } }
function drawFace(ctx, k, x, col, label, txtFn) {
  const im = faceIm(k); ctx.save(); ctx.fillStyle = 'rgba(20,12,6,.7)'; ctx.fillRect(x - 3, FACE.Y - 3, FACE.W + 6, FACE.H + 6);
  if (im) { const sc = Math.max(FACE.W / im.naturalWidth, FACE.H / im.naturalHeight), w = im.naturalWidth * sc, h = im.naturalHeight * sc; ctx.beginPath(); ctx.rect(x, FACE.Y, FACE.W, FACE.H); ctx.clip(); ctx.drawImage(im, x + (FACE.W - w) / 2, FACE.Y, w, h); }
  ctx.restore(); ctx.save(); ctx.lineWidth = 4; ctx.strokeStyle = col; ctx.strokeRect(x - 1, FACE.Y - 1, FACE.W + 2, FACE.H + 2);
  if (label) { ctx.fillStyle = col; ctx.globalAlpha = 0.9; ctx.fillRect(x - 3, FACE.Y + FACE.H + 2, FACE.W + 6, FACE.BAND); }
  ctx.restore(); if (label && txtFn) txtFn(label, x + FACE.W / 2, FACE.Y + FACE.H + 2 + FACE.BAND / 2, { size: 18 });
}
const FINE_PTR = (() => { try { return matchMedia('(pointer:fine)').matches; } catch (e) { return true; } })();
function vsKit(st, o, opt, s) {
  const bn = clamp01((o.__bn || 0) / 0.35), P = vsState(s) || { me: 0, ai: 0, mine: [], opp: [] };
  const K = { me: P.me, ai: P.ai, mine: P.mine, opp: P.opp, cue: null, effUntil: -1, msg: null, msgT: 0 };
  K.save = () => { P.me = K.me; P.ai = K.ai; };
  const mk = (ico, key, side) => {
    const b = el('button', `position:absolute;${side}:12px;bottom:12px;padding:6px 14px;font-size:20px;font-weight:bold;border-radius:12px;border:2px solid #f3d27a;background:rgba(40,22,10,.88);color:#ffe9b0;cursor:pointer;touch-action:manipulation;display:none;z-index:3;font-family:inherit`);
    b.type = 'button'; b.textContent = ico + ' ' + L(key) + (FINE_PTR ? (side === 'left' ? ' · Space' : ' · B') : '');   /* 12/08: 방해 = Space, 막기 = B (마우스 화면만 표시) */ b.addEventListener('pointerdown', e => e.stopPropagation()); st.wrap.appendChild(b); return b;
  };
  K.hBtn = mk(opt.icon || '📣', opt.key || 'sc_heckle', 'left'); K.bBtn = mk('🛡', 'sc_block', 'right');
  K.gain = sc => { K.me = Math.min(2, K.me + (sc >= 0.85 ? VS.gHit : sc >= 0.55 ? VS.gOk : 0)); };
  K.aiGain = sc => { K.ai = Math.min(2, K.ai + VS.aiFill * (sc >= 0.55 ? 1 : 0.5)); };
  K.planCue = () => { K.cue = null; if (K.ai >= 1 && Math.random() < 0.75) { K.ai -= 1; K.cue = { at: rnd(0.7, 2.0), t0: -1, done: false, blocked: false }; } };
  K.myStep = t => {                                        // 내 차례 매 프레임: 상대 방해 신호·막기·효과
    const c = K.cue; K.bBtn.style.display = 'none';
    if (c && !c.done) {
      if (c.t0 < 0 && t >= c.at) { c.t0 = t; sfx(opt.cueFx || 'sfx_crowd', 0.5); }
      if (c.t0 >= 0) { K.bBtn.style.display = ''; if (t - c.t0 > VS.cueWin) { c.done = true; K.effUntil = t + VS.effSec; } }
    }
    return t < K.effUntil ? 1 + (VS.effMul - 1) * (1 - 0.5 * bn) : 1;   // 흔들림 배수
  };
  K.block = t => { const c = K.cue; if (c && !c.done && c.t0 >= 0 && t - c.t0 <= VS.cueWin) { c.done = c.blocked = true; K.msg = '🛡'; K.msgT = t; sfx('bt_clash1', 0.5); return true; } return false; };
  K.oppReady = on => { K.hBtn.style.display = on ? '' : 'none'; K.hBtn.disabled = !(K.me >= 1); K.hBtn.style.opacity = K.me >= 1 ? '1' : '.45'; };
  K.heckle = t => { if (K.me < 1 || K.heckled) return false; K.me -= 1; K.heckled = true; K.msg = opt.icon || '📣'; K.msgT = t; sfx(opt.heckleFx || 'sfx_crowd', 0.6); K.angry(t); return true; };
  K.angryT = -9; K.angry = t => { K.angryT = t; try { if (window.MGAngry) MGAngry.sound(o.oppSex || opt.sex || 'm'); } catch (e) {} };   // 12/08 사용자: 방해 성공 → 상대가 화냄(소리 + 초상 붉어짐·흔들림·💢)
  K.oppQ = () => clamp01((o.oppSkill != null ? o.oppSkill : VS.oppSkill) + rnd(-0.22, 0.18) - (K.heckled ? VS.heckleCut : 0));
  K.hud = (ctx, t, txtFn) => {                             // 점수판(글 없이 숫자)·게이지·방해 표시
    const fk = o.oppFace || opt.face || 'opp_patron'; drawFace(ctx, myFaceKey(), FACE.LX, '#5b8def', myFaceLabel(), txtFn); const ak = (t - K.angryT) / 0.9, ax = window.MGAngry ? MGAngry.shake(ak) : 0; drawFace(ctx, fk, FACE.RX + ax, '#e0574a', o.oppName || (MG() ? MG().L('fj_' + fk) : ''), txtFn); if (window.MGAngry) MGAngry.canvas(ctx, FACE.RX + ax, FACE.Y, FACE.W, FACE.H, ak);   // 12/08 좌우 초상
    if (opt.noBoard) { if (K.cue && K.cue.t0 >= 0 && !K.cue.done) txtFn(opt.cueIcon || opt.icon || '📣', 640, 120 + 6 * Math.sin(t * 30), { size: 64 }); if (K.msg && t - K.msgT < 1.1) txtFn(K.msg, 640, 210, { size: 72, a: 1 - (t - K.msgT) / 1.1 }); return; }
    const a = Math.round(K.mine.reduce((x, y) => x + y, 0) * 100), b = Math.round(K.opp.reduce((x, y) => x + y, 0) * 100);
    ctx.save(); ctx.fillStyle = 'rgba(25,40,90,.85)'; ctx.fillRect(520, 14, 110, 52); ctx.fillStyle = 'rgba(110,25,20,.85)'; ctx.fillRect(650, 14, 110, 52); ctx.restore();
    txtFn(String(a), 575, 41, { size: 34 }); txtFn(String(b), 705, 41, { size: 34 }); txtFn(':', 640, 39, { size: 34 });
    gauge(ctx, 30, 26, 180, 14, Math.min(1, K.me), { color: '#7fb3ff' }); gauge(ctx, 1070, 26, 180, 14, Math.min(1, K.ai), { color: '#ff8a7a' });
    if (K.cue && K.cue.t0 >= 0 && !K.cue.done) txtFn(opt.icon || '📣', 640, 120 + 6 * Math.sin(t * 30), { size: 64 });
    if (K.msg && t - K.msgT < 0.9) txtFn(K.msg, 640, 200, { size: 56, a: 1 - (t - K.msgT) / 0.9 });
  };
  K.finish = s => { K.save(); K.hBtn.remove(); K.bBtn.remove(); if (opt.final === false) return null; const me = K.mine.reduce((x, y) => x + y, 0), op = K.opp.reduce((x, y) => x + y, 0); try { s.vsResult = { me, opp: op, win: me >= op }; } catch (e) {} return me >= op; };
  return K;
}
function vsEnd(V, s, fb) { const win = V.finish(s); if (win === null) return false; fb.textContent = L(win ? 'sc_win' : 'sc_lose'); fb.style.color = win ? '#2e7d32' : '#b71c1c'; return true; }
function vsKeys(V, getT, getPh, oppPh) { return e => { const k = (e.key || '').toLowerCase(); if (k === 'b') { V.block(getT()); return true; } if (k === 'h') { if (oppPh.includes(getPh())) V.heckle(getT()); return true; } return false; }; }
const OPP_TINT = 'none';   // 12/08 사용자: 상대를 통째로 파랗게 칠하지 않는다(헷갈림) — 술·끈만 파랑(blueTassel) 또는 작은 파란 표시(oppMark)
const BLUE_CACHE = new Map();
function blueTassel(im) {                                  // 그림에서 빨간 술·끈 화소만 파랑으로 바꾼 사본(그림을 새로 그리지 않음)
  if (!im) return im; if (BLUE_CACHE.has(im)) return BLUE_CACHE.get(im);
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
  try { const d = g.getImageData(0, 0, c.width, c.height), a = d.data; for (let i = 0; i < a.length; i += 4) { const r = a[i], gg = a[i + 1], b = a[i + 2]; if (a[i + 3] > 60 && r > 90 && r > gg * 2.0 && r > b * 2.0) { a[i] = Math.round(b * 0.5); a[i + 1] = Math.round(r * 0.45); a[i + 2] = Math.min(255, r + 30); } } g.putImageData(d, 0, 0); } catch (e) {}
  BLUE_CACHE.set(im, c); return c;
}
function oppMark(ctx, x, y) { ctx.save(); ctx.fillStyle = '#2f6fd6'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 14, y - 22); ctx.lineTo(x + 14, y - 22); ctx.lineTo(x, y); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }   // 상대 표시(UI): 머리 위 작은 파란 세모
function aimGame(s, o, cfg) {
  return play(s, g => {
    const { st, lab, fb } = g.layout(o.label, cfg.ins);
    const ctx = st.ctx, rounds = cfg.rounds, scores = [], ease = Math.max(0.5, cfg.ease || 1);
    let r = -1, ph, t, A, pow, holding, holdT, igT, fly, show, wind, stuck = [], shotAt = 0, swayMul = 1, endT = -1;
    const V = cfg.vs ? vsKit(st, o, cfg.vs, s) : null, OP = cfg.vs || {};   // 번갈아 겨루기(12/08)
    let oppT = 0, oppFly = null;
    const T = tt => cfg.tpos ? cfg.tpos(tt) : { x: cfg.tx, y: cfg.ty };
    function next() {
      r++;
      if (r >= rounds) { if (V) { const win = V.finish(s); if (win === null) { g.end(clamp01(avg(scores))); return; } fb.textContent = L(win ? 'sc_win' : 'sc_lose'); fb.style.color = win ? '#2e7d32' : '#b71c1c'; ph = 'end'; endT = 0; return; } g.end(clamp01(cfg.final ? cfg.final(scores) : avg(scores))); return; }   // 12/09 설계7c: cfg.final = 여러 발 합산(연노)
      ph = 'aim'; t = 0; pow = 0; holding = false; holdT = 0; igT = 0; fly = null; show = 0; oppFly = null; if (V) { V.heckled = false; V.planCue(); V.oppReady(false); }
      wind = cfg.wind ? Math.round(rnd(-3, 3)) : 0; stuck = cfg.keepStuck ? stuck : [];
      const t0 = T(0); A = { x: t0.x + rnd(-200, 200), y: t0.y + rnd(-40, 120) };
      lab.textContent = lab2(o, r, rounds) + (cfg.dist ? '  ·  ' + L('sc_dist', { d: cfg.dist }) : '') + (cfg.wind ? '  ·  ' + L('wind', { w: wind ? (wind > 0 ? '→' : '←').repeat(Math.abs(wind)) : L('calm') }) : '');
      fb.textContent = '';
    }
    const sway = () => {
      const fat = cfg.drawT ? Math.max(0, holdT - cfg.drawT - 0.35) * 1.1 : 0, a = cfg.sway / ease * (1 + fat) * swayMul;
      return { x: a * (Math.sin(TWO_PI * 0.53 * t) + 0.45 * Math.sin(TWO_PI * 1.37 * t + 1)), y: a * (Math.sin(TWO_PI * 0.41 * t + 2) + 0.4 * Math.sin(TWO_PI * 1.11 * t)) };
    };
    function fire() {
      const sw = sway(); let x = A.x + sw.x, y = A.y + sw.y, drift = 0;
      if (cfg.drawT) { const p = pow; y += (1 - p) * cfg.dropK + (p < 0.2 ? 260 : 0); drift = wind * cfg.windK / ease; }   /* 12/08 §1: 무력 보정(ease)만큼 바람에 덜 밀림 */
      fly = { x0: cfg.sx, y0: cfg.sy, x1: x + drift, y1: y, drift, k: 0, dur: cfg.fly };
      ph = 'fly'; shotAt = t; sfx(cfg.fx || (cfg.drawT ? FX.arrow : FX.gun), cfg.fxVol || 0.5);
    }
    input(st, {
      aim: true,
      down() { if (ph !== 'aim' || holding) return; if (cfg.drawT) { holding = true; holdT = 0; } else { ph = 'ignite'; igT = 0; } },
      up() { if (ph === 'aim' && holding && cfg.drawT) { holding = false; fire(); } },
      key(e) { if (!V) return false; const k = (e.key || '').toLowerCase(); if (k === 'b') { V.block(t); return true; } if (k === 'h') { if (ph === 'opp') V.heckle(t); return true; } return false; }
    });
    if (V) { V.bBtn.onclick = () => V.block(t); V.hBtn.onclick = () => { if (ph === 'opp') V.heckle(t); }; }
    next();
    loop(st, dt => {
      t += dt; if (ph === 'aim' || ph === 'show' || ph === 'fly') aimStep(st, A, dt);
      if (V) swayMul = ph === 'aim' || ph === 'ignite' ? V.myStep(t) : 1;
      if (ph === 'end') { endT += dt; if (endT >= VS.endShow) { g.end(clamp01(avg(scores))); ph = 'done'; } }
      else if (ph === 'opp') {                                  // 상대 차례: 당겼다가 쏨 — 이때 내 방해 단추
        oppT += dt; V.oppReady(true);
        if (!oppFly && oppT >= (OP.oppDraw || 1.5)) {
          const q = V.oppQ(), d = (1 - q) * 1.45 + rnd(0, 0.08), ang = rnd(0, TWO_PI), tc = T(t), R = cfg.R(tc);
          oppFly = { x0: OP.osx || 980, y0: OP.osy || 520, x1: tc.x + Math.cos(ang) * d * R, y1: tc.y + Math.sin(ang) * d * R, k: 0, d, sc: (cfg.score || ringScore)(d) };
          sfx(cfg.drawT ? FX.arrow : FX.gun, 0.4); V.oppReady(false);
        }
        if (oppFly && oppFly.k < 1) { oppFly.k += dt / cfg.fly; if (oppFly.k >= 1) { V.opp.push(oppFly.sc); V.aiGain(oppFly.sc); if (oppFly.d <= 1.6) stuck.push({ dx: oppFly.x1 - T(t).x, dy: oppFly.y1 - T(t).y, hit: oppFly.d <= 1 }); oppFly.showT = 0; } }
        else if (oppFly) { oppFly.showT += dt; if (oppFly.showT >= SHOW_S) next(); }
      }
      else if (ph === 'aim') {
        if (holding) { holdT += dt; pow = Math.min(1, pow + dt / cfg.drawT); }
        if (t > ROUND_TIMEOUT_S) { scores.push(0); if (V) V.mine.push(0); fb.textContent = L('timeup'); fb.style.color = '#b71c1c'; ph = 'show'; show = 0; }
      } else if (ph === 'ignite') { igT += dt; if (igT >= cfg.ignite) fire(); }
      else if (ph === 'fly') {
        fly.k += dt / fly.dur;
        if (fly.k >= 1) {
          const tc = T(t), R = cfg.R(tc), d = Math.hypot(fly.x1 - tc.x, fly.y1 - tc.y) / R, sc = (cfg.score || ringScore)(d);
          scores.push(sc); ph = 'show'; show = 0; if (V) { V.mine.push(sc); V.gain(sc); }
          if (d <= 1.6) stuck.push({ dx: fly.x1 - tc.x, dy: fly.y1 - tc.y, hit: d <= 1 });
          fly.hitD = d; fly.hitAt = t;
          fbSet(fb, sc, d <= 0.25 ? L(cfg.hongKey || 'sc_hong') : d <= 1 ? L(cfg.hitKey || 'sc_gwan') : L('sc_miss'));
        }
      } else if (ph === 'show') { show += dt; if (show >= SHOW_S) { if (V) { ph = 'opp'; oppT = 0; oppFly = null; holding = false; } else next(); } }
      // 그리기
      if (cfg.bgTile) tile(ctx, IM[cfg.bg], t * 40); else cover(ctx, IM[cfg.bg], st.H);
      const tc = T(t), R = cfg.R(tc), shake = fly && fly.hitAt && fly.hitD <= 1 ? quake(Math.max(0, 0.5 - (t - fly.hitAt)) * 2, 6) : 0;
      cfg.drawTarget(ctx, tc, R, t, shake, ph === 'show' && fly && fly.hitD <= 1, ph === 'show' ? show : 0);
      if (cfg.stuckImg) stuck.forEach(q => spr(ctx, IM[cfg.stuckImg], tc.x + q.dx + shake, tc.y + q.dy, cfg.stuckW || 34, {}));
      if (cfg.flag) spr(ctx, IM.ar_flag, 1130, 300, 120 + 30 * Math.abs(wind), { n: 2, i: Math.floor(t * (2 + Math.abs(wind) * 2)) % 2, ax: 0.08, ay: 0.9, flip: wind < 0, a: 0.95, h: 120 - (wind ? 0 : 40) });
      if (fly && ph === 'fly') {
        const k = fly.k, x = lerp(fly.x0, fly.x1 - fly.drift, k) + fly.drift * k * k, y = lerp(fly.y0, fly.y1, k) - Math.sin(Math.PI * k) * cfg.arc;
        const dx = (fly.x1 - fly.drift - fly.x0) + 2 * fly.drift * k, dy = (fly.y1 - fly.y0) - Math.PI * Math.cos(Math.PI * k) * cfg.arc;
        if (cfg.projectile) spr(ctx, IM[cfg.projectile], x, y, lerp(cfg.projW, cfg.projW * cfg.endScale, k), { rot: Math.atan2(dy, dx) });
      }
      if (oppFly && oppFly.k < 1) { const k = oppFly.k, x = lerp(oppFly.x0, oppFly.x1, k), y = lerp(oppFly.y0, oppFly.y1, k) - Math.sin(Math.PI * k) * cfg.arc; if (cfg.projectile) spr(ctx, IM[cfg.projectile], x, y, lerp(cfg.projW, cfg.projW * cfg.endScale, k), { rot: Math.atan2((oppFly.y1 - oppFly.y0) - Math.PI * Math.cos(Math.PI * k) * cfg.arc, oppFly.x1 - oppFly.x0) }); }
      const sw = sway();
      if (V && OP.oppShooter && (ph === 'opp' || ph === 'end')) OP.oppShooter(ctx, { t: oppT, fired: !!oppFly, heckled: V.heckled, fly: oppFly, T: T(t) });
      if (cfg.shooter && ph !== 'opp') cfg.shooter(ctx, A, sw, { ph, pow, holding, t, igT, sinceShot: ph === 'fly' || ph === 'show' ? t - shotAt : 9 });
      if (V) V.hud(ctx, t, (s2, x, y, op) => txt(st, s2, x, y, op));
      if (ph === 'aim' || ph === 'ignite') reticle(ctx, A.x + sw.x, A.y + sw.y, cfg.retR || 16, ph === 'ignite' ? '#ffb74d' : swayMul > 1 ? '#ff8a65' : null);
      if (cfg.drawT && ph === 'aim' && holding) { const py = A.y + sw.y + (1 - pow) * cfg.dropK + (pow < 0.2 ? 260 : 0), px = A.x + sw.x + wind * (cfg.windK || 0) / ease; ctx.save(); ctx.fillStyle = 'rgba(255,235,120,.9)'; ctx.strokeStyle = 'rgba(40,20,0,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px, py, 6, 0, TWO_PI); ctx.fill(); ctx.stroke(); ctx.restore(); }   // 12/08: 예상 낙하점(당김이 모자라면 아래로)
      if (cfg.drawT) { gauge(ctx, 1210, 380, 30, 260, pow, { vert: true, zone: [0.85, 1] }); txt(st, L('sc_power'), 1225, 665, { size: 24 }); }
    });
  });
}
// 투호(12/08 사용자 「투전은 투호로」): 활쏘기 틀(aimGame·번갈아·방해)을 그대로 쓴다. 병 그림 tuho_pot(ally 요청) 이 오기 전엔 장독 그림(img/jars.webp)을 임시로.
const TUHO = { R: 30, sway: 10, drawT: 0.8, dropK: 200, fly: 0.85, arc: 280, tx: 640, ty: 318, potW: 176, endScale: 0.36 };   // 12/08 마스터봇 2차: 병 몇 걸음 앞(작게·가운데 약간 위), 화살 포물선 보이게
const TUHO_POT = () => (have(['tuho_pot']) ? 'tuho_pot' : 'img/jars.webp');
function tuho(s, o) {
  let inPot = 0; const T = TUHO;
  return aimGame(s, o, {
    ins: L('sc_tuho'), rounds: o.rounds || 4, ease: o.ease || 1, wind: false, flag: false,
    bg: 'ss_bg', tx: T.tx, ty: T.ty, R: () => T.R, sway: T.sway, drawT: T.drawT, windK: 0, dropK: T.dropK, fly: T.fly, arc: T.arc,
    sx: 760, sy: 640, projectile: 'ar_arrow', projW: 300, stuckImg: null, endScale: T.endScale,
    score: d => { const v = d <= 0.55 ? 1 : d <= 1 ? 0.6 : 0; if (v > 0) inPot++; return v; },
    hongKey: 'sc_tuho_in', hitKey: 'sc_tuho_rim',
    drawTarget(ctx, tc, R, t, shake) {
      const pot = IM[TUHO_POT()], ph = pot ? T.potW * pot.height / pot.width : 200;
      ctx.save(); ctx.fillStyle = 'rgba(40,25,10,.35)'; ctx.beginPath(); ctx.ellipse(tc.x + shake, tc.y + ph * 0.92, T.potW * 0.55, 26 * T.potW / 300, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();   // 땅 그림자
      const kk = T.potW / 300; for (let k = 0; k < Math.min(inPot, 8); k++) spr(ctx, IM.ar_arrow, tc.x + (-33 + (k % 4) * 22) * kk + shake, tc.y + (-96 - (k >> 2) * 12) * kk, 300 * kk, { rot: -Math.PI / 2 + (k - 3.5) * 0.09 });   // 병에 꽂힌 화살
      spr(ctx, pot, tc.x + shake, tc.y - 20 * T.potW / 300, T.potW, { ay: 0 });
    },
    shooter(ctx, aim, sw, q) {   // 내 쪽: 화면 아래 쥔 화살(던지는 손 그림 tuho_hand 가 오면 그것) — 당길수록 뒤로, 던지면 사라짐
      if (q.sinceShot < 0.5) return;
      if (IM.tuho_hand) { spr(ctx, IM.tuho_hand, 820, H + 10, 420, { n: 2, i: q.holding ? 1 : 0, ay: 1 }); return; }
      const back = q.holding ? q.pow * 60 : 0;
      spr(ctx, IM.ar_arrow, 800 + back * 0.6, 600 + back, 360, { rot: -2.2 });
    },
    vs: o.vs === false ? null : { icon: '📣', key: 'sc_heckle', osx: 980, osy: 700, oppDraw: 1.4, face: 'opp_patron' }
  });
}
// 활쏘기 (목전·철전)
const ARCH = {
  mok:   { R: 50, sway: 20, drawT: 0.9, windK: 22, dropK: 160, fly: 0.85, arc: 190, endScale: 0.16, targetW: 150, ty: 318 },
  cheol: { R: 48, sway: 20, drawT: 1.5, windK: 9,  dropK: 250, fly: 0.55, arc: 80,  endScale: 0.24, targetW: 236, ty: 336 }
};
function archery(key, s, o) {
  const A = ARCH[key];
  return aimGame(s, o, {
    ins: L('sc_aim') + ' · ' + L('sc_wind'), rounds: o.rounds || 2, ease: o.ease || 1, wind: !!o.wind, dist: DIST[key], flag: true,
    bg: 'ar_bg', tx: 640, ty: A.ty, R: () => A.R, sway: A.sway, drawT: A.drawT, windK: A.windK, dropK: A.dropK, fly: A.fly, arc: A.arc, endScale: A.endScale,
    sx: 300, sy: 520, projectile: 'ar_arrow', projW: 150, stuckImg: 'ar_stuck', stuckW: 26,
    drawTarget(ctx, tc, R, t, shake) { spr(ctx, IM.ar_target, tc.x + shake, tc.y, A.targetW, { ay: AR_EYE }); },   // 12/08 사용자 「가운데 맞히는데 빗나감」: 과녁 그림 홍심(높이 0.44)을 판정 중심에 맞춤
    shooter(ctx, aim, sw, q) { spr(ctx, IM.ar_archer, 210, H + 10, 380, { n: 3, i: q.sinceShot < 0.6 ? 2 : q.holding ? 1 : 0, ay: 1 }); },
    vs: o.vs === false ? null : { icon: '📣', key: 'sc_heckle', osx: 980, osy: 520, oppDraw: 1.5, face: 'opp_champion',
      oppShooter(ctx, q) { const sh = q.heckled && !q.fired ? Math.sin(q.t * 40) * 6 : 0; spr(ctx, IM.ar_archer, 1070 + sh, H + 10, 380, { n: 3, i: q.fired ? 2 : q.t > 0.3 ? 1 : 0, ay: 1, flip: true }); } }
  });
}
// 조총 사격 (3발: 30·60·100보)
const MUSKET = [{ d: 30, R: 72, sway: 18, tw: 330 }, { d: 60, R: 50, sway: 22, tw: 220 }, { d: 100, R: 33, sway: 26, tw: 140 }];
function musketShot(s, o) {
  const M = MUSKET[clamp(o.shot | 0, 0, 2)];
  return aimGame(s, o, {
    ins: L('sc_musket'), rounds: 1, ease: o.ease || 1, bg: 'jc_bg', tx: 640, ty: 300, R: () => M.R, sway: M.sway, ignite: 0.25,
    fly: 0.08, arc: 0, endScale: 1, sx: 640, sy: 300, retR: 10,
    drawTarget(ctx, tc, R, t, shake) { spr(ctx, IM.jc_target, tc.x + shake, tc.y, M.tw, { ay: JC_EYE }); },   // 12/08: 홍심(높이 0.41) = 판정 중심
    stuckImg: null,
    vs: o.vs === false ? null : { icon: '📣', key: 'sc_heckle', osx: 640, osy: 300, oppDraw: 1.6, face: 'opp_expert', final: (o.shot | 0) >= MUSKET.length - 1,
      oppShooter(ctx, q) {
        if (!q.fired) { const a = M.sway * (q.heckled ? 2.4 : 1.1), x = q.T.x + a * Math.sin(q.t * 3.3) + a * 0.5 * Math.sin(q.t * 8.1), y = q.T.y + a * Math.sin(q.t * 2.7 + 1); ctx.save(); ctx.lineWidth = 2; reticle(ctx, x, y, 30, '#ff1744'); ctx.restore(); }
        else if (q.fly) { ctx.save(); ctx.fillStyle = 'rgba(20,10,5,.9)'; ctx.beginPath(); ctx.arc(q.fly.x1, q.fly.y1, 7, 0, TWO_PI); ctx.fill(); ctx.restore(); if (q.fly.k < 1 || (q.fly.showT || 0) < 0.5) spr(ctx, IM.jc_smoke, 1160, 600, 260, { a: 0.8 }); }
      } },
    shooter(ctx, aim, sw, q) {
      const kick = q.sinceShot < 0.4 ? (0.4 - q.sinceShot) * 160 : 0;
      spr(ctx, IM.jc_gun, aim.x + sw.x, aim.y + sw.y + kick, 520, { ax: 0.5, ay: 0.02 });
      if (q.sinceShot < 0.5) spr(ctx, IM.jc_smoke, aim.x + sw.x, aim.y + sw.y - 30 + kick, 300 + q.sinceShot * 300, { a: 1 - q.sinceShot * 2 });
    }
  }).then(v => { if (v != null && v !== undefined) {/* 점수 그대로 */} return v; });
}
// 사냥: 숲에서 움직이는 짐승 겨누기 (활)
const BEAST = {
  pheasant: { img: 'hn_pheasant', w: 200, R: 62, path: t => ({ x: ((t * 210) % 1700) - 200, y: 230 + Math.sin(t * 2.3) * 50 }) },
  crane:    { img: 'hn_crane', w: 260, R: 64, path: t => ({ x: ((t * 150) % 1800) - 260, y: 200 + Math.sin(t * 1.4) * 40 }) },
  hare:     { img: 'hn_hare', w: 150, R: 50, path: t => ({ x: ((t * 260) % 1600) - 160, y: 560 - Math.abs(Math.sin(t * 5)) * 60 }) },
  fox:      { img: 'hn_fox', w: 190, R: 54, path: t => ({ x: ((t * 230) % 1600) - 190, y: 560 }) },
  deer:     { img: 'hn_deer', w: 280, R: 48, path: t => { const c = t % 6; const x = c < 2 ? lerp(-280, 560, c / 2) : c < 3.6 ? 560 : lerp(560, 1560, (c - 3.6) / 2.4); return { x, y: 520, stop: c >= 2 && c < 3.6 }; } }
};
function beastOf(o) {
  const id = String(o.animal || ''), k = o.kind || '';
  if (/fox/i.test(id)) return 'fox'; if (/hare|rabbit/i.test(id)) return 'hare';
  if (k === 'deer' || /deer|elk|moose|wapiti|muntjac|chital|roe/i.test(id)) return 'deer';
  if (k === 'rare' || /crane|stork|egret/i.test(id)) return 'crane';
  return k === 'small' ? 'hare' : 'pheasant';
}
/* 12/09 설계7c(사용자): 사냥 무기마다 손맛 — o.weapon = bow(기본) · gun(조총) · xbow(연노)
   활: 당겼다 놓기 + 바람(깃발) 2발 · 조총: 누르면 불붙어 한 발, 맞힘 범위 넓고 강함(총소리로 짐승이 달아나는 것은 wildhunt1207 이 처리)
   연노: 누를 때마다 바로 한 발씩 HUNT_WP.xbow.rounds 발, 한 발은 약하고(per) 합산 HUNT_WP.xbow.need 이면 다 잡음 */
const HUNT_WP = {
  bow:  { rounds: 2, sway: 15, drawT: 0.8, wind: true, windK: 14 },
  gun:  { rounds: 1, sway: 18, ignite: 0.25, fly: 0.08, arc: 0, endScale: 1 },
  xbow: { rounds: 5, sway: 11, ignite: 0.04, fly: 0.28, arc: 30, projW: 100, per: 0.6, need: 1.5 }   // 판정 반지름 안 3발쯤 맞히면 잡음
};
const huntRing = d => (d <= 0.3 ? 1 : d <= 0.6 ? 0.8 : d <= 1 ? 0.55 : d <= 1.5 ? 0.25 * (1.5 - d) / 0.5 : 0);
const gunRing = d => (d <= 0.5 ? 1 : d <= 1.2 ? 0.85 : d <= 1.6 ? 0.4 : 0);
function huntAim(s, o) {
  const b = BEAST[beastOf(o)], wk = HUNT_WP[o.weapon] ? o.weapon : 'bow', W2 = HUNT_WP[wk];
  const base = {
    ins: o.ins ? o.ins + ' · ' + L('sc_aim') : L('sc_aim'), rounds: wk === 'bow' ? (o.rounds || W2.rounds) : W2.rounds, ease: o.ease || 1, bg: 'hn_forest', R: () => b.R, sway: W2.sway, drawT: 0.8, windK: 0, dropK: 140,
    fly: 0.4, arc: 70, endScale: 0.5, sx: 640, sy: 700, projectile: 'ar_arrow', projW: 140, stuckImg: null, hitKey: 'sc_hit', hongKey: 'sc_hit',
    tpos: t => b.path(t + 0.0001),
    score: huntRing,
    drawTarget(ctx, tc, R, t, shake, hit, showT) {
      const fr = tc.stop ? 1 : Math.floor(t * 8) % 2;
      spr(ctx, IM[b.img], tc.x, tc.y + (hit ? showT * 120 : 0), b.w, { n: 2, i: fr, a: hit ? 1 - showT * 0.8 : 1, rot: hit ? showT * 1.2 : 0 });
    }
  };
  if (wk === 'bow') Object.assign(base, { wind: W2.wind, windK: W2.windK, flag: have(['ar_flag']) });
  else if (wk === 'gun') Object.assign(base, { drawT: 0, ignite: W2.ignite, fxVol: 0.9, fly: W2.fly, arc: W2.arc, endScale: W2.endScale, projectile: null, retR: 10, score: gunRing,
    shooter(ctx, aim, sw, q) { if (!have(['jc_gun'])) return; const kick = q.sinceShot < 0.4 ? (0.4 - q.sinceShot) * 160 : 0;
      spr(ctx, IM.jc_gun, aim.x + sw.x, aim.y + sw.y + kick + 120, 520, { ax: 0.5, ay: 0.02 });
      if (q.sinceShot < 0.5 && have(['jc_smoke'])) spr(ctx, IM.jc_smoke, aim.x + sw.x, aim.y + sw.y + 90 + kick, 300 + q.sinceShot * 300, { a: 1 - q.sinceShot * 2 }); } });
  else Object.assign(base, { drawT: 0, ignite: W2.ignite, fx: FX.arrow, fly: W2.fly, arc: W2.arc, projW: W2.projW, score: d => huntRing(d) * W2.per, final: sc => sc.reduce((a, v) => a + v, 0) / W2.need });
  return aimGame(s, o, base);
}

/* ================= 2. 말 위 종목 (기사·기창·격구) — 옆으로 흐르는 들판 ================= */
const RIDE = { v: 520, riderX: 300, ground: 640 };
// 기사: 과녁이 다가온다 → 당겼다가 놓으면 화살이 0.32초 날아 「쏘는 선」(X*)에 닿는다. 그때 과녁이 선에 얼마나 가까운지로 점수.
function gisa(s, o) {
  return play(s, g => {
    const { st, lab, fb } = g.layout(o.label, L('sc_ride'));
    const ctx = st.ctx, rounds = o.rounds || 3, scores = [], ease = Math.max(0.5, o.ease || 1), XS = TUNE.gisa.xs, FLY = TUNE.gisa.fly, ZH = TUNE.gisa.zh * ease;
    let r = -1, ph, t = 0, tx, pow, holding, arrow, show, off = 0, res, mul = 1, endT = 0, op = null;
    const V = o.vs === false ? null : vsKit(st, o, { icon: '🏹', key: 'sc_toy', face: 'opp_champion' }, s);   // 12/08 §4·§5: 번갈아 + 장난감 화살
    function next() { r++; if (r >= rounds) { if (V && vsEnd(V, s, fb)) { ph = 'end'; endT = 0; return; } g.end(clamp01(avg(scores))); return; } ph = 'ride'; tx = W + 160 + rnd(0, 380); pow = 0; holding = false; arrow = null; show = 0; res = null; op = null; lab.textContent = lab2(o, r, rounds); fb.textContent = ''; if (V) { V.heckled = false; V.planCue(); V.oppReady(false); } }
    const judge = () => {
      const zh = ZH / mul, d = Math.abs(tx - XS); let sc = d <= zh ? 1 - BAR_IN_ZONE_MIN * d / zh : clamp01(BAR_IN_ZONE_MIN - (d - zh) / (2 * zh));
      if (arrow.p < TUNE.gisa.minPow) sc *= arrow.p / TUNE.gisa.minPow;
      scores.push(sc); if (V) { V.mine.push(sc); V.gain(sc); } res = { sc, hit: sc >= BAR_IN_ZONE_MIN, dy: rnd(-20, 20) }; fbSet(fb, sc, res.hit ? L('sc_gwan') : L('sc_miss')); ph = 'show'; show = 0;
    };
    input(st, {
      down() { if (ph === 'ride' && !holding) { holding = true; } },
      up() { if (ph === 'ride' && holding) { holding = false; arrow = { k: 0, p: pow }; ph = 'fly'; sfx(FX.arrow, 0.5); } },
      key: V ? vsKeys(V, () => t, () => ph, ['opp']) : null
    });
    if (V) { V.bBtn.onclick = () => V.block(t); V.hBtn.onclick = () => { if (ph === 'opp') V.heckle(t); }; }
    next();
    loop(st, dt => {
      t += dt; off += RIDE.v * dt; tx -= RIDE.v * dt; mul = V && ph === 'ride' ? V.myStep(t) : 1;
      if (ph === 'end') { endT += dt; if (endT >= VS.endShow) { ph = 'done'; g.end(clamp01(avg(scores))); } }
      else if (ph === 'opp') {                                   // 상대 차례: 같은 길을 달려 쏨(쏘기 전에 장난감 화살을 맞으면 말이 놀라 빗나가기 쉬움)
        if (!op) op = { tx: W + 160 + rnd(0, 300), q: null, k: -1, show: 0 };
        op.tx -= RIDE.v * dt; V.oppReady(op.k < 0);
        if (op.k < 0 && op.q === null && op.tx <= XS + RIDE.v * FLY + 20) { op.q = V.oppQ(); op.err = (1 - op.q) * ZH * 2.2 * (Math.random() < 0.5 ? -1 : 1); op.k = 0; sfx(FX.arrow, 0.4); }
        if (op.k >= 0 && op.k < 1) { op.k += dt / FLY; if (op.k >= 1) { const d = Math.abs(op.err), sc = d <= ZH ? 1 - BAR_IN_ZONE_MIN * d / ZH : clamp01(BAR_IN_ZONE_MIN - (d - ZH) / (2 * ZH)); op.sc = sc; V.opp.push(sc); V.aiGain(sc); } }
        else if (op.k >= 1) { op.show += dt; if (op.show >= SHOW_S) next(); }
      }
      else if (ph === 'ride') { if (holding) pow = Math.min(1, pow + dt / TUNE.gisa.drawT); if (tx < 120) { scores.push(0); if (V) V.mine.push(0); fb.textContent = L('timeup'); fb.style.color = '#b71c1c'; ph = 'show'; show = 0; res = { sc: 0, hit: false }; } }
      else if (ph === 'fly') { arrow.k += dt / FLY; if (arrow.k >= 1) judge(); }
      else if (ph === 'show') { show += dt; if (show >= SHOW_S) { if (V) { ph = 'opp'; op = null; holding = false; } else next(); } }
      tile(ctx, IM.gs_bg, off);
      if (ph === 'opp' || (ph === 'end' && op)) {
        const o2 = op || { tx: W + 400, k: -1 }, shake = V.heckled && o2.k < 0 ? Math.sin(t * 45) * 8 : 0;
        spr(ctx, IM.gs_target, o2.tx, RIDE.ground, 130, { ay: 1 });
        if (o2.k >= 1 && o2.sc >= BAR_IN_ZONE_MIN) spr(ctx, IM.ar_arrow, o2.tx - 40, 400, 110, { rot: -0.08 });
        if (o2.k >= 0 && o2.k < 1) spr(ctx, IM.ar_arrow, lerp(RIDE.riderX + 90, XS + o2.err, o2.k), lerp(420, 405, o2.k) - Math.sin(Math.PI * o2.k) * 30, 110, { rot: -0.05 });
        ctx.save(); ctx.filter = OPP_TINT; spr(ctx, IM.gs_rider, RIDE.riderX + shake, RIDE.ground + 10, 420, { n: 4, i: o2.k >= 0 && o2.k < 0.6 ? 3 : Math.floor(t * 9) % 3, ay: 1 }); ctx.restore();
        V.hud(ctx, t, (s2, x, y, q) => txt(st, s2, x, y, q)); return;
      }
      ctx.save(); ctx.setLineDash([10, 10]); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(XS, 260); ctx.lineTo(XS, 600); ctx.stroke(); ctx.restore();
      spr(ctx, IM.gs_target, tx, RIDE.ground, 130, { ay: 1 });
      if (res && res.hit) spr(ctx, IM.ar_arrow, tx - 40, 400 + res.dy, 110, { rot: -0.08 });
      const shoot = ph === 'fly' || (ph === 'show' && show < 0.3);
      spr(ctx, IM.gs_rider, RIDE.riderX + (mul > 1 ? Math.sin(t * 45) * 8 : 0), RIDE.ground + 10, 420, { n: 4, i: shoot ? 3 : Math.floor(t * 9) % 3, ay: 1 });
      if (arrow && ph === 'fly') { const k = arrow.k, drop = arrow.p < 0.6 ? (0.6 - arrow.p) * 400 * k * k : 0; spr(ctx, IM.ar_arrow, lerp(RIDE.riderX + 90, XS, k), lerp(420, 405, k) - Math.sin(Math.PI * k) * 30 + drop, 110, { rot: -0.05 + drop / 600 }); }
      if (ph === 'ride') gauge(ctx, 40, 300, 30, 260, pow, { vert: true, zone: [0.6, 1] });   // 왼쪽 끝(과녁이 오른쪽에서 들어옴)
      if (V) V.hud(ctx, t, (s2, x, y, q) => txt(st, s2, x, y, q));
    });
  });
}
// 기창: 허수아비가 창끝 선에 닿은 순간이 「찔러라」. 먼저 누르면 「너무 일렀다」 0점(옛 반응 판정과 같다).
function gichang(s, o) {
  return play(s, g => {
    const { st, lab, fb } = g.layout(o.label, L('sc_thrust'));
    const ctx = st.ctx, rounds = o.rounds || 10, GC = { waitK: 0.5, speedUp: 0.05, oppK: 1.8, show: 0.55 },   /* 12/08 사용자 「10번은 해야지」: 한 번은 짧게, 판마다 조금씩 빨라짐 */ scores = [], win = (o.windowMs || 900) / 1000, REACH = TUNE.gichang.reach;
    let combo = 0, best = 0, vm = 1, r = -1, ph, t = 0, dx, goT, show, thrust = 9, off = 0, res, endT = 0, op = null, hid = false;
    const V = o.vs === false ? null : vsKit(st, o, { icon: '🌾', key: 'sc_straw', face: 'opp_expert' }, s);   // 12/08 §4·§5: 번갈아 + 짚단 던져 가리기
    function next() { r++; if (r >= rounds) { if (V && vsEnd(V, s, fb)) { ph = 'end'; endT = 0; return; } g.end(clamp01(avg(scores))); return; } ph = 'wait'; vm = 1 + GC.speedUp * Math.max(0, r); dx = REACH + RIDE.v * vm * rnd(REACT_WAIT[0], REACT_WAIT[1]) * GC.waitK; goT = 0; show = 0; res = null; op = null; lab.textContent = lab2(o, r, rounds); fb.textContent = ''; if (V) { V.heckled = false; V.planCue(); V.oppReady(false); } }
    const done = (sc, msg) => { scores.push(sc); if (V) { V.mine.push(sc); V.gain(sc); } if (sc >= 0.5) { combo++; best = Math.max(best, combo); } else combo = 0; res = { sc }; fb.textContent = msg ? msg + '  ' + L('pts', { s: Math.round(sc * 100) }) : L('pts', { s: Math.round(sc * 100) }); fb.style.color = sc > 0 ? '#2e7d32' : '#b71c1c'; ph = 'show'; show = 0; };
    input(st, { down() {
      if (ph !== 'wait' && ph !== 'go') return; thrust = 0;
      if (ph === 'wait') { done(0, L('early')); return; }
      const rt = t - goT; done(rt <= REACT_FAST_S ? 1 : clamp01(1 - (rt - REACT_FAST_S) / (win - REACT_FAST_S)));
    }, key: V ? vsKeys(V, () => t, () => ph, ['opp']) : null });
    if (V) { V.bBtn.onclick = () => V.block(t); V.hBtn.onclick = () => { if (ph === 'opp') V.heckle(t); }; }
    window.__gc1208 = () => ({ ph, r, combo });   // 시험용
    next();
    loop(st, dt => {
      t += dt; off += RIDE.v * vm * dt; dx -= RIDE.v * vm * dt; thrust += dt; hid = !!(V && (ph === 'wait' || ph === 'go') && V.myStep(t) > 1);
      if (ph === 'end') { endT += dt; if (endT >= VS.endShow) { ph = 'done'; g.end(clamp01(avg(scores))); } }
      else if (ph === 'opp') {                                   // 상대 차례: 같은 길로 달려와 찌름(짚단을 맞으면 허수아비가 가려 늦게 찌름)
        if (!op) op = { dx: REACH + RIDE.v * vm * rnd(REACT_WAIT[0], REACT_WAIT[1]) * GC.waitK, goT: -1, done: false, show: 0, thrust: 9 };
        op.dx -= RIDE.v * vm * GC.oppK * dt; op.thrust += dt; V.oppReady(!op.done);
        if (op.goT < 0 && op.dx <= REACH) { op.goT = t; const q = V.oppQ(); op.rt = REACT_FAST_S + (1 - q) * Math.max(0.1, win - REACT_FAST_S) * 1.25; }
        if (!op.done && op.goT >= 0 && t - op.goT >= op.rt) { op.done = true; op.thrust = 0; const rt = op.rt; op.sc = rt > win ? 0 : rt <= REACT_FAST_S ? 1 : clamp01(1 - (rt - REACT_FAST_S) / (win - REACT_FAST_S)); V.opp.push(op.sc); V.aiGain(op.sc); }
        if (op.done) { op.show += dt; if (op.show >= GC.show) next(); }
      }
      else if (ph === 'wait' && dx <= REACH) { ph = 'go'; goT = t; }
      else if (ph === 'go' && t - goT > win) done(0, L('timeup'));
      else if (ph === 'show') { show += dt; if (show >= GC.show) { if (V) { ph = 'opp'; op = null; } else next(); } }
      tile(ctx, IM.gs_bg, off);
      if (ph === 'opp' || (ph === 'end' && op)) {
        const o2 = op || { dx: W + 300, done: false, thrust: 9, show: 0 }, fall = o2.done && o2.sc >= 0.5;
        spr(ctx, IM.gc_dummy, o2.dx, RIDE.ground, 220, { n: 2, i: fall ? 1 : 0, ay: 1, rot: fall ? Math.min(1.2, o2.show * 3) : 0 });
        if (V.heckled && !o2.done) txt(st, '🌾', o2.dx, RIDE.ground - 120, { size: 150 });
        ctx.save(); spr(ctx, blueTassel(IM.gc_rider), RIDE.riderX, RIDE.ground + 10, 420, { n: 4, i: o2.thrust < 0.35 ? 3 : Math.floor(t * 9) % 3, ay: 1 }); ctx.restore();
        V.hud(ctx, t, (s2, x, y, q) => txt(st, s2, x, y, q)); return;
      }
      const down = res && res.sc >= 0.5;
      spr(ctx, IM.gc_dummy, dx, RIDE.ground, 220, { n: 2, i: down ? 1 : 0, ay: 1, rot: down ? Math.min(1.2, show * 3) : res ? Math.sin(show * 20) * 0.08 : 0 });
      spr(ctx, IM.gc_rider, RIDE.riderX, RIDE.ground + 10, 420, { n: 4, i: thrust < 0.35 ? 3 : Math.floor(t * 9) % 3, ay: 1 });
      if (hid) txt(st, '🌾', dx, RIDE.ground - 120, { size: 150 });   // 상대가 던진 짚단이 허수아비를 가림
      if (ph === 'go') txt(st, L('go'), REACH, 200, { size: 60, color: '#ffcdd2' });
      txt(st, Math.min(r + 1, rounds) + '/' + rounds, 1180, 690, { size: 28 });
      if (combo >= 2) txt(st, L('sc_combo', { n: combo }), 640, 140, { size: 44, color: '#ffe082' });
      if (V) V.hud(ctx, t, (s2, x, y, q) => txt(st, s2, x, y, q));
    });
  });
}
// 격구: 공이 앞서 굴러갔다가 말이 따라잡는다. 공이 장시 끝(±zone)에 올 때 치면 골문 쪽으로 나간다. 골문까지 5번.
function gyeokgu(s, o) {
  return play(s, g => {
    const PO = TUNE.polo, need = PO.need;
    const { st, lab, fb } = g.layout(o.label, L('sc_polo'));
    const ctx = st.ctx, T = (o.seconds || 5) + PO.extraSec, ease = Math.max(0.5, o.ease || (35 / Math.max(1, o.target || 35))), ZH = PO.zh * ease, STICK = RIDE.riderX + 210;
    let t = 0, off = 0, d = PO.back, v = -PO.back, prog = 0, swing = 9, cool = 0, lost = 0, goal = -1, fin = false, msgT = 9, msg = '';
    // 12/08 §4: 채 대결 — 상대 기수(색 바꾼 그림)가 붙어 공을 다툼, 그동안 연타로 채를 밀어 줄다리기(⚔). 이기면 공 지키고 앞으로, 지면 뺏김. 능력치 보정만큼 상대 힘 약함
    const bn = clamp01((o.__bn || 0) / 0.35), duelAts = o.vs === false ? [] : [rnd(1.6, T * 0.45), rnd(T * 0.55, T * 0.8)].filter(x => x < T - 1.2);
    let duel = null, duelN = 0, oppX = -400, extra = 0;
    const oppPow = (o.oppSkill != null ? o.oppSkill : 0.6) * (1 - 0.4 * bn);
    lab.textContent = o.label || '';
    const finish = () => { if (fin) return; fin = true; const sc = clamp01(prog / need); fbSet(fb, sc, goal >= 0 ? L('sc_goal') : ''); setTimeout(() => g.end(sc), 900); };
    input(st, { down() {
      if (duel) { duel.bal = Math.min(1, duel.bal + 0.12); swing = 0; return; }
      if (fin || cool > 0 || goal >= 0) return; swing = 0; cool = 0.3;
      if (lost > 0) return;
      if (Math.abs(d) <= ZH) { const q = 1 - 0.5 * Math.abs(d) / ZH; prog += q; d = PO.back + 60 * q; v = -PO.back; msg = q > 0.85 ? L('sc_perfect') : L('sc_good'); msgT = 0; sfx(FX.chop, 0.4); if (prog >= need - 1e-6) { goal = 0; } }
    } });
    loop(st, dt => {
      t += dt; off += RIDE.v * dt; swing += dt; cool = Math.max(0, cool - dt); msgT += dt;
      if (duel) {                                                // 채 대결 중: 공은 멈추고 줄다리기
        duel.t += dt; duel.bal -= dt * (0.55 + 0.6 * oppPow); oppX = lerp(oppX, RIDE.riderX + 170, Math.min(1, dt * 6));
        if (duel.bal >= 1 || duel.bal <= -1 || duel.t > 2.4) { const won = duel.bal >= 0; extra += duel.t; duel = null; msg = won ? '⚔' : L('sc_miss'); msgT = 0;
          if (won) { prog = Math.min(need - 0.01, prog + 0.5); sfx(FX.chop, 0.4); } else { lost = PO.lostSec * 1.5; } }
      }
      else if (oppX > -400 && duelN > 0) oppX -= dt * 900;
      if (!duel && !fin && goal < 0 && lost <= 0 && duelN < duelAts.length && t >= duelAts[duelN] && Math.abs(d) < 260) { duel = { t: 0, bal: 0 }; duelN++; oppX = -300; sfx(FX.horse, 0.4); }
      if (duel) {}
      else if (goal >= 0) { goal += dt; if (goal > 1.2) finish(); }
      else if (!fin) {
        if (lost > 0) { lost -= dt; if (lost <= 0) { d = PO.back + 20; v = -PO.back; } }
        else { d += v * dt; if (d < -PO.behind) { lost = PO.lostSec; msg = L('sc_miss'); msgT = 0; } }
        if (t >= T + extra) finish();
      }
      tile(ctx, IM.gk_bg, off);
      if (goal >= 0) spr(ctx, IM.gk_goal, lerp(W + 200, 980, Math.min(1, goal * 2)), RIDE.ground, 300, { ay: 1 });
      const bx = goal >= 0 ? lerp(STICK + 300, 980, Math.min(1, goal * 1.6)) : STICK + d, by = RIDE.ground - 20 - Math.abs(Math.sin(t * 7)) * 16;
      if (lost <= 0 || goal >= 0) spr(ctx, IM.gk_ball, bx, by, 40, {});
      if (oppX > -380) { ctx.save(); ctx.filter = OPP_TINT; spr(ctx, IM.gk_rider, oppX, RIDE.ground + 10, 420, { n: 4, i: duel && Math.floor(t * 8) % 2 ? 3 : Math.floor(t * 9) % 3, ay: 1 }); ctx.restore(); }
      spr(ctx, IM.gk_rider, RIDE.riderX, RIDE.ground + 10, 420, { n: 4, i: swing < 0.3 ? 3 : Math.floor(t * 9) % 3, ay: 1 });
      if (duel) {                                                // 줄다리기 막대(글 없이): 가운데에서 내 쪽(파랑)으로 밀면 이김
        txt(st, '⚔', 640, 170 + Math.sin(t * 30) * 4, { size: 80 });
        ctx.save(); ctx.fillStyle = 'rgba(30,20,10,.7)'; ctx.fillRect(390, 220, 500, 30); ctx.fillStyle = '#7fb3ff'; ctx.fillRect(640, 222, 248 * Math.max(0, duel.bal), 26); ctx.fillStyle = '#ff8a7a'; ctx.fillRect(640 + 248 * Math.min(0, duel.bal), 222, -248 * Math.min(0, duel.bal), 26); ctx.fillStyle = '#fff'; ctx.fillRect(638, 216, 4, 38); ctx.restore();
      }
      ctx.save(); ctx.fillStyle = 'rgba(255,213,79,.28)'; ctx.fillRect(STICK - ZH, RIDE.ground - 50, ZH * 2, 50); ctx.restore();
      gauge(ctx, 340, 30, 600, 22, Math.min(1, prog / need), {});
      txt(st, L('sc_left', { n: Math.max(0, Math.ceil(need - prog - 1e-6)) }), 640, 80, { size: 30 });
      txt(st, L('secs', { s: Math.max(0, Math.ceil(T + extra - t)) }), 1180, 40, { size: 30 });
      if (msgT < 0.7) txt(st, msg, STICK, 330, { size: 46, a: 1 - msgT / 0.7, color: '#ffe082' });
      if (goal > 0.6) txt(st, L('sc_goal'), 640, 260, { size: 90, color: '#ffe082' });
    });
  });
}

/* ================= 3. 조총 장전 (그림 단추 순서) — 옛 순서 맞추기와 같은 점수 ================= */
function musketLoad(s, o) {
  return play(s, g => {
    s.clear();
    s.body.appendChild(el('div', 'font-size:16px;font-weight:bold;margin:4px 0', o.label || ''));
    { const ie = el('div', 'font-size:13px;opacity:.85;margin:2px 0', L('sc_load')); ie.className = 'mg-ins'; s.body.appendChild(ie); }
    const tl = el('div', 'font-size:13px;text-align:right', L('secs', { s: o.seconds })); s.body.appendChild(tl);
    const steps = o.steps || [], n = steps.length; let next = 0, miss = 0, live = true;
    const grid = el('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:8px 0'); s.body.appendChild(grid);   // 12/08: 한 줄 4칸(720p 에서 안 잘리게)
    const fb = el('div', 'min-height:22px;font-weight:bold;text-align:center'); s.body.appendChild(fb);
    const order = steps.map((x, i) => i).sort(() => Math.random() - 0.5), im = IM.jc_load;
    const btns = order.map((si, k) => {
      const b = el('button', 'display:flex;flex-direction:column;align-items:center;gap:4px;padding:6px;font-family:inherit;font-size:14px;background:#fbf4e2;color:#2b1d10;border:2px solid #a07850;border-radius:8px;cursor:pointer');
      b.className = 'mg1207-seq mg1208-seq'; b.dataset.step = String(si);
      const c = document.createElement('canvas'); c.width = 240; c.height = Math.round(240 * im.height / (im.width / 4)); c.style.cssText = 'width:100%;max-width:150px;border-radius:6px;background:#2b1d10';
      c.getContext('2d').drawImage(im, (im.width / 4) * si, 0, im.width / 4, im.height, 0, 0, c.width, c.height);
      b.appendChild(c); b.appendChild(el('span', null, (k + 1) + '. ' + steps[si])); b.onclick = () => press(b, si); grid.appendChild(b); return b;
    });
    const t0 = performance.now();
    // 12/08 §4: 상대 방해 「부채 바람」 — 상대 게이지가 차 있으면 장전 중 한 번 신호(🌬) → 0.6초 안에 막기(🛡·B) 못 하면 방금 한 단계 되돌림(화약 날림)
    const P = o.vs === false ? null : vsState(s); let fan = null;
    const bBtn = el('button', 'display:none;margin:0 auto 6px;padding:6px 16px;font-size:20px;font-weight:bold;border-radius:12px;border:2px solid #f3d27a;background:rgba(40,22,10,.88);color:#ffe9b0;cursor:pointer;font-family:inherit', '🛡 ' + L('sc_block'));
    const cue = el('div', 'display:none;text-align:center;font-size:44px;line-height:1', '🌬'); s.body.insertBefore(cue, grid); s.body.insertBefore(bBtn, grid);
    if (P && P.ai >= 1 && Math.random() < 0.8) { P.ai -= 1; fan = { at: rnd(1.2, Math.min(3, Math.max(1.6, o.seconds * 0.3))), t0: -1, done: false }; }
    const blockFan = () => { if (fan && fan.t0 >= 0 && !fan.done) { fan.done = true; cue.textContent = '🛡'; setTimeout(() => { cue.style.display = 'none'; }, 600); bBtn.style.display = 'none'; } };
    bBtn.onclick = blockFan;
    const fanTick = () => {
      if (!fan || fan.done || !live) return; const tt = (performance.now() - t0) / 1000;
      if (fan.t0 < 0 && tt >= fan.at) { fan.t0 = tt; cue.style.display = ''; bBtn.style.display = 'block'; sfx(FX.crowd, 0.4); }
      if (fan.t0 >= 0 && tt - fan.t0 > 0.6) {
        fan.done = true; bBtn.style.display = 'none'; cue.style.display = 'none';
        if (next > 0) { next--; const b = btns.find(x => +x.dataset.step === next); if (b) { b.disabled = false; b.style.borderColor = '#a07850'; b.style.background = '#fbf4e2'; } fb.textContent = '🌬 ' + (next + 1); fb.style.color = '#b71c1c'; }
      }
    };
    const end = () => { if (!live) return; live = false; clearInterval(iv); const sc = clamp01((n - miss) / n) * (next >= n ? 1 : next / n); setTimeout(() => g.end(sc), 900); };
    function press(b, si) {
      if (!live || b.disabled) return;
      if (si === next) { b.disabled = true; b.style.borderColor = '#2e7d32'; b.style.background = '#dff0d8'; next++; if (next >= n) { fb.textContent = L('pts', { s: Math.round(clamp01((n - miss) / n) * 100) }); fb.style.color = '#2e7d32'; end(); } }
      else { miss++; fb.textContent = L('seq_wrong'); fb.style.color = '#b71c1c'; b.style.background = '#f6d5d5'; setTimeout(() => { if (!b.disabled) b.style.background = '#fbf4e2'; }, 450); }
    }
    const kd = e => { if ((e.key || '').toLowerCase() === 'b') { blockFan(); e.preventDefault(); e.stopPropagation(); return; } const k = parseInt(e.key, 10); if (k >= 1 && k <= btns.length && !e.repeat) { press(btns[k - 1], +btns[k - 1].dataset.step); e.preventDefault(); e.stopPropagation(); } };
    document.addEventListener('keydown', kd, true); g.on(() => document.removeEventListener('keydown', kd, true));
    const iv = setInterval(() => { fanTick(); const left = o.seconds - (performance.now() - t0) / 1000; tl.textContent = L('secs', { s: Math.max(0, Math.ceil(left)) }); if (left <= 0) { fb.textContent = L('timeup'); end(); } }, 100);
    g.on(() => clearInterval(iv));
  });
}

/* ================= 4. 옛 판정 그대로 + 그림으로 보여 주기 (타이밍·연타·반응) ================= */
// 타이밍: 바늘(pos)·과녁 칸(c,w) 계산은 timingBar 와 같다. view.draw 가 그것을 장면으로 보여 준다(도끼 각도·북 자리·손 높이·저울 기울기 …).
function barGame(s, o, view) {
  return play(s, g => {
    const { st, lab, fb } = g.layout(o.label, view.ins || o.ins || L('sc_timing'));
    const ctx = st.ctx, rounds = o.rounds || 1, scores = [], w = o.zoneW || 0.12;
    let r = -1, ph, t, pos = 0, c = 0.5, show, sc = 0;
    const S = { st, ctx, scores, rounds };
    function next() { r++; if (r >= rounds) { const v = clamp01(avg(scores)); if (view.final) { ph = 'final'; show = 0; S.final = v; S.fq = v < 0.4 ? 0 : v < 0.75 ? 1 : 2; fb.textContent = L('sc_q' + S.fq); setTimeout(() => g.end(v), 1300); } else g.end(v); return; } ph = 'run'; t = 0; show = 0; lab.textContent = lab2(o, r, rounds); fb.textContent = ''; if (view.round) view.round(S, r); }
    input(st, { down() { if (ph !== 'run') return; sc = barScore(pos, c, w * (S.wMul || 1)); if (view.scoreMod) sc = view.scoreMod(S, sc); scores.push(sc); ph = 'show'; show = 0; fbSet(fb, sc); if (view.hit) view.hit(S, sc); }, key: view.key ? e => view.key(S, e) : null });
    if (view.setup) view.setup(S, s);
    next();
    loop(st, dt => {
      if (view.tick) view.tick(S, dt, ph);
      if (ph === 'run') { t += dt; pos = tri(t * (o.speed || 1)); c = clamp(0.5 + (o.zoneAmp || 0) * Math.sin(TWO_PI * (o.zoneSpeed || 0) * t), w / 2, 1 - w / 2); if (t > ROUND_TIMEOUT_S) { sc = 0; scores.push(0); ph = 'show'; show = 0; fb.textContent = L('timeup'); fb.style.color = '#b71c1c'; if (view.hit) view.hit(S, 0); } }
      else if (ph === 'show') { show += dt; if (show >= 0.9) next(); }
      else if (ph === 'final') show += dt;
      Object.assign(S, { ph, t, pos, c, w: w * (S.wMul || 1), show, sc, r, dt });
      view.draw(S);
      if (ph === 'run' && view.gauge !== false) gauge(ctx, 340, st.H - 46, 600, 22, pos, { zone: [c - S.w / 2, c + S.w / 2], needle: true });
      if (ph === 'final' && view.final) view.final(S);
    });
  });
}
// 연타: 횟수/목표 = 점수(mash 와 같다)
function mashGame(s, o, view) {
  return play(s, g => {
    const { st, lab, fb } = g.layout(o.label, view.ins || L('sc_tap'));
    const ctx = st.ctx, T = o.seconds || 5, target = Math.max(1, o.target || 30);
    let t = 0, n = 0, tap = 9, fin = false, finT = 0;
    const S = { st, ctx, T, target };
    lab.textContent = o.label || '';
    input(st, { down() { if (fin) return; n++; tap = 0; if (view.tap) view.tap(S, n); }, key: view.key ? e => view.key(S, e) : null });
    if (view.setup) view.setup(S, s);
    loop(st, dt => {
      t += dt; tap += dt;
      if (view.tick) view.tick(S, dt, fin ? 'fin' : 'run'); if (S.nAdd) { n = Math.max(0, Math.round(n + S.nAdd)); S.nAdd = 0; }
      if (!fin && t >= T) { fin = true; const sc = clamp01(n / target); S.final = sc; S.fq = sc < 0.4 ? 0 : sc < 0.75 ? 1 : 2; fbSet(fb, sc, n + ' →'); setTimeout(() => g.end(sc), view.final ? 1300 : 900); }
      if (fin) finT += dt;
      Object.assign(S, { t, n, tap, fin, finT, dt });
      view.draw(S);
      if (!fin) { gauge(ctx, 340, st.H - 46, 600, 22, Math.min(1, n / target), {}); txt(st, L('secs', { s: Math.max(0, Math.ceil(T - t)) }), 1180, 40, { size: 30 }); }
      else if (view.final) view.final(S);
    });
  });
}
// 반응: 기다렸다가 신호(go) 뒤 빨리 누를수록 높다(reaction 과 같다)
function reactGame(s, o, view) {
  return play(s, g => {
    const { st, lab, fb } = g.layout(o.label, view.ins || L('sc_quick'));
    const ctx = st.ctx, rounds = o.rounds || 1, win = (o.windowMs || 900) / 1000, scores = [];
    let r = -1, ph, t, goAt, show, sc = 0, early = false;
    const S = { st, ctx };
    function next() { r++; if (r >= rounds) { g.end(clamp01(avg(scores))); return; } ph = 'wait'; t = 0; goAt = rnd(REACT_WAIT[0], REACT_WAIT[1]); show = 0; early = false; lab.textContent = lab2(o, r, rounds); fb.textContent = ''; if (view.round) view.round(S, r); }
    const done = (v, msg) => { sc = v; scores.push(v); ph = 'show'; show = 0; fb.textContent = (msg ? msg + '  ' : '') + L('pts', { s: Math.round(v * 100) }); fb.style.color = v > 0 ? '#2e7d32' : '#b71c1c'; if (view.hit) view.hit(S, v); };
    input(st, { down() { if (ph === 'wait') { early = true; done(0, L('early')); } else if (ph === 'go') { const rt = t - goAt; done(rt <= REACT_FAST_S ? 1 : clamp01(1 - (rt - REACT_FAST_S) / (win - REACT_FAST_S))); } } });
    next();
    loop(st, dt => {
      t += dt;
      if (ph === 'wait' && t >= goAt) ph = 'go';
      else if (ph === 'go' && t - goAt > win) done(0, L('timeup'));
      else if (ph === 'show') { show += dt; if (show >= 0.9) next(); }
      Object.assign(S, { ph, t, goAt, since: t - goAt, show, sc, early, dt });
      view.draw(S);
    });
  });
}

/* ================= 5. 맨손 격투 (12/11 오너: 씨름·간지럽히기 반칙 → 맨손 격투, 반칙 없음) =================
   장면은 fist1211.js(window.Fist1211.play) — 3판 2선승·자동 기술·마우스 개입. 여기서는 SCENES.fist 로 이어 주기만 한다.
   격투 모듈이 없으면 undefined → minigame1207 이 옛 연타 화면으로 넘긴다. */
function gakjeoScene(s, o) { const F = window.Gakjeo1211; return F && typeof F.play === 'function' ? F.play(s, o) : undefined; }
function masangjaeScene(s, o) { const F = window.Masangjae1211; return F && typeof F.play === 'function' ? F.play(s, o) : undefined; }   // 12/11 마상재(masangjae1211.js)
function pabalScene(s, o) { const F = window.Pabal1211; return F && typeof F.play === 'function' ? F.play(s, o) : undefined; }   // 12/11 파발대회(pabal1211.js)
function fistScene(s, o) { const F = window.Fist1211; return F && typeof F.play === 'function' ? F.play(s, o) : undefined; }

/* ================= 6. 장터 흥정 — 저울이 흔들리고 상인 얼굴이 바뀐다 ================= */
function haggle(s, o) {
  let face = 0;
  return barGame(s, o, {
    ins: o.ins,
    hit(S, sc) { face = sc >= 0.75 ? 2 : sc < 0.35 ? 1 : 0; if (sc >= 0.5) sfx(FX.coins, 0.5); },
    draw(S) {
      const { ctx } = S; cover(ctx, IM.hg_bg, H);
      const off = Math.abs(S.pos - S.c), f = S.ph === 'run' ? (off < S.w / 2 ? 2 : off > S.w * 1.6 ? 1 : 0) : face;
      spr(ctx, IM.hg_merchant, 640, 440, 290, { n: 3, i: f, ay: 1 });
      const ang = S.ph === 'run' ? (S.pos - S.c) * 0.7 : (1 - S.sc) * 0.25 * (S.pos > S.c ? 1 : -1);
      spr(ctx, IM.hg_scale, 640, 690, 190, { ay: 1 });
      const bx = 640, by = 470, half = 210;
      spr(ctx, IM.hg_beam, bx, by, 460, { rot: ang });
      spr(ctx, IM.hg_goods, bx - Math.cos(ang) * half, by - Math.sin(ang) * half + 40, 110, { ay: 1 });
      spr(ctx, IM.hg_coins, bx + Math.cos(ang) * half, by + Math.sin(ang) * half + 40, 110, { ay: 1 });
      if (S.ph === 'run') { gauge(ctx, 60, 40, 300, 20, clamp01(1 - S.t / ROUND_TIMEOUT_S), { color: S.t > 6 ? '#e57373' : '#81c784' }); txt(S.st, L('sc_patience'), 210, 85, { size: 24 }); }
    }
  });
}

/* ================= 7. 생산 — 건물마다 그 일의 손동작 ================= */
const PD_FAMILY = { smith: 'forge', metalworks: 'forge', market: 'carry', port: 'carry', station: 'carry', foodhub: 'carry', sawmill: 'wood', lumbercamp: 'wood', forestry: 'wood', cloth: 'weave', clothworks: 'weave', workshop: 'pottery', home: 'pottery', pharmacy: 'pharm', tavern: 'serve', hunt: 'hunt' };
const inBg = bid => 'img/in_' + bid + '.webp';
const MODERN = ['power', 'factory', 'airfield', 'missile', 'cctv'];
// 대장간: 달군 쇠가 식는 동안 고리 박자에 맞춰 6번 내리친다. 박자 정확도 × 쇠 온도 = 한 번의 질. 빗나가면 찌그러짐.
function forgeIntroVoice() { try { const l = (window.LANG || ((location.pathname.match(/index_([A-Za-z-]+)\.html/) || [])[1]) || 'ko'), list = (window.MGVO1208 || {})[l]; if (!list || list.indexOf('vo_pd_forge_intro') < 0 || typeof AUD === 'undefined' || !AUD || !AUD.on) return; const v = (typeof SND !== 'undefined' && SND.vol && SND.vol.vo != null) ? SND.vol.vo : 1; AUD.play('snd/mgvo1208/' + l + '/vo_pd_forge_intro.mp3', v); } catch (e) {} }
function forge(s, o, bid) {
  return play(s, g => {
    const { st, lab, fb } = g.layout(o.label, L('sc_forge'));
    const FT = TUNE.forge, ctx = st.ctx, N = FT.n, BEAT = FT.beat, LEAD = FT.lead, COOL = LEAD + N * BEAT + FT.coolPad, MX = 800, MY = 500;   // 쇠는 배경(in_smith) 모루 위
    const V = o.vs === false ? null : vsKit(st, o, { icon: '🔥', key: 'sc_coal', face: 'opp_carpenter' }, s), INTRO = V ? 3.2 : 0;   // 12/08 §4·§5: 주인 대사 → 내 차례 → 상대 차례(숯 빼기 방해)
    let t = -INTRO, hits = [], dents = 0, hamT = 9, sparkT = 9, msg = '', msgT = 9, fin = false, finT = 0, fq = 0, drop = 0, hitApplied = false, myScore = 0, ph = 'me', endT = 0, O = null;
    const cue = i => LEAD + i * BEAT, tint = {};
    lab.textContent = o.label || '';
    const heat = () => clamp01(1 - t / COOL - drop);
    if (V) { V.planCue(); if (V.cue) V.cue.at += LEAD; forgeIntroVoice(); }
    const tinted = (fr, h) => {   // 같은 그림에 온도 빛깔만 씌운다(그림 자체는 이미지 모델 것)
      const q = Math.round(h * 8), key = fr + ':' + q; if (tint[key]) return tint[key];
      const im = IM.pd_forge_metal, fw = im.width / 4, c = document.createElement('canvas'); c.width = fw; c.height = im.height;
      const x = c.getContext('2d'); x.drawImage(im, fw * fr, 0, fw, im.height, 0, 0, fw, im.height);
      if (q > 0) { x.globalCompositeOperation = 'source-atop'; x.globalAlpha = 0.2 + 0.45 * q / 8; x.fillStyle = q > 6 ? '#fff3b0' : q > 4 ? '#ffb300' : q > 2 ? '#ff6d00' : '#b71c1c'; x.fillRect(0, 0, fw, im.height); }
      return (tint[key] = c);
    };
    const finish = () => { if (fin) return; fin = true; const q = hits.reduce((a, b) => a + b, 0) / N, sc = clamp01(q - dents * FT.dent); myScore = sc; fq = sc < 0.4 ? 0 : sc < 0.75 ? 1 : 2; fbSet(fb, sc, L('sc_q' + fq)); if (V) { V.mine.push(sc); V.gain(sc); setTimeout(() => { if (ph === 'me') { ph = 'opp'; O = { t: 0, hits: [], dents: 0, q: V.oppQ(), drop: 0, hamT: 9, sparkT: 9, fin: false, finT: 0 }; } }, 1700); } else setTimeout(() => g.end(sc), 1400); };
    input(st, { key: V ? vsKeys(V, () => (ph === 'opp' && O ? O.t : t), () => ph, ['opp']) : null, down() {
      if (fin || t < 0) return; hamT = 0;
      const i = hits.length; if (i >= N) return;
      const dtc = t - cue(i);
      if (Math.abs(dtc) > FT.win[2]) { dents++; msg = L('sc_dent'); msgT = 0; return; }
      const a = Math.abs(dtc), q = (a <= FT.win[0] ? FT.q[0] : a <= FT.win[1] ? FT.q[1] : FT.q[2]) * (FT.heatBase + (1 - FT.heatBase) * heat());
      hits.push(q); sparkT = 0; msg = a <= FT.win[0] ? L('sc_perfect') : L('sc_good'); msgT = 0; sfx(FX.anvil, 0.45);
    } });
    if (V) { V.bBtn.onclick = () => V.block(t); V.hBtn.onclick = () => { if (ph === 'opp') V.heckle(O ? O.t : t); }; }
    loop(st, dt => {
      if (ph === 'end') { endT += dt; if (endT >= VS.endShow) { ph = 'done'; g.end(myScore); } }
      if (ph === 'opp' && O) { forgeOpp(dt); return; }
      t += dt; hamT += dt; sparkT += dt; msgT += dt;
      if (V && !fin && t >= 0) { const m = V.myStep(t); if (m > 1 && !hitApplied) { hitApplied = true; drop += 0.3 * (m - 1); msg = '🔥'; msgT = 0; } }
      if (t < 0) {                                              // 대장간 주인 대사(왜 겨루는지)
        cover(ctx, IM[inBg(bid)] || IM['img/in_smith.webp'], H, 0.35);
        ctx.save(); ctx.fillStyle = 'rgba(30,18,8,.82)'; ctx.fillRect(140, 150, 1000, 200); ctx.strokeStyle = '#f3d27a'; ctx.lineWidth = 3; ctx.strokeRect(140, 150, 1000, 200); ctx.restore();
        txt(st, L('sc_own1'), 640, 215, { size: 34 }); txt(st, L('sc_own2'), 640, 290, { size: 40, color: '#ffe082' });
        if (V) V.hud(ctx, t, (s2, x, y, q) => txt(st, s2, x, y, q)); return;
      }
      while (!fin && hits.length < N && t - cue(hits.length) > FT.win[2]) { hits.push(0); dents++; msg = L('sc_dent'); msgT = 0; }
      if (!fin && hits.length >= N) finish();
      if (fin) finT += dt;
      cover(ctx, IM[inBg(bid)] || IM['img/in_smith.webp'], H, 0.35);
      const stage4 = Math.min(3, Math.floor(hits.reduce((a, b) => a + b, 0) / N * 4 + 0.001));
      if (!fin || finT < 0.4) {
        ctx.drawImage(tinted(stage4, heat()), MX - 170, MY - 85, 340, 170);
        if (!fin && hits.length < N) { const k = (cue(hits.length) - t) / BEAT; if (k < 1.2) ringCue(ctx, MX, MY, 60 + Math.max(0, k) * 170, 60, Math.abs(k) < 0.1); }
        const sw = hamT < 0.12 ? lerp(-0.9, 0.2, hamT / 0.12) : hamT < 0.4 ? lerp(0.2, -0.9, (hamT - 0.12) / 0.28) : -0.9;
        spr(ctx, IM.pd_forge_hammer, MX + 210, MY - 30, 300, { rot: sw, ax: 0.85, ay: 0.85 });
        if (sparkT < 0.35) spr(ctx, IM.pd_spark, MX, MY - 20, 240 + sparkT * 400, { a: 1 - sparkT / 0.35 });
        gauge(ctx, 60, V ? 330 : 40, 30, V ? 240 : 260, heat(), { vert: true, color: heat() > 0.5 ? '#ff9800' : '#90a4ae' }); txt(st, L('sc_heat'), 75, V ? 600 : 330, { size: 22 });   // 12/08: 겨룰 땐 왼쪽 위 초상 아래로
        if (msgT < 0.6) txt(st, msg, MX, 230, { size: 50, a: 1 - msgT / 0.6, color: '#ffe082' });
      } else spr(ctx, IM.pd_forge_res, 640, 400, 520, { n: 3, i: fq, a: Math.min(1, (finT - 0.4) * 3) });
      if (V) V.hud(ctx, t, (s2, x, y, q) => txt(st, s2, x, y, q));
    });
    function forgeOpp(dt) {                                     // 상대 차례: 같은 쇠·같은 박자, 망치는 색 바꾼 그림. 숯을 빼면 상대 쇠가 빨리 식음
      O.t += dt; O.hamT += dt; O.sparkT += dt; V.oppReady(!O.fin); if (V.heckled && !O.hk) { O.hk = true; O.drop += 0.35; }
      const oheat = () => clamp01(1 - O.t / COOL - O.drop), i = O.hits.length;
      if (!O.fin && i < N) {
        if (O.err == null) O.err = rnd(-1, 1) * (1 - O.q) * FT.win[2] * 1.4;
        if (O.t >= cue(i) + O.err) { const a = Math.abs(O.err); if (a > FT.win[2]) { O.hits.push(0); O.dents++; } else { O.hits.push((a <= FT.win[0] ? FT.q[0] : a <= FT.win[1] ? FT.q[1] : FT.q[2]) * (FT.heatBase + (1 - FT.heatBase) * oheat())); O.sparkT = 0; sfx(FX.anvil, 0.3); } O.hamT = 0; O.err = null; }
      }
      if (!O.fin && O.hits.length >= N) { O.fin = true; const sc = clamp01(O.hits.reduce((a, b) => a + b, 0) / N - O.dents * FT.dent); O.sc = sc; O.fq = sc < 0.4 ? 0 : sc < 0.75 ? 1 : 2; V.opp.push(sc); V.aiGain(sc); }
      if (O.fin) { O.finT += dt; if (O.finT >= 1.6 && ph === 'opp') { if (vsEnd(V, s, fb)) { ph = 'end'; endT = 0; } else { ph = 'done'; g.end(myScore); } } }
      cover(ctx, IM[inBg(bid)] || IM['img/in_smith.webp'], H, 0.35);
      const st4 = Math.min(3, Math.floor(O.hits.reduce((a, b) => a + b, 0) / N * 4 + 0.001));
      if (!O.fin || O.finT < 0.4) {
        ctx.drawImage(tinted(st4, oheat()), MX - 170, MY - 85, 340, 170);
        const sw = O.hamT < 0.12 ? lerp(-0.9, 0.2, O.hamT / 0.12) : O.hamT < 0.4 ? lerp(0.2, -0.9, (O.hamT - 0.12) / 0.28) : -0.9;
        ctx.save(); ctx.filter = OPP_TINT; spr(ctx, IM.pd_forge_hammer, MX + 210, MY - 30, 300, { rot: sw, ax: 0.85, ay: 0.85 }); ctx.restore();
        if (O.sparkT < 0.35) spr(ctx, IM.pd_spark, MX, MY - 20, 240 + O.sparkT * 400, { a: 1 - O.sparkT / 0.35 });
        gauge(ctx, 60, 40, 30, 260, oheat(), { vert: true, color: oheat() > 0.5 ? '#ff9800' : '#90a4ae' });
        if (V.heckled && O.t < 3) txt(st, '🔥', 400, 560, { size: 70, a: 0.85 });
      } else spr(ctx, IM.pd_forge_res, 640, 400, 520, { n: 3, i: O.fq, a: Math.min(1, (O.finT - 0.4) * 3) });
      V.hud(ctx, O.t, (s2, x, y, q) => txt(st, s2, x, y, q));
    }
  });
}
// 결과 그림 3단(망친·보통·훌륭) 보여 주기
function showRes(S, img) { spr(S.ctx, IM[img], 640, 380, 520, { n: 3, i: S.fq, a: Math.min(1, S.show != null && S.ph === 'final' ? S.show * 3 : S.finT * 3) }); txt(S.st, L('sc_q' + S.fq), 640, 650, { size: 40, color: '#ffe082' }); }
function carry(s, o, bid) {
  let px = 0;
  return mashGame(s, o, {
    draw(S) {
      const { ctx } = S; cover(ctx, IM[inBg(bid)], H, 0.25);
      spr(ctx, IM.pd_sacks, 980, 680, 360, { n: 4, i: Math.min(3, Math.floor(S.n / S.target * 4)), ay: 1 });
      px = lerp(px, Math.min(1, S.n / S.target), Math.min(1, S.dt * 5));
      spr(ctx, IM.pd_porter, lerp(180, 760, px), 690, 300, { n: 2, i: S.tap < 0.15 ? 1 : 0, ay: 1 });
    }
  });
}
function wood(s, o, bid) {
  if (o.target != null && o.seconds != null && o.rounds == null) {          // 톱질(연타)
    return mashGame(s, o, {
      draw(S) {
        const { ctx } = S; cover(ctx, IM.pd_wood_bg, H, 0.15);
        const p = Math.min(1, S.n / S.target);
        spr(ctx, IM.pd_log, 640, 600, 560, { n: 3, i: p < 0.5 ? 0 : p < 1 ? 1 : 2, ay: 1 });
        spr(ctx, IM.pd_saw, 640 + (S.n % 2 ? 70 : -70) * Math.max(0, 1 - S.tap * 5), 430 + p * 60, 520, {});
      }
    });
  }
  let chopped = 0;
  return barGame(s, o, {                                                     // 도끼질(타이밍): 도끼가 흔들리며 들렸다 내려온다, 붉은 칸 = 가장 높이 들린 때
    ins: L('sc_timing'),
    hit(S, sc) { chopped += sc; if (sc > 0) sfx(FX.chop, 0.5); },
    draw(S) {
      const { ctx } = S; cover(ctx, IM.pd_wood_bg, H, 0.15);
      const p = chopped / (S.rounds || 1);
      spr(ctx, IM.pd_log, 640, 640, 520, { n: 3, i: p < 0.35 ? 0 : p < 0.8 ? 1 : 2, ay: 1 });
      const ang = S.ph === 'run' ? lerp(-1.2, 1.0, S.pos) : lerp(1.0, -0.3, Math.min(1, S.show * 6));
      spr(ctx, IM.pd_axe, 700, 560, 360, { rot: ang, ax: 0.5, ay: 0.95 });
    }
  });
}
function weave(s, o, bid) {
  let woven = 0;
  return barGame(s, o, {
    ins: L('sc_timing'),
    hit(S, sc) { woven += sc; },
    draw(S) {
      const { ctx } = S; cover(ctx, IM[inBg(bid)], H, 0.3);
      spr(ctx, IM.pd_loom, 640, 380, 900, {});
      const lx = 260, rx = 1020;
      ctx.save(); ctx.fillStyle = 'rgba(198,40,40,.35)'; ctx.fillRect(lx + (rx - lx) * (S.c - S.w / 2), 300, (rx - lx) * S.w, 160); ctx.restore();
      spr(ctx, IM.pd_shuttle, lerp(lx, rx, S.ph === 'run' ? S.pos : S.pos), 380, 150, {});
    },
    final(S) { showRes(S, 'pd_cloth_res'); }
  });
}
function pottery(s, o, bid) {
  let shaped = 0;
  return barGame(s, o, {
    ins: L('sc_timing'),
    hit(S, sc) { shaped += sc; },
    draw(S) {
      const { ctx } = S; cover(ctx, IM[inBg(bid)] || IM['img/in_workshop.webp'], H, 0.3);
      const p = shaped / (S.rounds || 1);
      spr(ctx, IM.pd_clay, 640, 600, 360 + Math.sin(S.t * 30) * 4, { n: 3, i: p < 0.35 ? 0 : p < 0.8 ? 1 : 2, ay: 1 });
      const top = 260, bot = 560, hy = lerp(bot, top, S.pos);
      ctx.save(); ctx.fillStyle = 'rgba(198,40,40,.35)'; ctx.fillRect(420, lerp(bot, top, S.c + S.w / 2), 440, (bot - top) * S.w); ctx.restore();
      spr(ctx, IM.pd_hands, 640, hy, 420, {});
    },
    final(S) { showRes(S, 'pd_pot_res'); }
  });
}
// 약방: 작두로 약재 4번 썰기(고리 박자) → 약탕기 불 조절(누르면 불이 세지고 놓으면 식는다, 붉은 칸 안에 머문 시간)
function pharm(s, o, bid) {
  return play(s, g => {
    const { st, lab, fb, ins } = g.layout(o.label, L('sc_chop'));
    const PH = TUNE.pharm, ctx = st.ctx, N = PH.n, BEAT = PH.beat, LEAD = PH.lead, BOIL = PH.boil, ZONE = PH.zone;
    let t = 0, ph = 'chop', cuts = [], cutT = 9, msg = '', msgT = 9, heat = 0.3, inZone = 0, bt = 0, fin = false, finT = 0, fq = 0, holding = false;
    lab.textContent = o.label || '';
    const cue = i => LEAD + i * BEAT;
    const finish = () => { if (fin) return; fin = true; const sc = clamp01(0.5 * (cuts.reduce((a, b) => a + b, 0) / N) + 0.5 * (inZone / BOIL)); fq = sc < 0.4 ? 0 : sc < 0.75 ? 1 : 2; fbSet(fb, sc, L('sc_q' + fq)); setTimeout(() => g.end(sc), 1400); };
    input(st, {
      down() {
        if (fin) return;
        if (ph === 'chop') { cutT = 0; const i = cuts.length; if (i >= N) return; const a = Math.abs(t - cue(i)); if (a > PH.win[2]) { msg = L('sc_miss'); msgT = 0; return; } cuts.push(a <= PH.win[0] ? PH.q[0] : a <= PH.win[1] ? PH.q[1] : PH.q[2]); msg = a <= PH.win[0] ? L('sc_perfect') : L('sc_good'); msgT = 0; sfx(FX.chop, 0.4); }
        else holding = true;
      },
      up() { holding = false; }
    });
    loop(st, dt => {
      t += dt; cutT += dt; msgT += dt;
      if (ph === 'chop') {
        while (cuts.length < N && t - cue(cuts.length) > PH.win[2]) { cuts.push(0); msg = L('sc_miss'); msgT = 0; }
        if (cuts.length >= N && t > cue(N - 1) + 0.5) { ph = 'boil'; ins.textContent = L('sc_boil'); }
        cover(ctx, IM[inBg(bid)], H, 0.3);
        spr(ctx, IM.pd_herb, 470, 560, 300, { n: 2, i: cuts.length >= 2 ? 1 : 0, ay: 1 });
        spr(ctx, IM.pd_jakdu, 760, 600, 460, { n: 2, i: cutT < 0.2 ? 1 : 0, ay: 1 });
        if (cuts.length < N) { const k = (cue(cuts.length) - t) / BEAT; if (k < 1.2) ringCue(ctx, 760, 470, 50 + Math.max(0, k) * 150, 50, Math.abs(k) < 0.1); }
      } else {
        if (!fin) { bt += dt; heat = clamp01(heat + (holding ? PH.up : -PH.down) * dt); if (heat >= ZONE[0] && heat <= ZONE[1]) inZone += dt; if (bt >= BOIL) finish(); }
        else finT += dt;
        cover(ctx, IM[inBg(bid)], H, 0.3);
        if (!fin || finT < 0.4) {
          spr(ctx, IM.pd_yaktang, 640, 660, 360, { ay: 1 });
          spr(ctx, IM.pd_flame, 640, 672, 120 + heat * 160, { n: 2, i: Math.floor(t * 8) % 2, ay: 1, h: 50 + heat * 150, a: 0.92 });
          gauge(ctx, 1180, 160, 34, 380, heat, { vert: true, zone: ZONE, color: heat > ZONE[1] ? '#e53935' : '#ff9800' });
          txt(st, L('secs', { s: Math.max(0, Math.ceil(BOIL - bt)) }), 1180, 40, { size: 30 });
        } else spr(ctx, IM.pd_ph_res, 640, 400, 520, { n: 3, i: fq, a: Math.min(1, (finT - 0.4) * 3) });
      }
      if (msgT < 0.6) txt(st, msg, 640, 200, { size: 50, a: 1 - msgT / 0.6, color: '#ffe082' });
    });
  });
}
// 주막 일: 세 손님 중 하나가 손을 들면 바로 국밥을 내간다
function serve(s, o, bid) {
  let who = 0;
  return reactGame(s, o, {
    round() { who = Math.floor(Math.random() * 3); },
    draw(S) {
      const { ctx } = S; cover(ctx, IM[inBg(bid)], H, 0.2);
      [260, 640, 1020].forEach((x, i) => spr(ctx, IM.pd_guest, x, 640, 300, { n: 2, i: (S.ph === 'go' || S.ph === 'show') && i === who ? 1 : 0, ay: 1 }));
      if (S.ph === 'show' && S.sc > 0) spr(ctx, IM.pd_gukbap, lerp(640, [260, 640, 1020][who], Math.min(1, S.show * 4)), lerp(700, 520, Math.min(1, S.show * 4)), 110, {});
    }
  });
}
function prod(kind, s, o, bid) {
  const fam = PD_FAMILY[bid];
  if (fam === 'forge') return forge(s, o, bid);
  if (fam === 'carry' && kind === 'mash') return carry(s, o, bid);
  if (fam === 'wood' && (kind === 'mash' || kind === 'bar')) return wood(s, o, bid);
  if (fam === 'weave' && kind === 'bar') return weave(s, o, bid);
  if (fam === 'pottery' && kind === 'bar') return pottery(s, o, bid);
  if (fam === 'pharm') return pharm(s, o, bid);
  if (fam === 'serve' && kind === 'react') return serve(s, o, bid);
  if (fam === 'hunt' && kind === 'bar') return huntAim(s, Object.assign({}, o, { kind: 'small', animal: 'hare' }));
  return null;
}
const PD_NEED = {
  forge: bid => [inBg(bid), 'pd_forge_metal', 'pd_forge_hammer', 'pd_spark', 'pd_forge_res'],
  carry: bid => [inBg(bid), 'pd_porter', 'pd_sacks'],
  wood: () => ['pd_wood_bg', 'pd_log', 'pd_axe', 'pd_saw'],
  weave: bid => [inBg(bid), 'pd_loom', 'pd_shuttle', 'pd_cloth_res'],
  pottery: bid => [inBg(bid), 'pd_clay', 'pd_hands', 'pd_pot_res'],
  pharm: bid => [inBg(bid), 'pd_herb', 'pd_jakdu', 'pd_yaktang', 'pd_flame', 'pd_ph_res'],
  serve: bid => [inBg(bid), 'pd_guest', 'pd_gukbap'],
  hunt: () => ['hn_forest', 'hn_hare', 'ar_arrow']
};

/* ================= 8. 사냥 멧돼지·공무(모내기·조련·몰이·둑) ================= */
function boar(s, o) {
  return reactGame(s, o, {
    ins: L('sc_thrust'),
    draw(S) {
      const { ctx } = S; cover(ctx, IM.hn_forest, H);
      const k = S.ph === 'wait' ? clamp01(S.t / S.goAt) * 0.75 : S.ph === 'go' ? 0.75 + Math.min(0.35, S.since * 0.6) : 0.9;
      const kill = S.ph === 'show' && S.sc >= 0.5;
      spr(ctx, IM.hn_boar, 640, lerp(420, 700, k), lerp(120, 620, k), { n: 2, i: Math.floor(S.t * 8) % 2, ay: 1, rot: kill ? Math.min(1, S.show * 3) * 0.6 : 0, a: kill ? 1 - S.show * 0.6 : 1 });
      ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.setLineDash([12, 10]); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(200, 610); ctx.lineTo(1080, 610); ctx.stroke(); ctx.restore();
      spr(ctx, IM.hn_spear, 640, H + 20, 760, { n: 2, i: S.ph === 'show' && !S.early ? 1 : 0, ay: 1 });
      if (S.ph === 'go') txt(S.st, L('go'), 640, 140, { size: 64, color: '#ffcdd2' });
    }
  });
}
function farm(s, o) {
  const planted = [];
  return barGame(s, o, {
    hit(S, sc) { planted.push({ x: lerp(240, 1040, S.pos), ok: sc >= 0.6 }); },
    draw(S) {
      const { ctx } = S; cover(ctx, IM.dt_paddy, H);
      ctx.save(); ctx.fillStyle = 'rgba(198,40,40,.35)'; ctx.fillRect(lerp(240, 1040, S.c - S.w / 2), 470, 800 * S.w, 140); ctx.restore();
      planted.forEach(p => spr(ctx, IM.dt_seedling, p.x, 600, 120, { n: 2, i: p.ok ? 0 : 1, ay: 1 }));
      if (S.ph === 'run') spr(ctx, IM.dt_seedling, lerp(240, 1040, S.pos), 470, 120, { n: 2, i: 0, ay: 1, a: 0.8 });
    }
  });
}
function drill(s, o) {
  return mashGame(s, o, { draw(S) { const { ctx } = S; cover(ctx, IM.dt_drill_bg, H); spr(ctx, IM.dt_soldiers, 640, 680, 1100, { n: 2, i: S.tap < 0.15 ? 1 : 0, ay: 1 }); } });
}
function drive(s, o) {
  return reactGame(s, o, {
    draw(S) {
      const { ctx } = S; cover(ctx, IM.hn_forest, H);
      spr(ctx, IM.hn_bush, 640, 640, 520, { n: 2, i: S.ph === 'wait' && S.t > S.goAt - 0.6 ? Math.floor(S.t * 12) % 2 : 0, ay: 1 });
      if (S.ph === 'go' || S.ph === 'show') { const k = Math.min(1, (S.ph === 'go' ? S.since : S.since) * 2); spr(ctx, IM.hn_deer, lerp(640, 1100, k), 560 - Math.sin(Math.PI * k) * 140, 300, { n: 2, i: 0, a: S.ph === 'show' && S.sc >= 0.5 ? 1 - S.show : 1 }); }
    }
  });
}
function flood(s, o) {
  let bags = 0;
  return barGame(s, o, {
    hit(S, sc) { if (sc >= 0.5) bags++; },
    draw(S) {
      const { ctx } = S; cover(ctx, IM.dt_flood_bg, H);
      for (let i = 0; i < bags; i++) spr(ctx, IM.dt_sandbag, 560 + (i % 3) * 90, 640 - Math.floor(i / 3) * 50, 130, { ay: 1 });
      if (S.ph === 'run') { ctx.save(); ctx.fillStyle = 'rgba(120,90,50,.55)'; const wv = (1 - S.pos) * 60; ctx.fillRect(0, 560 - wv, 480, 160 + wv); ctx.restore(); spr(ctx, IM.dt_sandbag, 640, 300, 130, { a: 0.85 }); }
    }
  });
}

/* ================= 무대 표: 종목 key → 지원하는 틀(kind)·필요한 그림·돌리기 ================= */
// ================= 창던지기 (12/08 사용자 「목전·철전은 중복되니 철전은 창던지기로」) =================
// 옛 육상 게임의 「장르」만(번갈아 연타로 도움닫기 → 선 앞에서 길게 눌러 각도 → 던져 거리 겨룸, 선 넘으면 반칙). 그림·글·소리·이름은 우리 것.
// 그림: 전용 그림(jv_bg 옆모습 무과 마당 · jv_runner 옆모습 달리기 4칸+던지기 2칸 · jv_spear 창)이 오기 전엔 게임 안 그림을 빌린다(gs_bg 마당 · 창병 a_spear 달리기 · u_spear 자세 · 화살 그림을 창 대신).
// 연타 = ←→ 번갈아(또는 마우스 왼쪽·오른쪽 단추 번갈아 · 화면 왼쪽/오른쪽 반 번갈아 누르기), 각도 = Enter·클릭을 길게(누르는 동안 각도가 오르고 떼면 던짐).
// 번갈아 3번(내 차례 → 상대 차례), 방해 Space(상대 차례 고함) · 막기 B. 보정 = 무력 + 창술 테크(minigame1207 BONUS_SPEC jav).
const JAV = { foul: 1300,   /* 12/09: 한 판(나3·상대3) 25초 안팎이 되게 도움닫기 줄이고 상대 차례 빠르게 */ base: 120, spd: 560, gain: 0.075, same: 0.04, decay: 0.32, angSpd: 70, angMax: 80, bestAng: 42, maxBo: 90, pxPerBo: 12, fly: 1.6, runnerX: 300, ground: 640, holdMs: 220, oppSpd: 0.85, plant: 0.15 };
const JAV_ART = () => (have(['jv_bg', 'jv_runner', 'jv_spear']) ? { bg: 'jv_bg', run: 'jv_runner', set: 'jv_runner', spear: 'jv_spear', own: true } : { bg: 'gs_bg', run: 'img/a_spear.webp', set: 'img/u_spear.webp', spear: 'ar_arrow', own: false });
function javDist(v, ang, x) {                         // 보: 속도² × sin(2θ), 선에서 모자란 만큼 뺀다
  const raw = JAV.maxBo * v * v * Math.sin(2 * ang * Math.PI / 180);
  return Math.max(0, Math.round(raw - Math.max(0, JAV.foul - x) / JAV.pxPerBo));
}
function javPos(sp, k, gx) {                          // 창이 날아가는 자리(포물선: 각도가 높을수록 높이 뜸)
  const dist = Math.max(1, sp.d * JAV.pxPerBo), h = Math.max(40, dist * 0.55 * Math.tan(Math.max(5, Math.min(75, sp.ang)) * Math.PI / 180) * 0.5);
  return [gx(sp.x0 + dist * k), JAV.ground - 120 - 4 * h * k * (1 - k) + k * 110];
}
function javelin(s, o) {
  return play(s, g => {
    const { st, lab, fb } = g.layout(o.label, L('sc_jav'));
    const ctx = st.ctx, rounds = o.rounds || 3, scores = [], ease = Math.max(0.5, o.ease || 1), A = JAV_ART();
    let r = -1, ph, t = 0, x, v, ang, holding, holdAt, lastSide, spear, show, res, endT = 0, op = null, cam = 0, mul = 1, ptrDown = -1;
    const V = o.vs === false ? null : vsKit(st, o, { icon: '📣', key: 'sc_heckle', face: 'opp_champion' }, s);
    function next() {
      r++; if (r >= rounds) { if (V && vsEnd(V, s, fb)) { ph = 'end'; endT = 0; return; } g.end(clamp01(avg(scores))); return; }
      ph = 'run'; x = 0; v = 0; ang = 0; holding = false; holdAt = -1; lastSide = 0; spear = null; show = 0; res = null; op = null; cam = 0; ptrDown = -1;
      lab.textContent = lab2(o, r, rounds); fb.textContent = '';
      if (V) { V.heckled = false; V.planCue(); V.oppReady(false); }
    }
    const step = side => {                              // 번갈아 누르면 빨라지고, 같은 쪽을 두 번 누르면 휘청
      if (ph !== 'run' || holding) return;
      if (lastSide && side === lastSide) v = Math.max(0, v - JAV.same); else v = Math.min(1, v + JAV.gain * (0.8 + 0.2 * ease) / mul);
      lastSide = side;
    };
    const startHold = () => { if (ph === 'run' && !holding) { holding = true; holdAt = t; } };
    const release = () => {
      if (ph !== 'run' || !holding) return; holding = false;
      if (x > JAV.foul) { foul(); return; }
      const d = javDist(v, ang, x), sc = clamp01(d / JAV.maxBo);
      spear = { k: 0, x0: x, d, sc, ang }; ph = 'fly'; sfx(FX.arrow, 0.5);
    };
    function foul() { scores.push(0); if (V) { V.mine.push(0); V.gain(0); } res = { d: 0, foul: true }; fb.textContent = L('sc_jav_foul'); fb.style.color = '#b71c1c'; ph = 'show'; show = 0; sfx(FX.crowd, 0.4); }
    function land() { const sp = spear; scores.push(sp.sc); if (V) { V.mine.push(sp.sc); V.gain(sp.sc); } res = { d: sp.d }; fbSet(fb, sp.sc, L('sc_jav_dist', { d: sp.d })); ph = 'show'; show = 0; }
    input(st, {
      down(e) {
        if (ph !== 'run') return;
        if (e && e.button === 2) { step(2); return; }
        if (e && e.pointerType === 'touch') { const left = st.px < W / 2; step(left ? 1 : 2); ptrDown = t; return; }
        if (e) { step(1); ptrDown = t; return; }         // 마우스 왼쪽: 한 걸음 + 길게 누르면 각도
        startHold();                                     // Enter
      },
      up() { ptrDown = -1; release(); },
      key(e) {
        const k = (e.key || '').toLowerCase();
        if (k === 'arrowleft') { step(1); return true; } if (k === 'arrowright') { step(2); return true; }
        if (V && k === 'b') { V.block(t); return true; } if (V && k === 'h') { if (ph === 'opp') V.heckle(t); return true; }
        return false;
      }
    });
    st.cv.addEventListener('contextmenu', e => e.preventDefault());
    if (V) { V.bBtn.onclick = () => V.block(t); V.hBtn.onclick = () => { if (ph === 'opp') V.heckle(t); }; }
    window.__jav1208 = () => ({ x, v, ph, ang, foul: JAV.foul });   // 시험용 상태 읽기
    next();
    loop(st, dt => {
      t += dt; mul = V && ph === 'run' ? V.myStep(t) : 1;
      if (ptrDown >= 0 && !holding && (t - ptrDown) * 1000 >= JAV.holdMs) startHold();   // 클릭·터치를 길게 = 각도
      if (ph === 'end') { endT += dt; if (endT >= VS.endShow) { ph = 'done'; g.end(clamp01(avg(scores))); } }
      else if (ph === 'run') {
        v = Math.max(0, v - JAV.decay * dt * (mul > 1 ? 2 : 1)); x += (JAV.base * (v > 0.02 ? 1 : 0.3) + JAV.spd * v) * dt * (holding ? JAV.plant : 1);   // 각도 잡는 동안은 발을 딛어 느려짐
        if (holding) ang = Math.min(JAV.angMax, ang + JAV.angSpd * dt);
        if (x > JAV.foul + 40) foul();                   // 선을 넘어가 버림
        cam = Math.max(0, x - JAV.runnerX);
      }
      else if (ph === 'fly') { spear.k += dt / JAV.fly; const sx = spear.x0 + spear.d * JAV.pxPerBo * Math.min(1, spear.k); cam = Math.max(cam, sx - 640); if (spear.k >= 1) land(); }
      else if (ph === 'show') { show += dt; if (show >= SHOW_S) { if (V) { ph = 'opp'; } else next(); } }
      else if (ph === 'opp') {                           // 상대 차례: 같은 길을 달려 던짐(던지기 전에 고함을 맞으면 흔들림)
        if (!op) op = { x: 0, q: null, k: -1, show: 0, d: 0, cam: 0 };
        V.oppReady(op.k < 0);
        if (op.k < 0) { op.x += (JAV.base + JAV.spd * JAV.oppSpd) * dt * 1.7; op.cam = Math.max(0, op.x - JAV.runnerX); if (op.x >= JAV.foul - 60) { op.q = V.oppQ(); op.d = Math.round(op.q * JAV.maxBo); op.k = 0; sfx(FX.arrow, 0.4); } }
        else if (op.k < 1) { op.k += dt / (JAV.fly * 0.6); op.cam = Math.max(op.cam, op.x + op.d * JAV.pxPerBo * Math.min(1, op.k) - 640); if (op.k >= 1) { V.opp.push(op.q); V.aiGain(op.q); } }
        else { op.show += dt; if (op.show >= 0.8) next(); }
      }
      // ---- 그리기 ----
      const oppView = ph === 'opp' || (ph === 'end' && op), C = oppView && op ? op.cam : cam;
      tile(ctx, IM[A.bg], C);
      const gx = wx => wx - C;
      ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(gx(JAV.foul), JAV.ground - 70); ctx.lineTo(gx(JAV.foul), JAV.ground + 30); ctx.stroke();   // 던지는 선
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.font = `bold 22px ${st.font}`; ctx.textAlign = 'center';
      for (let b = 10; b <= 100; b += 10) { const px = gx(JAV.foul + b * JAV.pxPerBo); if (px < -40 || px > W + 40) continue; ctx.beginPath(); ctx.moveTo(px, JAV.ground + 6); ctx.lineTo(px, JAV.ground + 26); ctx.stroke(); ctx.fillText(L('sc_jav_dist', { d: b }), px, JAV.ground + 52); }
      ctx.restore();
      if (oppView) {
        const o2 = op || { x: 0, k: -1, d: 0 }, shake = V.heckled && o2.k < 0 ? Math.sin(t * 45) * 8 : 0, running = o2.k < 0;
        ctx.save(); if (A.own) spr(ctx, blueTassel(IM.jv_runner), gx(o2.x) + shake, JAV.ground + 6, 300, { n: 6, i: running ? Math.floor(t * 10) % 4 : (o2.k < 0 ? 4 : 5), ay: 1 }); else { spr(ctx, IM[running ? A.run : A.set], gx(o2.x) + shake, JAV.ground + 6 + (running ? Math.abs(Math.sin(t * 14)) * -10 : 0), 300, { ay: 1 }); oppMark(ctx, gx(o2.x) + shake, JAV.ground - 215); } ctx.restore();
        if (o2.k >= 0) { const sp = { x0: o2.x, d: o2.d, ang: 42 }, k = Math.min(1, o2.k), p1 = javPos(sp, k, gx), p2 = javPos(sp, Math.min(1, k + 0.02), gx); spr(ctx, A.own ? blueTassel(IM.jv_spear) : IM[A.spear], p1[0], p1[1], 260, { rot: k >= 1 ? 0.5 : Math.atan2(p2[1] - p1[1], p2[0] - p1[0]) }); if (o2.k >= 1) txt(st, L('sc_jav_dist', { d: o2.d }), gx(o2.x + o2.d * JAV.pxPerBo), JAV.ground - 180, { size: 44, color: '#ffb4a8' }); }
        V.hud(ctx, t, (s2, xx, yy, q) => txt(st, s2, xx, yy, q)); return;
      }
      const running = ph === 'run' && !holding;
      if (A.own) spr(ctx, IM.jv_runner, gx(x) + (mul > 1 ? Math.sin(t * 45) * 8 : 0), JAV.ground + 6, 300, { n: 6, i: running ? Math.floor(t * (6 + 12 * v)) % 4 : (ph === 'run' ? 4 : 5), ay: 1 });   // 전용 그림: 달리기 4칸·겨누기·던진 뒤
      else spr(ctx, IM[running ? A.run : A.set], gx(x) + (mul > 1 ? Math.sin(t * 45) * 8 : 0), JAV.ground + 6 + (running && v > 0.05 ? Math.abs(Math.sin(t * (8 + 10 * v))) * -12 : 0), 300, { ay: 1 });
      if (ph === 'run' && holding) {                    // 각도(UI 선) — 길게 누르는 동안 올라감
        const ox = gx(x) + 60, oy = JAV.ground - 140, a = ang * Math.PI / 180;
        ctx.save(); ctx.strokeStyle = '#ffe082'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + Math.cos(a) * 150, oy - Math.sin(a) * 150); ctx.stroke(); ctx.restore();
        txt(st, Math.round(ang) + '°', ox + 120, oy - 150, { size: 40, color: Math.abs(ang - JAV.bestAng) <= 6 ? '#9be7a5' : '#ffe082' });
      }
      if (spear && (ph === 'fly' || ph === 'show')) {
        const k = Math.min(1, spear.k), p1 = javPos(spear, k, gx), p2 = javPos(spear, Math.min(1, k + 0.02), gx);
        spr(ctx, IM[A.spear], p1[0], p1[1], 260, { rot: k >= 1 ? 0.5 : Math.atan2(p2[1] - p1[1], p2[0] - p1[0]) });
      }
      if (res && ph === 'show') txt(st, res.foul ? L('sc_jav_foul') : L('sc_jav_dist', { d: res.d }), res.foul ? 640 : gx(spear ? spear.x0 + res.d * JAV.pxPerBo : x), res.foul ? 300 : JAV.ground - 180, { size: res.foul ? 72 : 48, color: res.foul ? '#ff8a7a' : '#ffe082' });
      if (ph === 'run') { gauge(ctx, 40, 680, 320, 18, v, { color: '#7fe08a' }); txt(st, L('sc_jav_speed'), 200, 660, { size: 20 }); }
      if (V) V.hud(ctx, t, (s2, xx, yy, q) => txt(st, s2, xx, yy, q));
    });
  });
}

// ================= 기사 2판 (12/08 사용자 「너무 어려움」): 말은 저절로 달림 · 과녁 5개가 차례로 옆을 지남 · 과녁마다 줄어드는 고리 =================
// 고리가 과녁 크기와 맞는 순간 Enter·클릭·두드리기 → 명중(±0.15초, 보정만큼 넉넉), ±0.05초 = 대명중. 과녁이 가까워지면 살짝 슬로. 조준 없음.
// 번갈아: 내 5발 → 상대 5발(점수 합계 겨룸). 상대 차례에 장난감 화살 방해(Space·단추), 내 차례에 상대 방해 신호 → 막기(B·단추), 못 막으면 그 과녁 판정 폭이 반.
const GISA2 = { n: 5, gap: 1.6, lead: 1.25, win: 0.15, great: 0.05, slow: 0.45, slowWin: 0.35, ringK: 3.2, targetW: 130, xs: 720, sx: 300 };
function gisa2(s, o) {
  return play(s, g => {
    const { st, lab, fb } = g.layout(o.label, L('sc_gisa2'));
    const ctx = st.ctx, ease = Math.max(0.5, o.ease || 1), G2 = GISA2, scores = [];
    const tgH = IM.gs_target ? G2.targetW * IM.gs_target.height / IM.gs_target.width : 260, faceY = RIDE.ground - tgH * 0.72, faceR = G2.targetW * 0.36;
    let ph = 'intro', T = 0, i = 0, tgs = [], off = 0, mul = 1, endT = 0, op = null, flash = null, introT = 0;
    const V = o.vs === false ? null : vsKit(st, o, { icon: '🏹', key: 'sc_toy', face: 'opp_champion' }, s);
    const winOf = () => G2.win * (0.85 + 0.15 * ease) * (1 + 0.6 * (ease - 1)) / mul;
    function start() { ph = 'ride'; T = 0; i = 0; tgs = []; for (let k = 0; k < G2.n; k++) tgs.push({ at: G2.lead + k * G2.gap, done: false, sc: null }); lab.textContent = o.label || ''; if (V) { V.heckled = false; V.planCue(); V.oppReady(false); } }
    const tgX = tg => G2.xs + (tg.at - T) * RIDE.v;          // 과녁 화면 x(맞추는 순간 = xs)
    function shoot() {
      if (ph !== 'ride') return; const tg = tgs.find(x => !x.done && Math.abs(T - x.at) < 0.6); if (!tg) return;
      const d = Math.abs(T - tg.at), w = winOf(); let sc;
      if (d <= G2.great) sc = 1; else if (d <= w) sc = 0.85 - 0.25 * (d - G2.great) / Math.max(0.01, w - G2.great); else sc = clamp01(0.3 - (d - w));
      tg.done = true; tg.sc = sc; scores.push(sc); if (V) { V.mine.push(sc); V.gain(sc); }
      flash = { t: T, txt: sc >= 1 ? L('sc_great') : sc >= 0.55 ? L('sc_gwan') : L('sc_miss'), good: sc >= 0.55, x: tgX(tg) };
      fbSet(fb, sc, flash.txt); sfx(FX.arrow, 0.5);
    }
    input(st, { down() { shoot(); }, key: V ? vsKeys(V, () => T, () => ph, ['opp']) : null });
    if (V) { V.bBtn.onclick = () => V.block(T); V.hBtn.onclick = () => { if (ph === 'opp') V.heckle(T); }; }
    start(); window.__gisa2 = () => ({ T, ph, next: (tgs.find(x => !x.done) || {}).at });   // 시험용
    loop(st, dt => {
      // 가까운 과녁이 있으면 슬로
      let near = tgs.some(x => !x.done && Math.abs(T - x.at) < G2.slowWin) && ph === 'ride';
      const k = near ? G2.slow : 1; T += dt * k; off += RIDE.v * dt * k; mul = V && ph === 'ride' ? V.myStep(T) : 1;
      if (ph === 'ride') {
        for (const tg of tgs) if (!tg.done && T - tg.at > 0.6) { tg.done = true; tg.sc = 0; scores.push(0); if (V) { V.mine.push(0); V.gain(0); } flash = { t: T, txt: L('sc_miss'), good: false, x: tgX(tg) }; fbSet(fb, 0, L('sc_miss')); }
        if (tgs.every(x => x.done) && T > tgs[tgs.length - 1].at + 0.9) { if (V) { ph = 'opp'; op = { T: 0, i: 0, res: [] }; } else { ph = 'done'; g.end(clamp01(avg(scores))); } }
      } else if (ph === 'opp') {
        op.T += dt * 1.6; V.oppReady(op.i < G2.n);
        while (op.i < G2.n && op.T >= G2.lead + op.i * G2.gap) { const q = V.oppQ(); op.res.push(q); V.opp.push(q); V.aiGain(q); op.i++; sfx(FX.arrow, 0.3); }
        if (op.i >= G2.n && op.T > G2.lead + G2.n * G2.gap) { if (vsEnd(V, s, fb)) { ph = 'end'; endT = 0; } else { ph = 'done'; g.end(clamp01(avg(scores))); } }
      } else if (ph === 'end') { endT += dt; if (endT >= VS.endShow) { ph = 'done'; g.end(clamp01(avg(scores))); } }
      // ---- 그리기 ----
      tile(ctx, IM.gs_bg, off);
      if (ph === 'opp' || ph === 'end') {
        const shake = V && V.heckled ? Math.sin(T * 45) * 8 : 0;
        ctx.save(); spr(ctx, blueTassel(IM.gs_rider), G2.sx + shake, RIDE.ground + 10, 420, { n: 4, i: Math.floor(off / 60) % 3, ay: 1 }); ctx.restore();
        if (op) op.res.forEach((q, k) => txt(st, q >= 0.55 ? '◎' : '×', 520 + k * 60, 300, { size: 46, color: q >= 0.55 ? '#ffd0c8' : '#9e9e9e' }));
        if (V) V.hud(ctx, T, (s2, x, y, q) => txt(st, s2, x, y, q)); return;
      }
      for (const tg of tgs) {
        const x = tgX(tg); if (x < -150 || x > W + 150) continue;
        spr(ctx, IM.gs_target, x, RIDE.ground, G2.targetW, { ay: 1 });
        if (tg.done && tg.sc >= 0.55) spr(ctx, IM.ar_arrow, x - 30, faceY, 110, { rot: -0.08 });
        if (!tg.done) {                                    // 줄어드는 고리(UI): 맞추는 순간 과녁 크기
          const left = tg.at - T, rr = faceR * (1 + Math.max(0, left) * G2.ringK);
          if (left < G2.lead + 0.2 && left > -0.6) { const ok = Math.abs(left) <= winOf(); ctx.save(); ctx.lineWidth = 6; ctx.strokeStyle = ok ? '#9be7a5' : 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(x, faceY, Math.max(faceR * 0.6, rr), 0, TWO_PI); ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,220,120,.8)'; ctx.beginPath(); ctx.arc(x, faceY, faceR, 0, TWO_PI); ctx.stroke(); ctx.restore(); }
        }
      }
      spr(ctx, IM.gs_rider, G2.sx + (mul > 1 ? Math.sin(T * 45) * 8 : 0), RIDE.ground + 10, 420, { n: 4, i: flash && T - flash.t < 0.25 ? 3 : Math.floor(off / 60) % 3, ay: 1 });
      if (flash && T - flash.t < 0.9) txt(st, flash.txt, flash.x, faceY - 120, { size: 52, color: flash.good ? '#ffe082' : '#ff8a7a', a: 1 - (T - flash.t) / 0.9 });
      txt(st, (tgs.filter(x => x.done).length) + '/' + G2.n, 1180, 690, { size: 26 });
      if (V) V.hud(ctx, T, (s2, x, y, q) => txt(st, s2, x, y, q));
    });
  });
}

// ================= 격구 2판 (12/08 사용자 「뒤에서 쫓아오지 말고 정면에서 오고 막대기로 상대랑 싸우는 식」 · 「나도 상대도 휘두르는 속도 맞추고」) =================
// 상대가 맞은편에서 말 타고 마주 달려옴 → 엇갈리는 순간 장시(막대)끼리 겨룸. 상대가 휘두를 방향 신호(⇩ 내려치기 / ⇧ 올려치기)가 먼저 보임.
//  막기 = 반대 방향 키(내려치면 ▲, 올려치면 ▼)를 엇갈리기 전에 · 먼저 치기 = Enter·클릭(휘두름이 상대보다 먼저 닿으면 이김, 너무 이르면 헛침).
//  휘두르기 시간은 양쪽 같음(준비·휘두름·회복). 쉬움은 신호를 길게(첫 판 1초)·가끔 상대가 헛침으로만. 보정(승마술·무력)은 판정 넉넉함으로만.
//  이기면 공을 빼앗아 골대로(내 점수), 지면 뺏김(상대 점수). 4번 마주침. 상대 차례 따로 없이 마주칠 때마다 둘 다 점수(겨루기 틀 vsKit: 고함 = 상대가 다가올 때 Space → 상대 헛침 확률↑).
const GK2 = { n: 4, meet: 2.0, cue: [1.0, 0.8, 0.7, 0.6], swing: 0.25, recover: 0.4, strikeWin: 0.3, whiff: [0.35, 0.2, 0.15, 0.12], heckleWhiff: 0.3, cx: 640, show: 1.3 };
function gyeok2(s, o) {
  return play(s, g => {
    const { st, lab, fb } = g.layout(o.label, L('sc_gyeok2'));
    const ctx = st.ctx, ease = Math.max(0.5, o.ease || 1), scores = [];
    let k = -1, ph, t = 0, dir, myAct, myAt, oppWhiff, res, showT = 0, endT = 0, off = 0, mul = 1, flash = null;
    const V = o.vs === false ? null : vsKit(st, o, { icon: '📣', key: 'sc_heckle', face: 'opp_expert' }, s);
    const offT = window.MGTouch ? MGTouch.show(['up', 'down', 'hit']) : () => {};
    g.on(offT);
    function next() {
      k++; if (k >= GK2.n) { offT(); if (V && vsEnd(V, s, fb)) { ph = 'end'; endT = 0; return; } g.end(clamp01(avg(scores))); return; }
      ph = 'ride'; t = 0; dir = Math.random() < 0.5 ? 'down' : 'up'; myAct = null; myAt = -1; res = null; showT = 0; flash = null;
      const sk = o.oppSkill != null ? o.oppSkill : 0.6; oppWhiff = GK2.whiff[Math.min(k, GK2.whiff.length - 1)] + Math.max(0, 0.6 - sk) * 0.3;
      lab.textContent = lab2(o, k, GK2.n); fb.textContent = '';
      if (V) { V.heckled = false; V.planCue(); V.oppReady(true); }
    }
    const cueAt = () => GK2.meet - GK2.cue[Math.min(k, GK2.cue.length - 1)] * Math.max(1, 0.85 + 0.15 * ease);
    function act(a) { if (ph !== 'ride' || myAct) return; if (a !== 'hit' && t < cueAt()) return; myAct = a; myAt = t; }
    function judge() {
      const hitAt = GK2.meet;                                // 상대 장시가 닿는 때(휘두름 시작 = meet − swing)
      const whiff = Math.random() < oppWhiff + (V && V.heckled ? GK2.heckleWhiff : 0);
      let win;
      if (myAct === 'hit') { const myHit = myAt + GK2.swing, w = GK2.strikeWin * (0.85 + 0.15 * ease) * (1 + 0.5 * (ease - 1)) / mul; win = (myHit <= hitAt && myHit >= hitAt - w) || (whiff && myHit <= hitAt + GK2.recover); }
      else if (myAct === 'up' || myAct === 'down') { const want = dir === 'down' ? 'up' : 'down'; win = myAct === want || whiff; }
      else win = whiff;
      const sc = win ? 1 : 0; scores.push(sc); if (V) { V.mine.push(sc); V.opp.push(1 - sc); V.gain(sc); V.aiGain(1 - sc); }
      res = { win, whiff }; flash = { t, txt: win ? L('sc_gk_steal') : L('sc_gk_lost') }; fb.textContent = flash.txt; fb.style.color = win ? '#2e7d32' : '#b71c1c';
      sfx(win ? FX.coins : FX.crowd, 0.5); if (win && V && (myAct === 'up' || myAct === 'down' || whiff)) V.angry(t);
      ph = 'show'; showT = 0;
    }
    input(st, {
      down() { act('hit'); },
      key(e) {
        const kk = (e.key || '').toLowerCase();
        if (kk === 'arrowup') { act('up'); return true; } if (kk === 'arrowdown') { act('down'); return true; }
        if (V && kk === 'b') { V.block(t); return true; } if (V && kk === 'h') { if (ph === 'ride' && t < cueAt() + 0.2) V.heckle(t); return true; }
        return false;
      }
    });
    if (V) { V.bBtn.onclick = () => V.block(t); V.hBtn.onclick = () => { if (ph === 'ride') V.heckle(t); }; }
    next();
    window.__gk2 = () => ({ t, ph, dir, cue: cueAt(), meet: GK2.meet });   // 시험용
    loop(st, dt => {
      t += dt; mul = V && ph === 'ride' ? V.myStep(t) : 1;
      if (ph === 'ride') { off += 380 * dt; if (t >= GK2.meet + 0.02) judge(); }
      else if (ph === 'show') { showT += dt; off += 380 * dt; if (showT >= GK2.show) next(); }
      else if (ph === 'end') { endT += dt; if (endT >= VS.endShow) { ph = 'done'; g.end(clamp01(avg(scores))); } }
      // ---- 그리기 ----
      tile(ctx, IM.gk_bg, off * 0.4);
      const p = ph === 'ride' ? clamp01(t / GK2.meet) : 1, gap = (1 - p) * 520;
      const myX = GK2.cx - 70 - gap, opX = GK2.cx + 70 + gap, oppShake = V && V.heckled && ph === 'ride' ? Math.sin(t * 45) * 8 : 0;
      const mySwing = myAct === 'hit' && t - myAt < GK2.swing + GK2.recover, opSwing = ph === 'ride' ? t >= GK2.meet - GK2.swing : (ph === 'show' && showT < GK2.recover);
      if (ph === 'show') {                                   // 공을 가진 쪽이 골대로
        const winX = res.win ? myX + showT * 520 : opX - showT * 520;
        spr(ctx, IM.gk_goal, res.win ? 1180 : 100, RIDE.ground - 10, 200, { ay: 1, flip: !res.win });
        spr(ctx, IM.gk_ball, winX + (res.win ? 120 : -120), RIDE.ground - 6, 36, { ay: 1 });
      } else spr(ctx, IM.gk_ball, GK2.cx, RIDE.ground - 6, 36, { ay: 1 });
      spr(ctx, IM.gk_rider, myX, RIDE.ground + 10, 380, { n: 4, i: mySwing ? 3 : Math.floor(off / 50) % 3, ay: 1 });
      ctx.save(); spr(ctx, blueTassel(IM.gk_rider), opX + oppShake, RIDE.ground + 10, 380, { n: 4, i: opSwing ? 3 : Math.floor(off / 50) % 3, ay: 1, flip: true }); ctx.restore();
      if (ph === 'ride' && t >= cueAt()) {                   // 상대가 휘두를 방향 신호(UI 화살)
        const a = clamp01((t - cueAt()) / 0.15);
        txt(st, dir === 'down' ? '⇩' : '⇧', opX + oppShake, RIDE.ground - 380, { size: 110, color: '#ffcf6a', a });
        txt(st, dir === 'down' ? '▲' : '▼', myX, RIDE.ground - 380, { size: 54, color: 'rgba(155,231,165,.85)', a: a * 0.9 });
      }
      if (myAct === 'up' || myAct === 'down') txt(st, myAct === 'up' ? '▲' : '▼', myX + 60, RIDE.ground - 300, { size: 64, color: '#9be7a5' });
      if (flash && ph === 'show') txt(st, flash.txt, 640, 200, { size: 60, color: res.win ? '#ffe082' : '#ff8a7a' });
      if (V) V.hud(ctx, t, (s2, x, y, q) => txt(st, s2, x, y, q));
    });
  });
}

const SCENES = {
  mok:      { kinds: ['bar'], need: () => ['ar_bg', 'ar_target', 'ar_flag', 'ar_archer', 'ar_arrow', 'ar_stuck'], run: (k, s, o) => archery('mok', s, o) },
  cheol:    { kinds: ['bar'], need: () => ['ar_bg', 'ar_target', 'ar_flag', 'ar_archer', 'ar_arrow', 'ar_stuck'], run: (k, s, o) => archery('cheol', s, o) },
  jav:      { kinds: ['bar'], need: () => { const A = JAV_ART(); return [A.bg, A.run, A.set, A.spear]; }, run: (k, s, o) => javelin(s, o) },   // 12/08 철전 → 창던지기
  gisa:     { kinds: ['bar'], need: () => ['gs_bg', 'gs_rider', 'gs_target', 'ar_arrow'], run: (k, s, o) => gisa2(s, o) },   // 12/08 사용자 「너무 어려움」 → 줄어드는 고리
  gichang:  { kinds: ['react'], need: () => ['gs_bg', 'gc_rider', 'gc_dummy'], run: (k, s, o) => gichang(s, o) },
  gyeokgu:  { kinds: ['mash'], need: () => ['gk_bg', 'gk_rider', 'gk_ball', 'gk_goal'], run: (k, s, o) => gyeok2(s, o) },   // 12/08 사용자: 정면에서 마주 달려와 장시 겨루기
  jochong:  { kinds: ['bar'], need: () => ['jc_bg', 'jc_target', 'jc_gun', 'jc_smoke'], run: (k, s, o) => musketShot(s, o) },
  jc_load:  { kinds: ['seq'], need: () => ['jc_load'], run: (k, s, o) => musketLoad(s, o) },
  fist:     { kinds: ['mash'], need: () => [], run: (k, s, o) => fistScene(s, o) },   // 12/11 맨손 격투(fist1211.js). 그림은 격투 모듈이 있는 것만 불러 씀
  gakjeo:   { kinds: ['mash'], need: () => [], run: (k, s, o) => gakjeoScene(s, o) },   // 12/11 각저(gakjeo1211.js). 그림은 임시 도형 + 단오 마당 ss_bg
  masangjae: { kinds: ['mash'], need: () => [], run: (k, s, o) => masangjaeScene(s, o) },   // 12/11 마상재(masangjae1211.js). 기수는 기존 격구 기수 시트(임시 자세), 마장·방해는 임시 도형
  pabal:    { kinds: ['mash'], need: () => [], run: (k, s, o) => pabalScene(s, o) },   // 12/11 파발대회(pabal1211.js). 말·사람은 기존 기수 시트, 역참·관아는 임시 도형
  haggle:   { kinds: ['bar'], need: () => ['hg_bg', 'hg_merchant', 'hg_scale', 'hg_beam', 'hg_goods', 'hg_coins'], run: (k, s, o) => haggle(s, o) },
  hunt:     { kinds: ['bar', 'react'], need: (o, k) => (k === 'react' ? ['hn_forest', 'hn_boar', 'hn_spear'] : ['hn_forest', BEAST[beastOf(o)].img, 'ar_arrow'].concat(o.weapon === 'gun' ? ['jc_gun', 'jc_smoke'] : o.weapon === 'xbow' ? [] : ['ar_flag'])), run:(k, s, o) => (k === 'react' ? boar(s, o) : huntAim(s, o)) },
  farm:     { kinds: ['bar'], need: () => ['dt_paddy', 'dt_seedling'], run: (k, s, o) => farm(s, o) },
  drill:    { kinds: ['mash'], need: () => ['dt_drill_bg', 'dt_soldiers'], run: (k, s, o) => drill(s, o) },
  drive:    { kinds: ['react'], need: () => ['hn_forest', 'hn_bush', 'hn_deer'], run: (k, s, o) => drive(s, o) },
  tuho:     { kinds: ['bar'], need: () => ['ss_bg', 'ar_arrow', TUHO_POT()].concat(have(['tuho_hand']) ? ['tuho_hand'] : []), run: (k, s, o) => tuho(s, o) },
  flood:    { kinds: ['bar'], need: () => ['dt_flood_bg', 'dt_sandbag'], run: (k, s, o) => flood(s, o) }
};
// 대회(설계5 contest1207)·공연(설계1 kpop1207) 은 파일을 고치지 않고 라벨 글로 알아본다
const LABEL_KEYS = { ct_lab_fist: 'fist', ct_lab_farm: 'farm', ct_lab_drill: 'drill', ct_lab_hunt: 'drive', ct_lab_flood: 'flood', ct_lab_dance: 'kpop' };
function keyOf(o) {
  if (o.scene) return o.scene;
  const lab = o.label; if (!lab || !MG()) return null;
  for (const k in LABEL_KEYS) { const v = MG().L(k); if (v !== k && lab === v) return LABEL_KEYS[k]; }
  try { if (window.KPOP1207 && typeof window.KPOP1207.L === 'function' && lab === window.KPOP1207.L('title')) return 'kpop'; } catch (e) {}
  return null;
}
async function take(kind, s, o) {
  const key = keyOf(o); if (!key) return null;
  if (key === 'kpop') {                                                     // 공연 리듬 → 설계2b mgrhythm1208.js
    const R = window.MGRhythm1208; if (!R || typeof R.ready !== 'function') return null;
    if (!(await R.ready('kpop'))) return null;
    const grade = kind === 'seq' ? clamp(((o.steps || []).length || 4) - 4, 0, 3) : clamp(Math.round(((o.speed || 1) - 1) / 0.06), 0, 3);
    return () => R.play(s, { kind: 'kpop', grade, seconds: o.seconds, label: o.label });
  }
  if (key.indexOf('pd_') === 0) {
    const bid = key.slice(3);
    if (MODERN.indexOf(bid) >= 0) {                                         // 현대 생산 건물 → 설계2b mgmodern1208.js
      const Mo = window.MGModern1208; if (!Mo || typeof Mo.ready !== 'function') return null;
      if (!(await Mo.ready(bid))) return null;
      return () => Mo.play(s, Object.assign({}, o, { kind, bid }));
    }
    const fam = PD_FAMILY[bid]; if (!fam || !PD_NEED[fam]) return null;
    if (!(await readyIn(s, PD_NEED[fam](bid)))) return null;
    return () => prod(kind, s, o, bid) || undefined;
  }
  const sc = SCENES[key]; if (!sc || sc.kinds.indexOf(kind) < 0) return null;
  if (!(await readyIn(s, sc.need(o, kind)))) return null;
  return () => sc.run(kind, s, o);
}

/* ================= 그림 무대 얹기 (유학 배틀·실학 시험·주막 손님) — 계산은 그대로, 위에 장면만 ================= */
const FACE_IMG = { peddler: 'img/p_merchant.webp', gisaeng: 'img/p_gisaeng.webp', monk: 'img/p_monk.webp', clerk: 'tv_clerk', swordsman: 'tv_swordsman', gambler: 'tv_gambler' };
const FOE_FRAME = { rival: 0, tutor: 1, expert: 1, gambler2: 0, examiner: 2, champion: 2, mexam: 2 };
const DECO = {
  battle: { need: () => ['yb_bg', 'yb_me', 'yb_foe'] },
  quiz:   { need: () => ['sh_bg', 'sh_examiner'] },
  tavern: { need: o => ['img/in_tavern.webp'].concat((o.faces || []).map(f => FACE_IMG[f]).filter(Boolean)) }
};
function deco(kind, s, o) {
  const key = kind === 'choice' ? o.scene : kind, D = DECO[key]; if (!D || !s || !s.box || !s.body) return;
  const need = D.need(o); if (!have(need)) return;
  const tok = { evt() {}, end() { tok.dead = true; } }; s.scene = tok;
  let last = null, hitT = 9, hurtT = 9, okT = 9, t = 0, hover = -1;
  ready(need).then(ok => {
    if (!ok || tok.dead || s.scene !== tok || s.aborted()) return;
    const st = stage(s.box, s.body, DECO_H), ctx = st.ctx;
    tok.end = () => { tok.dead = true; st.remove(); if (s.scene === tok) s.scene = null; };
    tok.evt = (type, d) => { if (type === 'draw') { last = d; if (d.hit) hitT = 0; if (d.hurt) hurtT = 0; } else if (type === 'answer') { if (d.ok) okT = 0; else hurtT = 0; } };
    if (key === 'tavern') {
      input(st, { hover: true, down() { const i = faceAt(st.px); const b = s.body.querySelectorAll('.mg1207-choice')[i]; if (i >= 0 && b) b.click(); } });
      st.wrap.style.cursor = 'pointer';
    }
    const n = (o.faces || []).length, fx = i => (W / (n + 1)) * (i + 1);
    function faceAt(x) { for (let i = 0; i < n; i++) if (Math.abs(x - fx(i)) < W / (n + 1) / 2) return i; return -1; }
    loop(st, dt => {
      t += dt; hitT += dt; hurtT += dt; okT += dt;
      if (key === 'battle') {
        cover(ctx, IM.yb_bg, DECO_H);
        const meX = 300 + quake(Math.max(0, 0.4 - hurtT) * 2.5, 10), foeX = 980 + quake(Math.max(0, 0.4 - hitT) * 2.5, 10);
        spr(ctx, IM.yb_me, meX, DECO_H - 20, 330, { ay: 1 });
        const f = last ? (last.n === 3 ? last.fi : (FOE_FRAME[last.foe && last.foe.opp] != null ? FOE_FRAME[last.foe.opp] : Math.min(2, last.fi))) : 0;
        spr(ctx, IM.yb_foe, foeX, DECO_H - 20, 330, { n: 3, i: f, ay: 1, a: last && last.foe && last.foe.hp <= 0 ? 0.55 : 1 });
        if (hitT < 0.3) { ctx.fillStyle = `rgba(198,40,40,${0.3 - hitT})`; ctx.fillRect(W / 2, 0, W / 2, DECO_H); }
        if (hurtT < 0.3) { ctx.fillStyle = `rgba(198,40,40,${0.3 - hurtT})`; ctx.fillRect(0, 0, W / 2, DECO_H); }
        if (last) {
          gauge(ctx, 170, 40, 260, 20, clamp01(last.me.hp / last.me.max), { color: '#66bb6a' });
          gauge(ctx, 850, 40, 260, 20, clamp01(last.foe.hp / last.foe.max), { color: '#e57373' });
          txt(st, last.me.name || L('me'), 300, 90, { size: 26 }); txt(st, last.foe.name || '', 980, 90, { size: 26 });
        }
      } else if (key === 'quiz') {
        cover(ctx, IM.sh_bg, DECO_H);
        spr(ctx, IM.sh_examiner, 640, DECO_H - 10, 380, { n: 2, i: okT < 1 ? 1 : 0, ay: 1, rot: hurtT < 0.5 ? Math.sin(hurtT * 30) * 0.03 : 0 });
      } else if (key === 'tavern') {
        cover(ctx, IM['img/in_tavern.webp'], DECO_H, 0.15);
        hover = faceAt(st.px);
        (o.faces || []).forEach((f, i) => { const im = IM[FACE_IMG[f]]; if (!im) return; const h = DECO_H * 0.82, w = h * im.width / im.height; spr(ctx, im, fx(i), DECO_H - 6 - (hover === i ? 8 : 0), w, { ay: 1, h }); txt(st, String(i + 1), fx(i), 40, { size: 36, color: hover === i ? '#ffe082' : '#fff' }); });
      }
    });
    st.onErr = () => tok.end();
  });
}

/* ================= 추격 (chase1207 이 부른다): 고을 지도 위 숨을 곳 · 골목 달리기 ================= */
const CH_SPOTS = ['sp_alley', 'sp_house', 'sp_market', 'sp_tavern', 'sp_well', 'sp_haystack', 'sp_smithy', 'sp_shrine'];
const CH_NEED = { map: ['ch_map'].concat(CH_SPOTS.map(k => 'ch_' + k)), run: ['ch_run_bg', 'ch_me', 'ch_fug'] };
function chaseReady(which) { return ready(CH_NEED[which] || []); }
// 지도: o = { spots(키 배열), last, cols, label(i), onPick(i) } — 그림이 다 불러와졌을 때만 무대를 만들고, 아니면 null(옛 단추)
function chaseMap(parent, o) {
  if (!CH_NEED.map.every(n => IM[n]) || !o.spots.every(k => IM['ch_' + k])) return null;
  const st = stage(parent, null, H), ctx = st.ctx, cols = o.cols || 4, rows = Math.ceil(o.spots.length / cols);
  const pos = i => ({ x: W * (0.5 + i % cols) / cols, y: H * (0.5 + Math.floor(i / cols)) / rows });
  const at = (x, y) => { for (let i = 0; i < o.spots.length; i++) { const p = pos(i); if (Math.abs(x - p.x) < W / cols / 2 && Math.abs(y - p.y) < H / rows / 2) return i; } return -1; };
  st.wrap.style.cursor = 'pointer'; st.px = -1; st.py = -1;
  input(st, { hover: true, down() { const i = at(st.px, st.py); if (i >= 0) o.onPick(i); } });
  loop(st, () => {
    cover(ctx, IM.ch_map, H); const hv = at(st.px, st.py);
    o.spots.forEach((k, i) => { const p = pos(i); spr(ctx, IM['ch_' + k], p.x, p.y - 20, hv === i ? 210 : 185, { a: i === o.last ? 0.45 : 1 }); txt(st, o.label(i), p.x, p.y + 100, { size: 30, color: hv === i ? '#ffe082' : '#fff7e0' }); if (i === o.last) txt(st, '✕', p.x, p.y - 20, { size: 100, color: '#ef5350' }); });
  });
  return st;
}
// 달리기: 옛 동그라미 줄 대신 골목을 달리는 나와 도망자. 돌려주는 set(gap) 으로 거리만 넘긴다(계산은 chase1207 그대로)
function chaseRun(parent, before) {
  if (!CH_NEED.run.every(n => IM[n])) return null;
  const st = stage(parent, before, 420), ctx = st.ctx; let gap = 60, t = 0;
  loop(st, dt => {
    t += dt; tile(ctx, IM.ch_run_bg, t * 360, 420);
    spr(ctx, IM.ch_fug, 170 + gap * 9.6, 410, 190, { n: 2, i: Math.floor(t * 8) % 2, ay: 1 });
    spr(ctx, IM.ch_me, 150, 410, 190, { n: 2, i: Math.floor(t * 10) % 2, ay: 1 });
  });
  return { set(g) { gap = g; }, st };
}

/* ---------- 설치 ---------- */
if (MG()) MG().addDict(TXT); else window.addEventListener('load', () => { if (MG()) MG().addDict(TXT); });
window.MGScene1208 = { take, deco, ready, have, ART, TUNE, ARCH, MUSKET, BEAST, SCENES, PD_FAMILY, PD_NEED, DECO, keyOf, chaseReady, chaseMap, chaseRun, version: '1208b' };
})();

/* ==== mghelp1208 (설계7 12/08 사용자 지시 「미니게임엔 글씨를 줄이고 더빙, 청각장애인용으로 구석에 설명 단추」) ====
   - 설명 문장(.mg-ins)은 평소 숨김. 창 머리줄 오른쪽(건너뛰기 왼쪽)의 작은 「설명」 단추 → 설명 글이 무대 위에 겹쳐 뜨고, 다시 누르면 닫힘.
   - 설정 「설명 글 항상 보기 (청각 보조)」 한 줄(시작 화면 설정 맨 아래 · 게임 안 설정 볼륨 아래) → 켜면 설명 글이 늘 제자리에 보임. 값 localStorage mgHelpAlways1208.
   - 시작 안내 음성: 한 창에 한 번 snd/mgvo1208/<lang>/vo_<키>.mp3 — MGVO1208[lang] 목록(mgart1208.js, scan_art.js 가 만듦)에 있을 때만, AUD 끔·목소리 볼륨을 따름. 대사 원본 감시_인계/미니게임_안내대사_1208.md */
(function () {
  'use strict';
  if (window.__mghelp1208) return; window.__mghelp1208 = 1;
  const LANGS = (window.TJ_LANG_ORDER1210||['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar']);
  const T = {
    btn: '설명|Help|説明|说明|說明|Ayuda|Ajuda|Hilfe|Aide|Справка|Hướng dẫn|Petunjuk|Yardım|Pomoc|Aiuto|Довідка|คำอธิบาย|شرح|निर्देश|Help|Help|Help|Help|Help|Help|Help',
    always: '설명 글 항상 보기 (청각 보조)|Always show instructions (hearing assist)|説明文を常に表示（聴覚サポート）|始终显示说明文字（听觉辅助）|始終顯示說明文字（聽覺輔助）|Mostrar siempre las instrucciones (ayuda auditiva)|Mostrar sempre as instruções (apoio auditivo)|Anleitung immer anzeigen (Hörhilfe)|Toujours afficher les instructions (aide auditive)|Всегда показывать подсказки (для слабослышащих)|Luôn hiện hướng dẫn (hỗ trợ thính giác)|Selalu tampilkan petunjuk (bantuan pendengaran)|Açıklamaları her zaman göster (işitme desteği)|Zawsze pokazuj instrukcje (wsparcie słuchu)|Mostra sempre le istruzioni (supporto uditivo)|Завжди показувати підказки (для людей із вадами слуху)|แสดงคำอธิบายเสมอ (ช่วยการได้ยิน)|إظهار الشرح دائمًا (مساعدة سمعية)|निर्देश हमेशा दिखाएँ (श्रवण सहायता)|Always show instructions (hearing assist)|Always show instructions (hearing assist)|Always show instructions (hearing assist)|Always show instructions (hearing assist)|Always show instructions (hearing assist)|Always show instructions (hearing assist)|Always show instructions (hearing assist)'
  };
  const lg = () => { try { const l = window.LANG || ((location.pathname.match(/index_([A-Za-z-]+)\.html/) || [])[1]) || 'ko'; return LANGS.indexOf(l) >= 0 ? l : 'ko'; } catch (e) { return 'ko'; } };
  const tx = k => { const a = T[k].split('|'); return a[LANGS.indexOf(lg())] || a[1] || a[0]; };
  const KEY = 'mgHelpAlways1208';
  const always = () => { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } };
  const setAlways = v => { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) {} try { document.body.classList.toggle('mg-help-always', !!v); } catch (e) {} };
  const st = document.createElement('style');
  st.textContent = '.mg1207 .mg-ins{display:none}body.mg-help-always .mg1207 .mg-ins{display:block}'
    + '.mg-help-btn{margin-left:auto;padding:4px 9px;font-size:12px;font-family:inherit;background:#efe3c8;color:#2b1d10;border:1px solid #7a2a1a;border-radius:6px;cursor:pointer;white-space:nowrap;line-height:1.2}'
    + '.mg-help-btn.on{background:#7a2a1a;color:#fff6dc}'
    + '.mg-help-pan{position:absolute;left:14px;right:14px;z-index:30;background:rgba(251,244,226,.97);color:#2b1d10;border:2px solid #7a2a1a;border-radius:8px;padding:10px 14px;font-size:15px;line-height:1.5;box-shadow:0 6px 18px rgba(0,0,0,.35)}'
    + '.mg-help-pan p{margin:3px 0}.mg-help-row input{width:18px;height:18px;vertical-align:middle}';
  document.head.appendChild(st);
  const texts = box => [...box.querySelectorAll('.mg-ins')].map(e => e.textContent.trim()).filter(Boolean);
  function panel(box, btn, open) {
    let p = box.querySelector(':scope > .mg-help-pan');
    if (!open) { if (p) p.remove(); btn.classList.remove('on'); btn.setAttribute('aria-expanded', 'false'); return; }
    if (!p) { p = document.createElement('div'); p.className = 'mg-help-pan'; p.setAttribute('role', 'note'); if (lg() === 'ar') p.dir = 'rtl'; box.appendChild(p); }
    const head = box.firstElementChild; p.style.top = ((head ? head.offsetTop + head.offsetHeight : 40) + 4) + 'px';
    const t = texts(box); const sig = t.join('\n'); if (p.__sig !== sig) { p.__sig = sig; p.innerHTML = ''; t.forEach(x => { const q = document.createElement('p'); q.textContent = x; p.appendChild(q); }); }
    btn.classList.add('on'); btn.setAttribute('aria-expanded', 'true');
  }
  function decoBox(ov) {
    const box = ov.firstElementChild, head = box && box.firstElementChild; if (!head) return;
    let btn = head.querySelector('.mg-help-btn');
    if (!btn) {
      btn = document.createElement('button'); btn.type = 'button'; btn.className = 'mg-help-btn'; btn.textContent = tx('btn'); btn.title = tx('always');
      btn.addEventListener('click', ev => { ev.stopPropagation(); box.__helpOpen = !box.__helpOpen; panel(box, btn, box.__helpOpen); });
      btn.addEventListener('keydown', ev => ev.stopPropagation());
      const skip = head.querySelector('.mg1207-skip'); if (skip && skip.parentNode === head) head.insertBefore(btn, skip); else head.appendChild(btn);
    }
    const has = texts(box).length > 0; btn.style.display = has ? '' : 'none';
    if (box.__helpOpen) { if (has) panel(box, btn, true); else { box.__helpOpen = false; panel(box, btn, false); } }
  }
  // 설정 한 줄
  const ONOFF = { on: '켜기|On|オン|开|開|Sí|Ligado|An|Activé|Вкл|Bật|Nyala|Açık|Wł.|On|Увімк|เปิด|تشغيل|चालू|On|On|On|On|On|On|On', off: '끄기|Off|オフ|关|關|No|Desligado|Aus|Désactivé|Выкл|Tắt|Mati|Kapalı|Wył.|Off|Вимк|ปิด|إيقاف|बंद|Off|Off|Off|Off|Off|Off|Off' };   // 시작 화면 설정 「소리」 줄과 같은 글
  const oo = v => { const a = ONOFF[v ? 'on' : 'off'].split('|'); return a[LANGS.indexOf(lg())] || a[1]; };
  function settingsRows() {
    // 시작 화면 설정(탭 화면·소리·언어·조작): 「소리」 탭 맨 아래 한 줄
    const tb = document.getElementById('m26-tb');
    if (tb && document.getElementById('m26-snd') && !tb.querySelector('.mg-help-row')) {
      const r = document.createElement('div'); r.className = 'm26-row mg-help-row';
      const sp = document.createElement('span'); sp.textContent = tx('always');
      const b = document.createElement('button'); b.type = 'button'; b.className = 'm26-tg';
      const upd = () => { b.textContent = oo(always()); b.setAttribute('aria-pressed', always() ? 'true' : 'false'); }; upd();
      b.onclick = () => { setAlways(!always()); upd(); };
      r.appendChild(sp); r.appendChild(b); tb.appendChild(r);
    }
    const ts = document.getElementById('t26-set');
    if (ts && !ts.querySelector('.mg-help-row')) {
      const r = document.createElement('div'); r.className = 'rw mg-help-row';
      r.innerHTML = '<span></span><button class="b" type="button"></button>'; r.firstChild.textContent = tx('always');
      const b = r.lastChild, upd = () => { b.textContent = always() ? '✔' : '—'; b.setAttribute('aria-pressed', always() ? 'true' : 'false'); }; upd();
      b.onclick = () => { setAlways(!always()); upd(); };
      const ft = ts.querySelector('.ft'); ts.insertBefore(r, ft || null);
    }
    document.querySelectorAll('.vol-box').forEach(vb => {
      if (vb.parentNode && vb.parentNode.querySelector(':scope > .mg-help-row')) return;
      const r = document.createElement('label'); r.className = 'vol-row mg-help-row'; r.style.cssText = 'display:flex;align-items:center;gap:8px;margin-top:6px;cursor:pointer';
      const sp = document.createElement('span'); sp.textContent = tx('always');
      const c = document.createElement('input'); c.type = 'checkbox'; c.checked = always(); c.onchange = () => setAlways(c.checked);
      r.appendChild(c); r.appendChild(sp); vb.parentNode.insertBefore(r, vb.nextSibling);
    });
  }
  // 시작 안내 음성(한 창에 한 번)
  const voiced = new WeakSet();
  function say(s, key) {
    if (!s || !key || voiced.has(s)) return; voiced.add(s);
    const l = lg(), list = (window.MGVO1208 || {})[l]; if (!list || list.indexOf('vo_' + key) < 0) return;
    try { if (typeof AUD === 'undefined' || !AUD || !AUD.on || typeof AUD.play !== 'function') return; const v = (typeof SND !== 'undefined' && SND.vol && SND.vol.vo != null) ? SND.vol.vo : 1; AUD.play('snd/mgvo1208/' + l + '/vo_' + key + '.mp3', v); } catch (e) {}
  }
  const S = window.MGScene1208;
  function vkey(kind, o) {
    let k = null; try { k = S && S.keyOf ? S.keyOf(o || {}) : null; } catch (e) {}
    if (k === 'hunt' && kind === 'react') k = 'hunt_boar';
    if (k && k.indexOf('pd_') === 0) { const fam = ((S && S.PD_FAMILY) || {})[k.slice(3)]; k = fam === 'forge' ? 'pd_forge' : fam === 'pharm' ? 'pd_pharm' : null; }
    return k || (['bar', 'mash', 'react', 'seq'].indexOf(kind) >= 0 ? kind : null);
  }
  if (S && typeof S.take === 'function' && !S.take.__mgvo) { const t0 = S.take; S.take = function (kind, s, o) { say(s, vkey(kind, o)); return t0.apply(this, arguments); }; S.take.__mgvo = 1; }
  if (S && typeof S.deco === 'function' && !S.deco.__mgvo) { const d0 = S.deco; S.deco = function (kind, s, o) { if (kind === 'battle') say(s, 'battle'); return d0.apply(this, arguments); }; S.deco.__mgvo = 1; }
  function wrapRhythm() { const R = window.MGRhythm1208; if (!R || typeof R.play !== 'function' || R.play.__mgvo) return; const p0 = R.play; R.play = function (s, o) { say(s, (o && o.kind) || 'kpop'); return p0.apply(this, arguments); }; R.play.__mgvo = 1; }
  function tick() { try { document.querySelectorAll('.mg1207').forEach(decoBox); settingsRows(); wrapRhythm(); } catch (e) {} }
  const init = () => { setAlways(always()); tick(); setInterval(tick, 400); };
  if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);
  window.MGHelp1208 = { always, setAlways, say, vkey };
})();
/* ==== mghelp1208 끝 ==== */
