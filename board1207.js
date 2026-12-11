/* ==== board1207.js (12/07 사용자): 놀이판 보드게임 — 오목(15×15 다섯 줄) · 오델로(8×8) · 장기(정식 행마) · 체스(정식 행마) · 바둑(9×9 따내기·패·계가)
   두 방식: 스승과 「지도대국」(수업료 · 매 수 추천 수 · 져도 손해 없음 · 전술 조금↑) / 손님과 「준비금 대국」(상대 등급표 · 이기면 준비금·전술↑, 지면 준비금 잃음)
   AI: 등급별 탐색 깊이 · 무작위성, 한 수 생각 시간 상한 AI_MS(0.45초, 그 뒤엔 그때까지의 최선수). 바둑은 몬테카를로 무작위 대국.
   규칙 메모: 체스 승진은 퀸 자동 · 3회 반복 무승부는 생략(50수 규칙·스테일메이트는 있음). 장기는 빅장 생략 · 200수 넘으면 점수(한 덤 1.5). 오목은 자유룰(5목 이상 승). 바둑은 단순 패 · 자살수 금지 · 집 계산은 면적식 · 덤 6.5.
   출처: 직접 작성 (Patch 에 맞는 오픈 라이선스 보드게임 엔진이 없었다). 공통 창은 minigame1207.js.
   놀이판(gamble) 메뉴에 「대국」만 더한다 — 기존 홀짝은 그대로. */
