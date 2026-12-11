/* weather_sound1210.js — 비·바람·천둥·비 그친 뒤 물방울 환경음 모듈 (2026-12-10, 1210d)
 * 단독 모듈: 게임 본체·전투 본문은 건드리지 않는다. 붙일 때는 <script src="weather_sound1210.js"> 후
 *   WeatherSound.init({base:'snd/weather1210/'}); WeatherSound.start();   // 첫 사용자 입력 뒤
 *   WeatherSound.setRain('drizzle'|'rain'|'storm'|'none' 또는 0~3 실수);
 *   WeatherSound.setWind(0~1, 방향 -1~1 생략 가능); WeatherSound.setCover('open'|'tree'|'roof');
 *   WeatherSound.playAnimal('cow'|'horse'|'dog'|'chicken'|'pig', 거리m) — 쿨다운·거리 감쇠·비 세기 밑바닥
 *   WeatherSound.setAnimals({cow:60, dog:20}) — 비 올 때 가끔 울게(null 끔). 모든 동물이 ANIMAL_BUDGET 하나를 나눠 씀:
 *     1분 창에서 울음 길이 합 ≤10초(5초 밑이면 더 자주), 한 번에 한 마리, 울음 사이 8초 쉼, 비 시작 뒤 첫 울음 15~30초
 *   WeatherSound.planAnimals({duration, timeline, animals:{cow:60}, seed}) — 가상 시계로 울음 시각·길이만 계산(소리 없음)
 *   WeatherSound.setDrip(0~1 | null)  — null(기본)=자동: 비가 그치면 잎·처마 물방울이 들렸다가 점점 줄어듦
 * 볼륨: 게임 효과음 설정을 읽기 전용으로 따른다 — window.SND.vol.sfx / SND.on,
 *   없으면 localStorage 'joseon-vol'(JSON .sfx) · 'joseon-sound'('off'면 0). 쓰지 않는다.
 * 첫 음량은 0. start() 뒤에만 천천히 올라간다.
 * 소리는 모두 실제 녹음(CC0) 파일. 합성 소리는 만들지 않는다 — 파일이 없으면 그 층은 조용하고 missing 에 이름이 남는다.
 * 같은 MIX 표를 render_rain_mix.py 가 /*MIX-BEGIN*\/ ~ /*MIX-END*\/ 사이에서 그대로 읽는다(JSON만 둘 것).
 */
