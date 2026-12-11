/* ==== matchq1211.js — 대전 짝짓기 규칙 공통 틀 (12/11 설계2 공통시스템 코딩 1차 · 공통시스템_설계서.md 2절, 오너 정정 12/11) ====
   - 실력 점수(Elo) 하나로만 짝. 6등급은 이름·외형·순위표에만(짝짓기에 안 씀).
   - 점수 폭: 0초 ±100 → 15초마다 ±100 넓힘 → 45초부터 ±400 상한.
   - 폭이 다른 두 사람: 서로의 폭 안에 둘 다 들 때만 짝. 사람 여러 명 판(3대3)은 팀 평균 점수로 같은 규칙.
   - 따로 나누는 것: 판(android·pc) · 연령판(teen·adult) · 게임 속도 · 종목/모드. 다르면 끝까지 안 잡힘.
   - 서버 없음: 실제 짝짓기는 서버 몫(공통 11절). 이 파일은 규칙(순수 함수) + 가짜 대기열(시험·서버 전 화면용).
   - 브라우저: window.MatchQ1211 · node: module.exports (시험 _tools_labvs1211/common1211_test.js) */
(function (root) {
'use strict';
const START = 100, STEP = 100, EVERY = 15, MAX = 400;

/* 기다린 초 → 점수 폭(±) */
function span(waitSec) { return Math.min(MAX, START + STEP * Math.floor(Math.max(0, waitSec) / EVERY)); }

/* 팀 평균 점수(사람만. AI 병사·AI 자리는 넣지 않음) */
function teamElo(elos) { const a = (elos || []).filter(v => typeof v === 'number' && isFinite(v)); return a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0; }

/* 같은 칸인가: 판·연령판·속도·종목/모드가 모두 같아야 함 */
function samePool(a, b) { return a.platform === b.platform && a.rating === b.rating && a.speed === b.speed && a.game === b.game; }

/* 대기 표 하나: { elo 또는 elos(팀), t0(들어온 때 초), platform, rating, speed, game } */
function eloOf(e) { return Array.isArray(e.elos) ? teamElo(e.elos) : e.elo; }

/* now(초)에 두 대기 표가 짝이 되나 — 서로의 폭 안에 둘 다 */
function canPair(a, b, now) {
  if (!samePool(a, b)) return false;
  const ea = eloOf(a), eb = eloOf(b), d = Math.abs(ea - eb);
  return d <= span(now - a.t0) && d <= span(now - b.t0);
}

/* 대기열에서 me 와 짝이 될 상대 하나 — 점수가 가까운 상대부터(같으면 먼저 온 사람) */
function pick(me, queue, now) {
  let best = null, bd = Infinity;
  for (const e of queue) {
    if (e === me || e.gone || e.t0 > now) continue;
    if (!canPair(me, e, now)) continue;
    const d = Math.abs(eloOf(me) - eloOf(e));
    if (d < bd || (d === bd && best && e.t0 < best.t0)) { best = e; bd = d; }
  }
  return best;
}

/* 가짜 대기열(서버 전): 내 점수 둘레에 가짜 사람을 몇 명 둠. rnd = 0~1 난수 함수 */
function fakeQueue(me, rnd, n) {
  rnd = rnd || Math.random; n = n || 6; const q = [];
  for (let i = 0; i < n; i++) {
    q.push({ elo: Math.round(eloOf(me) + (rnd() * 2 - 1) * 650), t0: me.t0 + Math.floor(rnd() * 70) - 20, platform: me.platform, rating: me.rating, speed: me.speed, game: me.game, fake: 1, name: '' + (1 + Math.floor(rnd() * 90)) });
  }
  return q;
}

const API = { START, STEP, EVERY, MAX, span, teamElo, samePool, canPair, pick, fakeQueue, eloOf };
if (typeof module !== 'undefined' && module.exports) module.exports = API;
if (root) root.MatchQ1211 = API;
})(typeof window !== 'undefined' ? window : null);
