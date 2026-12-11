// 설계7 12/08: 미니게임 난이도 모의 시험 — 서툰·보통·잘함 3단계 모의 입력으로 종목별 점수 분포(평균·10%·90%)를 잰다.
// 게임 상수는 실제 파일에서 읽는다(mgscene1208 TUNE·ARCH·MUSKET·BEAST, minigame1207 MARTIAL, life1207·wildhunt1207 GAME_CFG). 실행: node tune_sim.js [--md]
const fs = require('fs'), path = require('path'), vm = require('vm');
const web = path.join(__dirname, '..');
function loadMod(file, pick) { const c = { window: { addEventListener() {} }, console, setTimeout, Promise, document: undefined }; c.window.Minigame1207 = { addDict() {}, L: k => k }; vm.createContext(c); vm.runInContext(fs.readFileSync(path.join(web, file), 'utf8'), c); return pick(c.window); }
const SC = loadMod('mgscene1208.js', w => w.MGScene1208);
const MGsrc = fs.readFileSync(path.join(web, 'minigame1207.js'), 'utf8');
const HUNT_SWAY = +fs.readFileSync(path.join(web, 'mgscene1208.js'), 'utf8').match(/R: \(\) => b\.R, sway: (\d+),/)[1];
const MARTIAL = loadMod('minigame1207.js', w => w.Minigame1207.MARTIAL);
const num = (src, re) => { const m = src.match(re); if (!m) throw new Error('not found ' + re); return m; };
const objOf = (src, name) => { const i = src.indexOf('const ' + name + ' = {'); if (i < 0) throw new Error(name); const j = src.indexOf('};', i); return vm.runInNewContext('(' + src.slice(src.indexOf('{', i), j + 1) + ')'); };
const MUSKET_SHOTS = vm.runInNewContext('(' + num(MGsrc, /const MUSKET_SHOTS = (\[[\s\S]*?\]);/)[1] + ')');
const LIFE = objOf(fs.readFileSync(path.join(web, 'life1207.js'), 'utf8'), 'GAME_CFG');
const WH = objOf(fs.readFileSync(path.join(web, 'wildhunt1207.js'), 'utf8'), 'GAME_CFG');
const HG = { rounds: +num(MGsrc, /HG_ROUNDS = (\d+)/)[1], speed: +num(MGsrc, /HG_SPEED = ([\d.]+)/)[1], zone: +num(MGsrc, /HG_ZONE = ([\d.]+)/)[1] };
const STR_ZONE_BONUS = 0.8, STR_WINDOW_BONUS = 0.6, STR_MASH_EASE = 0.3;
const K = 0.3;   // 게임 중반 보통 캐릭터의 무력·전술(0~1)

