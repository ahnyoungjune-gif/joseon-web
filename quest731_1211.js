/* ==== quest731_1211.js (설계2 지시 → 워커, 2026-12-11, 오너 「일단 만들어」 승인) — 「사라진 환자들」(731부대 미션) ====
   설계: D:\조선입지전_새프로젝트\설계2\731퀘스트_1211\731부대_미션_설계서.md · 731_출처대조.md
   - 시대: 일제강점기(colonial())에서만, 그리고 Q731_TUNE.minYear(1936)~maxYear(1945) 사이에만 단서가 나온다(시설은 「1930년대 중반~1945」).
   - 단서 3개(공통 1 + 직업 고유 2)가 모이면 시작 전 안내(무거운 내용·연령·허구) + 건너뛰기/시작.
   - 7단계: 1 소문·단서 → 2 동료(역할 5) → 3 잠입·정찰(싸움 없음) → 4 구출(실패=일부 구출) → 5 기록·시설(괴멸) → 6 치료(날짜가 지나야 회복) → 7 증언 기록 → 끝에 역사 해설 카드 한 번(도감에도 남음).
   - 표현: 실험 장면 없음(빈 방·종이만), 희생자 이름·고향·삶, 가해 쪽은 직책만, 실명·희생자 수 수치 안 씀, 복수 연출 없음.
   - 보상: 업적 4(Achv1207.register/unlock), 명성·평판(조선·중국·러시아)·직업 평판, 의학 기록 책, 칭호. 돈·무기 없음.
   - 저장: G.p.q731 (옛 저장엔 없음 → 처음 볼 때 기본값). 글: quest731_1211_data.js (파이프 26칸, 없는 칸은 영어).
   - 생리학자 연구점(physzoo1211.js PHYSZOO1211.evBonus/medBonus)이 「증거 판별」·치료에 더해진다.
   - 체험판(window.DEMO)에서는 아무것도 하지 않는다. 끄기: ?q731=0 */
