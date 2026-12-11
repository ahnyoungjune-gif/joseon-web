/* ==== masangjae_rules1211.js — 마상재 순수 규칙·판정 (화면·시간·Math.random 없음) — 12/11 설계3 ====
   설계서: D:\조선입지전_새프로젝트\설계3\미니게임3종_1211\설계서.md 1장(마상재). 서버(Cloudflare Worker·Node)가 나중에 이 파일을 그대로 가져다 쓴다.
   브라우저: window.MasangjaeRules1211 · Node: module.exports. 계산에 Math.random·Date 를 쓰지 않는다(같은 시드 + 같은 입력 = 같은 결과).
   ── 쓰는 법 ──
     const rd = R.newRound({ seed, weather:'clear'|'rain'|'wind'|null(시드가 정함), riders:[{name},{name}] });
     매 틱(20Hz, 한 틱 = 0.05초):  R.step(rd, [inA, inB, ...]);   // 선수마다 입력 하나
        입력 inX = { hold:bool(누르고 있는 중), bal:-1~1(균형 쏠림 — 막대를 반대로 밀기), extra:bool(톡: 총 쏘기·모래 뿌리기), lane:-1|0|1(이번 틱에 줄 옮기기: -1 안쪽 · +1 바깥), grip:bool(꽉 잡기), calm:bool(고삐 달래기) }
     끝: rd.over (true 면 R.results(rd) → [{ idx, score, rank }], R.judge(scores) → { winner, draw })
   ── 한 판 구성(설계서 1-3·1-4) ── 둘레 100m · 구보 초속 6m · 4구간×25m · 3바퀴 = 12구간(구간 = 84틱 = 4.2초) · 정해진 동작 8개
   방해 8가지 중 시드로 3~5개(1-5) · 점수표 1-6 · 순위 변환·다인 Elo 1-8/0-1.  숫자 중 설계서에 없는 것은 「게임 규칙」(AI 시험으로 조정). */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.MasangjaeRules1211 = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
'use strict';
const CFG = {
  tickHz: 20, segTicks: 84, segCount: 12, laps: 3, circ: 100, speed: 6,
  enterPrompt: 12, enterLate: 24, enterEarly: 6,   // 들어가기: 구간 말뚝 지난 뒤 0.6초 안 = 바로 · 1.2초 안 = 늦음 · 말뚝 0.3초 전부터 눌러도 「바로」
  holdMin: 40,                                     // 최소 2초 버텨야 「해냄」
  exitAt: 76, exitWin: 6,                          // 나오기: 북 장단 목표 틱(구간 안) ±6틱 안에 떼면 +20
  shootAt: 44, shootWin: 5, shootWinWind: 3,       // ① 총 쏘기 박자(옆바람이면 좁아짐)
  sandFrom: 64, sandTo: 80,                        // ⑥ 모래 뿌리기 때
  warnTicks: 40,                                   // 방해 2초 전 경고
  remountTicks: 60,                                // 낙마 후 3초 뒤 다시 오름
  fallPenalty: 150, failFrac: 0.3, exitBonus: 20, shootBonus: 30, sandBonus: 20, completeBonus: 300, dodgeBonus: 20, rainBase: 0.10,
  comboStep: 0.10, comboMax: 0.50,
  lanes: 2, outerShift: 4,                         // 바깥 줄: 둘레가 길어 말뚝이 4틱(0.2초) 늦게 지남(게임 규칙 — 설계서는 「2초 손해」)
  carryShift: 12, startleShift: 16,                // 말뚝 넘도록 못 뗌 → 다음 말뚝 12틱 늦음 · 말이 놀람 → 16틱 늦음
  balDrift: 1.1, balGain: 2.6, wobAmp: 0.6, noiseAmp: 0.75, rainMul: 1.3, windDrift: 0.55, puddleJolt: 0.62, rockMul: 2, rockJolt: 0.32,
  centerThird: 1 / 3,
  rewardWin: [30, 60, 100], rewardLose: [10, 20, 30], aiDailyLimit: 5
};
const ACTIONS = [   // 설계서 1-4: 구간(0부터) · 기본점 · 매달림 계열(수풀에 쓸림) · 덧(톡)
  { id: 'stand',     n: '①', ko: '주마입마상', seg: 1,  stars: 2, base: 150, hang: false, extra: 'shoot' },
  { id: 'rightHang', n: '②', ko: '우초마',     seg: 2,  stars: 2, base: 150, hang: true },
  { id: 'leftHang',  n: '③', ko: '좌초마',     seg: 3,  stars: 2, base: 150, hang: true },
  { id: 'handstand', n: '④', ko: '마상도립',   seg: 5,  stars: 4, base: 300, hang: false },
  { id: 'lieSide',   n: '⑤', ko: '횡와양사',   seg: 6,  stars: 1, base: 100, hang: false },
  { id: 'rightHide', n: '⑥', ko: '우등리장신', seg: 7,  stars: 3, base: 200, hang: true, extra: 'sand' },
  { id: 'leftHide',  n: '⑦', ko: '좌등리장신', seg: 8,  stars: 3, base: 200, hang: true },
  { id: 'lieBack',   n: '⑧', ko: '종와침마미', seg: 10, stars: 3, base: 200, hang: false }
];
const ACT_BY_SEG = {}; ACTIONS.forEach((a, i) => { ACT_BY_SEG[a.seg] = i; });
const HAZARDS = ['rain', 'dust', 'brush', 'puddle', 'rock', 'wind', 'crowd', 'birds'];
const REWARD = { win: CFG.rewardWin, lose: CFG.rewardLose, daily: CFG.aiDailyLimit };