(function () {
'use strict';
const MG = () => window.Minigame1207;
const L = (k, o) => (MG() ? MG().L(k, o) : k);

/* ---------- 상수표 ---------- */
const AI_MS = 450;
const AI_START_DELAY = 60;
const INF = 1e9;
const WIN = 1e7;
const STA = 10;
const DAYS = 1;   // (옛 값 — 12/09 부터 대국은 하루 대신 BG_MIN 분)
const BG_MIN = 20;   // 12/09 사용자: 대국 한 판 = 게임 시간 20분(하루 안 넘김), 표지판엔 시간 안 보임
async function bgSpend() { const p = G.p; p.sta = Math.max(0, (p.sta || 0) - STA); if (typeof addMinutes === 'function') addMinutes(BG_MIN); try { if (typeof refresh === 'function') refresh(); } catch (e) { } }
const TUTORS = [
  { label: 'bt_t1', fee: 15,  grow: 0.4, hint: 1, opp: 0, q: 'q1' },
  { label: 'bt_t2', fee: 50,  grow: 0.8, hint: 2, opp: 1, q: 'q2' },
  { label: 'bt_t3', fee: 140, grow: 1.2, hint: 3, opp: 2, q: 'q3' }
];
const OPPS = [
  { label: 'o1', grow: 0.4, pay: 1.0, target: 20, opp: 'gambler1', cap: 50 },     // cap: 그 상대에게 걸 수 있는 준비금 상한(12/08 감시 결정 — 약한 상대에게 큰 준비금으로 날마다 버는 것 막기)
  { label: 'o2', grow: 0.8, pay: 1.2, target: 40, opp: 'gambler2', cap: 100 },
  { label: 'o3', grow: 1.3, pay: 1.5, target: 60, opp: 'expert', cap: 500 },
  { label: 'o4', grow: 2.0, pay: 2.0, target: 80, opp: 'champion', cap: 1000 }
];
const STAKES = [10, 50, 100, 500, 1000];
const TUTOR_GROW_LOSS = 0.5;
const STAKE_GROW_LOSS = 0.15;
const AUTO_SPREAD = 100;
const AUTO_MIN = 0.05, AUTO_MAX = 0.95;
// 게임별 등급(0~3) 탐색 깊이 · 무작위(상위 수 중 아무거나 고를 확률)
const LEVEL = {
  omok:    { depth: [1, 2, 3, 3], noise: [0.45, 0.2, 0.08, 0], width: 8 },
  othello: { depth: [1, 3, 4, 6], noise: [0.45, 0.2, 0.08, 0] },
  chess:   { depth: [1, 2, 3, 4], noise: [0.45, 0.2, 0.08, 0] },
  janggi:  { depth: [1, 2, 3, 3], noise: [0.45, 0.2, 0.08, 0] },
  baduk:   { ms: [120, 220, 340, 440], noise: [0.35, 0.15, 0.05, 0] }
};
const NOISE_TOP = 3;
const GAMES = ['omok', 'othello', 'janggi', 'chess', 'baduk'];
const CELL = { omok: 28, othello: 44, janggi: 44, chess: 48, baduk: 40 };

/* ---------- 공통 탐색 (네가맥스 · 알파베타 · 반복 심화 · 시간 상한) ---------- */
class Timeout extends Error {}
/* 12/11 공통 12절 6단계: 멀티·리플레이용 시드 AI — 무작위는 RNG(기본 Math.random, aiMoveSeeded 가 시드 난수로 잠깐 바꿈), 시간 대신 마디 수·플레이아웃 수 상한(maxNodes)이면 기기 빠르기와 관계없이 같은 수 */
let RNG = Math.random;
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function search(game, st, depth, noise, deadline, maxNodes) {
  const root = game.moves(st);
  let nodes = 0;
  if (!root.length) return null;
  if (root.length === 1) return root[0];
  let best = root[0], scored = root.map(m => ({ m, s: 0 }));
  const nega = (s, d, a, b) => {
    if (maxNodes ? ++nodes > maxNodes : performance.now() > deadline) throw new Timeout();
    const t = game.result(s);
    if (t !== null) return t === 'draw' ? 0 : (t === s.turn ? WIN + d : -WIN - d);
    if (d <= 0) return game.evaluate(s);
    const ms = game.order ? game.order(s, game.moves(s)) : game.moves(s);
    let v = -INF;
    for (const m of ms) { const x = -nega(game.play(s, m), d - 1, -b, -a); if (x > v) v = x; if (v > a) a = v; if (a >= b) break; }
    return v;
  };
  try {
    for (let d = 1; d <= depth; d++) {
      const ord = game.order ? game.order(st, root) : root;
      const cur = [];
      let a = -INF;
      for (const m of ord) { const x = -nega(game.play(st, m), d - 1, -INF, -a); cur.push({ m, s: x }); if (x > a) a = x; }
      cur.sort((p, q) => q.s - p.s); scored = cur; best = cur[0].m;
    }
  } catch (e) { if (!(e instanceof Timeout)) throw e; }
  if (noise && RNG() < noise) { const top = scored.slice(0, Math.min(NOISE_TOP, scored.length)); best = top[Math.floor(RNG() * top.length)].m; }
  return best;
}

/* ---------- 오목 (15×15, 다섯 줄 이상) ---------- */
const OM_N = 15, OM_WIN = 5, OM_NEAR = 2;
const DIRS4 = [[1, 0], [0, 1], [1, 1], [1, -1]];
const OM_W = [0, 1, 12, 150, 2000, 60000];
const omok = {
  name: 'g_omok', cols: OM_N, rows: OM_N, style: 'line', input: 'place',
  init() { return { b: new Int8Array(OM_N * OM_N), turn: 0, last: -1, n: 0, winner: null }; },
  moves(s) {
    if (s.winner !== null) return [];
    if (!s.n) return [Math.floor(OM_N * OM_N / 2)];
    const out = [];
    for (let i = 0; i < s.b.length; i++) {
      if (s.b[i]) continue;
      const x = i % OM_N, y = (i / OM_N) | 0; let near = false;
      for (let dy = -OM_NEAR; dy <= OM_NEAR && !near; dy++) for (let dx = -OM_NEAR; dx <= OM_NEAR; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < OM_N && Y < OM_N && s.b[Y * OM_N + X]) { near = true; break; } }
      if (near) out.push(i);
    }
    return out;
  },
  line(b, i, who) {
    const x = i % OM_N, y = (i / OM_N) | 0;
    for (const [dx, dy] of DIRS4) {
      let c = 1;
      for (const sg of [1, -1]) { let X = x + dx * sg, Y = y + dy * sg; while (X >= 0 && Y >= 0 && X < OM_N && Y < OM_N && b[Y * OM_N + X] === who) { c++; X += dx * sg; Y += dy * sg; } }
      if (c >= OM_WIN) return true;
    }
    return false;
  },
  play(s, m) { const b = s.b.slice(); const who = s.turn + 1; b[m] = who; const w = this.line(b, m, who) ? s.turn : null; return { b, turn: 1 - s.turn, last: m, n: s.n + 1, winner: w }; },
  result(s) { if (s.winner !== null) return s.winner; return s.n >= OM_N * OM_N ? 'draw' : null; },
  windows(b, who) {
    let sc = 0; const opp = 3 - who;
    for (let y = 0; y < OM_N; y++) for (let x = 0; x < OM_N; x++) for (const [dx, dy] of DIRS4) {
      const ex = x + dx * (OM_WIN - 1), ey = y + dy * (OM_WIN - 1);
      if (ex < 0 || ey < 0 || ex >= OM_N || ey >= OM_N) continue;
      let c = 0, bad = false;
      for (let k = 0; k < OM_WIN; k++) { const v = b[(y + dy * k) * OM_N + x + dx * k]; if (v === who) c++; else if (v === opp) { bad = true; break; } }
      if (!bad) sc += OM_W[c];
    }
    return sc;
  },
  evaluate(s) { const me = s.turn + 1; return this.windows(s.b, me) - this.windows(s.b, 3 - me) * 1.1; },
  pointScore(b, i, who) {
    const x = i % OM_N, y = (i / OM_N) | 0; let sc = 0; const opp = 3 - who;
    for (const [dx, dy] of DIRS4) for (let o = -(OM_WIN - 1); o <= 0; o++) {
      const sx = x + dx * o, sy = y + dy * o, ex = sx + dx * (OM_WIN - 1), ey = sy + dy * (OM_WIN - 1);
      if (sx < 0 || sy < 0 || sx >= OM_N || sy >= OM_N || ex < 0 || ey < 0 || ex >= OM_N || ey >= OM_N) continue;
      let me = 0, op = 0;
      for (let k = 0; k < OM_WIN; k++) { const v = b[(sy + dy * k) * OM_N + sx + dx * k]; if (v === who) me++; else if (v === opp) op++; }
      if (!op) sc += OM_W[me + 1]; if (!me) sc += OM_W[op + 1] * 0.9;
    }
    return sc;
  },
  order(s, ms) { const who = s.turn + 1; return ms.map(m => ({ m, v: this.pointScore(s.b, m, who) })).sort((a, b) => b.v - a.v).slice(0, LEVEL.omok.width).map(o => o.m); },
  cell(s, i) { const v = s.b[i]; return { stone: v ? (v === 1 ? 'black' : 'white') : null, mark: i === s.last }; }
};

/* ---------- 오델로 (8×8) ---------- */
const OT_N = 8, PASS = -1;
const OT_W = [100, -20, 10, 5, 5, 10, -20, 100, -20, -50, -2, -2, -2, -2, -50, -20, 10, -2, -1, -1, -1, -1, -2, 10, 5, -2, -1, -1, -1, -1, -2, 5, 5, -2, -1, -1, -1, -1, -2, 5, 10, -2, -1, -1, -1, -1, -2, 10, -20, -50, -2, -2, -2, -2, -50, -20, 100, -20, 10, 5, 5, 10, -20, 100];
const DIRS8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const othello = {
  name: 'g_othello', cols: OT_N, rows: OT_N, style: 'green', input: 'place', canPass: false,
  init() { const b = new Int8Array(64); b[27] = 2; b[28] = 1; b[35] = 1; b[36] = 2; return { b, turn: 0, last: -1, passes: 0 }; },
  flips(b, i, who) {
    if (b[i]) return [];
    const x = i % OT_N, y = (i / OT_N) | 0, opp = 3 - who, out = [];
    for (const [dx, dy] of DIRS8) {
      let X = x + dx, Y = y + dy; const run = [];
      while (X >= 0 && Y >= 0 && X < OT_N && Y < OT_N && b[Y * OT_N + X] === opp) { run.push(Y * OT_N + X); X += dx; Y += dy; }
      if (run.length && X >= 0 && Y >= 0 && X < OT_N && Y < OT_N && b[Y * OT_N + X] === who) out.push(...run);
    }
    return out;
  },
  raw(s, who) { const out = []; for (let i = 0; i < 64; i++) if (!s.b[i] && this.flips(s.b, i, who).length) out.push(i); return out; },
  moves(s) { if (this.result(s) !== null) return []; const m = this.raw(s, s.turn + 1); return m.length ? m : [PASS]; },
  play(s, m) {
    if (m === PASS) return { b: s.b, turn: 1 - s.turn, last: -1, passes: s.passes + 1 };
    const b = s.b.slice(), who = s.turn + 1; for (const f of this.flips(b, m, who)) b[f] = who; b[m] = who;
    return { b, turn: 1 - s.turn, last: m, passes: 0 };
  },
  count(b) { let a = 0, c = 0; for (const v of b) { if (v === 1) a++; else if (v === 2) c++; } return [a, c]; },
  result(s) {
    if (this.raw(s, 1).length || this.raw(s, 2).length) return null;
    const [a, c] = this.count(s.b); return a === c ? 'draw' : a > c ? 0 : 1;
  },
  evaluate(s) {
    const me = s.turn + 1; let v = 0;
    for (let i = 0; i < 64; i++) { if (s.b[i] === me) v += OT_W[i]; else if (s.b[i] === 3 - me) v -= OT_W[i]; }
    return v + (this.raw(s, me).length - this.raw(s, 3 - me).length) * 5;
  },
  order(s, ms) { return ms.slice().sort((a, b) => (OT_W[b] || 0) - (OT_W[a] || 0)); },
  cell(s, i) { const v = s.b[i]; return { stone: v ? (v === 1 ? 'black' : 'white') : null, mark: i === s.last }; },
  score(s) { const [a, c] = this.count(s.b); return L('bg_score', { b: a, w: c, k: 0 }); }
};

/* ---------- 체스 ---------- */
const CH_VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
const CH_GLYPH = { K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙', k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
const CH_HALFMOVE_DRAW = 100;
const KN = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
const KG = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const RK = [[1, 0], [-1, 0], [0, 1], [0, -1]], BS = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const isW = p => p && p === p.toUpperCase();
const sideOf = p => (p ? (isW(p) ? 0 : 1) : -1);
const on8 = (x, y) => x >= 0 && y >= 0 && x < 8 && y < 8;
const chess = {
  name: 'g_chess', cols: 8, rows: 8, style: 'check', input: 'move',
  init() { const b = Array(64).fill(''); const back = 'rnbqkbnr'; for (let x = 0; x < 8; x++) { b[x] = back[x]; b[8 + x] = 'p'; b[48 + x] = 'P'; b[56 + x] = back[x].toUpperCase(); } return { b, turn: 0, cs: 'KQkq', ep: -1, hm: 0, last: null }; },
  attacked(b, sq, by) {
    const x = sq % 8, y = (sq / 8) | 0;
    const pd = by === 0 ? 1 : -1;
    for (const dx of [-1, 1]) { const X = x + dx, Y = y + pd; if (on8(X, Y)) { const p = b[Y * 8 + X]; if (p && sideOf(p) === by && p.toLowerCase() === 'p') return true; } }
    for (const [dx, dy] of KN) { const X = x + dx, Y = y + dy; if (on8(X, Y)) { const p = b[Y * 8 + X]; if (p && sideOf(p) === by && p.toLowerCase() === 'n') return true; } }
    for (const [dx, dy] of KG) { const X = x + dx, Y = y + dy; if (on8(X, Y)) { const p = b[Y * 8 + X]; if (p && sideOf(p) === by && p.toLowerCase() === 'k') return true; } }
    for (const [dirs, kinds] of [[RK, 'rq'], [BS, 'bq']]) for (const [dx, dy] of dirs) {
      let X = x + dx, Y = y + dy;
      while (on8(X, Y)) { const p = b[Y * 8 + X]; if (p) { if (sideOf(p) === by && kinds.includes(p.toLowerCase())) return true; break; } X += dx; Y += dy; }
    }
    return false;
  },
  pseudo(s) {
    const b = s.b, me = s.turn, out = [];
    const add = (f, t, pr) => out.push({ f, t, pr: pr || '' });
    for (let i = 0; i < 64; i++) {
      const p = b[i]; if (!p || sideOf(p) !== me) continue;
      const x = i % 8, y = (i / 8) | 0, k = p.toLowerCase();
      if (k === 'p') {
        const d = me === 0 ? -1 : 1, start = me === 0 ? 6 : 1, last = me === 0 ? 0 : 7;
        const promo = Y => (Y === last ? (me === 0 ? 'Q' : 'q') : '');
        if (on8(x, y + d) && !b[(y + d) * 8 + x]) { add(i, (y + d) * 8 + x, promo(y + d)); if (y === start && !b[(y + 2 * d) * 8 + x]) add(i, (y + 2 * d) * 8 + x); }
        for (const dx of [-1, 1]) { const X = x + dx, Y = y + d; if (!on8(X, Y)) continue; const t = Y * 8 + X; if ((b[t] && sideOf(b[t]) !== me) || t === s.ep) add(i, t, promo(Y)); }
      } else if (k === 'n' || k === 'k') {
        for (const [dx, dy] of (k === 'n' ? KN : KG)) { const X = x + dx, Y = y + dy; if (!on8(X, Y)) continue; const t = Y * 8 + X; if (!b[t] || sideOf(b[t]) !== me) add(i, t); }
        if (k === 'k') {
          const row = me === 0 ? 56 : 0, opp = 1 - me;
          const can = (flag, empt, safe) => s.cs.includes(flag) && empt.every(o => !b[row + o]) && safe.every(o => !this.attacked(b, row + o, opp));
          if (i === row + 4) {
            if (can(me === 0 ? 'K' : 'k', [5, 6], [4, 5, 6])) add(i, row + 6);
            if (can(me === 0 ? 'Q' : 'q', [1, 2, 3], [4, 3, 2])) add(i, row + 2);
          }
        }
      } else {
        const dirs = k === 'r' ? RK : k === 'b' ? BS : RK.concat(BS);
        for (const [dx, dy] of dirs) { let X = x + dx, Y = y + dy; while (on8(X, Y)) { const t = Y * 8 + X; if (b[t]) { if (sideOf(b[t]) !== me) add(i, t); break; } add(i, t); X += dx; Y += dy; } }
      }
    }
    return out;
  },
  play(s, m) {
    const b = s.b.slice(), p = b[m.f], k = p.toLowerCase(), me = s.turn;
    let ep = -1, cs = s.cs, hm = s.hm + 1;
    if (k === 'p' || b[m.t]) hm = 0;
    if (k === 'p' && m.t === s.ep) b[m.t + (me === 0 ? 8 : -8)] = '';
    if (k === 'p' && Math.abs(m.t - m.f) === 16) ep = (m.t + m.f) / 2;
    if (k === 'k' && Math.abs(m.t - m.f) === 2) { const row = me === 0 ? 56 : 0; if (m.t === row + 6) { b[row + 5] = b[row + 7]; b[row + 7] = ''; } else { b[row + 3] = b[row]; b[row] = ''; } }
    b[m.t] = m.pr || p; b[m.f] = '';
    if (k === 'k') cs = cs.replace(me === 0 ? /[KQ]/g : /[kq]/g, '');
    for (const [sq, fl] of [[63, 'K'], [56, 'Q'], [7, 'k'], [0, 'q']]) if (m.f === sq || m.t === sq) cs = cs.replace(fl, '');
    return { b, turn: 1 - me, cs, ep, hm, last: m };
  },
  king(b, side) { const kc = side === 0 ? 'K' : 'k'; return b.indexOf(kc); },
  inCheck(s) { return this.attacked(s.b, this.king(s.b, s.turn), 1 - s.turn); },
  moves(s) { if (s.hm >= CH_HALFMOVE_DRAW) return []; return this.pseudo(s).filter(m => { const n = this.play(s, m); return !this.attacked(n.b, this.king(n.b, s.turn), n.turn); }); },
  result(s) {
    if (s.hm >= CH_HALFMOVE_DRAW) return 'draw';
    if (s.b.every(p => !p || p.toLowerCase() === 'k')) return 'draw';
    if (this.moves(s).length) return null;
    return this.inCheck(s) ? 1 - s.turn : 'draw';
  },
  evaluate(s) {
    let v = 0;
    for (let i = 0; i < 64; i++) {
      const p = s.b[i]; if (!p) continue;
      const x = i % 8, y = (i / 8) | 0, c = 3.5 - Math.max(Math.abs(x - 3.5), Math.abs(y - 3.5));
      let w = CH_VAL[p.toLowerCase()] + (p.toLowerCase() === 'k' ? 0 : c * 4);
      if (p === 'P') w += (6 - y) * 6; if (p === 'p') w += (y - 1) * 6;
      v += sideOf(p) === s.turn ? w : -w;
    }
    return v;
  },
  order(s, ms) { return ms.slice().sort((a, b) => ((s.b[b.t] ? CH_VAL[s.b[b.t].toLowerCase()] : 0) + (b.pr ? 800 : 0)) - ((s.b[a.t] ? CH_VAL[s.b[a.t].toLowerCase()] : 0) + (a.pr ? 800 : 0))); },
  cell(s, i) { const p = s.b[i]; return { text: p ? CH_GLYPH[p] : '', side: sideOf(p), mark: s.last && (s.last.f === i || s.last.t === i) }; },
  check(s) { return this.inCheck(s); }
};

/* ---------- 장기 (9×10) ---------- */
const JW = 9, JH = 10;
const J_VAL = { r: 13, c: 7, h: 5, e: 3, a: 3, p: 2, k: 0 };
const J_GLYPH = [{ k: '楚', a: '士', e: '象', h: '馬', r: '車', c: '包', p: '卒' }, { k: '漢', a: '士', e: '象', h: '馬', r: '車', c: '包', p: '兵' }];
const J_MOVE_CAP = 200;
const J_HAN_BONUS = 1.5;
const jOn = (x, y) => x >= 0 && y >= 0 && x < JW && y < JH;
const inPal = (x, y) => x >= 3 && x <= 5 && ((y >= 0 && y <= 2) || (y >= 7 && y <= 9));
function palDiag(x, y) {
  if (!inPal(x, y)) return [];
  const cy = y <= 2 ? 1 : 8;
  if (x === 4 && y === cy) return BS.slice();
  if ((x === 3 || x === 5) && (y === cy - 1 || y === cy + 1)) return [[Math.sign(4 - x), Math.sign(cy - y)]];
  return [];
}
const janggi = {
  name: 'g_janggi', cols: JW, rows: JH, style: 'janggi', input: 'move',
  init() {
    const b = Array(JW * JH).fill(''); const back = ['r', 'e', 'h', 'a', '', 'a', 'e', 'h', 'r'];
    for (let x = 0; x < JW; x++) { if (back[x]) { b[x] = back[x]; b[9 * JW + x] = back[x].toUpperCase(); } }
    b[1 * JW + 4] = 'k'; b[8 * JW + 4] = 'K';
    b[2 * JW + 1] = 'c'; b[2 * JW + 7] = 'c'; b[7 * JW + 1] = 'C'; b[7 * JW + 7] = 'C';
    for (const x of [0, 2, 4, 6, 8]) { b[3 * JW + x] = 'p'; b[6 * JW + x] = 'P'; }
    return { b, turn: 0, n: 0, last: null };
  },
  pseudo(b, me) {
    const out = [];
    const at = (x, y) => b[y * JW + x];
    const ok = (x, y) => jOn(x, y) && (!at(x, y) || sideOf(at(x, y)) !== me);
    for (let i = 0; i < b.length; i++) {
      const p = b[i]; if (!p || sideOf(p) !== me) continue;
      const x = i % JW, y = (i / JW) | 0, k = p.toLowerCase();
      const add = (X, Y) => out.push({ f: i, t: Y * JW + X });
      if (k === 'k' || k === 'a') {
        for (const [dx, dy] of RK) { const X = x + dx, Y = y + dy; if (inPal(X, Y) && ok(X, Y)) add(X, Y); }
        for (const [dx, dy] of palDiag(x, y)) { const X = x + dx, Y = y + dy; if (inPal(X, Y) && ok(X, Y)) add(X, Y); }
      } else if (k === 'r') {
        for (const [dx, dy] of RK) { let X = x + dx, Y = y + dy; while (jOn(X, Y)) { if (at(X, Y)) { if (sideOf(at(X, Y)) !== me) add(X, Y); break; } add(X, Y); X += dx; Y += dy; } }
        for (const [dx, dy] of palDiag(x, y)) {
          let X = x + dx, Y = y + dy;
          while (inPal(X, Y)) { if (at(X, Y)) { if (sideOf(at(X, Y)) !== me) add(X, Y); break; } add(X, Y); if (X !== 4) break; X += dx; Y += dy; }
        }
      } else if (k === 'c') {
        for (const [dx, dy] of RK) {
          let X = x + dx, Y = y + dy;
          while (jOn(X, Y) && !at(X, Y)) { X += dx; Y += dy; }
          if (!jOn(X, Y) || at(X, Y).toLowerCase() === 'c') continue;
          X += dx; Y += dy;
          while (jOn(X, Y)) { const q = at(X, Y); if (q) { if (sideOf(q) !== me && q.toLowerCase() !== 'c') add(X, Y); break; } add(X, Y); X += dx; Y += dy; }
        }
        for (const [dx, dy] of palDiag(x, y)) { const mx = x + dx, my = y + dy, X = x + 2 * dx, Y = y + 2 * dy; if (!inPal(X, Y)) continue; const scr = at(mx, my); if (!scr || scr.toLowerCase() === 'c') continue; const q = at(X, Y); if (!q || (sideOf(q) !== me && q.toLowerCase() !== 'c')) add(X, Y); }
      } else if (k === 'h') {
        for (const [dx, dy] of RK) { if (!jOn(x + dx, y + dy) || at(x + dx, y + dy)) continue; for (const s of [-1, 1]) { const X = dx ? x + 2 * dx : x + s, Y = dy ? y + 2 * dy : y + s; if (ok(X, Y)) add(X, Y); } }
      } else if (k === 'e') {
        for (const [dx, dy] of RK) {
          if (!jOn(x + dx, y + dy) || at(x + dx, y + dy)) continue;
          for (const s of [-1, 1]) {
            const m2x = dx ? x + 2 * dx : x + s, m2y = dy ? y + 2 * dy : y + s;
            if (!jOn(m2x, m2y) || at(m2x, m2y)) continue;
            const X = dx ? x + 3 * dx : x + 2 * s, Y = dy ? y + 3 * dy : y + 2 * s;
            if (ok(X, Y)) add(X, Y);
          }
        }
      } else if (k === 'p') {
        const fwd = me === 0 ? -1 : 1;
        for (const [dx, dy] of [[0, fwd], [-1, 0], [1, 0]]) { const X = x + dx, Y = y + dy; if (ok(X, Y)) add(X, Y); }
        for (const [dx, dy] of palDiag(x, y)) if (dy === fwd) { const X = x + dx, Y = y + dy; if (inPal(X, Y) && ok(X, Y)) add(X, Y); }
      }
    }
    return out;
  },
  attackedKing(b, side) { const kc = side === 0 ? 'K' : 'k', ks = b.indexOf(kc); if (ks < 0) return true; return this.pseudo(b, 1 - side).some(m => m.t === ks); },
  moves(s) { if (s.n >= J_MOVE_CAP) return []; return this.pseudo(s.b, s.turn).filter(m => { const b = s.b.slice(); b[m.t] = b[m.f]; b[m.f] = ''; return !this.attackedKing(b, s.turn); }); },
  play(s, m) { const b = s.b.slice(); b[m.t] = b[m.f]; b[m.f] = ''; return { b, turn: 1 - s.turn, n: s.n + 1, last: m }; },
  points(b) { const pt = [0, J_HAN_BONUS]; for (const p of b) if (p) pt[sideOf(p)] += J_VAL[p.toLowerCase()]; return pt; },
  result(s) {
    if (s.n >= J_MOVE_CAP) { const [a, c] = this.points(s.b); return a > c ? 0 : 1; }
    return this.moves(s).length ? null : 1 - s.turn;
  },
  evaluate(s) { const [a, c] = this.points(s.b); return (s.turn === 0 ? a - c : c - a) * 100; },
  order(s, ms) { return ms.slice().sort((a, b) => (s.b[b.t] ? J_VAL[s.b[b.t].toLowerCase()] : 0) - (s.b[a.t] ? J_VAL[s.b[a.t].toLowerCase()] : 0)); },
  cell(s, i) { const p = s.b[i]; return { text: p ? J_GLYPH[sideOf(p)][p.toLowerCase()] : '', side: sideOf(p), mark: s.last && (s.last.f === i || s.last.t === i), piece: !!p }; },
  check(s) { return this.attackedKing(s.b, s.turn); }
};

/* ---------- 바둑 (9×9 · 13×13 · 19×19) ---------- */
/* 12/11 설계2(오너 「바둑이 9×9 뿐」): 판 크기마다 엔진 하나(mkGo). 9×9 는 예전과 똑같다(대회·판 엎기도 'baduk' = 9×9).
   AI 는 판 크기마다 생각 시간 상한(GO_MS_MUL, 최대 GO_MS_MAX) — 시간이 다 되면 그때까지의 최선수. 큰 판은 무작위 대국 길이 상한(GO_CAP)을 늘리고,
   후보 수를 이미 놓인 돌 둘레 GO_NEAR 칸 안으로 줄여(빈 판이면 화점 둘레) 한 수에 브라우저가 멈추지 않게 한다. */
const KOMI = 6.5;
const GO_SIZES = [9, 13, 19];
const GO_MS_MUL = { 9: 1, 13: 1.4, 19: 1.8 }, GO_MS_MAX = 600;   // 19×19 성능 시험: 800 이면 한 수 최대 0.87초 멈춤 → 600
const GO_CAP = { 9: 160, 13: 300, 19: 520 };
const GO_NEAR = 2;
function mkGo(GN) {
  const GO_PLAYOUT_CAP = GO_CAP[GN] || 160;
  const nb = i => { const x = i % GN, y = (i / GN) | 0, o = []; if (x > 0) o.push(i - 1); if (x < GN - 1) o.push(i + 1); if (y > 0) o.push(i - GN); if (y < GN - 1) o.push(i + GN); return o; };
  const NB = Array.from({ length: GN * GN }, (_, i) => nb(i));
  function group(b, i) { const c = b[i], st = [i], seen = new Set([i]); let lib = 0; const libs = new Set(); while (st.length) { const j = st.pop(); for (const k of NB[j]) { if (!b[k]) libs.add(k); else if (b[k] === c && !seen.has(k)) { seen.add(k); st.push(k); } } } lib = libs.size; return { stones: [...seen], lib }; }
  function goPlace(b, i, who, ko) {
    if (b[i] || i === ko) return null;
    const n = b.slice(); n[i] = who; let cap = []; const opp = 3 - who;
    for (const k of NB[i]) if (n[k] === opp) { const g = group(n, k); if (!g.lib) { for (const s of g.stones) n[s] = 0; cap = cap.concat(g.stones); } }
    if (!group(n, i).lib) return null;
    const nko = cap.length === 1 && group(n, i).stones.length === 1 && group(n, i).lib === 1 ? cap[0] : -1;
    return { b: n, ko: nko };
  }
  const isEye = (b, i, who) => !b[i] && NB[i].every(k => b[k] === who);
  // 큰 판(13·19) 후보: 놓인 돌에서 GO_NEAR 칸(체비쇼프) 안. 빈 판이면 가장자리 3줄을 뺀 가운데
  function near(b) {
    const m = new Uint8Array(GN * GN); let any = false;
    for (let i = 0; i < b.length; i++) if (b[i]) { any = true; const x = i % GN, y = (i / GN) | 0; for (let dy = -GO_NEAR; dy <= GO_NEAR; dy++) for (let dx = -GO_NEAR; dx <= GO_NEAR; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < GN && yy < GN) m[yy * GN + xx] = 1; } }
    if (!any) for (let i = 0; i < m.length; i++) { const x = i % GN, y = (i / GN) | 0; m[i] = x >= 2 && y >= 2 && x <= GN - 3 && y <= GN - 3 ? 1 : 0; }
    return m;
  }
  return {
    name: 'g_baduk', size: GN, noImg: GN !== 9, cols: GN, rows: GN, style: 'line', input: 'place', canPass: true,
    init() { return { b: new Int8Array(GN * GN), turn: 0, ko: -1, passes: 0, last: -1 }; },
    moves(s) { if (s.passes >= 2) return []; const out = []; for (let i = 0; i < s.b.length; i++) if (goPlace(s.b, i, s.turn + 1, s.ko)) out.push(i); out.push(PASS); return out; },
    play(s, m) { if (m === PASS) return { b: s.b, turn: 1 - s.turn, ko: -1, passes: s.passes + 1, last: -1 }; const r = goPlace(s.b, m, s.turn + 1, s.ko); return { b: r.b, turn: 1 - s.turn, ko: r.ko, passes: 0, last: m }; },
    area(b) {
      const sc = [0, 0], seen = new Set();
      for (let i = 0; i < b.length; i++) {
        if (b[i]) { sc[b[i] - 1]++; continue; }
        if (seen.has(i)) continue;
        const st = [i], reg = [i]; seen.add(i); const border = new Set();
        while (st.length) { const j = st.pop(); for (const k of NB[j]) { if (!b[k]) { if (!seen.has(k)) { seen.add(k); st.push(k); reg.push(k); } } else border.add(b[k]); } }
        if (border.size === 1) sc[[...border][0] - 1] += reg.length;
      }
      return [sc[0], sc[1] + KOMI];
    },
    result(s) { if (s.passes < 2) return null; const [a, c] = this.area(s.b); return a > c ? 0 : 1; },
    playout(b0, turn, ko) {
      let b = b0.slice(), t = turn, k = ko, passes = 0;
      for (let n = 0; n < GO_PLAYOUT_CAP && passes < 2; n++) {
        const who = t + 1, cand = [];
        for (let i = 0; i < b.length; i++) if (!b[i] && !isEye(b, i, who) && i !== k) cand.push(i);
        let done = false;
        while (cand.length) { const j = cand.splice(Math.floor(RNG() * cand.length), 1)[0]; const r = goPlace(b, j, who, k); if (r) { b = r.b; k = r.ko; done = true; break; } }
        passes = done ? 0 : passes + 1; if (!done) k = -1; t = 1 - t;
      }
      const [a, c] = this.area(b); return a > c ? 0 : 1;
    },
    think(s, ms, noise, playouts) {   // playouts: 시간 대신 플레이아웃 수(시드 AI)
      const who = s.turn + 1;
      let cand = this.moves(s).filter(m => m !== PASS && !isEye(s.b, m, who));
      if (GN > 9 && cand.length) { const m = near(s.b), c2 = cand.filter(i => m[i]); if (c2.length) cand = c2; }
      if (!cand.length) return PASS;
      if (s.passes && this.area(s.b)[s.turn] > this.area(s.b)[1 - s.turn]) return PASS;
      const win = new Float64Array(cand.length), cnt = new Float64Array(cand.length), end = performance.now() + ms;
      let r = 0;
      while (playouts ? r < playouts : performance.now() < end) { const j = r++ % cand.length; const n = this.play(s, cand[j]); if (this.playout(n.b, n.turn, n.ko) === s.turn) win[j]++; cnt[j]++; }
      const sc = cand.map((m, j) => ({ m, v: cnt[j] ? win[j] / cnt[j] : 0 })).sort((a, b) => b.v - a.v);
      if (noise && RNG() < noise) return sc[Math.floor(RNG() * Math.min(NOISE_TOP, sc.length))].m;
      return sc[0].m;
    },
    cell(s, i) { const v = s.b[i]; return { stone: v ? (v === 1 ? 'black' : 'white') : null, mark: i === s.last }; },
    score(s) { const [a, c] = this.area(s.b); return L('bg_score', { b: a, w: c, k: KOMI }); }
  };
}
const baduk = mkGo(9), baduk13 = mkGo(13), baduk19 = mkGo(19);
for (const n of [13, 19]) LEVEL['baduk' + n] = { ms: LEVEL.baduk.ms.map(v => Math.min(GO_MS_MAX, Math.round(v * GO_MS_MUL[n]))), noise: LEVEL.baduk.noise };
CELL.baduk13 = 31; CELL.baduk19 = 21;   // 12/11 3차: 칸이 홀수 px라야 1px 선이 칸 한가운데 → 바깥 테두리~첫 줄 여백이 네 변 같음
/* 12/11 3차(오너 「19×19 화점 없음·좌우 여백 다름」): 그림 없는 바둑판(13·19, 9×9 그림 오기 전)은 판 전체를 SVG 한 장으로 그린다.
   줄 i는 칸 i 가운데 픽셀 → 첫 줄과 끝 줄이 테두리에서 같은 거리. 화점: 9×9 다섯(3·7줄+가운데), 13×13 다섯(4·10줄+가운데), 19×19 아홉(4·10·16줄 교차). */
const GO_HOSHI = { 9: [[2, 2], [2, 6], [6, 2], [6, 6], [4, 4]], 13: [[3, 3], [3, 9], [9, 3], [9, 9], [6, 6]], 19: [3, 9, 15].flatMap(a => [3, 9, 15].map(b => [a, b])) };
function goGrid(N, cs) {
  const W = N * cs, a = (cs - 1) >> 1, e = a + (N - 1) * cs + 1; let p = '', h = '';
  for (let i = 0; i < N; i++) { const v = a + i * cs + .5; p += `M${a} ${v}H${e}M${v} ${a}V${e}`; }
  for (const [x, y] of GO_HOSHI[N] || []) h += `<circle cx='${a + x * cs + .5}' cy='${a + y * cs + .5}' r='${Math.max(2, Math.round(cs * .11 * 2) / 2)}'/>`;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${W}' height='${W}'><path d='${p}' stroke='#5d4037' stroke-width='1' fill='none' shape-rendering='crispEdges'/><g fill='#3e2723'>${h}</g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 0 0/${W}px ${W}px no-repeat`;
}

const ENGINES = { omok, othello, chess, janggi, baduk, baduk13, baduk19 };
function aiMove(key, st, lv) {
  const g = ENGINES[key], cfg = LEVEL[key];
  if (g.think) return g.think(st, cfg.ms[lv], cfg.noise[lv]);   // 바둑(판 크기 셋 다)
  return search(g, st, cfg.depth[lv], cfg.noise[lv], performance.now() + AI_MS);
}
/* 시드 AI(멀티 AI 자리·리플레이): 같은 판 상태 + 같은 시드 + 같은 수 번호 = 같은 수. 시간 상한 대신 DET_NODES·DET_PLAYOUTS */
const DET_NODES = 40000, DET_PLAYOUTS = { baduk: 900, baduk13: 700, baduk19: 500 };
function aiMoveSeeded(key, st, lv, seed, ply) {
  const g = ENGINES[key], cfg = LEVEL[key], keep = RNG;
  RNG = mulberry32(((seed >>> 0) + Math.imul(ply | 0, 0x9E3779B1)) >>> 0);
  try {
    if (g.think) return g.think(st, cfg.ms[lv], cfg.noise[lv], DET_PLAYOUTS[key] || 900);
    return search(g, st, cfg.depth[lv], cfg.noise[lv], Infinity, DET_NODES);
  } finally { RNG = keep; }
}

/* ---------- 대국 화면 ---------- */
const COLORS = { line: '#d9b26a', green: '#2e7d4f', light: '#f0d9b5', dark: '#b58863', janggi: '#e8c98b', sel: 'rgba(255,215,0,.65)', dest: 'rgba(46,125,50,.55)', hint: 'rgba(33,150,243,.6)', last: 'rgba(183,28,28,.5)', cho: '#1b5e20', han: '#b71c1c' };
/* 12/09 설계7b: ally 보드게임 그림(img/mg1208/bd_*) — 판 5종(칸 가운데 = (x+0.5)/cols 정렬)·돌·오델로 원판·장기 말 14·체스 말 12.
   그림이 다 불러와진 것만 쓰고, 아직이거나 없으면 예전 그리기(선·글자 말) 그대로. */
const BD_DIR = 'img/mg1208/', BD_IMG = {};
function bdImg(name) {
  let o = BD_IMG[name];
  if (!o) { o = BD_IMG[name] = { ok: false }; try { const im = new Image(); im.onload = () => { o.ok = true; bdReady(); }; im.src = BD_DIR + name + '.webp'; } catch (e) { } }
  return o.ok ? BD_DIR + name + '.webp' : null;
}
let bdT = 0; const BD_WAIT = new Set();   // 그림이 늦게 오면 열린 판을 한 번 다시 그림
function bdReady() { if (bdT) return; bdT = setTimeout(() => { bdT = 0; for (const f of BD_WAIT) { try { f(); } catch (e) { } } }, 150); }
(function bdPreload() {
  for (const k of ['janggi', 'baduk', 'omok', 'chess', 'othello']) bdImg('bd_board_' + k);
  for (const c of ['black', 'white']) { bdImg('bd_stone_' + c); bdImg('bd_othello_' + c); }
  for (const s of ['cho', 'han']) for (const t of 'krcheap') bdImg(`bd_jg_${s}_${t}`);
  for (const s of 'wb') for (const t of 'kqrbnp') bdImg(`bd_ch_${s}_${t}`);
})();
function boardEl(key, st, ui) {
  const g = ENGINES[key], cs = CELL[key], boardImg = g.noImg ? null : bdImg('bd_board_' + key);   // 13·19 바둑판 그림은 없음 → 선 그리기
  const wrap = document.createElement('div');
  wrap.style.cssText = `display:grid;grid-template-columns:repeat(${g.cols},${cs}px);grid-auto-rows:${cs}px;margin:8px auto;width:max-content;user-select:none;border:2px solid #5d4037;background:${g.style === 'green' ? COLORS.green : g.style === 'check' ? COLORS.dark : g.style === 'janggi' ? COLORS.janggi : COLORS.line}`;
  if (boardImg) wrap.style.background = `url(${boardImg}) 0 0/100% 100% no-repeat`;
  const goSvg = !boardImg && g.size; if (goSvg) wrap.style.background = goGrid(g.cols, cs) + ',' + COLORS.line;   // 바둑: 선·화점 한 장
  for (let y = 0; y < g.rows; y++) for (let x = 0; x < g.cols; x++) {
    const i = y * g.cols + x, c = g.cell(st, i), d = document.createElement('div');
    d.className = 'bg1207-cell'; d.dataset.i = String(i);
    let bg = 'transparent';
    if (!boardImg) {
      if (g.style === 'check') bg = (x + y) % 2 ? COLORS.dark : COLORS.light;
      if ((g.style === 'line' && !goSvg) || g.style === 'janggi') bg = `linear-gradient(#5d4037,#5d4037) ${x === 0 ? 'right' : x === g.cols - 1 ? 'left' : 'center'} center/${x === 0 || x === g.cols - 1 ? '50%' : '100%'} 1px no-repeat,linear-gradient(#5d4037,#5d4037) center ${y === 0 ? 'bottom' : y === g.rows - 1 ? 'top' : 'center'}/1px ${y === 0 || y === g.rows - 1 ? '50%' : '100%'} no-repeat`;   // 3차: 가장자리 칸 위치 글이 틀려(무효) 바깥 줄이 안 그려지던 것 고침
      if (g.style === 'green') bg = COLORS.green;
    }
    d.style.cssText = `position:relative;display:flex;align-items:center;justify-content:center;cursor:pointer;background:${bg};${g.style === 'green' && !boardImg ? 'border:1px solid #1b4d2e;box-sizing:border-box;' : ''}`;
    const hl = ui.sel === i ? COLORS.sel : ui.dest.has(i) ? COLORS.dest : ui.hint.has(i) ? COLORS.hint : c.mark ? COLORS.last : '';
    if (hl) { const h = document.createElement('div'); h.style.cssText = `position:absolute;inset:2px;border-radius:50%;background:${hl};pointer-events:none`; d.appendChild(h); }
    const pieceImg = c.stone ? bdImg((key === 'othello' ? 'bd_othello_' : 'bd_stone_') + c.stone)
      : (c.text && st.b && st.b[i]) ? bdImg(key === 'janggi' ? `bd_jg_${c.side === 0 ? 'cho' : 'han'}_${String(st.b[i]).toLowerCase()}` : key === 'chess' ? `bd_ch_${c.side === 0 ? 'w' : 'b'}_${String(st.b[i]).toLowerCase()}` : '') : null;
    if (pieceImg) {
      const s = document.createElement('div'); const sz = c.stone ? cs - 4 : cs - 2;
      s.style.cssText = `position:relative;width:${sz}px;height:${sz}px;background:url(${pieceImg}) center/contain no-repeat;pointer-events:none`;
      if (c.text) s.title = c.text;
      d.appendChild(s);
    } else if (c.stone) { const s = document.createElement('div'); s.style.cssText = `position:relative;width:${cs - 6}px;height:${cs - 6}px;border-radius:50%;background:${c.stone === 'black' ? 'radial-gradient(circle at 35% 35%,#555,#000)' : 'radial-gradient(circle at 35% 35%,#fff,#ccc)'};box-shadow:0 1px 2px rgba(0,0,0,.6)`; d.appendChild(s); }
    if (c.text && !pieceImg) {
      const s = document.createElement('div');
      if (key === 'janggi') s.style.cssText = `position:relative;width:${cs - 6}px;height:${cs - 6}px;border-radius:50%;background:#fff8e1;border:2px solid ${c.side === 0 ? COLORS.cho : COLORS.han};color:${c.side === 0 ? COLORS.cho : COLORS.han};display:flex;align-items:center;justify-content:center;font-size:${cs / 2}px;font-weight:bold`;
      else s.style.cssText = `position:relative;font-size:${cs * 0.72}px;line-height:1;color:${c.side === 0 ? '#fff' : '#000'};text-shadow:0 0 2px ${c.side === 0 ? '#000' : '#fff'}`;
      s.textContent = c.text; d.appendChild(s);
    }
    wrap.appendChild(d);
  }
  return wrap;
}
const sideName = (key, t) => L(key === 'janggi' ? (t === 0 ? 'c_cho' : 'c_han') : key === 'chess' ? (t === 0 ? 'c_whitep' : 'c_blackp') : (t === 0 ? 'c_black' : 'c_white'));
/* mp(12/11 6단계 멀티 틀, 없으면 예전 그대로): { clock(boardmp1211 makeClock), opp(st, ply, rec) → Promise<수>(가짜 서버·원격·시드 AI), rec(수 기록 { moves:[{ n, side, m, ms }] }) }
   내 쪽은 늘 자리 0. 시간을 다 쓰면 그 쪽이 짐(reason 'time'). 끝나면 { result, score, rec, reason } */
function playGame(s, key, lv, hintLv, fleeOpp, mp) {
  return new Promise(resolve => {
    const g = ENGINES[key]; let st = g.init(), live = true, busy = false;
    const rec = mp ? (mp.rec || { game: key, moves: [] }) : null; let ply = 0, tMove = performance.now(), clockIv = 0;
    const note = (side, m) => { if (!rec) return true; const t = performance.now(); if (mp.mine) { tMove = t; if (side === 0) { const r = mp.mine(m); if (r && r.ok === false) return false; } ply++; return true; } rec.moves.push({ n: ply, side, m, ms: Math.round(t - tMove) }); tMove = t; ply++; if (mp.clock) mp.clock.press(side); return true; };   // mp.mine: 방(서버)이 수 기록·시계를 맡음 — 안 받은 수는 false
    const ui = { sel: -1, dest: new Set(), hint: new Set() };
    let hintMove = null;
    let lastMsg = ''; const redraw = () => { if (live && !busy) draw(lastMsg); }; BD_WAIT.add(redraw);
    const bubMo = new MutationObserver(() => {   // 3차: 대국 중 새로 생긴 말풍선(상대 한마디·재촉)은 창 오른쪽 위(판 모서리 덮던 자리) 대신 판 위 자리로 옮김
      if (!live) { bubMo.disconnect(); return; }
      const b = s.box && [...s.box.children].find(e => e.classList && e.classList.contains('mg1207-bubble')), slot = s.body && s.body.querySelector('.bg1207-bubslot');
      if (b && slot) slot.appendChild(b);
    });
    try { if (s && s.box) bubMo.observe(s.box, { childList: true }); } catch (e) { }   // 12/09 설계7b: 보드 그림이 늦게 오면 다시 그림
    const offAbort = s.onAbort(() => { live = false; clearInterval(clockIv); BD_WAIT.delete(redraw); resolve(null); });
    const finish = (r, reason) => { if (!live) return; live = false; clearInterval(clockIv); { const ask = s.box && s.box.querySelector('.bg1207-ask'); if (ask) ask.remove(); } BD_WAIT.delete(redraw); offAbort(); if (mp && mp.end) { try { mp.end(r, reason); } catch (e) { } } if (rec && !(mp && mp.mine && rec.result)) rec.result = { winner: r, reason: reason || (r === 'draw' ? 'draw' : 'end') }; resolve({ result: r, score: g.score ? g.score(st) : '', rec, reason: reason || null }); };
    const clockText = () => { const c = mp && mp.clock; if (!c) return ''; const f = x => { const v = Math.max(0, Math.ceil(c.remaining(x) / 1000)); return Math.floor(v / 60) + ':' + String(v % 60).padStart(2, '0'); }; return sideName(key, 0) + ' ' + f(0) + ' · ' + sideName(key, 1) + ' ' + f(1); };
    const paintClock = el => { const c = mp && mp.clock; if (!c || !el) return; if (!el.firstChild) { for (let x = 0; x < 2; x++) { if (x) el.appendChild(document.createTextNode(' · ')); const sp = document.createElement('span'); sp.className = 'bg1207-ck' + x; el.appendChild(sp); } } for (let x = 0; x < 2; x++) { const ms = c.remaining(x), v = Math.max(0, Math.ceil(ms / 1000)), sp = el.querySelector('.bg1207-ck' + x); sp.textContent = sideName(key, x) + ' ' + Math.floor(v / 60) + ':' + String(v % 60).padStart(2, '0'); sp.style.color = ms < 30000 ? '#c62828' : ''; } };   // 12/11 master: 시계 크게, 30초 아래 붉게
    if (mp && mp.clock) { mp.clock.start(0); clockIv = setInterval(() => { if (!live) return; paintClock(s.body && s.body.querySelector('.bg1207-clock')); const fl = mp.clock.flagged(); if (fl !== null) { draw(); finish(fl === 0 ? 1 : 0, 'time'); } }, 200); }
    function computeHint() {
      ui.hint.clear(); hintMove = null;
      if (!hintLv) return;
      const m = g.think ? g.think(st, LEVEL[key].ms[Math.min(hintLv, LEVEL[key].ms.length - 1)], 0) : search(g, st, LEVEL[key].depth[Math.min(hintLv, LEVEL[key].depth.length - 1)], 0, performance.now() + AI_MS);
      hintMove = m;
      if (m === null || m === PASS) return;
      if (typeof m === 'number') ui.hint.add(m); else { ui.hint.add(m.f); ui.hint.add(m.t); }
    }
    function draw(msg) {
      if (!live) return;
      lastMsg = msg || '';
      const bub = s.box && s.box.querySelector('.mg1207-bubble'); if (bub) bub.remove();   // 3차(오너 「말풍선이 판 오른쪽 위를 덮음」): 상대 말풍선은 판 위 글줄 옆 자리로
      s.clear();
      const top = document.createElement('div'); top.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:16px;font-weight:700;margin:2px 0';
      top.appendChild(document.createTextNode(st.turn === 0 ? L('your_turn', { c: sideName(key, 0) }) : L('ai_turn')));
      if (g.score) top.appendChild(document.createTextNode(g.score(st)));
      if (mp && mp.clock) { const ck = document.createElement('b'); ck.className = 'bg1207-clock'; ck.style.cssText = 'white-space:nowrap;font-size:22px;font-variant-numeric:tabular-nums'; paintClock(ck); top.appendChild(ck); }
      s.body.appendChild(top);
      const ins = document.createElement('div'); ins.style.cssText = 'font-size:14px;opacity:.85'; ins.textContent = (g.input === 'place' ? L('bg_ins_place') : L('bg_ins_move')) + (hintLv ? ' · ' + L('bg_hint') : ''); s.body.appendChild(ins);
      if (msg) { const m = document.createElement('div'); m.style.cssText = 'font-weight:bold;font-size:15px;color:#b71c1c;text-align:center'; m.textContent = msg; s.body.appendChild(m); }
      { // 판 위 글줄 + 오른쪽 말풍선 자리(.bg1207-bubslot). 말풍선은 판 밖 이 자리에만 선다
        bgCss(); const hd = document.createElement('div'), tx = document.createElement('div'), slot = document.createElement('div');
        hd.style.cssText = 'display:flex;gap:10px;align-items:flex-start'; tx.style.cssText = 'flex:1;min-width:0'; slot.className = 'bg1207-bubslot';
        [...s.body.childNodes].forEach(n => tx.appendChild(n)); hd.append(tx, slot); s.body.appendChild(hd);
        if (bub && bub.style.opacity !== '0') slot.appendChild(bub);
      }
      const bd = boardEl(key, st, ui); bd.addEventListener('click', e => { const c = e.target.closest('.bg1207-cell'); if (c) onCell(+c.dataset.i); }); s.body.appendChild(bd);
      const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:8px;justify-content:space-between;align-items:center;margin-top:6px';
      const BTN = 'padding:8px 18px;font-size:15px;font-weight:700;font-family:inherit;border-radius:9px;cursor:pointer;min-height:40px;';
      const r = document.createElement('button'); r.type = 'button'; r.textContent = L('bg_resign'); r.className = 'bg1207-resign'; r.style.cssText = BTN + 'border:2px solid #a07850;background:#fbf4e2;color:#2b1d10'; r.onclick = () => askResign(); row.appendChild(r);
      if (g.canPass) { const p = document.createElement('button'); p.type = 'button'; p.textContent = L('bg_pass'); p.className = 'bg1207-pass'; p.style.cssText = BTN + 'border:2px solid #f3d27a;background:#7a2a1a;color:#ffe9b0'; p.onclick = () => { if (st.turn === 0 && !busy) human(PASS); }; row.appendChild(p); }
      else row.appendChild(document.createElement('span'));
      s.body.appendChild(row);
    }
    /* 기권 확인창: 정중앙, 취소 왼쪽 · 기권 오른쪽 */
    function askResign() {
      if (!live || (s.box && s.box.querySelector('.bg1207-ask'))) return;
      const host = s.box || s.body, ov = document.createElement('div'); ov.className = 'bg1207-ask';
      ov.style.cssText = 'position:absolute;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;background:rgba(20,12,6,.55);border-radius:inherit';
      const w = document.createElement('div'); w.style.cssText = 'min-width:260px;max-width:86%;padding:18px 20px;border-radius:12px;background:#f4e8ce;border:2px solid #7a2a1a;box-shadow:0 8px 30px rgba(0,0,0,.45);text-align:center;color:#2b1d10';
      const q = document.createElement('div'); q.style.cssText = 'font-size:17px;font-weight:700;margin-bottom:14px;word-break:keep-all'; q.textContent = L('bm_resign_ask');
      const bs = document.createElement('div'); bs.style.cssText = 'display:flex;gap:12px;justify-content:space-between';
      const B2 = (t, main) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.style.cssText = 'flex:1;padding:9px 16px;font-size:15px;font-weight:700;font-family:inherit;border-radius:9px;cursor:pointer;min-height:42px;border:2px solid ' + (main ? '#f3d27a;background:#7a2a1a;color:#ffe9b0' : '#a07850;background:#fbf4e2;color:#2b1d10'); return b; };
      const no = B2(L('bm_cancel')), yes = B2(L('bg_resign'), true); no.dataset.bg = 'cancel'; yes.dataset.bg = 'resign-yes';
      no.onclick = () => ov.remove(); yes.onclick = () => { ov.remove(); finish(1, 'resign'); };
      bs.append(no, yes); w.append(q, bs); ov.appendChild(w);
      if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
      host.appendChild(ov);
    }
    function human(m) { if (note(0, m) === false) { draw(L('bm_reject')); return; } st = g.play(st, m); ui.sel = -1; ui.dest.clear(); ui.hint.clear(); step(); }
    function onCell(i) {
      if (!live || busy || st.turn !== 0) return;
      const ms = g.moves(st);
      if (g.input === 'place') { if (ms.includes(i)) human(i); return; }
      if (ui.sel >= 0) { const m = ms.find(x => x.f === ui.sel && x.t === i); if (m) { human(m); return; } }
      const from = ms.filter(x => x.f === i);
      ui.sel = from.length ? i : -1; ui.dest = new Set(from.map(x => x.t)); draw();
    }
    function step() {
      if (!live) return;
      const r = g.result(st);
      if (r !== null) { draw(); finish(r); return; }
      const ms = g.moves(st);
      if (st.turn === 0) {
        if (ms.length === 1 && ms[0] === PASS && g.input === 'place' && !g.canPass) { note(0, PASS); st = g.play(st, PASS); step(); return; }
        computeHint(); draw(g.check && g.check(st) ? L('bg_check') : ''); return;
      }
      if (fleeOpp && window.Chase1207 && Chase1207.shouldFlee(key, g, st, fleeOpp)) { draw(); finish('flee'); return; }
      busy = true; if (s.hold) s.hold(true); draw(g.check && g.check(st) ? L('bg_check') : '');
      if (mp && mp.opp) {   // 멀티: 상대 수는 밖에서(가짜 서버·원격). 받은 수가 규칙에 안 맞으면 둘 수 없음(서버 수 검사가 먼저 막음)
        Promise.resolve(mp.opp(st, ply, rec)).then(m => { if (!live) return; busy = false; if (s.hold) s.hold(false); if (m === null || m === undefined) { finish(0, 'opp-left'); return; } if (!g.moves(st).some(x => JSON.stringify(x) === JSON.stringify(m))) { finish(0, 'opp-illegal'); return; } note(1, m); st = g.play(st, m); step(); }, () => { if (live) finish(0, 'opp-left'); });
        return;
      }
      setTimeout(() => { if (!live) return; const m = aiMove(key, st, lv); busy = false; if (s.hold) s.hold(false); if (m === null) { finish(0); return; } st = g.play(st, m); step(); }, AI_START_DELAY);
    }
    step();
  });
}

