/* ==== guide1207.js (12/07 설계2b · 시스템 8): 온보딩 4단계 미션 + 비서 조언 등불 + 코덱스(도감 검색) — 1차 (18개 언어)
   - 온보딩: 1주차 · 1~2개월 · 3~6개월 · 6~12개월 네 단계. 단계마다 미션 2개, 한 번씩만 보상(상수). 「건너뛰기」로 끌 수 있고,
     두 번째 판부터는 자동으로 접혀서 작은 단추만 보인다. 저장은 G.onboarding 한 곳(옛 저장엔 기본값).
   - 비서 조언 등불: 돈·체력·연구·침공 진단 → 할 일 최대 3개 + 누르면 해당 창이 열린다.
   - 코덱스: 기술·건물·병종을 현재 언어 이름으로 검색한다(이름은 게임 데이터가 이미 18개 언어로 번역돼 있음).
   - 기존 코드는 고치지 않고 monthly·refresh 를 감싼다. 체험판은 같은 파일을 game_XX 끝에 붙인다(체험판 판별은 쓰지 않음 — 둘 다 같다).
   - 수치는 아래 상수 한 곳 // 결정 대기(밸런스: 마스터봇). */
(function () {
  'use strict';
  if (window.__GUIDE1207) return; window.__GUIDE1207 = true;

  /* ---- 상수 ---- */
  const REWARD = [100, 300, 800, 2000];          // 단계별 미션 1개당 보상(냥)
  const STAGE_START_MONTHS = [0, 1, 3, 6];       // 게임 시작 후 몇 달부터 그 단계가 열리나
  const FAME_GOAL = 30;                          // 명성 미션 목표
  const MONEY_MULT = 2;                          // 돈 미션: 시작 소지금의 몇 배
  const LOW_MONEY = 100;                         // 조언: 돈이 이보다 적으면 경고
  const LOW_STA_RATIO = 0.3;                     // 조언: 체력이 최대의 이 비율 아래면 경고
  const ADVICE_MAX = 3;                          // 조언 최대 개수
  const CODEX_MAX = 40;                          // 검색 결과 최대 개수
  const PLAYS_KEY = 'jt1207_plays';              // 지금까지 시작한 판 수(localStorage)
  const CHECK_MIN_MS = 800;                      // refresh 마다 미션 검사하는 최소 간격

  /* ---- 글: 18개 언어 ---- */
  // 순서: [길잡이, 건너뛰기, 보상, 완료, 1주차, 1~2개월, 3~6개월, 6~12개월,
  //        집 마련, 하루 일, 연구 완성, 돈 두 배, 점포 열기, 명성, 부대 모으기, 고을 차지,
  //        조언, 돈 부족, 체력 부족, 연구 비어 있음, 침공 임박, 이상 없음, 열기, 도감, 검색, 기술, 건물, 병종, 결과 없음, 펼치기]
  const TXT = {
    ko: ['길잡이', '건너뛰기', '보상', '완료', '1주차', '1~2개월', '3~6개월', '6~12개월', '집 마련하기', '하루 일 마치기', '연구 하나 완성', '소지금 두 배', '점포 열기', '명성 {n} 쌓기', '부대 모으기', '고을 차지하기', '비서 조언', '돈이 거의 없다 — 일을 하거나 물건을 팔자', '체력이 바닥이다 — 쉬어야 한다', '연구 목표가 비어 있다', '침공이 다가온다 — 대비하자', '지금은 큰 걱정이 없다', '열기', '도감', '이름으로 찾기', '기술', '건물', '병종', '찾은 것이 없다', '길잡이 펼치기', '직업', '전체', '시대'],
    en: ['Guide', 'Skip', 'Reward', 'Done', 'Week 1', 'Months 1-2', 'Months 3-6', 'Months 6-12', 'Get a house', 'Finish a day of work', 'Complete a research', 'Double your money', 'Open a shop', 'Reach fame {n}', 'Raise a unit', 'Take a town', 'Secretary advice', 'Almost no money — work or sell goods', 'Stamina is low — rest up', 'No research goal set', 'An invasion is coming — prepare', 'Nothing urgent right now', 'Open', 'Codex', 'Search by name', 'Techs', 'Buildings', 'Units', 'Nothing found', 'Show guide', 'Professions', 'All', 'Era'],
    ja: ['手引き', 'スキップ', '報酬', '完了', '1週目', '1〜2か月', '3〜6か月', '6〜12か月', '家を持つ', '1日の仕事を終える', '研究を1つ完成', '所持金を2倍に', '店を開く', '名声{n}を貯める', '部隊を集める', '町を手に入れる', '秘書の助言', 'お金がほぼない — 働くか売ろう', '体力が尽きかけ — 休もう', '研究目標が空', '侵攻が迫る — 備えよう', '今は大きな心配なし', '開く', '図鑑', '名前で探す', '技術', '建物', '兵種', '見つからない', '手引きを開く', '職業', 'すべて', '時代'],
    'zh-CN': ['指引', '跳过', '奖励', '完成', '第1周', '第1~2个月', '第3~6个月', '第6~12个月', '置办住宅', '完成一天劳作', '完成一项研究', '资金翻倍', '开一家店铺', '声望达到{n}', '招募部队', '占领城镇', '秘书建议', '钱几乎没了——去干活或卖货', '体力见底——该休息了', '没有研究目标', '入侵将至——做好准备', '眼下无大碍', '打开', '图鉴', '按名称搜索', '科技', '建筑', '兵种', '没有结果', '展开指引', '职业', '全部', '时代'],
    'zh-TW': ['指引', '跳過', '獎勵', '完成', '第1週', '第1~2個月', '第3~6個月', '第6~12個月', '置辦住宅', '完成一天勞作', '完成一項研究', '資金翻倍', '開一家店鋪', '聲望達到{n}', '招募部隊', '佔領城鎮', '秘書建議', '錢幾乎沒了——去做工或賣貨', '體力見底——該休息了', '沒有研究目標', '入侵將至——做好準備', '眼下無大礙', '開啟', '圖鑑', '依名稱搜尋', '科技', '建築', '兵種', '沒有結果', '展開指引', '職業', '全部', '時代'],
    es: ['Guía', 'Omitir', 'Recompensa', 'Hecho', 'Semana 1', 'Meses 1-2', 'Meses 3-6', 'Meses 6-12', 'Conseguir una casa', 'Terminar un día de trabajo', 'Completar una investigación', 'Duplicar tu dinero', 'Abrir una tienda', 'Alcanzar fama {n}', 'Reclutar una unidad', 'Tomar un pueblo', 'Consejo del secretario', 'Casi sin dinero: trabaja o vende', 'Poca energía: descansa', 'Sin objetivo de investigación', 'Se acerca una invasión: prepárate', 'Nada urgente ahora', 'Abrir', 'Códice', 'Buscar por nombre', 'Técnicas', 'Edificios', 'Unidades', 'Sin resultados', 'Mostrar guía', 'Profesiones', 'Todo', 'Era'],
    pt: ['Guia', 'Pular', 'Recompensa', 'Feito', 'Semana 1', 'Meses 1-2', 'Meses 3-6', 'Meses 6-12', 'Conseguir uma casa', 'Terminar um dia de trabalho', 'Concluir uma pesquisa', 'Dobrar seu dinheiro', 'Abrir uma loja', 'Chegar a fama {n}', 'Reunir uma unidade', 'Tomar uma vila', 'Conselho do secretário', 'Quase sem dinheiro: trabalhe ou venda', 'Pouca energia: descanse', 'Sem objetivo de pesquisa', 'Invasão a caminho: prepare-se', 'Nada urgente agora', 'Abrir', 'Códice', 'Buscar por nome', 'Tecnologias', 'Edifícios', 'Unidades', 'Nada encontrado', 'Mostrar guia', 'Profissões', 'Tudo', 'Era'],
    de: ['Leitfaden', 'Überspringen', 'Belohnung', 'Erledigt', 'Woche 1', 'Monate 1–2', 'Monate 3–6', 'Monate 6–12', 'Ein Haus besorgen', 'Einen Arbeitstag beenden', 'Eine Forschung abschließen', 'Geld verdoppeln', 'Einen Laden eröffnen', 'Ruhm {n} erreichen', 'Eine Einheit aufstellen', 'Eine Stadt einnehmen', 'Rat des Sekretärs', 'Fast kein Geld – arbeite oder verkaufe', 'Ausdauer niedrig – ruh dich aus', 'Kein Forschungsziel', 'Eine Invasion naht – bereite dich vor', 'Gerade nichts Dringendes', 'Öffnen', 'Kodex', 'Nach Namen suchen', 'Techniken', 'Gebäude', 'Einheiten', 'Nichts gefunden', 'Leitfaden zeigen', 'Berufe', 'Alle', 'Epoche'],
    fr: ['Guide', 'Passer', 'Récompense', 'Fait', 'Semaine 1', 'Mois 1-2', 'Mois 3-6', 'Mois 6-12', 'Obtenir une maison', 'Finir une journée de travail', 'Terminer une recherche', 'Doubler son argent', 'Ouvrir une boutique', 'Atteindre la renommée {n}', 'Lever une unité', 'Prendre une ville', 'Conseil du secrétaire', 'Presque plus d’argent : travaillez ou vendez', 'Endurance basse : reposez-vous', 'Aucun objectif de recherche', 'Une invasion approche : préparez-vous', 'Rien d’urgent', 'Ouvrir', 'Codex', 'Chercher par nom', 'Techs', 'Bâtiments', 'Unités', 'Rien trouvé', 'Afficher le guide', 'Métiers', 'Tout', 'Époque'],
    ru: ['Путеводитель', 'Пропустить', 'Награда', 'Готово', 'Неделя 1', 'Месяцы 1–2', 'Месяцы 3–6', 'Месяцы 6–12', 'Обзавестись домом', 'Закончить рабочий день', 'Завершить исследование', 'Удвоить деньги', 'Открыть лавку', 'Набрать славу {n}', 'Собрать отряд', 'Взять город', 'Совет секретаря', 'Денег почти нет — работайте или продавайте', 'Силы на исходе — отдохните', 'Не выбрана цель исследования', 'Приближается вторжение — готовьтесь', 'Сейчас всё спокойно', 'Открыть', 'Кодекс', 'Поиск по названию', 'Технологии', 'Здания', 'Войска', 'Ничего не найдено', 'Показать путеводитель', 'Профессии', 'Все', 'Эпоха'],
    vi: ['Hướng dẫn', 'Bỏ qua', 'Phần thưởng', 'Xong', 'Tuần 1', 'Tháng 1-2', 'Tháng 3-6', 'Tháng 6-12', 'Sắm một căn nhà', 'Làm xong một ngày', 'Hoàn thành một nghiên cứu', 'Nhân đôi tiền', 'Mở một cửa hàng', 'Đạt danh tiếng {n}', 'Chiêu mộ một đội quân', 'Chiếm một thành', 'Lời khuyên của thư ký', 'Gần hết tiền — hãy làm việc hoặc bán hàng', 'Sắp kiệt sức — hãy nghỉ ngơi', 'Chưa chọn mục tiêu nghiên cứu', 'Giặc sắp tới — hãy chuẩn bị', 'Hiện chưa có gì gấp', 'Mở', 'Bách khoa', 'Tìm theo tên', 'Kỹ thuật', 'Công trình', 'Binh chủng', 'Không tìm thấy', 'Hiện hướng dẫn', 'Nghề nghiệp', 'Tất cả', 'Thời đại'],
    id: ['Panduan', 'Lewati', 'Hadiah', 'Selesai', 'Minggu 1', 'Bulan 1-2', 'Bulan 3-6', 'Bulan 6-12', 'Punya rumah', 'Selesaikan sehari kerja', 'Selesaikan satu riset', 'Gandakan uang', 'Buka toko', 'Capai ketenaran {n}', 'Bentuk pasukan', 'Rebut sebuah kota', 'Saran sekretaris', 'Uang hampir habis — bekerja atau jual barang', 'Stamina rendah — istirahatlah', 'Belum ada target riset', 'Invasi mendekat — bersiaplah', 'Tidak ada yang mendesak', 'Buka', 'Kodeks', 'Cari berdasarkan nama', 'Teknologi', 'Bangunan', 'Pasukan', 'Tidak ditemukan', 'Tampilkan panduan', 'Profesi', 'Semua', 'Era'],
    tr: ['Rehber', 'Atla', 'Ödül', 'Tamam', '1. hafta', '1-2. aylar', '3-6. aylar', '6-12. aylar', 'Bir ev edin', 'Bir iş gününü bitir', 'Bir araştırmayı tamamla', 'Paranı ikiye katla', 'Bir dükkân aç', '{n} şöhrete ulaş', 'Bir birlik topla', 'Bir kasaba al', 'Sekreter tavsiyesi', 'Para neredeyse bitti — çalış ya da mal sat', 'Dayanıklılık düşük — dinlen', 'Araştırma hedefi yok', 'İstila yaklaşıyor — hazırlan', 'Şu an acil bir şey yok', 'Aç', 'Kodeks', 'İsimle ara', 'Teknolojiler', 'Yapılar', 'Birlikler', 'Sonuç yok', 'Rehberi göster', 'Meslekler', 'Tümü', 'Çağ'],
    pl: ['Przewodnik', 'Pomiń', 'Nagroda', 'Gotowe', 'Tydzień 1', 'Miesiące 1–2', 'Miesiące 3–6', 'Miesiące 6–12', 'Zdobądź dom', 'Skończ dzień pracy', 'Ukończ badanie', 'Podwój pieniądze', 'Otwórz sklep', 'Zdobądź sławę {n}', 'Zwerbuj oddział', 'Zdobądź miasto', 'Rada sekretarza', 'Prawie brak pieniędzy — pracuj lub sprzedaj towar', 'Mało sił — odpocznij', 'Brak celu badań', 'Zbliża się najazd — przygotuj się', 'Na razie nic pilnego', 'Otwórz', 'Kodeks', 'Szukaj po nazwie', 'Technologie', 'Budynki', 'Oddziały', 'Nic nie znaleziono', 'Pokaż przewodnik', 'Zawody', 'Wszystko', 'Epoka'],
    it: ['Guida', 'Salta', 'Ricompensa', 'Fatto', 'Settimana 1', 'Mesi 1-2', 'Mesi 3-6', 'Mesi 6-12', 'Ottieni una casa', 'Finisci una giornata di lavoro', 'Completa una ricerca', 'Raddoppia il denaro', 'Apri un negozio', 'Raggiungi fama {n}', 'Recluta un’unità', 'Conquista una città', 'Consiglio del segretario', 'Quasi senza soldi: lavora o vendi', 'Energia bassa: riposa', 'Nessun obiettivo di ricerca', 'Un’invasione si avvicina: preparati', 'Niente di urgente ora', 'Apri', 'Codice', 'Cerca per nome', 'Tecnologie', 'Edifici', 'Unità', 'Nessun risultato', 'Mostra la guida', 'Professioni', 'Tutto', 'Era'],
    uk: ['Путівник', 'Пропустити', 'Нагорода', 'Готово', 'Тиждень 1', 'Місяці 1–2', 'Місяці 3–6', 'Місяці 6–12', 'Придбати дім', 'Завершити робочий день', 'Завершити дослідження', 'Подвоїти гроші', 'Відкрити крамницю', 'Здобути славу {n}', 'Зібрати загін', 'Взяти місто', 'Порада секретаря', 'Грошей майже немає — працюйте або продавайте', 'Сили на межі — відпочиньте', 'Не вибрано мету дослідження', 'Наближається вторгнення — готуйтеся', 'Зараз усе спокійно', 'Відкрити', 'Кодекс', 'Пошук за назвою', 'Технології', 'Будівлі', 'Війська', 'Нічого не знайдено', 'Показати путівник', 'Професії', 'Усе', 'Епоха'],
    th: ['คู่มือนำทาง', 'ข้าม', 'รางวัล', 'เสร็จแล้ว', 'สัปดาห์ที่ 1', 'เดือน 1-2', 'เดือน 3-6', 'เดือน 6-12', 'ซื้อบ้าน', 'ทำงานครบหนึ่งวัน', 'วิจัยให้สำเร็จหนึ่งอย่าง', 'เพิ่มเงินเป็นสองเท่า', 'เปิดร้านค้า', 'มีชื่อเสียงถึง {n}', 'รวบรวมกองกำลัง', 'ยึดเมืองหนึ่งแห่ง', 'คำแนะนำจากเลขา', 'เงินเกือบหมด — ไปทำงานหรือขายของ', 'แรงใกล้หมด — ควรพัก', 'ยังไม่ได้ตั้งเป้าวิจัย', 'ศัตรูใกล้บุก — เตรียมตัว', 'ตอนนี้ยังไม่มีเรื่องด่วน', 'เปิด', 'สารานุกรม', 'ค้นหาตามชื่อ', 'เทคโนโลยี', 'อาคาร', 'หน่วยทหาร', 'ไม่พบ', 'แสดงคู่มือ', 'อาชีพ', 'ทั้งหมด', 'ยุค'],
    ar: ['الدليل', 'تخطَّ', 'المكافأة', 'تم', 'الأسبوع 1', 'الشهران 1-2', 'الأشهر 3-6', 'الأشهر 6-12', 'اقتنِ بيتًا', 'أنهِ يوم عمل', 'أكمل بحثًا', 'ضاعف مالك', 'افتح متجرًا', 'اكسب شهرة {n}', 'اجمع وحدة', 'استولِ على بلدة', 'نصيحة السكرتير', 'المال شبه منعدم — اعمل أو بِع بضاعة', 'الطاقة منخفضة — استرح', 'لا هدف بحثي', 'غزو وشيك — استعد', 'لا شيء عاجل الآن', 'افتح', 'الموسوعة', 'ابحث بالاسم', 'التقنيات', 'المباني', 'الوحدات', 'لا نتائج', 'أظهر الدليل', 'المهن', 'الكل', 'العصر']
  };
  const LG = ((window.LANG || document.documentElement.lang || 'ko') + '').replace('_', '-');
  const T = TXT[LG] || TXT[LG.split('-')[0]] || TXT.en;
  const I = { guide: 0, skip: 1, reward: 2, done: 3, st: 4, mHome: 8, mWork: 9, mRes: 10, mEarn: 11, mShop: 12, mFame: 13, mTroop: 14, mTown: 15,
    adv: 16, aMoney: 17, aSta: 18, aRes: 19, aInv: 20, aOk: 21, go: 22, codex: 23, ph: 24, tech: 25, bld: 26, unit: 27, none: 28, show: 29, prof: 30, all: 31, era: 32 };
  const tx = k => T[I[k]] || TXT.en[I[k]] || '';

  /* ---- 미션 표: [id, 글 키, 완료 검사] ---- */
  const nShops = p => Object.keys(p.shops || {}).length;
  const nTroops = () => { try { return typeof corpsList === 'function' ? corpsList().length : 0; } catch (e) { return 0; } };
  const MISSIONS = [
    [['work', 'mWork', (p) => (p.days || 0) >= 1], ['home', 'mHome', (p) => (p.home || []).length > 0]],
    [['res', 'mRes', (p, ob) => (p.techs || []).length > (ob.base.techs || 0)], ['earn', 'mEarn', (p, ob) => ob.base.money > 0 && p.money >= ob.base.money * MONEY_MULT]],
    [['shop', 'mShop', (p) => nShops(p) > 0], ['fame', 'mFame', (p) => (p.fame || 0) >= FAME_GOAL]],
    [['troop', 'mTroop', () => nTroops() > 0], ['town', 'mTown', () => Object.values(G.cities || {}).some(c => c && c.owner === 'player')]]
  ];

  /* ---- 저장(G.onboarding) ---- */
  function plays() { try { return +(localStorage.getItem(PLAYS_KEY) || 0); } catch (e) { return 0; } }
  function initOb() {
    if (!G || !G.p) return null;
    if (G.onboarding && G.onboarding.v === 1) return G.onboarding;
    const n = plays();
    G.onboarding = { v: 1, start: G.y * 12 + (G.m || 0), base: { techs: (G.p.techs || []).length, money: G.p.money || 0 }, done: {}, skipped: false, collapsed: n >= 1 };
    try { localStorage.setItem(PLAYS_KEY, String(n + 1)); } catch (e) { /* 저장 불가 환경은 무시 */ }
    return G.onboarding;
  }
  function elapsed(ob) { return Math.max(0, G.y * 12 + (G.m || 0) - ob.start); }
  function stageOpen(ob, i) { return elapsed(ob) >= STAGE_START_MONTHS[i]; }

  /* ---- 검사·보상 ---- */
  let lastCheck = 0;
  function check(force) {
    try {
      const now = Date.now();
      if (!force && now - lastCheck < CHECK_MIN_MS) return;
      lastCheck = now;
      const ob = initOb(); if (!ob || ob.skipped) return;
      const p = G.p;
      MISSIONS.forEach((ms, si) => {
        if (!stageOpen(ob, si)) return;
        ms.forEach(m => {
          if (ob.done[m[0]]) return;
          let ok = false; try { ok = !!m[2](p, ob); } catch (e) { ok = false; }
          if (!ok) return;
          ob.done[m[0]] = 1;               // 보상은 한 번만
          p.money += REWARD[si];
          try { toast(tx('guide') + ' · ' + label(m) + ' · ' + tx('reward') + ' +' + REWARD[si]); } catch (e) { /* toast 없음 */ }
        });
      });
    } catch (e) { console.error('[guide1207]', e); }
  }
  function label(m) { return tx(m[1]).replace('{n}', FAME_GOAL); }

  /* ---- 창 ---- */
  function guideWin() {
    const ob = initOb(); if (!ob) return;
    check(true);
    const rows = MISSIONS.map((ms, si) => {
      const open = stageOpen(ob, si);
      return '<div class="note" style="opacity:' + (open ? 1 : 0.45) + '"><b>' + (T[4 + si] || TXT.en[4 + si]) + '</b> · ' + tx('reward') + ' ' + REWARD[si] + '<br>' +
        ms.map(m => (ob.done[m[0]] ? '✔ ' : '○ ') + label(m)).join('<br>') + '</div>';
    }).join('');
    openWin(tx('guide'), '<div dir="' + (/^ar/.test(LG) ? 'rtl' : 'ltr') + '">' + rows +
      '<p><button class="mini-btn" id="gd-skip">' + tx('skip') + '</button> <button class="mini-btn" id="gd-fold">' + (ob.collapsed ? tx('show') : '–') + '</button></p></div>', w => {
      const s = w.querySelector('#gd-skip'); if (s) s.addEventListener('click', () => { ob.skipped = true; closeWin(); mount(); });
      const f = w.querySelector('#gd-fold'); if (f) f.addEventListener('click', () => { ob.collapsed = !ob.collapsed; closeWin(); mount(); });
    });
  }

  function advice() {
    const p = G.p, out = [];
    if (p.money < LOW_MONEY) out.push([tx('aMoney'), typeof statusWin === 'function' ? statusWin : null]);
    if (p.st && p.sta < p.st.hp * LOW_STA_RATIO) out.push([tx('aSta'), typeof statusWin === 'function' ? statusWin : null]);
    if (typeof researchWin === 'function' && (!G.rt || (p.techs || []).includes(G.rt))) out.push([tx('aRes'), researchWin]);
    try { if (G.inv && Object.values(G.inv).some(s => s && !s.done) && typeof invWin === 'function') out.push([tx('aInv'), invWin]); } catch (e) { /* 침공 정보 없음 */ }
    return out.slice(0, ADVICE_MAX);
  }
  function adviceWin() {
    if (!G || !G.p) return;
    const A = advice();
    openWin('🏮 ' + tx('adv'), '<div>' + (A.length ? A.map((a, i) => '<p>• ' + a[0] + (a[1] ? ' <button class="mini-btn" data-a="' + i + '">' + tx('go') + '</button>' : '') + '</p>').join('') : '<p>' + tx('aOk') + '</p>') + '</div>', w => {
      w.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => { const fn = A[+b.dataset.a][1]; closeWin(); try { fn(); } catch (e) { console.error('[guide1207]', e); } }));
    });
  }

  /* ---- 코덱스 ---- */
  function codexData() {
    const out = [];
    try { if (typeof TECHS !== 'undefined') for (const t of TECHS) { let hid = false; try { const p = G && G.p; hid = !!(p && !p.techs.includes(t.id) && typeof techAvailable === 'function' && !techAvailable(p, t)); } catch (e) { hid = false; } out.push(['tech', hid ? '???' : (t.n || ''), hid ? '' : (t.d || ''), t.t, hid]); } } catch (e) { /* 없음 */ }
    try { if (typeof BUILD !== 'undefined') for (const k of Object.keys(BUILD)) out.push(['bld', BUILD[k].n || k, BUILD[k].d || '']); } catch (e) { /* 없음 */ }
    try { if (typeof UNIT !== 'undefined') for (const k of Object.keys(UNIT)) out.push(['unit', UNIT[k].n || k, UNIT[k].d || '']); } catch (e) { /* 없음 */ }
    try { if (typeof PROFS !== 'undefined') for (const t of PROFS) out.push(['prof', t.n || '', t.d || '']); } catch (e) { /* 없음 */ }
    return out;
  }
  let cxType = '', cxEra = '';
  function codexWin() {
    const D = codexData();
    const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
    const types = ['tech', 'bld', 'unit', 'prof'];
    openWin('📖 ' + tx('codex'), '<p><input id="cx-q" placeholder="' + tx('ph') + '" style="width:100%"></p><p><button class="mini-btn" data-t="">' + tx('all') + '</button> ' + types.map(t => '<button class="mini-btn" data-t="' + t + '">' + tx(t) + '</button>').join(' ') + '</p><p>' + tx('era') + ' <select id="cx-era"><option value="">' + tx('all') + '</option>' + [1, 2, 3, 4, 5, 6, 7, 8].map(e => '<option value="' + e + '"' + (String(cxEra) === String(e) ? ' selected' : '') + '>' + e + '</option>').join('') + '</select></p><div id="cx-r"></div>', w => {
      const q = w.querySelector('#cx-q'), r = w.querySelector('#cx-r');
      const draw = () => {
        const k = q.value.trim().toLowerCase();
        let base = cxType ? D.filter(x => x[0] === cxType) : D;
        if (cxEra !== '') base = base.filter(x => x[3] == null || String(x[3]) === String(cxEra));
        const hit = (k ? base.filter(x => (x[1] + ' ' + x[2]).toLowerCase().includes(k)) : base).slice(0, CODEX_MAX);
        r.innerHTML = hit.length ? hit.map(x => '<div class="note"' + (x[4] ? ' style="opacity:.45;filter:grayscale(1)"' : '') + '><i class="tag">' + tx(x[0]) + '</i> <b>' + esc(x[1]) + '</b><br><small>' + esc(x[2]).slice(0, 120) + '</small></div>').join('') : '<p>' + tx('none') + '</p>';
      };
      w.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => { cxType = b.dataset.t; q.value = ''; draw(); }));
      const es = w.querySelector('#cx-era'); if (es) es.addEventListener('change', () => { cxEra = es.value; draw(); });
      q.addEventListener('input', draw); draw(); q.focus();
    });
  }

  /* ---- 단추 ---- */
  function mount() {
    try {
      const ob = G && G.p ? initOb() : null;
      let box = document.getElementById('gd1207');
      if (!box) {
        box = document.createElement('div'); box.id = 'gd1207';
        box.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:30;display:flex;gap:4px;';
        document.body.appendChild(box);
      }
      const g = document.getElementById('game');
      box.style.display = (g && !g.hidden && ob) ? 'flex' : 'none';
      const mk = (txt, fn, title) => { const b = document.createElement('button'); b.className = 'mini-btn'; b.textContent = txt; b.title = title; b.addEventListener('click', fn); return b; };
      box.innerHTML = '';
      if (ob && !ob.skipped) box.appendChild(mk(ob.collapsed ? '📜' : '📜 ' + tx('guide'), guideWin, tx('guide')));
      box.appendChild(mk('🏮', adviceWin, tx('adv')));
      box.appendChild(mk('📖', codexWin, tx('codex')));
    } catch (e) { console.error('[guide1207]', e); }
  }

  /* ---- 걸기 ---- */
  if (typeof monthly === 'function') { const _m = monthly; monthly = function () { const r = _m.apply(this, arguments); check(true); return r; }; }
  if (typeof refresh === 'function') { const _r = refresh; let shown = false; refresh = function () { const r = _r.apply(this, arguments); check(false); if (!shown && G && G.p) { shown = true; mount(); } return r; }; }
  window.Guide1207 = { check, guideWin, adviceWin, codexWin, mount };
})();
