/* weather_rules1210.js — 전장 날씨 규칙 값 (설계봇1, 2026-12-10)
   * 순수 값·계산 모듈. DOM·소리·저장·난수 없음. 전역 WeatherRules 하나만 만든다.
   * NT.setWeather·나무 날씨·나무 흔들림에는 연결하지 않음(나무는 오너 확인 전 꺼 둠).
   * 전투 코드는 이 값을 아직 읽지 않는다(전투 코드 수정 금지 범위). 전투 실험실에서 ?weather= 가 있을 때만
     weather_notice1210.js 가 결과를 window.WeatherBattle1210 에 올려 둔다(알림용·나중 연결용).
   표기: src = '근거'(현실근거_비눈_1210.md / 현실근거_추가조사_1210.md 의 읽은 출처) · '임시'(설계 판단, 실측 아님) · '계산'(근거 식/값에 숫자를 넣은 것)
   「임시」 값은 지어낸 수치이며 실제 근거가 아니다. 오너 확인·자료 확보 뒤 바꿀 것. */
(function (root) {
  'use strict';

  /* ---- 1. 땅 3등급 (마름 = 기준 1.0) — 사람·말 발 디딤(견인) 배수 ---- */
  const GROUND = {
    dry: { grip: 1.0, src: '기준' },
    wet: { grip: 0.80, src: '임시' },   // 「임시」 젖음 = 감소. 방향 근거: 젖은 흙·잔디 윤활로 견인 감소(Clarke & Carré 2016, 수치 판독 불가)
    mud: { grip: 0.55, src: '임시' }    // 「임시」 진창 = 크게 감소. 방향 근거: 선조실록 25.7.30 「도로가 질척거리니… 군사를 움직이겠는가」
  };

  /* ---- 눈·빙판: 근거 있는 절대 마찰계수(μ) → 배수 환산 ----
     μ: Hsu et al. 2016 Ergonomics 59(5) 최대 보행 경사의 tan(계산값). 단 현대 겨울 신발 기준.
     마른 흙 μ 는 「근거 없음」 → 분모 DRY_MU 는 「임시」. 그래서 환산 배수도 「임시(분모)」. */
  const DRY_MU = { v: 0.50, src: '임시' };   // 「임시」 마른 흙 신발 μ (근거 없음)
  const ICE_MU = {
    snow:     { mu: 0.10, slopeDeg: 5.8, src: '근거' },   // 마른 얼음 위 부드러운 눈 5 cm
    wetIce:   { mu: 0.12, slopeDeg: 6.6, src: '근거' },
    dryIce:   { mu: 0.12, slopeDeg: 7.0, src: '근거' },
    meltIce:  { mu: 0.08, slopeDeg: null, src: '근거' }   // 녹는 젖은 얼음 COF 0.08±0.05 (Hsu & Fernie, JNIOSH)
  };
  const iceGrip = k => +(ICE_MU[k].mu / DRY_MU.v).toFixed(3);   // 배수 = μ ÷ 마른 땅 μ(임시)

  /* ---- 짚신: 젖으면 더 미끄러움 (짚신 마찰 연구 0건) ---- */
  const STRAW_SANDAL = { wetExtra: 0.90, src: '임시' };   // 「임시」 젖음·진창·눈에서 grip 에 한 번 더 곱함

  /* ---- 비 단계 (FMH-1 표 8-1, 기관) ---- */
  const RAIN_STAGE = {
    none:    { mmh: 0 },
    drizzle: { mmh: 2.5, label: '가랑비', src: '근거' },   // 약: ≤ 2.5 mm/h
    heavy:   { mmh: 30,  label: '장대비', src: '임시' }    // 강: > 7.6 mm/h(근거). 30 mm/h 라는 대표값만 「임시」
  };

  /* ---- 2. 조총 불발률 (화승총 우천 실측 수치 없음 → 전부 「임시」) ----
     extra = 비 오는 그 순간 더해지는 불발 확률. 화약 보관 습기 누적은 없음(오너 결정): 비가 그치면 즉시 0. */
  const MUSKET = {
    drizzle: { misfire: 0.30, src: '임시' },   // 각궁 최대 누적(0.92×0.80=0.736)보다도 조총 발사 가능률(0.70)이 낮게 — 오너 결정 「조총 저하 > 각궁」
    heavy:   { misfire: 0.50, src: '임시' },   // 각궁 최대 누적(0.85×0.80=0.68) > 조총 0.50
    /* 눈: 젖은 눈이 화승·화약 접시에 내려앉음(master 1210 결정). 비보다 낮게, 함박눈·진눈깨비는 비에 가깝게. 전부 「임시」 */
    snow:      { misfire: 0.15, src: '임시' },   // 보통 눈 (?weather=snow 기본)
    snowLight: { misfire: 0.10, src: '임시' },
    snowHeavy: { misfire: 0.25, src: '임시' },   // 함박눈
    sleet:     { misfire: 0.30, src: '임시' },   // 진눈깨비 ≈ 가랑비
    storage: 'none'   // 보관 습기 누적 없음
  };

  /* ---- 3. 각궁 (방향 근거: 고려사절요 「弓弩膠解」, 서애집 「率皆膠解難用」, 포저집 「霧露霑濕則筋膠解弛」. 수치 근거 없음) ---- */
  const HORN_BOW = {
    instant: { drizzle: 0.92, heavy: 0.85, src: '임시' },         // 비 맞는 즉시 조금 약화 (위력 배수)
    rainyDays: { perDay: 0.04, fromDay: 2, maxLoss: 0.20, src: '임시' }   // 장마 2일째부터 하루 −0.04, 최대 −0.20 누적
  };
  /* ---- 목궁: 비에 강하지만 위력 낮음 (포저집 「虜之木弓則久張而不弱。雨濕而不傷。」 방향 근거) ---- */
  const WOOD_BOW = { basePower: 0.80, rainMul: 1.0, src: '임시(위력) · 근거 방향(비에 강함)' };

  /* ---- 4. 시야 (FMH-1 / Montero-Martínez 2025) ---- */
  function rainMOR(mmh) {   // 10 mm/h 이상만 근거. 내륙식(후리킬라) MOR(km) = 13.0·R^-0.58, 해안식 19.50·R^-0.77
    if (!(mmh >= 10)) return null;   // 약·보통 비 시정은 근거 없음 → null(시야 변경 안 함)
    return { inlandKm: +(13.0 * Math.pow(mmh, -0.58)).toFixed(2), coastKm: +(19.50 * Math.pow(mmh, -0.77)).toFixed(2), src: '계산' };
  }
  const SNOW_VIS = {   // FMH-1 표 8-4: 눈 강도 = 시정 정의
    light:    { minM: 800, maxM: null, src: '근거' },
    moderate: { minM: 400, maxM: 800, src: '근거' },
    heavy:    { minM: 0, maxM: 400, src: '근거' }
  };

  /* ---- 5. 이동 속도 배수 (전투 실험실 실제 이동에 곱함). 사람·말 진창·눈 속도 실측 근거 없음 → 전부 「임시」.
     방향 근거: 선조실록 25.7.30(비·진창이 행군을 막음), 눈 μ 0.10(Hsu 2016)으로 미끄러움. 땅 grip 배수를 그대로 속도로 쓰면 지나쳐(눈 0.20) 따로 둠. */
  const MOVE = {
    dry:  { all: 1.00, cav: 1.00, foot: 1.00, src: '기준' },
    wet:  { all: 0.92, cav: 1.00, foot: 0.97, src: '임시' },   // foot = 짚신 젖음 추가(「임시」)
    mud:  { all: 0.70, cav: 0.85, foot: 0.95, src: '임시' },   // cav = 기병 추가 감속(알림 「기병이 미끄러집니다」)
    snow: { all: 0.80, cav: 0.90, foot: 0.95, src: '임시' }
  };

  /* ---- 날씨 이름 → 상태 ---- (전투 실험실 ?weather= 값) */
  const KINDS = ['clear', 'rain', 'storm', 'snow'];
  const MAP = {
    clear: { rain: 'none', snow: null },
    rain: { rain: 'drizzle', snow: null },   // rain = 가랑비
    storm: { rain: 'heavy', snow: null },    // storm = 장대비
    snow: { rain: 'none', snow: 'moderate' } // snow = 보통 눈 (강도 단계 선택은 「임시」). ?snowtype=light|heavy|sleet 로 바꿈
  };
  /* 눈 단계 → 불발 키·시정 단계. 진눈깨비 시정은 근거 없음 → 보통 눈 시정을 「임시」로 씀 */
  const SNOW_TYPE = {
    light:    { mis: 'snowLight', vis: 'light' },
    moderate: { mis: 'snow', vis: 'moderate' },
    heavy:    { mis: 'snowHeavy', vis: 'heavy' },
    sleet:    { mis: 'sleet', vis: 'moderate', visSrc: '임시' }
  };

  /* ---- 6. 시야 → 전투 적 탐지 거리 (게임 단위) ----
     근거: 장대비 시정 ≈1.8 km(Montero 2025 내륙식, 30 mm/h), 눈 시정 FMH-1 표 8-4(보통 ≤800 m, 강 ≤400 m, 약 >800 m).
     실측 축척(활 사거리 30 단위 ≈ 실제 150~200 m)으로 그대로 옮기면 활·조총 거리에서는 효과 0 → 설계 압축 배율 「임시」:
       탐지 거리 = R0 × (시정 ÷ 맑은 날 기준 시정)^EXP,  R0 = 64 단위(맑은 날 기준 탐지 거리 — 장대비에서 활 30·조총 34 사거리가 실제로 잘리도록 고른 설계값), 기준 시정 10 km, EXP = 0.5  — 셋 다 「임시」.
     맑음·가랑비(시정 근거 없음)는 제한 없음(기존 동작). */
  const SIGHT = { R0: 64, clearRefM: 10000, EXP: 0.5, src: '임시' };
  function detectR(meters) { return meters == null ? null : +(SIGHT.R0 * Math.pow(Math.min(1, meters / SIGHT.clearRefM), SIGHT.EXP)).toFixed(1); }


  /* 전투 값 계산. o = { weather, rainDays?(연속 비 온 날 수, 기본 1), strawSandal?(bool) } */
  function forBattle(o) {
    o = o || {};
    const w = KINDS.indexOf(o.weather) >= 0 ? o.weather : 'clear';
    const m0 = MAP[w], stage = m0.rain, rainy = stage !== 'none';
    const snowType = m0.snow ? (SNOW_TYPE[o.snowType] ? o.snowType : 'moderate') : null;
    const m = Object.assign({}, m0, m0.snow ? { snow: SNOW_TYPE[snowType].vis } : {});
    const rainDays = rainy ? Math.max(1, Math.floor(+o.rainDays || 1)) : 0;

    let groundKey = 'dry', grip = 1.0, gripSrc = '기준';
    if (m.snow) { groundKey = 'snow'; grip = iceGrip('snow'); gripSrc = '근거 μ ÷ 임시 분모'; }
    else if (stage === 'heavy' || rainDays >= 2) { groundKey = 'mud'; grip = GROUND.mud.grip; gripSrc = '임시'; }
    else if (stage === 'drizzle') { groundKey = 'wet'; grip = GROUND.wet.grip; gripSrc = '임시'; }
    const sandalGrip = groundKey === 'dry' ? grip : +(grip * STRAW_SANDAL.wetExtra).toFixed(3);

    const misfire = rainy ? MUSKET[stage].misfire : (snowType ? MUSKET[SNOW_TYPE[snowType].mis].misfire : 0);
    let horn = 1, hornDayLoss = 0;
    if (rainy) {
      horn = HORN_BOW.instant[stage];
      const R = HORN_BOW.rainyDays;
      if (rainDays >= R.fromDay) hornDayLoss = Math.min(R.maxLoss, R.perDay * (rainDays - R.fromDay + 1));
      horn = +(horn * (1 - hornDayLoss)).toFixed(3);
    }
    let vis = null;
    if (stage === 'heavy') { const r = rainMOR(RAIN_STAGE.heavy.mmh); vis = { meters: Math.round(r.inlandKm * 1000), basis: 'Montero 2025 내륙식 · 30 mm/h(임시 대표값)', src: '계산' }; }
    else if (m.snow) { const s = SNOW_VIS[m.snow]; vis = { meters: s.maxM != null ? s.maxM : null, rangeM: [s.minM, s.maxM], basis: 'FMH-1 표 8-4 눈 ' + m.snow + ' (상한)' + (snowType === 'sleet' ? ' · 진눈깨비는 보통 눈 시정을 임시로' : ''), src: snowType === 'sleet' ? '임시' : '근거' }; if (vis.meters == null) vis = null; }
    if (vis) { vis.detectR = detectR(vis.meters); vis.detectSrc = '근거 시정 → 임시 압축 배율'; }

    return {
      weather: w, rainStage: stage, snow: m.snow, snowType, rainDays,
      ground: { key: groundKey, grip, src: gripSrc, strawSandalGrip: sandalGrip },
      musket: { misfire, src: misfire ? '임시' : '기준', storageMoisture: false },
      hornBow: { power: horn, dayLoss: +hornDayLoss.toFixed(3), src: rainy ? '임시' : '기준' },
      woodBow: { power: +(WOOD_BOW.basePower * WOOD_BOW.rainMul).toFixed(3), src: '임시' },
      visibility: vis,
      move: Object.assign({ key: groundKey }, MOVE[groundKey])
    };
  }

  /* 이 상태에서 알림이 필요한 효과 id (문장 id 와 같은 이름). 순서 = 보여 줄 순서 */
  function effectIds(r, opt) {
    opt = opt || {};
    const ids = [];
    if (r.rainStage !== 'none') {
      ids.push('w_rain_start');
      if (r.musket.misfire > 0) ids.push('w_musket');
      if (r.hornBow.power < 1) ids.push('w_horn_bow');
      if (r.hornBow.dayLoss > 0) ids.push('w_horn_bow_rainy');
      if (opt.woodBow) ids.push('w_wood_bow');
      if (r.ground.key === 'mud') ids.push('w_mud');
    } else if (r.snow) {
      ids.push('w_snow_start');
      if (r.musket.misfire > 0) ids.push('w_musket_snow');   // 1210c: 눈 전용 조총 문장
      ids.push('w_snow_slip');
    }
    if (r.visibility) ids.push('w_view');
    return ids;
  }

  const WeatherRules = {
    forBattle, effectIds, rainMOR, iceGrip, detectR, KINDS,
    table: { SIGHT, SNOW_TYPE, MOVE, GROUND, DRY_MU, ICE_MU, STRAW_SANDAL, RAIN_STAGE, MUSKET, HORN_BOW, WOOD_BOW, SNOW_VIS },
    version: '1210.1'
  };
  root.WeatherRules = WeatherRules;
  if (typeof module !== 'undefined' && module.exports) module.exports = WeatherRules;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
