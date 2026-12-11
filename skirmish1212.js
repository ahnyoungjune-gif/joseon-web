/* ==== skirmish1212.js — 전장 틀(석전 세트) · 설계4 12/12 (master 확인 12/11) ====
   설계서: D:\조선입지전_새프로젝트\설계4\석전_1211\미니게임틀_1211\설계서.md
   seokjeon1211.js 에서 경기 엔진(경기장·사람·던지기·AI·한 걸음·그리기·경기 창)을 그대로 떼어 온 공통 틀.
   무기(돌·조총·활)만 갈아 끼운다: register(id, def). 석전 본편 흐름(준비·마을·대항전·등용)은 seokjeon1211.js 에 남음.
   19금 표현: 성인 인증 문 기준 — _adult19 확장이 useExt 로 끼움(빌드 상수 + 성인 인증 계정). window 변수 하나로는 안 켜짐.
   글: seokjeon1211_txt.js(SJ_TXT1211) + skirmish1212_txt.js(SK_TXT1212, 26개 언어) + addText 로 더한 것. */
(function () {
'use strict';
if (window.Skirmish1212) return;
const VER = '1212d';
let EXT = null;
const RATING = () => { try { return EXT && EXT.on() ? 'adult' : 'teen'; } catch (e) { return 'teen'; } };
const W = 1280, H = 720, TILE = 40;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const clamp01 = v => clamp(v, 0, 1);
/* 1211 대전: 계산용 시드 난수(mulberry32) — 같은 시드 + 같은 입력 = 같은 결과(리플레이·검증·AI 판 재현).
   판마다 mkMatch(o.seed) 로 정하고(없으면 새 시드 → S.seed), tick(S) 마다 그 판의 난수 줄로 돌린다. 그리기에는 난수를 쓰지 않는다. */
const mulberry32 = a => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
let _rng = mulberry32((Math.random() * 4294967296) >>> 0);
const R01 = () => _rng();
const rnd = (a, b) => a + R01() * (b - a);
const pick = a => a[Math.floor(R01() * a.length)];
const hyp = Math.hypot;
const MG = () => window.Minigame1207;
const hasG = () => { try { return typeof G !== 'undefined' && !!G && !!G.p; } catch (e) { return false; } };

/* ---------- 규칙 상수(설계서 3절) ---------- */
const RULE = { hp: 100, chargeFull: 1.0, wobbleAt: 1.5, autoAt: 2.5, rMin: 140, rSpan: 480, dmg0: 18, dmgSpan: 30, headMul: 1.5, headP: 0.10, recover: 0.5,
  carry: 5, carrySling: 4, pick: 0.6, pickAll: 2.0, wallCost: 3, wallTime: 2.5, wallHp: 8, wallLen: 70, standUp: 0.3, downT: 1.2, lobAt: 0.75, lobDmg: 0.7, lobSpread: 1.3,
  spread: 0.06, sight: 360, sightNear: 120, reveal: 2.0, speed: 110, hitR: 18 };
/* 판 크기(설계서 3-2·3-3): 10대10 은 세계만 넓고 거리 ×1, 50대50 은 거리 ×0.8(다가가야 닿게)·처음 화면은 전체를 줄여 봄 */
const SIZE = {
  5: { n: 5, sec: 90, ot: 15, morale: false, wallPer: 2, wallTeam: 99, wallT: 2.5, proj: 24, sx: 1, sy: 1, hz: 60, rScale: 1, spd: 1, r: 14, hitR: 18, bg: 1 },
  10: { n: 10, sec: 150, ot: 0, morale: true, mDown: 8, mKill: 4, wallPer: 99, wallTeam: 6, wallT: 2.5, proj: 48, sx: 1.5, sy: 1.5, hz: 60, rScale: 1, spd: 1.15, r: 14, hitR: 18, bg: 0.75 },
  50: { n: 50, sec: 240, ot: 0, morale: true, mDown: 2, mKill: 1, wallPer: 99, wallTeam: 10, wallT: 4, proj: 140, sx: 2.5, sy: 2.5, hz: 30, rScale: 0.8, spd: 1.3, r: 13, hitR: 17, bg: 0.5 },
  /* 12/12 3대3 소규모(오너 A1): 5대5 와 같은 지도·조작, 사람만 셋 */
  3: { n: 3, sec: 75, ot: 15, morale: false, wallPer: 2, wallTeam: 99, wallT: 2.5, proj: 16, sx: 1, sy: 1, hz: 60, rScale: 1, spd: 1, r: 14, hitR: 18, bg: 1 }
};
/* 12/12 대장전(50) — 대장(양쪽 i=0)이 쓰러지면 사기 −30, 10초 뒤 뒤쪽에서 한 번 다시 일어남(오너 답) */
const CAPTAIN = { morLoss: 30, reviveT: 10, reviveHp: 50 };
/* 12/12 3버튼(오너 E5): 멍석 방패(앞 ±60° 막기, 이동 ×0.5, 던지기 못 함) · 함성(사기 +15·가까운 상대 부대 −8, 5초 힘 모으기 ×0.9, 쉼 25초) · 짱돌 모으기 */
const MAT = { block: 0.55, arc: Math.PI / 3, move: 0.5 };
const SHOUT = { mor: 15, enemy: 8, buffT: 5, buffMul: 0.9, cd: 25 };
/* 12/12 길찾기 상한(50대50 멈칫 고침): 한 프레임(시뮬은 한 걸음)에 A* 6번까지, 부대는 무리 경로 하나를 나눠 씀 */
const ASTAR_PER_FRAME = 6;
/* 무기(설계서 3-3): 돌은 아래 엔진 그대로(kind 'stone'), 조총·활은 musket1212.js·bow1212.js 가 register 로 숫자를 넣음 */
const WEAPONS = { stone: { id: 'stone', kind: 'stone', buttons: ['mat', 'shout', 'gather'], title: 'sj.title', wall: true,
  snd: { throw: ['sk_whoosh1', 'sk_whoosh2'], block: ['sk_thud0', 'sk_thud1', 'sk_thud2'], hit: ['sk_hit0', 'sk_hit1', 'sk_hit2'] } } };
const WEEK = { rain: false };   // 12/12 주간 풍속 변주(설계2 가 setWeek 로 줌): 비 = 조총 불발 ×3
function register(id, def) { if (!id || !def) return null; WEAPONS[id] = Object.assign({ id, buttons: ['mat', 'shout', 'gather'] }, def); return WEAPONS[id]; }
/* 채비(설계서 4절) — 석전 전용. block=[힘 안 모을 때, 모을 때] dur=내구 charge=힘 모으기 배율 move=이동 배율 */
const KIT = {
  shield: { none: null, straw: { block: [0.33, 0.15], dur: 4, charge: 1.45, move: 1 }, wood: { block: [0.33, 0.15], dur: 8, charge: 1.45, move: 0.9, noClimb: 1 },
    deung: { block: [0.31, 0.15], dur: 6, charge: 1.3, move: 1 }, sling: { sling: 1, range: 1.4, charge: 1.35, spread: 1.2, carry: 4 } },
  /* 12/11 봇 대 봇 균형 맞춤(설계서 4-2 「승률 45~55% 밖이면 막기율·힘 모으기 배율만 고침」): 설계 첫 값 75%/35%·×1.3 은 방패 편 승률 85% → 33%/15%·×1.45 로 낮춤 */
  head: { none: null, cap: { headMul: 1.0, sight: 0.9 } },
  body: { none: null, armor: { bodyMul: 0.8, move: 0.95 } }
};
const SHIELD_LINE = 0.15;   // 들판 등에서 방패 든 셋 이상이 나란히 → 막기 +15%
/* TUNE — 채비 균형 보정 한 곳(1 = 보정 없음). 봇 대 봇 승률이 45~55% 밖이면 여기만 고침(설계서 4-1 「구현 값」 표).
   all = 모든 지형, 지형 이름 칸 = 그 지형에서 all 위에 더 곱함.
   block = 방패 막기율(모든 방패) · strawBlock/woodBlock/deungBlock = 그 방패만 더 곱함 · shieldCharge = 방패 든 사람 힘 모으기 배율에 곱 · deungCharge = 등패만
   slingCharge/slingSpread/slingRange/slingDmg = 줄팔매(힘 모으기·흩어짐·거리·맞을 때 피해) · armor = 짚 갑옷 몸 피해 배율에 곱 */
const TUNE = {   /* 12/11 재시작 뒤 맞춤 — 전후 표는 시험결과.md 6절 */
  all: { woodBlock: 0.6, deungBlock: 0.7, slingCharge: 1.08 },
  town: { block: 0.6, woodBlock: 1.25, deungBlock: 1.1, armor: 1.15, slingCharge: 0.75, slingSpread: 0.8 },   // 골목: 옆·가까이서 맞아 방패가 덜 막고, 줄팔매는 짧게 빨리 던짐
  field: { strawBlock: 0.88, slingCharge: 1.05 },
  mtn: { block: 0.6, strawBlock: 0.85, deungBlock: 0.9, armor: 1.2, slingDmg: 1.38, slingCharge: 0.95 },    // 비탈: 멀리서 던져 머리 맞음이 적은 줄팔매 피해를 올림
  coast: { block: 0.72, strawBlock: 0.88, armor: 1.11, slingDmg: 1.33 },
  river: { block: 0.92, woodBlock: 0.88, armor: 0.58, slingDmg: 1.2 },                       // 냇가: 물·자갈에서 느려지는 갑옷 편을 덜 맞게
  paddy: { block: 1.4, strawBlock: 0.9, woodBlock: 1.7, armor: 0.74, slingCharge: 1.3, slingSpread: 1.3, slingRange: 0.9, slingDmg: 0.95 },   // 논: 트인 곳이라 줄팔매가 셈 → 낮추고 방패를 올림
  /* 12/12b 무기별 움직임 차례: 1 = 걸음마다 두 편 차례를 바꿈. 활은 화살이 느려(포물선) 같은 걸음에서 뒤에 움직이는 편(상대)이 피하기·되쏘기에 유리 → 봇 대 봇 1800판 0.473 → 0.507.
     돌·조총은 0(바꾸지 않음 — 5대5 돌 판 회귀 지문 그대로) */
  alt: { stone: 0, gun: 0, bow: 1 }
};
const tune = (u, k) => { const a = TUNE.all[k], t = u && u.tune ? u.tune[k] : null; return (a != null ? a : 1) * (t != null ? t : 1); };
const tuneBlock = (u, shield) => tune(u, 'block') * tune(u, shield + 'Block');
/* AI 3단계(설계서 3-4) */
const AI = [
  { lv: 0, react: 0.8, aim: 0.18, pow: 0.20, cover: 0.30, focus: 0, wall: 0, flank: 0, water: 0, shake: 0.40, think: [0.7, 1.2] },
  { lv: 1, react: 0.5, aim: 0.10, pow: 0.10, cover: 0.60, focus: 0.4, wall: 1, flank: 0.2, water: 8, shake: 0.60, think: [0.45, 0.8] },
  { lv: 2, react: 0.3, aim: 0.05, pow: 0.05, cover: 0.85, focus: 1, wall: 2, flank: 0.5, water: 7, shake: 0.75, think: [0.3, 0.55] }
];
/* 바닷가 얕은 물·당김(설계서 6-4) */
const WATER = { hitMul: 0.35, seeR: 140, expose: 0.6, move: 0.5, pickT: 2.0, coldAt: 8, coldDps: 2, coldFloor: 20, coldSlow: 0.8, range: 0.9,
  pullStart: 4, pull0: 0.02, pullK: 0.01, pullMax: 0.20, pullCd: 5, sway: 0.5, ankle: 0.35, drag: 0.15, dragAt: 12,
  qte: [[1.6, 5], [1.2, 6], [1.0, 7]], shakePx: 700, ankleLose: { t: 1.5, stones: 1, hp: 6, push: 30 }, dragLose: { t: 2.0, stones: 2, hp: 10 } };
/* 지형별 보정(설계서 6-1) — tile 종류: 이동 배율·던지기 거리·줍기 시간(0 = 못 주움) */
const TT = {
  ground: { mv: 1.0, rg: 1, pk: 0, col: '#d9cba8' }, road: { mv: 1.0, rg: 1, pk: 0, col: '#cdbd98' }, grass: { mv: 1.0, rg: 1, pk: 0, col: '#cfd29a' },
  scree: { mv: 0.85, rg: 1, pk: 0.6, col: '#b0a898' }, slope: { mv: 1.0, rg: 1, pk: 1.5, col: '#b4c088' },
  sand: { mv: 0.8, rg: 1, pk: 0.4, col: '#e6d6a6' }, wet: { mv: 0.9, rg: 1, pk: 0.4, col: '#c9b98a' }, shallow: { mv: 0.5, rg: 0.9, pk: 2.0, water: 1, col: '#79acd4' },
  deep: { mv: 0, rg: 1, pk: 0, col: '#2f5f8f' }, river: { mv: 0.6, rg: 0.9, pk: 0, col: '#7fb0d6' }, step: { mv: 1.0, rg: 1, pk: 0, col: '#9a9a9a' },
  gravel: { mv: 1.0, rg: 1, pk: 0.5, col: '#c8c0a8' }, levee: { mv: 1.0, rg: 1, pk: 0, col: '#9cae6a' }, paddy: { mv: 0.85, rg: 1, pk: 0, col: '#cdbf96' }
};
/* 엄폐물(설계서 6-2): h 높이(돌이 이 높이보다 낮게 지나면 막힘) · hp(0=부서지지 않음) · see 시야 막음 · walk 지남 배율(0=못 지남) */
const CV = {
  todam: { h: 60, hp: 16, see: 1, walk: 0, col: '#b98b5a' }, stonewall: { h: 30, hp: 8, see: 0, walk: 0, col: '#9a9a8a' }, cart: { h: 30, hp: 6, see: 0, walk: 0, col: '#a0703a' },
  jars: { h: 30, hp: 4, see: 0, walk: 0, col: '#6b4a2a' }, straw: { h: 60, hp: 5, see: 1, walk: 0.5, col: '#e0c060' }, house: { h: 90, hp: 0, see: 1, walk: 0, col: '#c8a86a' },
  well: { h: 30, hp: 0, see: 0, walk: 0, col: '#5a7aa0' }, gwana: { h: 90, hp: 0, see: 1, walk: 0, col: '#a07a50' }, rock: { h: 60, hp: 0, see: 1, walk: 0, col: '#888888' },
  tree: { h: 60, hp: 0, see: 0.5, walk: 0, col: '#4f7a3a' }, boat: { h: 30, hp: 10, see: 0, walk: 0, col: '#7a5a3a' }, dryrack: { h: 60, hp: 6, see: 0.5, walk: 0.6, col: '#c9b28a' },
  dike: { h: 15, hp: 0, see: 0, walk: 0.45, col: '#8a7a4a' }, rubble: { h: 10, hp: 0, see: 0, walk: 0.8, col: '#a89c88' }
};
const SPAWN_W = 110;

/* ---------- 지도(설계서 6-3, 도면 화면그림\맵_*.svg 와 같은 자리. 1280×720 기준 px, 왼쪽 절반만 적고 좌우 대칭) ---------- */
const MAPS = {
  townA: { base: 'ground', zones: [['road', 110, 300, 1060, 120]], cv: [['house', 150, 60, 150, 170, 1], ['house', 340, 60, 150, 170, 1], ['house', 150, 490, 150, 170], ['house', 340, 490, 150, 170],
    ['cart', 260, 330, 60, 40], ['jars', 520, 250, 50, 40], ['todam', 520, 430, 110, 24], ['straw', 470, 335, 40, 50]], piles: [[140, 360], [420, 640]], flag: 1 },
  townB: { base: 'ground', zones: [], cv: [['house', 130, 40, 120, 120], ['house', 300, 40, 120, 120, 1], ['house', 130, 210, 120, 120], ['house', 300, 260, 120, 140], ['house', 130, 390, 120, 120],
    ['house', 300, 450, 120, 120], ['house', 130, 560, 120, 120], ['todam', 470, 120, 24, 160], ['todam', 470, 420, 24, 160], ['jars', 520, 330, 50, 40], ['stonewall', 540, 60, 80, 20], ['stonewall', 540, 620, 80, 20]],
    piles: [[270, 185], [270, 540], [585, 300]], flag: 1 },
  townC: { base: 'ground', zones: [['road', 470, 250, 340, 220]], cv: [['gwana', 500, 30, 140, 90], ['well', 618, 338, 22, 44], ['house', 140, 60, 170, 150, 1], ['house', 140, 500, 170, 150],
    ['stonewall', 340, 280, 22, 160], ['cart', 420, 540, 60, 40], ['tree', 400, 150, 40, 40], ['straw', 360, 470, 40, 50]], piles: [[150, 360], [430, 90]], flag: 0 },
  mtn: { base: 'slope', zones: [['scree', 150, 520, 120, 90]], hz: [[1, 300, 0, 680, 720], [2, 470, 120, 340, 480]], cv: [['rock', 360, 180, 60, 50], ['rock', 520, 300, 50, 50], ['rock', 400, 600, 70, 40],
    ['tree', 330, 420, 40, 40], ['tree', 560, 520, 40, 40]], piles: [[160, 200]], flag: 1 },
  field: { base: 'grass', zones: [], cv: [['straw', 330, 200, 50, 60], ['straw', 330, 470, 50, 60], ['straw', 560, 340, 40, 50]], piles: [[250, 120], [250, 600]], carts: [[155, 360]], flag: 1 },
  coast: { base: 'sand', zones: [['wet', 0, 470, 1280, 50], ['shallow', 0, 520, 1280, 120], ['deep', 0, 640, 1280, 80]], cv: [['boat', 300, 260, 110, 40], ['dryrack', 470, 120, 30, 140],
    ['rock', 520, 380, 60, 50], ['rock', 220, 420, 50, 40], ['rock', 400, 598, 50, 36]], piles: [], flag: 1 },
  river: { base: 'grass', zones: [['river', 560, 0, 80, 720], ['levee', 520, 0, 40, 720], ['gravel', 250, 300, 120, 120]], steps: [[600, 150], [640, 230], [600, 310], [640, 390], [600, 470], [640, 550]], hz: [[1, 520, 0, 40, 720]],
    cv: [['tree', 420, 120, 40, 40], ['tree', 420, 560, 40, 40], ['straw', 300, 160, 40, 50], ['rock', 450, 340, 50, 40]], piles: [], flag: 1 },
  paddy: { base: 'paddy', zones: [], cv: [['straw', 330, 300, 40, 50]], dikes: 1, piles: [[200, 120], [200, 600]], flag: 1 }
};
const TERRAINS = ['town', 'mtn', 'field', 'coast', 'river', 'paddy'];
const mapKeyOf = (ter, variant) => (ter === 'town' ? 'town' + (variant || 'A') : ter);

/* ---------- 글 ---------- */
const LANGS = () => window.TJ_LANG_ORDER1210 || ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar'];
const lang = () => { try { return window.LANG || ((location.pathname.match(/index_([A-Za-z-]+)\.html/) || [])[1]) || 'ko'; } catch (e) { return 'ko'; } };
const TXT_EXTRA = [];   // 다른 파일이 addText 로 더한 글(석전 EXTRA 등)
function addText(d) { if (d && typeof d === "object" && TXT_EXTRA.indexOf(d) < 0) TXT_EXTRA.push(d); }
function rowOf(k) { if (window.SJ_TXT1211 && window.SJ_TXT1211[k]) return window.SJ_TXT1211[k]; if (window.SK_TXT1212 && window.SK_TXT1212[k]) return window.SK_TXT1212[k]; for (const d of TXT_EXTRA) if (d[k]) return d[k]; return null; }
const josa = s => {
  if (typeof s !== 'string' || s.indexOf('(') < 0) return s;
  return s.replace(/([가-힣0-9A-Za-z])(을\(를\)|를\(을\)|이\(가\)|가\(이\)|은\(는\)|는\(은\)|과\(와\)|와\(과\)|으로\(로\)|로\(으로\))/g, (m, c, p) => {
    const code = c.charCodeAt(0); let has = false, rieul = false;
    if (code >= 0xAC00 && code <= 0xD7A3) { const j = (code - 0xAC00) % 28; has = j > 0; rieul = j === 8; } else if (c >= '0' && c <= '9') { has = '013678'.indexOf(c) >= 0; rieul = '178'.indexOf(c) >= 0; }
    const k = p.slice(0, p.indexOf('(')), base = k === '을' || k === '를' ? 0 : k === '이' || k === '가' ? 1 : k === '은' || k === '는' ? 2 : k === '과' || k === '와' ? 3 : 4;
    return c + (['를을'.charAt(has ? 1 : 0), '가이'.charAt(has ? 1 : 0), '는은'.charAt(has ? 1 : 0), '와과'.charAt(has ? 1 : 0), (has && !rieul) ? '으로' : '로'][base]);
  });
};
function L(k, o) {
  const row = rowOf(k);
  let s;
  if (!row) s = k; else { const a = String(row).split('|'), i = Math.max(0, LANGS().indexOf(lang())); s = a[i] || a[1] || a[0]; }
  if (o) for (const x in o) s = s.split('{' + x + '}').join(o[x]);
  return josa(s);
}

/* ---------- 계산(시험에서 바로 부름) ---------- */
const calc = {
  power: (held, chargeMul) => clamp01(held / (RULE.chargeFull * (chargeMul || 1))),
  range: (p, mul) => (RULE.rMin + RULE.rSpan * p) * (mul || 1),
  damage: p => RULE.dmg0 + RULE.dmgSpan * p,
  peak: p => (p >= RULE.lobAt ? 200 : 8 + 30 * p),   // 낮게 던진 돌은 손 높이(30)에서 거의 곧게 → 반 높이 담(30)에 막힘 / 높게(75%↑) 던지면 꼭대기 200 으로 담을 넘음
  heightAt: (p, t) => 4 * calc.peak(p) * t * (1 - t),
  pullLambda: t => (t < WATER.pullStart ? 0 : Math.min(WATER.pullMax, WATER.pull0 + WATER.pullK * (t - WATER.pullStart))),
  pullCum: t => { let s = 0; for (let x = 0; x < t; x += 0.05) s += calc.pullLambda(x) * 0.05; return 1 - Math.exp(-s); },
  shieldAvg: (front, chargeFrac, b) => front * ((1 - chargeFrac) * b[0] + chargeFrac * b[1]),
  strength(c) {
    if (!c) return 0.3;
    const sz = clamp((+c.size || 1) / 5, 0, 1), so = Math.min(1, (+c.soldiers || 0) / 3000), tr = (typeof c.train === 'number' ? c.train : 40) / 100, mi = (+c.mind || 50) / 100;
    return clamp01(0.35 * sz + 0.35 * so + 0.15 * tr + 0.15 * mi);
  },
  grade: S => (S < 0.35 ? 0 : S < 0.6 ? 1 : 2),
  mvp: r => (3 * r.downs + r.hits + 2 * r.walls + 0.5 * r.blocked + 10 * r.surv),
  recruitStats(r, m, g, leader) {
    m = Math.max(1, m || 1); const acc = r.throws ? r.hits / r.throws : 0;
    return { str: Math.round(clamp(30 + 5 * r.downs / m + 40 * acc + 8 * g, 30, 95)), tac: Math.round(clamp(25 + 8 * r.walls / m + 0.5 * r.wallBlk / m + (leader ? 10 : 0) + 6 * g, 20, 92)),
      hp: Math.round(clamp(40 + 45 * r.surv + 0.5 * r.blocked / m, 35, 95)) };
  },
  pride(S, own, relV, mvp, fame) { return 50 + 30 * S + (mvp ? 10 : 0) + (own ? -10 : Math.max(0, -(relV || 0)) * 0.8) - Math.min(20, (fame || 0) / 50); },
  autoWin: (Sme, Sopp) => clamp(0.5 + 0.8 * (Sme - Sopp), 0.1, 0.9)
};

/* ======================================================================
   경기 장면 — 세계·사람·돌·AI (그리기 없이도 돈다: simulate() 로 봇 대 봇 시험)
   ====================================================================== */
const TT_KEYS = Object.keys(TT);
const PI = Math.PI;
const angDiff = (a, b) => { let d = a - b; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; return d; };

function buildWorld(size, ter, variant) {
  const SZ = SIZE[size], k = SZ.sx;
  const WW = Math.round(W * k), WH = Math.round(H * k);
  const cols = Math.ceil(WW / TILE), rows = Math.ceil(WH / TILE);
  const key = mapKeyOf(ter, variant), mk = MAPS[key] || MAPS.field;
  const tile = new Uint8Array(cols * rows).fill(TT_KEYS.indexOf(mk.base));
  const lvl = new Int8Array(cols * rows);
  const both = (x, w, f) => { f(x); const m = 1280 - x - w; if (Math.abs(m - x) > 1) f(m); };
  const fill = (arr, v, x, y, w, h, mx) => {
    for (let r = 0; r < rows; r++) { const cy = (r + 0.5) * TILE; if (cy < y * k || cy >= (y + h) * k) continue;
      for (let c = 0; c < cols; c++) { const cx = (c + 0.5) * TILE; if (cx < x * k || cx >= (x + w) * k) continue; const i = r * cols + c; arr[i] = mx ? Math.max(arr[i], v) : v; } }
  };
  for (const z of mk.zones || []) both(z[1], z[3], xx => fill(tile, TT_KEYS.indexOf(z[0]), xx, z[2], z[3], z[4]));
  for (const z of mk.hz || []) both(z[1], z[3], xx => fill(lvl, z[0], xx, z[2], z[3], z[4], 1));
  for (const s of mk.steps || []) both(s[0], 40, xx => fill(tile, TT_KEYS.indexOf('step'), xx, s[1], 40, 40));
  const covers = [];
  const addCv = (kk, x, y, w, h, ladder) => { const d = CV[kk]; covers.push({ k: kk, x: x * k, y: y * k, w: w * k, h: h * k, ht: d.h, hp: d.hp, hpMax: d.hp, see: d.see, walk: d.walk, ladder: !!ladder, built: null }); };
  for (const c of mk.cv || []) both(c[1], c[3], xx => addCv(c[0], xx, c[2], c[3], c[4], c[5]));
  if (mk.dikes) for (const x of [250, 420, 560]) both(x, 16, xx => { addCv('dike', xx, 30, 16, 300); addCv('dike', xx, 390, 16, 300); fill(tile, TT_KEYS.indexOf('levee'), xx - 12, 30, 40, 660); });
  const piles = [];
  for (const p of mk.piles || []) both(p[0] - 15, 30, xx => piles.push({ x: (xx + 15) * k, y: p[1] * k, pk: RULE.pick, cart: 0 }));
  for (const p of mk.carts || []) both(p[0] - 20, 40, xx => piles.push({ x: (xx + 20) * k, y: p[1] * k, pk: 0.5, cart: 1 }));
  // 50대50: 사람이 많으니 돌무더기를 출발선 근처에 더 둠(같은 자리 좌우 대칭)
  if (size >= 10) for (const fy of [0.3, 0.7]) both(70, 30, xx => piles.push({ x: (xx + 15) * k, y: H * fy * k, pk: RULE.pick, cart: 0 }));
  const Wd = { size, ter, variant, key, k, WW, WH, cols, rows, tile, lvl, covers, piles, cost: new Float32Array(cols * rows), seaY: ter === 'coast' ? 470 * k : null,
    mark: size >= 10 ? { x: WW / 2, y: ter === 'coast' ? 300 * k : WH / 2, r: 90 * Math.min(k, 1.6) } : null };
  rebuildCost(Wd);
  // 돌무더기가 집·담 안에 들어가 있으면 가장 가까운 열린 칸으로 옮김(못 가는 무더기 막기)
  for (const p of piles) {
    const blocked = (x, y) => !Wd.cost[tIdx(Wd, x, y)] || covers.some(c => c.walk <= 0 && inRect(x, y, c, 18));
    if (!blocked(p.x, p.y)) continue;
    let best = null, bd = 1e9;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = (c + 0.5) * TILE, y = (r + 0.5) * TILE; if (blocked(x, y)) continue; const d = hyp(x - p.x, y - p.y); if (d < bd) { bd = d; best = { x, y }; } }
    if (best) { p.x = best.x; p.y = best.y; }
  }
  return Wd;
}
function tIdx(Wd, x, y) { const c = clamp(Math.floor(x / TILE), 0, Wd.cols - 1), r = clamp(Math.floor(y / TILE), 0, Wd.rows - 1); return r * Wd.cols + c; }
const tileAt = (Wd, x, y) => TT[TT_KEYS[Wd.tile[tIdx(Wd, x, y)]]];
const tileKey = (Wd, x, y) => TT_KEYS[Wd.tile[tIdx(Wd, x, y)]];
const lvlAt = (Wd, x, y) => Wd.lvl[tIdx(Wd, x, y)];
const inRect = (x, y, c, pad) => x >= c.x - pad && x <= c.x + c.w + pad && y >= c.y - pad && y <= c.y + c.h + pad;
function rebuildCost(Wd) {
  const { cols, rows, cost, tile, covers } = Wd;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c, cx = (c + 0.5) * TILE, cy = (r + 0.5) * TILE, t = TT[TT_KEYS[tile[i]]];
    let v = t.mv;
    for (const cv of covers) if (inRect(cx, cy, cv, 8)) { if (cv.walk <= 0) { v = 0; break; } v *= cv.walk; }
    cost[i] = v > 0 ? 1 / v : 0;
  }
  Wd.coverVer = (Wd.coverVer || 0) + 1;
}
/* A*: 칸 격자, 8방향, 모서리 자르지 않음, 노드 상한 */
function astar(Wd, sx, sy, tx, ty, cap) {
  const { cols, rows, cost } = Wd, N = cols * rows;
  let s = tIdx(Wd, sx, sy), g = tIdx(Wd, tx, ty);
  if (!cost[g]) { // 목표가 막혔으면 가장 가까운 열린 칸
    let best = -1, bd = 1e9; const gc = g % cols, gr = (g / cols) | 0;
    for (let r = Math.max(0, gr - 3); r <= Math.min(rows - 1, gr + 3); r++) for (let c = Math.max(0, gc - 3); c <= Math.min(cols - 1, gc + 3); c++) { const i = r * cols + c; if (cost[i]) { const d = (r - gr) ** 2 + (c - gc) ** 2; if (d < bd) { bd = d; best = i; } } }
    if (best < 0) return null; g = best;
  }
  if (s === g) return [];
  const gS = Wd._g || (Wd._g = new Float32Array(N)), from = Wd._f || (Wd._f = new Int32Array(N)), seen = Wd._s || (Wd._s = new Uint32Array(N));
  Wd._stamp = (Wd._stamp || 0) + 1; const stamp = Wd._stamp;
  const heap = [], hf = [];
  const push = (i, f) => { heap.push(i); hf.push(f); let n = heap.length - 1; while (n > 0) { const p = (n - 1) >> 1; if (hf[p] <= hf[n]) break; [heap[p], heap[n]] = [heap[n], heap[p]]; [hf[p], hf[n]] = [hf[n], hf[p]]; n = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(), lf = hf.pop(); if (heap.length) { heap[0] = last; hf[0] = lf; let n = 0; for (;;) { const l = 2 * n + 1, r = l + 1; let m = n; if (l < heap.length && hf[l] < hf[m]) m = l; if (r < heap.length && hf[r] < hf[m]) m = r; if (m === n) break; [heap[m], heap[n]] = [heap[n], heap[m]]; [hf[m], hf[n]] = [hf[n], hf[m]]; n = m; } } return top; };
  const gc = g % cols, gr = (g / cols) | 0, h = i => { const dc = Math.abs(i % cols - gc), dr = Math.abs(((i / cols) | 0) - gr); return Math.max(dc, dr) + 0.414 * Math.min(dc, dr); };
  seen[s] = stamp; gS[s] = 0; from[s] = -1; push(s, h(s));
  let n = 0, found = false;
  while (heap.length && n++ < (cap || 2500)) {
    const cur = pop(); if (cur === g) { found = true; break; }
    const cc = cur % cols, cr = (cur / cols) | 0;
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue; const nc = cc + dc, nr = cr + dr; if (nc < 0 || nr < 0 || nc >= cols || nr >= rows) continue;
      const ni = nr * cols + nc; if (!cost[ni]) continue;
      if (dr && dc && (!cost[cr * cols + nc] || !cost[nr * cols + cc])) continue;
      const ng = gS[cur] + cost[ni] * (dr && dc ? 1.414 : 1);
      if (seen[ni] !== stamp || ng < gS[ni]) { seen[ni] = stamp; gS[ni] = ng; from[ni] = cur; push(ni, ng + h(ni)); }
    }
  }
  if (!found) return null;
  const out = []; for (let i = g; i !== s && i >= 0; i = from[i]) out.push([(i % cols + 0.5) * TILE, (((i / cols) | 0) + 0.5) * TILE]);
  out.reverse(); return out;
}
function lineOpen(Wd, x0, y0, x1, y1) {
  const d = hyp(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(d / 16));
  for (let i = 1; i <= n; i++) { const t = i / n; if (!Wd.cost[tIdx(Wd, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t)]) return false; }
  return true;
}
function segHitsRect(x0, y0, x1, y1, c) {   // Liang–Barsky
  let t0 = 0, t1 = 1; const dx = x1 - x0, dy = y1 - y0;
  const P = [-dx, dx, -dy, dy], Q = [x0 - c.x, c.x + c.w - x0, y0 - c.y, c.y + c.h - y0];
  for (let i = 0; i < 4; i++) { if (P[i] === 0) { if (Q[i] < 0) return false; } else { const t = Q[i] / P[i]; if (P[i] < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; } } }
  return t0 <= t1;
}

