/* ==== taunt1211_txt.js — 대전 중 정해진 문구(E4) 목록 (12/11 설계2 공통시스템 코딩 1차 3단계 · 공통시스템_설계서.md 7절 E4) ====
   - 사극풍 해학 문구만. 욕설·성적 표현 없음. 자유 입력 없음 — 서버로는 문구 번호만 보냄(공통 16-1).
   - B3 「대기실 전용 도발 문구」와 같은 틀: 항목마다 where = 'match'(대전 중) · 'lobby'(대기실 전용), unlock = 해금 조건 자리(지금은 모두 처음부터).
   - 장구·북 추임새 소리는 그림봇 의뢰 10번이 오면 sfx 자리에 — 지금은 글만(소리 0).
   - 글 26개 언어 파이프(ko·en, 나머지 24칸 영어).
   - 브라우저: window.Taunt1211 · node: module.exports */
(function (root) {
'use strict';
const P2 = (ko, en) => [ko, en].concat(Array(24).fill(en)).join('|');
const TXT = {
  'tn.btn': P2('문구', 'Phrase'),
  'tn.title': P2('정해진 문구', 'Set phrases'),
  'tn.cancel': P2('닫기', 'Close'),
  'tn.1': P2('네 놈 활솜씨가 엿장수 가위질만 못하구나!', "Your archery is worse than a taffy seller's scissors!"),
  'tn.2': P2('과연 병조판서감이로다!', 'Truly fit to be Minister of War!'),
  'tn.3': P2('한 수 배워 갑니다.', 'A lesson well learned.'),
  'tn.4': P2('아직 끝나지 않았소!', 'It is not over yet!'),
  'tn.5': P2('이 몸이 바로 장원감이오!', 'Behold the top of the class!'),
  'tn.6': P2('허허, 오늘 바람이 매섭구먼.', 'Ho ho, the wind is fierce today.'),
  'tn.7': P2('좋은 싸움이었소.', 'A fine fight.'),
  'tn.8': P2('얼씨구 좋다!', 'Eolssigu, wonderful!')
};
const LIST = [1, 2, 3, 4, 5, 6, 7, 8].map(n => ({ n, where: 'match', unlock: null, sfx: null }));
const COOL_SEC = 5;   // 한 사람이 5초에 한 번만
const LANGS = () => (root && root.TJ_LANG_ORDER1210) || ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar', 'hi', 'ms', 'nl', 'sv', 'cs', 'hu', 'fil', 'ro'];
const lang = () => { try { return (root && root.LANG) || ((location.pathname.match(/index_([A-Za-z-]+)\.html/) || [])[1]) || 'ko'; } catch (e) { return 'ko'; } };
function L(k) { const row = TXT[k]; if (!row) return k; const a = row.split('|'); return a[Math.max(0, LANGS().indexOf(lang()))] || a[1] || a[0]; }
const API = { TXT, LIST, COOL_SEC, L, text: n => L('tn.' + n), valid: n => LIST.some(x => x.n === n) };
if (typeof module !== 'undefined' && module.exports) module.exports = API;
if (root && !root.Taunt1211) root.Taunt1211 = API;
})(typeof window !== 'undefined' ? window : null);
