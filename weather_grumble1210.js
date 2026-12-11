/* weather_grumble1210.js — 날씨 나쁠 때 병사 투덜거림 (설계봇1, 2026-12-10)
   오너 지시: 날씨(비·장대비·장마·눈)·병사 종류에 맞는 대사를 가끔, 그 병사 자리에서 3D 소리 + 머리 위 짧은 말풍선 자막(언어별).
   * 정중앙 날씨 알림(#toast, weather_notice1210.js)과는 별개.
   * 같은 가드: 전투 실험실 주소에 ?weather=rain|storm|snow 가 있을 때만 켜짐. 없으면 데이터도 안 불러오고 아무것도 안 함(기존 동작 불변).
   * 데이터: weather_grumble_data1210.js (build_grumble1210.js 가 병사투덜_1210 폴더에서 만듦). 목소리 파일이 없으면 무음 자리표시자(자막만).
   * 소리: 실험실 자체 AudioContext(AC)·master(음소거 설정 sndOn 따름)에만 연결, 거리·좌우는 실험실 SFX 와 같은 식. AC 가 없으면 소리 없이 자막만.
   * 전투 코드는 읽기만 한다(NU·ux·X·utype·uside·ualive·running·paused·ended·PS·camS·proj·TY·AC·master·sndOn 전역 읽기).
   규칙 값(모두 「임시」 설계 판단): 한 번에 한 명만, 끝난 뒤 전역 쿨다운 7초, 같은 병사 90초, 최근 대사 10개 반복 금지, 0.5초마다 35% 확률. */