/* ---------- 경기 만들기 ---------- */
function mkMatch(o) {
  const SEED = (o.seed != null ? (+o.seed >>> 0) : ((Math.random() * 4294967296) >>> 0)); _rng = mulberry32(SEED); const RNG_S = _rng;   // 1211 대전: 판 씨앗
  const size = SIZE[o.size] ? o.size : 5, SZ = SIZE[size];
  const ter = TERRAINS.indexOf(o.ter) >= 0 ? o.ter : 'field';
  const Wd = buildWorld(size, ter, o.variant || 'A');
  const S = { o, size, SZ, ter, Wd, units: [], stones: [], fx: [], notes: [], log: [], tick: 0, time: 0, timer: SZ.sec, ot: false, phase: 'play', phT: 0,
    mor: [100, 100], mark: [0, 0], markHolder: -1, lv: clamp(o.lv == null ? 1 : o.lv, 0, 2), speed: 1, perf: { ft: [], vis: 0, steps: 0 }, result: null, ctl: null,
    seed: SEED, rng: RNG_S, squads: [], groups: [[], []], hash: null, auto: !!o.auto, autoShake: !!o.autoShake, rating: RATING(), wallsUsed: [0, 0], sideName: o.sideName || [L('sj.res.side.me'), L('sj.res.side.opp')] };
  // 12/12 전장 틀: 무기·대장전·길찾기 상한·3버튼 상태(난수 안 씀 — 5대5 돌 판은 전과 같은 결과)
  S.wp = WEAPONS[o.weapon] || WEAPONS.stone; S.captainMode = size === 50 && o.captain !== false; S.sharedPath = size >= 10; S.astarLeft = ASTAR_PER_FRAME;
  S.drops = []; S.shoutCd = [0, 0]; S.rain = o.rain != null ? !!o.rain : !!WEEK.rain; S.aiBtn = size === 3 || size === 50; S.audio = null;
  const teams = [o.teamA || [], o.teamB || []];
  const kits = [o.kitA || {}, o.kitB || {}];
  for (let side = 0; side < 2; side++) {
    const roster = teams[side], n = SZ.n, spots = spawnSpots(S, side, n);
    for (let i = 0; i < n; i++) {
      const info = roster[i] || {};
      let kit = Object.assign({ shield: 'none', head: 'none', body: 'none' }, info.kit || (i === 0 || size <= 5 ? kits[side] : null) || {});
      if (S.captainMode) kit = { shield: 'none', head: 'none', body: 'none' };   // 대장전: 채비 없이 멍석만(질문 11 추천안)
      else if (size === 50) kit = Object.assign({}, unitKit((o.unitTypes && o.unitTypes[side] && o.unitTypes[side][Math.floor(i / 10)]) || ['shield', 'stone', 'sling', 'stone', 'shield'][Math.floor(i / 10)]), info.kit && i === 0 ? info.kit : {});
      if (S.wp.kind !== 'stone' && kit.shield === 'sling') kit = Object.assign({}, kit, { shield: 'none' });   // 조총·활엔 줄팔매 없음
      else if (size === 10) kit = Object.assign({ shield: 'none', head: 'none', body: 'none' }, info.kit || (o.squadKit && o.squadKit[side] && o.squadKit[side][i === 0 ? 0 : Math.floor((i - 1) / 3)]) || kits[side] || {});
      const u = mkUnit(S, side, i, info, kit, spots[i]);
      if (size === 10) u.squad = i === 0 ? 0 : Math.floor((i - 1) / 3);
      if (size === 50) u.unit = Math.floor(i / 10);
      if (S.captainMode && i === 0) { u.captain = true; u.leader = true; }
      S.units.push(u); S.groups[side].push(u);
    }
  }
  S.me = S.units.find(u => u.isMe) || S.units[0]; S.me.isMe = true; S.ctl = S.me;
  if (size === 50) for (let side = 0; side < 2; side++) for (let k = 0; k < 5; k++) {
    const mem = S.groups[side].filter(u => u.unit === k), c = centroid(mem);
    S.squads.push({ side, k, mem, x: c.x, y: c.y, dest: null, form: 'line', mode: 'advance', mor: 100, rout: false, sel: side === 0 && k === 0, think: rnd(0, 1), type: mem[0].kit.shield === 'sling' ? 'sling' : mem[0].kit.shield !== 'none' ? 'shield' : 'stone', face: side ? PI : 0 });
  }
  if (size === 10) for (let k = 0; k < 3; k++) S.squads.push({ side: 0, k, mem: S.groups[0].filter(u => u.squad === k), sel: false });
  return S;
}
function unitKit(t) { return t === 'shield' ? { shield: 'straw', head: 'none', body: 'armor' } : t === 'sling' ? { shield: 'sling', head: 'none', body: 'none' } : { shield: 'none', head: 'cap', body: 'none' }; }
function centroid(arr) { let x = 0, y = 0, n = 0; for (const u of arr) if (u.alive) { x += u.x; y += u.y; n++; } return n ? { x: x / n, y: y / n, n } : { x: 0, y: 0, n: 0 }; }
function spawnSpots(S, side, n) {
  const Wd = S.Wd, k = Wd.k, out = [], yMax = Wd.seaY ? Wd.seaY - 20 : Wd.WH - 30;
  const x0 = side ? Wd.WW - SPAWN_W * k : 30 * k, x1 = side ? Wd.WW - 30 * k : SPAWN_W * k;
  if (n >= 20) {   /* 12/12c(master): 대장전 출발이 한 줄 세로(간격 34px, 그림 키 52px)로 포개짐 → 10명 부대마다 띠를 나눠 3줄 격자 + 흔들림(지터).
       흔들림은 자리 해시(hsh)로 — 판 난수를 쓰지 않아 3대3·5대5·10대10 은 전과 같은 판 */
    const per = 10, bands = Math.ceil(n / per), bh = (yMax - 40) / bands, cw = (x1 - x0) / 3;
    for (let i = 0; i < n; i++) {
      const b = Math.floor(i / per), j = i % per, c = j % 3, r = Math.floor(j / 3), rows = Math.ceil(Math.min(per, n - b * per) / 3);
      const ry = Math.min(64, bh / (rows + 0.5));
      let x = x0 + cw * (c + 0.5) + (hsh(i * 13 + side, 71) - 0.5) * cw * 0.45, y = 40 + bh * b + bh / 2 + (r - (rows - 1) / 2) * ry + (hsh(i * 7 + side, 29) - 0.5) * ry * 0.4;
      y = clamp(y, 30, yMax);
      for (let t = 0; t < 30 && !Wd.cost[tIdx(Wd, x, y)]; t++) { y += (t % 2 ? -1 : 1) * 12 * t; y = clamp(y, 30, yMax); }
      out.push({ x, y });
    }
    return out;
  }
  const colsN = Math.max(1, Math.ceil(n / Math.max(1, Math.floor((yMax - 40) / 34)))), rowsN = Math.ceil(n / colsN);
  for (let i = 0; i < n; i++) {
    const c = i % colsN, r = Math.floor(i / colsN);
    let x = x0 + (x1 - x0) * (colsN === 1 ? 0.5 : c / (colsN - 1)), y = 40 + (yMax - 40) * ((r + 0.5) / rowsN);
    for (let t = 0; t < 30 && !Wd.cost[tIdx(Wd, x, y)]; t++) { y += (t % 2 ? -1 : 1) * 12 * t; y = clamp(y, 30, yMax); }
    out.push({ x, y });
  }
  return out;
}
function mkUnit(S, side, i, info, kit, at) {
  const sh = KIT.shield[kit.shield] || null, carry = S.wp && S.wp.kind !== 'stone' ? S.wp.carry : sh && sh.sling ? RULE.carrySling : RULE.carry;
  const lv = side === 1 ? S.lv : 1;
  const u = { id: S.units.length, side, i, name: info.name || (side ? '' : ''), x: at.x, y: at.y, face: side ? PI : 0, r: S.SZ.r, tune: (S.ter !== 'all' && TUNE[S.ter]) || null,
    hp: RULE.hp, hpMax: RULE.hp, alive: true, downT: 0, out: false, routed: false, stones: carry, carry, kit, shDur: sh && sh.dur ? sh.dur : 0,
    charge: -1, wantP: 0, aim: null, cool: rnd(0, 0.6), crouch: false, hide: false, standT: 0, exposeT: 0,
    wT: 0, stiff: false, pull: null, pullCd: 0, pullRoll: 0, swayT: 0, noThrowT: 0, subT: 0, shadowT: 0,
    hitT: 0, wobT: 0, bruiseT: 0, bruise: 0, wounds: [], revealT: 0, seen: true, lastSeen: { x: at.x, y: at.y }, flinch: 0,
    path: null, dest: null, think: rnd(0.2, 0.9), ai: AI[lv], target: null, cmd: null, squad: -1, unit: -1, mode: null, hideUntil: 0,
    pickT: 0, buildT: 0, buildAt: null, walls: 0, roof: null, climbT: 0, climbTo: null, pathT: 0,
    skill: clamp01(info.skill != null ? info.skill : (side ? 0.3 + 0.3 * S.lv : 0.5)), isMe: !!info.isMe, ret: info.ret || null, leader: !!info.leader, town: info.town || null, seed: info.seed || 0,
    sex: info.sex || 'm', age: info.age || 20, st: info.st || null,
    rec: { throws: 0, hits: 0, downs: 0, walls: 0, wallBlk: 0, blocked: 0, standT: 0 },
    mat: false, shoutT: 0, captain: false, revived: false, reviveAt: 0, reload: null, waitSq: null, wpMul: (S.wp && S.wp.chargeMul) || 0, gunAim: S.wp && S.wp.kind === 'gun' ? S.wp.aimT : 0 };
  if (!info.name) u.name = (side ? L('sj.res.side.opp') : L('sj.res.side.me')) + ' ' + (i + 1);
  return u;
}

/* ---------- 보정 ---------- */
function chargeMul0(u) { const sh = KIT.shield[u.kit.shield]; return sh ? (sh.charge || 1) * tune(u, sh.sling ? 'slingCharge' : 'shieldCharge') * (u.kit.shield === 'deung' ? tune(u, 'deungCharge') : 1) : 1; }
/* 12/12: 함성 5초 동안 ×0.9 · 활은 가득 당기기 1.2초(wp.chargeMul) — 둘 다 아니면 전과 같은 값 */
function chargeMul(u) { let m = chargeMul0(u); if (u.shoutT > 0) m *= SHOUT.buffMul; if (u.wpMul) m *= u.wpMul; return m; }
function moveMul(S, u) {
  const sh = KIT.shield[u.kit.shield], bd = KIT.body[u.kit.body];
  let m = RULE.speed * S.SZ.spd * ((sh && sh.move) || 1) * ((bd && bd.move) || 1);
  const t = tileAt(S.Wd, u.x, u.y); m *= t.mv || 0.3;
  for (const c of S.Wd.covers) if (c.walk > 0 && inRect(u.x, u.y, c, 0)) m *= c.walk;
  if (u.stiff) m *= WATER.coldSlow;
  if (u.crouch) m *= 0.45;
  if (u.charge >= 0) m *= 0.55;
  if (u.routed) m *= 1.2;
  if (u.mat) m *= MAT.move;
  return m;
}
function rangeMul(S, u, tx, ty) {
  const sh = KIT.shield[u.kit.shield];
  let m = S.SZ.rScale * ((sh && sh.range) || 1) * (sh && sh.sling ? tune(u, 'slingRange') : 1) * (tileAt(S.Wd, u.x, u.y).rg || 1);
  const dl = clamp(lvlAt(S.Wd, u.x, u.y) - lvlAt(S.Wd, tx, ty), -2, 2); m *= 1 + 0.12 * dl;
  if (u.roof) m *= 1.15;
  if (S.wp.kind !== 'stone') m *= S.wp.rangeMul || 1;
  return m;
}
const inWater = (S, u) => !u.roof && !!tileAt(S.Wd, u.x, u.y).water;
const hiddenInWater = (S, u) => inWater(S, u) && u.crouch && u.exposeT <= 0;
function sightOf(u) { let s = RULE.sight; if (u.kit.head === 'cap') s *= KIT.head.cap.sight; if (u.roof) s *= 1.3; return s; }

/* ---------- 알림·효과 ---------- */
function note(S, key, dur, vars) {
  const text = L(key, vars);
  S.notes.push({ key, text, t: 0, dur: dur || 1.4 });
  if (S.notes.length > 3) S.notes.shift();
  S.log.push({ key, text, t: +S.time.toFixed(2) });
  if (S.pauseOn && S.pauseOn.indexOf(key) >= 0) S.paused = key;
}
function fx(S, kind, x, y, extra) { if (S.fx.length >= 60) S.fx.shift(); S.fx.push(Object.assign({ kind, x, y, t: 0, dur: kind === 'ring' ? 0.8 : kind === 'shadow' ? (S.rating === 'adult' ? 1.5 : 1.0) : 0.35 }, extra || {})); }

/* ---------- 소리(오너 E5, 실제 녹음 CC0 — 출처표 그림소리목록) ----------
   같은 갈래 동시 상한(던짐 4·총 3·시위 4 …), 전체 동시 8, 화면 밖은 소리 없음, 같은 갈래 0.08초 안은 하나로.
   S.audio 에 부른 수·낸 수·동시 최대를 남김(시험은 소리 0 이라 이 기록으로 잰다). 실제 재생은 게임 소리(AUD·SND.vol.sfx)를 따름 */
const SND_DIR = 'snd/sk1212/';
const SNDF = { sk_whoosh1: 0.43, sk_whoosh2: 0.33, sk_thud0: 0.78, sk_thud1: 0.7, sk_thud2: 0.7, sk_hit0: 0.4, sk_hit1: 0.4, sk_hit2: 0.4, sk_shout_far: 3, sk_shout_mid: 3, sk_shout_near: 2.68,
  mk_fire1: 1.91, mk_fire2: 2.4, mk_fire3: 2.04, mk_match: 0.6, mk_ram: 0.37, bw_release: 0.54, bw_hit: 0.26 };
const SND_MAX = { throw: 4, fire: 3, block: 3, hit: 4, shout: 3, other: 2 }, SND_ALL = 8;
function snd(S, grp, ids, x, y, vol) {
  if (!ids || !ids.length) return;
  const A = S.audio || (S.audio = { calls: 0, played: 0, skipped: 0, by: {}, live: [], maxLive: 0, last: {}, perSec: {}, k: 0 });
  A.calls++;
  const now = S.time;
  for (let i = A.live.length - 1; i >= 0; i--) if (A.live[i].end <= now) A.live.splice(i, 1);
  let v = vol || 1;
  if (x != null && S.view) { const w = S.view, pad = 40; if (x < w.x - pad || x > w.x + w.w + pad || y < w.y - pad || y > w.y + w.h + pad) { A.skipped++; return; }
    const d = hyp(x - (w.x + w.w / 2), y - (w.y + w.h / 2)); v *= clamp(1 - d / Math.max(w.w, 1), 0.35, 1); }
  if (grp !== 'shout' && A.last[grp] != null && now - A.last[grp] < 0.08) { A.skipped++; return; }
  let g = 0; for (const l of A.live) if (l.g === grp) g++;
  if (A.live.length >= SND_ALL || g >= (SND_MAX[grp] || 2)) { A.skipped++; return; }
  const id = ids[(A.k++) % ids.length];
  A.live.push({ g: grp, end: now + (SNDF[id] || 0.5) }); A.last[grp] = now; A.played++; A.by[grp] = (A.by[grp] || 0) + 1; A.maxLive = Math.max(A.maxLive, A.live.length);
  const sec = Math.floor(now); A.perSec[sec] = (A.perSec[sec] || 0) + 1;
  if (S.auto || S.silent) return;
  sndPlay(id, v);
}
/* 게임 소리(AUD·SND 는 game_*.js 의 맨 위 const — window 에 안 붙으므로 typeof 로 찾음) */
function sndPlay(id, v) {
  try {
    const A = typeof AUD !== 'undefined' ? AUD : window.AUD, Sd = typeof SND !== 'undefined' ? SND : window.SND;
    if (A && A.on && typeof A.play === 'function') { const base = Sd && Sd.vol && Sd.vol.sfx != null ? Sd.vol.sfx : 0.5; A.play(SND_DIR + id + '.mp3', clamp(base * (v == null ? 1 : v), 0, 1)); }
  } catch (e) {}
}
function audioStats(S) { const A = S.audio; if (!A) return { calls: 0, played: 0, skipped: 0, maxLive: 0, maxPerSec: 0, by: {} }; let mx = 0; for (const k in A.perSec) mx = Math.max(mx, A.perSec[k]); return { calls: A.calls, played: A.played, skipped: A.skipped, maxLive: A.maxLive, maxPerSec: mx, by: Object.assign({}, A.by) }; }

/* ---------- 공간 격자(64px) ---------- */
function buildHash(S) {
  const cs = 64, gc = Math.ceil(S.Wd.WW / cs) + 1, gr = Math.ceil(S.Wd.WH / cs) + 1;
  if (!S.hash || S.hash.gc !== gc) S.hash = { cs, gc, gr, cells: Array.from({ length: gc * gr }, () => []) };
  const H_ = S.hash; for (const c of H_.cells) c.length = 0;
  for (const u of S.units) if (u.alive && !u.out) { const c = clamp(Math.floor(u.x / cs), 0, gc - 1), r = clamp(Math.floor(u.y / cs), 0, gr - 1); H_.cells[r * gc + c].push(u); }
}
function near(S, x, y, rad, fn) {
  const H_ = S.hash, cs = H_.cs, c0 = clamp(Math.floor((x - rad) / cs), 0, H_.gc - 1), c1 = clamp(Math.floor((x + rad) / cs), 0, H_.gc - 1), r0 = clamp(Math.floor((y - rad) / cs), 0, H_.gr - 1), r1 = clamp(Math.floor((y + rad) / cs), 0, H_.gr - 1);
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) for (const u of H_.cells[r * H_.gc + c]) if (fn(u) === false) return;
}

