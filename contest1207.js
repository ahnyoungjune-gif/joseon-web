/* ==== contest1207.js (12/07 설계5, 아이디어 대기열 라. 19 대회 · 20 미니게임)
   공통 틀 Minigame1207·문제 은행 Gwageo1207·대국 Board1207(바둑·장기)을 「불러 쓰기만」 한다. 그 파일들은 고치지 않는다.
   위치: 관아(gwana) 행동 「대회·공무(미니게임)」 + 월초 회의 안건(CouncilAgenda1207).
   「천하제일 ○○대회」 8종: 무술 · 단오 격투(12/11 씨름→맨손 격투 fist1211.js, 종목 id 'fist') · 바둑 · 활쏘기 · 격구 · 장기 · 조총 사격(1894 이후/조총 테크) · 논검. 돌아가며 열린다.
   일정: 종류와 상관없이 전체로 CONTEST_GLOBAL_GAP_MONTHS(2)개월에 한 번만 열린다(내가 열든 남이 열든 합쳐서). 열린 달에만 참가·개최 가능. 다음 대회 예정(종류·연월)을 월초 회의·소식에 미리 알린다. 같은 종류 개최 쿨다운 HOST_COOLDOWN.
   참가: 누구나. 토너먼트(참가자 2^판수) — 판마다 그 종목 미니게임으로 겨뤄 상대 등급(지방 선수→도 대표→전국 강자→천하제일 후보) 기준 점수를 넘기면 승. 우승·준우승·4강 상금·명성, 관련 능력치↑.
   개최: 영지를 가진 영주 또는 왕만(왕은 규모·상금·효과가 더 크다 — SCALE). 개최자는 직접 출전할 수도, 심판만 볼 수도 있다. NPC 입상자의 상금은 개최자가 낸다(내가 입상하면 내 몫은 되받음).
   개최 효과 「대회 열기」(기간 상수): 개최 고을 장터 수입·민심·인구·명성↑ + 종류별(무술·활쏘기·조총: 징병·훈련·무관 인재 / 단오 격투·격구: 민심·노동 / 바둑·장기·논검: 연구 속도·문관 인재). 왕은 수도 + 전국 소폭. 고을 창에 「대회 열기 — 남은 N개월」 표시.
     인재 등장 확률·징병 배율은 Contest1207.bonus(고을id) 로 다른 모듈이 읽는다(연구 속도는 nationalResearch 에 직접 곱함).
   공무 5종(하루·체력, 한 종류당 한 달에 한 번): 농사 · 군사 훈련 · 야생동물 구제 · 연구 · 재해 방지.
   체험판(DEMO.years<=2): 무술·단오 격투·활쏘기 참가만. 저장: G.butterfly.contest. 글 18개 언어(Minigame1207.addDict).
   수치는 아래 상수 한 곳 // 결정 대기(밸런스: 마스터봇) */