/* ---------- 시드 난수·잡음(상태 없음 — 모든 선수에게 똑같은 땅) ---------- */
function mix(a, b) { let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function rnd(r) { r.s = (r.s + 0x6D2B79F5) | 0; let x = Math.imul(r.s ^ (r.s >>> 15), 1 | r.s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }
const rngNew = seed => ({ s: (seed >>> 0) || 1 });
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const r3 = v => Math.round(v * 1000) / 1000;
function noise(seed, t, salt) { const k = Math.floor(t / 4), f = (t % 4) / 4; const a = mix(seed + (salt | 0), k) * 2 - 1, b = mix(seed + (salt | 0), k + 1) * 2 - 1; return a + (b - a) * f; }   // −1~1, 4틱 단위 부드러운 값

/* ---------- 방해 뽑기(1-5) ---------- */
/** 같은 시드·날씨 = 같은 방해. 날씨 판이면 비·옆바람 반드시, 웅덩이는 비 판에서만. 한 판 3~5개. 비·옆바람 말고는 동작 구간에만 놓음(「피했다」 셈이 공짜가 되지 않게). */
function pickHazards(seed, weather) {
  const r = rngNew((seed >>> 0) ^ 0x5bd1e995), list = [];
  const wt = weather || (rnd(r) < 0.25 ? 'rain' : rnd(r) < 0.30 ? 'wind' : 'clear');
  const total = 3 + Math.floor(rnd(r) * 3);                                   // 3~5개
  const pool = HAZARDS.filter(h => h !== 'rain' && h !== 'wind' && (h !== 'puddle' || wt === 'rain'));
  const chosen = [];
  if (wt === 'rain') chosen.push('rain'); if (wt === 'wind') chosen.push('wind');
  while (chosen.length < total && pool.length) { const i = Math.floor(rnd(r) * pool.length); chosen.push(pool.splice(i, 1)[0]); }
  const actSegs = ACTIONS.map(a => a.seg), hangSegs = ACTIONS.filter(a => a.hang).map(a => a.seg), used = {};
  const pickSeg = from => { const c = from.filter(s => !used[s]), pl = c.length ? c : from; const s = pl[Math.floor(rnd(r) * pl.length)]; used[s] = 1; return s; };
  for (const type of chosen) {
    if (type === 'rain') list.push({ type, seg: -1, warnAt: -1 });
    else if (type === 'wind') { const a = pickSeg(actSegs), b = pickSeg(actSegs), side = rnd(r) < 0.5 ? -1 : 1; [a, b].forEach(sg => list.push({ type, seg: sg, side, warnAt: sg * CFG.segTicks - CFG.warnTicks })); }
    else if (type === 'dust' || type === 'brush' || type === 'puddle') { const n = type === 'puddle' ? 1 : 1 + Math.floor(rnd(r) * 2); for (let i = 0; i < n; i++) { const sg = pickSeg(type === 'brush' ? hangSegs : actSegs); list.push({ type, seg: sg, side: rnd(r) < 0.5 ? -1 : 1, warnAt: sg * CFG.segTicks - CFG.warnTicks }); } }
    else { const sg = pickSeg(actSegs); list.push({ type, seg: sg, side: rnd(r) < 0.5 ? -1 : 1, warnAt: sg * CFG.segTicks - CFG.warnTicks }); }
  }
  list.sort((x, y) => x.seg - y.seg);
  return { weather: wt, list };
}

/* ---------- 한 판 ---------- */
function newRider(info, i) {
  return { idx: i, name: (info && info.name) || ('선수' + (i + 1)), t: 0, lane: 0, holding: false, prevHold: false, prevExtra: false, prevCalm: false, cur: null, b: 0, fallUntil: -1,
    streak: 0, score: 0, carry: 0, calmAt: -999, gripTicks: [], rec: [], ev: [], fails: 0, falls: 0, dodged: 0, complete: false, invalid: 0, laneSeg: {}, pole: {} };
}
function newRound(o) {
  o = o || {}; const seed = (o.seed >>> 0) || 1, hz = pickHazards(seed, o.weather || null);
  const riders = (o.riders || [{}, {}]).map(newRider);
  return { seed, weather: hz.weather, hazards: hz.list, riders, t: 0, over: false, log: [], total: CFG.segCount * CFG.segTicks, version: '1211a' };
}
const hazAt = (rd, seg) => rd.hazards.filter(h => h.seg === seg);
const hasHaz = (rd, seg, type) => rd.hazards.some(h => h.seg === seg && h.type === type);
const rainy = rd => rd.weather === 'rain';

/** 입력 하나 검사 — 서버가 클라 입력을 걸러 낼 때도 쓴다. 문제 있는 부분은 step 이 무시한다(반칙 아님, 무효 처리). */
function validateInput(rd, idx, inp) {
  const f = rd.riders[idx]; inp = inp || {};
  if (!f) return { ok: false, reason: 'no_rider' };
  if (typeof inp.bal === 'number' && (inp.bal < -1.0001 || inp.bal > 1.0001 || inp.bal !== inp.bal)) return { ok: false, reason: 'bal_range' };
  if (inp.lane != null && [-1, 0, 1].indexOf(inp.lane) < 0) return { ok: false, reason: 'lane_value' };
  if (inp.lane && f.holding) return { ok: false, reason: 'lane_while_holding' };
  if (inp.calm && f.holding) return { ok: false, reason: 'calm_while_holding' };
  if (inp.extra && !f.holding) return { ok: false, reason: 'extra_not_holding' };
  if (rd.over) return { ok: false, reason: 'round_over' };
  return { ok: true };
}

function finalize(rd, f, act, status, cause) {   // 동작 한 개 마무리 → 점수
  const A = ACTIONS[act], c = f.cur || {}, base = A.base, baseAdj = Math.round(base * (rainy(rd) ? 1 + CFG.rainBase : 1)), seg = A.seg;
  const rec = { idx: act, id: A.id, seg, status, cause: cause || null, enter: c.enter || null, hold: c.holdT || 0, cleanPct: c.holdT ? r3(c.clean / c.holdT) : 0, exit: false, extra: 0, score: 0, hazards: hazAt(rd, seg).map(h => h.type) };
  if (status === 'done') {
    const enterMul = c.enter === 'prompt' ? 1.0 : 0.8;
    const span = Math.max(1, (CFG.exitAt - (c.enterLt || 0)) - CFG.holdMin), holdMul = 0.6 + 0.4 * clamp((c.holdT - CFG.holdMin) / span, 0, 1);
    const cp = rec.cleanPct, cleanMul = cp >= 0.9 ? 1.2 : cp >= 0.6 ? 1.0 : 0.8;
    const combo = Math.min(CFG.comboMax, CFG.comboStep * f.streak);
    rec.exit = !!c.exitOk; rec.extra = c.extra || 0;
    rec.score = Math.round(baseAdj * enterMul * holdMul * cleanMul * (1 + combo)) + (rec.exit ? CFG.exitBonus : 0) + rec.extra;
    rec.mul = { enter: enterMul, hold: r3(holdMul), clean: cleanMul, combo: r3(combo) };
    f.streak++;
    // 방해를 피함 +20: 경고 난 방해가 그 동작을 막지 못했을 때(비·옆바람 제외)
    const hz = hazAt(rd, seg).filter(h => h.type !== 'rain' && h.type !== 'wind');
    rec.dodged = hz.length; f.dodged += hz.length; rec.score += hz.length * CFG.dodgeBonus;
  } else {
    rec.score = -Math.round(base * CFG.failFrac); f.streak = 0; f.fails++;
    if (status === 'fall') { rec.score = -CFG.fallPenalty; f.falls++; }
  }
  f.score += rec.score; f.rec.push(rec); f.cur = null; f.holding = false;
  rd.log.push({ t: rd.t, idx: f.idx, k: 'action', act, status, cause: cause || null, score: rec.score });
  return rec;
}

function releasePress(rd, f, lt) {   // 떼기 → 해냄/못 함
  const c = f.cur; if (!c) return;
  if (c.holdT >= CFG.holdMin) { c.exitOk = Math.abs(lt - CFG.exitAt) <= CFG.exitWin; finalize(rd, f, c.act, 'done'); }
  else finalize(rd, f, c.act, 'fail', 'self');   // 2초 못 버팀
}

function stepRider(rd, f, inp) {
  const t = rd.t, seg = Math.floor(t / CFG.segTicks), lt = t % CFG.segTicks, dt = 1 / CFG.tickHz, ai = ACT_BY_SEG[seg], A = ai != null ? ACTIONS[ai] : null;
  inp = inp || {}; const ev = [];
  const v = validateInput(rd, f.idx, inp); if (!v.ok) { f.invalid++; ev.push({ k: 'invalid', reason: v.reason }); if (v.reason === 'lane_while_holding' || v.reason === 'lane_value') inp = Object.assign({}, inp, { lane: 0 }); if (v.reason === 'calm_while_holding') inp = Object.assign({}, inp, { calm: false }); if (v.reason === 'extra_not_holding') inp = Object.assign({}, inp, { extra: false }); if (v.reason === 'bal_range') inp = Object.assign({}, inp, { bal: clamp(+inp.bal || 0, -1, 1) }); }
  const hold = !!inp.hold, press = hold && !f.prevHold, rel = !hold && f.prevHold, extraEdge = !!inp.extra && !f.prevExtra, calmEdge = !!inp.calm && !f.prevCalm;
  f.prevHold = hold; f.prevExtra = !!inp.extra; f.prevCalm = !!inp.calm;
  const fallen = t < f.fallUntil;
  // 구간이 바뀔 때: 말뚝 지나는 때(밀림) 정하기
  if (lt === 0) {
    let shift = f.carry; f.carry = 0;
    // 말 놀람(함성·징·새 떼): 고삐 달래기를 경고 때(그 구간 전 2초 안, 동작 아닐 때) 했거나 안쪽 줄이면 안 놀람(함성: 안쪽 줄도 피함)
    const crowd = hasHaz(rd, seg, 'crowd'), birds = hasHaz(rd, seg, 'birds');
    const calmed = f.calmAt >= t - CFG.warnTicks - 1 && f.calmAt <= t;
    if (crowd && f.lane === 0) { /* 함성은 바깥 줄 구경꾼 쪽 — 안쪽 줄이면 피함 */ } else if (crowd && !calmed) { shift += CFG.startleShift; ev.push({ k: 'startle', haz: 'crowd' }); }
    if (birds && !calmed) { shift += CFG.startleShift; ev.push({ k: 'startle', haz: 'birds' }); }
    f.pole[seg] = shift; f.laneSeg[seg] = f.lane; f.gripTicks = [];
  }
  const shift = f.pole[seg] || 0;
  if (calmEdge && !f.holding) f.calmAt = t;
  if (inp.grip) f.gripTicks.push(lt);
  if (inp.lane && !f.holding && !fallen) { f.lane = clamp(f.lane + inp.lane, 0, CFG.lanes - 1); }
  // 낙마 중 → 다시 오름
  if (fallen) { if (t + 1 >= f.fallUntil) ev.push({ k: 'remount' }); }
  else {
    // 들어가기
    if (A && !f.cur && !f.done_[seg] && press) {
      const rel0 = lt - shift - (f.lane === 1 ? CFG.outerShift : 0);
      if (rel0 >= -CFG.enterEarly && rel0 < CFG.enterLate) {
        const blocked = A.hang && hasHaz(rd, seg, 'brush') && f.lane === 0;   // 수풀: 안쪽 줄에서 매달리기·숨기 동작 못 함
        if (blocked) { f.done_[seg] = 1; f.holding = false; finalize(rd, f, ai, 'fail', 'hazard'); ev.push({ k: 'brushBlock', act: ai }); }
        else { f.cur = { act: ai, seg, enter: rel0 < CFG.enterPrompt ? 'prompt' : 'late', enterLt: lt, holdT: 0, clean: 0, exitOk: false, extra: 0, shot: false, sand: false, jolt: {} }; f.b = 0; f.holding = true; ev.push({ k: 'enter', act: ai, quality: f.cur.enter }); }
      }
    }
    // 버티기
    if (f.cur && f.holding && hold) {
      const c = f.cur; c.holdT++;
      const rj = rainy(rd) ? 0.15 * noise(rd.seed, Math.floor(t / 11), 77) : 0, per = 11 * (1 + rj);
      let env = CFG.wobAmp * Math.sin(2 * Math.PI * t / per) + CFG.noiseAmp * noise(rd.seed, t, 31);
      const wh = rd.hazards.find(h => h.type === 'wind' && h.seg === seg); if (wh) env += CFG.windDrift * wh.side;
      if (rainy(rd)) env *= CFG.rainMul;
      // 돌부리: 들썩임 2배(꽉 잡기를 10틱 이상 했으면 피함) · 웅덩이: 큰 튐 1번(바깥 줄이거나 반대로 버텼으면 약함)
      const rock = hazAt(rd, seg).find(h => h.type === 'rock'), pud = hazAt(rd, seg).find(h => h.type === 'puddle');
      if (rock) { const gripped = f.gripTicks.filter(g => g >= 36 && g <= 56).length >= 10; if (!gripped) env *= 1 + (CFG.rockMul - 1) * (lt >= 40 && lt <= 52 ? 1 : 0); if (lt === 46 && !gripped) { f.b += CFG.rockJolt * (noise(rd.seed, t, 9) >= 0 ? 1 : -1); ev.push({ k: 'jolt', haz: 'rock' }); } }
      if (pud && lt === 40) { const dodge = f.lane === 1 || (pud.side * (inp.bal || 0) < -0.4); f.b += CFG.puddleJolt * pud.side * (dodge ? 0.3 : 1); ev.push({ k: 'jolt', haz: 'puddle', dodged: dodge }); }
      const bal = clamp(+inp.bal || 0, -1, 1);
      f.b += dt * (CFG.balDrift * f.b + env + CFG.balGain * bal);
      const gr = f.gripTicks.length && f.gripTicks[f.gripTicks.length - 1] === lt;
      if (Math.abs(f.b) <= CFG.centerThird && !gr) c.clean++;
      // 덧(톡): ① 총 쏘기 · ⑥ 모래 뿌리기
      if (extraEdge) {
        if (A.extra === 'shoot' && !c.shot) { const w = wh ? CFG.shootWinWind : CFG.shootWin; if (Math.abs(lt - CFG.shootAt) <= w) { c.extra += CFG.shootBonus; c.shot = true; ev.push({ k: 'shoot', ok: true }); } else ev.push({ k: 'shoot', ok: false }); }
        else if (A.extra === 'sand' && !c.sand) { if (lt >= CFG.sandFrom && lt <= CFG.sandTo) { c.extra += CFG.sandBonus; c.sand = true; ev.push({ k: 'sand', ok: true }); } else ev.push({ k: 'sand', ok: false }); }
      }
      if (Math.abs(f.b) >= 1) { f.fallUntil = t + CFG.remountTicks; f.b = 0; finalize(rd, f, c.act, 'fall'); ev.push({ k: 'fall', act: ai }); f.done_[seg] = 1; }
    }
    if (f.cur && rel) { f.done_[seg] = 1; releasePress(rd, f, lt); }
    else if (f.cur && !hold) { f.done_[seg] = 1; releasePress(rd, f, lt); }   // (보호) 누름이 이미 풀려 있으면 떼기로 셈
  }
  // 구간 끝: 아직 누르고 있으면 말뚝을 넘긴 것 → 해냄 처리 + 다음 말뚝 밀림 / 들어가지 못했으면 못 함
  if (lt === CFG.segTicks - 1 && A) {
    if (f.cur) { const c = f.cur; if (c.holdT >= CFG.holdMin) { c.exitOk = false; f.done_[seg] = 1; finalize(rd, f, c.act, 'done'); f.carry = CFG.carryShift; ev.push({ k: 'overshoot' }); } else { f.done_[seg] = 1; finalize(rd, f, c.act, 'fail', 'self'); } }
    else if (!f.done_[seg]) { const cause = f.fallUntil > seg * CFG.segTicks ? 'fall' : (shift >= CFG.startleShift ? 'hazard' : 'self'); f.done_[seg] = 1; finalize(rd, f, ai, 'fail', cause); }
  }
  // 말뚝이 늦게 지나는 구간: 늦은 말뚝 뒤 24틱이 구간 끝을 넘으면 늦은 들어가기는 구간 끝에서 닫힌다(위 처리)
  f.t = t; f.ev = ev; for (const e of ev) rd.log.push(Object.assign({ t, idx: f.idx }, e));
}

/** 모든 선수 한 틱. inputs[i] = 선수 i 의 입력(없으면 아무것도 안 함). 돌려주는 값 = 이번 틱 사건 목록. */
function step(rd, inputs) {
  if (rd.over) return [];
  const evs = [];
  for (const f of rd.riders) { if (!f.done_) f.done_ = {}; stepRider(rd, f, (inputs || [])[f.idx]); for (const e of f.ev) evs.push(Object.assign({ idx: f.idx }, e)); }
  rd.t++;
  if (rd.t >= rd.total) {
    rd.over = true;
    for (const f of rd.riders) { if (f.cur) { const c = f.cur; if (c.holdT >= CFG.holdMin) finalize(rd, f, c.act, 'done'); else finalize(rd, f, c.act, 'fail', 'self'); }
      f.complete = f.rec.length === ACTIONS.length && f.rec.every(r => r.status === 'done'); if (f.complete) f.score += CFG.completeBonus; }
    evs.push({ k: 'over' });
  }
  return evs;
}

/* ---------- 결과·판정 ---------- */
function results(rd) {
  const a = rd.riders.map(f => ({ idx: f.idx, name: f.name, score: f.score, complete: f.complete, falls: f.falls, dodged: f.dodged }));
  const order = a.slice().sort((x, y) => y.score - x.score || x.idx - y.idx);
  a.forEach(x => { x.rank = 1 + order.filter(o => o.score > x.score).length; });
  return a;
}
/** 1대1 판정: 점수 높은 쪽 이김 · 같으면 비김(순위 변환 1-8). scores = 선수별 연기 점수. */
function judge(scores) {
  if (scores.length === 2) { const d = scores[0] - scores[1]; return { winner: d > 0 ? 0 : d < 0 ? 1 : null, draw: d === 0, outcome: d > 0 ? 1 : d < 0 ? 0 : 0.5 }; }
  const best = Math.max.apply(null, scores), w = scores.map((s, i) => s === best ? i : -1).filter(i => i >= 0);
  return { winner: w.length === 1 ? w[0] : null, draw: w.length > 1, outcome: null };
}
/** 순위 변환용: 두 선수 연기 점수 → Elo 결과(1·0.5·0) */
function eloOutcome(myScore, oppScore) { return myScore > oppScore ? 1 : myScore < oppScore ? 0 : 0.5; }
/** 다인 Elo(설계서 0-1, 확정): 등수를 두 사람씩 짝지은 1대1 결과로 보고 각 짝 변동을 (사람 수 − 1)로 나눠 더한다. ratings[i], scores[i] → 변동 배열. 2명이면 일반 Elo 와 같다. */
function multiElo(ratings, scores, K) {
  const n = ratings.length, out = ratings.map(() => 0); K = K || 32;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { if (i === j) continue; const e = 1 / (1 + Math.pow(10, (ratings[j] - ratings[i]) / 400)); out[i] += K * (eloOutcome(scores[i], scores[j]) - e) / (n - 1); }
  return out.map(v => Math.round(v * 100) / 100);
}
function reward(level, win, played) { const L = clamp(level | 0, 0, 2), ok = (played | 0) < CFG.aiDailyLimit; return { counted: ok, nyang: ok ? (win ? CFG.rewardWin[L] : CFG.rewardLose[L]) : 0 }; }

/* ---------- 컴퓨터 상대 (시드·선수번호·구간으로만 정해짐 — 서버·리플레이도 똑같이 나옴) ---------- */
const AI = [   // 하수·중수·고수: 들어가기 늦음(틱) · 균형 솜씨 · 뗄 때 오차(틱) · 방해 대처
  { delay: [6, 23], gain: 0.62, react: 0.3, noise: 0.9, exitErr: 14, dodge: 0.15, extra: 0.25 },
  { delay: [3, 17], gain: 0.8, react: 0.6, noise: 0.85, exitErr: 8, dodge: 0.65, extra: 0.6 },
  { delay: [2, 13], gain: 0.9, react: 0.9, noise: 0.8, exitErr: 6, dodge: 0.95, extra: 0.9 }
];
function aiInput(rd, idx, level) {
  const f = rd.riders[idx], P = AI[clamp(level | 0, 0, 2)], t = rd.t, seg = Math.floor(t / CFG.segTicks), lt = t % CFG.segTicks, ai = ACT_BY_SEG[seg];
  const inp = { hold: false, bal: 0, extra: false, lane: 0, grip: false, calm: false };
  const key = (rd.seed ^ Math.imul(idx + 1, 0x9e3779b1)) | 0;
  // 방해 대처(경고 2초 전부터): 수풀·웅덩이 구간의 동작 앞에서 바깥 줄로(동작 아닐 때만), 함성 구간은 안쪽 줄, 새 떼는 고삐 달래기. 대처 확률 = dodge
  const nextSeg = seg + 1;
  if (!f.holding && !f.cur && t >= f.fallUntil) {
    const A0 = ai != null ? ACTIONS[ai] : null;
    if (A0 && !f.done_[seg] && lt <= 2 && lt === Math.floor(mix(key, 5000 + seg) * 3)) {
      const hz = hazAt(rd, seg), ok = mix(key, 1000 + seg) < P.dodge;
      if (ok && f.lane === 0 && hz.some(h => (h.type === 'brush' && A0.hang) || h.type === 'puddle')) inp.lane = 1;
      else if (f.lane === 1 && !hz.some(h => h.type === 'brush' || h.type === 'puddle') && mix(key, 2000 + seg) < 0.6) inp.lane = -1;
    }
    if (lt === CFG.segTicks - CFG.warnTicks + 6) {
      const hz = hazAt(rd, nextSeg), ok = mix(key, 1500 + nextSeg) < P.dodge;
      if (ok) for (const h of hz) { if (h.type === 'crowd' && f.lane === 1) inp.lane = -1; else if (h.type === 'birds') inp.calm = true; }
    }
  }
  if (ai == null || t < f.fallUntil) return inp;
  const A = ACTIONS[ai], pole = f.pole[seg] || 0, dl = P.delay[0] + Math.floor(mix(key, 3000 + seg) * (P.delay[1] - P.delay[0] + 1));
  const enterAt = pole + dl, c = f.cur;
  const exitAt = clamp(CFG.exitAt + Math.round((mix(key, 4000 + seg) * 2 - 1) * P.exitErr), CFG.holdMin + enterAt + 2, CFG.segTicks - 1);
  if (!c) { if (!f.done_[seg] && lt >= enterAt && lt < CFG.segTicks - 1) inp.hold = true; return inp; }
  // 누르는 중
  inp.hold = lt < exitAt || c.holdT < CFG.holdMin;
  const tgt = 0, e = f.b - tgt, nz = noise(rd.seed, t, 200 + idx) * P.noise;
  inp.bal = clamp(-(e * 1.5 * P.gain) - (CFG.wobAmp * Math.cos(2 * Math.PI * t / 11) * 0.3 * P.react) + nz, -1, 1);
  if (hasHaz(rd, seg, 'rock') && mix(key, 6000 + seg) < P.dodge && lt >= 36 && lt <= 56) inp.grip = true;
  const wh = rd.hazards.find(h => h.type === 'wind' && h.seg === seg); if (wh) inp.bal = clamp(inp.bal - 0.2 * wh.side * P.react, -1, 1);
  if (A.extra === 'shoot' && lt === CFG.shootAt + (mix(key, 7000 + seg) < P.extra ? 0 : 9)) inp.extra = true;
  if (A.extra === 'sand' && lt === CFG.sandFrom + 6 + (mix(key, 7100 + seg) < P.extra ? 0 : 30)) inp.extra = true;
  return inp;
}

/** 확인값(서버·리플레이 대조) — 1초마다 서버가 비교 */
function checksum(rd) { let h = 2166136261 >>> 0; const add = v => { h ^= (Math.round(v * 1000) | 0) >>> 0; h = Math.imul(h, 16777619) >>> 0; };
  add(rd.t); rd.riders.forEach(f => { add(f.score); add(f.b); add(f.lane); add(f.streak); add(f.falls); add(f.rec.length); }); return h.toString(16); }

/** 입력 없이(또는 AI 둘이) 끝까지 돌려 본다 — 시험·밸런스용. levels[i] = AI 단계, null 이면 입력 없음 */
function simulate(o, levels) {
  const rd = newRound(Object.assign({ riders: levels.map((l, i) => ({ name: 'AI' + i })) }, o));
  while (!rd.over) step(rd, levels.map((l, i) => l == null ? {} : aiInput(rd, i, l)));
  return rd;
}
return { CFG, ACTIONS, ACT_BY_SEG, HAZARDS, REWARD, AI, rnd, mix, noise, pickHazards, newRound, step, validateInput, results, judge, eloOutcome, multiElo, reward, aiInput, checksum, simulate };
});
