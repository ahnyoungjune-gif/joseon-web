/* ==== fair1211.js — 핵 두 단계 D1 (12/11 설계2 공통시스템 코딩 1차 4단계 · 공통시스템_설계서.md 5-1·5-2) ====
   - 1차(기기 감시): 값 검사 · 시간 비교 · 무결성 자리 → 걸리면 **그 판 무효 + 경고(정중앙)**. 처벌 없음.
     상대 쪽: 잃은 점수 반환 · 얻은 점수 유지(서버 몫 — 기기에서는 내 판만 무효).
   - 경고 누적: 30일 안 3번 → 서버 검토 우선순위만 올림(처벌 없음). 서버 전에는 기기 안 표(localStorage 'fair1211').
   - 확정: 서버 재계산(리플레이를 다시 돌려 결과·확인값이 기기 결과와 어긋남) → 멀티 영구 정지. 운영자 7일 안 확인, 이의 30일 안·7일 안 처리.
     서버가 없으므로 serverVerify 는 같은 계산 함수로 재계산하는 자리(가짜 서버) — 진짜 서버 Worker 도 이 함수를 그대로 씀.
   - 안드로이드 Play Integrity · PC 직접 감시(EAC)는 자리만(integrity 함수 — 붙이면 그것을 씀). 오탐 안내 「화면 녹화·오버레이 프로그램을 끄고 다시 해 보십시오」.
   - 글 ko·en(26개 언어 파이프). 이모지·괄호 없음. 소리 없음. 브라우저 window.Fair1211 · node module.exports */