// ---------- 모의 사람 3단계 ----------
const SKILL = {
  서툰: { t: 0.11, lapse: 0.12, rt: [420, 90], early: 0.10, tap: 4.5, aim: 30, wind: 0.5, rel: [0.25, 0.25], seqErr: 0.25, boilDelay: 0.35, boilNoise: 0.08 },
  보통: { t: 0.06, lapse: 0.05, rt: [310, 60], early: 0.04, tap: 6.5, aim: 16, wind: 0.25, rel: [0.15, 0.12], seqErr: 0.10, boilDelay: 0.22, boilNoise: 0.05 },
  잘함: { t: 0.03, lapse: 0.01, rt: [240, 35], early: 0.01, tap: 8.5, aim: 7, wind: 0.1, rel: [0.1, 0.06], seqErr: 0.03, boilDelay: 0.12, boilNoise: 0.02 }
};
let seed = 12345; const rand = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const gauss = () => { let u = 0, v = 0; while (u === 0) u = rand(); v = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
const N = (m, s) => m + s * gauss();
const clamp01 = v => Math.max(0, Math.min(1, v));
const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
function barScore(pos, c, w) { const d = Math.abs(pos - c), h = w / 2; return d <= h ? 1 - 0.5 * (d / h) : clamp01(0.5 - (d - h) / w); }
function ring(d) { if (d <= 0.25) return 1; if (d <= 0.55) return 0.85; if (d <= 0.8) return 0.7; if (d <= 1) return 0.55; if (d <= 1.6) return 0.3 * (1.6 - d) / 0.6; return 0; }
function huntRing(d) { return d <= 0.3 ? 1 : d <= 0.6 ? 0.8 : d <= 1 ? 0.55 : d <= 1.5 ? 0.25 * (1.5 - d) / 0.5 : 0; }

// ---------- 틀별 모의 ----------
function bar(S, o) {   // o: rounds speed zoneW zoneAmp zoneSpeed
  const sc = [];
  for (let r = 0; r < o.rounds; r++) {
    if (rand() < S.lapse) { sc.push(barScore(rand(), 0.5, o.zoneW)); continue; }
    const track = (o.zoneAmp || 0) * 2 * Math.PI * (o.zoneSpeed || 0) * S.t;
    sc.push(barScore(0.5 + N(0, S.t) * (o.speed || 1) + N(0, track), 0.5, o.zoneW));
  }
  return avg(sc);
}
function mash(S, o) { return clamp01(Math.max(0, N(S.tap, S.tap * 0.1)) * o.seconds / o.target); }
function react(S, o) {
  const sc = [], win = o.windowMs;
  for (let r = 0; r < o.rounds; r++) {
    if (rand() < S.early) { sc.push(0); continue; }
    const rt = Math.max(120, N(S.rt[0], S.rt[1])); sc.push(rt <= 220 ? 1 : clamp01(1 - (rt - 220) / (win - 220)));
  }
  return avg(sc);
}
function swayAt(a) { const t = rand() * 20; return [a * (Math.sin(2 * Math.PI * 0.53 * t) + 0.45 * Math.sin(2 * Math.PI * 1.37 * t + 1)), a * (Math.sin(2 * Math.PI * 0.41 * t + 2) + 0.4 * Math.sin(2 * Math.PI * 1.11 * t))]; }
function archery(S, key, ease, rounds) {
  const A = SC.ARCH[key], sc = [];
  for (let r = 0; r < rounds; r++) {
    if (rand() < S.lapse) { sc.push(0); continue; }
    const wind = Math.round(rand() * 6 - 3), del = N(S.rel[0], S.rel[1]);
    const pow = Math.min(1, (A.drawT + Math.min(0, del)) / A.drawT), fat = Math.max(0, del - 0.35) * 1.1;
    const [sx, sy] = swayAt(A.sway / ease * (1 + fat));
    const x = N(0, S.aim) + sx + wind * A.windK * N(0, S.wind), y = N(0, S.aim) + sy + (1 - pow) * A.dropK + (pow < 0.2 ? 260 : 0);
    sc.push(ring(Math.hypot(x, y) / A.R));
  }
  return avg(sc);
}
function musketShot(S, i, ease) {
  const M = SC.MUSKET[i]; if (rand() < S.lapse) return 0;
  const [sx, sy] = swayAt(M.sway / ease); return ring(Math.hypot(N(0, S.aim) + sx, N(0, S.aim) + sy) / M.R);
}
function seq(S, n) { let miss = 0; for (let i = 0; i < n; i++) while (rand() < S.seqErr) miss++; return clamp01((n - miss) / n); }
function jochong(S) { const ease = 1 + STR_ZONE_BONUS * K; const load = seq(S, 4); const sh = [0, 1, 2].map(i => musketShot(S, i, ease)); return clamp01(load * 0.3 + avg(sh) * 0.7); }
function gisa(S, rounds, ease) {
  const G = SC.TUNE.gisa, ZH = G.zh * ease, sc = [];
  for (let r = 0; r < rounds; r++) { if (rand() < S.lapse) { sc.push(0); continue; } const d = Math.abs(520 * N(0, S.t)); sc.push(d <= ZH ? 1 - 0.5 * d / ZH : clamp01(0.5 - (d - ZH) / (2 * ZH))); }
  return avg(sc);
}
function polo(S, ease) {
  const P = SC.TUNE.polo, ZH = P.zh * ease, T = 5 + P.extraSec; let t = P.back / P.back, prog = 0;   // 첫 공은 1초 뒤 도착
  while (t < T && prog < P.need) {
    if (rand() < S.lapse) { t += 2 * P.behind / P.back + P.lostSec + (P.back + 20) / P.back; continue; }
    const e = N(0, S.t), d = Math.abs(P.back * e);
    if (d <= ZH) { const q = 1 - 0.5 * d / ZH; prog += q; t += Math.max(0.3, (P.back + 60 * q) / P.back); }
    else t += (P.behind / P.back) + P.lostSec + (P.back + 20) / P.back;
  }
  return clamp01(prog / P.need);
}
function cues(S, n, beat, lead, win, q, heatFn) {
  const out = []; let dents = 0;
  for (let i = 0; i < n; i++) {
    if (rand() < S.lapse) { out.push(0); dents += 1.5; continue; }
    const a = Math.abs(N(0, S.t)); if (a > win[2]) { out.push(0); dents += 1.5; continue; }
    out.push((a <= win[0] ? q[0] : a <= win[1] ? q[1] : q[2]) * heatFn(lead + i * beat));
  }
  return { mean: avg(out), dents };
}
function forge(S) {
  const F = SC.TUNE.forge, COOL = F.lead + F.n * F.beat + F.coolPad;
  const r = cues(S, F.n, F.beat, F.lead, F.win, F.q, tt => F.heatBase + (1 - F.heatBase) * clamp01(1 - tt / COOL));
  return clamp01(r.mean - r.dents * F.dent);
}
function pharm(S) {
  const P = SC.TUNE.pharm, r = cues(S, P.n, P.beat, P.lead, P.win, P.q, () => 1);
  let heat = 0.3, inz = 0, hold = false, dt = 0.02; const hist = [];
  const target = (P.zone[0] + P.zone[1]) / 2;
  for (let t = 0; t < P.boil; t += dt) {
    hist.push(heat); const seen = hist[Math.max(0, hist.length - 1 - Math.round(S.boilDelay / dt))];
    hold = seen + N(0, S.boilNoise) < target - 0.03;
    heat = clamp01(heat + (hold ? P.up : -P.down) * dt); if (heat >= P.zone[0] && heat <= P.zone[1]) inz += dt;
  }
  return clamp01(0.5 * r.mean + 0.5 * inz / P.boil);
}
function hunt(S, beast, rounds, ease) {
  const b = SC.BEAST[beast], v = { pheasant: 210, crane: 150, hare: 260, fox: 230, deer: 0 }[beast], sc = [];
  for (let r = 0; r < rounds; r++) {
    if (rand() < S.lapse) { sc.push(0); continue; }
    const [sx, sy] = swayAt(HUNT_SWAY / ease), lead = v * N(0, S.t * 2), vy = beast === 'pheasant' ? 50 * 2.3 * N(0, S.t * 2) : beast === 'hare' ? 60 * N(0, S.t * 3) : 0;
    sc.push(huntRing(Math.hypot(N(0, S.aim) + sx + lead, N(0, S.aim) + sy + vy) / b.R));
  }
  return avg(sc);
}

// ---------- 종목 표 ----------
const mk = (k) => 1 + STR_ZONE_BONUS * k;
const GAMES = [
  ['목전 (활터)', S => archery(S, 'mok', mk(K), 2), '무과·연습'],
  ['철전 (활터)', S => archery(S, 'cheol', mk(K), 2), '무과·연습'],
  ['기사 (말 위 활)', S => gisa(S, MARTIAL.gisa.rounds, mk(K)), '무과·연습'],
  ['기창 (허수아비)', S => react(S, { rounds: MARTIAL.gichang.rounds, windowMs: MARTIAL.gichang.windowMs * (1 + STR_WINDOW_BONUS * K) }), '무과·연습'],
  ['격구 (공·장시)', S => polo(S, 1 / (1 - STR_MASH_EASE * K)), '무과·연습'],
  ['조총 (장전+3발)', S => jochong(S), '무과(1894 뒤)·연습'],
  ['씨름 힘겨루기', S => mash(S, { seconds: 5, target: 44 + 4 * 1 }), '대회(2판 기준)'],
  ['씨름 기술', S => bar(S, { rounds: 2, speed: 0.95, zoneW: 0.16 * (1 + 0.004 * 40) }), '대회'],
  ['장터 흥정 (저울)', S => bar(S, { rounds: HG.rounds, speed: HG.speed, zoneW: HG.zone }), '흥정'],
  ['대장간 (망치 박자)', S => forge(S), '생산'],
  ['짐 나르기', S => mash(S, LIFE.mash), '생산'],
  ['톱질 (제재소)', S => mash(S, LIFE.mash), '생산'],
  ['도끼질 (벌목)', S => bar(S, LIFE.bar), '생산'],
  ['베 짜기', S => bar(S, LIFE.bar), '생산'],
  ['물레 (공방·집)', S => bar(S, LIFE.bar), '생산'],
  ['약방 (작두+불)', S => pharm(S), '생산'],
  ['주막 국밥 나르기', S => react(S, LIFE.react), '생산'],
  ['사냥 꿩', S => hunt(S, 'pheasant', WH.bar.rounds, 1 + 0.6 * K), '사냥'],
  ['사냥 노루', S => hunt(S, 'deer', WH.track.rounds, 1 + 0.6 * K), '사냥'],
  ['사냥 멧돼지', S => react(S, { rounds: WH.react.rounds, windowMs: WH.react.windowMs * (1 + 0.5 * K) }), '사냥'],
  ['공무 모내기', S => bar(S, { rounds: 3, speed: 0.8, zoneW: 0.15 }), '공무'],
  ['공무 조련', S => mash(S, { seconds: 5, target: 50 }), '공무'],
  ['공무 몰이', S => react(S, { rounds: 3, windowMs: 480 }), '공무'],
  ['공무 둑 쌓기', S => bar(S, { rounds: 3, speed: 0.9, zoneW: 0.16 }), '공무']
];
const TRIALS = 4000;
const rows = [];
for (const [name, fn, where] of GAMES) {
  const r = { name, where };
  for (const lv of Object.keys(SKILL)) { const xs = []; for (let i = 0; i < TRIALS; i++) xs.push(fn(SKILL[lv])); xs.sort((a, b) => a - b); r[lv] = { m: avg(xs), p10: xs[Math.floor(TRIALS * 0.1)], p90: xs[Math.floor(TRIALS * 0.9)] }; }
  r.ok = r["보통"].m >= 0.5 && r["보통"].m <= 0.75 && r['잘함'].m >= 0.85;
  rows.push(r);
}
const f = v => v.toFixed(2);
if (process.argv.includes('--md')) {
  console.log('| 종목 | 쓰는 곳 | 서툰 평균 | 보통 평균 (10~90%) | 잘함 평균 | 맞음 |\n|---|---|---|---|---|---|');
  for (const r of rows) console.log(`| ${r.name} | ${r.where} | ${f(r['서툰'].m)} | ${f(r['보통'].m)} (${f(r['보통'].p10)}~${f(r['보통'].p90)}) | ${f(r['잘함'].m)} | ${r.ok ? '○' : '✕'} |`);
} else for (const r of rows) console.log(r.name.padEnd(14), '서툰', f(r['서툰'].m), '보통', f(r['보통'].m), '잘함', f(r['잘함'].m), r.ok ? 'OK' : '--');
module.exports = { rows };