(function (root) {
  'use strict';
  const CFG = { TICK: 0.5, CHANCE: 0.35, GLOBAL_CD: 7, SOLDIER_CD: 90, RECENT: 10, FIRST_DELAY: 6, TRIES: 8, src: '임시' };
  /* 날씨 → 대사 묶음 무게 (「임시」). mud 는 규칙 모듈이 땅을 진창으로 볼 때만(장대비 또는 장마 2일째부터) */
  const CATS = {
    clear: {},
    rain: { rain: 3, wet_weapon: 1 },
    storm: { heavy_rain: 3, rain: 1, wet_weapon: 1 },
    snow: { snow: 3, cold: 2 }
  };
  const INF_SPK = ['rookie', 'veteran', 'gruff', 'chatty', 'timid'];

  /* 병사 한 명의 화자 (같은 병사는 늘 같은 목소리) */
  function speakerOf(i, kind) { if (kind === 'cav') return 'cavalry'; let h = (i * 2654435761) >>> 0; h ^= h >>> 15; return INF_SPK[h % INF_SPK.length]; }

  /* 고르는 핵심 (DOM 없음 — node 시험용). data = WeatherGrumbleData1210, rng = () => 0~1 */
  function create(data, rng, cfg) {
    cfg = Object.assign({}, CFG, cfg || {});
    rng = rng || Math.random;
    let weather = 'clear', cats = {}, busyUntil = -1e9, nextOk = -1e9, startAt = null;
    const lastBy = new Map(), recent = [];
    function setWeather(w, o) {
      weather = CATS[w] ? w : 'clear'; cats = Object.assign({}, CATS[weather]);
      if (o && o.mud && (weather === 'rain' || weather === 'storm')) cats.mud = 1;
      return Object.keys(cats);
    }
    function linesFor(spk, kind) {
      return data.lines.filter(l => cats[l.cat] && l.spk === spk && recent.indexOf(l.id) < 0 &&
        (l.cat !== 'wet_weapon' || l.weapon === kind));
    }
    function wpick(arr) { let s = 0; for (const l of arr) s += cats[l.cat]; let r = rng() * s; for (const l of arr) { r -= cats[l.cat]; if (r <= 0) return l; } return arr[arr.length - 1]; }
    /* now: 초. soldiers: [{i, kind:'inf'|'bow'|'gun'|'cav'}] (화면 안·살아 있는 우리 편). 반환 {i, line, spk} 또는 null. 고른 뒤 begin() 으로 길이를 알려 줄 것 */
    function pick(now, soldiers) {
      if (!Object.keys(cats).length || !soldiers || !soldiers.length) return null;
      if (startAt == null) startAt = now;
      if (now - startAt < cfg.FIRST_DELAY || now < busyUntil || now < nextOk) return null;
      if (rng() >= cfg.CHANCE) return null;
      for (let t = 0; t < cfg.TRIES; t++) {
        const s = soldiers[Math.floor(rng() * soldiers.length)];
        if (now - (lastBy.has(s.i) ? lastBy.get(s.i) : -1e9) < cfg.SOLDIER_CD) continue;
        const spk = speakerOf(s.i, s.kind), pool = linesFor(spk, s.kind);
        if (!pool.length) continue;
        const line = wpick(pool);
        return { i: s.i, line, spk };
      }
      return null;
    }
    /* 재생 시작 기록: dur 초 동안 다른 말 없음, 끝나고 GLOBAL_CD */
    function begin(now, ev, dur) {
      busyUntil = now + dur; nextOk = busyUntil + cfg.GLOBAL_CD; lastBy.set(ev.i, now);
      recent.push(ev.line.id); while (recent.length > cfg.RECENT) recent.shift();
    }
    return { setWeather, pick, begin, get weather() { return weather; }, get busyUntil() { return busyUntil; }, cfg };
  }
  /* 자막 길이로 무음 자리표시자 길이(초) 추정 — 「임시」 */
  function estDur(text) { return Math.max(1.8, Math.min(4.5, 1.2 + 0.06 * String(text || '').length)); }

  const API = { create, speakerOf, estDur, CFG, CATS, version: '1210.1' };
  root.WeatherGrumble1210 = API;
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }

  /* ---------------- 브라우저 연결 (?weather= 있을 때만) ---------------- */
  if (typeof document === 'undefined' || typeof location === 'undefined') return;
  const qm = /[?&]weather=(rain|storm|snow|clear)\b/.exec(location.search);
  if (!qm) return;
  const me = document.currentScript && document.currentScript.src;
  const base = me ? me.replace(/[^\/]*$/, '') : '../';

  function langOf(T) {
    const ok = l => l && (T[l] ? l : (T[String(l).split('-')[0]] ? String(l).split('-')[0] : (/^zh/i.test(l) ? (/tw|hk|hant/i.test(l) ? 'zh-TW' : 'zh-CN') : null)));
    const h = ok(document.documentElement.lang); if (h) return h;
    const q = ok((/[?&]lang=([A-Za-z_-]+)/.exec(location.search) || [])[1]); if (q) return q;
    try { const s = ok(localStorage.getItem('tj_lang')); if (s) return s; } catch (e) { }
    return 'ko';
  }
  /* 실험실 전역 읽기 (없으면 null). 이름은 실험실 index.html 맨 위 스크립트의 것 */
  function lab() {
    try {
      /* global NU, ux, uz, X, NP, utype, uside, ualive, running, paused, ended, PS, camS, proj, TY */
      if (typeof NU === 'undefined' || typeof TY === 'undefined' || typeof proj !== 'function') return null;
      return { NU, ux, uz, X, NP, utype, uside, ualive, running, paused, ended, PS, camS, proj, TY };
    } catch (e) { return null; }
  }
  function kindOf(L, t) {
    const T = L.TY;
    if (t === T.CAV) return 'cav'; if (t === T.GUN) return 'gun'; if (t === T.BOW) return 'bow';
    if (t === T.SPEAR || t === T.SWORD || t === T.SHD || t === T.JAV || t === T.SLING) return 'inf';
    return null;   // 장수·주인공·짐승·수레 등은 투덜대지 않음
  }
  function headOf(L, i) { const o = i * L.NP * 3; return [L.X[o], L.X[o + 1], L.X[o + 2]]; }

  let bubble = null, active = null, raf = 0;
  function ensureBubble() {
    if (bubble) return bubble;
    const st = document.createElement('style'); st.id = 'wg1210css';
    st.textContent = '#wg1210{position:fixed;left:0;top:0;transform:translate(-50%,-100%);max-width:240px;padding:3px 9px;background:rgba(248,240,222,.95);color:#2a1d12;border:1px solid #8a6a3a;border-radius:9px;font-size:13px;line-height:1.35;text-align:center;pointer-events:none;z-index:8;opacity:0;transition:opacity .2s;white-space:normal}' +
      '#wg1210.on{opacity:1}#wg1210:after{content:"";position:absolute;left:50%;bottom:-6px;margin-left:-5px;border:5px solid transparent;border-bottom:0;border-top-color:#8a6a3a}';
    document.head.appendChild(st);
    bubble = document.createElement('div'); bubble.id = 'wg1210'; bubble.setAttribute('dir', 'auto'); bubble.setAttribute('aria-live', 'polite');
    document.body.appendChild(bubble); return bubble;
  }
  function follow() {
    raf = 0; if (!active) return;
    const L = lab(); const now = performance.now() / 1000;
    if (!L || now > active.end || !L.ualive[active.i]) { bubble.classList.remove('on'); active = null; return; }
    const h = headOf(L, active.i), p = L.proj(h[0], h[1] + 0.55, h[2]);
    if (!p) bubble.style.visibility = 'hidden'; else { bubble.style.visibility = ''; bubble.style.left = p[0] + 'px'; bubble.style.top = p[1] + 'px'; }
    raf = requestAnimationFrame(follow);
  }
  const bufs = {};
  function voice(path, x, z, L) {   // 실험실 SFX 와 같은 거리·좌우 식. 파일 없으면 아무 소리 없음
    try {
      /* global AC, master, sndOn */
      if (!path || typeof AC === 'undefined' || !AC || !sndOn || !master) return;
      const go = buf => {
        const c = L.camS, dx = x - c.tx, dz = z - c.tz, dd = Math.hypot(dx, dz), reach = c.dist * 1.6 + 40;
        const vol = 0.9 * Math.max(0, 1 - dd / reach) * (0.35 + 0.65 * Math.min(1, 30 / c.dist)); if (vol < 0.04) return;
        const rx = Math.cos(c.th), rz = -Math.sin(c.th), pan = Math.max(-0.85, Math.min(0.85, (dx * rx + dz * rz) / (reach * 0.5)));
        const s = AC.createBufferSource(); s.buffer = buf; const g = AC.createGain(); g.gain.value = vol; let out = g;
        if (AC.createStereoPanner) { const pn = AC.createStereoPanner(); pn.pan.value = pan; g.connect(pn); out = pn; }
        out.connect(master); s.connect(g); s.start();
      };
      if (bufs[path] instanceof AudioBuffer) return go(bufs[path]);
      if (bufs[path]) return;   // 불러오는 중 / 실패
      bufs[path] = 'loading';
      fetch(base + path).then(r => r.arrayBuffer()).then(a => AC.decodeAudioData(a)).then(b => { bufs[path] = b; go(b); }).catch(() => { bufs[path] = 'fail'; });
    } catch (e) { }
  }

  function start() {
    const D = root.WeatherGrumbleData1210; if (!D) { console.warn('[WeatherGrumble1210] 데이터 없음'); return; }
    let core = create(D, Math.random);
    const sync = () => {
      const w = (root.WeatherNotice1210 && root.WeatherNotice1210.live && root.WeatherNotice1210.live.weather) || qm[1];
      const v = root.WeatherBattle1210; const mud = !!(v && v.ground && v.ground.key === 'mud');
      if (w !== core.weather || mud !== sync.mud) { core.setWeather(w, { mud }); sync.mud = mud; }
    };
    let wasRunning = false;
    setInterval(() => {
      const L = lab(); if (!L) return;
      if (!L.running || L.paused || L.ended) { wasRunning = false; return; }
      if (!wasRunning) { wasRunning = true; core = create(D, Math.random); sync.mud = undefined; }   // 새 판: 쿨다운·첫 대기 시간 새로
      sync();
      const now = performance.now() / 1000; if (now < core.busyUntil) return;
      const c = L.camS, reach = c.dist * 1.3 + 25, sol = [];
      for (let i = 0; i < L.NU; i++) {
        if (!L.ualive[i] || L.uside[i] !== L.PS) continue;
        const k = kindOf(L, L.utype[i]); if (!k) continue;
        if (Math.hypot(L.ux[i] - c.tx, L.uz[i] - c.tz) > reach) continue;
        const h = headOf(L, i); if (!L.proj(h[0], h[1], h[2])) continue;
        sol.push({ i, kind: k });
      }
      const ev = core.pick(now, sol); if (!ev) return;
      const lang = langOf(D.text), txt = (D.text[lang] && D.text[lang][ev.line.id]) || D.text.ko[ev.line.id];
      const dur = estDur(txt);
      core.begin(now, ev, dur);
      const h = headOf(L, ev.i); voice(ev.line.voice, h[0], h[2], L);
      ensureBubble().textContent = txt; bubble.classList.add('on');
      active = { i: ev.i, end: now + dur, id: ev.line.id };
      root.WeatherGrumble1210.last = { id: ev.line.id, i: ev.i, spk: ev.spk, lang, text: txt, at: now, voiced: !!ev.line.voice };
      if (!raf) raf = requestAnimationFrame(follow);
    }, CFG.TICK * 1000);
  }
  /* 데이터는 ?weather= 일 때만 불러온다 */
  const s = document.createElement('script'); s.src = base + 'weather_grumble_data1210.js?v=1210a';
  s.onload = () => { if (document.readyState === 'complete') start(); else root.addEventListener('load', start); };
  s.onerror = () => console.warn('[WeatherGrumble1210] 데이터 파일을 못 읽음');
  document.head.appendChild(s);
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