(function (root) {
'use strict';
const P2 = (ko, en) => [ko, en].concat(Array(24).fill(en)).join('|');
const TXT = {
  'fair.void.title': P2('이 판은 무효가 되었습니다', 'This match has been voided'),
  'fair.void.body': P2('기기 검사에서 맞지 않는 값이 확인되어 이 판을 무효로 했습니다. 순위 점수와 냥은 바뀌지 않으며 처벌은 없습니다.', 'A device check found values that did not add up, so this match was voided. Your rating and nyang are unchanged, and there is no penalty.'),
  'fair.void.tip': P2('화면 녹화·오버레이 프로그램을 끄고 다시 해 보십시오.', 'Please turn off screen recording and overlay programs and try again.'),
  'fair.void.count': P2('최근 30일 경고 {n}번', 'Warnings in the last 30 days: {n}'),
  'fair.ok': P2('확인', 'OK'),
  'fair.ban.title': P2('대전 영구 금지', 'Permanently banned from matches'),   // 12/11 master: 영구를 분명히. 다른 언어는 번역대기_1211.csv
  'fair.ban.body': P2('서버 재계산에서 메모리 수정 또는 속도 조작이 확정되어, 이 계정은 대전·멀티에 영구히 나갈 수 없습니다. 혼자 하기는 됩니다. 잘못 잡혔다면 30일 안에 이의 신청을 하십시오. 7일 안에 처리합니다.', 'Server recalculation confirmed memory editing or speed manipulation, so this account is permanently banned from matches and multiplayer. Single player still works. If this is a mistake, appeal within 30 days. Appeals are handled within 7 days.'),
  'fair.r.void': P2('무효 판', 'Voided match')
};
const LANGS = () => (root && root.TJ_LANG_ORDER1210) || ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar', 'hi', 'ms', 'nl', 'sv', 'cs', 'hu', 'fil', 'ro'];
const lang = () => { try { return (root && root.LANG) || ((location.pathname.match(/index_([A-Za-z-]+)\.html/) || [])[1]) || 'ko'; } catch (e) { return 'ko'; } };
function L(k, o) { const row = TXT[k]; let s; if (!row) s = k; else { const a = row.split('|'); s = a[Math.max(0, LANGS().indexOf(lang()))] || a[1] || a[0]; } if (o) for (const x in o) s = s.split('{' + x + '}').join(o[x]); return s; }

const DAY = 24 * 3600e3, WIN30 = 30 * DAY, REVIEW_AT = 3;

/* 1차 기기 검사. o = { cfg, sideN, cavMax, steps, hz, wallMs, speed, manual, integrity } → { ok, why[] }
   - 값: 병력 합 = sideN, 병과 음수·소수 없음, 균형전 기병 상한, 붕괴전 배율 범위(서버 범위 확인과 같은 값)
   - 시간: 계산 걸음이 실제 흐른 시간 × 속도보다 크게 앞서면(속도핵) — 탭이 뒤로 가면 늦어질 뿐 앞서지 않음. 수동 진행(시험)은 건너뜀
   - 무결성: integrity === 'fail'(Play Integrity·EAC 자리) */
function deviceCheck(o) {
  o = o || {}; const why = [];
  const sides = (o.cfg && o.cfg.sides) || [];
  const me = sides[0] || {};
  const comp = me.comp || [];
  const sum = comp.reduce((a, v) => a + v, 0);
  if (o.sideN && sum !== o.sideN) why.push('value:sum');
  if (comp.some(v => !(v >= 0) || Math.floor(v) !== v)) why.push('value:comp');
  if (o.cfg && o.cfg.mode !== 'collapse' && o.cavMax != null && (comp[4] || 0) > o.cavMax) why.push('value:cav');
  if (me.pow != null && !(me.pow >= 0.5 && me.pow <= 2.5)) why.push('value:pow');
  if (me.job != null && !(me.job >= 1 && me.job <= 1.2)) why.push('value:job');
  if (!o.manual && o.steps != null && o.hz && o.wallMs != null) {
    const simSec = o.steps / o.hz, wallSec = o.wallMs / 1000 * (o.speed || 1);
    if (simSec > wallSec * 1.25 + 2) why.push('time:fast');
  }
  if (o.integrity === 'fail') why.push('integrity');
  return { ok: why.length === 0, why };
}

/* 경고 기록(기기 안 표 — 서버가 생기면 서버 표) */
const lsStore = k => ({ get() { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(v) { try { localStorage.setItem(k, v); } catch (e) { } } });
function makeLog(store, now) {
  store = store || lsStore('fair1211'); now = now || (() => Date.now());
  const load = () => { let d = null; try { d = JSON.parse(store.get() || 'null'); } catch (e) { } d = d || {}; d.warns = d.warns || []; return d; };
  const save = d => store.set(JSON.stringify(d));
  return {
    warn(why, matchId) { const d = load(), t = now(); d.warns.push({ at: t, why: (why || []).join(','), m: matchId || '' }); d.warns = d.warns.filter(w => t - w.at < 365 * DAY); const n = d.warns.filter(w => t - w.at < WIN30).length; if (n >= REVIEW_AT) d.review = t; save(d); return { n, review: n >= REVIEW_AT, banned: !!d.banned }; },
    count30() { const d = load(), t = now(); return d.warns.filter(w => t - w.at < WIN30).length; },
    review() { return !!load().review; },
    banned() { return !!load().banned; },
    ban(reason) { const d = load(); d.banned = { at: now(), reason: reason || 'server-recalc', appealUntil: now() + WIN30 }; save(d); return d.banned; },
    unban() { const d = load(); delete d.banned; save(d); }   // 이의 받아들임(오탐)
  };
}

/* 확정 단계(가짜 서버): 리플레이를 같은 계산으로 다시 돌려 기기가 보낸 결과와 비교. replayFn(cfg, inputs) → { result, hash } */
function serverVerify(replay, replayFn, log) {
  const r = replayFn(replay.cfg, replay.inputs || []);
  const same = !!r && r.hash === replay.hash && JSON.stringify(r.result) === JSON.stringify(replay.res);
  if (!same && log) log.ban('server-recalc');
  return { ok: same, banned: !same, server: r ? { hash: r.hash, result: r.result } : null };
}

const API = { TXT, L, deviceCheck, makeLog, serverVerify, WIN30, REVIEW_AT };
API.log = makeLog();
if (typeof module !== 'undefined' && module.exports) module.exports = API;
if (root && !root.Fair1211) root.Fair1211 = API;
})(typeof window !== 'undefined' ? window : null);
