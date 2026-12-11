/* ==== kpop1207.js (12/07, 설계1; 감시 결정 26번): K-POP 공연 + 미래 춤 유머 이벤트 ====
   ① K-POP 테크(문화 `cul_7_3` 「K-POP|한류」)를 익힌 뒤, 고을 장터 건물에 「공연」 행동이 생긴다. 리듬 미니게임(Minigame1207.sequence: 안무 순서 맞히기) 점수로
      민심·명성·한류(G.p.hallyu1207)가 오른다. 하루 소비(day:1)·하루 1회 보상 상한 상수. 건너뛰기(null)면 능력치로 자동 점수.
   ② 시간여행자 「미래 춤 가르치기」 유머 이벤트: 공연 때 일정 확률로 구경꾼 반응 대사(「저게 무슨 굿이오?」 류)가 뜬다. 18개 언어.
   ③ 천하제일 춤 대회는 설계5 의 대회 틀이 부르도록 window.KPOP1207.contest(c) 를 열어 둔다(점수 0~1 을 Promise 로).
   체험판 제외(window.DEMO.years<=2). 웹 2D 는 아이콘(이모지)로 먼저 — 그림이 필요하면 그림요청_1207.md 표.
   game.js(또는 game_xx.js 묶음)·memo1123.js·minigame1207.js 뒤에 불러야 한다. 모든 숫자는 상수. */