/* ---------- 던지기·돌 ---------- */
function beginCharge(S, u) {
  if (!u.alive || u.cool > 0 || u.noThrowT > 0 || u.subT > 0 || u.pull || u.buildT > 0 || u.climbT > 0) return false;
  if (u.mat || u.reload) return false;   // 12/12: 멍석 든 동안·장전 중엔 못 던짐/쏨
  if (u.stones <= 0) { if (u === S.ctl && !S.auto) note(S, S.wp.kind === 'gun' ? 'sk.n.noammo' : S.wp.kind === 'bow' ? 'sk.n.noarrow' : 'sj.n.nostone', 1.0); return false; }
  if (u.crouch) { u.crouch = false; u.standT = RULE.standUp; if (u === S.ctl && !S.auto) note(S, 'sj.n.stand', 0.6); }
  u.charge = 0; return true;
}
function powerOf(u) { if (u.gunAim) return clamp01(u.charge / u.gunAim); return calc.power(Math.max(0, u.charge - (u.standT > 0 ? 0 : 0)), chargeMul(u)); }
/* 12/12 조총: 누르고 있는 시간 = 겨눔(오래 겨눌수록 덜 흩어짐, 너무 오래면 흔들림). 총알은 곧게 최대 거리까지 날아 처음 닿는 사람을 맞힘 */
function fireGun(S, u, ax, ay, landAt) {
  const wp = S.wp, held = u.charge; u.charge = -1;
  if (u.stones <= 0) return;
  if (R01() < wp.misfire * (S.rain ? 3 : 1)) {   // 불발: 탄은 남고 장전 절반부터 다시
    u.reload = { t: 0, step: 2 }; u.revealT = Math.max(u.revealT, 0.6); snd(S, 'other', wp.snd.match, u.x, u.y, 0.7);
    if (u === S.ctl && !S.auto) note(S, 'sk.n.misfire', 0.9); S.perf.misfire = (S.perf.misfire || 0) + 1; return;
  }
  const steady = clamp01(held / wp.aimT), tx = landAt ? landAt.x : ax, ty = landAt ? landAt.y : ay;
  const a0 = Math.atan2(ty - u.y, tx - u.x), maxR = calc.range(1, rangeMul(S, u, tx, ty));
  let sp = (wp.spread0 + wp.spreadAim * (1 - steady)) * (1 - 0.4 * u.skill);
  if (held > wp.holdMax) sp += wp.shake * (held - wp.holdMax);
  if (u.swayT > 0) sp *= 2;
  const a = a0 + rnd(-sp, sp);
  u.face = a0; u.stones--; u.rec.throws++; u.revealT = wp.revealT; u.reload = { t: 0, step: 0 };
  if (inWater(S, u)) u.exposeT = WATER.expose;
  const mx = u.x + Math.cos(a0) * 18, my = u.y + Math.sin(a0) * 18;
  fx(S, 'smoke', mx, my, { dur: wp.revealT, a: a0 }); fx(S, 'flash', mx, my, { dur: 0.12, a: a0 });
  snd(S, 'fire', wp.snd.fire, u.x, u.y);
  spawnStone(S, { x0: u.x, y0: u.y, x1: clamp(u.x + Math.cos(a) * maxR, 0, S.Wd.WW), y1: clamp(u.y + Math.sin(a) * maxR, 0, S.Wd.WH), p: steady, side: u.side, owner: u, z0: u.roof ? 95 : 32, kind: 'ball' });
}
/* 놓기: 방향(ax,ay) 쪽으로 힘만큼 날린다(사람 조작). AI 는 landAt 으로 떨어질 자리를 준다 */
function release(S, u, ax, ay, landAt) {
  if (u.charge < 0) return;
  if (S.wp.kind === 'gun') return fireGun(S, u, ax, ay, landAt);
  const p = powerOf(u), held = u.charge; u.charge = -1;
  if (u.stones <= 0) return;
  const mul = rangeMul(S, u, ax, ay);
  let dx = ax - u.x, dy = ay - u.y, d = hyp(dx, dy) || 1; dx /= d; dy /= d;
  const dist = landAt ? hyp(landAt.x - u.x, landAt.y - u.y) : calc.range(p, mul);
  let lx = landAt ? landAt.x : u.x + dx * dist, ly = landAt ? landAt.y : u.y + dy * dist;
  const sh = KIT.shield[u.kit.shield];
  let sp = dist * RULE.spread * (1 - 0.5 * u.skill) * (p >= RULE.lobAt ? RULE.lobSpread : 1) * ((sh && sh.spread) || 1) * (sh && sh.sling ? tune(u, 'slingSpread') : 1);
  if (held > RULE.wobbleAt) sp += dist * 0.02 * Math.floor((held - RULE.wobbleAt) / 0.1);
  if (u.swayT > 0) sp *= 2;
  const a = rnd(0, 2 * PI), rr = sp * Math.sqrt(R01()); lx += Math.cos(a) * rr; ly += Math.sin(a) * rr;
  u.face = Math.atan2(dy, dx); u.stones--; u.cool = RULE.recover; u.rec.throws++; u.revealT = RULE.reveal;
  if (inWater(S, u)) u.exposeT = WATER.expose;
  const bow = S.wp.kind === 'bow';
  snd(S, 'throw', bow ? S.wp.snd.release : S.wp.snd.throw, u.x, u.y, 0.8);
  spawnStone(S, { x0: u.x, y0: u.y, x1: clamp(lx, 0, S.Wd.WW), y1: clamp(ly, 0, S.Wd.WH), p, side: u.side, owner: u, z0: u.roof ? 95 : 30, kind: bow ? 'arrow' : undefined });
}
function spawnStone(S, s) {
  s.lob = s.p >= RULE.lobAt; s.peak = calc.peak(s.p); s.t = 0; s.n = s.n || 1;
  const d = hyp(s.x1 - s.x0, s.y1 - s.y0); s.dur = s.lob ? 0.6 + d / 800 : 0.3 + d / 950; s.x = s.x0; s.y = s.y0; s.z = s.z0;
  if (s.kind === 'ball') { s.lob = false; s.peak = 0; s.dur = Math.max(0.05, d / (S.wp.speed || 900)); }
  const owner = s.owner, off = S.size === 50 && owner && owner.unit >= 0 && S.squads[owner.side * 5 + owner.unit] && S.squads[owner.side * 5 + owner.unit].off;
  if (S.stones.length >= S.SZ.proj || off) {   // 상한·화면 밖: 돌 무리로 묶음
    let best = null, bd = 1e9;
    for (const q of S.stones) if (q.side === s.side && q.t < 0.5) { const dd = hyp(q.x1 - s.x1, q.y1 - s.y1); if (dd < bd) { bd = dd; best = q; } }
    if (best && (S.stones.length >= S.SZ.proj || bd < 160)) { best.n += s.n; best.cl = true; S.perf.merged = (S.perf.merged || 0) + 1; return best; }
    if (S.stones.length >= S.SZ.proj) { S.perf.dropped = (S.perf.dropped || 0) + 1; return null; }
  }
  S.stones.push(s); return s;
}
function stoneZ(s, t) { if (s.kind === 'ball') return s.z0; return s.z0 * (1 - t) + 10 * t + 4 * s.peak * t * (1 - t); }
/* 12/12 총알·화살이 날다 사람에 닿을 때: 바로 앞 반 엄폐(높이 15~30)가 있으면 서 있으면 반, 숙이면 다 막음(돌의 land 와 같은 규칙) */
function halfCoverBlocks(S, s, u) {
  const dx = s.x0 - u.x, dy = s.y0 - u.y, dd = hyp(dx, dy) || 1, px = u.x + dx / dd * (u.r + 10), py = u.y + dy / dd * (u.r + 10);
  for (const c of S.Wd.covers) if (c.ht >= 15 && c.ht <= 30 && inRect(px, py, c, 4)) { if (u.crouch || R01() < 0.5) return c; }
  return null;
}
function addDrop(S, x, y) { if (S.wp.kind !== 'bow') return; if (S.drops.length >= 140) S.drops.shift(); S.drops.push({ x, y }); }
function stepStones(S, dt) {
  const Wd = S.Wd;
  for (let i = S.stones.length - 1; i >= 0; i--) {
    const s = S.stones[i]; let dead = false;
    for (let sub = 0; sub < 2 && !dead; sub++) {
      s.t = Math.min(1, s.t + dt / 2 / s.dur);
      s.x = s.x0 + (s.x1 - s.x0) * s.t; s.y = s.y0 + (s.y1 - s.y0) * s.t; s.z = stoneZ(s, s.t);
      // 엄폐물에 막힘
      for (const c of Wd.covers) {
        if (c.ht <= s.z || !inRect(s.x, s.y, c, 2)) continue;
        if (s.owner && s.owner.roof === c) continue;
        hitCover(S, c, s); dead = true; break;
      }
      if (dead) break;
      // 낮게 나는 돌은 지나가는 길의 사람도 맞힘(던진 사람 근처 제외)
      if (!s.lob && !s.cl && s.z < 75 && s.t > 0.12) {
        let hitU = null; const R = S.SZ.hitR * 0.8;
        near(S, s.x, s.y, R + 4, u => { if (u.side !== s.side && u.alive && u.downT <= 0 && u.subT <= 0 && hyp(u.x - s.x, u.y - s.y) < R * (u.crouch ? 0.6 : 1)) { hitU = u; return false; } });
        if (hitU && !(hiddenInWater(S, hitU) && R01() > WATER.hitMul)) {
          if (s.kind) { const hc = halfCoverBlocks(S, s, hitU); if (hc) hitCover(S, hc, s); else applyHit(S, hitU, s); }   // 12/12 총알·화살
          else applyHit(S, hitU, s);
          dead = true; }
      }
      if (!dead && s.t >= 1) { land(S, s); dead = true; }
    }
    if (dead) S.stones.splice(i, 1);
  }
}
function hitCover(S, c, s) {
  fx(S, 'dust', s.x, s.y);
  if (s.kind === 'arrow') addDrop(S, s.x, s.y);
  if (c.built && c.built.side !== s.side) c.built.rec.wallBlk += s.n;
  if (c.hpMax > 0) {
    c.hp -= s.n;
    if (c.hp <= 0) {
      const i = S.Wd.covers.indexOf(c);
      if (c.k === 'cart' || c.k === 'jars' || c.k === 'boat') Object.assign(c, { k: 'rubble', ht: CV.rubble.h, hp: 0, hpMax: 0, see: 0, walk: CV.rubble.walk });
      else if (i >= 0) S.Wd.covers.splice(i, 1);
      if (c.built && (c.built.side === 0 || S.size <= 5)) note(S, 'sj.n.wallbroken', 1.2);
      rebuildCost(S.Wd);
    }
  }
}
function land(S, s) {
  fx(S, 'dust', s.x1, s.y1);
  if (s.kind === 'ball') return;   // 총알: 날아가는 길에서만 맞음
  const R = S.SZ.hitR;
  if (s.cl || s.n > 1) {   // 돌 무리: 떨어진 원 안의 상대에게 확률로 나눔
    const rad = 40 + 6 * Math.sqrt(s.n), pool = [];
    near(S, s.x1, s.y1, rad, u => { if (u.side !== s.side && u.alive && u.downT <= 0 && hyp(u.x - s.x1, u.y - s.y1) < rad) pool.push(u); });
    if (pool.length) for (let k = 0; k < s.n; k++) if (R01() < 0.42) { const u = pick(pool); if (u.alive) applyHit(S, u, s); }
    return;
  }
  let best = null, bd = 1e9;
  near(S, s.x1, s.y1, R + 4, u => {
    if (u.side === s.side || !u.alive || u.downT > 0 || u.subT > 0) return;
    const d = hyp(u.x - s.x1, u.y - s.y1), rr = R * (u.crouch ? 0.6 : 1);
    if (d < rr && d < bd) { bd = d; best = u; }
  });
  if (!best) { if (s.kind === 'arrow') addDrop(S, s.x1, s.y1); return; }
  if (hiddenInWater(S, best) && R01() > WATER.hitMul) { fx(S, 'ring', s.x1, s.y1); return; }
  // 바로 앞 반 엄폐(높이 30 이하): 서 있으면 50% 막음(다리), 숙이면 다 막음 — 높은 담은 길에서 이미 막힘
  const dx = s.x0 - best.x, dy = s.y0 - best.y, dd = hyp(dx, dy) || 1, px = best.x + dx / dd * (best.r + 10), py = best.y + dy / dd * (best.r + 10);
  for (const c of S.Wd.covers) if (c.ht >= 15 && c.ht <= 30 && inRect(px, py, c, 4) && !s.lob) { if (best.crouch || R01() < 0.5) { hitCover(S, c, s); return; } }
  applyHit(S, best, s);
}
function applyHit(S, u, s) {
  if (!u.alive || u.downT > 0) return false;
  const owner = s.owner;
  // 12/12 멍석 방패: 앞 ±60° 에서 오는 것 막기(조총·활은 wp.matMul 배)
  if (u.mat) {
    const inc = Math.atan2(s.y0 - u.y, s.x0 - u.x);
    if (Math.abs(angDiff(inc, u.face)) <= MAT.arc && R01() < MAT.block * (S.wp.matMul != null ? S.wp.matMul : 1) * (s.lob ? 0.5 : 1)) {
      u.rec.blocked++; fx(S, 'block', u.x, u.y, { a: u.face }); S.perf.blocks = (S.perf.blocks || 0) + 1; snd(S, 'block', S.wp.snd.block || WEAPONS.stone.snd.block, u.x, u.y); return 'blocked';
    }
  }
  const sh = KIT.shield[u.kit.shield];
  if (sh && sh.block && u.shDur > 0) {
    const inc = Math.atan2(s.y0 - u.y, s.x0 - u.x);
    if (Math.abs(angDiff(inc, u.face)) <= PI / 3) {
      let b = sh.block[u.charge >= 0 ? 1 : 0] * tuneBlock(u, u.kit.shield); if (s.lob) b *= 0.5; if (shieldLine(S, u)) b += SHIELD_LINE;
      if (S.wp.kind !== 'stone') b *= (S.wp.blockMul && S.wp.blockMul[u.kit.shield] != null) ? S.wp.blockMul[u.kit.shield] : 1;
      if (R01() < b) {
        u.shDur--; u.rec.blocked++; fx(S, 'block', u.x, u.y, { a: u.face }); S.perf.blocks = (S.perf.blocks || 0) + 1; snd(S, 'block', S.wp.snd.block || WEAPONS.stone.snd.block, u.x, u.y);
        if (u.shDur <= 0) { u.kit = Object.assign({}, u.kit, { shield: 'none' }); if (u === S.ctl || (u.side === 0 && S.size <= 5)) note(S, 'sj.n.shieldbroken', 1.2); }
        return 'blocked';
      }
    }
  }
  let dmg = calc.damage(s.p) * (s.lob ? RULE.lobDmg : 1) * (owner && owner.kit && owner.kit.shield === 'sling' ? tune(owner, 'slingDmg') : 1);
  if (s.kind === 'ball') dmg = S.wp.dmg; else if (s.kind === 'arrow') dmg = (S.wp.dmg0 + S.wp.dmgSpan * s.p) * (s.lob ? RULE.lobDmg : 1);
  const dist = hyp(s.x0 - u.x, s.y0 - u.y), headP = dist < 200 ? 0.15 : dist > 450 ? 0.05 : RULE.headP, head = R01() < headP;
  if (head) dmg *= u.kit.head === 'cap' ? KIT.head.cap.headMul : RULE.headMul; else if (u.kit.body === 'armor') dmg *= Math.min(1, KIT.body.armor.bodyMul * tune(u, 'armor'));
  u.hp -= dmg; u.hitT = 0.2; u.flinch = Math.atan2(u.y - s.y0, u.x - s.x0); u.revealT = Math.max(u.revealT, 0.5);
  if (owner) owner.rec.hits++;
  S.perf.hits = (S.perf.hits || 0) + 1;
  // 다친 표현: 청소년판 = 멍(푸른 동그라미 1초)·흙먼지 / 19금판 = + 휘청임 0.4초, 이마·얼굴·팔 찢긴 상처(피가 배고 조금 흐름, 판 동안 쌓임, 최대 6), 멍은 끝까지
  const adult = S.rating === 'adult';
  if (head) u.bruiseT = 1;
  if (adult && EXT && EXT.onHit) EXT.onHit(S, u, head);   // 19금판 빌드만: 휘청임·멍 쌓임·찢긴 상처(게임 난수 안 씀)
  fx(S, 'dust', u.x, u.y);
  snd(S, 'hit', s.kind === 'arrow' ? S.wp.snd.hit : WEAPONS.stone.snd.hit, u.x, u.y, 0.8);
  if (u.hp <= 0) down(S, u, owner);
  return true;
}
function down(S, u, by) {
  u.hp = 0; u.alive = false; u.downT = RULE.downT; u.charge = -1; u.pull = null;
  if (by) by.rec.downs++;
  if (S.SZ.morale) { S.mor[u.side] = Math.max(0, S.mor[u.side] - S.SZ.mDown); S.mor[1 - u.side] = Math.min(100, S.mor[1 - u.side] + S.SZ.mKill); }
  if (S.size === 50 && u.unit >= 0) { const q = S.squads[u.side * 5 + u.unit]; if (q && !q.rout) { q.mor -= 12; if (q.mor <= 0) routSquad(S, q); } }
  if (u.captain) {   // 12/12 대장전: 사기 −30, 한 번만 10초 뒤 다시 일어남
    S.mor[u.side] = Math.max(0, S.mor[u.side] - CAPTAIN.morLoss); note(S, 'sk.n.capDown', 1.4);
    if (!u.revived) u.reviveAt = S.time + CAPTAIN.reviveT;
  }
  if (S.size < 50 || u === S.me) note(S, 'sj.n.down', 1.2, { n: u.name });
  if (u === S.ctl && S.size <= 5) { const nx = S.groups[0].find(x => x.alive); if (nx) S.ctl = nx; }
}
function reviveCaptain(S, u) {
  const at = spawnSpots(S, u.side, 1)[0];
  Object.assign(u, { alive: true, out: false, downT: 0, hp: CAPTAIN.reviveHp, revived: true, reviveAt: 0, x: at.x, y: at.y, charge: -1, dest: null, path: null, mat: false, routed: false, stones: u.carry, reload: null });
  u.lastSeen.x = u.x; u.lastSeen.y = u.y; note(S, 'sk.n.capUp', 1.4); fx(S, 'ring', u.x, u.y);
}
/* 12/12 3버튼 — 내 몫: 대장전 = 내 소대(1부대 10명), 3대3·5대5 = 나 혼자. AI 편도 같은 함수(함성) */
function myGroup(S, side) {
  if (S.size === 50) { const q = S.squads[side * 5]; return q ? q.mem.filter(u => u.alive && !u.routed) : []; }
  if (side === 0) return S.ctl && S.ctl.alive ? [S.ctl] : [];
  return S.groups[side].filter(u => u.alive && !u.routed);
}
function setMat(S, side, on) {
  const g = myGroup(S, side); if (!g.length) return false;
  for (const u of g) { u.mat = !!on; if (on) { u.charge = -1; u.crouch = false; u.hide = false; u.aim = null; } }
  if (on && side === 0 && !S.auto) note(S, 'sk.n.matUp', 0.8);
  return true;
}
function doShout(S, side) {
  if (S.shoutCd[side] > 0) { if (side === 0 && !S.auto) note(S, 'sk.n.shoutCd', 0.8); return false; }
  const g = myGroup(S, side); if (!g.length) return false;
  S.shoutCd[side] = SHOUT.cd;
  for (const u of g) u.shoutT = SHOUT.buffT;
  if (S.size === 50) {
    const q = S.squads[side * 5]; if (q && !q.rout) q.mor = Math.min(100, q.mor + SHOUT.mor);
    S.mor[side] = Math.min(100, S.mor[side] + SHOUT.mor * 0.2);
    const c = centroid(g); let en = null, bd = 1e9;
    for (const o of S.squads) { if (o.side === side || o.rout) continue; const oc = centroid(o.mem); if (!oc.n) continue; const d = hyp(oc.x - c.x, oc.y - c.y); if (d < bd) { bd = d; en = o; } }
    if (en) { en.mor -= SHOUT.enemy; if (en.mor <= 0) routSquad(S, en); }
  } else if (S.SZ.morale) S.mor[side] = Math.min(100, S.mor[side] + SHOUT.mor);
  const c = centroid(g), many = S.size === 50;
  snd(S, 'shout', ['sk_shout_near'], c.x, c.y, many ? 1 : 0.6); if (many) { snd(S, 'shout', ['sk_shout_mid'], c.x, c.y, 0.8); snd(S, 'shout', ['sk_shout_far'], c.x, c.y, 0.6); }
  fx(S, 'shout', c.x, c.y, { dur: 1.2, side });
  if (side === 0 && !S.auto) note(S, 'sk.n.shout', 1.0);
  S.perf.shouts = (S.perf.shouts || 0) + 1;
  return true;
}
function doGather(S, side) {
  const g = myGroup(S, side); let n = 0;
  for (const u of g) { if (u.stones >= u.carry || u.buildT > 0 || u.climbT > 0) continue; u.mat = false; u.armful = true; u.charge = -1; gather(S, u); if (u.dest) n++; }
  if (n && side === 0 && !S.auto) note(S, 'sk.n.gather', 0.8);
  return n;
}
/* AI 편(그리고 봇끼리 시험의 내 편)의 함성: 1초마다 한 번 보고, 사기가 70 아래거나 사람이 적으면 */
function aiButtons(S) {
  if (!S.aiBtn || S.tick % 30) return;
  for (let side = 0; side < 2; side++) {
    if (side === 0 && !S.auto) continue;
    if (S.shoutCd[side] > 0) continue;
    const live = [0, 1].map(s => S.groups[s].filter(u => u.alive && !u.routed).length);
    if ((S.SZ.morale && S.mor[side] < 70) || (!S.SZ.morale && live[side] < live[1 - side])) doShout(S, side);
  }
}
function routSquad(S, q) {
  q.rout = true; q.mor = 0;
  for (const u of q.mem) if (u.alive) { u.routed = true; u.charge = -1; u.dest = { x: q.side ? S.Wd.WW - 10 : 10, y: u.y }; u.path = null; }
  note(S, 'sj.n.unitrout', 1.4, { n: (q.side ? L('sj.res.side.opp') + ' ' : '') + L('sj.unit', { n: q.k + 1 }) });
}
function shieldLine(S, u) {
  if (!S.hash || (S.ter !== 'field' && S.ter !== 'paddy' && S.size <= 5)) return false;
  let n = 0; near(S, u.x, u.y, 60, v => { if (v !== u && v.side === u.side && v.alive && v.shDur > 0 && Math.abs(v.x - u.x) < 30) n++; });
  return n >= 2;
}

/* ---------- 담 쌓기 ---------- */
function canWall(S, u) {
  if (!S.wp.wall || u.mat) return false;   // 12/12: 조총·활은 담 쌓기 없음
  if (u.stones < RULE.wallCost || u.buildT > 0 || !u.alive || u.roof || inWater(S, u)) return false;
  if (S.size <= 5) return u.walls < S.SZ.wallPer;
  return S.wallsUsed[u.side] < S.SZ.wallTeam;
}
function startWall(S, u, dirA) {
  if (!canWall(S, u)) return false;
  const a = dirA == null ? u.face : dirA, cx = u.x + Math.cos(a) * 30, cy = u.y + Math.sin(a) * 30, L_ = RULE.wallLen, T = 16;
  const vert = Math.abs(Math.cos(a)) >= Math.abs(Math.sin(a));
  const rect = vert ? { x: cx - T / 2, y: cy - L_ / 2, w: T, h: L_ } : { x: cx - L_ / 2, y: cy - T / 2, w: L_, h: T };
  if (rect.x < 0 || rect.y < 0 || rect.x + rect.w > S.Wd.WW || rect.y + rect.h > S.Wd.WH) return false;
  for (const c of S.Wd.covers) if (c.walk <= 0 && !(rect.x > c.x + c.w || rect.x + rect.w < c.x || rect.y > c.y + c.h || rect.y + rect.h < c.y)) return false;
  u.buildT = S.SZ.wallT; u.buildAt = rect; u.charge = -1; u.dest = null; u.path = null; u.face = a;
  return true;
}
function finishWall(S, u) {
  const r = u.buildAt; u.buildAt = null; if (!r) return;
  u.stones -= RULE.wallCost; u.walls++; u.rec.walls++; S.wallsUsed[u.side]++;
  S.Wd.covers.push({ k: 'stonewall', x: r.x, y: r.y, w: r.w, h: r.h, ht: CV.stonewall.h, hp: RULE.wallHp, hpMax: RULE.wallHp, see: 0, walk: 0, ladder: false, built: u });
  rebuildCost(S.Wd);
  // 담 안에 끼인 사람은 밖으로
  for (const v of S.units) if (v.alive && inRect(v.x, v.y, r, v.r)) pushOut(S, v);
}

/* ---------- 이동 ---------- */
function setDest(S, u, x, y) {
  x = clamp(x, 10, S.Wd.WW - 10); y = clamp(y, 10, S.Wd.WH - 10);
  u.dest = { x, y }; u.path = null; u.pathT = 0; u.waitSq = null;
  if (u.roof) { // 지붕에서 내려옴
    const c = u.roof; u.roof = null; u.x = c.x + c.w / 2; u.y = c.y + c.h + u.r + 4; u.climbT = 1.0;
  }
  if (u.buildT > 0) { u.buildT = 0; u.buildAt = null; }
}
function steer(S, u, dt) {
  if (!u.dest || u.climbT > 0 || u.buildT > 0 || u.subT > 0 || u.downT > 0) return;
  if (u.waitSq) return;   // 12/12: 부대 무리 경로를 기다림(resolveSquadPaths)
  const Wd = S.Wd;
  if (!u.path) {
    if (lineOpen(Wd, u.x, u.y, u.dest.x, u.dest.y)) u.path = [[u.dest.x, u.dest.y]];
    else {
      if (S.sharedPath) { if (S.astarLeft <= 0) { S.perf.astarWait = (S.perf.astarWait || 0) + 1; return; } S.astarLeft--; }   // 12/12: 프레임당 상한 — 넘으면 다음 프레임에
      u.path = astar(Wd, u.x, u.y, u.dest.x, u.dest.y, S.size === 50 ? 1200 : 2500) || [[u.dest.x, u.dest.y]]; if (u.path.length) u.path[u.path.length - 1] = [u.dest.x, u.dest.y]; S.perf.astar = (S.perf.astar || 0) + 1; }
  }
  if (!u.path.length) { u.dest = null; u.path = null; return; }
  const wp = u.path[0], dx = wp[0] - u.x, dy = wp[1] - u.y, d = hyp(dx, dy);
  if (d < 6) { u.path.shift(); if (!u.path.length) { u.dest = null; u.path = null; } return; }
  let sp = moveMul(S, u);
  const l0 = lvlAt(Wd, u.x, u.y), nx = u.x + dx / d * Math.min(d, sp * dt), ny = u.y + dy / d * Math.min(d, sp * dt), l1 = lvlAt(Wd, nx, ny);
  if (l1 > l0) sp *= 0.7; else if (l1 < l0) sp *= 1.1;
  const step = Math.min(d, sp * dt);
  const ox = u.x, oy = u.y;
  tryMove(S, u, dx / d * step, dy / d * step);
  // 막혀 제자리면 길을 다시 찾고, 세 번 막히면 목표를 버림
  if (hyp(u.x - ox, u.y - oy) < step * 0.2) { u.stuckT = (u.stuckT || 0) + dt; if (u.stuckT > 1.0) { u.stuckT = 0; u.stuckN = (u.stuckN || 0) + 1; u.path = null; if (u.stuckN >= 3) { u.stuckN = 0; u.dest = null; u.think = 0; } } }
  else if (u.stuckT) u.stuckT = Math.max(0, u.stuckT - dt);
  if (u.charge < 0) u.face = Math.atan2(dy, dx);
}
function tryMove(S, u, mx, my) {
  const Wd = S.Wd, ox = u.x, oy = u.y;
  u.x = clamp(u.x + mx, u.r, Wd.WW - u.r); u.y = clamp(u.y + my, u.r, Wd.WH - u.r);
  if (!tileAt(Wd, u.x, u.y).mv) { // 깊은 물: 못 들어감
    if (u === S.ctl && tileKey(Wd, u.x, u.y) === 'deep' && !S.auto && (S.time - (S._deepNote || -9)) > 3) { S._deepNote = S.time; note(S, 'sj.n.deep', 1.0); }
    u.x = ox; u.y = oy; u.path = null; return false;
  }
  pushOut(S, u);
  return true;
}
function pushOut(S, u) {
  for (const c of S.Wd.covers) {
    if (c.walk > 0 || !inRect(u.x, u.y, c, u.r)) continue;
    const l = u.x - (c.x - u.r), r = c.x + c.w + u.r - u.x, t = u.y - (c.y - u.r), b = c.y + c.h + u.r - u.y, m = Math.min(l, r, t, b);
    if (m === l) u.x = c.x - u.r; else if (m === r) u.x = c.x + c.w + u.r; else if (m === t) u.y = c.y - u.r; else u.y = c.y + c.h + u.r;
  }
}
function separate(S, u, dt) {
  let px = 0, py = 0;
  near(S, u.x, u.y, u.r * 2, v => { if (v === u) return; const dx = u.x - v.x, dy = u.y - v.y, d = hyp(dx, dy); if (d > 0 && d < u.r * 1.8) { const f = (u.r * 1.8 - d) / d; px += dx * f; py += dy * f; } });
  if (px || py) tryMove(S, u, clamp(px * 0.5, -60 * dt, 60 * dt), clamp(py * 0.5, -60 * dt, 60 * dt));
}
function nearestCover(S, u, tg, maxD) {
  let best = null, bd = maxD || 220;
  for (const c of S.Wd.covers) {
    if (c.ht < 15 || c.walk > 0.5 && c.k !== 'straw') continue;
    const cx = c.x + c.w / 2, cy = c.y + c.h / 2, ax = cx - tg.x, ay = cy - tg.y, ad = hyp(ax, ay) || 1;
    const off = Math.max(c.w, c.h) / 2 + u.r + 6, px = cx + ax / ad * off, py = cy + ay / ad * off;
    if (!S.Wd.cost[tIdx(S.Wd, px, py)]) continue;
    const d = hyp(px - u.x, py - u.y);
    if (d < bd) { bd = d; best = { x: px, y: py, c }; }
  }
  return best;
}
function atCover(S, u) { for (const c of S.Wd.covers) if (c.ht >= 15 && inRect(u.x, u.y, c, u.r + 10)) return c; return null; }
function ladderNear(S, u, rad) { for (const c of S.Wd.covers) if (c.ladder && hyp(u.x - (c.x + c.w / 2), u.y - (c.y + c.h + 8)) < (rad || 40)) return c; return null; }
function climb(S, u, c) {
  if (!c || u.kit.shield === 'wood' || u.roof) return false;
  u.climbT = 2.0; u.climbTo = c; u.dest = null; u.path = null; u.charge = -1; return true;
}

