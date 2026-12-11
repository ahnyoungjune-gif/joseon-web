/* ==== yuhak1207.js (12/07 설계5, 아이디어 대기열 나. 12)
   유학 별도 테크트리: 초급유학 → 중급유학 → 상급유학(첫 기술이 초급유학). 분야(lane) 「유학」은 사회 갈래에 따로 붙는다.
   연구: 서원(academy)·학당(school) 「유학 연구」 버튼. 돈을 내고 시작하면 달마다 줄어든다.
         한 단계 보통 12개월, 지력이 높을수록 짧아지고 지력 90 이상이면 6개월이 줄어 6개월(지력 0~90 사이는 비례).
   명분 배틀(왕일 때, 관아 「명분 배틀」): 조정 대신과 정책 논쟁 — 미니게임 틀(Minigame1207.battle)을 재사용, 문제는 유학 문제 은행.
         승률: 유학 상급 완성 90%, 아니면 단계·지력에 따라 낮다. 배틀을 이기면 정책 시행. 지고도 밀어붙이면 반감↑(민심·희망↓) · 가신 충성↓.
   숙청(왕일 때, 관아): 가신 한 명을 없애고 공포 명성↑. 공포 명성이 FEAR_LORD 이상이면 「공포 군주」 — 쿠데타 확률 ×COUP_MULT_FEAR. (Yuhak1207.coupMult() 로 다른 모듈도 쓸 수 있다)
   쿠데타(왕일 때, 달마다): 가신 평균 충성이 낮을수록 확률이 오른다. 막으면 무사, 못 막으면 명성·수도 민심이 떨어진다.
   과거 힌트: window.Gwageo1207.hintOn() 이 이 파일의 Yuhak1207.hintOn() 을 부른다(상급 완성; 체험판은 중급).
   저장: G.butterfly.yuhak 아래에만. 글은 18개 언어(Minigame1207.addDict). minigame1207.js·mgtext1207.js·tech1207.js 뒤, gwageo1207.js 뒤에 불러야 한다.
   수치는 아래 상수 한 곳 // 결정 대기(밸런스: 마스터봇) */
