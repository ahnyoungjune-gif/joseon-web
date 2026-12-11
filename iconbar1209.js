/* 1209 설계8c — 아래 아이콘 줄(7칸) + 왼쪽 위 작은 상태판 + 게임 메뉴 창.
   · 오른쪽 큰 메뉴(#cmd)는 숨기고(지우지 않음), 살아 있는 단추를 대신 눌러 준다 → 기능·조건 그대로, 옛 단추와 새 단추를 둘 다 보이지 않음.
   · 상태판: 날짜(연·월) · 재물 · 백성 만족도 · 인구 + 메뉴 단추 하나. 위 막대의 날짜·계절·재물은 상태판으로 옮김(숨기기만, 값은 계속 갱신).
   · 게임에 멈춤·빠르기가 없어 단추는 「메뉴」 하나. 괄호 설명 없음, 행동 시간 표시 없음. 설계: 감시_인계\아이콘줄_상태판_1209.md */
(function () {
  'use strict';
  const K = ['town', 'map', 'info', 'nation', 'manage', 'corps', 'me', 'menu', 'gmTitle', 'cont', 'save', 'load', 'set', 'newg', 'help', 'title', 'titleAsk', 'tDate', 'tGold', 'tMood', 'tPop', 'moodLbl'];
  const RAW = {
    ko: ['마을', '지도', '정보', '나라', '경영', '부대', '나 자신', '메뉴', '게임 메뉴', '계속하기', '저장', '불러오기', '설정', '새로 시작', '도움말', '처음 화면으로', '저장하지 않은 진행은 사라진다. 처음 화면으로 갈까?', '지금 날짜다. 누르면 지난 한 달의 결산을 본다.', '가진 돈이다. 누르면 소지품을 본다.', '이 고을 백성들의 만족도다. 누르면 도시 정보를 본다.', '이 고을의 인구다. 누르면 인구 창을 연다.', '만족도'],
    en: ['Town', 'Maps', 'Info', 'Realm', 'Manage', 'Troops', 'Myself', 'Menu', 'Game Menu', 'Continue', 'Save', 'Load', 'Settings', 'New Game', 'Help', 'Title Screen', 'Unsaved progress will be lost. Go to the title screen?', 'Today’s date. Tap to see last month’s report.', 'Your money. Tap to see your belongings.', 'How content the townsfolk are. Tap to see town info.', 'Population of this town. Tap to open the population window.', 'Content'],
    ja: ['町', '地図', '情報', '国', '経営', '部隊', '自分', 'メニュー', 'ゲームメニュー', '続ける', '保存', '読み込み', '設定', '新しく始める', 'ヘルプ', 'タイトル画面へ', '保存していない進行は消えます。タイトル画面へ戻りますか？', '今日の日付。押すと先月の決算を見る。', '所持金。押すと持ち物を見る。', 'この町の民の満足度。押すと町の情報を見る。', 'この町の人口。押すと人口の窓を開く。', '満足度'],
    'zh-CN': ['城镇', '地图', '信息', '国家', '经营', '部队', '自身', '菜单', '游戏菜单', '继续', '保存', '读取', '设置', '重新开始', '帮助', '返回标题', '未保存的进度将会丢失。返回标题画面吗？', '今天的日期。点按查看上月结算。', '你的钱。点按查看随身物品。', '本城百姓的满意度。点按查看城市信息。', '本城人口。点按打开人口窗口。', '满意度'],
    'zh-TW': ['城鎮', '地圖', '資訊', '國家', '經營', '部隊', '自身', '選單', '遊戲選單', '繼續', '儲存', '讀取', '設定', '重新開始', '說明', '回到標題', '未儲存的進度將會消失。回到標題畫面嗎？', '今天的日期。點按查看上月結算。', '你的錢。點按查看隨身物品。', '本城百姓的滿意度。點按查看城市資訊。', '本城人口。點按開啟人口視窗。', '滿意度'],
    es: ['Pueblo', 'Mapas', 'Info', 'Reino', 'Gestión', 'Tropas', 'Yo', 'Menú', 'Menú del juego', 'Continuar', 'Guardar', 'Cargar', 'Ajustes', 'Nueva partida', 'Ayuda', 'Pantalla de inicio', 'Se perderá lo no guardado. ¿Volver a la pantalla de inicio?', 'La fecha de hoy. Toca para ver el balance del mes pasado.', 'Tu dinero. Toca para ver tus pertenencias.', 'Lo contenta que está la gente. Toca para ver la info del pueblo.', 'Población del pueblo. Toca para abrir la ventana de población.', 'Contento'],
    pt: ['Vila', 'Mapas', 'Info', 'Reino', 'Gestão', 'Tropas', 'Eu', 'Menu', 'Menu do jogo', 'Continuar', 'Salvar', 'Carregar', 'Configurações', 'Novo jogo', 'Ajuda', 'Tela inicial', 'O progresso não salvo será perdido. Voltar à tela inicial?', 'A data de hoje. Toque para ver o balanço do mês passado.', 'Seu dinheiro. Toque para ver seus pertences.', 'O quanto o povo está satisfeito. Toque para ver as informações da vila.', 'População da vila. Toque para abrir a janela de população.', 'Satisfação'],
    de: ['Dorf', 'Karten', 'Info', 'Reich', 'Verwaltung', 'Truppen', 'Ich', 'Menü', 'Spielmenü', 'Weiter', 'Speichern', 'Laden', 'Einstellungen', 'Neues Spiel', 'Hilfe', 'Titelbildschirm', 'Nicht gespeicherter Fortschritt geht verloren. Zum Titelbildschirm?', 'Das heutige Datum. Tippen für die Bilanz des letzten Monats.', 'Dein Geld. Tippen für deine Habe.', 'Wie zufrieden die Leute sind. Tippen für Stadtinfos.', 'Einwohner dieser Stadt. Tippen für das Bevölkerungsfenster.', 'Zufriedenheit'],
    fr: ['Village', 'Cartes', 'Infos', 'Royaume', 'Gestion', 'Troupes', 'Moi', 'Menu', 'Menu du jeu', 'Continuer', 'Sauvegarder', 'Charger', 'Réglages', 'Nouvelle partie', 'Aide', 'Écran titre', 'La progression non sauvegardée sera perdue. Retourner à l’écran titre ?', 'La date du jour. Touchez pour voir le bilan du mois dernier.', 'Votre argent. Touchez pour voir vos affaires.', 'Le contentement des habitants. Touchez pour voir les infos de la ville.', 'Population de la ville. Touchez pour ouvrir la fenêtre de population.', 'Contentement'],
    ru: ['Селение', 'Карты', 'Сведения', 'Страна', 'Хозяйство', 'Войска', 'Я', 'Меню', 'Меню игры', 'Продолжить', 'Сохранить', 'Загрузить', 'Настройки', 'Новая игра', 'Справка', 'На главный экран', 'Несохранённый прогресс будет потерян. Вернуться на главный экран?', 'Сегодняшняя дата. Нажмите, чтобы увидеть итоги прошлого месяца.', 'Ваши деньги. Нажмите, чтобы увидеть вещи.', 'Довольство жителей. Нажмите, чтобы увидеть сведения о городе.', 'Население города. Нажмите, чтобы открыть окно населения.', 'Довольство'],
    vi: ['Làng', 'Bản đồ', 'Thông tin', 'Quốc gia', 'Quản lý', 'Quân', 'Bản thân', 'Menu', 'Menu trò chơi', 'Tiếp tục', 'Lưu', 'Tải', 'Cài đặt', 'Chơi mới', 'Trợ giúp', 'Màn hình chính', 'Tiến trình chưa lưu sẽ mất. Về màn hình chính?', 'Ngày hôm nay. Chạm để xem tổng kết tháng trước.', 'Tiền của bạn. Chạm để xem đồ mang theo.', 'Mức hài lòng của dân. Chạm để xem thông tin thành.', 'Dân số của thành. Chạm để mở cửa sổ dân số.', 'Hài lòng'],
    id: ['Desa', 'Peta', 'Info', 'Negeri', 'Kelola', 'Pasukan', 'Diri', 'Menu', 'Menu Permainan', 'Lanjutkan', 'Simpan', 'Muat', 'Pengaturan', 'Mulai Baru', 'Bantuan', 'Layar Awal', 'Kemajuan yang belum disimpan akan hilang. Kembali ke layar awal?', 'Tanggal hari ini. Ketuk untuk melihat laporan bulan lalu.', 'Uangmu. Ketuk untuk melihat barang bawaan.', 'Tingkat kepuasan warga. Ketuk untuk melihat info kota.', 'Jumlah penduduk kota. Ketuk untuk membuka jendela penduduk.', 'Kepuasan'],
    tr: ['Köy', 'Haritalar', 'Bilgi', 'Ülke', 'Yönetim', 'Birlik', 'Ben', 'Menü', 'Oyun Menüsü', 'Devam', 'Kaydet', 'Yükle', 'Ayarlar', 'Yeni Oyun', 'Yardım', 'Başlangıç Ekranı', 'Kaydedilmemiş ilerleme kaybolur. Başlangıç ekranına dönülsün mü?', 'Bugünün tarihi. Geçen ayın raporu için dokun.', 'Paran. Eşyaların için dokun.', 'Halkın memnuniyeti. Şehir bilgisi için dokun.', 'Bu şehrin nüfusu. Nüfus penceresi için dokun.', 'Memnuniyet'],
    pl: ['Wieś', 'Mapy', 'Informacje', 'Państwo', 'Zarządzanie', 'Oddziały', 'Ja', 'Menu', 'Menu gry', 'Kontynuuj', 'Zapisz', 'Wczytaj', 'Ustawienia', 'Nowa gra', 'Pomoc', 'Ekran tytułowy', 'Niezapisany postęp zostanie utracony. Wrócić do ekranu tytułowego?', 'Dzisiejsza data. Dotknij, by zobaczyć rozliczenie miesiąca.', 'Twoje pieniądze. Dotknij, by zobaczyć rzeczy.', 'Zadowolenie mieszkańców. Dotknij, by zobaczyć informacje o mieście.', 'Ludność miasta. Dotknij, by otworzyć okno ludności.', 'Zadowolenie'],
    it: ['Villaggio', 'Mappe', 'Info', 'Regno', 'Gestione', 'Truppe', 'Io', 'Menu', 'Menu di gioco', 'Continua', 'Salva', 'Carica', 'Impostazioni', 'Nuova partita', 'Aiuto', 'Schermata iniziale', 'I progressi non salvati andranno persi. Tornare alla schermata iniziale?', 'La data di oggi. Tocca per vedere il resoconto del mese scorso.', 'Il tuo denaro. Tocca per vedere i tuoi averi.', 'Quanto è contenta la gente. Tocca per vedere le info della città.', 'Popolazione della città. Tocca per aprire la finestra della popolazione.', 'Soddisfazione'],
    uk: ['Селище', 'Карти', 'Відомості', 'Країна', 'Господарство', 'Війська', 'Я', 'Меню', 'Меню гри', 'Продовжити', 'Зберегти', 'Завантажити', 'Налаштування', 'Нова гра', 'Довідка', 'На головний екран', 'Незбережений прогрес буде втрачено. Повернутися на головний екран?', 'Сьогоднішня дата. Торкніться, щоб побачити підсумок минулого місяця.', 'Ваші гроші. Торкніться, щоб побачити речі.', 'Задоволеність мешканців. Торкніться, щоб побачити відомості про місто.', 'Населення міста. Торкніться, щоб відкрити вікно населення.', 'Задоволеність'],
    th: ['หมู่บ้าน', 'แผนที่', 'ข้อมูล', 'ประเทศ', 'บริหาร', 'กองทัพ', 'ตัวเอง', 'เมนู', 'เมนูเกม', 'เล่นต่อ', 'บันทึก', 'โหลด', 'ตั้งค่า', 'เริ่มใหม่', 'ช่วยเหลือ', 'หน้าจอเริ่มต้น', 'ความคืบหน้าที่ไม่ได้บันทึกจะหายไป กลับไปหน้าจอเริ่มต้นหรือไม่', 'วันที่วันนี้ แตะเพื่อดูสรุปเดือนที่แล้ว', 'เงินของคุณ แตะเพื่อดูสิ่งของ', 'ความพอใจของชาวเมือง แตะเพื่อดูข้อมูลเมือง', 'ประชากรของเมือง แตะเพื่อเปิดหน้าต่างประชากร', 'ความพอใจ'],
    ar: ['القرية', 'الخرائط', 'معلومات', 'المملكة', 'الإدارة', 'الجنود', 'أنا', 'القائمة', 'قائمة اللعبة', 'متابعة', 'حفظ', 'تحميل', 'الإعدادات', 'بداية جديدة', 'مساعدة', 'الشاشة الأولى', 'سيضيع التقدم غير المحفوظ. العودة إلى الشاشة الأولى؟', 'تاريخ اليوم. المس لرؤية حصيلة الشهر الماضي.', 'مالك. المس لرؤية أغراضك.', 'رضا الأهالي. المس لرؤية معلومات المدينة.', 'سكان المدينة. المس لفتح نافذة السكان.', 'الرضا']
  };
  const lang = () => { try { return window.LANG || 'ko'; } catch (e) { return 'ko'; } };
  const tx = () => { const a = RAW[lang()] || RAW.en; const o = {}; K.forEach((k, i) => { o[k] = a[i] != null ? a[i] : RAW.en[i]; }); return o; };
  const $ = (s, r) => (r || document).querySelector(s);
  const nf = n => { try { return typeof fmt === 'function' ? fmt(n) : String(Math.round(n)); } catch (e) { return String(Math.round(n)); } };

  /* ---------- 그림 (단색 선, 나무·금 색) ---------- */
  const SV = (p, w) => `<svg viewBox="0 0 24 24" width="${w || 28}" height="${w || 28}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const IC = {
    town: SV('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'),
    map: SV('<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>'),
    info: SV('<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3z"/><path d="M8 8h7M8 12h7M8 16h4"/>'),
    nation: SV('<path d="M4 20V9l8-5 8 5v11"/><path d="M2 20h20"/><path d="M9 20v-6h6v6"/><path d="M12 4V2"/>'),
    manage: SV('<circle cx="12" cy="12" r="8"/><path d="M9 9h6M9 15h6M12 6v12"/>'),
    corps: SV('<path d="M6 21V3"/><path d="M6 4h12l-3 4 3 4H6"/>'),
    me: SV('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>'),
    gear: SV('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>', 24),
    date: SV('<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>', 20),
    gold: SV('<circle cx="12" cy="12" r="8"/><rect x="9.5" y="9.5" width="5" height="5"/>', 20),
    mood: SV('<circle cx="12" cy="12" r="8"/><path d="M8.5 14c1 1.6 2.2 2.2 3.5 2.2s2.5-.6 3.5-2.2"/><path d="M9 10h.01M15 10h.01"/>', 20),
    pop: SV('<circle cx="9" cy="8" r="3"/><path d="M3 20c.7-4 3-6 6-6s5.3 2 6 6"/><circle cx="17" cy="9" r="2.4"/><path d="M16.5 14.2c2.5 0 4 1.6 4.5 5"/>', 20)
  };

  /* ---------- 살아 있는 단추 찾기 (옛 #cmd 는 숨기고 대신 누름) ---------- */
  function live(e) { for (let p = e; p && p.id !== 'cmd'; p = p.parentElement) { if (p.hidden || (p.style && p.style.display === 'none') || (p.classList && p.classList.contains('ih-hide'))) return false; } return true; }
  const GRP = { info: 'info', nation: 'nation', manage: 'manage', city: 'manage', develop: 'manage', issues: 'manage', personal: 'me', work: 'me', health: 'me' };
  function label(e) { const t = (e.textContent || '').replace(/\s+/g, ' ').trim(); return t || (e.title || '').trim(); }
  function collect(cat) {
    const nav = $('#cmd'); if (!nav) return [];
    const out = []; const seen = new Set();
    const addBtn = (b, head) => { if (seen.has(b) || !live(b)) return; const t = label(b); if (!t) return; seen.add(b); out.push({ el: b, t, head, dim: b.classList.contains('ui-empty') || b.disabled }); };
    const walk = (node, head) => { for (const ch of node.children) { if (ch.tagName === 'BUTTON') addBtn(ch, head); else if (ch.tagName === 'DETAILS') { if (!live(ch)) continue; const sm = ch.querySelector(':scope > summary'); walk(ch, sm ? label(sm) : head); } else if (ch.tagName === 'SUMMARY' || ch.tagName === 'HR') continue; else walk(ch, head); } };
    for (const ch of nav.children) {
      if (ch.tagName === 'DETAILS') { const g = ch.dataset.group || ''; const c = GRP[g] || 'me'; if (c !== cat || !live(ch)) continue; walk(ch, ''); }
      else if (ch.tagName === 'BUTTON') { if (ch.dataset.mode || ch.id === 'btn-corps-top' || ch.id === 'btn-save') continue; if (cat === 'me') addBtn(ch, ''); }
      else if (ch.tagName !== 'HR' && ch.tagName !== 'SUMMARY' && cat === 'me') walk(ch, '');
    }
    return out;
  }
  const modeBtn = m => $('#cmd [data-mode="' + m + '"]');

  /* ---------- 아래 줄 ---------- */
  const CATS = [['town', 'direct'], ['map', 'pop'], ['info', 'pop'], ['nation', 'pop'], ['manage', 'pop'], ['corps', 'direct'], ['me', 'pop']];
  let bar = null, pop = null, openCat = null;
  function closePop() { if (pop) pop.hidden = true; openCat = null; labels(); }
  function mapItems() { const r = []; for (const m of ['map', 'world']) { const b = modeBtn(m); if (b && !b.hidden) r.push({ el: b, t: label(b), head: '' }); } return r; }
  function showPop(cat, btn) {
    const items = cat === 'map' ? mapItems() : collect(cat);
    pop.innerHTML = ''; let lastHead = null;
    for (const it of items) {
      if (it.head && it.head !== lastHead) { const h = document.createElement('div'); h.className = 'ib-head'; h.textContent = it.head; pop.appendChild(h); }
      lastHead = it.head;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'ib-item' + (it.dim ? ' ib-dim' : ''); b.textContent = it.t;
      b.addEventListener('click', () => { closePop(); try { it.el.click(); } catch (e) { console.error(e); } });
      pop.appendChild(b);
    }
    pop.hidden = false; openCat = cat; labels();
    const r = btn.getBoundingClientRect(), br = bar.getBoundingClientRect(); const w = Math.min(300, window.innerWidth - 16);
    pop.style.width = w + 'px'; pop.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
    pop.style.bottom = (window.innerHeight - br.top + 6) + 'px'; pop.style.maxHeight = Math.max(160, br.top - 16) + 'px';
  }
  function buildBar() {
    if (bar && document.contains(bar)) return;
    const main = $('#main'), cmd = $('#cmd'); if (!main || !cmd) return;
    bar = document.createElement('nav'); bar.id = 'ib1209'; bar.setAttribute('aria-label', 'menu');
    for (const [k, mode] of CATS) {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.cat = k; b.innerHTML = IC[k] + '<span></span>';
      b.addEventListener('click', ev => {
        ev.stopPropagation();
        if (mode === 'direct') { closePop(); const o = k === 'town' ? modeBtn('town') : $('#btn-corps-top'); if (o) try { o.click(); } catch (e) { console.error(e); } return; }
        if (openCat === k) { closePop(); return; } closePop(); showPop(k, b);
      });
      bar.appendChild(b);
    }
    main.appendChild(bar);
    pop = document.createElement('div'); pop.id = 'ib1209-pop'; pop.hidden = true; document.body.appendChild(pop);
    document.addEventListener('click', e => { if (pop && !pop.hidden && !pop.contains(e.target) && !bar.contains(e.target)) closePop(); });
  }
  function labels() {
    if (!bar) return; const T = tx();
    bar.querySelectorAll('button').forEach(b => { const s = b.querySelector('span'); const t = T[b.dataset.cat]; if (s && s.textContent !== t) s.textContent = t; b.title = t; });
    const t = modeBtn('town'), m = modeBtn('map'), w = modeBtn('world');
    const on = (el) => !!(el && el.classList.contains('on'));
    try { const wn = $('#win'); document.body.classList.toggle('ib-win', !!(wn && !wn.hidden)); } catch (e) { }   // 창이 열리면 상태판을 창 아래로(세로 폰에서 창 제목이 가려지던 버그)
    try { document.body.classList.toggle('ib-town', typeof UI !== 'undefined' && UI.mode === 'town'); } catch (e) { }
    const act = openCat || (on(m) || on(w) ? 'map' : on(t) ? 'town' : '');   // 지금 열린 칸 하나만 강조
    bar.querySelectorAll('button').forEach(b => b.classList.toggle('ib-on', b.dataset.cat === act));
  }

  /* ---------- 상태판 ---------- */
  let panel = null, tip = null, tipT = 0;
  function cityNow() { try { return G.cities[G.p.city] || G.cities.find && G.cities.find(c => c.id === G.p.city); } catch (e) { return null; } }
  function moodOf(c) { try { if (window.__CP1130 && typeof window.__CP1130.calc === 'function') { const s = window.__CP1130.calc(c); if (s && s.approval != null) return { m: s.approval, pop: s.pop }; } } catch (e) { } return null; }
  function showTip(text, anchor) {
    if (!tip) { tip = document.createElement('div'); tip.id = 'sp1209-tip'; panel.appendChild(tip); }
    tip.textContent = text; tip.hidden = false; clearTimeout(tipT); tipT = setTimeout(() => { tip.hidden = true; }, 3600);
  }
  const ACT = {
    date() { try { if (typeof reportWin === 'function') reportWin(); else { const b = $('#cmd [data-k="report"]'); if (b) b.click(); } } catch (e) { console.error(e); } },
    gold() { const b = $('#btn-inv'); if (b) b.click(); },
    mood() { try { if (typeof cityWin === 'function') cityWin(cityNow()); } catch (e) { console.error(e); } },
    pop() { try { if (window.InfoHub1209 && InfoHub1209.popWin) InfoHub1209.popWin(); } catch (e) { console.error(e); } }
  };
  function buildPanel() {
    if (panel && document.contains(panel)) return;
    const center = $('#center'); if (!center) return;
    panel = document.createElement('div'); panel.id = 'sp1209';
    const cell = (k) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.k = k; b.className = 'sp-cell'; b.innerHTML = IC[k] + '<b></b>'; b.addEventListener('click', () => { ACT[k](); showTip(tx()['t' + k[0].toUpperCase() + k.slice(1)]); }); return b; };
    ['date', 'gold', 'mood', 'pop'].forEach(k => panel.appendChild(cell(k)));
    const mb = document.createElement('button'); mb.type = 'button'; mb.className = 'sp-menu'; mb.innerHTML = IC.gear; mb.addEventListener('click', () => gameMenu()); panel.appendChild(mb);
    center.appendChild(panel);
  }
  function setVals() {
    if (!panel || typeof G === 'undefined' || !G || !G.p) return; const T = tx();
    const v = (k, s) => { const b = panel.querySelector('[data-k="' + k + '"] b'); if (b && b.textContent !== s) b.textContent = s; };
    const c = cityNow(); const md = c ? moodOf(c) : null;
    v('date', G.y + '.' + String(G.m).padStart(2, '0'));
    const tm = $('#tb-money'); v('gold', tm ? tm.textContent.trim() : nf(G.p.money));
    v('mood', md ? md.m + '%' : '-'); v('pop', md ? nf(md.pop) : (c && c.pop ? nf(c.pop) : '-'));
    const ml = panel.querySelector('[data-k="mood"]'); if (ml) ml.title = T.moodLbl;
    const mm = panel.querySelector('.sp-menu'); if (mm) { mm.title = T.menu; mm.setAttribute('aria-label', T.menu); }
    for (const k of ['date', 'gold', 'mood', 'pop']) { const b = panel.querySelector('[data-k="' + k + '"]'); if (b) b.title = T['t' + k[0].toUpperCase() + k.slice(1)]; }
  }

  /* ---------- 게임 메뉴 창 (새 화면이 아니라 창) ---------- */
  function row(id, name) { return `<button class="act" data-gm="${id}"><span>${name}</span></button>`; }
  function gameMenu() {
    if (typeof openWin !== 'function') return; closePop(); const T = tx();
    openWin(T.gmTitle, `<div class="menu-list">${row('cont', T.cont)}${row('save', T.save)}${row('load', T.load)}${row('set', T.set)}${row('newg', T.newg)}${row('help', T.help)}${row('title', T.title)}</div>`, w => {
      w.querySelectorAll('[data-gm]').forEach(b => b.addEventListener('click', () => {
        const k = b.dataset.gm;
        try {
          if (k === 'cont') closeWin();
          else if (k === 'save') saveWin(); else if (k === 'load') loadWin(); else if (k === 'set') settingsWin(); else if (k === 'newg') newGameWin();
          else if (k === 'help') { closeWin(); const g = $('#gd1207 button'); if (g) g.click(); }
          else if (k === 'title') openWin(T.title, `<p>${T.titleAsk}</p><div class="menu-list">${row('go', T.title)}${row('back', T.cont)}</div>`, w2 => {
            w2.querySelector('[data-gm="go"]').addEventListener('click', () => { location.reload(); });
            w2.querySelector('[data-gm="back"]').addEventListener('click', () => closeWin());
          });
        } catch (e) { console.error(e); }
      }));
    });
  }
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return; if (pop && !pop.hidden) { closePop(); return; }
    const w = $('#win'); if (w && !w.hidden) return;   // 창이 떠 있으면 원래 Esc(창 닫기)에 맡김
    if (typeof G === 'undefined' || !G || !G.p) return; if (document.querySelector('#film1123:not([hidden]), #ending:not([hidden]), #battle:not([hidden])')) return;
    gameMenu();
  });

  /* ---------- 겉모습 ---------- */
  const CSS = `
    #cmd{display:none!important}
    #town-act-bar{left:50%!important;right:auto!important;transform:translateX(-50%);bottom:calc(var(--ibh,72px) + 10px)!important}
    #town-act-bar button{white-space:nowrap}
    #main{grid-template-columns:minmax(0,1fr)!important}
    #tb-date,#tb-season,#tb-money{display:none!important}
    #ib1209{order:3;display:flex;gap:3px;justify-content:center;padding:5px max(8px,env(safe-area-inset-left,0px)) calc(5px + env(safe-area-inset-bottom,0px));background:linear-gradient(#4a301c,#2b1a0f);border-top:2px solid var(--golddim,#8a6d2f);position:sticky;bottom:0;z-index:30}
    #ib1209 button{flex:1 1 0;min-width:0;max-width:150px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:62px;padding:5px 2px;color:#f6ead0;background:linear-gradient(#7b5333,#5b3a22);border:1px solid #2a1a0e;border-radius:6px;box-shadow:inset 0 1px 0 rgba(255,235,190,.22),inset 0 -2px 0 rgba(0,0,0,.28);cursor:pointer;font-family:var(--body,system-ui,sans-serif)}
    #ib1209 button span{font-size:14px;font-weight:700;letter-spacing:0;text-shadow:0 1px 0 rgba(0,0,0,.55);line-height:1.15;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    #ib1209 button:hover{color:#f6e3a4}
    #ib1209 button.ib-on{background:linear-gradient(#b5482f,#8a2f20);color:#fff3d0;border-color:#e6c76e}
    #ib1209-pop{position:fixed;z-index:60;overflow:auto;display:flex;flex-direction:column;gap:4px;padding:8px;background:#3a2418;border:2px solid #c9a24a;border-radius:8px;box-shadow:0 6px 20px rgba(0,0,0,.55)}
    #ib1209-pop[hidden]{display:none}
    #ib1209-pop .ib-head{font-size:12px;color:#e6c76e;padding:6px 4px 2px;border-bottom:1px solid rgba(201,162,74,.4)}
    #ib1209-pop .ib-item{text-align:left;font-size:15px;font-weight:600;padding:9px 10px;color:#f3e8cc;background:linear-gradient(#5a3826,#3f2819);border:1px solid #8a6d2f;border-radius:5px;cursor:pointer;min-height:42px}
    #ib1209-pop .ib-item:hover{border-color:#e6c76e;color:#f6e3a4}
    #ib1209-pop .ib-dim{opacity:.55}
    #sp1209{position:absolute;left:8px;top:8px;z-index:25;display:flex;align-items:center;gap:2px;padding:3px 4px;background:rgba(36,22,15,.88);border:1px solid #8a6d2f;border-radius:7px;color:#f3e8cc;max-width:calc(100% - 16px);flex-wrap:wrap}
    #sp1209 .sp-cell,#sp1209 .sp-menu{display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:2px 9px;color:#f3e8cc;background:transparent;border:0;border-radius:5px;cursor:pointer;font-size:16px;font-weight:700;text-shadow:0 1px 0 rgba(0,0,0,.6);font-family:var(--body,system-ui,sans-serif)}
    #sp1209 .sp-cell svg{color:#e6c76e;flex:none}
    #sp1209 .sp-cell b{font-weight:700;white-space:nowrap;font-variant-numeric:tabular-nums}
    #sp1209 .sp-cell:hover,#sp1209 .sp-menu:hover{background:rgba(201,162,74,.22)}
    #sp1209 .sp-menu{color:#e6c76e;border-left:1px solid rgba(201,162,74,.45);border-radius:0 5px 5px 0;margin-left:2px;padding:2px 8px}
    #sp1209-tip{position:absolute;left:0;top:calc(100% + 6px);width:max-content;max-width:260px;padding:7px 10px;font-size:12.5px;line-height:1.4;color:#f3e8cc;background:rgba(36,22,15,.94);border:1px solid #c9a24a;border-radius:6px;pointer-events:none}
    #sp1209-tip[hidden]{display:none}
    body.ib-win #sp1209{z-index:3!important}
    body.ib-town #viewlabel{display:none!important}   /* 마을에서는 안내 띠(고을 이름 + 건물을 눌러…) 숨김 — 글은 그대로 두어 왼쪽 위 물음표 다시 보기(townui1127)는 계속 읽음 */
    #viewlabel{top:54px!important}
    @media(min-width:821px){#main{grid-template-rows:minmax(0,1fr) auto!important}#ib1209{align-self:end}}
    @media(max-height:520px){#ib1209{padding-top:3px;padding-bottom:calc(3px + env(safe-area-inset-bottom,0px))}#ib1209 button{flex-direction:row;gap:5px;min-height:40px;padding:3px 2px}#ib1209 button svg{width:20px;height:20px}#ib1209 button span{font-size:11px}#sp1209 .sp-cell,#sp1209 .sp-menu{min-height:26px}}
    @media(max-width:820px){#ib1209 button{min-height:58px}#ib1209 button span{font-size:12px}#sp1209 .sp-cell{padding:2px 5px;font-size:15px}#viewlabel{top:50px!important}}
    @media(max-width:420px){#sp1209{gap:0}#sp1209 .sp-cell{padding:2px 4px;font-size:14px}#sp1209 .sp-cell svg{width:16px;height:16px}}`;
  function init() {
    if (!document.getElementById('ib1209-css')) { const s = document.createElement('style'); s.id = 'ib1209-css'; s.textContent = CSS; document.head.appendChild(s); }
    try { buildBar(); buildPanel(); labels(); setVals(); if (bar) document.documentElement.style.setProperty('--ibh', Math.round(bar.getBoundingClientRect().height) + 'px'); } catch (e) { console.error('iconbar1209', e); }
    if (!window.__ib1209rs && bar && document.contains(bar)) { window.__ib1209rs = 1; setTimeout(() => { try { window.dispatchEvent(new Event('resize')); } catch (e) { } }, 150); }   // 오른쪽 메뉴가 없어져 넓어진 만큼 그림판 다시 맞춤
  }
  let t0 = 0; const lazy = () => { const n = Date.now(); if (n - t0 < 250) return; t0 = n; init(); };
  new MutationObserver(lazy).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'hidden', 'style'] });
  window.addEventListener('resize', () => { if (openCat) closePop(); });
  if (document.readyState !== 'loading') init(); else document.addEventListener('DOMContentLoaded', init);
  setInterval(init, 1000);
  window.IconBar1209 = { gameMenu, closePop, collect };
})();
