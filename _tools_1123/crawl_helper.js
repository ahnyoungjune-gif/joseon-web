/* 체험판 「누를 수 있는 것 모두 누르기」 도우미 (11/21) — crawl_test.js 가 게임 화면에 넣는다. 소리는 모두 끈다.
   단추 하나를 누를 때마다 처음 상태(SNAP)로 되돌리고 그 단추까지 가는 길을 다시 눌러 들어간다 → 앞 단추가 뒤 단추에 영향을 주지 않는다.
   기록: 오류(errs) · 문제(fails) · 남은 한글(kor) · 라틴 문자 남음(latin, 비라틴 언어) · 글 넘침/화면 밖(over) · 본 글 전부(texts) */
(function () {
  if (window.C2) return;
  const HANGUL = /[가-힣]/, STEP_MS = 250, BATTLE_WAIT_MS = 30000, BATTLE_SHOW_MS = 2500, BUSY_LIMIT = 120;
  const MAX_DEPTH = 3, MAX_ITEMS = 80, SAME_LABEL = 2, CLICK_LIMIT_MS = 60000, TEXT_CAP = 40000;
  const NONLATIN = /^(ja|zh-CN|zh-TW|ru|uk|th|ar)$/.test(window.LANG);
  const LATIN_OK = /^(WASD|Shift|Space|Tab|Ctrl|Esc|Alt|Enter|FSR|DLSS|FPS|fps|HP|MP|km|OK|Lv|LV|VS|vs|AI|CPU|GPU|Q|E|Z|R|F|V|nyang|seok)$/;
  const R = { lang: window.LANG, errs: [], kor: {}, latin: {}, over: {}, fails: [], notes: [], acts: 0, battles: 0, oldBattles: 0, wins: {}, steps: [], texts: {} };
  let nTexts = 0;
  const cur = { tag: 'start' };
  const push = (a, s) => { if (a.length < 600) a.push(s); };
  addEventListener('error', e => { if (!(e instanceof ErrorEvent) || !e.message) return; push(R.errs, cur.tag + ' | ' + e.message + (e.filename ? ' @' + String(e.filename).split('/').pop().split('?')[0] + ':' + e.lineno : '')); }, true);
  addEventListener('unhandledrejection', e => push(R.errs, cur.tag + ' | rejection ' + String(e.reason && (e.reason.stack || e.reason.message) || e.reason).slice(0, 300)));
  const ce = console.error.bind(console);
  console.error = function (...a) { push(R.errs, cur.tag + ' | console.error ' + a.map(x => x && (x.stack || x.message) || String(x)).join(' ').slice(0, 300)); ce(...a); };
  try { HTMLMediaElement.prototype.play = function () { this.muted = true; this.volume = 0; return Promise.resolve(); }; } catch (e) { }
  try { AUD.on = false; } catch (e) { }
  window.open = () => null;   // 바깥 주소로 나가지 않게
  try { langSet = function (l) { R.notes.push('언어 고르기 → ' + l + ' (시험이라 페이지는 안 바꿈)'); }; } catch (e) { }   // 언어 칸을 바꾸면 index_<언어>.html 로 넘어가 시험이 끊겼다
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const $1 = s => document.querySelector(s);
  const within = async (fn, ms, onLate) => { let done = false; await Promise.race([(async () => { try { await fn(); } finally { done = true; } })(), sleep(ms).then(() => { if (!done) onLate(); })]); };
  const shown = e => { if (!e || e.hidden) return false; const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return false; return e.offsetParent !== null || cs.position === 'fixed'; };
  const visibleUp = (p, doc) => { let q = p; while (q && q !== doc.body) { const cs = q.ownerDocument.defaultView.getComputedStyle(q); if (q.hidden || cs.display === 'none' || cs.visibility === 'hidden') return false; q = q.parentElement; } return true; };

  // ---------- 화면 글 훑기 ----------
  function scanDoc(doc, where) {
    if (!doc || !doc.body) return;
    if (doc.documentElement.classList.contains('mb-wait')) return;
    const tw = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT); let n;
    while ((n = tw.nextNode())) {
      const p = n.parentElement; if (!p || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(p.tagName)) continue;
      const t = n.nodeValue.trim(); if (!t) continue;
      if (p.closest && p.closest('.mb-cheat')) continue;
      if (!visibleUp(p, doc)) continue;
      const k = t.replace(/\s+/g, ' ').slice(0, 200);
      if (nTexts < TEXT_CAP && !(k in R.texts)) { R.texts[k] = where; nTexts++; }
      if (window.LANG !== 'ko' && HANGUL.test(t) && !(k in R.kor)) R.kor[k] = where;
      if (NONLATIN) { const ws = (t.match(/[A-Za-z][A-Za-z'’-]{3,}/g) || []).filter(w => !LATIN_OK.test(w)); if (ws.length && !(k in R.latin)) R.latin[k] = where; }
    }
    doc.querySelectorAll('[title],[placeholder],[aria-label]').forEach(e => { ['title', 'placeholder'].forEach(a => { const v = e.getAttribute(a); if (v && window.LANG !== 'ko' && HANGUL.test(v) && shown(e) && !(('@' + v) in R.kor)) R.kor['@' + v.slice(0, 160)] = where; }); });
  }
  // 글 넘침·화면 밖: 단추·칸 안 글이 잘리거나(…) 화면 밖으로 나간 것
  function checkOver(where) {
    const W = innerWidth, H = innerHeight;
    const els = document.querySelectorAll('#win button, #win .act, #win td, #win th, #win label, #win h2, #win h3, #win .sub, #topbar > *, #cmd button, #msg, #evcard .ev-box, #msgchoices button');
    for (const el of els) {
      if (!shown(el)) continue; const t = (el.innerText || '').trim().replace(/\s+/g, ' '); if (!t) continue;
      { let q = el.parentElement, scr = false; while (q && q !== document.body) { const qs = getComputedStyle(q); if (/(auto|scroll)/.test(qs.overflowX + qs.overflow)) { scr = true; break; } q = q.parentElement; } if (scr) { const qr = q.getBoundingClientRect(), r0 = el.getBoundingClientRect(); if (r0.right > qr.right + 2 || r0.left < qr.left - 2) continue; } }   // 기술 나무처럼 옆으로 스크롤하는 칸 안: 스크롤 칸 밖은 정상
      const cs = getComputedStyle(el), r = el.getBoundingClientRect(); let why = null;
      if (el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 3 && (cs.overflow === 'hidden' || cs.overflowX === 'hidden' || cs.textOverflow === 'ellipsis' || cs.whiteSpace === 'nowrap')) why = '잘림';
      else if (r.width > 0 && (r.right > W + 2 || r.left < -2)) why = '화면 밖(가로)';
      else if (r.height > 0 && r.top > H + 2 && !el.closest('.win-body,.tscroll')) why = '화면 밖(아래)';
      if (why) { const k = why + ' | ' + t.slice(0, 80); if (!(k in R.over)) R.over[k] = where; }
    }
  }
  function scan() { scanDoc(document, cur.tag); const fr = document.querySelector('#mb-box iframe'); if (fr) { try { scanDoc(fr.contentDocument, cur.tag + ' / 전투화면'); } catch (e) { } } checkOver(cur.tag); }

  // ---------- 전투·사건 카드·말 상자 넘기기 (page_helper.js 와 같음) ----------
  async function battle() {
    const fr = document.querySelector('#mb-box iframe'); if (!fr) return;
    const t0 = Date.now(); let ready = false;
    while (Date.now() - t0 < BATTLE_WAIT_MS) { try { const d = fr.contentDocument; if (d && d.getElementById('mb-run') && d.getElementById('b_start') && !d.documentElement.classList.contains('mb-wait')) { ready = true; break; } } catch (e) { } await sleep(300); }
    if (!ready) R.fails.push(cur.tag + ' | 전투 화면이 30초 안에 안 열림');
    await sleep(BATTLE_SHOW_MS);
    try { fr.contentDocument.getElementById('b_start').click(); await sleep(2000); } catch (e) { }
    try { fr.contentWindow.sndOn = false; fr.contentWindow.HTMLMediaElement.prototype.play = function () { this.muted = true; return Promise.resolve(); }; } catch (e) { }
    scan(); R.battles++;
    try { fr.contentWindow.eval("parent.postMessage({type:'mb-end',win:true,ran:false,f0:0.9,f1:0,hero:1,heroDead:false},'*')"); } catch (e) { R.fails.push(cur.tag + ' | 전투 끝내기 실패 ' + e.message); const b = $1('#mb-box'); b && b.remove(); }
    await sleep(900);
    if ($1('#mb-box')) { R.fails.push(cur.tag + ' | 전투 창이 안 닫힘'); $1('#mb-box').remove(); }
  }
  const inOld = () => shown($1('#vs-run'));
  async function oldBattle() { R.oldBattles++; await sleep(2500); scan(); const t0 = Date.now(); while (inOld() && Date.now() - t0 < 30000) { const ve = $1('#vs-end'); if (ve && shown(ve)) { (ve.querySelector('button') || ve).click(); } else $1('#vs-run').click(); await sleep(800); } if (inOld()) R.fails.push(cur.tag + ' | 예전 전투 화면이 안 끝남'); }
  async function drain(maxMs) {
    const t0 = Date.now(); let busy = 0; maxMs = maxMs || 30000;
    while (Date.now() - t0 < maxMs) {
      scan();
      if ($1('#mb-box iframe')) { await battle(); busy = 0; continue; }
      if (inOld()) { await oldBattle(); busy = 0; continue; }
      const card = $1('#evcard'); if (card) { await sleep(400); const g = card.querySelector('.ev-go'); if (g) g.click(); else card.click(); await sleep(STEP_MS); busy = 0; continue; }
      const evs = $1('#evs');
      if (evs) { const bs = [...evs.querySelectorAll('button')].filter(x => shown(x) && !x.disabled); if (bs.length) bs[0].click(); else evs.click(); await sleep(350); busy = 0; continue; }
      const msg = $1('#msg');
      if (msg && !msg.hidden) { const ch = [...document.querySelectorAll('#msgchoices button')].filter(b => !b.disabled); if (ch.length) ch[0].click(); else msg.click(); await sleep(STEP_MS); busy = 0; continue; }
      if ($1('#tvn')) { try { tvnClose(); } catch (e) { } }
      if ($1('#techvid')) { scan(); try { techVidClose(); } catch (e) { } }
      let b; try { b = UI.busy; } catch (e) { b = false; }
      if (b) { if (++busy > BUSY_LIMIT) { R.fails.push(cur.tag + ' | 30초 넘게 다음으로 안 넘어감(busy)'); try { UI.busy = false; } catch (e) { } break; } await sleep(STEP_MS); continue; }
      break;
    }
  }

  // ---------- 처음 상태로 되돌리기 ----------
  let SNAP = null;
  function snap() { SNAP = JSON.stringify(G); R.notes.push('기준 상태 ' + G.y + '.' + G.m + '.' + G.d + ' · ' + (SNAP.length / 1024 | 0) + 'KB'); }
  function closeAll() { try { tvnClose(); } catch (e) { } try { techVidClose(); } catch (e) { } try { closeWin(); } catch (e) { } const w = $1('#win'); if (w) w.hidden = true; }
  function restore() {
    closeAll();
    for (const id of ['mb-box', 'evcard', 'evs']) { const x = document.getElementById(id); if (x) x.remove(); }
    const m = $1('#msg'); if (m) m.hidden = true;
    for (const id of ['ending', 'battle']) { const x = document.getElementById(id); if (x) x.hidden = true; }
    G = JSON.parse(SNAP);
    try { if (G.cities) migrateBld(); } catch (e) { } try { migrateTechs(); } catch (e) { } try { popMigrate(); } catch (e) { }
    try { UI.busy = false; UI._evBusy = false; UI._pevBusy = false; UI.cmd = null; UI.delegate = null; } catch (e) { }
    try { HEV_Q.length = 0; } catch (e) { }
    showScreen('game'); UI.mode = 'town'; UI.layout = null; try { resizeCanvas(); } catch (e) { } refresh();
  }

  // ---------- 누를 것 고르기 ----------
  const SKIP_ID = new Set(['win-x', 'snd-btn', 'set-quit', 'end-new', 't-new', 'ng-yes', 'quit-back', 'techvid-x', 'tb-face-x']);
  function isSkip(el) {
    if (SKIP_ID.has(el.id)) return true;
    const dm = el.dataset && el.dataset.m; if (dm === 'reset' || dm === 'new') return true;   // 초기화·새로 시작은 이 시험을 끝내 버린다
    if (el.tagName === 'A') { const h = el.getAttribute('href') || ''; if (h && !/^(#|javascript:)/.test(h)) return true; }
    if (el.tagName === 'INPUT' && !/^(checkbox|radio)$/.test(el.type)) return true;
    if (el.tagName === 'TEXTAREA') return true;
    return false;
  }
  const CAND = 'button,a,input,select,[role=button],[data-tab],[onclick],td,tr,li,span,div,img,canvas,label,b,small,h3';
  function clickables(scope) {
    if (!scope) return [];
    const out = [];
    for (const el of scope.querySelectorAll(CAND)) {
      if (el.disabled || isSkip(el) || !shown(el)) continue;
      const tag = el.tagName; let ok = /^(BUTTON|A|SELECT)$/.test(tag) || (tag === 'INPUT') || el.getAttribute('role') === 'button' || el.hasAttribute('data-tab') || el.hasAttribute('onclick');
      if (!ok) { const cs = getComputedStyle(el); ok = cs.cursor === 'pointer' && !(el.parentElement && getComputedStyle(el.parentElement).cursor === 'pointer'); }
      if (!ok) continue;
      const host = el.parentElement && el.parentElement.closest('button,select,a'); if (host && scope.contains(host)) continue;
      out.push(el);
    }
    return out;
  }
  const labelOf = el => ((el.innerText || el.value || el.getAttribute('aria-label') || el.title || el.id || el.tagName) + '').trim().replace(/\s+/g, ' ').slice(0, 50);
  // 같은 이름 단추는 SAME_LABEL 개만, 고르기 칸은 항목마다
  function items(scope) {
    const els = clickables(scope), seen = {}, out = [];
    els.forEach((el, i) => {
      const lb = labelOf(el); seen[lb] = (seen[lb] || 0) + 1; if (seen[lb] > SAME_LABEL) return;
      if (el.tagName === 'SELECT') { [...el.options].slice(0, 6).forEach((o, k) => { if (k !== el.selectedIndex) out.push({ i, lb: lb.slice(0, 20) + ' ▸ ' + (o.text || '').slice(0, 20), opt: k }); }); }
      else out.push({ i, lb });
    });
    return out.slice(0, MAX_ITEMS);
  }
  const winScope = () => { const w = $1('#win'); return w && !w.hidden ? w.querySelector('.win-body') || w : null; };
  function winKey() {
    const w = $1('#win'); if (!w || w.hidden) return null;
    const tab = [...w.querySelectorAll('.tabs .on, [data-tab].on, .tab.on, button.on')].map(x => labelOf(x)).join('/');
    return (w.dataset.title || '') + ' | ' + tab;
  }
  async function act(it, scope) {
    const els = clickables(scope); let el = els[it.i];
    if (!el || (labelOf(el) !== it.lb && it.opt == null)) { el = els.find(e => labelOf(e) === it.lb); }
    if (!el) return false;
    if (it.opt != null) { el.selectedIndex = it.opt; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }
    else el.click();
    return true;
  }
  async function enter(e) {   // 들머리 하나 열기
    if (e.k === 'bld') { G.p.city = e.city; refresh(); openBuilding(e.id, true); await sleep(300); try { tvnClose(); } catch (x) { } return true; }
    const sc = $1(e.scope); if (!sc) return false; return act(e, sc);
  }
  async function replay(path) {
    restore(); await sleep(60);
    if (!(await enter(path[0]))) return false; await sleep(350); await drain(15000);
    for (let k = 1; k < path.length; k++) { const sc = winScope(); if (!sc) return false; if (!(await act(path[k], sc))) return false; await sleep(300); await drain(15000); }
    return true;
  }
  const pathTag = path => path.map(p => p.k === 'bld' ? '건물 ' + p.id : p.lb).join(' › ');
  const visited = new Set();
  async function explore(path, depth) {
    if (!(await replay(path))) { R.notes.push(pathTag(path) + ' | 다시 들어가지 못함(무작위 일로 길이 바뀜)'); return; }
    cur.tag = pathTag(path); scan();
    const key = winKey(); if (!key) return;
    if (visited.has(key)) return; visited.add(key); R.wins[key] = cur.tag;
    const list = items(winScope());
    const kids = [];
    for (const it of list) {
      if (!(await replay(path))) break;
      const tag = pathTag(path) + ' › ' + it.lb; cur.tag = tag; const e0 = R.errs.length;
      try {
        await within(async () => { if (await act(it, winScope())) { R.acts++; await sleep(400); await drain(25000); } }, CLICK_LIMIT_MS, () => R.fails.push(tag + ' | 1분 넘게 안 끝남'));
      } catch (x) { R.fails.push(tag + ' | 예외 ' + (x && x.message)); }
      scan(); R.steps.push(tag + (R.errs.length > e0 ? ' ⚠' : ''));
      const k2 = winKey(); if (k2 && k2 !== key && !visited.has(k2) && depth < MAX_DEPTH) kids.push(it);
    }
    for (const it of kids) await explore(path.concat([it]), depth + 1);
  }
  function entries() {
    const out = [];
    for (const sc of ['#topbar', '#cmd']) { const s = $1(sc); items(s).forEach(it => out.push(Object.assign({ k: 'sel', scope: sc }, it))); }
    const city0 = G.p.city, have = {};
    for (const id of Object.keys(BUILD)) {
      let c = G.cities[city0] && (G.cities[city0].bld || []).includes(id) ? city0 : null;
      if (!c) { const f = Object.values(G.cities).find(x => (x.bld || []).includes(id)); c = f && f.id; }
      if (c) out.push({ k: 'bld', id, city: c, lb: 'bld:' + id });
    }
    return out;
  }
  async function crawl(from, to) {
    const E = entries(); R.notes.push('들머리 ' + E.length + '개');
    for (const e of E.slice(from || 0, to || E.length)) {
      // 들머리 자체 누르기 (창이 안 열리는 단추도 오류는 본다)
      cur.tag = pathTag([e]); const e0 = R.errs.length;
      await within(async () => { if (await replay([e])) { R.acts++; scan(); } }, CLICK_LIMIT_MS, () => R.fails.push(cur.tag + ' | 1분 넘게 안 끝남'));
      R.steps.push(cur.tag + (R.errs.length > e0 ? ' ⚠' : ''));
      await explore([e], 1);
    }
  }

  // ---------- 사건·기술·5년 ----------
  async function guarded(tag, fn, ms) { cur.tag = tag; const e0 = R.errs.length; try { await within(fn, ms || CLICK_LIMIT_MS, () => R.fails.push(tag + ' | 시간 초과')); } catch (x) { R.fails.push(tag + ' | 예외 ' + (x && x.message)); } scan(); R.steps.push(tag + (R.errs.length > e0 ? ' ⚠' : '')); }
  async function events() {
    const L = HEV.filter(e => e.y >= 1894 && e.y <= 1899);
    for (const e of L) { restore(); await guarded('사건 ' + e.id, async () => { hevDone()[e.id] = 1; HEV_Q.length = 0; HEV_Q.push(e); runEvents(); await sleep(700); await drain(60000); }, 90000); }
    for (const e of PEV) { restore(); await guarded('개인 사건 ' + e.id, async () => { const pr = e.run(); await sleep(500); await drain(40000); await Promise.race([pr, sleep(3000)]); }, 70000); }
    R.notes.push('사건 ' + L.length + ' · 개인 사건 ' + PEV.length);
  }
  async function techs() {
    for (const t of TECHS) { restore(); await guarded('기술 ' + t.id, async () => { const pr = finishTech(t); try { techVidShow(t.id); } catch (x) { } await sleep(600); scan(); await drain(20000); await Promise.race([pr, sleep(2000)]); }, 40000); }
    // 연구 창: 갈래 탭을 모두 열고 기술 칸을 하나씩 눌러 본다 (crawl 이 MAX_ITEMS 에서 자른 것까지)
    restore(); await guarded('연구 창', async () => { researchWin(); await sleep(500); const tabs = [...document.querySelectorAll('#win .tabs button, #win [data-tab]')]; for (let i = 0; i < tabs.length; i++) { const tb = [...document.querySelectorAll('#win .tabs button, #win [data-tab]')][i]; if (!tb) continue; tb.click(); await sleep(250); scan(); const cells = clickables(winScope()).filter(x => !x.closest('.tabs')); for (let j = 0; j < cells.length; j++) { const c2 = clickables(winScope()).filter(x => !x.closest('.tabs'))[j]; if (!c2) break; c2.click(); R.acts++; await sleep(120); await drain(5000); scan(); if (!winKey()) { researchWin(); await sleep(200); const t2 = [...document.querySelectorAll('#win .tabs button, #win [data-tab]')][i]; t2 && t2.click(); await sleep(150); } } } }, 900000);
    R.notes.push('기술 ' + TECHS.length);
  }
  async function years(n) {
    restore(); G.p.money = Math.max(G.p.money, 200000);
    for (let mo = 0; mo < 12 * n + 2; mo++) {
      cur.tag = '흘려보내기 ' + G.y + '.' + G.m; let done = false, err = null;
      const pr = passDays(30).then(() => { done = true; }, e => { err = e; done = true; });
      const t0 = Date.now(); let endShown = false;
      while (!done && Date.now() - t0 < 150000) { await drain(1500); await sleep(150); const en0 = $1('#ending'); if (en0 && !en0.hidden) { endShown = true; break; } }
      if (endShown) { await sleep(1500); scan(); const en1 = $1('#ending'); R.notes.push('엔딩 ' + G.y + '.' + G.m + ' : ' + (en1.innerText || '').replace(/\s+/g, ' ').slice(0, 120)); const bs = [...en1.querySelectorAll('button')].filter(shown); R.notes.push('엔딩 단추: ' + bs.map(b => labelOf(b)).join(' / ')); break; }   // 체험판은 5년 뒤 엔딩 화면이 누르기를 기다린다
      if (err) push(R.errs, cur.tag + ' | passDays ' + (err.stack || err).toString().slice(0, 300));
      if (!done) { R.fails.push(cur.tag + ' | 한 달이 2분 반 넘게 안 끝남'); break; }
      await drain(20000); scan();
      const en = $1('#ending'); if (en && !en.hidden) { R.notes.push('엔딩 ' + G.y + '.' + G.m + ' : ' + (en.innerText || '').slice(0, 80)); scan(); break; }
      G.p.sta = 100; if (G.p.st) G.p.st.hp = 100;
    }
    R.notes.push('흘려보내기 끝 ' + G.y + '.' + G.m);
  }
  async function newGame() {
    cur.tag = '인물 만들기';
    $1('#t-new').click(); await sleep(1200); scan();
    // 인물 만들기 화면의 단추들 (시작 단추·뒤로 빼고)
    const cc = $1('#create'); for (const el of clickables(cc).filter(x => !/^(cc-go|cc-back)$/.test(x.id)).slice(0, 60)) { try { el.click(); R.acts++; await sleep(120); scan(); } catch (x) { } }
    $1('#cc-go').click(); await sleep(2500);
    cur.tag = '새 게임'; await drain(40000);
    G.p.money = 500000; G.p.sta = 100;
    snap();
  }
  window.C2 = { R, newGame, crawl, events, techs, years, drain, scan, restore, entries: () => entries().map(e => e.lb) };
})();
