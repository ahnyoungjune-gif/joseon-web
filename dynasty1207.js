/* ==== dynasty1207.js (12/07 설계4 · 시스템 2): 혼인·후계·세대 계승 — 1차 (18개 언어)
   일부일처 기본 + 「난봉꾼」 성향(여러 관계: 평판·가정 불화 위험). 자녀 최대 4·교육 방침·스승 사사(설계3 특기는 읽기만).
   주인공이 천수를 다하면(game.js checkEnd 의 endDeath) 엔딩 대신 자손 중 한 명이 무작위로 이어받는다(자녀가 없으면 양자 — 게임 오버 없음).
   계승: 재산 70%·명성 50%·가신 충성 재산정(×0.8). 국왕 플레이(G.king)는 건드리지 않는다. 체험판 제외.
   저장: G.dynasty (옛 저장에 없으면 기본값). queen1126.js·queenroute1207.js 는 읽기만.
   「방중술」 확장용: Dynasty1207.hooks.satisfaction / hooks.childChance 배열에 함수(ctx, value)=>value 를 넣으면 만족도·자녀 확률이 바뀐다. */
(function () {
  'use strict';
  if (window.__DYN1207) return; window.__DYN1207 = true;

  /* ---- 상수 ---- */
  const MARRY_AGE = 16, ADULT_AGE = 16;       // 혼인·성년 나이
  const MAX_CHILDREN = 4;                     // 자녀 최대
  const MAX_PARTNERS_MONO = 1, MAX_PARTNERS_PHIL = 4;   // 배우자·첩 최대(일부일처 / 난봉꾼)
  const MARRY_COST_BASE = 800, MARRY_COST_PER_SIZE = 300;   // 혼례 비용 = 기본 + 고을 크기당
  const CAND_N = 3;                           // 한 해 혼담 후보 수
  const SAT_START_BASE = 40, SAT_CHARM_DIV = 4, SAT_MAX = 100, SAT_MIN = 0;   // 만족도(0~100) = 40 + 매력/4 에서 시작
  const SAT_DRIFT_UP = 1;                     // 형편이 되면 매달 +1
  const CHILD_CHANCE_MONTH = 0.04;            // 한 달 기본 자녀 확률(만족도로 0.5~1.5배)
  const FERTILE_MIN = 16, FERTILE_MAX = 45;   // 배우자 가임 나이
  const DISCORD_P = 0.12, DISCORD_SAT = 12, DISCORD_FAME = 3;   // 난봉꾼: 첩 하나당 매달 불화 확률·만족도 하락·평판 하락
  const LEAVE_SAT = 5;                        // 만족도가 이 이하이면 떠난다
  const MONEY_KEEP = 0.7, FAME_KEEP = 0.5, LOY_KEEP = 0.8;     // 계승 시 재산·명성·가신 충성 유지율
  const LOY_MAX = 100;
  const EDU_BONUS = 5, EDU_BALANCE = 2, MENTOR_BONUS = 3;      // 교육 방침 능력치 보너스(계승 때 한 번)
  const EDUS = ['balanced', 'martial', 'scholar', 'trade'];
  const EDU_STAT = { martial: ['str'], scholar: ['int'], trade: ['biz'], balanced: ['str', 'int', 'cha'] };
  const HEIR_LIFE_MIN = 60, HEIR_LIFE_RAND = 25, HEIR_LIFE_PAD = 25;   // 후계 수명 = max(나이+25, 60+0~25)
  const ADOPT_AGE = 25;                       // 양자 나이
  const REPORT_MS = 5200, BTN_CHECK_MS = 2000;
  const TRIAL_MAX_YEARS = 2;   // 체험판 = window.DEMO.years 가 2 이하 (웹판 번들도 window.DEMO 가 있어 years 로 가름)
  const isDemo = () => { try { return !!(window.DEMO && window.DEMO.years <= TRIAL_MAX_YEARS); } catch (e) { return false; } };   // 체험판(window.DEMO): 혼인(일부일처·난봉꾼)만 — 출산·교육·후계(자손 계승)는 끔
  const SUR = ['김', '이', '박', '최', '정', '강', '조', '윤', '장', '임'], GIVEN_M = ['민', '준', '서', '현', '우', '진', '호', '성'], GIVEN_F = ['연', '서', '하', '지', '은', '아', '윤', '희'];

  /* ---- 글 (18개 언어) ---- */
  const K = ['btn', 'title', 'sub', 'sp', 'nosp', 'cand', 'marry', 'concub', 'phil', 'ch', 'noch', 'edu0', 'edu1', 'edu2', 'edu3', 'mentor', 'nomentor', 'heir', 'sat', 'age', 'birth', 'discord', 'leave', 'succ', 'adopt', 'u'];
  const RAW = {
    ko: ['가문', '가문 · 혼인과 후계', '일부일처가 기본입니다. 「난봉꾼」을 켜면 여러 관계를 둘 수 있지만 평판과 가정 불화의 위험이 따릅니다. 주인공이 천수를 다하면 자손 중 한 명이 무작위로 이어받고, 자녀가 없으면 양자를 들입니다.', '배우자·첩', '아직 없다', '혼담', '혼인 (혼례 {m})', '첩으로 들이기 ({m})', '난봉꾼 (여러 관계 · 평판·불화 위험)', '자녀', '아직 없다', '균형', '무예', '학문', '상업', '스승', '없음', '후계 후보', '만족도', '{a}세', '{p}에게서 {c}이(가) 태어났다', '가정 불화: {p}의 만족도 -{s}, 평판 -{f}', '{p}이(가) 집을 떠났다', '{o}의 뒤를 이어 {n}이(가) 가문을 이끈다 (재산 {m}%·명성 {f}%)', '자녀가 없어 양자 {n}을(를) 들였다', '냥'],
    en: ['Family', 'Family · Marriage & Succession', 'One spouse is the default. Turning on "Philanderer" allows several partners but risks reputation and household discord. When the protagonist dies of old age, a descendant is chosen at random to carry on; with no children, an heir is adopted.', 'Spouse/partners', 'none yet', 'Matches', 'Marry (wedding {m})', 'Take as concubine ({m})', 'Philanderer (several partners · reputation & discord risk)', 'Children', 'none yet', 'Balanced', 'Martial', 'Scholar', 'Trade', 'Mentor', 'none', 'Heir candidate', 'Satisfaction', 'age {a}', '{c} was born to {p}', 'Household discord: {p} satisfaction -{s}, reputation -{f}', '{p} left the household', '{n} succeeds {o} as head of the family (wealth {m}%, fame {f}%)', 'With no children, {n} was adopted as heir', ' nyang'],
    ja: ['家門', '家門・婚姻と後継', '一夫一婦が基本です。「放蕩者」をオンにすると複数の関係を持てますが、評判の低下と家庭不和の危険があります。主人公が天寿を全うすると子孫の一人が無作為に継ぎ、子がいなければ養子を迎えます。', '配偶者・側室', 'まだいない', '縁談', '結婚（婚礼費{m}）', '側室に迎える（{m}）', '放蕩者（複数の関係・評判と不和の危険）', '子', 'まだいない', 'バランス', '武芸', '学問', '商業', '師', 'なし', '後継候補', '満足度', '{a}歳', '{p}との間に{c}が生まれた', '家庭不和：{p}の満足度-{s}、評判-{f}', '{p}が家を出た', '{o}の跡を{n}が継ぐ（財産{m}%・名声{f}%）', '子がいないため養子{n}を迎えた', '両'],
    'zh-CN': ['家族', '家族·婚姻与继承', '默认一夫一妻。开启“浪荡子”可有多名伴侣，但会有名声受损与家庭不和的风险。主角寿终后，将随机由一名后代继承；没有子女则收养继承人。', '配偶·妾', '暂无', '提亲', '成婚（婚礼费{m}）', '纳为妾（{m}）', '浪荡子（多名伴侣·名声与不和风险）', '子女', '暂无', '均衡', '武艺', '学问', '商业', '师父', '无', '继承候选', '满意度', '{a}岁', '{p}生下了{c}', '家庭不和：{p}满意度-{s}，名声-{f}', '{p}离家出走', '{n}继{o}之后执掌家族（财产{m}%·声望{f}%）', '没有子女，收养{n}为继承人', '两'],
    'zh-TW': ['家族', '家族·婚姻與繼承', '預設一夫一妻。開啟「浪蕩子」可有多名伴侶，但會有名聲受損與家庭不和的風險。主角壽終後，將隨機由一名後代繼承；沒有子女則收養繼承人。', '配偶·妾', '暫無', '提親', '成婚（婚禮費{m}）', '納為妾（{m}）', '浪蕩子（多名伴侶·名聲與不和風險）', '子女', '暫無', '均衡', '武藝', '學問', '商業', '師父', '無', '繼承候選', '滿意度', '{a}歲', '{p}生下了{c}', '家庭不和：{p}滿意度-{s}，名聲-{f}', '{p}離家出走', '{n}繼{o}之後執掌家族（財產{m}%·聲望{f}%）', '沒有子女，收養{n}為繼承人', '兩'],
    es: ['Familia', 'Familia · Matrimonio y sucesión', 'Lo normal es un solo cónyuge. Activar «Libertino» permite varias parejas, con riesgo para la reputación y discordia familiar. Al morir el protagonista de viejo, un descendiente elegido al azar continúa; sin hijos, se adopta un heredero.', 'Cónyuge/parejas', 'aún ninguna', 'Pretendientes', 'Casarse (boda {m})', 'Tomar como concubina ({m})', 'Libertino (varias parejas · riesgo de reputación y discordia)', 'Hijos', 'aún ninguno', 'Equilibrado', 'Marcial', 'Erudito', 'Comercio', 'Maestro', 'ninguno', 'Candidato a heredero', 'Satisfacción', '{a} años', '{c} nació de {p}', 'Discordia familiar: satisfacción de {p} -{s}, reputación -{f}', '{p} abandonó el hogar', '{n} sucede a {o} al frente de la familia (riqueza {m}%, fama {f}%)', 'Sin hijos, se adoptó a {n} como heredero', ' nyang'],
    pt: ['Família', 'Família · Casamento e sucessão', 'O normal é um único cônjuge. Ativar «Libertino» permite várias parceiras, com risco para a reputação e discórdia familiar. Quando o protagonista morre de velhice, um descendente sorteado continua; sem filhos, adota-se um herdeiro.', 'Cônjuge/parceiras', 'nenhuma ainda', 'Pretendentes', 'Casar (casamento {m})', 'Tomar como concubina ({m})', 'Libertino (várias parceiras · risco de reputação e discórdia)', 'Filhos', 'nenhum ainda', 'Equilibrado', 'Marcial', 'Erudito', 'Comércio', 'Mestre', 'nenhum', 'Candidato a herdeiro', 'Satisfação', '{a} anos', '{c} nasceu de {p}', 'Discórdia familiar: satisfação de {p} -{s}, reputação -{f}', '{p} deixou o lar', '{n} sucede {o} à frente da família (riqueza {m}%, fama {f}%)', 'Sem filhos, {n} foi adotado como herdeiro', ' nyang'],
    de: ['Familie', 'Familie · Heirat & Nachfolge', 'Standard ist ein Ehepartner. Mit „Schürzenjäger“ sind mehrere Partner möglich, aber Ruf und Hausfrieden leiden. Stirbt die Hauptfigur an Altersschwäche, führt ein zufällig gewählter Nachkomme das Erbe fort; ohne Kinder wird ein Erbe adoptiert.', 'Ehepartner/Partner', 'noch keine', 'Heiratsanträge', 'Heiraten (Hochzeit {m})', 'Als Nebenfrau aufnehmen ({m})', 'Schürzenjäger (mehrere Partner · Ruf- & Streitrisiko)', 'Kinder', 'noch keine', 'Ausgewogen', 'Kampfkunst', 'Gelehrsamkeit', 'Handel', 'Lehrer', 'keiner', 'Erbkandidat', 'Zufriedenheit', '{a} Jahre', '{c} wurde {p} geboren', 'Hausfrieden: Zufriedenheit von {p} -{s}, Ruf -{f}', '{p} hat den Haushalt verlassen', '{n} folgt {o} als Familienoberhaupt (Vermögen {m} %, Ruhm {f} %)', 'Ohne Kinder wurde {n} als Erbe adoptiert', ' Nyang'],
    fr: ['Famille', 'Famille · Mariage et succession', "Un seul conjoint par défaut. Activer « Coureur » permet plusieurs partenaires, au risque de la réputation et de la discorde. À la mort naturelle du protagoniste, un descendant tiré au hasard prend la suite ; sans enfant, un héritier est adopté.", 'Conjoint/partenaires', 'aucun pour l’instant', 'Prétendants', 'Se marier (noces {m})', 'Prendre pour concubine ({m})', 'Coureur (plusieurs partenaires · risque de réputation et de discorde)', 'Enfants', 'aucun pour l’instant', 'Équilibré', 'Martial', 'Érudit', 'Commerce', 'Maître', 'aucun', 'Héritier possible', 'Satisfaction', '{a} ans', '{c} est né de {p}', 'Discorde : satisfaction de {p} -{s}, réputation -{f}', '{p} a quitté le foyer', '{n} succède à {o} à la tête de la famille (richesse {m} %, renommée {f} %)', 'Sans enfant, {n} a été adopté comme héritier', ' nyang'],
    ru: ['Семья', 'Семья · Брак и наследование', 'По умолчанию один супруг. Режим «Гуляка» позволяет несколько партнёров, но грозит репутации и семейными ссорами. Когда герой умирает от старости, случайный потомок продолжает род; если детей нет — усыновляется наследник.', 'Супруг(а)/партнёры', 'пока нет', 'Сваты', 'Жениться (свадьба {m})', 'Взять наложницей ({m})', 'Гуляка (несколько партнёров · риск для репутации и ссор)', 'Дети', 'пока нет', 'Сбалансированно', 'Воинское', 'Книжное', 'Торговое', 'Наставник', 'нет', 'Кандидат в наследники', 'Удовлетворённость', '{a} л.', 'У {p} родился(лась) {c}', 'Семейная ссора: удовлетворённость {p} -{s}, репутация -{f}', '{p} покинул(а) дом', '{n} наследует {o} во главе семьи (богатство {m}%, слава {f}%)', 'Детей нет — усыновлён наследник {n}', ' нян'],
    vi: ['Gia tộc', 'Gia tộc · Hôn nhân & kế vị', 'Mặc định một vợ/chồng. Bật «Trăng hoa» cho phép nhiều bạn đời nhưng có nguy cơ mất danh tiếng và bất hòa. Khi nhân vật chính qua đời vì tuổi già, một người con cháu được chọn ngẫu nhiên kế nghiệp; không có con thì nhận con nuôi.', 'Vợ/chồng · thiếp', 'chưa có', 'Mối lái', 'Kết hôn (lễ cưới {m})', 'Nạp làm thiếp ({m})', 'Trăng hoa (nhiều bạn đời · nguy cơ mất danh tiếng và bất hòa)', 'Con cái', 'chưa có', 'Cân bằng', 'Võ nghệ', 'Học vấn', 'Thương mại', 'Sư phụ', 'không', 'Người kế vị', 'Mức hài lòng', '{a} tuổi', '{c} chào đời với {p}', 'Bất hòa gia đình: mức hài lòng của {p} -{s}, danh tiếng -{f}', '{p} đã rời khỏi nhà', '{n} kế nghiệp {o} đứng đầu gia tộc (tài sản {m}%, danh tiếng {f}%)', 'Không có con, đã nhận {n} làm con nuôi kế vị', ' 兩'],
    id: ['Keluarga', 'Keluarga · Pernikahan & suksesi', 'Standarnya satu pasangan. Mengaktifkan «Pemain wanita» memungkinkan beberapa pasangan, dengan risiko reputasi dan perselisihan rumah tangga. Saat tokoh utama wafat karena usia, seorang keturunan dipilih acak untuk melanjutkan; tanpa anak, seorang pewaris diangkat.', 'Pasangan/selir', 'belum ada', 'Lamaran', 'Menikah (pesta {m})', 'Jadikan selir ({m})', 'Playboy (beberapa pasangan · risiko reputasi & perselisihan)', 'Anak', 'belum ada', 'Seimbang', 'Bela diri', 'Ilmu', 'Dagang', 'Guru', 'tidak ada', 'Calon pewaris', 'Kepuasan', '{a} th', '{c} lahir dari {p}', 'Perselisihan rumah tangga: kepuasan {p} -{s}, reputasi -{f}', '{p} meninggalkan rumah', '{n} menggantikan {o} sebagai kepala keluarga (harta {m}%, nama {f}%)', 'Tanpa anak, {n} diangkat sebagai pewaris', ' nyang'],
    tr: ['Aile', 'Aile · Evlilik ve veraset', 'Varsayılan tek eştir. «Çapkın» açılırsa birden fazla partner olur ama itibar ve aile huzuru risk altına girer. Kahraman yaşlılıktan ölünce rastgele bir torun devralır; çocuk yoksa bir varis evlat edinilir.', 'Eş/partnerler', 'henüz yok', 'Görücüler', 'Evlen (düğün {m})', 'Cariye olarak al ({m})', 'Çapkın (birden fazla partner · itibar ve huzursuzluk riski)', 'Çocuklar', 'henüz yok', 'Dengeli', 'Savaş', 'İlim', 'Ticaret', 'Üstat', 'yok', 'Varis adayı', 'Memnuniyet', '{a} yaş', '{p} için {c} doğdu', 'Aile huzursuzluğu: {p} memnuniyeti -{s}, itibar -{f}', '{p} evi terk etti', '{n}, {o} yerine aile reisi oldu (servet %{m}, şöhret %{f})', 'Çocuk olmadığından {n} varis olarak evlat edinildi', ' nyang'],
    pl: ['Rodzina', 'Rodzina · Małżeństwo i sukcesja', 'Domyślnie jeden małżonek. Włączenie „Birbant” pozwala na wiele partnerek, ale grozi utratą reputacji i niezgodą w domu. Gdy bohater umrze ze starości, losowy potomek przejmuje schedę; bez dzieci adoptuje się spadkobiercę.', 'Małżonek/partnerki', 'jeszcze brak', 'Swaty', 'Ożeń się (wesele {m})', 'Weź za konkubinę ({m})', 'Birbant (wiele partnerek · ryzyko reputacji i niezgody)', 'Dzieci', 'jeszcze brak', 'Zrównoważone', 'Sztuki walki', 'Nauka', 'Handel', 'Mistrz', 'brak', 'Kandydat na dziedzica', 'Zadowolenie', '{a} l.', '{p} urodziło się dziecko: {c}', 'Niezgoda w domu: zadowolenie {p} -{s}, reputacja -{f}', '{p} opuścił(a) dom', '{n} zastępuje {o} jako głowa rodu (majątek {m}%, sława {f}%)', 'Bez dzieci adoptowano spadkobiercę {n}', ' nyang'],
    it: ['Famiglia', 'Famiglia · Matrimonio e successione', 'Di norma un solo coniuge. Attivare «Donnaiolo» consente più partner, con rischio per la reputazione e discordia in famiglia. Quando il protagonista muore di vecchiaia, un discendente scelto a caso prosegue; senza figli si adotta un erede.', 'Coniuge/partner', 'ancora nessuno', 'Proposte', 'Sposarsi (nozze {m})', 'Prendere come concubina ({m})', 'Donnaiolo (più partner · rischio di reputazione e discordia)', 'Figli', 'ancora nessuno', 'Equilibrato', 'Marziale', 'Dotto', 'Commercio', 'Maestro', 'nessuno', 'Candidato erede', 'Soddisfazione', '{a} anni', '{c} è nato da {p}', 'Discordia in famiglia: soddisfazione di {p} -{s}, reputazione -{f}', '{p} ha lasciato la casa', '{n} succede a {o} a capo della famiglia (ricchezza {m}%, fama {f}%)', 'Senza figli, {n} è stato adottato come erede', ' nyang'],
    uk: ['Родина', 'Родина · Шлюб і спадкування', 'За замовчуванням один чоловік/дружина. Режим «Гуляка» дозволяє кількох партнерів, але загрожує репутації та сімейними чварами. Коли герой помирає від старості, випадковий нащадок продовжує рід; якщо дітей немає — усиновлюється спадкоємець.', 'Чоловік/дружина · партнери', 'ще немає', 'Сватання', 'Одружитися (весілля {m})', 'Взяти за наложницю ({m})', 'Гуляка (кілька партнерів · ризик для репутації та чвар)', 'Діти', 'ще немає', 'Збалансовано', 'Бойове', 'Книжкове', 'Торгове', 'Наставник', 'немає', 'Кандидат у спадкоємці', 'Задоволеність', '{a} р.', 'У {p} народився(лась) {c}', 'Сімейна чвара: задоволеність {p} -{s}, репутація -{f}', '{p} залишив(ла) дім', '{n} успадковує {o} на чолі роду (багатство {m}%, слава {f}%)', 'Дітей немає — усиновлено спадкоємця {n}', ' нян'],
    th: ['ตระกูล', 'ตระกูล · การแต่งงานและการสืบทอด', 'ค่าเริ่มต้นคือคู่ครองเดียว หากเปิด “เจ้าชู้” จะมีคู่หลายคนได้ แต่เสี่ยงชื่อเสียงและความไม่ลงรอยในบ้าน เมื่อตัวเอกเสียชีวิตตามวัย ลูกหลานคนหนึ่งจะถูกสุ่มให้สืบทอด หากไม่มีลูกจะรับทายาทบุญธรรม', 'คู่สมรส/นางสนม', 'ยังไม่มี', 'ผู้มาสู่ขอ', 'แต่งงาน (ค่าพิธี {m})', 'รับเป็นนางสนม ({m})', 'เจ้าชู้ (หลายคู่ · เสี่ยงชื่อเสียงและความไม่ลงรอย)', 'บุตร', 'ยังไม่มี', 'สมดุล', 'ยุทธ์', 'วิชา', 'การค้า', 'ครู', 'ไม่มี', 'ผู้สืบทอด', 'ความพอใจ', '{a} ปี', '{c} ถือกำเนิดกับ {p}', 'ความไม่ลงรอยในบ้าน: ความพอใจของ {p} -{s}, ชื่อเสียง -{f}', '{p} ออกจากบ้านไป', '{n} สืบทอดต่อจาก {o} เป็นผู้นำตระกูล (ทรัพย์ {m}%, เกียรติ {f}%)', 'ไม่มีบุตร จึงรับ {n} เป็นทายาทบุญธรรม', ' นยัง'],
    ar: ['العائلة', 'العائلة · الزواج والخلافة', 'الأصل زوج واحد. تفعيل «الزير نساء» يتيح عدة شريكات لكن مع خطر على السمعة والخلاف الأسري. عند وفاة البطل بعد عمر طويل يتولى أحد الأحفاد المختار عشوائيًا؛ وإن لم يكن له أبناء يُتبنّى وريث.', 'الزوج/الشريكات', 'لا أحد بعد', 'الخُطّاب', 'زواج (تكلفة العرس {m})', 'اتخاذها محظية ({m})', 'زير نساء (عدة شريكات · خطر على السمعة والخلاف)', 'الأبناء', 'لا أحد بعد', 'متوازن', 'قتال', 'علم', 'تجارة', 'المعلم', 'لا أحد', 'مرشح للوراثة', 'الرضا', '{a} سنة', 'وُلد {c} لـ{p}', 'خلاف أسري: رضا {p} -{s}، السمعة -{f}', 'غادر/ت {p} البيت', 'يخلف {n} {o} على رأس العائلة (الثروة {m}%، الشهرة {f}%)', 'لا أبناء، فتبنّى {n} وريثًا', ' نيانغ']
  };
  const TX = {}; for (const l of Object.keys(RAW)) { const o = {}; K.forEach((k, i) => { o[k] = RAW[l][i]; }); TX[l] = o; }
  const lang = () => { let l = 'ko'; try { l = window.LANG || document.documentElement.lang || 'ko'; } catch (e) { } return TX[l] ? l : 'en'; };
  const tx = () => TX[lang()] || TX.en;
  const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => (o && o[k] != null ? o[k] : ''));
  const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  /* ---- 확장 훅 (방중술 테크용): 함수(ctx, value) => value ---- */
  const hooks = { satisfaction: [], childChance: [], visit: [] };   // visit: 매달 배우자·첩마다 한 번 (ctx) => void — ctx.boost(sat, child) 로 만족도(즉시)·이번 달 자녀 확률(가산)을 올린다
  const runHooks = (list, ctx, v) => { let x = v; for (const f of list) { try { const r = f(ctx, x); if (typeof r === 'number' && isFinite(r)) x = r; } catch (e) { console.error('dynasty1207 hook', e); } } return x; };

  /* ---- 저장 기본값 (null 검사) ---- */
  function ensure() {
    if (typeof G === 'undefined' || !G || !G.p) return null;
    let d = G.dynasty; if (!d || typeof d !== 'object') d = G.dynasty = {};
    if (!Array.isArray(d.spouses)) d.spouses = [];
    if (!Array.isArray(d.children)) d.children = [];
    if (typeof d.phil !== 'boolean') d.phil = false;
    if (typeof d.gen !== 'number' || d.gen < 1) d.gen = 1;
    if (d.heir != null && typeof d.heir !== 'number') d.heir = null;
    if (!d.cand || typeof d.cand !== 'object') d.cand = { key: '', list: [] };
    if (typeof d.seq !== 'number') d.seq = 0;
    return d;
  }
  const isKing = () => { try { return !!(G && G.king); } catch (e) { return false; } };
  const ageOf = o => Math.max(0, (G.y || 0) - (o.by || G.y));
  // 12/08 설계8: 외국어판 이름은 「성 이름」(띄어쓰기) — 첫 글자만 자르면 「윤won Doyeon」처럼 섞였다. 띄어쓰기가 있으면 첫 낱말이 성.
  const splitNm = full => { full = String(full || '').trim(); const i = full.indexOf(' '); return i > 0 ? [full.slice(0, i), full.slice(i + 1).trim()] : [full.charAt(0), full.slice(1)]; };
  const surname = () => { const n = String((G.p && G.p.name) || '').trim(); return n ? (/\s/.test(n) || /^[\u3040-\u9fff\uac00-\ud7a3]/.test(n) ? splitNm(n)[0] : n) : pick(SUR); };
  function newName(sex, sur) {
    let given = '';
    let s0 = '', sp = false;
    try { if (typeof srng === 'function' && typeof sname === 'function') { const full = String(sname(srng('dyn:' + Math.random()), sex)).trim(); if (full.length >= 2) { sp = /\s/.test(full); [s0, given] = splitNm(full); } } } catch (e) { }
    if (!given) { given = pick(sex === 'f' ? GIVEN_F : GIVEN_M) + pick(sex === 'f' ? GIVEN_F : GIVEN_M); s0 = ''; sp = false; }
    return (sur || s0 || pick(SUR)) + (sp ? ' ' : '') + given;
  }
  const oppSex = () => (G.p && G.p.sex === 'f' ? 'm' : 'f');

  /* ---- 혼담 ---- */
  function candidates() {
    const d = ensure(); if (!d) return [];
    const c = G.cities && G.cities[G.p.city]; const key = (c ? c.id : '') + ':' + G.y;
    if (d.cand.key !== key) {
      d.cand = { key, list: [] };
      for (let i = 0; i < CAND_N; i++) { const sex = oppSex(); d.cand.list.push({ name: newName(sex), sex, by: G.y - rnd(MARRY_AGE, 30), charm: rnd(30, 95) }); }
    }
    return d.cand.list;
  }
  function weddingCost() { const c = G.cities && G.cities[G.p.city]; return MARRY_COST_BASE + MARRY_COST_PER_SIZE * ((c && c.size) || 2); }
  const maxPartners = () => (ensure() && ensure().phil ? MAX_PARTNERS_PHIL : MAX_PARTNERS_MONO);
  function marry(idx, concubine) {
    const d = ensure(), p = G.p; if (!d) return false;
    const cand = d.cand.list[idx]; if (!cand) return false;
    if (d.spouses.length >= maxPartners()) return false;
    if (concubine && !d.phil) return false;
    if ((p.age || 0) < MARRY_AGE) return false;
    const cost = weddingCost(); if (p.money < cost) return false;
    p.money -= cost;
    d.spouses.push({ id: ++d.seq, name: cand.name, sex: cand.sex, by: cand.by, sat: clamp(SAT_START_BASE + Math.round(cand.charm / SAT_CHARM_DIV), SAT_MIN, SAT_MAX), concubine: !!concubine });
    d.cand.list.splice(idx, 1); return true;
  }

  /* ---- 만족도·자녀 확률 (훅 열어 둠) ---- */
  function satisfactionOf(sp) { return clamp(Math.round(runHooks(hooks.satisfaction, { spouse: sp }, sp.sat)), SAT_MIN, SAT_MAX); }
  function boost(sp, sat, child) {   // 방중술 등 외부 모듈용: 만족도 즉시 가산, 자녀 확률 가산(이번 달 출산 판정 때 쓰고 지움)
    if (!sp) return; if (+sat) sp.sat = clamp(sp.sat + (+sat), SAT_MIN, SAT_MAX); if (+child) sp.cb = (sp.cb || 0) + (+child);
  }
  function childChance(sp) {
    const base = CHILD_CHANCE_MONTH * (0.5 + satisfactionOf(sp) / SAT_MAX) + (sp.cb || 0);
    return clamp(runHooks(hooks.childChance, { spouse: sp }, base), 0, 1);
  }
  const fertile = sp => { const a = ageOf(sp); return a >= FERTILE_MIN && a <= FERTILE_MAX; };

  /* ---- 월간: 만족도·불화·출산·이탈 ---- */
  function monthlyTick() {
    const d = ensure(), p = G.p, T = tx(); if (!d || !p || isKing()) return;
    const extra = Math.max(0, d.spouses.length - 1);
    if (d.phil && extra > 0) {
      for (let i = 0; i < extra; i++) if (Math.random() < DISCORD_P) {
        const sp = pick(d.spouses); sp.sat = clamp(sp.sat - DISCORD_SAT, SAT_MIN, SAT_MAX); p.fame = Math.max(0, (p.fame || 0) - DISCORD_FAME);
        G.news.push(fill(T.discord, { p: sp.name, s: DISCORD_SAT, f: DISCORD_FAME }));
      }
    }
    for (const sp of d.spouses.slice()) {
      for (const f of hooks.visit) { try { f({ spouse: sp, player: p, boost: (s, c) => boost(sp, s, c) }); } catch (e) { console.error('dynasty1207 visit', e); } }
      if (p.money > 0) sp.sat = clamp(sp.sat + SAT_DRIFT_UP, SAT_MIN, SAT_MAX);
      if (sp.sat <= LEAVE_SAT) { d.spouses = d.spouses.filter(x => x !== sp); G.news.push(fill(T.leave, { p: sp.name })); continue; }
      if (isDemo() || d.children.filter(c => c.alive !== false).length >= MAX_CHILDREN || !fertile(sp)) continue;
      if (Math.random() < childChance(sp)) {
        const sex = Math.random() < 0.5 ? 'm' : 'f', ch = { id: ++d.seq, name: newName(sex, surname()), sex, by: G.y, edu: 'balanced', mentor: null, mother: sp.name, alive: true };
        d.children.push(ch); G.news.push(fill(T.birth, { p: sp.name, c: ch.name }));
      }
      sp.cb = 0;   // 이번 달 가산분은 판정 뒤 지움
    }
  }

  /* ---- 계승 ---- */
  function applyEdu(ch, p) {
    const st = p.st || (p.st = {}), bonus = ch.edu === 'balanced' ? EDU_BALANCE : EDU_BONUS;
    for (const k of (EDU_STAT[ch.edu] || EDU_STAT.balanced)) st[k] = (+st[k] || 0) + bonus;
    if (ch.mentor) { const k = (EDU_STAT[ch.edu] || EDU_STAT.balanced)[0]; st[k] = (+st[k] || 0) + MENTOR_BONUS; }
  }
  async function succeed() {
    const d = ensure(), p = G.p, T = tx(); if (!d || !p || isKing()) return false;
    const alive = d.children.filter(c => c.alive !== false && ageOf(c) >= ADULT_AGE);
    const chosen = alive.length ? pick(alive) : null;   // 한 명을 무작위로. (성년 자녀가 없으면 양자)
    const old = p.name; let heir, adopted = false;
    if (chosen) heir = chosen; else { const sex = Math.random() < 0.5 ? 'm' : 'f'; heir = { id: ++d.seq, name: newName(sex, surname()), sex, by: G.y - ADOPT_AGE, edu: 'balanced', mentor: null, alive: true }; adopted = true; }
    const m0 = p.money, f0 = p.fame;
    // 1209 설계봇1: 재산 상속(설계8e Wealth1209.inherit) — 주인공 대마다 'dyn:<대>' 기록으로 칸·분위·재산 절반을 넘김
    try { const W = window.Wealth1209, c = G.cities && G.cities[p.city]; if (W && typeof W.inherit === 'function' && c) W.inherit({ id: 'dyn:' + d.gen, age: p.age, n: old }, { id: 'dyn:' + (d.gen + 1), age: ageOf(heir), n: heir.name }, c); } catch (e) { console.error('dynasty1207 inherit', e); }
    p.name = heir.name; p.sex = heir.sex; p.age = Math.max(ADULT_AGE, ageOf(heir));
    p.life = Math.max(p.age + HEIR_LIFE_PAD, HEIR_LIFE_MIN + rnd(0, HEIR_LIFE_RAND));
    p.money = Math.round(m0 * MONEY_KEEP); p.fame = Math.round((f0 || 0) * FAME_KEEP);
    for (const r of (G.ret || [])) if (r && typeof r.loy === 'number') r.loy = clamp(Math.round(r.loy * LOY_KEEP), 0, LOY_MAX);
    try { p.heroId = null; } catch (e) { }
    p.lifeS = null; p.lifeNext = null;
    applyEdu(heir, p);
    d.children = d.children.filter(c => c !== chosen);   // 이은 자녀는 주인공이 되고, 나머지 형제는 가문에 남는다
    d.heir = null; d.gen++; d.spouses = [];             // 새 대는 혼인을 새로 시작한다(선대 배우자는 가문을 떠난 것으로)
    const msg = adopted ? fill(T.adopt, { n: heir.name }) : fill(T.succ, { o: old, n: heir.name, m: Math.round(MONEY_KEEP * 100), f: Math.round(FAME_KEEP * 100) });
    G.news.push('!' + msg);
    try { if (window.Chron1207 && typeof Chron1207.log === 'function') Chron1207.log({ year: G.y, month: G.m, type: 'dynasty', title: T.btn, summary: msg }); } catch (e) { }
    if (typeof say === 'function') await say(msg);
    return true;
  }
  if (typeof checkEnd === 'function' && !isDemo()) {
    const _ce = checkEnd;
    checkEnd = async function () {
      try { if (G && G.flags && G.flags.endDeath && !isKing()) { if (await succeed()) { G.flags.endDeath = 0; if (typeof refresh === 'function') refresh(); return; } } } catch (e) { console.error('dynasty1207', e); }
      return _ce.apply(this, arguments);
    };
  }
  if (typeof monthly === 'function') {
    const _mo = monthly;
    window.monthly = monthly = function () {
      const out = _mo.apply(this, arguments);
      const post = () => { try { monthlyTick(); } catch (e) { console.error('dynasty1207', e); } };
      if (out && typeof out.then === 'function') return out.then(v => { post(); return v; });
      post(); return out;
    };
  }

  /* ---- 창 ---- */
  function mentors() { const out = []; try { for (const r of (G.ret || [])) if (r && (r.thId || (r.rid && String(r.rid).startsWith('th_')))) out.push({ id: r.thId || String(r.rid).slice(3), name: r.n || r.name || r.thId }); } catch (e) { } return out; }
  function open() {
    const d = ensure(), p = G.p; if (!d || typeof openWin !== 'function' || isKing()) return;
    const T = tx(), cands = candidates(), cost = weddingCost(), full = d.spouses.length >= maxPartners(), mts = mentors();
    const spRows = d.spouses.map(s => `<tr><td>${esc(s.name)}</td><td>${T.age.replace('{a}', ageOf(s))}</td><td>${T.sat} ${satisfactionOf(s)}</td></tr>`).join('') || `<tr><td>${esc(T.nosp)}</td></tr>`;
    const candRows = full ? '' : cands.map((c, i) => `<tr><td>${esc(c.name)}</td><td>${T.age.replace('{a}', G.y - c.by)}</td><td><button data-m="${i}"${p.money < cost || (p.age || 0) < MARRY_AGE ? ' disabled' : ''}>${d.spouses.length && d.phil ? fill(T.concub, { m: cost + T.u }) : fill(T.marry, { m: cost + T.u })}</button></td></tr>`).join('');
    const chRows = d.children.filter(c => c.alive !== false).map(c => `<tr><td>${esc(c.name)}</td><td>${T.age.replace('{a}', ageOf(c))}</td><td><select data-e="${c.id}">${EDUS.map((e, i) => `<option value="${e}"${c.edu === e ? ' selected' : ''}>${esc(T['edu' + i])}</option>`).join('')}</select></td><td>${mts.length ? `<select data-t="${c.id}"><option value="">${esc(T.mentor)}: ${esc(T.nomentor)}</option>${mts.map(m => `<option value="${esc(m.id)}"${c.mentor === m.id ? ' selected' : ''}>${esc(m.name)}</option>`).join('')}</select>` : ''}</td></tr>`).join('') || `<tr><td>${esc(T.noch)}</td></tr>`;
    openWin(T.title, `<p class="sub">${esc((() => { if (!isDemo()) return T.sub; const q = String(T.sub).split(/(?<=[.。！!])\s*/).filter(Boolean); return q.length >= 3 ? q.slice(0, -1).join(' ') : T.sub; })())}</p><p><label><input type="checkbox" id="dyn-phil"${d.phil ? ' checked' : ''}> ${esc(T.phil)}</label></p><h4>${esc(T.sp)}</h4><table class="tbl">${spRows}</table>${candRows ? `<h4>${esc(T.cand)}</h4><table class="tbl">${candRows}</table>` : ''}${isDemo() ? '' : `<h4>${esc(T.ch)} (${d.children.filter(c => c.alive !== false).length}/${MAX_CHILDREN})</h4><table class="tbl">${chRows}</table>`}`, w => {
      const ph = w.querySelector('#dyn-phil'); if (ph) ph.addEventListener('change', () => { d.phil = ph.checked; });
      w.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => { if (marry(+b.dataset.m, d.spouses.length > 0)) { open(); if (typeof refresh === 'function') refresh(); } }));
      w.querySelectorAll('[data-e]').forEach(s => s.addEventListener('change', () => { const c = d.children.find(x => x.id === +s.dataset.e); if (c && EDUS.includes(s.value)) c.edu = s.value; }));
      w.querySelectorAll('[data-t]').forEach(s => s.addEventListener('change', () => { const c = d.children.find(x => x.id === +s.dataset.t); if (c) c.mentor = s.value || null; }));
    });
  }
  function mountButton() {
    if (!document.body) return;
    const b = document.createElement('button'); b.id = 'dyn1207-btn'; b.textContent = tx().btn;
    b.style.cssText = 'position:fixed;left:8px;top:180px;z-index:40;display:none;padding:4px 10px;font-size:12px;opacity:.9;cursor:pointer';
    b.addEventListener('click', open); document.body.appendChild(b);
    setInterval(() => { let show = false; try { show = typeof G !== 'undefined' && !!G && !!G.p && !isKing(); } catch (e) { } b.style.display = show ? '' : 'none'; b.textContent = tx().btn; }, BTN_CHECK_MS);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountButton); else mountButton();
  window.Dynasty1207 = { open, ensure, marry, candidates, succeed, monthlyTick, satisfactionOf, childChance, boost, spouses: () => (ensure() ? ensure().spouses : []), hooks, TX, CONST: { MAX_CHILDREN, MONEY_KEEP, FAME_KEEP, LOY_KEEP } };
/* 1209 설계12: 배드 엔딩 「후손으로 이어 하기」가 쓰도록 계승만 밖으로 내놓음(동작은 그대로) */
window.Dynasty1207 = Object.assign(window.Dynasty1207 || {}, { succeed: () => (isDemo() ? Promise.resolve(false) : succeed()) });
})();
