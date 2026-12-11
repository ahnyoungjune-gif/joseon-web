/* ==== gakjeo_rules1211.js — 각저 순수 규칙·판정 (화면·시간·Math.random 없음) — 12/11 설계3 ====
   설계서: D:\조선입지전_새프로젝트\설계3\미니게임3종_1211\설계서.md 3장.
   이 파일은 브라우저(window.GakjeoRules1211)와 서버(CommonJS/ES 모듈 가져오기, Cloudflare Worker·Node)가 똑같이 쓴다.
   같은 시드 + 같은 입력 순서 = 같은 결과(리플레이·서버 검증). 계산에 Math.random·Date 를 쓰지 않는다.
   틱 20Hz(설계서 3-5 「틱 15~20Hz」). 한 틱 = 0.05초.
   ── 쓰는 법 ──
     const st = R.newRound({ seed, a: R.mkFighter({...}), b: R.mkFighter({...}), rain: false });
     매 틱:  const ev = R.step(st, inA, inB);   // inX = { dir:'n|push|pull|turn', turn:-1|1, tech:null|'lift'|'trip'|'twist', brace:false }
     끝났는지: st.over (true 면 st.result = { winner:'a'|'b'|null, reason })
     판 묶음: const m = R.matchNew(); R.matchAdd(m, st.result) → { done, winner }
   ── 판정(설계서 3-3, 확정) ──
     · 무릎 위 몸이 먼저 땅에 닿으면 짐('knee') — 같은 틱에 둘 다 닿으면 그 판 무승부
     · 판 밖으로 나가면 짐('ringout')
     · 60초(1200틱) 안에 승부 없으면 연장 30초(600틱) → 그래도 없으면 판 밖에 가까이 밀린 쪽이 짐('edge') → 같으면(0.5칸 안) 무승부('draw')
     · 반칙 규정은 설계서에 없다. 서버는 불가능한 입력(없는 기술·기운 모자란 기술·한창 기술 중 또 기술 등)을 무효로 걸러낸다(validateInput) */
