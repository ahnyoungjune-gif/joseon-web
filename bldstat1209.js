/* ==== bldstat1209.js (12/09 설계10, 사용자 스샷 「건물에 문제 있으면 아이콘으로 표시」·마스터봇 정리) — 2D 도시 지도 건물 위 상태 아이콘
   ① 원료 부족(들어올 재료가 고을에 모자람) ② 창고 가득·운반 안 옴(실어 갈 판매·관청 건물이 없음) ③ 일손 부족(Workers1209)
   ④ 병자·역병(고을 위생 낮음 → 의원·약방 또는 관아) ⑤ 불만·소요(일꾼 만족 낮음 / 고을 민심·질서 낮음 → 관아)
   - 세모 나무 패 + 안쪽 작은 그림(우리 목각 디오라마 색, 다른 게임 그림 아님). 문제 있을 때만, 한 건물 여러 문제면 가장 급한 것 하나(⑤ > ④ > ③ > ① > ②).
   - 누르면 그 건물 창(아이콘 자리를 건물 누름 칸으로 더함) + 창 맨 위에 문제 한 줄 풀이. 화면 글은 18개 언어, 괄호 없음.
   - 휴대폰 성능: 판정은 1초에 한 번·날이 바뀌면 바로(매 장 안 함), 아이콘은 크기별로 한 번 그려 둔 그림을 붙임, 줄이기 모드(UIST.reduce)면 흔들림 없음.
   - drawTown·openBuilding 을 감쌈(assets.js·workers1209.js 뒤, 맨 끝에 읽힘). 저장 형식 안 바꿈. 숫자는 아래 상수 한 곳. */
