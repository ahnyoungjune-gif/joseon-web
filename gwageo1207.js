/* ==== gwageo1207.js (12/07 사용자): 과거를 미니게임으로 — 공통 틀(minigame1207.js) 사용
   갑오개혁(1894) 전: 문과 = 유학 배틀(응시자 둘 → 시관, 문제 맞히면 경전 인용·사례·반박으로 공격, 틀리면 논리가 깎임)
                      무과 = 목전·철전·기사·기창 (활쏘기 타이밍·움직이는 과녁·창 반응)
   갑오개혁 뒤: 문·무 과거는 메뉴에서도 사라진다. 임금이 「실학전시 시행」·「조총 시험 시행」을 하면 다시 열린다.
                      실학전시 = 상식·과학·시사 + 셈(무작위 생성) 3지선다 · 조총 시험 = 장전 순서 + 거리별 과녁 3발
   결과: 급제 = 기존 문과와 같음(gwPass 깃발 · 명성 +30 → 관직 첫 승진 조건), 장원 = 급제 + 명성 덤. 무관 벼슬 길은 따로 없어 무과·조총도 같은 gwPass 를 준다.
   힌트: 유학 테크 넷(서당 교육·성균관·집현전·규장각)을 모두 익히면 3지선다마다 오답 하나를 지우고 힌트 글을 보인다 — 판정은 window.Gwageo1207.hintOn() 한 곳.
   서원: 「과거 공부(연습)」 — 스승(훈장·유생 출신 학자·이름난 대학자/실학자)에게 수업료를 내고 연습. 비싼 스승일수록 힌트가 잦고 지력이 더 오른다. 상금·명성 없음.
   「건너뛰기」 = 기존 확률 판정. 체험판(DEMO)에서는 문과 배틀·무과를 넣지 않고 실학전시·조총·서원 실학 연습만.
   문제 은행: qb1207/yu_xx.js(유학 37) · sil_xx.js(실학 31) — 지금 언어 파일만 필요할 때 불러온다. 셈 문제는 여기서 만든다.
   minigame1207.js · mgtext1207.js 뒤에 불러야 한다. */