(function () {
  'use strict';
  try { if (/[?&]q731=0/.test(location.search)) return; } catch (e) { }
  if (window.Q731 || window.DEMO) return;

  const TUNE = window.Q731_TUNE = {
    minYear: 1936, maxYear: 1945,
    clueDay: 1 / 40, clueMain: 1.6,          // 하루 단서 확률(의사·생리학자 ×1.6), 한 달 1개까지
    askChance: 0.5,                          // 건물 「수상한 소문 듣기」(한 달 1번)
    people: 10, rescueMin: 5,
    scoutDays: 2, scoutSlowDays: 3,
    recov0: 10, recovWeak: 10, dayNat: 2,
    care: { food: 7, inf: 8, mind: 6 },
    searchCool: 7, searchP: 0.55,
    fame: 60, fameDex: 40, rep: [10, 20, 10], jobRep: { doctor: 30, physio: 30, def: 10 }
  };
  /* 직업 id(작업순서.csv) → 고유 단서 2개 */
  const JOB_CLUES = {
    doctor: ['frost', 'chart'], physio: ['order', 'frost'], spy: ['freight', 'transfer'], police: ['transfer', 'freight'], clerk: ['transfer', 'chart'],
    interp: ['letter', 'rumor'], agri: ['cattle', 'order'], bio: ['cattle', 'order'], natural: ['cattle', 'rumor'], animal: ['cattle', 'order'], chem: ['order', 'chart'],
    driver: ['train', 'freight'], captain: ['freight', 'rumor'], sailor: ['freight', 'rumor'], cartog: ['train', 'freight'],
    peddler: ['rumor', 'freight'], shop: ['rumor', 'order'], barowner: ['rumor', 'letter'], gambler: ['rumor', 'freight']
  };
  const DEF_CLUES = ['rumor', 'freight'];
  /* 역할 → 이 역할을 내가 맡을 수 있는 직업 */
  const ROLES = ['ev', 'inf', 'cmb', 'lang', 'tr'];
  const ROLE_JOBS = { ev: ['physio', 'doctor'], inf: ['spy'], cmb: ['officer', 'sword', 'martial', 'boxer', 'fighter'], lang: ['interp'], tr: ['driver', 'captain', 'sailor'] };
  const ROLE_STAT = { ev: 'int', inf: 'tac', cmb: 'str', lang: 'spe', tr: 'tac' };
  /* 직업 보너스(설계서 3절 표) */
  const JB = {
    ev: { physio: 2, doctor: 1 }, treat: { doctor: 2, physio: 1 }, food: { cook: 1, housewife: 1, farmer: 1 }, mind: { monk: 1, taoist: 1, shaman: 1 },
    scout: { spy: 1, cartog: 1, explorer: 1, tiger: 1, wood: 1, peddler: 1, shop: 1, barowner: 1, gambler: 1 }, map: { cartog: 1 },
    fac: { chem: 2, phys: 1, eng: 1, craft: 1 }, rec: { police: 1, clerk: 1, phys: 1, eng: 1, craft: 1 }, dex: { teacher: 1, scholar: 1, painter: 1 },
    clue: { agri: 1, bio: 1, natural: 1, animal: 1, police: 1, clerk: 1 }
  };
  /* 도감 10명(허구): 국적 cn 6 · kr 2 · ru 2 — 실제 통계 아님 */
  const PEOPLE = [{ id: 1, nat: 'cn' }, { id: 2, nat: 'cn' }, { id: 3, nat: 'cn' }, { id: 4, nat: 'cn' }, { id: 5, nat: 'cn' }, { id: 6, nat: 'cn' },
    { id: 7, nat: 'kr' }, { id: 8, nat: 'kr' }, { id: 9, nat: 'ru' }, { id: 10, nat: 'ru' }];
  const SLOW = { 2: 0.7, 5: 0.6, 9: 0.8 };                     // 회복이 느린 사람(숨기지 않는다)
  const RESCUE_ORDER = [1, 7, 9, 2, 3, 8, 10, 4, 5, 6];

  /* ---------- 글 ---------- */
  const LANGS = window.TJ_LANG_ORDER1210 || ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar', 'hi', 'ms', 'nl', 'sv', 'cs', 'hu', 'fil', 'ro'];
  const lang = () => { try { return (window.TJ_LANG1210 && TJ_LANG1210.cur()) || window.LANG || 'ko'; } catch (e) { return 'ko'; } };
  function tx(k, ...a) {
    const raw = (window.Q731_TXT || {})[k]; if (raw == null) return k;
    const p = raw.split('|'); let i = LANGS.indexOf(lang()); if (i < 0) i = 1;
    let s = p[i]; if (!s) s = p[1] || p[0];
    a.forEach((x, j) => { s = s.split('{' + j + '}').join(String(x)); }); return s;
  }
  const pipe26 = k => { const raw = (window.Q731_TXT || {})[k] || k; const p = raw.split('|'); while (p.length < LANGS.length) p.push(p[1] || p[0]); return p.join('|'); };
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const hasG = () => typeof G !== 'undefined' && G && G.p;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const prof = () => { try { return G.p.prof || ''; } catch (e) { return ''; } };
  const jb = (kind, j) => (JB[kind] && JB[kind][j || prof()]) || 0;
  const rnd = () => (window.Q731_RNG ? window.Q731_RNG() : Math.random());
  const news = (t, big) => { try { G.news.push((big ? '!' : '') + t); } catch (e) { } };
  const toastS = (t, ms) => { try { toast(t, ms); } catch (e) { } };
  const phys = () => window.PHYSZOO1211 || null;
  const evPhys = () => { try { return phys() ? phys().evBonus() : 0; } catch (e) { return 0; } };
  const medPhys = () => { try { return phys() ? phys().medBonus() : 0; } catch (e) { return 0; } };

  /* ---------- 저장(옛 저장 호환: 없는 키는 기본값) ---------- */
  function S() {
    const p = G.p; let s = p.q731;
    if (!s || typeof s !== 'object') s = p.q731 = {};
    if (s.v !== 1) s.v = 1;
    if (!Array.isArray(s.clues)) s.clues = [];
    if (!s.st) s.st = 'none';                 // none | ready | skipped | on | done
    if (!s.step) s.step = 1;
    if (!s.roles || typeof s.roles !== 'object') s.roles = {};
    if (!s.scout || typeof s.scout !== 'object') s.scout = {};
    if (!Array.isArray(s.rescued)) s.rescued = [];
    if (!s.recov || typeof s.recov !== 'object') s.recov = {};
    if (!s.raid || typeof s.raid !== 'object') s.raid = {};
    if (!s.dex || typeof s.dex !== 'object') s.dex = {};
    if (!s.tries || typeof s.tries !== 'object') s.tries = {};
    if (!s.care || typeof s.care !== 'object') s.care = {};
    if (!s.rep || typeof s.rep !== 'object') s.rep = { kr: 0, cn: 0, ru: 0 };
    if (!s.ach || typeof s.ach !== 'object') s.ach = {};
    if (s.jobRep == null) s.jobRep = 0;
    return s;
  }
  const has = () => hasG() && G.p.q731 && typeof G.p.q731 === 'object';

  /* ---------- 시대 조건 ---------- */
  function isColonial() {
    try { if (typeof colonial === 'function') return !!colonial(); } catch (e) { }
    try { return !!((G.era === 'colonial' || G.colonial) && !G.liberated); } catch (e) { return false; }
  }
  function eligible() { return hasG() && isColonial() && G.y >= TUNE.minYear && G.y <= TUNE.maxYear; }
  function clueList() { return ['village'].concat(JOB_CLUES[prof()] || DEF_CLUES); }

  /* ---------- 단서 ---------- */
  function giveClue(force) {
    if (!hasG()) return null; const s = S();
    if (!force && !eligible()) return null;
    const left = clueList().filter(c => !s.clues.includes(c)); if (!left.length) return null;
    const c = left[0]; s.clues.push(c);
    news(tx('q731.n.clue', tx('q731.clue.' + c)), true);
    if (s.clues.length >= 3 && s.st === 'none') {
      s.st = 'ready'; s.pendingIntro = 1; news(tx('q731.n.ready'), true);
      unlock(1);
    }
    return c;
  }
  function monthKey() { return (G.y || 0) * 12 + (G.m || 0); }
  function dayTick() {
    if (!hasG()) return;
    if (!G.p.q731 && !eligible()) return;                    // 시대가 아니면 저장에 키도 만들지 않는다
    const s = S();
    if (s.st === 'none' && eligible() && s.clueM !== monthKey()) {
      let p = TUNE.clueDay * ((prof() === 'doctor' || prof() === 'physio') ? TUNE.clueMain : 1) * (1 + 0.25 * jb('clue') + 0.15 * evPhys());
      if (rnd() < p) { s.clueM = monthKey(); giveClue(); }
    }
    if (s.st === 'on' && s.step === 6) { for (const id of s.rescued) s.recov[id] = clamp((s.recov[id] || 0) + TUNE.dayNat * (SLOW[id] || 1), 0, 100); }
  }
  if (window.M23 && M23.wrap) M23.wrap('dailyTick', f => function () { const r = f.apply(this, arguments); try { dayTick(); } catch (e) { console.error('[q731]', e); } return r; });

  /* ---------- 업적 ---------- */
  const ACH = [1, 2, 3, 4].map(n => ({ api: 'ACH_Q731_' + n, cat: 'q731' }));
  function regAch() {
    try { if (window.Achv1207 && Achv1207.register && !regAch._d) { Achv1207.register(ACH.map((a, i) => ({ api: a.api, cat: a.cat, name: pipe26('q731.ach.' + (i + 1) + '.n'), desc: pipe26('q731.ach.' + (i + 1) + '.d') }))); regAch._d = 1; } } catch (e) { }
  }
  function unlock(n) {
    const s = S(); if (s.ach[n]) return; s.ach[n] = 1; regAch();
    try { if (window.Achv1207 && Achv1207.unlock) Achv1207.unlock('ACH_Q731_' + n); } catch (e) { }
  }

  /* ---------- 창 도우미 ---------- */
  const CSS = `.q731 .q731-fict{font-size:12px;opacity:.8;border-left:3px solid #8a6a3a;padding:2px 8px;margin:4px 0 8px}
.q731 .q731-row{border:1px solid #8a6a3a55;border-radius:8px;padding:6px 8px;margin:6px 0}
.q731 .q731-bar{display:flex;justify-content:space-between;gap:8px;margin-top:10px}
.q731 .q731-opts{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}
.q731 .q731-opts button.on{outline:2px solid #c9a24a;font-weight:700}
.q731 .q731-real{background:#f4ecd8;color:#2a1b0c;border:1px solid #8a6a3a;border-radius:8px;padding:8px 10px}
.q731 .q731-real p{margin:4px 0}.q731 .q731-src{font-size:11px;opacity:.8}
.q731 .q731-dex{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:6px}
.q731 .q731-card{border:1px solid #8a6a3a77;border-radius:8px;padding:6px 8px;background:#0001}
.q731 .q731-card small{opacity:.8}.q731 .q731-tag{font-size:10px;border:1px solid #8a6a3a;border-radius:6px;padding:0 4px;margin-left:4px}
.q731 .q731-pg{height:8px;background:#0003;border-radius:4px}.q731 .q731-pg>div{height:100%;background:#3a7a3a;border-radius:4px}`;
  function css() { if (document.getElementById('q731-css')) return; const st = document.createElement('style'); st.id = 'q731-css'; st.textContent = CSS; document.head.appendChild(st); }
  function win(title, body, bind) {
    css();
    const html = `<div class="q731">${body}</div>`;
    try { openWin(title, html, w => { try { bind && bind(w); } catch (e) { console.error('[q731]', e); } }); } catch (e) { console.error('[q731] openWin', e); }
  }
  /* 왼쪽 = 닫기/건너뛰기, 오른쪽 = 다음/시작 */
  const bar = (left, right) => `<div class="q731-bar"><div>${left || ''}</div><div>${right || ''}</div></div>`;
  const btn = (id, label, dis) => `<button class="mini-btn" data-q="${id}"${dis ? ' disabled' : ''}>${esc(label)}</button>`;
  const on = (w, id, fn) => { const b = w.querySelector(`[data-q="${id}"]`); if (b) b.addEventListener('click', fn); };
  const fict = () => `<div class="q731-fict">${esc(tx('q731.fict'))}</div>`;
  const pName = id => tx('q731.dex.' + id + '.name');

  /* ---------- 시작 전 안내 ---------- */
  function introWin() {
    const s = S(); s.pendingIntro = 0;
    win(tx('q731.title'), `<p>${esc(tx('q731.warn'))}</p>${fict()}<p class="sub">${esc(tx('q731.clues', s.clues.length))}</p>
      <ul>${s.clues.map(c => `<li>${esc(tx('q731.clue.' + c))}</li>`).join('')}</ul>${bar(btn('skip', tx('q731.b.skip')), btn('start', tx('q731.b.start')))}`, w => {
      on(w, 'skip', () => { skip(); try { closeWin(); } catch (e) { } });
      on(w, 'start', () => { start(); mainWin(); });
    });
  }
  function skip() { const s = S(); if (s.st === 'on' || s.st === 'done') return; s.st = 'skipped'; toastS(tx('q731.skipped'), 4500); }
  function start() { const s = S(); if (s.clues.length < 3 || s.st === 'done') return false; if (s.st !== 'on') { s.st = 'on'; s.step = 2; } return true; }

  /* ---------- 2 동료 ---------- */
  function rets() { try { return (G.ret || []).filter(r => r && r.id != null); } catch (e) { return []; } }
  function retScore(r, role) { const v = (r.st && +r.st[ROLE_STAT[role]]) || 30; return Math.round((1 + clamp(v / 40, 0, 2)) * 10) / 10; }
  function optsFor(role, s) {
    const out = [];
    const mine = ROLE_JOBS[role].includes(prof());
    const usedMe = ROLES.some(r => r !== role && s.roles[r] && s.roles[r].who === 'me');
    if (mine && !usedMe) out.push({ who: 'me', label: tx('q731.pick.me'), sc: 3 + (role === 'ev' ? jb('ev') : 0) });
    const used = new Set(ROLES.filter(r => r !== role && s.roles[r] && String(s.roles[r].who).startsWith('ret:')).map(r => s.roles[r].who));
    rets().filter(r => !used.has('ret:' + r.id)).sort((a, b) => retScore(b, role) - retScore(a, role)).slice(0, 3)
      .forEach(r => out.push({ who: 'ret:' + r.id, label: r.n, sc: retScore(r, role) }));
    out.push({ who: 'npc', label: tx('q731.pick.npc'), sc: 1 });
    return out;
  }
  function autoRoles(s) { for (const r of ROLES) { if (s.roles[r]) continue; const o = optsFor(r, s); s.roles[r] = { who: o[0].who, sc: o[0].sc }; } }
  function setRole(role, who) { const s = S(); const o = optsFor(role, s).find(x => x.who === who); if (!o) return false; s.roles[role] = { who: o.who, sc: o.sc }; return true; }
  const rs = (s, r) => (s.roles[r] && +s.roles[r].sc) || 1;
  const total = s => Math.round(ROLES.reduce((a, r) => a + rs(s, r), 0) * 10) / 10;

  /* ---------- 3 정찰 ---------- */
  async function scout(i) {
    const s = S(); if (s.scout[i]) return s.scout[i];
    const p = 0.35 + rs(s, 'inf') / 6 + 0.15 * jb('scout');
    const fast = rnd() < p; s.scout[i] = fast ? 'ok' : 'slow';
    await days(fast ? TUNE.scoutDays : TUNE.scoutSlowDays);
    if ([1, 2, 3].every(k => s.scout[k])) { s.map = 1 + jb('map') + (jb('scout') && prof() === 'spy' ? 1 : 0); }
    return s.scout[i];
  }
  async function days(n) { try { if (typeof passDays === 'function') await passDays(n); } catch (e) { console.error('[q731] passDays', e); } }

  /* ---------- 4 구출 ---------- */
  function rescueCount(s) {
    const n = 3 + total(s) / 2 + (s.map || 0) * 0.5 + rs(s, 'tr') / 3 + (s.pri === 'walk' ? 1 : 0);
    return clamp(Math.round(n), TUNE.rescueMin, TUNE.people);
  }
  function rescue(pri) {
    const s = S(); if (s.rescued.length) return s.rescued.length;
    s.pri = pri === 'walk' ? 'walk' : 'weak';
    const n = rescueCount(s); s.rescued = RESCUE_ORDER.slice(0, n);
    for (const id of s.rescued) s.recov[id] = TUNE.recov0 + (s.pri === 'weak' ? TUNE.recovWeak : 0);
    unlock(2); s.step = 5; return n;
  }

  /* ---------- 5 기록·시설 ---------- */
  function raid(kind) {
    const s = S(); if (s.raid[kind] === 'ok') return 'ok';
    if (kind === 'rec') {
      s.tries.rec = (s.tries.rec || 0) + 1;
      const p = 0.4 + rs(s, 'ev') / 10 + 0.1 * jb('rec') + 0.05 * evPhys() + 0.25 * (s.tries.rec - 1);
      s.raid.rec = rnd() < p ? 'ok' : 'part';
      if (s.raid.rec === 'ok') unlock(3);
      return s.raid.rec;
    }
    s.raid[kind] = 'ok'; return 'ok';
  }
  const raidDone = s => s.raid.fac === 'ok' && s.raid.road === 'ok' && (s.raid.rec === 'ok' || (s.tries.rec || 0) >= 2);

  /* ---------- 6 치료 ---------- */
  function care(kind) {
    const s = S(); const d = (G.p.days || 0); if (s.care[kind] === d) return false; s.care[kind] = d;
    let add = TUNE.care[kind] || 5;
    if (kind === 'inf') add += 3 * jb('treat') + medPhys() / 3;
    if (kind === 'food') add += 4 * jb('food');
    if (kind === 'mind') add += 4 * jb('mind');
    for (const id of s.rescued) s.recov[id] = clamp((s.recov[id] || 0) + add * (SLOW[id] || 1), 0, 100);
    return true;
  }
  const allWell = s => s.rescued.length && s.rescued.every(id => (s.recov[id] || 0) >= 100);

  /* ---------- 7 증언 ---------- */
  function listen(id) {
    const s = S(); if (s.dex[id]) return 'ok';
    const pp = PEOPLE.find(p => p.id === id); if (!pp || !s.rescued.includes(id)) return 'no';
    const lw = s.roles.lang && s.roles.lang.who;
    if (pp.nat !== 'kr' && lw === 'npc' && !s.tries['l' + id]) { s.tries['l' + id] = 1; if (rnd() < 0.5) return 'interp'; }
    s.dex[id] = 1;
    if (jb('dex')) { const more = s.rescued.find(x => !s.dex[x] && x !== id && (PEOPLE.find(p => p.id === x).nat === 'kr' || lw !== 'npc')); if (more) s.dex[more] = 1; }
    if (Object.keys(s.dex).length >= TUNE.people) dexFull();
    return 'ok';
  }
  function dexFull() { const s = S(); if (s.title) return; s.title = 1; unlock(4); try { G.p.fame = (G.p.fame || 0) + TUNE.fameDex; } catch (e) { } news(tx('q731.rw.title'), true); }
  function finish() {
    const s = S(); if (s.st === 'done') return false;
    s.st = 'done'; s.step = 8; s.book = 1;
    const jr = TUNE.jobRep[prof()] || TUNE.jobRep.def; s.jobRep += jr;
    s.rep.kr += TUNE.rep[0]; s.rep.cn += TUNE.rep[1]; s.rep.ru += TUNE.rep[2];
    try { G.p.fame = (G.p.fame || 0) + TUNE.fame; } catch (e) { }
    news(tx('q731.done'), true);
    s.realPending = 1; return true;
  }
  function search() {
    const s = S(); const d = G.p.days || 0; if (s.lastSearch != null && d - s.lastSearch < TUNE.searchCool) return null;
    s.lastSearch = d; const left = RESCUE_ORDER.filter(id => !s.rescued.includes(id)); if (!left.length) return null;
    if (rnd() < TUNE.searchP + rs(s, 'lang') / 20) { const id = left[0]; s.rescued.push(id); s.recov[id] = 60; return id; }
    return 0;
  }

  /* ---------- 화면 ---------- */
  function head(s) { return `${fict()}<p class="sub"><b>${esc(tx('q731.stage', Math.min(7, s.step), tx('q731.s' + Math.min(7, s.step))))}</b></p>`; }
  function mainWin() {
    if (!hasG()) return; const s = S();
    if (s.st === 'none' || s.st === 'ready' || s.st === 'skipped') { if (s.clues.length >= 3) return introWin(); return clueWin(); }
    if (s.st === 'done') { if (s.realPending) return realWin(); return journalWin(); }
    const T = tx('q731.title');
    if (s.step === 2) {
      autoRoles(s);
      const rows = ROLES.map(r => `<div class="q731-row"><b>${esc(tx('q731.r.' + r))}</b> · <small>${esc(tx('q731.score', rs(s, r)))}</small>
        <div class="q731-opts">${optsFor(r, s).map(o => `<button class="mini-btn${s.roles[r].who === o.who ? ' on' : ''}" data-role="${r}" data-who="${esc(o.who)}">${esc(o.label)} · ${o.sc}</button>`).join('')}</div></div>`).join('');
      return win(T, `${head(s)}<p>${esc(tx('q731.d2'))}</p>${rows}<p><b>${esc(tx('q731.score', total(s)))}</b>${jb('ev') ? ' · ' + esc(tx('q731.jb', jb('ev'))) : ''}</p>${bar(btn('close', tx('q731.b.close')), btn('next', tx('q731.b.next')))}`, w => {
        w.querySelectorAll('[data-role]').forEach(b => b.addEventListener('click', () => { setRole(b.dataset.role, b.dataset.who); mainWin(); }));
        on(w, 'close', () => closeWin()); on(w, 'next', () => { s.step = 3; mainWin(); });
      });
    }
    if (s.step === 3) {
      const rows = [1, 2, 3].map(i => `<div class="q731-row">${btn('sc' + i, tx('q731.scout.' + i), !!s.scout[i])} ${s.scout[i] ? esc(tx(s.scout[i] === 'ok' ? 'q731.scout.ok' : 'q731.scout.slow')) : ''}</div>`).join('');
      const done = [1, 2, 3].every(k => s.scout[k]);
      return win(T, `${head(s)}<p>${esc(tx('q731.d3'))}</p>${rows}${done ? `<p>${esc(tx('q731.map'))}${jb('map') + jb('scout') ? ' · ' + esc(tx('q731.jb', jb('map') + jb('scout'))) : ''}</p><p><i>${esc(tx('q731.scene3'))}</i></p>` : ''}${bar(btn('close', tx('q731.b.close')), btn('next', tx('q731.b.next'), !done))}`, w => {
        [1, 2, 3].forEach(i => on(w, 'sc' + i, async () => { await scout(i); mainWin(); }));
        on(w, 'close', () => closeWin()); on(w, 'next', () => { s.step = 4; mainWin(); });
      });
    }
    if (s.step === 4) {
      return win(T, `${head(s)}<p>${esc(tx('q731.d4'))}</p><p>${esc(tx('q731.pri.q'))}</p>${bar(btn('close', tx('q731.b.close')), btn('weak', tx('q731.pri.weak')) + ' ' + btn('walk', tx('q731.pri.walk')))}`, w => {
        on(w, 'close', () => closeWin());
        const go = k => { const n = rescue(k); resultWin(`<p>${esc(tx('q731.res.rescue', n))}</p>${n < TUNE.people ? `<p>${esc(tx('q731.res.part'))}</p>` : ''}`); };
        on(w, 'weak', () => go('weak')); on(w, 'walk', () => go('walk'));
      });
    }
    if (s.step === 5) {
      const r = s.raid; const line = (k, ok) => r[k] ? `<small>${esc(tx(k === 'rec' ? (r.rec === 'ok' ? 'q731.res.rec' : 'q731.res.recPart') : 'q731.res.' + k))}</small>` : '';
      const rows = ['rec', 'fac', 'road'].map(k => `<div class="q731-row">${btn('r' + k, tx('q731.raid.' + k), r[k] === 'ok' || (k === 'rec' && (s.tries.rec || 0) >= 2))} ${line(k)}${k === 'fac' && jb('fac') && r.fac ? ' · ' + esc(tx('q731.jb', jb('fac'))) : ''}${k === 'rec' && (jb('rec') || evPhys()) && r.rec ? ' · ' + esc(tx('q731.jb', jb('rec') + evPhys())) : ''}</div>`).join('');
      return win(T, `${head(s)}<p>${esc(tx('q731.d5'))}</p>${rows}${bar(btn('close', tx('q731.b.close')), btn('next', tx('q731.b.next'), !raidDone(s)))}`, w => {
        ['rec', 'fac', 'road'].forEach(k => on(w, 'r' + k, () => { raid(k); mainWin(); }));
        on(w, 'close', () => closeWin()); on(w, 'next', () => { s.step = 6; mainWin(); });
      });
    }
    if (s.step === 6) {
      const d = G.p.days || 0;
      const ppl = s.rescued.map(id => { const v = Math.round(s.recov[id] || 0); return `<div class="q731-row"><b>${esc(pName(id))}</b> · <small>${esc(tx('q731.recov', v))}</small><div class="q731-pg"><div style="width:${v}%"></div></div></div>`; }).join('');
      const cb = k => btn('c' + k, tx('q731.care.' + k), s.care[k] === d);
      return win(T, `${head(s)}<p>${esc(tx('q731.d6'))}</p><div class="q731-opts">${cb('food')}${cb('inf')}${cb('mind')}</div>${['food', 'inf', 'mind'].every(k => s.care[k] === d) ? `<p><small>${esc(tx('q731.care.done'))}</small></p>` : ''}${ppl}${bar(btn('close', tx('q731.b.close')), allWell(s) ? btn('next', tx('q731.b.next')) : btn('day', tx('q731.b.day')))}`, w => {
        ['food', 'inf', 'mind'].forEach(k => on(w, 'c' + k, () => { care(k); mainWin(); }));
        on(w, 'close', () => closeWin()); on(w, 'day', async () => { await days(1); mainWin(); }); on(w, 'next', () => { s.step = 7; mainWin(); });
      });
    }
    if (s.step === 7) {
      const rows = s.rescued.map(id => `<div class="q731-row"><b>${esc(pName(id))}</b> <span class="q731-tag">${esc(tx('q731.dex.fict'))}</span> · <small>${esc(tx('q731.dex.' + id + '.who'))}</small><br>${s.dex[id] ? `<i>“${esc(tx('q731.dex.' + id + '.text'))}”</i>` : btn('l' + id, tx('q731.listen'))}</div>`).join('');
      const all = s.rescued.every(id => s.dex[id]);
      return win(T, `${head(s)}<p>${esc(tx('q731.d7'))}</p>${rows}${jb('dex') ? `<p><small>${esc(tx('q731.jb', jb('dex')))}</small></p>` : ''}${bar(btn('close', tx('q731.b.close')), btn('next', tx('q731.b.next'), !all))}`, w => {
        s.rescued.forEach(id => on(w, 'l' + id, () => { const r = listen(id); if (r === 'interp') toastS(tx('q731.needInterp'), 4000); else toastS(tx('q731.recorded', pName(id))); mainWin(); }));
        on(w, 'close', () => closeWin()); on(w, 'next', () => { finish(); realWin(); });
      });
    }
  }
  function resultWin(html) { const s = S(); win(tx('q731.title'), `${head(s)}${html}${bar('', btn('next', tx('q731.b.next')))}`, w => on(w, 'next', () => mainWin())); }
  function clueWin() {
    const s = S();
    win(tx('q731.title'), `${fict()}<p class="sub">${esc(tx('q731.clues', s.clues.length))}</p><ul>${s.clues.map(c => `<li>${esc(tx('q731.clue.' + c))}</li>`).join('')}</ul>${bar(btn('close', tx('q731.b.close')), '')}`, w => on(w, 'close', () => closeWin()));
  }
  function realHtml() { return `<div class="q731-real"><b>${esc(tx('q731.real.h'))}</b>${[1, 2, 3, 4, 5].map(i => `<p>${esc(tx('q731.real.' + i))}</p>`).join('')}<p class="q731-src">${esc(tx('q731.real.src'))}</p></div>`; }
  /* 역사 해설 카드: 미션 끝에 한 번 + 도감에 남음 */
  function realWin() {
    const s = S(); const first = s.realPending; s.realPending = 0; s.realSeen = 1;
    const rw = first ? `<p>${esc(tx('q731.done'))}</p><ul><li>${esc(tx('q731.rw.fame', TUNE.fame))}</li><li>${esc(tx('q731.rw.rep', TUNE.rep[0], TUNE.rep[1], TUNE.rep[2]))}</li><li>${esc(tx('q731.rw.job', TUNE.jobRep[prof()] || TUNE.jobRep.def))}</li><li>${esc(tx('q731.rw.book'))}</li>${s.title ? `<li>${esc(tx('q731.rw.title'))}</li>` : ''}</ul>` : '';
    win(tx('q731.real.h'), `${rw}${realHtml()}${fict()}${bar(btn('close', tx('q731.b.close')), btn('dex', tx('q731.dex.title')))}`, w => { on(w, 'close', () => closeWin()); on(w, 'dex', () => journalWin()); });
  }
  /* 증언 도감 + 역사 해설 + 남은 사람 찾기 */
  function journalWin() {
    const s = S();
    const cards = PEOPLE.map(p => s.dex[p.id] ? `<div class="q731-card"><b>${esc(pName(p.id))}</b><span class="q731-tag">${esc(tx('q731.dex.fict'))}</span><br><small>${esc(tx('q731.dex.' + p.id + '.who'))}</small><p><i>“${esc(tx('q731.dex.' + p.id + '.text'))}”</i></p></div>`
      : `<div class="q731-card"><small>${esc(tx('q731.dex.locked'))}</small></div>`).join('');
    const left = PEOPLE.length - s.rescued.length;
    const listenBtns = s.rescued.filter(id => !s.dex[id]).map(id => btn('l' + id, pName(id) + ' · ' + tx('q731.listen'))).join(' ');
    win(tx('q731.dex.title'), `${fict()}<p class="sub">${Object.keys(s.dex).length}/${PEOPLE.length}${s.title ? ' · ' + esc(tx('q731.rw.title')) : ''}${s.book ? ' · ' + esc(tx('q731.rw.book')) : ''}</p><div class="q731-dex">${cards}</div>
      <p><small>${esc(tx('q731.dex.note'))}</small></p>${s.st === 'done' && left > 0 ? `<p>${btn('search', tx('q731.search'))}</p>` : ''}${s.st === 'done' && listenBtns ? `<p>${listenBtns}</p>` : ''}${s.realSeen ? realHtml() : ''}${bar(btn('close', tx('q731.b.close')), '')}`, w => {
      on(w, 'close', () => closeWin());
      on(w, 'search', () => { const r = search(); if (r) toastS(tx('q731.found', pName(r)), 4000); else toastS(tx('q731.notfound')); journalWin(); });
      s.rescued.forEach(id => on(w, 'l' + id, () => { const r = listen(id); toastS(r === 'interp' ? tx('q731.needInterp') : tx('q731.recorded', pName(id))); journalWin(); }));
    });
  }

  /* ---------- 건물 단추: 「수상한 소문 듣기」(병원·약방·주막·장터·역) ---------- */
  const ASK_BLD = ['hospital', 'pharmacy', 'tavern', 'market', 'station'];
  if (window.M23 && M23.wrap) M23.wrap('bActions', f => function (id, c) {
    const A = f.apply(this, arguments);
    try {
      if (!Array.isArray(A) || !hasG() || !ASK_BLD.includes(id) || !eligible()) return A;
      const s = S(); if (s.st !== 'none' || s.clues.length >= 3) return A;
      A.push({ l: tx('q731.ask'), note: tx('q731.clues', s.clues.length), fn: () => { if (s.askM === monthKey()) { toastS(tx('q731.askNone')); return; } s.askM = monthKey(); if (rnd() < TUNE.askChance + 0.1 * jb('clue')) { const c = giveClue(); if (c) { toastS(tx('q731.n.clue', tx('q731.clue.' + c)), 4500); if (S().pendingIntro) setTimeout(introWin, 300); } } else toastS(tx('q731.askNone')); } });
    } catch (e) { console.error('[q731]', e); }
    return A;
  });

  /* ---------- 개인 메뉴 「사라진 환자들」(단서를 1개라도 찾은 뒤) + 안내 창 띄우기 ---------- */
  function addBtn() {
    try {
      if (!hasG()) return;
      const s = G.p.q731;
      if (s && s.pendingIntro) { const w = document.getElementById('win'); if (!w || w.hidden) setTimeout(() => { if (G.p.q731 && G.p.q731.pendingIntro) introWin(); }, 200); }
      if (typeof COMMAND_DOM === 'undefined' || !COMMAND_DOM.personal || typeof commandButton !== 'function') return;
      const per = COMMAND_DOM.personal, have = per.querySelector('.q731btn');
      const show = s && Array.isArray(s.clues) && s.clues.length > 0;
      if (!show) { if (have) have.remove(); return; }
      if (have) return; const b = commandButton(tx('q731.title'), () => mainWin()); b.classList.add('q731btn'); per.appendChild(b);
    } catch (e) { }
  }
  if (window.M23 && Array.isArray(M23.after)) M23.after.push(addBtn); else setInterval(addBtn, 1500);
  setTimeout(regAch, 1500);

  window.Q731 = { TUNE, S: () => S(), has, eligible, isColonial, clueList, giveClue, dayTick, introWin, skip, start, mainWin, journalWin, realWin,
    optsFor, setRole, autoRoles, total, scout, rescue, raid, raidDone, care, allWell, listen, finish, search, tx, PEOPLE, ROLES, unlock };
})();
