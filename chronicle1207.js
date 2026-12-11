/* ==== chronicle1207.js (12/07 설계2b · 시스템 7): 실록 — 사건 기록 + 해마다 지도 스냅샷 + 지도 타임랩스 + 요약 카드 PNG (18개 언어)
   - 다른 봇은 한 줄로 부른다: window.Chron1207.log({year, month, type, title, summary, cityId, heroIds})
   - 기존 사건 자동 기록: G.news 에 「!」로 시작하는 줄(중요 소식)이 들어올 때마다 실록에 한 줄 남긴다.
   - 해마다 첫 달 G.mapHistory 에 고을 주인 스냅샷 — 바뀐 고을만 저장(100년 저장 증가 50KB 미만이 목표).
   - 저장은 G.chronicle · G.mapHistory 두 곳만(옛 저장엔 기본값). 한지 느낌 창으로 열람, 지도 타임랩스 15~20초, 요약 카드를 PNG 로 저장.
   - 기존 코드는 고치지 않고 monthly·refresh 를 감싼다. 체험판은 같은 파일을 game_XX 끝에 붙인다(2년 결산판도 같은 화면).
   - 수치는 아래 상수 한 곳 // 결정 대기(밸런스: 마스터봇). */
(function () {
  'use strict';
  if (window.__CHRON1207) return; window.__CHRON1207 = true;

  /* ---- 상수 ---- */
  const MAX_ENTRIES = 200;          // 실록 최대 줄 수(넘으면 오래된 「소식」부터 지운다) — 100년 저장 증가 50KB 미만 목표
  const MAX_DIFF_PAIRS = 1000;      // 지도 스냅샷 바뀐 고을 합계 상한(넘으면 가장 오래된 두 해를 합친다)
  const SUMMARY_MAX = 90;           // 한 줄 글자 수 상한(저장 크기 때문)
  const TITLE_MAX = 40;
  const HEROES_MAX = 4;             // 한 줄에 붙는 인물 수 상한
  const TIMELAPSE_MS = 18000;       // 타임랩스 길이(15~20초)
  const CARD_W = 960, CARD_H = 540; // 요약 카드 그림 크기
  const CARD_EVENTS = 6;            // 카드에 싣는 사건 수
  const MAP_W = 640, MAP_H = 380;   // 타임랩스 그림판 크기
  const DOT_R = 3;
  const PAPER = '#e8dcc0', INK = '#2b1d10', GOLD = '#b8860b';
  const BTN_LEFT_PX = 150;          // 단추 위치(길잡이 단추 오른쪽)

  /* ---- 글: 18개 언어 — [실록, 지도 타임랩스, 요약 카드 저장, 기록 없음, 전체, 년] ---- */
  const TXT = {
    ko: ['실록', '지도 타임랩스', '요약 카드 저장', '아직 기록이 없다', '전체', '년', '소식', '이상한 일'],
    en: ['Chronicle', 'Map timelapse', 'Save summary card', 'No records yet', 'All', '', 'News', 'Strange events'],
    ja: ['実録', '地図タイムラプス', '要約カードを保存', 'まだ記録がない', 'すべて', '年', 'ニュース', '不思議な出来事'],
    'zh-CN': ['实录', '地图延时', '保存摘要卡', '暂无记录', '全部', '年', '消息', '奇事'],
    'zh-TW': ['實錄', '地圖延時', '儲存摘要卡', '尚無記錄', '全部', '年', '消息', '奇事'],
    es: ['Crónica', 'Mapa en el tiempo', 'Guardar tarjeta resumen', 'Aún no hay registros', 'Todo', '', 'Noticias', 'Sucesos extraños'],
    pt: ['Crônica', 'Mapa no tempo', 'Salvar cartão-resumo', 'Ainda sem registros', 'Tudo', '', 'Notícias', 'Eventos estranhos'],
    de: ['Chronik', 'Karten-Zeitraffer', 'Zusammenfassung speichern', 'Noch keine Einträge', 'Alle', '', 'Nachrichten', 'Seltsames'],
    fr: ['Chronique', 'Carte accélérée', 'Enregistrer la carte résumé', 'Aucune entrée', 'Tout', '', 'Nouvelles', 'Événements étranges'],
    ru: ['Летопись', 'Карта во времени', 'Сохранить итоговую карточку', 'Записей пока нет', 'Все', '', 'Новости', 'Странности'],
    vi: ['Biên niên sử', 'Bản đồ tua nhanh', 'Lưu thẻ tóm tắt', 'Chưa có ghi chép', 'Tất cả', '', 'Tin tức', 'Chuyện lạ'],
    id: ['Kronik', 'Peta lini masa', 'Simpan kartu ringkasan', 'Belum ada catatan', 'Semua', '', 'Berita', 'Kejadian aneh'],
    tr: ['Vakayiname', 'Harita zaman atlaması', 'Özet kartını kaydet', 'Henüz kayıt yok', 'Tümü', '', 'Haberler', 'Tuhaf olaylar'],
    pl: ['Kronika', 'Mapa w czasie', 'Zapisz kartę podsumowania', 'Brak zapisów', 'Wszystko', '', 'Wiadomości', 'Dziwne zdarzenia'],
    it: ['Cronaca', 'Mappa nel tempo', 'Salva scheda riassunto', 'Nessun record', 'Tutto', '', 'Notizie', 'Eventi strani'],
    uk: ['Літопис', 'Карта в часі', 'Зберегти картку підсумку', 'Записів ще немає', 'Усе', '', 'Новини', 'Дивні події'],
    th: ['พงศาวดาร', 'แผนที่ไทม์แลปส์', 'บันทึกการ์ดสรุป', 'ยังไม่มีบันทึก', 'ทั้งหมด', '', 'ข่าว', 'เรื่องประหลาด'],
    ar: ['السجل التاريخي', 'خريطة بمرور الزمن', 'احفظ بطاقة الملخص', 'لا سجلات بعد', 'الكل', '', 'الأخبار', 'أحداث غريبة']
  };
  const LG = ((window.LANG || document.documentElement.lang || 'ko') + '').replace('_', '-');
  const T = TXT[LG] || TXT[LG.split('-')[0]] || TXT.en;
  const RTL = /^ar/.test(LG);
  const yr = y => (T[5] === '' ? String(y) : y + T[5]);

  /* ---- 저장 ---- */
  function chron() {
    if (!G) return null;
    if (!G.chronicle || G.chronicle.v !== 1) G.chronicle = { v: 1, list: [] };
    return G.chronicle;
  }
  function mapH() {
    if (!G) return null;
    if (!G.mapHistory || G.mapHistory.v !== 1) G.mapHistory = { v: 1, base: null, diff: {}, last: null, lastY: 0 };
    return G.mapHistory;
  }
  const clip = (s, n) => String(s == null ? '' : s).slice(0, n);

  /* ---- 공개 API ---- */
  function log(e) {
    try {
      const c = chron(); if (!c || !e) return false;
      const rec = { y: +e.year || G.y, m: +e.month || G.m || 0, t: clip(e.type || 'news', 12), h: clip(e.title, TITLE_MAX), s: clip(e.summary, SUMMARY_MAX) };
      if (e.cityId) rec.c = clip(e.cityId, 24);
      if (Array.isArray(e.heroIds) && e.heroIds.length) rec.p = e.heroIds.slice(0, HEROES_MAX).map(x => clip(x, 24));
      const last = c.list[c.list.length - 1];
      if (last && last.y === rec.y && last.m === rec.m && last.h === rec.h && last.s === rec.s) return false;   // 같은 줄 두 번 방지
      c.list.push(rec);
      while (c.list.length > MAX_ENTRIES) {   // 넘치면 「소식」 중 가장 오래된 것부터, 없으면 맨 앞
        const i = c.list.findIndex(x => x.t === 'news');
        c.list.splice(i >= 0 ? i : 0, 1);
      }
      return true;
    } catch (err) { console.error('[chronicle1207]', err); return false; }
  }

  /* ---- 해마다 지도 스냅샷 (바뀐 고을만) ---- */
  function owners() { const o = {}; for (const id of Object.keys(G.cities || {})) o[id] = G.cities[id].owner; return o; }
  function snapshot(force) {
    try {
      const h = mapH(); if (!h || !G || !G.cities) return;
      if (!force && h.lastY === G.y) return;
      const now = owners();
      if (!h.base) { h.base = now; h.base_y = G.y; }
      else {
        const d = {};
        for (const id of Object.keys(now)) if (!h.last || h.last[id] !== now[id]) d[id] = now[id];
        if (Object.keys(d).length) h.diff[G.y] = d;
      }
      // 크기 상한: 바뀐 고을 합계가 넘치면 가장 오래된 두 해의 변화를 한 해로 합친다(뒤의 해가 앞을 덮음)
      let ys = Object.keys(h.diff).map(Number).sort((a, b) => a - b);
      const pairs = () => ys.reduce((n, k) => n + Object.keys(h.diff[k]).length, 0);
      while (ys.length > 1 && pairs() > MAX_DIFF_PAIRS) { const a = ys[0], b2 = ys[1]; h.diff[b2] = Object.assign({}, h.diff[a], h.diff[b2]); delete h.diff[a]; ys = ys.slice(1); }
      h.last = now; h.lastY = G.y;
    } catch (err) { console.error('[chronicle1207]', err); }
  }
  /* 년도 y 의 주인표를 복원 */
  function ownersAt(y) {
    const h = mapH(); const o = Object.assign({}, h.base || {});
    const ys = Object.keys(h.diff).map(Number).filter(v => v <= y).sort((a, b) => a - b);
    for (const k of ys) Object.assign(o, h.diff[k]);
    return o;
  }

  /* ---- 소식 가로채기: G.news 에 「!」로 시작하는 줄이 들어오면 실록에 남긴다 ---- */
  function hookNews() {
    try {
      if (!G || !Array.isArray(G.news) || G.news.__ch) return;
      const orig = G.news.push;
      Object.defineProperty(G.news, '__ch', { value: 1, enumerable: false });   // 저장(JSON)에 안 들어가게
      Object.defineProperty(G.news, 'push', { value: function () {
        for (const a of arguments) if (typeof a === 'string' && a.charAt(0) === '!') log({ type: 'news', title: '', summary: a.slice(1) });
        return orig.apply(this, arguments);
      }, enumerable: false, configurable: true });
    } catch (err) { console.error('[chronicle1207]', err); }
  }

  /* ---- 그림: 고을 점 찍기 ---- */
  function colorOf(owner) {
    if (owner === 'player') return GOLD;
    try { if (typeof nationColor === 'function') { const c = nationColor(owner); if (c) return c; } } catch (e) { /* 색 없음 */ }
    let h = 0; for (const ch of String(owner)) h = (h * 31 + ch.charCodeAt(0)) % 360;
    return 'hsl(' + h + ',55%,42%)';
  }
  function bounds() {
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const ct of Object.values(G.cities || {})) { if (typeof ct.lat !== 'number') continue; a = Math.min(a, ct.lat); b = Math.max(b, ct.lat); c = Math.min(c, ct.lon); d = Math.max(d, ct.lon); }
    return { latMin: a, latMax: b, lonMin: c, lonMax: d };
  }
  function drawMap(ctx, w, h, own, x0, y0) {
    const B = bounds(), pad = 12;
    const sx = (w - pad * 2) / Math.max(1, B.lonMax - B.lonMin), sy = (h - pad * 2) / Math.max(1, B.latMax - B.latMin);
    const s = Math.min(sx, sy * 1.0);
    for (const id of Object.keys(G.cities)) {
      const c = G.cities[id]; if (typeof c.lat !== 'number') continue;
      const x = x0 + pad + (c.lon - B.lonMin) * s, y = y0 + h - pad - (c.lat - B.latMin) * s;
      ctx.fillStyle = colorOf(own[id] || c.owner); ctx.beginPath(); ctx.arc(x, y, DOT_R, 0, 6.2832); ctx.fill();
    }
  }

  /* ---- 창 ---- */
  const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  let filter = '';
  function chronWin() {
    const c = chron(); if (!c) return;
    const types = Array.from(new Set(c.list.map(x => x.t)));
    const tlab = t => (t === 'news' ? T[6] : t === 'under' ? T[7] : t) || t;   // 유형 이름(알려진 것만 번역, 나머지는 그대로)
    const list = c.list.filter(x => !filter || x.t === filter).slice().reverse();
    let lastY = null;
    const rows = list.map(x => { const head = x.y !== lastY ? '<div style="margin-top:8px;border-bottom:1px solid #8a6a3a"><b>' + yr(x.y) + '</b></div>' : ''; lastY = x.y; return head + '<div style="padding:2px 0">' + (x.m ? x.m + ' · ' : '') + (x.h ? '<b>' + esc(x.h) + '</b> ' : '') + esc(x.s) + '</div>'; }).join('');
    openWin('📜 ' + T[0], '<div dir="' + (RTL ? 'rtl' : 'ltr') + '" style="background:' + PAPER + ';color:' + INK + ';padding:8px;border-radius:4px">' +
      '<p><button class="mini-btn" data-f="">' + T[4] + '</button> ' + types.map(t => '<button class="mini-btn" data-f="' + esc(t) + '">' + esc(tlab(t)) + '</button>').join(' ') + '</p>' +
      '<p><button class="mini-btn" id="ch-tl">▶ ' + T[1] + '</button> <button class="mini-btn" id="ch-card">⬇ ' + T[2] + '</button></p>' +
      '<canvas id="ch-cv" width="' + MAP_W + '" height="' + MAP_H + '" style="width:100%;max-width:' + MAP_W + 'px;display:none;border:1px solid #8a6a3a"></canvas>' +
      '<div style="max-height:46vh;overflow:auto">' + (rows || '<p>' + T[3] + '</p>') + '</div></div>', w => {
      w.querySelectorAll('[data-f]').forEach(b => b.addEventListener('click', () => { filter = b.dataset.f; chronWin(); }));
      const tl = w.querySelector('#ch-tl'); if (tl) tl.addEventListener('click', () => timelapse(w.querySelector('#ch-cv')));
      const cd = w.querySelector('#ch-card'); if (cd) cd.addEventListener('click', saveCard);
    });
  }

  /* ---- 지도 타임랩스 15~20초 ---- */
  let tlRun = 0;
  function timelapse(cv) {
    try {
      snapshot(true);
      const h = mapH(); if (!cv || !h.base) return;
      cv.style.display = 'block';
      const ctx = cv.getContext('2d'); const y0 = h.base_y || G.y, y1 = G.y;
      const id = ++tlRun, t0 = performance.now();
      const step = now => {
        if (id !== tlRun || !document.contains(cv)) return;
        const f = Math.min(1, (now - t0) / TIMELAPSE_MS), y = Math.round(y0 + (y1 - y0) * f);
        ctx.fillStyle = PAPER; ctx.fillRect(0, 0, MAP_W, MAP_H);
        drawMap(ctx, MAP_W, MAP_H, ownersAt(y), 0, 0);
        ctx.fillStyle = INK; ctx.font = 'bold 22px serif'; ctx.fillText(yr(y), 14, 30);
        if (f < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    } catch (err) { console.error('[chronicle1207]', err); }
  }

  /* ---- 요약 카드 PNG ---- */
  function saveCard() {
    try {
      snapshot(true);
      const cv = document.createElement('canvas'); cv.width = CARD_W; cv.height = CARD_H;
      const ctx = cv.getContext('2d');
      ctx.fillStyle = PAPER; ctx.fillRect(0, 0, CARD_W, CARD_H);
      ctx.strokeStyle = GOLD; ctx.lineWidth = 4; ctx.strokeRect(10, 10, CARD_W - 20, CARD_H - 20);
      ctx.fillStyle = INK; ctx.font = 'bold 34px serif'; ctx.fillText(T[0] + ' · ' + (G.p ? G.p.name : ''), 36, 62);
      ctx.font = '20px serif'; const h = mapH(); ctx.fillText(yr(h.base_y || G.y) + ' – ' + yr(G.y), 36, 94);
      drawMap(ctx, 420, 340, ownersAt(G.y), 36, 120);
      const list = chron().list.slice(-CARD_EVENTS).reverse();
      ctx.font = '18px serif'; let y = 150;
      for (const x of list) { ctx.fillText(yr(x.y) + '  ' + clip(x.h || x.s, 34), 480, y); y += 44; }
      const a = document.createElement('a'); a.download = 'chronicle_' + G.y + '.png'; a.href = cv.toDataURL('image/png'); a.click();
    } catch (err) { console.error('[chronicle1207]', err); }
  }

  /* ---- 단추 ---- */
  function mount() {
    try {
      let b = document.getElementById('ch1207');
      const g = document.getElementById('game');
      if (!b) {
        b = document.createElement('button'); b.id = 'ch1207'; b.className = 'mini-btn'; b.textContent = '📜 ' + T[0]; b.title = T[0];
        b.style.cssText = 'position:fixed;left:' + BTN_LEFT_PX + 'px;bottom:8px;z-index:30;';
        b.addEventListener('click', () => { filter = ''; chronWin(); });
        document.body.appendChild(b);
      }
      b.style.display = (g && !g.hidden && G && G.p) ? '' : 'none';
    } catch (err) { console.error('[chronicle1207]', err); }
  }

  /* ---- 걸기 ---- */
  if (typeof monthly === 'function') { const _m = monthly; monthly = function () { hookNews(); const r = _m.apply(this, arguments); snapshot(false); return r; }; }
  if (typeof refresh === 'function') { const _r = refresh; refresh = function () { const r = _r.apply(this, arguments); hookNews(); if (G && G.p && !mapH().base) snapshot(true); mount(); return r; }; }
  window.Chron1207 = { log, snapshot, ownersAt, chronWin, timelapse, saveCard };
})();
