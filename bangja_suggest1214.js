/* ==== bangja_suggest1214.js (12/14) 방자·방년이 흥미 유발(기능 4) — 쉬기만 하거나 손을 놓으면 새 일을 권함 ====
   알아채기(2단계 BangjaAgent.tier() >= 2 · 게임 화면 · 한가할 때만):
     ① 되풀이: 마지막 10개 행동 중 8개 이상이 하루 쉬기(next_day)·창 닫기(close)
     ② 오래 쉼: 탭이 보이는데 5분 넘게 명령도 손짓(누르기·글쇠)도 없음. 한 번 권한 뒤에는 주인이 다시 움직여야 또 셈
   행동은 BangjaAgent.on(fn) 의 change 알림(앞뒤 상태 비교)으로 안다 → 말·채팅·손으로 누른 것이 모두 잡힌다.
   자동 진행(가신 3명 이상, 오너 결정 1214b): 묻지 않고 켜지 않는다. 말로 묻고 채팅창을 열어 둠 → 「그래·응·해줘」 같은 대답이 오면 켬.
     답 없이 다른 일을 하거나 채팅창을 닫으면 없던 일. 한 번 승낙하면 그 판에서는 다음부터 바로 켬:
     localStorage bangjaAutoplayOk1214 = 그 판의 표(G.sgid1214). 새 놀이에는 표가 없으므로 지워지고 다시 물음.
   권하기: say 한 마디 → 2초 뒤 권한 일을 실행하거나 채팅창을 엶. 그 사이 주인이 움직이면 그만둔다.
   쉬는 때: 10분에 한 번(localStorage bangjaLastSuggest1214) · 「그만」으로 조용히 하는 동안 · 자동 진행 중.
   글은 BangjaAgent._txt 에 보태 label() 로 읽음(26개 언어). say 가 120자에서 자르므로 두 마디를 합쳐 120자 안으로. 소리 내지 않음. */