(function () {
'use strict';
const MG = () => window.Minigame1207;
const L = (k, o) => (MG() ? MG().L(k, o) : k);

/* ---------- 상수 ---------- */
const YUHAK_TECHS = ['edu_1_1', 'edu_1_2', 'edu_2_0', 'edu_2_1'];
const EXAM_DAYS = 1;
const EXAM_STAMINA = 10;
const INT_GROW_TIMES = 1;
const STR_GROW_TIMES = 1;
const FAME_PASS = 30;
const FAME_TOP_BONUS = 20;
const LEGACY_PASS = 95;
const LEGACY_SUB_DIV = 4;
const LEGACY_RAND_MAX = 30;
const PCT = 100;
const STAT_MAX = 100;
const TIME_BASE_SEC = 15;
const INT_PER_BONUS_SEC = 10;
const TIME_BONUS_MAX_SEC = 10;
const OPTION_COUNT = 3;
// 문과 유학 배틀
const BT_ME_HP = 100;
const BT_ATK_BASE = 18;
const BT_ATK_PER_INT = 0.3;
const BT_DEF_PER_CHA = 0.004;
const BT_DEF_MAX = 0.5;
const BT_CASE_PER_CHA = 0.25;
const BT_FOES = [{ name: 'foe1', hp: 50, atk: 22, opp: 'rival' }, { name: 'foe2', hp: 70, atk: 28, opp: 'rival' }, { name: 'examiner', hp: 90, atk: 34, opp: 'examiner' }];
const BT_MOVES = [{ label: 'atk_quote', desc: 'atk_quote_d', mult: 1.25 }, { label: 'atk_case', desc: 'atk_case_d', mult: 0.8, chaFlat: true }, { label: 'atk_rebut', desc: 'atk_rebut_d', mult: 0.7, guard: true }];
const BT_TURN_LIMIT = 16;
const BT_TOP_BEATEN = 3;
const BT_PASS_BEATEN = 2;
const BT_TOP_HP_RATIO = 0.5;
// 무과 · 조총
const MUGWA_EVENTS = ['mok', 'jav', 'gisa', 'gichang'];   // 12/08: 철전 → 창던지기
const MARTIAL_PASS = 55;
const MARTIAL_TOP = 85;
const JC_SHOTS = 3;
const INTRO_MS = 1500;
// 실학전시
const SIL_GENERAL = 3;
const SIL_MATH = 2;
const SIL_PASS = 3;
const SIL_TOP = 5;
const OPEN_COST = 3000;
const OPEN_DAYS = 1;
// 서원 과거 공부 (스승 표 — 여기만 바꾸면 된다)
const TUTORS = [
  { label: 't_hun', fee: 20,  grow: 0.5, hint: 0.25, hl: 'h_some' },
  { label: 't_sch', fee: 60,  grow: 0.9, hint: 0.55, hl: 'h_often' },
  { label: 't_mas', labelSil: 't_mas_sil', fee: 150, grow: 1.4, hint: 0.9, hl: 'h_most' }
];
const STUDY_STA = 10;
const STUDY_DAYS = 1;
const STUDY_GROW_MIN = 0.5;
const STUDY_QUIZ_N = 5;
// 셈 문제
const MATH_KINDS = ['calc', 'pct', 'km', 'hr', 'kg', 'ratio'];
const MATH_RANGE = { mulA: [12, 49], mulB: [3, 19], addA: [120, 980], pctN: [2, 40], pctStep: 50, pcts: [10, 20, 25, 50, 75], km: [2, 15], hr: [2, 12], kg: [2, 20], ratA: [2, 6], ratUnit: [3, 15], ratC: [3, 12] };
const KM_M = 1000, HR_MIN = 60, KG_G = 1000;
const WRONG_SPREAD = [0.1, 0.2, 0.5];
const BANK_DIR = 'qb1207/';
const BANK_VER = '1207b';
const FALLBACK_LANGS = ['en', 'ko'];
// 기존 「과거 응시」 버튼 이름 (game.js · game_xx.js) — 다른 모듈이 행동을 감싸 fn 이 바뀌어도 이름으로 찾는다
const MUN_LABELS = new Set(['과거 응시', 'Take the civil exam', '科挙を受ける', '参加科举', '參加科舉', 'Presentarse al examen civil', 'Prestar o exame civil', 'Zur Staatsprüfung antreten', 'Passer l’examen civil', 'Passer l\'examen civil', 'Сдать государственный экзамен', 'Thi khoa cử', 'Mengikuti ujian sipil', 'Devlet memurluğu sınavına gir', 'Przystąp do egzaminu urzędniczego', 'Sostieni l\'esame civile', 'Скласти цивільний іспит', 'เข้าสอบรับราชการ', 'تقدّم لامتحان الخدمة']);

/* ---------- 글 (기존 18개 언어 줄) ---------- */
const D = {
 title:'과거 시험장 · 문과|Civil Service Exam Hall|科挙試験場 · 文科|科举考场 · 文科|科舉考場 · 文科|Sala del examen civil|Sala do exame civil|Prüfungshalle · Zivilexamen|Salle de l’examen civil|Экзаменационный зал · гражданский экзамен|Trường thi · văn khoa|Aula ujian negara · sipil|Sınav salonu · sivil sınav|Sala egzaminu urzędniczego|Sala dell’esame civile|Екзаменаційна зала · цивільний іспит|สนามสอบขุนนาง · ฝ่ายพลเรือน|قاعة امتحان الخدمة المدنية|राजकीय परीक्षा भवन · नागरिक सेवा',
 hint:'유학 통달 힌트|Confucian mastery hint|儒学通達のヒント|儒学通达提示|儒學通達提示|Pista de maestría confuciana|Dica de mestria confuciana|Hinweis der konfuzianischen Meisterschaft|Indice de maîtrise confucéenne|Подсказка знатока конфуцианства|Gợi ý tinh thông Nho học|Petunjuk ahli Konfusianisme|Konfüçyüsçülük ustalığı ipucu|Podpowiedź mistrza konfucjanizmu|Suggerimento da maestro confuciano|Підказка знавця конфуціанства|คำใบ้ผู้เชี่ยวชาญลัทธิขงจื๊อ|تلميح إتقان الكونفوشيوسية|कन्फ़्यूशी विद्या में प्रवीणता का संकेत',
 hinton:'유학 테크 넷을 모두 익혀 문제마다 오답 하나가 지워진다|All four Confucian techs mastered: one wrong answer is struck out each question|儒学テック4つを修め、各問で誤答が1つ消える|已掌握全部四项儒学科技，每题划去一个错误选项|已掌握全部四項儒學科技，每題劃去一個錯誤選項|Dominas las cuatro técnicas confucianas: se tacha una respuesta falsa por pregunta|Domina as quatro técnicas confucianas: uma resposta errada é riscada por pergunta|Alle vier konfuzianischen Techniken gemeistert: pro Frage wird eine falsche Antwort gestrichen|Les quatre techniques confucéennes maîtrisées : une mauvaise réponse est barrée à chaque question|Освоены все четыре конфуцианские технологии: в каждом вопросе вычёркивается один неверный ответ|Đã thông cả bốn kỹ thuật Nho học: mỗi câu gạch bớt một đáp án sai|Keempat teknologi Konfusianisme dikuasai: satu jawaban salah dicoret tiap soal|Dört Konfüçyüs teknolojisi tamam: her soruda bir yanlış şık elenir|Opanowano cztery technologie konfucjańskie: w każdym pytaniu skreśla się jedną złą odpowiedź|Padroneggiate le quattro tecniche confuciane: una risposta sbagliata viene cancellata a ogni domanda|Опановано всі чотири конфуціанські технології: у кожному питанні викреслюється одна хибна відповідь|เชี่ยวชาญเทคโนโลยีขงจื๊อครบสี่ขั้น: ทุกข้อจะตัดคำตอบผิดออกหนึ่งข้อ|أتقنت التقنيات الكونفوشيوسية الأربع: تُشطب إجابة خاطئة في كل سؤال|कन्फ़्यूशी विद्या की चारों तकनीकें सीख ली हैं, इसलिए हर प्रश्न का एक ग़लत उत्तर हटा दिया जाएगा',
 hintoff:'유학 테크(서당 교육·성균관·집현전·규장각)를 모두 익히면 힌트가 나온다|Master all Confucian techs (Village School, Seonggyungwan, Jiphyeonjeon, Gyujanggak) for hints|儒学テック（書堂教育・成均館・集賢殿・奎章閣）を全て修めるとヒントが出る|掌握全部儒学科技（书堂教育·成均馆·集贤殿·奎章阁）后会有提示|掌握全部儒學科技（書堂教育·成均館·集賢殿·奎章閣）後會有提示|Domina todas las técnicas confucianas (escuela de aldea, Seonggyungwan, Jiphyeonjeon, Gyujanggak) para recibir pistas|Domine todas as técnicas confucianas (escola de aldeia, Seonggyungwan, Jiphyeonjeon, Gyujanggak) para ter dicas|Meistere alle konfuzianischen Techniken (Dorfschule, Seonggyungwan, Jiphyeonjeon, Gyujanggak) für Hinweise|Maîtrisez toutes les techniques confucéennes (école de village, Seonggyungwan, Jiphyeonjeon, Gyujanggak) pour des indices|Освойте все конфуцианские технологии (сельская школа, Сонгюнгван, Чипхёнджон, Кюджангак) для подсказок|Thông thạo mọi kỹ thuật Nho học (thư đường, Thành Quân Quán, Tập Hiền Điện, Khuê Chương Các) để có gợi ý|Kuasai semua teknologi Konfusianisme (sekolah desa, Seonggyungwan, Jiphyeonjeon, Gyujanggak) untuk petunjuk|İpucu için tüm Konfüçyüs teknolojilerini (köy okulu, Seonggyungwan, Jiphyeonjeon, Gyujanggak) öğren|Opanuj wszystkie technologie konfucjańskie (szkoła wiejska, Seonggyungwan, Jiphyeonjeon, Gyujanggak), by dostać podpowiedzi|Padroneggia tutte le tecniche confuciane (scuola di villaggio, Seonggyungwan, Jiphyeonjeon, Gyujanggak) per i suggerimenti|Опануйте всі конфуціанські технології (сільська школа, Сонгюнгван, Чіпхьонджон, Кюджангак) для підказок|เรียนเทคโนโลยีขงจื๊อให้ครบ (โรงเรียนหมู่บ้าน ซองกยุนกวาน ชิพฮยอนจอน คยูจังกัก) เพื่อรับคำใบ้|أتقن كل التقنيات الكونفوشيوسية (مدرسة القرية، سونغ‌غيون‌غوان، جيب‌هيون‌جون، غيوجانغ‌غاك) لتحصل على تلميحات|कन्फ़्यूशी विद्या की सभी तकनीकें (ग्राम पाठशाला, सॉंगग्युन्ग्वान, जिफ़्यॉन्जॉन, ग्युजांगगाक) सीखने पर संकेत मिलेंगे',
 gtop:'장원 급제|Top place (Jangwon)|状元及第|状元及第|狀元及第|Primer puesto (Jangwon)|Primeiro lugar (Jangwon)|Bester (Jangwon)|Premier (Jangwon)|Первое место (чанвон)|Đỗ trạng nguyên|Juara pertama (Jangwon)|Birincilik (Jangwon)|Pierwsze miejsce (Jangwon)|Primo posto (Jangwon)|Перше місце (чанвон)|สอบได้ที่หนึ่ง (จังวอน)|المرتبة الأولى (جانغوون)|प्रथम स्थान से उत्तीर्ण',
 gpass:'급제|Passed|及第|及第|及第|Aprobado|Aprovado|Bestanden|Reçu|Сдал|Đỗ|Lulus|Geçti|Zdany|Promosso|Склав|สอบผ่าน|ناجح|उत्तीर्ण',
 gfail:'낙방|Failed|落第|落第|落第|Suspenso|Reprovado|Durchgefallen|Recalé|Провал|Trượt|Gagal|Kaldı|Oblany|Bocciato|Провал|สอบตก|راسب|अनुत्तीर्ण',
 gw_go:'방을 보러 간다|Go see the posted list|榜を見に行く|去看榜|去看榜|Ir a ver la lista|Ver a lista|Zur Aushangliste|Voir la liste affichée|Пойти смотреть списки|Đi xem bảng|Lihat pengumuman|Listeye bak|Zobacz listę|Vai a vedere l’elenco|Подивитися списки|ไปดูประกาศผล|اذهب لرؤية القائمة|परिणाम सूची देखने जाएँ',
 disguise:'(갓을 눌러쓰고 남장을 한 채 과거장에 들어섰다...)|(Pulling a gat low over your eyes and dressed as a man, you entered the exam hall...)|（笠を目深にかぶり男装して科挙の試験場に入った……）|（压低斗笠，女扮男装走进了考场……）|（壓低斗笠，女扮男裝走進了考場……）|(Con el gat calado y vestida de hombre, entras en la sala del examen...)|(Com o gat bem baixo e vestida de homem, você entra na sala do exame...)|(Den Gat tief ins Gesicht gezogen und als Mann verkleidet betrittst du die Prüfungshalle...)|(Le gat enfoncé sur les yeux et déguisée en homme, vous entrez dans la salle d’examen...)|(Надвинув кат на глаза и переодевшись мужчиной, ты вошла в экзаменационный зал...)|(Kéo thấp nón gat, cải trang nam nhi, bạn bước vào trường thi...)|(Menurunkan gat menutupi mata dan menyamar sebagai pria, kau memasuki aula ujian...)|(Gat’ı gözlerine indirip erkek kılığında sınav salonuna girdin...)|(Nasunąwszy gat na oczy i przebrana za mężczyznę, wchodzisz do sali egzaminacyjnej...)|(Calato il gat sugli occhi e travestita da uomo, entri nella sala d’esame...)|(Насунувши кат на очі й перевдягнувшись чоловіком, ти увійшла до екзаменаційної зали...)|(ดึงหมวกกัดลงปิดตาและแต่งกายเป็นชาย คุณก้าวเข้าสนามสอบ...)|(أنزلتِ القبعة على عينيك وتنكّرتِ في زي رجل، ودخلتِ قاعة الامتحان...)|(गात टोपी नीचे खींचकर, पुरुष वेश में परीक्षा भवन में प्रवेश किया...)',
 pass:'급제! 방에 {name}의 이름이 붙었다. 명성 +{f}|Passed! {name}’s name is posted on the board. Fame +{f}|及第！榜に{name}の名が貼り出された。名声+{f}|及第！榜上贴出了{name}的名字。名声+{f}|及第！榜上貼出了{name}的名字。名聲+{f}|¡Aprobado! El nombre de {name} aparece en la lista. Fama +{f}|Aprovado! O nome de {name} está na lista. Fama +{f}|Bestanden! {name}s Name hängt an der Liste. Ruhm +{f}|Reçu ! Le nom de {name} est affiché. Renom +{f}|Сдал! Имя {name} вывешено в списке. Слава +{f}|Đỗ rồi! Tên {name} đã lên bảng. Danh tiếng +{f}|Lulus! Nama {name} terpampang di papan. Ketenaran +{f}|Geçti! {name} adı listeye asıldı. Şöhret +{f}|Zdany! Imię {name} wisi na liście. Sława +{f}|Promosso! Il nome di {name} è affisso. Fama +{f}|Склав! Ім’я {name} вивішено в списку. Слава +{f}|สอบผ่าน! ชื่อ {name} ขึ้นป้ายประกาศแล้ว ชื่อเสียง +{f}|نجحت! عُلّق اسم {name} على اللوحة. الشهرة +{f}|उत्तीर्ण! सूची में {name} का नाम आया। प्रतिष्ठा +{f}',
 top:'장원 급제! 임금이 어사화를 내리고 방 맨 위에 {name}의 이름이 붙었다. 명성 +{f}|Top place! The king grants the paper flower of honor, and {name} heads the list. Fame +{f}|状元及第！王が御賜花を賜り、榜の一番上に{name}の名が貼られた。名声+{f}|状元及第！国王赐下御赐花，{name}的名字高居榜首。名声+{f}|狀元及第！國王賜下御賜花，{name}的名字高居榜首。名聲+{f}|¡Primer puesto! El rey otorga la flor de honor y {name} encabeza la lista. Fama +{f}|Primeiro lugar! O rei concede a flor de honra e {name} lidera a lista. Fama +{f}|Bester! Der König verleiht die Ehrenblume, {name} steht ganz oben. Ruhm +{f}|Premier ! Le roi remet la fleur d’honneur et {name} est en tête de liste. Renom +{f}|Первое место! Король жалует цветок почёта, {name} — первым в списке. Слава +{f}|Trạng nguyên! Vua ban hoa ngự tứ, tên {name} đứng đầu bảng. Danh tiếng +{f}|Juara pertama! Raja menganugerahkan bunga kehormatan, {name} di puncak daftar. Ketenaran +{f}|Birinci! Kral onur çiçeğini verdi, {name} listenin başında. Şöhret +{f}|Pierwsze miejsce! Król nadaje kwiat honoru, {name} na czele listy. Sława +{f}|Primo posto! Il re concede il fiore d’onore e {name} guida l’elenco. Fama +{f}|Перше місце! Король дарує квітку шани, {name} — першим у списку. Слава +{f}|ได้ที่หนึ่ง! พระราชาพระราชทานดอกไม้เกียรติยศ ชื่อ {name} อยู่บนสุดของป้าย ชื่อเสียง +{f}|المرتبة الأولى! منحك الملك زهرة الشرف، واسم {name} يتصدّر القائمة. الشهرة +{f}|प्रथम स्थान! महाराज ने सम्मान का पुष्प प्रदान किया और सूची के शीर्ष पर {name} का नाम आया। प्रतिष्ठा +{f}',
 fail:'낙방이다. 내년에 다시 보자.|Failed. Try again next year.|落第だ。来年また受けよう。|落第了。明年再考吧。|落第了。明年再考吧。|Suspendido. Inténtalo el año que viene.|Reprovado. Tente de novo no ano que vem.|Durchgefallen. Nächstes Jahr wieder.|Recalé. Réessayez l’an prochain.|Провал. Попробуй в следующем году.|Trượt rồi. Sang năm thi lại.|Gagal. Coba lagi tahun depan.|Kaldın. Seneye tekrar dene.|Oblany. Spróbuj za rok.|Bocciato. Riprova l’anno prossimo.|Провал. Спробуй наступного року.|สอบตก ปีหน้าค่อยลองใหม่|رسبت. حاول العام القادم.|अनुत्तीर्ण। अगले वर्ष फिर प्रयास करें।',
 examiner:'시관|Examiner|試官|考官|考官|Examinador|Examinador|Prüfer|Examinateur|Экзаменатор|Quan trường|Penguji|Sınav görevlisi|Egzaminator|Esaminatore|Екзаменатор|ผู้คุมสอบ|الممتحن|परीक्षक',
 abolished:'갑오개혁으로 과거제가 없어졌다. 더는 과거를 볼 수 없다.|The Gabo Reform abolished the exam system. No more exams can be taken.|甲午改革で科挙制が廃止された。もう科挙は受けられない。|甲午改革废除了科举制，再也不能应试了。|甲午改革廢除了科舉制，再也不能應試了。|La Reforma Gabo abolió los exámenes. Ya no se pueden presentar.|A Reforma Gabo aboliu os exames. Não é mais possível prestá-los.|Die Gabo-Reform hat die Prüfungen abgeschafft. Keine Prüfung mehr möglich.|La réforme Gabo a aboli les examens. Plus possible de les passer.|Реформы Кабо отменили экзамены. Сдавать больше нельзя.|Cải cách Giáp Ngọ đã bãi bỏ khoa cử. Không thể đi thi nữa.|Reformasi Gabo menghapus ujian negara. Tak bisa ujian lagi.|Gabo Reformu sınav sistemini kaldırdı. Artık sınava girilemez.|Reforma Gabo zniosła egzaminy. Nie można już ich zdawać.|La riforma Gabo ha abolito gli esami. Non si possono più sostenere.|Реформи Кабо скасували іспити. Складати більше не можна.|การปฏิรูปคาโบยกเลิกระบบสอบแล้ว ไม่สามารถสอบได้อีก|ألغى إصلاح غابو نظام الامتحانات. لم يعد ممكنًا التقدّم.|गाबो सुधारों से राजकीय परीक्षा व्यवस्था समाप्त हो गई। अब यह परीक्षा नहीं दी जा सकती।'
};

/* ---------- 도우미 ---------- */
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
function shuffle(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = b[i]; b[i] = b[j]; b[j] = t; } return b; }
function stat(k) { try { return typeof eff === 'function' ? (Number(eff(k)) || 0) : 0; } catch (e) { return 0; } }
const P = () => (typeof G !== 'undefined' && G ? G.p : null);
// 체험판 판별: 웹 외국어 번들에도 DEMO 설정({years:5})이 있어, 2년 이하일 때만 체험판으로 본다
const TRIAL_MAX_YEARS = 2;
const TRIAL = () => !!(window.DEMO && window.DEMO.years && window.DEMO.years <= TRIAL_MAX_YEARS);
const reformed = () => !!(typeof G !== 'undefined' && G && G.flags && G.flags.noGwageo);
const isKing = () => !!(typeof G !== 'undefined' && G && G.king);
function playerTechs() { const p = P(); return (p && Array.isArray(p.techs)) ? p.techs : []; }
// 힌트 판정은 이 함수 하나뿐 — 새 유학 트리(초급유학 → 중급유학 → 상급유학)가 생기면 이 함수만 바꾼다
function hintOn() { if (window.Yuhak1207 && typeof window.Yuhak1207.hintOn === 'function') return !!window.Yuhak1207.hintOn(); const t = playerTechs(); return YUHAK_TECHS.every(id => t.includes(id)); }   // 12/07 설계5: 새 유학 트리(상급, 체험판은 중급) 판정. 트리 모듈이 없으면 옛 판정
function timeLimitSec() { return TIME_BASE_SEC + Math.min(TIME_BONUS_MAX_SEC, Math.floor(stat('int') / INT_PER_BONUS_SEC)); }
function legacy(a, b) { return stat(a) + stat(b) / LEGACY_SUB_DIV + R(0, LEGACY_RAND_MAX) >= LEGACY_PASS ? 'pass' : 'fail'; }
const who = () => (typeof npcOf === 'function' ? npcOf(L('examiner')) : null);

/* ---------- 문제 은행 (언어별 파일을 필요할 때 불러온다) ---------- */
const loading = {};
function loadScript(src) { return new Promise(res => { const sc = document.createElement('script'); sc.src = src; sc.charset = 'utf-8'; sc.onload = () => res(true); sc.onerror = () => res(false); document.head.appendChild(sc); }); }
/* 제미나이 검토 3-1(12/08): 유학 문제 은행(yu_XX.js 37문제, 18개 언어 같은 순서)에서 그 해에 아직 없던 인물·책·사건 문제를 거른다.
   번호 = 문제 줄 번호(0부터). 값 = 출제 가능한 가장 이른 해. 고전·제도(경전·성균관·향교·과거 용어·정도전 등)는 늘 출제 */
const YU_MIN_Y = { 6: 1543, 7: 1568, 8: 1575, 9: 1485, 10: 1485, 22: 1566, 23: 1674, 24: 1446, 25: 1776, 26: 1818, 27: 1783, 28: 1778, 29: 1517, 34: 1577 };
function filterBank(kind, rows) {
  if (kind !== 'yu' || !Array.isArray(rows)) return rows;
  const y = (typeof G !== 'undefined' && G && G.y) || 9999;
  const out = rows.filter((r, i) => !(YU_MIN_Y[i] && y < YU_MIN_Y[i]));
  return out.length >= 8 ? out : rows;
}
async function loadBank(kind) {
  const QB = () => window.QB1207 || {};
  const cur = (MG() && MG().pickLang('ko|en|ja|zh-CN|zh-TW|es|pt|de|fr|ru|vi|id|tr|pl|it|uk|th|ar')) || 'ko';
  for (const lg of [cur].concat(FALLBACK_LANGS)) {
    const key = lg + ':' + kind;
    if (Array.isArray(QB()[key]) && QB()[key].length) return filterBank(kind, QB()[key]);
    if (!loading[key]) loading[key] = loadScript(BANK_DIR + kind + '_' + lg + '.js?v=' + BANK_VER);
    await loading[key];
    if (Array.isArray(QB()[key]) && QB()[key].length) return filterBank(kind, QB()[key]);
  }
  return [];
}
function rowItem(row, hint) {
  const order = shuffle([1, 2, 3]);
  const it = { q: row[0], opts: order.map(k => row[k]), right: order.indexOf(1), hint: row[4] || '', struck: -1 };
  if (hint) { const w = [0, 1, 2].filter(i => i !== it.right); it.struck = w[R(0, w.length - 1)]; } else it.hint = '';
  return it;
}
function wrongNums(ans) {
  const out = new Set();
  let guard = 0;
  while (out.size < OPTION_COUNT - 1 && guard++ < PCT) {
    const sp = WRONG_SPREAD[R(0, WRONG_SPREAD.length - 1)];
    const d = Math.max(1, Math.round(ans * sp)) * (Math.random() < 0.5 ? -1 : 1);
    const v = ans + d; if (v > 0 && v !== ans) out.add(v);
  }
  while (out.size < OPTION_COUNT - 1) out.add(ans + out.size + 1);
  return [...out];
}
function mathItem(hint) {
  const k = MATH_KINDS[R(0, MATH_KINDS.length - 1)], M = MATH_RANGE;
  let q, ans, h = L('m_hint');
  if (k === 'calc') { const a = R(M.mulA[0], M.mulA[1]), b = R(M.mulB[0], M.mulB[1]), c = R(M.addA[0], M.addA[1]); ans = a * b + c; q = L('m_calc', { e: `${a} × ${b} + ${c}` }); }
  else if (k === 'pct') { const n = R(M.pctN[0], M.pctN[1]) * M.pctStep, p = M.pcts[R(0, M.pcts.length - 1)]; ans = n * p / PCT; q = L('m_pct', { n, p }); }
  else if (k === 'km') { const v = R(M.km[0], M.km[1]); ans = v * KM_M; q = L('m_km', { k: v }); h = L('m_hint_unit'); }
  else if (k === 'hr') { const v = R(M.hr[0], M.hr[1]); ans = v * HR_MIN; q = L('m_hr', { h: v }); h = L('m_hint_unit'); }
  else if (k === 'kg') { const v = R(M.kg[0], M.kg[1]); ans = v * KG_G; q = L('m_kg', { k: v }); h = L('m_hint_unit'); }
  else { const a = R(M.ratA[0], M.ratA[1]), u = R(M.ratUnit[0], M.ratUnit[1]), c = R(M.ratC[0], M.ratC[1]); ans = u * c; q = L('m_ratio', { a, b: u * a, c }); h = L('m_hint_ratio'); }
  return rowItem([q, String(ans)].concat(wrongNums(ans).map(String), [h]), hint);
}

/* ---------- 결과 반영 ---------- */
async function grant(grade, growKey) {
  const p = P(); if (!p) return;
  if (grade === 'top' || grade === 'pass') {
    G.flags = G.flags || {}; G.flags.gwPass = 1; p.flags_gw = 1;
    const f = FAME_PASS + (grade === 'top' ? FAME_TOP_BONUS : 0);
    p.fame = (p.fame || 0) + f;
    await say(L(grade === 'top' ? 'top' : 'pass', { name: p.name || '', f }), who());
  } else await say(L('fail'));
  if (typeof grow === 'function') grow(growKey, growKey === 'int' ? INT_GROW_TIMES : STR_GROW_TIMES);
  await spend(EXAM_DAYS, EXAM_STAMINA);
}
const gradeName = g => L(g === 'top' ? 'gtop' : g === 'pass' ? 'gpass' : 'gfail');
async function enter(field) {
  const p = P(); if (!p) return false;
  if (!(await useDay(EXAM_STAMINA))) return false;
  p[field] = G.y;
  if (p.sex === 'f') await say(L('disguise'));
  return true;
}

/* ---------- 문과 유학 배틀 ---------- */
function battleSetup(bank, hintFn, hintLabel) {
  const pool = shuffle(bank); let qi = 0;
  const atk = BT_ATK_BASE + stat('int') * BT_ATK_PER_INT, cha = stat('cha');
  return {
    me: { hp: BT_ME_HP, atk, def: Math.min(BT_DEF_MAX, cha * BT_DEF_PER_CHA) },
    foes: BT_FOES.map(f => ({ name: L(f.name), hp: f.hp, atk: f.atk, opp: f.opp })),
    moves: BT_MOVES.map(m => ({ label: L(m.label), desc: L(m.desc), mult: m.mult, flat: m.chaFlat ? cha * BT_CASE_PER_CHA : 0, guard: !!m.guard })),
    nextQ: () => (qi < pool.length ? rowItem(pool[qi++], hintFn()) : null),
    limitSec: timeLimitSec(), hint: true, hintLabel, turnLimit: BT_TURN_LIMIT, intro: L('bt_intro')
  };
}
/* 12/08 사용자 확정 §7: 대회는 마지막 판까지 모두 이겨야 우승(장원). 한 판이라도 지면 장원은 못 하고, 목숨을 다 잃거나 이긴 판이 적으면 낙방 */
function battleGrade(r) { if (!r) return null; if (r.beaten >= r.foes) return 'top'; return r.hpLeft > 0 && r.beaten >= BT_PASS_BEATEN ? 'pass' : 'fail'; }
let origGwageo = null;
async function munExam() {
  const p = P(); if (!p) return origGwageo ? origGwageo() : undefined;
  if (reformed()) { await say(L('abolished')); return; }
  if (!(await enter('gwageo'))) return;
  const bank = await loadBank('yu');
  const s = MG() ? MG().session({ title: L('title') }) : null;
  let grade = null;
  if (s && bank.length) {
    const on = hintOn();
    const r = (window.MGBump1208 && MGBump1208.exam) ? await MGBump1208.exam(s, { title: L('title') }) : await MG().battle(s, Object.assign(battleSetup(bank, () => on, L('hint')), { note: on ? L('hinton') : L('hintoff') }));   /* 12/08 사용자: 문과 과거 = 교실 엉덩이 밀어내기(mgscript1208.js MGBump1208) */
    grade = battleGrade(r);
    if (grade) await MG().result(s, { head: gradeName(grade), lines: [r.place && window.MGBump1208 ? MGBump1208.sum(r) : L('bt_sum', { b: r.beaten, n: r.foes, h: r.hpLeft })], btn: L('gw_go') });
    s.close();
  } else if (s) s.close();
  if (!grade) grade = legacy('int', 'spe');
  await grant(grade, 'int'); if (grade === 'top') { try { window.Achv1207 && window.Achv1207.event('mun_top'); } catch (e) {} }   // 업적(achv1207.js, 설계5)
}

/* ---------- 무과 · 조총 ---------- */
async function martialExam(field, title, intro, events) {
  if (!(await enter(field))) return;
  const s = MG() ? MG().session({ title, opp: 'mexam' }) : null;
  let grade = null;
  if (s) {
    s.body.appendChild(document.createTextNode(intro));
    await MG().wait(INTRO_MS);
    const sc = [];
    if (MG().vsReset) MG().vsReset(s);
    let wins = 0, games = 0;   /* 12/08 §7(사용자 확정): 상대와 겨룬 종목은 승패가 합격을 가른다 */
    for (const ev of events) { const v = await MG().martialRun(s, ev); if (v === null) { sc.length = 0; break; } sc.push(v); const vr = MG().vsTake ? MG().vsTake(s) : null; if (vr) { games++; if (vr.win) wins++; } if (MG().vsReset) MG().vsReset(s); }
    if (sc.length === events.length) {
      const tot = Math.round(sc.reduce((a, b) => a + b, 0) / sc.length * PCT);
      grade = tot >= MARTIAL_TOP ? 'top' : tot >= MARTIAL_PASS ? 'pass' : 'fail';
      if (games) grade = wins * 2 > games ? (tot >= MARTIAL_TOP ? 'top' : 'pass') : 'fail';   /* 과반을 이기면 합격(점수 높으면 장원), 지면 낙방 — 점수는 등급에만 */
      await MG().result(s, { head: gradeName(grade), lines: events.map((ev, i) => L(MG().MARTIAL[ev].name) + ' · ' + L('pts', { s: Math.round(sc[i] * PCT) })).concat([L('total', { s: tot })]), btn: L('gw_go') });
    }
    s.close();
  }
  if (!grade) grade = legacy('str', 'tac');
  await grant(grade, 'str');
}
async function mugwa() { if (reformed()) { await say(L('abolished')); return; } await martialExam('mugwa', L('mg_title'), L('mg_intro', { p: MARTIAL_PASS, t: MARTIAL_TOP }), MUGWA_EVENTS); }
async function jochong() { if (!(G.flags && G.flags.jochong)) { await say(L('jc_none')); return; } await martialExam('jochong', L('jc_title'), L('jc_intro', { n: JC_SHOTS, p: MARTIAL_PASS, t: MARTIAL_TOP }), ['jochong']); }

/* ---------- 실학전시 ---------- */
async function silPaper(n, nMath) {
  const bank = await loadBank('sil');
  const gen = shuffle(bank).slice(0, n).map(r => rowItem(r, true));
  const math = Array.from({ length: nMath }, () => mathItem(true));
  return shuffle(gen.concat(math));
}
async function silExam() {
  if (!(G.flags && G.flags.silhak)) { await say(L('sil_none')); return; }
  if (!(await enter('silhak'))) return;
  const items = await silPaper(SIL_GENERAL, SIL_MATH);
  const s = MG() ? MG().session({ title: L('sil_title'), opp: 'examiner' }) : null;
  let grade = null;
  if (s && items.length) {
    const on = hintOn();
    const c = await MG().quiz(s, { items, limitSec: timeLimitSec(), hint: on, hintLabel: L('hint'), note: on ? L('hinton') : L('hintoff'), intro: L('sil_intro', { n: items.length, p: SIL_PASS }) });
    if (c !== null) { grade = c >= SIL_TOP ? 'top' : c >= SIL_PASS ? 'pass' : 'fail'; await MG().result(s, { head: gradeName(grade), lines: [L('sw_done', { c, n: items.length })], btn: L('gw_go') }); }
    s.close();
  } else if (s) s.close();
  if (!grade) grade = legacy('int', 'spe');
  await grant(grade, 'int'); if (grade === 'top') { try { window.Achv1207 && window.Achv1207.event('silhak_top'); } catch (e) {} }   // 업적(achv1207.js, 설계5)
}

/* ---------- 임금의 부활 명령 ---------- */
async function openExam(flag, msgKey) {
  const p = P(); if (!p || !isKing()) return;
  if ((p.money || 0) < OPEN_COST) { await say(L('cost_money', { c: OPEN_COST })); return; }
  if (!(await useDay(EXAM_STAMINA))) return;
  p.money -= OPEN_COST; G.flags = G.flags || {}; G.flags[flag] = 1;
  if (G.news) G.news.push(L(msgKey));
  await say(L(msgKey));
  await spend(OPEN_DAYS, EXAM_STAMINA);
}

/* ---------- 서원 과거 공부 ---------- */
async function study() {
  const p = P(); if (!p || !MG()) return;
  const sil = TRIAL() || reformed();
  let s = MG().session({ title: L('sw_title') });
  if (!s) return;
  const ti = await MG().choice(s, { text: L('sw_pick'), options: TUTORS.map(t => ({ label: L(sil && t.labelSil ? t.labelSil : t.label), desc: L('sw_fee', { c: t.fee, h: L(t.hl) }) })) });
  s.close();
  if (ti === null) return;
  const t = TUTORS[ti];
  if ((p.money || 0) < t.fee) { await say(L('no_money', { c: t.fee })); return; }
  if (!(await useDay(STUDY_STA))) return;
  p.money -= t.fee;
  const mastery = hintOn();
  const hintFn = () => mastery || Math.random() < t.hint;
  const label = mastery ? L('hint') : L('hint_tutor');
  s = MG().session({ title: L('sw_title'), opp: 'tutor' });
  let score = 0, line = '';
  if (sil) {
    const items = (await silPaper(STUDY_QUIZ_N - SIL_MATH, SIL_MATH));
    const hints = items.map(() => hintFn());
    const c = await MG().quiz(s, { items, limitSec: timeLimitSec(), hintFor: i => hints[i], hintLabel: label });
    if (c !== null) { score = c / items.length; line = L('sw_done', { c, n: items.length }); }
  } else {
    const bank = await loadBank('yu');
    const r = bank.length ? await MG().battle(s, battleSetup(bank, hintFn, label)) : null;
    if (r) { score = r.hpLeft > 0 ? r.beaten / r.foes : -1; line = L('bt_sum', { b: r.beaten, n: r.foes, h: r.hpLeft }); }   /* 12/08 §7: 지면(목숨 소진) = 공부 실패 → 성장 없음 */
  }
  if (!line) { score = Math.random(); line = L('sw_done', { c: Math.round(score * STUDY_QUIZ_N), n: STUDY_QUIZ_N }); }
  await MG().result(s, { head: L(sil && t.labelSil ? t.labelSil : t.label), lines: [line] });
  s.close();
  if (typeof grow === 'function' && score >= 0) grow('int', t.grow * (STUDY_GROW_MIN + (1 - STUDY_GROW_MIN) * score));
  if (G.news) G.news.push(line);
  await spend(STUDY_DAYS, STUDY_STA);
}

/* ---------- 메뉴 ---------- */
function installMenu() {
  if (typeof bActions !== 'function' || bActions.__gw1207) return false;
  const _ba = bActions;
  const wrapped = function (id, c) {
    let A = _ba.apply(this, arguments) || [];
    try {
      const p = P(); if (!p || !c) return A;
      if (id === 'gwana' && c.id === 'hanyang') {
        const gw = typeof gwageo === 'function' ? gwageo : null;
        const isMun = a => a && (a.fn === gw || (origGwageo && a.fn === origGwageo) || MUN_LABELS.has(String(a.l)));
        if (reformed()) {
          A = A.filter(a => !isMun(a));
          if (!isKing()) {
            const sOn = !!(G.flags && G.flags.silhak), jOn = !!(G.flags && G.flags.jochong);
            A.push({ l: L('sil_btn'), fn: silExam, day: 1, dis: !sOn || p.silhak === G.y, note: !sOn ? L('sil_none') : p.silhak === G.y ? L('once') : '' });
            A.push({ l: L('jc_btn'), fn: jochong, day: 1, dis: !jOn || p.jochong === G.y, note: !jOn ? L('jc_none') : p.jochong === G.y ? L('once') : '' });
          } else {
            if (!(G.flags && G.flags.silhak)) A.push({ l: L('sil_open', { c: OPEN_COST }), fn: () => openExam('silhak', 'sil_opened'), day: 1 });
            if (!(G.flags && G.flags.jochong)) A.push({ l: L('jc_open', { c: OPEN_COST }), fn: () => openExam('jochong', 'jc_opened'), day: 1 });
          }
        } else if (!TRIAL() && !isKing()) {
          const i = A.findIndex(isMun);
          const it = { l: L('mg_btn'), fn: mugwa, day: 1, dis: p.mugwa === G.y, note: p.mugwa === G.y ? L('once') : '' };
          if (i >= 0) A.splice(i + 1, 0, it); else A.push(it);
        }
      }
      if (id === 'academy') A.push({ l: L('sw_btn'), fn: study, day: 1 });
    } catch (e) { console.warn('[gwageo1207]', e); }
    return A;
  };
  wrapped.__gw1207 = true;
  bActions = wrapped;
  return true;
}
function installGwageo() {
  if (TRIAL()) return true;
  if (typeof gwageo !== 'function' || gwageo.__gw1207) return false;
  origGwageo = gwageo;
  const w = async function () { return munExam(); };
  w.__gw1207 = true;
  gwageo = w;
  return true;
}
function install() { if (MG()) MG().addDict(D); const a = installGwageo(), b = installMenu(); return a && b; }

window.Gwageo1207 = { hintOn, loadBank, mathItem, silPaper, munExam, mugwa, silExam, jochong, openExam, study, YUHAK_TECHS, TUTORS };
window.GWAGEO1207 = window.Gwageo1207;
if (!install()) window.addEventListener('load', install);
})();
