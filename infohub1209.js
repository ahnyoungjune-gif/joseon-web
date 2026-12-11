/* 1209 설계8b — 정보 메뉴 정리 + 「인구」 분야. 설계: 감시_인계\정보메뉴_정리_1209.md
   ① 오른쪽 메뉴에 「정보」 묶음: 흩어진 정보 창(메뉴 안 단추·떠 있는 단추)을 한곳에서 연다. 원래 단추는 지우지 않고 숨겨
      그 단추를 대신 눌러 준다(기능·상태 그대로, 다른 모듈의 「단추 없으면 다시 만들기」와도 안 부딪힘).
   ② 떠 있는 단추(태수 위임·보급·가문·외교 → 나라정보, 길잡이·조언·사전·실록 → 정보)는 화면에서 숨김.
   ③ 큰 창이 떠 있는 동안 카드 팝업·업적 알림·비석 글은 기다림, 알림은 오른쪽 아래 작게.
   ④ 「인구」 창: 주거·교육·재산·취업, 달마다 G.popHist 에 나라 전체(조선 고을) 기록, 그래프. 재산은 wealthOf() 한 곳 — 전국민 재산(두 층)이 오면 거기만 바꿈. */
(function () {
  'use strict';
  const K = ['grp', 'pop', 'title', 'sub', 'house', 'edu', 'wealth', 'job', 'homeless', 'empty', 'eduB', 'lit', 'bank', 'poor', 'mid', 'rich', 'emp', 'unemp', 'open', 'none', 'est', 'now', 'months'];
  const RAW = {
    ko: ['정보', '인구', '인구 · 나라 전체', '조선 고을을 모두 더한 값이다. 달마다 기록이 쌓인다.', '주거', '교육', '재산', '취업', '집 없는 사람', '빈집', '교육 건물', '글 아는 비율', '파산', '빈곤', '중산', '부유', '일하는 사람', '실업자', '일손 구함', '아직 기록이 없다. 다음 달부터 쌓인다.', '집과 재산은 지금의 계층·욕구 수치로 어림한 값이다.', '이번 달', '달'],
    en: ['Info', 'Population', 'Population · Whole Realm', 'Totals for all Joseon towns. A new record is added every month.', 'Housing', 'Education', 'Wealth', 'Work', 'Homeless', 'Empty houses', 'School buildings', 'Literacy', 'Bankrupt', 'Poor', 'Middle', 'Rich', 'Employed', 'Unemployed', 'Jobs open', 'No records yet. They start next month.', 'Housing and wealth are estimated from current class and needs figures.', 'This month', 'months'],
    ja: ['情報', '人口', '人口・国全体', '朝鮮の全ての町の合計。毎月記録が積み重なる。', '住まい', '教育', '財産', '就業', '家のない人', '空き家', '教育の建物', '読み書きできる割合', '破産', '貧困', '中流', '富裕', '働く人', '失業者', '人手募集', 'まだ記録がない。来月から積み重なる。', '住まいと財産は今の階層・欲求の数値からの見積もり。', '今月', 'か月'],
    'zh-CN': ['信息', '人口', '人口·全国', '朝鲜所有城镇的合计，每月记录一次。', '住房', '教育', '财产', '就业', '无家可归者', '空房', '教育建筑', '识字率', '破产', '贫困', '中产', '富裕', '就业者', '失业者', '招工', '尚无记录，下个月开始累积。', '住房与财产按当前阶层与需求数值估算。', '本月', '个月'],
    'zh-TW': ['資訊', '人口', '人口·全國', '朝鮮所有城鎮的合計，每月記錄一次。', '住房', '教育', '財產', '就業', '無家可歸者', '空屋', '教育建築', '識字率', '破產', '貧困', '中產', '富裕', '就業者', '失業者', '招工', '尚無紀錄，下個月開始累積。', '住房與財產按當前階層與需求數值估算。', '本月', '個月'],
    es: ['Información', 'Población', 'Población · Todo el reino', 'Suma de todos los pueblos de Joseon. Cada mes se añade un registro.', 'Vivienda', 'Educación', 'Riqueza', 'Trabajo', 'Sin hogar', 'Casas vacías', 'Edificios de enseñanza', 'Alfabetización', 'En quiebra', 'Pobres', 'Clase media', 'Ricos', 'Con empleo', 'Desempleados', 'Puestos libres', 'Aún no hay registros. Empiezan el mes que viene.', 'Vivienda y riqueza son estimaciones a partir de las cifras de clases y necesidades.', 'Este mes', 'meses'],
    pt: ['Informações', 'População', 'População · Todo o reino', 'Soma de todas as vilas de Joseon. Um registro é adicionado a cada mês.', 'Moradia', 'Educação', 'Riqueza', 'Trabalho', 'Sem-teto', 'Casas vazias', 'Prédios de ensino', 'Alfabetização', 'Falidos', 'Pobres', 'Classe média', 'Ricos', 'Empregados', 'Desempregados', 'Vagas abertas', 'Ainda sem registros. Começam no próximo mês.', 'Moradia e riqueza são estimadas pelos números atuais de classes e necessidades.', 'Este mês', 'meses'],
    de: ['Info', 'Bevölkerung', 'Bevölkerung · ganzes Reich', 'Summe aller Städte Joseons. Jeden Monat kommt ein Eintrag hinzu.', 'Wohnen', 'Bildung', 'Wohlstand', 'Arbeit', 'Obdachlose', 'Leere Häuser', 'Schulgebäude', 'Lesefähigkeit', 'Bankrott', 'Arm', 'Mittelschicht', 'Reich', 'Beschäftigte', 'Arbeitslose', 'Offene Stellen', 'Noch keine Einträge. Sie beginnen nächsten Monat.', 'Wohnen und Wohlstand sind aus den aktuellen Schicht- und Bedürfniswerten geschätzt.', 'Dieser Monat', 'Monate'],
    fr: ['Infos', 'Population', 'Population · tout le royaume', 'Total de toutes les villes de Joseon. Un relevé est ajouté chaque mois.', 'Logement', 'Éducation', 'Richesse', 'Travail', 'Sans-abri', 'Maisons vides', 'Bâtiments d’enseignement', 'Alphabétisation', 'Ruinés', 'Pauvres', 'Classe moyenne', 'Riches', 'Actifs occupés', 'Chômeurs', 'Postes ouverts', 'Pas encore de relevés. Ils commencent le mois prochain.', 'Logement et richesse sont estimés à partir des chiffres actuels de classes et de besoins.', 'Ce mois-ci', 'mois'],
    ru: ['Сведения', 'Население', 'Население · вся страна', 'Сумма по всем городам Чосона. Каждый месяц добавляется запись.', 'Жильё', 'Образование', 'Достаток', 'Работа', 'Бездомные', 'Пустые дома', 'Учебные здания', 'Грамотность', 'Разорённые', 'Бедные', 'Средний слой', 'Богатые', 'Занятые', 'Безработные', 'Нужны работники', 'Записей пока нет. Они начнутся в следующем месяце.', 'Жильё и достаток оценены по текущим данным о сословиях и нуждах.', 'Этот месяц', 'мес.'],
    vi: ['Thông tin', 'Dân số', 'Dân số · Toàn quốc', 'Tổng của mọi thị trấn Joseon. Mỗi tháng thêm một bản ghi.', 'Nhà ở', 'Giáo dục', 'Của cải', 'Việc làm', 'Người không nhà', 'Nhà trống', 'Công trình giáo dục', 'Tỷ lệ biết chữ', 'Phá sản', 'Nghèo', 'Trung lưu', 'Giàu', 'Có việc', 'Thất nghiệp', 'Cần người làm', 'Chưa có bản ghi. Sẽ bắt đầu từ tháng sau.', 'Nhà ở và của cải được ước tính từ số liệu tầng lớp và nhu cầu hiện tại.', 'Tháng này', 'tháng'],
    id: ['Info', 'Penduduk', 'Penduduk · Seluruh negeri', 'Jumlah semua kota Joseon. Setiap bulan ditambah satu catatan.', 'Hunian', 'Pendidikan', 'Kekayaan', 'Pekerjaan', 'Tunawisma', 'Rumah kosong', 'Bangunan pendidikan', 'Melek huruf', 'Bangkrut', 'Miskin', 'Menengah', 'Kaya', 'Bekerja', 'Menganggur', 'Lowongan', 'Belum ada catatan. Mulai bulan depan.', 'Hunian dan kekayaan diperkirakan dari angka golongan dan kebutuhan saat ini.', 'Bulan ini', 'bulan'],
    tr: ['Bilgi', 'Nüfus', 'Nüfus · Bütün ülke', 'Tüm Joseon kasabalarının toplamı. Her ay bir kayıt eklenir.', 'Barınma', 'Eğitim', 'Servet', 'İş', 'Evsiz', 'Boş ev', 'Eğitim binası', 'Okuryazarlık', 'İflas', 'Yoksul', 'Orta', 'Zengin', 'Çalışan', 'İşsiz', 'Açık iş', 'Henüz kayıt yok. Gelecek ay başlar.', 'Barınma ve servet, mevcut sınıf ve ihtiyaç değerlerinden tahmindir.', 'Bu ay', 'ay'],
    pl: ['Informacje', 'Ludność', 'Ludność · całe królestwo', 'Suma wszystkich miast Joseon. Co miesiąc dochodzi wpis.', 'Mieszkania', 'Edukacja', 'Majątek', 'Praca', 'Bezdomni', 'Puste domy', 'Budynki szkolne', 'Umiejętność czytania', 'Zbankrutowani', 'Biedni', 'Średni', 'Bogaci', 'Pracujący', 'Bezrobotni', 'Wolne miejsca', 'Brak wpisów. Zaczną się w przyszłym miesiącu.', 'Mieszkania i majątek są szacowane z obecnych danych o warstwach i potrzebach.', 'Ten miesiąc', 'mies.'],
    it: ['Informazioni', 'Popolazione', 'Popolazione · tutto il regno', 'Somma di tutte le città di Joseon. Ogni mese si aggiunge un dato.', 'Abitazioni', 'Istruzione', 'Ricchezza', 'Lavoro', 'Senzatetto', 'Case vuote', 'Edifici scolastici', 'Alfabetizzazione', 'In bancarotta', 'Poveri', 'Ceto medio', 'Ricchi', 'Occupati', 'Disoccupati', 'Posti liberi', 'Ancora nessun dato. Inizieranno il mese prossimo.', 'Abitazioni e ricchezza sono stimate dai valori attuali di ceti e bisogni.', 'Questo mese', 'mesi'],
    uk: ['Відомості', 'Населення', 'Населення · уся країна', 'Сума всіх міст Чосону. Щомісяця додається запис.', 'Житло', 'Освіта', 'Статки', 'Робота', 'Безхатьки', 'Порожні будинки', 'Навчальні будівлі', 'Грамотність', 'Збанкрутілі', 'Бідні', 'Середні', 'Заможні', 'Зайняті', 'Безробітні', 'Потрібні працівники', 'Записів поки немає. Вони почнуться наступного місяця.', 'Житло й статки оцінено за поточними даними про стани й потреби.', 'Цей місяць', 'міс.'],
    th: ['ข้อมูล', 'ประชากร', 'ประชากร · ทั้งแผ่นดิน', 'รวมทุกเมืองของโชซอน บันทึกเพิ่มทุกเดือน', 'ที่อยู่อาศัย', 'การศึกษา', 'ทรัพย์สิน', 'การงาน', 'คนไร้บ้าน', 'บ้านว่าง', 'อาคารการศึกษา', 'อัตราการรู้หนังสือ', 'ล้มละลาย', 'ยากจน', 'ชนชั้นกลาง', 'ร่ำรวย', 'มีงานทำ', 'ว่างงาน', 'ต้องการคนงาน', 'ยังไม่มีบันทึก จะเริ่มเดือนหน้า', 'ที่อยู่อาศัยและทรัพย์สินเป็นค่าประมาณจากตัวเลขชนชั้นและความต้องการปัจจุบัน', 'เดือนนี้', 'เดือน'],
    ar: ['معلومات', 'السكان', 'السكان · المملكة كلها', 'مجموع كل بلدات جوسون. يضاف سجل كل شهر.', 'السكن', 'التعليم', 'الثروة', 'العمل', 'بلا مأوى', 'بيوت خالية', 'مباني التعليم', 'نسبة القراءة والكتابة', 'مفلسون', 'فقراء', 'الطبقة الوسطى', 'أغنياء', 'عاملون', 'عاطلون', 'وظائف شاغرة', 'لا سجلات بعد. تبدأ الشهر القادم.', 'السكن والثروة تقدير من أرقام الطبقات والاحتياجات الحالية.', 'هذا الشهر', 'شهرًا']
  };
  const lang = () => { try { return window.LANG || 'ko'; } catch (e) { return 'ko'; } };
  function tx() { const a = RAW[lang()] || RAW.en; const o = {}; K.forEach((k, i) => { o[k] = a[i] != null ? a[i] : RAW.en[i]; }); return o; }
  const nf = n => { try { return typeof fmt === 'function' ? fmt(n) : String(Math.round(n)); } catch (e) { return String(Math.round(n)); } };
  const clampv = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- ④ 인구 값 ---------- */
  const EDU_IDS = ['academy', 'school', 'langsch', 'multicul', 'seonggyun', 'scilab', 'gwansang', 'spacecenter', 'seodang', 'hyanggyo'];
  function rawStat(c) { try { if (window.__CP1130 && typeof window.__CP1130.calc === 'function') return window.__CP1130.calc(c, true); } catch (e) { } return null; }
  function share(st, k) { try { const r = (st.rows || []).find(x => x.k === k); return r && st.pop ? r.cnt / st.pop : 0; } catch (e) { return 0; } }
  // 재산 4층: 전국민 재산(두 층)이 들어오면 window.Wealth1209.city(c) 를 쓰고, 없으면 지금 계층·욕구로 어림
  function wealthOf(c, st) {
    try { if (window.Wealth1209 && typeof window.Wealth1209.city === 'function') return window.Wealth1209.city(c); } catch (e) { }
    const pop = (st && st.pop) || c.pop || 0; const un = share(st, 'unemp'), fa = share(st, 'farmer'), me = share(st, 'merchant'), sc = share(st, 'scholar');
    const satJ = st ? (st.satJob || 50) / 100 : 0.5, satF = st ? (st.satFood || 50) / 100 : 0.5;
    const bank = pop * un * (1 - satJ) * 0.35;
    const poor = pop * (un * (0.65 + 0.35 * satJ) + fa * (1 - satF) * 0.8);
    const rich = pop * (sc * 0.35 + me * clampv((c.biz || 30) / 100, 0, 1) * 0.4);
    return { bank, poor, rich, mid: Math.max(0, pop - bank - poor - rich) };
  }
  function litBase(y) { return y < 1500 ? 4 : y < 1650 ? 6 : y < 1750 ? 9 : y < 1850 ? 13 : y < 1900 ? 18 : 25; }
  function snap() {
    if (typeof G === 'undefined' || !G || !G.cities) return null;
    let pop = 0, homeless = 0, empty = 0, eduB = 0, litW = 0, emp = 0, unemp = 0, open = 0; const w = { bank: 0, poor: 0, mid: 0, rich: 0 };
    for (const c of Object.values(G.cities)) {
      if (c.nation !== 'joseon') continue; const st = rawStat(c); const p = (st && st.pop) || c.pop || 0; pop += p;
      const hs = st ? clampv((st.satHouse || 50) / 100, 0, 1) : 0.6; homeless += p * (1 - hs) * 0.06; empty += (p / 5) * Math.max(0, hs - 0.85) * 0.5;
      const nb = (c.bld || []).filter(b => EDU_IDS.includes(b)).length; eduB += nb; litW += p * clampv(litBase(G.y) + (c.edu || 0) * 0.12 + nb * 1.5, 1, 95);
      if (st) { const wf = st.workForce || p * 0.65, jb = st.jobs || 0, e = Math.min(wf, jb); emp += e; unemp += Math.max(0, wf - e); open += Math.max(0, jb - e); }
      const wo = wealthOf(c, st); for (const k in w) w[k] += wo[k] || 0;
    }
    return { y: G.y, m: G.m, pop: Math.round(pop), h: [Math.round(homeless), Math.round(empty)], e: [eduB, pop ? Math.round(litW / pop * 10) / 10 : 0], w: [w.bank, w.poor, w.mid, w.rich].map(Math.round), j: [Math.round(emp), Math.round(unemp), Math.round(open)] };
  }
  function hist() { if (!G.popHist || !Array.isArray(G.popHist)) G.popHist = []; return G.popHist; }
  function record() { try { const s = snap(); if (!s) return; const H = hist(); const last = H[H.length - 1]; if (last && last.y === s.y && last.m === s.m) H[H.length - 1] = s; else H.push(s); while (H.length > 120) H.shift(); } catch (e) { console.error('infohub1209', e); } }

  /* ---------- 그래프 (SVG, 디오라마 나무 색) ---------- */
  const COL = ['#8a5a2b', '#c9a35a', '#5e7d4f', '#3f5f7a'];
  function chart(series, names, stacked, pct) {
    const W = 520, H = 230, L = 54, R = 10, T = 12, B = 28; const n = series[0].length; if (!n) return '';
    const tops = stacked ? series[0].map((_, i) => series.reduce((a, s) => a + s[i], 0)) : null;
    let max = stacked ? Math.max(...tops) : Math.max(...series.flat()); if (pct) max = Math.max(max, 10); if (!(max > 0)) max = 1;
    const X = i => L + (n === 1 ? (W - L - R) / 2 : i * (W - L - R) / (n - 1)), Y = v => T + (H - T - B) * (1 - v / max);
    let g = `<rect x="${L}" y="${T}" width="${W - L - R}" height="${H - T - B}" fill="#f3e9d2" stroke="#8a6438"/>`;
    for (let k = 0; k <= 4; k++) { const v = max * k / 4, y = Y(v); g += `<line x1="${L}" x2="${W - R}" y1="${y}" y2="${y}" stroke="#d6c49c" stroke-width="1"/><text x="${L - 4}" y="${y + 4}" font-size="11" text-anchor="end" fill="#5a3d1e">${pct ? Math.round(v) + '%' : cnum(v)}</text>`; }
    if (stacked) { const acc = new Array(n).fill(0); series.forEach((s, si) => { const lo = acc.slice(); s.forEach((v, i) => acc[i] += v); const up = acc.map((v, i) => `${X(i)},${Y(v)}`).join(' '), dn = lo.map((v, i) => `${X(i)},${Y(v)}`).reverse().join(' '); g += `<polygon points="${up} ${dn}" fill="${COL[si % 4]}" fill-opacity="0.85" stroke="#4a2e14" stroke-width="0.6"/>`; }); }
    else series.forEach((s, si) => { g += `<polyline points="${s.map((v, i) => `${X(i)},${Y(v)}`).join(' ')}" fill="none" stroke="${COL[si % 4]}" stroke-width="2.4"/>`; if (n === 1) g += `<circle cx="${X(0)}" cy="${Y(s[0])}" r="4" fill="${COL[si % 4]}"/>`; });
    const leg = names.map((nm, i) => `<span style="display:inline-flex;align-items:center;gap:4px;margin-right:12px"><i style="width:12px;height:12px;background:${COL[i % 4]};display:inline-block;border:1px solid #4a2e14"></i>${nm}</span>`).join('');
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:${W}px;display:block">${g}</svg><div style="font-size:13px;margin-top:4px">${leg}</div>`;
  }
  const cnum = v => v >= 1e6 ? (Math.round(v / 1e5) / 10) + 'M' : v >= 1e4 ? Math.round(v / 1e3) + 'k' : nf(v);
  let curTab = 'house';
  function panel(T, H, tab) {
    if (!H.length) return `<p>${T.none}</p>`;
    const last = H[H.length - 1]; let series, names, stacked = false, pct = false, nums;
    if (tab === 'house') { series = [H.map(x => x.h[0]), H.map(x => x.h[1])]; names = [T.homeless, T.empty]; nums = [[T.homeless, nf(last.h[0])], [T.empty, nf(last.h[1])]]; }
    else if (tab === 'edu') { series = [H.map(x => x.e[1])]; names = [T.lit]; pct = true; nums = [[T.eduB, nf(last.e[0])], [T.lit, last.e[1] + '%']]; }
    else if (tab === 'wealth') { series = [0, 1, 2, 3].map(i => H.map(x => x.w[i])); names = [T.bank, T.poor, T.mid, T.rich]; stacked = true; nums = names.map((nm, i) => [nm, nf(last.w[i])]); }
    else { series = [H.map(x => x.j[0]), H.map(x => x.j[1]), H.map(x => x.j[2])]; names = [T.emp, T.unemp, T.open]; nums = names.map((nm, i) => [nm, nf(last.j[i])]); }
    const row = nums.map(([a, b]) => `<div style="display:flex;justify-content:space-between;gap:12px;border-bottom:1px solid #d6c49c;padding:3px 0"><span>${a}</span><b>${b}</b></div>`).join('');
    return `<div style="margin-bottom:8px"><div style="font-size:13px;color:#6b4a26">${T.now} · ${last.y}.${last.m}</div>${row}</div>${chart(series, names, stacked, pct)}<p class="sub" style="font-size:12px">${H.length} ${T.months}${tab === 'house' || tab === 'wealth' ? ' · ' + T.est : ''}</p>`;
  }
  function popWin(tab) {
    if (tab) curTab = tab; const T = tx(); if (!hist().length) record(); const H = hist();
    const items = [['house', T.house], ['edu', T.edu], ['wealth', T.wealth], ['job', T.job]];
    const left = items.map(([k, n]) => `<button class="mini-btn" data-ih="${k}" style="display:block;width:100%;margin:0 0 6px;text-align:left;${k === curTab ? 'background:#8a5a2b;color:#fff3d6;' : ''}">${n}</button>`).join('');
    const html = `<p class="sub">${T.sub}</p><div style="display:flex;gap:14px;align-items:flex-start"><div style="flex:0 0 130px">${left}</div><div style="flex:1;min-width:0">${panel(T, H, curTab)}</div></div>`;
    openWin(T.title, html, w => { w.querySelectorAll('[data-ih]').forEach(b => b.addEventListener('click', () => popWin(b.dataset.ih))); });
  }

  /* ---------- ① ② 메뉴 정리 ---------- */
  // [선택자, 놓을 묶음] — 원래 단추(메뉴 안·떠 있는 것)를 숨기고 대신 누르는 단추를 둔다
  const INFO = ['.nh-btn', '.pol-btn', '.pp-btn', '.ev-btn', '#ch1207 button, #ch1207', '#gd1207 button:nth-of-type(1)', '#gd1207 button:nth-of-type(2)', '#gd1207 button:nth-of-type(3)', '.ach-btn', '.city-btn', '.m23-lm', '.sp1124', '.m23-terra'];
  const NATION = ['#dyn1207-btn', '#dip1207-btn', '#gov1207-btn', '#sup1207-btn'];
  const FLOAT_CSS = '#dyn1207-btn,#dip1207-btn,#gov1207-btn,#sup1207-btn,#gd1207,#ch1207{display:none!important}';
  function find(sel) { try { for (const s of sel.split(',')) { const e = document.querySelector(s.trim()); if (e) return e; } } catch (e) { } return null; }
  function labelOf(e) { const t = (e.textContent || '').replace(/\s+/g, ' ').trim(); const bare = t.replace(/[^\p{L}\p{N}\s·]/gu, '').trim(); return bare ? t : ((e.title || '').trim() || t); }
  function visibleNat(e) { return !(e.style && e.style.display === 'none'); }   // 떠 있던 단추는 그 모듈이 style.display 로 켜고 끈다
  function proxy(sel, body, hideOrig) {
    const e = find(sel); const key = 'ih_' + sel.replace(/[^a-z0-9]/gi, '');
    let p = body.querySelector('[data-ihp="' + key + '"]');
    if (!e || (!hideOrig && !visibleNat(e))) { if (p) p.style.display = 'none'; return; }
    if (hideOrig && e.closest('#cmd')) e.classList.add('ih-hide');
    if (!p) { p = document.createElement('button'); p.type = 'button'; p.dataset.ihp = key; p.addEventListener('click', () => { const o = find(sel); if (!o) return; try { o.click(); } catch (x) { console.error(x); } }); body.appendChild(p); }
    p.style.display = ''; let t = labelOf(e).replace(/^[^\p{L}\p{N}]+/u, '').trim() || labelOf(e);
    if (sel === '#dip1207-btn') { try { const D = window.Diplo1207 && window.Diplo1207.TX; const L = window.LANG || 'ko'; const tt = D && ((D[L] || D.en || {}).title); if (tt) t = tt; } catch (x) { } }   // 옛 「외교」 창과 이름이 겹치지 않게 「외교·조약」
    if (p.textContent !== t) p.textContent = t;
  }
  let infoBody = null;
  function ensureGroup() {
    if (typeof COMMAND_DOM === 'undefined' || !COMMAND_DOM.personal) return null;
    if (infoBody && document.contains(infoBody)) return infoBody;
    const nav = document.querySelector('#cmd'); if (!nav) return null; const T = tx();
    const d = document.createElement('details'); d.className = 'command-group'; d.dataset.group = 'info'; d.id = 'ih1209-grp';
    const s = document.createElement('summary'); s.textContent = T.grp; d.appendChild(s); const body = document.createElement('div'); body.className = 'command-children'; d.appendChild(body);
    const first = nav.querySelector('details.command-group'); nav.insertBefore(d, first || null); COMMAND_DOM.info = body; infoBody = body;
    const pb = commandButton(T.pop, () => popWin()); pb.dataset.ihp = 'pop'; body.appendChild(pb);
    return body;
  }
  function tidy() {
    try {
      const body = ensureGroup(); if (!body) return; const T = tx();
      const s = document.querySelector('#ih1209-grp > summary'); if (s && s.textContent !== T.grp) s.textContent = T.grp;
      const pb = body.querySelector('[data-ihp="pop"]'); if (pb && pb.textContent !== T.pop) pb.textContent = T.pop;
      const rep = document.querySelector('#cmd [data-k="report"]'); if (rep && !rep.closest('#ih1209-grp')) proxyEl(rep, body, 'report');
      for (const sel of INFO) proxy(sel, body, true);
      const nat = COMMAND_DOM.nation; if (nat) for (const sel of NATION) proxy(sel, nat, false);
    } catch (e) { console.error('infohub1209', e); }
  }
  function proxyEl(e, body, key) {
    e.classList.add('ih-hide'); let p = body.querySelector('[data-ihp="' + key + '"]');
    if (!p) { p = document.createElement('button'); p.type = 'button'; p.dataset.ihp = key; p.addEventListener('click', () => { const o = document.querySelector('#cmd [data-k="' + key + '"]'); if (o) o.click(); }); body.appendChild(p); }
    const t = labelOf(e); if (p.textContent !== t) p.textContent = t;
  }

  /* ---------- ③ 겹침 줄이기 ---------- */
  const CSS = FLOAT_CSS + `
    #cmd .ih-hide{display:none!important}
    #ih1209-grp .command-children button{width:100%}
    body.ih-busy #cpop1126, body.ih-busy .ach-note, body.ih-busy #stele1124{visibility:hidden!important}
    .ach-note{position:fixed!important;left:auto!important;top:auto!important;right:14px!important;bottom:14px!important;transform:scale(.72)!important;transform-origin:bottom right!important;z-index:9000!important}
    #cpop1126{position:fixed!important;left:auto!important;top:auto!important;right:14px!important;bottom:14px!important;transform:scale(.66)!important;transform-origin:bottom right!important}
    html body #toast, html body.msg-on #toast{position:fixed!important;left:auto!important;right:206px!important;bottom:64px!important;top:auto!important;transform:none!important;width:auto!important;height:auto!important;min-height:0!important;max-width:380px!important;max-height:96px!important;overflow:hidden!important;font-size:12px!important;text-align:left!important;z-index:9001!important}`;
  function busyNow() {
    const vis = sel => { const e = document.querySelector(sel); if (!e || e.hidden) return false; const s = getComputedStyle(e); return s.display !== 'none' && s.visibility !== 'hidden' && e.getBoundingClientRect().width > 40; };
    return vis('#film1123') || vis('#ci8-intro') || vis('#win') || vis('#ending');
  }
  function busyTick() { try { document.body.classList.toggle('ih-busy', busyNow()); } catch (e) { } }

  /* ---------- 연결 ---------- */
  if (typeof monthly === 'function') { const _mo = monthly; window.monthly = monthly = function () { const r = _mo.apply(this, arguments); record(); return r; }; }
  if (typeof refresh === 'function') { const _rf = refresh; window.refresh = refresh = function () { const r = _rf.apply(this, arguments); tidy(); return r; }; }
  function boot() { const st = document.createElement('style'); st.id = 'ih1209-css'; st.textContent = CSS; document.head.appendChild(st); setInterval(tidy, 1500); setInterval(busyTick, 300); setTimeout(tidy, 200); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.InfoHub1209 = { popWin, snap, record, wealthOf, tidy, K, RAW };
})();
