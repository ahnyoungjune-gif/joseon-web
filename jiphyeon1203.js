/* jiphyeon1203.js — 한양 집현전: 나라 연구 목표를 여기서 정한다 (1203 사용자 결정)
 * - 한양에 집현전(jiphyeon) 건물이 늘 있다 (새 판·불러온 판 모두)
 * - 나라 연구 목표 G.nrt 를 따로 둔다. 매달 나라 연구력(nationalResearch)은 G.nrt 로만 간다
 *   (전: 개인 연구 목표 G.rt 와 같이 썼다). 집현전에서 정하기 전(G.nrt 없음)에는 옛 동작대로 G.rt 를 따라간다
 * - 개인 연구(서원 「연구」)는 G.rt 그대로
 * 웹(index.html·index_XX)과 체험판(index_XX) 같은 파일. 게임 파일(game*.js)·citypatch·timeheroes 뒤에 읽는다.
 */
(function () {
  'use strict';
  if (typeof G === 'undefined' || typeof TECH === 'undefined' || typeof monthlyResearch !== 'function') return;

  const ID = 'jiphyeon', CAPITAL = 'hanyang';
  const MAX_STEPS = 20;   // 한 달에 끝낼 수 있는 기술 수 상한 (웹 monthlyResearch 와 같음)

  /* ---------- 글 (UI 글은 짧게) ---------- */
  const LANG = (document.documentElement.lang || 'ko').toLowerCase();
  const TXT = {
    ko: { n: '집현전', d: '나라 연구를 정하는 곳', act: '나라 연구 정하기', win: '집현전 · 나라 연구', pow: '나라 연구력 월', cur: '나라 연구', none: '안 정함 — 내 연구 목표를 따라감', set: '나라 연구', zero: '영지가 없어 나라 연구력 0', mine: '내 연구', hint: '나라 연구는 한양 집현전에서 정한다' },
    en: { n: 'Jiphyeonjeon', d: 'Sets national research', act: 'Set national research', win: 'Jiphyeonjeon · National Research', pow: 'National research / month', cur: 'National research', none: 'Not set — follows my research', set: 'National research', zero: 'No fiefs: national research 0', mine: 'My research', hint: 'National research is set at Jiphyeonjeon in Hanyang' },
    ja: { n: '集賢殿', d: '国の研究を決める所', act: '国の研究を決める', win: '集賢殿 · 国の研究', pow: '国の研究力 月', cur: '国の研究', none: '未設定 — 自分の研究に従う', set: '国の研究', zero: '領地なし: 国の研究力 0', mine: '自分の研究', hint: '国の研究は漢陽の集賢殿で決める' },
    'zh-cn': { n: '集贤殿', d: '决定国家研究', act: '决定国家研究', win: '集贤殿 · 国家研究', pow: '国家研究力 每月', cur: '国家研究', none: '未设定 — 跟随个人研究', set: '国家研究', zero: '无领地: 国家研究力 0', mine: '个人研究', hint: '国家研究在汉阳集贤殿决定' },
    'zh-tw': { n: '集賢殿', d: '決定國家研究', act: '決定國家研究', win: '集賢殿 · 國家研究', pow: '國家研究力 每月', cur: '國家研究', none: '未設定 — 跟隨個人研究', set: '國家研究', zero: '無領地: 國家研究力 0', mine: '個人研究', hint: '國家研究在漢陽集賢殿決定' }
  };
  const MORE = {   // [이름, 설명, 행동, 창, 연구력, 현재, 안정함, 정함, 영지없음, 내연구, 안내]
    de: ['Jiphyeonjeon', 'Legt die Staatsforschung fest', 'Staatsforschung festlegen', 'Jiphyeonjeon · Staatsforschung', 'Staatsforschung / Monat', 'Staatsforschung', 'Nicht festgelegt — folgt meiner Forschung', 'Staatsforschung', 'Keine Lehen: Staatsforschung 0', 'Meine Forschung', 'Die Staatsforschung wird im Jiphyeonjeon in Hanyang festgelegt'],
    es: ['Jiphyeonjeon', 'Fija la investigación nacional', 'Fijar investigación nacional', 'Jiphyeonjeon · Investigación nacional', 'Investigación nacional / mes', 'Investigación nacional', 'Sin fijar — sigue mi investigación', 'Investigación nacional', 'Sin feudos: investigación nacional 0', 'Mi investigación', 'La investigación nacional se fija en el Jiphyeonjeon de Hanyang'],
    fr: ['Jiphyeonjeon', 'Fixe la recherche nationale', 'Fixer la recherche nationale', 'Jiphyeonjeon · Recherche nationale', 'Recherche nationale / mois', 'Recherche nationale', 'Non fixée — suit ma recherche', 'Recherche nationale', 'Aucun fief : recherche nationale 0', 'Ma recherche', 'La recherche nationale se fixe au Jiphyeonjeon de Hanyang'],
    it: ['Jiphyeonjeon', 'Stabilisce la ricerca nazionale', 'Stabilisci ricerca nazionale', 'Jiphyeonjeon · Ricerca nazionale', 'Ricerca nazionale / mese', 'Ricerca nazionale', 'Non impostata — segue la mia ricerca', 'Ricerca nazionale', 'Nessun feudo: ricerca nazionale 0', 'La mia ricerca', 'La ricerca nazionale si stabilisce allo Jiphyeonjeon di Hanyang'],
    pt: ['Jiphyeonjeon', 'Define a pesquisa nacional', 'Definir pesquisa nacional', 'Jiphyeonjeon · Pesquisa nacional', 'Pesquisa nacional / mês', 'Pesquisa nacional', 'Não definida — segue minha pesquisa', 'Pesquisa nacional', 'Sem feudos: pesquisa nacional 0', 'Minha pesquisa', 'A pesquisa nacional é definida no Jiphyeonjeon de Hanyang'],
    pl: ['Jiphyeonjeon', 'Ustala badania państwowe', 'Ustal badania państwowe', 'Jiphyeonjeon · Badania państwowe', 'Badania państwowe / mies.', 'Badania państwowe', 'Nie ustalono — idzie za moimi badaniami', 'Badania państwowe', 'Brak lenn: badania państwowe 0', 'Moje badania', 'Badania państwowe ustala się w Jiphyeonjeon w Hanyang'],
    ru: ['Чипхёнджон', 'Задаёт государственные исследования', 'Задать гос. исследования', 'Чипхёнджон · Гос. исследования', 'Гос. исследования / мес.', 'Гос. исследования', 'Не задано — идёт за моими исследованиями', 'Гос. исследования', 'Нет владений: гос. исследования 0', 'Мои исследования', 'Гос. исследования задаются в Чипхёнджоне в Ханъяне'],
    uk: ['Чіпхьонджон', 'Задає державні дослідження', 'Задати держ. дослідження', 'Чіпхьонджон · Держ. дослідження', 'Держ. дослідження / міс.', 'Держ. дослідження', 'Не задано — йде за моїми дослідженнями', 'Держ. дослідження', 'Немає володінь: держ. дослідження 0', 'Мої дослідження', 'Держ. дослідження задаються в Чіпхьонджоні в Ханяні'],
    tr: ['Jiphyeonjeon', 'Devlet araştırmasını belirler', 'Devlet araştırmasını belirle', 'Jiphyeonjeon · Devlet araştırması', 'Devlet araştırması / ay', 'Devlet araştırması', 'Belirlenmedi — benim araştırmamı izler', 'Devlet araştırması', 'Tımar yok: devlet araştırması 0', 'Araştırmam', 'Devlet araştırması Hanyang’daki Jiphyeonjeon’da belirlenir'],
    id: ['Jiphyeonjeon', 'Menetapkan riset negara', 'Tetapkan riset negara', 'Jiphyeonjeon · Riset negara', 'Riset negara / bulan', 'Riset negara', 'Belum ditetapkan — mengikuti riset saya', 'Riset negara', 'Tanpa wilayah: riset negara 0', 'Riset saya', 'Riset negara ditetapkan di Jiphyeonjeon, Hanyang'],
    vi: ['Tập Hiền Điện', 'Định nghiên cứu quốc gia', 'Định nghiên cứu quốc gia', 'Tập Hiền Điện · Nghiên cứu quốc gia', 'Nghiên cứu quốc gia / tháng', 'Nghiên cứu quốc gia', 'Chưa định — theo nghiên cứu của tôi', 'Nghiên cứu quốc gia', 'Không có lãnh địa: nghiên cứu quốc gia 0', 'Nghiên cứu của tôi', 'Nghiên cứu quốc gia được định tại Tập Hiền Điện ở Hanyang'],
    th: ['จิบฮย็อนจ็อน', 'กำหนดงานวิจัยของชาติ', 'กำหนดงานวิจัยของชาติ', 'จิบฮย็อนจ็อน · งานวิจัยของชาติ', 'กำลังวิจัยของชาติ / เดือน', 'งานวิจัยของชาติ', 'ยังไม่กำหนด — ตามงานวิจัยของฉัน', 'งานวิจัยของชาติ', 'ไม่มีดินแดน: กำลังวิจัยของชาติ 0', 'งานวิจัยของฉัน', 'งานวิจัยของชาติกำหนดที่จิบฮย็อนจ็อนในฮันยาง'],
    ar: ['جيبهيونجون', 'يحدد بحث الدولة', 'تحديد بحث الدولة', 'جيبهيونجون · بحث الدولة', 'بحث الدولة / شهر', 'بحث الدولة', 'غير محدد — يتبع بحثي', 'بحث الدولة', 'لا إقطاعات: بحث الدولة 0', 'بحثي', 'يُحدَّد بحث الدولة في جيبهيونجون في هانيانغ']
  };
  const KEYS = ['n', 'd', 'act', 'win', 'pow', 'cur', 'none', 'set', 'zero', 'mine', 'hint'];
  for (const [k, arr] of Object.entries(MORE)) { TXT[k] = {}; KEYS.forEach((key, i) => { TXT[k][key] = arr[i]; }); }
  const T = TXT[LANG] || TXT[LANG.slice(0, 2)] || TXT.en;
  // 12/11 설계4: 「~2M」 약어 대신 풀어 쓴 「약 2달」(언어별, 새 8개 언어는 영어)
  const MO = {
    ko: n => `약 ${n}달`, ja: n => `約${n}か月`, 'zh-cn': n => `约${n}个月`, 'zh-tw': n => `約${n}個月`,
    en: n => n === 1 ? 'about 1 month' : `about ${n} months`, de: n => n === 1 ? 'etwa 1 Monat' : `etwa ${n} Monate`,
    es: n => n === 1 ? 'alrededor de 1 mes' : `unos ${n} meses`, fr: n => `environ ${n} mois`, it: n => n === 1 ? 'circa 1 mese' : `circa ${n} mesi`,
    pt: n => n === 1 ? 'cerca de 1 mês' : `cerca de ${n} meses`,
    pl: n => `około ${n} ${n === 1 ? 'miesiąca' : 'miesięcy'}`,
    ru: n => { const a = n % 10, b = n % 100; return `около ${n} ${a === 1 && b !== 11 ? 'месяца' : 'месяцев'}`; },
    uk: n => { const a = n % 10, b = n % 100; return `близько ${n} ${a === 1 && b !== 11 ? 'місяця' : 'місяців'}`; },
    tr: n => `yaklaşık ${n} ay`, id: n => `sekitar ${n} bulan`, vi: n => `khoảng ${n} tháng`, th: n => `ประมาณ ${n} เดือน`,
    ar: n => n === 1 ? 'نحو شهر واحد' : n === 2 ? 'نحو شهرين' : n <= 10 ? `نحو ${n} أشهر` : `نحو ${n} شهرًا`
  };
  const moTxt = n => (MO[LANG] || MO[LANG.slice(0, 2)] || MO.en)(n);
  const esc2 = s => String(s == null ? '' : s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

  /* ---------- 건물 등록 (2D 모양은 서원과 같게, 3D 는 spr 로 서원 모형) ---------- */
  if (typeof BUILD !== 'undefined' && !BUILD[ID]) {
    const base = BUILD.academy || {};
    BUILD[ID] = Object.assign({}, base, { n: T.n, spr: 'academy', inn: 'academy', d: T.d, w: (base.w || 2) * 1.15, h: (base.h || 28) + 4, rc: '#2f3d5a' });
  }

  /* ---------- 한양에 집현전 넣기 + 옛 저장 옮기기 ---------- */
  function ensure() {
    if (!G || !G.cities) return;
    const c = G.cities[CAPITAL];
    if (c && Array.isArray(c.bld) && !c.bld.includes(ID)) c.bld.push(ID);
    if (G.nrt === undefined) G.nrt = null;   // 정하기 전까지는 내 연구 목표(G.rt)를 따라간다 (옛 동작 그대로)
  }
  window.Jiphyeon1203 = { ensure, T };
  if (typeof migrateBld === 'function') {
    const _mb = migrateBld;
    window.migrateBld = function () { const r = _mb.apply(this, arguments); try { ensure(); } catch (e) { console.error('[jiphyeon]', e); } return r; };
  }
  // 새 판: 첫 달 넘김·화면 갱신 때 보장 (refresh 는 자주 불리므로 가볍게)
  if (typeof refresh === 'function') {
    const _rf = refresh;
    window.refresh = function () { try { if (G && G.cities && G.cities[CAPITAL] && (!G.cities[CAPITAL].bld.includes(ID) || G.nrt === undefined)) ensure(); } catch (e) {} return _rf.apply(this, arguments); };
  }

  /* ---------- 매달 나라 연구: G.nrt 로만 ---------- */
  const _mr = monthlyResearch;
  window.monthlyResearch = function () {
    if (!G || !G.p) return;
    ensure();
    if (!G.nrt) return _mr.apply(this, arguments);   // 아직 안 정함: 옛 동작
    const mine = G.rt;
    G.rt = G.nrt;                       // 원래 함수가 G.rt 를 쓰므로 잠깐 바꿔 끼운다
    try { _mr.apply(this, arguments); }
    finally {
      G.nrt = G.rt; G.rt = mine;
      // 나라 연구가 내 연구 목표를 먼저 끝냈으면 내 목표도 다음 것으로
      if (G.rt && G.p.techs.includes(G.rt) && typeof nextTarget === 'function' && TECH[G.rt]) nextTarget(TECH[G.rt]);
    }
  };

  /* ---------- 집현전 창 ---------- */
  let TAB = null;
  function natResWin() {
    ensure();
    const p = G.p;
    const fields = (typeof TFIELDS !== 'undefined' ? TFIELDS : []).map(f => [f[0], f[1]]);
    const tabs = fields.concat([['sp', '★']]);
    if (!TAB) TAB = (typeof RTAB !== 'undefined' && RTAB) || (fields[0] && fields[0][0]) || 'sp';
    const list = TAB === 'sp' ? TECHS.filter(t => t.sp) : ((CHAINS[TAB] || []).map(id => TECH[id]).filter(Boolean));
    const np = nationalResearch();
    const tgt = G.nrt && TECH[G.nrt];
    const st = t => p.techs.includes(t.id) ? 'done' : techAvailable(p, t) ? 'av' : 'lock';
    const pct = t => Math.min(100, (p.research[t.id] || 0) / techCost(t) * 100);
    const months = t => np > 0 ? Math.max(1, Math.ceil((techCost(t) - (p.research[t.id] || 0)) / np)) : null;
    openWin(T.win, `<p class="sub">${T.pow} <b>${np}</b>${np > 0 ? '' : ` · ${T.zero}`}</p>
      <div class="rt-target">${tgt ? `${T.cur}: <b>${esc2(tgt.n)}</b> <span class="bar"><i style="width:${pct(tgt)}%"></i></span> ${Math.round(p.research[tgt.id] || 0)}/${techCost(tgt)}${months(tgt) ? ` · ${moTxt(months(tgt))}` : ''}` : T.none}</div>
      <div class="rtabs">${tabs.map(([id, n]) => { const ch = id === 'sp' ? TECHS.filter(t => t.sp) : (CHAINS[id] || []).map(x => TECH[x]).filter(Boolean); const d = ch.filter(t => p.techs.includes(t.id)).length; return `<button class="rtab${TAB === id ? ' on' : ''}" data-tab="${id}">${n}<small>${d}/${ch.length}</small></button>`; }).join('')}</div>
      <div class="rgrid">${list.map(t => { const s = st(t); const m = s === 'av' ? months(t) : null; return `<button class="rchip ${s}${G.nrt === t.id ? ' tgt' : ''}" data-t="${t.id}"${s === 'lock' ? ' disabled' : ''} title="${esc2(t.d)}"><span>${esc2(t.n)}</span><small>${typeof ERA_N !== 'undefined' ? ERA_N[t.t] : ''}${m ? ` · ${moTxt(m)}` : s === 'done' ? ' · ✓' : ''}</small></button>`; }).join('')}</div>`,
      w => {
        w.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => { TAB = b.dataset.tab; if (typeof sfx === 'function') sfx('click'); natResWin(); }));
        w.querySelectorAll('.rchip.av').forEach(b => b.addEventListener('click', () => { G.nrt = b.dataset.t; if (typeof sfx === 'function') sfx('click'); if (typeof toast === 'function') toast(`${T.set}: ${TECH[G.nrt].n}`); natResWin(); }));
      });
  }
  window.natResWin = natResWin;

  /* ---------- 건물 행동: 한양 집현전 ---------- */
  if (typeof bActions === 'function') {
    const _ba = bActions;
    window.bActions = function (id, c) {
      if (id === ID) return c && c.id === CAPITAL ? [{ l: T.act, fn: natResWin }] : [];
      return _ba.apply(this, arguments);
    };
  }
  if (typeof bDesc === 'function') {
    const _bd = bDesc;
    window.bDesc = function (id, c) {
      if (id !== ID) return _bd.apply(this, arguments);
      const t = G && G.nrt && TECH[G.nrt];
      return t ? `${T.cur}: ${t.n}` : T.d;
    };
  }
  if (typeof BLD_AMB !== 'undefined' && !BLD_AMB[ID]) BLD_AMB[ID] = 'pages';

  /* ---------- 서원 연구 창: 나라 연구 목표를 한 줄로 알려 준다 ---------- */
  if (typeof researchWin === 'function') {
    const _rw = researchWin;
    window.researchWin = function () {
      const r = _rw.apply(this, arguments);
      try {
        const wins = document.querySelectorAll('.rt-target');
        const box = wins[wins.length - 1];
        if (box && !box.parentNode.querySelector('.nrt-line')) {
          const t = G.nrt && TECH[G.nrt];
          const el = document.createElement('p'); el.className = 'note nrt-line';
          el.textContent = `${T.cur}: ${t ? t.n : '—'} · ${T.hint}`;
          box.parentNode.insertBefore(el, box);
        }
      } catch (e) {}
      return r;
    };
  }

  try { ensure(); } catch (e) {}
})();