(function (root, factory) {
  const R = factory();
  if (typeof module === 'object' && module.exports) module.exports = R;
  root.GakjeoRules1211 = R;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this, function () {
'use strict';
const CFG = {
  version: '1211a', tickHz: 20,
  roundTicks: 1200, otTicks: 600,           // 60초 + 연장 30초
  needWins: 2, maxRounds: 5,                 // 3판 2승. 무승부 판은 이긴 판에 안 셈 → 최대 5판까지(그래도 못 가리면 무승부 경기)
  ring: 14, gap: 4, edgeTie: 0.5,            // 판 반폭(칸) · 두 사람 사이 · 연장 끝 비김 허용 칸
  windup: { lift: 8, trip: 6, twist: 7 },    // 기술 시작→판정까지 틱(상대가 버티기로 막을 수 있는 시간)
  recover: 8, wobble: 14, counter: 16,       // 기술 뒤 못 움직이는 틱 · 실패해 흔들리는 틱 · 되치기 기회 틱
  techCost: 12, forceCost: 0.35, restGain: 0.5, exhaustAt: 0, exhaustBack: 15,
  braceTicks: 8, braceCd: 24, braceCost: 6,
  base: { lift: 0.18, trip: 0.2, twist: 0.18 },
  fallBase: 8, fallFast: 4,                  // 쓰러지는 틱: 8 − 4·|중심|
  tol: 0.15                                  // 기술 맞는 쏠림 최소(중심)
};
const DIRS = ['n', 'push', 'pull', 'turn'], TECHS = ['lift', 'trip', 'twist'];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---- 시드 난수(mulberry32, 상태를 숫자 하나로 들고 다녀 직렬화 쉬움) ---- */
function rnd(st, key) { let a = (st[key] = (st[key] + 0x6D2B79F5) | 0); let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }

/* ---- 싸움꾼 ---- */
// 키·몸무게가 결과에 영향(공통 문서): power = 무력 0~100 → 0.75~1.25, 몸무게 → 무게 계수(무거우면 중심이 덜 밀리고 힘이 조금 세다)
function mkFighter(o) {
  o = o || {};
  const str = o.str != null ? clamp(+o.str, 0, 100) : 50, kg = clamp(+o.weightKg || 70, 40, 160), cm = clamp(+o.heightCm || 165, 130, 230);
  const heavy = clamp(kg / 70, 0.7, 1.6);
  return { name: o.name || '', power: +(0.75 + 0.5 * str / 100).toFixed(3), heavy: +heavy.toFixed(3), heightCm: cm, weightKg: kg, skill: clamp(o.skill == null ? 0.5 : +o.skill, 0, 1) };
}

/* ---- 한 판 만들기 ---- */
function newFighterState(f) {
  return { f, c: 0, lat: 0, st: 100, tech: null, rec: 0, wob: 0, ctr: 0, brace: 0, braceCd: 0, exhausted: false, lastDir: 'n', pushT: -99, fall: null, ground: -1, stats: { throws: 0, fails: 0, blocks: 0, counters: 0 } };
}
function newRound(o) {
  const seed = (o.seed >>> 0);
  return { v: CFG.version, seed, rng: seed ^ 0x9E3779B9, rngAi: [seed ^ 0x1234ABCD, seed ^ 0x7654FEDC], t: 0, ot: false, over: false, result: null,
    m: 0, rain: !!o.rain, a: newFighterState(o.a || mkFighter()), b: newFighterState(o.b || mkFighter()), events: [], force: null };
}
const sideOf = (st, s) => (s === 'a' ? st.a : st.b), foe = s => (s === 'a' ? 'b' : 'a'), sgn = s => (s === 'a' ? 1 : -1);
function pos(st, s) { return s === 'a' ? st.m - CFG.gap / 2 : st.m + CFG.gap / 2; }
// 판 밖까지 남은 거리(칸). 작을수록 자기 쪽 가장자리에 가깝게 밀린 것
function edgeLeft(st, s) { return s === 'a' ? pos(st, 'a') + CFG.ring : CFG.ring - pos(st, 'b'); }

/* ---- 입력 검사(반칙·무효): 서버가 클라 입력을 이걸로 거른다. 고친 입력(norm)을 돌려줌 ---- */
function validateInput(st, side, inp) {
  const me = sideOf(st, side), r = { ok: true, reason: '', norm: { dir: 'n', turn: 1, tech: null, brace: false } };
  inp = inp || {};
  const bad = why => { if (r.ok) { r.ok = false; r.reason = why; } };
  if (DIRS.indexOf(inp.dir || 'n') < 0) bad('unknown_dir'); else r.norm.dir = inp.dir || 'n';
  r.norm.turn = inp.turn === -1 ? -1 : 1;
  if (inp.tech != null && inp.tech !== false) {
    if (TECHS.indexOf(inp.tech) < 0) bad('unknown_tech');
    else if (me.tech) bad('tech_busy');
    else if (me.rec > 0 || me.wob > 0 || me.fall) bad('recovering');
    else if (me.st < CFG.techCost) bad('tech_no_stamina');
    else r.norm.tech = inp.tech;
  }
  if (inp.brace) { if (me.braceCd > 0 || me.brace > 0) bad('brace_cd'); else r.norm.brace = true; }
  if (me.fall || st.over) { r.norm.dir = 'n'; r.norm.tech = null; r.norm.brace = false; }
  if (me.tech || me.rec > 0) r.norm.dir = 'n';              // 기술 중엔 힘 방향 못 씀
  if (me.exhausted && r.norm.dir !== 'n') { r.norm.dir = 'n'; if (r.ok) { r.ok = false; r.reason = 'exhausted'; } }
  return r;
}

/* ---- 기술 성공률(순수 함수 — 단위 시험·AI 예측용) ---- */
function techChance(st, side, kind, braced) {
  const at = sideOf(st, side), df = sideOf(st, foe(side)), fs = foe(side);
  const c = df.c, near = clamp(1 - edgeLeft(st, fs) / CFG.ring, 0, 1);   // 상대가 자기 가장자리에 가까운 정도
  let match = false, edge = 0;
  if (kind === 'lift') { match = c >= CFG.tol; edge = clamp((c - 0.2) / 0.8, 0, 1); }               // 들어 넘기기 — 상대 중심이 내 쪽으로 쏠렸을 때
  else if (kind === 'trip') { match = c <= -CFG.tol; edge = clamp((-c - 0.2) / 0.8, 0, 1); }        // 다리 걸기 — 상대가 뒤로 버틸 때
  else { match = df.lastDir === 'push' && st.t - df.pushT <= 3; edge = clamp(Math.max(0, c) * 0.7 + Math.abs(df.lat) * 0.5, 0, 1); }   // 당겨 돌리기 — 상대가 앞으로 밀 때
  const pw = (at.f.power - df.f.power) * 0.25 + (at.f.heavy - df.f.heavy) * 0.05;
  let p = match ? CFG.base[kind] + 0.55 * edge + 0.12 * near + pw : 0.08 + pw * 0.5;
  p += at.ctr > 0 ? 0.25 : 0;
  p += df.exhausted ? 0.15 : 0;
  p -= braced ? 0.45 : 0;
  return clamp(p, 0.04, 0.92);
}

/* ---- 한 틱 진행 ---- */
function step(st, inA, inB) {
  const ev = []; st.events = ev;
  if (st.over) return ev;
  const ia = validateInput(st, 'a', inA), ib = validateInput(st, 'b', inB);
  if (!ia.ok) ev.push({ k: 'invalid', side: 'a', why: ia.reason });
  if (!ib.ok) ev.push({ k: 'invalid', side: 'b', why: ib.reason });
  const IN = { a: ia.norm, b: ib.norm };
  st.t++;
  const resist = s => sideOf(st, s).f.heavy ** 0.5 * (st.rain ? 0.9 : 1) * (sideOf(st, s).brace > 0 ? 2 : 1);
  // 1) 타이머 줄이기 · 버티기 시작 · 기술 시작
  for (const s of ['a', 'b']) {
    const x = sideOf(st, s), n = IN[s];
    if (x.rec > 0) x.rec--; if (x.wob > 0) x.wob--; if (x.ctr > 0) x.ctr--; if (x.brace > 0) x.brace--; if (x.braceCd > 0) x.braceCd--;
    if (n.brace) { x.brace = CFG.braceTicks; x.braceCd = CFG.braceCd; x.st = Math.max(0, x.st - CFG.braceCost); ev.push({ k: 'brace', side: s }); }
    if (n.tech) { x.tech = { kind: n.tech, t: 0 }; x.st = Math.max(0, x.st - CFG.techCost); ev.push({ k: 'techStart', side: s, kind: n.tech }); }
  }
  // 2) 힘 겨루기
  const F = {};
  for (const s of ['a', 'b']) { const x = sideOf(st, s), n = IN[s]; F[s] = (n.dir !== 'n' && !x.exhausted && !x.fall && !x.tech && x.rec <= 0) ? x.f.power * (0.4 + 0.6 * x.st / 100) : 0; }
  for (const s of ['a', 'b']) {
    const x = sideOf(st, s), n = IN[s], y = sideOf(st, foe(s)), fs = foe(s), ny = IN[fs];
    if (n.dir === 'n' || !F[s]) continue;
    const f = F[s];
    if (n.dir === 'push') {
      if (ny.dir === 'pull' && F[fs]) { x.c += 0.05 * F[fs] * 2.5 / resist(s); if (x.c > 0.5) ev.push({ k: 'counter', side: fs }); }   // 되치기: 밀 때 같은 방향으로 당기면 미는 쪽 중심이 크게 쏠림
      else { y.c -= 0.04 * (ny.dir === 'push' ? Math.max(0, f - F[fs]) : f) / resist(fs); x.c += 0.015 * f; }
      st.m += sgn(s) * 0.12 * (ny.dir === 'push' ? f - F[fs] : f) ; x.pushT = st.t;
    } else if (n.dir === 'pull') {
      if (ny.dir === 'push' && F[fs]) { /* 상대 쪽에서 계산 */ }
      else if (ny.dir === 'pull') { x.c -= 0.015 * f; }
      else y.c += 0.04 * f / resist(fs);
      st.m -= sgn(s) * 0.07 * f;
    } else if (n.dir === 'turn') {
      y.lat += n.turn * 0.05 * f / resist(fs); x.lat -= n.turn * 0.02 * f;
    }
  }
  for (const s of ['a', 'b']) {
    const x = sideOf(st, s), n = IN[s];
    x.lastDir = (F[s] ? n.dir : 'n');
    // 기운: 힘을 주면 줄고 쉬면 찬다
    if (F[s]) x.st = Math.max(0, x.st - CFG.forceCost); else if (!x.tech) x.st = Math.min(100, x.st + CFG.restGain);
    if (x.st <= CFG.exhaustAt && !x.exhausted) { x.exhausted = true; ev.push({ k: 'exhaust', side: s }); }
    if (x.exhausted && x.st >= CFG.exhaustBack) x.exhausted = false;
    // 중심은 저절로 가운데로 돌아옴(흔들리는 동안은 느리게)
    const rec = x.wob > 0 ? 0.985 : 0.965; x.c = clamp(x.c * rec, -1, 1); x.lat = clamp(x.lat * 0.96, -1, 1);
  }
  // 3) 기술 판정(시작 후 windup 틱)
  const res = [];
  for (const s of ['a', 'b']) {
    const x = sideOf(st, s); if (!x.tech) continue;
    x.tech.t++; if (x.tech.t < CFG.windup[x.tech.kind]) continue;
    res.push(s);
  }
  for (const s of res) {
    const x = sideOf(st, s), y = sideOf(st, foe(s)), kind = x.tech.kind, braced = y.brace > 0;
    const p = techChance(st, s, kind, braced);
    const roll = st.force != null ? st.force : rnd(st, 'rng');
    x.tech = null; x.rec = CFG.recover;
    if (roll < p) {
      x.stats.throws++;
      if (!y.fall) y.fall = { t: 0, at: CFG.fallBase - Math.round(CFG.fallFast * clamp(Math.abs(y.c), 0, 1)), by: s, kind };
      ev.push({ k: 'throw', side: s, kind, p: +p.toFixed(3) });
    } else {
      x.stats.fails++; if (braced) y.stats.blocks++;
      x.wob = CFG.wobble; x.c = clamp(x.c + (kind === 'trip' ? -0.4 : 0.4), -1, 1); y.ctr = CFG.counter; y.stats.counters++;
      ev.push({ k: 'techFail', side: s, kind, p: +p.toFixed(3), blocked: braced });
    }
  }
  if (res.length) st.force = null;                                    // 시험용 고정 주사위는 판정 한 번만
  // 4) 쓰러짐 진행 → 무릎 위가 땅에 닿은 틱 기록
  for (const s of ['a', 'b']) { const x = sideOf(st, s); if (x.fall) { x.fall.t++; if (x.ground < 0 && x.fall.t >= x.fall.at) { x.ground = st.t; ev.push({ k: 'ground', side: s }); } } }
  // 5) 판정
  const j = judge(st); if (j) { st.over = true; st.result = j; ev.push({ k: 'over', result: j }); }
  return ev;
}

/* ---- 판정(순수) ---- */
function kneeFirst(tA, tB) { // 땅에 닿은 틱(-1 = 안 닿음) 비교 → 먼저 닿은 쪽이 짐. 'a' 가 먼저 닿음 → 'b' 승
  if (tA < 0 && tB < 0) return null;
  if (tA >= 0 && tB >= 0) return tA === tB ? { winner: null, reason: 'knee_draw' } : { winner: tA < tB ? 'b' : 'a', reason: 'knee' };
  return { winner: tA >= 0 ? 'b' : 'a', reason: 'knee' };
}
function judge(st) {
  const k = kneeFirst(st.a.ground, st.b.ground); if (k) return k;
  const oa = pos(st, 'a') < -CFG.ring, ob = pos(st, 'b') > CFG.ring;
  if (oa && ob) return { winner: null, reason: 'ringout_draw' };
  if (oa) return { winner: 'b', reason: 'ringout' };
  if (ob) return { winner: 'a', reason: 'ringout' };
  const limit = CFG.roundTicks + (st.ot ? CFG.otTicks : 0);
  if (st.t >= CFG.roundTicks && !st.ot) { st.ot = true; st.events.push({ k: 'overtime' }); }
  if (st.t >= CFG.roundTicks + CFG.otTicks) {                         // 연장도 끝 — 판 밖에 가까이 밀린 쪽이 짐
    const da = edgeLeft(st, 'a'), db = edgeLeft(st, 'b');
    if (Math.abs(da - db) <= CFG.edgeTie) return { winner: null, reason: 'draw' };
    return { winner: da < db ? 'b' : 'a', reason: 'edge' };
  }
  return null;
}

/* ---- 경기(3판 2승) ---- */
function matchNew() { return { a: 0, b: 0, draws: 0, rounds: [], done: false, winner: null }; }
function matchAdd(m, r) {
  m.rounds.push(r); if (r.winner === 'a') m.a++; else if (r.winner === 'b') m.b++; else m.draws++;
  if (m.a >= CFG.needWins) { m.done = true; m.winner = 'a'; } else if (m.b >= CFG.needWins) { m.done = true; m.winner = 'b'; }
  else if (m.rounds.length >= CFG.maxRounds) { m.done = true; m.winner = m.a > m.b ? 'a' : m.b > m.a ? 'b' : null; }
  return m;
}

/* ---- AI ---- (순수: 상태 + 자기 난수만 읽음) level 0 하수 · 1 중수 · 2 고수 / 'auto' = 안드로이드 자동 기술(내 인물) */
const AI = [
  { think: 9, noise: 0.28, techRate: 0.10, brace: 0.15, aggr: 0.45, rest: 20 },
  { think: 6, noise: 0.15, techRate: 0.18, brace: 0.40, aggr: 0.55, rest: 28 },
  { think: 3, noise: 0.06, techRate: 0.30, brace: 0.70, aggr: 0.65, rest: 35 },
  { think: 6, noise: 0.15, techRate: 0.16, brace: 0.25, aggr: 0.5, rest: 28 }    // 3 = 자동(내 인물)
];
function aiInput(st, side, level) {
  const A = AI[clamp(level | 0, 0, 3)], me = sideOf(st, side), op = sideOf(st, foe(side)), key = side === 'a' ? 0 : 1;
  const out = { dir: 'n', turn: 1, tech: null, brace: false };
  const r = () => { let a = (st.rngAi[key] = (st.rngAi[key] + 0x6D2B79F5) | 0); let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const sense = v => v + (r() - 0.5) * 2 * A.noise;               // 중심 읽기 정확도(하수는 흐리게)
  // 상대 기술 시작이 보이면 버티기
  if (op.tech && me.braceCd <= 0 && me.brace <= 0 && op.tech.t <= 2 && r() < A.brace) { out.brace = true; return out; }
  if (me.tech || me.rec > 0 || me.fall) return out;
  if (st.t % A.think !== (key * 2) % A.think) { out.dir = me.lastDir === 'n' ? 'n' : me.lastDir; out.turn = me.lat > 0 ? -1 : 1; if (me.exhausted) out.dir = 'n'; return out; }
  const c = sense(op.c);
  // 기운 관리
  if (me.st < A.rest || me.exhausted) { out.dir = 'n'; return out; }
  // 기술 고르기
  if (me.st >= CFG.techCost && me.wob <= 0 && r() < A.techRate) {
    if (c >= 0.4) { out.tech = 'lift'; return out; }
    if (c <= -0.4) { out.tech = 'trip'; return out; }
    if (op.lastDir === 'push' && r() < 0.6) { out.tech = 'twist'; return out; }
  }
  // 상대 중심을 흔들기: 중심이 뒤쪽이면 당겨서 앞으로, 앞쪽이면 밀어서 뒤로(기술 자리 만들기). 아니면 밀어 가장자리로
  const edgeFoe = edgeLeft(st, foe(side)), edgeMe = edgeLeft(st, side);
  const x = r();
  if (x < A.aggr) out.dir = (edgeMe < 8 && r() < 0.5) ? 'pull' : (c > 0.1 ? 'push' : c < -0.1 ? 'pull' : (r() < 0.55 ? 'push' : 'pull'));
  else if (x < A.aggr + 0.2) { out.dir = 'turn'; out.turn = r() < 0.5 ? -1 : 1; }
  else out.dir = 'n';
  if (edgeFoe < 7 && me.st > 30 && r() < 0.8) out.dir = 'push';
  return out;
}

/* ---- 냥 보상(AI 판은 냥만, 순위 점수 없음 — 설계서 0절 확정) ---- */
const REWARD = { win: [30, 60, 100], lose: [10, 20, 30], dayLimit: 5 };
function reward(level, win, playedToday) {
  const lv = clamp(level | 0, 0, 2);
  if ((playedToday | 0) >= REWARD.dayLimit) return { nyang: 0, counted: false };
  return { nyang: (win ? REWARD.win : REWARD.lose)[lv], counted: true };
}

/* ---- 서버 확인값(1초마다): 중요한 상태만 모아 문자열 하나 ---- */
function checksum(st) {
  let h = 2166136261 >>> 0; const add = v => { h = Math.imul(h ^ (Math.round(v * 1000) | 0), 16777619) >>> 0; };
  [st.t, st.m, st.a.c, st.a.lat, st.a.st, st.a.ground, st.b.c, st.b.lat, st.b.st, st.b.ground].forEach(add); return h.toString(16);
}

return { CFG, DIRS, TECHS, AI, REWARD, rnd, mkFighter, newRound, step, validateInput, techChance, judge, kneeFirst, matchNew, matchAdd, aiInput, reward, checksum, pos, edgeLeft };
});
