/* ==== ainpc1211.js — AI 상대 세 사람(E2) · 공통 (12/11 설계2 공통시스템 코딩 1차 3단계 · 공통시스템_설계서.md 7절 E2) ====
   - 하수 = 주막 술꾼 춘삼 · 중수 = 훈련원 교관 박첨지 · 고수 = 암행어사 이몽룡. 「AI」 표시는 그대로: 「AI · 고수 · 암행어사 이몽룡」.
   - 대사: 시작 기합 · 앞설 때 추임새. 소리는 그림봇 의뢰 7번(기합·추임새 음성)이 오면 voice 자리에 붙임 — 지금은 글만(소리 0).
   - 초상: 그림봇 의뢰 7번 대기 — 그림이 오면 PORTRAIT 자리에 파일 이름만 넣음.
   - 같은 세 사람을 전투실험실·석전·대국·승경도 AI 에 씀. 글 26개 언어 파이프(ko·en, 나머지 24칸 영어).
   - 브라우저: window.AINpc1211 · node: module.exports */
(function (root) {
'use strict';
const P2 = (ko, en) => [ko, en].concat(Array(24).fill(en)).join('|');
const TXT = {
  'npc.0': P2('주막 술꾼 춘삼', 'Chunsam the tavern drinker'),
  'npc.1': P2('훈련원 교관 박첨지', 'Instructor Bak of the training hall'),
  'npc.2': P2('암행어사 이몽룡', 'Secret inspector Yi Mongryong'),
  'npc.lv.0': P2('하수', 'Novice'), 'npc.lv.1': P2('중수', 'Skilled'), 'npc.lv.2': P2('고수', 'Master'),
  'npc.tag': P2('AI · {l} · {n}', 'AI · {l} · {n}'),
  'npc.start.0': P2('어이쿠, 한잔 걸치고 나왔더니 다리가 휘청이네! 자, 덤벼 보시게!', 'Whoa, one drink too many and my legs wobble! Come on then!'),
  'npc.start.1': P2('대열을 흐트러뜨리지 마라! 훈련원 교관이 직접 보겠다!', 'Keep your ranks! The training hall instructor is watching!'),
  'npc.start.2': P2('한 수 배워 보시게!', 'Come, learn a thing or two!'),
  'npc.cheer.0': P2('얼씨구! 술기운이 오른다!', 'Eolssigu! The wine is kicking in!'),
  'npc.cheer.1': P2('좋다! 대열이 살아 있구나!', 'Good! The ranks hold!'),
  'npc.cheer.2': P2('옳거니! 암행어사 출두요!', 'Just so! The secret inspector arrives!')
};
const PORTRAIT = ['', '', ''];   // 그림봇 의뢰 7번 — 파일이 오면 이름만
const LANGS = () => (root && root.TJ_LANG_ORDER1210) || ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar', 'hi', 'ms', 'nl', 'sv', 'cs', 'hu', 'fil', 'ro'];
const lang = () => { try { return (root && root.LANG) || ((location.pathname.match(/index_([A-Za-z-]+)\.html/) || [])[1]) || 'ko'; } catch (e) { return 'ko'; } };
function L(k, o) { const row = TXT[k]; let s; if (!row) s = k; else { const a = row.split('|'); s = a[Math.max(0, LANGS().indexOf(lang()))] || a[1] || a[0]; } if (o) for (const x in o) s = s.split('{' + x + '}').join(o[x]); return s; }
const lvOf = lv => Math.max(0, Math.min(2, lv | 0));
const API = {
  TXT, PORTRAIT, L,
  name: lv => L('npc.' + lvOf(lv)),
  /* 「AI · 고수 · 암행어사 이몽룡」. lvName 을 주면 그 종목의 단계 이름을 씀(석전 입문·숙련·명인 등) */
  tag: (lv, lvName) => L('npc.tag', { l: lvName || L('npc.lv.' + lvOf(lv)), n: L('npc.' + lvOf(lv)) }),
  start: lv => L('npc.start.' + lvOf(lv)),
  cheer: lv => L('npc.cheer.' + lvOf(lv)),
  voice: () => null   // 소리 자리(지금은 소리 0)
};
if (typeof module !== 'undefined' && module.exports) module.exports = API;
if (root && !root.AINpc1211) root.AINpc1211 = API;
})(typeof window !== 'undefined' ? window : null);