(function () {
  'use strict';
  const A = window.BangjaAgent; if (!A || !A.on || !A._txt) { console.warn('[bangja_suggest1214] BangjaAgent 없음'); return; }
  const KEY = 'bangjaLastSuggest1214', COOL = 10 * 60e3, IDLE = 5 * 60e3, WAIT = 2000, N = 10, NEED = 8, RICH = 500;

  // 순서: ko en ja zh-CN zh-TW es pt de fr ru vi id tr pl it uk th ar hi ms nl sv cs hu fil ro
  const ASK = ['나리, 한참 가만히 계시는디... 지가 좀 해볼까유?', 'You have been still a while... Shall I take over?', 'ずいぶん静かですね… 私が代わりにやりましょうか？', '您好一会儿没动了…要不我来代劳？', '您好一會兒沒動了…要不我來代勞？', 'Lleva un rato quieto... ¿Me encargo yo?', 'Está parado há um tempo... Posso cuidar disso?', 'Ihr seid schon lange still... Soll ich übernehmen?', 'Vous voilà bien immobile... Je m’en occupe ?', 'Вы давно не двигаетесь... Мне заняться делами?', 'Ngài im lặng khá lâu... Để tôi làm thay nhé?', 'Sudah lama diam... Biar saya yang urus?', 'Epeydir hareketsizsiniz... Ben halledeyim mi?', 'Dość długo tu cisza... Mam się tym zająć?', 'È fermo da un po’... Ci penso io?', 'Ви давно не рухаєтесь... Мені взятися до справ?', 'ท่านนิ่งไปนาน... ให้ข้าทำแทนไหม?', 'أنت ساكن منذ مدة... هل أتولى الأمر؟', 'आप देर से शांत हैं... क्या मैं संभाल लूँ?', 'Sudah lama diam... Biar saya uruskan?', 'U bent al een tijd stil... Zal ik het overnemen?', 'Ni har varit stilla länge... Ska jag ta över?', 'Už dlouho se nehýbete... Mám se toho ujmout?', 'Rég mozdulatlan... Átvegyem?', 'Matagal na po kayong tahimik... Ako na po ba?', 'Stați nemișcat de ceva vreme... Mă ocup eu?'];
  Object.assign(A._txt, {
    sg_ask: ASK, sg_ask_bn: ['나리, 오래 조용하시네요. 제가 대신 좀 움직여 볼까요?'].concat(ASK.slice(1)),   // 방자 · 방년이(말투는 한국어만 다름)
    sg_rest: ['계속 쉬기만 하십니까?', 'Resting again?', 'またお休みですか？', '又在歇息吗？', '又在歇息嗎？', '¿Otra vez descansando?', 'Descansando de novo?', 'Schon wieder Rast?', 'Encore du repos ?', 'Опять отдыхаете?', 'Lại nghỉ nữa sao?', 'Istirahat lagi?', 'Yine mi dinleniyorsunuz?', 'Znowu odpoczynek?', 'Ancora riposo?', 'Знову відпочиваєте?', 'พักอีกแล้วหรือ?', 'استراحة مجددًا؟', 'फिर आराम?', 'Berehat lagi?', 'Alweer rusten?', 'Vilar ni igen?', 'Zase odpočíváte?', 'Már megint pihen?', 'Pahinga na naman?', 'Iar odihnă?'],
    sg_idle: ['심심하신 것이오?', 'Feeling bored?', '退屈ですか？', '觉得无聊吗？', '覺得無聊嗎？', '¿Se aburre?', 'Está entediado?', 'Ist Euch langweilig?', 'On s’ennuie ?', 'Скучаете?', 'Buồn chán sao?', 'Bosan?', 'Sıkıldınız mı?', 'Nudno?', 'Ci si annoia?', 'Нудьгуєте?', 'เบื่อหรือ?', 'هل تشعر بالملل؟', 'ऊब रहे हैं?', 'Bosan?', 'Verveelt u zich?', 'Har ni tråkigt?', 'Nudíte se?', 'Unatkozik?', 'Naiinip po ba?', 'Vă plictisiți?'],
    sg_trade: ['상단을 꾸려 장거리 무역을 해보시는 건 어떻겠습니까?', 'How about forming a caravan for long-distance trade?', '商団を組んで遠方と交易なさっては？', '组支商队，做做远途贸易如何？', '組支商隊，做做遠途貿易如何？', '¿Y si forma una caravana para comerciar lejos?', 'Que tal formar uma caravana e negociar longe?', 'Wie wäre es mit einer Karawane für den Fernhandel?', 'Et si l’on formait une caravane pour commercer au loin ?', 'Не собрать ли караван для дальней торговли?', 'Hay lập thương đoàn đi buôn đường xa?', 'Bagaimana kalau membentuk kafilah dagang jarak jauh?', 'Bir kervan kurup uzak ticarete ne dersiniz?', 'Może zebrać karawanę i handlować w dalekich stronach?', 'E se formassimo una carovana per commerci lontani?', 'Чи не зібрати караван для далекої торгівлі?', 'ตั้งกองคาราวานไปค้าขายแดนไกลดีไหม?', 'ما رأيك بقافلة للتجارة البعيدة؟', 'कारवाँ बनाकर दूर का व्यापार करें?', 'Apa kata bentuk kafilah untuk dagangan jauh?', 'Zullen we een karavaan vormen voor verre handel?', 'Vad sägs om en karavan för fjärrhandel?', 'Co takhle sestavit karavanu pro dálkový obchod?', 'Mi lenne, ha karavánt indítana távoli kereskedésre?', 'Bumuo kaya ng karawana para sa malayong kalakalan?', 'Ce-ar fi o caravană pentru negoț la distanță?'],
    sg_ret0: ['믿을 만한 가신을 하나 들이시는 건 어떻겠습니까?', 'How about taking on a trusty retainer?', '信頼できる家臣を一人迎えては？', '招一位可靠的家臣如何？', '招一位可靠的家臣如何？', '¿Y si toma un vasallo de confianza?', 'Que tal acolher um vassalo de confiança?', 'Wie wäre es mit einem treuen Gefolgsmann?', 'Et si vous preniez un vassal de confiance ?', 'Не взять ли надёжного вассала?', 'Hay thu nhận một gia thần đáng tin?', 'Bagaimana kalau merekrut pengikut tepercaya?', 'Güvenilir bir maiyet edinmeye ne dersiniz?', 'Może przyjąć zaufanego wasala?', 'E se prendeste un vassallo fidato?', 'Чи не взяти надійного васала?', 'รับข้ารับใช้ที่ไว้ใจได้สักคนดีไหม?', 'ما رأيك بضم تابع موثوق؟', 'एक भरोसेमंद अनुचर रखें?', 'Apa kata ambil seorang pengikut yang dipercayai?', 'Zullen we een trouwe leenman aannemen?', 'Vad sägs om en pålitlig vasall?', 'Co takhle přijmout věrného vazala?', 'Mi lenne, ha felfogadna egy hű hűbérest?', 'Kumuha kaya ng mapagkakatiwalaang basalyo?', 'Ce-ar fi să luați un vasal de încredere?'],
    sg_army: ['가신들과 함께 강한 군주로 이름을 날려 보시는 건?', 'How about winning fame as a mighty lord with your retainers?', '家臣と共に強き主君として名を上げては？', '与家臣们一起，扬名为一代强主如何？', '與家臣們一起，揚名為一代強主如何？', '¿Y si gana fama de gran señor con sus vasallos?', 'Que tal ganar fama de grande senhor com seus vassalos?', 'Wie wäre es mit Ruhm als starker Herr samt Gefolge?', 'Et si vous deveniez un seigneur renommé avec vos vassaux ?', 'Не прославиться ли сильным владыкой с вассалами?', 'Hay cùng các gia thần lừng danh một minh chủ mạnh?', 'Bagaimana kalau tersohor sebagai penguasa kuat bersama pengikut?', 'Maiyetinizle güçlü bir bey olarak ün salmaya ne dersiniz?', 'Może zdobyć sławę potężnego pana wraz z wasalami?', 'E se diventaste un signore famoso con i vostri vassalli?', 'Чи не уславитися сильним володарем з васалами?', 'สร้างชื่อเป็นเจ้าผู้แข็งแกร่งกับเหล่าข้ารับใช้ดีไหม?', 'ما رأيك أن تشتهر سيدًا قويًا مع أتباعك؟', 'अनुचरों संग शक्तिशाली स्वामी बन नाम कमाएँ?', 'Apa kata menjadi tuan yang gagah bersama pengikut?', 'Zullen we roem oogsten als machtig heer met uw leenmannen?', 'Vad sägs om att bli en mäktig herre med era vasaller?', 'Co takhle proslavit se jako mocný pán se svými vazaly?', 'Mi lenne, ha erős úrként szerezne hírnevet hűbéreseivel?', 'Sumikat kaya bilang malakas na panginoon kasama ang mga basalyo?', 'Ce-ar fi să deveniți un stăpân vestit, cu vasalii?'],
    sg_town: ['아직 가보지 않은 고을이 있습니다. 여행을 떠나심이?', 'There are towns you have not seen. Shall we travel?', 'まだ訪れていない町があります。旅に出ては？', '还有没去过的城镇。出门走走如何？', '還有沒去過的城鎮。出門走走如何？', 'Hay ciudades que no ha visto. ¿Viajamos?', 'Há cidades que ainda não viu. Vamos viajar?', 'Es gibt noch unbekannte Städte. Gehen wir auf Reisen?', 'Il reste des villes à découvrir. On part en voyage ?', 'Есть города, где вы не были. Отправимся в путь?', 'Còn những thành chưa đến. Lên đường chứ?', 'Ada kota yang belum dikunjungi. Mari bepergian?', 'Görmediğiniz şehirler var. Yola çıkalım mı?', 'Są miasta, których nie znamy. Ruszamy w podróż?', 'Ci sono città mai viste. Partiamo?', 'Є міста, де ви не були. Вирушаємо?', 'ยังมีเมืองที่ไม่เคยไป ออกเดินทางดีไหม?', 'هناك مدن لم تزرها بعد. هل نسافر؟', 'कुछ नगर अभी देखे नहीं। यात्रा करें?', 'Ada kota yang belum dilawati. Mari mengembara?', 'Er zijn steden die u nog niet zag. Gaan we op reis?', 'Det finns städer ni inte sett. Ska vi resa?', 'Jsou města, která neznáte. Vydáme se na cestu?', 'Vannak még ismeretlen városok. Útra keljünk?', 'May mga bayang di pa napupuntahan. Maglakbay tayo?', 'Sunt orașe nevăzute încă. Pornim la drum?'],
    sg_tech: ['아직 배우지 못한 기술이 있습니다. 연구해 보시겠습니까?', 'There are techniques yet to learn. Shall we research?', 'まだ学んでいない技術があります。研究なさいますか？', '还有没学会的技术。研究一下如何？', '還有沒學會的技術。研究一下如何？', 'Quedan técnicas por aprender. ¿Investigamos?', 'Há técnicas por aprender. Vamos pesquisar?', 'Manche Technik fehlt uns noch. Wollen wir forschen?', 'Il reste des techniques à apprendre. On fait des recherches ?', 'Есть неизученные ремёсла. Займёмся исследованием?', 'Còn kỹ thuật chưa học. Nghiên cứu chứ?', 'Ada teknik yang belum dipelajari. Mari meneliti?', 'Öğrenilmemiş teknikler var. Araştıralım mı?', 'Są techniki do poznania. Zbadamy je?', 'Ci sono tecniche da imparare. Facciamo ricerca?', 'Є невивчені технології. Дослідимо?', 'ยังมีวิชาที่ไม่ได้เรียน วิจัยดูไหม?', 'هناك تقنيات لم تتعلمها. هل نبحث؟', 'कुछ तकनीकें सीखनी बाकी हैं। शोध करें?', 'Ada teknik yang belum dipelajari. Mari menyelidik?', 'Er zijn nog technieken te leren. Gaan we onderzoeken?', 'Det finns teknik kvar att lära. Ska vi forska?', 'Jsou techniky, které neznáme. Budeme bádat?', 'Van még tanulnivaló technika. Kutassunk?', 'May mga teknikang di pa natututunan. Magsaliksik tayo?', 'Mai sunt tehnici de învățat. Cercetăm?'],
    sg_goal: ['오늘 목표를 하나 정해 보심이 어떻겠습니까? 무역, 군사, 외교 중 무엇을?', 'Shall we set a goal for today? Trade, arms or diplomacy?', '今日の目標を決めては？交易、軍事、外交のどれを？', '今天定个目标如何？贸易、军事还是外交？', '今天定個目標如何？貿易、軍事還是外交？', '¿Fijamos una meta para hoy? ¿Comercio, ejército o diplomacia?', 'Vamos definir uma meta hoje? Comércio, exército ou diplomacia?', 'Setzen wir heute ein Ziel? Handel, Heer oder Diplomatie?', 'Un but pour aujourd’hui ? Commerce, armée ou diplomatie ?', 'Выберем цель на сегодня? Торговля, войско или дипломатия?', 'Đặt mục tiêu hôm nay nhé? Buôn bán, quân sự hay ngoại giao?', 'Tetapkan tujuan hari ini? Dagang, militer, atau diplomasi?', 'Bugün bir hedef seçelim mi? Ticaret, ordu, diplomasi?', 'Wybierzemy cel na dziś? Handel, wojsko czy dyplomacja?', 'Scegliamo una meta per oggi? Commercio, armi o diplomazia?', 'Оберемо мету на сьогодні? Торгівля, військо чи дипломатія?', 'ตั้งเป้าหมายวันนี้ดีไหม? ค้าขาย ทหาร หรือการทูต?', 'هل نحدد هدفًا لليوم؟ التجارة أم الجيش أم الدبلوماسية؟', 'आज का लक्ष्य तय करें? व्यापार, सेना या कूटनीति?', 'Tetapkan matlamat hari ini? Dagang, tentera atau diplomasi?', 'Een doel voor vandaag kiezen? Handel, leger of diplomatie?', 'Ska vi välja ett mål för i dag? Handel, här eller diplomati?', 'Zvolíme dnešní cíl? Obchod, vojsko, nebo diplomacie?', 'Válasszunk mára célt? Kereskedelem, hadsereg, diplomácia?', 'Magtakda ng layunin ngayon? Kalakalan, hukbo o diplomasya?', 'Alegem un țel azi? Negoț, oaste sau diplomație?']
  });

  const $ = s => document.querySelector(s), shown = e => !!e && !e.hidden && e.offsetParent !== null;
  const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, lsSet2 = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
  const cooling = () => { const d = Date.now() - (+lsGet(KEY) || 0); return d >= 0 && d < COOL; };

  // ---------------- 자동 진행 승낙 ----------------
  const OKKEY = 'bangjaAutoplayOk1214';
  // 통째로 긍정일 때만(「저장해줘」「좋아하지 않아」는 아님). 빈칸·문장 부호는 떼고 봄. 뒤는 다른 언어의 「예」
  const YES = /^((그래|그러자|그렇게해|해줘|해주세요|해봐|응+|어|네|예|좋아|좋지|좋소|부탁해|부탁드려|ㅇㅇ)(요|유|줘|주세요)?|yes|yeah|yep|ok|okay|sure|please|はい|うん|お願い(します)?|好的?|可以|是的?|行|sí|si|sim|ja|oui|да|так|có|vâng|được|ya|baik|evet|tamam|tak|dobrze|certo|ใช่|ได้|ตกลง|نعم|हाँ|हां|ठीकहै|boleh|jajamen|ano|dobře|igen|oo|sige|da|bine)+$/i;
  const isYes = t => YES.test(String(t == null ? '' : t).normalize('NFC').replace(/[\s.,!?~…。、！？،؟]+/g, ''));
  const approved = () => { try { return !!G.sgid1214 && lsGet(OKKEY) === G.sgid1214; } catch (e) { return false; } };
  const form = () => $('#bjchat form'), sayBox = () => $('#bjchat-say');
  let asking = '';   // 대답을 기다리는 물음
  const noAsk = () => { if (!asking) return; const b = sayBox(); if (b && b.textContent === asking) b.hidden = true; asking = ''; };
  function ask() {
    const s = A.state(), sp = s.companion === 'bangnyeon' ? 'bangnyeon' : 'bangja', t = A.label(sp === 'bangnyeon' ? 'sg_ask_bn' : 'sg_ask');
    run('say', { text: t }); openChat(); asking = s.names[sp] + ': ' + t; keepAsk();
  }
  // 물음은 대답할 때까지 입력창 위에 남김(자리를 비웠다 와도 보이게). 창을 닫으면 거절
  function keepAsk() { if (!asking) return; const f = form(), b = sayBox(); if (!f || f.hidden) return noAsk(); if (b && (b.hidden || !b.textContent)) { b.textContent = asking; b.hidden = false; } }
  // chat 명령의 들머리에서 엿봄(입력창·음성 bangja:cmd·다른 탭이 모두 여기로 옴. on(fn) 은 상태만 알려 주고 말은 안 알려 줌).
  // 기다리는 중 긍정이 오면 chat 이 아는 말로 바꿔 줌(→ 자동 진행 · 군사 강화 · 「알아서 하겠소」). 다른 말이면 물음을 거둠
  const C0 = A._cmd.chat, chat0 = C0.fn;
  C0.fn = a => {
    if (!asking) return chat0(a); const yes = isYes(a && a.text); noAsk(); if (!yes) return chat0(a);
    try { G.sgid1214 = G.sgid1214 || Date.now().toString(36) + Math.random().toString(36).slice(2, 8); lsSet2(OKKEY, G.sgid1214); } catch (e) { }
    return chat0({ text: '군사 자동' });
  };

  // ---------------- 행동 적기 ----------------
  let log = [], prev = null, lastTouch = Date.now(), idleDone = false, pending = 0, own = 0, lastKind = '';
  // 주인이 움직였다: 5분을 다시 세고, 곧 실행하려던 권유는 거둠
  function touch() { lastTouch = Date.now(); idleDone = false; if (pending) { clearTimeout(pending); pending = 0; } }
  function note(k, n) { for (let i = 0; i < (n || 1); i++) log.push(k); log = log.slice(-N); if (Date.now() > own) { touch(); noAsk(); } }
  // 앞뒤 상태로 무슨 행동이었는지: rest 쉬기 · close 창 닫기 · open 창 열기 · act 그 밖(길·일·장사·화면 바꾸기)
  function onEvent(ev) {
    const s = ev && ev.state, p = prev; if (!s) return; prev = s.date ? s : null;
    if (!p || !s.date || s.screen !== 'game' || p.screen !== 'game' || p.who.name !== s.who.name || s.who.days < p.who.days) { log = []; if (s.date) noAsk(); return; }   // 새 놀이·불러오기
    if (s.autoplay || p.autoplay) { log = []; lastTouch = Date.now(); noAsk(); return; }
    const days = s.who.days - p.who.days;
    if ((p.place || {}).id !== (s.place || {}).id) return note('act');
    if (days > 0) {
      if (s.sta < p.sta) return note('act');   // 일·수련은 체력이 줄고, 쉬면 늘거나 그대로
      if (log[log.length - 1] === 'open') log.pop();   // 주막·집 창을 열어 쉰 것은 쉬기 하나로
      return note('rest', Math.min(N, days));
    }
    if (p.win !== s.win) return note(s.win == null ? 'close' : 'open');
    if (p.money !== s.money || p.mode !== s.mode) note('act');
  }
  A.on(onEvent);
  for (const t of ['pointerdown', 'keydown', 'wheel']) window.addEventListener(t, e => { if (e.isTrusted) touch(); }, { capture: true, passive: true });
  window.addEventListener('bangja:cmd', touch);   // 음성·다른 탭에서 온 명령
  document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'hidden') touch(); });   // 자리를 비운 동안은 세지 않음

  // ---------------- 권할 일 ----------------
  // 안 가 본 고을 중 이름이 드러난(안개 밖) 가장 가까운 곳. {any: 안 가 본 곳이 있음, city}
  function newTown() {
    try {
      const been = expS().c, me = G.cities[G.p.city], L = expCities().filter(id => id !== me.id && !been[id]).map(id => G.cities[id]);
      const far = c => Math.hypot(c.lon - me.lon, c.lat - me.lat);
      return { any: L.length > 0, city: L.filter(c => typeof cityVisible !== 'function' || cityVisible(c)).sort((a, b) => far(a) - far(b))[0] || null };
    } catch (e) { return { any: false, city: null }; }
  }
  const run = (cmd, args) => A.run({ cmd, args: args || {}, _auto: true });   // _auto: 시킨 일이 아니므로 「분부대로 했슈」를 붙이지 않음
  function openChat(text) { const C = window.BangjaChat; if (!C) return; C.toggle(true); const i = $('#bjchat input'); if (i && text) i.value = text; }
  const goText = n => { if (A.label('chat') !== A._txt.chat[0]) return n; const c = n.charCodeAt(n.length - 1) - 0xAC00, b = c >= 0 && c < 11172 ? c % 28 : 0; return n + (b && b !== 8 ? '으로' : '로') + ' 가줘'; };
  function options(s) {
    const L = [], t = newTown();
    if (s.money >= RICH) L.push({ k: 'trade', go: async () => { const r = await run('chat', { text: '무역' }); if (r.did === 'status') await run('building', { id: 'market' }); } });   // chat 이 아직 「무역」을 몰라 상황만 말하면 운송부대가 있는 장터를 엶
    if (!s.retainers.length) L.push({ k: 'ret0', go: () => run('retainers') });
    if (s.retainers.length >= 3) L.push({ k: 'army', ask: !approved(), go: () => run('autoplay', { on: true, goal: '군사 강화' }) });
    if (t.any) L.push({ k: 'town', go: () => t.city ? openChat(goText(t.city.name)) : run('map') });   // 길 떠나기는 되물릴 수 없어 말을 채워 두고 주인이 보냄
    try { if (TECHS.some(x => !G.p.techs.includes(x.id))) L.push({ k: 'tech', go: () => run('research') }); } catch (e) { }
    L.push({ k: 'goal', go: () => openChat() });
    return L;
  }

  // ---------------- 권하기 ----------------
  // #hp1209 = 「?」 도우미 안내판, .bangja-call = 방자 부름: 다른 안내가 떠 있으면 겹쳐 말하지 않음
  function free(s) {
    const i = $('#bjchat input');
    return s.screen === 'game' && !!s.date && s.win == null && !s.msg.open && !s.modal && !s.busy && !s.autoplay && !s.stopMuted
      && document.visibilityState !== 'hidden' && !shown($('#battle')) && !shown($('#ending')) && !shown($('#hp1209')) && !$('.bangja-call') && !(shown(i) && i.value);
  }
  const why = () => log.length >= N && log.filter(k => k === 'rest' || k === 'close').length >= NEED ? 'rest' : !idleDone && Date.now() - lastTouch >= IDLE ? 'idle' : '';
  function suggest(w, s) {
    const all = options(s), L = all.filter(o => o.k !== lastKind), o = L[Math.floor(Math.random() * L.length)] || all[0];
    lastKind = o.k; log = []; idleDone = true; lsSet2(KEY, String(Date.now()));
    if (o.ask) { own = Date.now() + 1000; ask(); return o.k; }   // 아직 승낙 안 함: 묻기만 하고 실행하지 않음
    run('say', { text: A.label('sg_' + w) + ' ' + A.label('sg_' + o.k) });
    pending = setTimeout(async () => {
      pending = 0;
      try { if (A.tier() < 2 || !free(A.state())) return; own = Date.now() + 2500; await o.go(); } catch (e) { console.error('[bangja_suggest1214 ' + o.k + ']', e); }
    }, WAIT);
    return o.k;
  }
  // 알림은 한 줄로 서서 뜬다(사이 0.3초). 1초 넘게 비어 있을 때만 말해야 말풍선이 먼저 보이고 2초 뒤 일이 이어짐
  let toastAt = 0;
  setInterval(() => { const t = $('#toast'); if (t && !t.hidden && t.textContent) toastAt = Date.now(); }, 200);
  function check() {
    if (Date.now() - toastAt < 1000) return null;
    if (pending || cooling()) return null; const w = why(); if (!w || A.tier() < 2) return null;
    const s = A.state(); return free(s) ? suggest(w, s) : null;
  }
  setInterval(() => { try { if (lsGet(OKKEY) && typeof G !== 'undefined' && G && G.p && !approved()) localStorage.removeItem(OKKEY); /* 다른 판 */ keepAsk(); check(); } catch (e) { } }, 1000);

  window.BangjaSuggest = { version: 'sg1214b', check, options: () => options(A.state()).map(o => o.k), debug: () => ({ log: log.slice(), why: why(), cooling: cooling(), idleMs: Date.now() - lastTouch, lastKind, asking, approved: approved() }), isYes };
})();
