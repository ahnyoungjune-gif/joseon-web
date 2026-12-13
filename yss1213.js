// yss1213: 구국영웅전 · 이순신 100 퀘스트 (2026-12-13 오너 지시 "이걸 넣어놔 모든 버전에 등록해놔")
//   자료: yss1213_data.js (YSS1213_DATA) · 글: yss1213/<lang>.js (YSS1213_TX) · 빌드: _tools_yss1213/build.py
//   켜지는 때: 구국영웅전(G.era==='rift') 에서 이순신(G.p.heroId==='yisunsin') 으로 시작했을 때만.
//   하는 일
//     · 달이 바뀔 때 그 달까지 온 퀘스트를 차례로 보여 준다 (이야기 · 선택 · 싸움 · 구국 과제 · 엔딩)
//     · 구국 과제(main_quest)는 앞 과제가 끝나면 시작되고, 기한 달에 조건을 본다. 넘기면 연결된 역사 사건(events.js HEV)을 막는다
//     · 과제가 끝나기 전에는 연결된 역사 사건을 붙잡아 두었다가, 놓치면 그때 일어나게 한다
//     · 1910 「국권 상실」 끝내기는 이순신 이야기 엔딩(yi_100)이 대신한다
//     · riftquest1212.js(조선국왕전·구국영웅전 「구국 과제」 5개)와 겹치는 과제는 이순신 판에서 끈다
//     · 「난중일기」 단추: 지금 과제 조건 · 추적 · 일기
(function () {
  'use strict';
  if (window.__YSS1213) return; window.__YSS1213 = 1;
  const D = window.YSS1213_DATA; if (!D || !Array.isArray(D.q)) return;

  // ---- 수치(매직 넘버 대신 이름) ----
  const CFG = {
    pumpMs: 700,            // 보여 줄 것이 있는지 보는 간격
    traceAmbush: 10,        // 추적이 이만큼 쌓이면 추적자 매복
    ambushWinCut: 5,        // 매복을 이기면 추적 감소
    ambushLoseCut: 3,       // 지면 추적 감소
    ambushLoseHp: 20,       // 지면 체력 감소
    ambushRatio: 0.7,       // 매복 적 세기(우리 전력 대비)
    battleLoseHp: 10,       // 퀘스트 싸움에 지면 체력 감소
    foeMin: 2, foeMax: 4000,
    mainFame: 150, mainGold: 3000,   // 구국 과제를 넘기면 받는 상
    partialNeed: 5,         // 구국 과제 9개 중 이만큼 넘기면 「불씨」 엔딩
    remind: [3, 1],         // 기한 몇 달 전에 알림
    popAllDefault: 'mind',
    imgDir: 'img/yss1213/',
    txVer: 'yss1213a'
  };
  const ALLY_WHO = ['heir', 'gwanghae', 'hgh', 'jjy', 'psh', 'hwi'];   // 이야기에서 만나 함께하는 사람(가신이 아닌 동료)

  // ---- 글 ----
  const lang = () => { try { return typeof TJ_LANG1210 === 'object' ? TJ_LANG1210.cur() : (window.LANG || 'ko'); } catch (e) { return 'ko'; } };
  const TX = () => window.YSS1213_TX || {};
  function T(k, v) {
    const t = TX(); const l = lang();
    let s = (t[l] && t[l][k]) || (t.en && t.en[k]) || (t.ko && t.ko[k]) || '';
    if (v) s = s.replace(/\{(\w+)\}/g, (m, a) => (v[a] != null ? v[a] : m));
    return s;
  }
  const has = k => { const t = TX(); return !!((t[lang()] && t[lang()][k]) || (t.en && t.en[k]) || (t.ko && t.ko[k])); };
  const loaded = {};
  function loadLang() {
    const l = lang(); if (TX()[l] || loaded[l]) return;
    if (Array.isArray(D.langs) && !D.langs.includes(l)) return;   // 아직 번역이 없는 언어는 영어(없으면 한국어)로 보인다
    loaded[l] = 1;
    try { const s = document.createElement('script'); s.src = 'yss1213/' + l + '.js?v=' + CFG.txVer; s.onerror = () => {}; document.head.appendChild(s); } catch (e) {}
    if (l !== 'en' && !TX().en && !loaded.en && (!Array.isArray(D.langs) || D.langs.includes('en'))) {
      loaded.en = 1; try { const s = document.createElement('script'); s.src = 'yss1213/en.js?v=' + CFG.txVer; s.onerror = () => {}; document.head.appendChild(s); } catch (e) {}
    }
  }

  // ---- 상태 ----
  const Q = {}; D.q.forEach((q, i) => { Q[q.id] = q; q._i = i; });
  const MAINS = D.q.filter(q => q.type === 'main_quest');
  const on = () => { try { return !!(window.G && G.p && G.era === 'rift' && G.p.heroId === 'yisunsin'); } catch (e) { return false; } };
  const ym = (y, m) => y * 12 + (m - 1);
  const now = () => ym(G.y, G.m);
  function S() {
    if (!G.yss) G.yss = { i: 0, main: null, base: null, res: {}, flags: {}, trace: 0, diary: [], ended: null, held: [], rem: {}, pend: [], met: {}, intro: 0 };
    return G.yss;
  }
  const P = () => G.p;
  const city = () => (G.cities && G.p && G.cities[G.p.city]) || null;
  const owned_ = () => { try { return typeof owned === 'function' ? owned() : []; } catch (e) { return []; } };
  const clamp_ = (v, a, b) => Math.max(a, Math.min(b, v));
  const num = v => (v > 0 ? '+' : '') + v;
  const fmtN = v => { try { return typeof fmt === 'function' ? fmt(v) : String(v); } catch (e) { return String(v); } };
  const esc_ = s => { try { return typeof esc === 'function' ? esc(s) : String(s); } catch (e) { return String(s); } };

  // ---- riftquest1212 와 겹치는 과제 끄기 (이순신 판에서만) ----
  function quietRift() {
    try {
      if (!on()) return;
      const list = window.RIFT_QUESTS; if (!Array.isArray(list)) return;
      if (!G.rq) G.rq = { base: null, done: {}, rem: {}, y0: G.y, m0: G.m, shown: true };
      G.rq.shown = true; if (!G.rq.done) G.rq.done = {};
      for (const r of list) if (r && r.id && !G.rq.done[r.id]) G.rq.done[r.id] = 'yss';
    } catch (e) {}
  }

  // ---- 사람(초상) ----
  function who(k) {
    if (!k) return null;
    const sex = (D.who_sex && D.who_sex[k]) || 'm';
    const o = { n: T('who.' + k) || k, sex, seed: 1213 + k.split('').reduce((a, c) => a + c.charCodeAt(0), 0) };
    if (k === 'yi') o.pt = 'hero_yisunsin';
    return o;
  }

  // ---- 그림 (img/yss1213/<id>.webp, 없으면 .png, 없으면 그림 없이) ----
  const imgOk = {};
  function showPic(id) {
    return new Promise(res => {
      const el = document.getElementById('still'); if (!el || !id) { res(); return; }
      const put = url => { el.style.backgroundImage = `url(${url})`; el.hidden = false; el.classList.remove('kb'); void el.offsetWidth; el.classList.add('kb'); res(); };
      if (imgOk[id]) { put(imgOk[id]); return; }
      if (imgOk[id] === false) { res(); return; }
      const tryUrl = (urls) => {
        if (!urls.length) { imgOk[id] = false; res(); return; }
        const im = new Image(); const u = urls[0];
        let done = false; const t = setTimeout(() => { if (!done) { done = true; tryUrl(urls.slice(1)); } }, 1500);
        im.onload = () => { if (done) return; done = true; clearTimeout(t); imgOk[id] = u; put(u); };
        im.onerror = () => { if (done) return; done = true; clearTimeout(t); tryUrl(urls.slice(1)); };
        im.src = u;
      };
      tryUrl([CFG.imgDir + id + '.webp', CFG.imgDir + id + '.png']);
    });
  }
  function hidePic() { try { if (typeof showStill === 'function') showStill(null); else { const el = document.getElementById('still'); if (el) el.hidden = true; } } catch (e) {} }

  // ---- 효과 ----
  function fxText(fx) {
    const out = [];
    for (const [k, v] of Object.entries(fx || {})) {
      if (k === 'gold') out.push(T('ui.fx.gold') + ' ' + num(v));
      else if (k === 'pop' || k === 'pop_all') out.push(T('ui.fx.pop') + ' ' + num(v));
      else if (k === 'fame') out.push(T('ui.fx.fame') + ' ' + num(v));
      else if (k === 'hp') out.push(T('ui.fx.hp') + ' ' + num(v));
      else if (k === 'trace') out.push(T('ui.fx.trace') + ' ' + num(v));
      else if (k === 'tech') out.push(T('ui.fx.tech') + ' ' + num(v));
    }
    return out.join(' · ');
  }
  function learnTech(n) {
    const got = [];
    try {
      if (typeof TECHS === 'undefined' || typeof finishTech !== 'function') return got;
      for (let k = 0; k < n; k++) {
        const ok = t => !P().techs.includes(t.id) && (t.req || []).every(r => P().techs.includes(r));
        const c = TECHS.filter(ok).sort((a, b) => (a.t || 0) - (b.t || 0))[0];
        if (!c) break; finishTech(c, true); got.push(c.n);
      }
    } catch (e) { console.error(e); }
    return got;
  }
  function applyFx(fx) {
    const p = P(); const g = S(); const news = [];
    for (const [k, v] of Object.entries(fx || {})) {
      if (k === 'gold') p.money = Math.max(0, (p.money || 0) + v);
      else if (k === 'fame') p.fame = (p.fame || 0) + v;
      else if (k === 'hp') p.sta = clamp_((p.sta || 0) + v, 0, (p.st && p.st.hp) || 100);
      else if (k === 'trace') g.trace = Math.max(0, g.trace + v);
      else if (k === 'pop') { const c = city(); if (c && c.mind != null) c.mind = clamp_(c.mind + v, 0, 100); }
      else if (k === 'pop_all') { const cs = owned_().length ? owned_() : [city()].filter(Boolean); cs.forEach(c => { if (c.mind != null) c.mind = clamp_(c.mind + v, 0, 100); }); }
      else if (k === 'tech') learnTech(v).forEach(n => news.push(T('ui.newtech', { n })));
    }
    return news;
  }

  // ---- 구국 과제 조건 ----
  function snap() { const p = P(); return { fame: p.fame || 0, money: p.money || 0, battles: p.battles || 0, tech: (p.techs || []).length }; }
  function allies() { const g = S(); return (G.ret || []).length + ALLY_WHO.filter(k => g.met[k]).length; }
  function condList(q) {
    const g = S(); const p = P(); const b = g.base || snap(); const out = [];
    for (const [k, v] of Object.entries(q.g || {})) {
      let cur = 0, ok = false, need = v;
      if (k === 'city') { const c = G.cities && G.cities[v]; ok = p.city === v || !!(c && c.owner === 'player'); cur = c ? c.n : v; need = c ? c.n : v; }
      else if (k === 'hp') { cur = Math.round(p.sta || 0); ok = cur >= v; }
      else if (k === 'wins') { cur = (p.battles || 0) - b.battles; ok = cur >= v; }
      else if (k === 'allies') { cur = allies(); ok = cur >= v; }
      else if (k === 'fame_inc') { cur = (p.fame || 0) - b.fame; ok = cur >= v; }
      else if (k === 'gold_inc') { cur = (p.money || 0) - b.money; ok = cur >= v; }
      else if (k === 'tech_inc') { cur = (p.techs || []).length - b.tech; ok = cur >= v; }
      else if (k === 'cities') { cur = owned_().length; ok = cur >= v; }
      out.push({ k, cur, need, ok });
    }
    return out;
  }
  const condLine = c => `${c.ok ? '✔' : '✘'} ${T('ui.c.' + c.k)} ${c.k === 'city' ? c.need : (typeof c.cur === 'number' ? fmtN(c.cur) + '/' + fmtN(c.need) : c.need)}`;

  // ---- 붙잡아 둔 역사 사건 ----
  function linkedEv(id) { const q = Q[id]; return (q && Array.isArray(q.ev)) ? q.ev.filter(e => e && e[0] !== '@') : []; }
  function holdEvents() {
    try {
      if (!on() || typeof HEV_Q === 'undefined') return;
      const g = S(); if (!g.main || g.res[g.main]) return;
      const ids = linkedEv(g.main); if (!ids.length) return;
      for (let k = HEV_Q.length - 1; k >= 0; k--) {
        const e = HEV_Q[k]; if (e && ids.includes(e.id)) { HEV_Q.splice(k, 1); if (!g.held.includes(e.id)) g.held.push(e.id); }
      }
    } catch (e) { console.error(e); }
  }
  function releaseHeld(mainId, ok) {
    const g = S(); const ids = linkedEv(mainId); const left = [];
    for (const id of g.held) {
      if (!ids.includes(id)) { left.push(id); continue; }
      if (ok) { try { if (G.hev) G.hev[id] = 1; } catch (e) {} continue; }
      try { const e = (typeof HEV !== 'undefined') && HEV.find(x => x.id === id); if (e && typeof HEV_Q !== 'undefined') HEV_Q.push(e); } catch (e) {}
    }
    g.held = left;
    if (ok) ids.forEach(id => { try { if (!G.hev) G.hev = {}; G.hev[id] = 1; } catch (e) {} });   // 아직 안 온 사건도 일어나지 않는다
  }

  // ---- 싸움 ----
  async function fight(foeKey, ratio, title) {
    const E = D.enemy[foeKey]; if (!E) return true;
    try {
      if (typeof hrBattle !== 'function' || typeof ourSquads !== 'function' || typeof enemySquads !== 'function') return true;
      const ours = ourSquads();
      const ourPow = ours.reduce((a, s) => a + (s.men || 0) * (s.pow || 1), 0);
      const ePow = E.pow * (1 + Math.max(0, G.y - 1400) / 300);
      const str = clamp_(Math.round(ratio * ourPow / ePow), CFG.foeMin, CFG.foeMax);
      const T0 = { key: E.key, owner: E.owner, mix: E.mix, pow: E.pow, n: T('en.' + foeKey) || foeKey };
      const opt = { title: title || T('en.' + foeKey), kind: 'field', bg: 'field', ours, theirs: enemySquads(T0, str) };
      if (E.naval) opt.naval = true;
      const r = await hrBattle(opt);
      if (r && r.ours && typeof applyOurLosses === 'function') applyOurLosses(r.ours);
      if (r && r.win) { P().battles = (P().battles || 0) + 1; return true; }
      return false;
    } catch (e) { console.error(e); return true; }
  }

  // ---- 보여 주기 ----
  const head = q => `【${q.y}.${q.m} · ${T('q.' + q.id + '.t')}】`;
  // 말 한 마디마다 그림을 다시 건다(closeMsg 가 그림을 내리므로)
  async function sayP(q, text, w) { await showPic(q && q.img); await say(text, w || null); }
  async function sayQ(q) {
    await sayP(q, head(q) + ' ' + T('q.' + q.id + '.d'));
    if (Array.isArray(q.dlg)) for (let k = 0; k < q.dlg.length; k++) {
      const key = 'q.' + q.id + '.dlg' + k; if (!has(key)) continue;
      S().met[q.dlg[k]] = 1; await sayP(q, T(key), who(q.dlg[k]));
    }
  }
  function diary(q) {
    const g = S(); if (!has('q.' + q.id + '.diary') || g.diary.includes(q.id)) return;
    g.diary.push(q.id);
  }
  async function doJoin(q) {
    const j = q.join; if (!j) return;
    try {
      if (j.ret) {
        const k = j.ret; const R = (D.ret && D.ret[k]) || {}; const id = 'yss_' + k;
        if (!(G.ret || []).some(r => r.id === id)) {
          const base = { str: 30, tac: 30, int: 30, biz: 30, spe: 30, cra: 30, cha: 30 };
          G.ret.push({ id, n: T('who.' + k), job: T('job.' + k), st: Object.assign(base, R.st || {}), loy: 95, sal: 0, seed: 1213 + q._i, sex: R.sex || 'm', age: R.age || 30, yss: 1 });
        }
        S().met[k] = 1; toast(T('ui.joined', { n: T('who.' + k) }));
      }
      if (j.raw && typeof army === 'function') { army().raw = (army().raw || 0) + j.raw; toast(T('ui.joined', { n: '+' + j.raw })); }
    } catch (e) { console.error(e); }
  }

  async function story(q) {
    await sayQ(q);
    if (Array.isArray(q.bt)) {
      const f = q.bt.find(x => S().flags[x]) || q.bt[q.bt.length - 1];
      const key = 'q.' + q.id + '.bt.' + f; if (has(key)) await sayP(q, T(key), who('yi'));
    }
    await doJoin(q);
  }
  async function choice(q) {
    await showPic(q.img);
    const opts = (q.ch || []).map((c, k) => ({ l: T('q.' + q.id + '.c' + k), note: fxText(c.fx) }));
    const k = await ask(head(q) + ' ' + T('q.' + q.id + '.d'), opts, null);
    const c = (q.ch || [])[k] || (q.ch || [])[0]; if (!c) return;
    if (c.flag) S().flags[c.flag] = 1;
    const news = applyFx(c.fx); news.forEach(n => toast(n));
  }
  async function battle(q) {
    await sayQ(q);
    const [foe, ratio] = q.foe || ['ronin', 0.6];
    const need = (q.g && q.g.wins) || 1; let won = 0;
    for (let k = 0; k < need; k++) { if (await fight(foe, ratio, T('q.' + q.id + '.t'))) won++; else break; }
    const ok = won >= need;
    if (!ok) { P().sta = Math.max(0, (P().sta || 0) - CFG.battleLoseHp); }
    const key = 'q.' + q.id + (ok ? '.ok' : '.ng');
    await sayP(q, (ok ? T('ui.win') : T('ui.lose')) + ' · ' + (has(key) ? T(key) : ''), ok ? who('yi') : null);
  }
  async function mainStart(q) {
    const g = S(); g.main = q.id; g.base = snap(); g.rem = {};
    const conds = condList(q).map(condLine).join(' · ');
    await sayP(q, `【${T('ui.main')} · ${T('q.' + q.id + '.t')} · ${T('ui.by', { y: q.y, m: q.m })}】 ${T('q.' + q.id + '.d')} 〔${conds}〕`);
  }
  async function mainEnd(q) {
    const g = S(); if (g.res[q.id]) return;
    if (g.main !== q.id) { g.main = q.id; if (!g.base) g.base = snap(); }
    const cs = condList(q); const ok = cs.every(c => c.ok);
    g.res[q.id] = ok ? 'ok' : 'ng';
    const br = q.br || {};
    if (ok && br.ok_flag) g.flags[br.ok_flag] = 1;
    if (!ok && br.ng_flag) g.flags[br.ng_flag] = 1;
    if (ok && Array.isArray(q.ev) && q.ev.includes('@lost')) g.flags.no_lost = 1;
    releaseHeld(q.id, ok);
    let extra = '';
    if (ok) { P().fame = (P().fame || 0) + CFG.mainFame; P().money = (P().money || 0) + CFG.mainGold; extra = T('ui.reward', { f: CFG.mainFame, g: fmtN(CFG.mainGold) }); }
    else { applyFx(q.pen); extra = T('ui.pen') + ' ' + fxText(q.pen); }
    g.main = null; g.base = null;
    const key = 'q.' + q.id + (ok ? '.ok' : '.ng');
    await sayP(q, `【${T('ui.main')} · ${T('q.' + q.id + '.t')} · ${ok ? T('ui.m.ok') : T('ui.m.ng')}】 〔${cs.map(condLine).join(' · ')}〕 ${has(key) ? T(key) : ''} 〔${extra}〕`, ok ? who('yi') : null);
    if (ok && has('q.' + q.id + '.ev')) toast(T('ui.history', { e: T('q.' + q.id + '.ev') }), 5000);
  }
  async function theEnd(q) {
    const g = S();
    const okN = MAINS.filter(m => g.res[m.id] === 'ok').length;
    const k = g.flags.ending_true ? 'true' : (okN >= CFG.partialNeed ? 'partial' : 'fail');
    g.ended = k;
    await sayQ(q);
    const txt = T('q.' + q.id + '.end.' + k);
    await sayP(q, txt, who('yi'));
    hidePic();
    try { if (typeof ending === 'function') ending(T('ui.end.' + k), txt, k === 'true'); } catch (e) { console.error(e); }
  }
  async function ambush() {
    const g = S();
    await say(`【${T('ui.ambush')}】 ${T('ui.ambush_d', { n: g.trace })}`, who('tracker'));
    const win = await fight('tracker', CFG.ambushRatio, T('ui.ambush'));
    if (win) { g.trace = Math.max(0, g.trace - CFG.ambushWinCut); await say(T('ui.ambush_ok', { n: CFG.ambushWinCut }), who('yi')); }
    else { P().sta = Math.max(0, (P().sta || 0) - CFG.ambushLoseHp); g.trace = Math.max(0, g.trace - CFG.ambushLoseCut); await say(T('ui.ambush_ng', { h: CFG.ambushLoseHp, n: CFG.ambushLoseCut }), null); }
  }

  async function run(item) {
    const g = S();
    if (item === '@intro') { await say(T('ui.intro'), who('yi')); return; }
    if (item === '@ambush') { await ambush(); return; }
    if (item.startsWith('@start:')) { await mainStart(Q[item.slice(7)]); return; }
    if (item.startsWith('@remind:')) { const q = Q[item.split(':')[1]]; if (q && g.main === q.id) toast(`${T('ui.main')} · ${T('q.' + q.id + '.t')} · ${T('ui.left', { n: item.split(':')[2] })} · ${condList(q).map(condLine).join(' ')}`, 6000); return; }
    const q = Q[item]; if (!q) return;
    try {
      if (q.type === 'story') await story(q);
      else if (q.type === 'choice') await choice(q);
      else if (q.type === 'battle') await battle(q);
      else if (q.type === 'main_quest') await mainEnd(q);
      else if (q.type === 'ending') { await theEnd(q); return; }
      if (q.trace) g.trace += q.trace;
      diary(q);
    } finally { hidePic(); }
    if (g.trace >= CFG.traceAmbush && !g.pend.includes('@ambush')) g.pend.unshift('@ambush');
    const next = nextMain(); if (!g.main && next && !g.res[next.id] && !g.pend.includes('@start:' + next.id)) g.pend.unshift('@start:' + next.id);
  }
  function nextMain() { const g = S(); return MAINS.find(m => !g.res[m.id]) || null; }

  // ---- 달마다: 그 달까지 온 퀘스트를 줄 세운다 ----
  function onMonth() {
    if (!on()) return;
    quietRift(); loadLang();
    const g = S();
    if (g.ended) return;
    if (!g.intro) { g.intro = 1; g.pend.push('@intro'); }
    while (g.i < D.q.length && ym(D.q[g.i].y, D.q[g.i].m) <= now()) { g.pend.push(D.q[g.i].id); g.i++; }
    if (g.main && !g.res[g.main]) {
      const q = Q[g.main]; const left = ym(q.y, q.m) - now();
      for (const r of CFG.remind) if (left === r && !g.rem[r]) { g.rem[r] = 1; g.pend.push('@remind:' + q.id + ':' + r); }
    }
  }
  const busy = () => {
    try {
      if (UI && (UI.busy || UI._evBusy)) return true;
      const m = document.getElementById('msg'); if (m && !m.hidden) return true;
      const b = document.getElementById('battle'); if (b && !b.hidden) return true;
      const e = document.getElementById('ending'); if (e && !e.hidden) return true;
      if (document.getElementById('dr-film') || document.getElementById('film1123')) return true;
    } catch (e) {}
    return false;
  };
  let running = false;
  async function pump() {
    if (running || !on()) return;
    const g = S(); if (!g.pend.length || busy()) return;
    running = true;
    try { const it = g.pend.shift(); await run(it); } catch (e) { console.error(e); } finally { running = false; try { if (typeof refresh === 'function') refresh(); } catch (e) {} }
  }

  // ---- 1910 「국권 상실」: 이순신 이야기 엔딩이 대신한다 ----
  function hookYearly() {
    try {
      if (typeof yearly !== 'function' || yearly.__yss) return;
      const y0 = yearly;
      const w = function () { const r = y0.apply(this, arguments); try { if (on() && G.flags && S().ended !== 'fail' && S().ended !== 'partial') delete G.flags.endLost; } catch (e) {} return r; };
      w.__yss = 1; yearly = w; window.yearly = w;
    } catch (e) { console.error(e); }
  }
  function hookMonthly() {
    try {
      if (typeof monthly !== 'function' || monthly.__yss) return;
      const m0 = monthly;
      const w = function () { const r = m0.apply(this, arguments); try { onMonth(); } catch (e) { console.error(e); } return r; };
      Object.assign(w, m0); w.__yss = 1; monthly = w; window.monthly = w;
    } catch (e) { console.error(e); }
    try {
      if (typeof monthlyStock !== 'function' || monthlyStock.__yss) return;
      const s0 = monthlyStock;
      const w2 = function () { const r = s0.apply(this, arguments); holdEvents(); return r; };
      w2.__yss = 1; monthlyStock = w2; window.monthlyStock = w2;
    } catch (e) { console.error(e); }
  }

  // ---- 난중일기 창 ----
  function panel() {
    if (!on()) return;
    const g = S(); const q = g.main && Q[g.main];
    const mains = MAINS.map(m => `<li>${esc_(T('q.' + m.id + '.t'))} · ${g.res[m.id] === 'ok' ? '✔ ' + esc_(T('ui.done_ok')) : g.res[m.id] === 'ng' ? '✘ ' + esc_(T('ui.done_ng')) : (g.main === m.id ? esc_(T('ui.now')) : '·')}</li>`).join('');
    const cur = q ? `<h3>${esc_(T('ui.main'))} · ${esc_(T('q.' + q.id + '.t'))} <small>${esc_(T('ui.by', { y: q.y, m: q.m }))} · ${esc_(T('ui.left', { n: Math.max(0, ym(q.y, q.m) - now()) }))}</small></h3><ul>${condList(q).map(c => `<li>${esc_(condLine(c))}</li>`).join('')}</ul>` : `<h3>${esc_(T('ui.main'))}</h3><p>${esc_(T('ui.none'))}</p>`;
    const tr = `<p>${esc_(T('ui.trace'))} ${g.trace}/${CFG.traceAmbush}</p>`;
    const di = g.diary.slice().reverse().map(id => `<p><b>${Q[id].y}.${Q[id].m} · ${esc_(T('q.' + id + '.t'))}</b><br>${esc_(T('q.' + id + '.diary'))}</p>`).join('');
    openWin(T('ui.journal'), `${cur}${tr}<ul>${mains}</ul><h3>${esc_(T('ui.entries'))} ${g.diary.length}</h3><div class="tscroll" style="max-height:40vh;overflow:auto">${di || esc_(T('ui.none'))}</div>`);
  }
  function button() {
    try {
      const nav = document.getElementById('cmd'); if (!nav) return;
      let b = document.getElementById('btn-yss1213');
      if (!b) {
        b = document.createElement('button'); b.id = 'btn-yss1213'; b.type = 'button';
        b.addEventListener('click', e => { e.stopPropagation(); panel(); });
        const st = document.getElementById('btn-status'); if (st && st.parentNode === nav) nav.insertBefore(b, st.nextSibling); else nav.appendChild(b);
      }
      b.textContent = T('ui.journal') || '亂中日記';
      b.hidden = !on();
    } catch (e) {}
  }

  function boot() { hookMonthly(); hookYearly(); setInterval(() => { button(); pump(); }, CFG.pumpMs); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else setTimeout(boot, 0);

  window.YSS1213 = { T, S, on, onMonth, pump, run, condList, holdEvents, releaseHeld, panel, quietRift, CFG, version: '1213a' };
})();
