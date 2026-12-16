/* ==== bangja_agent1213.js (12/13 2단계) 방자·방년이 AI 에이전트 — 명령 인터페이스 · NPC 이름 바꾸기 ====
   설계: 설계4 방자에이전트_1213\interface_design.md
   - window.BangjaAgent: state() · run(cmd) · commands() · tier() · on(fn)
   - 명령 입구 하나: CustomEvent 'bangja:cmd' (detail = {id, cmd, args, confirm}) → 'bangja:result'
     밖(voice_command.py)에서는 ① CDP/Playwright 로 window.dispatchEvent(new CustomEvent('bangja:cmd',{detail})) 를 쏘거나
     ② 로컬 다리 ws://127.0.0.1:<port> (주소 ?bangjaws=<port>&bk=<토큰> 또는 localStorage bangjaWs1213={port,k}) 로 보낸다 → 이 파일이 CustomEvent 로 바꿔 쏨.
     같은 브라우저 다른 탭: localStorage 'bangjaCmd1213' 에 JSON 쓰기(storage 이벤트).
   - 요금: 1단계(AI 대화, 월 3,000원) = 기존 이용권 bangjaEnt1210 · 2단계(음성조작·자동플레이·대화형·흥미유발, 월 3,000원 추가) = bangjaEnt1213.t2
     2단계는 1단계 위에서만. 1단계가 끝나면 2단계도 함께 해지(번들) — bangjaEnt1213.t2 를 지우고 cancelled 기록.
     시험: ?test=bangja1 (1단계) · ?test=bangja2 (1+2단계) · 기존 ?test=bangjapaid = 1단계
   - 자동 진행(1213b): run({cmd:'autoplay',args:{on:true,goal:'상업 발전'|'군사 강화'|'균형 발전'}}) → 2~4초마다 규칙대로 다음 명령을 run() 으로 실행(AI 호출 없음).
     대화는 넘기고(선택지는 첫 번째) 창은 닫고 goal 순서대로. 끄기 {on:false} · 「그만」(멈춤) · 이용권 끝 · 게임 화면을 떠남.
   - 대화(1213c): run({cmd:'chat',args:{text:'한양으로 가줘'}}) → 낱말 규칙으로 명령을 골라 실행하고 한 마디(AI 호출 없음). 모르는 말은 현재 상황 한 줄. 입력창은 bangja_chat1214.js.
     결과: {ok, did:실행한 명령 또는 'status'|'advice', say:방자가 한 말}. 자동 진행 중의 「그만」은 바로 끔.
   - 「그만」: 오너 결정(nudge stop_rule) 그대로 — 5분 안 보통 「그만」 1·2번째는 능청, 3번째에 멈춤, 세게 말하면 바로 멈춤. 기록 키는 bangja1210 과 같은 bangjaStop1210.
   - 이름: localStorage 'npcName1213' = { bangja:'…', bangnyeon:'…', 'ret:<가신 id>':'…', _asked:{bangja:1} }
     getNpcDisplayName(id) — 'bangja'|'bangnyeon'|'ret:<id>'|가신 id. 역사 인물(HIST_PEOPLE·TIME_HEROES·th_/h_ id)은 바꿀 수 없음.
   게임 파일은 고치지 않는다(bangja1210.js 첫 만남 한 줄 갈고리, index.html 스크립트 한 줄만). 소리 내지 않음. */
