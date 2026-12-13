/* gongbang_owner1210.js — 설계4 12/10: 직업 「쩐주(전당포 주인)」 → 「공방 주인」. 안드로이드판·체험판 공통 한 파일.
   ※ 이 파일은 _tools_gbo1213/build.js 가 만든다(원본 _tools_gbo1213/gbo.src.js + 글 표 gbo_txt_base.json·tr/*.json). 손으로 고치지 말고 원본을 고친 뒤 다시 만든다.
   - 직업 id 는 'lender' 그대로(저장 호환). 이름·설명·능력치 경향은 이 파일이 PROFS 를 고친다(26개 언어 표 T).
   - 생산물 +15%: 곱하는 곳은 jobCraftBonus() 한 곳뿐. 옛 공방(craftWin)은 game*.js 의 만들기 확정 줄에서, 조립 공방(workshop1210.js)은 WS1210.onResult 에서 부른다(둘은 한 번에 하나만 돈다).
     소수점: 내림 + 남은 소수를 G.p.jobCraftFrac(1/1000개 단위 정수)에 모아 1개가 차면 더 준다 → 길게 보면 정확히 +15%.
   - 조립 공방 시작 조건: window.WS1210_OWNER(p) = (p.prof === 'lender') — 설계3 workshop1210.js 의 isOwner() 가 이 함수를 먼저 본다.
   - 옛 저장 이전: G.p.wsOwn1210 표지. 직업 일 진행(G.lq1209.jq.lender)을 마친 장 기준으로 새 장 길이에 맞춘다.
   - 공방 회사(이름·일꾼·월급·장부·월 수익·단계) 저장 키 G.p.wsCo. 3D판은 조립 공방 창 머리 단추, 안드로이드판(12/13)은 옛 공방 창(craftWin) 위 단추로 연다.
   - 12/13 직업 일 확대(두 판 공통): 주문 받기(G.p.wsCo.cm), 자재 흥정(G.p.wsCo.mn, 달마다 1번 재료비 깎기), 이름난 장인 모셔오기, 신용(G.p.wsCo.trust).
   - 12/13 회사 이름 규칙: 앞이름을 비워 두면 「성 + 가업(다달이 만들 물건)」으로 저절로 짓는다(언어마다 coAuto 꼴). 끝말은 단계·시대로 붙는다. 금칙어(WordFilter1211)는 받지 않는다. */
