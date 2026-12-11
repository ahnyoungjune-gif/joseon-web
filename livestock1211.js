/* ==== livestock1211.js (12/11 설계2 → 워커, 오너 결정 2026-12-11) — 가축 전염병 랜덤 사건
   · 병 7가지: 소(우역 rinder · 구제역 fmd · 광우병 bse) · 닭·오리(조류독감 avian) · 돼지(아프리카돼지열병 asf · 돼지열병 swine) · 일반 「가축 돌림병」 gen.
   · 실제 연도에 묶지 않는다: 옛 시대(조선 전기)에도 랜덤으로 일어나고, 실제 연도 근처(구제역 2000.3·2010~2011, 조류독감 2003.12, ASF 2019.9, 광우병 1986)에서는 가중치만 조금 오른다(PEAK_A).
     광우병만 사료 방식이 생긴 1950년 뒤(소 사료에 고기·뼈 가루) — 그 전엔 0 (오너 승인 12/11, 사건 글에 이유 한 줄 bse_why).
   · 가축 되살림: Wealth1209 는 깎인 가축을 다시 늘리지 않아서 s.rec[고을]=부족분을 두고 다달이 20%씩 되돌린다(REC_M).
   · 옛 이름(닭 돌림병·소 돌림병·돼지 돌림병·소·염소 입병 돌림병…)으로 보이고, 병 이름은 NAME_TECH 중 하나를 연구한 뒤에만 사건 글에 밝혀진다.
   · 확률: 고을 가축이 많을수록 ↑(Wealth1209 c.wl 의 가축 칸 + 내 목장·땅 시설), 방역 테크가 없을수록 ↑. 피해: 테크를 열수록 ↓.
     방역 몫 = TECH[id].vet 합(vetKind 가 그 병이거나 'all' 인 것만, techvet1211.js 12개) + 기존 테크 OLD_VET(vet 값이 없는 것만), 상한 0.8.
   · 사건 고을: 내 영지(owner==='player')와 지금 있는 고을. 내 영지면 선택 창(격리 / 백신 vet_vaccine / 살처분 vet_cull), 아니면 관아가 격리(소식 한 줄).
   · 살처분은 글·아이콘만(그림·소리·장면 없음), 짐승 수는 쓰지 않는다(「수많은」). 실제 수치는 테크 설명 글(techvet1211.js)에만.
   · 다시 번질 확률(격리 35%·백신 10%·살처분 0)도 방역 몫으로 ×(1−0.5×몫).
   · 효과(작게): 민심 −1~−4 · 농업 −0~−2 · 고을 고기·달걀 재고 −5~−20% · 가축(Wealth1209.shock cattle) −2~−12%. (기존 ISSUES 해결 fx 민심 +8·농업 +6 보다 작다)
   · 저장: G.lvs1211 (옛 저장엔 없으면 새로 만든다). 체험판(DEMO years≤2·M23_IS_DEMO)에는 넣지 않는다. 소리 없음.
   · 글: 18개 언어 직접, 새 8개(hi ms nl sv cs hu fil ro)는 영어(번역 봇 몫). 한글이 다른 언어에 보이지 않게 빈 칸은 영어로. */
