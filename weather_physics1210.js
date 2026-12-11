/* weather_physics1210.js — 전장 날씨를 실제 전투 계산에 연결 (설계봇1, 2026-12-10)
   오너 지시: 알림만으로는 물리 적용이 아니다. 조총 불발·각궁 약화(즉시+장마 누적)·목궁 유지·진창/눈 이동 감속을 실제 계산에.
   * 전투 실험실 주소에 ?weather=rain|storm|snow|clear 가 있을 때만 켜짐. 없으면 아무 함수도 감싸지 않음(기본값 불변).
   * 전투 코드는 고치지 않는다. 실험실 맨 위 스크립트의 전역 함수를 load 뒤 바깥에서 감싼다(최소 침습 훅):
       TSLOW(x,z)      땅 느려짐 배수 → × 날씨 이동 배수 (모든 병사)
       TD[병종].spd    기병·보병만 날씨 추가 배수 (원래 값 보관, 날씨 바뀌면 다시 계산)
       shootArrow(i,j) 활(kind 0)이 쏜 화살의 adm[k](피해) → 조선군(편 0) = 각궁 배수, 상대 = 목궁(비 영향 없음)
       vetShot(i,j)    조총 한 발마다 먼저 불림 → 여기서 불발 판정. 불발이면 총알 궤적을 안 그림
       shieldBlock(j,sx,sz) 그 조총 발의 명중 판정 바로 뒤에 불림 → 불발 발이면 막힘(피해 0)으로 돌려줌
       damage(j,…)     window.VKA(조총 쏜 사람)가 있으면 명중으로 셈(세기만, 값 안 바꿈)
   * 알림: 불발이 실제로 난 순간 w_musket, 약해진 각궁 화살이 실제로 나간 순간 w_horn_bow(·w_horn_bow_rainy), 비 속 목궁 발사 w_wood_bow,
     전투 중 실제로 느려진 걸음 w_mud / w_snow_slip — weather_notice1210 의 trigger(id) (날씨당 1회).
   * 「임시」 값은 weather_rules1210.js (값표_임시_1210.md). 소리·저장 없음.
   가정(「임시」): 조선군(uside 0)의 활 = 각궁, 상대편 활 = 목궁(포저집 「木弓…雨濕而不傷」을 상대 전체에 넓혀 씀). 목궁 기본 위력 0.80 은
     기존 병종 피해값이 이미 맞춰져 있어 곱하지 않음 — "비에 안 약해짐"만 적용. 장궁 외 투석(kind1)·투창(kind2)은 그대로. */
