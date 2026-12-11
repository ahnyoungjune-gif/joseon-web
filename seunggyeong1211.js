/* seunggyeong1211.js — 승경도 규칙 엔진(공통 12절 5단계 · 승경도_설계서.md 2·3·4·5·8절)
   - 그림·소리 없음. 브라우저 window.SG1211 · node module.exports(단위 시험·서버 Worker 같은 파일)
   - 윤목: mulberry32(판 시드 + 굴림 번호) → 1~5(4절). 같은 시드 + 같은 탄핵 고름 + 같은 차례 시각 = 같은 판(리플레이·Unity 같은 규칙)
   - 규칙은 설계 부록 계산기 `승경도_판길이_계산.py`와 한 줄씩 같게(판 길이 증명이 이 엔진에도 맞도록)
   - 칸 이름 글은 mgyuram1208.js TX(sg_c_*)에 있음 — 여기는 id만 */
(function (root) {
'use strict';
/* 칸: id → [단, 종류, {3,4,5 → 칸}, 쪽]  종류 n 보통 · ys 사헌부·사간원(양사법) · ed 승정원(은대법) · dw 도원수 · sj 우·좌의정(성은) · top 영의정
   쪽: k 경직 · w 외직 · m 무관 */
const C = {
  gunjol: [0, 'n', { 3: 'gwongwan', 4: 'gwongwan', 5: 'chambong' }, 'm'],
  chambong: [1, 'n', { 3: 'hyeongam', 4: 'jwarang', 5: 'jeongeon' }, 'k'],
  bongsa: [1, 'n', { 3: 'hyeongam', 4: 'gamchal', 5: 'jeongeon' }, 'k'],
  gwongwan: [1, 'n', { 3: 'gamchal', 4: 'gamchal', 5: 'hyeongam' }, 'm'],
  jeongeon: [2, 'ys', { 4: 'heonnap', 5: 'jipyeong' }, 'k'],
  gamchal: [2, 'n', { 3: 'hyeollyeong', 4: 'jeongnang', 5: 'jipyeong' }, 'k'],
  jwarang: [2, 'n', { 3: 'pangwan', 4: 'jeongnang', 5: 'jipyeong' }, 'k'],
  hyeongam: [2, 'n', { 3: 'pangwan', 4: 'hyeollyeong', 5: 'jeongnang' }, 'w'],
  jeongnang: [3, 'n', { 3: 'gunsu', 4: 'jangnyeong', 5: 'jangnyeong' }, 'k'],
  jipyeong: [3, 'ys', { 4: 'jangnyeong', 5: 'jangnyeong' }, 'k'],
  heonnap: [3, 'ys', { 4: 'gunsu', 5: 'jangnyeong' }, 'k'],
  hyeollyeong: [3, 'n', { 3: 'gunsu', 4: 'gunsu', 5: 'manho' }, 'w'],
  pangwan: [3, 'n', { 3: 'gunsu', 4: 'gunsu', 5: 'jangnyeong' }, 'w'],
  jangnyeong: [4, 'ys', { 4: 'jibui', 5: 'sagan' }, 'k'],
  gunsu: [4, 'n', { 3: 'dohobusa', 4: 'dohobusa', 5: 'cheomjeoljesa' }, 'w'],
  manho: [4, 'n', { 3: 'cheomjeoljesa', 4: 'cheomjeoljesa', 5: 'dohobusa' }, 'm'],
  jibui: [5, 'ys', { 4: 'chamui', 5: 'seungji' }, 'k'],
  sagan: [5, 'ys', { 4: 'daesagan', 5: 'seungji' }, 'k'],
  dohobusa: [5, 'n', { 3: 'moksa', 4: 'moksa', 5: 'chamui' }, 'w'],
  cheomjeoljesa: [5, 'n', { 3: 'moksa', 4: 'moksa', 5: 'chamui' }, 'm'],
  seungji: [6, 'ed', { 3: 'champan', 4: 'champan', 5: 'daesaheon' }, 'k'],
  chamui: [6, 'n', { 3: 'gwanchalsa', 4: 'champan', 5: 'daesaheon' }, 'k'],
  daesagan: [6, 'ys', { 4: 'champan', 5: 'daesaheon' }, 'k'],
  moksa: [6, 'n', { 3: 'gwanchalsa', 4: 'gwanchalsa', 5: 'byeongma' }, 'w'],
  champan: [7, 'n', { 3: 'panseo', 4: 'panseo', 5: 'panseo' }, 'k'],
  daesaheon: [7, 'ys', { 4: 'panseo', 5: 'panseo' }, 'k'],
  gwanchalsa: [7, 'n', { 3: 'panseo', 4: 'panseo', 5: 'dowonsu' }, 'w'],
  byeongma: [7, 'n', { 3: 'dowonsu', 4: 'dowonsu', 5: 'panseo' }, 'm'],
  panseo: [8, 'n', { 3: 'jwachanseong', 4: 'jwachanseong', 5: 'jwachanseong' }, 'k'],
  dowonsu: [8, 'dw', { 3: 'jwachanseong', 4: 'jwachanseong' }, 'm'],
  jwachanseong: [9, 'n', { 3: 'uuijeong', 4: 'uuijeong', 5: 'uuijeong' }, 'k'],
  uuijeong: [10, 'sj', { 3: 'jwauijeong', 4: 'jwauijeong', 5: 'jwauijeong' }, 'k'],
  jwauijeong: [11, 'sj', { 3: 'yeonguijeong', 4: 'yeonguijeong', 5: 'yeonguijeong' }, 'k'],
  yeonguijeong: [12, 'top', {}, 'k']
};
const IDS = Object.keys(C);
/* 품계(칸 풍선·판 옆 띠). 단 0 군졸은 품계 없음 */
const PUM = { gunjol: '', chambong: 'j9', bongsa: 'j8', gwongwan: 'j9', jeongeon: 'p6', gamchal: 'p6', jwarang: 'p6', hyeongam: 'j6', jeongnang: 'p5', jipyeong: 'p5', heonnap: 'p5', hyeollyeong: 'j5', pangwan: 'j5', jangnyeong: 'p4', gunsu: 'j4', manho: 'j4', jibui: 'j3', sagan: 'j3', dohobusa: 'j3', cheomjeoljesa: 'j3', seungji: 'p3', chamui: 'p3', daesagan: 'p3', moksa: 'p3', champan: 'j2', daesaheon: 'j2', gwanchalsa: 'j2', byeongma: 'j2', panseo: 'p2', dowonsu: 'p2', jwachanseong: 'j1', uuijeong: 'p1', jwauijeong: 'p1', yeonguijeong: 'p1' };
const ORIGIN = { 5: 'mungwa', 4: 'mugwa', 3: 'euniil', 2: 'namhaeng', 1: 'gunjol' };       // 출신 굴림(5 문과 · 4 무과 · 3 은일 · 2 남행 · 1 군졸)
const START = { 5: 'bongsa', 4: 'gwongwan', 3: 'bongsa', 2: 'chambong', 1: 'gunjol' };
const ORIGIN_COL = { mungwa: '#c0392b', mugwa: '#2f6fd6', namhaeng: '#e3b62b', gunjol: '#f4f1e8', euniil: '#e3b62b' };   // 말 색[E] · 은일은 노란 바탕에 붉은 테
const DANGHA = 5;                       // 단 5(종3품) 이하 = 당하관
const FLOOR = 120, CAP = 285;           // 치사는 2분 뒤부터 · 4분 45초면 끝
const T_HUMAN = 3.0, T_AI = 2.0;        // 계산기 가정(한 차례 시간)

function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const roll = (seed, n) => 1 + Math.floor(mulberry32((seed + n) >>> 0)() * 5);
const dan = id => (C[id] ? C[id][0] : -1);

/* 판 만들기: seats = [{ name, ai, lv }] 4자리 */
function create(seed, seats) {
  return { seed: seed >>> 0, n: 0, turn: 0, P: seats.map((s, i) => ({ i, name: s.name, ai: !!s.ai, lv: s.lv | 0, origin: null, c: 'yuhak', st: 'n', p1: false, skip: 0, back: null, gong: 0, rolls: 0, danAt: 0, outAt: 0 })), ev: { pajik: 0, yubae: 0, sayak: 0, tanhaek: 0, eundae: 0, seongeun: 0, chisa_wait: 0 }, log: [], over: null, outN: 0 };
}
const alive = p => p.st !== 'out' && p.st !== 'done';
function setCell(S, p, id) { if (dan(id) > dan(p.c)) p.danAt = S.turn; p.c = id; }

/* 한 사람 한 차례. t = 판 시작에서 흐른 초(치사 2분 막기). 돌려줌: 일어난 일 { k, i, r, from, to, ... }
   k = origin · up · stay · warn · pajik · yubae · sayak · bokjik · bangmyeon · tanhaek(need: 고를 상대) · eundae · seongeun · chisa · chisa_wait · skip · out */
function turn(S, i, t) {
  const p = S.P[i]; S.turn++;
  const E = o => { o.i = i; o.turn = S.turn; o.t = Math.round(t * 10) / 10; S.log.push(o); return o; };
  if (!alive(p)) return E({ k: 'out' });
  if (p.skip) { p.skip--; return E({ k: 'skip' }); }
  const r = roll(S.seed, S.n++); p.rolls++;
  if (!p.origin) { p.origin = ORIGIN[r]; const to = START[r]; p.c = to; p.danAt = S.turn; return E({ k: 'origin', r, origin: p.origin, to }); }
  const from = p.c;
  if (p.st === 'pajik') {
    if (r >= 4) { p.st = 'n'; p.c = p.back; return E({ k: 'bokjik', r, to: p.c }); }
    if (r === 1) { p.st = 'yubae'; S.ev.yubae++; return E({ k: 'yubae', r }); }
    return E({ k: 'stay', r, st: 'pajik' });
  }
  if (p.st === 'yubae') {
    if (r === 5) { p.st = 'n'; p.c = p.back; return E({ k: 'bokjik', r, to: p.c }); }
    if (r === 3 || r === 4) { p.st = 'pajik'; return E({ k: 'bangmyeon', r }); }
    if (r === 1) { p.st = 'out'; p.outAt = ++S.outN; S.ev.sayak++; return E({ k: 'sayak', r }); }
    return E({ k: 'stay', r, st: 'yubae' });
  }
  if (r === 1) {
    if (p.p1) { p.back = p.c; p.st = 'pajik'; p.p1 = false; S.ev.pajik++; return E({ k: 'pajik', r, from }); }
    p.p1 = true; return E({ k: 'warn', r });
  }
  p.p1 = false;
  const [, kind, mv] = C[p.c];
  if (kind === 'ys' && r === 3) return E({ k: 'stay', r });
  if (kind === 'ys' && r === 2) {
    const cand = S.P.filter(q => q.i !== i && alive(q) && q.st === 'n').map(q => q.i);
    return E({ k: 'tanhaek', r, need: cand.length ? cand : null });
  }
  if (kind === 'ed' && r === 2) {
    const pay = []; for (const q of S.P) if (q.i !== i && alive(q) && dan(q.c) <= DANGHA && q.origin) { q.gong--; p.gong++; pay.push(q.i); }
    S.ev.eundae++; return E({ k: 'eundae', r, pay });
  }
  if ((kind === 'dw' && r === 5) || (kind === 'top' && r >= 3)) {
    if (t < FLOOR) { S.ev.chisa_wait++; return E({ k: 'chisa_wait', r }); }
    p.st = 'done'; S.over = { how: 'chisa', winner: i, t }; return E({ k: 'chisa', r, from });
  }
  if (kind === 'sj' && r === 2) { setCell(S, p, 'yeonguijeong'); S.ev.seongeun++; return E({ k: 'seongeun', r, from, to: p.c }); }
  if (mv[r]) { setCell(S, p, mv[r]); return E({ k: 'up', r, from, to: p.c }); }
  return E({ k: 'stay', r });
}
/* 탄핵 적용(사람이 골랐거나 AI 가 고른 상대) */
function tanhaek(S, i, target) {
  const q = S.P[target]; if (!q || target === i || !alive(q)) return false;
  q.skip = 1; S.ev.tanhaek++; const last = S.log[S.log.length - 1]; if (last && last.k === 'tanhaek' && last.i === i) last.target = target; return true;
}
/* 탄핵 대상: 0 하수 무작위 · 1 중수 단 가장 높은 · 2 고수 봉조하에 가장 가까운(영의정·도원수 > 단 > 공), 2분 전에는 파직 경고 받은 상대를 피함
   기본(사람이 시간 안에 안 고름 · 계산기) = 단 가장 높은 */
function aiPick(S, i, lv, cand, t) {
  if (!cand || !cand.length) return -1;
  const P = S.P;
  if (lv === 0) { const r = mulberry32((S.seed ^ 0x9e3779b9) + S.turn)(); return cand[Math.floor(r * cand.length)]; }
  let c = cand.slice();
  if (lv >= 2) {
    if (t < FLOOR) { const c2 = c.filter(j => !P[j].p1); if (c2.length) c = c2; }
    const near = j => (P[j].c === 'yeonguijeong' || P[j].c === 'dowonsu' ? 100 : 0) + dan(P[j].c) * 10 + Math.max(-9, Math.min(9, P[j].gong)) * 0.1;
    return c.reduce((a, j) => near(j) > near(a) ? j : a, c[0]);
  }
  return c.reduce((a, j) => dan(P[j].c) > dan(P[a].c) ? j : a, c[0]);
}
/* 순위(2절 11번): 봉조하 맨 위 → 단 높은 순(파직 −1 · 유배 −2) → 공 많은 순 → 그 단에 먼저 오른 순. 사약은 맨 아래(먼저 탈락한 쪽이 더 아래) */
function effDan(p) {
  if (p.st === 'done') return 1000;
  if (p.st === 'out') return -1000 + p.outAt;
  const d = dan(p.st === 'n' ? p.c : p.back);
  return p.st === 'pajik' ? d - 1 : p.st === 'yubae' ? d - 2 : d;
}
function rank(S) {
  const a = S.P.slice().sort((x, y) => effDan(y) - effDan(x) || (x.st === 'out' ? 0 : y.gong - x.gong) || x.danAt - y.danAt || x.i - y.i);
  return a.map((p, k) => ({ i: p.i, place: k + 1, dan: effDan(p), gong: p.gong, st: p.st, c: p.c }));
}
const allOut = S => S.P.every(p => p.st === 'out');

/* 자동 판(시험·계산기 대조): humans = 앞자리 사람 수(차례 시간만 다름, 탄핵은 기본 고름) */
function simulate(seed, o) {
  o = o || {}; const n = o.n || 4, humans = o.humans == null ? 1 : o.humans, tH = o.tH || T_HUMAN, tA = o.tA || T_AI;
  const S = create(seed, Array.from({ length: n }, (_, i) => ({ name: 'P' + i, ai: i >= humans, lv: o.lv == null ? 1 : o.lv })));
  const tt = i => (i < humans ? tH : tA);
  let t = 0;
  for (let i = 0; i < n; i++) { t += tt(i); turn(S, i, t); }           // 출신 굴림 한 바퀴
  for (;;) {
    for (let i = 0; i < n; i++) {
      if (!alive(S.P[i])) continue;
      t += tt(i);
      if (t >= CAP) { S.over = { how: 'time', t }; return { S, t, how: 'time' }; }
      const e = turn(S, i, t);
      if (e.k === 'tanhaek' && e.need) tanhaek(S, i, S.P[i].ai ? aiPick(S, i, S.P[i].lv, e.need, t) : aiPick(S, i, 1, e.need, t));
      if (S.over) return { S, t, how: 'chisa' };
    }
    if (allOut(S)) { S.over = { how: 'draw', t }; return { S, t, how: 'draw' }; }
  }
}

/* 시간 표시 공통(12/11 master: 「2분 60초」 버그) — 총 초를 먼저 정수로 만든 뒤 분·초로 나눔. mode 'round'(지난 시간) · 'ceil'(남은 시간) */
function mmss(sec, mode) { const t = Math.max(0, mode === 'ceil' ? Math.ceil(sec - 1e-9) : Math.round(sec)); return { m: Math.floor(t / 60), s: t % 60, total: t, text: Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0') }; }
/* 싱글 정산(6절): 참가비는 판 앞에 냄 → 판 뒤 돌려받는 냥. 1등만 판돈(참가비 × 4), 모두 사약이면 참가비 돌려줌, 나머지 0 */
function payout(fee, r) { if (!r) return 0; if (r.draw) return fee; return r.place === 1 ? fee * 4 : 0; }

const API = { mmss, payout, C, IDS, PUM, ORIGIN, START, ORIGIN_COL, DANGHA, FLOOR, CAP, T_HUMAN, T_AI, mulberry32, roll, dan, create, turn, tanhaek, aiPick, rank, effDan, alive, allOut, simulate, v: '1211a' };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.SG1211 = API;
})(typeof window !== 'undefined' ? window : globalThis);
