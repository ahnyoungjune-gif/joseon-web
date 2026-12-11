/* ==== explore1124.js (11/24): 탐험 · 발견 · 권위 · 박물관 · 나라별 인구 고증 — 웹판 전용(체험판 제외)
   사용자 11/24: 「탐험가 클래스를 새로 만들어서 명소·특산 동물·식물 찾는 퀘스트를 한양의 임금에게 받도록 해.
     영지의 군주나 국왕이면 권위라는 수치를 새로 만들어서, 명소(박물관을 새로 지을 수 있게 — 테크트리에 없으면 새로 만들고 거기 전시)와
     특산 동물·식물을 찾아서 동물원에서 시민들이 볼 수 있게 해. 찾으면 1~100점. 권위가 높을수록 외교에서 상대 나라가 굽신거리고 이민이 많이 오게.
     조선 인구에 비례해서 다른 나라도 고증에 맞게 인구 설정. 지력·학문·체력만 올리고 회차 보너스는 없음.
     발견은 전쟁으로 그 도시 점령과 정보부대 파견 때. 정보부대 명령을 도시 발견 / 탐험 둘로 나누고, 탐험이면 이런 발견을 하게.
     지역이 넓으면 탐험 %를 보여 주고, 몇 달을 탐험해야 발견되는 것도 만들어 놓고.」
   - 발견할 것: 명소 84곳(memo1123 M23_LM, 세워진 해가 지난 곳만) + 생물 119종(species1124 Species1124.list()).
   - 카드(가서 본 것)와 발견(나라가 공식으로 찾아 기록한 것)은 다르다. 발견하면 카드도 같이 얻는다.
   - 발견 길: ① 정보부대 「탐험」 명령(지역을 골라 매달 탐험 → 탐험 %), ② 전쟁·원정으로 도시를 차지(둘레 것), ③ 탐험가 직업(임금의 탐험 명 · 둘레 탐험 · 원양 항해).
   - 같은 고을에 오래 머물러야 하는 것: need(달). 탐험 진척이 need 를 채우면 발견.
   - 숫자는 맨 위 상수에서만 고친다. memo1123.js(window.M23) · cards1123.js · species1124.js 뒤에 불러야 한다. */
