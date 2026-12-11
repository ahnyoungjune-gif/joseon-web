/* ==== heroperk1203.js (12/03 판본별 누락 지시서 4번): 영웅 특기를 실제 계산에 잇는다 — 1차(경제·충성)
   모든 판(A 웹 한국어·외국어, B 체험판)에 같은 파일. timeheroes1130.js / 체험판 forest1123.js 뒤, 맨 마지막 쯤에 불러야 한다.
   발동: 내가 그 영웅(G.p.heroId) 이거나 가신으로 둠(G.ret 의 thId 또는 rid 'th_<id>'). 왕은 가신이 될 수 없으므로 왕 특기는 그 왕으로 할 때만.
   쌓임: 같은 대상에 여러 특기가 붙으면 곱한다. 상한 — 수입 ×2.0, 건설비 ×0.5 아래로는 안 내려감.
   저장: 상태를 따로 저장하지 않고 매번 계산 → 불러오기·영웅 교체·해임 뒤 중복 적용이 생기지 않는다.
   연구 보너스(세종 1.4·강감찬 1.25·태종+세종 1.2)는 timeheroes1130.js 에 이미 있어 여기서 다시 하지 않는다.
   1차 범위 밖(전투 병종별·해전·외교·첩보·모호한 수치)은 명세서 claude/시간여행조선전_영웅특기_검증표_명세_1203.md 참고. */
(function () {
  'use strict';
  if (window.__HP1203) return; window.__HP1203 = true;
  const INCOME_CAP = 2.0, COST_FLOOR = 0.5;
  const MODERN = ['station', 'power', 'factory', 'greenpower', 'nuclear', 'subway', 'broadcast', 'apartment', 'semicon', 'pharma', 'scilab', 'spacecenter', 'airfield', 'centralbank'];
  const CULTURE = ['theater', 'pungryu', 'stadium', 'broadcast', 'museum'];
  const LOY_UP = 3, LOY_MAX = 100;

  const hasHero = id => { try { return !!(G && G.p && (G.p.heroId === id || (G.ret || []).some(r => r && (r.thId === id || r.rid === 'th_' + id)))); } catch (e) { return false; } };
  // 효과표: 실제 연결한 것만. k = 효과 종류
  const PERKS = [
    { hero: 'jeongjo',    perk: 'hwaseong_ref', k: 'cost',   mul: 0.75 },                 // 건설비 -25%
    { hero: 'jeongjo',    perk: 'hwaseong_ref', k: 'income', mul: 1.25 },                 // 상업(점포) 수익 +25%
    { hero: 'sukjong',    perk: 'sangpyeong',   k: 'income', mul: 1.30 },                 // 모든 점포·장터 수익 +30%
    { hero: 'kimmandeok', perk: 'jeju_relief',  k: 'income', mul: 1.40 },                 // 무역·점포 수익 +40%
    { hero: 'yeonsan',    perk: 'pungryu',      k: 'income', mul: 1.40, only: CULTURE },  // 공연장·문화 수익 +40%
    { hero: 'gojong',     perk: 'gwangmu',      k: 'cost',   mul: 0.70, only: MODERN },   // 전기·철도·근대 시설 건설비 -30%
    { hero: 'danjong',    perk: 'jagyu',        k: 'loyUp' },                             // 가신 충성도 매달 +3
    { hero: 'jeongjong',  perk: 'gyeokgu',      k: 'loyLock' },                           // 가신 충성도 하락 방지
    { hero: 'kimgu',      perk: 'baekbeom',     k: 'loyLock' }                            // 가신 충성도 하락 없음
  ];
  const active = k => PERKS.filter(x => x.k === k && hasHero(x.hero));
  function mulFor(k, id) { let m = 1; for (const x of active(k)) if (!x.only || x.only.indexOf(id) >= 0) m *= x.mul; return m; }
  window.HeroPerk1203 = { hasHero, active: () => PERKS.filter(x => hasHero(x.hero)).map(x => x.perk + ':' + x.k),
    incomeMul: id => Math.min(INCOME_CAP, mulFor('income', id)), costMul: id => Math.max(COST_FLOOR, mulFor('cost', id)) };

  /* 1) 점포 수입: DAILY[k] 마다 감싼다(다른 모듈이 나중에 DAILY 를 더해도 refresh 때 다시 감쌈) */
  function wrapDaily() {
    if (typeof DAILY === 'undefined') return;
    for (const k of Object.keys(DAILY)) {
      const f = DAILY[k];
      if (typeof f !== 'function' || f.__hp1203) continue;
      const g = function (c) { return f.apply(this, arguments) * HeroPerk1203.incomeMul(k); };
      g.__hp1203 = true; DAILY[k] = g;
    }
  }
  /* 2) 건설비: 직업 할인(memo1123 M23.after)이 BUILD_COST 를 되돌린 뒤 마지막에 곱한다. 원값은 그 직전 값이라 겹쳐 쌓이지 않는다 */
  const lastApplied = {};
  function applyCost() {
    if (typeof BUILD_COST === 'undefined') return;
    for (const k of Object.keys(BUILD_COST)) {
      const cur = BUILD_COST[k];
      // 이미 이번 값에 곱했으면(=이전 적용 뒤 아무도 되돌리지 않음) 원값으로 되돌린 뒤 다시 곱한다
      const base = (lastApplied[k] && lastApplied[k].out === cur) ? lastApplied[k].base : cur;
      const m = HeroPerk1203.costMul(k);
      const out = m === 1 ? base : Math.max(100, Math.round(base * m));
      BUILD_COST[k] = out; lastApplied[k] = { base, out };
    }
  }
  function tick() { try { wrapDaily(); applyCost(); } catch (e) {} }
  if (window.M23 && Array.isArray(window.M23.after)) window.M23.after.push(tick);
  if (typeof refresh === 'function') { const _rf = refresh; window.refresh = refresh = function () { tick(); return _rf.apply(this, arguments); }; }
  /* 3) 가신 충성: 달마다 */
  if (typeof monthly === 'function') {
    const _mo = monthly;
    window.monthly = monthly = function () {
      const lock = active('loyLock').length > 0, before = lock ? (G.ret || []).map(r => r && r.loy) : null;
      const post = () => { try {
        (G.ret || []).forEach((r, i) => {
          if (!r || typeof r.loy !== 'number') return;
          if (lock && typeof before[i] === 'number' && r.loy < before[i]) r.loy = before[i];
          if (active('loyUp').length) r.loy = Math.min(LOY_MAX, r.loy + LOY_UP);
        });
      } catch (e) {} };
      const out = _mo.apply(this, arguments);
      if (out && typeof out.then === 'function') return out.then(v => { post(); return v; });
      post(); return out;
    };
  }
  tick();
})();