(function () {
'use strict';
if (window.__YUHAK1207) return; window.__YUHAK1207 = true;
const MG = () => window.Minigame1207;
const E = (n, d) => { try { if (window.Achv1207) window.Achv1207.event(n, d); } catch (e) {} };   // 업적·기록(achv1207.js) — 없으면 아무 일 없음
if (!MG() || typeof TECHS === 'undefined' || typeof TECH === 'undefined' || typeof CHAINS === 'undefined') return;
const DEMO_MAX_YEARS = 2;   // 체험판 DEMO.years=2, 웹 외국어판 묶음은 DEMO 객체가 있어도 years=5 → 체험판 아님(politics1207 과 같은 기준)
const IS_DEMO = !!(window.DEMO && +window.DEMO.years <= DEMO_MAX_YEARS);

/* ---- 상수 ---- */
const MAX_LV = IS_DEMO ? 2 : 3;                  // 체험판은 상급 없음
const HINT_LV = IS_DEMO ? 2 : 3;                 // 과거 힌트가 켜지는 단계
const BASE_MONTHS = 12;                          // 한 단계 보통 기간
const INT_SHORTEN_MAX = 6;                       // 지력이 충분하면 줄어드는 개월
const INT_FULL = 90;                             // 이 지력 이상이면 최대로 단축
const MIN_MONTHS = 1;
const COST = [800, 2500, 6000];                  // 단계별 연구비(냥)
const TECH_FX = [ { city: { edu: 2, mind: 1 }, rs: 0.004 }, { city: { edu: 3, mind: 1 }, rs: 0.006 }, { city: { edu: 4, mind: 2 }, rs: 0.008, tax: 0.004 } ];
const WIN_BASE = 0.35, WIN_PER_LV = 0.12, WIN_PER_INT = 0.002, WIN_FULL = 0.9, WIN_MIN = 0.1;   // 명분 배틀 승률
const BATTLE_WIN_P = 0.5;
const RESCUE_MULT = 0.4, RESCUE_MAX = 0.35;
const SKIP_Q = 0.55, SKIP_BELOW = 0.08;          // 12/08 감시 결정(가): 건너뛰기 승률 = min(승률, 보통 사람 기대치 − 0.08) — 직접 잘하면 이득(상급 0.61)       // 12/08 외부 검토 1-3(설계7): 직접 겨뤄 졌을 때 구제 확률 = min(0.35, 보정×0.4) — 전엔 보정 그대로(상급 80%)라 져도 거의 이김                        // 배틀 직접 이길 때의 대략 확률(나머지는 승률 보정 굴림)
const BT_FOE = { hp: 70, atk: 26 }, BT_ME_HP = 100, BT_ATK_BASE = 18, BT_ATK_PER_INT = 0.3, BT_TURN_LIMIT = 12;
const BT_MOVES = [{ label: 'atk_quote', desc: 'atk_quote_d', mult: 1.25 }, { label: 'atk_case', desc: 'atk_case_d', mult: 0.8 }, { label: 'atk_rebut', desc: 'atk_rebut_d', mult: 0.7, guard: true }];
const COURT_DAY_STAMINA = 10, WIN_FAME = 15;
const POLICIES = [ { k: 'yh_p1', money: 4000 }, { k: 'yh_p2', biz: 3 }, { k: 'yh_p3', edu: 3 } ];
const PUSH_RESENT_MIND = 3, PUSH_HOPE = -5, PUSH_LOY = -8;      // 지고도 밀어붙일 때
const PURGE_FEAR = 15, PURGE_OTHER_LOY = -5, PURGE_HOPE = -3, PURGE_CHOICES = 3;
const FEAR_LORD = 60, COUP_MULT_FEAR = 0.4;      // 공포 군주
const COUP_BASE = 0.01, COUP_LOY_REF = 50, COUP_LOY_DIV = 400, COUP_MAX = 0.3;
const COUP_FAME_LOSS = 15, COUP_CAPITAL_MIND_LOSS = 10, CAPITAL_ID = 'hanyang';

/* ---- 글 ---- */
const YD = {
 yh_lane:`유학|Confucianism|儒学|儒学|儒學|Confucianismo|Confucionismo|Konfuzianismus|Confucianisme|Конфуцианство|Nho học|Konfusianisme|Konfüçyüsçülük|Konfucjanizm|Confucianesimo|Конфуціанство|ขงจื๊อศึกษา|الكونفوشيوسية`,
 yh_n1:`초급유학|Basic Confucian Studies|初級儒学|初级儒学|初級儒學|Estudios confucianos básicos|Estudos confucianos básicos|Grundlagen des Konfuzianismus|Études confucéennes de base|Основы конфуцианства|Nho học sơ cấp|Studi Konfusian dasar|Temel Konfüçyüsçülük|Podstawy konfucjanizmu|Studi confuciani di base|Основи конфуціанства|ขงจื๊อศึกษาขั้นต้น|الدراسات الكونفوشيوسية الأساسية`,
 yh_n2:`중급유학|Intermediate Confucian Studies|中級儒学|中级儒学|中級儒學|Estudios confucianos intermedios|Estudos confucianos intermediários|Konfuzianismus für Fortgeschrittene|Études confucéennes intermédiaires|Конфуцианство средней ступени|Nho học trung cấp|Studi Konfusian menengah|Orta Konfüçyüsçülük|Konfucjanizm średniozaawansowany|Studi confuciani intermedi|Конфуціанство середнього рівня|ขงจื๊อศึกษาขั้นกลาง|الدراسات الكونفوشيوسية المتوسطة`,
 yh_n3:`상급유학|Advanced Confucian Studies|上級儒学|高级儒学|高級儒學|Estudios confucianos avanzados|Estudos confucianos avançados|Hohe Schule des Konfuzianismus|Études confucéennes avancées|Высшее конфуцианство|Nho học cao cấp|Studi Konfusian lanjut|İleri Konfüçyüsçülük|Zaawansowany konfucjanizm|Studi confuciani avanzati|Вище конфуціанство|ขงจื๊อศึกษาขั้นสูง|الدراسات الكونفوشيوسية المتقدمة`,
 yh_d1:`사서삼경을 처음부터 배운다. 서원에서 연구하며 한 단계에 보통 1년이 걸린다.|Learn the Four Books and Three Classics from the start. Studied at a seowon; each stage takes about a year.|四書三経を一から学ぶ。書院で研究し、一段階に通常約1年かかる。|从头学习四书三经。在书院研修，每个阶段通常约一年。|從頭學習四書三經。在書院研修，每個階段通常約一年。|Se aprenden desde cero los Cuatro Libros y los Tres Clásicos. Se estudia en un seowon; cada etapa lleva un año.|Aprendem-se do zero os Quatro Livros e os Três Clássicos. Estuda-se num seowon; cada etapa leva um ano.|Die Vier Bücher und Drei Klassiker von Grund auf. Studium am Seowon; jede Stufe dauert etwa ein Jahr.|Les Quatre Livres et les Trois Classiques depuis le début. Étude au seowon ; chaque étape dure environ un an.|Четверокнижие и Три канона с нуля. Учёба в сувоне; каждая ступень занимает около года.|Học Tứ thư Tam kinh từ đầu. Nghiên cứu ở thư viện; mỗi cấp thường mất một năm.|Mempelajari Empat Kitab dan Tiga Klasik dari awal. Dipelajari di seowon; tiap tahap sekitar setahun.|Dört Kitap ve Üç Klasik baştan öğrenilir. Seowon'da çalışılır; her aşama yaklaşık bir yıl sürer.|Cztery Księgi i Trzy Klasyki od podstaw. Nauka w seowon; każdy etap trwa około roku.|Si imparano da zero i Quattro Libri e i Tre Classici. Si studia in un seowon; ogni stadio dura circa un anno.|Чотирикнижжя й Три класики з нуля. Навчання в созоні; кожен рівень триває близько року.|เรียนสี่คัมภีร์สามตำราตั้งแต่ต้น ศึกษาที่ซออน แต่ละขั้นใช้เวลาราวหนึ่งปี|تُدرس الكتب الأربعة والكلاسيكيات الثلاثة من البداية في السيوون، وتستغرق كل مرحلة نحو عام.`,
 yh_d2:`경전 주석과 예학을 깊이 익힌다. 명분 논쟁에서 쓸 논리가 는다.|Study commentaries and ritual learning in depth. Your arguments grow sharper in debates of principle.|経典の注釈と礼学を深く修める。名分論争で使う論理が磨かれる。|深入研习经典注释与礼学，名分论争中的论理更强。|深入研習經典註釋與禮學，名分論爭中的論理更強。|Se estudian a fondo los comentarios y los ritos. Tus argumentos se afilan en los debates de principios.|Estudam-se a fundo os comentários e os ritos. Seus argumentos ficam mais afiados nos debates de princípios.|Kommentare und Ritenlehre werden vertieft. Eure Argumente werden in Grundsatzdebatten schärfer.|Commentaires et rites sont étudiés en profondeur. Vos arguments s'aiguisent dans les débats de principe.|Глубоко изучаются комментарии и ритуалы. Ваши доводы острее в спорах о принципах.|Nghiên cứu sâu chú giải kinh điển và lễ học. Lập luận trong tranh biện danh phận sắc bén hơn.|Tafsir kitab dan ilmu ritus dipelajari mendalam. Argumen Anda makin tajam dalam debat prinsip.|Şerhler ve ritüel bilgisi derinlemesine öğrenilir. İlke tartışmalarında argümanlarınız keskinleşir.|Dogłębnie poznaje się komentarze i rytuały. Twoje argumenty są ostrzejsze w sporach o zasady.|Si approfondiscono commenti e riti. I tuoi argomenti si affinano nei dibattiti di principio.|Глибоко вивчаються коментарі та ритуали. Ваші докази гостріші в суперечках про принципи.|ศึกษาอรรถกถาและพิธีกรรมอย่างลึกซึ้ง ตรรกะในการโต้วาทีหลักธรรมคมขึ้น|تُدرس الشروح وعلم الطقوس بعمق، فتزداد حججك حدّة في مناظرات المبادئ.`,
 yh_d3:`성리학의 큰 틀을 꿰뚫는다. 조정 논쟁에서 대신들을 압도하고 과거 문제의 힌트가 열린다.|Master the grand framework of Neo-Confucianism. You overwhelm ministers in court debate and exam hints open up.|性理学の大枠を見通す。朝廷の論争で大臣を圧倒し、科挙問題のヒントが開く。|通晓性理学的大框架，在朝堂论战中压倒大臣，并开启科举题目提示。|通曉性理學的大框架，在朝堂論戰中壓倒大臣，並開啟科舉題目提示。|Se domina el gran marco del neoconfucianismo. Abrumas a los ministros en la corte y se abren las pistas de los exámenes.|Domina-se a grande estrutura do neoconfucionismo. Você domina os ministros na corte e abrem-se as dicas dos exames.|Der große Rahmen des Neokonfuzianismus wird durchdrungen. Ihr überwältigt Minister bei Hof, Prüfungshinweise werden freigeschaltet.|On maîtrise le grand cadre du néoconfucianisme. Vous dominez les ministres à la cour et les indices d'examen s'ouvrent.|Осваивается великая система неоконфуцианства. Вы подавляете министров в споре, открываются подсказки на экзаменах.|Nắm vững khung lớn của Tống Nho. Bạn áp đảo đại thần trong tranh biện và mở gợi ý đề thi.|Menguasai kerangka besar Neo-Konfusianisme. Anda mengalahkan menteri dalam debat istana dan petunjuk ujian terbuka.|Yeni Konfüçyüsçülüğün büyük çerçevesi kavranır. Sarayda bakanlara üstün gelirsiniz ve sınav ipuçları açılır.|Opanowujesz wielką strukturę neokonfucjanizmu. Przytłaczasz ministrów na dworze i odblokowują się podpowiedzi egzaminacyjne.|Si padroneggia il grande quadro del neoconfucianesimo. Sopraffai i ministri a corte e si aprono i suggerimenti d'esame.|Осягається велика система неоконфуціанства. Ви переважаєте міністрів у суперечці, відкриваються підказки на іспитах.|เข้าใจกรอบใหญ่ของลัทธิขงจื๊อใหม่ ชนะเสนาบดีในการโต้วาทีและปลดล็อกคำใบ้ข้อสอบ|يُتقن الإطار الكبير للكونفوشيوسية الجديدة، فتتفوق على الوزراء في البلاط وتنفتح تلميحات الامتحان.`,
 yh_btn_go:`유학 연구: {n} ({m}개월 · {c}냥)|Confucian study: {n} ({m} mo · {c} nyang)|儒学研究：{n}（{m}か月・{c}両）|儒学研修：{n}（{m}个月·{c}两）|儒學研修：{n}（{m}個月·{c}兩）|Estudio confuciano: {n} ({m} meses · {c} nyang)|Estudo confuciano: {n} ({m} meses · {c} nyang)|Konfuzianische Studien: {n} ({m} Mon. · {c} Nyang)|Études confucéennes : {n} ({m} mois · {c} nyang)|Изучение конфуцианства: {n} ({m} мес. · {c} нян)|Nghiên cứu nho học: {n} ({m} tháng · {c} 兩)|Riset Konfusian: {n} ({m} bln · {c} nyang)|Konfüçyüsçü çalışma: {n} ({m} ay · {c} nyang)|Studia konfucjańskie: {n} ({m} mies. · {c} nyang)|Studio confuciano: {n} ({m} mesi · {c} nyang)|Вивчення конфуціанства: {n} ({m} міс. · {c} нян)|ศึกษาขงจื๊อ: {n} ({m} เดือน · {c} นยาง)|دراسة كونفوشيوسية: {n} ({m} أشهر · {c} نيانغ)`,
 yh_btn_prog:`유학 연구 중: {n} (남은 {m}개월)|Studying: {n} ({m} months left)|儒学研究中：{n}（残り{m}か月）|儒学研修中：{n}（还剩{m}个月）|儒學研修中：{n}（還剩{m}個月）|Estudiando: {n} (quedan {m} meses)|Estudando: {n} (faltam {m} meses)|Im Studium: {n} (noch {m} Monate)|En étude : {n} ({m} mois restants)|Изучается: {n} (осталось {m} мес.)|Đang nghiên cứu: {n} (còn {m} tháng)|Sedang dipelajari: {n} (sisa {m} bulan)|Çalışılıyor: {n} ({m} ay kaldı)|W trakcie: {n} (zostało {m} mies.)|In studio: {n} (restano {m} mesi)|Вивчається: {n} (залишилось {m} міс.)|กำลังศึกษา: {n} (เหลือ {m} เดือน)|قيد الدراسة: {n} (متبقٍ {m} أشهر)`,
 yh_btn_all:`유학 연구 완료|Confucian studies complete|儒学研究完了|儒学研修完成|儒學研修完成|Estudios confucianos completos|Estudos confucianos completos|Konfuzianische Studien abgeschlossen|Études confucéennes achevées|Изучение конфуцианства завершено|Hoàn tất nghiên cứu nho học|Studi Konfusian selesai|Konfüçyüsçü çalışma tamam|Studia konfucjańskie ukończone|Studio confuciano completato|Вивчення конфуціанства завершено|ศึกษาขงจื๊อครบแล้ว|اكتملت الدراسات الكونفوشيوسية`,
 yh_nomoney:`유학 연구 비용 {c}냥이 모자란다.|Not enough money: the study costs {c} nyang.|研究費{c}両が足りない。|研修费用{c}两不足。|研修費用{c}兩不足。|Falta dinero: el estudio cuesta {c} nyang.|Falta dinheiro: o estudo custa {c} nyang.|Zu wenig Geld: Das Studium kostet {c} Nyang.|Pas assez d'argent : l'étude coûte {c} nyang.|Не хватает денег: изучение стоит {c} нян.|Không đủ tiền: nghiên cứu tốn {c} 兩.|Uang kurang: riset butuh {c} nyang.|Para yetmiyor: çalışma {c} nyang tutar.|Brak pieniędzy: studia kosztują {c} nyang.|Denaro insufficiente: lo studio costa {c} nyang.|Не вистачає грошей: вивчення коштує {c} нян.|เงินไม่พอ: การศึกษาต้องใช้ {c} นยาง|المال لا يكفي: تكلفة الدراسة {c} نيانغ.`,
 yh_started:`「{n}」 연구를 시작했다. 약 {m}개월 걸린다. 지력이 높을수록 짧아진다.|Began studying "{n}". About {m} months; higher intellect shortens it.|「{n}」の研究を始めた。約{m}か月。知力が高いほど短くなる。|开始研修「{n}」，约需{m}个月，智力越高越短。|開始研修「{n}」，約需{m}個月，智力越高越短。|Comenzó el estudio de «{n}»: unos {m} meses; más intelecto lo acorta.|Começou o estudo de «{n}»: cerca de {m} meses; mais intelecto o encurta.|„{n}“ begonnen: etwa {m} Monate; mehr Intelligenz verkürzt es.|Étude de « {n} » commencée : environ {m} mois ; plus d'intellect la raccourcit.|Начато изучение «{n}»: около {m} мес.; чем выше интеллект, тем быстрее.|Bắt đầu nghiên cứu "{n}": khoảng {m} tháng, trí lực cao thì ngắn hơn.|Mulai mempelajari "{n}": sekitar {m} bulan; kecerdasan tinggi mempersingkat.|"{n}" çalışması başladı: yaklaşık {m} ay; zekâ yüksekse kısalır.|Rozpoczęto studia „{n}”: około {m} mies.; wyższy intelekt skraca czas.|Iniziato lo studio di «{n}»: circa {m} mesi; più intelletto lo accorcia.|Розпочато вивчення «{n}»: близько {m} міс.; вищий інтелект скорочує строк.|เริ่มศึกษา "{n}" ประมาณ {m} เดือน ยิ่งปัญญาสูงยิ่งสั้น|بدأت دراسة «{n}»: نحو {m} أشهر، وكلما ارتفع الذكاء قصرت المدة.`,
 yh_done:`「{n}」 연구를 마쳤다!|Finished studying "{n}"!|「{n}」の研究を終えた！|完成「{n}」研修！|完成「{n}」研修！|¡Terminado el estudio de «{n}»!|Estudo de «{n}» concluído!|„{n}“ abgeschlossen!|Étude de « {n} » terminée !|Изучение «{n}» завершено!|Đã hoàn tất nghiên cứu "{n}"!|Selesai mempelajari "{n}"!|"{n}" çalışması bitti!|Ukończono studia „{n}”!|Studio di «{n}» completato!|Вивчення «{n}» завершено!|ศึกษา "{n}" เสร็จสิ้น!|اكتملت دراسة «{n}»!`,
 yh_court:`명분 배틀: 조정 정책 논쟁|Debate at court (legitimacy battle)|朝廷の名分論争|朝堂名分之争|朝堂名分之爭|Debate en la corte (batalla de legitimidad)|Debate na corte (batalha de legitimidade)|Hofdebatte (Legitimitätsstreit)|Débat à la cour (bataille de légitimité)|Придворный спор о праве (битва легитимности)|Tranh luận triều đình (chiến danh phận)|Debat istana (adu legitimasi)|Saray tartışması (meşruiyet savaşı)|Debata na dworze (bitwa o prawomocność)|Dibattito a corte (battaglia di legittimità)|Придворний спір (битва легітимності)|โต้วาทีในราชสำนัก (ศึกความชอบธรรม)|مناظرة البلاط (معركة الشرعية)`,
 yh_ask:`조정 대신이 「{p}」에 반대한다. 명분으로 겨루겠는가? (승산 {r}%)|A court minister opposes "{p}". Contest it on principle? (win chance {r}%)|朝廷の大臣が「{p}」に反対している。名分で争うか？（勝算{r}％）|朝臣反对「{p}」。要以名分一决高下吗？（胜算{r}%）|朝臣反對「{p}」。要以名分一決高下嗎？（勝算{r}%）|Un ministro se opone a «{p}». ¿Lo disputas por principios? (probabilidad {r} %)|Um ministro se opõe a «{p}». Disputar por princípios? (chance {r}%)|Ein Minister lehnt „{p}“ ab. Aus Prinzip streiten? (Siegchance {r} %)|Un ministre s'oppose à « {p} ». Le contester sur les principes ? (chances {r} %)|Министр против «{p}». Спорить о принципах? (шанс {r}%)|Đại thần phản đối "{p}". Có tranh biện danh phận không? (tỉ lệ thắng {r}%)|Seorang menteri menentang "{p}". Adu argumen prinsip? (peluang menang {r}%)|Bir bakan "{p}" kararına karşı. İlkeler üzerinden tartışılsın mı? (kazanma şansı %{r})|Minister sprzeciwia się „{p}”. Spierać się o zasady? (szansa {r}%)|Un ministro si oppone a «{p}». Contestare sui principi? (probabilità {r}%)|Міністр проти «{p}». Сперечатися про принципи? (шанс {r}%)|เสนาบดีคัดค้าน "{p}" จะโต้ด้วยหลักธรรมไหม? (โอกาสชนะ {r}%)|يعارض وزير «{p}». هل تنازعه بالمبدأ؟ (فرصة الفوز {r}%)`,
 yh_fight:`명분 배틀을 건다|Take up the debate|論争を挑む|发起论战|發起論戰|Aceptar el debate|Aceitar o debate|Die Debatte aufnehmen|Relever le débat|Принять спор|Nhận tranh biện|Terima debat|Tartışmayı kabul et|Podjąć debatę|Accettare il dibattito|Прийняти суперечку|รับโต้วาที|خوض المناظرة`,
 yh_yield:`뜻을 접는다|Drop it|あきらめる|作罢|作罷|Desistir|Desistir|Aufgeben|Renoncer|Отступить|Bỏ qua|Batalkan|Vazgeç|Odpuścić|Rinunciare|Відступити|ยอมถอย|التراجع`,
 yh_push:`그래도 밀어붙인다|Push it through anyway|それでも押し通す|仍然强行推行|仍然強行推行|Imponerlo de todos modos|Impor mesmo assim|Trotzdem durchsetzen|L'imposer quand même|Всё равно продавить|Vẫn cưỡng hành|Tetap paksakan|Yine de zorla uygula|Mimo to przeforsować|Imporlo comunque|Все одно продавити|ยืนกรานดำเนินการ|فرضه رغم ذلك`,
 yh_win:`대신이 명분에 밀려 물러났다! 「{p}」을 시행한다. 명성 +{f}|The minister yields to your principles! "{p}" is enacted. Fame +{f}|大臣は名分に押されて退いた！「{p}」を施行する。名声+{f}|大臣在名分面前退让！施行「{p}」。声望+{f}|大臣在名分面前退讓！施行「{p}」。聲望+{f}|¡El ministro cede ante tus principios! «{p}» se aplica. Fama +{f}|O ministro cede aos seus princípios! «{p}» é aplicada. Fama +{f}|Der Minister weicht Euren Prinzipien! „{p}“ wird umgesetzt. Ruf +{f}|Le ministre cède devant vos principes ! « {p} » est appliquée. Renommée +{f}|Министр уступил вашим доводам! «{p}» вводится. Слава +{f}|Đại thần lùi bước! "{p}" được ban hành. Danh tiếng +{f}|Menteri mengalah pada prinsip Anda! "{p}" dijalankan. Ketenaran +{f}|Bakan ilkelerinize boyun eğdi! "{p}" yürürlüğe girdi. Şöhret +{f}|Minister ustępuje wobec Twoich zasad! „{p}” wchodzi w życie. Sława +{f}|Il ministro cede ai tuoi principi! «{p}» è attuata. Fama +{f}|Міністр поступився вашим принципам! «{p}» запроваджено. Слава +{f}|เสนาบดียอมถอย! ออกใช้ "{p}" ชื่อเสียง +{f}|تراجع الوزير أمام مبادئك! نُفّذت «{p}». الشهرة +{f}`,
 yh_lose:`논쟁에서 졌다. 대신들이 거세게 반대한다.|You lost the debate. The ministers object fiercely.|論争に敗れた。大臣たちが激しく反対している。|论战失败，大臣们强烈反对。|論戰失敗，大臣們強烈反對。|Perdiste el debate. Los ministros protestan con fuerza.|Você perdeu o debate. Os ministros protestam com força.|Ihr habt die Debatte verloren. Die Minister protestieren heftig.|Vous avez perdu le débat. Les ministres s'y opposent vivement.|Вы проиграли спор. Министры яростно возражают.|Bạn thua tranh biện. Các đại thần phản đối gay gắt.|Anda kalah debat. Para menteri menentang keras.|Tartışmayı kaybettiniz. Bakanlar şiddetle karşı çıkıyor.|Przegrałeś debatę. Ministrowie ostro protestują.|Hai perso il dibattito. I ministri si oppongono con forza.|Ви програли суперечку. Міністри різко заперечують.|ท่านแพ้การโต้วาที เหล่าเสนาบดีคัดค้านอย่างรุนแรง|خسرتَ المناظرة. يعترض الوزراء بشدة.`,
 yh_pushed:`정책을 밀어붙였다. 반감이 커지고 가신들의 충성이 떨어졌다.|You forced the policy through. Resentment grows and your retainers' loyalty falls.|政策を押し通した。反感が高まり、家臣の忠誠が下がった。|强行推行政策，反感增加，家臣忠诚下降。|強行推行政策，反感增加，家臣忠誠下降。|Impusiste la política. Crece el rencor y baja la lealtad de tus vasallos.|Você impôs a política. Cresce o ressentimento e cai a lealdade dos vassalos.|Ihr habt die Politik durchgedrückt. Groll wächst, die Loyalität der Gefolgsleute sinkt.|Vous avez imposé la politique. Le ressentiment grandit et la loyauté des vassaux baisse.|Вы продавили политику. Растёт недовольство, лояльность вассалов падает.|Bạn cưỡng hành chính sách. Phản cảm tăng, lòng trung thành của gia thần giảm.|Anda memaksakan kebijakan. Kebencian tumbuh dan kesetiaan pengikut turun.|Politikayı zorla uyguladınız. Hoşnutsuzluk artıyor, vasalların sadakati düşüyor.|Przeforsowałeś politykę. Rośnie niechęć, lojalność wasali spada.|Hai imposto la politica. Cresce il risentimento e cala la lealtà dei vassalli.|Ви продавили політику. Зростає невдоволення, вірність васалів падає.|ท่านบังคับใช้นโยบาย ความเคียดแค้นเพิ่มขึ้นและความภักดีของบริวารลดลง|فرضتَ السياسة بالقوة. يزداد الاستياء وتنخفض ولاء أتباعك.`,
 yh_dropped:`정책을 접었다.|You dropped the policy.|政策を取り下げた。|撤回了政策。|撤回了政策。|Retiraste la política.|Você desistiu da política.|Ihr habt die Politik fallen lassen.|Vous avez abandonné la politique.|Вы отказались от политики.|Bạn rút lại chính sách.|Anda membatalkan kebijakan.|Politikadan vazgeçtiniz.|Zrezygnowałeś z polityki.|Hai ritirato la politica.|Ви відмовилися від політики.|ท่านยกเลิกนโยบาย|تراجعتَ عن السياسة.`,
 yh_p1:`세금 인상|Tax increase|増税|增税|增稅|Subida de impuestos|Aumento de impostos|Steuererhöhung|Hausse des impôts|Повышение налогов|Tăng thuế|Kenaikan pajak|Vergi artışı|Podwyżka podatków|Aumento delle tasse|Підвищення податків|เพิ่มภาษี|رفع الضرائب`,
 yh_p2:`시장 개방|Open the markets|市場開放|开放市场|開放市場|Abrir los mercados|Abrir os mercados|Märkte öffnen|Ouverture des marchés|Открытие рынков|Mở cửa thị trường|Buka pasar|Pazarları açma|Otwarcie rynków|Apertura dei mercati|Відкриття ринків|เปิดตลาด|فتح الأسواق`,
 yh_p3:`서원 증설|Expand the academies|書院の増設|增设书院|增設書院|Ampliar las academias|Ampliar as academias|Akademien ausbauen|Agrandir les académies|Расширение академий|Mở rộng thư viện|Perluas akademi|Akademileri genişletme|Rozbudowa akademii|Ampliare le accademie|Розширення академій|ขยายสำนักศึกษา|توسيع الأكاديميات`,
 yh_wait:`이번 달에는 이미 조정 논쟁을 했다.|You already held a court debate this month.|今月はすでに朝廷で論争した。|本月已进行过朝堂论战。|本月已進行過朝堂論戰。|Ya hubo un debate en la corte este mes.|Já houve um debate na corte este mês.|Diesen Monat gab es schon eine Hofdebatte.|Un débat a déjà eu lieu ce mois-ci.|В этом месяце спор при дворе уже был.|Tháng này đã tranh luận triều đình rồi.|Bulan ini sudah ada debat istana.|Bu ay saray tartışması zaten yapıldı.|W tym miesiącu odbyła się już debata.|Questo mese c'è già stato un dibattito.|Цього місяця придворний спір уже був.|เดือนนี้ได้โต้วาทีในราชสำนักแล้ว|جرت مناظرة في البلاط هذا الشهر بالفعل.`,
 yh_minister:`조정 대신|Court minister|朝廷の大臣|朝廷大臣|朝廷大臣|Ministro de la corte|Ministro da corte|Hofminister|Ministre de la cour|Придворный министр|Đại thần triều đình|Menteri istana|Saray bakanı|Minister dworu|Ministro di corte|Придворний міністр|เสนาบดี|وزير البلاط`,
 yh_purge:`숙청 (공포 군주의 길)|Purge the court (path of fear)|粛清（恐怖の君主への道）|肃清朝臣（恐怖君主之路）|肅清朝臣（恐懼君主之路）|Purgar la corte (el camino del miedo)|Expurgar a corte (o caminho do medo)|Hof säubern (Weg des Schreckens)|Purger la cour (la voie de la peur)|Чистка двора (путь страха)|Thanh trừng triều đình (con đường sợ hãi)|Bersihkan istana (jalan ketakutan)|Sarayı tasfiye et (korku yolu)|Czystka na dworze (droga strachu)|Epurare la corte (via della paura)|Чистка двору (шлях страху)|กวาดล้างราชสำนัก (เส้นทางแห่งความกลัว)|تطهير البلاط (طريق الخوف)`,
 yh_purge_ask:`누구를 숙청하겠는가? 숙청하면 공포 명성이 오르지만 다른 가신의 충성이 떨어진다.|Whom will you purge? Fear grows, but other retainers' loyalty falls.|誰を粛清するか？恐怖名声は上がるが、他の家臣の忠誠は下がる。|要肃清谁？恐惧声望上升，但其他家臣忠诚下降。|要肅清誰？恐懼聲望上升，但其他家臣忠誠下降。|¿A quién purgar? Crece el miedo, pero baja la lealtad de los demás vasallos.|Quem expurgar? O medo cresce, mas a lealdade dos outros vassalos cai.|Wen säubern? Furcht steigt, doch die Loyalität der anderen sinkt.|Qui purger ? La peur grandit, mais la loyauté des autres vassaux baisse.|Кого убрать? Страх растёт, но лояльность остальных падает.|Thanh trừng ai? Nỗi sợ tăng nhưng lòng trung thành của người khác giảm.|Siapa yang disingkirkan? Ketakutan naik, tetapi kesetiaan pengikut lain turun.|Kimi tasfiye edeceksiniz? Korku artar ama diğerlerinin sadakati düşer.|Kogo usunąć? Strach rośnie, ale lojalność pozostałych spada.|Chi epurare? La paura cresce, ma cala la lealtà degli altri vassalli.|Кого усунути? Страх зростає, але вірність інших падає.|จะกวาดล้างใคร? ความกลัวเพิ่มขึ้น แต่ความภักดีของคนอื่นลดลง|من ستُطهّر؟ يزداد الخوف وتنخفض ولاء الآخرين.`,
 yh_purge_none:`숙청할 신하가 없다.|There is no one to purge.|粛清できる臣下がいない。|没有可肃清的臣子。|沒有可肅清的臣子。|No hay a quién purgar.|Não há ninguém para expurgar.|Es gibt niemanden zu säubern.|Il n'y a personne à purger.|Некого убирать.|Không có ai để thanh trừng.|Tak ada yang disingkirkan.|Tasfiye edilecek kimse yok.|Nie ma kogo usuwać.|Non c'è nessuno da epurare.|Немає кого усувати.|ไม่มีข้าราชการให้กวาดล้าง|لا أحد لتطهيره.`,
 yh_cancel:`그만둔다|Cancel|やめる|取消|取消|Cancelar|Cancelar|Abbrechen|Annuler|Отмена|Hủy|Batal|İptal|Anuluj|Annulla|Скасувати|ยกเลิก|إلغاء`,
 yh_purged:`{n}을(를) 숙청했다. 궁궐이 숨을 죽인다. 공포 명성 +{f}|{n} was purged. The palace holds its breath. Fear +{f}|{n}を粛清した。宮中が息をのむ。恐怖名声+{f}|肃清了{n}。宫中屏息。恐惧声望+{f}|肅清了{n}。宮中屏息。恐懼聲望+{f}|{n} fue purgado. El palacio contiene el aliento. Miedo +{f}|{n} foi expurgado. O palácio prende a respiração. Medo +{f}|{n} wurde gesäubert. Der Palast hält den Atem an. Furcht +{f}|{n} a été purgé. Le palais retient son souffle. Peur +{f}|{n} устранён. Дворец затаил дыхание. Страх +{f}|Đã thanh trừng {n}. Cung điện nín thở. Nỗi sợ +{f}|{n} disingkirkan. Istana menahan napas. Ketakutan +{f}|{n} tasfiye edildi. Saray nefesini tutuyor. Korku +{f}|{n} usunięty. Pałac wstrzymuje oddech. Strach +{f}|{n} è stato epurato. Il palazzo trattiene il fiato. Paura +{f}|{n} усунуто. Палац затамував подих. Страх +{f}|กวาดล้าง {n} แล้ว ราชสำนักสะดุ้งนิ่ง ความกลัว +{f}|طُهّر {n}. يحبس القصر أنفاسه. الخوف +{f}`,
 yh_lord:`이제 모두가 임금을 두려워한다 — 「공포 군주」. 쿠데타가 어려워진다.|Now everyone fears the king — a "Tyrant of Fear". Coups become harder.|もはや誰もが王を恐れる——「恐怖の君主」。クーデターは難しくなる。|如今人人畏惧君王——「恐怖君主」。政变更难发生。|如今人人畏懼君王——「恐懼君主」。政變更難發生。|Ahora todos temen al rey: un «Tirano del Miedo». Los golpes se vuelven más difíciles.|Agora todos temem o rei: um «Tirano do Medo». Golpes ficam mais difíceis.|Nun fürchtet alle den König – ein „Furchtherrscher“. Putsche werden schwerer.|Désormais tous craignent le roi : un « Tyran de la peur ». Les coups d'État deviennent plus difficiles.|Теперь все боятся короля — «Король страха». Мятежи затруднены.|Nay ai cũng sợ nhà vua — "Bạo chúa nỗi sợ". Đảo chính khó hơn.|Kini semua takut pada raja — "Raja Teror". Kudeta jadi lebih sulit.|Artık herkes kraldan korkuyor — "Korku Hükümdarı". Darbeler zorlaşıyor.|Teraz wszyscy boją się króla — „Władca Strachu”. Zamachy są trudniejsze.|Ora tutti temono il re — un «Sovrano del Terrore». I colpi di stato si fanno più difficili.|Тепер усі бояться короля — «Король страху». Заколоти ускладнені.|บัดนี้ทุกคนเกรงกลัวพระราชา — "ราชาแห่งความกลัว" การรัฐประหารทำได้ยากขึ้น|الآن يخشى الجميع الملك — «ملك الرعب». تصبح الانقلابات أصعب.`,
 yh_coup_ok:`불만 세력이 쿠데타를 꾀했으나 막아 냈다.|Discontented factions plotted a coup, but it was foiled.|不満勢力がクーデターを企てたが、阻止した。|不满势力图谋政变，但被挫败。|不滿勢力圖謀政變，但被挫敗。|Facciones descontentas tramaron un golpe, pero fue frustrado.|Facções descontentes tramaram um golpe, mas foi frustrado.|Unzufriedene Fraktionen planten einen Putsch, doch er wurde vereitelt.|Des factions mécontentes ont fomenté un coup d'État, mais il a été déjoué.|Недовольные группировки замышляли переворот, но он был сорван.|Phe bất mãn mưu đảo chính nhưng bị dập tắt.|Faksi yang tak puas merencanakan kudeta, tetapi berhasil digagalkan.|Hoşnut olmayan gruplar darbe planladı ama engellendi.|Niezadowolone frakcje knuły zamach stanu, lecz go udaremniono.|Fazioni scontente tramarono un colpo di stato, ma fu sventato.|Невдоволені угруповання задумали заколот, але його зірвали.|กลุ่มที่ไม่พอใจวางแผนรัฐประหาร แต่ถูกขัดขวางได้|دبّرت فصائل ساخطة انقلابًا لكنه أُحبط.`,
 yh_coup_bad:`불만 세력의 쿠데타로 궁궐이 흔들렸다! 명성이 떨어지고 수도 민심이 흔들린다.|A coup by discontented factions shook the palace! Fame drops and the capital's morale wavers.|不満勢力のクーデターで宮中が揺れた！名声が下がり、都の民心が揺らぐ。|不满势力政变震动宫廷！声望下降，都城民心动摇。|不滿勢力政變震動宮廷！聲望下降，都城民心動搖。|¡Un golpe de facciones descontentas sacudió el palacio! Cae la fama y vacila la moral de la capital.|Um golpe de facções descontentes abalou o palácio! A fama cai e a moral da capital vacila.|Ein Putsch unzufriedener Fraktionen erschütterte den Palast! Ruf sinkt, Moral der Hauptstadt wankt.|Un coup d'État de factions mécontentes a ébranlé le palais ! La renommée chute et le moral de la capitale vacille.|Переворот недовольных потряс дворец! Слава падает, настроения в столице пошатнулись.|Đảo chính của phe bất mãn làm rung chuyển cung điện! Danh tiếng giảm, dân tâm kinh đô lung lay.|Kudeta faksi tak puas mengguncang istana! Ketenaran turun dan moral ibu kota goyah.|Hoşnutsuz grupların darbesi sarayı sarstı! Şöhret düşüyor, başkentin morali sarsılıyor.|Zamach niezadowolonych frakcji wstrząsnął pałacem! Sława spada, morale stolicy się chwieje.|Il colpo di stato delle fazioni scontente ha scosso il palazzo! Cala la fama, vacilla il morale della capitale.|Заколот невдоволених потряс палац! Слава падає, настрої в столиці хитаються.|การรัฐประหารของกลุ่มไม่พอใจสะเทือนราชสำนัก! ชื่อเสียงลดลงและขวัญเมืองหลวงสั่นคลอน|هزّ انقلاب الفصائل الساخطة القصر! تنخفض الشهرة ويتزعزع معنويات العاصمة.`
};
MG().addDict(YD); window.__YUHAK1207_DICT = YD;
const L = (k, o) => MG().L(k, o);

/* ---- 유학 트리: 분야 「유학」을 사회 갈래에 붙이고 기술 3개를 더한다 ---- */
if (typeof FIELD_N !== 'undefined') FIELD_N.yuhak = L('yh_lane');
if (typeof FIELD_CAT !== 'undefined') FIELD_CAT.yuhak = 'soc';
if (typeof TCATS !== 'undefined') { const soc = TCATS.find(c => c[0] === 'soc'); if (soc && Array.isArray(soc[2]) && soc[2].indexOf('yuhak') < 0) soc[2].push('yuhak'); }
if (!CHAINS.yuhak) CHAINS.yuhak = [];
const ids = ['yuhak_1', 'yuhak_2', 'yuhak_3'];
// 12/11 설계4: 학비 = max(위 COST, 그 단계 기술 연구비) — techcost1211.js 가 있으면(공짜 기술 막기, 마스터 결정)
function costOf(n) { const base = COST[n - 1]; try { const TC = window.TechCost1211; const t = TECH[ids[n - 1]]; if (TC && typeof TC.yuhakFee === 'function' && t) return TC.yuhakFee(t, base); } catch (e) { } return base; }
const eraN = t => (typeof ERA_N !== 'undefined' && ERA_N[t]) || '';
for (let i = 0; i < MAX_LV; i++) {
  if (TECH[ids[i]]) continue;
  const t = Object.assign({ id: ids[i], n: L('yh_n' + (i + 1)), f: ['yuhak'], t: i + 1, lv: 0, lane: 'yuhak', cat: 'soc', req: i ? [ids[i - 1]] : [], yuhak: i + 1,
    d: eraN(i + 1) + ' · ' + L('yh_lane') + ' — ' + L('yh_d' + (i + 1)) }, TECH_FX[i]);
  TECHS.push(t); TECH[t.id] = t; CHAINS.yuhak.push(t.id);
}
// 일반 연구(열흘)로는 못 한다 — 서원의 「유학 연구」로만 완성된다
if (typeof techAvailable === 'function' && !techAvailable.__yh1207) {
  const _ta = techAvailable;
  const w = function (p, t) { if (t && t.yuhak) return false; return _ta.apply(this, arguments); };
  w.__yh1207 = true; window.techAvailable = techAvailable = w;
}

/* ---- 상태 ---- */
function st() {
  if (typeof G === 'undefined' || !G) return null;
  if (!G.butterfly || typeof G.butterfly !== 'object') G.butterfly = {};
  if (!G.butterfly.yuhak || typeof G.butterfly.yuhak !== 'object') G.butterfly.yuhak = {};
  const s = G.butterfly.yuhak;
  if (typeof s.cur !== 'number') s.cur = 0;          // 연구 중인 단계(0 = 없음)
  if (typeof s.left !== 'number') s.left = 0;        // 남은 개월
  if (typeof s.courtAt !== 'number') s.courtAt = -999;
  if (typeof s.lord !== 'number') s.lord = 0;        // 공포 군주 알림을 했는가
  return s;
}
const P = () => (typeof G !== 'undefined' && G ? G.p : null);
const have = id => { const p = P(); return !!(p && Array.isArray(p.techs) && p.techs.indexOf(id) >= 0); };
const level = () => { let n = 0; for (let i = 0; i < MAX_LV; i++) if (have(ids[i])) n = i + 1; return n; };
const stat = k => { try { return typeof eff === 'function' ? (Number(eff(k)) || 0) : 0; } catch (e) { return 0; } };
const monthIdx = () => (G.y || 0) * 12 + (G.m || 0);
const news = s => { try { if (G && Array.isArray(G.news)) G.news.push(s); } catch (e) {} };
const rnd = Math.random;

/* 한 단계 개월 수: 지력이 높을수록 짧고, 지력 INT_FULL 이상이면 INT_SHORTEN_MAX 개월 단축 */
function monthsFor() { return Math.max(MIN_MONTHS, Math.round(BASE_MONTHS - INT_SHORTEN_MAX * Math.min(1, Math.max(0, stat('int')) / INT_FULL))); }
function winRate() {
  if (level() >= 3) return WIN_FULL;
  return Math.max(WIN_MIN, Math.min(WIN_FULL - 0.05, WIN_BASE + WIN_PER_LV * level() + WIN_PER_INT * stat('int')));
}
function hintOn() { return level() >= HINT_LV; }
function feared() { const p = P(); return !!(p && (p.fear || 0) >= FEAR_LORD); }
function coupMult() { return feared() ? COUP_MULT_FEAR : 1; }

/* ---- 연구 시작/진행 ---- */
async function startStudy() {
  const s = st(), p = P(); if (!s || !p) return;
  const lv = level(); if (s.cur || lv >= MAX_LV) return;
  const next = lv + 1, c = costOf(next), m = monthsFor();
  if ((p.money || 0) < c) { await say(L('yh_nomoney', { c })); return; }
  p.money -= c; s.cur = next; s.left = m;
  const msg = L('yh_started', { n: L('yh_n' + next), m }); news(msg); await say(msg);
}
function finishStudy() {
  const s = st(), p = P(); if (!s || !p || !s.cur) return;
  const t = TECH[ids[s.cur - 1]]; s.cur = 0; s.left = 0;
  if (t && !have(t.id)) { try { if (typeof finishTech === 'function') finishTech(t, true); else { p.techs.push(t.id); } } catch (e) { console.error(e); if (!have(t.id)) p.techs.push(t.id); } }
  if (t) news('!' + L('yh_done', { n: t.n }));
}
function studyButton() {
  const s = st(), lv = level();
  if (s.cur) return { l: L('yh_btn_prog', { n: L('yh_n' + s.cur), m: s.left }), fn: async () => { await say(L('yh_btn_prog', { n: L('yh_n' + s.cur), m: s.left })); } };
  if (lv >= MAX_LV) return { l: L('yh_btn_all'), fn: async () => { await say(L('yh_btn_all')); } };
  return { l: L('yh_btn_go', { n: L('yh_n' + (lv + 1)), m: monthsFor(), c: costOf(lv + 1) }), fn: startStudy };
}

/* ---- 명분 배틀 ---- */
// 12/08 외부 검토 1-1(설계7): useDay 는 검사만 하므로, 명분 배틀에 들어갔으면(useDay 통과) 끝에 하루·체력을 쓴다
let courtSpend = false;
async function courtBattle() { courtSpend = false; try { return await courtBattle0(); } finally { if (courtSpend && typeof spend === 'function') await spend(1, COURT_DAY_STAMINA); } }
async function courtBattle0() {
  const s = st(), p = P(); if (!s || !p || !G.king) return;
  if (monthIdx() - s.courtAt < 1) { await say(L('yh_wait')); return; }
  const pol = POLICIES[Math.floor(rnd() * POLICIES.length)], pn = L(pol.k), rate = winRate();
  const k = await ask(L('yh_ask', { p: pn, r: Math.round(rate * 100) }), [L('yh_fight'), L('yh_yield')]);
  if (k !== 0) { await say(L('yh_dropped')); return; }
  if (!(await useDay(COURT_DAY_STAMINA))) return;
  courtSpend = true;
  s.courtAt = monthIdx();
  let win = null;                                           // null = 건너뜀(확률 판정)
  const gw = window.Gwageo1207, sess = MG().session({ title: L('yh_court') });
  if (sess && gw && typeof gw.loadBank === 'function') {
    const bank = await gw.loadBank('yu');
    if (bank.length) {
      const pool = bank.slice().sort(() => rnd() - 0.5); let qi = 0;
      const atk = BT_ATK_BASE + stat('int') * BT_ATK_PER_INT;
      const rowItem = (row, hint) => { const ord = [1, 2, 3].sort(() => rnd() - 0.5); const it = { q: row[0], opts: ord.map(x => row[x]), right: ord.indexOf(1), hint: hint ? (row[4] || '') : '', struck: -1 }; if (hint) { const w = [0, 1, 2].filter(i => i !== it.right); it.struck = w[Math.floor(rnd() * w.length)]; } return it; };
      const r = await MG().battle(sess, {
        me: { hp: BT_ME_HP, atk, def: 0 }, foes: [{ name: L('yh_minister'), hp: BT_FOE.hp, atk: BT_FOE.atk }],
        moves: BT_MOVES.map(m => ({ label: L(m.label), desc: L(m.desc), mult: m.mult, flat: 0, guard: !!m.guard })),
        nextQ: () => (qi < pool.length ? rowItem(pool[qi++], hintOn()) : null),
        limitSec: 15, hint: true, hintLabel: L('hint'), turnLimit: BT_TURN_LIMIT, intro: L('yh_ask', { p: pn, r: Math.round(rate * 100) })
      });
      if (r) win = r.beaten >= 1;
    }
    sess.close();
  } else if (sess) sess.close();
  // 최종 승패: 배틀을 이기면 승리. 지거나 건너뛰면 승률(rate)에 맞춘 보정 굴림. 승률 90%(유학 완성)면 배틀을 져도 대부분 구제된다.
  const extra = Math.max(0, Math.min(1, (rate - BATTLE_WIN_P) / (1 - BATTLE_WIN_P)));
  const rescue = Math.min(RESCUE_MAX, extra * RESCUE_MULT), skipRate = Math.min(rate, SKIP_Q + (1 - SKIP_Q) * rescue - SKIP_BELOW);
  const won = win === true ? true : (win === false ? rnd() < rescue : rnd() < skipRate);
  if (won) { E('court_win'); enact(pol); p.fame = (p.fame || 0) + WIN_FAME; const m = L('yh_win', { p: pn, f: WIN_FAME }); news(m); await say(m); return; }
  await say(L('yh_lose'));
  const q = await ask(L('yh_ask', { p: pn, r: Math.round(rate * 100) }), [L('yh_push'), L('yh_yield')]);
  if (q === 0) {
    enact(pol); resent(); const m = L('yh_pushed'); news('!' + m); await say(m);
  } else await say(L('yh_dropped'));
}
function ownedCities() { try { return Object.values(G.cities || {}).filter(c => c && c.owner === 'player'); } catch (e) { return []; } }
function enact(pol) {
  const p = P();
  if (pol.money) p.money = (p.money || 0) + pol.money;
  for (const c of ownedCities()) {
    if (pol.biz) c.biz = Math.max(0, Math.min(100, (c.biz || 0) + pol.biz));
    if (pol.edu) c.edu = Math.max(0, Math.min(100, (c.edu || 0) + pol.edu));
  }
}
function resent() {                                        // 지고도 밀어붙이면 반감↑ · 충성↓
  const p = P();
  for (const c of ownedCities()) c.mind = Math.max(0, (c.mind || 50) - PUSH_RESENT_MIND);
  try { if (typeof addHope === 'function') addHope(PUSH_HOPE, ''); else p.hope = Math.max(0, (p.hope || 0) + PUSH_HOPE); } catch (e) {}
  if (Array.isArray(G.ret)) G.ret.forEach(r => { r.loy = Math.max(0, Math.min(100, (r.loy || 0) + PUSH_LOY)); });
}

/* ---- 숙청 → 공포 군주 ---- */
async function purge() {
  const p = P(); if (!p || !G.king) return;
  const list = (Array.isArray(G.ret) ? G.ret.slice() : []).sort((a, b) => (a.loy || 0) - (b.loy || 0)).slice(0, PURGE_CHOICES);
  if (!list.length) { await say(L('yh_purge_none')); return; }
  const k = await ask(L('yh_purge_ask'), list.map(r => r.n + ' (' + (r.loy || 0) + ')').concat([L('yh_cancel')]));
  if (typeof k !== 'number' || k < 0 || k >= list.length) return;
  const victim = list[k];
  G.ret.splice(G.ret.indexOf(victim), 1);
  try { Object.values(G.cities || {}).forEach(c => { if (c && c.gov === victim.id) c.gov = null; }); } catch (e) {}
  G.ret.forEach(r => { r.loy = Math.max(0, Math.min(100, (r.loy || 0) + PURGE_OTHER_LOY)); });
  try { if (typeof addFear === 'function') addFear(PURGE_FEAR, ''); else p.fear = (p.fear || 0) + PURGE_FEAR; } catch (e) {}
  try { if (typeof addHope === 'function') addHope(PURGE_HOPE, ''); } catch (e) {}
  E('purge'); const m = L('yh_purged', { n: victim.n, f: PURGE_FEAR }); news('!' + m); await say(m);
  const s = st();
  if (s && feared() && !s.lord) { s.lord = 1; const m2 = L('yh_lord'); news('!' + m2); await say(m2); }
}

/* ---- 달마다: 연구 진행 · 쿠데타 ---- */
function monthlyYu() {
  const s = st(), p = P(); if (!s || !p) return;
  if (s.cur) { s.left -= 1; if (s.left <= 0) finishStudy(); }
  if (s.lord && !feared()) s.lord = 0;
  if (!G.king || !Array.isArray(G.ret) || !G.ret.length) return;
  const avg = G.ret.reduce((a, r) => a + (r.loy || 0), 0) / G.ret.length;
  const prob = Math.min(COUP_MAX, (COUP_BASE + Math.max(0, COUP_LOY_REF - avg) / COUP_LOY_DIV) * coupMult());
  if (rnd() < prob) {
    const defend = (p.hope || 0) + (p.fear || 0) * 0.5;
    if (rnd() * 100 < Math.min(90, 30 + defend / 2)) news('!' + L('yh_coup_ok'));
    else {
      p.fame = Math.max(0, (p.fame || 0) - COUP_FAME_LOSS);
      const cap = G.cities && G.cities[CAPITAL_ID]; if (cap) cap.mind = Math.max(0, (cap.mind || 50) - COUP_CAPITAL_MIND_LOSS);
      news('!' + L('yh_coup_bad'));
    }
  }
}
if (typeof monthly === 'function' && !monthly.__yh1207) {
  const _mo = monthly;
  const w = function () { const r = _mo.apply(this, arguments); const go = () => { try { monthlyYu(); } catch (e) { console.error(e); } };
    if (r && typeof r.then === 'function') return r.then(v => { go(); return v; }); go(); return r; };
  w.__yh1207 = true; window.monthly = monthly = w;
}

/* ---- 버튼: 서원·학당 = 유학 연구 / 관아(왕일 때) = 명분 배틀 · 숙청 ---- */
if (typeof bActions === 'function' && !bActions.__yh1207) {
  const _ba = bActions;
  const w = function (id, c) {
    const A = _ba.apply(this, arguments);
    try {
      if (Array.isArray(A) && st()) {
        if (id === 'academy' || id === 'school') A.push(studyButton());
        if (id === 'gwana' && G.king) { A.push({ l: L('yh_court'), fn: courtBattle }); A.push({ l: L('yh_purge'), fn: purge }); }
      }
    } catch (e) { console.error(e); }
    return A;
  };
  w.__yh1207 = true; window.bActions = bActions = w;
}

/* ---- 월초 회의 안건(설계3 API: CouncilAgenda1207.add) — 왕일 때, 이번 달 조정 논쟁을 아직 안 했으면 명분 배틀 안건이 올라온다 ---- */
MG().addDict({
 yh_council:`대신들이 정책을 두고 갑론을박한다. 명분 배틀로 결판을 내겠는가? (승산 {r}%)|The ministers argue over policy. Settle it with a debate of principle? (win chance {r}%)|大臣たちが政策をめぐって議論している。名分論争で決着をつけるか？（勝算{r}％）|大臣们为政策争论不休。要以名分之争来决断吗？（胜算{r}%）|大臣們為政策爭論不休。要以名分之爭來決斷嗎？（勝算{r}%）|Los ministros discuten la política. ¿La zanjas con un debate de principios? (probabilidad {r} %)|Os ministros discutem a política. Resolver com um debate de princípios? (chance {r}%)|Die Minister streiten über die Politik. Per Grundsatzdebatte entscheiden? (Siegchance {r} %)|Les ministres débattent de la politique. Trancher par un débat de principe ? (chances {r} %)|Министры спорят о политике. Решить спор о принципах? (шанс {r}%)|Các đại thần tranh cãi về chính sách. Phân xử bằng tranh biện danh phận? (tỉ lệ thắng {r}%)|Para menteri berdebat soal kebijakan. Selesaikan dengan debat prinsip? (peluang menang {r}%)|Bakanlar politikayı tartışıyor. İlke tartışmasıyla karara bağlansın mı? (kazanma şansı %{r})|Ministrowie spierają się o politykę. Rozstrzygnąć debatą o zasadach? (szansa {r}%)|I ministri discutono la politica. Decidere con un dibattito di principio? (probabilità {r}%)|Міністри сперечаються про політику. Вирішити суперечкою про принципи? (шанс {r}%)|เหล่าเสนาบดีถกเถียงเรื่องนโยบาย จะตัดสินด้วยการโต้วาทีหลักธรรมไหม? (โอกาสชนะ {r}%)|يتجادل الوزراء حول السياسة. هل تحسمها بمناظرة المبادئ؟ (فرصة الفوز {r}%)`
});
{
  const CA = window.CouncilAgenda1207 = window.CouncilAgenda1207 || { providers: [], add(fn) { if (typeof fn === 'function' && this.providers.indexOf(fn) < 0) this.providers.push(fn); return this; } };
  CA.add(() => {
    try {
      const s = st(); if (!s || !G.king || !P() || monthIdx() - s.courtAt < 1) return [];
      return [{ id: 'yh_court', body: L('yh_council', { r: Math.round(winRate() * 100) }), buttons: [{ label: L('yh_fight'), fn: () => { courtBattle(); } }] }];
    } catch (e) { return []; }
  });
}

window.Yuhak1207 = { state: st, level, hintOn, winRate, monthsFor, coupMult, feared, startStudy, courtBattle, purge, monthly: monthlyYu,
  consts: { MAX_LV, HINT_LV, BASE_MONTHS, INT_SHORTEN_MAX, INT_FULL, COST, WIN_FULL, FEAR_LORD, COUP_MULT_FEAR } };
})();
