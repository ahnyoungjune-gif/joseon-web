/* ==== chatfilter1211.js — 대기실 대화 금지어 필터(D2) · 신고 누적 채팅 금지 (12/11 설계2 공통시스템 코딩 1차 4단계 · 공통시스템_설계서.md 5-4) ====
   - 기본 검사는 설계4 wordfilter1211.js(정규화·압축·닮은꼴·자모·영문 자판 사본, 성적 낱말)를 그대로 씀 → 이 파일은 그 위에
     ① 욕설 목록 ② 초성만 친 우회(ㅅㅂ·ㅂㅅ 등 — 따로 친 자모 글자만 모은 사본에서만 맞춰 오탐을 막음) ③ 은어 ④ 이 게임 오탐 허용(병신년 등 간지·시발점)을 더함.
   - 신고 누적(5-4): 24시간 안 서로 다른 계정 3명 신고 → 24시간 채팅 금지(대전·관전은 됨). 같은 계정 여러 번은 1명으로 셈. 서버 전에는 기기 안 표.
   - 서버 Worker 와 같은 파일(module.exports). 외부 전송 없음, 키 없음.
   - 등급(욕A·B·C, 성적 A~D)과 단계 징계는 서버 몫(설계3 멀티대전 §13.2) — 여기서는 범주(sex·swear·teen)만 붙임. */