(function () {
  'use strict';
  const B = window.BANGJA1210; if (!B) { console.warn('[bangja_agent1213] BANGJA1210 없음'); return; }
  const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }, del(k) { try { localStorage.removeItem(k); } catch (e) { } } };
  const jget = (k, d) => { try { const v = JSON.parse(ls.get(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } };
  const hasG = () => typeof G !== 'undefined' && !!G && !!G.p;
  const $q = s => document.querySelector(s);
  const vis = e => !!e && !e.hidden && e.offsetParent !== null;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const VERSION = '1213c';

  // ---------------- 짧은 이름표 26개 언어 ----------------
  const LANGS = ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar', 'hi', 'ms', 'nl', 'sv', 'cs', 'hu', 'fil', 'ro'];
  const TXT = {
    rename: ['이름 바꾸기', 'Rename', '名前を変える', '改名', '改名', 'Cambiar nombre', 'Mudar nome', 'Umbenennen', 'Renommer', 'Переименовать', 'Đổi tên', 'Ganti nama', 'Yeniden adlandır', 'Zmień imię', 'Rinomina', 'Перейменувати', 'เปลี่ยนชื่อ', 'إعادة التسمية', 'नाम बदलें', 'Tukar nama', 'Hernoemen', 'Byt namn', 'Přejmenovat', 'Átnevezés', 'Palitan ang pangalan', 'Redenumește'],
    naming: ['이름 짓기', 'Name', '名付け', '取名', '取名', 'Nombre', 'Nome', 'Name', 'Nom', 'Имя', 'Đặt tên', 'Beri nama', 'İsim ver', 'Nadaj imię', 'Nome', 'Ім’я', 'ตั้งชื่อ', 'تسمية', 'नाम रखें', 'Beri nama', 'Naam', 'Namn', 'Pojmenovat', 'Elnevezés', 'Pangalan', 'Nume'],
    keep: ['그대로', 'Keep', 'そのまま', '保持', '保持', 'Mantener', 'Manter', 'Behalten', 'Garder', 'Оставить', 'Giữ nguyên', 'Tetap', 'Aynen', 'Zostaw', 'Mantieni', 'Залишити', 'คงเดิม', 'إبقاء', 'वैसा ही', 'Kekal', 'Behouden', 'Behåll', 'Ponechat', 'Marad', 'Panatilihin', 'Păstrează'],
    custom: ['직접 짓기', 'Type a name', '自分で付ける', '自己取名', '自己取名', 'Escribir', 'Escrever', 'Eigener Name', 'Saisir', 'Свой вариант', 'Tự đặt', 'Ketik nama', 'Kendin yaz', 'Wpisz', 'Scrivi', 'Свій варіант', 'พิมพ์ชื่อ', 'اكتب اسمًا', 'खुद लिखें', 'Taip nama', 'Zelf typen', 'Skriv själv', 'Zadat', 'Saját név', 'I-type', 'Scrie'],
    ok: ['정하기', 'OK', '決定', '确定', '確定', 'Aceptar', 'OK', 'OK', 'OK', 'ОК', 'OK', 'OK', 'Tamam', 'OK', 'OK', 'ОК', 'ตกลง', 'موافق', 'ठीक', 'OK', 'OK', 'OK', 'OK', 'OK', 'OK', 'OK'],
    cancel: ['취소', 'Cancel', 'キャンセル', '取消', '取消', 'Cancelar', 'Cancelar', 'Abbrechen', 'Annuler', 'Отмена', 'Hủy', 'Batal', 'İptal', 'Anuluj', 'Annulla', 'Скасувати', 'ยกเลิก', 'إلغاء', 'रद्द', 'Batal', 'Annuleren', 'Avbryt', 'Zrušit', 'Mégse', 'Kanselahin', 'Anulează'],
    hist: ['역사 인물', 'Historical', '歴史人物', '历史人物', '歷史人物', 'Histórico', 'Histórico', 'Historisch', 'Historique', 'Историч.', 'Nhân vật lịch sử', 'Tokoh sejarah', 'Tarihî', 'Historyczna', 'Storico', 'Історич.', 'บุคคลในประวัติศาสตร์', 'شخصية تاريخية', 'ऐतिहासिक', 'Tokoh sejarah', 'Historisch', 'Historisk', 'Historická', 'Történelmi', 'Makasaysayan', 'Istoric'],
    bad: ['쓸 수 없는 이름', 'Name not allowed', '使えない名前', '不可用的名字', '不可用的名字', 'Nombre no válido', 'Nome inválido', 'Name unzulässig', 'Nom refusé', 'Имя недоступно', 'Tên không hợp lệ', 'Nama tidak boleh', 'Geçersiz isim', 'Niedozwolone imię', 'Nome non valido', 'Ім’я недоступне', 'ใช้ชื่อนี้ไม่ได้', 'اسم غير مسموح', 'नाम मान्य नहीं', 'Nama tidak sah', 'Naam niet toegestaan', 'Namn ej tillåtet', 'Nepovolené jméno', 'Nem engedélyezett', 'Bawal ang pangalan', 'Nume nepermis'],
    helper: ['도우미', 'Helper', 'お供', '助手', '助手', 'Ayudante', 'Ajudante', 'Helfer', 'Aide', 'Помощник', 'Người giúp', 'Pembantu', 'Yardımcı', 'Pomocnik', 'Aiutante', 'Помічник', 'ผู้ช่วย', 'مساعد', 'सहायक', 'Pembantu', 'Helper', 'Hjälpare', 'Pomocník', 'Segítő', 'Katulong', 'Ajutor'],
    ret: ['가신', 'Retainer', '家臣', '家臣', '家臣', 'Vasallo', 'Vassalo', 'Gefolgsmann', 'Vassal', 'Вассал', 'Gia thần', 'Pengikut', 'Maiyet', 'Wasal', 'Vassallo', 'Васал', 'ข้ารับใช้', 'تابع', 'अनुचर', 'Pengikut', 'Leenman', 'Vasall', 'Vazal', 'Hűbéres', 'Basalyo', 'Vasal'],
    reset: ['처음 이름', 'Default', '元の名前', '原名', '原名', 'Original', 'Original', 'Original', 'Origine', 'Исходное', 'Tên gốc', 'Asli', 'Varsayılan', 'Domyślne', 'Originale', 'Початкове', 'ชื่อเดิม', 'الأصلي', 'मूल नाम', 'Asal', 'Origineel', 'Original', 'Původní', 'Eredeti', 'Orihinal', 'Original'],
    trial_over: ['이번 주 무료 1시간 끝', 'Free hour used up this week', '今週の無料1時間終了', '本周免费1小时已用完', '本週免費1小時已用完', 'Hora gratis de la semana agotada', 'Hora grátis da semana esgotada', 'Gratisstunde dieser Woche aufgebraucht', 'Heure gratuite de la semaine épuisée', 'Бесплатный час на неделе исчерпан', 'Đã hết 1 giờ miễn phí tuần này', 'Jam gratis minggu ini habis', 'Bu haftaki ücretsiz saat bitti', 'Darmowa godzina w tym tygodniu wykorzystana', 'Ora gratuita della settimana esaurita', 'Безкоштовну годину цього тижня вичерпано', 'ใช้ชั่วโมงฟรีของสัปดาห์นี้หมดแล้ว', 'انتهت الساعة المجانية لهذا الأسبوع', 'इस सप्ताह का मुफ़्त घंटा खत्म', 'Jam percuma minggu ini habis', 'Gratis uur deze week op', 'Veckans gratistimme är slut', 'Volná hodina tohoto týdne vyčerpána', 'Az e heti ingyenes óra elfogyott', 'Ubos na ang libreng oras ngayong linggo', 'Ora gratuită a săptămânii s-a terminat'],
    trial_reset: ['월요일 0시에 다시 1시간', 'Another hour on Monday 00:00 (KST)', '月曜0時にまた1時間', '周一0点再送1小时', '週一0點再送1小時', 'Otra hora el lunes 00:00 (KST)', 'Mais uma hora segunda 00:00 (KST)', 'Montag 00:00 (KST) wieder 1 Stunde', 'Une heure de plus lundi 00:00 (KST)', 'Ещё час в понедельник 00:00 (KST)', 'Thêm 1 giờ vào 0h thứ Hai (KST)', 'Satu jam lagi Senin 00:00 (KST)', 'Pazartesi 00:00 (KST) yine 1 saat', 'Kolejna godzina w poniedziałek 00:00 (KST)', 'Un’altra ora lunedì 00:00 (KST)', 'Ще година в понеділок 00:00 (KST)', 'ได้อีก 1 ชั่วโมงวันจันทร์ 00:00 (KST)', 'ساعة أخرى يوم الاثنين 00:00 (KST)', 'सोमवार 00:00 (KST) फिर 1 घंटा', 'Satu jam lagi Isnin 00:00 (KST)', 'Maandag 00:00 (KST) weer 1 uur', 'Ny timme måndag 00:00 (KST)', 'Další hodina v pondělí 00:00 (KST)', 'Hétfő 00:00-kor (KST) újabb óra', 'Isa pang oras sa Lunes 00:00 (KST)', 'Încă o oră luni 00:00 (KST)'],
    subscribe: ['구독하기', 'Subscribe', '購読する', '订阅', '訂閱', 'Suscribirse', 'Assinar', 'Abonnieren', 'S’abonner', 'Подписаться', 'Đăng ký', 'Berlangganan', 'Abone ol', 'Subskrybuj', 'Abbonati', 'Підписатися', 'สมัครสมาชิก', 'اشترك', 'सदस्यता लें', 'Langgan', 'Abonneren', 'Prenumerera', 'Předplatit', 'Előfizetés', 'Mag-subscribe', 'Abonează-te'],
    // 자동 진행 중 한 마디(com 상업 · mil 군사 · bal 균형)
    ap_com1: ['돈을 모으는 중이오.', 'Gathering coin.', '銭を集めております。', '正在攒钱。', '正在攢錢。', 'Juntando dinero.', 'Juntando dinheiro.', 'Ich sammle Münzen.', 'J’amasse des sous.', 'Коплю деньги.', 'Đang gom tiền.', 'Sedang mengumpulkan uang.', 'Para biriktiriyorum.', 'Zbieram grosz.', 'Raccolgo denaro.', 'Збираю гроші.', 'กำลังเก็บเงิน', 'أجمع المال.', 'पैसे जोड़ रहे हैं।', 'Sedang mengumpul wang.', 'Ik spaar munten.', 'Jag samlar mynt.', 'Sbírám peníze.', 'Gyűjtöm a pénzt.', 'Nag-iipon ng pera.', 'Strâng bani.'],
    ap_com2: ['장사가 잘되는 날이오!', 'A good day for trade!', '商い日和です！', '今天生意兴隆！', '今天生意興隆！', '¡Buen día para comerciar!', 'Bom dia para negociar!', 'Ein guter Tag zum Handeln!', 'Bon jour pour le commerce !', 'Хороший день для торговли!', 'Ngày buôn bán tốt!', 'Hari baik untuk berdagang!', 'Ticaret için güzel gün!', 'Dobry dzień na handel!', 'Buona giornata per gli affari!', 'Гарний день для торгівлі!', 'วันนี้ค้าขายดี!', 'يوم جيد للتجارة!', 'व्यापार का अच्छा दिन!', 'Hari baik untuk berniaga!', 'Goede dag voor handel!', 'En bra dag för handel!', 'Dobrý den pro obchod!', 'Jó nap a kereskedésre!', 'Magandang araw para magnegosyo!', 'O zi bună de negoț!'],
    ap_com3: ['시장 형편을 살피겠소.', 'Checking the market.', '市場を見て参ります。', '去看看行情。', '去看看行情。', 'Miro el mercado.', 'Vou ver o mercado.', 'Ich sehe nach dem Markt.', 'Je regarde le marché.', 'Посмотрю рынок.', 'Để xem chợ thế nào.', 'Melihat keadaan pasar.', 'Pazara bakıyorum.', 'Sprawdzam rynek.', 'Controllo il mercato.', 'Огляну ринок.', 'ขอดูตลาดหน่อย', 'أتفقد السوق.', 'बाज़ार देखते हैं।', 'Melihat keadaan pasar.', 'Ik bekijk de markt.', 'Jag kollar marknaden.', 'Obhlížím trh.', 'Megnézem a piacot.', 'Titingnan ang palengke.', 'Verific piața.'],
    ap_mil1: ['군사를 기르는 중이오.', 'Raising troops.', '兵を鍛えております。', '正在练兵。', '正在練兵。', 'Formando tropas.', 'Formando tropas.', 'Ich stelle Truppen auf.', 'Je forme des troupes.', 'Готовлю войско.', 'Đang rèn quân.', 'Sedang membina pasukan.', 'Asker yetiştiriyorum.', 'Szkolę wojsko.', 'Addestro le truppe.', 'Готую військо.', 'กำลังฝึกทหาร', 'أُعدّ الجنود.', 'सेना तैयार कर रहे हैं।', 'Sedang membina tentera.', 'Ik train troepen.', 'Jag tränar trupper.', 'Cvičím vojsko.', 'Sereget nevelek.', 'Nagsasanay ng hukbo.', 'Pregătesc oastea.'],
    ap_mil2: ['창칼을 벼리시오!', 'Sharpen the blades!', '槍刀を研げ！', '磨快刀枪！', '磨快刀槍！', '¡Afilad las armas!', 'Afiem as armas!', 'Schärft die Klingen!', 'Affûtez les lames !', 'Точите клинки!', 'Mài gươm giáo đi!', 'Asah senjata!', 'Kılıçları bileyin!', 'Ostrzcie broń!', 'Affilate le lame!', 'Гостріть клинки!', 'ลับหอกดาบ!', 'اشحذوا السيوف!', 'हथियार तेज़ करो!', 'Asah senjata!', 'Slijp de wapens!', 'Vässa klingorna!', 'Nabrušte zbraně!', 'Élesítsétek a pengéket!', 'Hasain ang mga sandata!', 'Ascuțiți armele!'],
    ap_mil3: ['가신들을 살피겠소.', 'Checking on the retainers.', '家臣の様子を見ます。', '去看看家臣。', '去看看家臣。', 'Veo a los vasallos.', 'Vou ver os vassalos.', 'Ich sehe nach den Gefolgsleuten.', 'Je vois les vassaux.', 'Проведаю вассалов.', 'Để xem các gia thần.', 'Memeriksa para pengikut.', 'Maiyete bakıyorum.', 'Doglądam wasali.', 'Controllo i vassalli.', 'Огляну васалів.', 'ขอดูข้ารับใช้', 'أتفقد الأتباع.', 'अनुचरों को देखते हैं।', 'Memeriksa para pengikut.', 'Ik kijk bij de leenmannen.', 'Jag ser till vasallerna.', 'Dohlížím na vazaly.', 'Megnézem a hűbéreseket.', 'Titingnan ang mga basalyo.', 'Văd de vasali.'],
    ap_bal1: ['오늘도 힘차게!', 'Onward, with vigor!', '今日も元気に！', '今天也加油！', '今天也加油！', '¡Hoy también con ánimo!', 'Hoje também com força!', 'Auch heute mit Schwung!', 'Encore une journée d’entrain !', 'И сегодня бодро!', 'Hôm nay cũng hăng hái!', 'Semangat hari ini!', 'Bugün de gayretle!', 'Dziś też z werwą!', 'Anche oggi con vigore!', 'І сьогодні бадьоро!', 'วันนี้ก็สู้ ๆ!', 'بهمّة اليوم أيضًا!', 'आज भी जोश से!', 'Semangat hari ini!', 'Ook vandaag vol goede moed!', 'Friska tag i dag också!', 'I dnes s chutí!', 'Ma is lendülettel!', 'Sigla ulit ngayon!', 'Și azi cu avânt!'],
    ap_bal2: ['차근차근 가겠소.', 'Step by step.', '一歩ずつ参ります。', '一步一步来。', '一步一步來。', 'Paso a paso.', 'Passo a passo.', 'Schritt für Schritt.', 'Pas à pas.', 'Шаг за шагом.', 'Từng bước một.', 'Selangkah demi selangkah.', 'Adım adım.', 'Krok po kroku.', 'Passo dopo passo.', 'Крок за кроком.', 'ทีละก้าว', 'خطوة بخطوة.', 'एक-एक कदम।', 'Selangkah demi selangkah.', 'Stap voor stap.', 'Steg för steg.', 'Krok za krokem.', 'Lépésről lépésre.', 'Paunti-unti.', 'Pas cu pas.'],
    ap_bal3: ['살림을 두루 살피겠소.', 'Minding the household.', '家のことを見て回ります。', '家事都照看着。', '家事都照看著。', 'Cuido de la casa.', 'Cuido da casa.', 'Ich kümmere mich um den Haushalt.', 'Je veille sur la maison.', 'Присмотрю за хозяйством.', 'Để trông nom việc nhà.', 'Mengurus rumah tangga.', 'Haneye göz kulak oluyorum.', 'Doglądam gospodarstwa.', 'Bado alla casa.', 'Догляну господарство.', 'ขอดูแลเรือน', 'أرعى شؤون البيت.', 'घर-बार संभालते हैं।', 'Mengurus rumah tangga.', 'Ik zorg voor het huishouden.', 'Jag ser till hushållet.', 'Starám se o domácnost.', 'Gondozom a háztartást.', 'Inaasikaso ang tahanan.', 'Am grijă de gospodărie.'],
    // 대화(chat) 대답 · 입력창 이름표. {c} 고을 {m} 돈 {d} 날 {n} 저장 칸
    c_go: ['{c} 가겠소.', 'Off to {c}.', '{c}へ参ります。', '这就去{c}。', '這就去{c}。', 'Vamos a {c}.', 'Vamos a {c}.', 'Auf nach {c}.', 'En route pour {c}.', 'Едем: {c}.', 'Đi {c} thôi.', 'Berangkat ke {c}.', '{c} yolundayız.', 'Ruszamy: {c}.', 'Si va a {c}.', 'Їдемо: {c}.', 'ไป{c}กัน', 'إلى {c}.', '{c} चलते हैं।', 'Bertolak ke {c}.', 'Op naar {c}.', 'Vi far till {c}.', 'Vyrážíme: {c}.', 'Irány {c}.', 'Tayo na sa {c}.', 'Pornim spre {c}.'],
    c_here: ['이미 {c}에 있소.', 'Already in {c}.', 'もう{c}におります。', '已经在{c}了。', '已經在{c}了。', 'Ya estamos en {c}.', 'Já estamos em {c}.', 'Wir sind schon in {c}.', 'Nous sommes déjà à {c}.', 'Мы уже здесь: {c}.', 'Đang ở {c} rồi.', 'Sudah di {c}.', 'Zaten buradayız: {c}.', 'Już tu jesteśmy: {c}.', 'Siamo già a {c}.', 'Ми вже тут: {c}.', 'อยู่ที่{c}แล้ว', 'نحن في {c} بالفعل.', 'पहले से {c} में हैं।', 'Sudah di {c}.', 'We zijn al in {c}.', 'Vi är redan i {c}.', 'Už jsme zde: {c}.', 'Már itt vagyunk: {c}.', 'Nasa {c} na tayo.', 'Suntem deja în {c}.'],
    c_where: ['어느 고을이오?', 'Which town?', 'どの町へ？', '去哪座城？', '去哪座城？', '¿A qué ciudad?', 'Para qual cidade?', 'Welche Stadt?', 'Quelle ville ?', 'В какой город?', 'Đến thành nào?', 'Ke kota mana?', 'Hangi şehir?', 'Do którego miasta?', 'Quale città?', 'До якого міста?', 'ไปเมืองไหน?', 'أي مدينة؟', 'किस नगर?', 'Ke kota mana?', 'Welke stad?', 'Vilken stad?', 'Do kterého města?', 'Melyik városba?', 'Saang bayan?', 'În ce oraș?'],
    c_on: ['알아서 하겠소.', 'Leave it to me.', 'お任せください。', '交给我吧。', '交給我吧。', 'Déjamelo a mí.', 'Deixe comigo.', 'Überlass es mir.', 'Je m’en charge.', 'Положитесь на меня.', 'Cứ để tôi lo.', 'Serahkan padaku.', 'Bana bırakın.', 'Zostaw to mnie.', 'Ci penso io.', 'Покладіться на мене.', 'ไว้ใจได้เลย', 'اترك الأمر لي.', 'मुझ पर छोड़िए।', 'Serahkan kepada saya.', 'Laat het aan mij over.', 'Överlåt det åt mig.', 'Nechte to na mně.', 'Bízza rám.', 'Ako na ang bahala.', 'Lăsați pe mine.'],
    c_off: ['멈추었소.', 'Stopped.', '止めました。', '停下了。', '停下了。', 'Detenido.', 'Parado.', 'Angehalten.', 'Arrêté.', 'Остановлено.', 'Đã dừng.', 'Berhenti.', 'Durdum.', 'Zatrzymano.', 'Fermo.', 'Зупинено.', 'หยุดแล้ว', 'توقفت.', 'रुक गया।', 'Berhenti.', 'Gestopt.', 'Stoppat.', 'Zastaveno.', 'Megálltam.', 'Huminto na.', 'M-am oprit.'],
    c_saved: ['{n}번 칸에 저장했소.', 'Saved to slot {n}.', '{n}番に保存しました。', '已存到第{n}格。', '已存到第{n}格。', 'Guardado en la ranura {n}.', 'Salvo no espaço {n}.', 'In Platz {n} gespeichert.', 'Sauvegardé, case {n}.', 'Сохранено в ячейку {n}.', 'Đã lưu vào ô {n}.', 'Tersimpan di slot {n}.', '{n}. yuvaya kaydedildi.', 'Zapisano w miejscu {n}.', 'Salvato nello slot {n}.', 'Збережено в комірку {n}.', 'บันทึกช่อง {n} แล้ว', 'حُفظ في الخانة {n}.', 'खाना {n} में सहेजा।', 'Disimpan di slot {n}.', 'Opgeslagen in vak {n}.', 'Sparat på plats {n}.', 'Uloženo na pozici {n}.', 'Mentve: {n}. hely.', 'Na-save sa slot {n}.', 'Salvat în locul {n}.'],
    c_over: ['{n}번 칸에 덮어쓸까요? (응/아니)', 'Overwrite slot {n}? (yes/no)', '{n}番に上書き？ (yes/no)', '覆盖第{n}格？ (yes/no)', '覆蓋第{n}格？ (yes/no)', '¿Sobrescribir la ranura {n}? (yes/no)', 'Substituir o espaço {n}? (yes/no)', 'Platz {n} überschreiben? (yes/no)', 'Écraser la case {n} ? (yes/no)', 'Перезаписать ячейку {n}? (yes/no)', 'Ghi đè ô {n}? (yes/no)', 'Timpa slot {n}? (yes/no)', '{n}. yuvanın üzerine yazılsın mı? (yes/no)', 'Nadpisać miejsce {n}? (yes/no)', 'Sovrascrivere lo slot {n}? (yes/no)', 'Перезаписати комірку {n}? (yes/no)', 'เขียนทับช่อง {n}? (yes/no)', 'استبدال الخانة {n}؟ (yes/no)', 'खाना {n} पर लिखें? (yes/no)', 'Tulis ganti slot {n}? (yes/no)', 'Vak {n} overschrijven? (yes/no)', 'Skriva över plats {n}? (yes/no)', 'Přepsat pozici {n}? (yes/no)', 'Felülírjam: {n}. hely? (yes/no)', 'Patungan ang slot {n}? (yes/no)', 'Suprascriu locul {n}? (yes/no)'],
    c_open: ['여기 있소.', 'Here it is.', 'こちらです。', '在这里。', '在這裡。', 'Aquí está.', 'Aqui está.', 'Hier, bitte.', 'Voici.', 'Вот, прошу.', 'Đây ạ.', 'Ini dia.', 'Buyurun.', 'Proszę.', 'Ecco.', 'Ось, прошу.', 'นี่ขอรับ', 'تفضل.', 'यह लीजिए।', 'Ini dia.', 'Alstublieft.', 'Här är det.', 'Tady to je.', 'Tessék.', 'Heto po.', 'Poftim.'],
    c_day: ['하루가 지났소.', 'A day has passed.', '一日が過ぎました。', '过了一天。', '過了一天。', 'Ha pasado un día.', 'Passou um dia.', 'Ein Tag ist vergangen.', 'Un jour a passé.', 'Прошёл день.', 'Một ngày đã qua.', 'Sehari telah berlalu.', 'Bir gün geçti.', 'Minął dzień.', 'È passato un giorno.', 'Минув день.', 'ผ่านไปหนึ่งวัน', 'مرّ يوم.', 'एक दिन बीता।', 'Sehari telah berlalu.', 'Er is een dag voorbij.', 'En dag har gått.', 'Uplynul den.', 'Eltelt egy nap.', 'Lumipas ang isang araw.', 'A trecut o zi.'],
    c_no: ['지금은 못 하오.', 'Not possible now.', '今はできません。', '现在不行。', '現在不行。', 'Ahora no se puede.', 'Agora não dá.', 'Geht gerade nicht.', 'Impossible pour l’instant.', 'Сейчас нельзя.', 'Lúc này chưa được.', 'Belum bisa sekarang.', 'Şimdi olmaz.', 'Teraz się nie da.', 'Ora non si può.', 'Зараз не можна.', 'ตอนนี้ยังไม่ได้', 'غير ممكن الآن.', 'अभी नहीं हो सकता।', 'Tidak boleh sekarang.', 'Nu niet mogelijk.', 'Går inte nu.', 'Teď to nejde.', 'Most nem lehet.', 'Hindi pwede ngayon.', 'Acum nu se poate.'],
    c_stat: ['{c} · 현재 돈 {m}냥 · {d}일차', '{c} · {m} nyang · Day {d}', '{c} · 所持金 {m}両 · {d}日目', '{c} · 钱 {m}两 · 第{d}天', '{c} · 錢 {m}兩 · 第{d}天', '{c} · {m} nyang · Día {d}', '{c} · {m} nyang · Dia {d}', '{c} · {m} Nyang · Tag {d}', '{c} · {m} nyang · Jour {d}', '{c} · {m} нян · День {d}', '{c} · {m} nyang · Ngày {d}', '{c} · {m} nyang · Hari {d}', '{c} · {m} nyang · {d}. gün', '{c} · {m} nyang · Dzień {d}', '{c} · {m} nyang · Giorno {d}', '{c} · {m} нян · День {d}', '{c} · {m} นยาง · วันที่ {d}', '{c} · {m} نيانغ · اليوم {d}', '{c} · {m} न्यांग · दिन {d}', '{c} · {m} nyang · Hari {d}', '{c} · {m} nyang · Dag {d}', '{c} · {m} nyang · Dag {d}', '{c} · {m} nyang · Den {d}', '{c} · {m} nyang · {d}. nap', '{c} · {m} nyang · Araw {d}', '{c} · {m} nyang · Ziua {d}'],
    c_poor: ['돈이 적으니 장사부터 하시오.', 'Coin is short. Trade first.', '銭が少ない。まず商いを。', '钱不多，先做买卖吧。', '錢不多，先做買賣吧。', 'Poco dinero: primero, comerciar.', 'Pouco dinheiro: primeiro, negociar.', 'Wenig Geld: erst handeln.', 'Peu d’argent : d’abord le commerce.', 'Денег мало: сначала торговля.', 'Ít tiền, hãy buôn bán trước.', 'Uang sedikit, berdaganglah dulu.', 'Para az, önce ticaret.', 'Mało pieniędzy: najpierw handel.', 'Pochi soldi: prima il commercio.', 'Грошей мало: спершу торгівля.', 'เงินน้อย ค้าขายก่อนเถิด', 'المال قليل، ابدأ بالتجارة.', 'पैसे कम हैं, पहले व्यापार करें।', 'Wang sedikit, berniaga dahulu.', 'Weinig geld: eerst handelen.', 'Ont om mynt: handla först.', 'Málo peněz: nejdřív obchod.', 'Kevés a pénz: előbb kereskedés.', 'Kaunti ang pera, magnegosyo muna.', 'Bani puțini: întâi negoțul.'],
    c_tired: ['기력이 낮소. 하루 쉬시오.', 'Low stamina. Rest a day.', '体力が低い。一日休みを。', '体力不足，歇一天吧。', '體力不足，歇一天吧。', 'Poca energía: descansa un día.', 'Pouca energia: descanse um dia.', 'Wenig Kraft: einen Tag ruhen.', 'Peu d’énergie : un jour de repos.', 'Мало сил: отдохните день.', 'Sức yếu, nghỉ một ngày đi.', 'Tenaga rendah, istirahat sehari.', 'Güç az, bir gün dinlenin.', 'Mało sił: odpocznij dzień.', 'Poca energia: riposa un giorno.', 'Мало сил: відпочиньте день.', 'แรงน้อย พักสักวันเถิด', 'الطاقة منخفضة، استرح يومًا.', 'ताकत कम है, एक दिन आराम करें।', 'Tenaga rendah, rehat sehari.', 'Weinig kracht: rust een dag.', 'Lite ork: vila en dag.', 'Málo sil: den odpočiňte.', 'Kevés az erő: pihenjen egy napot.', 'Mababa ang lakas, magpahinga muna.', 'Puțină vlagă: odihnă o zi.'],
    c_ret0: ['가신이 없소. 사람부터 구하시오.', 'No retainers. Find people first.', '家臣がいません。まず人を。', '没有家臣，先招人吧。', '沒有家臣，先招人吧。', 'Sin vasallos: busca gente.', 'Sem vassalos: procure gente.', 'Keine Gefolgsleute: erst Leute suchen.', 'Aucun vassal : cherchez des gens.', 'Нет вассалов: найдите людей.', 'Chưa có gia thần, hãy tìm người.', 'Belum ada pengikut, cari orang dulu.', 'Maiyet yok, önce adam bulun.', 'Brak wasali: najpierw znajdź ludzi.', 'Nessun vassallo: cerca gente.', 'Немає васалів: знайдіть людей.', 'ยังไม่มีข้ารับใช้ หาคนก่อนเถิด', 'لا أتباع. ابحث عن رجال أولًا.', 'अनुचर नहीं हैं, पहले लोग खोजें।', 'Tiada pengikut, cari orang dahulu.', 'Geen leenmannen: zoek eerst mensen.', 'Inga vasaller: sök folk först.', 'Žádní vazalové: nejdřív najděte lidi.', 'Nincs hűbéres: előbb embert keressen.', 'Walang basalyo, maghanap muna ng tao.', 'Fără vasali: găsiți întâi oameni.'],
    c_tech: ['연구할 때요.', 'Time for research.', '研究の時です。', '该研究了。', '該研究了。', 'Hora de investigar.', 'Hora de pesquisar.', 'Zeit zu forschen.', 'C’est l’heure de la recherche.', 'Пора исследовать.', 'Đến lúc nghiên cứu.', 'Saatnya meneliti.', 'Araştırma zamanı.', 'Czas na badania.', 'È ora di ricerca.', 'Час досліджувати.', 'ถึงเวลาวิจัย', 'حان وقت البحث.', 'शोध का समय है।', 'Masa untuk menyelidik.', 'Tijd voor onderzoek.', 'Dags att forska.', 'Čas na výzkum.', 'Ideje kutatni.', 'Oras nang magsaliksik.', 'E vremea cercetării.'],
    chat: ['말 걸기', 'Talk', '話す', '说话', '說話', 'Hablar', 'Falar', 'Reden', 'Parler', 'Говорить', 'Nói chuyện', 'Bicara', 'Konuş', 'Rozmowa', 'Parla', 'Говорити', 'พูดคุย', 'تحدّث', 'बात करें', 'Bercakap', 'Praten', 'Prata', 'Mluvit', 'Beszéd', 'Kausapin', 'Vorbește'],
    chat_ph: ['예: 한양으로 가줘', 'Type here', 'ここに入力', '在此输入', '在此輸入', 'Escribe aquí', 'Escreva aqui', 'Hier tippen', 'Écrivez ici', 'Пишите здесь', 'Nhập ở đây', 'Ketik di sini', 'Buraya yazın', 'Pisz tutaj', 'Scrivi qui', 'Пишіть тут', 'พิมพ์ที่นี่', 'اكتب هنا', 'यहाँ लिखें', 'Taip di sini', 'Typ hier', 'Skriv här', 'Pište sem', 'Írjon ide', 'Mag-type dito', 'Scrie aici']
  };
  const lang = () => { try { const l = (window.TJ_LANG1210 && TJ_LANG1210.cur && TJ_LANG1210.cur()) || window.LANG || 'ko'; return LANGS.includes(l) ? l : (LANGS.find(x => x === String(l).split('-')[0]) || 'en'); } catch (e) { return 'ko'; } };
  const T = k => { const row = TXT[k]; if (!row) return k; return row[LANGS.indexOf(lang())] || row[1] || row[0]; };

  // ================= 1. NPC 이름 =================
  const NK = 'npcName1213', DEF = { bangja: '방자', bangnyeon: '방년이' };
  const nmap = () => { const m = jget(NK, {}); return (m && typeof m === 'object') ? m : {}; };
  const nsave = m => ls.set(NK, JSON.stringify(m));
  const ret = () => (hasG() && Array.isArray(G.ret)) ? G.ret : [];
  const retById = id => ret().find(r => String(r.id) === String(id));
  function histNames() {
    const s = new Set();
    try { if (typeof HIST_PEOPLE !== 'undefined') HIST_PEOPLE.forEach(h => h && h.n && s.add(String(h.n))); } catch (e) { }
    try { if (typeof HIST_ALL !== 'undefined') HIST_ALL.forEach(h => h && h.n && s.add(String(h.n))); } catch (e) { }
    try { if (typeof TIME_HEROES !== 'undefined') TIME_HEROES.forEach(h => { if (h && h.n) s.add(String(h.n)); if (h && h.realN) s.add(String(h.realN)); }); } catch (e) { }
    return s;
  }
  function isHistorical(r) {
    if (!r) return false; if (r.hist || r.isTimeHero || r.thId) return true;
    if (/^(th_|h_)/.test(String(r.rid || '')) || /^(th_|h_)/.test(String(r.id || ''))) return true;
    const n = String(r.n0 || r.n || '').replace(/\s*\(\?\)\s*$/, '');
    return histNames().has(n);
  }
  function getNpcDisplayName(id) {
    const m = nmap(), k = String(id);
    if (k === 'bangja' || k === 'bangnyeon') return m[k] || DEF[k];
    const rid = k.startsWith('ret:') ? k.slice(4) : k, r = retById(rid);
    if (m['ret:' + rid] && !(r && isHistorical(r))) return m['ret:' + rid];
    return r ? String(r.n) : k;
  }
  window.getNpcDisplayName = getNpcDisplayName;

  // 방자·방년이: B.name 을 읽을 때마다 바꾼 이름이 나오게(bangja1210 의 모든 표시가 B.name[sp] 를 씀)
  try { for (const k of Object.keys(DEF)) Object.defineProperty(B.name, k, { get: () => getNpcDisplayName(k), enumerable: true, configurable: true }); } catch (e) { console.error('[bangja_agent1213 name]', e); }

  // 이름 뒤 토씨: 처음 이름(방자·방년이)은 받침 없음 → 바꾼 이름에 받침이 있으면 토씨를 바꿈
  const batchim = n => { const c = String(n).charCodeAt(String(n).length - 1) - 0xAC00; return c >= 0 && c < 11172 ? c % 28 : 0; };
  const JOSA = { '가': '이', '는': '은', '를': '을', '와': '과', '랑': '이랑', '라': '이라', '요': '이요', '여': '이여', '유': '이유', '야': '아', '나': '이나', '로': '으로' };
  const RX = /(방년이|방자)(가|는|를|와|랑|라|요|여|유|야|나|로)?(?![하히])/g;
  function swapNames(text) {
    const m = nmap(); if (!m.bangja && !m.bangnyeon) return text;
    return String(text).replace(RX, (all, base, j) => {
      const key = base === '방자' ? 'bangja' : 'bangnyeon', nn = m[key]; if (!nn) return all;
      if (!j) return nn; const b = batchim(nn); if (!b) return nn + j;
      if (j === '로' && b === 8) return nn + '로'; return nn + (JOSA[j] || j);
    });
  }
  B.swapNames = swapNames;
  // 대사 자료(고용·인사·축하·부름·그만) 원본을 한 번 떠 두고, 이름이 바뀔 때마다 원본에서 다시 만든다
  const DATA = ['HIRE1210', 'GREET1210', 'CHEER1210', 'CALL1210', 'NUDGE1210'], ORIG = {};
  function rerender() {
    for (const k of DATA) {
      const live = window[k]; if (!live) continue;
      if (!ORIG[k]) { try { ORIG[k] = JSON.parse(JSON.stringify(live)); } catch (e) { continue; } }
      (function walk(src, dst) { for (const key of Object.keys(src)) { const v = src[key]; if (typeof v === 'string') { if (/방자|방년이/.test(v)) dst[key] = swapNames(v); } else if (v && typeof v === 'object' && dst[key] && typeof dst[key] === 'object') walk(v, dst[key]); } })(ORIG[k], live);
    }
  }
  // 가신: 바꾼 이름을 G.ret[*].n 에 넣는다(원래 이름은 n0) → 게임의 모든 가신 표시가 그대로 따라옴
  function applyRet() {
    const m = nmap(); for (const r of ret()) {
      const nn = m['ret:' + r.id];
      if (nn && !isHistorical(r)) { if (r.n0 == null) r.n0 = r.n; if (r.n !== nn) r.n = nn; }
      else if (!nn && r.n0 != null) { r.n = r.n0; delete r.n0; }
    }
  }
  function checkName(n) {
    n = String(n == null ? '' : n).replace(/\s+/g, ' ').trim();
    if (!n || n.length > 8 || /[<>&"'`\\{}|:;=]/.test(n) || /^\d+$/.test(n)) return { ok: false };
    try { if (window.WordFilter1211) { const r = WordFilter1211.check(n); if (r && r.ok === false) return { ok: false }; } } catch (e) { }
    return { ok: true, n };
  }
  // id: 'bangja' | 'bangnyeon' | 'ret:<id>' | 가신 id. name 이 비면 처음 이름으로
  function rename(id, name) {
    let k = String(id); if (k !== 'bangja' && k !== 'bangnyeon') { const rid = k.startsWith('ret:') ? k.slice(4) : k; const r = retById(rid); if (!r) return { ok: false, why: 'no_npc' }; if (isHistorical(r)) return { ok: false, why: 'historical' }; k = 'ret:' + r.id; }
    const m = nmap();
    if (name == null || String(name).trim() === '') delete m[k];
    else { const c = checkName(name); if (!c.ok) return { ok: false, why: 'bad_name' }; const def = k in DEF ? DEF[k] : null; if (def && c.n === def) delete m[k]; else m[k] = c.n; }
    nsave(m); applyRet(); rerender(); try { if (typeof refresh === 'function') refresh(); } catch (e) { }
    return { ok: true, npc: k, name: getNpcDisplayName(k) };
  }
  function renameList() {
    const L = []; const pick = (B.getPick && B.getPick()) || (B.state && B.state().companion);
    if (pick) L.push({ id: pick, n: getNpcDisplayName(pick), def: DEF[pick], role: T('helper'), hist: false });
    for (const r of ret()) L.push({ id: 'ret:' + r.id, n: String(r.n), def: String(r.n0 != null ? r.n0 : r.n), role: T('ret') + (r.job ? ' · ' + r.job : ''), hist: isHistorical(r) });
    return L;
  }

  // ---- 이름 입력 상자(bangja1210 상자와 같은 모양) ----
  function nameBox(title, cur, sugg) {
    return new Promise(res => {
      const o = document.createElement('div'); o.className = 'bangja-modal';
      o.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(10,6,3,.62);display:flex;align-items:center;justify-content:center;font-family:"Gowun Batang",serif';
      const btn = (k, l, hot) => '<button data-k="' + esc(k) + '" style="flex:1;min-width:84px;padding:10px;background:' + (hot ? '#a8452f' : '#3b2a1d') + ';color:#f3e7c9;border:1px solid ' + (hot ? '#e9c46a' : '#8a6a3a') + ';border-radius:6px;font-size:15px;cursor:pointer">' + esc(l) + '</button>';
      o.innerHTML = '<div style="width:min(420px,90vw);background:#2a1a10;border:2px solid #c9a24a;border-radius:10px;padding:18px;color:#f3e7c9;text-align:center">'
        + '<div style="font-size:19px;font-weight:700;margin-bottom:10px">' + esc(title) + '</div>'
        + (sugg && sugg.length ? '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">' + btn('@keep', T('keep') + ' · ' + cur) + sugg.map(s => btn('=' + s, s)).join('') + '</div>' : '')
        + '<input id="bj-nm" maxlength="8" value="' + (sugg ? '' : esc(cur)) + '" placeholder="' + esc(T('custom')) + '" style="width:100%;box-sizing:border-box;padding:10px;border-radius:6px;border:1px solid #8a6a3a;background:#1d140c;color:#f3e7c9;font-size:16px;text-align:center">'
        + '<div id="bj-nm-bad" style="font-size:12px;color:#e9a06a;min-height:16px;margin:4px 0"></div>'
        + '<div style="display:flex;gap:10px">' + btn('@cancel', T('cancel')) + btn('@ok', T('ok'), true) + '</div></div>';
      document.body.appendChild(o); const inp = o.querySelector('#bj-nm');
      const done = v => { o.remove(); res(v); };
      const ok = () => { const c = checkName(inp.value); if (!c.ok) { o.querySelector('#bj-nm-bad').textContent = T('bad'); return; } done(c.n); };
      o.querySelectorAll('button').forEach(b => b.onclick = () => { const k = b.dataset.k; if (k === '@cancel') done(null); else if (k === '@keep') done(''); else if (k === '@ok') ok(); else done(k.slice(1)); });
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') ok(); if (e.key === 'Escape') done(null); });
      setTimeout(() => { try { inp.focus(); } catch (e) { } }, 0);
    });
  }
  const SUGG = { bangja: ['돌쇠', '마당쇠', '억쇠'], bangnyeon: ['꽃분이', '삼월이', '복순이'] };
  // 오두막 첫 만남: 고른 한 명에게 한 번만 이름을 물음(bangja1210 choose() 의 갈고리에서 부름)
  async function firstMeetName(sp) {
    if (!DEF[sp]) return; const m = nmap(); m._asked = m._asked || {}; if (m._asked[sp]) return;
    const v = await nameBox(T('naming') + ' · ' + DEF[sp], getNpcDisplayName(sp), SUGG[sp]);
    const m2 = nmap(); m2._asked = m2._asked || {}; m2._asked[sp] = 1; nsave(m2);
    if (v) rename(sp, v);
  }
  // 개명 창(설정 → 이름 바꾸기): 내 도우미 + 가신 전체, 역사 인물은 잠김
  function renameWin() {
    if (typeof openWin !== 'function') return;
    const draw = () => {
      const L = renameList();
      openWin(T('rename'), L.length ? '<table class="tbl">' + L.map((x, i) => '<tr><td><b>' + esc(x.n) + '</b>' + (x.n !== x.def ? ' <small>(' + esc(x.def) + ')</small>' : '') + '<br><small>' + esc(x.role) + '</small></td><td class="tb">'
        + (x.hist ? '<small>' + esc(T('hist')) + '</small>' : '<button data-rn="' + i + '">' + esc(T('rename')) + '</button>' + (x.n !== x.def ? '<button data-rs="' + i + '">' + esc(T('reset')) + '</button>' : '')) + '</td></tr>').join('') + '</table>' : '<p>-</p>', w => {
        w.querySelectorAll('[data-rn]').forEach(b => b.addEventListener('click', async () => { const x = L[+b.dataset.rn]; const v = await nameBox(T('rename') + ' · ' + x.def, x.n, null); if (v) { const r = rename(x.id, v); if (!r.ok && typeof toast === 'function') toast(T('bad')); } draw(); }));
        w.querySelectorAll('[data-rs]').forEach(b => b.addEventListener('click', () => { rename(L[+b.dataset.rs].id, ''); draw(); }));
      });
    };
    draw();
  }
  // 설정 창 끝에 「이름 바꾸기」 단추(설정 단추는 settingsWin 을 이름으로 부르므로 바꿔 끼우면 따라옴)
  try {
    if (typeof settingsWin === 'function' && !settingsWin.__ba1213) {
      const _sw = settingsWin;
      settingsWin = function () { const r = _sw.apply(this, arguments); try { const list = document.querySelector('#win .menu-list'); if (list && !list.querySelector('[data-m="rename1213"]')) { const b = document.createElement('button'); b.className = 'act'; b.dataset.m = 'rename1213'; b.innerHTML = '<span>' + esc(T('rename')) + '</span>'; b.addEventListener('click', renameWin); list.appendChild(b); } } catch (e) { } return r; };
      settingsWin.__ba1213 = 1;
    }
  } catch (e) { console.error('[bangja_agent1213 settings]', e); }
  // 불러오기 뒤·새 가신이 들어온 뒤에도 바꾼 이름이 붙게(가벼운 확인)
  let retSig = ''; setInterval(() => { try { const s = ret().map(r => r.id + ':' + r.n).join('|'); if (s !== retSig) { applyRet(); retSig = ret().map(r => r.id + ':' + r.n).join('|'); } } catch (e) { } }, 1000);
  rerender();

  // ================= 2. 요금 단계 =================
  const E1 = 'bangjaEnt1210', E2 = 'bangjaEnt1213';
  const q = location.search || '';
  if (/[?&]test=bangja[12]\b/.test(q)) window.BANGJA_PAID = true;   // 1단계 시험 = 기존 이용권 판정에 그대로
  const alive = e => !!e && !(e.exp && Date.parse(e.exp) <= Date.now()) && !(typeof e.expAt === 'number' && e.expAt <= Date.now());
  function syncEnt() {
    const e1 = jget(E1, null);
    if (e1 && !alive(e1)) ls.del(E1);   // 1단계 기간 끝 → 이용권 지움(bangja1210 도 만료로 봄)
    const t1 = realT1();
    const e2 = jget(E2, {}) || {};
    if (!t1 && e2.t2) { e2.cancelled = { at: Date.now(), why: 'tier1_ended', t2: e2.t2 }; delete e2.t2; ls.set(E2, JSON.stringify(e2)); }   // 번들 해지
    const t2 = t1 && (window.BANGJA_TIER === 2 || /[?&]test=bangja2\b/.test(q) || (e2.t2 && alive(e2.t2)));
    return t1 ? (t2 ? 2 : 1) : 0;
  }
  // ---- 무료 체험: 주 1시간(오너 결정 12/13). 결제 안 한 사람도 방자 AI 대화·에이전트 기능을 한 주에 1시간까지 씀 ----
  //  시간은 방자 기능을 쓰는 동안만 셈(명령 뒤 60초 · 방자 상자/부름/말하는 중, 탭이 보일 때). 한 주 = 한국시간 월요일 0시부터.
  //  체험 중에는 window.BANGJA_PAID 를 켜서 bangja1210 의 고용 대화 흐름이 그대로 열리고, 다 쓰면 끄고 결제 안내 상자를 띄움.
  const TK = 'bangjaTrial1213', TLIMIT = 3600e3;
  let trialPaid = false, lastUse = 0, lastOverBox = 0;
  function realT1() {
    if (typeof B.paid !== 'function') return false;
    if (!trialPaid) return !!B.paid();
    const was = window.BANGJA_PAID; window.BANGJA_PAID = false; try { return !!B.paid(); } finally { window.BANGJA_PAID = was; }
  }
  const weekStart = () => { const k = new Date(Date.now() + 9 * 3600e3), dow = (k.getUTCDay() + 6) % 7; k.setUTCHours(0, 0, 0, 0); k.setUTCDate(k.getUTCDate() - dow); return k.toISOString().slice(0, 10); };
  function tload() { const t = jget(TK, {}) || {}, w = weekStart(); return t.wk === w ? Object.assign({ used: 0, over: false }, t) : { wk: w, used: 0, over: false }; }
  const trialLeft = () => Math.max(0, TLIMIT - tload().used);
  const markUse = () => { lastUse = Date.now(); };
  const tier = () => { try { const r = syncEnt(); if (r > 0) return r; return trialLeft() > 0 ? 2 : 0; } catch (e) { return 0; } };
  const isTrial = () => { try { return syncEnt() === 0 && trialLeft() > 0; } catch (e) { return false; } };
  function trialOverBox() {
    if (Date.now() - lastOverBox < 60e3 || $q('.bangja-modal')) return; lastOverBox = Date.now();
    const o = document.createElement('div'); o.className = 'bangja-modal';
    o.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(10,6,3,.62);display:flex;align-items:center;justify-content:center;font-family:"Gowun Batang",serif';
    o.innerHTML = '<div style="width:min(400px,90vw);background:#2a1a10;border:2px solid #c9a24a;border-radius:10px;padding:20px;color:#f3e7c9;text-align:center">'
      + '<div style="font-size:19px;font-weight:700;margin-bottom:8px">' + esc(T('trial_over')) + '</div><div style="font-size:14px;opacity:.85;margin-bottom:14px">' + esc(T('trial_reset')) + '</div>'
      + '<div style="display:flex;gap:10px"><button data-k="no" style="flex:1;padding:10px;background:#3b2a1d;color:#f3e7c9;border:1px solid #8a6a3a;border-radius:6px;font-size:15px">' + esc(T('cancel')) + '</button>'
      + '<button data-k="buy" style="flex:1;padding:10px;background:#a8452f;color:#fff;border:1px solid #e9c46a;border-radius:6px;font-size:15px">' + esc(T('subscribe')) + '</button></div></div>';
    document.body.appendChild(o);
    o.querySelectorAll('button').forEach(b => b.onclick = async () => {
      o.remove(); if (b.dataset.k !== 'buy') return;
      try { if (window.BangjaBilling && typeof BangjaBilling.buy === 'function') { const r = await BangjaBilling.buy(sp()); if (r === 'ok' && typeof toast === 'function') toast(T('subscribe') + ' ✓'); }
        else if (inGame() && typeof openBuilding === 'function') { if (UI.mode !== 'town') setMode('town'); openBuilding('bangja'); } } catch (e) { }
    });
  }
  setInterval(() => {
    try {
      const testPaid = /[?&]test=bangja(paid|[12])\b/.test(q);
      if (syncEnt() > 0) { if (trialPaid) { trialPaid = false; window.BANGJA_PAID = testPaid; } return; }
      const t = tload();
      if (t.used < TLIMIT) {
        if (!trialPaid && window.BANGJA_PAID !== true) { window.BANGJA_PAID = true; trialPaid = true; }
        const active = document.visibilityState !== 'hidden' && (Date.now() - lastUse < 60e3 || !!$q('.bangja-modal,.bangja-call') || B.speaking || B.busy);
        if (active) { t.used = Math.min(TLIMIT, t.used + 1000); ls.set(TK, JSON.stringify(t)); }
      } else {
        if (trialPaid) { window.BANGJA_PAID = false; trialPaid = false; }
        if (!t.over) { t.over = true; ls.set(TK, JSON.stringify(t)); trialOverBox(); }
      }
    } catch (e) { }
  }, 1000);
  try { const _ask = B.ask; if (typeof _ask === 'function') B.ask = function () { markUse(); return _ask.apply(this, arguments); }; } catch (e) { }
  // 2단계 가입: 1단계가 있을 때만(실제 결제는 BangjaBilling.buy('bangja_ctrl_m') 연결 자리)
  async function buyTier2() {
    if (syncEnt() < 1) return { ok: false, why: 'need_tier1' };   // 체험 시간은 1단계 구독이 아님
    if (window.BangjaBilling && typeof BangjaBilling.buy === 'function') { try { const r = await BangjaBilling.buy('bangja_ctrl_m'); if (r !== 'ok') return { ok: false, why: String(r) }; } catch (e) { return { ok: false, why: 'error' }; } }
    const e2 = jget(E2, {}) || {}; e2.t2 = { at: Date.now(), test: !window.BangjaBilling }; ls.set(E2, JSON.stringify(e2)); return { ok: true, tier: tier() };
  }

  // ================= 3. 대사(확인·거절·그만) =================
  const sp = () => (B.getPick && B.getPick()) || (B.state && B.state().companion) || 'bangja';
  const LINE = {
    confirm: { bangja: '나리, {q} 정말 그리 헐깝쇼? 한 번 더 말씀해 주셔유.', bangnyeon: '나리, {q} 그리할까요? 한 번 더 일러 주세요.' },
    done: { bangja: '분부대로 했슈.', bangnyeon: '말씀대로 했습니다.' },
    busy: { bangja: '나리, 지금은 손이 묶여 있슈. 조금 있다 다시 말씀해 주셔유.', bangnyeon: '나리, 지금은 어렵겠어요. 조금 뒤에 다시 일러 주세요.' },
    tier: { bangja: '그건 음성조작 이용권이 있어야 허는 일이유.', bangnyeon: '그 일은 음성조작 이용권이 있어야 해 드릴 수 있어요.' },
    unknown: { bangja: '소인이 못 알아들었슈. 다시 한 번 말씀해 주셔유.', bangnyeon: '쇤네가 잘 못 알아들었어요. 다시 일러 주세요.' },
    fail: { bangja: '그건 지금 헐 수가 없슈.', bangnyeon: '그건 지금은 할 수 없어요.' }
  };
  const line = (k, v) => { const r = LINE[k] || LINE.fail; return String(r[sp()] || r.bangja).replace('{q}', v || ''); };
  let lastSaid = '';   // 방금 한 말(chat 이 결과로 돌려줌)
  const speakT = (t, ms) => { lastSaid = String(t); emit('bangja:say', { text: lastSaid }); try { if (typeof toast === 'function') toast(getNpcDisplayName(sp()) + ': ' + t, ms || 3200); } catch (e) { } };   // 글자만(소리 없음), 큰 대사 상자를 막지 않음

  // 「그만」(오너 결정: 2~3번 되풀이해야 멈춤, 세게 말하면 바로)
  const SK = 'bangjaStop1210';
  let autoplay = { on: false, goal: '' };
  function stop(text) {
    let k = 0; try { k = typeof B.stopIntent === 'function' ? B.stopIntent(text || '그만') : 1; } catch (e) { k = 1; }
    if (!k) return { ok: false, why: 'not_stop' };
    const st = jget(SK, {}) || {}, now = Date.now(); st.win = (st.win || []).filter(x => now - x < 5 * 60e3); if (k === 1) st.win.push(now);
    const quit = k === 2 || st.win.length >= 3, ND = window.NUDGE1210, pool = ND && ND.stop ? ND.stop.filter(x => x.t === (quit ? 'quit' : 'tease')) : [];
    if (quit) { st.win = []; st.muteUntil = now + (k === 2 ? 60 : 30) * 60e3; try { if (hasG()) { G.nd1210 = G.nd1210 || {}; G.nd1210.stop = { until: st.muteUntil, strong: k === 2 }; } } catch (e) { } autoStop('stop'); queue.length = 0; pend.clear(); }
    ls.set(SK, JSON.stringify(st));
    const l = pool[Math.floor(Math.random() * pool.length)]; if (l) speakT(l[sp()] || l.bangja);
    return { ok: true, stopped: quit, count: quit ? 0 : st.win.length, strong: k === 2 };
  }

  // ================= 4. 상태 읽기 =================
  function state() {
    const scr = vis($q('#game')) ? 'game' : vis($q('#create')) ? 'create' : 'title';
    const w = $q('#win'), m = $q('#msg'), out = { v: VERSION, screen: scr, tier: tier(), companion: (B.getPick && B.getPick()) || null, names: { bangja: getNpcDisplayName('bangja'), bangnyeon: getNpcDisplayName('bangnyeon') }, stopMuted: !!(B.stopMuted && B.stopMuted()), autoplay: autoplay.on };
    if (autoplay.on) out.goal = autoplay.goal;
    { const tt = tload(); out.paidTier = syncEnt(); out.trial = { on: out.paidTier === 0 && tt.used < TLIMIT, usedMin: Math.floor(tt.used / 60e3), leftMin: Math.ceil(Math.max(0, TLIMIT - tt.used) / 60e3), week: tt.wk }; }
    try { out.free = !!(B.free && B.free()); } catch (e) { out.free = false; }
    out.win = w && !w.hidden ? (w.dataset.title || '') : null;
    out.msg = m && !m.hidden ? { open: true, text: ($q('#msgtext') || {}).textContent || '', choices: [...document.querySelectorAll('#msgchoices .choice')].map(b => b.textContent) } : { open: false };
    out.modal = !!$q('.bangja-modal');
    if (typeof UI !== 'undefined') { out.mode = UI.mode; out.menu = UI.cmd || null; out.busy = !!UI.busy; }
    if (!hasG()) return out;
    const p = G.p, c = G.cities && G.cities[p.city];
    let label = ''; try { label = typeof reignLabel === 'function' ? reignLabel() : ''; } catch (e) { }
    let season = null; try { season = typeof seasonIdx === 'function' ? ['봄', '여름', '가을', '겨울'][seasonIdx(G.m)] : null; } catch (e) { }
    out.date = { y: G.y, m: G.m, d: G.d, label, season };
    out.money = p.money; out.sta = p.sta; out.staMax = +((p.st || {}).hp) || 100;
    const KS = ['str', 'int', 'cha', 'spe', 'tac', 'biz', 'cra']; out.stats = {}; out.statsEff = {};
    for (const k of KS) { out.stats[k] = (p.st || {})[k]; try { out.statsEff[k] = typeof eff === 'function' ? eff(k) : out.stats[k]; } catch (e) { out.statsEff[k] = out.stats[k]; } }
    let prof = p.prof, rank = p.rank; try { prof = profById(p.prof).n; } catch (e) { } try { rank = RANKS[p.rank].n; } catch (e) { }
    out.who = { name: p.name, age: p.age, prof, rank, fame: p.fame, notor: p.notor, days: p.days };
    if (c) { let owner = c.owner; try { owner = nationName(c.owner); } catch (e) { } out.place = { id: c.id, name: c.name, prov: c.prov, owner }; }
    out.inv = { goods: Object.assign({}, p.goods || {}), meds: Object.assign({}, p.meds || {}), items: (p.items || []).slice(), prods: Object.fromEntries(Object.entries(p.prods || {}).filter(x => x[1] > 0)) };
    out.retainers = ret().map(r => ({ id: r.id, name: String(r.n), job: r.job, loy: r.loy, hist: isHistorical(r) }));
    return out;
  }
  function getPath(path) { const s = state(); if (!path) return s; return String(path).split('.').reduce((o, k) => (o == null ? undefined : o[k]), s); }

  // ================= 5. 명령 =================
  const inGame = () => hasG() && vis($q('#game'));
  const msgOpen = () => { const m = $q('#msg'); return !!m && !m.hidden; };
  const menu = (id, fnName) => async () => { const fn = window[fnName]; if (typeof fn !== 'function') return { ok: false, why: 'missing' }; if (typeof closeWinSafe === 'function') closeWinSafe(); UI.cmd = id; fn(); if (typeof refresh === 'function') refresh(); return { ok: true }; };
  const findCity = v => { if (!hasG() || v == null) return null; const s = String(v).trim(); return Object.values(G.cities).find(c => c.id === s || c.name === s) || Object.values(G.cities).find(c => String(c.name).startsWith(s)) || null; };
  const bldHere = v => { if (!hasG() || v == null || typeof BUILD !== 'object') return null; const s = String(v).trim(); const id = BUILD[s] ? s : Object.keys(BUILD).find(k => BUILD[k] && BUILD[k].n === s); if (!id) return null; const L = UI.layout && UI.layout.objs; if (L && !L.some(o => o.type === 'b' && o.id === id)) return null; return id; };
  const LAST = 'bangjaLastSlot1213';
  const CMD = {
    status: { tier: 2, fn: menu('status', 'statusWin') },
    inventory: { tier: 2, fn: menu('inv', 'invWin') },
    research: { tier: 2, fn: menu('research', 'researchWin') },
    retainers: { tier: 2, fn: menu('ret', 'retWin') },
    realm: { tier: 2, fn: menu('realm', 'realmWin') },
    settings: { tier: 2, fn: menu('save', 'settingsWin') },
    rename_menu: { tier: 2, fn: async () => { if (typeof closeWinSafe === 'function') closeWinSafe(); renameWin(); return { ok: true }; } },
    map: { tier: 2, fn: async () => { UI.cmd = null; setMode('map'); return { ok: true }; } },
    town: { tier: 2, fn: async () => { UI.cmd = null; setMode('town'); return { ok: true }; } },
    close: { tier: 2, msgOk: true, fn: async () => { const b = $q('.bangja-modal button[data-k="cancel"],.bangja-modal button[data-k="no"],.bangja-modal button[data-k="@cancel"]'); if (b) { b.click(); return { ok: true }; } closeWin(); return { ok: true }; } },
    next_day: { tier: 2, fn: async () => { const c = G.cities[G.p.city], home = (G.p.home || []).includes(c.id); UI.busy = true; try { await rest(home ? 'home' : 'tavern'); } finally { UI.busy = false; refresh(); } return { ok: true, where: home ? 'home' : 'tavern' }; } },
    save: { tier: 2, confirm: a => (a.slot || +ls.get(LAST) || 1) + '번 칸에 저장, ', fn: async a => { const n = Math.max(1, Math.min(24, +(a.slot || ls.get(LAST) || 1))); G.savedAt = Date.now(); const ok = lsSet(SKEY + n, JSON.stringify(G)); if (ok) ls.set(LAST, String(n)); toast(ok ? n + '번 칸에 저장했다' : '저장할 수 없는 환경이다'); return { ok: !!ok, slot: n }; } },
    load: { tier: 2, inTitle: true, confirm: a => (a.slot || 1) + '번 칸 불러오기, ', fn: async a => { const n = +(a.slot || 1); if (typeof closeWinSafe === 'function') closeWinSafe(); const ok = loadSlot(n); return { ok: ok !== false, slot: n }; } },
    building: { tier: 2, fn: async a => { const id = bldHere(a.id || a.name); if (!id) return { ok: false, why: 'no_building' }; if (UI.mode !== 'town') setMode('town'); openBuilding(id); return { ok: true, id }; } },
    travel: { tier: 2, confirm: a => { const c = findCity(a.city); return (c ? c.name : a.city) + '(으)로 길 떠나기, '; }, fn: async a => { const c = findCity(a.city); if (!c) return { ok: false, why: 'no_city' }; if (c.id === G.p.city) return { ok: true, here: true }; try { await travel(c.id); } finally { UI.busy = false; refresh(); } return { ok: G.p.city === c.id, city: c.id }; } },
    'msg.next': { tier: 2, msgOk: true, fn: async () => { if (!msgOpen()) return { ok: false, why: 'no_msg' }; msgClick(); return { ok: true }; } },
    'msg.choose': { tier: 2, msgOk: true, fn: async a => { const bs = [...document.querySelectorAll('#msgchoices .choice:not([disabled]), .bangja-modal button')]; let b = null; if (a.k != null && /^\d+$/.test(String(a.k))) b = document.querySelector('#msgchoices .choice[data-k="' + (+a.k) + '"]'); if (!b && a.text) b = bs.find(x => x.textContent.includes(String(a.text))); if (!b) return { ok: false, why: 'no_choice' }; b.click(); return { ok: true }; } },
    rename: { tier: 2, msgOk: true, inTitle: true, fn: async a => rename(a.id || sp(), a.name) },
    autoplay: { tier: 2, msgOk: true, fn: async a => { if (a.on === false) autoStop('off'); else autoStart(a.goal); return { ok: true, autoplay: autoplay.on, goal: autoplay.goal }; } },   // msgOk: 대화 중·행동 중에도 끌 수 있게
    chat: { tier: 2, msgOk: true, fn: async a => chat(a.text) },   // msgOk: 대화·행동 중에도 「그만」「다음」이 통하게(고른 명령은 저마다 다시 확인함)
    stop: { tier: 1, msgOk: true, inTitle: true, free: true, fn: async a => stop(a.text) },
    get: { tier: 1, msgOk: true, inTitle: true, free: true, fn: async a => ({ ok: true, value: getPath(a.path) }) },
    say: { tier: 1, msgOk: true, inTitle: true, free: true, fn: async a => { speakT(String(a.text || '').slice(0, 120)); return { ok: true }; } }
  };
  const ALIAS = { inv: 'inventory', ret: 'retainers', rest: 'next_day', sleep: 'next_day', next: 'msg.next', choose: 'msg.choose', go: 'travel' };

  // 확인(두 번 말하기) · 바쁠 때 줄 세우기 · 너무 잦은 명령 막기
  const pend = new Map(), queue = []; let stamps = [], lastKey = '', lastAt = 0, seq = 0;
  function guard(c, def) {
    if (def.tier > tier()) return 'tier';
    if (!def.inTitle && !inGame()) return 'not_in_game';
    if (def.free) return null;
    if ($q('.bangja-modal') && !def.msgOk) return 'busy';
    if (msgOpen() && !def.msgOk) return 'msg_open';
    if (typeof UI !== 'undefined' && UI.busy && !def.msgOk) return 'busy';
    return null;
  }
  async function run(input) {
    const o = typeof input === 'string' ? { cmd: input } : Object.assign({}, input || {});
    o.id = o.id || ('a' + (++seq)); const name = ALIAS[o.cmd] || o.cmd, def = CMD[name], args = o.args || {};
    const reply = r => Object.assign({ cmd: name }, r, { id: o.id });
    if (!def) { speakT(line('unknown')); return reply({ ok: false, why: 'unknown_cmd' }); }
    const now = Date.now(); stamps = stamps.filter(t => now - t < 1000);
    if (!def.free && !o._chat) { if (stamps.length >= 5) return reply({ ok: false, why: 'rate' }); const key = name + JSON.stringify(args); if (key === lastKey && now - lastAt < 300 && !o.confirm) return reply({ ok: false, why: 'dup' }); lastKey = key; lastAt = now; stamps.push(now); }
    let why = guard(name, def);
    if (why === 'tier') { if (syncEnt() === 0 && trialLeft() <= 0) { trialOverBox(); return reply({ ok: false, why: 'trial_over', need: def.tier, tier: 0 }); } speakT(line('tier')); return reply({ ok: false, why, need: def.tier, tier: tier() }); }
    if (!def.free) markUse();
    if (why === 'busy' && !o._queued) {   // 행동 중이면 최대 3개까지 10초 기다림
      if (queue.length >= 3) { speakT(line('busy')); return reply({ ok: false, why: 'busy' }); }
      return new Promise(res => { const job = { o: Object.assign({}, o, { _queued: true }), res, at: now }; queue.push(job); pump(); });
    }
    if (why) { if (why !== 'not_in_game') speakT(line(why === 'msg_open' ? 'busy' : 'fail')); return reply({ ok: false, why }); }
    if (def.confirm && !o.yes) {
      const p = pend.get(o.id);
      if (!(o.confirm && p && p.cmd === name && now - p.at < 10e3)) { const ask = def.confirm(args); pend.set(o.id, { cmd: name, at: now }); speakT(line('confirm', ask)); return reply({ ok: false, why: 'confirm', ask: ask.replace(/,\s*$/, '') + '?' }); }
      pend.delete(o.id);
    }
    try { const r = await def.fn(args) || { ok: true }; if (r.ok && !def.free && name !== 'stop' && name !== 'msg.next' && name !== 'msg.choose' && name !== 'close' && name !== 'chat' && !o._auto) speakT(line('done')); return reply(Object.assign(r, { state: def.free ? undefined : state() })); }
    catch (e) { console.error('[bangja_agent1213 ' + name + ']', e); speakT(line('fail')); return reply({ ok: false, why: 'error', err: String(e && e.message || e) }); }
  }
  let pumping = false;
  async function pump() {
    if (pumping) return; pumping = true;
    try { while (queue.length) { const j = queue[0]; if (Date.now() - j.at > 10e3) { queue.shift(); j.res({ id: j.o.id, cmd: j.o.cmd, ok: false, why: 'expired' }); continue; } const why = guard(j.o.cmd, CMD[ALIAS[j.o.cmd] || j.o.cmd] || {}); if (why === 'busy') { await sleep(250); continue; } queue.shift(); j.res(await run(j.o)); } }
    finally { pumping = false; }
  }
  function commands() { const t = tier(); return Object.keys(CMD).map(k => ({ cmd: k, tier: CMD[k].tier, confirm: !!CMD[k].confirm, can: CMD[k].tier <= t && !guard(k, CMD[k]) })); }

  // ================= 5-1. 자동 진행(규칙 기반, AI 호출 없음) =================
  const AUTO_GOAL = '균형 발전', AUTO_POOR = 100;   // 이보다 돈이 적으면 '돈 적음'
  const SHOPS = ['market', 'cloth', 'pharmacy', 'workshop', 'smith'], DRILLS = ['camp', 'barracks', 'dojo'];   // 훈련소 → 병영 → 무술도장
  const MENU_OF = { research: 'research', retainers: 'ret' };
  let autoTimer = 0, autoStep = 0, autoAway = 0, autoSeen = {}, autoLine = 0;
  const autoPlan = g => /상업|장사|돈|재물|commerc|trade|money/i.test(g) ? 'com' : /군사|군대|병사|훈련|militar|army/i.test(g) ? 'mil' : 'bal';
  function autoStart(goal) { autoplay = { on: true, goal: String(goal == null ? '' : goal).trim().slice(0, 40) || AUTO_GOAL }; autoStep = 0; autoAway = 0; autoSeen = {}; autoNext(); }
  function autoStop(why) { clearTimeout(autoTimer); autoTimer = 0; if (autoplay.on) console.log('[bangja autoplay] 멈춤', why || ''); autoplay = { on: false, goal: '' }; }
  function autoNext() { clearTimeout(autoTimer); autoTimer = setTimeout(autoTick, 2000 + Math.random() * 2000); }
  // 지금 할 순서의 행동. 이 고을에 맞는 건물이 없으면 건너뜀
  function autoPick(s) {
    const plan = autoPlan(autoplay.goal);
    if (plan === 'bal') {   // 창만 되풀이해 열지 않게 같은 날에는 한 번씩만
      const day = [s.date.y, s.date.m, s.date.d].join('.'), once = k => autoSeen[k] !== day && (autoSeen[k] = day);
      if (s.money < AUTO_POOR && once('research')) return { cmd: 'research' };
      if (!s.retainers.length && once('retainers')) return { cmd: 'retainers' };
      return { cmd: 'next_day' };
    }
    const seq = plan === 'com' ? ['research', SHOPS, 'next_day'] : ['retainers', DRILLS, 'next_day'];
    for (; ;) {
      const x = seq[autoStep++ % seq.length]; if (typeof x === 'string') return { cmd: x };
      const id = x.find(bldHere); if (id) return { cmd: 'building', args: { id } };
    }
  }
  // 다음에 열 창이 이미 열려 있으면(주인이 열어 둠) 그 순서는 한 셈 친다
  function autoSkipOpen(s) {
    const plan = autoPlan(autoplay.goal); if (plan === 'bal' || !s.win) return; const i = autoStep % 3;
    if (i === 0 && s.menu === MENU_OF[plan === 'com' ? 'research' : 'retainers']) autoStep++;
    else if (i === 1 && (plan === 'com' ? SHOPS : DRILLS).some(id => BUILD[id] && s.win.startsWith(BUILD[id].n))) autoStep++;
  }
  function autoDecide(s) {
    if (s.msg.open) { const c = $q('#msgchoices .choice:not([disabled])'); return c ? { cmd: 'msg.choose', args: { k: c.dataset.k } } : { cmd: 'msg.next' }; }
    if (s.win != null) { autoSkipOpen(s); return { cmd: 'close' }; }
    if (s.busy) return null;   // 행동이 끝나기를 기다림
    return autoPick(s);
  }
  // 행동마다 한 마디. 창이 떠 있는 동안 알림은 밀리므로(noticeq1210) 창을 여는 행동은 닫으면서 말한다.
  // 기다리는 게임 알림이 있으면 그쪽이 먼저. 짧게(1.6초) 띄워 다음 차례 전에 사라지게.
  function autoSay() {
    if (!autoplay.on || (window.NOTICEQ1210 && NOTICEQ1210.Q && NOTICEQ1210.Q.length)) return;
    autoLine = (autoLine + 1 + Math.floor(Math.random() * 2)) % 3; speakT(T('ap_' + autoPlan(autoplay.goal) + (autoLine + 1)), 1600);
  }
  function autoTick() {
    if (!autoplay.on) return;
    try {
      const s = state();
      if (s.screen !== 'game' || !s.date) { if (++autoAway >= 5) return autoStop('not_in_game'); }
      else {
        autoAway = 0;
        // 이름 짓기·결제 같은 방자 상자는 주인이 정할 일이라 누르지 않고 기다림
        const act = s.modal ? null : autoDecide(s);
        if (act) {
          console.log('[bangja autoplay]', autoplay.goal, '→', act.cmd, act.args || '');
          // 기다리지 않음: next_day 는 도중에 뜬 대화를 다음 차례에 넘겨야 끝난다
          run({ cmd: act.cmd, args: act.args, _auto: true }).then(r => { if (!r.ok && /^(tier|trial_over)$/.test(r.why)) autoStop(r.why); else if (r.ok && act.cmd === 'close') autoSay(); });
          if (act.cmd === 'next_day') autoSay();
        }
      }
    } catch (e) { console.error('[bangja_agent1213 autoplay]', e); }
    if (autoplay.on) autoNext();
  }

  // ================= 5-2. 대화(낱말 규칙, AI 호출 없음) =================
  const CITY_GO = /^(?:으로|로|에|까지)?(?:좀|얼른|빨리|당장)?(?:가(?:$|[자줘주고세라볼요]|겠|는|야)|갑시다|갈|이동|여행|떠나|출발|데려)/;
  const GO_WORD = /가\s*(줘|주[세시]|자|라|고\s*싶|볼까)|갑시다|여행|이동|떠나|travel|go to/i;
  const YES = /^(응|어|예|네|그래|좋아|해|맞아|오케이|ok|yes|ㅇㅇ)/i;
  let chatAsk = null;   // 되물은 명령(덮어쓰기). 다음 말이 「응」이면 실행
  // 말 속의 고을: 긴 이름 먼저. 「하기」「영원」 같은 보통 낱말과 겹치는 고을이 있어 뒤에 가자는 말이 붙거나 고을 이름만 말했을 때만
  function chatCity(t) {
    const n = t.replace(/[\s.!?~]+/g, ''), L = Object.values(G.cities).filter(c => c.name).sort((a, b) => b.name.length - a.name.length);
    for (const c of L) { const k = String(c.name).replace(/\s+/g, ''); for (let i = n.indexOf(k); i >= 0; i = n.indexOf(k, i + 1)) { const aft = n.slice(i + k.length); if (CITY_GO.test(aft) || (i === 0 && /^(으로|로|까지)?$/.test(aft))) return c; } }
    return null;
  }
  const fill = (k, v) => T(k).replace(/\{(\w)\}/g, (m, x) => (v && v[x] != null ? v[x] : m));
  function chatStat() { const s = state(); return fill('c_stat', { c: s.place ? s.place.name : '-', m: Number(s.money || 0).toLocaleString(), d: ((s.who && s.who.days) || 0) + 1 }); }
  async function chat(text) {
    const t = String(text == null ? '' : text).trim().slice(0, 200); if (!t) return { ok: false, why: 'empty' };
    lastSaid = '';
    const tell = (did, s, r) => { speakT(s); return Object.assign({ ok: true }, r, { did, say: s }); };
    // 고른 명령을 실행하고 한 마디. 막힌 까닭을 run() 이 이미 말했으면 되풀이하지 않음
    const act = async (cmd, args, s) => {
      const r = await run({ cmd, args: args || {}, yes: true, _auto: true, _chat: true });
      if (r.ok) return s ? tell(cmd, s) : { ok: true, did: cmd, say: lastSaid };
      if (!/^(tier|trial_over|msg_open|busy|error)$/.test(r.why)) return tell(cmd, T('c_no'), { ok: false, why: r.why });
      return { ok: false, did: cmd, why: r.why, say: lastSaid };
    };
    const ask = chatAsk; chatAsk = null;
    if (ask && Date.now() - ask.at < 60e3 && YES.test(t)) return act(ask.cmd, ask.args, ask.say);
    // 그만: 자동 진행 중이면 바로 끔. 아니면 「그만」 규칙(stop) 그대로
    let k = 0; try { k = B.stopIntent ? B.stopIntent(t) : 0; } catch (e) { }
    if (k || /멈춰|멈추|정지|\bstop\b/i.test(t)) {
      if (autoplay.on && k !== 2) { autoStop('chat'); return tell('autoplay', T('c_off')); }
      if (k) { const r = stop(t); return { ok: r.ok, did: 'stop', stopped: r.stopped, say: lastSaid }; }
      return tell('stop', T('c_off'));
    }
    const auto = /자동|알아서|\bauto/i.test(t), no = /(지\s*(마|말|않)|말고|꺼|끄|\boff\b|\bdon.?t\b)/i.test(t);
    if (auto && no) { autoStop('chat'); return tell('autoplay', T('c_off')); }
    if (no) return tell('status', chatStat());
    if (/저장|세이브|\bsave\b/i.test(t)) {
      const m = t.match(/(\d{1,2})\s*번/), last = +ls.get(LAST) || 0, n = Math.max(1, Math.min(24, m ? +m[1] : last || 1)), s = fill('c_saved', { n });
      if (n !== last && ls.get(SKEY + n)) { chatAsk = { cmd: 'save', args: { slot: n }, say: s, at: Date.now() }; return tell('save', fill('c_over', { n }), { ok: false, why: 'confirm' }); }   // 주인이 직접 저장해 둔 칸은 되물음
      return act('save', { slot: n }, s);
    }
    if (auto) { const p = autoPlan(t); return act('autoplay', { on: true, goal: p === 'com' ? '상업 발전' : p === 'mil' ? '군사 강화' : '' }, T('c_on')); }
    if (/(뭐|뭘|무엇|무얼|무슨\s*일)\s*(을|를)?\s*(하|해|할|부터)|어떡|어떻게|조언|추천|what (next|now|should)|advice/i.test(t)) {
      const s = state();
      if (s.money < AUTO_POOR) return Object.assign(await act('research', null, T('c_poor')), { advice: 'poor' });
      if (s.sta < s.staMax * 0.3) return tell('advice', T('c_tired'), { advice: 'tired' });
      if (!s.retainers.length) return tell('advice', T('c_ret0'), { advice: 'retainers' });
      return Object.assign(await act('research', null, T('c_tech')), { advice: 'research' });
    }
    const city = chatCity(t);
    if (city) {
      if (city.id === G.p.city) return tell('travel', fill('c_here', { c: city.name }), { here: true });
      const b = batchim(city.name), c = city.name + (lang() === 'ko' ? (b && b !== 8 ? '으로' : '로') : '');
      if (!guard('travel', CMD.travel)) speakT(fill('c_go', { c }));   // 길에서 대화가 이어지므로 떠나기 전에 말함
      return act('travel', { city: city.id });
    }
    if (GO_WORD.test(t)) return tell('travel', T('c_where'), { ok: false, why: 'no_city' });
    if (/지도|\bmap\b/i.test(t)) return act('map', null, T('c_open'));
    if (/가신|부하|retainer/i.test(t)) return act('retainers', null, T('c_open'));
    if (/연구|research/i.test(t)) return act('research', null, T('c_open'));
    if (/다음|\bnext\b/i.test(t) && msgOpen()) return act('msg.next');
    if (/다음|하루|쉬어|쉬자|쉴래|\bnext\b|\brest\b/i.test(t)) return act('next_day', null, T('c_day'));
    return tell('status', chatStat());
  }

  // ================= 6. 운반: CustomEvent · storage · WebSocket =================
  const emit = (type, detail) => { try { window.dispatchEvent(new CustomEvent(type, { detail })); } catch (e) { } };
  window.addEventListener('bangja:cmd', e => { const d = e.detail || {}; run(d).then(r => { emit('bangja:result', r); wsSend(Object.assign({ t: 'result' }, r)); }); });
  window.addEventListener('storage', e => { if (e.key !== 'bangjaCmd1213' || !e.newValue) return; let d = null; try { d = JSON.parse(e.newValue); } catch (er) { } ls.del('bangjaCmd1213'); if (d) emit('bangja:cmd', d); });
  // 구독: 날·화면·창·돈이 바뀌면 알림
  const subs = []; let snap = '';
  setInterval(() => { try { const s = state(), k = JSON.stringify([s.screen, s.mode, s.win, s.menu, s.msg.open, s.date, s.money, s.sta, s.autoplay, s.goal]); if (k === snap) return; snap = k; const ev = { ev: 'change', state: s }; subs.forEach(f => { try { f(ev); } catch (e) { } }); emit('bangja:event', ev); wsSend(Object.assign({ t: 'event' }, ev)); } catch (e) { } }, 500);
  // 로컬 다리(2단계만): voice_command.py 가 ws 서버. 받은 명령은 CustomEvent 로 다시 쏨
  let ws = null, wsTimer = 0;
  function wsConf() { const m = q.match(/[?&]bangjaws=(\d{2,5})/), k = q.match(/[?&]bk=([\w-]{6,64})/); if (m) return { port: +m[1], k: k ? k[1] : '' }; const c = jget('bangjaWs1213', null); return c && c.port ? c : null; }
  function wsSend(o) { try { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); } catch (e) { } }
  function wsOpen() {
    clearTimeout(wsTimer); const c = wsConf(); if (!c || tier() < 2 || typeof WebSocket !== 'function') { wsTimer = setTimeout(wsOpen, 15e3); return; }
    try {
      ws = new WebSocket('ws://127.0.0.1:' + c.port + '/?k=' + encodeURIComponent(c.k || ''));
      ws.onopen = () => wsSend({ t: 'hello', v: VERSION, tier: tier(), cmds: Object.keys(CMD) });
      ws.onmessage = e => { let d = null; try { d = JSON.parse(e.data); } catch (er) { return; } if (!d) return; if (d.t === 'get') return wsSend({ t: 'result', id: d.id, ok: true, value: getPath(d.path) }); if (d.t === 'cmd' || d.cmd) emit('bangja:cmd', d); };
      ws.onclose = () => { ws = null; wsTimer = setTimeout(wsOpen, 5000); }; ws.onerror = () => { };
    } catch (e) { wsTimer = setTimeout(wsOpen, 5000); }
  }
  setTimeout(wsOpen, 1500);

  window.BangjaAgent = { version: VERSION, state, get: getPath, run, commands, tier, paidTier: () => syncEnt(), trialLeft, isTrial, trialOverBox, buyTier2, on(fn) { if (typeof fn === 'function') subs.push(fn); return () => { const i = subs.indexOf(fn); if (i >= 0) subs.splice(i, 1); }; },
    rename, renameWin, renameList, isHistorical, getNpcDisplayName, firstMeetName, swapNames, stop, label: T, _cmd: CMD, _txt: TXT };
})();
