/* ==== physzoo1211.js (설계2 지시 → 워커, 2026-12-11) — 생리학자 「동물 요청 · 연구실」 ====
   설계: D:\조선입지전_새프로젝트\설계2\731퀘스트_1211\생리학자_동물실험_의뢰_설계서.md (오너 정정 12/11: 동물원은 동물을 내줄 뿐, 실험은 생리학자 연구실에서 직접)
   흐름: 요청(종류·마릿수·제안 값) → 상대가 승낙/일부 승낙/거절(값·관계·가진 동물 수, 이유를 글로) → 며칠 뒤 연구실 도착 → 연구실에서 실험(주제) → 연구점·의학 효과.
   - 동물: 쥐·토끼·닭·개구리만(오너 12/11). 글만(그림·소리·이모지 없음). 숨기기 설정 칸 없음.
   - 상대: 동물원(건물 id 'zoo', navy.js zooTowns) — 1909년 전에는 잠김 + 근거 문구(창경원 동물원 1909).
     지금 고을에 동물원이 없으면 가장 가까운 다른 고을 동물원(운반 기간 + 운반비). 축산학자·조련사, 사냥꾼(토끼·개구리)은 어느 시대나.
   - 연구점 → PHYSZOO1211.evBonus()(731 「증거 판별」) · medBonus()(치료 %). 저장 G.p.physzoo1211(옛 저장엔 없음 → 기본값).
   - 대학원생(grad1211.js)이 있으면 실험 성공률 + GRAD1211.add('research','physio'), 일수 ÷ mul('speed','physio'), 끝나면 GRAD1211.work.
   - 글: 아래 표 TX(파이프 26칸, 없는 칸은 영어). 숫자는 PHYSZOO_TUNE 한 곳(시험 뒤 조정 가능). 체험판에서는 아무것도 하지 않음. 끄기: ?physzoo=0 */
