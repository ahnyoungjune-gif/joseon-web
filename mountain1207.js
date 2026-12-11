/* ==== mountain1207.js (12/07 설계3, 아이디어 대기열 가-7): 산 같은 높은 곳에도 건축물 (2D 고을 화면)
   - 고을이 산에 가까우면(세계 육각 지도에서 이웃 칸에 산 지형 16·17) 관아에 「산 위 건축」이 생긴다.
   - 고증 5종: 봉수대(치안), 산성(치안·성벽), 산사(민심·위생·교육), 누정(교육·민심), 약초원(위생·상업). 한 고을에 최대 3곳, 같은 종류 1곳.
   - 지은 건물은 2D 마을 화면 뒤쪽 산자락(왼쪽 위 구석)에 그려지고, 눌러 들어가면 「정상에서 쉬기」가 있다. 매달 그 고을 수치가 조금씩 오른다.
   - 저장: G.butterfly.mountain = { 고을id: [건물id …] } (새 루트 키 없음). 옛 저장에 없으면 기본값.
   기존 코드는 고치지 않고 BUILD(표 등록)·townLayout·bActions·monthly 를 감싼다. 웹판 전용(체험판 제외). 수치는 상수 // 결정 대기(밸런스: 마스터봇). 글 18개 언어. */