(function () {
  'use strict';
  if (window.BldStat1209) return;
  /* ---------- 상수 ---------- */
  const HANDS_MIN = 0.3;        // 자리 대비 일꾼 비율이 이보다 낮으면 ③
  const RAW_MIN = 0.5;          // 재료 재고 / 기본 재고 가 이보다 낮으면 ①
  const SAN_MIN = 30;           // 고을 위생이 이보다 낮으면 ④
  const MIND_MIN = 30, ORDER_MIN = 25;   // 고을 민심·질서가 이보다 낮으면 ⑤(관아)
  const SAT_MIN = 30;           // 건물 일꾼 평균 만족이 이보다 낮으면 ⑤(그 건물)
  const RECALC_MS = 1000;
  const RANK = { unrest: 5, sick: 4, hands: 3, raw: 2, store: 1 };
  // 생산 건물 → 들어올 재료(data.js GOODS 이름)
  const RAW = { smith: ['철', '목재'], workshop: ['목재'], cloth: ['면포'], clothworks: ['면포'], factory: ['철', '목재'], metalworks: ['철', '구리'], powderworks: ['목재'], arsenal: ['철'],
    motorworks: ['철'], carworks: ['철'], truckworks: ['철'], shipyard: ['목재'], bakery: ['쌀'], ranch: ['쌀'], pharmacy: ['약재'] };
  // 설계14 운반 스펙과 같은 목록: 생산 → 판매·관청
  const PROD = ['smith', 'workshop', 'cloth', 'clothworks', 'factory', 'motorworks', 'carworks', 'truckworks', 'metalworks', 'powderworks', 'arsenal', 'myfarm', 'ranch', 'bakery', 'greenhouse', 'shipyard', 'hunt', 'pharmacy'];
  const DEST = ['market', 'store', 'conv', 'port', 'gwana', 'snack', 'cafe', 'tavern', 'station', 'myshop1', 'myshop2', 'myshop3', 'camp'];
  const SALE = DEST.filter(d => d !== 'gwana' && d !== 'camp');
  const MEDIC = ['hospital', 'pharmacy'];
  /* ---------- 글 18개 언어 ---------- */
  const LANGS = (window.TJ_LANG_ORDER1210||['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar']);
  const TX = {
    raw: '원료가 모자라 일이 더디다|Short of raw materials, work is slow|原料が足りず仕事が遅れている|原料不足，活计进展缓慢|原料不足，活計進展緩慢|Faltan materias primas y el trabajo va lento|Faltam matérias-primas e o trabalho atrasa|Rohstoffe fehlen, die Arbeit stockt|Il manque de matières premières, le travail traîne|Не хватает сырья, работа идёт медленно|Thiếu nguyên liệu nên việc chậm lại|Bahan baku kurang, pekerjaan lambat|Hammadde eksik, iş yavaşladı|Brakuje surowców, praca idzie wolno|Mancano materie prime, il lavoro rallenta|Бракує сировини, робота йде повільно|วัตถุดิบไม่พอ งานจึงช้า|المواد الخام ناقصة والعمل بطيء|कच्चे माल की कमी से काम धीमा है|Short of raw materials, work is slow|Short of raw materials, work is slow|Short of raw materials, work is slow|Short of raw materials, work is slow|Short of raw materials, work is slow|Short of raw materials, work is slow|Short of raw materials, work is slow',
    store: '실어 갈 곳이 없어 창고에 짐이 쌓였다|Nowhere to ship goods, the storehouse is piling up|運び出す先がなく、蔵に荷が積み上がった|没有地方运走，仓库里货物堆积|沒有地方運走，倉庫裡貨物堆積|No hay adónde llevar la mercancía y el almacén se llena|Não há para onde levar as mercadorias e o armazém enche|Kein Abnehmer, das Lager quillt über|Aucun débouché, l’entrepôt déborde|Некуда вывозить товар, склад переполнен|Không có nơi chở hàng đi, kho chất đầy|Tak ada tujuan angkut, gudang menumpuk|Mal gidecek yer yok, ambar doldu|Nie ma dokąd wywieźć towaru, magazyn się zapełnia|Nessun posto dove portare la merce, il magazzino trabocca|Нікуди вивозити товар, склад переповнений|ไม่มีที่ให้ขนของไป โกดังเต็ม|لا مكان لنقل البضائع والمخزن يمتلئ|माल भेजने के लिए कोई स्थान नहीं, गोदाम में सामान जमा हो गया है|Nowhere to ship goods, the storehouse is piling up|Nowhere to ship goods, the storehouse is piling up|Nowhere to ship goods, the storehouse is piling up|Nowhere to ship goods, the storehouse is piling up|Nowhere to ship goods, the storehouse is piling up|Nowhere to ship goods, the storehouse is piling up|Nowhere to ship goods, the storehouse is piling up',
    hands: '일손이 모자란다 {a}/{b}|Short of hands {a}/{b}|人手が足りない {a}/{b}|人手不足 {a}/{b}|人手不足 {a}/{b}|Faltan brazos {a}/{b}|Faltam braços {a}/{b}|Zu wenig Arbeiter {a}/{b}|Manque de bras {a}/{b}|Не хватает рук {a}/{b}|Thiếu người làm {a}/{b}|Kurang tenaga {a}/{b}|İşçi eksik {a}/{b}|Brakuje rąk do pracy {a}/{b}|Mancano braccia {a}/{b}|Бракує робочих рук {a}/{b}|คนงานไม่พอ {a}/{b}|نقص في الأيدي العاملة {a}/{b}|कामगारों की कमी है {a}/{b}|Short of hands {a}/{b}|Short of hands {a}/{b}|Short of hands {a}/{b}|Short of hands {a}/{b}|Short of hands {a}/{b}|Short of hands {a}/{b}|Short of hands {a}/{b}',
    sick: '병자가 늘어 의원이 필요하다|The sick are growing in number, a physician is needed|病人が増え、医者が要る|病人增多，需要医员|病人增多，需要醫員|Aumentan los enfermos, hace falta un médico|Os doentes aumentam, é preciso um médico|Die Kranken mehren sich, ein Arzt wird gebraucht|Les malades se multiplient, il faut un médecin|Больных всё больше, нужен лекарь|Người bệnh tăng, cần thầy thuốc|Orang sakit bertambah, perlu tabib|Hastalar artıyor, hekim gerek|Chorych przybywa, potrzebny lekarz|I malati aumentano, serve un medico|Хворих більшає, потрібен лікар|คนป่วยเพิ่มขึ้น ต้องการหมอ|يزداد المرضى ويلزم طبيب|बीमारों की संख्या बढ़ रही है, वैद्य की आवश्यकता है|The sick are growing in number, a physician is needed|The sick are growing in number, a physician is needed|The sick are growing in number, a physician is needed|The sick are growing in number, a physician is needed|The sick are growing in number, a physician is needed|The sick are growing in number, a physician is needed|The sick are growing in number, a physician is needed',
    unrest: '일꾼들의 불만이 크다|The workers are deeply discontented|働き手の不満が大きい|工人们怨气很大|工人們怨氣很大|Los trabajadores están muy descontentos|Os trabalhadores estão muito descontentes|Die Arbeiter sind sehr unzufrieden|Les ouvriers sont très mécontents|Работники очень недовольны|Người làm rất bất mãn|Para pekerja sangat tidak puas|İşçiler çok hoşnutsuz|Robotnicy są bardzo niezadowoleni|Gli operai sono molto scontenti|Робітники дуже невдоволені|คนงานไม่พอใจมาก|العمال ساخطون جدًا|कामगार बहुत असंतुष्ट हैं|The workers are deeply discontented|The workers are deeply discontented|The workers are deeply discontented|The workers are deeply discontented|The workers are deeply discontented|The workers are deeply discontented|The workers are deeply discontented',
    riot: '민심이 흉흉해 소요가 걱정된다|Public mood is grim, unrest may break out|民心が荒れ、騒ぎが心配だ|民心不稳，恐生骚乱|民心不穩，恐生騷亂|El ánimo del pueblo es sombrío y se temen disturbios|O povo está inquieto e teme-se um tumulto|Die Stimmung ist düster, Unruhen drohen|Le peuple gronde, des troubles menacent|Народ ропщет, грозят волнения|Lòng dân bất ổn, e có bạo loạn|Rakyat gelisah, kerusuhan dikhawatirkan|Halk huzursuz, karışıklık çıkabilir|Nastroje są ponure, grożą zamieszki|Il popolo è inquieto, si temono disordini|Народ невдоволений, загрожують заворушення|ราษฎรไม่สงบ เกรงจะเกิดจลาจล|المزاج العام قاتم ويُخشى من الاضطراب|जनता में बेचैनी है, उपद्रव की आशंका है|Public mood is grim, unrest may break out|Public mood is grim, unrest may break out|Public mood is grim, unrest may break out|Public mood is grim, unrest may break out|Public mood is grim, unrest may break out|Public mood is grim, unrest may break out|Public mood is grim, unrest may break out'
  };
  // 아이콘 옆 짧은 낱말
  Object.assign(TX, {
    w_raw: '원료 부족|Low materials|原料不足|原料不足|原料不足|Faltan materiales|Faltam materiais|Rohstoffmangel|Manque de matières|Нет сырья|Thiếu nguyên liệu|Bahan kurang|Hammadde az|Brak surowców|Mancano materiali|Бракує сировини|วัตถุดิบขาด|نقص المواد|कच्चे माल की कमी|Low materials|Low materials|Low materials|Low materials|Low materials|Low materials|Low materials',
    w_store: '창고 가득|Storehouse full|蔵が満杯|仓库已满|倉庫已滿|Almacén lleno|Armazém cheio|Lager voll|Entrepôt plein|Склад полон|Kho đầy|Gudang penuh|Ambar dolu|Magazyn pełny|Magazzino pieno|Склад повний|โกดังเต็ม|المخزن ممتلئ|गोदाम भरा है|Storehouse full|Storehouse full|Storehouse full|Storehouse full|Storehouse full|Storehouse full|Storehouse full',
    w_hands: '일손 부족|Short-handed|人手不足|人手不足|人手不足|Faltan brazos|Faltam braços|Zu wenig Leute|Manque de bras|Мало рук|Thiếu người|Kurang tenaga|İşçi az|Brak rąk|Mancano braccia|Бракує рук|คนงานขาด|نقص العمال|कामगारों की कमी|Short-handed|Short-handed|Short-handed|Short-handed|Short-handed|Short-handed|Short-handed',
    w_sick: '병자|The sick|病人|病人|病人|Enfermos|Doentes|Kranke|Malades|Больные|Người bệnh|Orang sakit|Hastalar|Chorzy|Malati|Хворі|คนป่วย|مرضى|बीमार लोग|The sick|The sick|The sick|The sick|The sick|The sick|The sick',
    w_unrest: '불만|Discontent|不満|不满|不滿|Descontento|Descontentamento|Unmut|Mécontentement|Недовольство|Bất mãn|Ketidakpuasan|Hoşnutsuzluk|Niezadowolenie|Malcontento|Невдоволення|ความไม่พอใจ|سخط|असंतोष|Discontent|Discontent|Discontent|Discontent|Discontent|Discontent|Discontent'
  });
  // 휴대폰에서 낱말이 다른 것과 겹치면: 종류마다 처음 3번(마을에 들어온 횟수)만 낱말, 그다음은 그림만
  const WORD_FIRST = 3, SEEN_KEY = 'bs1209_seen';
  let seen = {}; try { seen = JSON.parse(localStorage.getItem(SEEN_KEY) || '{}') || {}; } catch (e) { }
  const seenNow = new Set(); let seenLayout = null;
  function markSeen(k, layoutKey) {
    if (seenLayout !== layoutKey) { seenLayout = layoutKey; seenNow.clear(); }
    if (seenNow.has(k)) return; seenNow.add(k); seen[k] = (seen[k] || 0) + 1; try { localStorage.setItem(SEEN_KEY, JSON.stringify(seen)); } catch (e) { }
  }
  const lang0 = () => { try { return typeof TJ_LANG1210 === 'object' ? TJ_LANG1210.cur() : typeof lang === 'function' ? lang() : (window.LANG || 'ko'); } catch (e) { return window.LANG || 'ko'; } };
  function L(k, o) { const a = (TX[k] || k).split('|'); const i = LANGS.indexOf(lang0()); let s = a[i < 0 ? 1 : i] || a[1] || a[0]; if (o) for (const x in o) s = s.split('{' + x + '}').join(o[x]); return s; }

  /* ---------- 판정 ---------- */
  /** 공사 중(c.cons 목록 또는 papercraft 조립 연출 city.bc 진행 중)이면 true — 문제 아이콘·풀이 안 띄움 */
  function building(c, id) {
    try {
      if (Array.isArray(c.cons) && c.cons.some(e => e && e.b === id)) return true;
      const b = c.bc && c.bc[id]; if (b && b.dur > 0) { const day = (G && G.p && G.p.days) || 0; return (day - b.d0) / b.dur < 1; }
    } catch (e) { }
    return false;
  }
  let cache = { key: '', at: 0, map: {} };
  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
  function rawShort(c, id) {
    const need = RAW[id]; if (!need || typeof stockBase !== 'function') return false;
    try { if (typeof ensureStock === 'function') ensureStock(c); } catch (e) { }
    if (!c.stock) return false;
    for (const g of need) { const b = stockBase(c, g), s = c.stock[g]; if (b > 0 && s != null && s / b < RAW_MIN) return true; }
    return false;
  }
  function judge(c, ids) {
    const out = {}, put = (id, k, line) => { if (!out[id] || RANK[k] > RANK[out[id].k]) out[id] = { k, line }; };
    const has = new Set(ids), hasDest = SALE.some(d => has.has(d));   // 팔 곳(관아·병영 말고)이 하나도 없으면 ②
    const W = window.Workers1209;
    for (const id of ids) {
      if (PROD.includes(id)) {
        if (rawShort(c, id)) put(id, 'raw', L('raw'));
        if (!hasDest) put(id, 'store', L('store'));
      }
      if (W && W.calc) {
        let d = null; try { d = W.calc(c, id); } catch (e) { }
        if (d && d.seats > 0) {
          if (d.filled / d.seats < HANDS_MIN) put(id, 'hands', L('hands', { a: d.filled, b: d.seats }));
          if (d.sat < SAT_MIN) put(id, 'unrest', L('unrest'));
        }
      }
    }
    // 고을 전체: 위생 → 의원·약방(없으면 관아), 민심·질서 → 관아
    const hq = has.has('gwana') ? 'gwana' : ids[0];
    if (num(c.san, 100) < SAN_MIN) { const m = MEDIC.find(x => has.has(x)) || hq; if (m) put(m, 'sick', L('sick')); }
    if (num(c.mind, 100) < MIND_MIN || (c.order != null && num(c.order, 100) >= 0 && num(c.order, 100) < ORDER_MIN)) { if (hq) put(hq, 'unrest', L('riot')); }
    return out;
  }
  function stateOf(c, ids) {
    const day = (typeof G !== 'undefined' && G && G.p && G.p.days) || 0, key = c.id + '|' + day + '|' + ids.join() + '|' + lang0(), now = performance.now();
    if (key !== cache.key || now - cache.at > RECALC_MS) { cache = { key, at: now, map: judge(c, ids) }; }
    return cache.map;
  }

  /* ---------- 아이콘 그림(크기별로 한 번) ---------- */
  // 그림 판 = 세모 패(S×0.95S) + 위·오른쪽 여백(창고 가득의 넘친 상자가 패 밖으로). 세모 자리는 cv._ty(위 여백)·cv._tw(세모 폭)
  const ICONS = {}, MT = 0.16, MR = 0.36;
  function crate(g, x, y, w, rot, ink, lw) {   // 나무 짐 상자(가운데 x,y · 폭 w · 기울기 rad)
    g.save(); g.translate(x, y); g.rotate(rot || 0); const h = w * 0.82;
    g.fillStyle = '#a8763c'; g.fillRect(-w / 2, -h / 2, w, h); g.lineWidth = lw; g.strokeStyle = ink; g.strokeRect(-w / 2, -h / 2, w, h);
    g.strokeStyle = 'rgba(58,34,16,0.75)'; g.beginPath(); g.moveTo(-w / 2, -h / 6); g.lineTo(w / 2, -h / 6); g.moveTo(-w / 2, h / 6); g.lineTo(w / 2, h / 6); g.stroke();
    g.restore();
  }
  function icon(k, px) {
    const key = k + '|' + px; if (ICONS[key]) return ICONS[key];
    const S = px, H = Math.round(S * 0.95), TY = Math.round(S * MT), cv = document.createElement('canvas'); cv.width = Math.round(S * (1 + MR)); cv.height = H + TY; cv._ty = TY; cv._tw = S;
    const g = cv.getContext('2d'); g.translate(0, TY);
    // 세모 나무 패(모서리 둥글게)
    const pad = S * 0.1, ax = S / 2, ay = pad, bx = S - pad, by = H - pad, cx = pad, cy = H - pad, r = S * 0.1;
    function tri() { g.beginPath(); g.moveTo((ax + bx) / 2, (ay + by) / 2); g.arcTo(bx, by, cx, cy, r); g.arcTo(cx, cy, ax, ay, r); g.arcTo(ax, ay, bx, by, r); g.closePath(); }
    g.save(); g.translate(0, S * 0.03); tri(); g.fillStyle = 'rgba(40,24,12,0.45)'; g.fill(); g.restore();   // 그림자
    tri(); g.lineWidth = Math.max(3, S * 0.13); g.strokeStyle = 'rgba(255,244,214,0.92)'; g.stroke();          // 밝은 테두리(목조 건물 위에서도 보이게)
    tri(); const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#e2bd86'); gr.addColorStop(1, '#b4834f'); g.fillStyle = gr; g.fill();
    g.save(); tri(); g.clip(); g.strokeStyle = 'rgba(110,70,35,0.28)'; g.lineWidth = Math.max(1, S * 0.025);   // 나뭇결
    for (let i = 0; i < 5; i++) { const y = H * (0.3 + i * 0.15); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(S * 0.3, y - S * 0.04, S * 0.6, y + S * 0.05, S, y - S * 0.02); g.stroke(); }
    g.restore();
    tri(); g.lineWidth = Math.max(1.5, S * 0.06); g.strokeStyle = '#4a2c14'; g.stroke();
    // 안쪽 그림(아래쪽 가운데)
    const ox = S / 2, oy = H * 0.66, u = S * 0.2, ink = '#3a2210';
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (k === 'unrest') {   // 붉은 느낌표
      g.fillStyle = '#b3261e'; g.beginPath(); g.roundRect ? g.roundRect(ox - u * 0.28, oy - u * 1.35, u * 0.56, u * 1.15, u * 0.2) : g.rect(ox - u * 0.28, oy - u * 1.35, u * 0.56, u * 1.15); g.fill();
      g.beginPath(); g.arc(ox, oy + u * 0.4, u * 0.3, 0, Math.PI * 2); g.fill();
    } else if (k === 'raw') {   // 재료 꾸러미 윤곽만 점선(비어 있음) — 사용자 선택 12/09
      const lw = Math.max(1.5, S * 0.045); g.lineWidth = lw; g.setLineDash([lw * 1.6, lw * 1.3]); g.strokeStyle = ink; g.fillStyle = 'rgba(255,244,214,0.35)';
      const sx = ox - u * 0.35, sy = oy + u * 0.25; g.beginPath(); g.moveTo(sx - u * 0.6, sy + u * 0.55); g.quadraticCurveTo(sx - u * 0.75, sy - u * 0.25, sx - u * 0.2, sy - u * 0.55); g.lineTo(sx + u * 0.2, sy - u * 0.55); g.quadraticCurveTo(sx + u * 0.75, sy - u * 0.25, sx + u * 0.6, sy + u * 0.55); g.closePath(); g.fill(); g.stroke();   // 자루 윤곽
      g.beginPath(); g.roundRect ? g.roundRect(ox + u * 0.25, oy - u * 0.05, u * 0.95, u * 0.85, u * 0.12) : g.rect(ox + u * 0.25, oy - u * 0.05, u * 0.95, u * 0.85); g.fill(); g.stroke();   // 상자 윤곽
      g.setLineDash([]);
    } else if (k === 'store') {   // 상자가 패 안을 채우고 위로 삐져나오고, 오른쪽으로 굴러떨어짐(사용자 12/09)
      const lw = Math.max(1, S * 0.035), w = u * 0.95;
      crate(g, ox - w * 0.55, oy + u * 0.4, w, 0, ink, lw); crate(g, ox + w * 0.55, oy + u * 0.4, w, 0, ink, lw);    // 아래 줄
      crate(g, ox - w * 0.05, oy - u * 0.4, w, -0.05, ink, lw);                                                     // 가운데
      const st = w * 0.8;   // 한 칸 높이 — 패 안에서 꼭대기 밖까지 끊김 없이 쌓임
      crate(g, ox + w * 0.06, oy - u * 0.4 - st, w * 0.95, 0.06, ink, lw); crate(g, ox - w * 0.08, oy - u * 0.4 - st * 2, w * 0.95, -0.08, ink, lw); crate(g, ox + w * 0.12, oy - u * 0.4 - st * 3, w * 0.9, 0.12, ink, lw);   // 꼭대기 밖으로 삐져나온 더미
      crate(g, ox + w * 1.25, oy - u * 0.4 - st * 1.6, w * 0.85, 0.55, ink, lw); crate(g, S * 1.12, H * 0.72, w * 0.75, 1.1, ink, lw);   // 옆으로 굴러떨어지는 것
      g.strokeStyle = 'rgba(58,34,16,0.85)'; g.lineWidth = Math.max(1, S * 0.03);   // 떨어지는 길(움직임 줄)
      g.beginPath(); g.moveTo(ox + w * 0.75, oy - u * 0.4 - st * 2.3); g.quadraticCurveTo(ox + w * 1.7, oy - u * 0.4 - st * 2.4, ox + w * 1.75, oy - u * 0.4 - st * 1.1); g.stroke();
      g.beginPath(); g.moveTo(ox + w * 1.7, oy - u * 0.4 - st * 0.9); g.quadraticCurveTo(S * 1.22, H * 0.45, S * 1.22, H * 0.58); g.stroke();
    } else if (k === 'hands') {   // 사람
      g.fillStyle = ink; g.beginPath(); g.arc(ox, oy - u * 0.72, u * 0.36, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.moveTo(ox - u * 0.75, oy + u * 0.7); g.quadraticCurveTo(ox - u * 0.7, oy - u * 0.3, ox, oy - u * 0.3); g.quadraticCurveTo(ox + u * 0.7, oy - u * 0.3, ox + u * 0.75, oy + u * 0.7); g.closePath(); g.fill();
    } else if (k === 'sick') {   // 이불 덮고 누운 사람 + 이마 수건 + 열 김 — 사용자 선택 12/09
      const lw = Math.max(1, S * 0.035); g.lineWidth = lw;
      g.fillStyle = '#8a5a2b'; g.fillRect(ox - u * 1.25, oy + u * 0.62, u * 2.5, u * 0.18);   // 요·바닥
      g.fillStyle = '#efe6d2'; g.beginPath(); g.ellipse(ox - u * 0.95, oy + u * 0.42, u * 0.32, u * 0.2, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = ink; g.stroke();   // 베개
      g.fillStyle = '#e0b48c'; g.beginPath(); g.arc(ox - u * 0.7, oy + u * 0.15, u * 0.34, 0, Math.PI * 2); g.fill(); g.stroke();   // 머리
      g.fillStyle = '#f7f3ea'; g.fillRect(ox - u * 0.95, oy - u * 0.12, u * 0.5, u * 0.16); g.strokeRect(ox - u * 0.95, oy - u * 0.12, u * 0.5, u * 0.16);   // 이마 수건
      g.fillStyle = '#7a4a6a'; g.beginPath(); g.moveTo(ox - u * 0.38, oy + u * 0.62); g.quadraticCurveTo(ox - u * 0.3, oy - u * 0.05, ox + u * 0.35, oy + u * 0.05); g.quadraticCurveTo(ox + u * 1.05, oy + u * 0.1, ox + u * 1.15, oy + u * 0.62); g.closePath(); g.fill(); g.stroke();   // 이불
      g.strokeStyle = 'rgba(255,230,200,0.5)'; g.beginPath(); g.moveTo(ox - u * 0.1, oy + u * 0.3); g.lineTo(ox + u * 0.9, oy + u * 0.35); g.stroke();
      g.strokeStyle = '#c0392b'; g.lineWidth = Math.max(1, S * 0.035);   // 열 김
      for (const dx of [-0.85, -0.55]) { g.beginPath(); g.moveTo(ox + dx * u, oy - u * 0.3); g.bezierCurveTo(ox + dx * u - u * 0.18, oy - u * 0.55, ox + dx * u + u * 0.18, oy - u * 0.75, ox + dx * u, oy - u * 1.0); g.stroke(); }
    }
    ICONS[key] = cv; return cv;
  }

  /* ---------- drawTown 감싸기 ---------- */
  if (typeof drawTown === 'function') {
    const _dt = drawTown;
    drawTown = function (cv, Gobj, UIST, t) {
      _dt.apply(this, arguments);
      try {
        if (!UIST || !UIST.hits || !UIST.hits.length) return;
        const c = Gobj && Gobj.cities && Gobj.p && Gobj.cities[Gobj.p.city]; if (!c) return;
        const hits = UIST.hits.filter(h => h && h.id && h.lx != null && !h.bs1209); const ids = [...new Set(hits.map(h => h.id))];
        const st = stateOf(c, ids); if (!Object.keys(st).length) return;
        const dpr = cv._dpr || 1, g = cv.getContext('2d'), add = [], px = Math.round(Math.max(18 * dpr, Math.min(30 * dpr, cv.width * 0.018)));   // 휴대폰에서도 손끝 크기
        const phone = (cv.width / dpr) < 760, wfs = Math.round((phone ? 11 : 13) * dpr), lfs = 17;
        // 이름표 칸(겹침 검사용)
        g.font = `700 ${lfs}px "Gowun Batang",serif`; const boxes = hits.map(h => { const tw = g.measureText(h.n || '').width; return { x0: h.lx - tw / 2 - 7, x1: h.lx + tw / 2 + 7, y0: h.ly - lfs - 6, y1: h.ly + 2 }; });
        const hitBox = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
        const lay = UIST.layoutFor || '';
        for (let i = 0; i < hits.length; i++) {
          const h = hits[i], s = st[h.id]; if (!s || building(c, h.id)) continue;
          const im = icon(s.k, px), bob = UIST.reduce ? 0 : Math.sin(t / 420 + h.lx * 0.01) * px * 0.05;
          const th = im.height - im._ty; let x = h.lx - px / 2, y = h.ly - lfs - 10 - th + bob;   // x,y = 세모 패 왼쪽 위
          if (y < 2) { x = boxes[i].x0 - px - 4; y = Math.max(2, h.ly - lfs / 2 - th / 2 - 2); }   // 위가 막히면 이름표 왼쪽
          g.drawImage(im, Math.round(x), Math.round(y - im._ty));
          let r = { x0: x, x1: x + im.width, y0: y - im._ty, y1: y + th };
          /* 12/09 사용자 확정: 글 없이 아이콘만(짧은 낱말 패 뺌) */
          add.push(Object.assign({ id: h.id, n: '', bs1209: 1 }, r));
        }
        for (const a of add) UIST.hits.push(a);   // 누름 칸: 아이콘을 눌러도 그 건물 창
      } catch (e) { if (!window.__bs1209err) { window.__bs1209err = 1; console.error('[bldstat1209]', e); } }
    };
  }
  /* ---------- 건물 창 맨 위 한 줄 풀이 ---------- */
  function lineFor(id) { try { const c = G.cities[G.p.city]; if (building(c, id)) return null; return (cache.map && cache.map[id]) || judge(c, (c.bld || []).concat(id))[id] || null; } catch (e) { return null; } }
  function inject(id) {
    const s = lineFor(id); if (!s) return;
    const el = document.createElement('div'); el.className = 'bs1209'; el.textContent = s.line;
    el.style.cssText = 'margin:4px 0 8px;padding:6px 10px;border:1px solid #8a6438;border-left:5px solid ' + (s.k === 'unrest' ? '#b3261e' : s.k === 'sick' ? '#4f6b3a' : '#9a6a35') + ';border-radius:6px;background:#f3e7cc;color:#3a2414;font-weight:700;font-size:.92em;text-align:left';
    const tv = document.getElementById('tvn');
    if (tv && document.body.classList.contains('tvn-on')) { const menu = tv.querySelector('.menu'); if (menu && !menu.querySelector('.bs1209')) menu.insertBefore(el, menu.firstChild); return; }
    const w = document.getElementById('win'); if (!w || w.hidden || w.querySelector('.bs1209')) return;
    const acts = w.querySelector('.acts'); if (acts && acts.parentNode) acts.parentNode.insertBefore(el, acts); else w.appendChild(el);
  }
  try {
    if (typeof openBuilding === 'function') { const _ob = openBuilding; openBuilding = function (id) { const r = _ob.apply(this, arguments); try { inject(id); } catch (e) { console.error('[bldstat1209]', e); } return r; }; }
  } catch (e) { console.error('[bldstat1209] openBuilding 없음', e); }

  /** 다른 모듈용(설계16 도우미 등): 고을의 건물 문제 목록 [{bld, kind, line}] — kind = raw·store·hands·sick·unrest, 급한 순 */
  function issues(city) {
    try { const c = city || G.cities[G.p.city]; if (!c) return []; const m = judge(c, (c.bld || []).filter(b => !building(c, b)));
      return Object.keys(m).map(b => ({ bld: b, kind: m[b].k, line: m[b].line })).sort((a, b) => RANK[b.kind] - RANK[a.kind]); } catch (e) { return []; }
  }
  window.BldStat1209 = { version: 3, issues, judge, icon, RAW, PROD, DEST, L, _cache: () => cache };
})();
