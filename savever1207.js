/* ==== savever1207.js (12/07 설계4 · 시스템 10): 저장 구조 버전(schemaVersion) + migrateSave 체인 — 웹·체험판 공통
   문제: 오늘 여러 모듈이 저장에 새 키를 넣었다(G.governors·supply·dynasty·diplomacy·butterfly·chronicle·onboarding(guide1207 가 v===1 표지로 스스로 만들므로 이 표엔 안 넣음 — 안 그러면 옛 저장이 이미 길잡이를 본 것으로 처리됨)·synergy·mapHistory·battlePresets·named1207, G.p.kpop1207·hallyu1207·hg1207·build3d1207·pets1126…).
        옛 저장엔 그 키가 없고, 앞으로 구조가 또 바뀐다.
   규칙: ① 저장에 schemaVersion(숫자, 없으면 0) ② 불러오면 현재 버전까지 MIGRATIONS[n] 을 차례로 돌려 기본값을 채우고 옮길 키를 옮긴다 ③ 바꾸기 전 원본을 백업 칸(`<칸>_bak`)에 보존
        ④ 없는 키는 안전하게 만들되 있는 값은 건드리지 않는다(타입이 다를 때만 기본값으로 교체) ⑤ 더 새 버전 저장은 건드리지 않는다(내리기 없음).
   구조를 또 바꾸는 사람: SCHEMA 를 1 올리고 MIGRATIONS[그 번호] 함수와 DEFAULTS 표 줄을 더한다. 키 표는 README(감시_인계\세이브버전_README_1207.md).
   game.js 는 loadSlot 의 JSON.parse 뒤 한 줄만(SaveVer1207.beforeLoad). 그 줄이 없는 번들·체험판은 첫 refresh 에서 같은 이주를 돈다(백업은 없음). */