(function (root) {
  'use strict';
  const MIX = /*MIX-BEGIN*/{
    "version": "1210d",
    "levels": {"none": 0, "drizzle": 1, "rain": 2, "storm": 3},
    "smoothS": 1.2,
    "rainLayers": {
      "drizzle": {"file": "rain_drizzle_loop.ogg", "trimDb": 4.0, "gain": [0, 0.35, 0.10, 0.03], "cover": {"open": 1.0, "tree": 0.8, "roof": 0.45}},
      "medium":  {"file": "rain_medium_loop.ogg", "trimDb": 3.1,  "gain": [0, 0.06, 0.70, 0.45], "cover": {"open": 1.0, "tree": 0.8, "roof": 0.45}},
      "heavy":   {"file": "rain_heavy_loop.ogg", "trimDb": 0,   "gain": [0, 0.00, 0.12, 1.30], "cover": {"open": 1.0, "tree": 0.85, "roof": 0.5}},
      "leaves":  {"file": "rain_leaves_loop.ogg", "trimDb": 3.0,  "gain": [0, 0.06, 0.18, 0.40], "cover": {"open": 0.35, "tree": 1.0, "roof": 0.15}},
      "roof":    {"file": "rain_roof_tile_loop.ogg", "trimDb": 3.0, "gain": [0, 0.05, 0.18, 0.40], "cover": {"open": 0.15, "tree": 0.1, "roof": 1.0}},
      "ground":  {"file": "rain_ground_loop.ogg", "trimDb": 0.3,  "gain": [0, 0.06, 0.25, 0.45], "cover": {"open": 1.0, "tree": 0.6, "roof": 0.35}},
      "eaves":   {"file": "eaves_drip_loop.ogg", "trimDb": 7.4,   "gain": [0, 0.03, 0.20, 0.35], "cover": {"open": 0.05, "tree": 0.0, "roof": 1.0}}
    },
    "windLayers": {
      "breeze": {"file": "wind_breeze_loop.ogg", "trimDb": 0, "gain": [0, 0.30, 0.35, 0.25], "cover": {"open": 1.0, "tree": 0.8, "roof": 0.6}},
      "gust":   {"file": "wind_gust_loop.ogg", "trimDb": 2.0,   "gain": [0, 0.05, 0.50, 1.10], "cover": {"open": 1.0, "tree": 0.8, "roof": 0.6}},
      "trees":  {"file": "wind_trees_loop.ogg", "trimDb": 0,  "gain": [0, 0.15, 0.40, 0.70], "cover": {"open": 0.5, "tree": 1.0, "roof": 0.3}}
    },
    "dripLayers": {
      "leaves": {"file": "drip_leaves_after_loop.ogg", "trimDb": 9.8, "gain": 0.40, "cover": {"open": 0.35, "tree": 1.0, "roof": 0.1}},
      "eaves":  {"file": "drip_eaves_after_loop.ogg", "trimDb": 7.6, "gain": 0.35, "cover": {"open": 0.2, "tree": 0.05, "roof": 1.0}}
    },
    "drip": {"holdS": 4, "decayS": 90, "startAfterRain": [0, 0.5, 0.8, 1.0], "fullRate": 140},
    "windPoints": [0, 0.33, 0.66, 1.0],
    "windCutoffHz": [300, 900, 2600, 7000],
    "windPanMax": 0.35,
    "gust": {"depth": 0.45, "f1": 0.071, "f2": 0.173, "p1": 0.9, "p2": 2.3, "cutDepth": 0.5},
    "cover": {
      "open": {"lpHz": 16000, "busGain": 1.0},
      "tree": {"lpHz": 4500,  "busGain": 0.85},
      "roof": {"lpHz": 2200,  "busGain": 0.75}
    },
    "thunder": {
      "files": ["thunder_crack.ogg", "thunder_roll_near.ogg", "thunder_roll_far.ogg", "thunder_distant.ogg"],
      "meanGapS": [0, 0, 75, 22],
      "minGapS": 8,
      "gain": [0.35, 0.9],
      "farLpHz": 900
    },
    "animals": {
      "dir": "animals/",
      "nominalDb": -18, "maxTrimDb": 6,
      "kinds": {
        "cow": {"gain": 1.0, "cooldownS": [25, 70], "files": [["cow_moo_long_near_1.ogg", 0, -18.0, 6.5], ["cow_moo_long_near_2.ogg", 0, -18.3, 3.6], ["cow_moo_near_3.ogg", 0, -18.0, 2.1], ["cow_moo_far_1.ogg", 1, -18.0, 3.1], ["cow_moo_far_2.ogg", 1, -18.0, 1.6]]},
        "horse": {"gain": 0.9, "cooldownS": [18, 50], "files": [["horse_snort_near_1.ogg", 0, -18.0, 1.8], ["horse_snort_near_2.ogg", 0, -18.2, 1.3], ["horse_blow_low_3.ogg", 0, -18.0, 2.5], ["horse_snort_far_4.ogg", 1, -25.7, 4.5], ["horse_neigh_short_5.ogg", 0, -18.0, 2.1]]},
        "dog": {"gain": 0.85, "cooldownS": [14, 40], "files": [["dog_whine_long_1.ogg", 0, -18.0, 5.4], ["dog_whine_2.ogg", 0, -18.0, 3.6], ["dog_cry_short_3.ogg", 0, -18.0, 1.6], ["dog_cry_short_4.ogg", 0, -18.0, 1.5], ["dog_whine_far_5.ogg", 1, -18.0, 2.3]]},
        "chicken": {"gain": 0.75, "cooldownS": [10, 30], "files": [["chicken_cluck_1.ogg", 0, -18.0, 1.9], ["chicken_grumble_2.ogg", 0, -19.4, 0.95], ["chicken_grumble_3.ogg", 0, -18.0, 0.95], ["chicken_cluck_far_4.ogg", 1, -19.4, 1.5]]},
        "pig": {"gain": 0.8, "cooldownS": [14, 40], "files": [["pig_grunt_1.ogg", 0, -18.0, 1.4], ["pig_grunt_long_2.ogg", 0, -21.7, 2.1], ["pig_grunt_3.ogg", 0, -18.8, 1.7], ["pig_grunt_4.ogg", 0, -22.4, 3.0], ["pig_grunt_far_5.ogg", 1, -18.7, 2.2]]}
      },
      "refM": 5, "rolloff": 1.0, "maxM": 250,
      "lpNearHz": 16000, "lpNearM": 10, "lpFarHz": 1200, "lpFarM": 150,
      "farFileM": 40,
      "floorGain": [0.08, 0.45, 0.9, 1.75],
      "floorFar": [[30, 1.0], [150, 0.7]],
      "rateJitter": 0.05,
      "autoRainMin": 1
    },
    "ANIMAL_BUDGET": {
      "_": "모든 동물이 함께 쓰는 울음 예산(3D·안드로이드 같은 값). 초 단위",
      "windowS": 60, "maxSumS": 10, "minSumS": 5,
      "oneAtATime": true, "minRestS": 8,
      "firstAfterRainS": [15, 30],
      "meanGapS": 8, "boostUnderMin": 4,
      "retryJitterS": 2
    },
    "master": 0.6
  }/*MIX-END*/;
  const ANIMAL_BUDGET = MIX.ANIMAL_BUDGET;   // 값은 이 한 곳에서만 고친다

  // ---------- 순수 함수 (render_rain_mix.py 와 같은 계산) ----------
  function interp(arr, x) {            // arr 는 x=0,1,2,3 지점 값
    if (x <= 0) return arr[0];
    const n = arr.length - 1; if (x >= n) return arr[n];
    const i = Math.floor(x), f = x - i; return arr[i] * (1 - f) + arr[i + 1] * f;
  }
  function interpPts(xs, ys, x) {
    if (x <= xs[0]) return ys[0];
    for (let i = 1; i < xs.length; i++) if (x <= xs[i]) { const f = (x - xs[i - 1]) / (xs[i] - xs[i - 1]); return ys[i - 1] * (1 - f) + ys[i] * f; }
    return ys[ys.length - 1];
  }
  function dbToGain(db) { return Math.pow(10, (db || 0) / 20); } // 소리 파일 RMS 를 -20 dBFS 기준으로 맞추는 보정
  function rainLevel(v) { if (typeof v === 'number') return Math.max(0, Math.min(3, v)); return MIX.levels[v] != null ? MIX.levels[v] : 0; }
  function windPos(w) { return interpPts(MIX.windPoints, [0, 1, 2, 3], Math.max(0, Math.min(1, w))); }
  function dripAmount(v) { if (v == null) return null; v = +v || 0; return v > 1 ? Math.min(1, v / MIX.drip.fullRate) : Math.max(0, v); } // 0~1 또는 방울/초
  function coverOf(state) { if (state.underTree === true && !state.cover) return 'tree'; return MIX.cover[state.cover] ? state.cover : 'open'; }
  function gustFactor(t, w) {           // 바람 세기에 비례하는 느린 오르내림(결정적)
    const g = MIX.gust;
    const s = 0.6 * Math.sin(2 * Math.PI * g.f1 * t + g.p1) + 0.4 * Math.sin(2 * Math.PI * g.f2 * t + g.p2);
    return 1 + g.depth * w * s;
  }
  /** 상태 → 각 레이어 목표값. state={rain,wind,windDir,cover,drip}, drip 은 이미 정한 0~1 양, scale={레이어키:배수} */
  function targets(state, drip, scale) {
    const L = rainLevel(state.rain), wp = windPos(state.wind || 0), cv = coverOf(state), sc = scale || {};
    const g = {};
    for (const k in MIX.rainLayers) { const d = MIX.rainLayers[k]; g['rain_' + k] = interp(d.gain, L) * d.cover[cv] * dbToGain(d.trimDb) * (sc['rain_' + k] != null ? sc['rain_' + k] : 1); }
    for (const k in MIX.windLayers) { const d = MIX.windLayers[k]; g['wind_' + k] = interp(d.gain, wp) * d.cover[cv] * dbToGain(d.trimDb) * (sc['wind_' + k] != null ? sc['wind_' + k] : 1); }
    const dr = (drip || 0) * Math.max(0, 1 - Math.min(1, L));  // 비가 오는 동안은 빗소리에 묻히므로 0, 그치면 살아남
    for (const k in MIX.dripLayers) { const d = MIX.dripLayers[k]; g['drip_' + k] = dr * d.gain * d.cover[cv] * dbToGain(d.trimDb) * (sc['drip_' + k] != null ? sc['drip_' + k] : 1); }
    const dir = Math.max(-1, Math.min(1, state.windDir || 0));
    return { gains: g, windCut: interp(MIX.windCutoffHz, wp), windPan: MIX.windPanMax * dir, coverLp: MIX.cover[cv].lpHz, coverGain: MIX.cover[cv].busGain, level: L, wind: state.wind || 0 };
  }
  /** 자동 물방울: 비가 L0>0 에서 0 으로 그친 시각 t0 → 시작 양 */
  function dripStartAfterRain(L0) { return interp(MIX.drip.startAfterRain, L0); }
  /** 동물 한 번: 거리(m)와 비 세기(0~3) → 크기·고역 컷·먼소리 파일 여부. render_rain_mix.py 와 같은 식 */
  function animalParams(kind, distance, level) {
    const A = MIX.animals, K = A.kinds[kind]; if (!K) return null;
    const d = Math.max(0, Math.min(A.maxM, +distance || A.refM));
    const gDist = A.refM / (A.refM + A.rolloff * (Math.max(d, A.refM) - A.refM));      // WebAudio inverse 거리 모델
    const soft = interpPts(A.floorFar.map(p => p[0]), A.floorFar.map(p => p[1]), d);   // 멀면 밑바닥도 조금 낮춤
    const floor = interp(A.floorGain, Math.max(0, Math.min(3, level || 0))) * soft;   // 빗소리에 묻히지 않는 최소 크기
    const t = Math.max(0, Math.min(1, Math.log(Math.max(d, A.lpNearM) / A.lpNearM) / Math.log(A.lpFarM / A.lpNearM)));
    const lpHz = A.lpNearHz * Math.pow(A.lpFarHz / A.lpNearHz, t);                    // 멀수록 고역 감쇠(로그 보간)
    return { gain: K.gain * Math.max(gDist, floor), gDist, floor, lpHz, far: d >= A.farFileM, d };
  }
  function animalTrim(rmsDb) { const A = MIX.animals; return dbToGain(Math.min(A.maxTrimDb, A.nominalDb - rmsDb)); }
  /** 동물 울음 예산 관리(순수, 시계는 밖에서 넣음). 안드로이드판도 같은 식으로 옮겨 쓴다 */
  function makeAnimalPlanner(rng) {
    const B = ANIMAL_BUDGET;
    return {
      r: rng, log: [], busyUntil: -1e9, gateT: -1e9, raining: false, nextTry: null, next: {}, last: {}, lastKind: null,
      /** 비 세기 변화: 가랑비 이상으로 막 바뀌면 첫 울음 허용 시각을 15~30초 뒤로 */
      rain(now, level) {
        const on = level >= MIX.animals.autoRainMin;
        if (on && !this.raining) { const f = B.firstAfterRainS; this.gateT = now + f[0] + this.r() * (f[1] - f[0]); this.nextTry = this.gateT; }
        this.raining = on;
      },
      /** 지금 시각에서 1분 창에 걸친 울음 길이 합(끝이 now-W 보다 뒤인 것 전부, 보수적으로 전체 길이) */
      windowSum(now) { let s = 0; for (const e of this.log) if (e.t + e.d > now - B.windowS) s += e.d; return s; },
      /** 거절 이유 또는 null */
      check(now, d) {
        if (now < this.gateT) return 'firstAfterRain';
        if (B.oneAtATime && now < this.busyUntil) return 'busy';
        if (now < this.busyUntil + B.minRestS) return 'rest';
        if (this.windowSum(now) + d > B.maxSumS + 1e-9) return 'budget';
        return null;
      },
      commit(now, d, kind) {
        this.log.push({ t: now, d, kind }); this.busyUntil = Math.max(this.busyUntil, now + d); this.lastKind = kind;
        this.log = this.log.filter(e => e.t + e.d > now - 2 * B.windowS);
      },
      /** 예산이 d 초를 받아들일 수 있게 되는 가장 이른 시각 */
      freeAt(now, d) {
        const ends = this.log.map(e => ({ x: e.t + e.d + B.windowS, d: e.d })).filter(e => e.x > now).sort((a, b) => a.x - b.x);
        let s = this.windowSum(now); if (s + d <= B.maxSumS) return now;
        for (const e of ends) { s -= e.d; if (s + d <= B.maxSumS + 1e-9) return e.x; }
        return now + B.windowS;
      },
      /** 다음 자동 시도 시각: 쉼이 끝난 뒤 랜덤(지수 분포). 1분 합이 minSumS 밑이면 평균 간격을 boostUnderMin 배 줄임 */
      wait(now) {
        const base = Math.max(now, this.busyUntil + B.minRestS, this.gateT);
        const mean = B.meanGapS / (this.windowSum(base) < B.minSumS ? B.boostUnderMin : 1);
        return base + -Math.log(1 - this.r()) * mean;
      }
    };
  }
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // ---------- 볼륨: 게임 효과음 설정 읽기 전용 ----------
  function readSfxVolume() {
    try {
      const S = root.SND;
      if (S && S.vol && typeof S.vol.sfx === 'number') {
        if (root.AUD && root.AUD.on === false) return 0;
        if (S.on === false) return 0;
        return Math.max(0, Math.min(1, S.vol.sfx));
      }
    } catch (e) { }
    try {
      const ls = root.localStorage; if (!ls) return 0.5;
      if (ls.getItem('joseon-sound') === 'off') return 0;
      const v = JSON.parse(ls.getItem('joseon-vol') || 'null');
      if (v && typeof v.sfx === 'number') return Math.max(0, Math.min(1, v.sfx));
    } catch (e) { }
    return 0.5; // audio.js 기본값 SND.vol.sfx=0.5 와 같음
  }

  function layerFiles() {
    const files = {};
    for (const k in MIX.rainLayers) files['rain_' + k] = MIX.rainLayers[k].file;
    for (const k in MIX.windLayers) files['wind_' + k] = MIX.windLayers[k].file;
    for (const k in MIX.dripLayers) files['drip_' + k] = MIX.dripLayers[k].file;
    return files;
  }

  const WS = {
    MIX, ANIMAL_BUDGET, makeAnimalPlanner, targets, interp, gustFactor, readSfxVolume, rainLevel, dripAmount, dripStartAfterRain, animalParams,
    _ap: null, _animalAuto: null, _animalTimer: null, lastAnimalReject: null,
    ctx: null, nodes: null, buffers: {}, missing: [], state: { rain: 'none', wind: 0, windDir: 0, cover: 'open', drip: null },
    running: false, opts: {}, _thunderTimer: null, _gustTimer: null, _rng: Math.random, _lastLevel: 0,

    /** opts: {base, ctx, destination, volume(고정 시험용), seed, thunder:true, layerScale:{레이어키:배수}} */
    init(opts) {
      this.opts = Object.assign({ base: 'snd/weather1210/', thunder: true }, opts || {});
      if (this.opts.seed != null) this._rng = mulberry32(this.opts.seed);
      // 동물 울음 시점 랜덤: animalSeed(없으면 seed)로 고정 가능, 둘 다 없으면 Math.random
      const as = this.opts.animalSeed != null ? this.opts.animalSeed : this.opts.seed;
      this._ap = makeAnimalPlanner(as != null ? mulberry32((as ^ 0xA11A1) >>> 0) : Math.random);
      if (this.opts.ctx) this.ctx = this.opts.ctx;
      return this;
    },
    _ensureCtx() {
      if (!this.ctx) { const AC = root.AudioContext || root.webkitAudioContext; if (!AC) return null; this.ctx = new AC(); }
      if (!this.nodes) this._build(this.ctx, this.opts.destination || this.ctx.destination);
      return this.ctx;
    },
    async load(ctx) {
      ctx = ctx || this._ensureCtx(); if (!ctx) return;
      const files = layerFiles();
      MIX.thunder.files.forEach((f, i) => files['thunder_' + i] = f);
      for (const kind in MIX.animals.kinds) MIX.animals.kinds[kind].files.forEach((f, i) => files['animal_' + kind + '_' + i] = MIX.animals.dir + f[0]);
      if (this.opts.only === 'animals') for (const k of Object.keys(files)) if (k.indexOf('animal_') !== 0) delete files[k];   // 동물만 불러오기(안드로이드판 rainfx1210용)
      const jobs = Object.keys(files).map(async (key) => {
        if (this.buffers[key]) return;
        try {
          const r = await fetch(this.opts.base + files[key]); if (!r.ok) throw new Error(r.status);
          const ab = await r.arrayBuffer();
          this.buffers[key] = await new Promise((ok, no) => { const p = ctx.decodeAudioData(ab, ok, no); if (p && p.then) p.then(ok, no); });
        } catch (e) {
          this.buffers[key] = null; this.missing.push(files[key]);   // 합성으로 메우지 않음
          if (root.console) console.warn('[weather_sound1210] 소리 파일 없음:', files[key]);
        }
      });
      await Promise.all(jobs);
      if (this.nodes) this._attachSources(ctx);
    },
    /** 그래프: 레이어(gain) → rainBus / windBus(lowpass+gain+pan) / dripBus → coverLP → master(0에서 시작) → dest */
    _build(ctx, dest) {
      const n = { layers: {}, src: {} };
      n.master = ctx.createGain(); n.master.gain.value = 0;
      n.coverLp = ctx.createBiquadFilter(); n.coverLp.type = 'lowpass'; n.coverLp.frequency.value = MIX.cover.open.lpHz; n.coverLp.Q.value = 0.5;
      n.coverGain = ctx.createGain(); n.coverGain.gain.value = 1;
      n.rainBus = ctx.createGain(); n.dripBus = ctx.createGain(); n.thunderBus = ctx.createGain();
      n.windBus = ctx.createGain(); n.windLp = ctx.createBiquadFilter(); n.windLp.type = 'lowpass'; n.windLp.frequency.value = 300; n.windLp.Q.value = 0.7;
      n.windPan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      n.rainBus.connect(n.coverLp); n.dripBus.connect(n.coverLp); n.thunderBus.connect(n.coverLp);
      n.windBus.connect(n.windLp);
      if (n.windPan) { n.windLp.connect(n.windPan); n.windPan.connect(n.coverLp); } else n.windLp.connect(n.coverLp);
      n.coverLp.connect(n.coverGain); n.coverGain.connect(n.master); n.master.connect(dest);
      n.animalBus = ctx.createGain(); n.animalBus.connect(n.master);   // 동물은 머리 위 가림(coverLp)을 거치지 않음, 효과음 볼륨(master)은 따름
      const files = layerFiles();
      for (const key in files) {
        const g = ctx.createGain(); g.gain.value = 0;
        g.connect(key.indexOf('rain_') === 0 ? n.rainBus : key.indexOf('wind_') === 0 ? n.windBus : n.dripBus);
        n.layers[key] = g;
      }
      this.nodes = n; this.ctx = ctx;
      return n;
    },
    _attachSources(ctx) {
      const n = this.nodes;
      Object.keys(n.layers).forEach((key, idx) => {
        if (n.src[key] || !this.buffers[key]) return;
        const s = ctx.createBufferSource(); s.buffer = this.buffers[key]; s.loop = true;
        s.connect(n.layers[key]);
        // 레이어마다 시작 위치를 어긋나게 해 같은 박자로 겹치지 않게
        s.start(ctx.currentTime, (idx * 3.7) % Math.max(0.1, s.buffer.duration));
        n.src[key] = s;
      });
    },
    /** 상태를 when(초) 시점 목표로 부드럽게 옮긴다. 물방울은 자동(비 그침 감지) 또는 수동 */
    _apply(when) {
      const n = this.nodes; if (!n) return;
      const tc = (this.opts.smoothS || MIX.smoothS) / 3, L = rainLevel(this.state.rain);
      const manual = dripAmount(this.state.drip);
      const T = targets(this.state, manual != null ? manual : 1, this.opts.layerScale);
      for (const k in T.gains) {
        const p = n.layers[k].gain;
        if (k.indexOf('drip_') === 0 && manual == null) {
          // 자동: 비가 막 그쳤으면 시작 양에서 holdS 뒤 decayS 시간상수로 줄어듦. 비가 오면 0.
          if (L === 0 && this._lastLevel > 0) {
            const a = dripStartAfterRain(this._lastLevel);
            p.cancelScheduledValues(when); p.setTargetAtTime(T.gains[k] * a, when, 0.4); p.setTargetAtTime(0, when + MIX.drip.holdS, MIX.drip.decayS);
          } else if (L > 0) { p.cancelScheduledValues(when); p.setTargetAtTime(0, when, tc); }
          else { /* 계속 그친 상태: 가림이 바뀌면 현재 감쇠 비율을 유지하며 목표만 옮김 */
            const a = dripStartAfterRain(this._dripFrom || 0) * Math.exp(-Math.max(0, when - (this._dripT || 0) - MIX.drip.holdS) / MIX.drip.decayS);
            p.cancelScheduledValues(when); p.setTargetAtTime(T.gains[k] * a, when, tc); p.setTargetAtTime(0, when + 2, MIX.drip.decayS);
          }
        } else { p.cancelScheduledValues(when); p.setTargetAtTime(T.gains[k], when, tc); }
      }
      this._planner().rain(when, L);
      if (L === 0 && this._lastLevel > 0) { this._dripFrom = this._lastLevel; this._dripT = when; }
      this._lastLevel = L;
      n.windLp.frequency.setTargetAtTime(T.windCut, when, tc);
      if (n.windPan) n.windPan.pan.setTargetAtTime(T.windPan, when, tc);
      n.coverLp.frequency.setTargetAtTime(T.coverLp, when, tc);
      n.coverGain.gain.setTargetAtTime(T.coverGain, when, tc);
    },
    _volume() { return (this.opts.volume != null ? this.opts.volume : readSfxVolume()) * MIX.master; },
    refreshVolume() { if (this.nodes && this.running) this.nodes.master.gain.setTargetAtTime(this._volume(), this.ctx.currentTime, 0.3); },

    async start() {
      const ctx = this._ensureCtx(); if (!ctx) return;
      if (ctx.state === 'suspended' && ctx.resume) { try { await ctx.resume(); } catch (e) { } }
      await this.load(ctx);
      this.running = true; this._apply(ctx.currentTime);
      this.nodes.master.gain.setTargetAtTime(this._volume(), ctx.currentTime, 0.8); // 0에서 서서히
      this._gustLoop(); this._thunderLoop();
    },
    stop() {
      this.running = false; clearTimeout(this._thunderTimer); clearInterval(this._gustTimer);
      if (this.nodes) this.nodes.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.4);
    },
    setRain(v) { this.state.rain = v; if (this.running) this._apply(this.ctx.currentTime); return this; },
    setWind(w, dir) { this.state.wind = Math.max(0, Math.min(1, +w || 0)); if (dir != null) this.state.windDir = Math.max(-1, Math.min(1, +dir || 0)); if (this.running) this._apply(this.ctx.currentTime); return this; },
    setCover(c) { this.state.cover = MIX.cover[c] ? c : 'open'; if (this.running) this._apply(this.ctx.currentTime); return this; },
    setDrip(v) { this.state.drip = v; if (this.running) this._apply(this.ctx.currentTime); return this; },
    setWeather(o) {
      o = Object.assign({}, o || {});
      if (o.underTree != null && o.cover == null) o.cover = o.underTree ? 'tree' : 'open';
      if (o.dripRate != null && o.drip === undefined) o.drip = o.dripRate;
      for (const k of ['rain', 'wind', 'windDir', 'cover', 'drip']) if (o[k] !== undefined) this.state[k] = o[k];
      if (this.running) this._apply(this.ctx.currentTime); return this;
    },

    _gustLoop() {   // 실시간: 0.25초마다 바람 버스에 돌풍 곱 적용
      clearInterval(this._gustTimer);
      this._gustTimer = setInterval(() => {
        if (!this.running || !this.nodes) return;
        const t = this.ctx.currentTime, w = this.state.wind || 0, gf = gustFactor(t, w), T = targets(this.state, 0);
        this.nodes.windBus.gain.setTargetAtTime(gf, t, 0.15);
        this.nodes.windLp.frequency.setTargetAtTime(T.windCut * (1 + MIX.gust.cutDepth * (gf - 1)), t, 0.15);
      }, 250);
    },
    _thunderGap(level) {
      const m = interp(MIX.thunder.meanGapS, level); if (!m) return null;
      return Math.max(MIX.thunder.minGapS, -Math.log(1 - this._rng()) * m);
    },
    _thunderLoop() {
      clearTimeout(this._thunderTimer);
      if (!this.running || this.opts.thunder === false) return;
      const gap = this._thunderGap(rainLevel(this.state.rain));
      this._thunderTimer = setTimeout(() => { if (rainLevel(this.state.rain) >= 2) this.thunderNow(); this._thunderLoop(); }, (gap || 10) * 1000);
    },
    /** 천둥 한 번. when 생략 시 지금. 멀면(far) 저역만 남김 */
    thunderNow(when, pick, gain, far) {
      const ctx = this.ctx, n = this.nodes; if (!ctx || !n) return;
      const ids = MIX.thunder.files.map((f, i) => 'thunder_' + i).filter(k => this.buffers[k]); if (!ids.length) return;
      const r = this._rng;
      const key = pick != null ? 'thunder_' + (pick % MIX.thunder.files.length) : ids[Math.floor(r() * ids.length)];
      if (!this.buffers[key]) return;
      const g = ctx.createGain(); g.gain.value = gain != null ? gain : MIX.thunder.gain[0] + r() * (MIX.thunder.gain[1] - MIX.thunder.gain[0]);
      const s = ctx.createBufferSource(); s.buffer = this.buffers[key];
      if (far == null ? r() < 0.4 : far) { const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = MIX.thunder.farLpHz; s.connect(lp); lp.connect(g); } else s.connect(g);
      g.connect(n.thunderBus); s.start(when != null ? when : ctx.currentTime);
    },

    _planner() { if (!this._ap) this._ap = makeAnimalPlanner(this._rng); return this._ap; },
    /** 울음 한 번을 정한다(소리 없음): 파일·속도·길이 고르고 ANIMAL_BUDGET·종류별 쿨다운 확인 후 기록.
     *  반환 {ok:true, kind, idx, rate, d, P} 또는 {ok:false, reason} */
    _animalDecide(kind, distance, now, opt) {
      opt = opt || {}; const K = MIX.animals.kinds[kind], ap = this._planner(), r = ap.r;
      if (!K) return { ok: false, reason: 'kind' };
      if (!opt.force && ap.next[kind] != null && now < ap.next[kind]) return { ok: false, reason: 'cooldown' };
      const P = animalParams(kind, distance, opt.level != null ? opt.level : rainLevel(this.state.rain));
      const has = (i) => this._virtual || !!this.buffers['animal_' + kind + '_' + i];
      let idx = opt.pick;
      if (idx == null) {   // 먼 곳이면 먼소리 파일을 먼저, 같은 파일 연달아 안 씀
        let cand = K.files.map((f, i) => i).filter(i => !!K.files[i][1] === P.far && has(i));
        if (!cand.length) cand = K.files.map((f, i) => i).filter(has);
        if (cand.length > 1) cand = cand.filter(i => i !== ap.last[kind]);
        if (!cand.length) return { ok: false, reason: 'nofile' };
        idx = cand[Math.floor(r() * cand.length)];
      }
      if (!has(idx)) return { ok: false, reason: 'nofile' };
      const buf = this.buffers['animal_' + kind + '_' + idx];
      const rate = opt.rate != null ? opt.rate : 1 + (r() * 2 - 1) * MIX.animals.rateJitter;
      const d = (buf ? buf.duration : K.files[idx][3]) / rate;
      if (!opt.force) { const why = ap.check(now, d); if (why) return { ok: false, reason: why, d }; }
      ap.commit(now, d, kind);
      const cd = K.cooldownS; ap.next[kind] = now + d + cd[0] + r() * (cd[1] - cd[0]); ap.last[kind] = idx;
      return { ok: true, kind, idx, rate, d, P };
    },
    /** 동물 울음 한 번. kind: cow|horse|dog|chicken|pig, distance(m).
     *  opt: {when, pick(파일번호), rate(재생속도), force(예산·쿨다운 무시), pan(-1~1), level(비 세기 덮어쓰기)}
     *  예산(ANIMAL_BUDGET)·쿨다운에 걸리면 false(이유는 lastAnimalReject). 거리에 따라 작아지고 고역이 깎이며, 비 세기 밑바닥 밑으로는 안 내려감 */
    playAnimal(kind, distance, opt) {
      opt = opt || {}; const ctx = this.ctx, n = this.nodes;
      if (!ctx || !n || !MIX.animals.kinds[kind]) return false;
      const now = opt.when != null ? opt.when : ctx.currentTime;
      const D = this._animalDecide(kind, distance, now, opt);
      if (!D.ok) { this.lastAnimalReject = { kind, at: now, reason: D.reason, d: D.d }; return false; }
      const K = MIX.animals.kinds[kind], P = D.P, buf = this.buffers['animal_' + kind + '_' + D.idx];
      const s = ctx.createBufferSource(); s.buffer = buf; s.playbackRate.value = D.rate;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = P.lpHz; lp.Q.value = 0;
      const g = ctx.createGain(); g.gain.value = P.gain * animalTrim(K.files[D.idx][2]);
      s.connect(lp); lp.connect(g);
      if (opt.pan != null && ctx.createStereoPanner) { const pn = ctx.createStereoPanner(); pn.pan.value = opt.pan; g.connect(pn); pn.connect(n.animalBus); } else g.connect(n.animalBus);
      s.start(now);
      return { kind, file: K.files[D.idx][0], pick: D.idx, rate: D.rate, dur: D.d, gain: g.gain.value, lpHz: P.lpHz, floor: P.floor, gDist: P.gDist, at: now };
    },
    /** 자동 한 걸음(실시간·가상 시계 공통). cfg={kind:거리}. play(kind,dist,now) → 결과 객체 또는 false.
     *  반환: 다음에 다시 부를 시각 */
    _animalAutoStep(now, cfg, play) {
      const ap = this._planner(), r = ap.r, B = ANIMAL_BUDGET;
      if (!ap.raining) return now + 1;
      if (ap.nextTry != null && now < ap.nextTry - 1e-9) return ap.nextTry;
      let kinds = Object.keys(cfg).filter(k => cfg[k] != null && MIX.animals.kinds[k] && !(ap.next[k] > now));
      if (kinds.length > 1) kinds = kinds.filter(k => k !== ap.lastKind);   // 같은 동물 연달아 안 씀
      if (!kinds.length) { const ks = Object.keys(cfg).filter(k => ap.next[k] != null); ap.nextTry = ks.length ? Math.min.apply(null, ks.map(k => ap.next[k])) : now + 1; return ap.nextTry; }
      const kind = kinds[Math.floor(r() * kinds.length)];
      const res = play(kind, cfg[kind], now);
      if (res) ap.nextTry = ap.wait(now);
      else {
        const why = this.lastAnimalReject && this.lastAnimalReject.reason, d = this.lastAnimalReject && this.lastAnimalReject.d;
        ap.nextTry = why === 'budget' ? ap.freeAt(now, d || 2) + r() * B.retryJitterS : why === 'firstAfterRain' ? ap.gateT : ap.wait(now);
      }
      return ap.nextTry;
    },
    /** 자동: 비 올 때 가끔 울게 한다. cfg={cow:거리m, dog:거리m, ...} 또는 null(끔).
     *  모든 동물이 ANIMAL_BUDGET 하나를 나눠 쓰고, 한 번에 한 마리만 운다. 비 세기 autoRainMin(가랑비) 이상일 때만 */
    setAnimals(cfg) {
      clearTimeout(this._animalTimer); this._animalAuto = cfg || null; if (!cfg) return this;
      const loop = () => {
        if (!this._animalAuto) return;
        const now = this.ctx ? this.ctx.currentTime : 0;
        const nextT = this.running ? this._animalAutoStep(now, this._animalAuto, (k, d, t) => this.playAnimal(k, d, { when: t })) : now + 1;
        this._animalTimer = setTimeout(loop, Math.max(0.25, Math.min(5, nextT - now)) * 1000);   // 최대 5초마다 다시 봄(비 변화 반영)
      };
      this._animalTimer = setTimeout(loop, 250);
      return this;
    },
    /** 가상 시계 계획(소리 0): timeline 의 비 세기에 따라 자동 울음 시각·길이를 계산한다.
     *  반환 [{t, kind, pick, rate, d, distance}] + .rejects. setAnimals 와 같은 함수(_animalAutoStep)를 쓴다 */
    planAnimals({ duration, timeline, animals, seed = 1210 }) {
      const sub = Object.create(WS); sub._virtual = true; sub.buffers = {}; sub.state = { rain: 'none' };
      sub._ap = makeAnimalPlanner(mulberry32((seed ^ 0xA11A1) >>> 0)); sub.lastAnimalReject = null;
      const ev = (timeline || []).slice().sort((a, b) => a.t - b.t); let ei = 0;
      const out = []; out.rejects = [];
      const play = (kind, dist, t) => {
        const D = sub._animalDecide(kind, dist, t, {});
        if (!D.ok) { sub.lastAnimalReject = { kind, at: t, reason: D.reason, d: D.d }; out.rejects.push(sub.lastAnimalReject); return false; }
        const o = { t: +t.toFixed(3), kind, pick: D.idx, rate: +D.rate.toFixed(4), d: +D.d.toFixed(3), distance: dist, file: MIX.animals.kinds[kind].files[D.idx][0] };
        out.push(o); return o;
      };
      let t = 0;
      while (t < duration) {
        while (ei < ev.length && ev[ei].t <= t + 1e-9) { if (ev[ei].rain !== undefined) { sub.state.rain = ev[ei].rain; sub._ap.rain(ev[ei].t, rainLevel(ev[ei].rain)); } ei++; }
        let nx = sub._animalAutoStep(t, animals, play);
        if (ei < ev.length) nx = Math.min(nx, ev[ei].t);
        t = Math.max(nx, t + 1e-3);
      }
      return Object.assign(out.filter(o => o.t < duration), { rejects: out.rejects });
    },

    /** 시험·녹음용: OfflineAudioContext 로 타임라인을 그린다.
     *  timeline=[{t,rain,wind,windDir,cover,underTree,dripRate,thunder:[초..]}], 반환 AudioBuffer(.missing = 못 찾은 파일) */
    async renderOffline({ timeline, duration, sampleRate = 44100, volume = 1, seed = 1210, base, layerScale, smoothS, animals, autoAnimals, animalSeed, layersOff }) {
      const OAC = root.OfflineAudioContext || root.webkitOfflineAudioContext;
      const ctx = new OAC(2, Math.ceil(duration * sampleRate), sampleRate);
      const sub = Object.create(WS); sub.buffers = {}; sub.missing = []; sub.nodes = null; sub._lastLevel = 0;
      sub.state = { rain: 'none', wind: 0, windDir: 0, cover: 'open', drip: null }; sub._ap = null;
      sub.init({ base: base || this.opts.base || 'snd/weather1210/', volume, seed, thunder: false, layerScale, smoothS });
      sub._build(ctx, ctx.destination); await sub.load(ctx);
      sub.running = true;
      const ev = timeline.slice().sort((a, b) => a.t - b.t);
      const norm = (e) => { const o = Object.assign({}, e); if (o.underTree != null && o.cover == null) o.cover = o.underTree ? 'tree' : 'open'; if (o.dripRate != null && o.drip === undefined) o.drip = o.dripRate; return o; };
      for (const e0 of ev) {
        const e = norm(e0);
        for (const k of ['rain', 'wind', 'windDir', 'cover', 'drip']) if (e[k] !== undefined) sub.state[k] = e[k];
        sub._apply(e.t);
        (e.thunder || []).forEach((tt, i) => sub.thunderNow(e.t + tt, i, 0.8, false));
      }
      // 돌풍: 0.25초 간격으로 같은 식을 미리 깔아 둔다
      let st = { rain: 'none', wind: 0, cover: 'open' }, ei = 0;
      for (let t = 0; t < duration; t += 0.25) {
        while (ei < ev.length && ev[ei].t <= t) { const e = norm(ev[ei]); for (const k of ['rain', 'wind', 'cover']) if (e[k] != null) st[k] = e[k]; ei++; }
        const gf = gustFactor(t, st.wind || 0), T = targets(st, 0);
        sub.nodes.windBus.gain.setTargetAtTime(gf, t, 0.15);
        sub.nodes.windLp.frequency.setTargetAtTime(T.windCut * (1 + MIX.gust.cutDepth * (gf - 1)), t, 0.15);
      }
      // 동물: [{t, kind, distance, pick, rate, pan}] — 그 시각의 비 세기로 밑바닥 계산
      const levelAt = (t) => { let L = 0; for (const e of ev) { if (e.t > t) break; if (e.rain != null) L = rainLevel(e.rain); } return L; };
      sub.animalLog = [];
      // autoAnimals={cow:60,...}: 가상 시계 계획(planAnimals)을 그대로 그린다 — 실시간 setAnimals 와 같은 예산 규칙
      let plan = null;
      if (autoAnimals) { plan = WS.planAnimals({ duration, timeline, animals: autoAnimals, seed: animalSeed != null ? animalSeed : seed }); animals = (animals || []).concat(plan); }
      for (const a of (animals || [])) sub.animalLog.push(sub.playAnimal(a.kind, a.distance, { when: a.t, pick: a.pick != null ? a.pick : 0, rate: a.rate != null ? a.rate : 1, force: true, pan: a.pan, level: levelAt(a.t) }));
      if (layersOff) { for (const k in sub.nodes.layers) { sub.nodes.layers[k].gain.cancelScheduledValues(0); sub.nodes.layers[k].gain.setValueAtTime(0, 0); } }
      sub.nodes.master.gain.setValueAtTime(0, 0);
      sub.nodes.master.gain.setTargetAtTime(volume * MIX.master, 0, 0.05);
      const buf = await ctx.startRendering();
      buf.missing = sub.missing.slice(); buf.animalLog = sub.animalLog; buf.animalPlan = plan;
      return buf;
    }
  };
  root.WeatherSound = WS;
  if (typeof module !== 'undefined' && module.exports) module.exports = WS;
})(typeof window !== 'undefined' ? window : globalThis);