(function (root) {
'use strict';
const WF = () => (root && root.WordFilter1211) || (typeof require === 'function' ? (() => { try { return require('./wordfilter1211.js'); } catch (e) { return null; } })() : null);

/* 욕설(정규화 뒤 모양). 낱말 안에 든 것도 잡힘(씨발놈 등) */
const SWEAR = [
  '씨발', '시발', '씨바', '씨팔', '시팔', '씨빨', '쌍놈', '병신', '븅신', '빙신', '개새끼', '개새기', '개색기', '개색끼', '개쉐이', '좃같', '존나', '졸라', '지랄', '염병', '엠창', '니애미', '느금마', '애미뒤', '호로새',
  'shit', 'bitch', 'asshole', 'bastard', 'cunt', 'motherf', 'dickhead', 'wanker'
];
/* 한 음절 욕설: 자모 사본으로 맞추면 음절 경계를 넘어 오탐(조직 → ㅈㅗㅈ = 좆) → 음절 그대로 압축 사본에서만 */
const SYL = ['좆', '씹', '썅'];
/* 초성만 친 우회(따로 친 자모만 모은 사본에서만) */
const CHO_ONLY = ['ㅅㅂ', 'ㅆㅂ', 'ㅂㅅ', 'ㅄ', 'ㅈㄹ', 'ㅈㄴ', 'ㄱㅅㄲ', 'ㅆㄹㄱ', 'ㅅㄲ', 'ㅈㄲ'];
/* 은어(정규화 뒤 모양) — 숫자·영문 자판 우회는 wordfilter 사본이 처리(tlqkf → 시발, 시1발 → 시발) */
const SLANG = ['ㅗㅗ', '凸', 'fck', 'fxck', 'phuck', 'stfu', 'kys'];
/* 이 게임에서 괜찮은 말(간지·낱말): 맞춰 보기 전에 지움 */
const ALLOW = ['병신년', '병신일', '병신월', '병신정변', '병신양요', '시발점', '시발역', '시발택시'];

function nfkc(s) { s = String(s == null ? '' : s); try { s = s.replace(/[^ㄱ-ㆎ]+/g, m => m.normalize('NFKC')); } catch (e) { } return s; }
const compactOf = s => s.toLowerCase().replace(/[\s\p{P}\p{S}\p{N}_]+/gu, '');
/* 따로 친 자모(ㄱ~ㅎ, ㅏ~ㅣ 호환 자모)만 순서대로 — 음절 안 받침과 섞이지 않음 */
const choCopy = s => (nfkc(s).match(/[ㄱ-ㆎ]/g) || []).join('');
/* 영문 숫자 바꿔치기·늘여 쓰기 사본: sh1t → shit, b1tch → bitch, fuuuuck → fuck */
const LEET = { '0': 'o', '1': 'i', '!': 'i', '|': 'i', '3': 'e', '4': 'a', '@': 'a', '5': 's', '$': 's', '7': 't', '8': 'b' };
const enCopy = s => nfkc(s).toLowerCase().replace(/[01!|3478@$5]/g, c => LEET[c]).replace(/[^a-z]+/g, '').replace(/(.)\1+/g, '$1');
const EN = (SWEAR.concat(SLANG)).filter(w => /^[a-z]+$/.test(w)).map(w => [w, w.replace(/(.)\1+/g, '$1')]).concat([['fuck', 'fuck']]);
/* 따로 친 자모가 하나도 없는 글: 자모 사본 맞춤이 음절 경계를 넘으면 오탐(십자 진형 → ㅈㅏㅈㅣ) */
const hasLooseJamo = s => /[ㄱ-ㆎ]/.test(nfkc(s));

function check(text, opt) {
  opt = opt || {};
  let t = String(text == null ? '' : text);
  for (const a of ALLOW) t = t.split(a).join(' ');
  const hits = [];
  const wf = WF();
  if (wf) for (const h of wf.check(t, { teen: !!opt.teen, extra: SWEAR.concat(SLANG) }).hits) hits.push({ w: h.w, via: h.via, cat: SWEAR.indexOf(h.w) >= 0 || SLANG.indexOf(h.w) >= 0 ? 'swear' : (wf.WORDS_TEEN.indexOf(h.w) >= 0 || h.w[0] === '#') ? 'teen' : 'sex' });
  else { const c = compactOf(nfkc(t)); for (const w of SWEAR.concat(SLANG)) if (c.includes(w)) hits.push({ w, via: 'compact', cat: 'swear' }); }
  if (!hasLooseJamo(t)) { const sc = compactOf(nfkc(t)); for (let i = hits.length - 1; i >= 0; i--) if (hits[i].via === 'jamo' && /[가-힣]/.test(hits[i].w) && !sc.includes(hits[i].w)) hits.splice(i, 1); }
  const en = enCopy(t); for (const [w, sq] of EN) if (en.includes(sq) && !hits.some(h => h.w === w)) hits.push({ w, via: 'en', cat: w === 'fuck' ? 'sex' : 'swear' });
  const comp = compactOf(nfkc(t)); for (const w of SYL) if (comp.includes(w)) hits.push({ w, via: 'syllable', cat: 'swear' });
  const cho = choCopy(t);
  if (cho) for (const w of CHO_ONLY) if (cho.includes(w) && !hits.some(h => h.w === w)) hits.push({ w, via: 'cho', cat: 'swear' });
  return { ok: hits.length === 0, hits, cats: [...new Set(hits.map(h => h.cat))] };
}

/* ---------- 신고 누적 · 채팅 금지(서버 전: 기기 안 표. store = {get,set}) ---------- */
const DAY = 24 * 3600e3, NEED = 3;
const lsStore = k => ({ get() { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(v) { try { localStorage.setItem(k, v); } catch (e) { } } });
function makeMod(store, now) {
  store = store || lsStore('chatmod1211'); now = now || (() => Date.now());
  const load = () => { try { return JSON.parse(store.get() || '{}'); } catch (e) { return {}; } };
  const save = d => store.set(JSON.stringify(d));
  return {
    /* target 계정을 reporter 계정이 신고 → { muted, until, n(24시간 안 서로 다른 신고자 수) } */
    report(target, reporter, msgId) {
      const d = load(), t = now(); const r = d[target] = d[target] || { reps: [], until: 0 };
      if (target === reporter) return { muted: t < r.until, until: r.until, n: 0, self: true };
      r.reps = r.reps.filter(x => t - x.at < DAY);
      if (!r.reps.some(x => x.by === reporter)) r.reps.push({ by: reporter, at: t, msg: msgId || '' });
      const n = r.reps.length;
      if (n >= NEED && t >= r.until) { r.until = t + DAY; r.auto = 1; }   // 사람 확인 전 자동 24시간
      save(d); return { muted: t < r.until, until: r.until, n };
    },
    muted(target) { const r = load()[target]; return !!r && now() < r.until; },
    until(target) { const r = load()[target]; return r ? r.until : 0; },
    /* 사람이 확인해 위반 아님 → 기록 지움 */
    clear(target) { const d = load(); delete d[target]; save(d); }
  };
}

const API = { check, choCopy, SWEAR, SYL, CHO_ONLY, SLANG, ALLOW, makeMod, mod: makeMod(), DAY, NEED, v: '1211a' };
if (typeof module !== 'undefined' && module.exports) module.exports = API;
if (root && !root.ChatFilter1211) root.ChatFilter1211 = API;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