(function (root) {
  'use strict';
  const FOOT = ['SPEAR', 'SWORD', 'BOW', 'GUN', 'SHD', 'JAV', 'SLING'];

  /* 순수 판정 (node 시험용) */
  function create(rules, rng) {
    rng = rng || Math.random;
    let v = rules.forBattle({ weather: 'clear' });
    return {
      set(w, o) { v = rules.forBattle(Object.assign({ weather: w }, o || {})); return v; },
      get values() { return v; },
      misfire() { return v.musket.misfire > 0 && rng() < v.musket.misfire; },
      bowMul(side) { return side === 0 ? v.hornBow.power : 1; },    // 상대 = 목궁: 비에도 1
      isHorn(side) { return side === 0; },
      moveMul() { return v.move.all; },
      typeMul(kind) { return kind === 'cav' ? v.move.cav : kind === 'foot' ? v.move.foot : 1; },
      detectR() { return v.visibility && v.visibility.detectR ? v.visibility.detectR : null; },   // 없으면 제한 없음
      /* 원거리 병종 사거리: 탐지 거리보다 멀리는 못 쏨 */
      clipRange(r) { const d = this.detectR(); return d != null && r > d ? d : r; }
    };
  }
  const RANGED = ['BOW', 'GUN', 'SLING', 'JAV', 'GBOW', 'GGUN'];
  const API = { create, FOOT, RANGED, version: '1210.2' };
  root.WeatherPhysics1210 = API;
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }

  if (typeof document === 'undefined' || typeof location === 'undefined') return;
  const qm = /[?&]weather=(rain|storm|snow|clear)\b/.exec(location.search);
  if (!qm) { root.WeatherPhysics1210 = undefined; return; }   // 기본 꺼짐: 알림 모듈도 예전처럼 동작
  const qn = (k, d) => { const m = new RegExp('[?&]' + k + '=(\\d+)').exec(location.search); return m ? +m[1] : d; };
  const snowType = (/[?&]snowtype=(light|moderate|heavy|sleet)\b/.exec(location.search) || [])[1];

  const P = create(root.WeatherRules, Math.random);
  const S = API.stats = { t0: 0, sides: [mk(), mk()], move: { foot: [0, 0], cav: [0, 0] }, notes: [] };
  function mk() { return { gunShots: 0, gunMisfires: 0, gunHits: 0, bowShots: 0, bowDmg: 0, hornShots: 0, woodShots: 0, firstShot: null, firstSeen: null, sightBlocked: 0 }; }
  function reset() { S.sides = [mk(), mk()]; S.move = { foot: [0, 0], cav: [0, 0] }; S.t0 = performance.now() / 1000; }
  API.reset = reset;
  /* 판 시작을 훅 안에서 바로 알아챔 (0.5초 표본보다 먼저 첫 탐지·첫 발사가 나도 지워지지 않게) */
  let was = false;
  function ensureRun() { try { if (running && !ended) { if (!was) { was = true; reset(); API._mv = 0; } } else was = false; } catch (e) { } }

  /* 알림 trigger: 알림 모듈이 아직 준비 안 됐으면 기다렸다 보냄 */
  const pend = new Set();
  function note(id) { pend.add(id); flush(); }
  function flush() { const L = root.WeatherNotice1210 && root.WeatherNotice1210.live; if (!L || !L.trigger) return; for (const id of Array.from(pend)) { L.trigger(id); pend.delete(id); } }
  setInterval(flush, 1000);

  /* 원래 TD 속도 보관·날씨 배수 다시 적용 */
  let tdOrig = null, rgOrig = null;
  API.origRange = () => rgOrig;
  function applyTD() {
    try {
      /* global TD, TY */
      if (!tdOrig) { tdOrig = {}; for (const k of FOOT.concat(['CAV'])) if (TY[k] != null && TD[TY[k]]) tdOrig[k] = TD[TY[k]].spd; }
      for (const k in tdOrig) TD[TY[k]].spd = tdOrig[k] * P.typeMul(k === 'CAV' ? 'cav' : 'foot');
      if (!rgOrig) { rgOrig = {}; for (const k of RANGED) if (TY[k] != null && TD[TY[k]] && TD[TY[k]].range) rgOrig[k] = TD[TY[k]].range; }
      for (const k in rgOrig) TD[TY[k]].range = P.clipRange(rgOrig[k]);   // 시야: 탐지 거리 밖 적은 못 쏨
    } catch (e) { S.notes.push('TD 실패 ' + e.message); }
  }
  function sync() {
    const L = root.WeatherNotice1210 && root.WeatherNotice1210.live;
    const w = (L && L.weather) || qm[1];
    if (w !== sync.w) { sync.w = w; P.set(w, { rainDays: qn('raindays', 1), snowType }); applyTD(); root.WeatherBattle1210 = P.values; }
  }

  function install() {
    const need = ['TSLOW', 'shootArrow', 'shieldBlock', 'damage', 'findTarget'];
    for (const n of need) if (typeof root[n] !== 'function') { console.warn('[WeatherPhysics1210] 훅 못 찾음: ' + n); S.notes.push('훅 없음 ' + n); return; }
    sync();
    /* 1) 이동 */
    const _ts = root.TSLOW;
    root.TSLOW = function (x, z) {
      const m = P.moveMul(); const r = _ts.apply(this, arguments);
      if (m < 1) { try { /* global running */ if (running) { const id = P.values.ground.key === 'snow' ? 'w_snow_slip' : 'w_mud'; if (!pend.has(id) && !API._mv) { API._mv = 1; note(id); } } } catch (e) { } }
      return r * m;
    };
    /* 1-b) 시야: 표적 고르기 뒤 거리 확인. 탐지 거리 밖이면 원거리병은 못 쏨(사거리 잘림) → 그 순간 w_view.
       맑은 날 같으면 쐈을 거리(원래 사거리 안)인데 안 보여 못 쏜 경우만 sightBlocked 로 셈. 근접병 행군은 그대로(적 쪽으로 다가감). */
    const _ft = root.findTarget;
    root.findTarget = function (i) {
      const r = _ft.apply(this, arguments);
      try {
        /* global utgt, ux, uz, utype, uside */
        ensureRun(); if (!running) return r;
        const j = utgt[i]; if (j < 0) return r;
        const d = Math.hypot(ux[j] - ux[i], uz[j] - uz[i]), R = P.detectR(), sd = uside[i] ? 1 : 0, st = S.sides[sd];
        if (R == null || d <= R) { if (!st.firstSeen) st.firstSeen = { d: +d.toFixed(1), t: +(performance.now() / 1000 - S.t0).toFixed(1) }; }
        else if (rgOrig) { for (const k in rgOrig) if (TY[k] === utype[i] && d <= rgOrig[k]) { st.sightBlocked++; note('w_view'); break; } }
      } catch (e) { }
      return r;
    };
    const engaged = (i, j) => { ensureRun(); try { const sd = uside[i] ? 1 : 0, st = S.sides[sd]; if (!st.firstShot && j >= 0) st.firstShot = { d: +Math.hypot(ux[j] - ux[i], uz[j] - uz[i]).toFixed(1), t: +(performance.now() / 1000 - S.t0).toFixed(1) }; } catch (e) { } };
    /* 2) 활 */
    const _sa = root.shootArrow;
    root.shootArrow = function (i, j, kind) {
      engaged(i, j);
      const r = _sa.apply(this, arguments);
      if (!kind) {
        try {
          /* global acur, AR, adm, uside */
          const k = (acur - 1 + AR) % AR, sd = uside[i] ? 1 : 0, mul = P.bowMul(sd), st = S.sides[sd];
          adm[k] *= mul; st.bowShots++; st.bowDmg += adm[k];
          if (P.isHorn(sd)) { st.hornShots++; if (mul < 1) { note('w_horn_bow'); if (P.values.hornBow.dayLoss > 0) note('w_horn_bow_rainy'); } }
          else { st.woodShots++; if (P.values.rainStage !== 'none') note('w_wood_bow'); }
        } catch (e) { }
      }
      return r;
    };
    /* 3) 조총: vetShot(먼저) → 판정 → shieldBlock(명중 굴림 통과 뒤) */
    let pm = null;
    const _vs = typeof root.vetShot === 'function' ? root.vetShot : null;
    root.vetShot = function (i, j) {
      let mis = false;
      try { /* global ux, uz */
        engaged(i, j); const sd = uside[i] ? 1 : 0; S.sides[sd].gunShots++;
        mis = P.misfire();
        if (mis) { S.sides[sd].gunMisfires++; pm = { i, j, x: ux[i], z: uz[i], t: performance.now() }; note(P.values.rainStage !== 'none' ? 'w_musket' : 'w_musket_snow'); }
        else pm = null;
      } catch (e) { }
      if (!mis && _vs) return _vs.apply(this, arguments);   // 불발이면 총알 궤적 없음
    };
    const _sb = root.shieldBlock;
    root.shieldBlock = function (j, sx, sz) {
      if (pm && pm.j === j && pm.x === sx && pm.z === sz && performance.now() - pm.t < 100) { pm = null; return true; }   // 불발 발 = 피해 없음
      return _sb.apply(this, arguments);
    };
    const _dm = root.damage;
    root.damage = function (j) {
      try { const a = root.VKA; if (a != null && a >= 0 && ualive[j]) S.sides[uside[a] ? 1 : 0].gunHits++; } catch (e) { }
      return _dm.apply(this, arguments);
    };
    /* 4) 판 시작마다 셈 초기화 + 이동 속도 표본 (0.5초) */
    setInterval(() => {
      try {
        /* global NU, ualive, utype, uvx, uvz, paused, ended */
        sync();
        ensureRun(); if (!running || ended || paused) return;
        for (let i = 0; i < NU; i++) {
          if (!ualive[i]) continue; const t = utype[i];
          const kind = t === TY.CAV ? 'cav' : (FOOT.some(k => TY[k] === t) ? 'foot' : null); if (!kind) continue;
          const sp = Math.hypot(uvx[i], uvz[i]); if (sp < 0.3) continue;   // 서 있는 병사 빼고
          S.move[kind][0] += sp; S.move[kind][1]++;
        }
      } catch (e) { }
    }, 500);
    API.installed = true;
    console.log('[WeatherPhysics1210] 켜짐', qm[1], JSON.stringify(P.values.move), 'misfire', P.values.musket.misfire, 'horn', P.values.hornBow.power);
  }
  /* 요약 (시험 대본이 읽음) */
  API.summary = function () {
    const f = a => a[1] ? +(a[0] / a[1]).toFixed(3) : null;
    return { weather: sync.w, snowType: P.values.snowType, values: { move: P.values.move, misfire: P.values.musket.misfire, horn: P.values.hornBow.power, detectR: P.detectR(), visM: P.values.visibility && P.values.visibility.meters, ranges: rgOrig ? Object.fromEntries(Object.keys(rgOrig).map(k => [k, [rgOrig[k], TD[TY[k]].range]])) : null },
      sides: S.sides.map(s => Object.assign({}, s, { bowDmgAvg: s.bowShots ? +(s.bowDmg / s.bowShots).toFixed(2) : null })),
      moveAvg: { foot: f(S.move.foot), cav: f(S.move.cav) }, secs: +(performance.now() / 1000 - S.t0).toFixed(1), notes: S.notes };
  };
  if (document.readyState === 'complete') install(); else root.addEventListener('load', install);
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