(function () {
  'use strict';
  if (window.__MT1207) return; window.__MT1207 = true;
  if (typeof DEMO !== 'undefined' && DEMO && +DEMO.years <= 2) return;   // 체험판 제외(웹 외국어판 DEMO.years=5 는 체험판이 아님)
  if (typeof BUILD === 'undefined' || !BUILD) return;

  const MAX_PER_CITY = 3;
  const MOUNTAIN_TER = [16, 17];                 // 세계 육각 지도의 산 지형 번호(world2.js routeMountain 과 같음)
  const MONTHLY_GAIN = 0.3, STAT_MAX = 100;
  const REST_STA = 25;                           // 정상에서 쉬면 오르는 체력
  const SLOTS = [[4.9, 0.7], [0.7, 4.9], [7.4, 0.7]];   // 마을 격자의 산자락 자리: 뒤쪽 두 가장자리(사냥터·공방 이름표와 겹치지 않게). 1207 스크린샷 보고 옮김
  /* [id, 비용(냥), 공사 일수, 월 효과{수치:배율}, 외형{roof,w,h,wall,rc}, 완공 때 명성]
     12/08 외부 검토 1-2(설계7): 비용 ×3(본편 시설 1000냥당 수치 0.34 의 약 2~4배로 — 산 고을·3곳 제한 몫) · 공사는 착공 하루만 쓰고 뒤에서 진행(본편 시설처럼) — 전엔 주인공이 15~45일 묶였음 */
  const TYPES = [
    ['mt_beacon', 9000, 20, { safe: 1, mind: 0.3 }, { roof: 'cho', w: 1.0, h: 40, wall: '#8a7a68', rc: '#b8954f' }, 10],
    ['mt_fort', 27000, 45, { safe: 1.5, wall: 1.2 }, { roof: 'giwa', w: 2.0, h: 30, wall: '#9a948a', rc: '#3b4250' }, 25],
    ['mt_temple', 18000, 30, { mind: 1.2, san: 0.8, edu: 0.5 }, { roof: 'giwa', w: 1.7, h: 26, wall: '#e8dcc0', rc: '#33404e' }, 20],
    ['mt_pavilion', 12000, 20, { edu: 1, mind: 0.8 }, { roof: 'giwa', w: 1.3, h: 22, wall: '#d8c9a6', rc: '#4d5a52' }, 12],
    ['mt_herb', 11000, 15, { san: 1.2, biz: 0.7 }, { roof: 'cho', w: 1.4, h: 16, wall: '#bfa984', rc: '#8a6c3c' }, 8]
  ];
  const NAMES = {
    ko: ['봉수대', '산성', '산사', '누정', '약초원'], en: ['Beacon Tower', 'Mountain Fortress', 'Mountain Temple', 'Mountain Pavilion', 'Herb Garden'],
    ja: ['烽燧台', '山城', '山寺', '楼亭', '薬草園'], 'zh-CN': ['烽火台', '山城', '山寺', '楼亭', '药草园'], 'zh-TW': ['烽燧臺', '山城', '山寺', '樓亭', '藥草園'],
    ar: ['برج الإنذار بالنار', 'قلعة جبلية', 'معبد جبلي', 'جناح جبلي', 'حديقة الأعشاب'], de: ['Signalfeuerturm', 'Bergfestung', 'Bergtempel', 'Berg-Pavillon', 'Kräutergarten'],
    es: ['Torre de señales', 'Fortaleza de montaña', 'Templo de montaña', 'Pabellón de montaña', 'Jardín de hierbas'], fr: ['Tour de signaux', 'Forteresse de montagne', 'Temple de montagne', 'Pavillon de montagne', 'Jardin d\'herbes'],
    id: ['Menara Api Isyarat', 'Benteng Gunung', 'Kuil Gunung', 'Paviliun Gunung', 'Kebun Herbal'], it: ['Torre dei segnali', 'Fortezza di montagna', 'Tempio di montagna', 'Padiglione di montagna', 'Giardino delle erbe'],
    pl: ['Wieża sygnałowa', 'Górska twierdza', 'Górska świątynia', 'Górski pawilon', 'Ogród ziołowy'], pt: ['Torre de sinais', 'Fortaleza da montanha', 'Templo da montanha', 'Pavilhão da montanha', 'Jardim de ervas'],
    ru: ['Сигнальная башня', 'Горная крепость', 'Горный храм', 'Горный павильон', 'Травяной сад'], th: ['หอสัญญาณไฟ', 'ป้อมปราการบนภูเขา', 'วัดบนเขา', 'ศาลาบนภูเขา', 'สวนสมุนไพร'],
    tr: ['Ateş Kulesi', 'Dağ Kalesi', 'Dağ Tapınağı', 'Dağ Köşkü', 'Şifalı Bitki Bahçesi'], uk: ['Сигнальна вежа', 'Гірська фортеця', 'Гірський храм', 'Гірський павільйон', 'Трав\'яний сад'],
    vi: ['Đài phong hỏa', 'Sơn thành', 'Chùa núi', 'Đình núi', 'Vườn thuốc']
  };
  const UI = {
    ko: { btn: '산 위 건축 ({n}/{max})', ask: '산에 무엇을 지을까? 산세를 살려 고을을 지킨다.', opt: '{name} ({cost}냥 · {days}일)', no: '그만둔다', done: '{name}을(를) 산 위에 지었다! 고을이 조금씩 좋아진다. 명성 +{f}', poor: '돈이 모자란다 ({cost}냥 필요).', full: '이 고을 산에는 더 지을 자리가 없다.', rest: '정상에 올라 경치를 둘러보고 쉬었다. 체력 +{n}', act: '정상에서 쉬기 (하루)' },
    en: { btn: 'Build on the mountain ({n}/{max})', ask: 'What shall we build on the mountain? It will protect and improve the town.', opt: '{name} ({cost} nyang · {days} days)', no: 'Cancel', done: '{name} built on the mountain! The town improves a little each month. Fame +{f}', poor: 'Not enough money ({cost} nyang needed).', full: 'There is no room left on this town\'s mountain.', rest: 'You climb to the top, enjoy the view and rest. Stamina +{n}', act: 'Rest at the summit (1 day)' },
    ja: { btn: '山上の建築（{n}/{max}）', ask: '山に何を建てますか？山の地形を生かして町を守ります。', opt: '{name}（{cost}両・{days}日）', no: 'やめる', done: '{name}を山の上に建てた！町が毎月少しずつ良くなる。名声+{f}', poor: '金が足りない（{cost}両必要）。', full: 'この町の山にはもう建てる場所がない。', rest: '山頂に登り、景色を眺めて休んだ。体力+{n}', act: '山頂で休む（1日）' },
    'zh-CN': { btn: '山上建筑（{n}/{max}）', ask: '要在山上建什么？借山势守护城镇。', opt: '{name}（{cost}两·{days}天）', no: '算了', done: '在山上建成了{name}！城镇每月稍有改善。声望+{f}', poor: '钱不够（需要{cost}两）。', full: '这座城的山上已没有空地可建。', rest: '登上山顶，眺望风景并休息。体力+{n}', act: '在山顶休息（1天）' },
    'zh-TW': { btn: '山上建築（{n}/{max}）', ask: '要在山上建什麼？借山勢守護城鎮。', opt: '{name}（{cost}兩·{days}天）', no: '算了', done: '在山上建成了{name}！城鎮每月稍有改善。聲望+{f}', poor: '錢不夠（需要{cost}兩）。', full: '這座城的山上已沒有空地可建。', rest: '登上山頂，眺望風景並休息。體力+{n}', act: '在山頂休息（1天）' },
    ar: { btn: 'بناء على الجبل ({n}/{max})', ask: 'ماذا نبني على الجبل؟ سيحمي المدينة ويحسّنها.', opt: '{name} ({cost} نيانغ · {days} يومًا)', no: 'إلغاء', done: 'تم بناء {name} على الجبل! تتحسن المدينة قليلًا كل شهر. الشهرة +{f}', poor: 'المال لا يكفي (يلزم {cost} نيانغ).', full: 'لا يوجد مكان إضافي للبناء على جبل هذه المدينة.', rest: 'صعدتَ إلى القمة واستمتعتَ بالمنظر واستجممتَ. الطاقة +{n}', act: 'الاستراحة على القمة (يوم)' },
    de: { btn: 'Auf dem Berg bauen ({n}/{max})', ask: 'Was bauen wir auf dem Berg? Es schützt und verbessert die Stadt.', opt: '{name} ({cost} Nyang · {days} Tage)', no: 'Abbrechen', done: '{name} auf dem Berg errichtet! Die Stadt verbessert sich jeden Monat ein wenig. Ruf +{f}', poor: 'Nicht genug Geld ({cost} Nyang nötig).', full: 'Auf dem Berg dieser Stadt ist kein Platz mehr.', rest: 'Ihr steigt zum Gipfel, genießt die Aussicht und ruht Euch aus. Ausdauer +{n}', act: 'Auf dem Gipfel rasten (1 Tag)' },
    es: { btn: 'Construir en la montaña ({n}/{max})', ask: '¿Qué construimos en la montaña? Protegerá y mejorará la ciudad.', opt: '{name} ({cost} nyang · {days} días)', no: 'Cancelar', done: '¡{name} construido en la montaña! La ciudad mejora un poco cada mes. Fama +{f}', poor: 'Dinero insuficiente (se necesitan {cost} nyang).', full: 'No queda sitio en la montaña de esta ciudad.', rest: 'Subes a la cima, contemplas el paisaje y descansas. Aguante +{n}', act: 'Descansar en la cumbre (1 día)' },
    fr: { btn: 'Construire sur la montagne ({n}/{max})', ask: 'Que construire sur la montagne ? Cela protégera et améliorera la ville.', opt: '{name} ({cost} nyang · {days} jours)', no: 'Annuler', done: '{name} construit sur la montagne ! La ville s\'améliore un peu chaque mois. Renommée +{f}', poor: 'Argent insuffisant ({cost} nyang requis).', full: 'Il ne reste plus de place sur la montagne de cette ville.', rest: 'Vous montez au sommet, admirez la vue et vous reposez. Endurance +{n}', act: 'Se reposer au sommet (1 jour)' },
    id: { btn: 'Bangun di gunung ({n}/{max})', ask: 'Apa yang dibangun di gunung? Ini akan melindungi dan memperbaiki kota.', opt: '{name} ({cost} nyang · {days} hari)', no: 'Batal', done: '{name} dibangun di gunung! Kota membaik sedikit tiap bulan. Ketenaran +{f}', poor: 'Uang tidak cukup (butuh {cost} nyang).', full: 'Tidak ada lagi tempat di gunung kota ini.', rest: 'Anda mendaki ke puncak, menikmati pemandangan dan beristirahat. Stamina +{n}', act: 'Istirahat di puncak (1 hari)' },
    it: { btn: 'Costruire sulla montagna ({n}/{max})', ask: 'Cosa costruiamo sulla montagna? Proteggerà e migliorerà la città.', opt: '{name} ({cost} nyang · {days} giorni)', no: 'Annulla', done: '{name} costruito sulla montagna! La città migliora un poco ogni mese. Fama +{f}', poor: 'Denaro insufficiente (servono {cost} nyang).', full: 'Non c\'è più posto sulla montagna di questa città.', rest: 'Sali in cima, ammiri il panorama e ti riposi. Resistenza +{n}', act: 'Riposare in vetta (1 giorno)' },
    pl: { btn: 'Budowa na górze ({n}/{max})', ask: 'Co zbudować na górze? Ochroni i ulepszy miasto.', opt: '{name} ({cost} nyang · {days} dni)', no: 'Anuluj', done: 'Zbudowano {name} na górze! Miasto co miesiąc nieco się poprawia. Sława +{f}', poor: 'Za mało pieniędzy (potrzeba {cost} nyang).', full: 'Na górze tego miasta nie ma już miejsca.', rest: 'Wchodzisz na szczyt, podziwiasz widok i odpoczywasz. Wytrzymałość +{n}', act: 'Odpocznij na szczycie (1 dzień)' },
    pt: { btn: 'Construir na montanha ({n}/{max})', ask: 'O que construir na montanha? Vai proteger e melhorar a cidade.', opt: '{name} ({cost} nyang · {days} dias)', no: 'Cancelar', done: '{name} construído na montanha! A cidade melhora um pouco a cada mês. Fama +{f}', poor: 'Dinheiro insuficiente (precisa de {cost} nyang).', full: 'Não há mais espaço na montanha desta cidade.', rest: 'Você sobe ao cume, aprecia a vista e descansa. Vigor +{n}', act: 'Descansar no cume (1 dia)' },
    ru: { btn: 'Строительство в горах ({n}/{max})', ask: 'Что построить в горах? Это защитит и улучшит город.', opt: '{name} ({cost} нянов · {days} дн.)', no: 'Отмена', done: '{name} построен в горах! Город понемногу улучшается каждый месяц. Слава +{f}', poor: 'Не хватает денег (нужно {cost} нянов).', full: 'В горах этого города больше нет места.', rest: 'Вы поднимаетесь на вершину, любуетесь видом и отдыхаете. Выносливость +{n}', act: 'Отдохнуть на вершине (1 день)' },
    th: { btn: 'สร้างบนภูเขา ({n}/{max})', ask: 'จะสร้างอะไรบนภูเขา? จะช่วยปกป้องและพัฒนาเมือง', opt: '{name} ({cost} นยาง · {days} วัน)', no: 'ยกเลิก', done: 'สร้าง {name} บนภูเขาแล้ว! เมืองดีขึ้นเล็กน้อยทุกเดือน ชื่อเสียง +{f}', poor: 'เงินไม่พอ (ต้องใช้ {cost} นยาง)', full: 'ภูเขาของเมืองนี้ไม่มีที่ว่างให้สร้างอีกแล้ว', rest: 'ท่านขึ้นไปบนยอดเขา ชมวิวและพักผ่อน พละกำลัง +{n}', act: 'พักบนยอดเขา (1 วัน)' },
    tr: { btn: 'Dağa inşa et ({n}/{max})', ask: 'Dağa ne inşa edelim? Şehri korur ve geliştirir.', opt: '{name} ({cost} nyang · {days} gün)', no: 'Vazgeç', done: '{name} dağa inşa edildi! Şehir her ay biraz gelişir. Şöhret +{f}', poor: 'Yeterli para yok ({cost} nyang gerekli).', full: 'Bu şehrin dağında başka yer kalmadı.', rest: 'Zirveye çıkıp manzarayı seyrediyor ve dinleniyorsunuz. Dayanıklılık +{n}', act: 'Zirvede dinlen (1 gün)' },
    uk: { btn: 'Будівництво в горах ({n}/{max})', ask: 'Що збудувати в горах? Це захистить і покращить місто.', opt: '{name} ({cost} нянів · {days} дн.)', no: 'Скасувати', done: '{name} збудовано в горах! Місто потроху покращується щомісяця. Слава +{f}', poor: 'Не вистачає грошей (потрібно {cost} нянів).', full: 'У горах цього міста більше немає місця.', rest: 'Ви піднімаєтеся на вершину, милуєтеся краєвидом і відпочиваєте. Витривалість +{n}', act: 'Відпочити на вершині (1 день)' },
    vi: { btn: 'Xây trên núi ({n}/{max})', ask: 'Xây gì trên núi? Nó sẽ bảo vệ và cải thiện thành.', opt: '{name} ({cost} nyang · {days} ngày)', no: 'Hủy', done: 'Đã xây {name} trên núi! Thành khá lên một chút mỗi tháng. Danh tiếng +{f}', poor: 'Không đủ tiền (cần {cost} nyang).', full: 'Núi của thành này không còn chỗ để xây.', rest: 'Bạn leo lên đỉnh, ngắm cảnh và nghỉ ngơi. Thể lực +{n}', act: 'Nghỉ trên đỉnh (1 ngày)' }
  };
  const lg = () => { const g = window.LANG || 'ko'; return UI[g] ? g : 'en'; };
  const T = () => UI[lg()], nameOf = i => NAMES[lg()][i];
  const fmt = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => (o && o[k] != null ? o[k] : m));
  const typeIdx = id => TYPES.findIndex(x => x[0] === id);

  /* BUILD 표에 등록(그리기가 b.w·b.h·b.wall·b.roof·b.rc 를 쓴다). 이름은 언어를 따라 갱신 */
  function installBuild() { TYPES.forEach((t, i) => { BUILD[t[0]] = Object.assign(BUILD[t[0]] || {}, { n: nameOf(i) }, t[4]); }); }
  installBuild();
  /* 그림(디오라마): img/<id>.webp 가 있는 건물만 불러 쓴다. 없으면 지금처럼 상자. 그림이 오면 MT_ART 에 id 만 추가(약초·산사·정자는 대기 중) */
  const MT_ART = ['mt_beacon', 'mt_fort', 'mt_temple', 'mt_pavilion', 'mt_herb'], MT_SPAN = { mt_beacon: 1.7, mt_fort: 2.6, mt_temple: 2.2, mt_pavilion: 1.8, mt_herb: 2.0 };
  try { if (typeof loadImg === 'function' && typeof IMG !== 'undefined') MT_ART.forEach(id => { if (!IMG[id]) loadImg(id, 'img/' + id + '.webp'); }); if (typeof BSPAN !== 'undefined') MT_ART.forEach(id => { if (BSPAN[id] == null) BSPAN[id] = MT_SPAN[id]; }); } catch (e) { }

  function st() { if (typeof G === 'undefined' || !G) return null; if (!G.butterfly || typeof G.butterfly !== 'object') G.butterfly = {}; if (!G.butterfly.mountain || typeof G.butterfly.mountain !== 'object') G.butterfly.mountain = {}; return G.butterfly.mountain; }
  const built = c => { const s = st(); return s && Array.isArray(s[c.id]) ? s[c.id] : []; };
  /* 공사 중 목록: G.butterfly.mountainCons = [{ c: 고을id, id: 건물id, done: 완공 날(p.days) }] (새 루트 키 없음) */
  function consList() { if (!st()) return []; if (!Array.isArray(G.butterfly.mountainCons)) G.butterfly.mountainCons = []; return G.butterfly.mountainCons; }
  const pending = c => consList().filter(q => q && q.c === c.id).map(q => q.id);
  const STARTED = { ko: '{name} 공사를 시작했다. {days}일 뒤 완공된다(그동안 다른 일을 해도 된다).', en: 'Construction of the {name} has begun. It will be finished in {days} days (you can do other things meanwhile).', ja: '{name}の工事を始めた。{days}日後に完成する（その間ほかのことをしてよい）。', 'zh-CN': '{name}开工了，{days}天后完工（这期间可以做别的事）。', 'zh-TW': '{name}開工了，{days}天後完工（這期間可以做別的事）。', es: 'Comenzó la obra de {name}. Estará lista en {days} días (mientras puedes hacer otras cosas).', pt: 'A obra de {name} começou. Fica pronta em {days} dias (enquanto isso, pode fazer outras coisas).', de: 'Der Bau von {name} hat begonnen. Fertig in {days} Tagen (du kannst inzwischen anderes tun).', fr: 'La construction de {name} a commencé. Elle sera finie dans {days} jours (vous pouvez faire autre chose entre-temps).', ru: 'Строительство «{name}» началось. Будет готово через {days} дн. (можно заниматься другим).', vi: 'Đã khởi công {name}. Sẽ xong sau {days} ngày (trong lúc đó có thể làm việc khác).', id: 'Pembangunan {name} dimulai. Selesai dalam {days} hari (sementara itu kau bisa melakukan hal lain).', tr: '{name} inşaatı başladı. {days} gün sonra bitecek (bu arada başka işler yapabilirsin).', pl: 'Rozpoczęto budowę: {name}. Ukończenie za {days} dni (w tym czasie możesz robić coś innego).', it: 'Iniziati i lavori di {name}. Pronto tra {days} giorni (nel frattempo puoi fare altro).', uk: 'Будівництво «{name}» почалося. Буде готово за {days} дн. (можна займатися іншим).', th: 'เริ่มสร้าง{name}แล้ว จะเสร็จในอีก {days} วัน (ระหว่างนี้ทำอย่างอื่นได้)', ar: 'بدأ بناء {name}. سيكتمل بعد {days} يومًا (يمكنك فعل أمور أخرى في الأثناء).' };
  /* 완공 날이 지난 공사를 끝낸다: 건물 세우기 · 명성 · 소식 (날이 지날 때·달마다·관아/마을을 볼 때) */
  function finishCons() {
    const s = st(); if (!s || !G.p) return; const L = consList(), today = G.p.days || 0;
    for (let k = L.length - 1; k >= 0; k--) {
      const q = L[k]; if (!q || today < q.done) continue; L.splice(k, 1);
      const i = typeIdx(q.id), t = TYPES[i]; if (!t) continue;
      if (!Array.isArray(s[q.c])) s[q.c] = []; if (s[q.c].indexOf(q.id) < 0 && s[q.c].length < MAX_PER_CITY) s[q.c].push(q.id);
      G.p.fame = (G.p.fame || 0) + t[5];
      try { G.news.push('!' + fmt(T().done, { name: nameOf(i), f: t[5] })); } catch (e) {}
      try { UI.layout = null; } catch (e) {}
    }
  }

  /* 산 판정: 세계 육각 지도에서 고을 칸과 이웃 칸에 산 지형이 있는가 (고을마다 한 번만 계산) */
  const mCache = {};
  function mountainous(c) {
    if (!c) return false; if (mCache[c.id] != null) return mCache[c.id];
    let r = false;
    try {
      if (typeof HEX !== 'undefined' && HEX && HEX.ter && typeof hexAt === 'function' && typeof wx === 'function') {
        const h = hexAt(wx(c.lon), wy(c.lat)); const col = h[0], row = h[1];
        for (let dr = -1; dr <= 1 && !r; dr++) for (let dc = -1; dc <= 1 && !r; dc++) { const i = hexIdx(col + dc, row + dr); if (i >= 0 && MOUNTAIN_TER.indexOf(HEX.ter[i]) >= 0) r = true; }
      }
    } catch (e) {}
    return (mCache[c.id] = r);
  }

  /* 관아 버튼 + 정상에서 쉬기 */
  async function buildWin(c) {
    const s = st(); if (!s) return; const t = T(); finishCons(); const have = built(c).concat(pending(c));
    if (have.length >= MAX_PER_CITY) { try { await say(t.full); } catch (e) {} return; }
    const avail = TYPES.map((x, i) => [x, i]).filter(p => have.indexOf(p[0][0]) < 0);
    if (!avail.length) { try { await say(t.full); } catch (e) {} return; }
    const k = (typeof ask === 'function') ? await ask(t.ask, avail.map(([x, i]) => fmt(t.opt, { name: nameOf(i), cost: x[1], days: x[2] })).concat([t.no])) : avail.length;
    if (typeof k !== 'number' || k < 0 || k >= avail.length) return;
    const [x, i] = avail[k]; if ((G.p.money || 0) < x[1]) { try { await say(fmt(t.poor, { cost: x[1] })); } catch (e) {} return; }
    G.p.money -= x[1]; consList().push({ c: c.id, id: x[0], done: (G.p.days || 0) + x[2] });   // 착공 — 완공·명성은 finishCons
    const msg = fmt(STARTED[lg()] || STARTED.en, { name: nameOf(i), days: x[2] }); try { G.news.push(msg); await say(msg); } catch (e) {}
    try { if (typeof passDays === 'function') await passDays(1); } catch (e) {}
    try { UI.layout = null; } catch (e) {}
  }
  if (typeof bActions === 'function' && !bActions.__mt1207) {
    const _ba = bActions;
    const w = function (id, c) {
      const A = _ba.apply(this, arguments);
      try {
        if (Array.isArray(A) && c) {
          finishCons();
          if (id === 'gwana' && c.owner === 'player' && mountainous(c)) A.push({ l: fmt(T().btn, { n: built(c).length + pending(c).length, max: MAX_PER_CITY }), fn: () => buildWin(c) });
          if (typeof id === 'string' && id.indexOf('mt_') === 0) A.push({ l: T().act, day: 1, fn: async () => { const p = G.p, hp = (p.st && p.st.hp) || 100; const before = p.sta; p.sta = Math.min(hp, p.sta + REST_STA); const msg = fmt(T().rest, { n: Math.round(p.sta - before) }); try { await say(msg); } catch (e) {} if (typeof passDays === 'function') await passDays(1); } });
        }
      } catch (e) {}
      return A;
    };
    w.__mt1207 = true; window.bActions = bActions = w;
  }
  /* 마을 격자: 산자락에 지은 건물을 놓는다 */
  if (typeof townLayout === 'function' && !townLayout.__mt1207) {
    const _tl = townLayout;
    const w = function (city) {
      const L = _tl.apply(this, arguments);
      try { const objs = Array.isArray(L) ? L : (L && Array.isArray(L.objs) ? L.objs : null); if (objs && city) built(city).forEach((id, k) => { if (SLOTS[k] && BUILD[id] && !objs.some(o => o.type === 'b' && o.id === id)) objs.push({ type: 'b', id, gx: SLOTS[k][0], gy: SLOTS[k][1] }); }); } catch (e) {}
      return L;
    };
    w.__mt1207 = true; window.townLayout = townLayout = w;
  }
  /* 마을 화면 갱신 키에 산 건물 수를 더해, 지은 직후 다시 배치되게 한다(UI.layout=null 로 충분하지만 안전하게) */
  /* 달마다: 효과 */
  function monthlyMt() {
    finishCons();
    const s = st(); if (!s || !G.cities) return;
    for (const cid of Object.keys(s)) { const c = G.cities[cid]; if (!c || c.owner !== 'player') continue;
      for (const id of s[cid]) { const t = TYPES[typeIdx(id)]; if (!t) continue; for (const [k, m] of Object.entries(t[3])) if (typeof c[k] === 'number') c[k] = Math.min(STAT_MAX, c[k] + MONTHLY_GAIN * m); } }
  }
  if (typeof monthly === 'function' && !monthly.__mt1207) {
    const _mo = monthly;
    const w = function () { const r = _mo.apply(this, arguments); const go = () => { try { installBuild(); monthlyMt(); } catch (e) { console.error(e); } }; if (r && typeof r.then === 'function') return r.then(v => { go(); return v; }); go(); return r; };
    w.__mt1207 = true; window.monthly = monthly = w;
  }
  window.Mountain1207 = { mountainous, built, types: TYPES, monthly: monthlyMt, state: st, consts: { MAX_PER_CITY, MONTHLY_GAIN } };
  /* 날이 지날 때 공사 끝내기(12/08) */
  if (typeof passDays === 'function' && !passDays.__mt1208) {
    const _pd = passDays;
    const w = async function () { const r = await _pd.apply(this, arguments); try { finishCons(); } catch (e) {} return r; };
    w.__mt1208 = true; window.passDays = passDays = w;
  }
})();
