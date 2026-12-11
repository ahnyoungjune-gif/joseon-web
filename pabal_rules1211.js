/* ==== pabal_rules1211.js — 파발대회 규칙·판정 (순수 함수, 화면·DOM·Math.random·Date 없음) — 12/11 설계3 ====
   설계서: D:\조선입지전_새프로젝트\설계3\미니게임3종_1211\설계서.md 2장.  서버(Durable Object)가 나중에 이 파일을 그대로 require 해서 판정한다.
   사용: module.exports(Node) / window.PabalRules1211(브라우저).
   흐름: makeCourse(seed,opt) → newRace(course, racers, seed) → 매 틱 step(race, inputsByRacer) (30틱 = 1초) → race.over 가 되면 results(race).
   입력(틱마다 선수 하나): { whip:bool(채찍 누르는 중), rein:bool(고삐 누르는 중), lane:-1|0|1(이번 틱에 차선 옮기기), beat:bool(이번 틱에 박자 누름) }
   규칙 숫자는 설계서에 없어 게임용으로 정한 것(출처 없는 값) — 설계서 「한 판 약 3분, 한 구간 약 35초」에 맞춰 AI 대 AI 시험으로 조정했다. */
(function (root) {
'use strict';
const CFG = {
  tickHz: 30, startLanes: [1, 0, 2, 1], segCount: 5,   // 출발 차선: 나 = 가운데, 둘째 = 뒤, 셋째 = 앞(화면에서 겹치지 않게)
   stations: 4, lanes: 3,
  segLenByBell: { 1: 1000, 2: 920, 3: 840 },     // 방울 3개 = 시간 짧고 길이 험함(설계서 2-2) — 구간 길이(미터 단위 게임 눈금)
  cruise: 27, whipBonus: 9, exhaustedSpeed: 17, accel: 14, decel: 22, reinDecel: 35, autoStopDecel: 18, cleanOver: 3,
  stZone: 60,                                      // 멈춤선 앞 60눈금 안이 「멈춤 구간」
  stDrainWhip: 0.036, stDrainRun: 0, stRegen: 0.030, stTired: 0.18,
  walkBack: 12,                                    // 지나쳤을 때 되돌아오는 걸음(눈금/초)
  laneChangeSlow: 0.6,                             // 차선 바꿀 때 잠깐 느려지는 초
  startCountdown: 3, falseStartPenalty: 1,         // 부정 출발 = 출발 뒤 1초 묶임
  mountBeat1: 0.45, mountBeat2: 1.0, beatWin: 0.18, beatNear: 0.35, mountTotals: [1.5, 2.75, 4.0],   // 갈아타기 박자 2번: 둘 다 맞음 1.5초 · 하나 틀림 2.75 · 둘 다 4초
  fallSec: 3, fetchSec: 2, fetchChance: 0.5,       // 낙마 3초 · 문서 떨어지면 주우러 2초 더
  timeLimit: 300,                                  // 시간 종료(초) — 못 들어온 선수는 간 거리 순
  weatherSpeed: { clear: 1, rain: 1, wind: 1 }, windHead: 0.90, windTail: 1.05,
  surfaceMul: [1.0, 0.96, 0.92], terrain: { road: 1.0, dirt: 0.97, stone: 0.93, stream: 0.82, pass: 0.88 },
  fallBase: 0.012, fallExhaust: 0.28, fallRainDirt: 0.05, fallBell: { 1: 1, 2: 1.2, 3: 1.6 },   // 초당 낙마 확률 기준값
  rewardWin: [30, 60, 100], rewardLose: [10, 20, 30], aiDailyLimit: 5
};
const TERRAIN = ['road', 'dirt', 'stone', 'stream', 'pass'];

/* ---------- 시드 난수(mulberry32). 계산 안에서는 이것만 쓴다 ---------- */
function rngNew(seed) { return { s: (seed >>> 0) || 1 }; }
function rnd(r) { r.s = (r.s + 0x6D2B79F5) | 0; let x = Math.imul(r.s ^ (r.s >>> 15), 1 | r.s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const r3 = v => Math.round(v * 1000) / 1000;

/* ---------- 코스 ---------- */
/** 같은 시드·같은 옵션이면 같은 코스. opt: { bell:1~3, weather:'clear'|'rain'|'wind'|null(시드가 정함), hint:[{slope,rough,surface}×5](race1208 코스 뽑기 결과, 있으면 지형에 반영), title, from, to } */
function makeCourse(seed, opt) {
  opt = opt || {}; const r = rngNew((seed >>> 0) ^ 0x9e3779b1);
  const bell = clamp(opt.bell | 0 || 1, 1, 3);
  const weather = opt.weather || (rnd(r) < 0.25 ? 'rain' : rnd(r) < 0.35 ? 'wind' : 'clear');
  const len = CFG.segLenByBell[bell], segs = [];
  for (let i = 0; i < CFG.segCount; i++) {
    const h = opt.hint && opt.hint[i], roll = rnd(r);
    let ter; if (h) ter = h.slope > 0.35 ? 'pass' : h.surface >= 2 ? (h.rough > 0.5 ? 'stone' : 'dirt') : roll < 0.15 ? 'stream' : h.surface === 1 ? 'dirt' : 'road';
    else ter = roll < 0.30 ? 'road' : roll < 0.52 ? 'dirt' : roll < 0.70 ? 'stone' : roll < 0.84 ? 'stream' : 'pass';
    if (bell === 3 && ter === 'road' && rnd(r) < 0.5) ter = 'stone';          // 방울 3 = 길이 험함
    const wind = weather === 'wind' ? (rnd(r) < 0.5 ? -1 : 1) : 0;             // -1 맞바람 · +1 뒷바람
    segs.push({ ter, wind, len });
  }
  return { seed: seed >>> 0, bell, weather, segs, len, total: len * CFG.segCount, title: opt.title || '', from: opt.from || '', to: opt.to || '' };
}
function stationPos(course, i) { return course.len * (i + 1); }   // i = 0..3 = 참, 4 = 도착 관아
function segOf(course, pos) { return clamp(Math.floor(pos / course.len), 0, CFG.segCount - 1); }

/* ---------- 경기 시작 ---------- */
/** racers: [{ id, name, speedMul(말·사람 몸 — 기본 1), side:'a'|'b'|... }] */
function newRace(course, racers, seed) {
  const rs = racers.map((x, i) => ({ idx: i, id: x.id != null ? x.id : i, name: x.name || '', spd: x.speedMul || 1, pos: 0, vel: 0, lane: CFG.startLanes[i % 4], st: 1, phase: 'wait', seg: 0, laneSlow: 0,
    mount: null, down: 0, fetch: 0, back: false, clean: 0, stops: [], falls: 0, drops: 0, fs: false, fsT: 0, finishT: null, whipT: 0, rng: rngNew((seed >>> 0) ^ (0x51ed270b * (i + 1)) ^ 0xa5a5a5), lastInput: null, dnf: false, overshoot: 0 }));
  return { course, racers: rs, tick: 0, seed: seed >>> 0, over: false, order: [], events: [], t: 0, goTick: CFG.startCountdown * CFG.tickHz };
}

/* ---------- 입력 검사(서버가 클라 입력을 받을 때 먼저 부른다) ---------- */
/** 무효·반칙 입력이면 { ok:false, reason, foul:bool } — foul 은 벌이 있는 것(부정 출발) */
function validateInput(race, idx, inp) {
  const f = race.racers[idx]; if (!f) return { ok: false, reason: 'no_racer', foul: false };
  if (inp == null || typeof inp !== 'object') return { ok: false, reason: 'bad_input', foul: false };
  if (inp.lane != null && inp.lane !== -1 && inp.lane !== 0 && inp.lane !== 1) return { ok: false, reason: 'bad_lane', foul: false };
  if (race.over || f.phase === 'done') return { ok: false, reason: 'after_finish', foul: false };
  if (f.phase === 'wait' && (inp.whip || inp.rein || inp.lane)) return { ok: false, reason: 'false_start', foul: true };   // 부정 출발
  if (inp.beat && f.phase !== 'mount') return { ok: false, reason: 'beat_outside_mount', foul: false };
  if (inp.lane && f.phase !== 'run') return { ok: false, reason: 'lane_not_running', foul: false };
  if (inp.lane === 1 && f.lane >= CFG.lanes - 1) return { ok: false, reason: 'lane_edge', foul: false };
  if (inp.lane === -1 && f.lane <= 0) return { ok: false, reason: 'lane_edge', foul: false };
  if ((inp.whip) && f.phase !== 'run') return { ok: false, reason: 'whip_not_running', foul: false };
  return { ok: true, reason: '', foul: false };
}

/* ---------- 한 틱 ---------- */
function ev(race, f, kind, extra) { race.events.push(Object.assign({ tick: race.tick, idx: f.idx, kind }, extra || {})); }
function fallChance(race, f, seg) {
  const c = race.course, sg = c.segs[seg]; let p = CFG.fallBase;
  if (f.st <= 0) p += CFG.fallExhaust;
  if (c.weather === 'rain' && (sg.ter === 'dirt' || sg.ter === 'stone') && f.vel > 22) p += CFG.fallRainDirt;   // 비 오는 주 = 흙·돌길 미끄러움
  return p * CFG.fallBell[c.bell];
}
function speedTarget(race, f, inp, seg) {
  const c = race.course, sg = c.segs[seg]; let v = CFG.cruise;
  const exhausted = f.st <= 0, tired = f.st < CFG.stTired;
  if (inp.whip && !exhausted) v += CFG.whipBonus;
  if (tired) v = Math.min(v, CFG.exhaustedSpeed + (exhausted ? 0 : 4));
  v *= CFG.terrain[sg.ter] * f.spd;
  if (c.weather === 'wind') v *= sg.wind < 0 ? CFG.windHead : sg.wind > 0 ? CFG.windTail : 1;   // 맞바람 -10% · 뒷바람 +5%
  if (c.weather === 'rain' && sg.ter === 'stream') v *= 0.9;                                    // 비 = 개울 깊어짐(느림)
  if (f.laneSlow > 0) v *= 0.92;
  return v;
}
function startMount(race, f, clean, overshoot) {
  f.phase = 'mount'; f.vel = 0; f.mount = { t: 0, hits: [null, null], missed: 0, done: false, clean, total: 0 }; f.stops.push({ seg: f.seg, clean: clean, overshoot: Math.round(overshoot * 100) / 100 });
  ev(race, f, 'arrive', { seg: f.seg, clean });
}
function stepRacer(race, f, inp) {
  const dt = 1 / CFG.tickHz, c = race.course; inp = inp || {};
  if (f.phase === 'done') return;
  if (race.tick < race.goTick) {                       // 출발 신호 전: 누르면 부정 출발
    if (inp.whip || inp.rein || inp.lane) { if (!f.fs) { f.fs = true; ev(race, f, 'false_start'); } }
    return;
  }
  if (f.phase === 'wait') { f.phase = 'run'; f.fsT = f.fs ? CFG.falseStartPenalty : 0; ev(race, f, 'go'); }
  if (f.fsT > 0) { f.fsT -= dt; return; }              // 부정 출발 벌: 1초 묶임
  const seg = f.seg;
  if (f.phase === 'down') {                            // 낙마
    f.down -= dt; f.vel = 0; if (f.down <= 0) { if (f.fetch > 0) { f.phase = 'fetch'; } else { f.phase = 'run'; f.st = Math.max(f.st, 0.35); ev(race, f, 'remount'); } } return;
  }
  if (f.phase === 'fetch') { f.fetch -= dt; if (f.fetch <= 0) { f.phase = 'run'; f.st = Math.max(f.st, 0.35); ev(race, f, 'remount'); } return; }
  if (f.phase === 'mount') {                           // 말 갈아타기 박자 2번
    const m = f.mount; m.t += dt;
    if (inp.beat) {
      const bs = [CFG.mountBeat1, CFG.mountBeat2];
      let k = -1, best = 9; for (let i = 0; i < 2; i++) if (m.hits[i] == null) { const d = Math.abs(m.t - bs[i]); if (d < best && d <= CFG.beatNear) { best = d; k = i; } }
      if (k >= 0) { m.hits[k] = best <= CFG.beatWin ? 'good' : 'bad'; ev(race, f, 'beat', { n: k, good: m.hits[k] === 'good' }); }
    }
    const bs = [CFG.mountBeat1, CFG.mountBeat2];
    for (let i = 0; i < 2; i++) if (m.hits[i] == null && m.t > bs[i] + CFG.beatWin) m.hits[i] = 'miss';   // 때를 놓침
    if (m.hits[0] != null && m.hits[1] != null) {
      const miss = (m.hits[0] === 'good' ? 0 : 1) + (m.hits[1] === 'good' ? 0 : 1); m.missed = miss; m.total = CFG.mountTotals[miss];
      if (m.t >= m.total) { f.phase = 'run'; f.seg = f.seg + 1; f.st = 1; f.vel = 0; f.mount = null; f.laneSlow = 0; ev(race, f, 'ride', { seg: f.seg, miss }); }
    }
    return;
  }
  // ---- 달리는 중 ----
  if (f.slide) {                                       // 멈춤선 지나쳐 미끄러지는 중
    f.vel = Math.max(0, f.vel - CFG.autoStopDecel * dt); f.pos += f.vel * dt; if (f.vel <= 0) { f.slide = false; f.back = true; f.overshootShown = f.pos - stationPos(c, seg); } return;
  }
  if (f.back) {                                        // 멈춤선 지나침: 되돌아오기
    const S = stationPos(c, seg); f.pos -= CFG.walkBack * dt; f.vel = 0; f.overshoot += CFG.walkBack * dt;
    if (f.pos <= S) { f.pos = S; f.back = false; startMount(race, f, false, f.overshootShown || 0); }
    return;
  }
  if (inp.lane && f.laneSlow <= 0) { f.lane = clamp(f.lane + inp.lane, 0, CFG.lanes - 1); f.laneSlow = CFG.laneChangeSlow; }
  if (f.laneSlow > 0) f.laneSlow -= dt;
  const S = stationPos(c, seg), isFinal = seg === CFG.segCount - 1;
  // 기운
  if (inp.whip && f.st > 0) f.st -= CFG.stDrainWhip * dt; else if (!inp.whip) f.st += CFG.stRegen * dt;
  f.st = clamp(f.st - CFG.stDrainRun * dt, 0, 1);
  if (inp.whip && f.st > 0) f.whipT += dt;
  // 속도
  let tgt = speedTarget(race, f, inp, seg);
  const inZone = !isFinal && f.pos >= S - CFG.stZone * 3;   // 멈춤선 앞에서만 고삐가 듣는다(그 앞에서 당기면 그냥 느려짐)
  let a = f.vel < tgt ? CFG.accel : CFG.decel;
  if (inp.rein) { tgt = 0; a = CFG.reinDecel; }
  f.vel = f.vel < tgt ? Math.min(tgt, f.vel + a * dt) : Math.max(tgt, f.vel - a * dt);
  let np = f.pos + f.vel * dt;
  // 낙마
  const fc = fallChance(race, f, seg) * dt;
  if (f.vel > 5 && rnd(f.rng) < fc) { f.phase = 'down'; f.down = CFG.fallSec; f.falls++; f.vel = 0; f.fetch = (rnd(f.rng) < CFG.fetchChance) ? CFG.fetchSec : 0; if (f.fetch > 0) f.drops++; ev(race, f, 'fall', { drop: f.fetch > 0 }); return; }
  if (isFinal) { f.pos = np; if (f.pos >= S) { f.pos = S; f.phase = 'done'; f.finishT = r3(race.tick / CFG.tickHz); ev(race, f, 'finish'); } return; }
  if (np >= S) {                                       // 참 도착: 멈춤선 넘는 순간 속도가 빠르면 못 서고 미끄러져 지나침 → 되돌아옴
    const v = f.vel, over = v * v / (2 * CFG.autoStopDecel);
    if (over > CFG.cleanOver) { f.pos = np; f.slide = true; f.slideStart = S; ev(race, f, 'overshoot', { over: over, vel: v }); return; }
    f.pos = S; f.vel = 0; startMount(race, f, true, 0); return;
  }
  f.pos = np;
}
/** 한 틱을 진행한다. inputs = 선수별 입력 배열(없으면 빈 입력). 반환: race(같은 객체) */
function step(race, inputs) {
  if (race.over) return race;
  for (let i = 0; i < race.racers.length; i++) stepRacer(race, race.racers[i], inputs && inputs[i]);
  race.tick++; race.t = race.tick / CFG.tickHz;
  for (const f of race.racers) if (f.phase === 'done' && f.finishT != null && race.order.indexOf(f.idx) < 0) race.order.push(f.idx);
  const allDone = race.racers.every(f => f.phase === 'done');
  if (allDone) race.over = true;
  else if (race.t >= CFG.timeLimit + CFG.startCountdown) { race.over = true; race.timeUp = true; for (const f of race.racers) if (f.phase !== 'done') f.dnf = true; }   // 시간 종료
  return race;
}

/* ---------- 결과 ---------- */
/** 순위: 먼저 들어온 순(finishT), 못 들어온 선수는 간 거리 순. 반환 [{idx,name,rank,time,dnf,progress,falls,drops}] */
function results(race) {
  const L = race.racers.map(f => ({ idx: f.idx, id: f.id, name: f.name, time: f.finishT, dnf: f.finishT == null, progress: Math.round(f.pos), falls: f.falls, drops: f.drops, fs: f.fs, cleanStops: f.stops.filter(s => s.clean).length, stops: f.stops.length }));
  L.sort((a, b) => (a.dnf !== b.dnf) ? (a.dnf ? 1 : -1) : a.dnf ? (b.progress - a.progress || a.idx - b.idx) : (a.time - b.time || a.idx - b.idx));
  L.forEach((x, i) => { x.rank = i + 1; });
  return L;
}
/** 0~1 점수(장면에 돌려주는 값): 1등 = 1, 꼴찌 = 0 */
function score(res, idx) { const n = res.length; const me = res.find(x => x.idx === idx); if (!me || n < 2) return 0; return r3(1 - (me.rank - 1) / (n - 1)); }
function reward(level, win, playedToday) { const l = clamp(level | 0, 0, 2); if ((playedToday | 0) >= CFG.aiDailyLimit) return { nyang: 0, counted: false }; return { nyang: win ? CFG.rewardWin[l] : CFG.rewardLose[l], counted: true }; }
/** 다인 Elo 용(설계서 0-1): 등수 → 두 사람씩 짝 결과 [{a,b,sa}] (sa = a 가 이기면 1, 지면 0, 같으면 0.5). 변동은 (사람 수−1)로 나눠 더함 — 서버가 계산 */
function pairResults(res) { const out = []; for (let i = 0; i < res.length; i++) for (let j = i + 1; j < res.length; j++) out.push({ a: res[i].id, b: res[j].id, sa: res[i].rank < res[j].rank ? 1 : res[i].rank > res[j].rank ? 0 : 0.5 }); return out; }

/* ---------- AI (하수·중수·고수): 입력을 틱마다 만든다. 자기 rng(race.racers[i].ai)만 씀 ---------- */
const AI = [
  { whipOn: 0.55, whipStopSt: 0.35, brakeAt: 70, beatAcc: 0.55, react: 0.30 },   // 하수
  { whipOn: 0.75, whipStopSt: 0.20, brakeAt: 80, beatAcc: 0.80, react: 0.18 },   // 중수
  { whipOn: 0.92, whipStopSt: 0.10, brakeAt: 90, beatAcc: 0.96, react: 0.08 }     // 고수
];
function aiInput(race, idx, level) {
  const f = race.racers[idx], p = AI[clamp(level | 0, 0, 2)], c = race.course; if (!f.ai) f.ai = { rng: rngNew((race.seed ^ (0x7f4a7c15 * (idx + 3))) >>> 0), whip: false, tPlan: 0, beatPlan: null, brakeLate: -1 };
  const a = f.ai, inp = { whip: false, rein: false, lane: 0, beat: false };
  if (race.tick < race.goTick || f.phase === 'done') return inp;
  if (f.phase === 'mount') {
    const m = f.mount;
    if (!a.beatPlan || a.beatPlan.stopSeg !== f.seg) { a.beatPlan = { stopSeg: f.seg, off: [(rnd(a.rng) < p.beatAcc ? 0 : 0.22 + rnd(a.rng) * 0.1) * (rnd(a.rng) < 0.5 ? -1 : 1), (rnd(a.rng) < p.beatAcc ? 0 : 0.22 + rnd(a.rng) * 0.1) * (rnd(a.rng) < 0.5 ? -1 : 1)], fired: [false, false] }; }
    const bs = [CFG.mountBeat1, CFG.mountBeat2];
    for (let i = 0; i < 2; i++) if (!a.beatPlan.fired[i] && m.t >= bs[i] + a.beatPlan.off[i] + (rnd(a.rng) * 0.02)) { a.beatPlan.fired[i] = true; inp.beat = true; }
    return inp;
  }
  if (f.phase !== 'run') return inp;
  // 차선: 같은 차선에서 나란히(±45눈금) 달리면 비어 있는 이웃 차선으로 옮김 — 화면에서 겹치지 않게(모양뿐, 속도 영향 거의 없음)
  if (f.laneSlow <= 0) { const near = l => race.racers.some(o => o !== f && o.lane === l && o.phase !== 'done' && Math.abs(o.pos - f.pos) < 45);
    if (near(f.lane)) { const cand = [-1, 1].filter(d => { const l = f.lane + d; return l >= 0 && l < CFG.lanes && !near(l); }); if (cand.length) inp.lane = cand.length > 1 ? (rnd(a.rng) < 0.5 ? -1 : 1) : cand[0]; } }
  // 채찍: 기운이 남았고 목표 비율만큼 몰아침(구간 끝 가까우면 더 몰아침 — 새 말이 기다림)
  const seg = f.seg, S = stationPos(c, seg), toSt = S - f.pos, final = seg === CFG.segCount - 1;
  if (race.tick >= a.tPlan) { a.tPlan = race.tick + Math.round(CFG.tickHz * (0.6 + rnd(a.rng) * 0.8)); a.whip = rnd(a.rng) < p.whipOn && f.st > p.whipStopSt + (toSt < 250 ? -0.15 : 0); }
  if (f.st <= p.whipStopSt - 0.10) a.whip = false;
  inp.whip = a.whip;
  // 고삐: 멈춤선 앞 brakeDist 눈금부터 목표 속도(멈춤선에 가까울수록 느리게)보다 빠르면 당김. 하수는 늦게·덜 당겨 지나침
  if (!final) { if (a.brakeSeg !== seg) { a.brakeSeg = seg; a.brakeDist = p.brakeAt * (0.75 + rnd(a.rng) * 0.5) * (level === 0 ? 0.6 : 1); }
    if (toSt < a.brakeDist) { inp.whip = false; const vT = clamp(6 + toSt * (0.40 - 0.04 * (2 - (level | 0))), 6, 40); if (f.vel > vT) inp.rein = true; } }
  return inp;
}

/* ---------- 상태 확인값(서버·리플레이 대조용) ---------- */
function digest(race) { let h = 2166136261 >>> 0; const mix = v => { h ^= (Math.round(v * 100) | 0) >>> 0; h = Math.imul(h, 16777619) >>> 0; };
  mix(race.tick); race.racers.forEach(f => { mix(f.pos); mix(f.vel); mix(f.st); mix(f.lane); mix(f.seg); mix(f.falls); mix(f.finishT == null ? -1 : f.finishT); }); return h >>> 0; }

/** AI 대 AI(또는 입력 없는 선수) 한 판을 끝까지 돌려 본다 — 시험·밸런스용. levels[i] = AI 단계(null 이면 입력 없음) */
function simulate(course, levels, seed, maxTicks) {
  const race = newRace(course, levels.map((l, i) => ({ id: i, name: 'AI' + i })), seed); const lim = maxTicks || ((CFG.timeLimit + CFG.startCountdown + 2) * CFG.tickHz);
  while (!race.over && race.tick < lim) step(race, levels.map((l, i) => l == null ? {} : aiInput(race, i, l)));
  return race;
}

const API = { CFG, TERRAIN, rngNew, rnd, makeCourse, stationPos, segOf, newRace, validateInput, step, results, score, reward, pairResults, aiInput, digest, simulate, version: '1211a' };
if (typeof module !== 'undefined' && module.exports) module.exports = API;
root.PabalRules1211 = API;
})(typeof window !== 'undefined' ? window : globalThis);