(function () {
'use strict';
if (!window.M23 || window.M23_IS_DEMO) return;
window.EXP1124 = true;   // species1124.js: 지나가다 만난 짐승은 카드만, 동물원은 발견해야
const { L, wrap, addD } = window.M23;

/* ---------------- 숫자 (여기서만 고친다) ---------------- */
const HANYANG = [37.57, 126.98];
const SCORE_MIN = 1, SCORE_MAX = 100;
const NEED_MAX = 6;                 // 가장 오래 걸리는 발견(달)
const CONQ_RAD_EA = 0.5;            // 동아시아 고을을 차지하면 둘레 이 반경(도) 안의 것을
const CONQ_RAD_W = 1.5;             // 세계 도시를 차지하면
const CONQ_FREE_NEED = 1;           // 차지하자마자 바로 발견되는 것(need 이하), 나머지는 진척만
const CONQ_BOOST = 1;               // 차지할 때 나머지에 더해 주는 탐험 달 수
const EXPL_ARRIVE_RAD = 0.4;        // 탐험가가 고을에 들르면 이 반경 안 need 1 짜리는 바로 발견
const EXPL_ACT_RAD = 0.8;           // 탐험가 「둘레 탐험」 반경
const EXPL_ACT_DAYS = 10;           // 「둘레 탐험」 하루 수
const EXPL_ACT_STA = 30;            // 「둘레 탐험」 기력
const EXPL_ACT_MONTHS = 0.4;        // 「둘레 탐험」 한 번에 쌓이는 탐험 달 (지력 보정 곱)
const EXPL_WORLD_RAD = 2.0;         // 탐험가가 원양 항해로 다녀온 세계 도시 둘레
const INTEL_SPREAD = 1;             // 정보부대 탐험: 한 달 진척 = 부대 단위 ÷ max(1, 남은 것 ÷ 이 값)
const QUEST_N = 3;
const JEONGJO_Y = [1776, 1800];        // 1125: 정조 재위 — 임금 탐험 명이 생물만
const JEONGJO_N = 5;                    // 정조 때 한 번에 맡기는 생물 수
const isJeongjo = () => hasG() && G.y >= JEONGJO_Y[0] && G.y < JEONGJO_Y[1];                  // 임금이 한 번에 맡기는 것
const QUEST_MONTHS = [24, 30, 36];  // 맡기는 기한(달) — 조선 / 이웃 나라 / 온 세상
const QUEST_PAY = 100;   /* 1125: 점수 120 → 12,000냥 (예전 40) */               // 보상: 점수 × 이 냥
const AUTH_DIV = 20;                // 권위 = 전시된 발견 점수 합 ÷ 이 값
const AUTH_UNSHOWN = 0.3;
const AUTH_SP = 1.0, AUTH_SP_ZOO = 1.5;   // 1125: 생물 발견 권위(동물원 없어도 100%, 동물원 전시 150%)
const SP_MB_MUL = 1.5;                    // 1125: 생물 발견 연구점 → 의학·생물학 기술 ×1.5
const MB_FIELDS = ['med', 'bio'];           // 박물관이 없을 때 명소 발견은 기록만(이 비율만 권위)
const AUTH_POW = 250;               // 외교 때 내 힘 × (1 + 권위 ÷ 이 값)
const AUTH_REL_UP = 200;            // 좋은 관계 변화 × (1 + 권위 ÷ 이 값)
const AUTH_REL_DN = 300;            // 나쁜 관계 변화 ÷ (1 + 권위 ÷ 이 값) (외교 행동 중)
const AUTH_TRIB = 800;              // 매달 나라마다 예물 확률 = 권위 ÷ 이 값 (최대 0.4)
const AUTH_IMM = [2, 6];            // 매달 외국인 이민 = 권위 × (이 범위 난수)
const AUTH_MOVE = 40000;            // 이웃 나라 고을 사람이 옮겨 올 비율 = 권위 ÷ 이 값 (최대 1%)
const MUSEUM_COST = 4000;
const MUSEUM_FX = { edu: 4, mind: 4 };
const STAT_CAP = 100;
// 발견 보상 (탐험가 본인이 찾은 것 / 나라가 찾은 것): 지력·체력·학문(지금 연구 목표에 연구점)
const GAIN_SELF = { intDiv: 100, hp: 0, hpNeed2: 1, resMul: 1 };   // 지력 +1 확률 = 점수 ÷ intDiv · 체력은 몇 달 걸리는 발견(need≥2)만
const GAIN_NATION = { intAt: 60, resMul: 0.5 };   // 학문(연구점) = 점수 × resMul (11/24 시험: ×4 는 발견마다 기술이 하나씩 끝나 너무 셈)
const FAME_DIV = 10;                // 탐험가 본인이 찾으면 명성 +점수÷이 값 (11/24: 탐험가는 명성을 쌓는 직업)

// 명소: 오래 탐험해야 찾는 곳(달) · 이름난 정도(점수 더하기)
const LM_NEED = { mcp: 6, oyt: 3, mrn: 3, cbb: 3, ptr: 4, igz: 4, vcf: 4, klm: 4, ulr: 4, grc: 3, ylw: 3, bkl: 2, hls: 2, bds: 3, kgs: 2, jrs: 2, srs: 2, ulg: 3, glk: 2, hgs: 2, hlb: 2, cht: 3, ttw: 2, tmb: 3, dhg: 3, ptl: 3, bbd: 3, agk: 2, tss: 2, fuj: 2, ngr: 2, hwi: 3, sop: 2, tbm: 2, cpr: 2, kka: 3, bgn: 2, wlk: 1 };
const LM_FAME = { oyt: 15, mrn: 12, cbb: 15, pyr: 30, twl: 25, fbc: 20, tjm: 25, col: 20, mcp: 30, agk: 25, hgs2: 15, gbg: 10, bgs: 10, sgc: 12, his: 15, ptr: 20, cht: 15, kka: 15, eft: 10, krm: 10, ntd: 10, vtc: 10, acr: 20, sth: 15, fuj: 15, grc: 20, ngr: 15, igz: 15, vcf: 15, klm: 15, ulr: 15, bds: 15, kgs: 12, dhg: 15, tcw: 25, bbd: 20, shw: 10, csd: 10 };

// 나라 인구 고증(백만 명): 해마다 조선 대비 비율로 맞춘다. cov = 게임 고을이 그 나라 인구를 얼마나 담는지
const POP_Y = [1392, 1500, 1592, 1600, 1650, 1700, 1800, 1850, 1900, 1950, 2000, 2025];
const POP_H = {
  joseon:  [5.6, 9, 10, 8, 9.6, 12.9, 17.5, 16.3, 16, 30, 72, 77],   // 설계8b 1209: index.html POP_HIST.joseon 과 같은 곡선
  china:   [75, 110, 160, 150, 125, 150, 330, 430, 420, 550, 1260, 1410],
  japan:   [9, 15, 17, 17, 22, 28, 30, 32, 44, 84, 127, 124],
  jurchen: [0.5, 0.8, 1.0, 1.0, 0.5, 0.6, 2, 3, 15, 40, 107, 97],
  mongol:  [1.5, 1.5, 1.5, 1.5, 1.4, 1.3, 1.3, 1.3, 1.4, 2, 4, 5],
  ryukyu:  [0.05, 0.08, 0.1, 0.1, 0.11, 0.15, 0.2, 0.2, 0.45, 0.7, 1.3, 1.47]
};
const POP_COV = { china: 0.85, japan: 1, jurchen: 1, mongol: 0.8, ryukyu: 1 };
const POP_STEP = 0.25;              // 해마다 목표 쪽으로 이만큼 다가간다 (처음 한 번은 바로 맞춤)

/* ---------------- 글 (한국어|영어 — 다른 언어는 영어로) ---------------- */
addD({
  ex_btn: '권위·발견|Authority & discoveries|権威・発見|权威·发现|權威·發現|Autoridad y hallazgos|Autoridade e descobertas|Autorität & Entdeckungen|Autorité et découvertes|Власть и открытия|Uy quyền & phát hiện|Wibawa & penemuan|Otorite ve keşifler|Autorytet i odkrycia|Autorità e scoperte|Влада й відкриття|อำนาจบารมีและการค้นพบ|الهيبة والاكتشافات|प्रभाव·खोजें',
  ex_title: '권위 · 발견 기록|Authority & discovery records|権威・発見の記録|权威·发现记录|權威·發現紀錄|Registro de autoridad y hallazgos|Registro de autoridade e descobertas|Autorität & Entdeckungsliste|Registre d’autorité et de découvertes|Записи власти и открытий|Sổ uy quyền & phát hiện|Catatan wibawa & penemuan|Otorite ve keşif kayıtları|Rejestr autorytetu i odkryć|Registro di autorità e scoperte|Записи влади й відкриттів|บันทึกอำนาจบารมีและการค้นพบ|سجل الهيبة والاكتشافات|प्रभाव · खोजों का अभिलेख',
  ex_auth: '권위|Authority|権威|权威|權威|Autoridad|Autoridade|Autorität|Autorité|Власть|Uy quyền|Wibawa|Otorite|Autorytet|Autorità|Влада|อำนาจบารมี|الهيبة|प्रभाव',
  ex_authNone: '영지가 없어 권위가 없다. 영지의 군주나 국왕이 되면 발견이 권위가 된다.|No domain, so no authority. Become a lord or king and discoveries turn into authority.|領地がないので権威もない。領主か国王になれば発見が権威になる。|没有领地，就没有权威。成为领主或国王后，发现会化为权威。|沒有領地，就沒有權威。成為領主或國王後，發現會化為權威。|Sin dominio no hay autoridad. Sé señor o rey y los hallazgos se volverán autoridad.|Sem domínio, não há autoridade. Torne-se senhor ou rei e as descobertas viram autoridade.|Ohne Gebiet keine Autorität. Werde Fürst oder König, dann werden Entdeckungen zu Autorität.|Sans domaine, pas d’autorité. Devenez seigneur ou roi et les découvertes deviendront autorité.|Нет владений — нет власти. Станьте владетелем или королём, и открытия превратятся во власть.|Không có lãnh địa thì không có uy quyền. Hãy làm lãnh chúa hoặc vua, phát hiện sẽ thành uy quyền.|Tanpa wilayah, tak ada wibawa. Jadilah penguasa atau raja agar penemuan menjadi wibawa.|Toprağın yoksa otoriten de yok. Bey ya da kral ol, keşifler otoriteye dönüşsün.|Bez ziem nie ma autorytetu. Zostań panem lub królem, a odkrycia staną się autorytetem.|Senza domini non c’è autorità. Diventa signore o re e le scoperte diventeranno autorità.|Немає володінь — немає влади. Станьте володарем чи королем, і відкриття стануть владою.|ไม่มีดินแดนจึงไม่มีอำนาจบารมี เป็นเจ้าครองแคว้นหรือกษัตริย์แล้วการค้นพบจะกลายเป็นบารมี|لا أرض لك فلا هيبة. كن أميرًا أو ملكًا فتصير الاكتشافات هيبة.|राज्य न होने से आपका कोई प्रभाव नहीं है। सामंत या राजा बनने पर खोजें आपका प्रभाव बढ़ाएँगी।',
  ex_authLine: '권위 <b>{0}</b> · 외교 때 위세 ×{1} · 매달 예물 확률 {2}% · 매달 이민 약 {3}명|Authority <b>{0}</b> · diplomatic weight ×{1} · monthly tribute chance {2}% · about {3} immigrants a month|権威 <b>{0}</b> ・外交の威勢 ×{1} ・毎月の献上確率 {2}% ・毎月の移民 約{3}人|权威 <b>{0}</b> · 外交威势 ×{1} · 每月进贡概率 {2}% · 每月移民约 {3} 人|權威 <b>{0}</b> · 外交威勢 ×{1} · 每月進貢機率 {2}% · 每月移民約 {3} 人|Autoridad <b>{0}</b> · peso diplomático ×{1} · tributo mensual {2}% · unos {3} inmigrantes al mes|Autoridade <b>{0}</b> · peso diplomático ×{1} · tributo mensal {2}% · cerca de {3} imigrantes por mês|Autorität <b>{0}</b> · diplomatisches Gewicht ×{1} · Tributchance pro Monat {2}% · etwa {3} Einwanderer pro Monat|Autorité <b>{0}</b> · poids diplomatique ×{1} · tribut mensuel {2} % · environ {3} immigrants par mois|Власть <b>{0}</b> · вес в дипломатии ×{1} · дань в месяц {2}% · около {3} переселенцев в месяц|Uy quyền <b>{0}</b> · uy thế ngoại giao ×{1} · cơ hội cống nạp mỗi tháng {2}% · khoảng {3} người di cư mỗi tháng|Wibawa <b>{0}</b> · bobot diplomasi ×{1} · peluang upeti per bulan {2}% · sekitar {3} imigran per bulan|Otorite <b>{0}</b> · diplomatik ağırlık ×{1} · aylık haraç şansı %{2} · ayda yaklaşık {3} göçmen|Autorytet <b>{0}</b> · waga dyplomatyczna ×{1} · szansa trybutu co miesiąc {2}% · ok. {3} imigrantów miesięcznie|Autorità <b>{0}</b> · peso diplomatico ×{1} · tributo mensile {2}% · circa {3} immigrati al mese|Влада <b>{0}</b> · вага в дипломатії ×{1} · данина щомісяця {2}% · близько {3} переселенців на місяць|บารมี <b>{0}</b> · น้ำหนักทางการทูต ×{1} · โอกาสได้บรรณาการต่อเดือน {2}% · ผู้อพยพราว {3} คนต่อเดือน|الهيبة <b>{0}</b> · ثقل دبلوماسي ×{1} · فرصة الجزية شهريًا {2}% · نحو {3} مهاجرًا في الشهر|प्रभाव <b>{0}</b> · कूटनीतिक दबदबा ×{1} · मासिक भेंट मिलने की संभावना {2}% · हर माह लगभग {3} प्रवासी',
  ex_authHow: '권위 = 전시된 발견 점수 합 ÷ {0}. 명소는 박물관에, 생물은 동물원에 전시돼야 다 친다(박물관이 없으면 명소는 {1}%만).|Authority = sum of exhibited discovery scores ÷ {0}. Landmarks count fully in a museum, species in a zoo (without a museum landmarks count only {1}%).|権威 = 展示された発見の点数合計 ÷ {0}。名所は博物館に、生き物は動物園に展示して満点になる（博物館がなければ名所は{1}%だけ）。|权威 = 已展出发现的分数总和 ÷ {0}。名胜要在博物馆、生物要在动物园展出才全额计算（没有博物馆时名胜只算 {1}%）。|權威 = 已展出發現的分數總和 ÷ {0}。名勝要在博物館、生物要在動物園展出才全額計算（沒有博物館時名勝只算 {1}%）。|Autoridad = suma de puntos de hallazgos expuestos ÷ {0}. Los lugares cuentan completos en un museo y las especies en un zoo (sin museo, los lugares solo valen {1}%).|Autoridade = soma dos pontos de descobertas expostas ÷ {0}. Lugares contam inteiros num museu, espécies num zoológico (sem museu, lugares valem só {1}%).|Autorität = Summe der ausgestellten Entdeckungspunkte ÷ {0}. Sehenswürdigkeiten zählen voll im Museum, Arten im Zoo (ohne Museum zählen Sehenswürdigkeiten nur {1}%).|Autorité = somme des points des découvertes exposées ÷ {0}. Les sites comptent pleinement au musée, les espèces au zoo (sans musée, les sites ne comptent que {1} %).|Власть = сумма очков выставленных открытий ÷ {0}. Достопримечательности полностью учитываются в музее, виды — в зоопарке (без музея достопримечательности дают лишь {1}%).|Uy quyền = tổng điểm phát hiện được trưng bày ÷ {0}. Danh lam tính đủ khi ở bảo tàng, sinh vật khi ở sở thú (không có bảo tàng thì danh lam chỉ tính {1}%).|Wibawa = jumlah skor penemuan yang dipamerkan ÷ {0}. Situs dihitung penuh di museum, spesies di kebun binatang (tanpa museum situs hanya {1}%).|Otorite = sergilenen keşif puanları toplamı ÷ {0}. Yerler müzede, türler hayvanat bahçesinde tam sayılır (müze yoksa yerler yalnızca %{1}).|Autorytet = suma punktów wystawionych odkryć ÷ {0}. Zabytki liczą się w pełni w muzeum, gatunki w zoo (bez muzeum zabytki dają tylko {1}%).|Autorità = somma dei punti delle scoperte esposte ÷ {0}. I luoghi contano pieni in un museo, le specie in uno zoo (senza museo i luoghi valgono solo {1}%).|Влада = сума очок виставлених відкриттів ÷ {0}. Пам’ятки зараховуються повністю в музеї, види — у зоопарку (без музею пам’ятки дають лише {1}%).|บารมี = คะแนนการค้นพบที่จัดแสดงรวมกัน ÷ {0} สถานที่นับเต็มเมื่ออยู่ในพิพิธภัณฑ์ สิ่งมีชีวิตนับเต็มเมื่ออยู่ในสวนสัตว์ (ไม่มีพิพิธภัณฑ์ สถานที่นับเพียง {1}%)|الهيبة = مجموع نقاط الاكتشافات المعروضة ÷ {0}. تُحسب المعالم كاملة في المتحف والكائنات في حديقة الحيوان (بلا متحف تُحسب المعالم {1}% فقط).|प्रभाव = प्रदर्शित खोजों के अंकों का योग ÷ {0}। पूरे अंक पाने के लिए दर्शनीय स्थल संग्रहालय में और जीव चिड़ियाघर में प्रदर्शित होने चाहिए (संग्रहालय न होने पर दर्शनीय स्थलों के केवल {1}% अंक)।',
  ex_found: '발견 {0} / {1} · 점수 합 {2}|Discovered {0} / {1} · total score {2}|発見 {0} / {1} ・点数合計 {2}|发现 {0} / {1} · 分数合计 {2}|發現 {0} / {1} · 分數合計 {2}|Hallazgos {0} / {1} · puntos totales {2}|Descobertas {0} / {1} · pontos totais {2}|Entdeckt {0} / {1} · Punkte gesamt {2}|Découvertes {0} / {1} · total {2} pts|Открыто {0} / {1} · очков {2}|Đã phát hiện {0} / {1} · tổng điểm {2}|Ditemukan {0} / {1} · total skor {2}|Keşfedilen {0} / {1} · toplam puan {2}|Odkryto {0} / {1} · razem {2} pkt|Scoperte {0} / {1} · punti totali {2}|Відкрито {0} / {1} · очок {2}|ค้นพบ {0} / {1} · คะแนนรวม {2}|اكتُشف {0} / {1} · مجموع النقاط {2}|खोजें {0} / {1} · कुल अंक {2}',
  ex_reg: '지역|Region|地域|地区|地區|Región|Região|Region|Région|Область|Vùng|Wilayah|Bölge|Region|Regione|Область|ภูมิภาค|المنطقة|क्षेत्र', ex_pct: '탐험|Explored|探検|探索|探索|Explorado|Explorado|Erkundet|Exploré|Исследовано|Đã thám hiểm|Dijelajahi|Keşif|Zbadano|Esplorato|Досліджено|สำรวจแล้ว|المستكشَف|अन्वेषण', ex_left: '남은 것|Undiscovered|未発見|未发现|未發現|Sin descubrir|Não descoberto|Unentdeckt|Non découvert|Не открыто|Chưa phát hiện|Belum ditemukan|Bulunmayan|Nieodkryte|Non scoperto|Не відкрито|ยังไม่พบ|لم يُكتشف|शेष',
  ex_regNote: '지역이 넓으면 몇 달을 탐험해야 찾는 것이 있다. 정보부대에 「탐험」 명령을 내리거나, 탐험가로 직접 다니거나, 그 둘레 도시를 차지하면 찾는다.|Large regions hide things that take months of exploring. Order intel corps to explore, travel as an explorer, or take a nearby city.|広い地域には何か月も探検しないと見つからないものがある。情報部隊に「探検」を命じるか、探検家として歩くか、近くの都市を取れば見つかる。|广阔的地区藏着需要探索数月才能找到的东西。给情报部队下「探索」命令、以探险家身份亲自走访，或攻占附近的城市即可发现。|廣闊的地區藏著需要探索數月才能找到的東西。給情報部隊下「探索」命令、以探險家身分親自走訪，或攻占附近的城市即可發現。|Las regiones grandes esconden cosas que exigen meses de exploración. Ordena explorar al cuerpo de inteligencia, viaja como explorador o toma una ciudad cercana.|Regiões grandes escondem coisas que exigem meses de exploração. Mande o corpo de inteligência explorar, viaje como explorador ou tome uma cidade próxima.|Große Regionen verbergen Dinge, die monatelange Erkundung brauchen. Lass den Nachrichtendienst erkunden, reise als Entdecker oder nimm eine nahe Stadt ein.|Les grandes régions cachent des choses qui demandent des mois d’exploration. Ordonnez au renseignement d’explorer, voyagez en explorateur ou prenez une ville proche.|В больших областях есть то, что ищут месяцами. Прикажите разведке исследовать, путешествуйте исследователем или возьмите ближний город.|Vùng rộng có những thứ phải thám hiểm nhiều tháng mới thấy. Ra lệnh cho đội tình báo thám hiểm, tự đi với tư cách nhà thám hiểm, hoặc chiếm thành gần đó.|Wilayah luas menyimpan hal yang butuh berbulan-bulan penjelajahan. Perintahkan intel menjelajah, berkelana sebagai penjelajah, atau rebut kota terdekat.|Geniş bölgelerde aylarca keşif isteyen şeyler saklıdır. İstihbarata keşif emri ver, kâşif olarak gez ya da yakın bir şehri al.|Duże regiony skrywają rzeczy wymagające miesięcy badań. Każ wywiadowi badać, podróżuj jako odkrywca lub zajmij pobliskie miasto.|Le grandi regioni nascondono cose che richiedono mesi di esplorazione. Ordina all’intelligence di esplorare, viaggia da esploratore o prendi una città vicina.|Великі області приховують те, що шукають місяцями. Накажіть розвідці досліджувати, мандруйте дослідником або візьміть ближнє місто.|ภูมิภาคกว้างซ่อนสิ่งที่ต้องสำรวจหลายเดือนกว่าจะพบ สั่งหน่วยข่าวกรองให้สำรวจ ออกเดินทางเป็นนักสำรวจ หรือยึดเมืองใกล้เคียง|تخفي المناطق الواسعة أشياء تتطلب شهورًا من الاستكشاف. أمر الاستخبارات بالاستكشاف، أو سافر مستكشفًا، أو استولِ على مدينة قريبة.|बड़े क्षेत्रों में कुछ खोजों के लिए महीनों तक अन्वेषण करना पड़ता है। ख़ुफ़िया दस्ते को 「अन्वेषण」 का आदेश दें, अन्वेषक बनकर स्वयं यात्रा करें या आसपास का नगर जीतें।',
  ex_lm: '명소|Landmark|名所|名胜|名勝|Lugar|Lugar|Sehenswürdigkeit|Site|Достопримечательность|Danh lam|Situs|Önemli yer|Zabytek|Luogo|Пам’ятка|สถานที่สำคัญ|معلم|दर्शनीय स्थल', ex_sp: '생물|Species|生き物|生物|生物|Especie|Espécie|Art|Espèce|Вид|Sinh vật|Spesies|Tür|Gatunek|Specie|Вид|สิ่งมีชีวิต|كائن حي|जीव', ex_score: '{0}점|{0} pts|{0}点|{0}分|{0}分|{0} pts|{0} pts|{0} P.|{0} pts|{0} оч.|{0} điểm|{0} poin|{0} puan|{0} pkt|{0} pt|{0} оч.|{0} คะแนน|{0} نقطة|{0} अंक',
  ex_how_intel: '정보부대 탐험 후 발견|found after intel exploration|情報部隊の探検後に発見|情报部队探索后发现|情報部隊探索後發現|descubierto tras la exploración de inteligencia|descoberto após a exploração da inteligência|nach der Erkundung des Nachrichtendienstes entdeckt|découvert après l’exploration du renseignement|найдено после разведки-исследования|phát hiện sau khi tình báo thám hiểm|ditemukan setelah penjelajahan intel|istihbarat keşfinden sonra keşfedildi|odkryto po badaniach wywiadu|scoperto dopo l’esplorazione dell’intelligence|знайдено після розвідки-дослідження|พบหลังหน่วยข่าวกรองสำรวจ|اكتُشف بعد استكشاف الاستخبارات|ख़ुफ़िया दस्ते के अन्वेषण के बाद खोजा गया', ex_how_conq: '고을을 차지하며 발견|found when the town became yours|町を手に入れて発見|占得城邑时发现|占得城邑時發現|hallado al hacerte con la ciudad|achado ao tomar a cidade|beim Erwerb der Stadt entdeckt|trouvé en prenant la ville|найдено, когда город стал вашим|phát hiện khi thành trở thành của bạn|ditemukan saat kota menjadi milikmu|kasaba senin olunca bulundu|odkryto po przejęciu miasta|trovato quando la città è diventata tua|знайдено, коли місто стало вашим|พบเมื่อได้เมืองมาเป็นของเรา|اكتُشف حين صارت المدينة لك|नगर तुम्हारा होने पर खोजा गया|ditemui apabila bandar menjadi milikmu|gevonden toen de stad van jou werd|hittat när staden blev din|nalezeno, když se město stalo tvým|akkor találtad, amikor a város a tiéd lett|natuklasan nang maging iyo ang bayan|descoperit când orașul a devenit al tău', ex_how_expl: '탐험가 도착 후 발견|found on explorer’s arrival|探検家の到着後に発見|探险家抵达后发现|探險家抵達後發現|descubierto tras la llegada del explorador|descoberto após a chegada do explorador|nach Ankunft des Entdeckers entdeckt|découvert après l’arrivée de l’explorateur|найдено после прибытия исследователя|phát hiện sau khi nhà thám hiểm đến|ditemukan setelah penjelajah tiba|kaşif geldikten sonra keşfedildi|odkryto po przybyciu odkrywcy|scoperto dopo l’arrivo dell’esploratore|знайдено після прибуття дослідника|พบหลังนักสำรวจมาถึง|اكتُشف بعد وصول المستكشف|अन्वेषक के पहुँचने पर खोजा गया',
  ex_got: '발견! 「{0}」 · 업적 {1}점 · {2}|Discovered: {0} · {1} achievement pts · {2}|発見！「{0}」・実績 {1}点・{2}|发现！「{0}」 · 成就 {1} 分 · {2}|發現！「{0}」 · 成就 {1} 分 · {2}|¡Hallazgo! {0} · {1} pts de logro · {2}|Descoberta! {0} · {1} pts de conquista · {2}|Entdeckt: {0} · {1} Erfolgspunkte · {2}|Découverte : {0} · {1} pts de succès · {2}|Открытие: {0} · {1} оч. достижений · {2}|Phát hiện: {0} · {1} điểm thành tựu · {2}|Ditemukan: {0} · {1} poin prestasi · {2}|Keşif: {0} · {1} başarı puanı · {2}|Odkrycie: {0} · {1} pkt osiągnięć · {2}|Scoperta: {0} · {1} punti traguardo · {2}|Відкриття: {0} · {1} оч. досягнень · {2}|ค้นพบ! {0} · ความสำเร็จ {1} คะแนน · {2}|اكتشاف: {0} · {1} نقطة إنجاز · {2}|खोज लिया! 「{0}」 · {1} उपलब्धि अंक · {2}|Ditemui: {0} · {1} mata pencapaian · {2}|Ontdekt: {0} · {1} prestatiepunten · {2}|Upptäckt: {0} · {1} prestationspoäng · {2}|Objev: {0} · {1} b. úspěchů · {2}|Felfedezés: {0} · {1} teljesítménypont · {2}|Natuklasan: {0} · {1} puntos ng tagumpay · {2}|Descoperire: {0} · {1} puncte de realizare · {2}',
  ex_gain: '{0}: 지력 +{1} · 체력 +{2} · 학문 +{3}|{0}: Intellect +{1} · Stamina +{2} · Learning +{3}|{0}：知力 +{1}・体力 +{2}・学問 +{3}|{0}：智力 +{1} · 体力 +{2} · 学问 +{3}|{0}：智力 +{1} · 體力 +{2} · 學問 +{3}|{0}: Intelecto +{1} · Vigor +{2} · Saber +{3}|{0}: Intelecto +{1} · Vigor +{2} · Saber +{3}|{0}: Intellekt +{1} · Ausdauer +{2} · Gelehrsamkeit +{3}|{0} : Intellect +{1} · Endurance +{2} · Savoir +{3}|{0}: Интеллект +{1} · Выносливость +{2} · Учёность +{3}|{0}: Trí lực +{1} · Thể lực +{2} · Học vấn +{3}|{0}: Kecerdasan +{1} · Stamina +{2} · Ilmu +{3}|{0}: Zekâ +{1} · Dayanıklılık +{2} · İlim +{3}|{0}: Intelekt +{1} · Wytrzymałość +{2} · Wiedza +{3}|{0}: Intelletto +{1} · Vigore +{2} · Sapere +{3}|{0}: Інтелект +{1} · Витривалість +{2} · Ученість +{3}|{0}: สติปัญญา +{1} · พลังกาย +{2} · ความรู้ +{3}|{0}: الذكاء +{1} · القدرة +{2} · العلم +{3}|{0}: बुद्धि +{1} · शारीरिक क्षमता +{2} · विद्या +{3}',
  ex_fame: '명성 +{0}|Fame +{0}|名声 +{0}|名声 +{0}|名聲 +{0}|Fama +{0}|Fama +{0}|Ruhm +{0}|Renommée +{0}|Слава +{0}|Danh tiếng +{0}|Ketenaran +{0}|Ün +{0}|Sława +{0}|Fama +{0}|Слава +{0}|ชื่อเสียง +{0}|الشهرة +{0}|प्रतिष्ठा +{0}',
ex_mb: '의학·생물학 연구 +{0}|Medicine & biology research +{0}|医学・生物学の研究 +{0}|医学·生物学研究 +{0}|醫學·生物學研究 +{0}|Investigación médica y biológica +{0}|Pesquisa em medicina e biologia +{0}|Medizin- & Biologieforschung +{0}|Recherche en médecine et biologie +{0}|Исследования в медицине и биологии +{0}|Nghiên cứu y học & sinh học +{0}|Riset kedokteran & biologi +{0}|Tıp ve biyoloji araştırması +{0}|Badania medyczne i biologiczne +{0}|Ricerca medica e biologica +{0}|Дослідження в медицині й біології +{0}|أبحاث الطب والأحياء +{0}|งานวิจัยแพทย์และชีววิทยา +{0}|चिकित्सा और जीवविज्ञान शोध +{0}',
  ex_gainN: '학문 +{0}|Learning +{0}|学問 +{0}|学问 +{0}|學問 +{0}|Saber +{0}|Saber +{0}|Gelehrsamkeit +{0}|Savoir +{0}|Учёность +{0}|Học vấn +{0}|Ilmu +{0}|İlim +{0}|Wiedza +{0}|Sapere +{0}|Ученість +{0}|ความรู้ +{0}|العلم +{0}|विद्या +{0}',
  ex_view: '보기|View|見る|查看|查看|Ver|Ver|Ansehen|Voir|Смотреть|Xem|Lihat|Gör|Pokaż|Vedi|Дивитися|ดู|عرض|देखें',
  ex_museum: '박물관|Museum|博物館|博物馆|博物館|Museo|Museu|Museum|Musée|Музей|Bảo tàng|Museum|Müze|Muzeum|Museo|Музей|พิพิธภัณฑ์|متحف|संग्रहालय',
  ex_museumD: '발견한 명소의 기록·유물·그림을 전시해 시민이 본다|Exhibits records, relics and paintings of discovered landmarks|発見した名所の記録・遺物・絵を展示する|展出已发现名胜的记录、文物与画作|展出已發現名勝的紀錄、文物與畫作|Expone registros, reliquias y pinturas de los lugares descubiertos|Expõe registros, relíquias e pinturas dos lugares descobertos|Zeigt Berichte, Fundstücke und Bilder entdeckter Sehenswürdigkeiten|Expose récits, reliques et peintures des sites découverts|Выставляет записи, реликвии и картины открытых мест|Trưng bày ghi chép, di vật và tranh về các danh lam đã phát hiện|Memamerkan catatan, peninggalan, dan lukisan situs yang ditemukan|Keşfedilen yerlerin kayıt, eser ve resimlerini sergiler|Wystawia zapiski, relikty i obrazy odkrytych zabytków|Espone resoconti, reperti e dipinti dei luoghi scoperti|Виставляє записи, реліквії та картини відкритих місць|จัดแสดงบันทึก โบราณวัตถุ และภาพของสถานที่ที่ค้นพบ|يعرض سجلات المعالم المكتشفة وآثارها ورسومها|खोजे गए दर्शनीय स्थलों के अभिलेख, पुरावस्तुएँ और चित्र नागरिकों को दिखाने के लिए प्रदर्शित करता है',
  ex_t_museum: '박물관|Museum|博物館|博物馆|博物館|Museo|Museu|Museum|Musée|Музей|Bảo tàng|Museum|Müze|Muzeum|Museo|Музей|พิพิธภัณฑ์|متحف|संग्रहालय',
  ex_d_museum: '개항기 · 문화 — 발견한 명소의 기록과 유물을 모아 시민에게 보여 준다. 고을에 박물관을 지을 수 있고, 명소 발견이 모두 권위가 되며 관람료가 들어온다.|Opening era · culture — collect records and relics of discovered landmarks for citizens to see. Lets towns build a museum; landmark discoveries count fully toward authority and earn admission fees.|開港期・文化 — 発見した名所の記録と遺物を集めて市民に見せる。町に博物館を建てられ、名所の発見がすべて権威になり観覧料が入る。|开港期 · 文化 — 收集已发现名胜的记录与文物给百姓观看。可在城镇建造博物馆，名胜发现全额计入权威并带来门票收入。|開港期 · 文化 — 收集已發現名勝的紀錄與文物給百姓觀看。可在城鎮建造博物館，名勝發現全額計入權威並帶來門票收入。|Apertura · cultura — reúne registros y reliquias de los lugares descubiertos para el pueblo. Permite construir museos; los lugares cuentan completos para la autoridad y dan entradas.|Abertura · cultura — reúne registros e relíquias dos lugares descobertos para o povo ver. Permite construir museus; lugares contam inteiros para a autoridade e rendem ingressos.|Öffnungszeit · Kultur — sammelt Berichte und Fundstücke entdeckter Orte für das Volk. Erlaubt Museen in Städten; Sehenswürdigkeiten zählen voll zur Autorität und bringen Eintritt.|Ouverture · culture — réunit récits et reliques des sites découverts pour le peuple. Permet de bâtir des musées ; les sites comptent pleinement pour l’autorité et rapportent des entrées.|Эпоха открытия · культура — собирает записи и реликвии открытых мест для народа. Позволяет строить музеи; места полностью идут во власть и приносят плату за вход.|Thời mở cửa · văn hóa — gom ghi chép và di vật của danh lam đã phát hiện cho dân xem. Cho phép xây bảo tàng; danh lam tính đủ vào uy quyền và có vé vào cửa.|Masa keterbukaan · budaya — kumpulkan catatan dan peninggalan situs yang ditemukan untuk rakyat. Kota bisa membangun museum; situs dihitung penuh untuk wibawa dan memberi tiket masuk.|Açılış dönemi · kültür — keşfedilen yerlerin kayıt ve eserlerini halka gösterir. Şehirlere müze kurulur; yerler otoriteye tam sayılır ve giriş ücreti getirir.|Epoka otwarcia · kultura — gromadzi zapiski i relikty odkrytych miejsc dla ludu. Pozwala budować muzea; zabytki liczą się w pełni do autorytetu i dają opłaty za wstęp.|Apertura · cultura — raccoglie resoconti e reperti dei luoghi scoperti per il popolo. Permette di costruire musei; i luoghi contano pieni per l’autorità e fruttano biglietti.|Доба відкриття · культура — збирає записи й реліквії відкритих місць для народу. Дає змогу будувати музеї; пам’ятки повністю йдуть у владу й приносять плату за вхід.|ยุคเปิดประเทศ · วัฒนธรรม — รวบรวมบันทึกและโบราณวัตถุของสถานที่ที่ค้นพบให้ราษฎรชม สร้างพิพิธภัณฑ์ในเมืองได้ สถานที่นับเต็มเป็นบารมีและได้ค่าเข้าชม|عصر الانفتاح · ثقافة — يجمع سجلات المعالم المكتشفة وآثارها ليراها الناس. يتيح بناء المتاحف؛ وتُحسب المعالم كاملة في الهيبة وتدرّ رسوم دخول.|बंदरगाह खुलने का युग · संस्कृति — खोजे गए दर्शनीय स्थलों के अभिलेख और पुरावस्तुएँ एकत्र कर नागरिकों को दिखाएँ। नगर में संग्रहालय बनाया जा सकता है; दर्शनीय स्थलों की खोजों से पूरा प्रभाव मिलता है और प्रवेश शुल्क से आय होती है।',
  ex_musWin: '박물관 · 전시 {0}곳|Museum · {0} exhibits|博物館・展示 {0}件|博物馆 · 展品 {0} 处|博物館 · 展品 {0} 處|Museo · {0} piezas|Museu · {0} peças|Museum · {0} Exponate|Musée · {0} pièces|Музей · экспонатов: {0}|Bảo tàng · {0} hiện vật|Museum · {0} koleksi|Müze · {0} eser|Muzeum · {0} eksponatów|Museo · {0} reperti|Музей · експонатів: {0}|พิพิธภัณฑ์ · จัดแสดง {0} ชิ้น|المتحف · {0} معروضات|संग्रहालय · {0} स्थलों की प्रदर्शनी',
  ex_musNone: '아직 고을에 박물관이 없다 (연구 「박물관」 → 고을 「건설」, {0}냥)|No museum yet (research “Museum” → town “Build”, {0} nyang)|まだ博物館がない（研究「博物館」→町「建設」、{0}両）|还没有博物馆（研究「博物馆」→城镇「建设」，{0}两）|還沒有博物館（研究「博物館」→城鎮「建設」，{0}兩）|Aún no hay museo (investiga «Museo» → «Construir» en la ciudad, {0} nyang)|Ainda sem museu (pesquise «Museu» → «Construir» na cidade, {0} nyang)|Noch kein Museum (erforsche „Museum“ → Stadt „Bauen“, {0} Nyang)|Pas encore de musée (recherche « Musée » → « Construire » en ville, {0} nyang)|Музея пока нет (исследуйте «Музей» → «Строить» в городе, {0} нян)|Chưa có bảo tàng (nghiên cứu «Bảo tàng» → «Xây dựng» ở thành, {0} 兩)|Belum ada museum (riset «Museum» → «Bangun» di kota, {0} nyang)|Henüz müze yok (araştırma «Müze» → şehirde «İnşa», {0} nyang)|Brak muzeum (badanie „Muzeum” → „Buduj” w mieście, {0} nyang)|Ancora nessun museo (ricerca «Museo» → «Costruisci» in città, {0} nyang)|Музею ще немає (дослідіть «Музей» → «Будувати» в місті, {0} нян)|ยังไม่มีพิพิธภัณฑ์ (วิจัย «พิพิธภัณฑ์» → «ก่อสร้าง» ในเมือง {0} นยัง)|لا متحف بعد (ابحث «متحف» ← «بناء» في المدينة، {0} نيانغ)|नगर में अभी संग्रहालय नहीं है (「संग्रहालय」 का शोध → नगर में 「निर्माण」, {0} न्यांग)',
  ex_musLook: '박물관 둘러보기 (전시 {0}곳 · 하루 관람료 약 {1}냥)|Tour the museum ({0} exhibits · about {1} nyang a day)|博物館を見て回る（展示 {0}件・一日の観覧料 約{1}両）|参观博物馆（展品 {0} 处 · 每日门票约 {1} 两）|參觀博物館（展品 {0} 處 · 每日門票約 {1} 兩）|Recorrer el museo ({0} piezas · unos {1} nyang al día)|Visitar o museu ({0} peças · cerca de {1} nyang por dia)|Museum besichtigen ({0} Exponate · etwa {1} Nyang pro Tag)|Visiter le musée ({0} pièces · environ {1} nyang par jour)|Осмотреть музей (экспонатов {0} · около {1} нян в день)|Tham quan bảo tàng ({0} hiện vật · khoảng {1} 兩 mỗi ngày)|Berkeliling museum ({0} koleksi · sekitar {1} nyang per hari)|Müzeyi gez ({0} eser · günde yaklaşık {1} nyang)|Zwiedzaj muzeum ({0} eksponatów · ok. {1} nyang dziennie)|Visita il museo ({0} reperti · circa {1} nyang al giorno)|Оглянути музей (експонатів {0} · близько {1} нян на день)|เดินชมพิพิธภัณฑ์ (จัดแสดง {0} ชิ้น · ค่าเข้าชมราว {1} นยังต่อวัน)|جولة في المتحف ({0} معروضات · نحو {1} نيانغ يوميًا)|संग्रहालय देखें ({0} स्थलों की प्रदर्शनी · प्रतिदिन प्रवेश शुल्क से लगभग {1} न्यांग)',
  ex_musEmpty: '아직 전시할 발견이 없다.|Nothing discovered to exhibit yet.|まだ展示する発見がない。|还没有可展出的发现。|還沒有可展出的發現。|Aún no hay hallazgos que exponer.|Ainda não há descobertas para expor.|Noch nichts Entdecktes auszustellen.|Rien de découvert à exposer.|Пока нечего выставить.|Chưa có phát hiện để trưng bày.|Belum ada penemuan untuk dipamerkan.|Sergilenecek keşif yok.|Brak odkryć do wystawienia.|Ancora nessuna scoperta da esporre.|Поки нічого виставити.|ยังไม่มีการค้นพบให้จัดแสดง|لا اكتشافات للعرض بعد.|अभी प्रदर्शित करने के लिए कोई खोज नहीं है।',
  // 정보부대
  ex_corps: '정보부대 명령 (도시 발견 / 탐험)|Intel corps orders (find cities / explore)|情報部隊の命令（都市発見／探検）|情报部队命令（发现城市／探索）|情報部隊命令（發現城市／探索）|Órdenes de inteligencia (buscar ciudades / explorar)|Ordens da inteligência (achar cidades / explorar)|Befehle des Nachrichtendienstes (Städte finden / erkunden)|Ordres du renseignement (trouver des villes / explorer)|Приказы разведки (поиск городов / исследование)|Lệnh đội tình báo (tìm thành / thám hiểm)|Perintah intel (cari kota / jelajah)|İstihbarat emirleri (şehir bul / keşfet)|Rozkazy wywiadu (szukaj miast / badaj)|Ordini dell’intelligence (trova città / esplora)|Накази розвідки (пошук міст / дослідження)|คำสั่งหน่วยข่าวกรอง (หาเมือง / สำรวจ)|أوامر الاستخبارات (إيجاد المدن / الاستكشاف)|ख़ुफ़िया दस्ते के आदेश (नगर खोजें / अन्वेषण)',
  ex_modeCity: '도시 발견|Find cities|都市発見|发现城市|發現城市|Buscar ciudades|Achar cidades|Städte finden|Trouver des villes|Поиск городов|Tìm thành|Cari kota|Şehir bul|Szukaj miast|Trova città|Пошук міст|หาเมือง|إيجاد المدن|नगर खोजें', ex_modeExp: '탐험|Explore|探検|探索|探索|Explorar|Explorar|Erkunden|Explorer|Исследование|Thám hiểm|Jelajah|Keşfet|Badaj|Esplora|Дослідження|สำรวจ|استكشاف|अन्वेषण',
  ex_corpsNote: '「도시 발견」은 예전처럼 외국 고을·특산물·다가오는 적을 살핀다. 「탐험」은 고른 지역을 매달 뒤져 명소·특산 동물·식물을 찾는다(탐험 %). 지역은 정보부대 범위 안에서만 고를 수 있다.|“Find cities” scouts foreign towns, resources and threats as before. “Explore” searches the chosen region every month for landmarks and native species (explored %). Regions must be inside the corps’ range.|「都市発見」はこれまで通り外国の町・特産・迫る敵を探る。「探検」は選んだ地域を毎月探し、名所・特産の動物・植物を見つける（探検%）。地域は情報部隊の範囲内だけ選べる。|「发现城市」如以往侦察外国城镇、特产与来袭之敌。「探索」每月搜寻所选地区，寻找名胜与特有动植物（探索 %）。只能选择情报部队范围内的地区。|「發現城市」如以往偵察外國城鎮、特產與來襲之敵。「探索」每月搜尋所選地區，尋找名勝與特有動植物（探索 %）。只能選擇情報部隊範圍內的地區。|«Buscar ciudades» vigila ciudades extranjeras, recursos y amenazas como antes. «Explorar» recorre cada mes la región elegida en busca de lugares y especies (explorado %). Solo regiones dentro del alcance del cuerpo.|«Achar cidades» vigia cidades estrangeiras, recursos e ameaças como antes. «Explorar» vasculha todo mês a região escolhida atrás de lugares e espécies (explorado %). Só regiões dentro do alcance do corpo.|„Städte finden“ späht wie bisher fremde Städte, Rohstoffe und Bedrohungen aus. „Erkunden“ durchsucht jeden Monat die gewählte Region nach Sehenswürdigkeiten und Arten (erkundet %). Nur Regionen in Reichweite der Einheit.|« Trouver des villes » surveille villes étrangères, ressources et menaces comme avant. « Explorer » fouille chaque mois la région choisie à la recherche de sites et d’espèces (exploré %). Seulement les régions à portée du corps.|«Поиск городов» по-прежнему следит за чужими городами, ресурсами и угрозами. «Исследование» каждый месяц прочёсывает выбранную область в поисках мест и видов (исследовано %). Только области в пределах охвата отряда.|«Tìm thành» do thám thành nước ngoài, đặc sản và địch như trước. «Thám hiểm» mỗi tháng lùng vùng đã chọn tìm danh lam, động thực vật đặc hữu (thám hiểm %). Chỉ chọn vùng trong phạm vi của đội.|«Cari kota» mengintai kota asing, sumber daya, dan ancaman seperti biasa. «Jelajah» menyisir wilayah pilihan tiap bulan untuk situs dan spesies (dijelajahi %). Hanya wilayah dalam jangkauan pasukan.|«Şehir bul» eskisi gibi yabancı şehirleri, kaynakları ve tehditleri gözler. «Keşfet» seçilen bölgeyi her ay yerler ve türler için tarar (keşif %). Yalnızca birliğin menzilindeki bölgeler.|„Szukaj miast” jak dotąd śledzi obce miasta, surowce i zagrożenia. „Badaj” co miesiąc przeszukuje wybrany region w poszukiwaniu zabytków i gatunków (zbadano %). Tylko regiony w zasięgu oddziału.|«Trova città» sorveglia città straniere, risorse e minacce come prima. «Esplora» setaccia ogni mese la regione scelta in cerca di luoghi e specie (esplorato %). Solo regioni nel raggio del corpo.|«Пошук міст», як і раніше, стежить за чужими містами, ресурсами й загрозами. «Дослідження» щомісяця прочісує обрану область у пошуках місць і видів (досліджено %). Лише області в межах охоплення загону.|«หาเมือง» สอดแนมเมืองต่างชาติ ทรัพยากร และศัตรูเหมือนเดิม «สำรวจ» ค้นภูมิภาคที่เลือกทุกเดือนเพื่อหาสถานที่และสิ่งมีชีวิตประจำถิ่น (สำรวจ %) เลือกได้เฉพาะภูมิภาคในขอบเขตของหน่วย|«إيجاد المدن» يراقب المدن الأجنبية والموارد والأخطار كما من قبل. «استكشاف» يمشّط المنطقة المختارة كل شهر بحثًا عن المعالم والكائنات المحلية (المستكشَف %). المناطق ضمن نطاق الفرقة فقط.|「नगर खोजें」 पहले की तरह विदेशी नगरों, विशेष उत्पादों और आने वाले शत्रुओं की जानकारी जुटाता है। 「अन्वेषण」 चुने हुए क्षेत्र में हर माह दर्शनीय स्थलों और स्थानीय जीव-जंतुओं व पौधों को खोजता है (अन्वेषण %)। केवल दस्ते की पहुँच के भीतर के क्षेत्र चुने जा सकते हैं।',
  ex_corpsLine: '정보부대 탐험({0}): {1}% · {2}|Intel exploration ({0}): {1}% · {2}|情報部隊の探検（{0}）：{1}%・{2}|情报部队探索（{0}）：{1}% · {2}|情報部隊探索（{0}）：{1}% · {2}|Exploración ({0}): {1}% · {2}|Exploração ({0}): {1}% · {2}|Erkundung ({0}): {1}% · {2}|Exploration ({0}) : {1} % · {2}|Исследование ({0}): {1}% · {2}|Thám hiểm ({0}): {1}% · {2}|Penjelajahan ({0}): {1}% · {2}|Keşif ({0}): %{1} · {2}|Badania ({0}): {1}% · {2}|Esplorazione ({0}): {1}% · {2}|Дослідження ({0}): {1}% · {2}|การสำรวจ ({0}): {1}% · {2}|استكشاف ({0}): {1}% · {2}|ख़ुफ़िया दस्ते का अन्वेषण ({0}): {1}% · {2}',
  ex_corpsNo: '찾은 것 없음|nothing yet|まだ何もない|尚无收获|尚無收穫|nada aún|nada ainda|noch nichts|rien encore|пока ничего|chưa có gì|belum ada|henüz yok|jeszcze nic|ancora nulla|поки нічого|ยังไม่พบอะไร|لا شيء بعد|अभी कुछ नहीं मिला',
  ex_corpsDone: '{0} 지역은 더 찾을 것이 없다. 다른 지역으로 보내자.|Nothing more to find in {0}. Send them elsewhere.|{0}にはもう探すものがない。別の地域へ送ろう。|{0}已没有可找的东西。派往别处吧。|{0}已沒有可找的東西。派往別處吧。|Nada más que hallar en {0}. Envíalos a otra parte.|Nada mais a achar em {0}. Mande-os para outro lugar.|In {0} gibt es nichts mehr zu finden. Schick sie woandershin.|Plus rien à trouver en {0}. Envoyez-les ailleurs.|В области {0} больше нечего искать. Отправьте их в другое место.|{0} không còn gì để tìm. Hãy điều đi nơi khác.|Tak ada lagi yang dicari di {0}. Kirim ke tempat lain.|{0} bölgesinde bulunacak bir şey kalmadı. Başka yere gönder.|W regionie {0} nie ma już czego szukać. Wyślij ich gdzie indziej.|In {0} non c’è altro da trovare. Mandali altrove.|В області {0} більше нічого шукати. Пошліть їх деінде.|{0} ไม่มีอะไรให้หาแล้ว ส่งไปที่อื่นเถิด|لم يبقَ ما يُبحث عنه في {0}. أرسلهم إلى مكان آخر.|{0} क्षेत्र में अब कुछ खोजने को नहीं बचा। दस्ते को कहीं और भेजें।',
  // 점령
  ex_conqMany: '{0} 차지하며 {1}가지를 발견: {2} · 업적 합 {3}점|Took {0} and discovered {1} things: {2} · {3} achievement pts in total|{0}を手に入れ{1}件を発見：{2}・実績合計 {3}点|占得{0}，发现{1}项：{2} · 成就合计 {3} 分|占得{0}，發現{1}項：{2} · 成就合計 {3} 分|Al hacerte con {0} descubriste {1} cosas: {2} · {3} pts de logro en total|Ao tomar {0}, descobriste {1} coisas: {2} · {3} pts de conquista no total|Mit {0} {1} Entdeckungen gemacht: {2} · insgesamt {3} Erfolgspunkte|En prenant {0}, {1} découvertes : {2} · {3} pts de succès au total|Взяв {0}, вы сделали открытия ({1}): {2} · всего {3} оч. достижений|Chiếm {0}, phát hiện {1} thứ: {2} · tổng {3} điểm thành tựu|Menguasai {0}, menemukan {1} hal: {2} · total {3} poin prestasi|{0} alınınca {1} keşif: {2} · toplam {3} başarı puanı|Po przejęciu {0} odkryto ({1}): {2} · razem {3} pkt osiągnięć|Prendendo {0} hai scoperto {1} cose: {2} · {3} punti traguardo in totale|Узявши {0}, ви зробили відкриття ({1}): {2} · разом {3} оч. досягнень|ได้{0}มาและค้นพบ {1} อย่าง: {2} · ความสำเร็จรวม {3} คะแนน|بالاستيلاء على {0} اكتشفت ({1}): {2} · مجموع نقاط الإنجاز {3}|{0} पाकर {1} चीज़ें खोजीं: {2} · कुल {3} उपलब्धि अंक|Menguasai {0}, menemui {1} perkara: {2} · jumlah {3} mata pencapaian|{0} ingenomen en {1} dingen ontdekt: {2} · in totaal {3} prestatiepunten|Tog {0} och upptäckte {1} saker: {2} · totalt {3} prestationspoäng|Po získání {0} objeveno ({1}): {2} · celkem {3} b. úspěchů|{0} megszerzésével {1} felfedezés: {2} · összesen {3} teljesítménypont|Nakuha ang {0} at {1} ang natuklasan: {2} · kabuuang {3} puntos ng tagumpay|Luând {0}, ai descoperit {1} lucruri: {2} · în total {3} puncte de realizare', ex_conqMore: '외 {0}가지|and {0} more|ほか{0}件|等另{0}项|等另{0}項|y {0} más|e mais {0}|und {0} weitere|et {0} de plus|и ещё {0}|và {0} thứ khác|dan {0} lainnya|ve {0} tane daha|i {0} więcej|e altri {0}|і ще {0}|และอีก {0} อย่าง|و{0} أخرى|और {0} अन्य|dan {0} lagi|en nog {0}|och {0} till|a dalších {0}|és még {0}|at {0} pa|și încă {0}', ex_conqHint: '{0} 둘레에 아직 못 찾은 것이 {1}곳 있다 — 탐험을 계속하면 찾을 수 있다|{1} more things hide around {0} — keep exploring to find them|{0}の周りにまだ見つけていないものが{1}つある — 探検を続ければ見つかる|{0}周边还有 {1} 处未发现 — 继续探索就能找到|{0}周邊還有 {1} 處未發現 — 繼續探索就能找到|Quedan {1} cosas ocultas cerca de {0}: sigue explorando|Ainda há {1} coisas escondidas perto de {0} — continue explorando|Um {0} verbergen sich noch {1} Dinge — weiter erkunden|Encore {1} choses cachées autour de {0} — continuez d’explorer|Вокруг {0} скрыто ещё {1} — продолжайте исследовать|Quanh {0} còn {1} thứ chưa tìm thấy — tiếp tục thám hiểm|Masih ada {1} hal tersembunyi di sekitar {0} — teruslah menjelajah|{0} çevresinde {1} şey daha saklı — keşfe devam et|Wokół {0} kryje się jeszcze {1} — badaj dalej|Attorno a {0} si nascondono ancora {1} cose — continua a esplorare|Довкола {0} приховано ще {1} — досліджуйте далі|รอบ {0} ยังมีอีก {1} อย่างซ่อนอยู่ — สำรวจต่อจะพบ|ما زال حول {0} {1} أشياء مخفية — واصل الاستكشاف|{0} के आसपास अभी {1} स्थानों पर खोज बाकी है — अन्वेषण जारी रखने से वे मिल सकते हैं',
  // 탐험가
  ex_explore: '둘레 탐험 ({0}일) — 이 둘레 탐험 {1}% · 남은 것 {2}|Explore the surroundings ({0} days) — {1}% explored · {2} left|周辺を探検（{0}日）— 探検 {1}%・残り {2}|探索周边（{0}天）— 已探索 {1}% · 剩余 {2}|探索周邊（{0}天）— 已探索 {1}% · 剩餘 {2}|Explorar los alrededores ({0} días) — {1}% explorado · quedan {2}|Explorar os arredores ({0} dias) — {1}% explorado · faltam {2}|Umgebung erkunden ({0} Tage) — {1}% erkundet · {2} übrig|Explorer les environs ({0} jours) — {1} % exploré · reste {2}|Исследовать окрестности ({0} дн.) — исследовано {1}% · осталось {2}|Thám hiểm xung quanh ({0} ngày) — đã {1}% · còn {2}|Jelajahi sekitar ({0} hari) — {1}% dijelajahi · sisa {2}|Çevreyi keşfet ({0} gün) — %{1} keşfedildi · {2} kaldı|Zbadaj okolicę ({0} dni) — zbadano {1}% · zostało {2}|Esplora i dintorni ({0} giorni) — esplorato {1}% · ne restano {2}|Дослідити околиці ({0} дн.) — досліджено {1}% · лишилося {2}|สำรวจรอบ ๆ ({0} วัน) — สำรวจแล้ว {1}% · เหลือ {2}|استكشاف المحيط ({0} أيام) — {1}% مستكشَف · بقي {2}|आसपास अन्वेषण ({0} दिन) — क्षेत्र का अन्वेषण {1}% · शेष {2}',
  ex_exploreNo: '이 둘레에는 더 찾을 것이 없다.|Nothing more to find around here.|この周りにはもう探すものがない。|这附近已没有可找的东西。|這附近已沒有可找的東西。|No queda nada por hallar aquí.|Não há mais nada a achar aqui.|Hier gibt es nichts mehr zu finden.|Plus rien à trouver ici.|Здесь больше нечего искать.|Quanh đây không còn gì để tìm.|Tak ada lagi yang bisa ditemukan di sini.|Burada bulunacak bir şey kalmadı.|Tu nie ma już czego szukać.|Qui non c’è altro da trovare.|Тут більше нічого шукати.|แถวนี้ไม่มีอะไรให้หาแล้ว|لم يبقَ هنا ما يُبحث عنه.|यहाँ आसपास अब कुछ खोजने को नहीं बचा।',
  ex_exploreRes: '{0} 둘레를 {1}일 동안 뒤졌다. 탐험 {2}% · 남은 것 {3}|Searched around {0} for {1} days. {2}% explored · {3} left|{0}の周りを{1}日探した。探検 {2}%・残り {3}|在{0}周边搜寻了{1}天。已探索 {2}% · 剩余 {3}|在{0}周邊搜尋了{1}天。已探索 {2}% · 剩餘 {3}|Buscaste {1} días alrededor de {0}. {2}% explorado · quedan {3}|Vasculhou {1} dias perto de {0}. {2}% explorado · faltam {3}|{1} Tage um {0} gesucht. {2}% erkundet · {3} übrig|Fouillé {1} jours autour de {0}. {2} % exploré · reste {3}|{1} дн. поисков вокруг {0}. Исследовано {2}% · осталось {3}|Đã lùng quanh {0} {1} ngày. Thám hiểm {2}% · còn {3}|Menyisir sekitar {0} selama {1} hari. {2}% dijelajahi · sisa {3}|{0} çevresi {1} gün tarandı. %{2} keşfedildi · {3} kaldı|Przeszukano okolice {0} przez {1} dni. Zbadano {2}% · zostało {3}|Setacciati i dintorni di {0} per {1} giorni. Esplorato {2}% · ne restano {3}|{1} дн. пошуків довкола {0}. Досліджено {2}% · лишилося {3}|ค้นรอบ {0} เป็นเวลา {1} วัน สำรวจแล้ว {2}% · เหลือ {3}|بحثت حول {0} مدة {1} أيام. {2}% مستكشَف · بقي {3}|{0} के आसपास {1} दिन खोज की। अन्वेषण {2}% · शेष {3}',
  ex_qGet: '임금께 탐험 명을 받는다|Receive an exploration commission from the king|王から探検の命を受ける|接受国王的探险之命|接受國王的探險之命|Recibir un encargo de exploración del rey|Receber do rei uma missão de exploração|Erkundungsauftrag vom König annehmen|Recevoir une mission d’exploration du roi|Получить от короля поручение исследовать|Nhận lệnh thám hiểm của nhà vua|Terima titah penjelajahan dari raja|Kraldan keşif görevi al|Przyjmij od króla zlecenie wyprawy|Ricevi dal re un incarico di esplorazione|Отримати від короля доручення дослідити|รับพระบัญชาสำรวจจากกษัตริย์|تلقِّ أمر استكشاف من الملك|राजा से अन्वेषण का आदेश लें',
  ex_qRep: '임금께 탐험 결과를 아뢴다 ({0}/{1})|Report your exploration to the king ({0}/{1})|王に探検の結果を申し上げる（{0}/{1}）|向国王禀报探险结果（{0}/{1}）|向國王稟報探險結果（{0}/{1}）|Informar al rey de la exploración ({0}/{1})|Relatar a exploração ao rei ({0}/{1})|Dem König die Erkundung melden ({0}/{1})|Rendre compte au roi ({0}/{1})|Доложить королю об исследовании ({0}/{1})|Tâu vua kết quả thám hiểm ({0}/{1})|Laporkan penjelajahan kepada raja ({0}/{1})|Krala keşfi bildir ({0}/{1})|Zdaj królowi raport z wyprawy ({0}/{1})|Riferisci al re l’esplorazione ({0}/{1})|Доповісти королю про дослідження ({0}/{1})|กราบทูลผลการสำรวจ ({0}/{1})|رفع نتائج الاستكشاف إلى الملك ({0}/{1})|राजा को अन्वेषण का परिणाम बताएँ ({0}/{1})',
  ex_qBox: '임금의 탐험 명|Royal exploration commission|王の探検の命|国王的探险之命|國王的探險之命|Encargo real de exploración|Missão real de exploração|Königlicher Erkundungsauftrag|Mission royale d’exploration|Королевское поручение|Lệnh thám hiểm của vua|Titah penjelajahan raja|Kraliyet keşif görevi|Królewskie zlecenie wyprawy|Incarico reale di esplorazione|Королівське доручення|พระบัญชาสำรวจ|أمر الملك بالاستكشاف|राजकीय अन्वेषण आदेश',
  ex_qText: '전하께서 이르시기를: "{0}을(를) 찾아 {1}년 {2}월까지 아뢰어라." 찾으면 점수 × {3}냥과 명성을 내리신다.|The king commands: “Find {0} and report by {2}/{1}.” Reward: score × {3} nyang and fame.|王いわく「{0}を探し、{1}年{2}月までに報告せよ」。見つければ点数 × {3}両と名声を賜る。|国王谕曰：「寻得{0}，于{1}年{2}月前禀报。」找到可得分数 × {3}两与名声。|國王諭曰：「尋得{0}，於{1}年{2}月前稟報。」找到可得分數 × {3}兩與名聲。|El rey ordena: «Encuentra {0} e informa antes de {2}/{1}». Premio: puntos × {3} nyang y fama.|O rei ordena: «Encontre {0} e relate até {2}/{1}». Prêmio: pontos × {3} nyang e fama.|Der König befiehlt: „Finde {0} und melde bis {2}/{1}.“ Lohn: Punkte × {3} Nyang und Ruhm.|Le roi ordonne : « Trouvez {0} et rendez compte avant {2}/{1}. » Récompense : points × {3} nyang et renommée.|Король велит: «Найди {0} и доложи до {2}/{1}». Награда: очки × {3} нян и слава.|Vua phán: «Hãy tìm {0} và tâu lại trước {2}/{1}.» Thưởng: điểm × {3} 兩 và danh tiếng.|Raja bertitah: «Temukan {0} dan laporkan sebelum {2}/{1}.» Hadiah: skor × {3} nyang dan ketenaran.|Kral buyurur: «{0} bul ve {2}/{1} tarihine dek bildir.» Ödül: puan × {3} nyang ve ün.|Król rozkazuje: „Znajdź {0} i zdaj raport do {2}/{1}.” Nagroda: punkty × {3} nyang i sława.|Il re ordina: «Trova {0} e riferisci entro {2}/{1}.» Premio: punti × {3} nyang e fama.|Король велить: «Знайди {0} і доповідай до {2}/{1}». Нагорода: очки × {3} нян і слава.|กษัตริย์ตรัสว่า «จงหา {0} แล้วกลับมากราบทูลภายใน {2}/{1}» รางวัล: คะแนน × {3} นยัง และชื่อเสียง|يأمر الملك: «اعثر على {0} وارفع تقريرك قبل {2}/{1}». المكافأة: النقاط × {3} نيانغ وشهرة.|महाराज की आज्ञा: "{0} खोजकर वर्ष {1} के {2}वें महीने तक सूचित करो।" खोज पूरी करने पर अंक × {3} न्यांग और प्रतिष्ठा मिलेगी।',
  ex_qNone: '지금은 내리실 탐험 명이 없다고 하신다.|The king has no commission for now.|今は下す探検の命はないとのこと。|国王说眼下没有探险之命。|國王說眼下沒有探險之命。|El rey no tiene encargos por ahora.|O rei não tem missões por agora.|Der König hat derzeit keinen Auftrag.|Le roi n’a pas de mission pour l’instant.|У короля пока нет поручений.|Vua bảo hiện chưa có lệnh nào.|Raja belum punya titah saat ini.|Kralın şimdilik görevi yok.|Król nie ma teraz zleceń.|Il re non ha incarichi per ora.|У короля поки немає доручень.|ตอนนี้กษัตริย์ยังไม่มีพระบัญชา|ليس لدى الملك أوامر الآن.|महाराज के पास अभी अन्वेषण का कोई आदेश नहीं है।',
  ex_qPaid: '전하께서 크게 기뻐하시며 {0}냥과 명성 +{1}을 내리셨다. ({2}곳 찾음)|The king is delighted: {0} nyang and fame +{1}. ({2} found)|王は大いに喜び、{0}両と名声 +{1}を賜った。（{2}件発見）|国王大喜，赐下{0}两与名声 +{1}。（找到 {2} 处）|國王大喜，賜下{0}兩與名聲 +{1}。（找到 {2} 處）|El rey, encantado, te da {0} nyang y fama +{1}. ({2} hallados)|O rei, satisfeito, concede {0} nyang e fama +{1}. ({2} achados)|Der König ist erfreut: {0} Nyang und Ruhm +{1}. ({2} gefunden)|Le roi, ravi, offre {0} nyang et renommée +{1}. ({2} trouvés)|Король доволен: {0} нян и слава +{1}. (найдено {2})|Vua rất vui, ban {0} 兩 và danh tiếng +{1}. (tìm được {2})|Raja senang: {0} nyang dan ketenaran +{1}. ({2} ditemukan)|Kral memnun: {0} nyang ve ün +{1}. ({2} bulundu)|Król zachwycony: {0} nyang i sława +{1}. (znaleziono {2})|Il re è lieto: {0} nyang e fama +{1}. ({2} trovati)|Король задоволений: {0} нян і слава +{1}. (знайдено {2})|กษัตริย์ทรงยินดี พระราชทาน {0} นยัง และชื่อเสียง +{1} (พบ {2})|سُرّ الملك فأعطاك {0} نيانغ وشهرة +{1}. (وُجد {2})|महाराज बहुत प्रसन्न हुए और {0} न्यांग तथा प्रतिष्ठा +{1} प्रदान की। ({2} स्थान खोजे)',
  ex_qLate: '기한이 지나 탐험 명이 거두어졌다. 찾은 것만 아뢰었다.|The commission expired; you reported what you found.|期限が過ぎ、探検の命は取り下げられた。見つけた分だけ報告した。|期限已过，探险之命被收回。只禀报了已找到的。|期限已過，探險之命被收回。只稟報了已找到的。|El plazo venció; informaste de lo hallado.|O prazo venceu; você relatou o que achou.|Die Frist ist abgelaufen; du hast das Gefundene gemeldet.|Le délai est passé ; vous avez rapporté ce que vous avez trouvé.|Срок вышел; вы доложили о найденном.|Quá hạn, lệnh bị thu hồi. Chỉ tâu những gì đã tìm thấy.|Batas waktu lewat; kau melaporkan yang ditemukan saja.|Süre doldu; bulduklarını bildirdin.|Termin minął; zgłosiłeś to, co znalazłeś.|Scaduto il termine; hai riferito ciò che hai trovato.|Строк минув; ви доповіли про знайдене.|เลยกำหนดแล้ว พระบัญชาถูกเรียกคืน กราบทูลเฉพาะที่พบ|انقضت المهلة؛ رفعت ما وجدته فقط.|समयसीमा बीतने पर अन्वेषण आदेश वापस ले लिया गया। आपने मिली हुई खोजों की ही जानकारी दी।',
  ex_qOnly: '탐험가 직업만 임금의 탐험 명을 받는다|Only the Explorer profession receives royal commissions|探検家の職業だけが王の探検の命を受けられる|只有探险家职业能接受国王的探险之命|只有探險家職業能接受國王的探險之命|Solo el oficio de Explorador recibe encargos reales|Só a profissão Explorador recebe missões reais|Nur der Beruf Entdecker erhält königliche Aufträge|Seul le métier d’Explorateur reçoit les missions royales|Королевские поручения получает только профессия Исследователь|Chỉ nghề Nhà thám hiểm mới nhận lệnh của vua|Hanya profesi Penjelajah yang menerima titah raja|Kraliyet görevini yalnızca Kâşif mesleği alır|Tylko zawód Odkrywca przyjmuje królewskie zlecenia|Solo la professione Esploratore riceve incarichi reali|Королівські доручення отримує лише професія Дослідник|มีเพียงอาชีพนักสำรวจที่รับพระบัญชาได้|لا يتلقى أوامر الملك إلا مهنة المستكشف|केवल अन्वेषक पेशे वाले पात्रों को राजकीय अन्वेषण आदेश मिलते हैं',
  ex_qWhere: '({0})|({0})|（{0}）|（{0}）|（{0}）|({0})|({0})|({0})|({0})|({0})|({0})|({0})|({0})|({0})|({0})|({0})|({0})|({0})',
  // 외교 · 이민
  ex_trib: '{0}이(가) 우리 권위({1})에 고개를 숙이며 예물 {2}냥을 바쳤다 (관계 +{3})|{0} bows to our authority ({1}) and sends {2} nyang in tribute (relations +{3})|{0}が我が権威（{1}）に頭を下げ、献上品 {2}両を差し出した（関係 +{3}）|{0}慑于我方权威（{1}），献上礼物 {2} 两（关系 +{3}）|{0}懾於我方權威（{1}），獻上禮物 {2} 兩（關係 +{3}）|{0} se inclina ante nuestra autoridad ({1}) y envía {2} nyang de tributo (relaciones +{3})|{0} curva-se à nossa autoridade ({1}) e envia {2} nyang de tributo (relações +{3})|{0} beugt sich unserer Autorität ({1}) und schickt {2} Nyang Tribut (Beziehung +{3})|{0} s’incline devant notre autorité ({1}) et offre {2} nyang de tribut (relations +{3})|{0} склоняется перед нашей властью ({1}) и шлёт дань {2} нян (отношения +{3})|{0} cúi đầu trước uy quyền ({1}) của ta, dâng {2} 兩 (quan hệ +{3})|{0} tunduk pada wibawa kita ({1}) dan mengirim upeti {2} nyang (hubungan +{3})|{0} otoritemiz ({1}) önünde eğilip {2} nyang haraç gönderdi (ilişki +{3})|{0} kłania się naszemu autorytetowi ({1}) i przysyła {2} nyang trybutu (relacje +{3})|{0} si inchina alla nostra autorità ({1}) e invia {2} nyang di tributo (relazioni +{3})|{0} схиляється перед нашою владою ({1}) і шле данину {2} нян (стосунки +{3})|{0} ก้มหัวให้บารมีของเรา ({1}) และส่งบรรณาการ {2} นยัง (ความสัมพันธ์ +{3})|تنحني {0} لهيبتنا ({1}) وترسل جزية {2} نيانغ (العلاقات +{3})|{0} ने हमारे प्रभाव ({1}) के सामने सिर झुकाकर {2} न्यांग की भेंट दी (संबंध +{3})',
  ex_imm: '높은 권위({0})를 듣고 외국인 {1}명이 {2}에 이주해 왔다|Hearing of our authority ({0}), {1} foreigners settled in {2}|高い権威（{0}）を聞き、外国人{1}人が{2}に移り住んだ|听闻我方权威（{0}），{1} 名外国人迁居{2}|聽聞我方權威（{0}），{1} 名外國人遷居{2}|Al oír de nuestra autoridad ({0}), {1} extranjeros se asentaron en {2}|Sabendo de nossa autoridade ({0}), {1} estrangeiros se mudaram para {2}|Von unserer Autorität ({0}) angezogen, ließen sich {1} Ausländer in {2} nieder|Attirés par notre autorité ({0}), {1} étrangers se sont installés à {2}|Прослышав о нашей власти ({0}), {1} иноземцев поселились в {2}|Nghe uy quyền ({0}) của ta, {1} người nước ngoài đến định cư ở {2}|Mendengar wibawa kita ({0}), {1} orang asing menetap di {2}|Otoritemizi ({0}) duyan {1} yabancı {2} şehrine yerleşti|Słysząc o naszym autorytecie ({0}), {1} cudzoziemców osiedliło się w {2}|Udita la nostra autorità ({0}), {1} stranieri si sono stabiliti a {2}|Почувши про нашу владу ({0}), {1} чужинців оселилися в {2}|ได้ยินบารมีของเรา ({0}) ชาวต่างชาติ {1} คนย้ายมาอยู่ที่ {2}|سمع {1} أجنبيًا بهيبتنا ({0}) فاستقروا في {2}|हमारे बड़े प्रभाव ({0}) के बारे में सुनकर {1} विदेशी {2} में आ बसे',
  ex_move: '권위({0})에 끌려 이웃 나라 사람 {1}명이 우리 영지로 옮겨 왔다|Drawn by our authority ({0}), {1} people moved into our domain|権威（{0}）に引かれ、隣国の人{1}人が我が領地に移ってきた|受权威（{0}）吸引，邻国 {1} 人迁入我方领地|受權威（{0}）吸引，鄰國 {1} 人遷入我方領地|Atraídas por nuestra autoridad ({0}), {1} personas vecinas se mudaron a nuestro dominio|Atraídas por nossa autoridade ({0}), {1} pessoas vizinhas vieram para nosso domínio|Von unserer Autorität ({0}) angezogen, zogen {1} Nachbarn in unser Gebiet|Attirées par notre autorité ({0}), {1} personnes voisines sont venues dans notre domaine|Привлечённые властью ({0}), {1} человек из соседних стран перебрались к нам|Bị uy quyền ({0}) thu hút, {1} người nước láng giềng chuyển vào lãnh địa ta|Tertarik wibawa kita ({0}), {1} warga negeri tetangga pindah ke wilayah kita|Otoritemize ({0}) çekilen {1} komşu ülke insanı topraklarımıza geçti|Przyciągnięci autorytetem ({0}), {1} ludzi z sąsiednich krajów przeniosło się do nas|Attratte dalla nostra autorità ({0}), {1} persone dei paesi vicini si sono trasferite da noi|Приваблені владою ({0}), {1} людей із сусідніх країн перебралися до нас|บารมี ({0}) ดึงดูดผู้คนจากประเทศเพื่อนบ้าน {1} คนย้ายเข้าดินแดนเรา|جذبت هيبتنا ({0}) {1} شخصًا من البلدان المجاورة إلى أرضنا|हमारे प्रभाव ({0}) से आकर्षित होकर पड़ोसी देश के {1} लोग हमारे राज्य में आ बसे',
  ex_popSet: '나라별 인구를 조선 인구에 맞춰 고증대로 맞췄다|Set each country’s population in proportion to Joseon’s, per history|国ごとの人口を朝鮮の人口に比例させ、史実どおりに合わせた|已按朝鲜人口比例、依史实设定各国人口|已按朝鮮人口比例、依史實設定各國人口|Población de cada país ajustada a la de Joseon según la historia|População de cada país ajustada à de Joseon conforme a história|Bevölkerung jedes Landes historisch im Verhältnis zu Joseon festgelegt|Population de chaque pays fixée proportionnellement à Joseon, selon l’histoire|Население стран выставлено пропорционально Чосону по историческим данным|Đã đặt dân số các nước theo tỷ lệ với Joseon, đúng sử liệu|Populasi tiap negara diatur sebanding dengan Joseon sesuai sejarah|Ülke nüfusları tarihe göre Joseon’a oranla ayarlandı|Ludność krajów ustalona proporcjonalnie do Joseon według historii|Popolazione di ogni paese fissata in proporzione a Joseon secondo la storia|Населення країн задано пропорційно Чосону за історичними даними|ตั้งประชากรแต่ละประเทศตามสัดส่วนกับโชซอนตามประวัติศาสตร์|ضُبط سكان كل بلد بنسبة سكان جوسون وفق التاريخ|हर देश की जनसंख्या को जोसॉन की जनसंख्या के अनुपात में ऐतिहासिक प्रमाणों के अनुसार समायोजित किया गया',
  // 지역 이름
  r_K_GG: '경기|Gyeonggi|京畿|京畿|京畿|Gyeonggi|Gyeonggi|Gyeonggi|Gyeonggi|Кёнги|Gyeonggi|Gyeonggi|Gyeonggi|Gyeonggi|Gyeonggi|Кьонгі|คย็องกี|غيونغي|ग्योंग्गी', r_K_CC: '충청|Chungcheong|忠清|忠清|忠清|Chungcheong|Chungcheong|Chungcheong|Chungcheong|Чхунчхон|Chungcheong|Chungcheong|Chungcheong|Chungcheong|Chungcheong|Чхунчхон|ชุงช็อง|تشونغتشونغ|छुंगछॉंग', r_K_GS: '경상|Gyeongsang|慶尚|庆尚|慶尚|Gyeongsang|Gyeongsang|Gyeongsang|Gyeongsang|Кёнсан|Gyeongsang|Gyeongsang|Gyeongsang|Gyeongsang|Gyeongsang|Кьонсан|คย็องซัง|غيونغسانغ|ग्योंगसांग', r_K_JL: '전라|Jeolla|全羅|全罗|全羅|Jeolla|Jeolla|Jeolla|Jeolla|Чолла|Jeolla|Jeolla|Jeolla|Jeolla|Jeolla|Чолла|ช็อลลา|جولا|जॉल्ला', r_K_JJ: '제주|Jeju|済州|济州|濟州|Jeju|Jeju|Jeju|Jeju|Чеджу|Jeju|Jeju|Jeju|Jeju|Jeju|Чеджу|เชจู|جيجو|जेजू', r_K_GW: '강원|Gangwon|江原|江原|江原|Gangwon|Gangwon|Gangwon|Gangwon|Канвон|Gangwon|Gangwon|Gangwon|Gangwon|Gangwon|Канвон|คังว็อน|غانغوون|गांगवॉन', r_K_HH: '황해|Hwanghae|黄海|黄海|黃海|Hwanghae|Hwanghae|Hwanghae|Hwanghae|Хванхэ|Hwanghae|Hwanghae|Hwanghae|Hwanghae|Hwanghae|Хванхе|ฮวังแฮ|هوانغهاي|ह्वांगहे', r_K_PA: '평안|Pyeongan|平安|平安|平安|Pyeongan|Pyeongan|Pyeongan|Pyeongan|Пхёнан|Pyeongan|Pyeongan|Pyeongan|Pyeongan|Pyeongan|Пхьонан|พย็องอัน|بيونغآن|प्यॉंगान', r_K_HG: '함경|Hamgyeong|咸鏡|咸镜|咸鏡|Hamgyeong|Hamgyeong|Hamgyeong|Hamgyeong|Хамгён|Hamgyeong|Hamgyeong|Hamgyeong|Hamgyeong|Hamgyeong|Хамгьон|ฮัมกย็อง|هامغيونغ|हामग्योंग',
  r_MAN: '만주·연해주|Manchuria & Primorye|満州・沿海州|满洲·沿海州|滿洲·沿海州|Manchuria y Primorie|Manchúria e Primórie|Mandschurei & Primorje|Mandchourie et Primorié|Маньчжурия и Приморье|Mãn Châu & Primorye|Manchuria & Primorye|Mançurya ve Primorye|Mandżuria i Kraj Nadmorski|Manciuria e Primorje|Маньчжурія та Примор’я|แมนจูเรียและปรีมอร์เย|منشوريا وبريموريه|मंचूरिया·प्रिमोर्ये', r_MON: '몽골|Mongolia|モンゴル|蒙古|蒙古|Mongolia|Mongólia|Mongolei|Mongolie|Монголия|Mông Cổ|Mongolia|Moğolistan|Mongolia|Mongolia|Монголія|มองโกเลีย|منغوليا|मंगोलिया', r_CHN: '화북|North China|華北|华北|華北|China del Norte|Norte da China|Nordchina|Chine du Nord|Северный Китай|Hoa Bắc|Tiongkok Utara|Kuzey Çin|Chiny Północne|Cina settentrionale|Північний Китай|จีนตอนเหนือ|شمال الصين|उत्तरी चीन', r_CHS: '화남|South China|華南|华南|華南|China del Sur|Sul da China|Südchina|Chine du Sud|Южный Китай|Hoa Nam|Tiongkok Selatan|Güney Çin|Chiny Południowe|Cina meridionale|Південний Китай|จีนตอนใต้|جنوب الصين|दक्षिणी चीन', r_TIB: '서역·티베트|Western Regions & Tibet|西域・チベット|西域·西藏|西域·西藏|Regiones Occidentales y Tíbet|Regiões Ocidentais e Tibete|Westgebiete & Tibet|Régions occidentales et Tibet|Западный край и Тибет|Tây Vực & Tây Tạng|Wilayah Barat & Tibet|Batı Bölgeleri ve Tibet|Kraje Zachodnie i Tybet|Regioni occidentali e Tibet|Західний край і Тибет|ดินแดนตะวันตกและทิเบต|الأقاليم الغربية والتبت|पश्चिमी क्षेत्र·तिब्बत', r_JPN: '일본·류큐|Japan & Ryukyu|日本・琉球|日本·琉球|日本·琉球|Japón y Ryukyu|Japão e Ryukyu|Japan & Ryukyu|Japon et Ryukyu|Япония и Рюкю|Nhật Bản & Lưu Cầu|Jepang & Ryukyu|Japonya ve Ryukyu|Japonia i Riukiu|Giappone e Ryukyu|Японія та Рюкю|ญี่ปุ่นและริวกิว|اليابان وريوكيو|जापान·रयूक्यू',
  r_SEA: '동남아시아|Southeast Asia|東南アジア|东南亚|東南亞|Sudeste Asiático|Sudeste Asiático|Südostasien|Asie du Sud-Est|Юго-Восточная Азия|Đông Nam Á|Asia Tenggara|Güneydoğu Asya|Azja Południowo-Wschodnia|Sud-est asiatico|Південно-Східна Азія|เอเชียตะวันออกเฉียงใต้|جنوب شرق آسيا|दक्षिण-पूर्वी एशिया', r_SAS: '남아시아|South Asia|南アジア|南亚|南亞|Asia del Sur|Sul da Ásia|Südasien|Asie du Sud|Южная Азия|Nam Á|Asia Selatan|Güney Asya|Azja Południowa|Asia meridionale|Південна Азія|เอเชียใต้|جنوب آسيا|दक्षिण एशिया', r_WAS: '서아시아|West Asia|西アジア|西亚|西亞|Asia Occidental|Ásia Ocidental|Westasien|Asie occidentale|Западная Азия|Tây Á|Asia Barat|Batı Asya|Azja Zachodnia|Asia occidentale|Західна Азія|เอเชียตะวันตก|غرب آسيا|पश्चिम एशिया', r_AFR: '아프리카|Africa|アフリカ|非洲|非洲|África|África|Afrika|Afrique|Африка|Châu Phi|Afrika|Afrika|Afryka|Africa|Африка|แอฟริกา|أفريقيا|अफ़्रीका', r_EUR: '유럽|Europe|ヨーロッパ|欧洲|歐洲|Europa|Europa|Europa|Europe|Европа|Châu Âu|Eropa|Avrupa|Europa|Europa|Європа|ยุโรป|أوروبا|यूरोप', r_SIB: '러시아·시베리아|Russia & Siberia|ロシア・シベリア|俄罗斯·西伯利亚|俄羅斯·西伯利亞|Rusia y Siberia|Rússia e Sibéria|Russland & Sibirien|Russie et Sibérie|Россия и Сибирь|Nga & Siberia|Rusia & Siberia|Rusya ve Sibirya|Rosja i Syberia|Russia e Siberia|Росія та Сибір|รัสเซียและไซบีเรีย|روسيا وسيبيريا|रूस·साइबेरिया',
  r_NAM: '북아메리카|North America|北アメリカ|北美洲|北美洲|Norteamérica|América do Norte|Nordamerika|Amérique du Nord|Северная Америка|Bắc Mỹ|Amerika Utara|Kuzey Amerika|Ameryka Północna|Nord America|Північна Америка|อเมริกาเหนือ|أمريكا الشمالية|उत्तरी अमेरिका', r_LAM: '중남아메리카|Latin America|中南米|中南美洲|中南美洲|Latinoamérica|América Latina|Lateinamerika|Amérique latine|Латинская Америка|Mỹ Latinh|Amerika Latin|Latin Amerika|Ameryka Łacińska|America Latina|Латинська Америка|ละตินอเมริกา|أمريكا اللاتينية|मध्य और दक्षिणी अमेरिका', r_OCE: '오세아니아·태평양|Oceania & Pacific|オセアニア・太平洋|大洋洲·太平洋|大洋洲·太平洋|Oceanía y Pacífico|Oceania e Pacífico|Ozeanien & Pazifik|Océanie et Pacifique|Океания и Тихий океан|Châu Đại Dương & Thái Bình Dương|Oseania & Pasifik|Okyanusya ve Pasifik|Oceania i Pacyfik|Oceania e Pacifico|Океанія та Тихий океан|โอเชียเนียและแปซิฟิก|أوقيانوسيا والمحيط الهادئ|ओशिआनिया·प्रशांत'
});

/* ---------------- 기본 ---------------- */
const hasG = () => typeof G !== 'undefined' && G && G.p;
const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const S = () => { const p = G.p; if (!p.ex1124) p.ex1124 = { d: {}, pr: {}, q: null, qn: 0 }; return p.ex1124; };
const isRuler = () => hasG() && (G.king || (typeof owned === 'function' && owned().length > 0));
const myProf = () => (hasG() && G.p.prof) || '';
const km = (a1, o1, a2, o2) => { const r = Math.PI / 180, d1 = (a2 - a1) * r, d2 = (o2 - o1) * r; const h = Math.sin(d1 / 2) ** 2 + Math.cos(a1 * r) * Math.cos(a2 * r) * Math.sin(d2 / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };
const deg = (a1, o1, a2, o2) => Math.hypot(a2 - a1, (o2 - o1) * Math.cos(a1 * Math.PI / 180));

/* ---------------- 지역 나누기 ---------------- */
const REG_KO = ['K_GG', 'K_CC', 'K_GS', 'K_JL', 'K_JJ', 'K_GW', 'K_HH', 'K_PA', 'K_HG'];
const REG_NEAR = ['MAN', 'MON', 'CHN', 'CHS', 'TIB', 'JPN'];
const REG_WORLD = ['SEA', 'SAS', 'WAS', 'AFR', 'EUR', 'SIB', 'NAM', 'LAM', 'OCE'];
const REGS = [...REG_KO, ...REG_NEAR, ...REG_WORLD];
function region(lat, lon) {
  // 일본·류큐 (울릉도·독도·동해 바다 것은 강원)
  if (lat >= 24 && lat <= 46 && ((lat < 35 && lon >= 129.6) || (lat >= 35 && lon >= 132) || (lat < 30.5 && lon >= 123 && lon <= 131.5))) return 'JPN';
  if (lat >= 33 && lat <= 42.6 && lon >= 124.2 && lon <= 132 && !(lat > 41.6 && lon < 127.5) && !(lat > 40.3 && lon < 124.4)) {
    if (lat < 34) return 'K_JJ';
    if (lon >= 129.9) return 'K_GW';                 // 울릉도·독도
    if (lat >= 39.5 && lon >= 127.2) return 'K_HG';
    if (lat >= 38.7) return 'K_PA';
    if (lat >= 37.6 && lon < 126.8) return 'K_HH';
    if (lat >= 36.9 && lon < 127.7) return 'K_GG';
    if (lat >= 37.1) return 'K_GW';
    if (lat >= 36.0 && lon < 128.1) return 'K_CC';
    if (lon >= 127.8) return 'K_GS';
    if (lat >= 36.0) return 'K_CC';
    return 'K_JL';
  }
  if (lat >= 40 && lat <= 55 && lon >= 118 && lon <= 142) return 'MAN';
  if (lat >= 41 && lat <= 52 && lon >= 87 && lon < 118) return 'MON';
  if (lat >= 21.5 && lat < 41 && lon >= 97 && lon <= 123) return lon < 103 && lat >= 27 ? 'TIB' : (lat >= 33 ? 'CHN' : 'CHS');
  if (lat >= 27 && lat < 41 && lon >= 75 && lon < 97) return 'TIB';
  if (lat >= -11 && lat < 28 && lon >= 92 && lon <= 141) return 'SEA';
  if (lat >= 5 && lat < 37 && lon >= 60 && lon < 92) return 'SAS';
  if (lat >= 12 && lat < 43 && lon >= 25 && lon < 60 && !(lat < 32 && lon < 34)) return 'WAS';
  if (lat < 37 && lon >= -20 && lon < 52) return 'AFR';
  if (lat >= 35 && lon >= -12 && lon < 45) return 'EUR';
  if (lat >= 45 && lon >= 45) return 'SIB';
  if (lon < -50 && lat >= 24) return 'NAM';
  if (lon < -30 && lon > -120 && lat < 24) return 'LAM';
  return 'OCE';
}
const regName = k => L('r_' + k);
const scopeRegs = sc => sc === 'world' ? REGS : sc === 'near' ? [...REG_KO, ...REG_NEAR] : REG_KO;

/* ---------------- 발견할 것 목록 ---------------- */
let ITEMS = null, BYID = {};
function items() {
  if (ITEMS) return ITEMS;
  const out = [];
  for (const x of (window.M23_LM || [])) {
    const [id, , lat, lon, yr] = x; const need = clampN(LM_NEED[id] || 1, 1, NEED_MAX);
    const sc = clampN(Math.round(15 + km(HANYANG[0], HANYANG[1], lat, lon) / 300 + need * 6 + (LM_FAME[id] || 0)), SCORE_MIN, SCORE_MAX);
    out.push({ id, k: 'lm', lat, lon, yr: yr || 0, need, sc, reg: region(lat, lon), raw: x });
  }
  const SPL = (window.Species1124 && window.Species1124.list()) || [];
  for (const x of SPL) {
    const [id, lat, lon, rad, kind, pop] = x; const need = clampN(1 + (pop >= 30 ? 2 : 1) + (rad >= 3 ? 1 : 0) + (kind === 'p' ? 1 : 0), 1, NEED_MAX);
    const sc = clampN(Math.round(10 + pop * 1.1 + need * 5 + km(HANYANG[0], HANYANG[1], lat, lon) / 500), SCORE_MIN, SCORE_MAX);
    out.push({ id: 'sp:' + id, sid: id, k: 'sp', lat, lon, rad, yr: 0, need, sc, reg: region(lat, lon), plant: kind === 'p' });
  }
  ITEMS = out; BYID = {}; for (const it of out) BYID[it.id] = it;
  return out;
}
const avail = it => (!it.yr || (hasG() && G.y >= it.yr)) && (it.k !== 'lm' || typeof window.LM_VIS1211 !== 'function' || window.LM_VIS1211(it.raw)); /* arch1211 숨은 명소 */
const found = it => !!S().d[it.id];
const prog = it => found(it) ? it.need : Math.min(it.need, S().pr[it.id] || 0);
function itName(it) {
  if (it.k === 'sp') return (window.Species1124 && window.Species1124.name(it.sid)) || it.sid;
  const t18 = window.I18N1123 && window.I18N1123.lm && window.I18N1123.lm[it.id]; if (t18 && t18[0]) return t18[0];
  const v = String(it.raw[1]).split('|'); const li = Math.max(0, ['ko', 'en', 'ja', 'zh-CN'].indexOf(window.M23.LG)); return v[Math.min(li, 3)] || v[1];
}
// 반경: 생물은 사는 곳 반경도 더한다
const nearDeg = (it, lat, lon, rad) => deg(lat, lon, it.lat, it.lon) <= rad + (it.k === 'sp' ? Math.min(it.rad || 0, 2) : 0);
// 12/11 지도발견3: 칸 좌표로 거르기. 그 자리가 한반도 육각 칸(hexmap.js HEX) 안이면
//   명소 = 명소 좌표 칸이 그 고을 칸이나 둘레 6칸일 때만 (먼 고을에서 남원 광한루가 나오던 것을 막음)
//   생물 = 그 7칸 가운데 한 칸이라도 사는 곳(species1124 좌표·반경) 안일 때만, 식물은 땅 칸만.
// 칸 밖(세계 도시 등)은 예전처럼 거리로.
const CELLC = new Map(); let CELLC_HEX = null;
function cellOfLL(lat, lon) { try { if (typeof HEX === 'undefined' || !HEX || typeof hexAt !== 'function') return -1; const [c, r] = hexAt(wx(lon), wy(lat)); return hexIdx(c, r); } catch (e) { return -1; } }
function itCell(it) { if (CELLC_HEX !== HEX) { CELLC.clear(); CELLC_HEX = HEX; } let j = CELLC.get(it.id); if (j === undefined) { j = cellOfLL(it.lat, it.lon); CELLC.set(it.id, j); } return j; }
function ring7(j) { const c = j % HEX.cols, r = (j / HEX.cols) | 0, out = [j]; for (let k = 0; k < 6; k++) { const jj = hexIdx(...hexNb(c, r, k)); if (jj >= 0) out.push(jj); } return out; }
function cellGate(it, lat, lon) {
  const j0 = cellOfLL(lat, lon); if (j0 < 0) return null;
  const R = ring7(j0);
  if (it.k === 'lm') return R.includes(itCell(it));
  return R.some(jj => { if (it.plant && !HEX.land[jj]) return false; if (window.SPHAB1211 && !SPHAB1211.cellOK(it.sid, jj)) return false;   /* 12/11 지도발견5: 칸 지형 = 사는 곳 */ const [x, y] = hexXY(jj); const [lo, la] = xyToLonLat(x, y); return deg(la, lo, it.lat, it.lon) <= (+it.rad || 0.5); });
}
// 12/11 지도발견5: 드문 종(나그네·길 잃은 새·외래종, species_hab1211 RARE)은 고을 차지·탐험가 도착 때 바로 찾을 확률 × RARE_MUL
const rareSkip = it => !!(it.k === 'sp' && window.SPHAB1211 && SPHAB1211.isRare(it.sid) && Math.random() >= SPHAB1211.RARE_MUL);
const near = (it, lat, lon, rad) => { const g = cellGate(it, lat, lon); return g === null ? nearDeg(it, lat, lon, rad) : g; };
function regStat(reg) {
  const L2 = items().filter(it => it.reg === reg && avail(it)); const need = L2.reduce((s, it) => s + it.need, 0);
  const got = L2.filter(found).length; const p = L2.reduce((s, it) => s + prog(it), 0);
  return { n: L2.length, got, left: L2.length - got, pct: need ? Math.floor(p / need * 100) : 100 };
}
function areaStat(lat, lon, rad) {
  const L2 = items().filter(it => avail(it) && near(it, lat, lon, rad)); const need = L2.reduce((s, it) => s + it.need, 0);
  return { list: L2, left: L2.filter(it => !found(it)).length, pct: need ? Math.floor(L2.reduce((s, it) => s + prog(it), 0) / need * 100) : 100 };
}

/* ---------------- 발견 ---------------- */
function addResearch(pts) {
  const p = G.p; if (!(pts > 0) || typeof TECH === 'undefined') return 0;
  const s = S(); const t = G.rt && TECH[G.rt]; if (!t || !p.research) { s.bank = (s.bank || 0) + pts; return pts; }   // 연구 목표가 없으면 모아 두었다가 목표가 생기면 넣는다
  p.research[t.id] = (p.research[t.id] || 0) + pts;
  try { if (typeof techCost === 'function' && p.research[t.id] >= techCost(t)) { finishTech(t, true); if (typeof nextTarget === 'function') nextTarget(t); } } catch (e) { console.error(e); }
  return pts;
}
function addResearchMB(pts) {   // 1125: 생물 발견 → 의학·생물학 기술
  const p = G.p; if (!(pts > 0) || typeof TECH === 'undefined' || !p.research || !p.techs || typeof techAvailable !== 'function') return addResearch(pts);
  const isMB = t => t && t.f && MB_FIELDS.some(f => t.f.includes(f));
  const cur = G.rt && TECH[G.rt];
  if (isMB(cur) && techAvailable(p, cur)) return addResearch(pts);
  const pool = Object.values(TECH).filter(t => isMB(t) && techAvailable(p, t));
  if (!pool.length) return addResearch(pts);
  pool.sort((a, b) => (a.t - b.t) || ((p.research[b.id] || 0) - (p.research[a.id] || 0)));
  const t = pool[0]; p.research[t.id] = (p.research[t.id] || 0) + pts;
  try { if (typeof techCost === 'function' && p.research[t.id] >= techCost(t)) finishTech(t, true); } catch (e) { console.error(e); }
  return pts;
}
function bumpStat(k, n) { const st = G.p.st; if (!st || !(n > 0)) return 0; const b = st[k] || 0; st[k] = Math.min(STAT_CAP, b + n); return st[k] - b; }
function discover(it, how) {
  if (!hasG() || !it || found(it) || !avail(it)) return false;
  const s = S(); s.d[it.id] = { y: G.y, m: G.m, how, sc: it.sc }; delete s.pr[it.id];
  // 카드도 같이
  try { if (it.k === 'lm') { /* 12/10 오너: 명소 카드는 명소 건물을 눌러야만 생긴다(landmark1210.js) — 나라 발견으로는 카드를 주지 않는다 */ } else if (window.Species1124) { window.Species1124.see(it.sid); window.Species1124.toZoo(it.sid); } } catch (e) { console.error(e); }
  const nm = itName(it); const hw = L('ex_how_' + how);
  let gain = '';
  const _spk = it.k === 'lm' ? null : ((window.Species1124 && Species1124.list().find(x => x[0] === it.sid)) || [])[4];
  const pm = it.k === 'lm' || !window.ProfSp1126 ? 1 : ProfSp1126(_spk)[0];   // 1126 직업 보너스(생물학자 등)
  if (how === 'expl') {   // 탐험가 본인: 지력·체력·학문
    const di = Math.random() < it.sc / GAIN_SELF.intDiv ? bumpStat('int', 1) : 0;   // 점수가 높을수록 지력이 오를 확률이 높다
    const dh = bumpStat('hp', it.need >= 2 ? GAIN_SELF.hpNeed2 : GAIN_SELF.hp);
    const dr = it.k === 'lm' ? addResearch(it.sc * GAIN_SELF.resMul) : addResearchMB(it.sc * GAIN_SELF.resMul * SP_MB_MUL * pm);
    const fm = Math.max(1, Math.round(it.sc / FAME_DIV)); G.p.fame += fm;
    gain = L('ex_gain', G.p.name || '', di, dh, dr) + ' · ' + L('ex_fame', fm) + (it.k === 'lm' ? '' : ' · ' + L('ex_mb', Math.round(dr)));
  } else {               // 나라가 찾음: 학문(+ 큰 발견은 지력 1)
    const dr = Math.round(it.k === 'lm' ? addResearch(it.sc * GAIN_NATION.resMul) : addResearchMB(it.sc * GAIN_NATION.resMul * SP_MB_MUL * pm));
    if (it.sc >= GAIN_NATION.intAt) bumpStat('int', 1);
    gain = it.k === 'lm' ? L('ex_gainN', dr) : L('ex_mb', dr);
  }
  if (it.k !== 'lm' && isRuler()) {   // 1125: 생물 발견 권위
    const Z = typeof zooS === 'function' ? zooS() : { has: {} }; const au = Math.round(it.sc * pm * (Z.has[it.sid] ? AUTH_SP_ZOO : AUTH_SP) / AUTH_DIV);
    if (au > 0) gain += ' · ' + L('ex_auth') + ' +' + au;
  }
  let msg = L('ex_got', nm, it.sc, hw);
  { const i = msg.lastIndexOf(hw); if (hw && i > 0) { const hd = msg.slice(0, i).replace(/[\s·]+$/, ''), tl = msg.slice(i + hw.length).replace(/^\s+/, ''); msg = hd + tl + '\n' + hw.replace(/ /g, '\u00A0'); } }   // 꼬리표(OO 후 발견)는 둘째 줄에 한 덩어리로
  G.news.push('!' + msg.replace(/\n/g, ' · ') + ' · ' + gain);
  if (CONQ_BATCH) CONQ_BATCH.push({ nm, sc: it.sc });   // 12/11 지도발견4: 고을 차지 때는 모아서 한 번에(conqCheck)
  else { try { toast(msg, 4500); } catch (e) { } try { if (typeof sfx === 'function') sfx('discover'); } catch (e) { } }
  // 임금의 탐험 명
  const q = s.q; if (q && q.t.includes(it.id) && !q.f.includes(it.id)) q.f.push(it.id);
  return true;
}
// 진척 쌓기 → need 를 채우면 발견
function push(it, months, how) {
  if (!it || found(it) || !avail(it)) return false;
  if (it.k === 'sp' && window.SPHAB1211 && SPHAB1211.isRare(it.sid)) months *= SPHAB1211.RARE_MUL;   // 12/11 지도발견5: 드문 종(철새·길 잃은 새)은 진척도 RARE_MUL 배 — 고을 차지·정보부대·탐험가 체류 모두
  const s = S(); s.pr[it.id] = (s.pr[it.id] || 0) + months;
  if (s.pr[it.id] >= it.need - 1e-6) return discover(it, how);
  return false;
}

/* ---------------- ① 정보부대: 도시 발견 / 탐험 ---------------- */
const intelUnits = () => (typeof corpsList === 'function' ? corpsList() : []).filter(e => e.k === 'intel');
const isExp = e => e && e.mode === 'exp' && e.reg;
let EXCL = false;
wrap('corpsMen', f => function (k) { if (EXCL && k === 'intel') return intelUnits().filter(e => !isExp(e)).reduce((a, e) => a + (e.men || 0), 0); return f.apply(this, arguments); });
wrap('intelScopes', f => function () { return new Set(intelUnits().filter(e => !isExp(e)).map(e => e.scope || 'home')); });
wrap('intelMonthly', f => function (lines) {
  try { expMonthly(lines); } catch (e) { console.error('[ex1124] intel', e); }
  const cityMen = intelUnits().filter(e => !isExp(e)).reduce((a, e) => a + (e.men || 0), 0);
  if (cityMen <= 0) return;
  EXCL = true; try { return f.apply(this, arguments); } finally { EXCL = false; }
});
function expMonthly(lines) {
  if (!hasG()) return;
  const unit = typeof CORPS_UNIT !== 'undefined' ? CORPS_UNIT : 100;
  for (const e of intelUnits()) {
    if (!isExp(e)) continue;
    if (!scopeRegs(e.scope || 'home').includes(e.reg)) e.reg = scopeRegs(e.scope || 'home')[0];
    const left = items().filter(it => it.reg === e.reg && avail(it) && !found(it));
    if (!left.length) { const m = L('ex_corpsDone', regName(e.reg)); if (lines) lines.push(m); else G.news.push(m); continue; }
    const pts = (e.men || 0) / unit; const per = Math.min(pts, pts / Math.max(1, left.length / INTEL_SPREAD));
    const got = [];
    for (const it of left) if (push(it, per * rnd(0.7, 1.3), 'intel')) got.push(itName(it));
    const st = regStat(e.reg);
    const line = L('ex_corpsLine', regName(e.reg), st.pct, got.length ? got.join(', ') : L('ex_corpsNo'));
    if (lines) lines.push(line); else G.news.push(line);
  }
}
// 부대 창: 정보부대마다 명령 고르기
wrap('corpsWin', f => function () {
  const r = f.apply(this, arguments);
  try {
    const w = document.getElementById('win'); const body = w && w.querySelector('.win-body'); const iv = intelUnits(); if (!body || !iv.length) return r;
    const box = document.createElement('div'); box.className = 'ex1124-corps';
    box.innerHTML = `<h4>${esc(L('ex_corps'))}</h4><table class="tbl">${iv.map((e, i) => { const rg = scopeRegs(e.scope || 'home'); const cur = rg.includes(e.reg) ? e.reg : rg[0]; const st = regStat(cur);
      return `<tr><td>${esc(G.cities[e.city] ? G.cities[e.city].name : '?')} ${typeof fmt === 'function' ? fmt(e.men) : e.men}</td>
      <td><select data-exm="${i}"><option value="city"${isExp(e) ? '' : ' selected'}>${esc(L('ex_modeCity'))}</option><option value="exp"${isExp(e) ? ' selected' : ''}>${esc(L('ex_modeExp'))}</option></select></td>
      <td><select data-exr="${i}"${isExp(e) ? '' : ' disabled'}>${rg.map(k => { const s2 = regStat(k); return `<option value="${k}"${k === cur ? ' selected' : ''}>${esc(regName(k))} · ${s2.pct}%${s2.left ? ' · ' + s2.left : ''}</option>`; }).join('')}</select></td>
      <td><small>${isExp(e) ? `${st.pct}% · ${esc(L('ex_left'))} ${st.left}` : ''}</small></td></tr>`; }).join('')}</table><p class="note">${esc(L('ex_corpsNote'))}</p>`;
    body.appendChild(box);
    box.querySelectorAll('[data-exm]').forEach(s => s.addEventListener('change', () => { const e = iv[+s.dataset.exm]; if (s.value === 'exp') { e.mode = 'exp'; const rg = scopeRegs(e.scope || 'home'); if (!rg.includes(e.reg)) e.reg = rg[0]; } else e.mode = 'city'; try { if (typeof FOG !== 'undefined') FOG.sig = ''; } catch (x) { } corpsWin(); }));
    box.querySelectorAll('[data-exr]').forEach(s => s.addEventListener('change', () => { iv[+s.dataset.exr].reg = s.value; corpsWin(); }));
  } catch (e) { console.error('[ex1124] corpsWin', e); }
  return r;
});

/* ---------------- ② 점령: 새로 차지한 도시 둘레 ---------------- */
function ownedKeys() {
  const a = []; try { for (const c of Object.values(G.cities)) if (c.owner === 'player') a.push('c:' + c.id); } catch (e) { }
  try { if (typeof WCITIES !== 'undefined' && typeof wOwner === 'function') for (const c of WCITIES) if ((typeof wExists !== 'function' || wExists(c)) && wOwner(c) === 'player') a.push('w:' + c.id); } catch (e) { }
  return a;
}
// 12/11 지도발견4: 고을을 차지하며 찾은 것이 여럿이면 알림 하나로 — 「남원을 차지하며 3가지를 발견: 광한루, 매, 감나무 · 업적 합 70점」
let CONQ_BATCH = null; const CONQ_LIST_MAX = 5;
function conqToast(town, bat) {
  let msg;
  if (bat.length === 1) msg = L('ex_got', bat[0].nm, bat[0].sc, L('ex_how_conq'));
  else {
    const names = bat.slice(0, CONQ_LIST_MAX).map(x => x.nm).join(', ') + (bat.length > CONQ_LIST_MAX ? ' ' + L('ex_conqMore', bat.length - CONQ_LIST_MAX) : '');
    const josa = window.M23.LG === 'ko' ? (c => (c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28) ? '을' : '를')(String(town).charCodeAt(String(town).length - 1)) : '';
    msg = L('ex_conqMany', town + josa, bat.length, names, bat.reduce((a, x) => a + (x.sc || 0), 0));
  }
  try { toast(msg, 6000); } catch (e) { }
  try { if (typeof sfx === 'function') sfx('discover'); } catch (e) { }
}
function conqCheck() {
  if (!hasG()) return; const s = S(); const now = ownedKeys();
  if (!s.own) { s.own = now; return; }            // 처음엔 지금 것을 기준으로만
  const before = new Set(s.own); const add = now.filter(k => !before.has(k)); s.own = now;
  for (const k of add) {
    let lat, lon, rad, nm;
    if (k[0] === 'c') { const c = G.cities[k.slice(2)]; if (!c) continue; lat = c.lat; lon = c.lon; rad = CONQ_RAD_EA; nm = c.name; }
    else { const c = (WCITIES || []).find(x => x.id === k.slice(2)); if (!c) continue; lat = c.lat; lon = c.lon; rad = CONQ_RAD_W; nm = c.n; }
    let rest = 0; const bat = CONQ_BATCH = [];
    try { for (const it of items()) { if (!avail(it) || found(it) || !near(it, lat, lon, rad)) continue; if (it.need <= CONQ_FREE_NEED && !rareSkip(it)) discover(it, 'conq'); else { push(it, CONQ_BOOST, 'conq'); if (!found(it)) rest++; } } } finally { CONQ_BATCH = null; }
    if (bat.length) conqToast(nm, bat);
    if (rest) G.news.push(L('ex_conqHint', nm, rest));
  }
}

/* ---------------- ③ 탐험가 직업 ---------------- */
// 11/24 사용자: 탐험가·지도제작자 둘 다 2회차부터 (회차 보너스 없음)
const UNLOCK_RUN = 2;
wrap('profUnlockAt', f => function (p) { if (p && (p.id === 'explorer' || p.id === 'cartog')) return UNLOCK_RUN; return f.apply(this, arguments); });
let lastCity = null, lastW = '';
function explArrive() {
  if (!hasG() || myProf() !== 'explorer') return;
  const p = G.p; if (p.city !== lastCity) { lastCity = p.city; const c = G.cities[p.city]; if (c) for (const it of items()) if (it.need <= 1 && near(it, c.lat, c.lon, EXPL_ARRIVE_RAD) && !rareSkip(it)) discover(it, 'expl'); }
  try {
    if (typeof WCITIES === 'undefined' || typeof wcState !== 'function') return;
    const v = WCITIES.filter(w => wcState(w.id).vis || wcState(w.id).trips).map(w => w.id + ':' + (wcState(w.id).trips || 0)).join(',');
    if (v === lastW) return; const prev = new Set(lastW.split(',')); const first = !lastW; lastW = v; if (first) return;
    for (const w of WCITIES) { const key = w.id + ':' + (wcState(w.id).trips || 0); if (prev.has(key) || !(wcState(w.id).vis || wcState(w.id).trips)) continue;
      for (const it of items()) if (near(it, w.lat, w.lon, EXPL_WORLD_RAD)) { if (it.need <= 2) discover(it, 'expl'); else push(it, 1, 'expl'); } }
  } catch (e) { console.error(e); }
}
async function exploreHere(c) {
  const st = areaStat(c.lat, c.lon, EXPL_ACT_RAD); if (!st.left) { await say(L('ex_exploreNo')); return; }
  if (typeof useDay === 'function' && !(await useDay(EXPL_ACT_STA))) return;
  if (typeof spend === 'function') await spend(EXPL_ACT_DAYS - 1, EXPL_ACT_STA);
  const k = EXPL_ACT_MONTHS * (1 + (typeof eff === 'function' ? eff('int') : 50) / 200);
  for (const it of st.list) if (!found(it)) push(it, k * rnd(0.8, 1.2), 'expl');
  try { if (typeof grow === 'function') { grow('int', 0.5); } } catch (e) { }
  const st2 = areaStat(c.lat, c.lon, EXPL_ACT_RAD);
  await say(L('ex_exploreRes', c.name, EXPL_ACT_DAYS, st2.pct, st2.left));
}
// 임금의 탐험 명
function questPool() {
  const s = S(); const tier = s.qn < 2 ? 0 : s.qn < 5 ? 1 : 2; const regs = tier === 0 ? REG_KO : tier === 1 ? [...REG_KO, ...REG_NEAR] : REGS;
  let L2 = items().filter(it => avail(it) && !found(it) && regs.includes(it.reg));
  if (L2.length < QUEST_N) L2 = items().filter(it => avail(it) && !found(it));
  if (isJeongjo()) {   // 정조: 생물만
    const sp = L2.filter(it => it.k !== 'lm'); const spAll = items().filter(it => avail(it) && !found(it) && it.k !== 'lm');
    L2 = sp.length >= JEONGJO_N ? sp : (spAll.length ? spAll : L2);
  }
  return { tier, list: L2 };
}
async function questGet() {
  if (myProf() !== 'explorer') { await say(L('ex_qOnly')); return; }
  const s = S(); const { tier, list } = questPool(); if (!list.length) { await say(L('ex_qNone')); return; }
  const pick3 = list.sort(() => Math.random() - 0.5).slice(0, isJeongjo() ? JEONGJO_N : QUEST_N);
  const mo = QUEST_MONTHS[tier]; let y = G.y, m = G.m + mo; while (m > 12) { m -= 12; y++; }
  s.q = { t: pick3.map(it => it.id), f: [], y, m };
  const names = pick3.map(it => `「${itName(it)}」${L('ex_qWhere', regName(it.reg))}`).join(', ');
  await say(L('ex_qText', names, y, m, QUEST_PAY));
}
async function questReport() {
  const s = S(); const q = s.q; if (!q) return;
  const late = G.y * 12 + G.m > q.y * 12 + q.m;
  const done = q.t.filter(id => S().d[id]);
  const pay = done.reduce((a, id) => a + (BYID[id] ? BYID[id].sc : 0), 0) * QUEST_PAY; const fame = Math.round(done.reduce((a, id) => a + (BYID[id] ? BYID[id].sc : 0), 0) / 2);
  if (!late && done.length < q.t.length) { await say(L('ex_qText', q.t.map(id => `「${BYID[id] ? itName(BYID[id]) : id}」${S().d[id] ? ' ✓' : ''}`).join(', '), q.y, q.m, QUEST_PAY)); return; }
  G.p.money += pay; G.p.fame += fame; s.q = null; s.qn = (s.qn || 0) + 1;
  try { if (typeof sfx === 'function') sfx('coins'); } catch (e) { }
  if (late) await say(L('ex_qLate'));
  await say(L('ex_qPaid', typeof fmt === 'function' ? fmt(pay) : pay, fame, done.length));
}
wrap('bActions', f => function (id, c) {
  const A = f.apply(this, arguments);
  try {
    if (!Array.isArray(A) || !c || !hasG()) return A;
    const s = S();
    if (id === 'gwana' && myProf() === 'explorer') {
      const st = areaStat(c.lat, c.lon, EXPL_ACT_RAD);
      A.push({ l: L('ex_explore', EXPL_ACT_DAYS, st.pct, st.left), fn: () => exploreHere(c), day: 1, dis: !st.left });
      if (c.id === 'hanyang' && !G.king) {
        if (!s.q) A.push({ l: L('ex_qGet'), fn: () => questGet(), day: 1 });
        else A.push({ l: L('ex_qRep', s.q.t.filter(x => s.d[x]).length, s.q.t.length), fn: () => questReport(), day: 1 });
      }
    }
    if (id === 'museum') A.unshift({ l: L('ex_musLook', museumList().length, typeof fmt === 'function' ? fmt(Math.round(museumDaily(c))) : Math.round(museumDaily(c))), fn: () => museumWin() });
  } catch (e) { console.error('[ex1124] bActions', e); }
  return A;
});

/* ---------------- 박물관 (기술 · 건물) ---------------- */
(function () {
  if (typeof TECH === 'undefined' || TECH.museum) return;
  const req = ['cul_3_2', 'cul_3_1', 'cul_3_0'].find(id => TECH[id]);
  const t = { id: 'museum', n: L('ex_t_museum'), f: ['cul', 'edu'], lane: 'cul', t: 4, sp: true, lv: 0, cat: (typeof FIELD_CAT !== 'undefined' && FIELD_CAT.cul) || 'soc', req: req ? [req] : [], d: L('ex_d_museum') };
  TECHS.push(t); TECH.museum = t; if (typeof CHAINS !== 'undefined') { (CHAINS.cul = CHAINS.cul || []).push('museum'); try { CHAINS.cul.sort((a, b) => TECH[a].t - TECH[b].t || (TECH[a].sp ? 1 : 0) - (TECH[b].sp ? 1 : 0) || (TECH[a].j || 0) - (TECH[b].j || 0)); } catch (e) { } }
  try { if (typeof TT !== 'undefined') TT.cache = {}; } catch (e) { }
  try { if (typeof TECH_ICON !== 'undefined' && TECH_ICON.museum == null && TECH_ICON.cul_3_2 != null) TECH_ICON.museum = TECH_ICON.cul_3_2; } catch (e) { }
  try { Object.assign(BSPAN, { museum: 2.6 }); } catch (e) { }
  try { Object.assign(BUILD, { museum: { n: L('ex_museum'), d: L('ex_museumD') } }); Object.assign(BUILD_COST, { museum: MUSEUM_COST }); Object.assign(BUILD_FX, { museum: MUSEUM_FX }); } catch (e) { console.error(e); }
  try { if (typeof BUILD_REQ !== 'undefined') BUILD_REQ.museum = 'museum'; if (typeof BIZ_ANY !== 'undefined' && !BIZ_ANY.includes('museum')) BIZ_ANY.push('museum'); } catch (e) { }
  try { if (typeof loadImg === 'function') loadImg('museum', 'img/academy.webp'); } catch (e) { }
  try { if (typeof DAILY !== 'undefined') DAILY.museum = c => museumDaily(c); } catch (e) { }
})();
const museumTowns = () => hasG() ? Object.values(G.cities).filter(c => c.bld && c.bld.includes('museum')) : [];
const museumList = () => items().filter(it => it.k === 'lm' && found(it));
function museumDaily(c) { const A = window.ARCH1211; const base = (museumList().reduce((s, it) => s + it.sc, 0) + (A && A.exSum ? A.exSum() : 0)) / 10 * (A && A.musMul ? A.musMul(c) : 1); /* arch1211 */ const n = Math.max(1, museumTowns().length); return base / Math.sqrt(n) * (0.6 + ((c && c.size) || 1) * 0.2); }
function museumWin() {
  const L2 = museumList(); const tw = museumTowns();
  openWin(L('ex_musWin', L2.length), `<p class="sub">${tw.length ? esc(tw.map(c => c.name).join('·')) : esc(L('ex_musNone', typeof fmt === 'function' ? fmt(MUSEUM_COST) : MUSEUM_COST))}</p>
    ${L2.length ? `<table class="tbl">${L2.map(it => `<tr><td><b>${esc(itName(it))}</b></td><td><small>${esc(regName(it.reg))} · ${S().d[it.id].y}</small></td><td>${esc(L('ex_score', it.sc))}</td><td><button class="mini-btn" data-exv="${it.id}">${esc(L('ex_view'))}</button></td></tr>`).join('')}</table>` : `<p>${esc(L('ex_musEmpty'))}</p>`}`);
  bindView();
}

/* ---------------- 권위 ---------------- */
function authority() {
  if (!isRuler()) return 0;
  const mus = museumTowns().length > 0; const Z = typeof zooS === 'function' ? zooS() : { has: {} };
  let s = 0;
  for (const it of items()) { if (!found(it)) continue; if (it.k === 'lm') s += it.sc * (mus ? 1 : AUTH_UNSHOWN); else s += it.sc * (Z.has[it.sid] ? AUTH_SP_ZOO : AUTH_SP); }
  s += (window.ARCH1211 && ARCH1211.exSum ? ARCH1211.exSum() : 0); /* arch1211 유물 전시 */
  return Math.round(s / AUTH_DIV);
}
window.EX1124 = { authority, items: () => items().slice(), region, regStat, discover: id => discover(BYID[id] || items().find(it => it.id === id), 'expl'), S: () => S() };
let DIPLO = false;
wrap('myPow', f => function () { const v = f.apply(this, arguments); return DIPLO ? v * (1 + authority() / AUTH_POW) : v; });
wrap('diploAct', f => async function () { DIPLO = true; try { return await f.apply(this, arguments); } finally { DIPLO = false; } });
wrap('addRel', f => function (n, d) { try { const a = authority(); if (a > 0 && typeof d === 'number') { if (d > 0) d *= 1 + a / AUTH_REL_UP; else if (DIPLO) d /= 1 + a / AUTH_REL_DN; } } catch (e) { } return f.call(this, n, d); });
function authMonthly() {
  if (!hasG() || !isRuler()) return; const a = authority(); if (a <= 0) return;
  const own = owned(); if (!own.length) return;
  // 예물
  try {
    if (typeof diploNations === 'function') for (const n of diploNations()) {
      if (n === 'joseon' && !G.king) continue; if (G.wars && G.wars[n]) continue;
      if (Math.random() < Math.min(0.4, a / AUTH_TRIB)) { const v = Math.round(a * rnd(5, 15)); const dr = 2; G.p.money += v; addRel(n, dr); G.news.push(L('ex_trib', nationName(n), a, typeof fmt === 'function' ? fmt(v) : v, dr)); }
    }
  } catch (e) { console.error(e); }
  // 이민
  const POPK_ = typeof POPK !== 'undefined' ? POPK : 30;
  const k = Math.round(a * rnd(AUTH_IMM[0], AUTH_IMM[1])); if (k > 0) { const d = own[Math.floor(Math.random() * own.length)]; d.foreign = (d.foreign || 0) + k; d.pop += k * POPK_; G.news.push(L('ex_imm', a, typeof fmt === 'function' ? fmt(k) : k, d.name)); }
  const rate = Math.min(0.01, a / AUTH_MOVE); let moved = 0;
  for (const c of Object.values(G.cities)) { if (c.owner === 'player' || !(c.pop > 2000) || Math.random() > 0.2) continue; const n = Math.round(c.pop * rate * Math.random()); if (n <= 0) continue; c.pop -= n; own[Math.floor(Math.random() * own.length)].pop += n; moved += n; }
  if (moved > 0) G.news.push(L('ex_move', a, typeof fmt === 'function' ? fmt(Math.round(moved / POPK_)) : moved));
}

/* ---------------- 나라별 인구 (조선에 비례 · 고증) ---------------- */
function histPop(n, y) { const a = POP_H[n]; if (!a) return 0; if (y <= POP_Y[0]) return a[0]; for (let i = 1; i < POP_Y.length; i++) if (y <= POP_Y[i]) { const t = (y - POP_Y[i - 1]) / (POP_Y[i] - POP_Y[i - 1]); return a[i - 1] + (a[i] - a[i - 1]) * t; } return a[a.length - 1]; }
function popAdjust(first) {
  if (!hasG() || !G.cities) return; const cs = Object.values(G.cities);
  const J = cs.filter(c => c.nation === 'joseon').reduce((s, c) => s + (c.pop || 0), 0); const hj = histPop('joseon', G.y); if (!(J > 0) || !(hj > 0)) return;
  for (const n of Object.keys(POP_COV)) {
    const L2 = cs.filter(c => c.nation === n && c.owner !== 'player'); if (!L2.length) continue;
    const cur = L2.reduce((s, c) => s + (c.pop || 0), 0); if (!(cur > 0)) continue;
    const allN = cs.filter(c => c.nation === n).length; const share = L2.length / allN;   // 내가 차지한 고을 몫은 빼고
    const tgt = J * histPop(n, G.y) / hj * POP_COV[n] * share; const f = first ? tgt / cur : 1 + (tgt / cur - 1) * POP_STEP;
    for (const c of L2) c.pop = Math.max(200, Math.round(c.pop * f));
  }
}

/* ---------------- 권위·발견 창 ---------------- */
function bindView() {
  document.querySelectorAll('#win [data-exv]').forEach(b => b.addEventListener('click', () => {
    const it = BYID[b.dataset.exv]; if (!it) return;
    if (it.k === 'sp') { if (window.Species1124) window.Species1124.view(it.sid); return; }
    const LM = (window.M23_LM || []).filter(x => S().d[x[0]]); const i = LM.findIndex(x => x[0] === it.id);
    if (i >= 0 && typeof window.m23CardView === 'function') window.m23CardView(LM, i, x => itName(BYID[x[0]] || it), () => true);
  }));
}
function exWin() {
  if (!hasG()) return; const a = authority(); const all = items().filter(avail); const got = all.filter(found);
  const tot = got.reduce((s, it) => s + it.sc, 0);
  const pct = n => Math.round(n * 100);
  const head = isRuler() ? `<p class="sub">${L('ex_authLine', a, (1 + a / AUTH_POW).toFixed(2), pct(Math.min(0.4, a / AUTH_TRIB)), Math.round(a * (AUTH_IMM[0] + AUTH_IMM[1]) / 2))}</p><p class="note">${esc(L('ex_authHow', AUTH_DIV, Math.round(AUTH_UNSHOWN * 100)))}</p>` : `<p class="sub">${esc(L('ex_authNone'))}</p>`;
  const regRows = REGS.map(k => { const s = regStat(k); if (!s.n) return ''; return `<tr><td><b>${esc(regName(k))}</b></td><td><span class="bar" style="display:inline-block;width:90px;height:8px;background:#0002;vertical-align:middle"><i style="display:block;height:100%;width:${s.pct}%;background:#8a5a10"></i></span> ${s.pct}%</td><td>${s.got} / ${s.n}${s.left ? ` · <b style="color:#a33">?${s.left}</b>` : ' ✓'}</td></tr>`; }).join('');
  const list = got.sort((x, y) => (S().d[y.id].y * 12 + S().d[y.id].m) - (S().d[x.id].y * 12 + S().d[x.id].m)).map(it => `<tr><td>${esc(it.k === 'lm' ? L('ex_lm') : L('ex_sp'))}</td><td><b>${esc(itName(it))}</b></td><td><small>${esc(regName(it.reg))} · ${S().d[it.id].y} · ${esc(L('ex_how_' + S().d[it.id].how))}</small></td><td>${esc(L('ex_score', it.sc))}</td><td><button class="mini-btn" data-exv="${it.id}">${esc(L('ex_view'))}</button></td></tr>`).join('');
  const q = S().q; const qBox = q ? `<h4>${esc(L('ex_qBox'))}</h4><p>${q.t.map(id => `「${esc(BYID[id] ? itName(BYID[id]) : id)}」${BYID[id] ? ' (' + esc(regName(BYID[id].reg)) + ')' : ''}${S().d[id] ? ' ✓' : ''}`).join(' · ')} — ${q.y}.${q.m}</p>` : '';
  openWin(L('ex_title'), `${head}<p>${esc(L('ex_found', got.length, all.length, tot))}</p>${qBox}
    <h4>${esc(L('ex_reg'))}</h4><table class="tbl"><tr><th>${esc(L('ex_reg'))}</th><th>${esc(L('ex_pct'))}</th><th>${esc(L('ex_left'))}</th></tr>${regRows}</table><p class="note">${esc(L('ex_regNote'))}</p>
    ${list ? `<table class="tbl">${list}</table>` : ''}`, w => { try { w.classList.add('wide'); } catch (e) { } });
  bindView();
}
window.EX1124.open = exWin;

/* ---------------- 연결: 메뉴 · 매달 · 화면 갱신 ---------------- */
window.M23.after.push(() => {
  if (!hasG()) return;
  try { explArrive(); } catch (e) { console.error('[ex1124] arrive', e); }
  try { conqCheck(); } catch (e) { console.error('[ex1124] conq', e); }
  if (!G.pop1124) { try { popAdjust(true); G.pop1124 = G.y; } catch (e) { console.error('[ex1124] pop', e); } }
  try {
    if (typeof COMMAND_DOM !== 'undefined' && typeof commandButton === 'function') {
      for (const k of ['nation', 'personal']) { const host = COMMAND_DOM[k]; if (!host || host.querySelector('.ex1124')) continue; const b = commandButton(L('ex_btn'), () => exWin()); b.classList.add('ex1124'); host.appendChild(b); }
    }
  } catch (e) { }
});
window.M23.monthly.push(() => {
  if (!hasG()) return;
  try { conqCheck(); } catch (e) { console.error(e); }
  try { authMonthly(); } catch (e) { console.error('[ex1124] auth', e); }
  try { const s = S(); if (s.bank > 0 && G.rt) { const b = s.bank; s.bank = 0; addResearch(b); } } catch (e) { console.error(e); }
  try { if (G.m === 1 && G.pop1124 !== G.y) { popAdjust(false); G.pop1124 = G.y; } } catch (e) { console.error(e); }
  // 정보부대 묶음이 없는 판(정보부대 매달이 안 도는 경우)에도 탐험은 돈다
  try { if (typeof intelMonthly !== 'function') expMonthly(null); } catch (e) { }
  // 탐험 명 기한
  try { const q = S().q; if (q && G.y * 12 + G.m === q.y * 12 + q.m) G.news.push('!' + L('ex_qBox') + ': ' + q.y + '.' + q.m); } catch (e) { }
});
window.EX1124 = Object.assign(window.EX1124 || {}, { items, found, avail, near, cellGate, discover: (idOrIt, how) => { const it = typeof idOrIt === 'string' ? items().find(x => x.id === idOrIt) : idOrIt; if (!it || found(it)) return false; discover(it, how || 'map'); return true; }, state: () => S() });   // 12/11 지도발견2: 덮어쓰지 않고 더함(open·authority·region·regStat 이 사라지던 것). 12/10: 지도·3D 걷기 발견이 같은 저장(G.p.ex1124)과 함수로 발견하게 노출
})();