(function () {
  'use strict';
  if (typeof window === 'undefined' || window.__GBO1210) return; window.__GBO1210 = 1;
  const JOB = 'lender', RATE_PM = 150;            // 150/1000 = +15%
  const T = /*T*/null;
  const lang = () => { try { return window.LANG || 'ko'; } catch (e) { return 'ko'; } };
  const tx = k => { const a = T[lang()] || T.en || T.ko; return (a && a[k]) || (T.en && T.en[k]) || T.ko[k] || k; };
  const fill = (s, o) => { s = String(s); for (const k in o) s = s.split('{' + k + '}').join(o[k]); return s; };
  const isWsOwner = p => { try { p = p || (G && G.p); return !!(p && p.prof === JOB); } catch (e) { return false; } };
  const news = s => { try { G.news.push(s); } catch (e) { } };
  const ymOf = () => (G.y | 0) * 100 + (G.m | 0);
  const ymAdd = (ym, k) => { let y = Math.floor(ym / 100), m = ym % 100 + k; while (m > 12) { m -= 12; y++; } return y * 100 + m; };
  const rnd = () => Math.random();

  /* ---- 1. 직업 표(PROFS) 고치기: 이름·설명·고정 능력치·연구 분야. 옛 효과 moneyMul(시작 자금 5배)은 뺀다 ---- */
  function patchProf() {
    try {
      if (typeof PROFS === 'undefined') return false;
      const pf = PROFS.find(x => x.id === JOB); if (!pf) return false;
      const a = T[lang()] || T.en;
      pf.n = a.n || T.en.n; pf.d = a.d || T.en.d; pf.fixed = { cra: 60 }; pf.fields = ['craft', 'biz']; delete pf.moneyMul; pf.wsOwner = 1;
      return true;
    } catch (e) { return false; }
  }
  patchProf();

  /* ---- 2. 생산물 +15% (유일하게 곱하는 곳) + 자재 흥정 할인(재료비 돌려받기) ---- */
  function jobCraftBonus(n, t) {
    if (!isWsOwner() || !(n > 0)) return 0;
    const p = G.p, x = Math.floor(n) * RATE_PM + ((p.jobCraftFrac | 0) % 1000);
    const b = Math.floor(x / 1000); p.jobCraftFrac = x % 1000;
    if (b > 0) news(tx('bonus').split('{n}').join(b));
    try { ledgerAdd(t, n + b); } catch (e) { }
    try { mnRefund(t, n); } catch (e) { }
    return b;
  }
  /* 미리 보기(상태 안 바꿈): 지금 적립분까지 넣어 n 개가 몇 개가 되는지 */
  const jobCraftPreview = (n, frac) => { const x = Math.floor(n) * RATE_PM + ((frac == null ? ((G.p && G.p.jobCraftFrac) | 0) : frac) % 1000); return { total: n + Math.floor(x / 1000), frac: x % 1000 }; };

  /* ---- 3. 조립 공방 연결(3D판): 시작 조건 + 납품 결과 ---- */
  window.WS1210_OWNER = p => isWsOwner(p);
  function hookWs() {
    const W = window.WS1210; if (!W || W.__gbo) return; W.__gbo = 1;
    const prev = W.onResult;
    W.onResult = function (out) {
      try { if (typeof prev === 'function') prev(out); } catch (e) { }
      try {
        if (!out || !out.product || !isWsOwner()) return;
        const t = findTechByProd(out.product);
        const b = jobCraftBonus(out.made, t);
        if (b > 0) { G.p.prods[out.product] = (G.p.prods[out.product] || 0) + b; out.bonus = b; }
      } catch (e) { console.error('gbo1210', e); }
    };
  }
  function findTechByProd(nm) { try { for (const id of (G.p.techs || [])) { const t = TECH[id]; if (t && t.prod && t.prod.n === nm) return t; } } catch (e) { } return null; }

  /* ---- 4. 옛 저장 이전 ---- */
  const OLD_CH = 11, NEW_CH = 11, V1_CH = 4;   // 옛 쩐주: 장마다 10+1개 → 새 공방 주인도 10+1개(1210b). 1210a 판은 3+1개였음
  /* 1210a 판(장마다 4개)으로 이미 옮겨졌거나 새로 시작한 저장: 마친 장 수 × 11 로 다시 맞춘다(진행 중 직업 일감은 비움) */
  function remapV1(g) {
    const rec = g.p.wsOwn1210; if (!rec || rec.per === NEW_CH) return;
    try {
      const s = g.lq1209, n = s && s.jq ? (s.jq[JOB] | 0) : 0;
      if (n > 0) {
        const ch = Math.min(10, Math.floor(n / V1_CH)); s.jq[JOB] = ch * NEW_CH; rec.jqV1 = n; rec.jqNew = ch * NEW_CH;
        if (Array.isArray(s.act)) s.act = s.act.filter(a => !(a && a.lane === 'job'));
      }
    } catch (e) { rec.err = String(e); }
    rec.per = NEW_CH;
  }
  function migrate(g, quiet) {
    if (!g || !g.p || g.p.prof !== JOB) return null;
    if (g.p.wsOwn1210) { remapV1(g); return null; }
    const rec = { v: 2, per: NEW_CH, y: g.y, m: g.m, old: 1 };
    try {
      const s = g.lq1209;
      if (s && s.jq && (s.jq[JOB] | 0) > 0) {
        const old = s.jq[JOB] | 0, ch = Math.min(10, Math.floor(old / OLD_CH));
        s.jq[JOB] = ch * NEW_CH; rec.jqOld = old; rec.jqNew = ch * NEW_CH;
        if (Array.isArray(s.act)) { const b = s.act.length; s.act = s.act.filter(a => !(a && a.lane === 'job')); rec.actDrop = b - s.act.length; }
      }
    } catch (e) { rec.err = String(e); }
    g.p.jobCraftFrac = g.p.jobCraftFrac | 0;
    g.p.wsOwn1210 = rec;
    if (!quiet) { try { (typeof toast === 'function') ? toast(tx('migr')) : 0; G.news.push(tx('migr')); } catch (e) { } }
    return rec;
  }
  let startingNew = false, lastCraft = null;
  function wrapGlobals() {
    if (typeof startGame === 'function' && !startGame.__gbo && !window.__gboW_startGame) {
      const f = startGame; const w = function () { startingNew = true; let r; try { patchProf(); r = f.apply(this, arguments); } finally { try { if (G && G.p && G.p.prof === JOB && !G.p.wsOwn1210) G.p.wsOwn1210 = { v: 2, per: NEW_CH, y: G.y, m: G.m, new: 1 }; } catch (e) { } startingNew = false; } return r; };
      w.__gbo = 1; window.__gboW_startGame = 1; window.startGame = w; try { startGame = w; } catch (e) { }
    }
    if (typeof loadSlot === 'function' && !loadSlot.__gbo && !window.__gboW_loadSlot) {
      const f = loadSlot; const w = function () { const r = f.apply(this, arguments); try { migrate(G, false); } catch (e) { } return r; };
      w.__gbo = 1; window.__gboW_loadSlot = 1; window.loadSlot = w; try { loadSlot = w; } catch (e) { }
    }
    if (typeof refresh === 'function' && !refresh.__gbo && !window.__gboW_refresh) {
      const f = refresh; const w = function () { try { if (!startingNew) migrate(G, false); } catch (e) { } return f.apply(this, arguments); };
      w.__gbo = 1; window.__gboW_refresh = 1; window.refresh = w; try { refresh = w; } catch (e) { }
    }
    if (typeof monthly === 'function' && !monthly.__gbo && !window.__gboW_monthly) {
      const f = monthly; const w = function () { const r = f.apply(this, arguments); const go = () => { try { coMonth(); } catch (e) { console.error('gbo1210 month', e); } }; if (r && typeof r.then === 'function') r.then(go); else go(); return r; };
      w.__gbo = 1; window.__gboW_monthly = 1; window.monthly = w; try { monthly = w; } catch (e) { }
    }
    /* 12/13 안드로이드판: 옛 공방 창(craftWin, 자택 말고) 위에 「공방 회사」 단추 */
    if (typeof craftWin === 'function' && !craftWin.__gbo && !window.__gboW_craftWin) {
      const f = craftWin; const w = function (c, home) { lastCraft = [c, home]; const r = f.apply(this, arguments); try { if (!home && isWsOwner()) addCoBtn2D(); } catch (e) { } return r; };
      w.__gbo = 1; window.__gboW_craftWin = 1; window.craftWin = w; try { craftWin = w; } catch (e) { }
    }
  }

  /* ---- 5. 공방 회사 (공방 주인만, 두 판 공통) ---- */
  const is3D = () => !!window.WS1210;
  // 고증: 경공장·외공장(관영) → 사장(私匠) → 공장계(工匠契) → 도가(都家) → 근대 공장(工場). 근거는 검수_보고.md
  // 1210b: 단계 0~5 = 공방방해사건 설계서 co.stage 와 같게. 4·5 는 보이는 이름만 1883년(대동상회 등 상회사) 앞뒤로 바뀐다(5-3-1·5절)
  const STAGES = [
    { k: 'solo', cap: 0, cost: 0, need: 0, mul: 1.0 },
    { k: 'appr', cap: 2, cost: 300, need: 2, mul: 1.0 },
    { k: 'gye', cap: 5, cost: 1200, need: 6, mul: 1.1, hint: 1700 },
    { k: 'doga', cap: 10, cost: 4000, need: 12, mul: 1.2, hint: 1750 },
    { k: 'sang', cap: 20, cost: 10000, need: 20, mul: 1.3, hint: 1750, era: 1883 },
    { k: 'big', cap: 30, cost: 25000, need: 35, mul: 1.4, hint: 1750, era: 1883 }
  ];
  const SANG_Y = 1883;
  /* 보이는 단계 이름: era 가 있는 단계는 1883 전 st_<k>_old(공계 도가·큰 도가), 뒤 st_<k>(상회·회사) */
  const stKey = (i, y) => { const s = STAGES[i] || STAGES[0]; return 'st_' + s.k + (s.era && (y == null ? G.y : y) < s.era ? '_old' : ''); };
  /* 회사 이름 = 앞이름 + 시대·단계에 맞는 끝말. 사람이 끝말까지 쳐도 떼고 다시 붙인다 */
  const SUFFIX_RE = /\s*(주식회사|회사|상회|상사|공계\s*도가|큰\s*도가|도가|공방|공장|company|co\.?|trading|guild\s*hall|grand\s*guild|guild|workshop|factory)\s*$/i;
  /* 12/13: 지금 언어의 끝말(sf_*)도 뗀다(사람이 「工房」·「Werkstatt」까지 쳐도 두 번 붙지 않게) */
  const SF_KEYS = ['sf_ws', 'sf_doga', 'sf_sang_old', 'sf_sang', 'sf_big_old', 'sf_big'];
  const baseOf = nm => {
    let s = String(nm || '').trim(), prev; const a = T[lang()] || {};
    const sfs = SF_KEYS.map(k => a[k]).filter(Boolean).sort((x, y) => y.length - x.length);
    do { prev = s; s = s.replace(SUFFIX_RE, '').trim(); for (const f of sfs) if (s.length > f.length && s.toLowerCase().endsWith(f.toLowerCase())) { s = s.slice(0, -f.length).trim(); break; } } while (s && s !== prev);
    return s;
  };
  const sufKey = (i, y) => { const yy = y == null ? G.y : y; return i >= 5 ? (yy < SANG_Y ? 'sf_big_old' : 'sf_big') : i === 4 ? (yy < SANG_Y ? 'sf_sang_old' : 'sf_sang') : i === 3 ? 'sf_doga' : 'sf_ws'; };
  /* 12/13 이름 규칙: 성 뽑기. 한글 이름은 두 글자 성(남궁·황보…)을 먼저 보고 아니면 첫 글자, 한자·가나 이름은 첫 글자, 나머지는 첫 낱말 */
  const KO2 = ['남궁', '황보', '제갈', '선우', '독고', '사공', '서문', '동방', '어금', '망절', '등정', '장곡'];
  const NO_NAME = ['낯선이', 'Stranger', 'Forasteiro', 'Forastero', 'Fremder', 'Người lạ', 'Nieznajomy', 'Orang asing', 'Sconosciuto', 'Yabancı', 'Étranger', 'Чужак', 'Чужинець', 'غريب', 'अजनबी', 'คนแปลกหน้า', '生人', '見知らぬ人'];   // 캐릭터 생성 기본 이름(navy.js·game_<언어>.js) = 이름 안 지음
  function surnameOf(nm) {
    const s = String(nm || '').replace(/\(.*?\)/g, '').trim(); if (!s || NO_NAME.includes(s)) return '';
    if (/^[가-힣]/.test(s)) { const two = s.slice(0, 2); return KO2.includes(two) && s.length > 2 ? two : s[0]; }
    if (/^[぀-ヿ㐀-鿿豈-﫿]/.test(s)) return s[0];
    return s.split(/\s+/)[0];
  }
  /* 가업 = 다달이 만들 물건, 없으면 장부에 가장 많이 적힌 물건 */
  function tradeOf(c) {
    try { const t = c.item && TECH[c.item]; if (t && t.prod) return t.prod.n; } catch (e) { }
    const cnt = {}; let best = '', bn = 0;
    for (const l of (c.ledger || [])) { if (!l.item || l.item === '?') continue; cnt[l.item] = (cnt[l.item] || 0) + (l.n | 0); if (cnt[l.item] > bn) { bn = cnt[l.item]; best = l.item; } }
    return best;
  }
  function autoBase(c) {
    let sn = ''; try { sn = surnameOf(G.p.name); } catch (e) { }
    const tr = tradeOf(c);
    if (!sn) return tr ? tx('coDefBase') + ' ' + tr : tx('coDefBase');   // 이름 없으면 「한양 + 가업」
    return (tr ? fill(tx('coAuto'), { s: sn, i: tr }) : fill(tx('coAuto0'), { s: sn })).trim();
  }
  const nameOk = s => { try { const W = window.WordFilter1211; return !W || !W.check || W.check(s).ok; } catch (e) { return true; } };
  const fullName = (c, y) => { const b = baseOf(c.name) || autoBase(c); return b + ' ' + tx(sufKey(c.stage | 0, y)); };
  const HIRE = 40, HIRE_M = 200;
  const wageOf = sk => 4 + Math.round(sk / 10);
  const NAMES = ['돌쇠', '막동', '개똥', '삼돌', '덕보', '복남', '만석', '칠복', '순돌', '판석', '억쇠', '봉수'];
  function co() {
    const p = G.p; if (!p.wsCo || typeof p.wsCo !== 'object') p.wsCo = { v: 2, name: '', stage: 0, workers: [], ledger: [], months: [], item: null, orders: 0, seq: 0 };
    const c = p.wsCo; c.workers = c.workers || []; c.ledger = c.ledger || []; c.months = c.months || [];
    if ((c.v | 0) < 2) { if ((c.stage | 0) >= 4) c.stage = 5; c.name = baseOf(c.name); c.v = 2; }   // 1210a: 4 = 근대 공장 → 5 큰 도가/회사, 이름은 앞이름만 남김
    if (!c.dd1211) { c.dd1211 = 1; try { dedupMonths(c); } catch (e) { } }
    if (!c.cm || typeof c.cm !== 'object') c.cm = { ym: 0, offers: [], acc: [], done: 0, late: 0, seq: 0 };   // 12/13 주문
    c.cm.offers = c.cm.offers || []; c.cm.acc = c.cm.acc || [];
    if (typeof c.trust !== 'number') c.trust = 50;
    if (!c.mn || typeof c.mn !== 'object') c.mn = { ym: 0, pct: 0, coYm: 0 };   // 12/13 자재 흥정
    return c;
  }
  /* 1211: 이미 겹쳐 쌓인 같은 달 2번째 이후 행을 한 번만 정리. 이중 차감된 임금·재료비는 돌려주고, 겹쳐 만든 물건은 거둠 */
  function dedupMonths(c) {
    const seen = {}, keep = []; let refund = 0, made = {};
    for (const r of c.months) { const k = r.y + '-' + r.m; if (seen[k]) { refund += (r.wage | 0) + (r.mat | 0); if (r.item && r.made) made[r.item] = (made[r.item] || 0) + r.made; } else { seen[k] = 1; keep.push(r); } }
    if (keep.length === c.months.length) return;
    c.months = keep; const p = G.p; if (!p) return;
    p.money = (p.money || 0) + refund;
    if (p.prods) for (const n in made) p.prods[n] = Math.max(0, (p.prods[n] || 0) - made[n]);
    c.dedupRefund = refund;
    news(fill(tx('coDedup'), { n: refund }));
  }
  function ledgerAdd(t, n) {
    if (!isWsOwner()) return;
    const c = co(); c.orders++; if (t && !c.item) c.item = t.id;
    c.ledger.push({ y: G.y, m: G.m, item: t && t.prod ? t.prod.n : '?', n, val: t && t.prod ? n * (t.prod.price || 0) : 0 }); while (c.ledger.length > 40) c.ledger.shift();
  }

  /* ---- 5-1. 12/13 주문 받기: 달마다 들어온 주문 2~3건, 맡은 주문 3건까지. 기한(2달) 안에 납품하면 삯·신용, 넘기면 신용 -10 ---- */
  const CLIENTS = ['gov', 'shop', 'noble', 'temple', 'inn', 'army'];
  const CM_MAX = 3, CM_DUE = 2;
  function craftables() {
    try { return (G.p.techs || []).map(id => TECH[id]).filter(t => t && t.prod && t.id !== 'cart' && !(typeof FACTORY_ONLY !== 'undefined' && FACTORY_ONLY.has(t.prod.n))); } catch (e) { return []; }
  }
  function cmMake(c, t) {
    const pm = typeof prodMult === 'function' ? prodMult(t) : 1;
    const qty = Math.max(1, Math.round((3 + rnd() * 5) * pm * (1 + 0.3 * (c.stage | 0))));
    const prem = 1.25 + 0.05 * (c.stage | 0) + rnd() * 0.15, tf = 0.9 + Math.max(0, Math.min(100, c.trust)) / 250;
    c.cm.seq = (c.cm.seq | 0) + 1;
    return { id: c.cm.seq, tech: t.id, item: t.prod.n, qty, pay: Math.max(1, Math.round(qty * (t.prod.price || t.prod.cost || 1) * prem * tf)), cl: CLIENTS[Math.floor(rnd() * CLIENTS.length)], due: ymAdd(ymOf(), CM_DUE) };
  }
  function cmTick(c) {
    const ym = ymOf();
    for (const o of c.cm.acc.slice()) if (ym > o.due) {
      c.cm.acc.splice(c.cm.acc.indexOf(o), 1); c.cm.late = (c.cm.late | 0) + 1; c.trust = Math.max(0, c.trust - 10);
      news(fill(tx('cmLate'), { who: tx('cl_' + o.cl), item: o.item, n: o.qty }));
    }
    if (c.cm.ym === ym) return;
    c.cm.ym = ym; const L = craftables(); c.cm.offers = [];
    if (!L.length) return;
    const k = 2 + (rnd() < 0.5 ? 1 : 0);
    for (let i = 0; i < k; i++) c.cm.offers.push(cmMake(c, L[Math.floor(rnd() * L.length)]));
  }
  function cmTake(c, id) {
    const i = c.cm.offers.findIndex(o => o.id === id); if (i < 0 || c.cm.acc.length >= CM_MAX) return false;
    c.cm.acc.push(c.cm.offers.splice(i, 1)[0]); return true;
  }
  function cmGive(c, id) {
    const p = G.p, i = c.cm.acc.findIndex(o => o.id === id); if (i < 0) return false;
    const o = c.cm.acc[i]; if ((p.prods[o.item] || 0) < o.qty) return false;
    p.prods[o.item] -= o.qty; p.money = (p.money || 0) + o.pay; c.cm.acc.splice(i, 1);
    c.cm.done = (c.cm.done | 0) + 1; c.orders++; c.trust = Math.min(100, c.trust + 5);
    c.ledger.push({ y: G.y, m: G.m, item: o.item, n: o.qty, val: o.pay, cm: 1 }); while (c.ledger.length > 40) c.ledger.shift();
    news(fill(tx('cmDone'), { who: tx('cl_' + o.cl), item: o.item, n: o.qty, pay: o.pay }));
    return true;
  }

  /* ---- 5-2. 12/13 자재 흥정: 달마다 1번. 장사·말솜씨로 성공하면 그 달 재료비 10~20% 를 돌려받는다(내 손 + 일꾼 월 생산) ---- */
  const effOf = k => { try { return typeof eff === 'function' ? eff(k) : (G.p.st[k] | 0); } catch (e) { return 0; } };
  function mnTry(c) {
    const ym = ymOf(); if (c.mn.ym === ym) return null;
    const ch = Math.max(0.35, Math.min(0.9, 0.35 + (effOf('biz') + effOf('cha')) / 400));
    const ok = rnd() < ch; c.mn = { ym, pct: ok ? 10 + Math.floor(rnd() * 11) : 0, coYm: 0 };
    const s = ok ? fill(tx('mnOk'), { p: c.mn.pct }) : tx('mnNo'); news(s); return s;
  }
  const mnPct = c => (c && c.mn && c.mn.ym === ymOf() ? c.mn.pct | 0 : 0);
  function mnRefund(t, n) {
    if (!t || !t.prod || !G.p.wsCo) return;
    const pct = mnPct(G.p.wsCo); if (!pct) return;
    const r = Math.floor(t.prod.cost * Math.floor(n) * pct / 100); if (r <= 0) return;
    G.p.money = (G.p.money || 0) + r; news(fill(tx('mnRefund'), { n: r }));
  }

  function coMonth() {
    if (!isWsOwner() || !G.p.wsCo) return;
    const p = G.p, c = co(), st = STAGES[c.stage] || STAGES[0];
    const ym = ymOf(); if (c._ym === ym) return; c._ym = ym;   // 1211: 같은 달 두 번째 호출은 건너뜀(월표 중복 방지)
    /* 자재 흥정 할인은 흥정한 달(=방금 지난 달)의 일꾼 생산에도 한 번 붙는다 */
    const dpct = c.mn && c.mn.pct && !c.mn.coYm && (c.mn.ym === ym || ymAdd(c.mn.ym, 1) === ym) ? c.mn.pct : 0;
    let wage = 0; for (const w of c.workers) wage += w.wage;
    let made = 0, mat = 0, rev = 0; const t = c.item && TECH[c.item];
    if (t && t.prod && c.workers.length) {
      const unit = Math.max(1, Math.round(t.prod.cost * (100 - dpct) / 100));
      let want = 0; for (const w of c.workers) want += Math.floor((1 + w.sk / 40) * (typeof prodMult === 'function' ? prodMult(t) : 1) * st.mul);
      const cap = Math.min(want, Math.floor(Math.max(0, p.money - wage) / unit), typeof matsCapT === 'function' ? matsCapT(t) : Infinity);
      made = Math.max(0, cap | 0);
      if (made > 0) { mat = made * unit; p.money -= mat; p.prods[t.prod.n] = (p.prods[t.prod.n] || 0) + made; if (typeof matsUseT === 'function') matsUseT(t, made); rev = made * (t.prod.price || 0); if (dpct) c.mn.coYm = ym; }
    }
    p.money -= wage; if (p.money < 0) { p.money = 0; }
    const row = { y: G.y, m: G.m, made, item: t && t.prod ? t.prod.n : '', rev, wage, mat, profit: rev - wage - mat };
    c.months.push(row); while (c.months.length > 24) c.months.shift();
    if (c.workers.length) news(fill(tx('coMonth'), { name: fullName(c), made, wage, profit: row.profit }));
    try { cmTick(c); } catch (e) { }
  }
  function canUp(c) {
    const nx = STAGES[c.stage + 1]; if (!nx) return { ok: false, why: tx('coMax') };
    if (nx.min && G.y < nx.min) return { ok: false, why: tx('coYear').replace('{y}', nx.min) };
    if (c.orders < nx.need) return { ok: false, why: tx('coNeedOrd').replace('{n}', nx.need) };
    if (G.p.money < nx.cost) return { ok: false, why: tx('coNeedMoney').replace('{n}', nx.cost) };
    return { ok: true };
  }
  function hire(c, master) {
    const st = STAGES[c.stage] || STAGES[0], fee = master ? HIRE_M : HIRE;
    if (c.workers.length >= st.cap || G.p.money < fee) return false;
    G.p.money -= fee; const sk = master ? 60 + Math.floor(rnd() * 31) : 20 + Math.floor(rnd() * 51); c.seq = (c.seq | 0) + 1;
    const nm = lang() === 'ko' ? NAMES[c.seq % NAMES.length] : fill(tx('coWorkerN'), { n: c.seq });
    c.workers.push({ n: (master ? '★ ' : '') + nm, sk, wage: wageOf(sk) }); return true;
  }
  function esc2(s) { return String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]); }
  const ymTxt = ym => fill(tx('cmDue'), { y: Math.floor(ym / 100), m: ym % 100 });
  let coMsg = '';
  function openCo() {
    if (!isWsOwner()) return;
    const c = co(); try { cmTick(c); } catch (e) { }
    let ov = document.getElementById('gbo-co'); if (ov) ov.remove();
    ov = document.createElement('div'); ov.id = 'gbo-co';
    ov.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(20,12,4,.72);display:flex;align-items:center;justify-content:center;font-family:inherit';
    const st = STAGES[c.stage], nx = STAGES[c.stage + 1], up = canUp(c), y = G.y, p = G.p;
    const stName = i => tx(stKey(i, y)) + (STAGES[i].hint && y < STAGES[i].hint ? ' ' + tx('coEarly') : '');
    const stNote = i => tx('stn_' + STAGES[i].k + (STAGES[i].era && y < STAGES[i].era ? '_old' : ''));
    const techs = craftables();
    const pct = mnPct(c), mnDone = c.mn.ym === ymOf();
    const cmRow = (o, acc) => `<tr><td>${esc2(tx('cl_' + o.cl))}</td><td><b>${esc2(o.item)}</b> ${esc2(fill(tx('cmQty'), { n: o.qty }))}</td><td>${esc2(fill(tx('cmPay'), { n: o.pay }))}</td><td>${esc2(ymTxt(o.due))}</td>` +
      (acc ? `<td>${esc2(fill(tx('cmHave'), { n: p.prods[o.item] || 0 }))}</td><td><button data-give="${o.id}" ${(p.prods[o.item] || 0) >= o.qty ? '' : 'disabled'}>${esc2(tx('cmGive'))}</button></td>`
        : `<td></td><td><button data-take="${o.id}" ${c.cm.acc.length >= CM_MAX ? 'disabled' : ''}>${esc2(tx('cmTake'))}</button></td>`) + '</tr>';
    const H3 = s => `<h3 style="margin:12px 0 4px;border-bottom:1px solid #b9a27a">${esc2(s)}</h3>`;
    ov.innerHTML = `<div style="background:#f3e7c9;color:#2b1d0e;border-radius:10px;width:min(920px,96vw);max-height:92vh;overflow:auto;padding:16px 20px;font-size:18px">
      <div style="display:flex;justify-content:space-between;align-items:center;background:#52381f;color:#f6e6c0;margin:-16px -20px 12px;padding:10px 20px;border-radius:10px 10px 0 0;font-size:22px;font-weight:bold"><span>${esc2(tx('coTitle'))} — <span id="gbo-full">${esc2(fullName(c))}</span></span><button id="gbo-x" style="font-size:18px">✕</button></div>
      ${coMsg ? `<p id="gbo-msg" style="background:#fff6dc;border-left:4px solid #b07a2a;padding:4px 8px">${esc2(coMsg)}</p>` : ''}
      <p>${esc2(tx('coName'))}: <input id="gbo-nm" maxlength="16" value="${esc2(baseOf(c.name))}" placeholder="${esc2(autoBase(c))}" style="font-size:18px;width:10em"> + <b>${esc2(tx(sufKey(c.stage | 0, y)))}</b> <button id="gbo-nmok">${esc2(tx('coSave'))}</button><br><span style="font-size:15px;color:#5a4a2a">${esc2(tx('coAutoNote'))} · ${esc2(tx('coSufNote'))}</span></p>
      <p><b>${esc2(tx('coStage'))}: ${esc2(stName(c.stage))}</b> <span style="color:#5a4a2a">— ${esc2(stNote(c.stage))}</span><br>${esc2(tx('coCap'))} ${c.workers.length}/${st.cap} · ${esc2(tx('coOrders'))} ${c.orders} · ${esc2(tx('trust'))} ${c.trust}</p>
      ${nx ? `<p>${esc2(tx('coNext'))}: <b>${esc2(stName(c.stage + 1))}</b> — ${esc2(tx('coNeedOrd').replace('{n}', nx.need))} · ${esc2(tx('coNeedMoney').replace('{n}', nx.cost))}${nx.min ? ' · ' + esc2(tx('coYear').replace('{y}', nx.min)) : ''} · <button id="gbo-up" ${up.ok ? '' : 'disabled'}>${esc2(tx('coUp'))}</button> ${up.ok ? '' : '<span style="color:#a33">' + esc2(up.why) + '</span>'}</p>` : `<p>${esc2(tx('coMax'))}</p>`}
      ${H3(tx('cmT'))}
      <table style="width:100%;border-collapse:collapse;font-size:16px"><tr><th colspan="6" style="text-align:left">${esc2(tx('cmAcc'))} ${c.cm.acc.length}/${CM_MAX}</th></tr>${c.cm.acc.map(o => cmRow(o, true)).join('') || `<tr><td colspan="6">${esc2(tx('coNone'))}</td></tr>`}
      <tr><th colspan="6" style="text-align:left">${esc2(tx('cmOffer'))}</th></tr>${c.cm.offers.map(o => cmRow(o, false)).join('') || `<tr><td colspan="6">${esc2(techs.length ? tx('coNone') : tx('cmNoItem'))}</td></tr>`}</table>
      ${H3(tx('mnT'))}
      <p><button id="gbo-mn" ${mnDone ? 'disabled' : ''}>${esc2(tx('mnBtn'))}</button> ${pct ? '<b>' + esc2(fill(tx('mnNow'), { p: pct })) + '</b>' : ''}</p>
      ${H3(tx('coWorkers'))}
      <table style="width:100%;border-collapse:collapse">${c.workers.map((w, i) => `<tr><td>${esc2(w.n)}</td><td>${esc2(tx('coSkill'))} ${w.sk}</td><td>${esc2(tx('coWage'))} ${w.wage}${esc2(tx('nyang'))}</td><td><button data-fire="${i}">${esc2(tx('coFire'))}</button></td></tr>`).join('') || `<tr><td>${esc2(tx('coNone'))}</td></tr>`}</table>
      <p><button id="gbo-hire" ${c.workers.length >= st.cap || p.money < HIRE ? 'disabled' : ''}>${esc2(tx('coHire').replace('{n}', HIRE))}</button> <button id="gbo-hirem" ${c.workers.length >= st.cap || p.money < HIRE_M ? 'disabled' : ''}>${esc2(tx('coHireM').replace('{n}', HIRE_M))}</button></p>
      <p>${esc2(tx('coItem'))}: <select id="gbo-item" style="font-size:17px">${techs.map(t => `<option value="${t.id}" ${c.item === t.id ? 'selected' : ''}>${esc2(t.prod.n)}</option>`).join('')}</select></p>
      ${H3(tx('coLedger'))}
      <table style="width:100%;border-collapse:collapse;font-size:16px">${c.ledger.slice(-8).reverse().map(l => `<tr><td>${l.y}.${l.m}</td><td>${l.cm ? '📜 ' : ''}${esc2(l.item)}</td><td>${l.n}</td><td>~${l.val}${esc2(tx('nyang'))}</td></tr>`).join('') || `<tr><td>${esc2(tx('coNone'))}</td></tr>`}</table>
      ${H3(tx('coMonthT'))}
      <table style="width:100%;border-collapse:collapse;font-size:16px"><tr><th>${esc2(tx('coWhen'))}</th><th>${esc2(tx('coMade'))}</th><th>${esc2(tx('coRev'))}</th><th>${esc2(tx('coWage'))}</th><th>${esc2(tx('coMat'))}</th><th>${esc2(tx('coProfit'))}</th></tr>${c.months.slice(-6).reverse().map(r => `<tr><td>${r.y}.${r.m}</td><td>${r.made} ${esc2(r.item)}</td><td>${r.rev}</td><td>${r.wage}</td><td>${r.mat}</td><td style="color:${r.profit >= 0 ? '#2e6b2e' : '#a33'}">${r.profit}</td></tr>`).join('') || `<tr><td colspan="6">${esc2(tx('coNone'))}</td></tr>`}</table>
      <p style="font-size:15px;color:#5a4a2a">${esc2(tx('coNote'))}</p></div>`;
    coMsg = '';
    document.body.appendChild(ov);
    const $ = s => ov.querySelector(s);
    const again = m => { coMsg = m || ''; openCo(); };
    $('#gbo-x').onclick = () => { ov.remove(); try { const w = document.getElementById('win'); if (w && !w.hidden && w.querySelector('.gbo-btn2') && lastCraft && typeof craftWin === 'function') craftWin(lastCraft[0], lastCraft[1]); } catch (e) { } };
    $('#gbo-nmok').onclick = () => { const v = baseOf(String($('#gbo-nm').value || '').slice(0, 16)); if (v && !nameOk(v)) return again(tx('coBadName')); c.name = v; again(); };
    if ($('#gbo-up')) $('#gbo-up').onclick = () => { const u = canUp(c); if (!u.ok) return; G.p.money -= STAGES[c.stage + 1].cost; c.stage++; const s = tx('coUpDone').replace('{s}', tx(stKey(c.stage))); news(s); again(s); };
    $('#gbo-hire').onclick = () => { if (hire(c, false)) again(); };
    $('#gbo-hirem').onclick = () => { if (hire(c, true)) again(); };
    $('#gbo-mn').onclick = () => { const s = mnTry(c); if (s) again(s); };
    ov.querySelectorAll('[data-fire]').forEach(b => b.onclick = () => { c.workers.splice(+b.dataset.fire, 1); again(); });
    ov.querySelectorAll('[data-take]').forEach(b => b.onclick = () => { if (cmTake(c, +b.dataset.take)) again(); else again(tx('cmFull')); });
    ov.querySelectorAll('[data-give]').forEach(b => b.onclick = () => { const o = c.cm.acc.find(x => x.id === +b.dataset.give); if (o && cmGive(c, o.id)) again(fill(tx('cmDone'), { who: tx('cl_' + o.cl), item: o.item, n: o.qty, pay: o.pay })); });
    const sel = $('#gbo-item'); if (sel) sel.onchange = () => { c.item = sel.value; const f = $('#gbo-full'); if (f) f.textContent = fullName(c); const nm = $('#gbo-nm'); if (nm) nm.placeholder = autoBase(c); };
    try { if (typeof refresh === 'function') refresh(); } catch (e) { }
  }
  /* 조립 공방 창(#ws1210) 머리에 「공방 회사」 단추를 붙인다(3D판) */
  function addCoBtn() {
    if (!is3D() || !isWsOwner()) return;
    const hd = document.querySelector('#ws1210 .hd'); if (!hd || hd.querySelector('.gbo-btn')) return;
    const b = document.createElement('button'); b.className = 'gbo-btn'; b.textContent = tx('coBtn'); b.style.cssText = 'margin-left:auto;font-size:17px;padding:6px 14px';
    b.onclick = e => { e.stopPropagation(); openCo(); }; hd.appendChild(b);
  }
  /* 12/13 안드로이드판: 옛 공방 창 맨 위에 「공방 회사 · 맡은 주문」 단추 */
  function addCoBtn2D() {
    const body = document.querySelector('#win .win-body'); if (!body || body.querySelector('.gbo-btn2')) return;
    const c = co(); try { cmTick(c); } catch (e) { }
    const d = document.createElement('div'); d.className = 'gbo-btn2'; d.style.cssText = 'margin:0 0 8px';
    const b = document.createElement('button'); b.textContent = fill(tx('coBtnN'), { n: c.cm.acc.length, o: c.cm.offers.length }); b.style.cssText = 'font-size:17px;padding:6px 14px';
    b.onclick = e => { e.stopPropagation(); openCo(); }; d.appendChild(b); body.insertBefore(d, body.firstChild);
  }
  try { new MutationObserver(() => { if (document.getElementById('ws1210')) addCoBtn(); }).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) { }

  function init() { patchProf(); wrapGlobals(); hookWs(); }
  init(); try { window.addEventListener('load', init); setTimeout(init, 0); setTimeout(init, 1500); } catch (e) { }

  window.isWsOwner = isWsOwner; window.jobCraftBonus = jobCraftBonus;
  window.GBO1210 = { JOB, RATE_PM, T, STAGES, isWsOwner, jobCraftBonus, jobCraftPreview, migrate, openCo, coMonth, co, patchProf, fullName, baseOf, stKey, surnameOf, autoBase, cmTick, cmTake, cmGive, mnTry, mnPct, hire, addCoBtn2D, version: 3 };
})();