/* ---------- 시야(사람마다 10걸음에 한 번) ---------- */
function losBlocked(S, a, b) {
  for (const c of S.Wd.covers) {
    if (c.see < 1) continue; if (a.roof && c.ht < 90) continue; if (c === a.roof || c === b.roof) continue;
    if (segHitsRect(a.x, a.y, b.x, b.y, c)) return true;
  }
  return false;
}
function updateSeen(S, u) {
  S.perf.vis++;
  if (!u.alive) { u.seen = false; return; }
  if (u.subT > 0) { u.seen = false; return; }
  const hid = hiddenInWater(S, u);
  let seen = false;
  near(S, u.x, u.y, RULE.sight * 1.3, e => {
    if (e.side === u.side || !e.alive) return;
    const d = hyp(e.x - u.x, e.y - u.y);
    if (d > sightOf(e)) return;
    if (hid && d > WATER.seeR) return;
    if (d <= RULE.sightNear || u.revealT > 0 || !losBlocked(S, e, u)) { seen = true; return false; }
  });
  u.seen = seen;
  if (seen) { u.lastSeen.x = u.x; u.lastSeen.y = u.y; }
}

/* ---------- 바닷가 물: 추위·당김(설계서 6-4) ---------- */
function stepWater(S, u, dt) {
  const w = inWater(S, u);
  if (w) u.wT += dt; else u.wT = Math.max(0, u.wT - 2 * dt);
  if (w && u.wT > WATER.coldAt && u.hp > WATER.coldFloor) { u.hp = Math.max(WATER.coldFloor, u.hp - WATER.coldDps * dt); if (u.hp <= WATER.coldFloor && !u.stiff) { u.stiff = true; if (u === S.ctl && !S.auto) note(S, 'sj.n.cold', 1.2); } }
  if (!w && u.wT <= 0) u.stiff = false;
  if (u.pullCd > 0) u.pullCd -= dt;
  if (!w || u.pull || u.pullCd > 0 || u.downT > 0) { u.pullRoll = 0; return; }
  u.pullRoll += dt; if (u.pullRoll < 0.5) return; u.pullRoll = 0;
  const lam = calc.pullLambda(u.wT); if (!(R01() < 1 - Math.exp(-lam * 0.5))) return;
  startPull(S, u);
}
function startPull(S, u, forceType) {
  const r = R01(), canDrag = u.wT >= WATER.dragAt;
  let type = forceType || (canDrag ? (r < WATER.sway ? 'sway' : r < WATER.sway + WATER.ankle ? 'ankle' : 'drag') : (r < WATER.sway / (WATER.sway + WATER.ankle) ? 'sway' : 'ankle'));
  u.pullCd = WATER.pullCd; u.shadowT = S.rating === 'adult' ? 1.5 : 1.0; fx(S, 'shadow', u.x, u.y + 6, { a: rnd(-0.4, 0.4), shape: R01() < 0.3 ? pick(['weed', 'claw']) : null }); fx(S, 'ring', u.x, u.y);
  S.perf.pulls = (S.perf.pulls || 0) + 1;
  if (u === S.ctl) S.shake = 0.3;
  if (type === 'sway') { u.swayT = 1.5; return; }
  const q = WATER.qte[S.lv] || WATER.qte[1];
  u.charge = -1;
  if (type === 'drag') { u.subT = 1.0; }
  u.pull = { type, t: type === 'drag' ? 0.9 : q[0], need: q[1], taps: 0, path: 0, wait: type === 'drag' ? 1.0 : 0 };
  if (u === S.ctl && !S.auto) note(S, type === 'drag' ? 'sj.n.pulled' : 'sj.n.pull', 1.0);
}
function stepPull(S, u, dt) {
  const P_ = u.pull; if (!P_) return;
  if (P_.wait > 0) { P_.wait -= dt; return; }
  const human = u === S.ctl && !S.auto;
  if (!human) {   // AI·자동 뿌리치기: 버티기 창 안에 한 번 판정
    if (P_.ai == null) P_.ai = (u === S.ctl && S.autoShake) ? 1 : (u.ai.shake || 0.6);
    P_.t -= dt; if (P_.t > 0) return;
    endPull(S, u, R01() < P_.ai); return;
  }
  if (S.autoShake) { endPull(S, u, true); return; }
  P_.t -= dt;
  if (P_.taps >= P_.need || P_.path >= WATER.shakePx) { endPull(S, u, true); return; }
  if (P_.t <= 0) endPull(S, u, false);
}
function endPull(S, u, ok) {
  const P_ = u.pull; u.pull = null; u.subT = 0;
  const human = u === S.ctl && !S.auto;
  if (ok) { u.wobT = 0.3; if (human || u === S.ctl) { note(S, 'sj.n.freed', 0.8); note(S, 'sj.n.free.' + (1 + Math.floor(R01() * 3)), 1.4); } S.perf.freed = (S.perf.freed || 0) + 1; return; }
  const f = P_.type === 'drag' ? WATER.dragLose : WATER.ankleLose;
  u.noThrowT = f.t; u.stones = Math.max(0, u.stones - f.stones); u.hp = Math.max(1, u.hp - f.hp);
  if (f.push) { const ny = u.y + f.push; if (tileAt(S.Wd, u.x, ny).mv) u.y = ny; }
  S.perf.failed = (S.perf.failed || 0) + 1;
  if (u === S.ctl) note(S, 'sj.n.failshake', 1.0);
}
/* ---------- AI(설계서 3-4) ---------- */
function visibleEnemies(S, u) { const out = []; for (const e of S.groups[1 - u.side]) if (e.alive && e.downT <= 0 && !e.routed && e.seen) out.push(e); return out; }
function pickTarget(S, u) {
  if (u.cmd && u.cmd.focus && u.cmd.focus.alive && u.cmd.focus.seen) return u.cmd.focus;
  const es = visibleEnemies(S, u); if (!es.length) return null;
  const focus = R01() < u.ai.focus; let best = null, bs = 1e9;
  for (const e of es) { const d = hyp(e.x - u.x, e.y - u.y), sc = focus ? d * 0.4 + e.hp * 3 : d; if (sc < bs) { bs = sc; best = e; } }
  return best;
}
function straightBlocked(S, u, tg) {
  for (const c of S.Wd.covers) { if (c.ht < 60 || c === u.roof) continue; if (segHitsRect(u.x, u.y, tg.x, tg.y, c) && !inRect(tg.x, tg.y, c, 0)) return true; }
  return false;
}
function gather(S, u) {
  if (S.wp.kind !== 'stone') return gatherWp(S, u);
  if (tileAt(S.Wd, u.x, u.y).pk > 0) { u.dest = null; u.path = null; return; }
  let best = null, bd = 1e9;
  for (const p of S.Wd.piles) { const d = hyp(p.x - u.x, p.y - u.y); if (d < bd) { bd = d; best = p; } }
  // 어디서나 주울 수 있는 땅(너덜·모래·자갈)
  const Wd = S.Wd, c0 = Math.floor(u.x / TILE), r0 = Math.floor(u.y / TILE);
  for (let rr = 1; rr <= 5; rr++) for (let dr = -rr; dr <= rr; dr++) for (let dc = -rr; dc <= rr; dc++) {
    if (Math.max(Math.abs(dr), Math.abs(dc)) !== rr) continue; const c = c0 + dc, r = r0 + dr; if (c < 0 || r < 0 || c >= Wd.cols || r >= Wd.rows) continue;
    const t = TT[TT_KEYS[Wd.tile[r * Wd.cols + c]]]; if (t.pk > 0 && !t.water && Wd.cost[r * Wd.cols + c]) { const x = (c + 0.5) * TILE, y = (r + 0.5) * TILE, d = hyp(x - u.x, y - u.y); if (d < bd) { bd = d; best = { x, y }; } }
  }
  if (best) setDest(S, u, best.x, best.y);
}
/* 12/12 조총: 탄약 수레(돌무더기 자리)에서만 채움 · 활: 땅에 떨어진 화살(가까운 것) 또는 화살 묶음(무더기 자리) */
function gatherWp(S, u) {
  let best = null, bd = 1e9;
  for (const p of S.Wd.piles) { const d = hyp(p.x - u.x, p.y - u.y); if (d < bd) { bd = d; best = p; } }
  if (S.wp.kind === 'bow') for (const q of S.drops) { const d = hyp(q.x - u.x, q.y - u.y) * 0.8; if (d < bd) { bd = d; best = q; } }
  if (best && bd < 20) { u.dest = null; u.path = null; return; }
  if (best) setDest(S, u, best.x, best.y);
}
function pickStepWp(S, u, dt) {
  if (S.wp.kind === 'bow') {
    for (let i = 0; i < S.drops.length; i++) { const q = S.drops[i]; if (hyp(q.x - u.x, q.y - u.y) < 26) { u.pickT += dt; if (u.pickT >= 0.3) { u.pickT = 0; S.drops.splice(i, 1); u.stones = Math.min(u.carry, u.stones + 1); } return; } }
  }
  for (const p of S.Wd.piles) if (hyp(p.x - u.x, p.y - u.y) < 36) { u.pickT += dt; if (u.pickT >= (S.wp.refillT || 2.0)) { u.stones = u.carry; u.pickT = 0; u.armful = false; } return; }
  u.pickT = 0; u.armful = false;
}
function pickStep(S, u, dt) {
  if (S.wp.kind !== 'stone') return pickStepWp(S, u, dt);
  let need = 0, armful = false;
  for (const p of S.Wd.piles) if (hyp(p.x - u.x, p.y - u.y) < 36) { need = p.pk; armful = u.armful; break; }
  if (!need) { const t = tileAt(S.Wd, u.x, u.y); if (t.pk > 0 && !(t.water && !u.crouch && false)) need = t.pk; }
  if (!need) { u.pickT = 0; u.armful = false; return; }
  u.pickT += dt;
  if (armful) { if (u.pickT >= RULE.pickAll) { u.stones = u.carry; u.pickT = 0; u.armful = false; } return; }
  if (u.pickT >= need) { u.stones++; u.pickT = 0; }
}
function aiAim(S, u, tg) {
  if (S.wp.kind === 'gun') {   // 12/12 조총: 겨누는 시간(실력별) 뒤 쏨, 옆 오차는 돌보다 작음
    const ai = u.ai, d = hyp(tg.x - u.x, tg.y - u.y);
    if (!beginCharge(S, u)) return false;
    u.wantP = [0.45, 0.65, 0.85][ai.lv] || 0.65; u.aim = { x: tg.x, y: tg.y, land: d, lat: rnd(-1, 1) * d * ai.aim * (S.wp.aiLat || 0.35) };
    u.face = Math.atan2(tg.y - u.y, tg.x - u.x); u.dest = null; u.path = null; return true;
  }
  const ai = u.ai, d = hyp(tg.x - u.x, tg.y - u.y), mul = rangeMul(S, u, tg.x, tg.y);
  let p = clamp01((d / mul - RULE.rMin) / RULE.rSpan);
  const p2 = clamp01(p + rnd(-ai.pow, ai.pow) * 0.5);
  if (!beginCharge(S, u)) return false;
  u.wantP = Math.max(0.05, p2); u.aim = { x: tg.x, y: tg.y, land: calc.range(p2, mul), lat: rnd(-1, 1) * d * ai.aim * 0.6 };
  u.face = Math.atan2(tg.y - u.y, tg.x - u.x); u.dest = null; u.path = null;
  return true;
}
function aiRelease(S, u) {
  const a = u.aim; if (!a) { u.charge = -1; return; }
  let dx = a.x - u.x, dy = a.y - u.y; const d = hyp(dx, dy) || 1; dx /= d; dy /= d;
  release(S, u, a.x, a.y, { x: u.x + dx * a.land - dy * a.lat, y: u.y + dy * a.land + dx * a.lat });
  u.aim = null;
}
function toward(S, u, x, y, keep) { const dx = x - u.x, dy = y - u.y, d = hyp(dx, dy) || 1; return { x: x - dx / d * keep, y: y - dy / d * keep }; }
function waterSpot(S, u, tg) {
  if (S.ter !== 'coast') return null; const Wd = S.Wd; let best = null, bd = 1e9;
  for (let r = 0; r < Wd.rows; r++) for (let c = 0; c < Wd.cols; c++) { if (TT_KEYS[Wd.tile[r * Wd.cols + c]] !== 'shallow') continue; const x = (c + 0.5) * TILE, y = (r + 0.5) * TILE; if (y > Wd.seaY + 80 * Wd.k) continue; const d = hyp(x - u.x, y - u.y) + 0.5 * hyp(x - tg.x, y - tg.y); if (d < bd) { bd = d; best = { x, y }; } }
  return best;
}
function thinkInd(S, u) {
  const ai = u.ai, cmd = u.cmd;
  if (u.mat) u.mat = false;   // 사람이 맡다 넘긴 동료가 멍석을 든 채 남지 않게
  u.think = rnd(ai.think[0], ai.think[1]);
  if (u.charge >= 0 || u.pull || u.subT > 0 || u.buildT > 0 || u.climbT > 0 || u.routed || u.noThrowT > 0) return;
  // 물속 매복: 정한 시간이 지나면 나옴
  if (u.mode === 'water') {
    if (S.time > u.hideUntil || u.stones === 0 || u.stiff) { u.mode = null; u.hide = false; u.crouch = false; setDest(S, u, u.x, S.Wd.seaY - 40); return; }
  }
  if (u.stones === 0) { if (u.mode === 'water') return; gather(S, u); return; }
  if (!u.dest && u.stones < u.carry && u.pickT > 0) return;   // 줍는 중
  // 명령
  if (cmd) {
    if (cmd.mode === 'follow' && S.ctl && S.ctl !== u) { const L_ = S.ctl, d = hyp(L_.x - u.x, L_.y - u.y); if (d > 110) { const a = (u.i * 1.7) % (2 * PI); setDest(S, u, L_.x + Math.cos(a) * 55, L_.y + Math.sin(a) * 55); } }
    if (cmd.mode === 'move' && cmd.x != null && hyp(cmd.x - u.x, cmd.y - u.y) > 30 && !cmd.reached) { if (!u.dest) setDest(S, u, cmd.x + rnd(-25, 25), cmd.y + rnd(-25, 25)); }
    if (cmd.mode === 'move' && hyp(cmd.x - u.x, cmd.y - u.y) <= 45) cmd.reached = true;
    if (cmd.mode === 'back') { const bx = u.side ? S.Wd.WW - 80 : 80; if (Math.abs(u.x - bx) > 40 && !u.dest) setDest(S, u, bx, u.y); }
  }
  const tg = pickTarget(S, u);
  if (!tg) {
    if (cmd && (cmd.mode === 'hold' || cmd.mode === 'cover' || cmd.mode === 'back' || (cmd.mode === 'move' && !cmd.reached) || cmd.mode === 'follow')) { if ((cmd.mode === 'hold' || cmd.mode === 'cover') && !u.dest) { const ac = atCover(S, u); if (ac) u.crouch = true; else { const c = centroid(S.groups[1 - u.side]); const cp = nearestCover(S, u, c, 260); if (cp) setDest(S, u, cp.x, cp.y); } } return; }
    if (!u.dest) { // 마지막으로 본 자리·상대 쪽으로
      let e = null, bd = 1e9; for (const x of S.groups[1 - u.side]) if (x.alive) { const d = hyp(x.lastSeen.x - u.x, x.lastSeen.y - u.y); if (d < bd) { bd = d; e = x; } }
      if (e) { let goal = toward(S, u, e.lastSeen.x, e.lastSeen.y, 220);
        if (hyp(goal.x - u.x, goal.y - u.y) < 80) goal = toward(S, u, e.x + rnd(-120, 120), e.y + rnd(-120, 120), 160);   // 본 자리에 없으면 그쪽으로 더 찾아 들어감(골목 수색)
        const fl = R01() < ai.flank * 0.5 ? rnd(-160, 160) : 0; setDest(S, u, goal.x, goal.y + fl); }
    }
    if (atCover(S, u) && u.charge < 0 && !u.dest) u.crouch = true;
    return;
  }
  u.target = tg;
  const d = hyp(tg.x - u.x, tg.y - u.y), mul = rangeMul(S, u, tg.x, tg.y), maxR = calc.range(1, mul);
  const charging = cmd && cmd.mode === 'charge';
  if (d > maxR * 0.95) {
    if (cmd && (cmd.mode === 'hold' || cmd.mode === 'cover' || cmd.mode === 'back')) return;
    const goal = toward(S, u, tg.x, tg.y, maxR * 0.78);
    if (!charging && R01() < ai.cover) { const cp = nearestCover(S, u, tg, 300); if (cp && hyp(cp.x - tg.x, cp.y - tg.y) < maxR * 0.92) { setDest(S, u, cp.x, cp.y); return; } }
    setDest(S, u, goal.x, goal.y); return;
  }
  // 물속 숨기(바닷가)
  if (S.ter === 'coast' && ai.water > 0 && u.mode !== 'water' && !cmd && u.stones >= 3 && !inWater(S, u) && R01() < 0.3) {
    const ws = waterSpot(S, u, tg); if (ws && hyp(ws.x - u.x, ws.y - u.y) < 260) { u.mode = 'water'; u.hide = true; u.hideUntil = S.time + (ai.lv === 2 ? rnd(6, 10) : ai.water); setDest(S, u, ws.x, ws.y); return; }
  }
  if (u.mode === 'water' && inWater(S, u) && !u.dest && u.cool > 0) { u.crouch = true; return; }
  if (cmd && cmd.mode === 'cover' && !atCover(S, u)) { const cp = nearestCover(S, u, tg, 300); if (cp) { setDest(S, u, cp.x, cp.y); return; } }
  // 엄폐부터
  if (!charging && !atCover(S, u) && !inWater(S, u) && R01() < ai.cover * 0.45) { const cp = nearestCover(S, u, tg, 150); if (cp && hyp(cp.x - tg.x, cp.y - tg.y) < maxR * 0.95) { setDest(S, u, cp.x, cp.y); return; } }
  // 담 쌓기
  if (S.size < 50 && ai.wall > u.walls && !atCover(S, u) && canWall(S, u) && u.stones >= RULE.wallCost + 1 && R01() < 0.3) { if (startWall(S, u, Math.atan2(tg.y - u.y, tg.x - u.x))) return; }
  // 가로막혔는데 넘길 거리가 안 되면 옆으로
  const pNeed = clamp01((d / mul - RULE.rMin) / RULE.rSpan);
  if ((S.wp.kind === 'gun' || pNeed < RULE.lobAt) && straightBlocked(S, u, tg)) {   // 조총은 넘겨 쏠 수 없음
    const a = Math.atan2(tg.y - u.y, tg.x - u.x) + (R01() < 0.5 ? 1 : -1) * PI / 2, k = 70 + 80 * R01();
    setDest(S, u, u.x + Math.cos(a) * k + Math.cos(a - PI / 2) * 20, u.y + Math.sin(a) * k); return;
  }
  if (u.cool > 0 || u.reload) { if (atCover(S, u) || (inWater(S, u) && u.hide)) u.crouch = true; return; }
  aiAim(S, u, tg);
}
/* 50대50: 부대(10명) 단위 생각 + 사람마다 던지기 */
const FORM = {
  line: (j, a) => { const o = (j - 4.5) * 30; return { x: -Math.sin(a) * o, y: Math.cos(a) * o }; },
  column: (j, a) => { const f = -Math.floor(j / 2) * 28, s = (j % 2 ? 1 : -1) * 16; return { x: Math.cos(a) * f - Math.sin(a) * s, y: Math.sin(a) * f + Math.cos(a) * s }; },
  loose: (j, a) => { const o = (j - 4.5) * 48, f = ((j * 37) % 5 - 2) * 26; return { x: -Math.sin(a) * o + Math.cos(a) * f, y: Math.cos(a) * o + Math.sin(a) * f }; }
};
function squadMove(S, q, x, y) {
  q.dest = { x, y }; const c = centroid(q.mem); const a = Math.atan2(y - c.y, x - c.x); if (hyp(x - c.x, y - c.y) > 20) q.face = a;
  const en = centroid(S.groups[1 - q.side]); const fa = en.n ? Math.atan2(en.y - y, en.x - x) : q.face;
  let j = 0; for (const u of q.mem) if (u.alive && !u.routed) { const o = (FORM[q.form] || FORM.line)(j++, fa); setDest(S, u, x + o.x, y + o.y); if (S.sharedPath) u.waitSq = q; }
  if (S.sharedPath) q.need = { x, y };
}
/* 12/12 무리 경로: 부대마다 가운데→목표 A* 한 번, 부대원은 그 길을 따라가다 자기 자리로(10번 → 1번). 프레임 상한 안에서만 */
function resolveSquadPaths(S) {
  for (const q of S.squads) {
    if (!q.need) continue;
    const c = centroid(q.mem), n = q.need; let base = null;
    if (c.n && !lineOpen(S.Wd, c.x, c.y, n.x, n.y)) {
      if (S.astarLeft <= 0) { S.perf.astarWait = (S.perf.astarWait || 0) + 1; continue; }
      S.astarLeft--; base = astar(S.Wd, c.x, c.y, n.x, n.y, 1200); S.perf.astar = (S.perf.astar || 0) + 1; S.perf.shared = (S.perf.shared || 0) + 1;
    }
    q.need = null;
    for (const u of q.mem) {
      if (u.waitSq !== q) continue; u.waitSq = null; if (!u.dest) continue;
      if (lineOpen(S.Wd, u.x, u.y, u.dest.x, u.dest.y)) { u.path = [[u.dest.x, u.dest.y]]; continue; }
      if (base && base.length) {   // 길 위에서 나와 가장 가까운 점부터
        let k = 0, bd = 1e9; for (let i = 0; i < base.length; i++) { const d = hyp(base[i][0] - u.x, base[i][1] - u.y); if (d < bd) { bd = d; k = i; } }
        u.path = base.slice(k); u.path.push([u.dest.x, u.dest.y]);
      } else u.path = null;   // 길이 없으면 각자(상한 안에서)
    }
  }
}
function thinkSquad(S, q) {
  q.think = rnd(1.4, 2.2);
  const c = centroid(q.mem); q.x = c.x; q.y = c.y; q.n = c.n;
  if (!c.n || q.rout) return;
  if (q.side === 0 && !S.auto && q.order) {   // 플레이어 명령 유지
    const o = q.order;
    if (o.mode === 'supply') { const avg = q.mem.reduce((a, u) => a + (u.alive ? u.stones : 0), 0) / c.n; if (avg >= 3.5) { q.order = null; } else for (const u of q.mem) if (u.alive && u.stones < u.carry && !u.dest && u.pickT <= 0) gather(S, u); }
    if (o.mode === 'charge') { const en = nearestSquad(S, q); if (en) squadMove(S, q, en.x, en.y); }
    if (o.mode === 'hold') holdCover(S, q);
    return;
  }
  const en = nearestSquad(S, q); if (!en) return;
  const avg = q.mem.reduce((a, u) => a + (u.alive ? u.stones : 0), 0) / c.n;
  const R = calc.range(0.85, S.SZ.rScale * (q.type === 'sling' ? 1.4 : 1) * (S.wp.kind !== 'stone' ? S.wp.rangeMul || 1 : 1));
  const d = hyp(en.x - c.x, en.y - c.y);
  if (avg < 1) { q.mode = 'supply'; for (const u of q.mem) if (u.alive && !u.dest) gather(S, u); return; }
  if (q.mor < 25 && S.lv >= 1 && R01() < 0.4) { q.mode = 'back'; squadMove(S, q, q.side ? S.Wd.WW - 150 : 150, c.y); return; }
  if (d > R * 0.92) { q.mode = 'advance'; const g = toward(S, c, en.x, en.y, R * 0.72); squadMove(S, q, g.x, g.y); return; }
  q.mode = 'hold';
  if (S.lv >= 1 && R01() < 0.15 * S.lv) holdCover(S, q);
}
function holdCover(S, q) {
  const en = centroid(S.groups[1 - q.side]); let built = 0;
  for (const u of q.mem) {
    if (!u.alive || u.charge >= 0) continue;
    const cp = nearestCover(S, u, en, 140);
    if (cp) { if (hyp(cp.x - u.x, cp.y - u.y) > 12) setDest(S, u, cp.x + rnd(-10, 10), cp.y + rnd(-10, 10)); }
    else if (built < 1 && canWall(S, u) && startWall(S, u, Math.atan2(en.y - u.y, en.x - u.x))) built++;
  }
}
function nearestSquad(S, q) {
  let best = null, bd = 1e9;
  for (const o of S.squads) { if (o.side === q.side || o.rout) continue; const c = centroid(o.mem); if (!c.n) continue; const d = hyp(c.x - q.x, c.y - q.y); if (d < bd) { bd = d; best = c; } }
  return best;
}
function thinkMember(S, u) {
  u.think = rnd(0.6, 1.1) * (u.side === 0 && !S.auto ? 1.4 : 1);
  if (u.charge >= 0 || u.pull || u.buildT > 0 || u.routed || u.noThrowT > 0 || u.cool > 0 || u.reload) return;
  const q = S.squads[u.side * 5 + u.unit];
  if (u.mat) {   // 12/12 멍석 든 부대원: 가장 가까운 상대 쪽을 보고 버팀
    let e = null, bd = 1e9; near(S, u.x, u.y, 500, v => { if (v.side !== u.side && v.alive && v.seen) { const d = hyp(v.x - u.x, v.y - u.y); if (d < bd) { bd = d; e = v; } } });
    if (e && !u.dest) u.face = Math.atan2(e.y - u.y, e.x - u.x); return;
  }
  if (u.stones === 0) { if (!u.dest) gather(S, u); return; }
  if (q && (q.mode === 'back' || (q.order && q.order.mode === 'retreat'))) return;
  const mul = S.SZ.rScale * ((KIT.shield[u.kit.shield] || {}).range || 1) * ((KIT.shield[u.kit.shield] || {}).sling ? tune(u, 'slingRange') : 1) * (S.wp.kind !== 'stone' ? S.wp.rangeMul || 1 : 1), maxR = calc.range(1, mul) * 0.95;
  let tg = null, bd = maxR;
  near(S, u.x, u.y, maxR, e => { if (e.side !== u.side && e.alive && e.seen && e.downT <= 0) { const d = hyp(e.x - u.x, e.y - u.y); if (d < bd) { bd = d; tg = e; } } });
  if (tg) { const keep = u.dest; aiAim(S, u, tg); if (u.charge < 0) u.dest = keep; }
}
/* 일제 던지기: 고른 부대가 한 점에(힘 공유) */
function volley(S, side, x, y, p) {
  let n = 0;
  for (const q of S.squads) {
    if (q.side !== side || !q.sel || q.rout) continue;
    for (const u of q.mem) {
      if (!u.alive || u.stones <= 0 || u.pull || u.buildT > 0 || u.noThrowT > 0 || u.mat || u.reload) continue;
      const mul = rangeMul(S, u, x, y), d = hyp(x - u.x, y - u.y), reach = calc.range(p, mul);
      u.charge = Math.max(0.05, p) * RULE.chargeFull * chargeMul(u); u.standT = 0; u.crouch = false;
      const a = Math.atan2(y - u.y, x - u.x), dd = Math.min(reach, d + 30), j = rnd(0, 2 * PI), jr = rnd(0, 35);
      release(S, u, x, y, { x: u.x + Math.cos(a) * dd + Math.cos(j) * jr, y: u.y + Math.sin(a) * dd + Math.sin(j) * jr }); n++;
    }
  }
  S.perf.volleys = (S.perf.volleys || 0) + 1;
  return n;
}

