/* ==== vsgames1211.js — 대전 종목 목록(공통) · A8 싱글 전용 규칙 (12/11 설계2 공통시스템 코딩 1차 2단계 · 공통시스템_설계서.md 10절) ====
   - 대전 미니게임 고르기 화면(경기녹화_비석_공통.md 9-1, 비석 정중앙)과 짝짓기·순위표는 이 목록만 씀.
   - A8 싱글 전용 4종(장터 흥정·과거·무과 시험·사냥터)은 목록에 넣지 않음 — add() 가 거절. 무과 시험 안의 활쏘기·조총도 싱글.
   - 지금은 목록 데이터와 규칙만(고르기 화면은 비석 단계에서 만듦). 글 키는 각 종목 파일 것을 씀.
   - 브라우저: window.VsGames1211 · node: module.exports */
(function (root) {
'use strict';
/* 싱글 전용(10절 표, 파일 확인함) — 대전 목록 금지 */
const SINGLE_ONLY = [
  { id: 'market_haggle', file: 'mgmarket1208.js', note: '장터 흥정' },
  { id: 'gwageo', file: 'gwageo1207.js', note: '과거' },
  { id: 'mugwa', file: 'minigame1207.js', note: '무과 시험 · 안의 활쏘기·조총 포함' },
  { id: 'hunt', file: 'wildhunt1207.js', note: '사냥터' }
];
const BANNED = new Set(SINGLE_ONLY.map(x => x.id).concat(['mugwa_bow', 'mugwa_gun', 'wildhunt', 'haggle']));
/* 대전 종목(설계서·각 종목 설계서 기준). game = 짝짓기 칸 이름(matchq1211.js samePool) · 종목·모드마다 실력 점수 따로(2절) */
const LIST = [];
function add(e) { if (!e || !e.id || BANNED.has(e.id)) return false; if (LIST.some(x => x.id === e.id)) return false; LIST.push(e); return true; }
[
  { id: 'labvs1211:balance', group: 'labvs', usesSave: false, file: 'labvs1211.js' },
  { id: 'labvs1211:collapse', group: 'labvs', usesSave: true, file: 'labvs1211.js' },   // 본편 저장 데이터 → 치트 꼬리표 저장 막힘(5-5)
  { id: 'fist1211', group: 'fist', usesSave: false, file: 'fist1211.js' },
  { id: 'seokjeon:captain', group: 'seokjeon', usesSave: false, file: 'seokjeon1211.js' },
  { id: 'seokjeon:3v3', group: 'seokjeon', usesSave: false, file: 'seokjeon1211.js' },
  { id: 'seungyeong', group: 'seungyeong', usesSave: false, file: 'mgyuram1208.js' },
  { id: 'board:omok', group: 'board', usesSave: false, file: 'board1207.js' },
  { id: 'board:othello', group: 'board', usesSave: false, file: 'board1207.js' },
  { id: 'board:janggi', group: 'board', usesSave: false, file: 'board1207.js' },
  { id: 'board:chess', group: 'board', usesSave: false, file: 'board1207.js' },
  { id: 'board:baduk9', group: 'board', usesSave: false, file: 'board1207.js' }
].forEach(add);
const isVsGame = id => LIST.some(x => x.id === id);
const isSingleOnly = id => BANNED.has(id);
const API = { LIST, SINGLE_ONLY, add, isVsGame, isSingleOnly, ids: () => LIST.map(x => x.id) };
if (typeof module !== 'undefined' && module.exports) module.exports = API;
if (root && !root.VsGames1211) root.VsGames1211 = API;
})(typeof window !== 'undefined' ? window : null);