(function () {
  'use strict';
  const isDemo = () => !!(window.DEMO && window.DEMO.years <= 2);
  if (isDemo()) return;
  const MG = () => window.Minigame1207;
  // ---------- 상수 ----------
  const TECH_ID = 'cul_7_3';               // 문화 · K-POP|한류 (techs.js: cul_8_0 한류·문화침투가 이 다음)
  const SEQ_SECONDS = 20, STEPS_MIN = 4, STEPS_MAX = 7;   // 안무 순서 길이(숙련도로 늘어남)·제한 시간
  const COOLDOWN_DAYS = 1;                 // 같은 고을 공연은 하루에 한 번만 보상
  const REWARD_MIND = 6, REWARD_FAME = 2, REWARD_HALLYU = 3, REWARD_TIP = 40;   // 만점 보상(민심·명성·한류·행하 냥)
  const FAIL_SCORE = 0.25, AUTO_BASE = 0.35, AUTO_RAND = 0.35;                // 이보다 낮으면 실패, 건너뛰기 자동 점수
  const HUMOR_CHANCE = 0.4;                // 공연 때 구경꾼 반응 대사가 뜰 확률
  const STAMINA_COST = 12;
  // 안무 동작: 이모지(고정) + 언어별 이름 7개. 순서: 왼발·오른발·손 위로·무릎 굽히기·한 바퀴·손가락 포인트·웨이브
  const STEP_EMOJI = ['⬅️', '➡️', '⬆️', '⬇️', '🔄', '👆', '🤸'];
  const STEP_TXT = {
    ko: ['왼쪽 스텝', '오른쪽 스텝', '손 위로', '무릎 굽히기', '한 바퀴', '손가락 포인트', '웨이브'],
    en: ['Step left', 'Step right', 'Hands up', 'Bend knees', 'Spin', 'Finger point', 'Wave'],
    ja: ['左ステップ', '右ステップ', '手を上へ', '膝を曲げる', 'ひと回り', '指さしポイント', 'ウェーブ'],
    'zh-CN': ['左步', '右步', '双手上举', '屈膝', '转一圈', '手指指点', '波浪'],
    'zh-TW': ['左步', '右步', '雙手上舉', '屈膝', '轉一圈', '手指指點', '波浪'],
    es: ['Paso izq.', 'Paso der.', 'Manos arriba', 'Flexionar rodillas', 'Giro', 'Señalar con el dedo', 'Ola'],
    pt: ['Passo esq.', 'Passo dir.', 'Mãos para cima', 'Dobrar joelhos', 'Giro', 'Apontar o dedo', 'Onda'],
    de: ['Schritt links', 'Schritt rechts', 'Hände hoch', 'Knie beugen', 'Drehung', 'Fingerzeig', 'Welle'],
    fr: ['Pas à gauche', 'Pas à droite', 'Mains en l’air', 'Plier les genoux', 'Tour complet', 'Doigt pointé', 'Vague'],
    ru: ['Шаг влево', 'Шаг вправо', 'Руки вверх', 'Согнуть колени', 'Оборот', 'Указать пальцем', 'Волна'],
    vi: ['Bước trái', 'Bước phải', 'Giơ tay lên', 'Gập gối', 'Xoay một vòng', 'Chỉ ngón tay', 'Làn sóng'],
    id: ['Langkah kiri', 'Langkah kanan', 'Tangan ke atas', 'Tekuk lutut', 'Putar', 'Tunjuk jari', 'Gelombang'],
    tr: ['Sola adım', 'Sağa adım', 'Eller yukarı', 'Dizleri bük', 'Tam dönüş', 'Parmakla işaret', 'Dalga'],
    pl: ['Krok w lewo', 'Krok w prawo', 'Ręce w górę', 'Ugnij kolana', 'Obrót', 'Wskaż palcem', 'Fala'],
    it: ['Passo a sinistra', 'Passo a destra', 'Mani in alto', 'Piega le ginocchia', 'Giro', 'Indica col dito', 'Onda'],
    uk: ['Крок ліворуч', 'Крок праворуч', 'Руки вгору', 'Зігнути коліна', 'Оберт', 'Вказати пальцем', 'Хвиля'],
    th: ['ก้าวซ้าย', 'ก้าวขวา', 'ยกมือขึ้น', 'งอเข่า', 'หมุนหนึ่งรอบ', 'ชี้นิ้ว', 'เวฟ'],
    ar: ['خطوة لليسار', 'خطوة لليمين', 'ارفع يديك', 'اثنِ ركبتيك', 'دورة كاملة', 'أشِر بإصبعك', 'موجة']
  };
  const STEP_COUNT = STEP_EMOJI.length;
  const LANGS = (window.TJ_LANG_ORDER1210||['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar']);
  // 글 — 순서: ko|en|ja|zh-CN|zh-TW|es|pt|de|fr|ru|vi|id|tr|pl|it|uk|th|ar
  const D = {
    btn: '공연|Perform|公演|演出|演出|Actuar|Apresentar|Auftritt|Spectacle|Выступление|Biểu diễn|Pentas|Gösteri|Występ|Esibizione|Виступ|แสดง|عرض|प्रस्तुति दें|Perform|Perform|Perform|Perform|Perform|Perform|Perform',
    title: '미래 춤 공연|Dance from the future|未来のダンス公演|未来舞蹈表演|未來舞蹈表演|Baile del futuro|Dança do futuro|Tanz aus der Zukunft|Danse du futur|Танец из будущего|Điệu nhảy từ tương lai|Tarian dari masa depan|Gelecekten dans|Taniec z przyszłości|Ballo dal futuro|Танець із майбутнього|การเต้นจากอนาคต|رقصة من المستقبل|भविष्य का नृत्य|Dance from the future|Dance from the future|Dance from the future|Dance from the future|Dance from the future|Dance from the future|Dance from the future',
    ins: '안무 순서대로 동작을 눌러라 — 틀리면 감점|Tap the moves in choreography order — mistakes cost points|振り付けの順に動きを押せ。間違えると減点|按编舞顺序点动作，错了扣分|按編舞順序點動作，錯了扣分|Pulsa los pasos en el orden de la coreografía; los fallos restan|Toque os passos na ordem da coreografia; erros custam pontos|Tippe die Schritte in Choreografie-Reihenfolge — Fehler kosten Punkte|Appuyez sur les pas dans l\'ordre de la chorégraphie — les erreurs coûtent|Нажимайте движения по порядку хореографии — ошибки снижают счёт|Bấm các động tác theo thứ tự vũ đạo — sai sẽ bị trừ điểm|Tekan gerakan sesuai urutan koreografi — salah dikurangi poin|Hareketlere koreografi sırasıyla bas — hata puan kırar|Naciskaj ruchy w kolejności choreografii — błędy kosztują punkty|Tocca i passi nell\'ordine della coreografia — gli errori tolgono punti|Натискайте рухи за порядком хореографії — помилки знімають бали|กดท่าตามลำดับท่าเต้น — ผิดจะถูกหักคะแนน|اضغط الحركات بترتيب الرقصة — الأخطاء تخصم نقاطًا|नृत्य के क्रम में मुद्राएँ दबाएँ — ग़लती पर अंक कटेंगे|Tap the moves in choreography order — mistakes cost points|Tap the moves in choreography order — mistakes cost points|Tap the moves in choreography order — mistakes cost points|Tap the moves in choreography order — mistakes cost points|Tap the moves in choreography order — mistakes cost points|Tap the moves in choreography order — mistakes cost points|Tap the moves in choreography order — mistakes cost points',
    hall: '한류 {n}|Hallyu {n}|韓流 {n}|韩流 {n}|韓流 {n}|Hallyu {n}|Hallyu {n}|Hallyu {n}|Hallyu {n}|Халлю {n}|Hallyu {n}|Hallyu {n}|Hallyu {n}|Hallyu {n}|Hallyu {n}|Халлю {n}|ฮันรยู {n}|هاليو {n}|हल्ल्यू {n}|Hallyu {n}|Hallyu {n}|Hallyu {n}|Hallyu {n}|Hallyu {n}|Hallyu {n}|Hallyu {n}',
    ok: '공연 성공! 민심 +{m} · 명성 +{f} · 한류 +{h} · 행하 {t}냥|Great show! Morale +{m} · Fame +{f} · Hallyu +{h} · tips {t} nyang|大成功！民心+{m}・名声+{f}・韓流+{h}・祝儀{t}両|演出成功！民心+{m}・名声+{f}・韩流+{h}・赏钱{t}两|演出成功！民心+{m}・名聲+{f}・韓流+{h}・賞錢{t}兩|¡Gran espectáculo! Ánimo +{m} · Fama +{f} · Hallyu +{h} · propinas {t}|Grande show! Moral +{m} · Fama +{f} · Hallyu +{h} · gorjetas {t}|Tolle Show! Stimmung +{m} · Ruhm +{f} · Hallyu +{h} · Trinkgeld {t}|Super spectacle ! Moral +{m} · Gloire +{f} · Hallyu +{h} · pourboires {t}|Отличное шоу! Дух +{m} · Слава +{f} · Халлю +{h} · чаевые {t}|Diễn tuyệt! Dân tâm +{m} · Danh +{f} · Hallyu +{h} · tiền thưởng {t}|Pentas sukses! Moral +{m} · Nama +{f} · Hallyu +{h} · tip {t}|Harika gösteri! Moral +{m} · Şöhret +{f} · Hallyu +{h} · bahşiş {t}|Świetny występ! Morale +{m} · Sława +{f} · Hallyu +{h} · napiwki {t}|Che spettacolo! Morale +{m} · Fama +{f} · Hallyu +{h} · mance {t}|Чудовий виступ! Дух +{m} · Слава +{f} · Халлю +{h} · чайові {t}|การแสดงยอดเยี่ยม! ขวัญ +{m} · ชื่อเสียง +{f} · ฮันรยู +{h} · เงินรางวัล {t}|عرض رائع! المعنويات +{m} · الشهرة +{f} · هاليو +{h} · بقشيش {t}|प्रस्तुति सफल! जनभावना +{m} · प्रतिष्ठा +{f} · हल्ल्यू +{h} · बख़्शीश {t} न्यांग|Great show! Morale +{m} · Fame +{f} · Hallyu +{h} · tips {t} nyang|Great show! Morale +{m} · Fame +{f} · Hallyu +{h} · tips {t} nyang|Great show! Morale +{m} · Fame +{f} · Hallyu +{h} · tips {t} nyang|Great show! Morale +{m} · Fame +{f} · Hallyu +{h} · tips {t} nyang|Great show! Morale +{m} · Fame +{f} · Hallyu +{h} · tips {t} nyang|Great show! Morale +{m} · Fame +{f} · Hallyu +{h} · tips {t} nyang|Great show! Morale +{m} · Fame +{f} · Hallyu +{h} · tips {t} nyang',
    flop: '구경꾼들이 고개를 갸웃거리며 흩어졌다.|The crowd tilted their heads and wandered off.|見物人は首をかしげて散っていった。|围观的人歪着头散开了。|圍觀的人歪著頭散開了。|El público ladeó la cabeza y se dispersó.|A plateia inclinou a cabeça e se dispersou.|Die Zuschauer neigten die Köpfe und gingen.|La foule a penché la tête et s\'est dispersée.|Зрители наклонили головы и разошлись.|Người xem nghiêng đầu rồi tản đi.|Penonton memiringkan kepala lalu bubar.|İzleyiciler kafalarını yana yatırıp dağıldı.|Widzowie przechylili głowy i rozeszli się.|Gli spettatori inclinarono la testa e si dispersero.|Глядачі нахилили голови й розійшлись.|ผู้ชมเอียงคอแล้วแยกย้ายกันไป|مال الجمهور رؤوسهم وتفرقوا.|दर्शक हैरानी से सिर हिलाते हुए तितर-बितर हो गए।|The crowd tilted their heads and wandered off.|The crowd tilted their heads and wandered off.|The crowd tilted their heads and wandered off.|The crowd tilted their heads and wandered off.|The crowd tilted their heads and wandered off.|The crowd tilted their heads and wandered off.|The crowd tilted their heads and wandered off.',
    again: '오늘은 이 고을에서 이미 공연했다.|You already performed in this town today.|今日はこの町でもう公演した。|今天已在本镇演出过。|今天已在本鎮演出過。|Hoy ya actuaste en este pueblo.|Hoje você já se apresentou nesta cidade.|Heute hast du hier schon aufgetreten.|Vous vous êtes déjà produit ici aujourd\'hui.|Сегодня вы здесь уже выступали.|Hôm nay bạn đã biểu diễn ở đây rồi.|Hari ini kamu sudah pentas di kota ini.|Bugün bu kasabada zaten sahne aldın.|Dziś już występowałeś w tym mieście.|Oggi ti sei già esibito qui.|Сьогодні ви тут уже виступали.|วันนี้คุณแสดงที่เมืองนี้แล้ว|لقد قدمت عرضًا في هذه البلدة اليوم.|आज इस नगर में आप पहले ही प्रस्तुति दे चुके हैं।|You already performed in this town today.|You already performed in this town today.|You already performed in this town today.|You already performed in this town today.|You already performed in this town today.|You already performed in this town today.|You already performed in this town today.',
    h1: '「저게 무슨 굿이오? 귀신이 들렸나?」|"What kind of shaman rite is that? Is he possessed?"|「あれは何の巫儀じゃ？ 憑かれておるのか？」|“那是什么跳大神？中邪了吗？”|「那是什麼跳大神？中邪了嗎？」|«¿Qué clase de rito chamánico es ese? ¿Está poseído?»|«Que ritual de xamã é esse? Está possuído?»|„Was für ein Schamanenritual ist das? Ist er besessen?“|« C\'est quel rite de chaman ? Il est possédé ? »|«Что это за шаманский обряд? Он одержим?»|“Đó là lễ cúng gì vậy? Bị ma nhập sao?”|“Ritual dukun apa itu? Apa dia kerasukan?”|“Bu nasıl bir şaman ayini? Ona cin mi girdi?”|„Co to za szamański obrzęd? Opętany czy co?”|«Che rito sciamanico è mai questo? È posseduto?»|«Що це за шаманський обряд? Він одержимий?»|“นั่นพิธีหมอผีอะไรกัน? ผีเข้าหรือเปล่า?”|«أي طقس شامانيّ هذا؟ هل هو ممسوس؟»|「यह कैसा ओझा का अनुष्ठान है? कोई भूत चढ़ गया है क्या?」|"What kind of shaman rite is that? Is he possessed?"|"What kind of shaman rite is that? Is he possessed?"|"What kind of shaman rite is that? Is he possessed?"|"What kind of shaman rite is that? Is he possessed?"|"What kind of shaman rite is that? Is he possessed?"|"What kind of shaman rite is that? Is he possessed?"|"What kind of shaman rite is that? Is he possessed?"',
    h2: '「허허, 팔다리가 제멋대로구먼. 그래도 흥이 나는 것이 묘하오.」|"Heh, limbs flailing every which way — yet oddly catchy."|「ほほう、手足がてんでばらばら。それでも不思議と興が乗るのう。」|“哈哈，手脚乱舞，却莫名上头。”|「哈哈，手腳亂舞，卻莫名上頭。」|«Je, brazos y piernas sueltos… y aun así pega.»|«Ora, braços e pernas soltos… e mesmo assim contagia.»|„Hehe, Arme und Beine wild — und doch ansteckend.“|« Hé, bras et jambes dans tous les sens… mais ça entraîne. »|«Ха, руки-ноги ходуном — а ведь заразительно.»|“Hê, chân tay múa loạn xạ mà lạ thay lại cuốn.”|“Hehe, tangan kaki ke mana-mana, tapi anehnya asyik.”|“Heh, kollar bacaklar savruluyor ama garip biçimde sarıyor.”|„Hehe, ręce i nogi na wszystkie strony, a jednak wciąga.”|«Eh, braccia e gambe ovunque… eppure contagia.»|«Хе, руки-ноги ходором — а заразливо ж.»|“เฮอะ แขนขาสะบัดไปมา แต่แปลกที่ติดหู”|«هه، أطراف تتخبط… ومع ذلك لها جاذبية غريبة.»|「हा हा, हाथ-पैर हर दिशा में चल रहे हैं। फिर भी अजीब तरह से मन झूम उठता है।」|"Heh, limbs flailing every which way — yet oddly catchy."|"Heh, limbs flailing every which way — yet oddly catchy."|"Heh, limbs flailing every which way — yet oddly catchy."|"Heh, limbs flailing every which way — yet oddly catchy."|"Heh, limbs flailing every which way — yet oddly catchy."|"Heh, limbs flailing every which way — yet oddly catchy."|"Heh, limbs flailing every which way — yet oddly catchy."',
    h3: '「어허, 임금님 앞에서도 저리 추실 수 있겠소? 나도 좀 가르쳐 주시오!」|"Could you dance like that before the King? Teach me too!"|「御前でもあのように舞えまするか？ わしにも教えてくだされ！」|“在国王面前也敢这么跳吗？也教教我！”|「在國王面前也敢這麼跳嗎？也教教我！」|«¿Bailaría así ante el rey? ¡Enséñeme también!»|«Dançaria assim diante do rei? Ensine-me também!»|„Würden Sie so vor dem König tanzen? Bringen Sie’s mir bei!“|« Oseriez-vous danser ainsi devant le roi ? Apprenez-moi ! »|«Осмелитесь так плясать перед королём? Научите и меня!»|“Dám nhảy thế trước vua không? Dạy tôi với!”|“Berani menari begitu di depan raja? Ajari aku juga!”|“Kralın önünde de böyle oynar mısınız? Bana da öğretin!”|„Czy tak zatańczyłbyś przed królem? Naucz i mnie!”|«Ballereste così davanti al re? Insegnami anche a me!»|«Чи насмілитесь так танцювати перед королем? Навчіть і мене!»|“กล้าเต้นแบบนี้ต่อหน้าพระราชาไหม? สอนข้าบ้าง!”|«هل ترقص هكذا أمام الملك؟ علّمني أيضًا!»|「अरे, क्या महाराज के सामने भी ऐसे नाच सकते हो? मुझे भी सिखाओ!」|"Could you dance like that before the King? Teach me too!"|"Could you dance like that before the King? Teach me too!"|"Could you dance like that before the King? Teach me too!"|"Could you dance like that before the King? Teach me too!"|"Could you dance like that before the King? Teach me too!"|"Could you dance like that before the King? Teach me too!"|"Could you dance like that before the King? Teach me too!"',
    g0: '대실패|Total flop|大失敗|大失败|大失敗|Fracaso total|Fracasso total|Totalflop|Fiasco total|Полный провал|Thất bại thảm hại|Gagal total|Tam fiyasko|Totalna porażka|Fiasco totale|Повний провал|ล้มเหลวยับเยิน|فشل ذريع|पूरी तरह विफल|Total flop|Total flop|Total flop|Total flop|Total flop|Total flop|Total flop',
    g1: '실패|Flop|失敗|失败|失敗|Fracaso|Fracasso|Flop|Échec|Провал|Thất bại|Gagal|Başarısız|Porażka|Flop|Провал|ล้มเหลว|فشل|विफल|Flop|Flop|Flop|Flop|Flop|Flop|Flop',
    g2: '성공|Success|成功|成功|成功|Éxito|Sucesso|Erfolg|Succès|Успех|Thành công|Sukses|Başarılı|Sukces|Successo|Успіх|สำเร็จ|نجاح|सफल|Success|Success|Success|Success|Success|Success|Success',
    g3: '대성공|Smash hit|大成功|大成功|大成功|¡Éxito rotundo!|Sucesso estrondoso|Riesenerfolg|Triomphe|Грандиозный успех|Thành công vang dội|Sukses besar|Muhteşem başarı|Wielki sukces|Trionfo|Грандіозний успіх|สำเร็จอย่างยิ่งใหญ่|نجاح باهر|ज़बरदस्त सफलता|Smash hit|Smash hit|Smash hit|Smash hit|Smash hit|Smash hit|Smash hit',
    ban: '이 공연장은 한 달 동안 공연할 수 없다. 다른 고을 공연장은 가능하다. ({d}일 남음)|This venue is closed to you for a month. Other towns\’ venues are open. ({d} days left)|この公演場は一か月、公演できない。他の町の公演場なら可能だ。(残り{d}日)|这处场地一个月内不能再演出。其他城镇的场地可以。(还剩{d}天)|這處場地一個月內不能再演出。其他城鎮的場地可以。(還剩{d}天)|No puedes actuar en este local durante un mes. Otros pueblos sí. (quedan {d} días)|Você não pode se apresentar aqui por um mês. Outras cidades, sim. (faltam {d} dias)|Hier darfst du einen Monat lang nicht auftreten. Andere Orte gehen. (noch {d} Tage)|Tu ne peux plus te produire ici pendant un mois. Les autres villes, si. ({d} jours restants)|Здесь выступать нельзя целый месяц. В других городах можно. (осталось {d} дн.)|Bạn không được biểu diễn ở đây trong một tháng. Các thị trấn khác thì được. (còn {d} ngày)|Kamu tidak boleh tampil di sini selama sebulan. Kota lain boleh. (sisa {d} hari)|Bu salonda bir ay boyunca sahne alamazsın. Diğer kasabalarda alabilirsin. ({d} gün kaldı)|Przez miesiąc nie możesz tu występować. W innych miastach możesz. (zostało {d} dni)|Non puoi esibirti qui per un mese. Nelle altre città sì. (restano {d} giorni)|Тут виступати не можна місяць. В інших містах можна. (залишилось {d} дн.)|แสดงที่นี่ไม่ได้หนึ่งเดือน เมืองอื่นแสดงได้ (เหลือ {d} วัน)|لا يمكنك الأداء هنا لمدة شهر. المدن الأخرى متاحة. (متبقي {d} يوم)|एक महीने तक इस मंच पर प्रस्तुति नहीं दे सकते। दूसरे नगरों के मंचों पर दे सकते हैं। ({d} दिन शेष)|This venue is closed to you for a month. Other towns\\’ venues are open. ({d} days left)|This venue is closed to you for a month. Other towns\\’ venues are open. ({d} days left)|This venue is closed to you for a month. Other towns\\’ venues are open. ({d} days left)|This venue is closed to you for a month. Other towns\\’ venues are open. ({d} days left)|This venue is closed to you for a month. Other towns\\’ venues are open. ({d} days left)|This venue is closed to you for a month. Other towns\\’ venues are open. ({d} days left)|This venue is closed to you for a month. Other towns\\’ venues are open. ({d} days left)',
    bonus: '보상 +{p}%|Reward +{p}%|報酬 +{p}%|奖励 +{p}%|獎勵 +{p}%|Recompensa +{p}%|Recompensa +{p}%|Belohnung +{p}%|Récompense +{p}%|Награда +{p}%|Thưởng +{p}%|Hadiah +{p}%|Ödül +{p}%|Nagroda +{p}%|Ricompensa +{p}%|Нагорода +{p}%|รางวัล +{p}%|المكافأة +{p}%|पुरस्कार +{p}%|Reward +{p}%|Reward +{p}%|Reward +{p}%|Reward +{p}%|Reward +{p}%|Reward +{p}%|Reward +{p}%',
  };
  const lang = () => { try { return (window.M23 && window.M23.LG) || (MG() && MG().lang && MG().lang()) || 'ko'; } catch (e) { return 'ko'; } };
  const idx = () => Math.max(0, LANGS.indexOf(lang()));
  const L = (k, o) => { const a = String(D[k] || k).split('|'); let s = a[idx()] || a[1] || a[0]; if (o) for (const x in o) s = s.split('{' + x + '}').join(o[x]); return s; };

  // ---------- 규칙 ----------
  const has = () => { try { return !!(G && G.p && G.p.techs && (G.p.techs.includes(TECH_ID) || G.p.techs.some(t => /K-?POP/i.test((window.TECH && window.TECH[t] && window.TECH[t].n) || ''))) ); } catch (e) { return false; } };
  const clamp01 = v => Math.max(0, Math.min(1, v));
  const stat = k => { try { return +(G.p.st[k] || 0); } catch (e) { return 0; } };
  const dayKey = () => { const p = G.p || {}; return [G.y, G.m, G.d, p.days].join('|'); };
  function steps(n) { const a = []; const tx = STEP_TXT[lang()] || STEP_TXT[LANGS[idx()]] || STEP_TXT.en; for (let i = 0; i < n; i++) { const k = Math.floor(Math.random() * STEP_COUNT); a.push(STEP_EMOJI[k] + ' ' + (tx[k] || STEP_TXT.en[k]) + ' ' + (i + 1)); } return a; }

  // ---------- 12/08 설계9: 공연 리듬 — 점수→대실패/실패/성공/대성공, 실패면 그 공연장 한 달 금지, 성공 +20%·대성공 +100% ----------
  const RHYTHM_SEC = 30, GRADE_CUT = [0.2, 0.45, 0.75], REWARD_MUL = [0, 0, 1.2, 2.0], BAN_DAYS = 30, PERF_TECH = 'cul_stage';
  const hasPerfTech = () => { try { return ((G && G.p && G.p.techs) || []).indexOf(PERF_TECH) >= 0; } catch (e) { return false; } };
  const widenFor = () => { let w = 0; try { w = ((stat('cha') + stat('spe')) / 200) * 0.3; } catch (e) { } if (hasPerfTech()) w += 0.1; return 1 + Math.max(0, Math.min(0.4, w)); };   // 매력·화술·공연술 테크 → 판정 폭 최대 +40%
  const resistFor = () => { let w = 0; try { w = ((stat('cha') + stat('spe')) / 200) * 0.6; } catch (e) { } if (hasPerfTech()) w += 0.1; return Math.max(0, Math.min(0.7, w)); };   // 매력·화술·공연술 테크 → 상대 방해가 덜 옴
  const gradeOf = sc => {   // 12/08 승패(§7): 이기면 성공(점수가 높으면 대성공), 지면 실패(점수가 아주 낮으면 대실패)
    let won = null; try { const l = window.MGRhythm1208 && window.MGRhythm1208.lastKpop; if (l) won = !!l.won; } catch (e) { }
    if (won === true) return sc >= GRADE_CUT[2] ? 3 : 2;
    if (won === false) return sc < GRADE_CUT[0] ? 0 : 1;
    return sc < GRADE_CUT[0] ? 0 : sc < GRADE_CUT[1] ? 1 : sc < GRADE_CUT[2] ? 2 : 3;
  };
  const dayNow = () => { try { return (G && G.p && G.p.days) || 0; } catch (e) { return 0; } };
  const banLeft = c => { try { const b = G.p.kpopBan1208 || {}; return Math.max(0, (b[c.id] || 0) - dayNow()); } catch (e) { return 0; } };
  /** 리듬 판(MGRhythm1208). 점수 0~1, 건너뜀·리듬 없음이면 null → 옛 안무 순서 */
  async function rhythmRound(c, label) {
    const RH = window.MGRhythm1208, m = MG(); if (!RH || typeof RH.ready !== 'function' || typeof RH.play !== 'function' || !m || !m.session) return null;
    let ok = false; try { ok = await RH.ready('kpop'); } catch (e) { } if (!ok) return null;
    const s = m.session({ title: label || L('title'), opp: 'crowd' }); if (!s) return null;
    let sc = null; const skill = clamp01((stat('cha') + stat('spe')) / 200);
    try { sc = await RH.play(s, { kind: 'kpop', grade: Math.min(3, Math.floor(skill * 4)), seconds: RHYTHM_SEC, label: label || L('title'), widen: widenFor(), resist: resistFor(), foeSeconds: RHYTHM_SEC }); } catch (e) { sc = null; }
    try { s.close(); } catch (e) { }
    return sc === null ? null : clamp01(sc);
  }
  /** 리듬 한 판. 점수 0~1 (건너뛰기·미니게임 없음이면 능력치로 자동 점수). */
  async function playRound(c, label) {
    const m = MG(); const skill = clamp01((stat('cha') + stat('spe')) / 200); const n = Math.round(STEPS_MIN + (STEPS_MAX - STEPS_MIN) * skill);
    let sc = null;
    if (m && m.session && m.sequence) {
      const s = m.session({ title: label || L('title'), opp: 'crowd' });
      if (s) { sc = await m.sequence(s, { label: L('title'), ins: L('ins'), steps: steps(n), seconds: SEQ_SECONDS }); try { s.close(); } catch (e) { } }
    }
    if (sc === null) sc = clamp01(AUTO_BASE * (0.5 + skill) + Math.random() * AUTO_RAND);   // 건너뛰기: 능력치 + 운
    return clamp01(sc);
  }
  async function perform(c) {
    if (!G || !G.p || !c) return;
    const hk = G.p.kpop1207 && G.p.kpop1207.key === dayKey() ? G.p.kpop1207 : (G.p.kpop1207 = { key: dayKey(), towns: {} });
    { const bl = banLeft(c); if (bl > 0) { if (typeof say === 'function') await say(L('ban', { d: bl })); return; } }   // 12/08 설계9: 실패한 공연장은 한 달 금지
    if (hk.towns[c.id]) { if (typeof say === 'function') await say(L('again')); return; }
    if (typeof useDay === 'function' && !(await useDay(STAMINA_COST))) return;   // 12/08 외부 검토 1-4(설계7): 지쳤으면 공연 못 함(체력 하한 검사)
    fireDance(c, 'group');   // 3D 인물들이 같이 춤(동작 파일 있을 때만)
    let sc = await rhythmRound(c), rk = -1; if (sc === null) sc = await playRound(c); else rk = gradeOf(sc);   // rk: 리듬 판 등급(-1 이면 옛 안무 순서)
    const win = sc >= FAIL_SCORE; hk.towns[c.id] = 1;
    if (Math.random() < HUMOR_CHANCE && typeof say === 'function') await say([L('h1'), L('h2'), L('h3')][Math.floor(Math.random() * 3)]);   // 미래 춤 유머: 구경꾼 반응
    if (rk >= 0) { try { const t = L('g' + rk); if (typeof say === 'function') await say(t + (REWARD_MUL[rk] > 1 ? ' — ' + L('bonus', { p: Math.round((REWARD_MUL[rk] - 1) * 100) }) : '')); } catch (e) { } }
    if (rk >= 0 && rk < 2) { try { (G.p.kpopBan1208 = G.p.kpopBan1208 || {})[c.id] = dayNow() + BAN_DAYS; } catch (e) { } }
    const mul = rk >= 0 ? REWARD_MUL[rk] : 1;
    if (rk >= 0 ? rk >= 2 : win) {
      const m = Math.round(REWARD_MIND * sc * mul), f = Math.round(REWARD_FAME * sc * mul), h = Math.max(1, Math.round(REWARD_HALLYU * sc * mul)), t = Math.round(REWARD_TIP * sc * mul);
      try { c.mind = Math.min(100, (c.mind || 0) + m); } catch (e) { } try { G.p.fame += f; } catch (e) { } try { G.p.money += t + Math.round(t * hallyuTipBonus()); } catch (e) { }   // 한류 점수가 쌓일수록 공연 사례금 소폭 증가(외부 검토 R-26)
      G.p.hallyu1207 = (G.p.hallyu1207 || 0) + h;
      const msg = L('ok', { m, f, h, t }); if (G.news) G.news.push(msg); if (typeof toast === 'function') toast(msg);
    } else if (typeof say === 'function') await say(L('flop'));
    try { if (typeof refresh === 'function') refresh(); } catch (e) { }
    try { if (typeof spend === 'function') await spend(COOLDOWN_DAYS, STAMINA_COST); } catch (e) { }
  }
  // ---------- 한류 점수 보너스 (12/08 외부 검토 R-26: 쌓기만 하고 쓰는 곳이 없었다) ----------
  const HALLYU_TIP_PER = 0.01, HALLYU_TIP_MAX = 0.5;        // 점수 1 당 공연 사례금 +1% (최대 +50%)
  const HALLYU_DAILY_DIV = 20, HALLYU_DAILY_MAX = 20;       // 한류 20 점마다 하루 1 냥(하루 최대 20 냥) — 장터 문화 수입
  const hallyuNow = () => { try { return Math.max(0, +(G && G.p && G.p.hallyu1207) || 0); } catch (e) { return 0; } };
  function hallyuTipBonus() { return Math.min(HALLYU_TIP_MAX, hallyuNow() * HALLYU_TIP_PER); }
  function hallyuHook() {
    try {
      if (typeof passDays !== 'function' || passDays.__hallyu1207) return typeof passDays === 'function';
      const _pd = passDays;
      const w = async function () {
        let d0 = 0; try { d0 = (G && G.p && G.p.days) || 0; } catch (e) { }
        const r = await _pd.apply(this, arguments);
        try { if (has && !has()) return r; const dd = Math.max(0, Math.min(400, ((G && G.p && G.p.days) || 0) - d0)); const per = Math.min(HALLYU_DAILY_MAX, Math.floor(hallyuNow() / HALLYU_DAILY_DIV)); if (dd > 0 && per > 0) { G.p.money += dd * per; window.__KP_HALLYU_PAID = (window.__KP_HALLYU_PAID || 0) + dd * per; } } catch (e) { }
        return r;
      };
      w.__hallyu1207 = 1; passDays = w; window.passDays = w; return true;
    } catch (e) { return false; }
  }
  { let n = 0; const iv = setInterval(() => { if (hallyuHook() || ++n > 120) clearInterval(iv); }, 500); }
  // ---------- 설치: 장터 건물 행동에 「공연」 ----------
  function install() {
    if (typeof bActions !== 'function' || bActions.__kpop1207) return !!(bActions && bActions.__kpop1207);
    const _ba = bActions;
    const wrapped = function (id, c) {
      const A = _ba.apply(this, arguments) || [];
      try { if (id === 'market' && has() && !A.some(a => a && a.__kpop1207)) A.push({ l: '🎤 ' + L('btn'), fn: () => perform(c), day: 1, __kpop1207: true }); } catch (e) { }
      return A;
    };
    wrapped.__kpop1207 = true; bActions = wrapped; return true;
  }
  install(); document.addEventListener('DOMContentLoaded', install);
  // ---------- 3D 춤 연결(동작 파일 있으면): 공연·잔치·춤 대회 때 3D 인물들이 춤춘다 ----------
  // 동작 파일(kimodo 생성 → FBX/GLB, 30초)은 GPU 줄 맨 뒤에 생긴다. 파일 목록을 window.DANCE_CLIPS1207 = { group:'anim/dance1207/group.glb', solo:'…', comic:'…' } 로 두면
  // 공연이 시작될 때 'kpop-dance' 이벤트를 쏘고, 3D 장면(설계4 town3d 등)이 그 이벤트를 받아 인물에게 틀면 된다. 없으면 아무 일도 안 한다(2D 만).
  const DANCE_SEC = 30, DANCE_KINDS = ['group', 'solo', 'comic'];
  // 몸(뼈대)별 춤 파일: web = models/c_*.js 공용 18뼈(11종 같은 휴식 자세), mixamo_m/mixamo_f = herof_* 리그 남/여. 기본(DANCE_CLIPS1207)은 웹 3D 몸용
  if (!window.DANCE_CLIPS1207) window.DANCE_CLIPS1207 = { group: 'anim/dance1207/web_group.glb', solo: 'anim/dance1207/web_solo.glb', comic: 'anim/dance1207/web_comic.glb' };
  if (!window.DANCE_CLIPS1207_RIGS) window.DANCE_CLIPS1207_RIGS = { web: window.DANCE_CLIPS1207, mixamo_m: { group: 'anim/dance1207/group.glb', solo: 'anim/dance1207/solo.glb', comic: 'anim/dance1207/comic.glb' }, mixamo_f: { group: 'anim/dance1207/group_f.glb', solo: 'anim/dance1207/solo_f.glb', comic: 'anim/dance1207/comic_f.glb' } };
  function fireDance(c, kind) { try { const d = danceAvail(); if (!d) return false; const k = d[kind] ? kind : DANCE_KINDS.find(x => d[x]); window.dispatchEvent(new CustomEvent('kpop-dance', { detail: { clip: d[k], kind: k, seconds: DANCE_SEC, town: c && c.id } })); return true; } catch (e) { return false; } }
  const clips = () => window.DANCE_CLIPS1207 || null;
  /** 이 종류의 3D 동작 파일이 목록에 있나 (없으면 2D 만) */
  function danceAvail(kind) { try { const c = clips(); return !!(c && typeof c === 'object' && c[kind]); } catch (e) { return false; } }
  /** 공연이 시작될 때 'kpop-dance' 이벤트를 쏜다(동작 파일 없으면 아무 일도 안 함). c = 공연 정보(없으면 null) */
  function fireDance(c, kind) {
    try {
      if (!DANCE_KINDS.includes(kind) || !danceAvail(kind)) return false;
      const town = (c && (c.town || c.id)) || (typeof G !== 'undefined' && G && G.p ? G.p.city : null);
      window.dispatchEvent(new CustomEvent('kpop-dance', { detail: { clip: clips()[kind], kind, seconds: DANCE_SEC, town } }));
      return true;
    } catch (e) { return false; }
  }
  // ---------- 천하제일 춤 대회(설계5 contest1207.js, 종류 id 'dance') 용 판 ----------
  // 부름: window.Kpop1207.round(s, 판번호) — s = Minigame1207 session(대회 쪽이 연 창), 판번호 0부터(상대 등급 0~3). 반환 = 0~1 점수 Promise (null = 건너뛰기 → 대회가 자동 판정).
  // 상대 등급이 오를수록 안무가 길고 시간이 짧다. 이겨야 할 점수는 대회 쪽이 정한다(0.30/0.42/0.54/0.66).
  const ROUND_STEPS_BASE = 4, ROUND_STEPS_PER_GRADE = 1, ROUND_SEC_BASE = 20, ROUND_SEC_PER_GRADE = 2, ROUND_MIN_SEC = 10;   // 판번호별 난이도(상수)
  async function contestRound(s, roundNo) {
    const m = MG(); if (!s || !m || !m.sequence) return null;
    const g = Math.max(0, Math.min(3, roundNo | 0));
    const n = ROUND_STEPS_BASE + ROUND_STEPS_PER_GRADE * g, sec = Math.max(ROUND_MIN_SEC, ROUND_SEC_BASE - ROUND_SEC_PER_GRADE * g);
    fireDance(null, g % 2 ? 'solo' : 'group');                                   // 동작 파일이 있으면 3D 인물도 같이 춤춤
    const sc = await m.sequence(s, { label: L('title'), ins: L('ins'), steps: steps(n), seconds: sec });
    return sc === null || sc === undefined ? null : clamp01(sc);
  }
  window.Kpop1207 = { round: contestRound };
  // ---------- 2D 종이공예 마을 춤 (12/08): 안드로이드판 마을은 항상 2D → 'kpop-dance' 때 마을 사람 그림이 박자에 맞춰 들썩·좌우로 흔들린다 ----------
  // assets.js 의 sprPerson(g, w, x, y, hh, t, still) 을 감싼다(다른 그림 코드는 안 건드림). 춤 중이 아니면 원래 함수를 그대로 부른다. 켜진 동안만 일하고 끝나면 완전히 원상 복귀.
  const D2_BEAT = { group: { hz: 2.2, hop: 0.16, sway: 0.10, sync: 1 }, solo: { hz: 1.6, hop: 0.22, sway: 0.07, sync: 0 }, comic: { hz: 3.0, hop: 0.12, sway: 0.20, sync: 0 } };   // 종류별 박자 · 뛰는 높이(hh 배) · 흔들림(라디안) · 군무(같이 맞춤)
  const D2_MAX = 40;                 // 저사양 상한: 한 화면에서 춤추는 사람 수(넘는 사람은 평소 걸음)
  const D2_GUARD_MS = 700;           // 춤을 시작시킨 바로 그 클릭은 멈춤으로 치지 않는다
  const D2 = { until: 0, from: 0, kind: 'group', n: 0, lastT: -1 };
  const reduceMotion = () => { try { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } };
  function d2Start(e) {
    try {
      const d = (e && e.detail) || {}; const kind = D2_BEAT[d.kind] ? d.kind : 'group'; const secs = +d.seconds > 0 ? +d.seconds : DANCE_SEC;
      if (typeof G !== 'undefined' && G && G.p && d.town && d.town !== G.p.city) return;
      const now = performance.now(); D2.kind = kind; D2.from = now; D2.until = now + secs * 1000; D2.n = 0; D2.lastT = -1;
    } catch (err) { D2.until = 0; }
  }
  function d2Stop() { if (D2.until && performance.now() - D2.from > D2_GUARD_MS) D2.until = 0; }   // 플레이어가 누르거나 키를 치면 멈춘다
  function hook2d() {
    try {
      if (typeof sprPerson !== 'function') return false; if (sprPerson.__kp2d) return true;
      const orig = sprPerson;
      const wrapped = function (g, w, x, y, hh, t, still) {
        try {
          if (D2.until && !still && g && w) {
            if (performance.now() >= D2.until) { D2.until = 0; }
            else {
              if (t !== D2.lastT) { D2.lastT = t; D2.n = 0; }                  // 같은 화면 그리기 한 번 = 같은 t
              if (D2.n++ < D2_MAX) {
                const c = D2_BEAT[D2.kind], rm = reduceMotion(), idx = (w.ph || 0);
                const ph = (t / 1000) * c.hz * Math.PI * 2 + (c.sync ? idx * 0.15 : idx * 3.1);
                const sn = Math.sin(ph), hop = Math.abs(sn) * hh * c.hop * (rm ? 0.3 : 2.4), rot = Math.sin(ph * 0.5) * c.sway * (rm ? 0.4 : 1), sq = 1 + (rm ? 0 : 0.05 * (1 - Math.abs(sn)));
                g.save(); g.translate(x, y); g.rotate(rot); g.scale(1 / sq, sq); g.translate(-x, -y - hop);
                orig.call(this, g, w, x, y, hh, t, true);                    // still=true: 평소 걸음 들썩임은 끄고 위 변형만
                g.restore();
                if (!rm && (Math.floor(idx * 7) % 3) === 0) { g.save(); g.globalAlpha = 0.55 + 0.4 * Math.abs(sn); g.fillStyle = '#fff3c0'; g.font = Math.max(11, hh * 0.9) + 'px sans-serif'; g.fillText(sn > 0 ? '♪' : '♫', x + hh * 0.5, y - hh * 2.6 - hop); g.restore(); }   // 머리 위 음표
                return;
              }
            }
          }
        } catch (err) { D2.until = 0; try { g.restore(); } catch (e2) { } }
        return orig.apply(this, arguments);
      };
      wrapped.__kp2d = 1; wrapped.__orig = orig; sprPerson = wrapped; window.sprPerson = wrapped; return true;
    } catch (err) { return false; }
  }
  window.addEventListener('kpop-dance', d2Start);
  window.addEventListener('pointerdown', d2Stop, true); window.addEventListener('keydown', d2Stop, true);
  { let n = 0; const iv = setInterval(() => { hook2d(); if (++n > 120) clearInterval(iv); }, 500); hook2d(); }   // 늦게 정의돼도 되게 다시 시도(60초)
  window.__KP2D = { state: () => ({ on: !!D2.until && performance.now() < D2.until, kind: D2.kind, drawn: D2.n }) };   // 시험용

  window.KPOP1207 = { perform, fireDance, danceAvail, DANCE_SEC, contest: c => playRound(c, L('title')), has, L, TECH_ID, version: 1 };
})();