/* ---------- 한 걸음 ---------- */
function stepUnit(S, u, dt) {
  if (u.downT > 0) { u.downT -= dt; if (u.downT <= 0) u.out = true; return; }
  if (!u.alive) return;
  if (u.routed) { steer(S, u, dt); if (!u.dest || u.x < 14 || u.x > S.Wd.WW - 14) { u.alive = false; u.out = true; } return; }
  u.rec.standT += dt;
  if (u.cool > 0) u.cool -= dt; if (u.hitT > 0) u.hitT -= dt; if (u.wobT > 0) u.wobT -= dt; if (u.bruiseT > 0) u.bruiseT -= dt;
  if (u.swayT > 0) u.swayT -= dt; if (u.noThrowT > 0) u.noThrowT -= dt; if (u.revealT > 0) u.revealT -= dt; if (u.exposeT > 0) u.exposeT -= dt; if (u.shadowT > 0) u.shadowT -= dt;
  for (const w of u.wounds) w.t += dt;
  if (u.shoutT > 0) u.shoutT -= dt;
  if (u.reload) stepReload(S, u, dt);
  if (u.climbT > 0) { u.climbT -= dt; if (u.climbT <= 0 && u.climbTo) { const c = u.climbTo; u.roof = c; u.climbTo = null; u.x = c.x + c.w / 2; u.y = c.y + c.h / 2; } return; }
  if (u.buildT > 0) { u.buildT -= dt; if (u.buildT <= 0) finishWall(S, u); return; }
  if (S.ter === 'coast') { stepWater(S, u, dt); if (u.subT > 0) u.subT -= dt; stepPull(S, u, dt); }
  if (u.pull || u.subT > 0) return;
  if (u.hide && u.exposeT <= 0 && u.charge < 0 && !u.dest && inWater(S, u)) u.crouch = true;
  const human = u === S.ctl && !S.auto;
  if (!human) { u.think -= dt; if (u.think <= 0) (S.size === 50 && u.unit >= 0 ? thinkMember : thinkInd)(S, u); }
  if (u.charge >= 0) {
    if (u.standT > 0) u.standT -= dt; else u.charge += dt;
    if (!human) { if (powerOf(u) >= u.wantP - 1e-6 || u.charge >= RULE.autoAt) aiRelease(S, u); }
    else if (u.charge >= RULE.autoAt) release(S, u, S.aimX, S.aimY);
  } else if (u.standT > 0) u.standT -= dt;
  if (!u.dest && u.charge < 0 && u.stones < u.carry && u.cool <= 0 && !u.roof) pickStep(S, u, dt); else if (u.dest) u.pickT = 0;
  if (human && S.keys) {
    let kx = (S.keys.d ? 1 : 0) - (S.keys.a ? 1 : 0), ky = (S.keys.s ? 1 : 0) - (S.keys.w ? 1 : 0);
    if (kx || ky) { if (u.roof) setDest(S, u, u.x, u.y); u.dest = null; u.path = null; const k = hyp(kx, ky), sp = moveMul(S, u) * dt; tryMove(S, u, kx / k * sp, ky / k * sp); if (u.charge < 0) u.face = Math.atan2(ky, kx); }
  }
  if (u.charge >= 0 && u.aim) u.face = Math.atan2(u.aim.y - u.y, u.aim.x - u.x);
  else if (human && u.charge >= 0 && S.aimX != null) u.face = Math.atan2(S.aimY - u.y, S.aimX - u.x);
  if (!u.roof) { steer(S, u, dt); if (S.size < 50 || (S.tick + u.id) % 2 === 0) separate(S, u, dt); }
}
/* 12/12 조총 장전 4단계(화약·탄·다지기·화승): 단계마다 stepT, 사람은 [장전] 을 녹색(55~85%)에서 누르면 그 단계를 바로 끝냄 · 놓치면 그 단계 처음부터 */
function stepReload(S, u, dt) {
  const R_ = u.reload, wp = S.wp, stepT = (wp.reloadT || 6) / 4 * (u.ai && u.ai.lv === 2 && u !== S.ctl ? 0.85 : 1);
  if (u.stones <= 0) { R_.t = 0; return; }
  R_.t += dt;
  if (R_.t >= stepT) { R_.t = 0; R_.step++; if (R_.step === 2) snd(S, 'other', wp.snd.ram, u.x, u.y, 0.5); }
  if (R_.step >= 4) u.reload = null;
}
function loadTap(S, u) {
  const R_ = u && u.reload; if (!R_) return false;
  const stepT = (S.wp.reloadT || 6) / 4, k = R_.t / stepT;
  if (k >= 0.55 && k <= 0.85) { R_.t = 0; R_.step++; if (R_.step >= 4) u.reload = null; S.perf.loadOk = (S.perf.loadOk || 0) + 1; return true; }
  R_.t = 0; S.perf.loadMiss = (S.perf.loadMiss || 0) + 1; return false;
}
function stepMarker(S, dt) {
  const m = S.Wd.mark; if (!m) return;
  const n = [0, 0]; near(S, m.x, m.y, m.r, u => { if (u.alive && !u.routed && hyp(u.x - m.x, u.y - m.y) < m.r) n[u.side]++; });
  const h = n[0] && !n[1] ? 0 : n[1] && !n[0] ? 1 : -1;
  if (h !== S.markHolder && h >= 0) note(S, h === 0 ? 'sj.n.ourflag' : 'sj.n.theirflag', 1.2);
  S.markHolder = h;
  if (h >= 0) { S.mark[h] += dt; S.mor[1 - h] = Math.max(0, S.mor[1 - h] - dt); }
}
function scoreOf(S, side) { return S.groups[side].filter(u => u.alive && !u.routed).length * 10 + S.mark[side]; }
function checkEnd(S) {
  const alive = [0, 1].map(s => S.groups[s].filter(u => (u.alive || u.downT > 0) && !u.routed && !u.out).length);
  const live = [0, 1].map(s => S.groups[s].filter(u => u.alive && !u.routed).length);
  let w = -1;
  if (!live[1] && !alive[1]) w = live[0] ? 0 : 1; else if (!live[0] && !alive[0]) w = 1;
  else if (S.SZ.morale && S.mor[1] <= 0) { w = 0; note(S, 'sj.n.rout', 1.6, { t: S.sideName[1] }); }
  else if (S.SZ.morale && S.mor[0] <= 0) { w = 1; note(S, 'sj.n.rout', 1.6, { t: S.sideName[0] }); }
  else if (S.timer <= 0) {
    if (S.size <= 5) {
      if (live[0] !== live[1]) w = live[0] > live[1] ? 0 : 1;
      else { const hp = [0, 1].map(s => S.groups[s].reduce((a, u) => a + (u.alive ? u.hp : 0), 0));
        if (!S.ot && Math.abs(hp[0] - hp[1]) < 1) { S.ot = true; S.timer = S.SZ.ot; note(S, 'sj.n.ot', 1.4); return; }
        w = hp[0] > hp[1] ? 0 : hp[0] < hp[1] ? 1 : (R01() < 0.5 ? 0 : 1); }
    } else { const a = scoreOf(S, 0), b = scoreOf(S, 1); w = a > b ? 0 : a < b ? 1 : (S.mor[0] >= S.mor[1] ? 0 : 1); }
    note(S, 'sj.n.time', 1.2);
  }
  if (w >= 0) { S.phase = 'end'; S.phT = 0; S.win = w === 0; note(S, S.win ? 'sj.n.win' : 'sj.n.lose', 1.8); S.result = mkResult(S); emitEnd(S); }
}
/* 12/12 설계2 연결점(설계서 7-1): 경기 기록 한 덩이. 사람 대전(mode 'pvp')만 순위로(오너 B1), AI 판은 냥만 — 순위·관전·보상 계산은 설계2 MgRank1212 몫 */
const EVENT_OF = { stone: { 3: 'sj3', 5: 'sj5', 50: 'sjCaptain' }, musket: { 3: 'mkBattle3', 50: 'mkBattleCaptain' }, bow: { 3: 'bwBattle3', 50: 'bwBattleCaptain' } };
function matchRecord(S) {
  const r = S.result, o = S.o;
  return { id: o.matchId || ('sk' + S.seed.toString(36) + '_' + Math.round(S.time * 10)), event: (EVENT_OF[S.wp.id] || {})[S.size] || (S.wp.id + S.size), weapon: S.wp.id,
    edition: window.DEMO ? 'demo' : 'android', rating: S.rating, mode: o.mode === 'pvp' ? 'pvp' : 'ai', ter: S.ter, variant: S.Wd.variant, size: S.size, durationS: r.time, seed: S.seed, rain: S.rain,
    players: S.units.filter(u => u.isMe || u.captain || o.mode === 'pvp' && u.uid).map(u => ({ uid: u.uid || null, side: u.side, human: !!(u.isMe || u.uid), captain: !!u.captain, rec: Object.assign({}, u.rec) })),
    win: r.win ? 0 : 1, aiShare: o.mode === 'pvp' ? +(S.units.filter(u => !u.uid && !u.isMe).length / S.units.length).toFixed(2) : 1, audio: r.audio };
}
function emitEnd(S) {
  try {
    const rec = matchRecord(S); S.record = rec; API.lastRecord = rec;
    if (rec.mode === 'pvp' && window.MgRank1212 && typeof MgRank1212.submit === 'function') MgRank1212.submit(rec);
    if (typeof S.o.onEnd === 'function') S.o.onEnd(rec);
  } catch (e) { try { console.error(e); } catch (er) {} }
}
function mkResult(S) {
  const T = Math.max(1, S.time);
  return { win: !!S.win, size: S.size, ter: S.ter, variant: S.Wd.variant, time: +S.time.toFixed(1), lv: S.lv,
    alive: [0, 1].map(s => S.groups[s].filter(u => u.alive && !u.routed).length), mor: S.mor.map(Math.round), mark: S.mark.map(v => +v.toFixed(1)),
    units: S.units.map(u => ({ name: u.name, side: u.side, isMe: u.isMe, ret: u.ret, town: u.town, leader: u.leader, seed: u.seed, sex: u.sex, age: u.age, st: u.st,
      rec: Object.assign({}, u.rec, { surv: +clamp01(u.rec.standT / T).toFixed(2) }), hp: Math.max(0, Math.round(u.hp)), alive: u.alive && !u.routed, wounds: u.wounds.length })),
    weapon: S.wp.id, seed: S.seed, audio: audioStats(S) };   // 12/12: 무기·씨앗(리플레이·설계2 경기 기록)·소리 기록
}
function tick(S, dt) {
  if (S.rng) _rng = S.rng;   // 1211 대전: 이 판의 난수 줄
  if (S.paused) return;
  for (let i = S.notes.length - 1; i >= 0; i--) { S.notes[i].t += dt; if (S.notes[i].t > S.notes[i].dur) S.notes.splice(i, 1); }
  for (let i = S.fx.length - 1; i >= 0; i--) { S.fx[i].t += dt; if (S.fx[i].t > S.fx[i].dur) S.fx.splice(i, 1); }
  if (S.shake > 0) S.shake -= dt;
  if (S.phase === 'help') return;
  if (S.phase === 'ready') { S.phT += dt; if (S.phT >= 1.2) { S.phase = 'play'; note(S, S.wp.kind === 'stone' ? 'sj.n.start' : 'mk.start', 0.9); } return; }
  if (S.phase === 'end') { S.phT += dt; if (S.phT >= 1.8) S.done = true; stepStones(S, dt); return; }
  S.tick++; S.time += dt; S.timer -= dt; S.perf.steps++;
  if (!S.framed) S.astarLeft = ASTAR_PER_FRAME;   // 시뮬(그리기 없음)은 한 걸음 = 한 프레임
  for (let s = 0; s < 2; s++) if (S.shoutCd[s] > 0) S.shoutCd[s] -= dt;
  if (S.captainMode) for (const u of S.units) if (u.reviveAt && S.time >= u.reviveAt) reviveCaptain(S, u);
  buildHash(S);
  for (const u of S.units) if ((u.id + S.tick) % 10 === 0) updateSeen(S, u);
  if (S.size === 50) for (const q of S.squads) { q.think -= dt; if (q.think <= 0) thinkSquad(S, q); q.off = !!S.view && !squadOnScreen(S, q); }
  if (S.sharedPath) resolveSquadPaths(S);
  aiButtons(S);
  const US = S.units, rev = TUNE.alt[S.wp.kind] && S.tick % 2;   // 12/12b 활: 걸음마다 차례 바꿈(TUNE.alt)
  for (let j = 0; j < US.length; j++) {
    const u = US[rev ? US.length - 1 - j : j];
    if (u.out) continue;
    let ud = dt;
    if (S.size === 50 && u.unit >= 0 && u !== S.ctl) { const q = S.squads[u.side * 5 + u.unit]; if (q && q.off) { if ((S.tick + u.id) % 4) continue; ud = dt * 4; } }
    stepUnit(S, u, ud);
  }
  stepStones(S, dt);
  stepMarker(S, dt);
  checkEnd(S);
}
function squadOnScreen(S, q) { const v = S.view, c = centroid(q.mem); if (!c.n) return false; const pad = 260; return c.x > v.x - pad && c.x < v.x + v.w + pad && c.y > v.y - pad && c.y < v.y + v.h + pad; }
/* 그리기 없이 끝까지(봇 대 봇) — 시험·자동 판정용 */
function simulate(o, maxSec) {
  const S = mkMatch(Object.assign({ auto: true }, o)); S.phase = 'play';
  const dt = 1 / S.SZ.hz, lim = (maxSec || S.SZ.sec + 30) / dt;
  for (let i = 0; i < lim && S.phase === 'play'; i++) tick(S, dt);
  if (S.phase === 'play') { S.timer = 0; checkEnd(S); }
  return { S, result: S.result };
}
/* ======================================================================
   그리기(단색 도형 — 코덱스 그림이 오면 바꿀 자리)
   ====================================================================== */
const FONT = () => { try { return getComputedStyle(document.body).fontFamily || 'sans-serif'; } catch (e) { return 'sans-serif'; } };
const COL = { side: ['#2f5d9a', '#a8641c'], sideL: ['#9db8e0', '#e6b77a'], skin: '#e6c29a', shield: '#7a5228', sling: '#5a3a1a', cap: '#6b4528', armor: '#d8c070',
  cut: '#6e0c0c', blood: '#a3161a', bruise: '#3a5aa8', bruiseA: '#5a3a6a', dust: '#bba987', ring: '#eef7ff', shadow: '#0d2234', ui: '#2b1d10', uiL: '#ffe9b0', gold: '#f3d27a',
  sashMe: '#d3202a', sashUs: '#53628f', sashThem: '#262420', flag: '#c81e28', smoke: '#d9d6cc', flashC: '#ffd25a', arrow: '#5a3a18', ball: '#2a2a2a' };