/* ---------- 놀이판 메뉴 ---------- */
const P = () => (typeof G !== 'undefined' && G ? G.p : null);
const stat = k => { try { return typeof eff === 'function' ? (Number(eff(k)) || 0) : 0; } catch (e) { return 0; } };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// 옛 저장의 걸린 준비금(놓친 도망자 앙갚음)이 상대 상한을 넘으면 상한으로 자른다
function capOldStakes(p) { try { const g = p && p.grudge1207; if (!g) return; const o = OPPS.find(x => x.opp === g.opp); if (o && o.cap && (g.stake || 0) > o.cap) g.stake = o.cap; } catch (e) {} }
/* 12/09 설계7b(사용자 「놀이판에 장기·오목·오델로가 안 보인다」): 12/08 단추 괄호 빼기 때 「대국 (오목·오델로·장기·체스·바둑)」 이 「대국」만 남아
   놀이판 메뉴에서 판 종류가 사라졌음 → 메뉴 단추 아래 설명줄(note)에 5종 이름, 게임 고르기 단추도 이름만 + 괄호 설명은 아래 설명줄로 */
const bgSplit = k => { const full = String(L(ENGINES[k].name)); const m = full.match(/^(.*?)\s*[(（]([^()（）]*)[)）]\s*$/); return m ? { label: m[1], desc: m[2] } : { label: full }; };
const bgOpt = k => bgSplit(k);
const bgNames = () => GAMES.map(k => bgSplit(k).label).join(' · ');
async function boardMenu(pre) {   // pre: 놀이판 목록에서 바로 고른 판 이름(오목 등) — 있으면 「판 고르기」를 건너뜀
  const p = P(); if (!p || !MG()) return;
  capOldStakes(p);
  let s = MG().session({ title: L('bg_title') + (GAMES.includes(pre) ? ' · ' + bgSplit(pre).label : '') }); if (!s) return;
  const gi = GAMES.includes(pre) ? GAMES.indexOf(pre) : await MG().choice(s, { text: L('bg_pick_game'), options: GAMES.map(k => bgOpt(k)) });
  if (gi === null) { s.close(); return; }
  let key = GAMES[gi];
  if (key === 'baduk') {   // 12/11 설계2: 바둑 판 크기 9·13·19
    const zi = await MG().choice(s, { text: L('bg_pick_size'), options: GO_SIZES.map(n => ({ label: n + '×' + n })) });
    if (zi === null) { s.close(); return; }
    if (GO_SIZES[zi] !== 9) key = 'baduk' + GO_SIZES[zi];
  }
  const mi = await MG().choice(s, { text: L('bg_pick_mode'), options: [{ label: L('m_tutor') }, { label: L('m_stake') }] });
  if (mi === null) { s.close(); return; }
  let tutor = null, opp = null, stake = 0;
  if (mi === 0) {
    const ti = await MG().choice(s, { text: L('bg_pick_tutor'), options: TUTORS.map(t => ({ label: L(t.label), desc: L('bt_fee', { c: t.fee, q: L(t.q) }) })) });
    if (ti === null) { s.close(); return; }
    tutor = TUTORS[ti];
    if ((p.money || 0) < tutor.fee) { s.close(); await say(L('no_money', { c: tutor.fee })); return; }
  } else {
    const oi = await MG().choice(s, { text: L('bg_pick_opp'), options: OPPS.map(o => ({ label: L(o.label), desc: L('opp_d', { g: o.grow, m: o.pay }) })) });
    if (oi === null) { s.close(); return; }
    opp = OPPS[oi];
    const can = STAKES.filter(v => v <= (p.money || 0) && v <= (opp.cap || Infinity));
    if (!can.length) { s.close(); await say(L('bg_nostake')); return; }
    const si = await MG().choice(s, { text: L('bg_pick_stake', { m: p.money }), options: can.map(v => ({ label: L('bg_stake', { s: v }) })) });
    if (si === null) { s.close(); return; }
    stake = can[si];
  }
  s.close();
  if (typeof useDay === 'function' && !(await useDay(STA))) return;
  if (tutor) p.money -= tutor.fee;
  s = MG().session({ title: L('bg_title') + ' · ' + (ENGINES[key].size && ENGINES[key].size !== 9 ? bgSplit('baduk').label + ' · ' + ENGINES[key].size + '×' + ENGINES[key].size : L(ENGINES[key].name)), opp: tutor ? 'tutor' : opp.opp });
  const lv = tutor ? tutor.opp : OPPS.indexOf(opp);
  if (!tutor && s && window.Chase1207) { const gn = Chase1207.grudgeNote(opp.opp); if (gn) { MG().bubble(s, gn, opp.opp); } }
  const r = s ? await playGame(s, key, lv, tutor ? tutor.hint : 0, tutor ? null : opp.opp) : null;
  let res = r ? r.result : null;
  if (res === 'flee' && window.Chase1207) {
    if (s) s.close();
    const c = await Chase1207.run({ opp: opp.opp, name: L(opp.label), stake });
    if (G.news) G.news.push(L(c.caught ? 'bg_win' : 'bg_lose'));
    await bgSpend();
    return;
  }
  if (res === null) { const target = tutor ? OPPS[tutor.opp].target : opp.target; res = Math.random() < clamp(0.5 + (stat('tac') - target) / AUTO_SPREAD, AUTO_MIN, AUTO_MAX) ? 0 : 1; }
  const head = L(res === 'draw' ? 'bg_draw' : res === 0 ? 'bg_win' : 'bg_lose');
  const lines = [];
  let g = 0;
  if (tutor) { g = tutor.grow * (res === 0 ? 1 : TUTOR_GROW_LOSS); lines.push(L('bg_tutor_done')); }
  else {
    if (res === 0) { const won = Math.round(stake * opp.pay); p.money += won; g = opp.grow; lines.push(L('bg_won_money', { n: won })); }
    else if (res === 1) { p.money -= stake; g = opp.grow * STAKE_GROW_LOSS; lines.push(L('bg_lost_money', { n: stake })); }
  }
  if (r && r.score) lines.push(r.score);
  if (s) { await MG().result(s, { head, lines }); s.close(); }
  if (g && typeof grow === 'function') grow('tac', g);
  if (G.news) G.news.push(head + ' ' + lines.join(' · '));
  await bgSpend();
}
/* 12/11 설계2(오너): 놀이판 목록에서 다섯 판은 도박 칸(홀짝·투자)과 줄을 띄워 「대국」 묶음 제목 아래 모으고, 아이콘은 賭 대신 棋.
   목록은 게임 창(#win .acts)과 웹 건물 화면(bldvid.js #tvn .menu .sign, #win 칸과 같은 순서) 두 곳 — 그려진 뒤 이름표·제목만 붙인다(누르는 길은 그대로). */
