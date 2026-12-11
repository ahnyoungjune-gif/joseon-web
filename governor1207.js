/* ==== governor1207.js (12/07 설계4 · 시스템 3): 태수·도원수 위임 AI — 1차 (18개 언어)
   내가 가진 고을마다 4대 방침(내정·군비·교역·과학)을 정해 두면, 달이 바뀔 때 스스로 고을당 한 가지씩 운영한다.
   안전장치: 국고 최소 잔액 아래로는 쓰지 않는다 · 건물을 헐지 않는다(헐기 코드 자체가 없음) · 월초 한 줄 보고.
   저장: G.governors (옛 저장에 없으면 기본값). 다른 새 루트 키는 만들지 않는다.
   game.js 는 고치지 않고 monthly 를 감싼다 (heroperk1203.js 방식). 글은 window.LANG(없으면 html lang, 그것도 없으면 ko) 로 고른다. */
(function () {
  'use strict';
  if (window.__GOV1207) return; window.__GOV1207 = true;

  /* ---- 상수 (매직 넘버 대신) ---- */
  const DEFAULT_RESERVE = 5000;        // 국고 최소 잔액 기본값(냥)
  const DRAFT_STEP = 100;              // 군비 방침: 한 번에 징병하는 수
  const DRAFT_MIND_MIN = 50;           // 이보다 민심이 낮으면 징병하지 않는다
  const DRAFT_POP_RATIO = 3;           // 징병 뒤에도 인구가 징병 수의 몇 배 이상 남아야 함 (기존 징병창과 같은 조건)
  const SOLDIER_POP_CAP = 0.05;        // 군비 방침 병력 상한: 인구의 5%
  const REPORT_MS = 5200;              // 월초 보고 표시 시간
  const BTN_CHECK_MS = 2000;           // 진입 단추 표시 점검 주기
  const POLICIES = {
    naejeong: { list: ['market', 'tavern', 'cloth', 'pharmacy', 'hospital', 'school'] },
    gunbi:    { list: ['dojo', 'workshop'], draft: true },
    gyoyeok:  { list: ['port', 'market', 'workshop', 'cloth'] },
    gwahak:   { list: ['academy', 'school', 'scilab'] }
  };
  const POLICY_KEYS = Object.keys(POLICIES);

  /* ---- 글 (18개 언어). pol = [내정, 군비, 교역, 과학], u = 돈 단위(게임 안 다른 글과 같게) ---- */
  const TX = {
    ko: { btn: '태수 위임', title: '태수 위임', sub: '달이 바뀔 때 맡긴 고을이 방침대로 한 가지씩 합니다. 국고 최소 잔액 아래로는 쓰지 않고, 건물은 헐지 않습니다.', res: '국고 최소 잔액', on: '맡김', none: '맡길 고을이 없다', etc: '기타', pol: ['내정', '군비', '교역', '과학'], rep: '태수 보고: 위임 {n}곳 · {l}', idle: '이번 달은 할 일이 없다(잔액 {r} 보전)', bld: '{c} {b} 건설', drf: '{c} 징병 {n}명', u: '냥' },
    en: { btn: 'Governors', title: 'Delegate to Governors', sub: 'When the month turns, delegated towns act on their policy, one task each. They never spend below the treasury reserve and never tear buildings down.', res: 'Treasury reserve', on: 'Delegate', none: 'No towns to delegate', etc: 'Other', pol: ['Domestic', 'Military', 'Trade', 'Science'], rep: 'Governor report: {n} towns delegated · {l}', idle: 'nothing to do this month (reserve {r} kept)', bld: '{c}: built {b}', drf: '{c}: drafted {n}', u: ' nyang' },
    ja: { btn: '太守委任', title: '太守に任せる', sub: '月が替わると、任せた町が方針どおりに一つずつ行います。国庫の最低残高を下回る支出はせず、建物は壊しません。', res: '国庫の最低残高', on: '任せる', none: '任せる町がない', etc: 'その他', pol: ['内政', '軍備', '交易', '科学'], rep: '太守報告：委任{n}か所・{l}', idle: '今月はやることなし（残高{r}を確保）', bld: '{c} {b}を建設', drf: '{c} 徴兵{n}人', u: '両' },
    'zh-CN': { btn: '太守委任', title: '委任太守', sub: '每逢月初，委任的城镇会按方针各做一件事。不会花到国库最低余额以下，也不会拆除建筑。', res: '国库最低余额', on: '委任', none: '没有可委任的城镇', etc: '其他', pol: ['内政', '军备', '贸易', '科学'], rep: '太守报告：委任{n}处 · {l}', idle: '本月无事可做（保留余额{r}）', bld: '{c} 建造{b}', drf: '{c} 征兵{n}人', u: '两' },
    'zh-TW': { btn: '太守委任', title: '委任太守', sub: '每逢月初，委任的城鎮會依方針各做一件事。不會花到國庫最低餘額以下，也不會拆除建築。', res: '國庫最低餘額', on: '委任', none: '沒有可委任的城鎮', etc: '其他', pol: ['內政', '軍備', '貿易', '科學'], rep: '太守報告：委任{n}處 · {l}', idle: '本月無事可做（保留餘額{r}）', bld: '{c} 建造{b}', drf: '{c} 徵兵{n}人', u: '兩' },
    es: { btn: 'Gobernadores', title: 'Delegar en gobernadores', sub: 'Al cambiar el mes, las ciudades delegadas actúan según su política, una tarea cada una. Nunca gastan por debajo de la reserva del tesoro ni derriban edificios.', res: 'Reserva del tesoro', on: 'Delegar', none: 'No hay ciudades que delegar', etc: 'Otras', pol: ['Interior', 'Militar', 'Comercio', 'Ciencia'], rep: 'Informe de gobernadores: {n} ciudades · {l}', idle: 'nada que hacer este mes (reserva {r} intacta)', bld: '{c}: construido {b}', drf: '{c}: reclutados {n}', u: ' nyang' },
    pt: { btn: 'Governadores', title: 'Delegar a governadores', sub: 'Na virada do mês, as cidades delegadas agem conforme a política, uma tarefa cada. Nunca gastam abaixo da reserva do tesouro nem demolem edifícios.', res: 'Reserva do tesouro', on: 'Delegar', none: 'Nenhuma cidade para delegar', etc: 'Outras', pol: ['Interno', 'Militar', 'Comércio', 'Ciência'], rep: 'Relatório dos governadores: {n} cidades · {l}', idle: 'nada a fazer neste mês (reserva {r} mantida)', bld: '{c}: construído {b}', drf: '{c}: recrutados {n}', u: ' nyang' },
    de: { btn: 'Statthalter', title: 'An Statthalter delegieren', sub: 'Zum Monatswechsel erledigen die übertragenen Städte je eine Aufgabe nach ihrer Politik. Sie geben nie unter die Staatskassen-Reserve aus und reißen keine Gebäude ab.', res: 'Reserve der Staatskasse', on: 'Übertragen', none: 'Keine Städte zum Übertragen', etc: 'Sonstige', pol: ['Inneres', 'Militär', 'Handel', 'Wissenschaft'], rep: 'Statthalterbericht: {n} Städte · {l}', idle: 'diesen Monat nichts zu tun (Reserve {r} bleibt)', bld: '{c}: {b} gebaut', drf: '{c}: {n} ausgehoben', u: ' Nyang' },
    fr: { btn: 'Gouverneurs', title: 'Déléguer aux gouverneurs', sub: 'Au changement de mois, les villes déléguées agissent selon leur politique, une tâche chacune. Elles ne dépensent jamais sous la réserve du trésor et ne démolissent aucun bâtiment.', res: 'Réserve du trésor', on: 'Déléguer', none: 'Aucune ville à déléguer', etc: 'Autres', pol: ['Intérieur', 'Militaire', 'Commerce', 'Science'], rep: 'Rapport des gouverneurs : {n} villes · {l}', idle: 'rien à faire ce mois-ci (réserve {r} conservée)', bld: '{c} : {b} construit', drf: '{c} : {n} recrutés', u: ' nyang' },
    ru: { btn: 'Наместники', title: 'Поручить наместникам', sub: 'В начале месяца поручённые города делают по одному делу согласно политике. Они не тратят ниже резерва казны и не разрушают здания.', res: 'Резерв казны', on: 'Поручить', none: 'Нет городов для поручения', etc: 'Прочие', pol: ['Внутренняя', 'Военная', 'Торговля', 'Наука'], rep: 'Отчёт наместников: городов {n} · {l}', idle: 'в этом месяце дел нет (резерв {r} сохранён)', bld: '{c}: построено {b}', drf: '{c}: призвано {n}', u: ' нян' },
    vi: { btn: 'Thái thú', title: 'Giao cho thái thú', sub: 'Khi sang tháng, các thành được giao sẽ làm mỗi nơi một việc theo chính sách. Không bao giờ chi xuống dưới mức dự trữ ngân khố và không phá công trình.', res: 'Dự trữ ngân khố', on: 'Giao', none: 'Không có thành để giao', etc: 'Khác', pol: ['Nội trị', 'Quân bị', 'Thương mại', 'Khoa học'], rep: 'Báo cáo thái thú: {n} thành · {l}', idle: 'tháng này không có việc (giữ dự trữ {r})', bld: '{c}: đã xây {b}', drf: '{c}: tuyển {n} lính', u: ' 兩' },
    id: { btn: 'Gubernur', title: 'Serahkan ke gubernur', sub: 'Saat bulan berganti, kota yang diserahkan menjalankan satu tugas sesuai kebijakan. Tidak pernah membelanjakan di bawah cadangan kas negara dan tidak membongkar bangunan.', res: 'Cadangan kas negara', on: 'Serahkan', none: 'Tidak ada kota untuk diserahkan', etc: 'Lainnya', pol: ['Dalam negeri', 'Militer', 'Dagang', 'Sains'], rep: 'Laporan gubernur: {n} kota · {l}', idle: 'tidak ada tugas bulan ini (cadangan {r} aman)', bld: '{c}: membangun {b}', drf: '{c}: merekrut {n}', u: ' nyang' },
    tr: { btn: 'Valiler', title: 'Valilere devret', sub: 'Ay dönünce devredilen şehirler politikalarına göre birer iş yapar. Hazine rezervinin altına asla harcamaz, bina yıkmaz.', res: 'Hazine rezervi', on: 'Devret', none: 'Devredilecek şehir yok', etc: 'Diğer', pol: ['İç işler', 'Askerî', 'Ticaret', 'Bilim'], rep: 'Vali raporu: {n} şehir · {l}', idle: 'bu ay yapılacak iş yok (rezerv {r} korundu)', bld: '{c}: {b} inşa edildi', drf: '{c}: {n} asker alındı', u: ' nyang' },
    pl: { btn: 'Namiestnicy', title: 'Przekaż namiestnikom', sub: 'Na przełomie miesiąca przekazane miasta wykonują po jednym zadaniu zgodnie z polityką. Nigdy nie wydają poniżej rezerwy skarbca i nie burzą budynków.', res: 'Rezerwa skarbca', on: 'Przekaż', none: 'Brak miast do przekazania', etc: 'Inne', pol: ['Wewnętrzna', 'Wojskowa', 'Handel', 'Nauka'], rep: 'Raport namiestników: {n} miast · {l}', idle: 'w tym miesiącu nic do zrobienia (rezerwa {r} zachowana)', bld: '{c}: zbudowano {b}', drf: '{c}: zaciągnięto {n}', u: ' nyang' },
    it: { btn: 'Governatori', title: 'Delega ai governatori', sub: 'Al cambio del mese, le città delegate agiscono secondo la politica, un compito ciascuna. Non spendono mai sotto la riserva del tesoro e non demoliscono edifici.', res: 'Riserva del tesoro', on: 'Delega', none: 'Nessuna città da delegare', etc: 'Altre', pol: ['Interni', 'Militare', 'Commercio', 'Scienza'], rep: 'Rapporto dei governatori: {n} città · {l}', idle: 'niente da fare questo mese (riserva {r} mantenuta)', bld: '{c}: costruito {b}', drf: '{c}: reclutati {n}', u: ' nyang' },
    uk: { btn: 'Намісники', title: 'Доручити намісникам', sub: 'На початку місяця доручені міста виконують по одній справі за політикою. Вони не витрачають нижче резерву скарбниці й не руйнують будівлі.', res: 'Резерв скарбниці', on: 'Доручити', none: 'Немає міст для доручення', etc: 'Інші', pol: ['Внутрішня', 'Військова', 'Торгівля', 'Наука'], rep: 'Звіт намісників: міст {n} · {l}', idle: 'цього місяця справ немає (резерв {r} збережено)', bld: '{c}: збудовано {b}', drf: '{c}: призвано {n}', u: ' нян' },
    th: { btn: 'ผู้ว่าเมือง', title: 'มอบหมายผู้ว่าเมือง', sub: 'เมื่อขึ้นเดือนใหม่ เมืองที่มอบหมายจะทำงานตามนโยบายเมืองละหนึ่งอย่าง จะไม่ใช้เงินต่ำกว่าเงินสำรองคลังและไม่รื้ออาคาร', res: 'เงินสำรองคลัง', on: 'มอบหมาย', none: 'ไม่มีเมืองให้มอบหมาย', etc: 'อื่น ๆ', pol: ['ภายใน', 'การทหาร', 'การค้า', 'วิทยาศาสตร์'], rep: 'รายงานผู้ว่าเมือง: {n} เมือง · {l}', idle: 'เดือนนี้ไม่มีงาน (คงเงินสำรอง {r})', bld: '{c}: สร้าง{b}', drf: '{c}: เกณฑ์ทหาร {n}', u: ' นยัง' },
    ar: { btn: 'الولاة', title: 'التفويض إلى الولاة', sub: 'عند تغيّر الشهر تقوم المدن المفوَّضة بمهمة واحدة وفق سياستها. لا تنفق أبدًا دون احتياطي الخزينة ولا تهدم المباني.', res: 'احتياطي الخزينة', on: 'تفويض', none: 'لا توجد مدن للتفويض', etc: 'أخرى', pol: ['الداخلية', 'العسكرية', 'التجارة', 'العلوم'], rep: 'تقرير الولاة: {n} مدن · {l}', idle: 'لا شيء لفعله هذا الشهر (الاحتياطي {r} محفوظ)', bld: '{c}: بُني {b}', drf: '{c}: جُنّد {n}', u: ' نيانغ' }
  };
  const lang = () => { let l = ''; try { l = window.LANG || document.documentElement.lang || 'ko'; } catch (e) { l = 'ko'; } return TX[l] ? l : (TX[String(l).split('-')[0]] ? String(l).split('-')[0] : 'en'); };
  const tx = () => TX[lang()] || TX.en;
  const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => (o && o[k] != null ? o[k] : ''));

  /* ---- 저장 기본값 채우기 (null 검사) ---- */
  function ensure() {
    if (typeof G === 'undefined' || !G) return null;
    let g = G.governors;
    if (!g || typeof g !== 'object') g = G.governors = {};
    if (typeof g.reserve !== 'number' || g.reserve < 0) g.reserve = DEFAULT_RESERVE;
    if (!g.cities || typeof g.cities !== 'object') g.cities = {};
    if (typeof g.report !== 'string') g.report = '';
    return g;
  }
  const ownedCities = () => { try { return typeof owned === 'function' ? owned() : []; } catch (e) { return []; } };

  /* 권역 묶기: 조선은 8도(c.prov), 그 밖은 c.region → c.prov → 기타 */
  function regionOf(c) { return c.prov || c.region || tx().etc; }
  function regions() {
    const out = {};
    for (const c of ownedCities()) (out[regionOf(c)] = out[regionOf(c)] || []).push(c);
    return out;
  }

  /* ---- 방침 하나를 한 고을에 적용: 한 달에 한 가지. 쓴 것이 있으면 문장, 없으면 null ---- */
  function canBuild(c, id, p, reserve) {
    if (typeof BUILD_COST === 'undefined' || !BUILD_COST[id] || !c.bld || c.bld.includes(id)) return false;
    if (id === 'port' && !c.port) return false;
    if (typeof BUILD_REQ !== 'undefined' && BUILD_REQ[id] && !(p.techs || []).includes(BUILD_REQ[id])) return false;
    return p.money - BUILD_COST[id] >= reserve;
  }
  function build(c, id, p) {   // buildWin 의 짓기 단추와 같은 효과
    p.money -= BUILD_COST[id]; c.bld.push(id);
    const fx = (typeof BUILD_FX !== 'undefined' && BUILD_FX[id]) || {};
    for (const k of Object.keys(fx)) c[k] = Math.max(0, Math.min(100, (c[k] || 0) + fx[k]));
    if (typeof UI !== 'undefined' && UI) UI.layout = null;
    const nm = (typeof BUILD !== 'undefined' && BUILD[id] && BUILD[id].n) || id;
    return fill(tx().bld, { c: c.name, b: nm });
  }
  function applyPolicy(c, key, g) {
    const pol = POLICIES[key], p = G.p; if (!pol || !p) return null;
    for (const id of pol.list) if (canBuild(c, id, p, g.reserve)) return build(c, id, p);
    if (pol.draft && c.mind >= DRAFT_MIND_MIN && c.pop >= DRAFT_STEP * DRAFT_POP_RATIO
        && c.soldiers < c.pop * SOLDIER_POP_CAP && p.money - DRAFT_STEP >= g.reserve) {
      p.money -= DRAFT_STEP; c.soldiers += DRAFT_STEP; c.pop -= DRAFT_STEP;
      c.mind = Math.max(0, c.mind - DRAFT_STEP / 250);   // 기존 징병창과 같은 민심 하락
      return fill(tx().drf, { c: c.name, n: DRAFT_STEP });
    }
    return null;
  }

  /* ---- 월초 자동 운영 ---- */
  function run() {
    const g = ensure(); if (!g) return '';
    const T = tx(), done = [];
    for (const c of ownedCities()) {
      const set = g.cities[c.id]; if (!set || !set.on || !POLICIES[set.policy]) continue;
      try { const r = applyPolicy(c, set.policy, g); if (r) done.push(r); } catch (e) { console.error('governor1207', e); }
    }
    const n = Object.values(g.cities).filter(s => s && s.on).length;
    const list = done.length ? done.join(', ') : fill(T.idle, { r: g.reserve + T.u });
    g.report = n ? fill(T.rep, { n, l: list }) : '';
    if (g.report && typeof toast === 'function') toast(g.report, REPORT_MS);
    if (g.report && window.Chron1207 && typeof Chron1207.log === 'function') { try { Chron1207.log({ year: G.y, month: G.m, type: 'governor', title: T.btn, summary: g.report }); } catch (e) {} }
    return g.report;
  }

  /* ---- 설정창 ---- */
  function setPolicy(id, policy, on) {
    const g = ensure(); if (!g || !POLICIES[policy]) return false;
    g.cities[id] = { policy, on: !!on }; return true;
  }
  function open() {
    const g = ensure(); if (!g || typeof openWin !== 'function') return;
    const T = tx(), rg = regions(), esc2 = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
    const rows = Object.keys(rg).map(r => `<tr><th colspan="3" style="text-align:left">${esc2(r)}</th></tr>` + rg[r].map(c => {
      const s = g.cities[c.id] || { policy: 'naejeong', on: false };
      return `<tr><td>${esc2(c.name)}</td><td><select data-p="${c.id}">${POLICY_KEYS.map((k, i) => `<option value="${k}"${s.policy === k ? ' selected' : ''}>${esc2(T.pol[i])}</option>`).join('')}</select></td><td><label><input type="checkbox" data-o="${c.id}"${s.on ? ' checked' : ''}> ${esc2(T.on)}</label></td></tr>`;
    }).join('')).join('');
    openWin(T.title, `<p class="sub">${esc2(T.sub)}</p>
      <p>${esc2(T.res)} <input type="number" id="gov-res" min="0" step="500" value="${g.reserve}" style="width:7em">${esc2(T.u)}</p>
      <table class="tbl">${rows || `<tr><td>${esc2(T.none)}</td></tr>`}</table>`, w => {
      const sync = id => { const sel = w.querySelector(`[data-p="${id}"]`), ck = w.querySelector(`[data-o="${id}"]`); if (sel && ck) setPolicy(id, sel.value, ck.checked); };
      w.querySelectorAll('[data-p],[data-o]').forEach(el => el.addEventListener('change', () => sync(el.dataset.p || el.dataset.o)));
      const res = w.querySelector('#gov-res'); if (res) res.addEventListener('change', () => { const v = Math.max(0, parseInt(res.value, 10) || 0); g.reserve = v; });
    });
  }

  /* ---- 연결: monthly 를 감싼다 (비동기여도 끝난 뒤에 실행) ---- */
  if (typeof monthly === 'function') {
    const _mo = monthly;
    window.monthly = monthly = function () {
      const out = _mo.apply(this, arguments);
      const post = () => { try { run(); } catch (e) { console.error('governor1207', e); } };
      if (out && typeof out.then === 'function') return out.then(v => { post(); return v; });
      post(); return out;
    };
  }

  /* ---- 진입 단추: 게임이 시작돼 내 고을이 있을 때만 보인다 ---- */
  function mountButton() {
    if (!document.body) return;
    const b = document.createElement('button');
    b.id = 'gov1207-btn'; b.textContent = tx().btn;
    b.style.cssText = 'position:fixed;left:8px;top:124px;z-index:40;display:none;padding:4px 10px;font-size:12px;opacity:.9;cursor:pointer';
    b.addEventListener('click', open); document.body.appendChild(b);
    setInterval(() => { let show = false; try { show = typeof G !== 'undefined' && !!G && !!G.p && ownedCities().length > 0; } catch (e) {} b.style.display = show ? '' : 'none'; b.textContent = tx().btn; }, BTN_CHECK_MS);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountButton); else mountButton();
  window.Governor1207 = { open, run, setPolicy, regions, POLICIES, ensure, TX };
})();
