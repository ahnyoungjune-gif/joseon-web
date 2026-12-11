/* ==== chase1207.js (12/07 사용자): 판 엎고 도망 → 추격(숨바꼭질 · 달리기 · 붙잡기) → 궁지에 몰리면 덤빔(일기토 / 유학 배틀)
   판 엎기: 놀이판 준비금 대국에서 상대가 질 것 같으면(게임별 FLEE_EVAL) 상대 등급별 확률 FLEE_P 로 판을 엎고 달아난다. 준비금은 미정산.
   추격: 고을 안 숨을 곳 SPOTS 를 골라 뒤진다. 단서(발자국 · 목격자 · 떨어뜨린 엽전)와 도망자 목소리 크기(가까울수록 큼)로 좁힌다.
         가까이 뒤지면 도망자가 자리를 옮긴다. 찾으면 달리기(연타로 거리 좁히기) → 붙잡기. 제한 턴·시간 안에 못 잡으면 놓친다.
   포박 도구(그물총 · 포승 · 올가미 · 그물 · 쇠사슬 같은 장비)가 있으면 붙잡기 거리·성공률↑ 도망자 속도↓, 덤빌 때 단숨에 묶기도 고를 수 있다.
   덤빔: 붙잡으려는 순간 상대 성격별 확률 FIGHT_P 로 덤빈다 — 말판꾼은 일기토(전투실험실 vsBattle 1:1), 선비형은 유학 배틀(문과 배틀 틀 한 판), 둘 다 되는 상대는 플레이어가 고른다.
   결과: 잡으면 준비금 × CATCH_MULT(2) + 명성·전술 조금. 놓치면 준비금 손해 + 앙갚음(다음 준비금 대국에서 다시 만남). 일기토에서 지면 체력 손해.
   「건너뛰기」 = 확률 판정. 그림은 아직 단순 도형(그림 요청은 그림요청_1207.md). board1207.js · minigame1207.js 뒤에 불러야 한다. */