let LAST_GAMBLE = null, LAST_GAMBLE_T = 0;
const BG_CSS = '.bg1207-bubslot{flex:none;max-width:46%}.bg1207-bubslot:empty{display:none}.bg1207-bubslot .mg1207-bubble{position:static!important;max-width:100%!important;padding:4px 10px!important;font-size:13px!important}.bg1207-bubslot .mg1207-bubble canvas{width:34px!important;height:42px!important}'
  + '#win .acts .bg1207-hd{margin:14px 0 4px;padding:3px 10px;font-weight:700;font-size:15px;color:#5a3417;border-bottom:2px solid #b8945f;letter-spacing:.08em}'
  + '#tvn .menu .bg1207-hd{flex:none;align-self:stretch;margin-top:2.2vh;padding:4px 10px;text-align:center;font-weight:700;font-size:15px;color:#ffe8b8;background:rgba(43,26,16,.86);border:1px solid #c9a24a;border-radius:6px;letter-spacing:.12em}'
  + '#tvn .sign.bg1207-sign .hj{background:#1f3a5a;color:#f3e6c2}'
  + '@media (max-width:700px){#tvn .menu .bg1207-hd{flex-basis:100%;margin-top:6px}}'
  + '@media (min-width:701px){#tvn .menu{top:max(9%,52px)!important}}';   // 건물 목록이 머리 띠(42px) 아래에서 시작(낮은 화면에서 9% 가 띠보다 위였음)