(function () {
'use strict';
if (window.Livestock1211) return;
if (window.M23_IS_DEMO || (window.DEMO && +window.DEMO.years <= 2)) return;

/* ---------- 숫자 (한 곳) ---------- */
const CFG = { recover: true, outbreaks: true };   // 시험용 스위치
const BASE = 0.004;          // 고을 하나·병 가중치 1·가축 보통일 때 한 달 확률
const PREV_P = 0.6;          // 방역 몫이 확률을 줄이는 비율 (몫 0.8 → 확률 ×0.52)
const PREV_CAP = 0.8;
const PEAK_A = 1.2;          // 실제 연도 근처 가중치 덧셈(정점에서 ×2.2)
const CD_M = 18, CD_CULL = 30, GAP_M = 3, Q_MAX_M = 3;   // 같은 고을 쉬는 달 · 살처분 뒤 · 전국 사건 간격 · 결정 미루면 자동 격리까지
const REC_M = 0.2;           // 줄어든 가축이 한 달에 되돌아오는 몫(남은 부족분의 20%) — Wealth1209 는 가축을 다시 늘리지 않으므로 여기서 되살린다
const HERD_REF = 20000;      // 가축 보통(마리) — 북청 69,520명 고을 ≈ 23,000
const FX = {                 // s(심하기, 0.2~1.3)를 곱함
  iso:  { herd: 0.06,  food: 0.12, agri: 1, mind: 2, spread: 0.35 },
  vac:  { herd: 0.025, food: 0.05, agri: 0, mind: 1, spread: 0.10, cost: 120 },
  cull: { herd: 0.12,  food: 0.20, agri: 1, mind: 3, spread: 0 },
  auto: { herd: 0.06,  food: 0.12, agri: 1, mind: 2, spread: 0 }
};
const gauss = (y, p, s) => Math.exp(-Math.pow((y - p) / s, 2));
const bump = (y, peaks) => 1 + peaks.reduce((a, [p, s]) => a + PEAK_A * gauss(y, p, s), 0);
/* 병: sp 가축 종류 · w(y) 시대 가중치 · ic 게임 그림(img/<ic>.webp, 땅 시설 목장 그림) — 이모지는 쓰지 않음(오너 12/11) */
const K = {
  rinder: { sp: 'cattle',  ic: 't_cowfarm', w: y => y < 1920 ? 1.0 : Math.max(0.15, 1 - (y - 1920) / 80) },
  fmd:    { sp: 'cattle',  ic: 't_cowfarm', w: y => 0.7 * bump(y, [[2000.2, 1.5], [2010.9, 1.5]]) },
  bse:    { sp: 'cattle',  ic: 't_cowfarm', w: y => y < 1950 ? 0 : 0.25 * bump(y, [[1986, 3]]) },
  avian:  { sp: 'poultry', ic: 't_henfarm', w: y => (y >= 2004 ? 1.0 : 0.7) * bump(y, [[2003.9, 2]]) },
  asf:    { sp: 'pig',     ic: 't_pigfarm', w: y => 0.35 * bump(y, [[2019.7, 2]]) },
  swine:  { sp: 'pig',     ic: 't_pigfarm', w: y => 0.7 },
  gen:    { sp: 'all',     ic: 't_cowfarm', w: y => 0.9 }
};
/* 병 이름이 보이려면 이 중 하나를 연구 (설계2 표로 보고) */
const NAME_TECH = {
  rinder: ['vet_isolate', 'vet_isolate_virus'],
  fmd:    ['vet_isolate_virus', 'vet_vaccine', 'vet_clean'],
  bse:    ['vet_feed', 'vet_isolate_virus'],
  avian:  ['vet_isolate_virus', 'vet_avian', 'vet_zoonosis'],
  asf:    ['vet_isolate_virus', 'vet_asf'],
  swine:  ['vet_isolate_virus', 'vet_station'],
  gen:    []
};
/* 기존 테크(vet 값 없음)가 방역에 보태는 몫 */
const OLD_VET = {
  animal_2_1: [0.06, ['all']],                              // 가축 질병 관리
  animal_4_1: [0.05, ['all']],                              // 축사 위생
  animal_5_1: [0.10, ['rinder', 'fmd', 'avian', 'swine']],  // 가축 백신
  animal_6_2: [0.08, ['all']],                              // 수의학
  med_2_1:    [0.05, ['all']]                               // 검역
};

/* ---------- 글 (18개 직접 · 새 8개는 영어로 채움) ---------- */
const LANGS = (window.TJ_LANG_ORDER1210 || ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar']);
const TX = {
  hdr: '가축 돌림병|Livestock epidemic|家畜の疫病|牲畜疫病|牲畜疫病|Epidemia del ganado|Epidemia no gado|Viehseuche|Épizootie|Эпизоотия|Dịch bệnh gia súc|Wabah ternak|Hayvan salgını|Zaraza zwierząt|Epidemia del bestiame|Епізоотія|โรคระบาดสัตว์|وباء الماشية',
  ok: '확인|OK|はい|确定|確定|Aceptar|OK|OK|OK|ОК|OK|OK|Tamam|OK|OK|Гаразд|ตกลง|حسنًا',
  gen_o: '가축 돌림병|livestock plague|家畜の流行り病|牲畜瘟疫|牲畜瘟疫|peste del ganado|peste do gado|Viehseuche|peste du bétail|падёж скота|dịch gia súc|penyakit menular ternak|hayvan vebası|zaraza zwierząt gospodarskich|moria del bestiame|падіж худоби|โรคระบาดในปศุสัตว์|طاعون الماشية',
  rinder_o: '소 돌림병|cattle plague|牛の流行り病|耕牛瘟病|耕牛瘟病|peste de las vacas|peste dos bois|Rinderseuche|peste des bœufs|коровий мор|dịch bò|penyakit menular sapi|sığır salgını|zaraza bydła|moria dei buoi|коров’ячий мор|โรคระบาดวัว|وباء الأبقار',
  rinder_r: '우역|rinderpest|牛疫|牛瘟|牛瘟|peste bovina|peste bovina|Rinderpest|peste bovine|чума крупного рогатого скота|dịch tả trâu bò|sampar sapi|sığır vebası|księgosusz|peste bovina|чума великої рогатої худоби|โรครินเดอร์เปสต์|الطاعون البقري',
  fmd_o: '소·염소 입병 돌림병|cattle-and-goat mouth sickness|牛と山羊の口の流行り病|牛羊口疮瘟|牛羊口瘡瘟|mal de boca de vacas y cabras|mal da boca de bois e cabras|Maulseuche bei Rind und Ziege|mal de bouche des bœufs et des chèvres|болезнь рта у коров и коз|bệnh lở miệng bò dê|penyakit mulut sapi dan kambing|sığır ve keçi ağız hastalığı|zaraza pysków bydła i kóz|mal della bocca di buoi e capre|хвороба рота в корів і кіз|โรคปากเป็นแผลในวัวแพะ|مرض أفواه البقر والماعز',
  fmd_r: '구제역|foot-and-mouth disease|口蹄疫|口蹄疫|口蹄疫|fiebre aftosa|febre aftosa|Maul- und Klauenseuche|fièvre aphteuse|ящур|lở mồm long móng|penyakit mulut dan kuku|şap hastalığı|pryszczyca|afta epizootica|ящур|โรคปากและเท้าเปื่อย|الحمى القلاعية',
  avian_o: '닭 돌림병|chicken plague|鶏の流行り病|鸡瘟病|雞瘟病|peste de las gallinas|peste das galinhas|Hühnerseuche|peste des poules|куриный мор|dịch gà|penyakit menular ayam|tavuk vebası|zaraza kur|moria dei polli|курячий мор|โรคระบาดไก่|وباء الدجاج',
  avian_r: '조류독감|avian influenza|鳥インフルエンザ|禽流感|禽流感|gripe aviar|gripe aviária|Vogelgrippe|grippe aviaire|птичий грипп|cúm gia cầm|flu burung|kuş gribi|ptasia grypa|influenza aviaria|пташиний грип|ไข้หวัดนก|إنفلونزا الطيور',
  swine_o: '돼지 돌림병|swine plague|豚の流行り病|猪的瘟病|豬的瘟病|peste de los cerdos|peste dos porcos|Schweineseuche|peste des porcs|свиной мор|dịch heo|penyakit menular babi|domuz salgını|zaraza świń|moria dei maiali|свинячий мор|โรคระบาดหมู|وباء الخنازير',
  swine_r: '돼지열병|classical swine fever|豚熱|猪瘟|豬瘟|peste porcina clásica|peste suína clássica|Klassische Schweinepest|peste porcine classique|классическая чума свиней|dịch tả heo cổ điển|demam babi klasik|klasik domuz vebası|klasyczny pomór świń|peste suina classica|класична чума свиней|อหิวาต์สุกรคลาสสิก|حمى الخنازير التقليدية',
  asf_r: '아프리카돼지열병|African swine fever|アフリカ豚熱|非洲猪瘟|非洲豬瘟|peste porcina africana|peste suína africana|Afrikanische Schweinepest|peste porcine africaine|африканская чума свиней|dịch tả heo châu Phi|demam babi Afrika|Afrika domuz vebası|afrykański pomór świń|peste suina africana|африканська чума свиней|อหิวาต์แอฟริกาในสุกร|حمى الخنازير الأفريقية',
  bse_o: '소 비틀병|staggering cattle sickness|牛のふらつき病|牛摇晃病|牛搖晃病|mal del tambaleo de las vacas|mal do cambaleio do gado|Taumelkrankheit der Rinder|mal titubant des bovins|шатающаяся болезнь коров|bệnh bò loạng choạng|penyakit sapi sempoyongan|sendeleyen sığır hastalığı|choroba chwiejnych krów|mal barcollante dei bovini|хитка хвороба корів|โรควัวเดินเซ|مرض ترنّح الأبقار',
  bse_r: '광우병|mad cow disease|狂牛病|疯牛病|狂牛病|enfermedad de las vacas locas|doença da vaca louca|Rinderwahnsinn|maladie de la vache folle|коровье бешенство|bệnh bò điên|penyakit sapi gila|deli dana hastalığı|choroba szalonych krów|morbo della mucca pazza|коров’ячий сказ|โรควัวบ้า|مرض جنون البقر',
  bse_why: '다른 돌림병과 달리 옛 시대에는 일어나지 않는다 — 소 사료에 고기·뼈 가루를 섞는 근대 방식에서 생긴 병이라 1950년 뒤에만 나온다.|Unlike other livestock plagues, this one never appears in earlier eras — it comes from the modern practice of feeding cattle meat-and-bone meal, so it only occurs after 1950.|他の疫病と違い昔の時代には起こらない。牛の飼料に肉骨粉を混ぜる近代のやり方から生まれた病なので、1950年以降にだけ現れる。|与其他疫病不同，它不会出现在古代——这是给牛喂肉骨粉这种近代做法引起的病，所以只在1950年以后发生。|與其他疫病不同，它不會出現在古代——這是給牛餵肉骨粉這種近代做法引起的病，所以只在1950年以後發生。|A diferencia de otras pestes, no aparece en épocas antiguas: surge de la práctica moderna de alimentar al ganado con harina de carne y hueso, así que solo ocurre después de 1950.|Ao contrário de outras pestes, não aparece em épocas antigas: surge da prática moderna de alimentar o gado com farinha de carne e ossos, por isso só ocorre depois de 1950.|Anders als andere Seuchen tritt sie in früheren Zeiten nie auf — sie entsteht durch die moderne Verfütterung von Tiermehl an Rinder und kommt daher erst nach 1950 vor.|Contrairement aux autres épizooties, elle n’apparaît jamais aux époques anciennes : elle vient de la pratique moderne de nourrir les bovins de farines animales, donc seulement après 1950.|В отличие от других эпизоотий, в старые времена её не бывает: она возникла из-за современной практики кормить скот мясокостной мукой, поэтому появляется только после 1950 года.|Khác các dịch khác, bệnh này không xảy ra ở thời xưa — nó do cách cho bò ăn bột thịt xương thời cận đại, nên chỉ xuất hiện sau năm 1950.|Berbeda dari wabah lain, penyakit ini tidak muncul di zaman dulu — ia berasal dari praktik modern memberi sapi pakan tepung daging dan tulang, jadi hanya terjadi setelah 1950.|Diğer salgınların aksine eski dönemlerde görülmez — sığırlara et-kemik unu yedirme gibi modern bir uygulamadan doğar, bu yüzden yalnızca 1950 sonrası çıkar.|W odróżnieniu od innych zaraz nie występuje w dawnych czasach — bierze się z nowoczesnego karmienia bydła mączką mięsno-kostną, więc pojawia się dopiero po 1950 roku.|A differenza di altre epidemie, non compare nelle epoche antiche: nasce dalla pratica moderna di nutrire i bovini con farine di carne e ossa, quindi si verifica solo dopo il 1950.|На відміну від інших епізоотій, у давні часи її не буває: вона виникла через сучасну практику годувати худобу м’ясо-кістковим борошном, тож трапляється лише після 1950 року.|ต่างจากโรคระบาดอื่น โรคนี้ไม่เกิดในยุคเก่า — มันมาจากวิธีสมัยใหม่ที่เลี้ยงวัวด้วยป่นเนื้อและกระดูก จึงเกิดหลังปี 1950 เท่านั้น|على خلاف الأوبئة الأخرى لا يظهر في العصور القديمة — فهو ناتج عن الممارسة الحديثة بإطعام الأبقار مسحوق اللحم والعظم، لذا لا يحدث إلا بعد عام 1950.|दूसरी पशु महामारियों के विपरीत यह पुराने युगों में नहीं होती — यह मवेशियों को मांस-हड्डी का चूरा खिलाने की आधुनिक प्रथा से पैदा हुई बीमारी है, इसलिए केवल 1950 के बाद होती है।|Tidak seperti wabak ternakan lain, penyakit ini tidak berlaku pada zaman dahulu — ia berpunca daripada amalan moden memberi lembu makan tepung daging dan tulang, jadi hanya berlaku selepas 1950.|Anders dan andere veeziekten komt deze in vroegere tijden niet voor — ze ontstaat door het moderne voeren van vlees- en beendermeel aan runderen, dus pas na 1950.|Till skillnad från andra boskapssjukdomar förekommer den inte i äldre tider — den kommer från det moderna bruket att utfodra nötkreatur med kött- och benmjöl, så den uppträder först efter 1950.|Na rozdíl od jiných nákaz se v dřívějších dobách nevyskytuje — vzniká z moderní praxe krmení skotu masokostní moučkou, proto se objevuje až po roce 1950.|Más állatjárványokkal ellentétben régebbi korokban nem fordul elő — a szarvasmarhák hús- és csontliszttel való etetésének modern gyakorlatából ered, ezért csak 1950 után jelenik meg.|Hindi tulad ng ibang salot sa hayop, hindi ito nangyayari sa mga naunang panahon — nagmumula ito sa makabagong gawi ng pagpapakain sa baka ng giniling na karne at buto, kaya pagkalipas lamang ng 1950 ito lumilitaw.|Spre deosebire de alte epizootii, nu apare în epocile vechi — provine din practica modernă de a hrăni vitele cu făină de carne și oase, așa că apare doar după 1950.',
  an_cattle: '소|cattle|牛|牛|牛|vacas|bois|Rinder|bovins|коровы|bò|sapi|sığırlar|bydło|bovini|корови|วัว|الأبقار',
  an_poultry: '닭·오리|chickens and ducks|鶏やアヒル|鸡鸭|雞鴨|gallinas y patos|galinhas e patos|Hühner und Enten|poules et canards|куры и утки|gà vịt|ayam dan bebek|tavuklar ve ördekler|kury i kaczki|polli e anatre|кури та качки|ไก่และเป็ด|الدجاج والبط',
  an_pig: '돼지|pigs|豚|猪|豬|cerdos|porcos|Schweine|porcs|свиньи|heo|babi|domuzlar|świnie|maiali|свині|หมู|الخنازير',
  an_all: '가축|livestock|家畜|牲畜|牲畜|animales|animais|Tiere|bêtes|скот|gia súc|ternak|hayvanlar|zwierzęta|animali|худоба|ปศุสัตว์|الماشية',
  body: '{0}에 {1} 소식. {2} 여럿이 잇달아 앓아눕는다.|News from {0}: {1}. Many {2} are falling sick one after another.|{0}で{1}の知らせ。{2}が次々と倒れている。|{0}传来{1}的消息。{2}接连病倒。|{0}傳來{1}的消息。{2}接連病倒。|{0}: brote de {1}. Enferman {2} sin parar.|{0}: surto de {1}. Adoecem {2} sem parar.|{0}: {1} bricht aus. Immer mehr {2} erkranken.|{0} : flambée de {1}. Les {2} tombent malades les uns après les autres.|{0}: вспышка — {1}. Болеет всё больше животных: {2}.|{0} có tin {1}. {2} lần lượt ngã bệnh.|{0}: wabah {1}. Satu per satu {2} jatuh sakit.|{0}: {1}. Birer birer hastalanıyorlar: {2}.|{0}: wybuch — {1}. Choruje coraz więcej zwierząt: {2}.|{0}: focolaio di {1}. Si ammalano sempre più animali: {2}.|{0}: спалах — {1}. Хворіє дедалі більше тварин: {2}.|ที่{0} เกิด{1} {2}ล้มป่วยต่อเนื่อง|{0}: تفشّي {1}. تمرض الحيوانات تباعًا: {2}.',
  named: '알아낸 병 이름: {0} — 옛 이름 {1}|Identified as: {0} — once called {1}|判明した病名：{0}——昔の呼び名は{1}|查明病名：{0}——旧称{1}|查明病名：{0}——舊稱{1}|Identificada como: {0} — antes llamada {1}|Identificada como: {0} — antes chamada {1}|Erkannt als: {0} — früher {1} genannt|Identifiée : {0} — autrefois appelée {1}|Определено: {0} — в старину {1}|Đã xác định: {0} — tên cũ là {1}|Teridentifikasi: {0} — dulu disebut {1}|Teşhis: {0} — eski adı {1}|Rozpoznano: {0} — dawniej {1}|Identificata come: {0} — un tempo detta {1}|Визначено: {0} — колись {1}|ระบุได้ว่าเป็น: {0} — ชื่อเดิมคือ {1}|تم التعرف عليه: {0} — كان يُسمّى {1}',
  hint: '병 이름은 아직 모른다 — 연구하면 알 수 있다: {0}|The disease has no name yet — research to identify it: {0}|病名はまだ分からない。研究すれば分かる：{0}|尚不知病名——研究后可查明：{0}|尚不知病名——研究後可查明：{0}|Aún no se sabe qué enfermedad es; investiga para averiguarlo: {0}|Ainda não se sabe que doença é; pesquise para descobrir: {0}|Die Krankheit ist noch unbekannt — erforsche dazu: {0}|La maladie reste inconnue — recherche pour l’identifier : {0}|Болезнь пока не опознана — исследуйте: {0}|Chưa biết tên bệnh — nghiên cứu để xác định: {0}|Nama penyakit belum diketahui — teliti: {0}|Hastalığın adı henüz bilinmiyor — araştır: {0}|Choroba jest jeszcze nieznana — zbadaj: {0}|La malattia è ancora sconosciuta — ricerca: {0}|Хворобу ще не розпізнано — дослідіть: {0}|ยังไม่รู้ชื่อโรค — วิจัยเพื่อระบุ: {0}|لم يُعرف اسم المرض بعد — ابحث في: {0}',
  guard: '방역 대비 {0}% — 피해가 그만큼 줄어든다.|Disease control {0}% — damage reduced by that much.|防疫の備え {0}%——その分被害が減る。|防疫准备 {0}%——损失相应减少。|防疫準備 {0}%——損失相應減少。|Control sanitario {0}%: el daño se reduce en esa medida.|Controle sanitário {0}%: o dano diminui na mesma medida.|Seuchenschutz {0} % — der Schaden sinkt entsprechend.|Prévention {0} % — les dégâts diminuent d’autant.|Защита от эпизоотий {0}% — ущерб меньше на столько же.|Phòng dịch {0}% — thiệt hại giảm tương ứng.|Pencegahan wabah {0}% — kerugian berkurang sebanyak itu.|Salgın önlemi %{0} — zarar o kadar azalır.|Ochrona przed zarazą {0}% — szkody mniejsze o tyle.|Profilassi {0}% — i danni calano di tanto.|Захист від епізоотій {0}% — збитки менші на стільки ж.|การป้องกันโรค {0}% — ความเสียหายลดลงตามนั้น|الوقاية {0}٪ — يقل الضرر بالقدر نفسه.',
  noguard: '방역 기술이 없어 피해가 크다.|No disease-control techniques — the damage is heavy.|防疫技術がなく、被害が大きい。|没有防疫技术，损失惨重。|沒有防疫技術，損失慘重。|Sin técnicas sanitarias, el daño es grave.|Sem técnicas sanitárias, o dano é grave.|Ohne Seuchenschutz ist der Schaden groß.|Sans prévention, les dégâts sont lourds.|Без защиты от эпизоотий ущерб велик.|Không có kỹ thuật phòng dịch, thiệt hại nặng.|Tanpa teknik pencegahan, kerugiannya besar.|Salgın önlemi olmadığından zarar büyük.|Bez ochrony przed zarazą szkody są duże.|Senza profilassi i danni sono gravi.|Без захисту від епізоотій збитки великі.|ไม่มีเทคนิคป้องกันโรค ความเสียหายจึงหนัก|لا توجد تقنيات وقاية، فالضرر كبير.',
  ask: '어떻게 할까?|What will you do?|どうする？|怎么办？|怎麼辦？|¿Qué harás?|O que fará?|Was tust du?|Que faire ?|Что делать?|Làm gì đây?|Apa yang akan dilakukan?|Ne yapacaksın?|Co robisz?|Che fare?|Що робити?|จะทำอย่างไร?|ماذا ستفعل؟',
  c_iso: '격리한다|Quarantine|隔離する|隔离|隔離|Aislar|Isolar|Absondern|Isoler|Изолировать|Cách ly|Karantina|Karantinaya al|Izolować|Isolare|Ізолювати|กักกัน|عزل',
  c_vac: '백신을 놓는다|Vaccinate|ワクチンを打つ|接种疫苗|接種疫苗|Vacunar|Vacinar|Impfen|Vacciner|Вакцинировать|Tiêm vắc-xin|Vaksinasi|Aşıla|Szczepić|Vaccinare|Вакцинувати|ฉีดวัคซีน|تطعيم',
  c_cull: '살처분한다|Cull|殺処分する|扑杀|撲殺|Sacrificio sanitario|Abate sanitário|Keulen|Abattage sanitaire|Санитарный забой|Tiêu hủy|Pemusnahan|İtlaf et|Ubój sanitarny|Abbattimento|Санітарний забій|ทำลายสัตว์|إعدام وقائي',
  vac_cost: '백신 비용 {0}냥|Vaccine cost {0} nyang|ワクチン費用 {0}両|疫苗费用 {0}两|疫苗費用 {0}兩|Coste de la vacuna: {0} nyang|Custo da vacina: {0} nyang|Impfkosten {0} Nyang|Coût du vaccin : {0} nyang|Цена вакцины: {0} нян|Chi phí vắc-xin {0} lạng|Biaya vaksin {0} nyang|Aşı bedeli {0} nyang|Koszt szczepionki {0} nyang|Costo del vaccino {0} nyang|Ціна вакцини: {0} нян|ค่าวัคซีน {0} นยัง|كلفة اللقاح {0} نيانغ',
  r_iso: '앓는 짐승을 따로 가두고 오가는 길을 막았다. 피해는 줄었지만 다시 번질 걱정이 남는다.|The sick animals were penned apart and the roads closed. Losses eased, but it may spread again.|病んだ家畜を隔て、往来を止めた。被害は減ったが、再び広がるおそれが残る。|把病畜隔开，封住来往道路。损失减轻了，但仍可能再次蔓延。|把病畜隔開，封住來往道路。損失減輕了，但仍可能再次蔓延。|Se apartó a los animales enfermos y se cerraron los caminos. Las pérdidas bajaron, pero puede volver a extenderse.|Os animais doentes foram separados e as estradas fechadas. As perdas diminuíram, mas pode voltar a se espalhar.|Die kranken Tiere wurden abgesondert und die Wege gesperrt. Der Schaden sank, doch die Seuche kann wieder aufflammen.|Les bêtes malades ont été isolées et les routes fermées. Les pertes diminuent, mais l’épidémie peut repartir.|Больных животных отделили, дороги перекрыли. Потери меньше, но болезнь может вернуться.|Đã nhốt riêng con bệnh và chặn đường qua lại. Thiệt hại giảm nhưng dịch có thể lan lại.|Hewan yang sakit dipisahkan dan jalan ditutup. Kerugian berkurang, tetapi wabah bisa menyebar lagi.|Hasta hayvanlar ayrıldı, yollar kapatıldı. Zarar azaldı ama salgın yeniden yayılabilir.|Chore zwierzęta odizolowano, drogi zamknięto. Straty zmalały, ale zaraza może wrócić.|Gli animali malati sono stati isolati e le strade chiuse. I danni calano, ma il contagio può riprendere.|Хворих тварин відокремили, дороги закрили. Втрати менші, але хвороба може повернутися.|แยกสัตว์ป่วยและปิดทางสัญจร ความเสียหายลดลง แต่อาจระบาดอีก|عُزلت الحيوانات المريضة وأُغلقت الطرق. قلّت الخسائر، لكن قد يعود الانتشار.',
  r_vac: '둘레 짐승에게 백신을 놓았다. 피해가 작게 그쳤다.|Animals around the outbreak were vaccinated. The losses stayed small.|周りの家畜にワクチンを打った。被害は小さく済んだ。|给周边牲畜接种了疫苗。损失很小。|給周邊牲畜接種了疫苗。損失很小。|Se vacunó a los animales de alrededor. Las pérdidas fueron pequeñas.|Os animais ao redor foram vacinados. As perdas foram pequenas.|Die Tiere ringsum wurden geimpft. Der Schaden blieb gering.|Les bêtes alentour ont été vaccinées. Les pertes sont restées faibles.|Животных вокруг привили. Потери остались небольшими.|Đã tiêm vắc-xin cho gia súc xung quanh. Thiệt hại nhỏ.|Hewan di sekitarnya divaksin. Kerugiannya kecil.|Çevredeki hayvanlar aşılandı. Zarar küçük kaldı.|Zaszczepiono zwierzęta w okolicy. Straty były niewielkie.|Gli animali intorno sono stati vaccinati. I danni sono rimasti piccoli.|Тварин навколо щепили. Втрати залишилися невеликими.|ฉีดวัคซีนให้สัตว์รอบ ๆ แล้ว ความเสียหายจึงน้อย|طُعّمت الحيوانات المحيطة. بقيت الخسائر صغيرة.',
  r_cull: '병이 돈 곳 둘레의 수많은 짐승을 처분했다. 번짐은 멈췄지만 일한 사람들과 마을이 몹시 지쳤다.|Countless animals around the outbreak were culled. The spread stopped, but the workers and the village are exhausted.|発生地の周りで数多くの家畜が処分された。広がりは止まったが、働いた人々と村はひどく疲れ果てた。|疫区周边无数牲畜被扑杀。蔓延止住了，但干活的人和村子都疲惫不堪。|疫區周邊無數牲畜被撲殺。蔓延止住了，但幹活的人和村子都疲憊不堪。|Se sacrificaron incontables animales alrededor del brote. El contagio se detuvo, pero los trabajadores y la aldea quedaron agotados.|Incontáveis animais ao redor do surto foram abatidos. O contágio parou, mas os trabalhadores e a aldeia ficaram exaustos.|Unzählige Tiere rund um den Ausbruch wurden gekeult. Die Seuche ist gestoppt, doch die Helfer und das Dorf sind erschöpft.|D’innombrables bêtes autour du foyer ont été abattues. La propagation s’est arrêtée, mais les ouvriers et le village sont épuisés.|Вокруг очага забили множество животных. Распространение остановлено, но работники и деревня измотаны.|Vô số gia súc quanh ổ dịch đã bị tiêu hủy. Dịch đã dừng, nhưng người làm và cả làng đều kiệt sức.|Tak terhitung hewan di sekitar wabah dimusnahkan. Penyebaran berhenti, tetapi para pekerja dan desa kelelahan.|Salgın çevresinde sayısız hayvan itlaf edildi. Yayılma durdu ama çalışanlar ve köy bitkin düştü.|Wokół ogniska ubito niezliczone zwierzęta. Zaraza ustała, ale pracownicy i wieś są wyczerpani.|Innumerevoli animali intorno al focolaio sono stati abbattuti. Il contagio si è fermato, ma i lavoratori e il villaggio sono esausti.|Навколо осередку забили безліч тварин. Поширення зупинено, але працівники й село виснажені.|สัตว์จำนวนมากรอบจุดระบาดถูกทำลาย การระบาดหยุดลง แต่คนทำงานและหมู่บ้านเหนื่อยล้าอย่างหนัก|أُعدمت حيوانات لا تُحصى حول بؤرة الوباء. توقف الانتشار، لكن العمّال والقرية أُنهكوا.',
  r_auto: '{0} 관아가 앓는 짐승을 격리했다.|The {0} office quarantined the sick animals.|{0}の役所が病んだ家畜を隔離した。|{0}官府隔离了病畜。|{0}官府隔離了病畜。|La oficina de {0} aisló a los animales enfermos.|O governo de {0} isolou os animais doentes.|Die Behörde von {0} sonderte die kranken Tiere ab.|L’administration de {0} a isolé les bêtes malades.|Управа {0} изолировала больных животных.|Quan phủ {0} đã cách ly gia súc bệnh.|Kantor {0} mengarantina hewan yang sakit.|{0} yönetimi hasta hayvanları karantinaya aldı.|Urząd w {0} odizolował chore zwierzęta.|Il governo di {0} ha isolato gli animali malati.|Управа {0} ізолювала хворих тварин.|ทางการ{0}กักกันสัตว์ป่วยแล้ว|عزلت سلطات {0} الحيوانات المريضة.',
  spread: '{0}에 {1} 다시 번짐 — 앞서 다 막지 못했다.|{1} flares up again in {0} — it was not fully contained.|{0}で{1}が再び広がった。抑えきれていなかった。|{0}的{1}再次蔓延——之前没能完全控制。|{0}的{1}再次蔓延——之前沒能完全控制。|Nuevo brote de {1} en {0}: no se contuvo del todo.|Novo surto de {1} em {0}: a doença não foi totalmente contida.|In {0} bricht {1} erneut aus — die Seuche war nicht ganz eingedämmt.|Nouveau foyer de {1} à {0} : l’épidémie n’avait pas été contenue.|В {0} снова вспышка: {1} — её не удалось сдержать до конца.|{1} bùng lại ở {0} — trước đó chưa dập hết.|{1} merebak lagi di {0} — belum tertangani sepenuhnya.|{0} bölgesinde {1} yeniden alevlendi — tam kontrol altına alınamamıştı.|Nowe ognisko w {0}: {1} — zarazy nie opanowano do końca.|Nuovo focolaio di {1} a {0}: il contagio non era stato contenuto.|У {0} знову спалах: {1} — його не вдалося стримати повністю.|{1}กลับมาระบาดที่{0}อีก — ก่อนหน้านี้ยังควบคุมไม่หมด|عاد {1} للتفشي في {0} — لم يُحتوَ تمامًا.',
  fx: '민심 −{0} · 농업 −{1} · 고기·달걀과 가축이 줄었다.|Morale −{0} · Farming −{1} · Meat, eggs and livestock fell.|民心 −{0}・農業 −{1}・肉・卵と家畜が減った。|民心 −{0} · 农业 −{1} · 肉、蛋和牲畜减少。|民心 −{0} · 農業 −{1} · 肉、蛋和牲畜減少。|Moral −{0} · Agricultura −{1} · Bajan la carne, los huevos y el ganado.|Moral −{0} · Agricultura −{1} · Caem a carne, os ovos e o gado.|Stimmung −{0} · Landwirtschaft −{1} · Fleisch, Eier und Vieh gehen zurück.|Moral −{0} · Agriculture −{1} · Viande, œufs et bétail en baisse.|Настроение −{0} · Земледелие −{1} · Мяса, яиц и скота стало меньше.|Lòng dân −{0} · Nông nghiệp −{1} · Thịt, trứng và gia súc giảm.|Moral −{0} · Pertanian −{1} · Daging, telur, dan ternak berkurang.|Halk memnuniyeti −{0} · Tarım −{1} · Et, yumurta ve hayvan sayısı azaldı.|Nastroje −{0} · Rolnictwo −{1} · Ubyło mięsa, jaj i zwierząt.|Morale −{0} · Agricoltura −{1} · Calano carne, uova e bestiame.|Настрій −{0} · Землеробство −{1} · Мʼяса, яєць і худоби поменшало.|ขวัญประชา −{0} · เกษตร −{1} · เนื้อ ไข่ และปศุสัตว์ลดลง|رضا الناس −{0} · الزراعة −{1} · نقص اللحم والبيض والماشية.',
  nomoney: '돈이 모자라 백신을 놓지 못했다 — 격리로 대신했다.|Not enough money for vaccines — quarantined instead.|お金が足りずワクチンを打てなかった。代わりに隔離した。|钱不够，无法接种疫苗——改为隔离。|錢不夠，無法接種疫苗——改為隔離。|No alcanza el dinero para vacunas: se aisló en su lugar.|Sem dinheiro para vacinas: isolou-se no lugar.|Zu wenig Geld für Impfstoff — stattdessen abgesondert.|Pas assez d’argent pour vacciner : isolement à la place.|Не хватило денег на вакцину — вместо этого изоляция.|Không đủ tiền tiêm vắc-xin — đã cách ly thay thế.|Uang tak cukup untuk vaksin — dikarantina saja.|Aşı için para yetmedi — onun yerine karantina.|Za mało pieniędzy na szczepionki — zamiast tego izolacja.|Soldi insufficienti per i vaccini: isolamento al loro posto.|Забракло грошей на вакцину — натомість ізоляція.|เงินไม่พอซื้อวัคซีน — จึงกักกันแทน|لا مال كافٍ للقاح — جرى العزل بدلًا منه.'
};
const lang = () => { try { return (window.TJ_LANG1210 && TJ_LANG1210.cur()) || window.LANG || 'ko'; } catch (e) { return 'ko'; } };
function tr(k, ...a) {
  const v = String(TX[k] || k).split('|'); let i = LANGS.indexOf(lang()); if (i < 0) i = LANGS.findIndex(x => x.toLowerCase() === String(lang()).toLowerCase());
  let t = (i >= 0 && v[i]) || v[1] || v[0];          // 칸이 없는 언어(새 8개 중 18칸 글)는 영어
  a.forEach((x, j) => { t = t.split('{' + j + '}').join(x); }); return t;
}
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- 상태 ---------- */
const hasG = () => typeof G !== 'undefined' && G && G.p && G.cities;
function S() {
  if (!hasG()) return null; let s = G.lvs1211;
  if (!s || typeof s !== 'object') s = G.lvs1211 = {};
  const d = { v: 1, cd: {}, last: -99, q: [], pend: [], hist: [], rec: {} };
  for (const k in d) if (s[k] == null) s[k] = d[k];
  return s;
}
const mIdx = () => G.y * 12 + ((G.m || 1) - 1);
const yearF = () => G.y + ((G.m || 1) - 1) / 12;
const has = id => !!(G.p.techs && G.p.techs.includes(id));
const cityN = c => (c && (c.name || c.n || c.id)) || '';

/* ---------- 가축 수 · 방역 몫 · 확률 ---------- */
function farms(c) {   // 내 목장(estates)·땅 시설(imps) 종류별 수
  const f = { cattle: 0, poultry: 0, pig: 0 };
  try { const e = G.p.estates && G.p.estates[c.id]; if (e) { f.cattle += (e.cattle || 0) + (e.horse || 0); f.poultry += e.chicken || 0; f.pig += e.pig || 0; } } catch (e) { }
  try { for (const im of Object.values(G.imps || {})) { if (!im || im.cid !== c.id || !im.done || im.lost) continue; if (im.k === 'cowfarm' || im.k === 'horsefarm') f.cattle++; else if (im.k === 'henfarm') f.poultry++; else if (im.k === 'pigfarm') f.pig++; } } catch (e) { }
  if ((c.bld || []).includes('ranch')) { f.cattle += 0.5; f.poultry += 0.5; f.pig += 0.5; }
  return f;
}
function herd(c) {    // 고을 가축 (마리): Wealth1209 자산 칸 4(가축) × 인원, 없으면 인구 × 0.33
  const w = c && c.wl;
  if (w && w.v && w.sh && w.v.length === 360) { let h = 0; for (let k = 0; k < 12; k++) for (let j = 0; j < 5; j++) h += (c.pop || 0) * w.sh[k] / 5 * (w.v[(k * 5 + j) * 6 + 4] || 0); return h; }
  return (c.pop || 0) * 0.33;
}
function herdMul(c, sp) {
  const base = clamp(Math.sqrt(herd(c) / HERD_REF), 0.35, 2.2), f = farms(c);
  const extra = sp === 'all' ? (f.cattle + f.poultry + f.pig) / 3 : (f[sp] || 0);
  return Math.min(3, base * (1 + 0.25 * extra));
}
function prev(k) {    // 방역 몫 0~0.8
  let s = 0;
  for (const id of (G.p.techs || [])) {
    const t = TECH[id]; let v = 0, kinds = null;
    if (t && typeof t.vet === 'number') { v = t.vet; kinds = t.vetKind || ['all']; }
    else if (OLD_VET[id]) { v = OLD_VET[id][0]; kinds = OLD_VET[id][1]; }
    if (!v) continue;
    if (kinds.includes('all') || kinds.includes(k) || (k === 'avian' && kinds.includes('zoo'))) s += v;
  }
  return Math.min(PREV_CAP, s);
}
function probs(c, yf) {   // 이 고을 한 달 병별 확률
  const y = yf == null ? yearF() : yf, o = {};
  for (const k in K) o[k] = BASE * herdMul(c, K[k].sp) * K[k].w(y) * (1 - PREV_P * prev(k)) * (window.Well1211 ? window.Well1211.vetMul(c) : 1);   // 설계봇1 1211 우물 훅
  return o;
}
function named(k) { return (NAME_TECH[k] || []).some(has); }
function oldName(k) { return tr(k === 'asf' ? 'swine_o' : k + '_o'); }
function shownName(k) { return named(k) ? tr(k + '_r') : oldName(k); }   // 괄호는 다른 모듈(nameparen)이 바꾸므로 쓰지 않는다
function eligible() {
  const out = [], seen = {};
  for (const c of Object.values(G.cities)) if (c && c.owner === 'player') { out.push(c); seen[c.id] = 1; }
  const cur = G.cities[G.p.city]; if (cur && !seen[cur.id]) out.push(cur);
  return out;
}

/* ---------- 효과 ---------- */
function applyFx(c, ev, ch) {
  const F = FX[ch] || FX.iso, s = ev.s;
  const dm = F.mind ? Math.max(1, Math.round(F.mind * s)) : 0, da = Math.round(F.agri * s);
  c.mind = clamp((+c.mind || 0) - dm, 0, 100); c.agri = clamp((+c.agri || 0) - da, 0, 100);
  if (c.stock) for (const g of ['고기', '달걀']) if (typeof c.stock[g] === 'number') c.stock[g] = Math.max(0, Math.round(c.stock[g] * (1 - clamp(F.food * s, 0, 0.5))));
  const hf = clamp(F.herd * s, 0, 0.3);
  try { if (window.Wealth1209 && c.nation === 'joseon' && c.wl) { Wealth1209.shock(c, { cattle: hf }); const s = S(); if (s && hf > 0) s.rec[c.id] = 1 - (1 - (s.rec[c.id] || 0)) * (1 - hf); } } catch (e) { console.error('[livestock1211] shock', e); }
  return { dm, da, hf };
}
function fxLine(r) { return r.da ? tr('fx', r.dm, r.da) : tr('fx', r.dm, 0).replace(/\s*[·・]\s*[^·・]*−0(?=\s*[·・])/, ''); }   // 농업 −0 은 빼고
function sev(k) { return (0.7 + 0.6 * Math.random()) * (1 - prev(k)); }
function news(t) { try { G.news.push(t); } catch (e) { } }

/* ---------- 창 ---------- */
/* 정중앙 (오너 규칙 · msgcenter1126.js 와 같은 방식: 놀이 화면 한가운데, translate(-50%,-50%)) */
(function () {
  if (document.getElementById('lvc1211')) return;
  const st = document.createElement('style'); st.id = 'lvc1211';
  st.textContent = '#win.lvc1211{position:absolute!important;left:50%!important;top:50%!important;right:auto!important;bottom:auto!important;transform:translate(-50%,-50%)!important;width:min(760px,88%)!important;max-width:none!important;max-height:80%!important;overflow:auto;z-index:59!important;box-shadow:0 18px 60px rgba(0,0,0,.65)!important}';
  document.head.appendChild(st);
})();
let winObs = null;
function centerWin() {
  const w = document.getElementById('win'); if (!w) return;
  w.classList.add('lvc1211');
  if (!winObs) { winObs = new MutationObserver(() => { if (w.hidden || !w.querySelector('.lvs1211')) w.classList.remove('lvc1211'); }); winObs.observe(w, { attributes: true, attributeFilter: ['hidden'], childList: true, subtree: true }); }
}
const BUSY = '#win:not([hidden]), .mg1207, #ws1210, .mg-stage, [data-mg-open], #evs:not([hidden])';
const busy = () => { try { return !!document.querySelector(BUSY); } catch (e) { return false; } };
function bodyHtml(ev, c) {
  const k = ev.k, sp = K[k].sp, pv = prev(k);
  const lines = [`<div style="display:flex;align-items:center;gap:12px"><img src="img/${K[k].ic}.webp" alt="" style="width:84px;height:auto;flex:none"><p style="line-height:1.6;font-size:16px;margin:0">${esc(tr('body', cityN(c), shownName(k), tr('an_' + sp)))}</p></div>`];
  if (named(k)) lines.push(`<p style="color:#2a5a1a"><b>${esc(tr('named', tr(k + '_r'), oldName(k)))}</b></p>`);
  else if ((NAME_TECH[k] || []).length) { const t = TECH[NAME_TECH[k][0]] || TECH[NAME_TECH[k][1]]; lines.push(`<p class="sub" style="color:#7a5a20">${esc(tr('hint', t ? t.n : NAME_TECH[k][0]))}</p>`); }
  if (k === 'bse') lines.push(`<p class="sub">${esc(tr('bse_why'))}</p>`);
  lines.push(`<p class="sub">${esc(pv > 0 ? tr('guard', Math.round(pv * 100)) : tr('noguard'))}</p>`);
  return lines.join('');
}
function choices(ev, c) {
  const A = [{ id: 'iso', l: tr('c_iso') }];
  if (has('vet_vaccine')) A.push({ id: 'vac', l: tr('c_vac') });
  if (has('vet_cull')) A.push({ id: 'cull', l: tr('c_cull') });
  return A;
}
function vacCost(c) { return FX.vac.cost * Math.max(1, c.size || 1); }
function resolve(ev, ch) {
  const s = S(), c = G.cities[ev.cid]; if (!s || !c) return null;
  s.q = s.q.filter(x => x.id !== ev.id);
  let note = '';
  if (ch === 'vac') { const cost = vacCost(c); if ((+G.p.money || 0) < cost) { ch = 'iso'; note = tr('nomoney'); } else G.p.money -= cost; }
  const r = applyFx(c, ev, ch);
  if (ch === 'cull') s.cd[c.id] = mIdx() + CD_CULL;
  if (Math.random() < FX[ch].spread * (1 - 0.5 * prev(ev.k))) s.pend.push({ cid: c.id, k: ev.k, s: ev.s * 0.5, at: mIdx() + 1 });
  s.hist.push({ y: G.y, m: G.m, cid: c.id, k: ev.k, ch, s: +ev.s.toFixed(2), dm: r.dm, da: r.da, hf: +r.hf.toFixed(3) }); if (s.hist.length > 30) s.hist.splice(0, s.hist.length - 30);
  const res = (note ? note + ' ' : '') + tr('r_' + ch) + ' ' + fxLine(r);
  news('!' + cityN(c) + ' · ' + shownName(ev.k) + ' — ' + res);
  return { ch, r, text: res };
}
function openDlg(ev) {
  const c = G.cities[ev.cid]; if (!c || typeof openWin !== 'function') return false;
  const ch = choices(ev, c);
  const cost = has('vet_vaccine') ? `<p class="sub">${esc(tr('vac_cost', vacCost(c)))}</p>` : '';
  const btns = ch.map(x => `<button class="act" data-lv="${x.id}"><span>${esc(x.l)}</span></button>`).join(' ');
  openWin(tr('hdr'), `<div class="lvs1211">${bodyHtml(ev, c)}${cost}<p style="margin-top:10px"><b>${esc(tr('ask'))}</b></p><div class="acts" style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end">${btns}</div></div>`, w => {
    w.querySelectorAll('[data-lv]').forEach(b => b.addEventListener('click', () => {
      let out = null; try { out = resolve(ev, b.dataset.lv); } catch (e) { console.error('[livestock1211]', e); }
      if (out) openWin(tr('hdr'), `<div class="lvs1211"><p style="line-height:1.6">${esc(out.text)}</p><div class="acts" style="display:flex;justify-content:flex-end"><button class="act" data-lvok="1"><span>${esc(tr('ok'))}</span></button></div></div>`, w2 => {
        centerWin(); const o = w2.querySelector('[data-lvok]'); if (o) o.addEventListener('click', () => { try { closeWin(); } catch (e) { } try { refresh(); } catch (e) { } });
      });
      else { try { closeWin(); } catch (e) { } }
      try { refresh(); } catch (e) { }
    }));
  });
  centerWin(); ev.shown = 1;
  return true;
}
function showNext() {
  const s = S(); if (!s || !s.q.length || busy()) return false;
  if (document.getElementById('game') && document.getElementById('game').hidden) return false;
  return openDlg(s.q[0]);
}

/* ---------- 한 달 ---------- */
function outbreak(c, k, why) {
  const s = S(), ev = { id: (G.seq = (G.seq || 0) + 1) + '_lv', cid: c.id, k, s: +sev(k).toFixed(3), at: mIdx(), why: why || 'rnd' };
  s.cd[c.id] = mIdx() + CD_M; s.last = mIdx();
  if (c.owner === 'player') { s.q.push(ev); const hl = tr('body', cityN(c), shownName(k), tr('an_' + K[k].sp)); news('!' + hl); showNext(); }   // 알림(toast)은 결정 창과 겹쳐 noticeq 가 줄 세우므로 쓰지 않음 — 창이 곧 메시지
  else {
    const r = applyFx(c, ev, 'auto');
    s.hist.push({ y: G.y, m: G.m, cid: c.id, k, ch: 'auto', s: +ev.s.toFixed(2), dm: r.dm, da: r.da, hf: +r.hf.toFixed(3) }); if (s.hist.length > 30) s.hist.splice(0, s.hist.length - 30);
    const t = tr('body', cityN(c), shownName(k), tr('an_' + K[k].sp)) + ' ' + tr('r_auto', cityN(c)) + ' ' + fxLine(r);
    news(t); try { if (typeof toast === 'function') toast(t, 5200); } catch (e) { }
  }
  return ev;
}
function recover() {   // 깎인 가축 칸(자산 4)을 다달이 되돌림: 부족분 d → d×(1−REC_M), 0.3% 아래면 다 채움
  const s = S(); if (!s || !CFG.recover) return;
  for (const cid of Object.keys(s.rec)) {
    const c = G.cities[cid], d = +s.rec[cid] || 0, w = c && c.wl;
    if (!w || !w.v || w.v.length !== 360 || d <= 0 || d >= 1) { delete s.rec[cid]; continue; }
    const nd = d < 0.003 ? 0 : d * (1 - REC_M), mul = (1 - nd) / (1 - d);
    for (let k = 0; k < 12; k++) for (let j = 0; j < 5; j++) { const i = (k * 5 + j) * 6 + 4; w.v[i] = Math.round(w.v[i] * mul * 1e4) / 1e4; }
    if (nd) s.rec[cid] = +nd.toFixed(5); else delete s.rec[cid];
  }
}
function tick() {
  const s = S(); if (!s) return null; const now = mIdx(); s.ticks = (s.ticks || 0) + 1;
  try { recover(); } catch (e) { console.error('[livestock1211] recover', e); }
  if (!CFG.outbreaks) return null;
  // 번짐(앞서 격리·백신으로 다 막지 못한 것)
  for (const p of s.pend.slice()) if (p.at <= now) {
    s.pend.splice(s.pend.indexOf(p), 1); const c = G.cities[p.cid]; if (!c) continue;
    const r = applyFx(c, { s: p.s }, 'iso'); news('!' + tr('spread', cityN(c), shownName(p.k)) + ' ' + fxLine(r));
  }
  // 오래 미룬 결정은 관아가 격리
  for (const ev of s.q.slice()) if (now - ev.at >= Q_MAX_M) resolve(ev, 'iso');
  if (now - s.last < GAP_M) return null;
  const y = yearF(); let fired = null;
  for (const c of eligible()) {
    if ((s.cd[c.id] || -1) > now) continue;
    const P = probs(c, y); let tot = 0; for (const k in P) tot += P[k];
    if (Math.random() >= tot) continue;
    let r = Math.random() * tot, kk = 'gen'; for (const k in P) { r -= P[k]; if (r <= 0) { kk = k; break; } }
    fired = outbreak(c, kk); break;   // 한 달에 한 곳
  }
  return fired;
}

/* monthly 덧씌움 (nanbong1208 과 같은 방식: Promise 면 뒤에) */
if (typeof monthly === 'function') {
  const _mo = monthly;
  window.monthly = monthly = function () {
    const out = _mo.apply(this, arguments);
    const post = () => { try { tick(); } catch (e) { console.error('[livestock1211]', e); } };
    if (out && typeof out.then === 'function') return out.then(v => { post(); return v; });
    post(); return out;
  };
}
// 창이 닫히면 미뤄 둔 결정 창을 띄움
setInterval(() => { try { if (hasG()) showNext(); } catch (e) { } }, 2000);

window.Livestock1211 = {
  K, FX, NAME_TECH, OLD_VET, TX, BASE, PEAK_A, CFG, REC_M, recover,
  state: S, tick, probs, prev, herd, herdMul, named, shownName, oldName,
  force(k, cid) { const c = G.cities[cid || G.p.city]; if (!c || !K[k]) return null; return outbreak(c, k, 'force'); },
  resolve(ch) { const s = S(); return s && s.q.length ? resolve(s.q[0], ch) : null; },
  showNext, body: (ev) => bodyHtml(ev, G.cities[ev.cid]), tr
};
})();