(function () {
'use strict';
const MG = () => window.Minigame1207;
const L = (k, o) => (MG() ? MG().L(k, o) : k);

/* ---------- 상수표 ---------- */
const CATCH_MULT = 2;
const CATCH_FAME = 3;
const CATCH_GROW = { tac: 0.5, str: 0.3 };
const DUEL_LOSS_STA = 25;
const TIERS = ['gambler1', 'gambler2', 'expert', 'champion'];
const FLEE_P = { gambler1: 0.12, gambler2: 0.08, expert: 0.05, champion: 0.03 };
const FLEE_EVAL = { omok: -2000, othello: -60, chess: -300, janggi: -500 };
const BADUK_FLEE_DIFF = -10, BADUK_FLEE_MIN_STONES = 20;
const FIGHT_P = { gambler1: 0.45, gambler2: 0.3, expert: 0.35, champion: 0.25 };
const CONFRONT = { gambler1: 'duel', gambler2: 'both', expert: 'debate', champion: 'debate' };
const DUEL_POW = { gambler1: 40, gambler2: 55, expert: 65, champion: 75 };
const DEBATE = { hp: 60, atk: 26 };
const DEBATE_ME = { hp: 100, atkBase: 18, atkPerInt: 0.3, defPerCha: 0.004, defMax: 0.5, turnLimit: 8 };
const SPOTS = ['sp_alley', 'sp_house', 'sp_market', 'sp_tavern', 'sp_well', 'sp_haystack', 'sp_smithy', 'sp_shrine'];
const GRID_W = 4;
const CHASE_TURNS = 7;
const CLUE_TRUE = 0.7;
const MOVE_P = 0.7;
const VOL_BY_DIST = [1, 0.7, 0.45, 0.25];
const RUN = { gap: 60, step: 8, speed: 10, lose: 100, sec: 8, grab: 15, grabP: 0.55, failPush: 25 };
const BIND = { grabMult: 1.6, slow: 0.7, grabBonus: 0.25, quickP: 0.7 };
const BIND_RE = /포승|오랏줄|올가미|그물|사슬|net|rope|lasso|chain|lazo|corda|seil|filet|corde|сеть|верёвк|lưới|dây|tali|jaring|ağ|halat|sieć|lina|rete|corda|сітк|мотуз|ตาข่าย|เชือก|شبكة|حبل/i;
const NET_ITEM_KO = '그물총';   // 한국어판 제품 이름(외국어판은 TECHS 의 netgun 제품 이름이 번역돼 있어 아래 netItems 로 찾는다)
const NET_TECH_ID = 'netgun';
const netItems = () => { const out = [NET_ITEM_KO]; try { const t = (typeof TECHS !== 'undefined' && Array.isArray(TECHS)) ? TECHS.find(x => x && x.id === NET_TECH_ID) : null; if (t && t.prod && t.prod.n && out.indexOf(t.prod.n) < 0) out.unshift(t.prod.n); } catch (e) {} return out; };
const AUTO = { base: 0.45, bind: 0.2, statDiv: 400 };
const TICK_MS = 100, MS = 1000, PCT = 100, PAUSE_MS = 1100;

/* ---------- 도우미 ---------- */
const P = () => (typeof G !== 'undefined' && G ? G.p : null);
const stat = k => { try { return typeof eff === 'function' ? (Number(eff(k)) || 0) : 0; } catch (e) { return 0; } };
const clamp01 = v => Math.max(0, Math.min(1, v));
const pick = a => a[Math.floor(Math.random() * a.length)];
const xy = i => [i % GRID_W, Math.floor(i / GRID_W)];
const dist = (a, b) => { const [ax, ay] = xy(a), [bx, by] = xy(b); return Math.abs(ax - bx) + Math.abs(ay - by); };
const nbrs = i => SPOTS.map((_, j) => j).filter(j => dist(i, j) === 1);
function bindTool() {
  const p = P(); if (!p) return null;
  try { for (const nm of netItems()) if ((p.prods || {})[nm] > 0 || (p.goods || {})[nm] > 0) return nm; } catch (e) {}
  try { for (const id of Object.values(p.equip || {})) { const e = typeof EQ !== 'undefined' && EQ[id]; if (e && BIND_RE.test(String(e.n || id))) return e.n || id; } } catch (e) {}
  return null;
}
function el(tag, css, text) { const e = document.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; return e; }
const keys = fn => { const h = e => { if (e.repeat) return; if (fn(e) === true) { e.preventDefault(); e.stopPropagation(); } }; document.addEventListener('keydown', h, true); return () => document.removeEventListener('keydown', h, true); };

/* ---------- 판 엎기 판정 (board1207 이 AI 차례마다 부른다) ---------- */
function shouldFlee(key, g, st, opp) {
  const p = FLEE_P[opp]; if (!p) return false;
  let losing = false;
  try {
    if (key === 'baduk') { const st0 = st.b.reduce((a, v) => a + (v ? 1 : 0), 0); const [a, c] = g.area(st.b); losing = st0 >= BADUK_FLEE_MIN_STONES && (c - a) < BADUK_FLEE_DIFF; }
    else if (FLEE_EVAL[key] != null) losing = g.evaluate(st) < FLEE_EVAL[key];
  } catch (e) { losing = false; }
  return losing && Math.random() < p;
}

/* ---------- 숨바꼭질 ---------- */
function hideSeek(s, opp, name) {
  return new Promise(resolve => {
    let fug = Math.floor(Math.random() * SPOTS.length), last = -1, turn = 0, live = true, art = false;
    const SC = window.MGScene1208;   // 종목 무대(설계7 12/08): 고을 지도·숨을 곳 그림이 다 있으면 지도 위에서 고른다, 없으면 옛 단추
    const artReady = SC && SC.chaseReady ? Promise.all([SC.chaseReady('map'), SC.chaseReady('run')]).then(a => !!a[0]).catch(() => false) : Promise.resolve(false);
    const offAbort = s.onAbort(() => { live = false; resolve(null); });
    const clue = () => {
      const t = Math.random() < CLUE_TRUE;
      const near = [fug].concat(nbrs(fug));
      const sp = t ? pick(near) : pick(SPOTS.map((_, j) => j).filter(j => !near.includes(j)).concat([fug]));
      return L(pick(['clue_foot', 'clue_wit', 'clue_drop']), { s: L(SPOTS[sp]) });
    };
    function draw(msg) {
      if (!live) return;
      s.clear();
      s.body.appendChild(el('div', 'font-size:13px;opacity:.85', L('chase_ins', { t: CHASE_TURNS - turn })));
      const tool = bindTool(); if (tool) s.body.appendChild(el('div', 'font-size:13px;color:#2e7d32', L('bind_on', { w: tool })));
      s.body.appendChild(el('div', 'margin:6px 0;font-weight:bold', clue()));
      if (msg) s.body.appendChild(el('div', 'color:#b71c1c;font-weight:bold', msg));
      const grid = el('div', `display:grid;grid-template-columns:repeat(${GRID_W},1fr);gap:8px;margin:10px 0`);
      SPOTS.forEach((k, i) => {
        const b = el('button', `padding:16px 6px;font-size:15px;font-family:inherit;border:2px solid #a07850;border-radius:8px;cursor:pointer;background:${i === last ? '#e0d0b0' : '#fbf4e2'}`, L(k));
        b.className = 'ch1207-spot'; b.onclick = () => search(i); grid.appendChild(b);
      });
      const mp = art && SC && SC.chaseMap ? SC.chaseMap(s.body, { spots: SPOTS, last, cols: GRID_W, label: i => L(SPOTS[i]), onPick: i => search(i) }) : null;
      if (mp) grid.style.display = 'none';
      s.body.appendChild(grid);
    }
    function voiceTick() {
      const d = last < 0 ? VOL_BY_DIST.length - 1 : Math.min(dist(last, fug), VOL_BY_DIST.length - 1);
      if (s.speak) s.speak(d <= 1 ? 'nr' : 'ch', opp, VOL_BY_DIST[d]);
    }
    function search(i) {
      if (!live) return;
      last = i; turn++;
      if (i === fug) { live = false; offAbort(); resolve(true); return; }
      if (dist(i, fug) <= 1 && Math.random() < MOVE_P) {
        const opts = SPOTS.map((_, j) => j).filter(j => j !== i && dist(j, fug) === 1).sort((a, b) => dist(b, i) - dist(a, i));
        if (opts.length) fug = opts[0];
      }
      if (turn >= CHASE_TURNS) { live = false; offAbort(); resolve(false); return; }
      draw(L('search_miss', { s: L(SPOTS[i]) })); voiceTick();
    }
    artReady.then(ok => { art = ok; if (live) { draw(L('flee_title', { n: name })); voiceTick(); } });
  });
}

/* ---------- 달리기 · 붙잡기 ---------- */
function runGrab(s, tool) {
  return new Promise(resolve => {
    let gap = RUN.gap, live = true, stop = null, iv = null;
    const speed = RUN.speed * (tool ? BIND.slow : 1), grabR = RUN.grab * (tool ? BIND.grabMult : 1), grabP = RUN.grabP + (tool ? BIND.grabBonus : 0);
    const cleanup = () => { clearInterval(iv); if (stop) stop(); stop = null; };
    const offAbort = s.onAbort(() => { live = false; cleanup(); resolve(null); });
    s.clear();
    { const ri = el('div', 'font-size:13px;opacity:.85', L('run_ins')); ri.className = 'mg-ins'; s.body.appendChild(ri); }
    const tl = el('div', 'font-size:13px;text-align:right'); s.body.appendChild(tl);
    const track = el('div', 'position:relative;height:30px;background:#d8c7a0;border-radius:6px;margin:12px 0');
    const me = el('div', 'position:absolute;top:3px;width:24px;height:24px;border-radius:50%;background:#2e7d32;left:4%');
    const fu = el('div', 'position:absolute;top:3px;width:24px;height:24px;border-radius:50%;background:#7a2a1a');
    track.appendChild(me); track.appendChild(fu); s.body.appendChild(track);
    const SC = window.MGScene1208, rv = SC && SC.chaseRun ? SC.chaseRun(s.body, track) : null;   // 골목 달리기 그림(있을 때만)
    if (rv) track.style.display = 'none';
    const gl = el('div', 'text-align:center;font-size:15px'); s.body.appendChild(gl);
    const row = el('div', 'display:flex;gap:10px;justify-content:center;margin-top:8px');
    const runB = el('button', 'padding:12px 22px;font-size:17px;font-family:inherit;background:#7a2a1a;color:#fff;border:none;border-radius:8px;cursor:pointer', L('run_btn'));
    const grabB = el('button', 'padding:12px 22px;font-size:17px;font-family:inherit;background:#2e7d32;color:#fff;border:none;border-radius:8px;cursor:pointer', L('grab_btn'));
    runB.className = 'ch1207-run'; grabB.className = 'ch1207-grab'; row.appendChild(runB); row.appendChild(grabB); s.body.appendChild(row);
    const fb = el('div', 'min-height:22px;text-align:center;font-weight:bold;color:#b71c1c'); s.body.appendChild(fb);
    const t0 = performance.now(); let lastT = t0;
    const show = () => { if (rv) rv.set(gap); fu.style.left = Math.min(92, 4 + gap * 0.88) + '%'; gl.textContent = L('gap', { d: Math.max(0, Math.round(gap)) }); grabB.disabled = gap > grabR; grabB.style.opacity = gap > grabR ? '0.45' : '1'; };
    const end = v => { if (!live) return; live = false; cleanup(); offAbort(); resolve(v); };
    const run = () => { if (!live) return; gap = Math.max(0, gap - RUN.step); show(); };
    const grab = () => {
      if (!live || gap > grabR) return;
      if (Math.random() < grabP) { end('grab'); return; }
      gap += RUN.failPush; fb.textContent = L('grab_miss'); show();
    };
    runB.onclick = run; grabB.onclick = grab;
    stop = keys(e => { if (e.key === ' ' || e.key === 'Spacebar') { run(); return true; } if (e.key === 'Enter') { grab(); return true; } });
    iv = setInterval(() => {
      const now = performance.now(), dt = (now - lastT) / MS; lastT = now;
      gap += speed * dt; show();
      const left = RUN.sec - (now - t0) / MS; tl.textContent = L('secs', { s: Math.max(0, Math.ceil(left)) });
      if (gap >= RUN.lose || left <= 0) end('lost');
    }, TICK_MS);
    show();
  });
}

/* ---------- 덤빔: 일기토 · 유학 배틀 · 단숨에 묶기 ---------- */
async function duel(name, opp) {
  const pow = DUEL_POW[opp] || DUEL_POW.gambler1;
  try {
    if (typeof vsBattle === 'function' && document.getElementById('battle')) {
      const r = await vsBattle({ title: L('duel_title', { n: name }), kind: name, ours: [], theirs: [{ n: name, men: 1, cls: 'inf', key: 'sword', pow: pow / PCT }] });
      return !!(r && r.win);
    }
  } catch (e) { console.warn('[chase1207] vsBattle', e); }
  try { if (typeof fight === 'function') return !!(await fight(pow, name)); } catch (e) {}
  return Math.random() < 0.5;
}
async function debate(s, name, opp) {
  const GW = window.Gwageo1207; if (!GW || !GW.loadBank) return null;
  const reformed = !!(G.flags && G.flags.noGwageo) || !!(window.DEMO && window.DEMO.years && window.DEMO.years <= 2);
  const bank = (await GW.loadBank(reformed ? 'sil' : 'yu')) || [];
  if (!bank.length) return null;
  const pool = bank.slice().sort(() => Math.random() - 0.5); let qi = 0;
  const mk = row => { const o = [1, 2, 3].sort(() => Math.random() - 0.5); return { q: row[0], opts: o.map(k => row[k]), right: o.indexOf(1), hint: '', struck: -1 }; };
  const atk = DEBATE_ME.atkBase + stat('int') * DEBATE_ME.atkPerInt, cha = stat('cha');
  const r = await MG().battle(s, {
    me: { hp: DEBATE_ME.hp, atk, def: Math.min(DEBATE_ME.defMax, cha * DEBATE_ME.defPerCha) },
    foes: [{ name, hp: DEBATE.hp, atk: DEBATE.atk, opp }],
    moves: [{ label: L('atk_quote'), desc: L('atk_quote_d'), mult: 1.25 }, { label: L('atk_case'), desc: L('atk_case_d'), mult: 0.8, flat: cha * 0.25 }, { label: L('atk_rebut'), desc: L('atk_rebut_d'), mult: 0.7, guard: true }],
    nextQ: () => (qi < pool.length ? mk(pool[qi++]) : null),
    limitSec: 20, hint: false, turnLimit: DEBATE_ME.turnLimit, intro: L('cf_debate_intro', { n: name })
  });
  return r ? r.beaten >= 1 : null;
}
async function confront(s, name, opp, tool) {
  if (s.speak) s.speak('fb', opp, 1);
  const kind = CONFRONT[opp] || 'duel';
  const opts = [];
  if (tool) opts.push({ id: 'bind', label: L('cf_bind', { p: Math.round(BIND.quickP * PCT) }) });
  if (kind === 'duel' || kind === 'both') opts.push({ id: 'duel', label: L('cf_duel') });
  if (kind === 'debate' || kind === 'both') opts.push({ id: 'debate', label: L('cf_debate') });
  let pickId = opts[opts.length - 1].id;
  if (opts.length > 1) { const i = await MG().choice(s, { text: L('fight_back', { n: name }) + ' ' + L('cf_pick'), options: opts.map(o => ({ label: o.label })) }); if (i === null) return null; pickId = opts[i].id; }
  if (pickId === 'bind') { if (Math.random() < BIND.quickP) { await flash(s, L('bind_ok')); return true; } await flash(s, L('bind_fail')); pickId = kind === 'debate' ? 'debate' : 'duel'; }
  if (pickId === 'debate') return debate(s, name, opp);
  s.box.parentNode.style.display = 'none';
  const w = await duel(name, opp);
  s.box.parentNode.style.display = '';
  if (!w) { const p = P(); if (p) p.sta = Math.max(0, (p.sta || 0) - DUEL_LOSS_STA); }
  return w;
}
async function flash(s, msg) { s.clear(); s.body.appendChild(el('div', 'font-size:20px;font-weight:bold;text-align:center;margin:20px 0', msg)); await MG().wait(PAUSE_MS); }

/* ---------- 전체 흐름 ---------- */
async function run(o) {
  const p = P(); if (!p || !MG()) return { caught: false };
  const opp = o.opp, name = o.name || L('o' + (TIERS.indexOf(opp) + 1)), stake = o.stake || 0, tool = bindTool();
  const s = MG().session({ title: L('chase_title', { n: name }), opp });
  let caught = null;
  if (s) {
    if (s.speak) s.speak('fl', opp, 1);
    await MG().wait(PAUSE_MS);
    const found = await hideSeek(s, opp, name);
    if (found === true) {
      await flash(s, L('found', { n: name }));
      const r = await runGrab(s, tool);
      if (r === 'grab') caught = Math.random() < (FIGHT_P[opp] || 0) ? await confront(s, name, opp, tool) : true;
      else if (r === 'lost') caught = false;
    } else if (found === false) caught = false;
  }
  if (caught === null) caught = Math.random() < clamp01(AUTO.base + (tool ? AUTO.bind : 0) + (stat('str') + stat('tac')) / AUTO.statDiv);
  const lines = [];
  if (caught) {
    const v = Math.round(stake * CATCH_MULT); p.money = (p.money || 0) + v; p.fame = (p.fame || 0) + CATCH_FAME;
    if (typeof grow === 'function') for (const k in CATCH_GROW) grow(k, CATCH_GROW[k]);
    lines.push(L('caught', { n: name, m: CATCH_MULT, v }));
    if (s && s.speak) s.speak('cg', opp, 1);
    if (p.grudge1207 && p.grudge1207.opp === opp) delete p.grudge1207;
  } else {
    p.money = Math.max(0, (p.money || 0) - stake);
    p.grudge1207 = { opp, stake, name };
    lines.push(L('escaped', { n: name, v: stake }));
    if (s && s.speak) s.speak('es', opp, 1);
  }
  if (s) { await MG().result(s, { head: caught ? L('bg_win') : L('bg_lose'), lines }); s.close(); }
  if (G.news) G.news.push(lines.join(' '));
  return { caught };
}
function grudgeNote(opp) { const p = P(); return p && p.grudge1207 && p.grudge1207.opp === opp ? L('grudge', { n: p.grudge1207.name || '' }) : ''; }

window.Chase1207 = { run, duel, shouldFlee, bindTool, grudgeNote, CATCH_MULT, FLEE_P, FIGHT_P, CONFRONT, SPOTS };
})();