function bgCss() { if (document.getElementById('bg1207-css')) return; const st = document.createElement('style'); st.id = 'bg1207-css'; st.textContent = BG_CSS; (document.head || document.documentElement).appendChild(st); }
function bgIsBoard(b) { const A = LAST_GAMBLE, a = A && A[+b.dataset.i]; return !!(a && a.bg1207 && ((b.querySelector('span') || b).textContent || '').trim() === String(a.l).trim()); }
function bgHead() { const d = document.createElement('div'); d.className = 'bg1207-hd'; d.setAttribute('role', 'heading'); d.textContent = L('bg_btn'); return d; }
function bgDecorate() {
  if (!LAST_GAMBLE || performance.now() - LAST_GAMBLE_T > 8000) return;
  const w = document.getElementById('win'); if (!w) return;
  const acts = [...w.querySelectorAll('.acts > .act')], bd = acts.filter(bgIsBoard); if (!bd.length) return;
  bgCss();
  if (!w.querySelector('.acts > .bg1207-hd')) {
    bd.forEach(b => b.classList.add('bg1207-act')); bd[0].before(bgHead());
    // 낮은 화면(체험판 옆 창): 위 그림 띠가 자리를 다 먹어 첫 칸이 반쯤 잘리면 스크롤 시작을 첫 칸으로 내림
    const body = w.querySelector('.win-body'), a0 = w.querySelector('.acts > .act');
    if (body && a0 && !w.hidden) { const rb = body.getBoundingClientRect(), ra = a0.getBoundingClientRect(); if (rb.height && ra.bottom > rb.bottom - 4) body.scrollTop += Math.max(0, ra.top - rb.top - 8); }
  }
  const menu = document.querySelector('#tvn .menu');
  if (menu && !menu.querySelector('.bg1207-hd')) {
    const labs = new Set(bd.map(b => ((b.querySelector('span') || b).textContent || '').trim()));   // 간판 = 「.hj 글자 + 이름 + small」, 일꾼 칸 등 다른 간판도 섞이므로 이름으로 맞춤
    const nameOf = sg => [...sg.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim();
    let first = null;
    [...menu.querySelectorAll(':scope > .sign:not(.exit)')].forEach(sg => { if (!labs.has(nameOf(sg))) return; sg.classList.add('bg1207-sign'); const hj = sg.querySelector('.hj'); if (hj) hj.textContent = '棋'; if (!first) first = sg; });
    if (first) first.before(bgHead());
  }
}
let bgRaf = 0;
function bgWatch() { try { new MutationObserver(() => { if (bgRaf || !LAST_GAMBLE) return; bgRaf = requestAnimationFrame(() => { bgRaf = 0; try { bgDecorate(); } catch (e) { } }); }).observe(document.body || document.documentElement, { childList: true, subtree: true }); } catch (e) { } }
if (document.body) bgWatch(); else window.addEventListener('DOMContentLoaded', bgWatch);
function install() {
  if (typeof bActions !== 'function' || bActions.__bg1207) return false;
  const _ba = bActions;
  /* 12/11 설계2(오너 「장기·오목·오델로·바둑이 안 보인다」 두 번째): 「대국」 한 칸 + 작은 설명줄로는 판 이름이 안 보임 →
     놀이판 목록에 다섯 판을 각각 이름으로 한 칸씩(한 줄짜리, 「홀짝」 바로 아래 — 웹·체험판 첫 화면에서 다섯 이름이 스크롤 없이 보이게). 이름은 있는 글 키 g_* 의 괄호 앞 부분(26개 언어 그대로) */
  const w = function (id, c) { const A = _ba.apply(this, arguments) || []; try { if (id === 'gamble' && G && G.p) { const E = GAMES.map(k => ({ l: bgSplit(k).label, fn: () => boardMenu(k), bg1207: k })), hj = A.findIndex(a => a && !a.dis); A.splice(hj >= 0 ? hj + 1 : 0, 0, ...E); LAST_GAMBLE = A; LAST_GAMBLE_T = performance.now(); } } catch (e) {} return A; };
  w.__bg1207 = true; bActions = w; return true;
}
window.Board1207 = { ENGINES, search, aiMove, aiMoveSeeded, mulberry32, PASS, playGame, boardMenu, TUTORS, OPPS, STAKES, LEVEL, GAMES };
if (!install()) window.addEventListener('load', install);
})();
