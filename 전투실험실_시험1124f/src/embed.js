/* 전투실험실 — 본게임·체험판에 끼워 넣기 (2026-11-20)
   index.html?embed=1 로 열리면: 시험용 패널(치트)을 숨기고, 부모 창이 보낸 병력으로 전투를 차리고, 끝나면 결과를 부모 창에 돌려준다.
   그냥 열면(시험장으로 쓸 때) 아무 일도 하지 않는다. */
(function () {
  'use strict';
  if (new URLSearchParams(location.search).get('embed') !== '1') return;

  // ----- 상수 -----
  const MSG_READY = 'mb-ready', MSG_INIT = 'mb-init', MSG_END = 'mb-end';
  const SIZE_MIN = 60, SIZE_MAX = 1500;
  // 11/21 큰 전장: 시험장 1만 대 1만 실제 fps 가 60 이상이면(localStorage mb_big_fps) 한쪽 1만까지 실제 머릿수, 넘는 몫은 예비대
  const BIG_SIDE = 10000, BIG_FPS = 60, BIG_KEY = 'mb_big_fps', FEED_MS = 500, FEED_MAX = 150, FEED_BACK = 24, FEED_COLS = 30, FEED_SP = 1.6, FEED_MSG_MS = 6000;
  const bigOk = () => { try { return +(localStorage.getItem(BIG_KEY) || 0) >= BIG_FPS; } catch (e) { return false; } };        // 한쪽에 세우는 병사 수 (이보다 많으면 병사 하나가 여러 명을 대신한다)
  const CAV_CAP = 0.1;                          // 시험장이 세우는 기병 몫(한쪽의 10%)
  const SIDE_MIN_UNITS = 6;                     // 한쪽에 적어도 세우는 병사 수
  const HP_SCALE_MIN = 0.5, HP_SCALE_MAX = 2.2; // 무장·훈련 차이를 적 체력 배율로 옮길 때의 범위
  const RETREAT_KEEP = 0.85;                    // 후퇴하면 남은 군사의 15%를 더 잃는다(예전 전투와 같음)
  const END_FALLBACK_MS = 25000;                // 끝났는데 마무리가 안 불리면 이 시간 뒤에 결과를 보낸다
  const POLL_MS = 300;
  const READY_RETRY_MS = 500;

  const EMB = { on: false, inSetup: false, sent: false, started: false,
    r: [1, 1], mix: [null, null], nc: [0, 0], cc: [0, 0], start: [1, 1], hpK: 1, endAt: 0 };
  const el = id => document.getElementById(id);
  const clamp01 = v => Math.max(0, Math.min(1, v));

  // ----- 화면: 시험용 패널 숨기기, 시작·후퇴 단추 -----
  document.documentElement.classList.add('embed');
  const st = document.createElement('style');
  st.textContent =
    'html.embed .board .sub,html.embed #fps,html.embed #phys{display:none!important}' +
    'html.embed:not(.mb-dev) .mb-cheat{display:none!important}' +
    'html.embed.mb-started #b_start{display:none!important}' +
    '#mb-run{position:fixed;z-index:7;right:max(16px,env(safe-area-inset-right,0px));top:calc(env(safe-area-inset-top,0px) + 56px);pointer-events:auto;display:none}' +
    'html.embed.mb-started #mb-run{display:block}';
  document.head.appendChild(st);
  const startBtn = el('b_start');
  // 오른쪽 패널은 보이되, 전투를 멋대로 바꾸는 시험용(치트) 칸은 숨긴다. 개발자 시험 모드(dev)에서는 모두 보인다.
  (function markCheat() {
    const mark = n => { if (n) n.classList.add('mb-cheat'); };
    const sec = id => { const n = el(id); mark(n && n.closest('#panel > div')); };      // 묶음 통째로
    const lab = id => { const n = el(id); mark(n && (n.closest('label') || n)); };       // 한 줄만
    ['modes', 'sizes', 'o_hero'].forEach(sec);
    const kt = document.querySelector('#panel [data-kt]'); mark(kt && kt.closest('#panel > div'));
    ['o_tamer', 'o_dosa', 'o_unsa', 'o_foe', 'o_lego', 'b_rec'].forEach(lab);
    ['o_diff', 'o_terr', 'o_snow'].forEach(lab);   // 사용자 요청(11/20): 일반 전투 화면에서는 난이도 · 전장 · 눈 내림을 보이지 않는다
  })();
  const runBtn = document.createElement('button');
  runBtn.id = 'mb-run'; runBtn.textContent = '후퇴한다';
  document.body.appendChild(runBtn);

  // ----- 병종 → 시험장 병종 -----
  function typeOf(cls) {
    switch (cls) {
      case 'gun': return TY.GUN;
      case 'bow': return TY.BOW;
      case 'spear': return TY.SPEAR;
      case 'shield': return TY.SHD;
      default: return TY.SWORD;
    }
  }
  // 부대 목록 → [보병 섞는 비율, 기병 몫]
  function mixOf(list) {
    const by = new Map(); let tot = 0, cav = 0;
    for (const s of list || []) {
      const men = Math.max(0, +s.men || 0); if (!men) continue;
      tot += men;
      if (s.cls === 'cav' || s.cls === 'beast') { cav += men; continue; }
      const t = typeOf(s.cls); by.set(t, (by.get(t) || 0) + men);
    }
    const foot = tot - cav;
    const mix = foot > 0 ? [...by.entries()].map(([t, m]) => [t, m / foot]) : null;
    return { tot, cavF: tot > 0 ? Math.min(CAV_CAP, cav / tot) : 0, mix };
  }

  // ----- 시험장 함수 감싸기 -----
  const _formation = formation;
  formation = function (side, list, n, z0) {
    if (!EMB.on) return _formation(side, list, n, z0);
    const tot = Math.max(SIDE_MIN_UNITS, Math.round(SIZE * EMB.r[side]));
    return _formation(side, EMB.mix[side] || list, Math.max(SIDE_MIN_UNITS, tot - EMB.nc[side]), z0);
  };
  const _spawn = spawn;
  spawn = function (side, type, x, z) {
    if (EMB.on && EMB.inSetup && type === TY.CAV) {
      if (EMB.cc[side] >= EMB.nc[side]) return -1;     // 기병 몫만큼만 세운다
      EMB.cc[side]++;
    }
    return _spawn(side, type, x, z);
  };
  const _setup = setup;
  setup = function () {
    EMB.inSetup = true; EMB.cc = [0, 0];
    try { return _setup.apply(this, arguments); }
    finally { EMB.inSetup = false; if (EMB.on) afterSetup(); }
  };
  function countAlive() {
    const n = [0, 0];
    for (let i = 0; i < NU; i++) if (ualive[i] && !ucap[i]) n[uside[i]]++;
    return n;
  }
  function afterSetup() {
    if (EMB.hpK !== 1) for (let i = 0; i < NU; i++) if (uside[i] === 1) { uhp[i] *= EMB.hpK; umaxhp[i] *= EMB.hpK; }
    const n = countAlive(); EMB.start = [Math.max(1, n[0]), Math.max(1, n[1])]; EMB.tgt = EMB.start.slice();
  }
  // 전투가 끝나 「다시 진을 차린다」로 가는 자리에서 결과를 부모 창에 보낸다
  finishBattle = function () {
    try { clearTimeout(endT); } catch (e) { }
    if (!ended) return;
    try { el('capdlg').hidden = true; } catch (e) { }
    sendEnd(false);
  };

  function sendEnd(ran) {
    if (EMB.sent) return; EMB.sent = true;
    const n = countAlive();
    const R = window.MB_RES || [0, 0], R0 = window.MB_RES0 || [0, 0];   // 예비대까지 친다
    let f0 = clamp01((n[0] + R[0]) / (EMB.start[0] + R0[0])), f1 = clamp01((n[1] + R[1]) / (EMB.start[1] + R0[1]));
    if (ran) f0 *= RETREAT_KEEP;
    const heroAlive = heroIdx >= 0 && !!ualive[heroIdx];
    const hero = heroAlive && umaxhp[heroIdx] > 0 ? clamp01(uhp[heroIdx] / umaxhp[heroIdx]) : 0;
    running = false;
    parent.postMessage({ type: MSG_END, win: !ran && n[0] + R[0] > 0 && n[1] + R[1] === 0, ran: !!ran, f0, f1, hero, heroDead: heroIdx >= 0 && !heroAlive }, '*');
  }
  // 예비대: 전장에 선 사람이 처음보다 줄면 0.5초마다 뒤쪽에서 한 번에 FEED_MAX 명까지 들어온다 (응원링 없어도)
  let feedMsgT = 0, fed = 0;
  setInterval(() => {
    const R = window.MB_RES; if (!EMB.on || !running || ended || paused || !R || (!R[0] && !R[1])) return;
    for (let s = 0; s < 2; s++) {
      if (R[s] <= 0) continue; let alive = 0; const T = [];
      for (let i = 0; i < NU; i++) { if (uside[i] !== s || !ualive[i] || ucap[i] || !isHuman(utype[i])) continue; alive++; const t = utype[i]; if (T.length < 64 && t !== TY.HERO && t !== TY.GEN && t !== TY.OFF && t !== TY.FLAGH) T.push(t); }
      const need = Math.min((EMB.tgt || EMB.start)[s] - alive, R[s], FEED_MAX); if (need <= 0) continue; if (!T.length) T.push(TY.SPEAR, TY.SWORD, TY.BOW);
      const me = SCEN[s], fo = SCEN[1 - s]; let ex = fo[0] - me[0], ez = fo[1] - me[1]; const el2 = Math.max(1, Math.hypot(ex, ez)); ex /= el2; ez /= el2;
      let rp = null; try { if (typeof armyRear === 'function') rp = armyRear(s); } catch (e) { } if (!rp) rp = [me[0], me[1]];
      const bx = rp[0] - ex * FEED_BACK, bz = rp[1] - ez * FEED_BACK; let c = 0;
      for (let q = 0; q < need; q++) { const row = (q / FEED_COLS) | 0, col = q % FEED_COLS - FEED_COLS / 2; const k = spawn(s, T[(q * 7 + c) % T.length], bx + ez * col * FEED_SP - ex * row * FEED_SP, bz - ex * col * FEED_SP - ez * row * FEED_SP); if (k < 0) break; uyaw[k] = Math.atan2(ex, ez); c++; }
      R[s] -= c; if (s === 0) fed += c;
    }
    if (fed > 0 && Date.now() - feedMsgT > FEED_MSG_MS) { feedMsgT = Date.now(); try { flash(`예비대 ${fed.toLocaleString()}명이 전장에 들어왔다 (남은 예비대 ${R[0].toLocaleString()}명)`); } catch (e) { } fed = 0; }
  }, FEED_MS);
  runBtn.addEventListener('click', () => { if (EMB.started && !ended) sendEnd(true); });
  if (startBtn) startBtn.addEventListener('click', () => { EMB.started = true; document.documentElement.classList.add('mb-started'); });
  setInterval(() => {
    if (!EMB.on || EMB.sent) return;
    if (ended) { if (!EMB.endAt) EMB.endAt = Date.now(); else if (Date.now() - EMB.endAt > END_FALLBACK_MS) sendEnd(false); }
    else EMB.endAt = 0;
  }, POLL_MS);

  // ----- 부모 창과 말 주고받기 -----
  function setCheck(id, v) { const c = el(id); if (c && c.checked !== v) c.checked = v; }
  const SHOW_MAX_MS = 6000;   // 언어 사전을 못 받아도 이만큼 뒤에는 화면을 연다
  function init(d) {
    window.MAIN_TONG = (typeof d.tong === 'number' && d.tong >= 0) ? d.tong : -1;
    window.MAIN_MU = (typeof d.mu === 'number' && d.mu >= 0) ? d.mu : -1;   // 1122o 무력 → 공격력   // 1122m: 본게임 주인공 전술 = 통솔 → 부대 지능 (survive)
    // 화면 글을 본게임 언어로 (src/i18n.js) — 바꾼 뒤에 화면을 연다 (늦어도 SHOW_MAX_MS)
    const show = () => document.documentElement.classList.remove('mb-wait');
    try { if (window.mbLang) Promise.resolve(window.mbLang(d.lang)).then(show, show); else show(); } catch (e) { show(); }
    setTimeout(show, SHOW_MAX_MS);
    const A = mixOf(d.ours), B = mixOf(d.theirs);
    const mx = Math.max(1, A.tot, B.tot);
    SIZE = Math.max(SIZE_MIN, Math.min(SIZE_MAX, Math.round(mx)));
    EMB.r = [A.tot / mx, B.tot / mx]; window.MB_RES = [0, 0]; window.MB_RES0 = [0, 0];
    if (bigOk() && mx > SIZE_MAX) {   // 큰 전장: 실제 머릿수 그대로(한쪽 1만까지), 넘는 몫은 예비대
      const f0 = Math.min(A.tot, BIG_SIDE), f1 = Math.min(B.tot, BIG_SIDE); SIZE = Math.max(f0, f1); EMB.r = [f0 / SIZE, f1 / SIZE];
      window.MB_RES = [Math.max(0, Math.round(A.tot - f0)), Math.max(0, Math.round(B.tot - f1))]; window.MB_RES0 = window.MB_RES.slice();
    }
    EMB.mix = [A.mix, B.mix];
    EMB.nc = [Math.round(SIZE * EMB.r[0] * A.cavF), Math.round(SIZE * EMB.r[1] * B.cavF)];
    const pw = Array.isArray(d.pow) ? d.pow : [1, 1];
    EMB.hpK = Math.max(HP_SCALE_MIN, Math.min(HP_SCALE_MAX, (+pw[1] || 1) / Math.max(0.05, +pw[0] || 1)));
    FOE = d.foe === 'bandit' ? 'bandit' : 'wako';
    try { DIF = 'normal'; } catch (e) { }
    // 숨긴 칸(전장 · 눈 내림)은 시험장에서 골라 둔 값이 남아 있어도 기본으로 되돌린다
    try { const ts = el('o_terr'); if (ts && ts.options.length) { const ck = d.city ? 'city_' + d.city : '';   // 11/21: 싸우는 고을의 3D 성 전장이 있으면 그 고을에서 싸운다
      const want = ck && [...ts.options].some(o => o.value === ck) ? ck : ts.options[0].value; if (ts.value !== want) { ts.value = want; ts.dispatchEvent(new Event('change')); } } } catch (e) { }
    try { const sn = el('o_snow'); if (sn && sn.checked) { sn.checked = false; sn.dispatchEvent(new Event('change')); } } catch (e) { }
    try { SIEGE = false; } catch (e) { }
    const has = k => (d.ours || []).some(s => s.key === k && s.men > 0);
    setCheck('o_hero', true); setCheck('o_gen', true);
    setCheck('o_tiger', (d.theirs || []).some(s => s.cls === 'beast'));
    setCheck('o_tank', has('tank')); setCheck('o_spg', has('spg')); setCheck('o_drone', has('drone')); setCheck('o_earth', false);
    setCheck('o_lego', false);
    const h1 = document.querySelector('.board h1'); if (h1) h1.textContent = d.title || '[전투준비]';   // 11/21: 「시험장」 대신
    document.documentElement.classList.toggle('mb-dev', !!d.dev);
    EMB.on = true; EMB.sent = false; EMB.started = false; EMB.endAt = 0;
    document.documentElement.classList.remove('mb-started');
    setup();
  }
  let gotInit = false;
  addEventListener('message', e => {
    if (e.source !== parent || !e.data || e.data.type !== MSG_INIT || gotInit) return;
    gotInit = true;
    try { init(e.data); } catch (er) { console.error('[embed] init', er); }
  });
  (function ready() { if (gotInit) return; try { parent.postMessage({ type: MSG_READY }, '*'); } catch (e) { } setTimeout(ready, READY_RETRY_MS); })();
})();