(function () {
  'use strict';
  if (window.__SAVEVER1207) return; window.__SAVEVER1207 = true;

  /* ---- 상수 ---- */
  const SCHEMA = 8;                 // 지금 저장 구조 버전 (1 = 12/07 정리 시점, 2 = 12/11 생고무·바퀴 피로 p.rub1210·p.wheel1210, 3 = 12/11 테크 연구비 G.tc1211, 4 = 12/11 공학자 건축물 p.eng_bld1211, 5 = 12/11 석전 p.seokjeon1211, 6 = 12/11 지형 변화 공사 p.terra1211, 7 = 12/11 작품 나누기 받은 도설 p.share1211, 8 = 12/11 공학자 도설 p.bp1211)
  const BAK_SUFFIX = '_bak';        // 백업 칸 = 저장 칸 키 + _bak (SKEY 로 시작해 「초기화」 때 함께 지워짐)
  const LOG_MAX = 20;               // 이주 기록 보관 수

  /* ---- 기본값 표: [루트 'G'|'p', 키, 만드는 함수]. 모듈의 ensure() 와 같은 모양 ---- */
  const DEFAULTS = [
    ['G', 'governors', () => ({ reserve: 5000, cities: {}, report: '' })],
    ['G', 'supply', () => ({ done: {}, lost: 0, cutAcc: 0, cut: false, hops: 0 })],
    ['G', 'dynasty', () => ({ spouses: [], children: [], phil: false, gen: 1, cand: { key: '', list: [] }, seq: 0 })],
    ['G', 'diplomacy', () => ({ n: {} })],
    ['G', 'butterfly', () => ({ fall: {}, politics: {}, yuhak: {}, contest: {}, bio: {}, mountain: {}, wonders: {} })],   // 12/08 제미나이 검토 2-5: 하위 서브트리도 빈 칸으로(각 모듈이 쓸 때 ensure 와 같은 모양)
    ['G', 'chronicle', () => ({ v: 1, list: [] })],
    ['G', 'synergy', () => ({ active: [] })],
    ['G', 'mapHistory', () => ({ v: 1, base: null, diff: {}, last: null, lastY: 0 })],
    ['G', 'battlePresets', () => []],
    ['G', 'named1207', () => ({ v: 1, list: [] })],
    ['G', 'predLog', () => []],                       // 자동전투 예측 기록(autopredict1207, 최대 50판 {p,win,auto,y,m})
    ['p', 'pets1126', () => []],
    ['p', 'kpop1207', () => ({ key: '', towns: {} })],
    ['p', 'hallyu1207', () => 0],
    ['p', 'hg1207', () => ({ key: '', m: {} })],
    ['p', 'build3d1207', () => ({ jobs: [], seen: {} })],
    ['p', 'rub1210', () => ({ v: 1, deals: {}, seed: null, farms: [], inflow3: [0, 0, 0], cur: 0 })],   // 12/11 설계4 생고무(rubber1210.js)
    ['p', 'wheel1210', () => ({ v: 1, worn: {}, wear: {} })],
    ['p', 'eng_bld1211', () => ({ v: 1, built: {}, warned: {} })],   // 12/11 설계4 공학자 건축물 41종(eng_bld1211.js) — 건물 자체는 c.bld, 여기엔 부가 상태만. 의뢰는 p.bp1211.jobs(모듈이 만듦)
    ['p', 'seokjeon1211', () => ({ v: 1, opt: { size: 5, terrain: 'auto', map: 'A', autoShake: false }, kit: { shield: 'none', head: 'none', body: 'none' }, village: {}, cup: null, loss: { year: 0, mind: 0 }, scouts: [], rec: { played: 0, won: 0, downs: 0, hits: 0, cupWins: 0 } })],   // 12/11 설계4 석전(seokjeon1211.js) — 석전 전용 채비·마을 석전 달·대항전·등용 후보(3개월)
    ['p', 'terra1211', () => ({ v: 1, cells: {}, rv: {}, canal: {}, jobs: [], ev: { claim: {}, nature: {}, fengshui: {} }, items: { have: {}, used: {} }, permits: {}, cap: {}, rel: {}, seq: 0 })],   // 12/11 설계4 지형 변화 공사(terra1211.js) — 칸 지형 원본은 G.terMod 그대로, 여기엔 원래 값·공사 줄·장비·사건
    ['p', 'share1211', () => ({ v: 1, recv: [], made: 0 })],   // 12/11 설계4 작품 나누기 0단계(share1211.js) — 받은 도설(팔기 없음)
    ['p', 'bp1211', () => (typeof window !== 'undefined' && typeof window.BP1211_DEFAULT === 'function' ? window.BP1211_DEFAULT() : { v: 1, book: [], lic: {}, matLv: {}, npc: {}, ct: [], acc: {}, led: [], sum: {}, lastSet: 0, frac: 0, seq: 0, entry: {}, rs: { cur: null, proc: {}, tries: {}, after: {}, log: [], spent: {} }, grad: { draw: [], rs: [] }, rev: {}, jobx: {} })],   // 12/11 설계4 공학자 도설(blueprint1211.js) — 도설첩·받은 도설·약정·장부·연구. 건축 의뢰 jobs·led 는 eng_bld1211 이 같은 칸에 씀(채우기는 없는 키만)
    ['G', 'tc1211', () => ({ v: 1, on: true, cap: 2, inc: null, lastInc: 0, spent: 0, mSpent: 0, last: null, short: 0 })]   // 12/11 설계4 테크 연구비(techcost1211.js). inc:null = 처음 쓸 때 영지 세수로 어림(비용 0 아님)                                            // 12/11 설계4 바퀴 피로(wheelsta1210.js)
  ];
  /* 이름이 바뀐 키 옮기기: [루트, 옛 키, 새 키] — 새 키가 비어 있을 때만 옮김. 지금은 없음(앞으로 줄을 더함) */
  const RENAMES = [];

  const kind = v => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v);
  /* 깊은 채우기: def 에 있는 키가 obj 에 없으면 채우고, 종류가 다르면 def 로 바꾼다. obj 에만 있는 키는 그대로 둔다. 새 값을 돌려줌 */
  function fill(obj, def) {
    if (kind(def) === 'object') {
      if (kind(obj) !== 'object') return def;
      for (const k of Object.keys(def)) { if (!(k in obj) || obj[k] === undefined) obj[k] = def[k]; else if (kind(def[k]) === 'object' && kind(obj[k]) === 'object') fill(obj[k], def[k]); else if (kind(def[k]) !== kind(obj[k]) && kind(def[k]) !== 'null' && kind(obj[k]) !== 'null') obj[k] = def[k]; }
      return obj;
    }
    if (kind(def) === 'null') return obj === undefined ? def : obj;
    return kind(obj) === kind(def) ? obj : def;   // 배열·숫자·문자열·불리언: 종류가 맞으면 그대로
  }

  /* ---- 버전별 이주 ---- */
  const MIGRATIONS = {
    1(g, log) {   // 0 → 1: 12/07 정리. 새 키 기본값 채우기 + 이름 바뀐 키 옮기기
      for (const [root, key, mk] of DEFAULTS) {
        const box = root === 'p' ? g.p : g; if (!box || typeof box !== 'object') continue;
        const before = box[key]; const after = fill(before, mk());
        if (before === undefined || after !== before || kind(before) !== kind(after)) { box[key] = after; log.push((root === 'p' ? 'p.' : '') + key); }
      }
      for (const [root, from, to] of RENAMES) { const box = root === 'p' ? g.p : g; if (box && from in box && !(to in box)) { box[to] = box[from]; delete box[from]; log.push(from + '→' + to); } }
    },
    2(g, log) {   // 1 → 2: 12/11 생고무·바퀴 피로 새 키 두 개(없으면 기본값, 있으면 그대로)
      const NEW2 = { rub1210: 1, wheel1210: 1 };
      for (const [root, key, mk] of DEFAULTS) {
        if (root !== 'p' || !NEW2[key] || !g.p || typeof g.p !== 'object') continue;
        const before = g.p[key]; const after = fill(before, mk());
        if (before === undefined || after !== before) { g.p[key] = after; log.push('p.' + key); }
      }
    },
    3(g, log) {   // 2 → 3: 12/11 테크 연구비 키 하나(없으면 기본값, 있으면 그대로)
      for (const [root, key, mk] of DEFAULTS) {
        if (root !== 'G' || key !== 'tc1211') continue;
        const before = g[key]; const after = fill(before, mk());
        if (before === undefined || after !== before) { g[key] = after; log.push(key); }
      }
    },
    4(g, log) {   // 3 → 4: 12/11 공학자 건축물 키 하나(없으면 기본값, 있으면 그대로)
      for (const [root, key, mk] of DEFAULTS) {
        if (root !== 'p' || key !== 'eng_bld1211' || !g.p || typeof g.p !== 'object') continue;
        const before = g.p[key]; const after = fill(before, mk());
        if (before === undefined || after !== before) { g.p[key] = after; log.push('p.' + key); }
      }
    },
    5(g, log) {   // 4 → 5: 12/11 석전 키 하나(없으면 기본값, 있으면 그대로)
      for (const [root, key, mk] of DEFAULTS) {
        if (root !== 'p' || key !== 'seokjeon1211' || !g.p || typeof g.p !== 'object') continue;
        const before = g.p[key]; const after = fill(before, mk());
        if (before === undefined || after !== before) { g.p[key] = after; log.push('p.' + key); }
      }
    },
    6(g, log) {   // 5 → 6: 12/11 지형 변화 공사 키 하나 + 옛 G.terMod(즉시 문지르기로 바꾼 칸)를 cells 에 by:'old' 로 옮겨 적기(지형 값은 안 바꿈, 원래 값 o 는 모듈이 원래 지도에서 채움)
      for (const [root, key, mk] of DEFAULTS) {
        if (root !== 'p' || key !== 'terra1211' || !g.p || typeof g.p !== 'object') continue;
        const before = g.p[key]; const after = fill(before, mk());
        if (before === undefined || after !== before) { g.p[key] = after; log.push('p.' + key); }
      }
      try {
        const tm = g.terMod, t = g.p && g.p.terra1211;
        if (t && tm && typeof tm === 'object') { let n = 0; for (const k of Object.keys(tm)) { if (t.cells[k]) continue; t.cells[k] = { o: null, n: +tm[k], by: 'old', y: g.y, m: g.m, hist: [] }; n++; } if (n) log.push('terMod→terra1211.cells ' + n); }
      } catch (e) { }
    },
    7(g, log) {   // 6 → 7: 12/11 작품 나누기 키 하나(없으면 기본값, 있으면 그대로)
      for (const [root, key, mk] of DEFAULTS) {
        if (root !== 'p' || key !== 'share1211' || !g.p || typeof g.p !== 'object') continue;
        const before = g.p[key]; const after = fill(before, mk());
        if (before === undefined || after !== before) { g.p[key] = after; log.push('p.' + key); }
      }
    },
    8(g, log) {   // 7 → 8: 12/11 공학자 도설 키 하나(없으면 기본값, 있으면 없는 키만 채움 — eng_bld1211 의 jobs·led 는 그대로)
      for (const [root, key, mk] of DEFAULTS) {
        if (root !== 'p' || key !== 'bp1211' || !g.p || typeof g.p !== 'object') continue;
        const before = g.p[key]; const after = fill(before, mk());
        if (before === undefined || after !== before) { g.p[key] = after; log.push('p.' + key); }
      }
    }
  };

  /* ---- 이주: candidate(저장에서 읽은 객체) 를 제자리에서 현재 버전으로. 돌려주는 값 {from,to,log} ---- */
  function migrate(g) {
    if (!g || typeof g !== 'object') return { from: 0, to: 0, log: [], skipped: 'bad' };
    const from = Number.isFinite(+g.schemaVersion) ? +g.schemaVersion | 0 : 0;
    if (from > SCHEMA) return { from, to: from, log: [], skipped: 'newer' };   // 더 새 저장은 내리지 않는다
    const log = []; let v = from;
    while (v < SCHEMA) { v++; const fn = MIGRATIONS[v]; if (typeof fn === 'function') { try { fn(g, log); } catch (e) { console.error('savever1207 migrate ' + v, e); } } }
    g.schemaVersion = SCHEMA;
    if (from !== SCHEMA) { const h = (g.migrations1207 = Array.isArray(g.migrations1207) ? g.migrations1207 : []); h.push({ from, to: SCHEMA, y: g.y, m: g.m, keys: log.slice(0, 40) }); while (h.length > LOG_MAX) h.shift(); }
    return { from, to: SCHEMA, log };
  }

  /* ---- 백업: 바꾸기 전 원본을 `<칸>_bak` 에 보존 (이미 같은 버전 백업이 있으면 덮어쓰지 않음) ---- */
  function backup(slotKey, raw, from) {
    try {
      if (typeof localStorage === 'undefined' || !slotKey || typeof raw !== 'string' || from >= SCHEMA) return false;
      const bk = slotKey + BAK_SUFFIX, cur = localStorage.getItem(bk);
      if (cur) { try { const o = JSON.parse(cur); if (((+o.schemaVersion) | 0) === from) return false; } catch (e) { } }
      localStorage.setItem(bk, raw); return true;
    } catch (e) { return false; }   // 용량이 모자라면 조용히 건너뜀(불러오기는 계속)
  }
  /* loadSlot 의 JSON.parse 바로 뒤에서 한 번 부른다: 원본 백업 → 이주 */
  function beforeLoad(slot, raw, candidate) {
    const from = candidate && Number.isFinite(+candidate.schemaVersion) ? (+candidate.schemaVersion) | 0 : 0;
    try { const SK = typeof SKEY !== 'undefined' ? SKEY : 'save'; backup(SK + slot, raw, from); } catch (e) { }
    return migrate(candidate);
  }

  /* ---- 걸이: 새 게임·옛 저장(번들·체험판의 loadSlot 에 한 줄이 없을 때)도 첫 refresh 에서 같은 이주 ---- */
  function ensureCurrent() { try { if (typeof G !== 'undefined' && G && G.p && ((+G.schemaVersion) | 0) !== SCHEMA && !((+G.schemaVersion) > SCHEMA)) migrate(G); } catch (e) { console.error('savever1207', e); } }
  if (typeof refresh === 'function') { const _rf = refresh; window.refresh = refresh = function () { ensureCurrent(); return _rf.apply(this, arguments); }; }

  window.SaveVer1207 = { SCHEMA, migrate, beforeLoad, backup, ensureCurrent, fill, DEFAULTS, RENAMES, MIGRATIONS };
})();