/* 12/12 E5: 내 캐릭터·내 소대 말고는 채도 40%·밝기 85% — 경기 시작 때 한 번 계산한 색표(ctx.filter 안 씀) */
function dimHex(h) {
  const n = parseInt(h.slice(1), 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255, l = 0.3 * r + 0.59 * g + 0.11 * b;
  const f = c => Math.round(clamp((l + (c - l) * 0.4) * 0.85, 0, 255)).toString(16).padStart(2, '0');
  return '#' + f(r) + f(g) + f(b);
}
const DIM = { side: COL.side.map(dimHex), skin: dimHex(COL.skin), cap: dimHex(COL.cap), armor: dimHex(COL.armor) };
/* 12/12b 그림(master 반려 2: 색 점·베이지 네모 → 기존 2D 그림, 새로 그리지 않음)
   병사 = 병과 그림 img/u_*.webp · 공격 틀 img/a_*.webp — 전투실험실 대전(labvs1211.js drawUnit)과 같은 방식: 발밑 쪽 색 고리 + 그림, 왼쪽을 보면 뒤집음.
     돌 = u_raw(돌팔매꾼 그림이 없어 향병 그림으로 — 그림 요청), 조총 = u_gun, 활 = u_bow. 상대는 그림을 어둡게, 대장전 내 소대 밖은 흐리게(E5).
   엄폐물 = 마을 2D 그림(assets.js SPR_NAMES 와 같은 파일): 초가 cho1~3 · 관아 giwa1 · 나무 tree1·pine · 장독 jars · 우물 well, 짚더미 = mg1208/ch_sp_haystack.
     담·바위·수레·배·덕장은 마을 그림에도 없어 마을 지도(game.js 담 'w': 몸 + 어두운 갓)와 같은 칠로 그림 — 그림 요청 목록에 올림 */
const IMGS = {};
function img(k) { let m = IMGS[k]; if (!m) { if (typeof Image === 'undefined') return null; m = IMGS[k] = new Image(); m.decoding = 'async'; m.src = 'img/' + k + '.webp'; } return m.complete && m.naturalWidth ? m : null; }
const UKEY = { stone: 'raw', gun: 'gun', bow: 'bow' };
const UMETA = { u_raw: [0.493, 0.516, 0.17], a_raw: [0.415, 0.486, 0.19], u_gun: [0.495, 0.523, 0.17], a_gun: [0.353, 0.343, 0.17], u_bow: [0.503, 0.476, 0.19], a_bow: [0.448, 0.548, 0.17] };   // 발 x · 머리 x · 띠 높이(위에서) — 그림 화소에서 잼
const CSPR = { house: [['cho1', 'cho2', 'cho3'], 1.12, 0.03, 2.3], gwana: [['giwa1'], 1.12, 0.03, 2.6], tree: [['tree1', 'pine', 'tree1'], 1.9, 0.3, 0], jars: [['jars'], 1.3, 0.12, 0.6], well: [['well'], 2.1, 0.12, 1.3], straw: [['mg1208/ch_sp_haystack'], 1.45, 0.12, 1.15] };   // 그림 · 너비 배율 · 바닥 아래로 내림 · 12/12c 그림 높이 = 병사 키 × 이 값(0 = 나무는 칸 너비 기준 그대로)
/* 12/12c 비례(master): 엄폐물 그림을 칸 너비가 아니라 병사 키(SZ.r × 4) 기준 현실 비례로 — 초가 2.3배(용마루 약 3.8m ÷ 사람 1.65m) · 관아 2.6배 · 짚더미 1.15배 · 장독 무리 0.6배 · 우물(지붕) 1.3배.
   칸이 그보다 넓으면(대장전 2.5배 지도) 같은 크기 그림을 칸 안에 여러 채·여러 더미로 나눠 채움 — 막히는 자리(칸)는 그대로 */
const TINTC = new Map();
function tintOf(m, mode) {   // 1 = 흐림(채도 40%·밝기 85%) · 2 = 상대(어둡게) · 3 = 상대 + 흐림. 그림마다 한 번 만들어 둠
  const key = m.src + '|' + mode; let c = TINTC.get(key); if (c !== undefined) return c || m;
  try {
    c = document.createElement('canvas'); c.width = m.naturalWidth; c.height = m.naturalHeight; const x = c.getContext('2d'); x.drawImage(m, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height), a = d.data, sat = mode === 1 ? 0.4 : mode === 2 ? 0.6 : 0.4, br = mode === 1 ? 0.85 : mode === 2 ? 0.66 : 0.58;
    for (let i = 0; i < a.length; i += 4) { if (a[i + 3] < 8) continue; const l = 0.3 * a[i] + 0.59 * a[i + 1] + 0.11 * a[i + 2]; for (let k = 0; k < 3; k++) a[i + k] = (l + (a[i + k] - l) * sat) * br; }
    x.putImageData(d, 0, 0);
  } catch (e) { c = null; }
  TINTC.set(key, c); return c || m;
}
function preload(S) { const k = UKEY[S.wp.kind] || 'raw'; img('u_' + k); img('a_' + k); for (const c in CSPR) CSPR[c][0].forEach(img); }
/* 강조 갈래: 0 = 내 것(붉은 띠), 1 = 우리 편 다른 사람(흐린 쪽빛 띠), 2 = 상대(어두운 띠) */
function hiOf(S, u) { if (u.side === 1) return 2; if (S.size === 50) return u.unit === 0 ? 0 : 1; return u === S.ctl ? 0 : 1; }
function flagAt(g, x, y, h, col, big) { const k = big ? 1.5 : 1; g.strokeStyle = '#4a2a12'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h * k); g.stroke(); g.fillStyle = col; g.beginPath(); g.moveTo(x, y - h * k); g.lineTo(x + 14 * k, y - h * k + 5 * k); g.lineTo(x, y - h * k + 10 * k); g.closePath(); g.fill(); }
function makeBg(S) {
  const Wd = S.Wd, sc = S.SZ.bg, cv = document.createElement('canvas'); cv.width = Math.round(Wd.WW * sc); cv.height = Math.round(Wd.WH * sc);
  const g = cv.getContext('2d'); g.scale(sc, sc);
  for (let r = 0; r < Wd.rows; r++) for (let c = 0; c < Wd.cols; c++) {
    const i = r * Wd.cols + c, t = TT[TT_KEYS[Wd.tile[i]]]; g.fillStyle = t.col; g.fillRect(c * TILE, r * TILE, TILE + 1, TILE + 1);
    const lv = Wd.lvl[i]; if (lv) { g.fillStyle = 'rgba(255,255,255,' + (0.08 * lv) + ')'; g.fillRect(c * TILE, r * TILE, TILE + 1, TILE + 1); }
    if ((r + c) % 2) { g.fillStyle = 'rgba(0,0,0,0.025)'; g.fillRect(c * TILE, r * TILE, TILE, TILE); }
  }
  // 높이 경계선(산비탈·둑)
  g.strokeStyle = 'rgba(60,50,30,0.35)'; g.lineWidth = 2;
  for (let r = 0; r < Wd.rows; r++) for (let c = 0; c < Wd.cols - 1; c++) { const a = Wd.lvl[r * Wd.cols + c], b = Wd.lvl[r * Wd.cols + c + 1]; if (a !== b) { g.beginPath(); g.moveTo((c + 1) * TILE, r * TILE); g.lineTo((c + 1) * TILE, (r + 1) * TILE); g.stroke(); } }
  // 12/12b 땅 결(고정 무늬 — 계산과 무관): 흙 알갱이·풀 포기·물결. 단색 바닥이 시제품 같다는 반려
  for (let r = 0; r < Wd.rows; r++) for (let c = 0; c < Wd.cols; c++) {
    const key = TT_KEYS[Wd.tile[r * Wd.cols + c]], x0 = c * TILE, y0 = r * TILE;
    for (let n = 0; n < 5; n++) {
      const a1 = hsh(c * 7 + n, r * 13 + n), a2 = hsh(r * 5 + n, c * 11 + n * 3), px = x0 + a1 * TILE, py = y0 + a2 * TILE;
      if (key === 'grass' || key === 'slope' || key === 'levee') { g.strokeStyle = n % 2 ? 'rgba(70,100,40,0.35)' : 'rgba(230,240,180,0.25)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(px, py); g.lineTo(px - 2, py - 5); g.moveTo(px, py); g.lineTo(px + 2, py - 6); g.stroke(); }
      else if (key === 'shallow' || key === 'river' || key === 'deep') { if (n < 2) { g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 1.2; g.beginPath(); g.arc(px, py, 6, PI * 1.15, PI * 1.85); g.stroke(); } }
      else { g.fillStyle = n % 2 ? 'rgba(80,60,30,0.16)' : 'rgba(255,250,230,0.18)'; g.beginPath(); g.arc(px, py, 1 + a1 * 1.8, 0, 2 * PI); g.fill(); }
    }
  }
  for (let r = 0; r < Wd.rows; r++) for (let c = 0; c < Wd.cols; c++) if (TT_KEYS[Wd.tile[r * Wd.cols + c]] === 'road') { g.strokeStyle = 'rgba(110,85,50,0.18)'; g.lineWidth = 2; for (const off of [12, 28]) { g.beginPath(); g.moveTo(c * TILE, r * TILE + off); g.lineTo((c + 1) * TILE, r * TILE + off); g.stroke(); } }
  // 출발선
  g.fillStyle = 'rgba(47,93,154,0.10)'; g.fillRect(0, 0, SPAWN_W * Wd.k + 10, Wd.WH); g.fillStyle = 'rgba(168,100,28,0.10)'; g.fillRect(Wd.WW - SPAWN_W * Wd.k - 10, 0, SPAWN_W * Wd.k + 10, Wd.WH);
  return cv;
}
const hsh = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function drawCover(g, c, hU) {
  const sp = CSPR[c.k];
  if (sp && sp[3] && hU && img(sp[0][0])) {
    const m0 = img(sp[0][0]), th = hU * sp[3], tw = th * m0.naturalWidth / m0.naturalHeight, nx = clamp(Math.floor(c.w / (tw * 0.9)), 1, 4), ny = clamp(Math.floor(c.h / (th * 0.75)), 1, 4), many = nx * ny > 1;
    if (c.hpMax > 0 && c.hp < c.hpMax) g.globalAlpha = 0.5 + 0.5 * c.hp / c.hpMax;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const cx = c.x + c.w * (i + 0.5) / nx + (many ? (hsh(i + 7 * j, Math.round(c.x)) - 0.5) * tw * 0.15 : 0), by = c.y + c.h * (j + 1) / ny - (many ? hsh(j + 3 * i, Math.round(c.y)) * th * 0.08 : 0);
      const m = img(sp[0][Math.floor(hsh(Math.round(cx), Math.round(by)) * sp[0].length)]) || m0, w = th * m.naturalWidth / m.naturalHeight;
      g.fillStyle = 'rgba(0,0,0,0.2)'; g.beginPath(); g.ellipse(cx, by - th * 0.04, w * 0.46, Math.max(5, th * 0.1), 0, 0, 2 * PI); g.fill();
      g.drawImage(m, cx - w / 2, by - th, w, th);
    }
    g.globalAlpha = 1; if (c.ladder) drawLadder(g, c); return;
  }
  if (sp) {
    const m = img(sp[0][Math.floor(hsh(Math.round(c.x), Math.round(c.y)) * sp[0].length)]);
    if (m) {
      const w = c.w * sp[1], h = w * m.naturalHeight / m.naturalWidth, by = c.y + c.h + c.h * sp[2], x = c.x + c.w / 2 - w / 2;
      g.fillStyle = 'rgba(0,0,0,0.2)'; g.beginPath(); g.ellipse(c.x + c.w / 2, by - h * 0.04, w * 0.46, Math.max(6, h * 0.1), 0, 0, 2 * PI); g.fill();
      if (c.hpMax > 0 && c.hp < c.hpMax) g.globalAlpha = 0.5 + 0.5 * c.hp / c.hpMax;
      g.drawImage(m, x, by - h, w, h); g.globalAlpha = 1;
      if (c.ladder) drawLadder(g, c);
      return;
    }
  }
  if (c.k === 'todam' || c.k === 'stonewall') { drawWall(g, c); return; }
  if (c.k === 'rock') { const cx = c.x + c.w / 2, cy = c.y + c.h / 2, gr = g.createRadialGradient(cx - c.w * 0.18, cy - c.h * 0.25, 2, cx, cy, Math.max(c.w, c.h) * 0.6); gr.addColorStop(0, '#b8b4aa'); gr.addColorStop(1, '#5f5b54');
    g.fillStyle = 'rgba(0,0,0,0.2)'; g.beginPath(); g.ellipse(cx + 4, cy + 6, c.w / 2, c.h / 2.2, 0, 0, 2 * PI); g.fill();
    g.fillStyle = gr; g.beginPath(); g.moveTo(c.x + c.w * 0.1, cy + c.h * 0.2); g.lineTo(c.x + c.w * 0.25, c.y + c.h * 0.05); g.lineTo(c.x + c.w * 0.7, c.y); g.lineTo(c.x + c.w, cy); g.lineTo(c.x + c.w * 0.8, c.y + c.h); g.lineTo(c.x + c.w * 0.2, c.y + c.h * 0.95); g.closePath(); g.fill();
    g.strokeStyle = '#3e3a34'; g.lineWidth = 1.5; g.stroke(); return; }
  if (c.k === 'cart') { g.fillStyle = 'rgba(0,0,0,0.2)'; g.fillRect(c.x + 3, c.y + 5, c.w, c.h); g.fillStyle = '#8a5a2c'; g.fillRect(c.x + 4, c.y + 4, c.w - 8, c.h - 8); g.strokeStyle = '#5a3a18'; g.lineWidth = 1.5;
    for (let x = c.x + 10; x < c.x + c.w - 6; x += 9) { g.beginPath(); g.moveTo(x, c.y + 5); g.lineTo(x, c.y + c.h - 5); g.stroke(); }
    g.fillStyle = '#3e2a14'; for (const wy of [c.y + 1, c.y + c.h - 5]) g.fillRect(c.x + c.w * 0.3, wy, c.w * 0.4, 4); g.lineWidth = 3; g.beginPath(); g.moveTo(c.x + c.w - 4, c.y + c.h * 0.3); g.lineTo(c.x + c.w + 14, c.y + c.h * 0.2); g.moveTo(c.x + c.w - 4, c.y + c.h * 0.7); g.lineTo(c.x + c.w + 14, c.y + c.h * 0.8); g.stroke(); return; }
  if (c.k === 'boat') { const cx = c.x + c.w / 2, cy = c.y + c.h / 2; g.fillStyle = 'rgba(0,0,0,0.2)'; g.beginPath(); g.ellipse(cx + 4, cy + 6, c.w / 2, c.h / 2, 0, 0, 2 * PI); g.fill();
    g.fillStyle = '#7a5230'; g.beginPath(); g.moveTo(c.x, cy); g.quadraticCurveTo(c.x + c.w * 0.15, c.y, c.x + c.w * 0.5, c.y); g.lineTo(c.x + c.w * 0.85, c.y); g.quadraticCurveTo(c.x + c.w, c.y, c.x + c.w, cy); g.quadraticCurveTo(c.x + c.w, c.y + c.h, c.x + c.w * 0.85, c.y + c.h); g.lineTo(c.x + c.w * 0.5, c.y + c.h); g.quadraticCurveTo(c.x + c.w * 0.15, c.y + c.h, c.x, cy); g.fill();
    g.strokeStyle = '#4a3018'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#5a3a20'; g.fillRect(c.x + c.w * 0.2, cy - c.h * 0.28, c.w * 0.62, c.h * 0.56); return; }
  if (c.k === 'dryrack') { g.strokeStyle = '#6a4a2a'; g.lineWidth = 3; for (const yy of [c.y, c.y + c.h]) { g.beginPath(); g.moveTo(c.x, yy); g.lineTo(c.x + c.w, yy); g.stroke(); } g.lineWidth = 2; g.beginPath(); g.moveTo(c.x + c.w / 2, c.y); g.lineTo(c.x + c.w / 2, c.y + c.h); g.stroke();
    g.fillStyle = '#c9b28a'; for (let y = c.y + 8; y < c.y + c.h - 4; y += 11) { g.beginPath(); g.ellipse(c.x + c.w / 2, y, c.w * 0.42, 3, 0, 0, 2 * PI); g.fill(); } return; }
  g.fillStyle = CV[c.k] ? CV[c.k].col : '#888';
  if (c.k === 'tree') { g.beginPath(); g.arc(c.x + c.w / 2, c.y + c.h / 2, Math.min(c.w, c.h) / 2, 0, 2 * PI); g.fill(); return; }
  if (c.k === 'rock') { g.beginPath(); g.ellipse(c.x + c.w / 2, c.y + c.h / 2, c.w / 2, c.h / 2, 0, 0, 2 * PI); g.fill(); return; }
  if (c.k === 'jars') { for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(c.x + c.w * (0.2 + 0.3 * i), c.y + c.h / 2, Math.min(c.w / 7, c.h / 2.4), 0, 2 * PI); g.fill(); } return; }
  g.fillRect(c.x, c.y, c.w, c.h);
  if (c.k === 'house' || c.k === 'gwana') { g.strokeStyle = 'rgba(70,45,20,0.6)'; g.lineWidth = 3; g.strokeRect(c.x + 4, c.y + 4, c.w - 8, c.h - 8); g.beginPath(); g.moveTo(c.x + 4, c.y + c.h / 2); g.lineTo(c.x + c.w - 4, c.y + c.h / 2); g.stroke(); }
  if (c.k === 'straw' || c.k === 'dryrack') { g.strokeStyle = 'rgba(120,90,30,0.5)'; g.lineWidth = 1.5; for (let y = c.y + 6; y < c.y + c.h; y += 8) { g.beginPath(); g.moveTo(c.x + 2, y); g.lineTo(c.x + c.w - 2, y); g.stroke(); } }
  if (c.hpMax > 0 && c.hp < c.hpMax) { g.fillStyle = 'rgba(0,0,0,' + (0.35 * (1 - c.hp / c.hpMax)) + ')'; g.fillRect(c.x, c.y, c.w, c.h); }
  if (c.ladder) drawLadder(g, c);
}
function drawLadder(g, c) { const lx = c.x + c.w / 2, ly = c.y + c.h; g.strokeStyle = '#4a3418'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(lx - 7, ly - 22); g.lineTo(lx - 7, ly + 10); g.moveTo(lx + 7, ly - 22); g.lineTo(lx + 7, ly + 10); for (let y = ly - 18; y < ly + 10; y += 6) { g.moveTo(lx - 7, y); g.lineTo(lx + 7, y); } g.stroke(); }
/* 담: 마을 지도 담(game.js 'w')과 같은 칠 — 몸 + 어두운 갓. 흙담은 기와 갓, 돌담은 돌 무늬. 그림이 오면 바꿀 자리(그림 요청) */
function drawWall(g, c) {
  const earth = c.k === 'todam', horiz = c.w >= c.h, body = earth ? '#b98b5a' : '#b9ad96', cap = earth ? '#4a4f5a' : '#5b5246', dmg = c.hpMax > 0 && c.hp < c.hpMax ? 1 - c.hp / c.hpMax : 0;
  g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(c.x + 3, c.y + 5, c.w, c.h);
  g.fillStyle = body; g.fillRect(c.x, c.y, c.w, c.h);
  g.strokeStyle = earth ? 'rgba(90,60,30,0.45)' : 'rgba(70,62,50,0.55)'; g.lineWidth = 1;
  const st = earth ? 11 : 8;
  for (let i = 0, y = c.y + 3; y < c.y + c.h - 2; y += st * 0.8, i++) for (let x = c.x + 2 + (i % 2) * st / 2; x < c.x + c.w - 2; x += st) { if (earth && hsh(x | 0, y | 0) > 0.35) continue; g.beginPath(); g.ellipse(x + st / 2, y + st * 0.35, st * 0.42, st * 0.3, 0, 0, 2 * PI); g.stroke(); }
  g.fillStyle = cap;
  if (horiz) { const ct = Math.min(9, c.h * 0.45); g.fillRect(c.x - 2, c.y - 3, c.w + 4, ct); if (earth) { g.strokeStyle = 'rgba(20,22,28,0.6)'; g.beginPath(); for (let x = c.x; x < c.x + c.w; x += 6) { g.moveTo(x, c.y - 3); g.lineTo(x, c.y - 3 + ct); } g.stroke(); } }
  else { const ct = Math.min(9, c.w * 0.45); g.fillRect(c.x + (c.w - ct) / 2 - 1, c.y - 3, ct + 2, c.h - 2); if (earth) { g.strokeStyle = 'rgba(20,22,28,0.6)'; g.beginPath(); for (let y = c.y; y < c.y + c.h - 4; y += 6) { g.moveTo(c.x + (c.w - ct) / 2 - 1, y); g.lineTo(c.x + (c.w + ct) / 2 + 1, y); } g.stroke(); } }
  if (dmg) { g.fillStyle = 'rgba(40,28,16,' + (0.45 * dmg) + ')'; g.fillRect(c.x, c.y, c.w, c.h); }
  if (c.built) { g.strokeStyle = 'rgba(255,240,200,0.5)'; g.setLineDash([4, 3]); g.strokeRect(c.x - 1, c.y - 1, c.w + 2, c.h + 2); g.setLineDash([]); }
}
function drawUnit(S, g, u) {
  const k = UKEY[S.wp.kind] || 'raw', base = img('u_' + k);
  if (!base) return drawUnitDot(S, g, u);   // 그림이 아직 안 왔으면 예전 도형
  if (u.downT > 0 || (!u.alive && !u.out)) {   // 쓰러짐: 그림을 눕혀 흐리게
    const h = u.r * 4.0 * (u.captain ? 1.25 : 1), w = h * base.naturalWidth / base.naturalHeight, src = tintOf(base, u.side === 1 ? 3 : 1);
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.ellipse(u.x, u.y, h * 0.5, u.r * 0.5, 0, 0, 2 * PI); g.fill();
    g.save(); g.translate(u.x, u.y); g.rotate((u.side ? -1 : 1) * PI / 2); g.globalAlpha = 0.75; g.drawImage(src, -w / 2, -h * 0.5, w, h); g.restore(); g.globalAlpha = 1; return;
  }
  if (!u.alive) return;
  if (u.subT > 0) return drawUnitDot(S, g, u);
  const adult = S.rating === 'adult';
  let x = u.x, y = u.y;
  if (u.hitT > 0) { x += Math.cos(u.flinch) * 3; y += Math.sin(u.flinch) * 3; }
  if (u.wobT > 0) { x += Math.sin(S.time * 40) * 2; }
  const water = inWater(S, u), hidden = water && u.crouch, r = u.r;
  const hi = hiOf(S, u), dim = S.size >= 10 && hi !== 0, mode = u.side === 1 ? (dim ? 3 : 2) : dim ? 1 : 0;
  const key = (u.charge >= 0 || (u.reload && S.wp.kind === 'gun' && u.reload.step >= 3) ? 'a_' : 'u_') + k, m = img(key) || base, meta = UMETA[img(key) ? key : 'u_' + k] || [0.5, 0.5, 0.17];
  const hS = r * 4.0 * (u.captain ? 1.25 : 1) * (u.crouch ? 0.74 : 1), wS = hS * m.naturalWidth / m.naturalHeight, dir = Math.cos(u.face) < 0 ? -1 : 1, foot = y + r * 0.35;
  // 발밑 고리: 내 것 붉게 · 우리 편 쪽빛 · 상대 어둡게(E5 띠 색과 같음)
  const ring = hi === 0 ? COL.sashMe : hi === 1 ? COL.sashUs : COL.sashThem;
  g.fillStyle = 'rgba(0,0,0,0.22)'; g.beginPath(); g.ellipse(x, foot, r * 1.15, r * 0.48, 0, 0, 2 * PI); g.fill();
  g.strokeStyle = ring; g.lineWidth = hi === 0 ? 3 : 2; g.beginPath(); g.ellipse(x, foot, r * 1.05, r * 0.44, 0, 0, 2 * PI); g.stroke();
  if (hi === 0 && !u.routed && !hidden && (S.size < 50 || u.captain)) flagAt(g, x - dir * r * 0.9, foot, hS * 0.62, COL.flag, u.captain || u === S.ctl && S.size <= 5);   // 대장전: 깃발은 대장만(소대는 붉은 띠·고리)
  const src = mode ? tintOf(m, mode) : m;
  g.save(); g.translate(x, foot); if (dir < 0) g.scale(-1, 1);
  if (u.routed) g.globalAlpha = 0.6; else if (u.hitT > 0) g.globalAlpha = 0.75;
  if (hidden) { g.globalAlpha = 0.7; g.drawImage(src, 0, 0, src.width, src.height * 0.42, -wS * meta[0], -hS * 0.42, wS, hS * 0.42); }   // 물속에 숨음: 머리·어깨만
  else g.drawImage(src, -wS * meta[0], -hS, wS, hS);
  g.restore(); g.globalAlpha = 1;
  // 머리띠(E5): 내 것 붉은 띠 + 뒤로 날리는 끈 / 우리 편 흐린 쪽빛 / 상대 어두운 띠
  const hx = x + dir * (meta[1] - meta[0]) * wS, hy = foot - hS * (hidden ? 0.42 : 1) + hS * meta[2], hr = hS * 0.085;
  g.strokeStyle = ring; g.lineWidth = hi === 0 ? 3.2 : 2.2; g.beginPath(); g.moveTo(hx - hr, hy); g.lineTo(hx + hr, hy); g.stroke();
  if (hi === 0) { const sw = Math.sin(S.time * 8 + u.id) * 0.35; g.lineWidth = 2; g.beginPath(); g.moveTo(hx - dir * hr, hy); g.lineTo(hx - dir * (hr + 10), hy + 3 + sw * 5); g.stroke(); }
  // 멍석 방패: 앞에 세운 짚 멍석
  if (u.mat && !hidden) { const mx = x + dir * r * 1.05, mt = foot - hS * 0.78; g.fillStyle = '#c9a24a'; g.fillRect(mx - 4, mt, 8, hS * 0.74); g.strokeStyle = '#8a6a2a'; g.lineWidth = 1; for (let yy = mt + 4; yy < foot - 2; yy += 5) { g.beginPath(); g.moveTo(mx - 4, yy); g.lineTo(mx + 4, yy); g.stroke(); } g.strokeRect(mx - 4, mt, 8, hS * 0.74); }
  const sh = KIT.shield[u.kit.shield];
  if (sh && sh.block && u.shDur > 0 && !hidden) { g.fillStyle = u.kit.shield === 'deung' ? '#9a7a3a' : u.kit.shield === 'straw' ? '#c8a848' : COL.shield; g.beginPath(); g.ellipse(x + dir * r * 0.75, foot - hS * 0.45, r * 0.32, hS * 0.2, 0, 0, 2 * PI); g.fill(); g.strokeStyle = '#4a3418'; g.lineWidth = 1; g.stroke(); }
  if (u.bruiseT > 0) { g.strokeStyle = COL.bruise; g.lineWidth = 2; g.beginPath(); g.arc(hx, hy, hr + 3, 0, 2 * PI); g.stroke(); }
  if (adult && EXT && EXT.drawUnit) EXT.drawUnit(g, u, { hx, hy, hr, ax: x - dir * r * 0.4, ay: foot - hS * 0.55, r, hidden });   // 19금판 빌드만
  if (u === S.ctl) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, foot, r * 1.45, r * 0.62, 0, 0, 2 * PI); g.stroke(); }
  else if (u.isMe) { g.strokeStyle = '#fffa'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, foot, r * 1.45, r * 0.62, 0, 0, 2 * PI); g.stroke(); }
  const top = foot - hS - 6;
  if (u.charge >= 0 && u !== S.ctl && S.size < 50) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(x, top - 6, 6, -PI / 2, -PI / 2 + 2 * PI * powerOf(u)); g.stroke(); }
  if (S.wp.kind === 'gun' && u.reload && !hidden) { g.strokeStyle = '#ffe9b0'; g.lineWidth = 2; g.beginPath(); g.arc(x + 14, top - 6, 5, -PI / 2, -PI / 2 + 2 * PI * (u.reload.step / 4)); g.stroke(); }
  if ((S.size < 50 || u.captain) && u.hp < u.hpMax) { g.fillStyle = '#0008'; g.fillRect(x - 13, top, 26, 4); g.fillStyle = u.hp > 40 ? '#7bc96f' : '#e0c040'; g.fillRect(x - 13, top, 26 * clamp01(u.hp / u.hpMax), 4); }
  if (u.buildT > 0 && u.buildAt) { const b = u.buildAt; g.strokeStyle = '#fff'; g.setLineDash([4, 3]); g.strokeRect(b.x, b.y, b.w, b.h); g.setLineDash([]); g.beginPath(); g.arc(x, top - 10, 6, -PI / 2, -PI / 2 + 2 * PI * (1 - u.buildT / S.SZ.wallT)); g.stroke(); }
  if (u.climbT > 0) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(x, top - 10, 6, -PI / 2, -PI / 2 + 2 * PI * (1 - u.climbT / 2)); g.stroke(); }
  if (u.roof) { g.strokeStyle = '#fff6'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, foot, r * 1.8, r * 0.8, 0, 0, 2 * PI); g.stroke(); }
}
function drawUnitDot(S, g, u) {
  const adult = S.rating === 'adult';
  if (u.downT > 0 || (!u.alive && !u.out)) { g.fillStyle = 'rgba(90,90,90,0.8)'; g.beginPath(); g.ellipse(u.x, u.y, u.r * 1.2, u.r * 0.6, 0.3, 0, 2 * PI); g.fill(); return; }
  if (!u.alive) return;
  let x = u.x, y = u.y;
  if (u.hitT > 0) { x += Math.cos(u.flinch) * 3; y += Math.sin(u.flinch) * 3; }
  if (u.wobT > 0) { x += Math.sin(S.time * 40) * 2; }
  if (u.subT > 0) { g.strokeStyle = COL.ring; g.lineWidth = 1.5; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(x + k * 4 - 4, y - k * 3, 3 + k, 0, 2 * PI); g.stroke(); } return; }
  const water = inWater(S, u), hidden = water && u.crouch;
  const r = u.r * (u.crouch ? 0.8 : 1);
  const hi = hiOf(S, u), dim = S.size >= 10 && hi !== 0, P_ = dim ? DIM : COL;   // 12/12 E5
  if (!hidden) {
    if (hi === 0 && !u.routed) flagAt(g, x - Math.cos(u.face) * r * 0.7, y - Math.sin(u.face) * r * 0.7, r + 16, COL.flag, u.captain || u === S.ctl && S.size <= 5);
    g.fillStyle = u.routed ? COL.sideL[u.side] : P_.side[u.side]; g.beginPath(); g.arc(x, y, r, 0, 2 * PI); g.fill();
    if (u.kit.body === 'armor') { g.strokeStyle = P_.armor; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, r - 2, 0, 2 * PI); g.stroke(); }
    if (u.roof) { g.strokeStyle = '#fff6'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, r + 6, 0, 2 * PI); g.stroke(); }
  } else { g.strokeStyle = COL.ring; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, r * 0.9, 0, 2 * PI); g.stroke(); }
  // 팔(상처 자리)·머리
  const hx = x + Math.cos(u.face) * r * 0.25, hy = y + Math.sin(u.face) * r * 0.25 - (hidden ? 0 : 2), hr = r * 0.5;
  const ax = x - Math.sin(u.face) * r * 0.85, ay = y + Math.cos(u.face) * r * 0.85;
  if (!hidden) { g.fillStyle = P_.skin; g.beginPath(); g.arc(ax, ay, r * 0.28, 0, 2 * PI); g.fill(); }
  g.fillStyle = u.kit.head === 'cap' ? P_.cap : P_.skin; g.beginPath(); g.arc(hx, hy, hr, 0, 2 * PI); g.fill();
  if (u.kit.head === 'cap') { g.fillStyle = P_.skin; g.beginPath(); g.arc(hx + Math.cos(u.face) * hr * 0.35, hy + Math.sin(u.face) * hr * 0.35, hr * 0.55, 0, 2 * PI); g.fill(); }
  // 머리띠(E5): 내 것 붉은 띠 + 뒤로 날리는 끈 / 우리 편 흐린 쪽빛 / 상대 어두운 띠
  g.strokeStyle = hi === 0 ? COL.sashMe : hi === 1 ? COL.sashUs : COL.sashThem; g.lineWidth = hi === 0 ? 2.6 : 1.8; g.beginPath(); g.arc(hx, hy, hr * 0.92, 0, 2 * PI); g.stroke();
  if (hi === 0) { const bx = hx - Math.cos(u.face) * hr, by = hy - Math.sin(u.face) * hr, sw = Math.sin(S.time * 8 + u.id) * 0.35; g.lineWidth = 2; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx - Math.cos(u.face + sw) * 9, by - Math.sin(u.face + sw) * 9); g.stroke(); }
  // 멍석 방패(E5 3버튼): 앞쪽 짚빛 띠
  if (u.mat && !hidden) { g.strokeStyle = '#c9a24a'; g.lineWidth = 6; g.beginPath(); g.arc(x, y, r + 4, u.face - MAT.arc, u.face + MAT.arc); g.stroke(); g.strokeStyle = '#8a6a2a'; g.lineWidth = 1; for (let k = -2; k <= 2; k++) { const a = u.face + k * MAT.arc / 2.5; g.beginPath(); g.moveTo(x + Math.cos(a) * (r + 1), y + Math.sin(a) * (r + 1)); g.lineTo(x + Math.cos(a) * (r + 7), y + Math.sin(a) * (r + 7)); g.stroke(); } }
  // 조총·활 손에 든 것
  if (!hidden && S.wp.kind === 'gun') { g.strokeStyle = '#3a2a1a'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + Math.cos(u.face) * r * 0.3, y + Math.sin(u.face) * r * 0.3); g.lineTo(x + Math.cos(u.face) * (r + 12), y + Math.sin(u.face) * (r + 12)); g.stroke(); if (u.reload) { g.strokeStyle = '#ffe9b0'; g.lineWidth = 2; g.beginPath(); g.arc(x, y - r - 12, 5, -PI / 2, -PI / 2 + 2 * PI * (u.reload.step / 4)); g.stroke(); } }
  if (!hidden && S.wp.kind === 'bow') { g.strokeStyle = '#6a4220'; g.lineWidth = 2; g.beginPath(); g.arc(x + Math.cos(u.face) * r * 0.6, y + Math.sin(u.face) * r * 0.6, r * 0.9, u.face - 1.1, u.face + 1.1); g.stroke(); }
  // 멍: 청소년판 1초(푸른 동그라미) / 19금판은 작게 끝까지
  if (u.bruiseT > 0) { g.strokeStyle = COL.bruise; g.lineWidth = 2; g.beginPath(); g.arc(hx, hy, hr + 2, 0, 2 * PI); g.stroke(); }
  if (adult && EXT && EXT.drawUnit) EXT.drawUnit(g, u, { hx, hy, hr, ax, ay, r, hidden });   // 19금판 빌드만: 멍 쌓임·찢긴 상처 피
  // 방패·줄팔매
  const sh = KIT.shield[u.kit.shield];
  if (sh && sh.block && u.shDur > 0 && !hidden) { g.strokeStyle = u.kit.shield === 'deung' ? '#9a7a3a' : u.kit.shield === 'straw' ? '#c8a848' : COL.shield; g.lineWidth = 4; g.beginPath(); g.arc(x, y, r + 3, u.face - PI / 3, u.face + PI / 3); g.stroke(); }
  if (sh && sh.sling && !hidden) { g.strokeStyle = COL.sling; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(u.face + 0.6) * (r + 7), y + Math.sin(u.face + 0.6) * (r + 7)); g.stroke(); }
  if (u === S.ctl) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r + 5, 0, 2 * PI); g.stroke(); }
  else if (u.isMe) { g.strokeStyle = '#fffa'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, r + 5, 0, 2 * PI); g.stroke(); }
  if (u.charge >= 0 && u !== S.ctl && S.size < 50) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r + 8, -PI / 2, -PI / 2 + 2 * PI * powerOf(u)); g.stroke(); }
  if (S.size < 50 && u.hp < u.hpMax) { g.fillStyle = '#0008'; g.fillRect(x - 12, y - r - 9, 24, 4); g.fillStyle = u.hp > 40 ? '#7bc96f' : '#e0c040'; g.fillRect(x - 12, y - r - 9, 24 * clamp01(u.hp / u.hpMax), 4); }
  if (u.buildT > 0 && u.buildAt) { const b = u.buildAt; g.strokeStyle = '#fff'; g.setLineDash([4, 3]); g.strokeRect(b.x, b.y, b.w, b.h); g.setLineDash([]); g.beginPath(); g.arc(x, y - r - 14, 6, -PI / 2, -PI / 2 + 2 * PI * (1 - u.buildT / S.SZ.wallT)); g.stroke(); }
  if (u.climbT > 0) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(x, y - r - 14, 6, -PI / 2, -PI / 2 + 2 * PI * (1 - u.climbT / 2)); g.stroke(); }
}
function drawFx(S, g, f) {
  const k = f.t / f.dur;
  if (f.kind === 'dust') { g.fillStyle = COL.dust; g.globalAlpha = 0.6 * (1 - k); g.beginPath(); g.arc(f.x, f.y, 4 + 10 * k, 0, 2 * PI); g.fill(); g.globalAlpha = 1; }
  else if (f.kind === 'block') { g.strokeStyle = '#fff'; g.globalAlpha = 1 - k; g.lineWidth = 3; g.beginPath(); g.arc(f.x, f.y, 20 + 6 * k, f.a - 0.7, f.a + 0.7); g.stroke(); g.globalAlpha = 1; }
  else if (f.kind === 'ring') { g.strokeStyle = COL.ring; g.globalAlpha = 0.8 * (1 - k); g.lineWidth = 1.5; g.beginPath(); g.arc(f.x, f.y, 6 + 22 * k, 0, 2 * PI); g.stroke(); g.globalAlpha = 1; }
  else if (f.kind === 'smoke') { g.fillStyle = COL.smoke; for (let i = 0; i < 3; i++) { g.globalAlpha = 0.55 * (1 - k) * (1 - i * 0.25); g.beginPath(); g.arc(f.x + Math.cos(f.a || 0) * (6 + 14 * k) * (i + 1) * 0.6, f.y + Math.sin(f.a || 0) * (6 + 14 * k) * (i + 1) * 0.6 - 8 * k * i, 6 + 12 * k + i * 3, 0, 2 * PI); g.fill(); } g.globalAlpha = 1; }
  else if (f.kind === 'flash') { g.fillStyle = COL.flashC; g.globalAlpha = 1 - k; g.beginPath(); g.arc(f.x, f.y, 5 + 4 * (1 - k), 0, 2 * PI); g.fill(); g.globalAlpha = 1; }
  else if (f.kind === 'shout') { g.strokeStyle = f.side ? '#7a7066' : COL.sashMe; g.lineWidth = 3; for (let i = 0; i < 2; i++) { g.globalAlpha = 0.6 * (1 - k); g.beginPath(); g.arc(f.x, f.y, 20 + 90 * k + i * 22, 0, 2 * PI); g.stroke(); } g.globalAlpha = 1; }
  else if (f.kind === 'shadow') {   // 물밑을 스치는 길고 어두운 그림자 — 정체는 단정하지 않음
    g.fillStyle = COL.shadow; g.globalAlpha = 0.45 * (1 - k); g.beginPath(); g.ellipse(f.x + 30 * k, f.y, 26, 8, f.a, 0, 2 * PI); g.fill();
    if (f.shape === 'weed') { g.strokeStyle = '#2f5a2a'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 5; i++) g.lineTo(f.x - 10 + i * 5, f.y + 6 + (i % 2 ? 4 : -4)); g.stroke(); }
    if (f.shape === 'claw') { g.strokeStyle = '#3a2a2a'; g.lineWidth = 2; g.beginPath(); g.arc(f.x + 8, f.y + 4, 5, PI * 0.2, PI * 1.1); g.stroke(); g.beginPath(); g.arc(f.x + 14, f.y + 4, 5, PI * 1.9, PI * 0.8); g.stroke(); }
    g.globalAlpha = 1;
  }
}
function render(S, g) {
  const Wd = S.Wd, cam = S.cam, z = cam.z, adult = S.rating === 'adult';
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#1b140c'; g.fillRect(0, 0, W, H);
  const sx = S.shake > 0 ? Math.sin(S.time * 90) * 3 : 0;
  g.setTransform(z, 0, 0, z, -cam.x * z + sx, -cam.y * z);
  g.drawImage(S.bgCv, 0, 0, Wd.WW, Wd.WH);
  const v = S.view;
  if (Wd.mark) { const m = Wd.mark; g.strokeStyle = S.markHolder === 0 ? COL.side[0] : S.markHolder === 1 ? COL.side[1] : '#7a6a4a'; g.lineWidth = 4; g.setLineDash([10, 8]); g.beginPath(); g.arc(m.x, m.y, m.r, 0, 2 * PI); g.stroke(); g.setLineDash([]); g.fillStyle = '#7a2a1a'; g.fillRect(m.x - 3, m.y - 30, 6, 30); g.fillStyle = S.markHolder >= 0 ? COL.side[S.markHolder] : '#d8c8a0'; g.fillRect(m.x + 3, m.y - 30, 22, 14); }
  for (const p of Wd.piles) { g.fillStyle = p.cart ? '#8a6a3a' : '#8a8478'; if (p.cart) g.fillRect(p.x - 16, p.y - 10, 32, 20); for (let k = 0; k < 5; k++) { g.fillStyle = '#9a948a'; g.beginPath(); g.arc(p.x - 8 + (k % 3) * 8, p.y - 3 + Math.floor(k / 3) * 7, 4, 0, 2 * PI); g.fill(); } }
  for (const c of Wd.covers) if ((c.k === 'dike' || c.k === 'rubble') && c.x + c.w > v.x && c.x < v.x + v.w && c.y + c.h > v.y && c.y < v.y + v.h) drawCover(g, c, S.SZ.r * 4);   // 땅에 붙은 것 먼저
  if (S.drops.length) { g.strokeStyle = COL.arrow; g.lineWidth = 1.4; g.beginPath(); for (const q of S.drops) { g.moveTo(q.x - 5, q.y + 3); g.lineTo(q.x + 5, q.y - 3); } g.stroke(); }   // 땅에 떨어진 화살
  for (const s of S.stones) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.ellipse(s.x, s.y, 3 + (s.cl ? 4 : 0), 1.8, 0, 0, 2 * PI); g.fill(); }
  if (!S.order || S.tick % 4 === 0) S.order = S.units.slice().sort((a, b) => a.y - b.y);
  // 12/12b: 서 있는 엄폐물(집·나무·담)과 사람을 발 높이(y) 순으로 섞어 그림 — 집 뒤 사람은 지붕에 가림
  if (Wd._cvKey !== Wd.coverVer + ':' + Wd.covers.length) { Wd._cvKey = Wd.coverVer + ':' + Wd.covers.length; Wd._cvOrd = Wd.covers.filter(c => c.k !== 'dike' && c.k !== 'rubble').sort((a, b) => (a.y + a.h) - (b.y + b.h)); }
  const CO = Wd._cvOrd; let ci = 0;
  const cvDraw = c => { if (c.x + c.w > v.x - 60 && c.x < v.x + v.w + 60 && c.y + c.h > v.y && c.y - 200 < v.y + v.h) drawCover(g, c, S.SZ.r * 4); };
  for (const u of S.order) {
    while (ci < CO.length && CO[ci].y + CO[ci].h <= u.y) cvDraw(CO[ci++]);
    if (u.out || u.x < v.x - 40 || u.x > v.x + v.w + 40 || u.y < v.y - 40 || u.y > v.y + v.h + 80) continue;
    if (u.side === 1 && u.alive && !u.seen && !S.showAll) { g.strokeStyle = 'rgba(168,100,28,0.45)'; g.setLineDash([3, 3]); g.lineWidth = 1.5; g.beginPath(); g.arc(u.lastSeen.x, u.lastSeen.y, u.r, 0, 2 * PI); g.stroke(); g.setLineDash([]); continue; }
    drawUnit(S, g, u);
  }
  while (ci < CO.length) cvDraw(CO[ci++]);
  if (S.ctl && S.ctl.alive && !S.ctl.out) { const u = S.ctl; g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 1.5; g.setLineDash([4, 4]); g.beginPath(); g.ellipse(u.x, u.y + u.r * 0.35, u.r * 1.45, u.r * 0.62, 0, 0, 2 * PI); g.stroke(); g.setLineDash([]); }   // 집 뒤에 가려도 내 자리는 보이게
  for (const s of S.stones) {
    if (s.kind === 'ball') { g.fillStyle = COL.ball; g.beginPath(); g.arc(s.x, s.y - 8, 2.2, 0, 2 * PI); g.fill(); continue; }
    if (s.kind === 'arrow') { const a = Math.atan2(s.y1 - s.y0, s.x1 - s.x0), yy = s.y - s.z * 0.35; g.strokeStyle = COL.arrow; g.lineWidth = 1.6; g.beginPath(); g.moveTo(s.x - Math.cos(a) * 9, yy - Math.sin(a) * 9); g.lineTo(s.x + Math.cos(a) * 5, yy + Math.sin(a) * 5); g.stroke(); continue; }
    const rr = s.cl ? 3 + Math.min(6, Math.sqrt(s.n)) : 3.2; g.fillStyle = s.cl ? '#5a564e' : '#6a665e'; g.beginPath(); g.arc(s.x, s.y - s.z * 0.35, rr, 0, 2 * PI); g.fill(); }
  for (const f of S.fx) drawFx(S, g, f);
  // 50·10: 부대·분대 깃발
  if (S.size === 50) for (const q of S.squads) { if (q.rout) continue; const c = centroid(q.mem); if (!c.n) continue; if (q.side === 1 && !q.mem.some(u => u.alive && u.seen)) continue;
    const mine = q.side === 0 && q.k === 0, fh = mine ? 45 : 30;   // 12/12 E5: 내 소대 깃발은 붉고 1.5배 높이, 나머지는 흐린 색
    g.fillStyle = '#7a2a1a'; g.fillRect(c.x - 2, c.y - 16 - fh, 4, fh); g.fillStyle = mine ? COL.flag : DIM.side[q.side]; g.fillRect(c.x + 2, c.y - 16 - fh, 30, 18); g.fillStyle = '#fff'; g.font = 'bold 14px ' + S.font; g.fillText(String(q.k + 1), c.x + 12, c.y - 2 - fh);
    if (q.sel) { g.strokeStyle = COL.gold; g.lineWidth = 3; g.strokeRect(c.x + 1, c.y - 17 - fh, 32, 20); } }
  if (S.size === 10) for (const q of S.squads) { const c = centroid(q.mem); if (!c.n) continue; g.fillStyle = q.sel ? COL.gold : '#fff8'; g.font = 'bold 13px ' + S.font; g.fillText(L('sj.sq', { n: q.k + 1 }), c.x - 18, c.y - 26); }
  // 화면 좌표
  g.setTransform(1, 0, 0, 1, 0, 0);
  const me = S.ctl;
  if (adult && me && me.subT > 0) { const gr = g.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.85); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.6)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  hud(S, g);
  if (S.size >= 10) minimap(S, g);
  // 힘 고리(누른 손가락 60px 위)
  if (me && me.charge >= 0 && S.ptr && !S.auto) { const p = powerOf(me), px = S.ptr.x, py = S.ptr.y - 60; g.strokeStyle = '#0008'; g.lineWidth = 8; g.beginPath(); g.arc(px, py, 22, 0, 2 * PI); g.stroke(); g.strokeStyle = me.charge > RULE.wobbleAt ? '#e07040' : p >= RULE.lobAt ? '#f3d27a' : '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(px, py, 22, -PI / 2, -PI / 2 + 2 * PI * p); g.stroke(); g.fillStyle = '#fff'; g.font = 'bold 13px ' + S.font; g.textAlign = 'center'; g.fillText(Math.round(p * 100) + '%', px, py + 5); g.textAlign = 'left'; }
  if (S.volleyHold && S.ptr) { const p = calc.power((performance.now() - S.volleyHold) / 1000, 1); g.strokeStyle = '#f3d27a'; g.lineWidth = 6; g.beginPath(); g.arc(S.ptr.x, S.ptr.y - 60, 24, -PI / 2, -PI / 2 + 2 * PI * p); g.stroke(); }
  // 뿌리치기
  if (me && me.pull && !S.auto && me.pull.wait <= 0) { const P_ = me.pull, q = Math.max(P_.taps / P_.need, P_.path / WATER.shakePx); box(S, g, W / 2 - 220, H / 2 + 60, 440, 70); g.fillStyle = '#fff'; g.font = 'bold 22px ' + S.font; g.textAlign = 'center'; g.fillText(L(P_.type === 'drag' ? 'sj.shake.tap' : 'sj.shake'), W / 2, H / 2 + 90); g.fillStyle = '#333'; g.fillRect(W / 2 - 180, H / 2 + 104, 360, 10); g.fillStyle = COL.gold; g.fillRect(W / 2 - 180, H / 2 + 104, 360 * clamp01(q), 10); g.textAlign = 'left'; }
  notesDraw(S, g);
  if (S.phase === 'help') helpDraw(S, g);
}
function box(S, g, x, y, w, h) { g.fillStyle = 'rgba(30,18,8,0.88)'; g.fillRect(x, y, w, h); g.strokeStyle = COL.gold; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, w - 2, h - 2); }
function hud(S, g) {
  g.fillStyle = 'rgba(20,12,6,0.78)'; g.fillRect(0, 0, W, 40);
  g.font = 'bold 16px ' + S.font; g.textBaseline = 'middle';
  const live = [0, 1].map(s => S.groups[s].filter(u => u.alive && !u.routed).length), n = S.SZ.n;
  for (let s = 0; s < 2; s++) {
    const pl = S.padL || 0, x = s ? W - 16 : 16 + pl; g.textAlign = s ? 'right' : 'left'; g.fillStyle = COL.sideL[s];
    g.fillText(S.sideName[s] + '  ' + L('sj.hud.left', { a: live[s], b: n }), x, 20);
    if (S.SZ.morale) { const bx = s ? W - 16 - 300 - 130 : 16 + 300 + pl - 60; g.fillStyle = '#0008'; g.fillRect(bx, 13, 130, 14); g.fillStyle = COL.side[s]; g.fillRect(s ? bx + 130 * (1 - S.mor[s] / 100) : bx, 13, 130 * S.mor[s] / 100, 14); g.fillStyle = '#fff'; g.font = '12px ' + S.font; g.textAlign = 'center'; g.fillText(L('sj.hud.morale') + ' ' + Math.round(S.mor[s]), bx + 65, 20); g.font = 'bold 16px ' + S.font; }
  }
  const t = Math.max(0, Math.ceil(S.timer)); g.textAlign = 'center'; g.fillStyle = '#fff';
  g.fillText((S.ot ? L('sj.n.ot') + ' ' : '') + Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0') + '  ·  ' + L(S.ter === 'town' ? 'sj.ter.town' + S.Wd.variant : 'sj.ter.' + S.ter), W / 2, 20);
  const me = S.ctl;
  if (me && S.size < 50) {
    g.textAlign = 'center'; g.fillStyle = 'rgba(20,12,6,0.7)'; g.fillRect(W / 2 - 200, H - 40, 400, 32); g.fillStyle = '#fff'; g.font = 'bold 15px ' + S.font;   // 12/12b: 아래 가운데(왼쪽 = 명령 단추, 오른쪽 = 3버튼)
    const wl = S.size <= 5 ? S.SZ.wallPer - me.walls : S.SZ.wallTeam - S.wallsUsed[0], k = S.wp.kind;
    const ammo = k === 'gun' ? L('sk.hud.ammo', { n: me.stones }) + (me.reload ? '   ' + L('sk.hud.reload', { n: me.reload.step }) : '') : k === 'bow' ? L('sk.hud.arrows', { n: me.stones }) : L('sj.hud.stones', { n: me.stones }) + '   ' + L('sj.hud.wall', { n: Math.max(0, wl) });
    fitText(g, ammo + '   ' + (me.charge >= 0 ? L('sj.hud.power', { n: Math.round(powerOf(me) * 100) }) : ''), W / 2, H - 24, 390);
    // 장전 타이밍 막대(사람): 녹색 칸 55~85%
    if (me.reload && !S.auto) { const st = (S.wp.reloadT || 6) / 4, q = clamp01(me.reload.t / st), bx = W / 2 - 110, by = H - 70; g.fillStyle = '#0009'; g.fillRect(bx, by, 220, 20); g.fillStyle = '#3f8a3a'; g.fillRect(bx + 220 * 0.55, by, 220 * 0.3, 20); g.fillStyle = '#fff'; g.fillRect(bx + 220 * q - 2, by - 3, 4, 26); g.font = 'bold 14px ' + S.font; g.fillText(L(['mk.load.powder', 'mk.load.ball', 'mk.load.ram', 'mk.load.match'][Math.min(3, me.reload.step)]), W / 2, by - 12); }
  }
  g.textBaseline = 'alphabetic'; g.textAlign = 'left';
}
function minimap(S, g) {
  const Wd = S.Wd, mw = 220, mh = Math.round(220 * Wd.WH / Wd.WW), x0 = W - mw - 10, y0 = 48, k = mw / Wd.WW;   // 12/12b: 오른쪽 위 구석(오른쪽 아래는 3버튼 자리)
  S.mini = { x: x0, y: y0, w: mw, h: mh, k };
  g.fillStyle = 'rgba(20,12,6,0.75)'; g.fillRect(x0 - 2, y0 - 2, mw + 4, mh + 4); g.drawImage(S.bgCv, x0, y0, mw, mh);
  g.fillStyle = '#5a4a3a'; for (const c of Wd.covers) g.fillRect(x0 + c.x * k, y0 + c.y * k, Math.max(1, c.w * k), Math.max(1, c.h * k));
  for (const u of S.units) { if (!u.alive || (u.side === 1 && !u.seen)) continue; const hi = hiOf(S, u); g.fillStyle = hi === 0 ? COL.sashMe : u.side ? '#2a2622' : COL.side[0]; g.fillRect(x0 + u.x * k - 1.5, y0 + u.y * k - 1.5, 3, 3); }
  for (const u of S.units) if (u.captain && u.alive && (u.side === 0 || u.seen)) { g.fillStyle = u.side ? '#2a2622' : COL.sashMe; g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.arc(x0 + u.x * k, y0 + u.y * k, 4.5, 0, 2 * PI); g.fill(); g.stroke(); }
  const v = S.view; g.strokeStyle = '#fff'; g.lineWidth = 1; g.strokeRect(x0 + v.x * k, y0 + v.y * k, v.w * k, v.h * k);
}
function notesDraw(S, g) {
  if (!S.notes.length) return;
  g.font = 'bold 26px ' + S.font; g.textAlign = 'center';
  const n = S.notes.slice(-2);
  n.forEach((nt, i) => { const y = H / 2 - 20 + (i - (n.length - 1)) * 54, w = Math.min(W - 80, g.measureText(nt.text).width + 60); box(S, g, W / 2 - w / 2, y - 26, w, 46); g.fillStyle = '#fff'; g.fillText(nt.text, W / 2, y + 6); });
  g.textAlign = 'left';
}
function helpDraw(S, g) {
  g.fillStyle = 'rgba(0,0,0,0.72)'; g.fillRect(0, 0, W, H);
  const k = S.wp.kind, head = k === 'gun' ? [L('sk.help.gun1'), L('sk.help.gun2')] : k === 'bow' ? [L('sk.help.bow1'), L('sk.help.bow2')] : [1, 2, 3, 4, 5].map(i => L('sj.help.' + i));
  const lines = head.concat([L(S.size === 3 ? 'sk.help.three' : S.size === 50 ? 'sk.help.captain' : 'sj.help.' + (S.size <= 5 ? 6 : 7)), L('sk.help.mat')]).concat(S.ter === 'coast' ? [L('sj.help.9')] : []);
  box(S, g, 90, 60, W - 180, 110 + lines.length * 46);
  g.fillStyle = COL.gold; g.font = 'bold 28px ' + S.font; g.textAlign = 'center'; g.fillText(L(S.wp.title || 'sj.title') + ' · ' + sizeName(S.size), W / 2, 110);
  g.fillStyle = '#fff'; g.font = '20px ' + S.font; lines.forEach((t, i) => fitText(g, t, W / 2, 160 + i * 46, W - 220));
  g.fillStyle = COL.gold; g.font = 'bold 20px ' + S.font; g.fillText(L('sj.help.tap'), W / 2, 160 + lines.length * 46 + 24); g.textAlign = 'left';
}
function fitText(g, t, x, y, maxW) { const f = g.font; let w = g.measureText(t).width; if (w > maxW) { const m = f.match(/(\d+)px/); if (m) { g.font = f.replace(m[0], Math.max(12, Math.floor(+m[1] * maxW / w)) + 'px'); } } g.fillText(t, x, y); g.font = f; }
const sizeName = n => L(n === 3 ? 'sk.size.three' : n === 50 ? 'sk.size.captain' : 'sj.size.' + n);

/* ======================================================================
   경기 창: 화면·단추·입력·루프 — play(s, o) → 결과 | null(건너뛰기)
   ====================================================================== */
function el(tag, css, txt) { const e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; }
const HELP_KEY = sz => 'seokjeon1211_help_' + sz;
function play(s, o) {
  return new Promise(resolve => {
    const S = mkMatch(o); let done = false;
    S.font = FONT(); S.bgCv = makeBg(S); S.showAll = !!o.showAll;
    const SZ = S.SZ, Wd = S.Wd;
    const fit = Math.min(W / Wd.WW, (H - 40) / Wd.WH);
    S.cam = { x: 0, y: S.size <= 5 ? 0 : -40 / fit, z: S.size <= 5 ? 1 : S.size === 10 ? 0.85 : 0.9, follow: S.size >= 10 };   // 12/12b 대장전: 전체를 줄여 보지 않고 내 대장을 따라감(0.9배) + 오른쪽 위 작은 지도
    S.view = { x: 0, y: 0, w: W, h: H };
    s.clear();
    const lab = el('div', 'font-size:16px;font-weight:bold;margin:4px 0', o.label || (L(S.wp.title || 'sj.title') + ' · ' + sizeName(S.size))); s.body.appendChild(lab);
    /* 12/12b 전용 싸움 화면(master 반려 1): 마을 화면 위 작은 창이 아니라 화면 전체. 16:9 판을 가운데 가장 크게(1024×600 에서도 안 잘림),
       단추는 화면 가장자리 — 왼쪽 위 = 나가기, 왼쪽 아래 = 명령 묶음, 오른쪽 아래 = 무기 3버튼(엄지 자리, 크게), 오른쪽 위 = 작은 지도(대장전) */
    const scr = el('div', 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:9600;background:#120c08;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;font-family:inherit');
    scr.className = 'skirmish1212-screen'; scr.setAttribute('role', 'application');
    const wrap = el('div', `position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(100vw, calc(100vh * ${W} / ${H}));aspect-ratio:${W}/${H};background:#1b140c;overflow:hidden;touch-action:none;cursor:crosshair`);
    wrap.className = 'mg1208-stage seokjeon1211-stage';
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.style.cssText = 'width:100%;height:100%;display:block'; wrap.appendChild(cv); scr.appendChild(wrap);
    document.body.appendChild(scr); S.padL = 150; preload(S);
    const g = cv.getContext('2d');
    const BTN = 'min-height:44px;padding:6px 8px;font-size:14px;line-height:1.15;font-weight:bold;font-family:inherit;border-radius:10px;border:2px solid #f3d27a;background:rgba(40,22,10,.88);color:#ffe9b0;cursor:pointer;touch-action:manipulation;white-space:normal;word-break:keep-all;box-shadow:0 2px 6px rgba(0,0,0,.45)';
    const OFF = 'rgba(40,22,10,.88)', ON = 'rgba(122,82,20,.96)';
    // 왼쪽 아래 명령 묶음(2줄 격자) · 대장전은 위에 부대 1~5 한 줄
    const gl = el('div', 'position:absolute;left:10px;bottom:10px;display:grid;grid-template-columns:repeat(2,minmax(86px,118px));gap:6px;align-items:stretch'); gl.className = 'seokjeon1211-btns skirmish1212-cmds';
    const gm = el('div', 'grid-column:1/-1;display:flex;gap:4px'); 
    scr.appendChild(gl);
    const btns = {};
    const mk = (parent, id, key, fn, vars) => { const b = el('button', BTN, L(key, vars)); b.type = 'button'; b.dataset.act = id; b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (S.menu) return; if (S.phase === 'help') { endHelp(); return; } if (S.phase !== 'play' || S.paused) return; fn(); }); b.addEventListener('contextmenu', e => e.preventDefault()); parent.appendChild(b); btns[id] = b; return b; };
    const gr = gl;
    const teammates = () => S.groups[0].filter(u => u.alive && u !== S.ctl);
    const setCmd = (mode, extra) => { const cur = S.cmd5; if (cur === mode) { S.cmd5 = null; for (const u of teammates()) u.cmd = null; return; } S.cmd5 = mode; for (const u of teammates()) u.cmd = Object.assign({ mode }, extra || {}); };
    const selSquads = () => { const a = S.squads.filter(q => q.side === 0 && q.sel && !q.rout); return a.length ? a : S.squads.filter(q => q.side === 0 && !q.rout); };
    const sqCmd = (mode) => { for (const q of selSquads()) { if (S.size === 50) { q.order = { mode }; if (mode === 'retreat') squadMove(S, q, 120 * Wd.k, centroid(q.mem).y); if (mode === 'charge') { const en = nearestSquad(S, q); if (en) squadMove(S, q, en.x, en.y); } if (mode === 'hold') holdCover(S, q); if (mode === 'supply') for (const u of q.mem) if (u.alive) gather(S, u); } else for (const u of q.mem) if (u.alive && u !== S.ctl) { u.cmd = { mode }; if (mode === 'charge') { const c = centroid(S.groups[1]); setDest(S, u, c.x + rnd(-40, 40), c.y + rnd(-40, 40)); } if (mode === 'back') setDest(S, u, 90, u.y); if (mode === 'hold') { u.dest = null; u.think = 0; } } } };
    const crouchToggle = () => { const u = S.ctl; if (!u || !u.alive) return; if (u.crouch) { u.crouch = false; u.hide = false; u.standT = RULE.standUp; } else if (u.charge < 0) { u.crouch = true; u.hide = inWater(S, u); u.dest = null; u.path = null; } };
    const coverMe = () => { const u = S.ctl; if (!u) return; const c = centroid(S.groups[1]); const cp = nearestCover(S, u, u.target && u.target.alive ? u.target : c, 300); if (cp) setDest(S, u, cp.x, cp.y); };
    const wallMe = () => { const u = S.ctl; if (!u) return; const a = S.aimX != null ? Math.atan2(S.aimY - u.y, S.aimX - u.x) : u.face; startWall(S, u, a); };
    const focusCmd = () => { const t = S.ctl && S.ctl.target && S.ctl.target.alive ? S.ctl.target : (S.aimX != null ? nearestEnemyTo(S, S.aimX, S.aimY) : null); if (t) setCmd('focus', { focus: t }); };
    if (S.size <= 5) {
      mk(gl, 'crouch', 'sj.act.crouch', crouchToggle); mk(gl, 'cover', 'sj.cmd.cover', coverMe);
      mk(gr, 'follow', 'sj.cmd.follow', () => setCmd('follow')); mk(gr, 'hold', 'sj.cmd.hold', () => setCmd('cover')); mk(gr, 'focus', 'sj.cmd.focus', focusCmd); if (S.wp.wall) mk(gr, 'wall', 'sj.act.wall', wallMe);
      mk(gl, 'climb', 'sj.act.climb', () => { const u = S.ctl; climb(S, u, ladderNear(S, u, 60)); });
    } else if (S.size === 10) {
      gl.appendChild(gm); for (let k = 0; k < 3; k++) mk(gm, 'sq' + k, 'sj.sq', () => { S.squads[k].sel = !S.squads[k].sel; }, { n: k + 1 });
      mk(gl, 'back', 'sj.cmd.back', () => sqCmd('back')); mk(gl, 'hold', 'sj.cmd.hold', () => sqCmd('hold')); mk(gl, 'crouch', 'sj.act.crouch', crouchToggle);
      mk(gr, 'wall', 'sj.act.wall', wallMe); mk(gr, 'charge', 'sj.cmd.charge', () => sqCmd('charge'));
    } else {
      gl.appendChild(gm);
      for (let k = 0; k < 5; k++) { const b = mk(gm, 'un' + k, 'sj.unit', () => { const q = S.squads[k]; if (S.multi) q.sel = !q.sel; else S.squads.forEach(x => { if (x.side === 0) x.sel = x === q ? !q.sel || S.squads.filter(y => y.side === 0 && y.sel).length > 1 : false; }); }, { n: k + 1 }); b.style.cssText += ';flex:1;min-width:0;padding:4px 2px;font-size:13px;min-height:40px'; }
      mk(gl, 'charge', 'sj.cmd.charge', () => sqCmd('charge')); mk(gl, 'retreat', 'sj.cmd.retreat', () => sqCmd('retreat')); mk(gl, 'hold', 'sj.cmd.hold', () => sqCmd('hold')); mk(gl, 'supply', 'sj.cmd.supply', () => sqCmd('supply'));
      for (const f of ['line', 'column', 'loose']) mk(gl, 'f_' + f, 'sj.cmd.' + f, () => { for (const q of selSquads()) { q.form = f; if (q.dest) squadMove(S, q, q.dest.x, q.dest.y); else { const c = centroid(q.mem); squadMove(S, q, c.x, c.y); } } });
      mk(gl, 'camMe', 'sk.ui.camMe', () => { S.cam.follow = true; });
    }
    // 오른쪽 아래 무기 3버튼(12/12 E5, 무기마다 바뀜): 엄지 자리에 크게 — 첫 단추가 오른쪽 맨 아래. 대장전 = 내 소대, 3대3·5대5 = 나
    const row2 = el('div', 'position:absolute;right:10px;bottom:10px;width:204px;height:204px;pointer-events:none'); row2.className = 'skirmish1212-btn3'; scr.appendChild(row2);
    const BIG = 'position:absolute;width:96px;height:96px;border-radius:50%;font-size:15px;padding:6px;pointer-events:auto;display:flex;align-items:center;justify-content:center;text-align:center;';
    const SPOT = [[0, 0], [108, 0], [0, 108], [108, 108]];
    const wpBtn = { mat: ['sk.btn.mat', () => { const g0 = myGroup(S, 0); setMat(S, 0, !(g0.length && g0[0].mat)); }], shout: ['sk.btn.shout', () => doShout(S, 0)], gather: ['sk.btn.gather', () => doGather(S, 0)],
      prone: ['sk.btn.prone', crouchToggle], resupply: ['sk.btn.resupply', () => doGather(S, 0)], pick: ['sk.btn.pick', () => doGather(S, 0)] };
    const three = [];
    if (S.wp.kind === 'gun' && S.size <= 5) three.push(['load', 'sk.btn.load', () => loadTap(S, S.ctl)]);
    for (const id of S.wp.buttons || []) if (wpBtn[id]) three.push(['w_' + id, wpBtn[id][0], wpBtn[id][1]]);
    three.forEach((d, i) => { const b = mk(row2, d[0], d[1], d[2]); const sp = SPOT[i] || SPOT[3]; b.style.cssText += ';' + BIG + 'right:' + sp[0] + 'px;bottom:' + sp[1] + 'px'; });
    // 왼쪽 위 나가기 → 정중앙 묻기(왼쪽 = 계속 싸우기, 오른쪽 = 나가기 확정)
    const quitB = el('button', BTN + ';position:absolute;left:10px;top:6px;min-height:34px;padding:4px 14px', L('sk.ui.quit')); quitB.type = 'button'; quitB.dataset.act = 'quit'; scr.appendChild(quitB);
    let ask = null;
    const closeAsk = () => { if (ask) { ask.remove(); ask = null; } S.menu = false; };
    quitB.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (ask) return; S.menu = true;
      ask = el('div', 'position:absolute;inset:0;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;z-index:2'); ask.className = 'skirmish1212-ask';
      const box = el('div', 'background:rgba(30,18,8,.96);border:2px solid #f3d27a;border-radius:12px;padding:18px 22px;max-width:min(520px,86vw);text-align:center;color:#ffe9b0');
      box.appendChild(el('div', 'font-size:20px;font-weight:bold;margin-bottom:6px', L('sk.ui.quitQ'))); box.appendChild(el('div', 'font-size:15px;opacity:.9;margin-bottom:14px', L('sk.ui.quitD')));
      const rw = el('div', 'display:flex;gap:14px;justify-content:center'); const no = el('button', BTN + ';min-width:120px', L('sk.ui.stay')), yes = el('button', BTN + ';min-width:120px;background:#7a2a1a', L('sk.ui.quitOk'));
      no.type = yes.type = 'button'; no.dataset.act = 'stay'; yes.dataset.act = 'quitOk'; rw.appendChild(no); rw.appendChild(yes); box.appendChild(rw); ask.appendChild(box); scr.appendChild(ask);
      no.addEventListener('click', closeAsk); yes.addEventListener('click', () => { closeAsk(); finish(null); }); });
    function refreshBtns() {
      const u = S.ctl;
      if (btns.w_mat) { const g0 = myGroup(S, 0), on = !!(g0.length && g0[0].mat); btns.w_mat.textContent = L(on ? 'sk.btn.matDown' : 'sk.btn.mat'); btns.w_mat.style.background = on ? 'rgba(122,82,20,.95)' : 'rgba(40,22,10,.9)'; }
      if (btns.w_shout) { const cd = Math.ceil(S.shoutCd[0]); btns.w_shout.textContent = L('sk.btn.shout') + (cd > 0 ? ' ' + cd : ''); btns.w_shout.disabled = cd > 0; btns.w_shout.style.opacity = cd > 0 ? '.55' : '1'; }
      if (btns.load) { btns.load.disabled = !(u && u.reload); btns.load.style.opacity = u && u.reload ? '1' : '.45'; }
      if (btns.crouch && u) { btns.crouch.textContent = L(u.crouch ? 'sj.act.stand' : inWater(S, u) ? 'sj.act.hide' : 'sj.act.crouch'); }
      if (btns.climb && u) btns.climb.style.display = ladderNear(S, u, 60) && !u.roof && u.kit.shield !== 'wood' ? '' : 'none';
      if (btns.camMe) btns.camMe.style.background = S.cam.follow ? ON : OFF;
      if (btns.wall && u) btns.wall.disabled = !canWall(S, u);
      for (const id of ['follow', 'hold', 'focus']) if (btns[id] && S.size <= 5) btns[id].style.background = S.cmd5 === ({ follow: 'follow', hold: 'cover', focus: 'focus' })[id] ? 'rgba(122,82,20,.95)' : 'rgba(40,22,10,.9)';
      S.squads.forEach((q, i) => { const b = btns[(S.size === 50 ? 'un' : 'sq') + q.k]; if (b && q.side === 0) { b.style.background = q.sel ? 'rgba(122,82,20,.95)' : 'rgba(40,22,10,.9)'; b.disabled = q.rout || !q.mem.some(x => x.alive); } });
    }
    // ---- 입력 ----
    const toCanvas = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height, inside: e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom }; };
    const toWorld = p => ({ x: S.cam.x + p.x / S.cam.z, y: S.cam.y + p.y / S.cam.z });
    const ptrs = new Map(); let press = null, pan = null, pinch = null, lastTap = { t: 0, id: -1 };
    function onDown(e) {
      e.preventDefault(); try { wrap.setPointerCapture(e.pointerId); } catch (er) {}
      const p = toCanvas(e); ptrs.set(e.pointerId, p); S.ptr = p;
      if (S.menu) return;
      if (S.phase === 'help') { endHelp(); return; }
      if (S.phase !== 'play' || S.paused) return;
      if (S.mini && S.size >= 10 && p.x >= S.mini.x && p.y >= S.mini.y && p.x <= S.mini.x + S.mini.w && p.y <= S.mini.y + S.mini.h) { const k = S.mini.k; centerOn((p.x - S.mini.x) / k, (p.y - S.mini.y) / k); S.cam.follow = false; return; }
      if (ptrs.size === 2 && S.size >= 10) { const a = [...ptrs.values()]; pinch = { d: hyp(a[0].x - a[1].x, a[0].y - a[1].y), z: S.cam.z, cx: (a[0].x + a[1].x) / 2, cy: (a[0].y + a[1].y) / 2, camx: S.cam.x, camy: S.cam.y }; if (press && S.ctl) { S.ctl.charge = -1; } press = null; S.volleyHold = 0; return; }
      const u = S.ctl;
      if (u && u.pull && !S.auto) { u.pull.taps++; return; }
      if (e.button === 2) {
        if (u && u.charge >= 0) { u.charge = -1; u.standT = 0; press = null; return; }
        if (S.size >= 10) { pan = { x: p.x, y: p.y, cx: S.cam.x, cy: S.cam.y }; S.cam.follow = false; return; }
        crouchToggle(); return;
      }
      const w = toWorld(p); S.aimX = w.x; S.aimY = w.y;
      press = { x: p.x, y: p.y, t: performance.now(), wx: w.x, wy: w.y, moved: 0, charging: false };
      if (S.size === 50) { if (S.squads.some(q => q.side === 0 && q.sel)) S.volleyHold = performance.now(); return; }
      const sqSel = S.size === 10 && S.squads.some(q => q.sel);
      if (!sqSel && u && u.alive) press.charging = beginCharge(S, u);
    }
    function onMove(e) {
      const p = toCanvas(e); const prev = ptrs.get(e.pointerId); if (prev) ptrs.set(e.pointerId, p); S.ptr = p;
      const u = S.ctl;
      if (u && u.pull && prev && !S.auto) u.pull.path += hyp(p.x - prev.x, p.y - prev.y) * 1280 / W;
      if (pinch && ptrs.size === 2) { const a = [...ptrs.values()], d = hyp(a[0].x - a[1].x, a[0].y - a[1].y), cx = (a[0].x + a[1].x) / 2, cy = (a[0].y + a[1].y) / 2; setZoom(pinch.z * d / Math.max(20, pinch.d), pinch.cx, pinch.cy); S.cam.x -= (cx - pinch.cx) / S.cam.z * 0.5; S.cam.y -= (cy - pinch.cy) / S.cam.z * 0.5; pinch.cx = cx; pinch.cy = cy; S.cam.follow = false; return; }
      if (pan) { S.cam.x = pan.cx - (p.x - pan.x) / S.cam.z; S.cam.y = pan.cy - (p.y - pan.y) / S.cam.z; return; }
      const w = toWorld(p); S.aimX = w.x; S.aimY = w.y;
      if (press) press.moved = Math.max(press.moved, hyp(p.x - press.x, p.y - press.y));
    }
    function onUp(e) {
      const p = toCanvas(e); ptrs.delete(e.pointerId);
      if (pinch) { if (ptrs.size < 2) pinch = null; return; }
      if (pan) { pan = null; return; }
      const pr = press; press = null; if (!pr || S.phase !== 'play') { S.volleyHold = 0; return; }
      const u = S.ctl, held = (performance.now() - pr.t) / 1000, w = toWorld(p), click = held < 0.18 && pr.moved < 14;
      if (!p.inside) { if (u) { u.charge = -1; u.standT = 0; } S.volleyHold = 0; return; }   // 밖으로 끌어 떼면 취소
      if (S.size === 50) {
        const hold = S.volleyHold; S.volleyHold = 0;
        // 깃발 누름 = 부대 고르기
        for (const q of S.squads) { if (q.side !== 0 || q.rout) continue; const c = centroid(q.mem); if (c.n && hyp(w.x - (c.x + 16), w.y - (c.y - (q.k === 0 ? 53 : 38))) < 34 / Math.min(1, S.cam.z) && click) { if (e.shiftKey || held > 0.12) q.sel = !q.sel; else S.squads.forEach(x => { if (x.side === 0) x.sel = x === q; }); return; } }
        if (hold && !click && pr.moved < 40) { volley(S, 0, w.x, w.y, calc.power(held, 1)); return; }
        for (const q of S.squads) if (q.side === 0 && q.sel && !q.rout) { q.order = { mode: 'move' }; squadMove(S, q, w.x, w.y); }
        return;
      }
      if (S.size === 10 && S.squads.some(q => q.sel)) {
        const en = nearestEnemyTo(S, w.x, w.y, 40);
        for (const q of S.squads) if (q.sel) for (const m of q.mem) if (m.alive && m !== u) { if (en && en.seen) m.cmd = { mode: 'focus', focus: en }; else { m.cmd = { mode: 'move', x: w.x, y: w.y }; setDest(S, m, w.x + rnd(-30, 30), w.y + rnd(-30, 30)); } }
        return;
      }
      if (!u || !u.alive) return;
      if (click) {
        if (u.charge >= 0) { u.charge = -1; u.standT = 0; }
        // 동료 두 번 누름 = 맡기
        const mate = S.groups[0].find(m => m.alive && m !== u && hyp(m.x - w.x, m.y - w.y) < m.r + 8);
        if (mate) { const now = performance.now(); if (lastTap.id === mate.id && now - lastTap.t < 400) { switchTo(mate); lastTap = { t: 0, id: -1 }; } else lastTap = { t: now, id: mate.id }; return; }
        const lad = S.Wd.covers.find(c => c.ladder && hyp(w.x - (c.x + c.w / 2), w.y - (c.y + c.h)) < 24);
        if (lad) { if (hyp(u.x - (lad.x + lad.w / 2), u.y - (lad.y + lad.h)) < 60) climb(S, u, lad); else setDest(S, u, lad.x + lad.w / 2, lad.y + lad.h + u.r + 6); return; }
        const pile = S.Wd.piles.find(q => hyp(q.x - w.x, q.y - w.y) < 30); if (pile) { u.armful = true; setDest(S, u, pile.x, pile.y + 10); return; }
        if (u.crouch) { u.crouch = false; u.hide = false; }
        setDest(S, u, w.x, w.y); return;
      }
      if (u.charge >= 0) release(S, u, w.x, w.y);
    }
    function switchTo(m) { const old = S.ctl; if (!m || !m.alive || m === old) return; S.ctl = m; m.cmd = null; m.dest = null; m.path = null; m.charge = -1; if (old && old.alive) { old.cmd = S.cmd5 ? { mode: S.cmd5 } : null; old.think = 0; old.mat = false; } }
    function setZoom(z, px, py) { const lo = Math.min(W / Wd.WW, H / Wd.WH), hi = 1.25, nz = clamp(z, lo, hi), wx = S.cam.x + px / S.cam.z, wy = S.cam.y + py / S.cam.z; S.cam.z = nz; S.cam.x = wx - px / nz; S.cam.y = wy - py / nz; }
    function centerOn(x, y) { S.cam.x = x - W / 2 / S.cam.z; S.cam.y = y - H / 2 / S.cam.z; }
    const onWheel = e => { e.preventDefault(); if (S.size < 10) return; const p = toCanvas(e); setZoom(S.cam.z * (e.deltaY < 0 ? 1.12 : 1 / 1.12), p.x, p.y); S.cam.follow = false; };
    const cm = e => e.preventDefault();
    const KEYS = { w: 'w', a: 'a', s: 's', d: 'd', arrowup: 'w', arrowleft: 'a', arrowdown: 's', arrowright: 'd' };
    S.keys = {};
    const kd = e => {
      const k = (e.key || '').toLowerCase();
      if (S.menu) { if (k === 'escape') closeAsk(); e.preventDefault(); e.stopPropagation(); return; }
      if (S.phase === 'help' && (k === ' ' || k === 'enter')) { endHelp(); e.preventDefault(); e.stopPropagation(); return; }
      if (S.phase !== 'play') return;
      const u = S.ctl;
      if (u && u.pull && !S.auto && !e.repeat) { u.pull.taps++; e.preventDefault(); e.stopPropagation(); return; }
      if (KEYS[k]) { S.keys[KEYS[k]] = true; e.preventDefault(); e.stopPropagation(); return; }
      if (e.repeat) return;
      let used = true;
      if (k === ' ') { if (u && u.charge < 0) beginCharge(S, u); }
      else if (k === 'escape') { if (u) { u.charge = -1; u.standT = 0; } }
      else if (k === 'e') coverMe(); else if (k === 'c') crouchToggle(); else if (k === 'q' && (S.wp.buttons || []).indexOf('mat') >= 0) { const g0 = myGroup(S, 0); setMat(S, 0, !(g0.length && g0[0].mat)); } else if (k === 'v') doShout(S, 0); else if (k === 'g') doGather(S, 0); else if (k === 'r' && S.wp.kind === 'gun') loadTap(S, S.ctl); else if (k === 'b') wallMe();
      else if (k === 'f') { if (u) { let best = null, bd = 1e9; for (const q of S.Wd.piles) { const d = hyp(q.x - u.x, q.y - u.y); if (d < bd) { bd = d; best = q; } } if (best) { u.armful = true; setDest(S, u, best.x, best.y + 10); } } }
      else if (k === 'tab') { const m = S.groups[0].filter(x => x.alive); if (m.length > 1) switchTo(m[(m.indexOf(S.ctl) + 1) % m.length]); }
      else if (/^[1-5]$/.test(k)) { const n = +k - 1; if (S.size <= 5) { if (n === 0) setCmd('follow'); else if (n === 1) setCmd('cover'); else if (n === 2) focusCmd(); } else if (S.size === 10 && n < 3) S.squads[n].sel = !S.squads[n].sel; else if (S.size === 50) { const q = S.squads[n]; if (e.shiftKey) q.sel = !q.sel; else S.squads.forEach(x => { if (x.side === 0) x.sel = x === q; }); } }
      else used = false;
      if (used) { e.preventDefault(); e.stopPropagation(); }
    };
    const ku = e => { const k = (e.key || '').toLowerCase(); if (KEYS[k]) S.keys[KEYS[k]] = false; if (k === ' ' && S.ctl && S.ctl.charge >= 0 && S.phase === 'play' && S.aimX != null) release(S, S.ctl, S.aimX, S.aimY); };
    wrap.addEventListener('pointerdown', onDown); wrap.addEventListener('pointermove', onMove); wrap.addEventListener('pointerup', onUp); wrap.addEventListener('pointercancel', onUp);
    wrap.addEventListener('wheel', onWheel, { passive: false }); wrap.addEventListener('contextmenu', cm);
    document.addEventListener('keydown', kd, true); document.addEventListener('keyup', ku, true);
    const offAbort = s.onAbort(() => finish(null));
    let raf = 0, lastT = performance.now(), acc = 0, btnT = 0;
    function cleanup() { cancelAnimationFrame(raf); try { scr.remove(); } catch (e) {} document.removeEventListener('keydown', kd, true); document.removeEventListener('keyup', ku, true); try { offAbort(); } catch (e) {} if (window.__seok1211 && window.__seok1211.S === S) window.__seok1211.live = false; }
    function finish(v) { if (done) return; done = true; cleanup(); resolve(v); }
    let helpOn = false; try { helpOn = localStorage.getItem(HELP_KEY(S.size)) !== '1'; } catch (e) { helpOn = true; }
    if (o.help === false) helpOn = false;
    function endHelp() { if (S.phase !== 'help') return; try { localStorage.setItem(HELP_KEY(S.size), '1'); } catch (e) {} S.phase = 'ready'; S.phT = 0; note(S, 'sj.n.ready', 1.2); }
    if (helpOn) S.phase = 'help'; else { S.phase = 'ready'; note(S, 'sj.n.ready', 1.2); }
    if (S.size === 10) centerOn(S.me.x + 300, S.me.y);
    if (S.size === 50) { const f = camTarget(); centerOn(f.x + 200, f.y); }
    function camTarget() { const c = S.groups[0].find(u => u.captain); if (c && c.alive) return c; if (S.ctl && S.ctl.alive) return S.ctl; const q = S.squads[0], m = q ? centroid(q.mem) : null; return m && m.n ? m : centroid(S.groups[0]); }
    function camera() {
      if (S.size <= 5) { const z = (H - 40) / Wd.WH; S.cam.z = z; S.cam.x = (Wd.WW - W / z) / 2; S.cam.y = -40 / z; }   // 12/12b: 지도 전체가 위 글줄(40) 아래에 들어오게 — 맨 윗길 사람이 글줄에 가리지 않음
      else {
        if (S.cam.follow) { const f = S.size === 50 ? camTarget() : S.ctl; if (f && (f.alive || f.n)) { const tx = f.x - W / 2 / S.cam.z, ty = f.y - H / 2 / S.cam.z; S.cam.x += (tx - S.cam.x) * 0.08; S.cam.y += (ty - S.cam.y) * 0.08; } }
        const vw = W / S.cam.z, vh = H / S.cam.z;
        S.cam.x = vw >= Wd.WW ? (Wd.WW - vw) / 2 : clamp(S.cam.x, 0, Wd.WW - vw); S.cam.y = vh >= Wd.WH ? (Wd.WH - vh) / 2 - 20 / S.cam.z : clamp(S.cam.y, -40 / S.cam.z, Wd.WH - vh + 50 / S.cam.z);
      }
      S.view = { x: S.cam.x, y: S.cam.y, w: W / S.cam.z, h: H / S.cam.z };
    }
    function loop(now) {
      const dtR = Math.min(0.25, (now - lastT) / 1000); lastT = now;
      const ft = S.perf.ft; ft.push(dtR * 1000); if (ft.length > 900) ft.shift();
      const step = 1 / SZ.hz; const ts = performance.now();
      S.framed = true; S.astarLeft = ASTAR_PER_FRAME;   // 12/12 길찾기 상한: 이 프레임 6번
      if (S.menu) { /* 나가기 묻는 동안 멈춤 */ }
      else if (!S.paused) { acc += dtR * S.speed; let n = 0; const cap = S.speed > 1 ? 400 : 6; while (acc >= step && n < cap) { tick(S, step); acc -= step; n++; if (S.done) break; } if (n >= cap) acc = 0; }
      else tick(S, 0);
      camera();
      const t0 = performance.now(); render(S, g); const t1 = performance.now(); S.perf.renderMs = t1 - t0;
      const wk = S.perf.wk || (S.perf.wk = []); wk.push(t1 - ts); if (wk.length > 900) wk.shift();   // 12/12: 한 프레임 석전 몫(계산+그리기) — 최악 5% 재기
      const P = S.perf; P.simSum = (P.simSum || 0) + (t0 - ts); P.renSum = (P.renSum || 0) + (t1 - t0); P.nF = (P.nF || 0) + 1;   // 한 프레임에 석전이 쓰는 시간(평균) — 나머지는 브라우저·게임 바탕 몫
      if ((btnT += dtR) > 0.2) { btnT = 0; refreshBtns(); }
      if (S.done) { finish(S.result); return; }
      raf = requestAnimationFrame(loop);
    }
    window.__seok1211 = { S, live: true, dbg: {
      perf() { const a = S.perf.ft.slice(60).sort((x, y) => x - y); if (!a.length) return null; const avg = a.reduce((x, y) => x + y, 0) / a.length, q = f => a[Math.min(a.length - 1, Math.floor(a.length * f))];
        return { frames: a.length, fps: +(1000 / avg).toFixed(1), p50: +q(0.5).toFixed(1), p95: +q(0.95).toFixed(1), max: +a[a.length - 1].toFixed(1), stones: S.stones.length, maxStones: S.SZ.proj, units: S.units.filter(u => u.alive).length, vis: S.perf.vis, merged: S.perf.merged || 0, astar: S.perf.astar || 0, renderMs: +(S.perf.renderMs || 0).toFixed(2), simAvg: +((S.perf.simSum || 0) / (S.perf.nF || 1)).toFixed(2), renAvg: +((S.perf.renSum || 0) / (S.perf.nF || 1)).toFixed(2),
          wk95: (() => { const w = (S.perf.wk || []).slice(30).sort((x, y) => x - y); return w.length ? +w[Math.min(w.length - 1, Math.floor(w.length * 0.95))].toFixed(1) : null; })(), wkMax: (S.perf.wk || []).length ? +Math.max(...S.perf.wk.slice(30)).toFixed(1) : null, astarWait: S.perf.astarWait || 0, shared: S.perf.shared || 0, audio: audioStats(S) }; },
      resetPerf() { S.perf.ft.length = 0; S.perf.vis = 0; S.perf.simSum = S.perf.renSum = S.perf.nF = 0; S.perf.wk = []; S.perf.astar = 0; S.perf.astarWait = 0; S.perf.shared = 0; },
      mat(on) { return setMat(S, 0, on !== false); }, shout(side) { return doShout(S, side || 0); }, gather() { return doGather(S, 0); }, audio() { return audioStats(S); }, record() { return S.record || null; }, load() { return loadTap(S, S.ctl); },
      units() { return S.units.map(u => ({ id: u.id, side: u.side, x: Math.round(u.x), y: Math.round(u.y), alive: u.alive, mat: u.mat, captain: u.captain, revived: u.revived, stones: u.stones, unit: u.unit, hp: Math.round(u.hp) })); },
      kill(id) { const u = S.units.find(x => x.id === id); if (u && u.alive) down(S, u, null); return !!u; }, captain(side) { const u = S.units.find(x => x.captain && x.side === (side || 0)); return u ? { id: u.id, alive: u.alive, revived: u.revived, reviveAt: u.reviveAt, hp: Math.round(u.hp), x: Math.round(u.x), y: Math.round(u.y) } : null; },
      setHp(side, hp) { for (const u of S.groups[side]) if (u.alive) u.hp = hp; },
      speed(k) { S.speed = k; }, auto(v) { S.auto = v !== false; }, showAll(v) { S.showAll = v !== false; },
      skipHelp() { endHelp(); }, pauseOn(keys) { S.pauseOn = keys; }, resume() { S.paused = null; S.notes.length = 0; },
      win(side) { for (const u of S.groups[1 - (side || 0)]) if (u.alive) down(S, u, null); },
      pull(type) { const u = S.ctl; if (u) { u.wT = Math.max(u.wT, 13); startPull(S, u, type || 'ankle'); } },
      center(x, y, z) { if (z) S.cam.z = z; centerOn(x, y); S.cam.follow = false; },
      state() { return { phase: S.phase, time: +S.time.toFixed(1), timer: +S.timer.toFixed(1), size: S.size, ter: S.ter, alive: [0, 1].map(s => S.groups[s].filter(u => u.alive).length), mor: S.mor.slice(), stones: S.stones.length, notes: S.notes.map(n => n.text), log: S.log.slice(-20), rating: S.rating, ctl: S.ctl && { x: Math.round(S.ctl.x), y: Math.round(S.ctl.y), hp: Math.round(S.ctl.hp), stones: S.ctl.stones, wounds: S.ctl.wounds.length, wT: +S.ctl.wT.toFixed(1), stiff: S.ctl.stiff, pull: S.ctl.pull && S.ctl.pull.type } }; },
      shot(w, q) { const c2 = document.createElement('canvas'); c2.width = w || W; c2.height = Math.round((w || W) * H / W); c2.getContext('2d').drawImage(cv, 0, 0, c2.width, c2.height); return c2.toDataURL('image/jpeg', q || 0.85); }
    }, press: (k) => kd({ key: k, preventDefault() {}, stopPropagation() {} }) };
    raf = requestAnimationFrame(loop);
  });
}
function nearestEnemyTo(S, x, y, maxD) { let best = null, bd = maxD || 1e9; for (const e of S.groups[1]) if (e.alive && e.seen) { const d = hyp(e.x - x, e.y - y); if (d < bd) { bd = d; best = e; } } return best; }
/* ---------- 시험 고리 ---------- */
function blockRate(shield, charging, n, lob) {
  const S = mkMatch({ size: 5, ter: 'field', teamA: [{ name: 'a' }], teamB: [{ name: 'b' }], kitA: { shield } });
  buildHash(S); const u = S.groups[0][0]; u.face = 0; let blocked = 0;
  for (let i = 0; i < (n || 1000); i++) { u.hp = 1e9; u.alive = true; u.downT = 0; u.shDur = 1e9; u.kit.shield = shield; u.charge = charging ? 0.5 : -1;
    const r = applyHit(S, u, { x0: u.x + 300, y0: u.y, p: 0.5, lob: !!lob, owner: null }); if (r === 'blocked') blocked++; }
  return blocked / (n || 1000);
}

const API = window.Skirmish1212 = { version: VER, useExt(x) { EXT = x || null; }, get RATING() { return RATING(); }, play, simulate, blockRate, L, addText, calc,
  register, WEAPONS, sizeName, lastRecord: null, setWeek(w) { Object.assign(WEEK, w || {}); return Object.assign({}, WEEK); },
  consts: { RULE, SIZE, KIT, TUNE, AI, WATER, TT, CV, MAPS, TERRAINS, CAPTAIN, MAT, SHOUT, ASTAR_PER_FRAME },
  _int: { mkMatch, tick, buildWorld, buildHash, astar, applyHit, startPull, endPull, release, spawnStone, setMat, doShout, doGather, loadTap, audioStats, matchRecord, resolveSquadPaths, aiButtons, reviveCaptain, myGroup },
  _lib: { L, calc, play, simulate, el, R01, rnd, pick, clamp, clamp01, hyp, MG, hasG, TERRAINS, sizeName, register, WEAPONS, snd, sndPlay, audioStats, FONT } };
})();