(function () {
  'use strict';
  try { if (/[?&]physzoo=0/.test(location.search)) return; } catch (e) { }
  if (window.PHYSZOO1211 || window.DEMO) return;

  const TUNE = window.PHYSZOO_TUNE = {
    job: 'physio', zooYear: 1909,
    sp: { rat: { p: 2, d: 1, rp: 1 }, rabbit: { p: 5, d: 2, rp: 2 }, chicken: { p: 4, d: 2, rp: 2 }, frog: { p: 1, d: 1, rp: 1 } },
    src: { zoo: { pm: 1.10, dm: 0.8, sp: ['rat', 'rabbit', 'chicken', 'frog'], arrive: 2, stock: { rat: 20, rabbit: 8, chicken: 10, frog: 15 } },
      breeder: { pm: 0.9, dm: 1, sp: ['rat', 'rabbit', 'chicken', 'frog'], arrive: 3, stock: { rat: 12, rabbit: 6, chicken: 8, frog: 10 } },
      hunter: { pm: 0.9, dm: 1, sp: ['rabbit', 'frog'], arrive: 3, stock: { rabbit: 5, frog: 10 } } },
    farDays: 3, farFee: 10, offer: [0.8, 1, 1.3], maxN: 10,
    relStart: 50, relUp: 3, relHigh: 2, relDownLow: 2, relMin: 20, lowNeed: 60,
    slots: 2, slotRp: [30, 80], failP: 0.12, careFee: 0.1, regen: 0.25,
    medPer: 10, medMax: 15, evPer: 30, evMax: 3
  };
  const SPS = ['rat', 'rabbit', 'chicken', 'frog'];
  const TOPICS = [1, 2, 3, 4, 5];

  /* ---------- 글 (ko|en|ja|zh-CN|zh-TW|es|pt|de|fr|ru|vi|id|tr|pl|it|uk|th|ar|+새 8개는 영어) ---------- */
  const TX = window.PHYS_TXT = {
    "phys.zoo.title": "동물 요청 · 연구실|Animal requests · Lab|動物の依頼・研究室|动物申领 · 实验室|動物申領 · 實驗室|Pedir animales · Laboratorio|Pedir animais · Laboratório|Tiere anfragen · Labor|Demander des animaux · Labo|Запрос животных · Лаборатория|Xin động vật · Phòng thí nghiệm|Minta hewan · Lab|Hayvan iste · Laboratuvar|Prośba o zwierzęta · Laboratorium|Richiesta animali · Laboratorio|Запит тварин · Лабораторія|ขอสัตว์ · ห้องทดลอง|طلب حيوانات · المختبر|Animal requests · Lab|Animal requests · Lab|Animal requests · Lab|Animal requests · Lab|Animal requests · Lab|Animal requests · Lab|Animal requests · Lab|Animal requests · Lab",
    "phys.zoo.desc": "쥐·토끼·닭·개구리를 받아 와 연구실에서 직접 실험한다. 동물원은 동물을 내줄 뿐 실험하지 않는다.|Get rats, rabbits, chickens and frogs and run the experiments yourself in your lab. The zoo only supplies the animals.|ネズミ・ウサギ・ニワトリ・カエルを受け取り、研究室で自ら実験する。動物園は動物を出すだけだ。|领来老鼠、兔子、鸡、青蛙，在自己的实验室亲自实验。动物园只提供动物。|領來老鼠、兔子、雞、青蛙，在自己的實驗室親自實驗。動物園只提供動物。|Consigue ratas, conejos, gallinas y ranas y experimenta tú en tu laboratorio. El zoo solo da los animales.|Consiga ratos, coelhos, galinhas e rãs e faça os experimentos no seu laboratório. O zoológico só fornece os animais.|Hole Ratten, Kaninchen, Hühner und Frösche und forsche selbst im Labor. Der Zoo liefert nur die Tiere.|Obtiens rats, lapins, poules et grenouilles et expérimente toi-même au labo. Le zoo ne fait que fournir les animaux.|Получи крыс, кроликов, кур и лягушек и проводи опыты сам в своей лаборатории. Зоопарк лишь даёт животных.|Nhận chuột, thỏ, gà, ếch rồi tự làm thí nghiệm ở phòng thí nghiệm. Sở thú chỉ cung cấp động vật.|Dapatkan tikus, kelinci, ayam, dan katak lalu bereksperimen sendiri di lab. Kebun binatang hanya menyediakan hewan.|Fare, tavşan, tavuk ve kurbağa al, deneyleri laboratuvarında kendin yap. Hayvanat bahçesi yalnızca hayvan verir.|Zdobądź szczury, króliki, kury i żaby i badaj sam w swoim laboratorium. Zoo tylko dostarcza zwierzęta.|Ottieni ratti, conigli, galline e rane e fai gli esperimenti tu nel laboratorio. Lo zoo fornisce solo gli animali.|Отримай щурів, кролів, курей і жаб та проводь досліди сам у лабораторії. Зоопарк лише дає тварин.|รับหนู กระต่าย ไก่ และกบมาทดลองเองในห้องทดลอง สวนสัตว์เพียงจัดหาสัตว์ให้|احصل على فئران وأرانب ودجاج وضفادع وأجرِ التجارب بنفسك في مختبرك. حديقة الحيوان توفّر الحيوانات فقط.|Get rats, rabbits, chickens and frogs and run the experiments yourself in your lab. The zoo only supplies the animals.|Get rats, rabbits, chickens and frogs and run the experiments yourself in your lab. The zoo only supplies the animals.|Get rats, rabbits, chickens and frogs and run the experiments yourself in your lab. The zoo only supplies the animals.|Get rats, rabbits, chickens and frogs and run the experiments yourself in your lab. The zoo only supplies the animals.|Get rats, rabbits, chickens and frogs and run the experiments yourself in your lab. The zoo only supplies the animals.|Get rats, rabbits, chickens and frogs and run the experiments yourself in your lab. The zoo only supplies the animals.|Get rats, rabbits, chickens and frogs and run the experiments yourself in your lab. The zoo only supplies the animals.|Get rats, rabbits, chickens and frogs and run the experiments yourself in your lab. The zoo only supplies the animals.",
    "phys.btn.ok": "요청하기|Send request|依頼する|提交申领|提交申領|Pedir|Pedir|Anfragen|Demander|Запросить|Gửi yêu cầu|Kirim permintaan|İste|Poproś|Richiedi|Запитати|ส่งคำขอ|أرسل الطلب|Send request|Send request|Send request|Send request|Send request|Send request|Send request|Send request",
    "phys.btn.cancel": "닫기|Close|閉じる|关闭|關閉|Cerrar|Fechar|Schließen|Fermer|Закрыть|Đóng|Tutup|Kapat|Zamknij|Chiudi|Закрити|ปิด|إغلاق|Close|Close|Close|Close|Close|Close|Close|Close",
    "phys.btn.exp": "실험 시작|Start experiment|実験開始|开始实验|開始實驗|Empezar experimento|Iniciar experimento|Versuch starten|Lancer l’expérience|Начать опыт|Bắt đầu thí nghiệm|Mulai eksperimen|Deneyi başlat|Rozpocznij badanie|Avvia esperimento|Почати дослід|เริ่มการทดลอง|ابدأ التجربة|Start experiment|Start experiment|Start experiment|Start experiment|Start experiment|Start experiment|Start experiment|Start experiment",
    "phys.btn.return": "돌려보내기|Send back|返す|送回|送回|Devolver|Devolver|Zurückgeben|Rendre|Вернуть|Trả lại|Kembalikan|Geri gönder|Odeślij|Restituisci|Повернути|ส่งคืน|أعِدها|Send back|Send back|Send back|Send back|Send back|Send back|Send back|Send back",
    "phys.animal.rat": "쥐|Rat|ネズミ|老鼠|老鼠|Rata|Rato|Ratte|Rat|Крыса|Chuột|Tikus|Fare|Szczur|Ratto|Щур|หนู|فأر|Rat|Rat|Rat|Rat|Rat|Rat|Rat|Rat",
    "phys.animal.rabbit": "토끼|Rabbit|ウサギ|兔子|兔子|Conejo|Coelho|Kaninchen|Lapin|Кролик|Thỏ|Kelinci|Tavşan|Królik|Coniglio|Кріль|กระต่าย|أرنب|Rabbit|Rabbit|Rabbit|Rabbit|Rabbit|Rabbit|Rabbit|Rabbit",
    "phys.animal.chicken": "닭|Chicken|ニワトリ|鸡|雞|Gallina|Galinha|Huhn|Poule|Курица|Gà|Ayam|Tavuk|Kura|Gallina|Курка|ไก่|دجاجة|Chicken|Chicken|Chicken|Chicken|Chicken|Chicken|Chicken|Chicken",
    "phys.animal.frog": "개구리|Frog|カエル|青蛙|青蛙|Rana|Rã|Frosch|Grenouille|Лягушка|Ếch|Katak|Kurbağa|Żaba|Rana|Жаба|กบ|ضفدع|Frog|Frog|Frog|Frog|Frog|Frog|Frog|Frog",
    "phys.src.zoo": "동물원 · {0}|Zoo · {0}|動物園・{0}|动物园·{0}|動物園·{0}|Zoo · {0}|Zoológico · {0}|Zoo · {0}|Zoo · {0}|Зоопарк · {0}|Sở thú · {0}|Kebun binatang · {0}|Hayvanat bahçesi · {0}|Zoo · {0}|Zoo · {0}|Зоопарк · {0}|สวนสัตว์ · {0}|حديقة الحيوان · {0}|Zoo · {0}|Zoo · {0}|Zoo · {0}|Zoo · {0}|Zoo · {0}|Zoo · {0}|Zoo · {0}|Zoo · {0}",
    "phys.src.breeder": "축산학자·조련사|Breeder or trainer|畜産学者・調教師|畜牧学者、驯兽师|畜牧學者、馴獸師|Criador o adiestrador|Criador ou treinador|Züchter oder Tiertrainer|Éleveur ou dresseur|Животновод или дрессировщик|Nhà chăn nuôi, người huấn luyện|Peternak atau pelatih|Yetiştirici veya eğitmen|Hodowca lub treser|Allevatore o addestratore|Тваринник або дресирувальник|นักปศุสัตว์·ผู้ฝึกสัตว์|مربٍّ أو مدرّب|Breeder or trainer|Breeder or trainer|Breeder or trainer|Breeder or trainer|Breeder or trainer|Breeder or trainer|Breeder or trainer|Breeder or trainer",
    "phys.src.hunter": "사냥꾼 · 토끼·개구리|Hunter · rabbits, frogs|猟師・ウサギ・カエル|猎人·兔、蛙|獵人·兔、蛙|Cazador · conejos, ranas|Caçador · coelhos, rãs|Jäger · Kaninchen, Frösche|Chasseur · lapins, grenouilles|Охотник · кролики, лягушки|Thợ săn · thỏ, ếch|Pemburu · kelinci, katak|Avcı · tavşan, kurbağa|Myśliwy · króliki, żaby|Cacciatore · conigli, rane|Мисливець · кролі, жаби|นายพราน · กระต่าย กบ|صياد · أرانب، ضفادع|Hunter · rabbits, frogs|Hunter · rabbits, frogs|Hunter · rabbits, frogs|Hunter · rabbits, frogs|Hunter · rabbits, frogs|Hunter · rabbits, frogs|Hunter · rabbits, frogs|Hunter · rabbits, frogs",
    "phys.era.lock": "동물원 잠김 — 한국 첫 근대 동물원은 1909년 문을 연 창경원 동물원이다. 그 전에는 축산학자·조련사·사냥꾼에게서 사 온다.|Zoo locked — Korea’s first modern zoo was the Changgyeongwon Zoo, opened in 1909. Before then, buy from breeders, trainers or hunters.|動物園未解放— 朝鮮初の近代動物園は1909年開園の昌慶苑動物園。それまでは畜産学者・調教師・猟師から買う。|动物园未开放——朝鲜半岛第一座近代动物园是1909年开园的昌庆苑动物园。在此之前，向畜牧学者、驯兽师、猎人购买。|動物園未開放——朝鮮半島第一座近代動物園是1909年開園的昌慶苑動物園。在此之前，向畜牧學者、馴獸師、獵人購買。|Zoo bloqueado: el primer zoo moderno de Corea fue el de Changgyeongwon, abierto en 1909. Antes, compra a criadores, adiestradores o cazadores.|Zoológico bloqueado — o primeiro zoológico moderno da Coreia foi o de Changgyeongwon, aberto em 1909. Antes disso, compre de criadores, treinadores ou caçadores.|Zoo gesperrt – Koreas erster moderner Zoo war der 1909 eröffnete Changgyeongwon-Zoo. Davor kaufst du bei Züchtern, Trainern oder Jägern.|Zoo verrouillé — le premier zoo moderne de Corée fut celui de Changgyeongwon, ouvert en 1909. Avant, achète aux éleveurs, dresseurs ou chasseurs.|Зоопарк закрыт — первый современный зоопарк Кореи, Чхангёнвон, открылся в 1909 году. До этого покупай у животноводов, дрессировщиков или охотников.|Sở thú khóa — sở thú hiện đại đầu tiên của Hàn Quốc là Sở thú Changgyeongwon, mở năm 1909. Trước đó, mua từ nhà chăn nuôi, người huấn luyện hoặc thợ săn.|Kebun binatang terkunci — kebun binatang modern pertama Korea adalah Changgyeongwon, dibuka 1909. Sebelumnya, beli dari peternak, pelatih, atau pemburu.|Hayvanat bahçesi kilitli — Kore’nin ilk modern hayvanat bahçesi 1909’da açılan Changgyeongwon’dur. Öncesinde yetiştirici, eğitmen veya avcılardan al.|Zoo zablokowane — pierwszym nowoczesnym zoo w Korei było zoo Changgyeongwon otwarte w 1909 roku. Wcześniej kupuj od hodowców, treserów lub myśliwych.|Zoo bloccato: il primo zoo moderno della Corea fu quello di Changgyeongwon, aperto nel 1909. Prima, compra da allevatori, addestratori o cacciatori.|Зоопарк закрито — перший сучасний зоопарк Кореї, Чханґьонвон, відкрили 1909 року. До того купуй у тваринників, дресирувальників чи мисливців.|สวนสัตว์ ล็อก — สวนสัตว์สมัยใหม่แห่งแรกของเกาหลีคือสวนสัตว์ชังกย็องวอน เปิดปี 1909 ก่อนหน้านั้นซื้อจากนักปศุสัตว์ ผู้ฝึกสัตว์ หรือนายพราน|حديقة الحيوان مقفلة — أول حديقة حيوان حديثة في كوريا هي حديقة تشانغغيونغوون التي افتُتحت عام 1909. قبل ذلك اشترِ من المربين أو المدربين أو الصيادين.|Zoo locked — Korea’s first modern zoo was the Changgyeongwon Zoo, opened in 1909. Before then, buy from breeders, trainers or hunters.|Zoo locked — Korea’s first modern zoo was the Changgyeongwon Zoo, opened in 1909. Before then, buy from breeders, trainers or hunters.|Zoo locked — Korea’s first modern zoo was the Changgyeongwon Zoo, opened in 1909. Before then, buy from breeders, trainers or hunters.|Zoo locked — Korea’s first modern zoo was the Changgyeongwon Zoo, opened in 1909. Before then, buy from breeders, trainers or hunters.|Zoo locked — Korea’s first modern zoo was the Changgyeongwon Zoo, opened in 1909. Before then, buy from breeders, trainers or hunters.|Zoo locked — Korea’s first modern zoo was the Changgyeongwon Zoo, opened in 1909. Before then, buy from breeders, trainers or hunters.|Zoo locked — Korea’s first modern zoo was the Changgyeongwon Zoo, opened in 1909. Before then, buy from breeders, trainers or hunters.|Zoo locked — Korea’s first modern zoo was the Changgyeongwon Zoo, opened in 1909. Before then, buy from breeders, trainers or hunters.",
    "phys.nozoo": "아직 동물원이 있는 고을이 없다.|No town has a zoo yet.|まだ動物園のある町がない。|还没有哪个城镇有动物园。|還沒有哪個城鎮有動物園。|Aún ningún pueblo tiene zoo.|Nenhuma cidade tem zoológico ainda.|Noch hat keine Stadt einen Zoo.|Aucune ville n’a encore de zoo.|Пока ни в одном городе нет зоопарка.|Chưa thị trấn nào có sở thú.|Belum ada kota yang punya kebun binatang.|Henüz hayvanat bahçesi olan kasaba yok.|Żadne miasto nie ma jeszcze zoo.|Nessuna città ha ancora uno zoo.|Поки жодне місто не має зоопарку.|ยังไม่มีเมืองใดมีสวนสัตว์|لا توجد بعد بلدة فيها حديقة حيوان.|No town has a zoo yet.|No town has a zoo yet.|No town has a zoo yet.|No town has a zoo yet.|No town has a zoo yet.|No town has a zoo yet.|No town has a zoo yet.|No town has a zoo yet.",
    "phys.far": "다른 고을 · 운반 +{0}일 · 운반비 {1}냥|Another town · +{0} days transport · fee {1} nyang|他の町・輸送 +{0}日・運賃 {1}両|外地 · 运输 +{0}天 · 运费 {1}两|外地 · 運輸 +{0}天 · 運費 {1}兩|Otro pueblo · +{0} días de transporte · {1} nyang|Outra cidade · +{0} dias de transporte · {1} nyang|Andere Stadt · +{0} Tage Transport · {1} Nyang|Autre ville · +{0} jours de transport · {1} nyang|Другой город · +{0} дн. перевозки · {1} нян|Thị trấn khác · +{0} ngày vận chuyển · {1} nyang|Kota lain · +{0} hari angkut · {1} nyang|Başka kasaba · +{0} gün taşıma · {1} nyang|Inne miasto · +{0} dni transportu · {1} nyang|Altra città · +{0} giorni di trasporto · {1} nyang|Інше місто · +{0} дн. перевезення · {1} нян|เมืองอื่น · ขนส่ง +{0} วัน · ค่าขนส่ง {1} นยัง|بلدة أخرى · نقل +{0} أيام · أجرة {1} نيانغ|Another town · +{0} days transport · fee {1} nyang|Another town · +{0} days transport · fee {1} nyang|Another town · +{0} days transport · fee {1} nyang|Another town · +{0} days transport · fee {1} nyang|Another town · +{0} days transport · fee {1} nyang|Another town · +{0} days transport · fee {1} nyang|Another town · +{0} days transport · fee {1} nyang|Another town · +{0} days transport · fee {1} nyang",
    "phys.lbl.src": "상대|From|相手|对象|對象|Proveedor|Fornecedor|Bezugsquelle|Fournisseur|Поставщик|Nguồn|Sumber|Kaynak|Dostawca|Fornitore|Постачальник|แหล่ง|المصدر|From|From|From|From|From|From|From|From",
    "phys.lbl.kind": "종류|Kind|種類|种类|種類|Tipo|Tipo|Art|Espèce|Вид|Loài|Jenis|Tür|Gatunek|Specie|Вид|ชนิด|النوع|Kind|Kind|Kind|Kind|Kind|Kind|Kind|Kind",
    "phys.lbl.n": "마릿수|How many|匹数|数量|數量|Cantidad|Quantidade|Anzahl|Nombre|Сколько|Số con|Jumlah|Adet|Liczba|Quanti|Скільки|จำนวน|العدد|How many|How many|How many|How many|How many|How many|How many|How many",
    "phys.lbl.price": "제안 값|Your offer|提示額|出价|出價|Oferta|Oferta|Angebot|Offre|Предложение|Giá đề nghị|Tawaran|Teklif|Oferta|Offerta|Пропозиція|ราคาที่เสนอ|عرضك|Your offer|Your offer|Your offer|Your offer|Your offer|Your offer|Your offer|Your offer",
    "phys.total": "합계 {0}냥|Total {0} nyang|合計 {0}両|合计 {0}两|合計 {0}兩|Total {0} nyang|Total {0} nyang|Gesamt {0} Nyang|Total {0} nyang|Итого {0} нян|Tổng {0} nyang|Total {0} nyang|Toplam {0} nyang|Razem {0} nyang|Totale {0} nyang|Разом {0} нян|รวม {0} นยัง|المجموع {0} نيانغ|Total {0} nyang|Total {0} nyang|Total {0} nyang|Total {0} nyang|Total {0} nyang|Total {0} nyang|Total {0} nyang|Total {0} nyang",
    "phys.offer.0": "깎아서|Haggle|値切る|压价|壓價|Regatear|Pechinchar|Handeln|Marchander|Торговаться|Mặc cả|Menawar|Pazarlık|Targuj się|Contratta|Торгуватися|ต่อราคา|مساومة|Haggle|Haggle|Haggle|Haggle|Haggle|Haggle|Haggle|Haggle",
    "phys.offer.1": "제값|Fair price|適正価格|按价|按價|Precio justo|Preço justo|Fairer Preis|Prix juste|Честная цена|Giá phải chăng|Harga wajar|Adil fiyat|Uczciwa cena|Prezzo giusto|Чесна ціна|ราคายุติธรรม|سعر عادل|Fair price|Fair price|Fair price|Fair price|Fair price|Fair price|Fair price|Fair price",
    "phys.offer.2": "넉넉히|Generous|多めに|多给些|多給些|Generoso|Generoso|Großzügig|Généreux|Щедро|Hào phóng|Murah hati|Cömert|Hojnie|Generoso|Щедро|ให้เยอะ|بسخاء|Generous|Generous|Generous|Generous|Generous|Generous|Generous|Generous",
    "phys.ans.ok": "승낙: {0} {1}마리, {2}일 뒤 도착|Accepted: {1} × {0}, arriving in {2} days|承諾：{0} {1}匹、{2}日後に到着|同意：{0} {1}只，{2}天后到达|同意：{0} {1}隻，{2}天後到達|Aceptado: {1} × {0}, llegan en {2} días|Aceito: {1} × {0}, chegam em {2} dias|Angenommen: {1} × {0}, Ankunft in {2} Tagen|Accepté : {1} × {0}, arrivée dans {2} jours|Согласие: {0} ×{1}, прибудут через {2} дн.|Đồng ý: {1} con {0}, tới sau {2} ngày|Diterima: {1} × {0}, tiba dalam {2} hari|Kabul: {1} × {0}, {2} gün sonra gelir|Zgoda: {1} × {0}, dotrą za {2} dni|Accettato: {1} × {0}, arrivo tra {2} giorni|Згода: {0} ×{1}, прибудуть за {2} дн.|ตกลง: {0} {1} ตัว ถึงในอีก {2} วัน|قُبل: {1} × {0}، تصل بعد {2} أيام|Accepted: {1} × {0}, arriving in {2} days|Accepted: {1} × {0}, arriving in {2} days|Accepted: {1} × {0}, arriving in {2} days|Accepted: {1} × {0}, arriving in {2} days|Accepted: {1} × {0}, arriving in {2} days|Accepted: {1} × {0}, arriving in {2} days|Accepted: {1} × {0}, arriving in {2} days|Accepted: {1} × {0}, arriving in {2} days",
    "phys.ans.part": "일부 승낙: {1}마리만 내줄 수 있다, {0}, {2}일 뒤 도착|Partly accepted: only {1} × {0} available, arriving in {2} days|一部承諾：{0}は{1}匹だけ、{2}日後に到着|部分同意：{0}只能给{1}只，{2}天后到达|部分同意：{0}只能給{1}隻，{2}天後到達|Aceptado en parte: solo {1} × {0}, llegan en {2} días|Aceito em parte: só {1} × {0}, chegam em {2} dias|Teilweise angenommen: nur {1} × {0}, Ankunft in {2} Tagen|Accepté en partie : seulement {1} × {0}, arrivée dans {2} jours|Частично: только {0} ×{1}, прибудут через {2} дн.|Đồng ý một phần: chỉ {1} con {0}, tới sau {2} ngày|Diterima sebagian: hanya {1} × {0}, tiba dalam {2} hari|Kısmen kabul: yalnızca {1} × {0}, {2} gün sonra gelir|Częściowa zgoda: tylko {1} × {0}, dotrą za {2} dni|Accettato in parte: solo {1} × {0}, arrivo tra {2} giorni|Частково: лише {0} ×{1}, прибудуть за {2} дн.|ตกลงบางส่วน: {0} ได้เพียง {1} ตัว ถึงในอีก {2} วัน|قُبل جزئيًا: {1} فقط × {0}، تصل بعد {2} أيام|Partly accepted: only {1} × {0} available, arriving in {2} days|Partly accepted: only {1} × {0} available, arriving in {2} days|Partly accepted: only {1} × {0} available, arriving in {2} days|Partly accepted: only {1} × {0} available, arriving in {2} days|Partly accepted: only {1} × {0} available, arriving in {2} days|Partly accepted: only {1} × {0} available, arriving in {2} days|Partly accepted: only {1} × {0} available, arriving in {2} days|Partly accepted: only {1} × {0} available, arriving in {2} days",
    "phys.ans.price": "거절: 값이 모자란다.|Refused: the price is too low.|断られた：値段が足りない。|拒绝：价钱不够。|拒絕：價錢不夠。|Rechazado: el precio es bajo.|Recusado: o preço é baixo.|Abgelehnt: der Preis ist zu niedrig.|Refusé : le prix est trop bas.|Отказ: слишком низкая цена.|Từ chối: giá quá thấp.|Ditolak: harganya terlalu rendah.|Reddedildi: fiyat düşük.|Odmowa: za niska cena.|Rifiutato: prezzo troppo basso.|Відмова: надто низька ціна.|ปฏิเสธ: ราคาต่ำเกินไป|مرفوض: السعر منخفض.|Refused: the price is too low.|Refused: the price is too low.|Refused: the price is too low.|Refused: the price is too low.|Refused: the price is too low.|Refused: the price is too low.|Refused: the price is too low.|Refused: the price is too low.",
    "phys.ans.rel": "거절: 아직 서로 믿음이 부족하다.|Refused: there is not enough trust between you yet.|断られた：まだ信頼が足りない。|拒绝：彼此还不够信任。|拒絕：彼此還不夠信任。|Rechazado: aún no hay suficiente confianza.|Recusado: ainda falta confiança.|Abgelehnt: noch zu wenig Vertrauen.|Refusé : pas encore assez de confiance.|Отказ: пока мало доверия.|Từ chối: chưa đủ tin tưởng.|Ditolak: belum cukup saling percaya.|Reddedildi: henüz yeterli güven yok.|Odmowa: za mało zaufania.|Rifiutato: non c’è ancora abbastanza fiducia.|Відмова: поки мало довіри.|ปฏิเสธ: ยังไว้ใจกันไม่พอ|مرفوض: الثقة بينكما غير كافية بعد.|Refused: there is not enough trust between you yet.|Refused: there is not enough trust between you yet.|Refused: there is not enough trust between you yet.|Refused: there is not enough trust between you yet.|Refused: there is not enough trust between you yet.|Refused: there is not enough trust between you yet.|Refused: there is not enough trust between you yet.|Refused: there is not enough trust between you yet.",
    "phys.ans.stock": "거절: 내줄 동물이 모자란다.|Refused: not enough animals to spare.|断られた：出せる動物が足りない。|拒绝：能给的动物不够。|拒絕：能給的動物不夠。|Rechazado: no hay animales suficientes.|Recusado: não há animais suficientes.|Abgelehnt: nicht genug Tiere.|Refusé : pas assez d’animaux.|Отказ: не хватает животных.|Từ chối: không đủ động vật.|Ditolak: hewan tidak cukup.|Reddedildi: yeterli hayvan yok.|Odmowa: za mało zwierząt.|Rifiutato: non ci sono abbastanza animali.|Відмова: бракує тварин.|ปฏิเสธ: สัตว์ไม่พอ|مرفوض: لا توجد حيوانات كافية.|Refused: not enough animals to spare.|Refused: not enough animals to spare.|Refused: not enough animals to spare.|Refused: not enough animals to spare.|Refused: not enough animals to spare.|Refused: not enough animals to spare.|Refused: not enough animals to spare.|Refused: not enough animals to spare.",
    "phys.ans.money": "돈이 모자라다.|Not enough money.|お金が足りない。|钱不够。|錢不夠。|No tienes suficiente dinero.|Dinheiro insuficiente.|Nicht genug Geld.|Pas assez d’argent.|Не хватает денег.|Không đủ tiền.|Uang tidak cukup.|Yeterli para yok.|Za mało pieniędzy.|Soldi insufficienti.|Бракує грошей.|เงินไม่พอ|المال غير كافٍ.|Not enough money.|Not enough money.|Not enough money.|Not enough money.|Not enough money.|Not enough money.|Not enough money.|Not enough money.",
    "phys.arrive": "{0} {1}마리가 연구실에 도착했다.|{1} × {0} arrived at the lab.|{0}{1}匹が研究室に届いた。|{1}只{0}送到了实验室。|{1}隻{0}送到了實驗室。|Llegaron al laboratorio {1} × {0}.|Chegaram ao laboratório {1} × {0}.|{1} × {0} sind im Labor angekommen.|{1} × {0} sont arrivés au labo.|В лабораторию прибыли: {0} ×{1}.|{1} con {0} đã tới phòng thí nghiệm.|{1} × {0} tiba di lab.|Laboratuvara {1} × {0} geldi.|Do laboratorium dotarło {1} × {0}.|Sono arrivati in laboratorio {1} × {0}.|До лабораторії прибули: {0} ×{1}.|{0} {1} ตัวมาถึงห้องทดลองแล้ว|وصل {1} × {0} إلى المختبر.|{1} × {0} arrived at the lab.|{1} × {0} arrived at the lab.|{1} × {0} arrived at the lab.|{1} × {0} arrived at the lab.|{1} × {0} arrived at the lab.|{1} × {0} arrived at the lab.|{1} × {0} arrived at the lab.|{1} × {0} arrived at the lab.",
    "phys.lab": "연구실 동물|Animals in the lab|研究室の動物|实验室里的动物|實驗室裡的動物|Animales en el laboratorio|Animais no laboratório|Tiere im Labor|Animaux du labo|Животные в лаборатории|Động vật trong phòng thí nghiệm|Hewan di lab|Laboratuvardaki hayvanlar|Zwierzęta w laboratorium|Animali in laboratorio|Тварини в лабораторії|สัตว์ในห้องทดลอง|حيوانات المختبر|Animals in the lab|Animals in the lab|Animals in the lab|Animals in the lab|Animals in the lab|Animals in the lab|Animals in the lab|Animals in the lab",
    "phys.labNone": "연구실에 동물이 없다.|No animals in the lab.|研究室に動物はいない。|实验室里没有动物。|實驗室裡沒有動物。|No hay animales en el laboratorio.|Não há animais no laboratório.|Keine Tiere im Labor.|Aucun animal au labo.|В лаборатории нет животных.|Phòng thí nghiệm chưa có động vật.|Tidak ada hewan di lab.|Laboratuvarda hayvan yok.|Brak zwierząt w laboratorium.|Nessun animale in laboratorio.|У лабораторії немає тварин.|ไม่มีสัตว์ในห้องทดลอง|لا حيوانات في المختبر.|No animals in the lab.|No animals in the lab.|No animals in the lab.|No animals in the lab.|No animals in the lab.|No animals in the lab.|No animals in the lab.|No animals in the lab.",
    "phys.wait": "오는 중|On the way|到着待ち|运送中|運送中|En camino|A caminho|Unterwegs|En route|В пути|Đang tới|Dalam perjalanan|Yolda|W drodze|In arrivo|У дорозі|กำลังมา|في الطريق|On the way|On the way|On the way|On the way|On the way|On the way|On the way|On the way",
    "phys.days": "{0}일 남음|{0} days left|残り{0}日|还剩{0}天|還剩{0}天|Faltan {0} días|Faltam {0} dias|Noch {0} Tage|{0} jours restants|Осталось {0} дн.|Còn {0} ngày|Sisa {0} hari|{0} gün kaldı|Zostało {0} dni|Mancano {0} giorni|Залишилось {0} дн.|เหลือ {0} วัน|متبقٍّ {0} أيام|{0} days left|{0} days left|{0} days left|{0} days left|{0} days left|{0} days left|{0} days left|{0} days left",
    "phys.exp.on": "실험 중: {0}|Experiment: {0}|実験中：{0}|实验中：{0}|實驗中：{0}|Experimento: {0}|Experimento: {0}|Versuch: {0}|Expérience : {0}|Опыт: {0}|Đang thí nghiệm: {0}|Eksperimen: {0}|Deney: {0}|Badanie: {0}|Esperimento: {0}|Дослід: {0}|กำลังทดลอง: {0}|تجربة: {0}|Experiment: {0}|Experiment: {0}|Experiment: {0}|Experiment: {0}|Experiment: {0}|Experiment: {0}|Experiment: {0}|Experiment: {0}",
    "phys.topic.1": "영양과 성장|Nutrition and growth|栄養と成長|营养与生长|營養與生長|Nutrición y crecimiento|Nutrição e crescimento|Ernährung und Wachstum|Nutrition et croissance|Питание и рост|Dinh dưỡng và tăng trưởng|Gizi dan pertumbuhan|Beslenme ve büyüme|Odżywianie i wzrost|Nutrizione e crescita|Харчування й ріст|โภชนาการและการเจริญเติบโต|التغذية والنمو|Nutrition and growth|Nutrition and growth|Nutrition and growth|Nutrition and growth|Nutrition and growth|Nutrition and growth|Nutrition and growth|Nutrition and growth",
    "phys.topic.2": "반사와 신경 관찰|Reflexes and nerves|反射と神経の観察|反射与神经观察|反射與神經觀察|Reflejos y nervios|Reflexos e nervos|Reflexe und Nerven|Réflexes et nerfs|Рефлексы и нервы|Phản xạ và thần kinh|Refleks dan saraf|Refleksler ve sinirler|Odruchy i nerwy|Riflessi e nervi|Рефлекси й нерви|ปฏิกิริยาสะท้อนและระบบประสาท|المنعكسات والأعصاب|Reflexes and nerves|Reflexes and nerves|Reflexes and nerves|Reflexes and nerves|Reflexes and nerves|Reflexes and nerves|Reflexes and nerves|Reflexes and nerves",
    "phys.topic.3": "소독과 상처 회복|Disinfection and healing|消毒と傷の回復|消毒与伤口愈合|消毒與傷口癒合|Desinfección y cicatrización|Desinfecção e cicatrização|Desinfektion und Heilung|Désinfection et cicatrisation|Дезинфекция и заживление|Sát trùng và lành vết thương|Disinfeksi dan penyembuhan|Dezenfeksiyon ve iyileşme|Dezynfekcja i gojenie|Disinfezione e guarigione|Дезінфекція й загоєння|การฆ่าเชื้อและการหายของแผล|التعقيم والتئام الجروح|Disinfection and healing|Disinfection and healing|Disinfection and healing|Disinfection and healing|Disinfection and healing|Disinfection and healing|Disinfection and healing|Disinfection and healing",
    "phys.topic.4": "위생과 감염 예방|Hygiene and infection prevention|衛生と感染予防|卫生与防感染|衛生與防感染|Higiene y prevención de infecciones|Higiene e prevenção de infecções|Hygiene und Infektionsschutz|Hygiène et prévention des infections|Гигиена и профилактика инфекций|Vệ sinh và phòng nhiễm trùng|Kebersihan dan pencegahan infeksi|Hijyen ve enfeksiyon önleme|Higiena i zapobieganie zakażeniom|Igiene e prevenzione delle infezioni|Гігієна й запобігання інфекціям|สุขอนามัยและการป้องกันการติดเชื้อ|النظافة والوقاية من العدوى|Hygiene and infection prevention|Hygiene and infection prevention|Hygiene and infection prevention|Hygiene and infection prevention|Hygiene and infection prevention|Hygiene and infection prevention|Hygiene and infection prevention|Hygiene and infection prevention",
    "phys.topic.5": "약재 효능|Effects of medicinal herbs|薬材の効き目|药材功效|藥材功效|Efecto de las hierbas|Efeito das ervas|Wirkung von Heilkräutern|Effets des plantes médicinales|Действие лекарственных трав|Công dụng dược liệu|Khasiat obat herbal|Şifalı otların etkisi|Działanie ziół leczniczych|Effetti delle erbe medicinali|Дія лікарських трав|สรรพคุณสมุนไพร|فعالية الأعشاب الطبية|Effects of medicinal herbs|Effects of medicinal herbs|Effects of medicinal herbs|Effects of medicinal herbs|Effects of medicinal herbs|Effects of medicinal herbs|Effects of medicinal herbs|Effects of medicinal herbs",
    "phys.res.ok": "{0}: 기록을 마치고 동물들을 잘 보살폈다. 연구점 +{1}|{0}: notes complete, and the animals were well cared for. Research +{1}|{0}：記録を終え、動物たちをよく世話した。研究点 +{1}|{0}：记录完成，动物们也被好好照顾。研究点 +{1}|{0}：記錄完成，動物們也被好好照顧。研究點 +{1}|{0}: notas completas y animales bien cuidados. Investigación +{1}|{0}: anotações concluídas e animais bem cuidados. Pesquisa +{1}|{0}: Aufzeichnungen fertig, die Tiere gut versorgt. Forschung +{1}|{0} : notes terminées, animaux bien soignés. Recherche +{1}|{0}: записи готовы, о животных хорошо позаботились. Исследования +{1}|{0}: ghi chép xong, các con vật được chăm sóc tốt. Nghiên cứu +{1}|{0}: catatan selesai, hewan dirawat dengan baik. Riset +{1}|{0}: notlar tamam, hayvanlara iyi bakıldı. Araştırma +{1}|{0}: notatki gotowe, zwierzęta zadbane. Badania +{1}|{0}: appunti completati, animali ben accuditi. Ricerca +{1}|{0}: записи готові, про тварин добре подбали. Дослідження +{1}|{0}: บันทึกเสร็จและดูแลสัตว์อย่างดี คะแนนวิจัย +{1}|{0}: اكتملت الملاحظات وحظيت الحيوانات برعاية جيدة. البحث +{1}|{0}: notes complete, and the animals were well cared for. Research +{1}|{0}: notes complete, and the animals were well cared for. Research +{1}|{0}: notes complete, and the animals were well cared for. Research +{1}|{0}: notes complete, and the animals were well cared for. Research +{1}|{0}: notes complete, and the animals were well cared for. Research +{1}|{0}: notes complete, and the animals were well cared for. Research +{1}|{0}: notes complete, and the animals were well cared for. Research +{1}|{0}: notes complete, and the animals were well cared for. Research +{1}",
    "phys.res.fail": "{0}: 동물들이 기운이 없어 더는 관찰하지 못했다. 다음엔 더 잘 먹이자.|{0}: the animals were too weak to observe further. Feed them better next time.|{0}：動物たちに元気がなく、それ以上観察できなかった。次はもっとよく食べさせよう。|{0}：动物们没精神，没法继续观察。下次要喂得更好。|{0}：動物們沒精神，沒法繼續觀察。下次要餵得更好。|{0}: los animales estaban débiles y no se pudo seguir observando. La próxima vez, aliméntalos mejor.|{0}: os animais estavam fracos e não deu para observar mais. Da próxima vez, alimente-os melhor.|{0}: Die Tiere waren zu schwach für weitere Beobachtung. Nächstes Mal besser füttern.|{0} : les animaux étaient trop faibles pour continuer. La prochaine fois, mieux les nourrir.|{0}: животные ослабли, наблюдать дальше не удалось. В следующий раз корми лучше.|{0}: các con vật yếu nên không quan sát thêm được. Lần sau cho ăn tốt hơn.|{0}: hewan terlalu lemah untuk diamati lagi. Lain kali beri makan lebih baik.|{0}: hayvanlar zayıftı, gözlem sürdürülemedi. Bir dahakine daha iyi besle.|{0}: zwierzęta były zbyt słabe, by dalej obserwować. Następnym razem lepiej je karm.|{0}: gli animali erano troppo deboli per osservare oltre. La prossima volta nutrili meglio.|{0}: тварини ослабли, спостерігати далі не вдалося. Наступного разу годуй краще.|{0}: สัตว์อ่อนแรงจนสังเกตต่อไม่ได้ ครั้งหน้าให้อาหารดีกว่านี้|{0}: كانت الحيوانات ضعيفة فلم يمكن متابعة الملاحظة. أطعمها أفضل في المرة القادمة.|{0}: the animals were too weak to observe further. Feed them better next time.|{0}: the animals were too weak to observe further. Feed them better next time.|{0}: the animals were too weak to observe further. Feed them better next time.|{0}: the animals were too weak to observe further. Feed them better next time.|{0}: the animals were too weak to observe further. Feed them better next time.|{0}: the animals were too weak to observe further. Feed them better next time.|{0}: the animals were too weak to observe further. Feed them better next time.|{0}: the animals were too weak to observe further. Feed them better next time.",
    "phys.rp": "연구점 {0} · 치료 +{1}% · 증거 판별 +{2}|Research {0} · treatment +{1}% · judging evidence +{2}|研究点 {0}・治療 +{1}%・証拠の見極め +{2}|研究点 {0} · 治疗 +{1}% · 证据判别 +{2}|研究點 {0} · 治療 +{1}% · 證據判別 +{2}|Investigación {0} · tratamiento +{1}% · evaluar pruebas +{2}|Pesquisa {0} · tratamento +{1}% · avaliar provas +{2}|Forschung {0} · Behandlung +{1}% · Beweise prüfen +{2}|Recherche {0} · soins +{1} % · examen des preuves +{2}|Исследования {0} · лечение +{1}% · оценка улик +{2}|Nghiên cứu {0} · điều trị +{1}% · thẩm định chứng cứ +{2}|Riset {0} · pengobatan +{1}% · menilai bukti +{2}|Araştırma {0} · tedavi +%{1} · kanıt değerlendirme +{2}|Badania {0} · leczenie +{1}% · ocena dowodów +{2}|Ricerca {0} · cure +{1}% · valutare prove +{2}|Дослідження {0} · лікування +{1}% · оцінка доказів +{2}|คะแนนวิจัย {0} · การรักษา +{1}% · ตรวจหลักฐาน +{2}|البحث {0} · العلاج +{1}% · تقييم الأدلة +{2}|Research {0} · treatment +{1}% · judging evidence +{2}|Research {0} · treatment +{1}% · judging evidence +{2}|Research {0} · treatment +{1}% · judging evidence +{2}|Research {0} · treatment +{1}% · judging evidence +{2}|Research {0} · treatment +{1}% · judging evidence +{2}|Research {0} · treatment +{1}% · judging evidence +{2}|Research {0} · treatment +{1}% · judging evidence +{2}|Research {0} · treatment +{1}% · judging evidence +{2}",
    "phys.slots": "동시 진행 {0}/{1}|In progress {0}/{1}|同時進行 {0}/{1}|同时进行 {0}/{1}|同時進行 {0}/{1}|En curso {0}/{1}|Em andamento {0}/{1}|Laufend {0}/{1}|En cours {0}/{1}|В работе {0}/{1}|Đang làm {0}/{1}|Berjalan {0}/{1}|Süren {0}/{1}|W toku {0}/{1}|In corso {0}/{1}|У роботі {0}/{1}|กำลังดำเนินการ {0}/{1}|قيد التنفيذ {0}/{1}|In progress {0}/{1}|In progress {0}/{1}|In progress {0}/{1}|In progress {0}/{1}|In progress {0}/{1}|In progress {0}/{1}|In progress {0}/{1}|In progress {0}/{1}",
    "phys.busy": "지금은 더 맡을 수 없다.|You cannot take on more right now.|今はこれ以上引き受けられない。|现在无法再承担更多。|現在無法再承擔更多。|Ahora no puedes con más.|Agora não dá para assumir mais.|Mehr geht gerade nicht.|Impossible d’en faire plus pour l’instant.|Сейчас больше не взять.|Hiện không thể nhận thêm.|Saat ini tidak bisa menambah lagi.|Şu an daha fazlası alınamaz.|Teraz nie dasz rady więcej.|Ora non puoi fare di più.|Зараз більше не взяти.|ตอนนี้รับเพิ่มไม่ได้|لا يمكنك أخذ المزيد الآن.|You cannot take on more right now.|You cannot take on more right now.|You cannot take on more right now.|You cannot take on more right now.|You cannot take on more right now.|You cannot take on more right now.|You cannot take on more right now.|You cannot take on more right now.",
    "phys.rel": "관계 {0}|Trust {0}|関係 {0}|关系 {0}|關係 {0}|Confianza {0}|Confiança {0}|Vertrauen {0}|Confiance {0}|Доверие {0}|Quan hệ {0}|Kepercayaan {0}|Güven {0}|Zaufanie {0}|Fiducia {0}|Довіра {0}|ความสัมพันธ์ {0}|الثقة {0}|Trust {0}|Trust {0}|Trust {0}|Trust {0}|Trust {0}|Trust {0}|Trust {0}|Trust {0}",
    "phys.only": "생리학자만 쓸 수 있다.|Only physiologists can use this.|生理学者だけが使える。|只有生理学家可以使用。|只有生理學家可以使用。|Solo para fisiólogos.|Só fisiologistas podem usar.|Nur für Physiologen.|Réservé aux physiologistes.|Только для физиологов.|Chỉ nhà sinh lý học được dùng.|Hanya untuk ahli fisiologi.|Yalnızca fizyologlar kullanabilir.|Tylko dla fizjologów.|Solo per fisiologi.|Лише для фізіологів.|ใช้ได้เฉพาะนักสรีรวิทยา|للفسيولوجيين فقط.|Only physiologists can use this.|Only physiologists can use this.|Only physiologists can use this.|Only physiologists can use this.|Only physiologists can use this.|Only physiologists can use this.|Only physiologists can use this.|Only physiologists can use this.",
    "phys.care": "남은 동물은 돌려보내거나 연구실에서 돌본다, 먹이 값 조금.|Animals left over are sent back or cared for in the lab, a little feed money.|残った動物は返すか研究室で世話する、餌代少し。|剩下的动物可以送回，或留在实验室照顾，少量饲料费。|剩下的動物可以送回，或留在實驗室照顧，少量飼料費。|Los animales que sobran se devuelven o se cuidan en el laboratorio, algo de pienso.|Os animais que sobram voltam ou são cuidados no laboratório, um pouco de ração.|Übrige Tiere werden zurückgegeben oder im Labor versorgt, etwas Futtergeld.|Les animaux restants sont rendus ou soignés au labo, un peu de nourriture.|Оставшихся животных возвращают или содержат в лаборатории, немного на корм.|Con vật còn lại được trả về hoặc nuôi ở phòng thí nghiệm, ít tiền thức ăn.|Hewan sisa dikembalikan atau dirawat di lab, sedikit biaya pakan.|Kalan hayvanlar geri gönderilir ya da laboratuvarda bakılır, biraz yem parası.|Pozostałe zwierzęta odsyła się lub zostają w laboratorium, trochę na paszę.|Gli animali rimasti si restituiscono o si accudiscono in laboratorio, un po’ di mangime.|Решту тварин повертають або доглядають у лабораторії, трохи на корм.|สัตว์ที่เหลือส่งคืนหรือดูแลในห้องทดลอง, ค่าอาหารเล็กน้อย|تُعاد الحيوانات المتبقية أو يُعتنى بها في المختبر, قليل من ثمن العلف.|Animals left over are sent back or cared for in the lab, a little feed money.|Animals left over are sent back or cared for in the lab, a little feed money.|Animals left over are sent back or cared for in the lab, a little feed money.|Animals left over are sent back or cared for in the lab, a little feed money.|Animals left over are sent back or cared for in the lab, a little feed money.|Animals left over are sent back or cared for in the lab, a little feed money.|Animals left over are sent back or cared for in the lab, a little feed money.|Animals left over are sent back or cared for in the lab, a little feed money.",
    "phys.sent": "요청을 보냈다.|Request sent.|依頼を送った。|已提交申领。|已提交申領。|Petición enviada.|Pedido enviado.|Anfrage gesendet.|Demande envoyée.|Запрос отправлен.|Đã gửi yêu cầu.|Permintaan terkirim.|İstek gönderildi.|Prośba wysłana.|Richiesta inviata.|Запит надіслано.|ส่งคำขอแล้ว|أُرسل الطلب.|Request sent.|Request sent.|Request sent.|Request sent.|Request sent.|Request sent.|Request sent.|Request sent."
  };
  const LANGS = window.TJ_LANG_ORDER1210 || ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar', 'hi', 'ms', 'nl', 'sv', 'cs', 'hu', 'fil', 'ro'];
  const lang = () => { try { return (window.TJ_LANG1210 && TJ_LANG1210.cur()) || window.LANG || 'ko'; } catch (e) { return 'ko'; } };
  function tx(k, ...a) { const raw = TX[k]; if (raw == null) return k; const p = raw.split('|'); let i = LANGS.indexOf(lang()); if (i < 0) i = 1; let s = p[i]; if (!s) s = p[1] || p[0]; a.forEach((x, j) => { s = s.split('{' + j + '}').join(String(x)); }); return s; }
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const hasG = () => typeof G !== 'undefined' && G && G.p;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = () => (window.PHYSZOO_RNG ? window.PHYSZOO_RNG() : Math.random());
  const isPhys = () => { try { return G.p.prof === TUNE.job; } catch (e) { return false; } };
  const fm = n => (typeof fmt === 'function' ? fmt(n) : String(n));
  const spName = sp => tx('phys.animal.' + sp);
  const news = t => { try { G.news.push('!' + t); } catch (e) { } };
  const toastS = (t, ms) => { try { toast(t, ms); } catch (e) { } };

  /* ---------- 저장 ---------- */
  function S() {
    const p = G.p; let s = p.physzoo1211;
    if (!s || typeof s !== 'object') s = p.physzoo1211 = {};
    if (s.v !== 1) s.v = 1;
    if (s.rp == null) s.rp = 0;
    if (!Array.isArray(s.req)) s.req = [];
    if (!Array.isArray(s.lab)) s.lab = [];
    if (!Array.isArray(s.exp)) s.exp = [];
    if (!s.rel || typeof s.rel !== 'object') s.rel = {};
    if (!s.stock || typeof s.stock !== 'object') s.stock = {};
    if (!Array.isArray(s.log)) s.log = [];
    if (s.seq == null) s.seq = 1;
    return s;
  }
  const rp = () => { try { return (G.p.physzoo1211 && +G.p.physzoo1211.rp) || 0; } catch (e) { return 0; } };
  const medBonus = () => Math.min(TUNE.medMax, Math.floor(rp() / TUNE.medPer));
  const evBonus = () => Math.min(TUNE.evMax, Math.floor(rp() / TUNE.evPer));
  const slots = () => TUNE.slots + TUNE.slotRp.filter(x => rp() >= x).length;
  const busy = s => s.req.length + s.exp.length;

  /* ---------- 상대(동물원·축산학자·사냥꾼) ---------- */
  const zooOpen = () => hasG() && (G.y || 0) >= TUNE.zooYear;
  function zooTownsL() { try { if (typeof zooTowns === 'function') return zooTowns(); } catch (e) { } try { return Object.values(G.cities).filter(c => c && c.bld && c.bld.includes('zoo')); } catch (e) { return []; } }
  function dist(a, b) { try { if (a.lon != null && b.lon != null) return Math.hypot(a.lon - b.lon, a.lat - b.lat); if (a.x != null && b.x != null) return Math.hypot(a.x - b.x, a.y - b.y); } catch (e) { } return 1; }
  /* 가까운 동물원: 지금 고을에 있으면 그곳, 없으면 가장 가까운 다른 고을 */
  function nearZoo() {
    if (!zooOpen()) return null; const L = zooTownsL(); if (!L.length) return null;
    const here = G.cities[G.p.city]; if (L.includes(here)) return { c: here, far: false };
    const c = L.slice().sort((a, b) => dist(a, here) - dist(b, here))[0]; return { c, far: true };
  }
  function srcKey(src, z) { return src === 'zoo' ? 'zoo:' + (z && z.c ? z.c.id : '?') : src; }
  function relOf(key) { const s = S(); if (s.rel[key] == null) { let r = TUNE.relStart; try { if (key.startsWith('zoo:')) { const c = G.cities[key.slice(4)]; if (c) r = Math.round(40 + (c.mind || 50) / 5); } } catch (e) { } s.rel[key] = r; } return s.rel[key]; }
  function stockOf(key, src, sp) { const s = S(); const st = s.stock[key] || (s.stock[key] = {}); if (st[sp] == null) st[sp] = (TUNE.src[src].stock[sp] || 0); return st[sp]; }
  function price(src, sp, n, off, far) { return Math.round(TUNE.sp[sp].p * n * TUNE.offer[off] * TUNE.src[src].pm) + (far ? TUNE.farFee : 0); }

  /* 승낙/거절: 값·관계·동물 수 */
  function decide(src, sp, n, off) {
    if (!hasG()) return { r: 'no' };
    if (src === 'zoo' && !zooOpen()) return { r: 'lock' };
    const z = src === 'zoo' ? nearZoo() : null; if (src === 'zoo' && !z) return { r: 'nozoo' };
    if (!TUNE.src[src] || !TUNE.src[src].sp.includes(sp)) return { r: 'kind' };
    const key = srcKey(src, z), rel = relOf(key), stock = stockOf(key, src, sp);
    n = clamp(Math.round(n) || 1, 1, TUNE.maxN);
    if (rel < TUNE.relMin) return { r: 'rel', key, rel };
    if (off === 0 && rel < TUNE.lowNeed) return { r: 'price', key, rel };
    if (stock <= 0) return { r: 'stock', key, rel };
    const got = Math.min(n, stock);
    return { r: got < n ? 'part' : 'ok', n: got, key, rel, far: !!(z && z.far), town: z ? z.c.id : null };
  }
  function request(src, sp, n, off) {
    const s = S(); if (!isPhys()) return { r: 'job' }; if (busy(s) >= slots()) return { r: 'busy' };
    off = clamp(off == null ? 1 : off, 0, 2); const d = decide(src, sp, n, off);
    if (d.r === 'price') { s.rel[d.key] = Math.max(0, s.rel[d.key] - TUNE.relDownLow); }
    if (d.r !== 'ok' && d.r !== 'part') { s.log.push({ y: G.y, m: G.m, src, sp, n, r: d.r }); return d; }
    const cost = price(src, sp, d.n, off, d.far);
    if ((G.p.money || 0) < cost) return { r: 'money', cost };
    G.p.money -= cost; s.stock[d.key][sp] -= d.n;
    const days = TUNE.src[src].arrive + (d.far ? TUNE.farDays : 0);
    s.req.push({ id: s.seq++, src, sp, n: d.n, cost, key: d.key, zoo: src === 'zoo', arr: (G.p.days || 0) + days, days });
    if (off === 2) s.rel[d.key] = clamp(s.rel[d.key] + TUNE.relHigh, 0, 100);
    s.log.push({ y: G.y, m: G.m, src, sp, n: d.n, r: d.r, cost });
    return Object.assign({}, d, { cost, days });
  }

  /* ---------- 실험(연구실에서 직접) ---------- */
  function expDays(b) {
    let d = TUNE.sp[b.sp].d * (b.zoo ? TUNE.src.zoo.dm : 1) * (1 + (b.n - 1) * 0.15);
    try { if (window.GRAD1211) d /= GRAD1211.mul('speed', TUNE.job); } catch (e) { }
    return Math.max(1, Math.round(d));
  }
  function startExp(i, topic) {
    const s = S(); if (!isPhys()) return null; const b = s.lab[i]; if (!b) return null;
    if (busy(s) >= slots()) return null; topic = TOPICS.includes(+topic) ? +topic : 1;
    s.lab.splice(i, 1); const d = expDays(b);
    const e = { id: s.seq++, sp: b.sp, n: b.n, zoo: !!b.zoo, topic, end: (G.p.days || 0) + d, d };
    s.exp.push(e); return e;
  }
  function finishExp(e) {
    const s = S(); let pFail = TUNE.failP; try { if (window.GRAD1211) pFail -= GRAD1211.add('research', TUNE.job) / 100; } catch (e2) { }
    const ok = rnd() >= Math.max(0.02, pFail); const tname = tx('phys.topic.' + e.topic);
    let msg;
    if (ok) { let g = TUNE.sp[e.sp].rp * e.n; try { g += Math.floor(((G.p.st && G.p.st.int) || 0) / 50); } catch (e3) { } s.rp += g; msg = tx('phys.res.ok', tname, g); }
    else msg = tx('phys.res.fail', tname);
    s.lab.push({ sp: e.sp, n: e.n, zoo: e.zoo, cared: 1 });             // 남은 동물은 연구실에서 돌본다(돌려보낼 수 있음)
    s.log.push({ y: G.y, m: G.m, exp: e.topic, sp: e.sp, n: e.n, ok }); if (s.log.length > 60) s.log.splice(0, s.log.length - 60);
    try { if (window.GRAD1211) GRAD1211.work(TUNE.job, e.d); } catch (e4) { }
    news(msg); return ok;
  }
  function sendBack(i) { const s = S(); const b = s.lab[i]; if (!b) return false; s.lab.splice(i, 1); return true; }

  /* ---------- 하루·달 ---------- */
  function dayTick() {
    if (!hasG() || !G.p.physzoo1211) return; const s = S(); const d = G.p.days || 0;
    for (const r of s.req.slice()) if (d >= r.arr) {
      s.req.splice(s.req.indexOf(r), 1); s.lab.push({ sp: r.sp, n: r.n, zoo: r.zoo });
      s.rel[r.key] = clamp((s.rel[r.key] || TUNE.relStart) + TUNE.relUp, 0, 100);
      news(tx('phys.arrive', spName(r.sp), r.n));
    }
    for (const e of s.exp.slice()) if (d >= e.end) { s.exp.splice(s.exp.indexOf(e), 1); finishExp(e); }
  }
  function monthTick() {
    if (!hasG() || !G.p.physzoo1211) return; const s = S(); const key = G.y * 12 + G.m; if (s._mk === key) return; s._mk = key;
    const n = s.lab.reduce((a, b) => a + b.n, 0); if (n) { const fee = Math.ceil(n * TUNE.careFee); G.p.money = Math.max(0, (G.p.money || 0) - fee); }
    for (const [key2, st] of Object.entries(s.stock)) { const src = key2.startsWith('zoo:') ? 'zoo' : key2; const base = (TUNE.src[src] && TUNE.src[src].stock) || {}; for (const sp of Object.keys(st)) st[sp] = Math.min(base[sp] || 0, st[sp] + Math.ceil((base[sp] || 0) * TUNE.regen)); }
  }
  if (window.M23 && M23.wrap) {
    M23.wrap('dailyTick', f => function () { const r = f.apply(this, arguments); try { dayTick(); } catch (e) { console.error('[physzoo]', e); } return r; });
    M23.wrap('monthly', f => function () { const r = f.apply(this, arguments); try { monthTick(); } catch (e) { console.error('[physzoo]', e); } return r; });
  }

  /* ---------- 화면(글만 — 이모지 없음, 오너 12/11) ---------- */
  const F = { src: 'breeder', sp: 'rat', n: 3, off: 1 };
  function ansText(d) {
    if (d.r === 'ok') return tx('phys.ans.ok', spName(F.sp), d.n, d.days);
    if (d.r === 'part') return tx('phys.ans.part', spName(F.sp), d.n, d.days);
    if (d.r === 'price') return tx('phys.ans.price'); if (d.r === 'rel') return tx('phys.ans.rel'); if (d.r === 'stock') return tx('phys.ans.stock');
    if (d.r === 'money') return tx('phys.ans.money'); if (d.r === 'busy') return tx('phys.busy'); if (d.r === 'lock') return tx('phys.era.lock'); if (d.r === 'nozoo') return tx('phys.nozoo');
    if (d.r === 'job') return tx('phys.only'); return '';
  }
  /* 한 크기 체계: 본문 15px · 설명·메모 13px · 항목 이름 13px 굵게. 아래 「닫기 · 합계 · 요청하기」 줄은 창 안쪽 스크롤에서도 늘 보이게(sticky). 이모지 없음(오너 12/11). */
  const PZ_CSS = '.physzoo{font-size:15px;line-height:1.45}.physzoo p{margin:3px 0}.physzoo .pz-desc{font-size:13px;opacity:.85}.physzoo .pz-stat{font-weight:700}' +
    '.physzoo .pz-note{font-size:13px;opacity:.85}.physzoo .pz-row{display:flex;align-items:center;gap:8px;margin:6px 0;flex-wrap:wrap}' +
    '.physzoo .pz-k{min-width:5.5em;font-size:13px;font-weight:700}.physzoo .pz-opts{display:flex;flex-wrap:wrap;gap:4px;align-items:center}' +
    '.physzoo .pz-n{min-width:1.6em;text-align:center;font-weight:700}.physzoo button.on{outline:2px solid #c9a24a;font-weight:700}' +
    '.physzoo .pz-foot{position:sticky;bottom:0;z-index:2;display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;margin-top:6px;border-top:1px solid #8a6a3a66}' +
    '.physzoo .pz-total{font-weight:700}.physzoo .pz-h{font-size:13px;font-weight:700;margin:10px 0 2px}.physzoo .pz-item{font-size:14px;margin:2px 0;display:flex;align-items:center;gap:6px;flex-wrap:wrap}' +
    '.physzoo select{font-size:13px}';
  function bgOf(el) { while (el) { const c = getComputedStyle(el).backgroundColor; if (c && c !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(c)) return c; el = el.parentElement; } return '#efe3c6'; }
  function labWin() {
    if (!hasG()) return; if (!isPhys()) { toastS(tx('phys.only')); return; }
    const s = S(); const z = nearZoo(); const lockZoo = !zooOpen();
    if (F.src === 'zoo' && (lockZoo || !z)) F.src = 'breeder';
    if (!TUNE.src[F.src].sp.includes(F.sp)) F.sp = TUNE.src[F.src].sp[0];
    let keepTop = 0; try { const ob = document.querySelector('#win .win-body'); if (ob && ob.querySelector('.physzoo')) keepTop = ob.scrollTop; } catch (e) { }
    const srcBtn = (k, label, dis) => `<button class="mini-btn${F.src === k ? ' on' : ''}" data-src="${k}"${dis ? ' disabled' : ''}>${esc(label)}</button>`;
    const zooLbl = lockZoo ? tx('phys.era.lock') : !z ? tx('phys.nozoo') : tx('phys.src.zoo', z.c.name) + (z.far ? ' · ' + tx('phys.far', TUNE.farDays, TUNE.farFee) : '');
    const key = srcKey(F.src, z);
    const cost = price(F.src, F.sp, F.n, F.off, F.src === 'zoo' && z && z.far);
    const full = busy(s) >= slots();
    const row = (label, inner) => `<div class="pz-row"><span class="pz-k">${esc(label)}</span><div class="pz-opts">${inner}</div></div>`;
    const html = `<div class="physzoo"><p class="pz-desc">${esc(tx('phys.zoo.desc'))}</p>
      <p class="pz-stat">${esc(tx('phys.rp', s.rp, medBonus(), evBonus()))} · ${esc(tx('phys.slots', busy(s), slots()))}</p>
      ${row(tx('phys.lbl.src'), `${srcBtn('zoo', tx('phys.src.zoo', z && !lockZoo ? z.c.name : '—'), lockZoo || !z)}${srcBtn('breeder', tx('phys.src.breeder'))}${srcBtn('hunter', tx('phys.src.hunter'))}`)}
      <p class="pz-note">${esc(zooLbl)} · ${esc(tx('phys.rel', relOf(key)))}</p>
      ${row(tx('phys.lbl.kind'), TUNE.src[F.src].sp.map(sp => `<button class="mini-btn${F.sp === sp ? ' on' : ''}" data-sp="${sp}">${esc(spName(sp))} · ${TUNE.sp[sp].p}</button>`).join(''))}
      ${row(tx('phys.lbl.n'), `<button class="mini-btn" data-n="-1">−</button><span class="pz-n">${F.n}</span><button class="mini-btn" data-n="1">+</button>`)}
      ${row(tx('phys.lbl.price'), [0, 1, 2].map(o => `<button class="mini-btn${F.off === o ? ' on' : ''}" data-off="${o}">${esc(tx('phys.offer.' + o))}</button>`).join(''))}
      <div class="pz-foot"><button class="mini-btn" data-pz="close">${esc(tx('phys.btn.cancel'))}</button><span class="pz-total">${esc(tx('phys.total', fm(cost)))}</span><button class="mini-btn" data-pz="req"${full ? ' disabled' : ''}>${esc(tx('phys.btn.ok'))}</button></div>
      ${s.req.length ? `<div class="pz-h">${esc(tx('phys.wait'))}</div>${s.req.map(r => `<div class="pz-item">${esc(spName(r.sp))} ×${r.n} · ${esc(tx('phys.days', Math.max(0, r.arr - (G.p.days || 0))))}</div>`).join('')}` : ''}
      ${s.exp.length ? s.exp.map(e => `<div class="pz-item">${esc(tx('phys.exp.on', tx('phys.topic.' + e.topic)))} · ${esc(spName(e.sp))} ×${e.n} · ${esc(tx('phys.days', Math.max(0, e.end - (G.p.days || 0))))}</div>`).join('') : ''}
      <div class="pz-h">${esc(tx('phys.lab'))}</div>${s.lab.length ? s.lab.map((b, i) => `<div class="pz-item">${esc(spName(b.sp))} ×${b.n}
        <select data-topic="${i}">${TOPICS.map(t => `<option value="${t}">${esc(tx('phys.topic.' + t))}</option>`).join('')}</select>
        <button class="mini-btn" data-ret="${i}">${esc(tx('phys.btn.return'))}</button><button class="mini-btn" data-exp="${i}"${full ? ' disabled' : ''}>${esc(tx('phys.btn.exp'))}</button></div>`).join('') : `<p class="pz-note">${esc(tx('phys.labNone'))}</p>`}
      <p class="pz-note">${esc(tx('phys.care'))}</p></div>`;
    try {
      openWin(tx('phys.zoo.title'), html, w => {
        if (!document.getElementById('pz-css')) { const st = document.createElement('style'); st.id = 'pz-css'; st.textContent = PZ_CSS; document.head.appendChild(st); }
        try { const ft = w.querySelector('.pz-foot'); if (ft) ft.style.background = bgOf(ft.parentElement); const bd = w.querySelector('.win-body'); if (bd && keepTop) bd.scrollTop = keepTop; } catch (e) { }
        w.querySelectorAll('[data-src]').forEach(b => b.addEventListener('click', () => { F.src = b.dataset.src; labWin(); }));
        w.querySelectorAll('[data-sp]').forEach(b => b.addEventListener('click', () => { F.sp = b.dataset.sp; labWin(); }));
        w.querySelectorAll('[data-n]').forEach(b => b.addEventListener('click', () => { F.n = clamp(F.n + (+b.dataset.n), 1, TUNE.maxN); labWin(); }));
        w.querySelectorAll('[data-off]').forEach(b => b.addEventListener('click', () => { F.off = +b.dataset.off; labWin(); }));
        const q = w.querySelector('[data-pz="req"]'); if (q) q.addEventListener('click', () => { const d = request(F.src, F.sp, F.n, F.off); toastS(ansText(d), 4500); labWin(); });
        const c = w.querySelector('[data-pz="close"]'); if (c) c.addEventListener('click', () => { try { closeWin(); } catch (e) { } });
        w.querySelectorAll('[data-exp]').forEach(b => b.addEventListener('click', () => { const i = +b.dataset.exp; const sel = w.querySelector(`[data-topic="${i}"]`); startExp(i, sel ? sel.value : 1); labWin(); }));
        w.querySelectorAll('[data-ret]').forEach(b => b.addEventListener('click', () => { sendBack(+b.dataset.ret); labWin(); }));
      });
    } catch (e) { console.error('[physzoo] openWin', e); }
  }

  /* 동물원 건물 단추(생리학자) + 개인 메뉴 */
  if (window.M23 && M23.wrap) M23.wrap('bActions', f => function (id, c) {
    const A = f.apply(this, arguments);
    try { if (Array.isArray(A) && hasG() && isPhys() && id === 'zoo') A.push({ l: tx('phys.zoo.title'), note: tx('phys.slots', busy(S()), slots()), fn: () => { F.src = 'zoo'; labWin(); } }); } catch (e) { console.error('[physzoo]', e); }
    return A;
  });
  function addBtn() {
    try {
      if (!hasG() || typeof COMMAND_DOM === 'undefined' || !COMMAND_DOM.personal || typeof commandButton !== 'function') return;
      const per = COMMAND_DOM.personal, have = per.querySelector('.physzoo1211');
      if (!isPhys()) { if (have) have.remove(); return; }
      if (have) return; const b = commandButton(tx('phys.zoo.title'), () => labWin()); b.classList.add('physzoo1211'); per.appendChild(b);
    } catch (e) { }
  }
  if (window.M23 && Array.isArray(M23.after)) M23.after.push(addBtn); else setInterval(addBtn, 1500);

  window.PHYSZOO1211 = { TUNE, S: () => S(), tx, decide, request, startExp, finishExp, sendBack, dayTick, monthTick, labWin, nearZoo, zooOpen, medBonus, evBonus, slots, F };
})();