(function () {
'use strict';
if (window.__CT1207) return; window.__CT1207 = true;
const MG = () => window.Minigame1207;
if (!MG() || typeof G === 'undefined') {/* G 는 let 이라 typeof 로도 읽힘 */}
const DEMO_MAX_YEARS = 2;
const IS_DEMO = !!(window.DEMO && +window.DEMO.years <= DEMO_MAX_YEARS);

/* ---- 상수 ---- */
const STAMINA = 12;                                   // 대회·공무 한 번 체력
const JOIN_COOLDOWN = 3;                              // 같은 대회 참가 간격(개월)
const HOST_COOLDOWN = 6;                              // 같은 대회 개최 간격(개월)
const DUTY_COOLDOWN = 1;                              // 공무 한 종류당 한 달
const AUTO_RAND = 0.5;                                // 건너뛰면 점수 = 능력치×가중 + 무작위
const THR = [0.30, 0.42, 0.54, 0.66];                 // 라운드별(상대 등급별) 이겨야 하는 점수
/* 대회 규모: 영주 / 왕. rounds=대진 판 수(참가자 2^rounds), prize=[우승, 준우승, 4강], fame=[우승, 준우승, 4강] */
const SCALE = {
  lord: { cost: 2000, rounds: 3, prize: [1200, 600, 250], fame: [10, 5, 2], mind: 3, hope: 3, hostFame: 5, fever: { months: 3, income: 200, mind: 1, pop: 0.003, famePerMonth: 1 } },
  king: { cost: 5000, rounds: 4, prize: [3000, 1500, 600], fame: [25, 12, 5], mind: 6, hope: 6, hostFame: 15, fever: { months: 4, income: 500, mind: 2, pop: 0.005, famePerMonth: 2 } }
};
const JOIN_SCALE = { rounds: 3, prize: [1200, 600, 250], fame: [10, 5, 2] };   // 남이 연 대회에 참가할 때
const KING_OTHERS_MIND = 1;                           // 왕이 열면 (수도 말고) 내 모든 고을에 달마다 주는 소폭 민심
const FEVER_GROUP = {                                 // 종류별 효과(개최 고을, 달마다) — martial 징병·훈련 / folk 민심·노동 / mind 연구·문관 인재
  martial: { train: 1, draft: 1.2, talent: 1.5 },
  folk: { mind: 1, agri: 1, labor: 1.1 },
  mind: { research: 0.1, talent: 1.5 }
};
const RESEARCH_BONUS_CAP = 0.3;
const CONTEST_GLOBAL_GAP_MONTHS = 2;                  // 「천하제일 ○○대회」는 종류와 상관없이 전체로 이 개월에 한 번(주인공 개최든 남이 여는 대회든 합쳐서)
const KINDS = ['war', 'fist', 'baduk', 'gakjeo', 'arch', 'gyeok', 'pabal', 'dance', 'janggi', 'masangjae', 'jochong', 'nongum', 'pungmul'];   // 돌아가며 열리는 순서 (풍물=설계2b 12/08)
const KIND = {
  war: { group: 'martial', stat: 'str', ev: ['mok', 'gisa', 'gichang', 'jav'] },
  arch: { group: 'martial', stat: 'str', ev: ['mok', 'jav', 'gisa', 'mok'] },
  jochong: { group: 'martial', stat: 'tac', ev: ['jochong'] },
  fist: { group: 'folk', stat: 'str', ev: ['fist'] },   // 12/11 오너: 씨름 → 맨손 격투(3판 2선승, fist1211.js). 단오 대회라 folk 그대로(대회 열기 효과 같음)
  gyeok: { group: 'folk', stat: 'str', ev: ['gyeokgu', 'gisa'] },
  gakjeo: { group: 'folk', stat: 'str', ev: ['gakjeo'] },        // 12/11 각저(gakjeo1211.js): 단오 마당 맞붙기 3판 2승 — 민속(folk) 그룹, 힘(str)
  pabal: { group: 'folk', stat: 'spe', ev: ['pabal'] },          // 12/11 파발대회(pabal1211.js): 역참마다 말 갈아타는 경주 — 민속(folk), 민첩(spe)·속도
  masangjae: { group: 'martial', stat: 'str', ev: ['masangjae'] },   // 12/11 마상재(masangjae1211.js): 달리는 말 위 재주 — 무예(martial: 징병·훈련·무관 인재), 힘(str)
  dance: { group: 'folk', stat: 'cha', ev: ['dance'] },   // K-POP 테크(cul_7_3) 보유 시 참가·개최. 판은 kpop1207.js(설계1)의 Kpop1207.round(s, 판번호)가 있으면 그것, 없으면 박자 타이밍 바
  baduk: { group: 'mind', stat: 'int', board: 'baduk' },
  janggi: { group: 'mind', stat: 'tac', board: 'janggi' },
  nongum: { group: 'mind', stat: 'int' },
  pungmul: { group: 'folk', stat: 'cha', ev: ['pungmul'] }, race: { group: 'folk', stat: 'cha', ev: [] }   // 사물놀이: 판은 mgrhythm1208.js 의 Pungmul1208.round(s, 판번호), 그림이 없으면 박자 타이밍 바
};
const GAKJEO_OPP_STR = [35, 50, 65, 85];                  // 12/11 각저 대회 상대 힘(상대 등급별: 지방 선수→천하제일 후보)
const DEMO_KINDS = ['war', 'fist', 'arch'];           // 체험판은 무술·단오 격투·활쏘기만(참가만) — 12/11 id 만 ssi→fist(체험판 폴더는 건드리지 않음)
const DUTIES = ['farm', 'drill', 'hunt', 'study', 'flood'];
const GROW_TIMES = [2, 1, 1, 0];                      // 우승·준우승·4강·탈락 때 관련 능력치 성장 횟수
const WIN_MIND = 2;                                   // 참가해 우승하면 그 고을 민심
const JOCHONG_YEAR = 1894;                            // 조총 사격대회는 이 해부터(또는 조총 테크·플래그)
const FARM_MIN = 1, FARM_MAX = 3, DRILL_TIMES = 1, HUNT_MIND_MIN = 1, HUNT_MIND_MAX = 3, HUNT_MONEY_MIN = 100, HUNT_MONEY_MAX = 400, STUDY_INT_MIN = 1, STUDY_INT_MAX = 3, FLOOD_MIN = 1, FLOOD_MAX = 3, SHIELD_MONTHS = 3;
const GATHER_MS = 1100;

/* ---- 글 ---- */
const D = {
 ct_btn:`대회·공무|Contests & duties|大会・公務|大会·公务|大會·公務|Torneos y tareas|Torneios e tarefas|Turniere & Aufgaben|Tournois et tâches|Турниры и дела|Đại hội & công vụ|Turnamen & tugas|Turnuvalar ve görevler|Turnieje i obowiązki|Tornei e compiti|Турніри та справи|การแข่งขันและภารกิจ|بطولات ومهام`,
 ct_menu:`무엇을 하겠는가?|What will you do?|何をするか？|要做什么？|要做什麼？|¿Qué harás?|O que fará?|Was wollt Ihr tun?|Que ferez-vous ?|Что будете делать?|Bạn sẽ làm gì?|Apa yang akan dilakukan?|Ne yapacaksınız?|Co zrobisz?|Cosa farai?|Що робитимете?|จะทำอะไร?|ماذا ستفعل؟`,
 ct_top_join:`대회에 참가한다|Enter a tournament|大会に参加する|参加大会|參加大會|Participar en un torneo|Participar de um torneio|An einem Turnier teilnehmen|Participer à un tournoi|Участвовать в турнире|Tham gia đại hội|Ikut turnamen|Turnuvaya katıl|Wziąć udział w turnieju|Partecipare a un torneo|Узяти участь у турнірі|เข้าร่วมการแข่งขัน|المشاركة في بطولة`,
 ct_top_host:`대회를 개최한다|Host a tournament|大会を開催する|举办大会|舉辦大會|Organizar un torneo|Sediar um torneio|Ein Turnier ausrichten|Organiser un tournoi|Провести турнир|Tổ chức đại hội|Menyelenggarakan turnamen|Turnuva düzenle|Zorganizować turniej|Organizzare un torneo|Провести турнір|จัดการแข่งขัน|تنظيم بطولة`,
 ct_top_duty:`공무를 본다 (농사·훈련·구제·연구·방재)|Handle duties (farming, drill, beasts, research, levees)|公務を行う（農作業・訓練・駆除・研究・防災）|处理公务（农事·训练·驱兽·研究·防灾）|處理公務（農事·訓練·驅獸·研究·防災）|Atender tareas (labranza, instrucción, fieras, investigación, diques)|Cuidar das tarefas (lavoura, treino, feras, pesquisa, diques)|Aufgaben erledigen (Ackerbau, Übung, Raubtiere, Forschung, Deiche)|S'occuper des tâches (agriculture, entraînement, bêtes, recherche, digues)|Заняться делами (земледелие, подготовка, звери, исследования, дамбы)|Làm công vụ (ruộng, huấn luyện, thú dữ, nghiên cứu, đê)|Mengurus tugas (bertani, latihan, binatang buas, penelitian, tanggul)|Görevlerle ilgilen (çiftçilik, eğitim, yırtıcılar, araştırma, set)|Zająć się obowiązkami (rolnictwo, szkolenie, drapieżniki, badania, wały)|Occuparsi dei compiti (agricoltura, addestramento, belve, ricerca, argini)|Зайнятися справами (землеробство, підготовка, звірі, дослідження, греблі)|ทำภารกิจ (ทำนา ฝึก ขับไล่สัตว์ วิจัย เขื่อน)|مباشرة المهام (زراعة وتدريب وطرد الوحوش وبحث وسدود)`,
 ct_d_farm:`농사 (모내기·수확)|Farming (planting & harvest)|農作業（田植えと収穫）|农事（插秧与收割）|農事（插秧與收割）|Labranza (siembra y cosecha)|Lavoura (plantio e colheita)|Ackerbau (Pflanzen & Ernte)|Agriculture (semis et récolte)|Земледелие (посадка и жатва)|Làm ruộng (cấy và gặt)|Bertani (tanam & panen)|Çiftçilik (ekim ve hasat)|Rolnictwo (siew i żniwa)|Agricoltura (semina e raccolto)|Землеробство (посадка й жнива)|การทำนา (ปลูกและเก็บเกี่ยว)|الزراعة (الغرس والحصاد)`,
 ct_d_drill:`군사 훈련|Military drill|軍事訓練|军事训练|軍事訓練|Instrucción militar|Treinamento militar|Militärübung|Entraînement militaire|Военная подготовка|Huấn luyện quân sự|Latihan militer|Askerî eğitim|Szkolenie wojskowe|Addestramento militare|Військова підготовка|การฝึกทหาร|التدريب العسكري`,
 ct_d_hunt:`야생동물 구제|Driving off wild beasts|野獣の駆除|驱除野兽|驅除野獸|Ahuyentar fieras|Afugentar feras|Wildtiere vertreiben|Chasser les bêtes sauvages|Изгнание диких зверей|Trừ thú dữ|Mengusir binatang buas|Yabani hayvanları kovma|Odstraszanie dzikich zwierząt|Cacciare le belve|Відлякування диких звірів|ขับไล่สัตว์ป่า|طرد الوحوش البرية`,
 ct_d_study:`연구|Research|研究|研究|研究|Investigación|Pesquisa|Forschung|Recherche|Исследования|Nghiên cứu|Penelitian|Araştırma|Badania|Ricerca|Дослідження|การวิจัย|البحث`,
 ct_d_flood:`재해 방지 (제방 쌓기)|Disaster prevention (building levees)|災害防止（堤防築造）|防灾（筑堤）|防災（築堤）|Prevención de desastres (levantar diques)|Prevenção de desastres (construir diques)|Katastrophenschutz (Deichbau)|Prévention des catastrophes (digues)|Защита от бедствий (дамбы)|Phòng chống thiên tai (đắp đê)|Pencegahan bencana (membangun tanggul)|Afet önleme (set yapımı)|Zapobieganie klęskom (budowa wałów)|Prevenzione dei disastri (costruire argini)|Захист від катастроф (греблі)|ป้องกันภัยพิบัติ (สร้างเขื่อนกั้นน้ำ)|الوقاية من الكوارث (بناء السدود)`,
 ct_t_join:`{n} 참가|Enter: {n}|{n}に参加|参加{n}|參加{n}|Participar: {n}|Participar: {n}|Teilnehmen: {n}|Participer : {n}|Участвовать: {n}|Tham gia: {n}|Ikut: {n}|Katıl: {n}|Weź udział: {n}|Partecipa: {n}|Узяти участь: {n}|เข้าร่วม: {n}|المشاركة: {n}`,
 ct_t_host:`{n} 개최 ({c}냥)|Host: {n} ({c} nyang)|{n}を開催（{c}両）|举办{n}（{c}两）|舉辦{n}（{c}兩）|Organizar: {n} ({c} nyang)|Sediar: {n} ({c} nyang)|Ausrichten: {n} ({c} Nyang)|Organiser : {n} ({c} nyang)|Провести: {n} ({c} нян)|Tổ chức: {n} ({c} 兩)|Selenggarakan: {n} ({c} nyang)|Düzenle: {n} ({c} nyang)|Zorganizuj: {n} ({c} nyang)|Organizza: {n} ({c} nyang)|Провести: {n} ({c} нян)|จัด: {n} ({c} นยาง)|تنظيم: {n} ({c} نيانغ)`,
 ct_t_cool:`{n} — {m}개월 뒤|{n} — in {m} months|{n} — {m}か月後|{n}——{m}个月后|{n}——{m}個月後|{n} — en {m} meses|{n} — em {m} meses|{n} — in {m} Monaten|{n} — dans {m} mois|{n} — через {m} мес.|{n} — sau {m} tháng|{n} — {m} bulan lagi|{n} — {m} ay sonra|{n} — za {m} mies.|{n} — tra {m} mesi|{n} — через {m} міс.|{n} — อีก {m} เดือน|{n} — بعد {m} أشهر`,
 ct_r1:`우승|Champion|優勝|冠军|冠軍|Campeón|Campeão|Sieger|Champion|Победитель|Vô địch|Juara|Şampiyon|Zwycięzca|Campione|Переможець|แชมป์|البطل`,
 ct_r2:`준우승|Runner-up|準優勝|亚军|亞軍|Subcampeón|Vice-campeão|Zweiter|Finaliste|Второе место|Á quân|Juara dua|İkinci|Wicemistrz|Secondo posto|Друге місце|รองแชมป์|الوصيف`,
 ct_r3:`입상|Placed|入賞|入围|入圍|Entre los premiados|Premiado|Platziert|Classé|Призёр|Đạt giải|Masuk tiga besar|Derece|Wyróżnienie|Premiato|Призер|ติดอันดับ|ضمن المتأهلين`,
 ct_r4:`탈락|Eliminated|敗退|淘汰|淘汰|Eliminado|Eliminado|Ausgeschieden|Éliminé|Выбыл|Bị loại|Tersingkir|Elendi|Odpadnięcie|Eliminato|Вибув|ตกรอบ|مُقصى`,
 ct_prize:`상금 {m}냥 · 명성 +{f}|Prize {m} nyang · fame +{f}|賞金{m}両・名声+{f}|奖金{m}两·声望+{f}|獎金{m}兩·聲望+{f}|Premio {m} nyang · fama +{f}|Prêmio {m} nyang · fama +{f}|Preis {m} Nyang · Ruf +{f}|Prix {m} nyang · renommée +{f}|Приз {m} нян · слава +{f}|Giải thưởng {m} 兩 · danh tiếng +{f}|Hadiah {m} nyang · ketenaran +{f}|Ödül {m} nyang · şöhret +{f}|Nagroda {m} nyang · sława +{f}|Premio {m} nyang · fama +{f}|Приз {m} нян · слава +{f}|เงินรางวัล {m} นยาง · ชื่อเสียง +{f}|الجائزة {m} نيانغ · الشهرة +{f}`,
 ct_hosted:`{n}을(를) 열었다! 고을마다 민심이 오르고, 앞으로 {k}개월 동안 달마다 {m}냥이 들어온다.|You held the {n}! Morale rises in every town, and for {k} months you earn {m} nyang a month.|{n}を開催した！各地の民心が上がり、今後{k}か月、毎月{m}両の収入がある。|举办了{n}！各地民心上升，今后{k}个月每月进账{m}两。|舉辦了{n}！各地民心上升，今後{k}個月每月進帳{m}兩。|¡Celebraste el {n}! Sube la moral en cada ciudad y durante {k} meses ganas {m} nyang al mes.|Você realizou o {n}! A moral sobe em cada cidade e por {k} meses você ganha {m} nyang por mês.|Ihr habt {n} veranstaltet! Die Moral steigt in jeder Stadt, und {k} Monate lang verdient Ihr {m} Nyang monatlich.|Vous avez organisé : {n} ! Le moral monte dans chaque ville et vous gagnez {m} nyang par mois pendant {k} mois.|Вы провели: {n}! Настроения растут в каждом городе, а {k} мес. вы получаете по {m} нян в месяц.|Bạn đã tổ chức {n}! Dân tâm các nơi tăng và {k} tháng tới mỗi tháng thu {m} 兩.|Anda menggelar {n}! Moral naik di setiap kota dan selama {k} bulan Anda mendapat {m} nyang per bulan.|{n} düzenlediniz! Her kentte moral yükseliyor ve {k} ay boyunca ayda {m} nyang kazanıyorsunuz.|Zorganizowałeś: {n}! Morale rośnie w każdym mieście, a przez {k} mies. zarabiasz {m} nyang miesięcznie.|Hai organizzato: {n}! Il morale sale in ogni città e per {k} mesi guadagni {m} nyang al mese.|Ви провели: {n}! Настрої зростають у кожному місті, а {k} міс. ви отримуєте по {m} нян на місяць.|จัด {n} แล้ว! ขวัญกำลังใจเมืองต่าง ๆ เพิ่มขึ้น และอีก {k} เดือนได้เดือนละ {m} นยาง|أقمتَ {n}! يرتفع معنويات المدن وتكسب {m} نيانغ شهريًا لمدة {k} أشهر.`,
 ct_income:`{n} 수입 {m}냥|{n} income: {m} nyang|{n}の収入 {m}両|{n}收入{m}两|{n}收入{m}兩|Ingresos de {n}: {m} nyang|Renda de {n}: {m} nyang|Einnahmen aus {n}: {m} Nyang|Revenus de {n} : {m} nyang|Доход от {n}: {m} нян|Thu nhập từ {n}: {m} 兩|Pendapatan {n}: {m} nyang|{n} geliri: {m} nyang|Dochód z {n}: {m} nyang|Entrate da {n}: {m} nyang|Дохід від {n}: {m} нян|รายได้จาก {n}: {m} นยาง|إيرادات {n}: {m} نيانغ`,
 ct_nomoney:`돈이 모자란다 ({c}냥).|Not enough money ({c} nyang).|お金が足りない（{c}両）。|钱不够（{c}两）。|錢不夠（{c}兩）。|Falta dinero ({c} nyang).|Falta dinheiro ({c} nyang).|Zu wenig Geld ({c} Nyang).|Pas assez d'argent ({c} nyang).|Не хватает денег ({c} нян).|Không đủ tiền ({c} 兩).|Uang kurang ({c} nyang).|Para yetmiyor ({c} nyang).|Brak pieniędzy ({c} nyang).|Denaro insufficiente ({c} nyang).|Не вистачає грошей ({c} нян).|เงินไม่พอ ({c} นยาง)|المال لا يكفي ({c} نيانغ).`,
 ct_once:`이번 달에는 이미 했다.|Already done this month.|今月はすでに行った。|本月已经做过了。|本月已經做過了。|Ya se hizo este mes.|Já feito este mês.|Diesen Monat schon erledigt.|Déjà fait ce mois-ci.|В этом месяце уже сделано.|Tháng này đã làm rồi.|Sudah dilakukan bulan ini.|Bu ay zaten yapıldı.|W tym miesiącu już zrobione.|Già fatto questo mese.|Цього місяця вже зроблено.|เดือนนี้ทำไปแล้ว|تمّ ذلك هذا الشهر بالفعل.`,
 ct_cancel:`그만둔다|Cancel|やめる|取消|取消|Cancelar|Cancelar|Abbrechen|Annuler|Отмена|Hủy|Batal|İptal|Anuluj|Annulla|Скасувати|ยกเลิก|إلغاء`,
 ct_ok:`확인|OK|OK|确定|確定|Aceptar|OK|OK|OK|ОК|OK|OK|Tamam|OK|OK|ОК|ตกลง|حسنًا`,
 ct_farm_r:`농사를 마쳤다. 고을 농업 +{v}|Farming done. Town agriculture +{v}|農作業を終えた。農業+{v}|农事完成，农业+{v}|農事完成，農業+{v}|Labranza terminada. Agricultura +{v}|Lavoura concluída. Agricultura +{v}|Ackerbau erledigt. Landwirtschaft +{v}|Travaux agricoles finis. Agriculture +{v}|Работы окончены. Земледелие +{v}|Xong việc đồng áng. Nông nghiệp +{v}|Bertani selesai. Pertanian +{v}|Çiftçilik bitti. Tarım +{v}|Prace rolne skończone. Rolnictwo +{v}|Lavori agricoli finiti. Agricoltura +{v}|Роботи завершено. Землеробство +{v}|ทำนาเสร็จ เกษตร +{v}|انتهت الزراعة. الزراعة +{v}`,
 ct_drill_r:`훈련을 마쳤다. 무력이 조금 올랐다.|Drill finished. Your martial strength rose a little.|訓練を終えた。武力が少し上がった。|训练完成，武力略有提升。|訓練完成，武力略有提升。|Instrucción terminada. Tu fuerza marcial subió un poco.|Treino concluído. Sua força marcial subiu um pouco.|Übung beendet. Eure Kampfkraft stieg ein wenig.|Entraînement terminé. Votre force martiale a un peu augmenté.|Подготовка окончена. Ваша боевая сила немного выросла.|Huấn luyện xong. Võ lực tăng chút ít.|Latihan selesai. Kekuatan bela diri naik sedikit.|Eğitim bitti. Savaş gücünüz biraz arttı.|Szkolenie zakończone. Twoja siła bojowa nieco wzrosła.|Addestramento concluso. La tua forza marziale è salita un poco.|Підготовку завершено. Ваша бойова сила трохи зросла.|ฝึกเสร็จ พลังการต่อสู้เพิ่มขึ้นเล็กน้อย|انتهى التدريب. ارتفعت قوتك القتالية قليلًا.`,
 ct_hunt_r:`맹수를 몰아냈다. 민심 +{v}, 고기 값 {m}냥|Beasts driven off. Morale +{v}, {m} nyang from meat.|猛獣を追い払った。民心+{v}、肉代{m}両。|驱走了猛兽。民心+{v}，肉价{m}两。|驅走了猛獸。民心+{v}，肉價{m}兩。|Fieras ahuyentadas. Moral +{v}, {m} nyang de carne.|Feras afugentadas. Moral +{v}, {m} nyang de carne.|Raubtiere vertrieben. Moral +{v}, {m} Nyang für Fleisch.|Bêtes chassées. Moral +{v}, {m} nyang de viande.|Звери изгнаны. Настроения +{v}, {m} нян за мясо.|Đã đuổi thú dữ. Dân tâm +{v}, {m} 兩 tiền thịt.|Binatang buas diusir. Moral +{v}, {m} nyang dari daging.|Yırtıcılar kovuldu. Moral +{v}, etten {m} nyang.|Drapieżniki przepędzone. Morale +{v}, {m} nyang za mięso.|Belve scacciate. Morale +{v}, {m} nyang dalla carne.|Звірів прогнано. Настрої +{v}, {m} нян за м'ясо.|ขับไล่สัตว์ร้ายแล้ว ขวัญกำลังใจ +{v} ค่าเนื้อ {m} นยาง|طُردت الوحوش. المعنويات +{v} و{m} نيانغ من اللحم.`,
 ct_study_r:`연구를 마쳤다. 지력이 올랐다.|Research done. Your intellect rose.|研究を終えた。知力が上がった。|研究完成，智力提升。|研究完成，智力提升。|Investigación terminada. Tu intelecto subió.|Pesquisa concluída. Seu intelecto subiu.|Forschung beendet. Eure Intelligenz stieg.|Recherche terminée. Votre intellect a augmenté.|Исследование окончено. Ваш интеллект вырос.|Nghiên cứu xong. Trí lực tăng.|Penelitian selesai. Kecerdasan naik.|Araştırma bitti. Zekânız arttı.|Badania zakończone. Twój intelekt wzrósł.|Ricerca conclusa. Il tuo intelletto è salito.|Дослідження завершено. Ваш інтелект зріс.|วิจัยเสร็จ ปัญญาเพิ่มขึ้น|انتهى البحث. ارتفع ذكاؤك.`,
 ct_flood_r:`제방을 쌓았다. 위생·민심 +{v}, 석 달간 재해 피해가 줄어든다.|Levees built. Sanitation & morale +{v}; disaster damage is reduced for three months.|堤防を築いた。衛生・民心+{v}、3か月間災害の被害が減る。|筑好了堤坝。卫生·民心+{v}，三个月内灾害损失减少。|築好了堤壩。衛生·民心+{v}，三個月內災害損失減少。|Diques levantados. Higiene y moral +{v}; el daño por desastres se reduce tres meses.|Diques construídos. Higiene e moral +{v}; o dano de desastres cai por três meses.|Deiche gebaut. Hygiene & Moral +{v}; Katastrophenschäden sinken drei Monate lang.|Digues construites. Hygiène et moral +{v} ; les dégâts des catastrophes baissent trois mois.|Дамбы возведены. Гигиена и настроения +{v}; ущерб от бедствий снижен на три месяца.|Đã đắp đê. Vệ sinh và dân tâm +{v}; thiệt hại thiên tai giảm ba tháng.|Tanggul dibangun. Kebersihan & moral +{v}; kerusakan bencana berkurang tiga bulan.|Setler yapıldı. Hijyen ve moral +{v}; afet hasarı üç ay azalır.|Wały zbudowane. Higiena i morale +{v}; szkody klęsk mniejsze przez trzy miesiące.|Argini costruiti. Igiene e morale +{v}; i danni dei disastri calano per tre mesi.|Греблі зведено. Гігієна та настрої +{v}; збитки від катастроф зменшено на три місяці.|สร้างเขื่อนแล้ว สุขอนามัยและขวัญกำลังใจ +{v} ความเสียหายจากภัยพิบัติลดลงสามเดือน|بُنيت السدود. النظافة والمعنويات +{v} وتقل أضرار الكوارث ثلاثة أشهر.`,
 ct_lab_farm:`모내기 — 때를 맞춰 심어라|Planting — time it right|田植え — 時を合わせて植えよ|插秧——把握时机|插秧——把握時機|Siembra — cronometra bien|Plantio — acerte o momento|Pflanzen — richtig timen|Semis — bon timing|Посадка — выбери момент|Cấy lúa — canh đúng lúc|Menanam — tepat waktu|Ekim — zamanını tut|Sadzenie — trafny moment|Semina — scegli il momento|Посадка — обери момент|ปลูกข้าว — จับจังหวะให้ดี|الغرس — اضبط التوقيت`,
 ct_lab_drill:`훈련 — 힘껏 두드려라|Drill — hammer the key|訓練 — 力いっぱい連打|训练——用力连打|訓練——用力連打|Instrucción — machaca la tecla|Treino — martele a tecla|Übung — Taste hämmern|Entraînement — martelez la touche|Тренировка — жми изо всех сил|Huấn luyện — nhấn thật mạnh|Latihan — tekan sekuat tenaga|Eğitim — tuşa vur|Szkolenie — wal w klawisz|Addestramento — martella il tasto|Тренування — тисни щосили|ฝึก — กดรัว ๆ|التدريب — اضغط بقوة`,
 ct_lab_hunt:`맹수 — 나타나면 바로 눌러라|Beasts — hit the moment they appear|猛獣 — 現れたらすぐ押せ|猛兽——出现就立刻按|猛獸——出現就立刻按|Fieras — pulsa en cuanto aparezcan|Feras — aperte assim que aparecerem|Raubtiere — sofort drücken|Bêtes — appuyez dès qu'elles surgissent|Звери — жми, как только появятся|Thú dữ — nhấn ngay khi xuất hiện|Binatang buas — tekan begitu muncul|Yırtıcılar — çıkar çıkmaz bas|Drapieżniki — naciśnij, gdy się pojawią|Belve — premi appena appaiono|Звірі — тисни, щойно з'являться|สัตว์ร้าย — กดทันทีที่โผล่|الوحوش — اضغط فور ظهورها`,
 ct_lab_flood:`제방 — 물이 찰 때 막아라|Levee — block as the water rises|堤防 — 水が満ちる時に塞げ|堤坝——水涨时堵住|堤壩——水漲時堵住|Dique — bloquea cuando suba el agua|Dique — bloqueie quando a água subir|Deich — dichtmachen, wenn das Wasser steigt|Digue — bloquez quand l'eau monte|Дамба — перекрой, когда вода поднимается|Đê — chặn khi nước dâng|Tanggul — tutup saat air naik|Set — su yükselince kapat|Wał — zablokuj, gdy woda rośnie|Argine — blocca quando l'acqua sale|Гребля — перекрий, коли вода підніметься|เขื่อน — กั้นเมื่อน้ำขึ้น|السد — أغلقه عند ارتفاع الماء`,
 ct_lab_fist:`맨손 격투 — 3판 2선승|Bare-hand fight — best of three|素手格闘 — 3本勝負（2本先取）|徒手格斗——三局两胜|徒手格鬥——三局兩勝|Lucha a mano limpia — al mejor de tres|Luta de mãos nuas — melhor de três|Faustkampf — zwei Gewinnrunden|Combat à mains nues — deux manches gagnantes|Рукопашный бой — до двух побед|Đấu tay không — thắng 2 trong 3|Pertarungan tangan kosong — dua dari tiga|Çıplak el dövüşü — üçte iki|Walka wręcz — do dwóch wygranych|Lotta a mani nude — al meglio dei tre|Рукопашний бій — до двох перемог|มวยมือเปล่า — สามยกชนะสอง|القتال بالأيدي — الأفضل من ثلاث|Bare-hand fight — best of three|Bare-hand fight — best of three|Bare-hand fight — best of three|Bare-hand fight — best of three|Bare-hand fight — best of three|Bare-hand fight — best of three|Bare-hand fight — best of three|Bare-hand fight — best of three`
};
/* ---- 글(2차): 「천하제일 ○○대회」 이름 8종 · 대진표 · 대회 열기 · 일정 — 앞의 D 와 같은 키는 이쪽이 덮어쓴다 ---- */
const D2 = {
 ct_n_race:`천하제일 탈것 경주대회|Grand Vehicle Race Championship|天下第一乗り物レース大会|天下第一载具竞速大赛|天下第一載具競速大賽|Gran Campeonato de Carreras|Grande Campeonato de Corridas|Große Fahrzeugrennen-Meisterschaft|Grand championnat de course|Великий чемпионат гонок|Đại hội đua xe thiên hạ đệ nhất|Kejuaraan Balap Kendaraan Terbesar|Büyük Araç Yarışı Şampiyonası|Wielkie Mistrzostwa Wyścigowe|Grande campionato di corse|Великий чемпіонат перегонів|การแข่งขันแข่งยานพาหนะยิ่งใหญ่ที่สุด|بطولة سباق المركبات الكبرى`,
 ct_n_pungmul:`천하제일 풍물 대회|Grand Pungmul Folk-Band Championship|天下第一農楽大会|天下第一农乐大赛|天下第一農樂大賽|Gran Campeonato de Pungmul|Grande Campeonato de Pungmul|Große Pungmul-Meisterschaft|Grand championnat de pungmul|Великий чемпионат пунмуль|Đại hội Pungmul thiên hạ đệ nhất|Kejuaraan Pungmul Terbesar|Büyük Pungmul Şampiyonası|Wielkie Mistrzostwa Pungmul|Grande campionato di pungmul|Великий чемпіонат пунмуль|การแข่งขันพุงมุลยิ่งใหญ่ที่สุด|بطولة البونغمول الكبرى`,
 ct_lab_pungmul:`풍물 — 북·장구·꽹과리·징 박자 대결|Pungmul — drum & gong rhythm duel|農楽 — 太鼓と銅鑼のリズム勝負|农乐——鼓锣节奏对决|農樂——鼓鑼節奏對決|Pungmul — duelo de tambores y gongs|Pungmul — duelo de tambores e gongos|Pungmul — Trommel- und Gong-Duell|Pungmul — duel de tambours et gongs|Пунмуль — дуэль барабанов и гонгов|Pungmul — đấu trống và chiêng|Pungmul — duel gendang dan gong|Pungmul — davul ve gong düellosu|Pungmul — pojedynek bębnów i gongów|Pungmul — duello di tamburi e gong|Пунмуль — дуель барабанів і гонгів|พุงมุล — ดวลกลองและฆ้อง|البونغمول — مبارزة الطبول والغونغ`,
 ct_n_dance:`천하제일 춤 대회|Grand Dance Championship|天下第一ダンス大会|天下第一舞蹈大赛|天下第一舞蹈大賽|Gran Campeonato de Baile|Grande Campeonato de Dança|Große Tanzmeisterschaft|Grand championnat de danse|Великий чемпионат по танцам|Đại hội khiêu vũ thiên hạ đệ nhất|Kejuaraan Dansa Terbesar|Büyük Dans Şampiyonası|Wielkie Mistrzostwa Tańca|Grande campionato di danza|Великий чемпіонат із танців|การแข่งขันเต้นยิ่งใหญ่ที่สุด|بطولة الرقص الكبرى`,
 ct_lab_dance:`춤 — 박자에 맞춰 눌러라|Dance — hit the beat|ダンス — 拍に合わせて押せ|舞蹈——跟着节拍按|舞蹈——跟著節拍按|Baile — pulsa al ritmo|Dança — aperte no ritmo|Tanz — im Takt drücken|Danse — appuyez en rythme|Танец — жми в такт|Nhảy — nhấn theo nhịp|Dansa — tekan sesuai ketukan|Dans — ritme göre bas|Taniec — naciskaj w rytm|Danza — premi a ritmo|Танець — тисни в такт|เต้น — กดตามจังหวะ|الرقص — اضغط مع الإيقاع`,
 ct_n_war:`천하제일 무술대회|Grand Martial Arts Tournament|天下第一武術大会|天下第一武术大会|天下第一武術大會|Gran Torneo de Artes Marciales|Grande Torneio de Artes Marciais|Großes Kampfkunst-Turnier|Grand tournoi d'arts martiaux|Великий турнир боевых искусств|Đại hội võ thuật thiên hạ đệ nhất|Turnamen Bela Diri Terbesar|Büyük Dövüş Sanatları Turnuvası|Wielki Turniej Sztuk Walki|Grande torneo di arti marziali|Великий турнір бойових мистецтв|การแข่งขันศิลปะการต่อสู้ยิ่งใหญ่|بطولة فنون القتال الكبرى`,
 ct_n_fist:`단오 격투 대회|Dano Festival Fighting Tournament|端午格闘大会|端午格斗大会|端午格鬥大會|Torneo de lucha del Dano|Torneio de luta do Dano|Dano-Kampfturnier|Tournoi de combat du Dano|Турнир по рукопашному бою на Тано|Đại hội đấu võ Đoan Ngọ|Turnamen Bela Diri Dano|Dano Dövüş Turnuvası|Turniej walki Dano|Torneo di lotta del Dano|Турнір рукопашного бою на Тано|การแข่งขันต่อสู้เทศกาลทาโน|بطولة القتال في مهرجان دانو|Dano Festival Fighting Tournament|Dano Festival Fighting Tournament|Dano Festival Fighting Tournament|Dano Festival Fighting Tournament|Dano Festival Fighting Tournament|Dano Festival Fighting Tournament|Dano Festival Fighting Tournament|Dano Festival Fighting Tournament`,   // 12/11 오너: 「단오 격투 대회」(옛 ct_n_ssi)
 ct_n_gakjeo:`천하제일 각저 대회|Grand Gakjeo Wrestling Championship|天下第一角抵大会|天下第一角抵大赛|天下第一角抵大賽|Gran Campeonato de Gakjeo (lucha con cinturón)|Grande Campeonato de Gakjeo (luta com cinto)|Große Gakjeo-Ringkampf-Meisterschaft|Grand championnat de gakjeo (lutte à la ceinture)|Великий чемпионат по какчо (борьба с поясом)|Đại hội Gakjeo (đấu vật nắm đai) thiên hạ đệ nhất|Kejuaraan Agung Gakjeo (gulat sabuk)|Büyük Gakjeo Güreş Şampiyonası|Wielkie Mistrzostwa Gakjeo (zapasy w pasach)|Grande campionato di gakjeo (lotta con la cintura)|Великий чемпіонат з какчо (боротьба з поясом)|ศึกมวยปล้ำคักจอยิ่งใหญ่ที่สุดใต้หล้า|بطولة جاكجو الكبرى للمصارعة بالحزام|महान गाकजियो कुश्ती चैंपियनशिप|Kejohanan Agung Gakjeo (gusti bertali pinggang)|Groot Gakjeo-worstelkampioenschap|Stora Gakjeo-brottningsmästerskapet|Velké mistrovství v zápase Gakjeo|Nagy Gakjeo birkózóbajnokság|Dakilang Kampeonato ng Gakjeo Wrestling|Marele Campionat de Gakjeo (lupte cu centură)`,
 ct_lab_gakjeo:`각저 — 3판 2승|Gakjeo wrestling — best of three|角抵 — 三本勝負（2本先取）|角抵——三局两胜|角抵——三局兩勝|Gakjeo — al mejor de tres|Gakjeo — melhor de três|Gakjeo — Best of Three|Gakjeo — au meilleur des trois|Какчо — до двух побед из трёх|Gakjeo — thắng 2 trong 3 ván|Gakjeo — menang 2 dari 3 ronde|Gakjeo — üç maçta iki galibiyet|Gakjeo — do dwóch wygranych z trzech|Gakjeo — al meglio dei tre|Какчо — до двох перемог із трьох|คักจอ — ชนะ 2 ใน 3 ยก|جاكجو — الأفضل من ثلاث جولات|गाकजियो — तीन में से दो जीत|Gakjeo — menang dua daripada tiga|Gakjeo — best van drie|Gakjeo — bäst av tre|Gakjeo — na dvě vítězství ze tří|Gakjeo — háromból kettő|Gakjeo — dalawa sa tatlong panalo|Gakjeo — cel mai bun din trei`,
 ct_n_pabal:`천하제일 파발 대회|Grand Pabal Relay-Ride Championship|天下第一パバル大会|天下第一摆拨大赛|天下第一擺撥大賽|Gran Campeonato de Pabal (relevo a caballo)|Grande Campeonato de Pabal (revezamento a cavalo)|Große Pabal-Staffelritt-Meisterschaft|Grand championnat de pabal (relais à cheval)|Великий чемпионат пабаль (конная эстафета)|Đại hội Pabal (đua ngựa trạm) thiên hạ đệ nhất|Kejuaraan Agung Pabal (pacuan kuda estafet)|Büyük Pabal Atlı Ulak Şampiyonası|Wielkie Mistrzostwa Pabal (sztafeta konna)|Grande campionato di pabal (staffetta a cavallo)|Великий чемпіонат пабаль (кінна естафета)|ศึกม้าเร็วปาบัลยิ่งใหญ่ที่สุดใต้หล้า|بطولة بابال الكبرى لسباق الفرسان|महान पबल घुड़सवार रिले चैंपियनशिप|Kejohanan Agung Pabal (lumba kuda berganti)|Groot Pabal-estafetterijkampioenschap|Stora Pabal-stafettridningsmästerskapet|Velké mistrovství v jízdě Pabal (štafeta na koních)|Nagy Pabal lovasváltó-bajnokság|Dakilang Kampeonato ng Pabal Relay sa Kabayo|Marele Campionat Pabal (ștafetă călare)`,
 ct_lab_pabal:`파발 — 역참마다 말 갈아타기|Pabal — change horses at every station|パバル — 宿場ごとに馬を乗り換える|摆拨——每个驿站换马|擺撥——每個驛站換馬|Pabal — cambia de caballo en cada estación|Pabal — troque de cavalo em cada posto|Pabal — Pferdewechsel an jeder Station|Pabal — changez de cheval à chaque relais|Пабаль — смена коней на каждой станции|Pabal — đổi ngựa ở mỗi trạm|Pabal — ganti kuda di setiap pos|Pabal — her istasyonda at değiştir|Pabal — zmiana koni na każdej stacji|Pabal — cambia cavallo a ogni stazione|Пабаль — зміна коней на кожній станції|ปาบัล — เปลี่ยนม้าทุกสถานี|بابال — بدّل الخيل في كل محطة|पबल — हर पड़ाव पर घोड़ा बदलें|Pabal — tukar kuda di setiap stesen|Pabal — wissel van paard bij elk station|Pabal — byt häst vid varje station|Pabal — výměna koní na každé stanici|Pabal — lovat cserélünk minden állomáson|Pabal — magpalit ng kabayo sa bawat istasyon|Pabal — schimbă calul la fiecare stație`,
 ct_n_masangjae:`천하제일 마상재 대회|Grand Masangjae Horseback Acrobatics Championship|天下第一馬上才大会|天下第一马上才大赛|天下第一馬上才大賽|Gran Campeonato de Masangjae (acrobacia a caballo)|Grande Campeonato de Masangjae (acrobacia a cavalo)|Große Masangjae-Reitakrobatik-Meisterschaft|Grand championnat de masangjae (acrobaties équestres)|Великий чемпионат масандже (конная акробатика)|Đại hội Masangjae (xiếc trên ngựa) thiên hạ đệ nhất|Kejuaraan Agung Masangjae (akrobat berkuda)|Büyük Masangjae At Cambazlığı Şampiyonası|Wielkie Mistrzostwa Masangjae (akrobacje konne)|Grande campionato di masangjae (acrobazie a cavallo)|Великий чемпіонат масандже (кінна акробатика)|ศึกกายกรรมบนหลังม้ามาซังเจยิ่งใหญ่ที่สุดใต้หล้า|بطولة ماسانجي الكبرى لألعاب الفروسية البهلوانية|महान मासांगजे घुड़सवारी करतब चैंपियनशिप|Kejohanan Agung Masangjae (akrobatik berkuda)|Groot Masangjae-paardenacrobatiekkampioenschap|Stora Masangjae-hästakrobatikmästerskapet|Velké mistrovství Masangjae (akrobacie na koni)|Nagy Masangjae lovasakrobatikai bajnokság|Dakilang Kampeonato ng Masangjae Horseback Acrobatics|Marele Campionat Masangjae (acrobații ecvestre)`,
 ct_lab_masangjae:`마상재 — 달리는 말 위 재주|Masangjae — tricks on a galloping horse|馬上才 — 疾走する馬上の芸|马上才——飞驰马背上的技艺|馬上才——飛馳馬背上的技藝|Masangjae — acrobacias sobre un caballo al galope|Masangjae — acrobacias sobre um cavalo a galope|Masangjae — Kunststücke auf galoppierendem Pferd|Masangjae — acrobaties sur un cheval au galop|Масандже — трюки на скачущей лошади|Masangjae — nhào lộn trên lưng ngựa phi|Masangjae — atraksi di atas kuda berpacu|Masangjae — dörtnala giden atta hüner|Masangjae — sztuczki na galopującym koniu|Masangjae — acrobazie su un cavallo al galoppo|Масандже — трюки на баскому коні|มาซังเจ — กายกรรมบนหลังม้าควบ|ماسانجي — حيل على ظهر حصان يعدو|मासांगजे — दौड़ते घोड़े पर करतब|Masangjae — aksi di atas kuda berlari|Masangjae — trucs op een galopperend paard|Masangjae — konster på galopperande häst|Masangjae — kousky na cválajícím koni|Masangjae — mutatványok vágtató lovon|Masangjae — mga trick sa tumatakbong kabayo|Masangjae — acrobații pe un cal în galop`,
 ct_n_gyeok:`천하제일 격구대회|Grand Gyeokgu Polo Championship|天下第一撃毬大会|天下第一击鞠大赛|天下第一擊鞠大賽|Gran Campeonato de Polo Gyeokgu|Grande Campeonato de Polo Gyeokgu|Großes Gyeokgu-Polo-Championat|Grand championnat de polo gyeokgu|Великий чемпионат по поло кёкку|Đại hội gyeokgu thiên hạ đệ nhất|Kejuaraan Polo Gyeokgu Terbesar|Büyük Gyeokgu Polo Şampiyonası|Wielkie Mistrzostwa Polo Gyeokgu|Grande campionato di polo gyeokgu|Великий чемпіонат із поло гьоккгу|การแข่งขันโปโลคยอกกูยิ่งใหญ่ที่สุด|بطولة بولو غيوكغو الكبرى`,
 ct_n_nongum:`천하제일 논검대회|Grand Debate Championship|天下第一論争大会|天下第一论辩大赛|天下第一論辯大賽|Gran Campeonato de Debate|Grande Campeonato de Debate|Großes Debattier-Championat|Grand championnat de débat|Великий чемпионат дебатов|Đại hội biện luận thiên hạ đệ nhất|Kejuaraan Debat Terbesar|Büyük Münazara Şampiyonası|Wielkie Mistrzostwa w Debatach|Grande campionato di dibattito|Великий чемпіонат дебатів|การแข่งขันโต้วาทียิ่งใหญ่ที่สุด|بطولة المناظرة الكبرى`,
 ct_n_arch:`천하제일 활쏘기대회|Grand Archery Championship|天下第一弓術大会|天下第一射箭大赛|天下第一射箭大賽|Gran Campeonato de Tiro con Arco|Grande Campeonato de Arco e Flecha|Großes Bogenschieß-Championat|Grand championnat de tir à l'arc|Великий чемпионат по стрельбе из лука|Đại hội bắn cung thiên hạ đệ nhất|Kejuaraan Panahan Terbesar|Büyük Okçuluk Şampiyonası|Wielkie Mistrzostwa Łucznicze|Grande campionato di tiro con l'arco|Великий чемпіонат зі стрільби з лука|การแข่งขันยิงธนูยิ่งใหญ่ที่สุด|بطولة الرماية الكبرى`,
 ct_n_baduk:`천하제일 바둑대회|Grand Baduk (Go) Championship|天下第一囲碁大会|天下第一围棋大赛|天下第一圍棋大賽|Gran Campeonato de Baduk (Go)|Grande Campeonato de Baduk (Go)|Großes Baduk-(Go-)Championat|Grand championnat de baduk (go)|Великий чемпионат по бадук (го)|Đại hội cờ vây thiên hạ đệ nhất|Kejuaraan Baduk (Go) Terbesar|Büyük Baduk (Go) Şampiyonası|Wielkie Mistrzostwa Baduk (Go)|Grande campionato di baduk (go)|Великий чемпіонат із бадук (го)|การแข่งขันหมากล้อมยิ่งใหญ่ที่สุด|بطولة الباتوك (غو) الكبرى`,
 ct_n_janggi:`천하제일 장기대회|Grand Janggi Championship|天下第一将棋大会|天下第一将棋大赛|天下第一將棋大賽|Gran Campeonato de Janggi|Grande Campeonato de Janggi|Großes Janggi-Championat|Grand championnat de janggi|Великий чемпионат по чанги|Đại hội cờ tướng janggi thiên hạ đệ nhất|Kejuaraan Janggi Terbesar|Büyük Janggi Şampiyonası|Wielkie Mistrzostwa Janggi|Grande campionato di janggi|Великий чемпіонат із чанги|การแข่งขันจังกียิ่งใหญ่ที่สุด|بطولة الجانغي الكبرى`,
 ct_n_jochong:`천하제일 조총 사격대회|Grand Matchlock Marksmanship Championship|天下第一鳥銃射撃大会|天下第一鸟铳射击大赛|天下第一鳥銃射擊大賽|Gran Campeonato de Tiro con Mosquete|Grande Campeonato de Tiro com Mosquete|Großes Musketen-Schießturnier|Grand championnat de tir au mousquet|Великий чемпионат по стрельбе из мушкета|Đại hội bắn súng hỏa mai thiên hạ đệ nhất|Kejuaraan Menembak Senapan Sumbu Terbesar|Büyük Fitilli Tüfek Atış Şampiyonası|Wielkie Mistrzostwa w Strzelaniu z Muszkietu|Grande campionato di tiro con il moschetto|Великий чемпіонат зі стрільби з мушкета|การแข่งขันยิงปืนคาบศิลายิ่งใหญ่ที่สุด|بطولة الرماية بالبندقية الفتيلية الكبرى`,
 ct_rd_f:`결승|Final|決勝|决赛|決賽|Final|Final|Finale|Finale|Финал|Chung kết|Final|Final|Finał|Finale|Фінал|รอบชิง|النهائي`,
 ct_rd_s:`준결승 (4강)|Semifinal|準決勝|半决赛|準決賽|Semifinal|Semifinal|Halbfinale|Demi-finale|Полуфинал|Bán kết|Semifinal|Yarı final|Półfinał|Semifinale|Півфінал|รอบรองชนะเลิศ|نصف النهائي`,
 ct_rd_q:`8강|Quarterfinal|準々決勝|四分之一决赛|八強賽|Cuartos de final|Quartas de final|Viertelfinale|Quart de finale|Четвертьфинал|Tứ kết|Perempat final|Çeyrek final|Ćwierćfinał|Quarti di finale|Чвертьфінал|รอบก่อนรองชนะเลิศ|ربع النهائي`,
 ct_rd_n:`{n}회전|Round {n}|{n}回戦|第{n}轮|第{n}輪|Ronda {n}|Rodada {n}|Runde {n}|Tour {n}|Раунд {n}|Vòng {n}|Babak {n}|{n}. tur|Runda {n}|Turno {n}|Раунд {n}|รอบที่ {n}|الجولة {n}`,
 ct_g1:`지방 선수|Local contender|地方の選手|地方选手|地方選手|Aspirante local|Competidor local|Lokaler Teilnehmer|Concurrent local|Местный участник|Tuyển thủ địa phương|Peserta lokal|Yerel yarışmacı|Zawodnik lokalny|Concorrente locale|Місцевий учасник|ผู้เข้าแข่งขันท้องถิ่น|متسابق محلي`,
 ct_g2:`도 대표|Provincial champion|道の代表|道代表|道代表|Campeón provincial|Campeão provincial|Provinzmeister|Champion provincial|Чемпион провинции|Đại diện đạo|Juara provinsi|İl şampiyonu|Mistrz prowincji|Campione provinciale|Чемпіон провінції|ตัวแทนจังหวัด|بطل الإقليم`,
 ct_g3:`전국 강자|National powerhouse|全国の強豪|全国强者|全國強者|Potencia nacional|Potência nacional|Landesweite Größe|Pointure nationale|Сильнейший страны|Cao thủ toàn quốc|Jagoan nasional|Ulusal güç|Potęga krajowa|Potenza nazionale|Сильнійший країни|ยอดฝีมือระดับชาติ|قوة وطنية`,
 ct_g4:`천하제일 후보|Contender for the title|天下第一の候補|天下第一候选|天下第一候選|Aspirante al título|Candidato ao título|Titelanwärter|Prétendant au titre|Претендент на титул|Ứng viên thiên hạ đệ nhất|Calon juara tertinggi|Zirve adayı|Pretendent do tytułu|Pretendente al titolo|Претендент на титул|ตัวเต็งแชมป์|مرشح اللقب`,
 ct_gather:`팔도에서 {n}명이 모여들었다. 대진표가 짜였다!|{n} contestants from all eight provinces have gathered. The bracket is set!|八道から{n}人が集まった。対戦表が組まれた！|八道的{n}名参赛者齐聚，对阵表已排定！|八道的{n}名參賽者齊聚，對陣表已排定！|¡{n} participantes de las ocho provincias se han reunido! El cuadro está listo.|{n} participantes das oito províncias se reuniram. A chave está definida!|{n} Teilnehmer aus allen acht Provinzen sind versammelt. Das Turnierschema steht!|{n} participants des huit provinces se sont réunis. Le tableau est établi !|Собрались {n} участников из всех восьми провинций. Сетка составлена!|{n} người từ tám đạo đã tề tựu. Bảng đấu đã xong!|{n} peserta dari delapan provinsi telah berkumpul. Bagan sudah disusun!|Sekiz eyaletten {n} yarışmacı toplandı. Eşleşmeler belli oldu!|{n} zawodników z ośmiu prowincji zebrało się. Drabinka gotowa!|{n} partecipanti delle otto province si sono radunati. Il tabellone è pronto!|Зібралося {n} учасників з усіх восьми провінцій. Сітку складено!|ผู้เข้าแข่งขัน {n} คนจากแปดจังหวัดมารวมตัวกัน จับสายการแข่งขันเสร็จแล้ว!|احتشد {n} متسابقًا من الأقاليم الثمانية. وُضع جدول المباريات!`,
 ct_match:`{r} — 상대: {g}|{r} — opponent: {g}|{r} — 相手：{g}|{r}——对手：{g}|{r}——對手：{g}|{r} — rival: {g}|{r} — adversário: {g}|{r} — Gegner: {g}|{r} — adversaire : {g}|{r} — соперник: {g}|{r} — đối thủ: {g}|{r} — lawan: {g}|{r} — rakip: {g}|{r} — rywal: {g}|{r} — avversario: {g}|{r} — суперник: {g}|{r} — คู่แข่ง: {g}|{r} — الخصم: {g}`,
 ct_won:`승리|Won|勝ち|胜|勝|Ganó|Venceu|Sieg|Victoire|Победа|Thắng|Menang|Galibiyet|Wygrana|Vittoria|Перемога|ชนะ|فوز`,
 ct_lost:`패배|Lost|負け|负|負|Perdió|Perdeu|Niederlage|Défaite|Поражение|Thua|Kalah|Mağlubiyet|Porażka|Sconfitta|Поразка|แพ้|خسارة`,
 ct_play_q:`직접 출전하겠는가?|Will you compete yourself?|自ら出場するか？|要亲自出战吗？|要親自出戰嗎？|¿Competirás tú mismo?|Você mesmo vai competir?|Wollt Ihr selbst antreten?|Participerez-vous vous-même ?|Выйдете на турнир сами?|Bạn sẽ tự thi đấu chứ?|Apakah Anda sendiri akan bertanding?|Kendiniz yarışacak mısınız?|Czy sam wystartujesz?|Gareggerai di persona?|Чи візьмете участь самі?|ท่านจะลงแข่งเองไหม?|هل ستشارك بنفسك؟`,
 ct_play_yes:`직접 출전한다|Compete myself|自ら出場する|亲自出战|親自出戰|Competir yo mismo|Competir eu mesmo|Selbst antreten|Participer moi-même|Участвовать самому|Tự thi đấu|Bertanding sendiri|Kendim yarışırım|Wystartować osobiście|Gareggiare di persona|Взяти участь самому|ลงแข่งเอง|المشاركة بنفسي`,
 ct_play_no:`심판만 본다|Only judge|審判だけ務める|只当裁判|只當裁判|Solo arbitrar|Apenas arbitrar|Nur Schiedsrichter sein|Seulement arbitrer|Только судить|Chỉ làm trọng tài|Hanya menjadi juri|Yalnızca hakemlik|Tylko sędziować|Solo arbitrare|Тільки судити|เป็นกรรมการเท่านั้น|الاكتفاء بالتحكيم`,
 ct_npc_champ:`우승은 팔도의 강자가 차지했다. 시상금 {m}냥은 개최자가 낸다.|A powerhouse from the provinces took the title. You pay the {m} nyang in prizes as host.|優勝は八道の強者が手にした。賞金{m}両は主催者が負担する。|冠军被八道强者夺得，奖金{m}两由主办方支付。|冠軍被八道強者奪得，獎金{m}兩由主辦方支付。|Un gran competidor de las provincias ganó. Pagas {m} nyang en premios como anfitrión.|Um forte das províncias ganhou. Você paga {m} nyang em prêmios como anfitrião.|Ein Starker aus den Provinzen siegte. Als Gastgeber zahlt Ihr {m} Nyang Preisgeld.|Un fort des provinces l'emporte. En tant qu'hôte, vous versez {m} nyang de prix.|Победил сильнейший из провинций. Как хозяин вы платите призы: {m} нян.|Một cao thủ các đạo đoạt giải. Chủ nhà chi {m} 兩 tiền thưởng.|Jagoan dari provinsi menang. Sebagai tuan rumah, Anda membayar hadiah {m} nyang.|İllerden bir güçlü kazandı. Ev sahibi olarak {m} nyang ödül ödersiniz.|Zwyciężył siłacz z prowincji. Jako gospodarz płacisz {m} nyang nagród.|Un forte delle province ha vinto. Come ospite paghi {m} nyang di premi.|Переміг сильнійший із провінцій. Як господар ви сплачуєте призи: {m} нян.|ยอดฝีมือจากแปดจังหวัดคว้าแชมป์ ท่านในฐานะเจ้าภาพจ่ายเงินรางวัล {m} นยาง|فاز بطل من الأقاليم. تدفع بصفتك المضيف جوائز بقيمة {m} نيانغ.`,
 ct_need_lord:`대회 개최는 영지를 가진 영주나 왕만 할 수 있다. 참가는 누구나 할 수 있다.|Only a lord with land or the king can host a tournament. Anyone may enter.|大会の開催は領地を持つ領主か王だけができる。参加は誰でもできる。|只有拥有领地的领主或国王才能举办大会，参加则人人皆可。|只有擁有領地的領主或國王才能舉辦大會，參加則人人皆可。|Solo un señor con tierras o el rey puede organizar torneos. Cualquiera puede participar.|Só um senhor com terras ou o rei pode sediar torneios. Qualquer um pode participar.|Nur ein Lehnsherr oder der König kann Turniere ausrichten. Teilnehmen darf jeder.|Seul un seigneur possédant des terres ou le roi peut organiser un tournoi. Tous peuvent participer.|Устраивать турниры могут только землевладелец или король. Участвовать может любой.|Chỉ lãnh chúa có đất hoặc nhà vua mới được tổ chức đại hội. Ai cũng có thể tham gia.|Hanya penguasa berwilayah atau raja yang dapat menyelenggarakan turnamen. Siapa pun boleh ikut.|Turnuvayı yalnızca toprak sahibi bir lord ya da kral düzenleyebilir. Herkes katılabilir.|Turniej może zorganizować tylko pan posiadający ziemie lub król. Uczestniczyć może każdy.|Solo un signore con terre o il re può organizzare tornei. Chiunque può partecipare.|Турнір може влаштувати лише землевласник або король. Брати участь може будь-хто.|เฉพาะเจ้าที่ดินหรือพระราชาเท่านั้นที่จัดการแข่งขันได้ ใครก็เข้าร่วมได้|لا يستطيع تنظيم البطولة إلا سيد يملك أرضًا أو الملك. والمشاركة متاحة للجميع.`,
 ct_fever:`대회 열기 — 남은 {m}개월|Tournament fever — {m} months left|大会の熱気 — 残り{m}か月|大会热度——还剩{m}个月|大會熱度——還剩{m}個月|Fiebre del torneo — quedan {m} meses|Clima de torneio — faltam {m} meses|Turnierfieber — noch {m} Monate|Effervescence du tournoi — {m} mois restants|Турнирный ажиотаж — осталось {m} мес.|Không khí đại hội — còn {m} tháng|Demam turnamen — sisa {m} bulan|Turnuva coşkusu — {m} ay kaldı|Gorączka turnieju — zostało {m} mies.|Fermento del torneo — restano {m} mesi|Турнірний ажіотаж — залишилось {m} міс.|บรรยากาศการแข่งขัน — เหลือ {m} เดือน|حماس البطولة — متبقٍ {m} أشهر`,
 ct_fever_news:`{n}을(를) 연 {c}에 구경꾼이 몰려 장터가 북적인다. 인구가 늘고 민심이 오른다.|Crowds flood {c} for the {n}: the market buzzes, population grows and morale rises.|{n}を開いた{c}に見物客が押し寄せ、市場がにぎわう。人口が増え、民心が上がる。|{c}因举办{n}而游人如织，集市热闹，人口增长，民心上升。|{c}因舉辦{n}而遊人如織，集市熱鬧，人口增長，民心上升。|Multitudes acuden a {c} por el {n}: el mercado bulle, crece la población y sube la moral.|Multidões lotam {c} pelo {n}: o mercado fervilha, a população cresce e a moral sobe.|Zuschauer strömen nach {c} zum {n}: der Markt brummt, die Bevölkerung wächst, die Moral steigt.|La foule afflue à {c} pour le {n} : le marché bruisse, la population croît et le moral monte.|Толпы стекаются в {c} на {n}: рынок кипит, население растёт, настроения поднимаются.|Khách xem đổ về {c} nhờ {n}: chợ nhộn nhịp, dân số tăng, dân tâm lên.|Penonton memadati {c} untuk {n}: pasar ramai, penduduk bertambah, moral naik.|{n} nedeniyle {c} seyirciyle doldu: pazar canlandı, nüfus arttı, moral yükseldi.|Tłumy zalewają {c} z okazji {n}: targ tętni życiem, ludność rośnie, morale wzrasta.|La folla affolla {c} per {n}: il mercato brulica, la popolazione cresce e il morale sale.|Натовпи заповнюють {c} на {n}: ринок вирує, населення зростає, настрої зростають.|ผู้ชมหลั่งไหลสู่ {c} เพราะ {n} ตลาดคึกคัก ประชากรเพิ่ม ขวัญกำลังใจสูงขึ้น|يتدفق الزوار إلى {c} بسبب {n}: يزدهر السوق ويزداد السكان وترتفع المعنويات.`,
 ct_fever_income:`대회 열기 장터 수입 {m}냥|Tournament market income: {m} nyang|大会の熱気による市場収入 {m}両|大会热度带来的集市收入{m}两|大會熱度帶來的集市收入{m}兩|Ingresos del mercado por el torneo: {m} nyang|Renda do mercado pelo torneio: {m} nyang|Markteinnahmen durch das Turnier: {m} Nyang|Revenus du marché grâce au tournoi : {m} nyang|Доход рынка от турнира: {m} нян|Thu nhập chợ nhờ đại hội: {m} 兩|Pendapatan pasar dari turnamen: {m} nyang|Turnuva pazar geliri: {m} nyang|Dochód targu z turnieju: {m} nyang|Entrate del mercato dal torneo: {m} nyang|Дохід ринку від турніру: {m} нян|รายได้ตลาดจากการแข่งขัน {m} นยาง|إيرادات السوق من البطولة: {m} نيانغ`,
 ct_fx_martial:`징병 효율·훈련도↑, 무관 인재 등장↑|Better recruiting & training; more martial talents appear|徴兵効率・訓練度が上がり、武官の人材が現れやすい|征兵效率·训练度提高，武官人才更易出现|徵兵效率·訓練度提高，武官人才更易出現|Mejor reclutamiento y entrenamiento; surgen más talentos marciales|Melhor recrutamento e treino; mais talentos marciais surgem|Bessere Rekrutierung & Ausbildung; mehr Kriegertalente|Meilleur recrutement et entraînement ; plus de talents martiaux|Лучше набор и подготовка; больше военных талантов|Tuyển quân và huấn luyện tốt hơn; nhiều nhân tài võ quan|Rekrutmen & latihan lebih baik; lebih banyak bakat militer|Daha iyi asker toplama ve eğitim; daha çok askerî yetenek|Lepszy werbunek i szkolenie; więcej talentów wojskowych|Reclutamento e addestramento migliori; più talenti marziali|Краще набір і підготовка; більше військових талантів|เกณฑ์ทหารและฝึกดีขึ้น มีผู้มีฝีมือสายทหารมากขึ้น|تجنيد وتدريب أفضل وظهور مواهب عسكرية أكثر`,
 ct_fx_folk:`민심·노동 효율↑|Higher morale & labor efficiency|民心・労働効率が上がる|民心·劳动效率提高|民心·勞動效率提高|Más moral y eficiencia laboral|Mais moral e eficiência de trabalho|Höhere Moral & Arbeitseffizienz|Moral et efficacité du travail accrus|Выше настроения и эффективность труда|Dân tâm và năng suất lao động tăng|Moral & efisiensi kerja naik|Moral ve iş verimi artar|Wyższe morale i wydajność pracy|Più morale ed efficienza lavorativa|Вищі настрої та ефективність праці|ขวัญกำลังใจและประสิทธิภาพแรงงานเพิ่มขึ้น|معنويات وكفاءة عمل أعلى`,
 ct_fx_mind:`연구 속도↑, 문관 인재 등장↑|Faster research; more scholarly talents appear|研究速度が上がり、文官の人材が現れやすい|研究速度提高，文官人才更易出现|研究速度提高，文官人才更易出現|Investigación más rápida; surgen más talentos letrados|Pesquisa mais rápida; mais talentos eruditos surgem|Schnellere Forschung; mehr gelehrte Talente|Recherche plus rapide ; plus de talents lettrés|Быстрее исследования; больше учёных талантов|Nghiên cứu nhanh hơn; nhiều nhân tài văn quan|Penelitian lebih cepat; lebih banyak bakat cendekia|Daha hızlı araştırma; daha çok bilgin yetenek|Szybsze badania; więcej talentów uczonych|Ricerca più veloce; più talenti letterati|Швидші дослідження; більше вчених талантів|วิจัยเร็วขึ้น มีผู้มีฝีมือสายบัณฑิตมากขึ้น|بحث أسرع وظهور مواهب علمية أكثر`,
 ct_sched_open:`이번 달 「{n}」이(가) 열린다! 참가하거나, 영주·왕이라면 직접 개최할 수 있다.|This month the "{n}" is held! Enter it, or host it yourself if you are a lord or the king.|今月「{n}」が開かれる！参加するか、領主・王なら自ら開催できる。|本月举办「{n}」！可以参加，若是领主或国王还能亲自举办。|本月舉辦「{n}」！可以參加，若是領主或國王還能親自舉辦。|¡Este mes se celebra el «{n}»! Participa o, si eres señor o rey, organízalo tú.|Este mês acontece o «{n}»! Participe ou, se for senhor ou rei, sedie você mesmo.|Diesen Monat findet das „{n}“ statt! Nehmt teil oder richtet es als Lehnsherr oder König selbst aus.|Ce mois-ci a lieu le « {n} » ! Participez ou, si vous êtes seigneur ou roi, organisez-le.|В этом месяце проходит «{n}»! Участвуйте или, будучи землевладельцем или королём, проведите сами.|Tháng này tổ chức "{n}"! Hãy tham gia, hoặc tự tổ chức nếu là lãnh chúa hay vua.|Bulan ini digelar "{n}"! Ikuti, atau selenggarakan sendiri bila Anda penguasa atau raja.|Bu ay "{n}" yapılıyor! Katılın ya da lord veya kralsanız kendiniz düzenleyin.|W tym miesiącu odbywa się „{n}”! Weź udział lub zorganizuj je sam jako pan albo król.|Questo mese si tiene il «{n}»! Partecipa o, se sei signore o re, organizzalo tu.|Цього місяця проходить «{n}»! Беріть участь або, якщо ви землевласник чи король, проведіть самі.|เดือนนี้มีการจัด "{n}"! เข้าร่วม หรือจัดเองหากเป็นเจ้าที่ดินหรือพระราชา|تُقام «{n}» هذا الشهر! شارك فيها أو نظّمها بنفسك إن كنت سيدًا أو ملكًا.`,
 ct_sched_next:`다음 대회 예정: {n} ({y}년 {m}월)|Next tournament: {n} ({m}/{y})|次の大会予定：{n}（{y}年{m}月）|下一场大会：{n}（{y}年{m}月）|下一場大會：{n}（{y}年{m}月）|Próximo torneo: {n} ({m}/{y})|Próximo torneio: {n} ({m}/{y})|Nächstes Turnier: {n} ({m}/{y})|Prochain tournoi : {n} ({m}/{y})|Следующий турнир: {n} ({m}.{y})|Đại hội tiếp theo: {n} (tháng {m}/{y})|Turnamen berikutnya: {n} ({m}/{y})|Sonraki turnuva: {n} ({m}/{y})|Następny turniej: {n} ({m}/{y})|Prossimo torneo: {n} ({m}/{y})|Наступний турнір: {n} ({m}.{y})|การแข่งขันครั้งต่อไป: {n} ({m}/{y})|البطولة القادمة: {n} ({m}/{y})`,
 ct_none_now:`이번 달에는 열리는 대회가 없다.|No tournament is held this month.|今月は開かれる大会がない。|本月没有大会。|本月沒有大會。|Este mes no hay torneo.|Este mês não há torneio.|Diesen Monat findet kein Turnier statt.|Aucun tournoi ce mois-ci.|В этом месяце турнира нет.|Tháng này không có đại hội.|Bulan ini tidak ada turnamen.|Bu ay turnuva yok.|W tym miesiącu nie ma turnieju.|Questo mese non c'è alcun torneo.|Цього місяця турніру немає.|เดือนนี้ไม่มีการแข่งขัน|لا توجد بطولة هذا الشهر.`,
 ct_taken:`이번 대회는 이미 치렀다.|This tournament has already been held.|今回の大会はすでに終わった。|本次大会已经结束。|本次大會已經結束。|Este torneo ya se celebró.|Este torneio já aconteceu.|Dieses Turnier hat bereits stattgefunden.|Ce tournoi a déjà eu lieu.|Этот турнир уже прошёл.|Đại hội này đã diễn ra rồi.|Turnamen ini sudah digelar.|Bu turnuva zaten yapıldı.|Ten turniej już się odbył.|Questo torneo si è già svolto.|Цей турнір уже відбувся.|การแข่งขันครั้งนี้จัดไปแล้ว|أُقيمت هذه البطولة بالفعل.`,
 ct_council_open:`이번 달 「{n}」이(가) 열린다. 참가하겠는가, 직접 개최하겠는가?|This month's "{n}" is on. Will you enter, or host it yourself?|今月は「{n}」が開かれる。参加するか、自ら開催するか？|本月举办「{n}」。要参加还是亲自举办？|本月舉辦「{n}」。要參加還是親自舉辦？|Este mes se celebra el «{n}». ¿Participas o lo organizas tú?|Este mês acontece o «{n}». Vai participar ou sediar você mesmo?|Diesen Monat findet das „{n}“ statt. Teilnehmen oder selbst ausrichten?|Ce mois-ci : « {n} ». Participez-vous ou l'organisez-vous vous-même ?|В этом месяце проходит «{n}». Участвовать или провести самому?|Tháng này có "{n}". Bạn tham gia hay tự tổ chức?|Bulan ini ada "{n}". Ikut atau menyelenggarakan sendiri?|Bu ay "{n}" var. Katılacak mısınız, yoksa kendiniz mi düzenleyeceksiniz?|W tym miesiącu odbywa się „{n}”. Wziąć udział czy zorganizować samemu?|Questo mese c'è il «{n}». Partecipi o lo organizzi tu?|Цього місяця проходить «{n}». Брати участь чи провести самому?|เดือนนี้มี "{n}" จะเข้าร่วมหรือจัดเอง?|تُقام «{n}» هذا الشهر. هل تشارك أم تنظّمها بنفسك؟`
};
function boot() {
  const E = (n, d) => { try { if (window.Achv1207) window.Achv1207.event(n, d); } catch (e) {} };   // 업적·기록(achv1207.js) — 없으면 아무 일 없음

  const M = MG(); if (!M || typeof TECH === 'undefined') return false;
  if (window.__CT1207_BOOT) return true; window.__CT1207_BOOT = true;
  M.addDict(D); M.addDict(D2); window.__CT1207_DICT = Object.assign({}, D, D2);
  const L = (k, o) => M.L(k, o);
  const P = () => G.p, mIdx = () => (G.y || 0) * 12 + (G.m || 0);
  const news = s => { try { if (Array.isArray(G.news)) G.news.push(s); } catch (e) {} };
  const stat = k => { try { return typeof eff === 'function' ? (Number(eff(k)) || 0) : 0; } catch (e) { return 0; } };
  function st() {
    if (!G.butterfly || typeof G.butterfly !== 'object') G.butterfly = {};
    const b = G.butterfly; if (!b.contest || typeof b.contest !== 'object') b.contest = {};
    const s = b.contest;
    for (const k of ['join', 'host', 'duty']) if (!s[k] || typeof s[k] !== 'object') s[k] = {};
    if (!Array.isArray(s.fever)) s.fever = [];
    if (typeof s.shield !== 'number') s.shield = 0;
    if (!s.fist1211) { s.fist1211 = 1; for (const k of ['join', 'host']) if (s[k].ssi != null) { if (s[k].fist == null) s[k].fist = s[k].ssi; delete s[k].ssi; } s.fever.forEach(f => { if (f && f.kind === 'ssi') f.kind = 'fist'; }); if (s.open && s.open.kind === 'ssi') s.open.kind = 'fist'; }   // 12/11 옛 저장 씨름(ssi) 기록 → 맨손 격투(fist) 한 번 이관
    return s;
  }
  const owned = () => { try { return Object.values(G.cities || {}).filter(c => c && c.owner === 'player'); } catch (e) { return []; } };
  const here = () => (G.cities && G.p ? G.cities[G.p.city] : null);
  const left = (map, key, cd) => Math.max(0, cd - (mIdx() - (typeof map[key] === 'number' ? map[key] : -999)));
  const cap100 = v => Math.max(0, Math.min(100, v));
  const auto = () => Math.min(1, Math.max(0, (stat('str') + stat('tac') + stat('spe')) / 300 + Math.random() * AUTO_RAND));
  const avg = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);

  /* ---- 일정: 전체로 CONTEST_GLOBAL_GAP_MONTHS 개월에 한 번, 종류가 돌아가며 열린다(주인공 개최든 남이 여는 대회든 합쳐서) ---- */
  const monthY = i => Math.floor((i - 1) / 12), monthM = i => i - 12 * Math.floor((i - 1) / 12);
  const has = id => { try { return P().techs.indexOf(id) >= 0; } catch (e) { return false; } };
  const KIND_MOD = { gakjeo: 'Gakjeo1211', pabal: 'Pabal1211', masangjae: 'Masangjae1211' };   // 12/11 새 3종은 그 파일이 불러져 있을 때만 열린다(언어판 중 아직 안 넣은 곳 보호)
  const kindsAvail = () => KINDS.filter(k => (!KIND_MOD[k] || !!window[KIND_MOD[k]]) && (!IS_DEMO || DEMO_KINDS.indexOf(k) >= 0) && (k !== 'jochong' || G.y >= JOCHONG_YEAR || (G.flags && G.flags.jochong) || has('mil_3_0')) && (k !== 'dance' || has('cul_7_3')));
  const kindAt = seq => { const a = kindsAvail(); return a.length ? a[((seq % a.length) + a.length) % a.length] : null; };
  function schedule() { const s = st(); if (typeof s.nextAt !== 'number') { s.nextAt = mIdx() + 1; s.seq = 0; } return s; }
  function nextInfo() { const s = schedule(), k = kindAt(s.seq); return k ? { kind: k, at: s.nextAt } : null; }
  function announceNext() { const n = nextInfo(); return n ? L('ct_sched_next', { n: L('ct_n_' + n.kind), y: monthY(n.at), m: monthM(n.at) }) : ''; }
  function openIfDue() {
    const s = schedule(), now = mIdx();
    if (s.open && s.open.at < now) s.open = null;                       // 지난 달 대회는 닫힌다
    const raceDue = !IS_DEMO && window.Race1208 && Race1208.available && Race1208.available() && monthM(now) === 10 && s.raceYear !== G.y;   // 탈것 경주대회: 해마다 10월 한 번(해금한 탈것이 있을 때). 그 달은 보통 대회를 한 달 미룬다
    if (raceDue) { s.raceYear = G.y; if (s.nextAt <= now) s.nextAt = now + 1; s.open = { kind: 'race', at: now, taken: false }; news('!' + L('ct_sched_open', { n: L('ct_n_race') })); }
    else if (now >= s.nextAt) {
      const k = kindAt(s.seq); s.seq += 1; s.nextAt = now + CONTEST_GLOBAL_GAP_MONTHS;
      if (k) { s.open = { kind: k, at: now, taken: false }; news('!' + L('ct_sched_open', { n: L('ct_n_' + k) })); }
    }
    const a = announceNext(); if (a) news(a);
  }
  const openNow = () => { const s = schedule(); return s.open && s.open.at === mIdx() ? s.open : null; };
  const canHost = () => !!(G.king || owned().length);
  const scaleOf = () => (G.king ? SCALE.king : SCALE.lord);
  function hostCity() {
    const cs = owned(); if (G.king && G.cities && G.cities.hanyang) return G.cities.hanyang;
    const h = here(); return h && h.owner === 'player' ? h : (cs[0] || null);
  }

  /* ---- 대진표 한 판 ---- */
  const grade = r => Math.min(3, r);
  const rdName = (r, R) => { const l = R - r; return l === 1 ? L('ct_rd_f') : l === 2 ? L('ct_rd_s') : l === 3 ? L('ct_rd_q') : L('ct_rd_n', { n: r + 1 }); };
  /* 12/11 격투 3차: 단오 격투 대진 상대의 몸 — 조선 남자 평균 키 161.3cm(몸공통값.md) ± 표준편차 약 5.5cm, 체격(BMI) 약 21 ± 2(급이 오를수록 조금 다부짐).
     대회 대진 상대는 이름 없는 사람이라 판마다 새로 뽑는다. 키 150~230cm·몸무게 35~185kg 안. 상대는 남(오너 확인: 여 주인공일 때 상대 성별) */
  const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  function fistOpp(r) {
    const h = Math.max(150, Math.min(230, Math.round((161.3 + 5.5 * gauss()) * 10) / 10));
    const bmi = Math.max(17, Math.min(30, 21 + 2 * gauss() + 0.4 * grade(r)));
    return { h, w: Math.max(35, Math.min(185, Math.round(bmi * (h / 100) * (h / 100)))), sex: 'm' };
  }
  async function playRound(kind, r, s) {      // 0~1 점수(이기면 THR 이상) | null = 건너뜀·화면 없음(자동 판정)
    const K = KIND[kind]; if (!s) return null;
    if (K.board) { const B = window.Board1207; if (!B || typeof B.playGame !== 'function') return null; const res = await B.playGame(s, K.board, grade(r), 0, null); if (res === null) return null; return res.result === 0 ? 1 : 0; }
    if (kind === 'nongum') {
      const gw = window.Gwageo1207, bank = gw && gw.loadBank ? await gw.loadBank('yu') : []; if (!bank.length) return null;
      const pool = bank.slice().sort(() => Math.random() - 0.5); let qi = 0;
      const row = rw => { const o = [1, 2, 3].sort(() => Math.random() - 0.5); return { q: rw[0], opts: o.map(x => rw[x]), right: o.indexOf(1), hint: '', struck: -1 }; };
      const rr = await M.battle(s, { me: { hp: 100, atk: 18 + stat('int') * 0.3, def: 0 }, foes: [{ name: L('ct_g' + (grade(r) + 1)), hp: 50 + 20 * r, atk: 22 + 6 * r }],
        moves: [{ label: L('atk_quote'), desc: L('atk_quote_d'), mult: 1.25, flat: 0 }, { label: L('atk_case'), desc: L('atk_case_d'), mult: 0.8, flat: 0 }, { label: L('atk_rebut'), desc: L('atk_rebut_d'), mult: 0.7, flat: 0, guard: true }],
        nextQ: () => (qi < pool.length ? row(pool[qi++]) : null), limitSec: 15, hint: false, turnLimit: 12 });
      return rr ? (rr.beaten >= 1 ? 1 : 0) : null;
    }
    if (kind === 'pungmul') {   // 사물놀이 대결: 그림이 다 있으면 Pungmul1208.round, 아니면 박자 타이밍 바(옛 방식)
      const RH = window.MGRhythm1208, PM = window.Pungmul1208;
      return (async () => { try { if (RH && PM && typeof PM.round === 'function' && await RH.ready('pungmul')) return await PM.round(s, r + 1); } catch (e) { console.error('[contest1207]', e); } return M.timingBar(s, { label: L('ct_lab_pungmul'), rounds: 3, speed: 1.0 + 0.06 * r, zoneW: 0.12 }); })();
    }
    if (kind === 'dance') { const KP = window.Kpop1207; if (KP && typeof KP.round === 'function') return KP.round(s, r); return M.timingBar(s, { label: L('ct_lab_dance'), rounds: 3, speed: 1.0 + 0.06 * r, zoneW: 0.12 }); }
    const ev = K.ev[r % K.ev.length];
    if (ev === 'fist') { const ob = fistOpp(r); return M.mash(s, { label: L('ct_lab_fist'), scene: 'fist', seconds: 5, target: 44 + 4 * r, grade: grade(r), oppName: L('ct_g' + (grade(r) + 1)), oppHeight: ob.h, oppWeight: ob.w, oppSex: ob.sex }); }   /* 12/11 격투 3차: 대진 상대 몸(키·몸무게)을 격투로 넘김(fist1211 oppHeight) */   /* 12/11 맨손 격투(mgscene1208 SCENES.fist → fist1211.js, 3판 2선승 → s.vsResult). 격투 모듈이 없으면 옛 연타 화면. 무력 보정은 minigame1207 입구(bonusOpt) */
    if (ev === 'gakjeo' || ev === 'pabal' || ev === 'masangjae') {   /* 12/11 대회 연결: 상대 등급(grade 0~3)이 올라가면 AI 단계(lvl 0/1/2)·상대 힘(각저)·방울 급(파발 1~3)이 오른다. 결과는 s.vsResult(vsTake 가 읽음) */
      const g = grade(r), nm = L('ct_g' + (g + 1));
      if (ev === 'gakjeo') { const ob = fistOpp(r); return M.mash(s, { label: L('ct_lab_gakjeo'), scene: 'gakjeo', seconds: 5, target: 44 + 4 * r, grade: g, oppName: nm, oppStr: GAKJEO_OPP_STR[g], oppHeight: ob.h, oppWeight: ob.w }); }
      if (ev === 'pabal') return M.mash(s, { label: L('ct_lab_pabal'), scene: 'pabal', seconds: 5, target: 44 + 4 * r, grade: g, oppName: nm, count: 2, bell: Math.min(3, g + 1) });
      return M.mash(s, { label: L('ct_lab_masangjae'), scene: 'masangjae', restoreSession: true, again: false, seconds: 5, target: 44 + 4 * r, grade: g, oppName: nm });
    }
    if (ev === 'jochong' && typeof M.canMusket === 'function' && !M.canMusket()) return null;
    return M.martialRun(s, ev, Object.assign({ oppSkill: Math.min(0.92, THR[grade(r)] + 0.18) }, ev === 'gichang' ? { rounds: 6 } : {}));   /* 12/08: 대회 기창은 6번(대회 판 시간) */   /* 12/08 §7: 번갈아 종목은 상대 실력 = 이 라운드 기준 */
  }
  /* 토너먼트: 참가자 2^rounds, 한 판씩 이기며 올라간다. 돌려주는 값: { place 0 우승·1 준우승·2 4강·3 탈락, lines, s } */
  async function runTournament(kind, sc, hosting) {
    if (kind === 'race') { const R = window.Race1208, r = R && R.contestRun ? await R.contestRun(!!hosting) : null; return { place: r ? Math.min(3, r.rank - 1) : 3, lines: [], s: null, race: r }; }
    const R = sc.rounds, N = Math.pow(2, R), s = M.session({ title: L('ct_n_' + kind) }), lines = []; let w = 0;
    if (s) { s.body.appendChild(document.createTextNode(L('ct_gather', { n: N }))); await M.wait(GATHER_MS * 1.5); }
    for (let r = 0; r < R; r++) {
      const g = grade(r), rn = rdName(r, R), opp = L('ct_g' + (g + 1));
      if (s) { s.clear(); s.body.appendChild(document.createTextNode(L('ct_match', { r: rn, g: opp }))); await M.wait(GATHER_MS); }
      if (M.vsReset) M.vsReset(s);
      let score = await playRound(kind, r, s); if (score === null) score = auto();
      const vsr = M.vsTake ? M.vsTake(s) : null;   /* 12/08 §7(사용자 확정): 상대와 번갈아 겨룬 판은 이긴 게 곧 승리 */
      const win = vsr ? !!vsr.win : score >= THR[g] + (Math.random() - 0.5) * 0.1;
      lines.push(rn + ' · ' + opp + ' — ' + L(win ? 'ct_won' : 'ct_lost'));
      if (!win) break; w += 1;
    }
    return { place: w === R ? 0 : w === R - 1 ? 1 : w === R - 2 ? 2 : 3, lines, s };
  }
  /* 결과 반영: 상금·명성·능력치. 개최자(hosting)면 상금 총액에서 내가 받은 몫을 뺀 나머지(= NPC 입상자 상금)를 개최 비용으로 낸다 */
  async function settle(kind, sc, hosting, out) {
    if (kind === 'race') { if (out.race) await window.Race1208.settle(out.race.co, out.race.veh, out.race.rank, hosting); else await say(L('ct_n_race')); return; }
    const p = P(), pl = out.place, prize = pl < 3 ? sc.prize[pl] : 0, fame = pl < 3 ? sc.fame[pl] : 0, lines = out.lines.slice();
    p.money = (p.money || 0) + prize; p.fame = (p.fame || 0) + fame;
    if (hosting) { const pool = sc.prize[0] + sc.prize[1] + 2 * sc.prize[2], pay = Math.max(0, pool - prize); p.money = Math.max(0, p.money - pay); }
    try { if (typeof grow === 'function' && GROW_TIMES[pl]) grow(KIND[kind].stat, GROW_TIMES[pl]); } catch (e) {}
    if (pl === 0) { const h = here(); if (h) h.mind = cap100((h.mind || 0) + WIN_MIND); }
    if (pl === 0) E('ct_win', { kind });
    lines.push(L('ct_prize', { m: prize, f: fame }));
    const head = L('ct_r' + (pl + 1));
    if (out.s) { await M.result(out.s, { head, lines, btn: L('ct_ok') }); out.s.close(); } else await say(head + ' · ' + lines[lines.length - 1]);
    news(L('ct_n_' + kind) + ': ' + head + ' · ' + L('ct_prize', { m: prize, f: fame }));
  }
  /* ---- 대회 참가(이번 달 열린 대회, 남이 여는 대회) ---- */
  async function joinContest() {
    const o = openNow(); if (!G.p) return;
    if (!o) { await say(L('ct_none_now') + ' ' + announceNext()); return; }
    if (o.taken) { await say(L('ct_taken')); return; }
    if (typeof useDay === 'function' && !(await useDay(STAMINA))) return;
    o.taken = true; E('ct_join');
    const out = await runTournament(o.kind, JOIN_SCALE);
    await settle(o.kind, JOIN_SCALE, false, out);
    if (typeof spend === 'function') await spend(1, STAMINA);   // 12/08 외부 검토 1-1(설계7): useDay 는 검사만 — 날·체력은 spend 가 쓴다
  }
  /* ---- 대회 개최(영주·왕만) ---- */
  async function hostContest() {
    const p = P(), c = st(), o = openNow(); if (!p) return;
    if (!o) { await say(L('ct_none_now') + ' ' + announceNext()); return; }
    if (o.taken) { await say(L('ct_taken')); return; }
    if (!canHost()) { await say(L('ct_need_lord')); return; }
    const kind = o.kind, sc = scaleOf(), city = hostCity();
    const cd = HOST_COOLDOWN - (mIdx() - (typeof c.host[kind] === 'number' ? c.host[kind] : -999));
    if (cd > 0) { await say(L('ct_t_cool', { n: L('ct_n_' + kind), m: cd })); return; }
    if ((p.money || 0) < sc.cost) { await say(L('ct_nomoney', { c: sc.cost })); return; }
    if (typeof useDay === 'function' && !(await useDay(STAMINA))) return;
    p.money -= sc.cost; c.host[kind] = mIdx(); o.taken = true; E('ct_host', { king: !!G.king });
    // 개최 효과: 개최 고을(왕이면 수도) 민심↑ + 명성·희망, 왕이 열면 내 모든 고을 소폭↑, 「대회 열기」 기간 시작
    if (city) city.mind = cap100((city.mind || 0) + sc.mind);
    if (G.king) for (const x of owned()) if (x !== city) x.mind = cap100((x.mind || 0) + KING_OTHERS_MIND);
    p.fame = (p.fame || 0) + sc.hostFame; try { if (typeof addHope === 'function') addHope(sc.hope, ''); } catch (e) {}
    if (city) c.fever.push({ city: city.id, name: city.name || city.id, kind, group: KIND[kind].group, left: sc.fever.months, scale: G.king ? 'king' : 'lord', inc: sc.fever.income, mind: sc.fever.mind, pop: sc.fever.pop, fame: sc.fever.famePerMonth });
    const nm = L('ct_n_' + kind), msg = L('ct_fever_news', { n: nm, c: city ? (city.name || city.id) : '' }); news(msg); await say(msg);
    const q = await ask(L('ct_play_q'), [L('ct_play_yes'), L('ct_play_no')]);
    if (q === 0) { const out = await runTournament(kind, sc, true); await settle(kind, sc, true, out); }
    else { const pool = sc.prize[0] + sc.prize[1] + 2 * sc.prize[2]; p.money = Math.max(0, p.money - pool); const m = L('ct_npc_champ', { m: pool }); news(m); await say(m); }
    if (typeof spend === 'function') await spend(1, STAMINA);   // 12/08 외부 검토 1-1(설계7): useDay 는 검사만 — 날·체력은 spend 가 쓴다
  }
  /* ---- 공무 미니게임 ---- */
  async function duty(key) {
    const p = P(), c = st(), h = here();
    if (left(c.duty, key, DUTY_COOLDOWN) > 0) { await say(L('ct_once')); return; }
    if (typeof useDay === 'function' && !(await useDay(STAMINA))) return;
    c.duty[key] = mIdx();
    const s = M.session({ title: L('ct_d_' + key) });
    let sc = null, items = null;
    if (s) {
      if (key === 'farm') sc = await M.timingBar(s, { label: L('ct_lab_farm'), rounds: 3, speed: 0.8, zoneW: 0.15 });
      else if (key === 'drill') sc = await M.mash(s, { label: L('ct_lab_drill'), seconds: 5, target: 50 });   // 12/08: 35→50
      else if (key === 'hunt') sc = await M.reaction(s, { label: L('ct_lab_hunt'), rounds: 3, windowMs: 480 });   // 12/08: 900→480
      else if (key === 'flood') sc = await M.timingBar(s, { label: L('ct_lab_flood'), rounds: 3, speed: 0.9, zoneW: 0.16 });   // 12/08: 0.13→0.16
      else if (key === 'study') {
        const gw = window.Gwageo1207; items = gw && gw.silPaper ? await gw.silPaper(3, 1) : [];
        if (items.length) { const n = await M.quiz(s, { items, limitSec: 15, hint: false }); if (n !== null) sc = n / items.length; }
      }
    }
    if (sc === null) sc = auto();
    const lerp = (a, b) => Math.round(a + (b - a) * sc);
    let msg = '';
    if (key === 'farm') { const v = lerp(FARM_MIN, FARM_MAX); if (h) h.agri = cap100((h.agri || 0) + v); msg = L('ct_farm_r', { v }); }
    else if (key === 'drill') { try { if (typeof grow === 'function') grow('str', DRILL_TIMES); } catch (e) {} msg = L('ct_drill_r'); }
    else if (key === 'hunt') { const v = lerp(HUNT_MIND_MIN, HUNT_MIND_MAX), m = lerp(HUNT_MONEY_MIN, HUNT_MONEY_MAX); if (h) h.mind = cap100((h.mind || 0) + v); p.money = (p.money || 0) + m; msg = L('ct_hunt_r', { v, m }); }
    else if (key === 'study') { try { if (typeof grow === 'function') grow('int', lerp(STUDY_INT_MIN, STUDY_INT_MAX)); } catch (e) {} msg = L('ct_study_r'); }
    else if (key === 'flood') { const v = lerp(FLOOD_MIN, FLOOD_MAX); if (h) { h.san = cap100((h.san || 0) + v); h.mind = cap100((h.mind || 0) + v); } c.shield = SHIELD_MONTHS; msg = L('ct_flood_r', { v }); }
    if (s) { await M.result(s, { head: L('ct_d_' + key), lines: [msg], btn: L('ct_ok') }); s.close(); } else await say(msg);
    news(msg);
    if (typeof spend === 'function') await spend(1, STAMINA);   // 12/08 외부 검토 1-1(설계7): useDay 는 검사만 — 날·체력은 spend 가 쓴다
  }
  /* ---- 메뉴 ---- */
  async function menu() {
    if (typeof ask !== 'function' || !G.p) return;
    const o = openNow(), canOpen = !!(o && !o.taken), n = o ? L('ct_n_' + o.kind) : '';
    const tops = [], keys = [];
    if (canOpen) { tops.push(L('ct_t_join', { n })); keys.push('join'); if (!IS_DEMO && canHost()) { tops.push(L('ct_t_host', { n, c: scaleOf().cost })); keys.push('host'); } }
    if (!IS_DEMO) { tops.push(L('ct_top_duty')); keys.push('duty'); }
    tops.push(L('ct_cancel')); keys.push('x');
    let head = canOpen ? L('ct_sched_open', { n }) : (o ? L('ct_taken') : L('ct_none_now')) + ' ' + announceNext();
    if (canOpen && !IS_DEMO && !canHost()) head += ' ' + L('ct_need_lord');
    const t = await ask(head, tops), tk = keys[t];
    if (tk === 'join') await joinContest();
    else if (tk === 'host') await hostContest();
    else if (tk === 'duty') {
      const c = st(), lab = DUTIES.map(k => { const cl = DUTY_COOLDOWN - (mIdx() - (typeof c.duty[k] === 'number' ? c.duty[k] : -999)); return cl > 0 ? L('ct_t_cool', { n: L('ct_d_' + k), m: cl }) : L('ct_d_' + k); }); lab.push(L('ct_cancel'));
      const k = await ask(L('ct_menu'), lab); if (typeof k === 'number' && k >= 0 && k < DUTIES.length) await duty(DUTIES[k]);
    }
  }
  /* ---- 대회 열기(개최 고을 효과) 모음 ---- */
  function bonus(cityId) {
    const b = { draft: 1, labor: 1, talentMartial: 1, talentMind: 1, trainAdd: 0, research: 0 }; if (!G || !G.butterfly || !G.butterfly.contest) return b;
    for (const f of st().fever) {
      if (f.group === 'martial') { if (f.city === cityId) { b.draft *= FEVER_GROUP.martial.draft; b.talentMartial *= FEVER_GROUP.martial.talent; b.trainAdd += FEVER_GROUP.martial.train; } }
      else if (f.group === 'folk') { if (f.city === cityId) b.labor *= FEVER_GROUP.folk.labor; }
      else if (f.group === 'mind') { b.research += FEVER_GROUP.mind.research; if (f.city === cityId) b.talentMind *= FEVER_GROUP.mind.talent; }
    }
    b.research = Math.min(RESEARCH_BONUS_CAP, b.research); return b;
  }
  const feverOf = cityId => (G && G.butterfly && G.butterfly.contest ? st().fever.filter(f => f.city === cityId) : []);
  /* ---- 달마다: 일정 · 대회 열기 효과 ---- */
  function monthlyCt() {
    if (!G || !G.p) return; const c = st(), p = G.p;
    openIfDue();
    for (const f of c.fever.slice()) {
      const city = G.cities && G.cities[f.city];
      p.money = (p.money || 0) + f.inc; news(L('ct_fever_income', { m: f.inc }));
      p.fame = (p.fame || 0) + f.fame;
      if (city) {
        city.mind = cap100((city.mind || 0) + f.mind);
        if (typeof city.pop === 'number') city.pop = Math.round(city.pop * (1 + f.pop));
        if (f.group === 'folk') { city.mind = cap100((city.mind || 0) + FEVER_GROUP.folk.mind); city.agri = cap100((city.agri || 0) + FEVER_GROUP.folk.agri); }
        if (f.group === 'martial' && typeof city.train === 'number') city.train = cap100(city.train + FEVER_GROUP.martial.train);
      }
      if (f.scale === 'king') for (const x of owned()) if (x !== city) x.mind = cap100((x.mind || 0) + KING_OTHERS_MIND);
      f.left -= 1; if (f.left <= 0) c.fever.splice(c.fever.indexOf(f), 1);
    }
    if (c.shield > 0) c.shield -= 1;
  }
  if (typeof monthly === 'function' && !monthly.__ct1207) {
    const _mo = monthly;
    const w = function () { const r = _mo.apply(this, arguments); const go = () => { try { monthlyCt(); } catch (e) { console.error(e); } };
      if (r && typeof r.then === 'function') return r.then(v => { go(); return v; }); go(); return r; };
    w.__ct1207 = true; window.monthly = monthly = w;
  }
  if (typeof bActions === 'function' && !bActions.__ct1207) {
    const _ba = bActions;
    const w = function (id) { const A = _ba.apply(this, arguments); try { if (id === 'gwana' && Array.isArray(A) && G && G.p) A.push({ l: L('ct_btn'), fn: menu }); } catch (e) {} return A; };
    w.__ct1207 = true; window.bActions = bActions = w;
  }
  /* 연구 속도: 바둑·장기·논검 대회 열기 동안 국가 연구력↑ */
  if (typeof nationalResearch === 'function' && !nationalResearch.__ct1207) {
    const _nr = nationalResearch;
    const w = function () { const v = _nr.apply(this, arguments); try { const k = bonus(null).research; return k > 0 ? Math.round(v * (1 + k)) : v; } catch (e) { return v; } };
    w.__ct1207 = true; window.nationalResearch = nationalResearch = w;
  }
  /* ---- 12/08 외부 검토 R-14(설계7): 안내만 있고 읽는 곳이 없던 효과를 실제로 쓰게 한다 ----
     ① 방재 공무 「석 달간 재해 피해가 줄어든다」: 그 동안 재해표(window.DISASTERS)의 인구 손실·수치 피해를 절반(SHIELD_CUT)으로
     ② 무예 대회 열기 「징병 ×1.2」: 그 고을 징병 창에서 뽑은 만큼 × (배율-1) 명이 더 모인다 (노동 ×1.1 은 life1207 생산 배율이 읽음)
     인재 등장·훈련 보너스(talent·trainAdd)는 아직 읽는 곳 없음 — 인재 생성·훈련 코드 쪽 차례 */
  const SHIELD_CUT = 0.5;
  M.addDict({
    ct_draft_on: `대회 열기로 장정 {n}명이 더 모였다.|The tournament fever brought {n} more recruits.|大会の熱気で若者が{n}人多く集まった。|大赛热潮又招来了{n}名壮丁。|大賽熱潮又招來了{n}名壯丁。|El fervor del torneo atrajo {n} reclutas más.|O fervor do torneio trouxe mais {n} recrutas.|Die Turnierbegeisterung brachte {n} weitere Rekruten.|L’engouement du tournoi a attiré {n} recrues de plus.|Азарт турнира привлёк ещё {n} новобранцев.|Không khí đại hội kéo thêm {n} tráng đinh.|Semangat turnamen mendatangkan {n} rekrut lagi.|Turnuva coşkusu {n} acemi daha getirdi.|Gorączka turnieju przyciągnęła {n} rekrutów więcej.|L’entusiasmo del torneo ha portato {n} reclute in più.|Турнірний запал привабив ще {n} новобранців.|กระแสงานแข่งขันดึงทหารใหม่มาเพิ่ม {n} คน|جلبت حماسة البطولة {n} مجندًا إضافيًا.`
  });
  function installShield() {   // nation.js 의 재해표(window.DISASTERS)에서 방재 기간엔 인구 손실·수치 피해를 절반으로 읽히게 한다(재해 함수는 그 파일 안에 있어 못 감쌈)
    const DIS = window.DISASTERS; if (!Array.isArray(DIS)) return false; if (DIS.__ct1208) return true;
    const on = () => { try { const s = st(); return !!(s && s.shield > 0); } catch (e) { return false; } };
    for (const d of DIS) {
      if (!d || typeof d.loss !== 'number') continue;
      let loss0 = d.loss, fx0 = Object.assign({}, d.fx || {});
      Object.defineProperty(d, 'loss', { configurable: true, enumerable: true, get: () => loss0 * (on() ? SHIELD_CUT : 1), set: v => { loss0 = v; } });
      Object.defineProperty(d, 'fx', { configurable: true, enumerable: true, get: () => { if (!on()) return fx0; const o = {}; for (const k in fx0) o[k] = fx0[k] * SHIELD_CUT; return o; }, set: v => { fx0 = Object.assign({}, v || {}); } });
    }
    DIS.__ct1208 = true; return true;
  }
  function installDraft() {
    if (typeof draftWin !== 'function' || draftWin.__ct1208) return !!(typeof draftWin === 'function');
    const _dw = draftWin; let cur = null, curTitle = null, pend = null;
    const w = function (c) { const r = _dw.apply(this, arguments); try { cur = c; const ww = document.getElementById('win'); curTitle = ww ? ww.dataset.title : null; } catch (e) {} return r; };
    w.__ct1208 = true; window.draftWin = draftWin = w;
    document.addEventListener('click', e => { pend = null; try { const t = e.target && e.target.closest ? e.target.closest('#win [data-n]') : null, ww = document.getElementById('win'); if (t && cur && ww && !ww.hidden && ww.dataset.title === curTitle) pend = { c: cur, s0: cur.soldiers || 0 }; } catch (er) {} }, true);
    document.addEventListener('click', () => { const q = pend; pend = null; if (!q) return; try { const d = (q.c.soldiers || 0) - q.s0, m = bonus(q.c.id).draft; if (d > 0 && m > 1) { const extra = Math.round(d * (m - 1)); q.c.soldiers += extra; const msg = L('ct_draft_on', { n: extra }); news(msg); if (typeof toast === 'function') toast(msg); } } catch (er) {} }, false);
    return true;
  }
  if (!(installShield() & installDraft())) window.addEventListener('load', () => { installShield(); installDraft(); });
  /* 고을 창에 「대회 열기 — 남은 N개월」 표시 */
  if (typeof cityWin === 'function' && !cityWin.__ct1207) {
    const _cw = cityWin;
    const w = function (ct) {
      const r = _cw.apply(this, arguments);
      try {
        const fs = ct && ct.id ? feverOf(ct.id) : []; const win = document.querySelector('#win');
        if (fs.length && win && !win.querySelector('.ct-fever')) {
          const f = fs[0], p = document.createElement('p'); p.className = 'ct-fever note';
          p.textContent = L('ct_n_' + f.kind) + ' · ' + L('ct_fever', { m: f.left }) + ' (' + L('ct_fx_' + f.group) + ')';
          const sub = win.querySelector('.sub'); if (sub && sub.parentNode) sub.parentNode.insertBefore(p, sub.nextSibling); else win.appendChild(p);
        }
      } catch (e) {}
      return r;
    };
    w.__ct1207 = true; window.cityWin = cityWin = w;
  }
  /* 월초 회의 안건(설계3 API): 열린 대회가 있으면 참가·개최, 없으면 다음 대회 예정 소식 */
  {
    const CA = window.CouncilAgenda1207 = window.CouncilAgenda1207 || { providers: [], add(fn) { if (typeof fn === 'function' && this.providers.indexOf(fn) < 0) this.providers.push(fn); return this; } };
    CA.add(() => {
      try {
        if (!G || !G.p) return []; const o = openNow();
        if (o && !o.taken) {
          const n = L('ct_n_' + o.kind), bt = [{ label: L('ct_t_join', { n }), fn: () => { joinContest(); } }];
          if (!IS_DEMO && canHost()) bt.push({ label: L('ct_t_host', { n, c: scaleOf().cost }), fn: () => { hostContest(); } });
          return [{ id: 'ct_open', body: L('ct_council_open', { n }), buttons: bt }];
        }
        const nx = announceNext(); return nx ? [{ id: 'ct_next', body: nx, buttons: [] }] : [];
      } catch (e) { return []; }
    });
  }
  /* 인재 등장: 무술·활쏘기·조총(무관) / 바둑·장기·논검(문관) 대회가 열려 있는 동안 그 고을 「도시 내 인물」에 대회에 나온 인재가 나타난다(만나면 기존 흐름대로 가신으로 들일 수 있다).
     단오 격투·격구(민심·노동)는 인재 효과가 없다. 같은 대회 열기 동안은 같은 사람이 계속 나온다. */
  M.addDict({
   ct_tal_m:`대회에 나온 무사 (무관 인재)|Warrior from the tournament (martial talent)|大会に出た武人（武官の人材）|大赛中的武士（武官人才）|大賽中的武士（武官人才）|Guerrero del torneo (talento marcial)|Guerreiro do torneio (talento marcial)|Krieger vom Turnier (Kriegertalent)|Guerrier du tournoi (talent martial)|Воин с турнира (военный талант)|Võ sĩ từ đại hội (nhân tài võ quan)|Prajurit dari turnamen (bakat militer)|Turnuvadan bir savaşçı (askerî yetenek)|Wojownik z turnieju (talent wojskowy)|Guerriero del torneo (talento marziale)|Воїн з турніру (військовий талант)|นักรบจากการแข่งขัน (ผู้มีฝีมือสายทหาร)|محارب من البطولة (موهبة عسكرية)`,
   ct_tal_s:`대회에 나온 선비 (문관 인재)|Scholar from the tournament (scholarly talent)|大会に出た儒生（文官の人材）|大赛中的儒生（文官人才）|大賽中的儒生（文官人才）|Letrado del torneo (talento erudito)|Erudito do torneio (talento erudito)|Gelehrter vom Turnier (gelehrtes Talent)|Lettré du tournoi (talent lettré)|Учёный с турнира (учёный талант)|Nho sĩ từ đại hội (nhân tài văn quan)|Cendekiawan dari turnamen (bakat cendekia)|Turnuvadan bir bilgin (bilgin yetenek)|Uczony z turnieju (talent uczony)|Letterato del torneo (talento letterato)|Учений з турніру (учений талант)|บัณฑิตจากการแข่งขัน (ผู้มีฝีมือสายบัณฑิต)|عالم من البطولة (موهبة علمية)`
  });
  if (typeof residents === 'function' && !residents.__ct1207) {
    const _rs = residents;
    const w = function (c) {
      const list = _rs.apply(this, arguments);
      try {
        if (!c || !G || !G.butterfly || !G.butterfly.contest || !Array.isArray(list)) return list;
        for (const f of st().fever) {
          if (f.city !== c.id || f.group === 'folk') continue;
          const mart = f.group === 'martial';
          if (!f.tal) {
            const rnd = Math.random, sd = typeof shash === 'function' ? shash(f.city + f.kind + mIdx()) : Math.floor(rnd() * 1e9);
            const spec = mart ? { str: [70, 92], tac: [60, 88], cha: [40, 75] } : { int: [75, 94], spe: [50, 80], cha: [40, 75] };
            f.tal = { n: typeof sname === 'function' ? sname(rnd, c, 'x') : L('ct_n_' + f.kind), seed: sd, age: 22 + Math.floor(rnd() * 14), st: typeof mkStats === 'function' ? mkStats(rnd, spec) : null };
          }
          if (!f.tal.st) continue;
          list.push({ id: 'ctf_' + f.city + '_' + f.kind + '_' + f.tal.seed, n: f.tal.n, job: L(mart ? 'ct_tal_m' : 'ct_tal_s'), place: (list[0] && list[0].place) || 'market', b: list[0] ? list[0].b : undefined, sex: 'm', age: f.tal.age, seed: f.tal.seed, st: f.tal.st, city: c.id });
        }
      } catch (e) {}
      return list;
    };
    w.__ct1207 = true; window.residents = residents = w;
  }
  window.Contest1207 = { state: st, menu, joinContest, hostContest, duty, monthly: monthlyCt, bonus, feverOf, schedule: nextInfo, openNow,
    shieldMonths: () => (G && G.butterfly && G.butterfly.contest ? G.butterfly.contest.shield || 0 : 0),
    consts: { CONTEST_GLOBAL_GAP_MONTHS, HOST_COOLDOWN, SCALE, JOIN_SCALE, KINDS, FEVER_GROUP } };
  return true;
}
if (!boot()) window.addEventListener('load', boot);
})();
