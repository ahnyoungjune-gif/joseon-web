/* ==== wordfilter1211.js (12/11 설계4) 금칙어 1차 검사 — 대기실 대화·작품 나누기가 같이 쓰는 한 파일
   설계: 설계3 멀티대전_1211\설계서.md §13.1(가) · 설계4 지형제작공유_1211\설계서.md §9-2.
   - 원문은 그대로 두고 사본 여러 개(정규화·압축·비슷한 글자·자모·반복 줄임)를 만들어 모두 맞춰 본다.
   - 브라우저(window.WordFilter1211)와 서버 Worker(module.exports / globalThis) 둘 다에서 같은 코드.
   - 목록(WORDS)은 시작용 최소 목록이다. 26개 언어 목록은 감시 담당이 채운다(한 곳만 고치면 대기실·작품 나누기 모두 바뀜).
   - 외부 전송 없음, 키 없음. */
(function (root) {
'use strict';
if (root.WordFilter1211) return;

/* ---- 목록: 언어 상관없이 한 표. 낱말은 정규화 뒤 모양(소문자·공백 없음)으로 적는다 ---- */
const WORDS = [
  // ko
  '섹스', '야동', '보지', '자지', '강간', '몸캠', '조건만남',
  // en
  'sex', 'porn', 'fuck', 'rape', 'nude', 'dick', 'pussy'
];
/* 청소년판에서 더 막는 것(연락처·만남 유도) */
const WORDS_TEEN = ['카톡', '카카오', '오픈채팅', '디코', '디스코드', '인스타', '텔레', '라인아이디', '만나자', '사진보내', 'discord', 'kakao', 'telegram', 'instagram', 'snapchat'];
/* 허용 낱말: 금칙어 글자가 들어 있지만 괜찮은 말(오탐 막기). 맞춰 보기 전에 지운다 */
const ALLOW = ['essex', 'sussex', 'middlesex', 'sextant', 'scunthorpe', 'therapist', 'grape', 'drape', '보지못', '보지않', '보지마', '보지도'];

/* ---- 정규화 ---- */
const INVIS = /[­͏؜ᅟᅠ឴឵᠋-᠏​-‏‪-‮⁠-⁯ㅤ︀-️﻿ﾠ]/g;
const LEET = { '0': 'o', '1': 'l', '3': 'e', '4': 'a', '5': 's', '7': 't', '8': 'b', '@': 'a', '$': 's', '!': 'i', '|': 'l',
  'а': 'a', 'е': 'e', 'о': 'o', 'р': 'p', 'с': 'c', 'у': 'y', 'х': 'x', 'к': 'k', 'м': 'm', 'т': 't', 'н': 'h', 'в': 'b',   // 키릴 닮은꼴
  'α': 'a', 'ε': 'e', 'ο': 'o', 'ρ': 'p', 'κ': 'k', 'ν': 'v', 'τ': 't' };                                                      // 그리스 닮은꼴
const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ', JONG = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
/* 영문 자판으로 친 한글(두벌식) → 자모 */
const KB = { q: 'ㅂ', w: 'ㅈ', e: 'ㄷ', r: 'ㄱ', t: 'ㅅ', y: 'ㅛ', u: 'ㅕ', i: 'ㅑ', o: 'ㅐ', p: 'ㅔ', a: 'ㅁ', s: 'ㄴ', d: 'ㅇ', f: 'ㄹ', g: 'ㅎ', h: 'ㅗ', j: 'ㅓ', k: 'ㅏ', l: 'ㅣ', z: 'ㅋ', x: 'ㅌ', c: 'ㅊ', v: 'ㅍ', b: 'ㅠ', n: 'ㅜ', m: 'ㅡ', Q: 'ㅃ', W: 'ㅉ', E: 'ㄸ', R: 'ㄲ', T: 'ㅆ', O: 'ㅒ', P: 'ㅖ' };

/* NFKC 는 한글 호환 자모(ㄱ~ㆎ)를 조합형 자모로 바꿔 버리므로 그 글자들만 건너뛴다(자모 사본과 맞춰 보기 위해) */
function nfkc(s) { s = String(s == null ? '' : s); try { s = s.replace(/[^ㄱ-ㆎ]+/g, m => m.normalize('NFKC')); } catch (e) { } return s.replace(INVIS, ''); }
function lower(s) { return s.toLowerCase(); }
function compress(s) { return s.replace(/[\s\p{P}\p{S}\p{N}_]+/gu, ''); }            // 공백·기호·숫자·이모지 지움
function leet(s) { let o = ''; for (const ch of s) o += LEET[ch] || ch; return o; }
function squeeze(s) { return s.replace(/(.)\1{2,}/gu, '$1$1'); }                         // 같은 글자 3번 이상 → 2번
function jamo(s) {                                                                      // 한글 음절 → 초·중·종성
  let o = '';
  for (const ch of s) {
    const c = ch.codePointAt(0);
    if (c >= 0xAC00 && c <= 0xD7A3) { const i = c - 0xAC00; o += CHO[(i / 588) | 0] + JUNG[((i % 588) / 28) | 0] + JONG[i % 28]; }
    else o += ch;
  }
  return o;
}
function kbd(s) { if (!/^[A-Za-z\s]+$/.test(s)) return ''; let o = ''; for (const ch of s) o += KB[ch] || ''; return o; }   // 전부 영문일 때만

/* 사본 만들기: [이름, 글] */
function copies(text) {
  const base = lower(nfkc(text));
  const cut = t => ALLOW.reduce((a, w) => a.split(w).join(' '), t);
  const allowCut = cut(base);
  const c1 = cut(compress(allowCut));                                                   // 띄어 쓴 허용 낱말(「보지 못한」)도 붙인 뒤 한 번 더
  const c2 = cut(compress(leet(allowCut)));
  const out = [['compact', c1], ['leet', c2], ['squeeze', squeeze(c2)], ['jamo', compress(jamo(c1))]];
  const k = kbd(nfkc(text)); if (k) out.push(['kbd', k]);
  return out;
}
const WJ = w => compress(jamo(lower(nfkc(w))));

/* ---- 검사: {ok, hits:[{w, via}]} ---- */
function check(text, opt) {
  opt = opt || {};
  const list = WORDS.concat(opt.teen ? WORDS_TEEN : []).concat(opt.extra || []);
  const cs = copies(text), hits = [];
  for (const w of list) {
    const wl = compress(lower(nfkc(w))), wj = WJ(w);
    for (const [via, t] of cs) {
      if ((via === 'jamo' || via === 'kbd') ? t.includes(wj) : t.includes(wl)) { hits.push({ w, via }); break; }
    }
  }
  if (opt.teen) {   // 청소년판: 전화번호·이메일·주소 모양도 막음
    const raw = nfkc(text);
    if (/(\d[\s.\-]*){9,11}/.test(raw)) hits.push({ w: '#phone', via: 'pattern' });
    if (/[^\s@]+@[^\s@]+\.[a-z]{2,}/i.test(raw)) hits.push({ w: '#email', via: 'pattern' });
    if (/(https?:\/\/|www\.|\.(com|net|kr|gg|io|me)\b)/i.test(raw)) hits.push({ w: '#url', via: 'pattern' });
  }
  return { ok: hits.length === 0, hits };
}

const API = { check, copies, WORDS, WORDS_TEEN, ALLOW, v: '1211a' };
root.WordFilter1211 = API;
if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
