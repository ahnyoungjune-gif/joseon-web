/* town3d_npc.js (1123e) — 고을 3D 화면(town3d.js) 행인에 npcday.js 일과표·날씨를 붙임.
   town3d.js 에는 걸이 4곳만 넣음: t3NpcSetup(빌드 끝), t3NpcTick(매 프레임), t3NpcSpot(다음 목적지), t3NpcArrive(도착).
   npcday.js 가 없으면 아무것도 안 하고 원래처럼 무작위로 걷는다. */
(function () {
  'use strict';
  // ---- 숫자 ----
  const C = {
    MIN_PER_SEC: 2,        // 현실 1초 = 고을 시각 2분 → 하루 12분
    START_HOUR: 9,         // 고을에 들어갈 때 시각
    RAIN_P: [0.15, 0.35, 0.2, 0.1], // 계절(봄·여름·가을·겨울)마다 비/눈 확률
    STORM_P: 0.25,         // 비 오는 날 중 폭풍 비율
    SPOT_JIT: 3,           // 목적지 둘레 흩어짐(m)
    HUD_EVERY: 1,          // 시각 표시 갱신 간격(초)
    EDGE: 0.85,            // 논밭·산은 고을 끝(반지름 비율)
  };
  // 생김새 → 직업 (town3d PEOPLE3)
  const LOOK_JOB = { p_yangban: '선비', p_porter: '보부상', p_woman: '과부', p_police: '포졸', p_merchant: '상인', p_monk: '승려', p_gisaeng: '기생', p_child: '' };
  // 장소 키 → 고을 건물 id (앞에 있는 것부터)
  const PLACE_B = {
    market: ['market', 'store', 'snack', 'conv'], office: ['gwana', 'police'], inn: ['tavern'], school: ['school', 'academy', 'langsch'],
    forge: ['smith', 'metalworks', 'workshop'], workshop: ['workshop', 'clothworks', 'smith'], shore: ['port'], hill: ['hunt'],
    gibang: ['theater', 'tavern'], clinic: ['hospital', 'pharmacy'], temple: [], shrine: [], field: ['myfarm', 'ranch'],
  };
  const INDOOR_ACT = new Set(['sleep', 'shelter']); // 도착하면 집 안으로 들어가 안 보이게
  const WX_TXT = { clear: '맑음', rain: '비', storm: '폭풍', snow: '눈' };

  let clock = C.START_HOUR, hudT = 0, weather = 'clear', hud = null, npcs = [];

  function pickWeather(season) {
    const p = C.RAIN_P[season] != null ? C.RAIN_P[season] : 0.15;
    if (Math.random() >= p) return 'clear';
    if (season === 3) return 'snow';
    return Math.random() < C.STORM_P ? 'storm' : 'rain';
  }
  function bldDoors(ids) {
    const out = []; if (!T3 || !T3.blds) return out;
    for (const id of ids) for (const B of T3.blds) if (B.id === id) out.push(B.door);
    return out;
  }
  function edgeSpot(seed) {
    const half = (T3.cur && T3.cur.half) || 40, a = seed * 2.399963, r = half * C.EDGE;
    return [Math.cos(a) * r, Math.sin(a) * r];
  }
  // 장소 키 → 좌표 (그 NPC 만의 집·일터를 정해 두고 같은 곳으로 다님)
  function spotFor(w, place) {
    w.npcSpots = w.npcSpots || {};
    if (w.npcSpots[place]) return w.npcSpots[place];
    let s = null; const id = w.npc.id;
    if (place === 'home') { const H = T3.houses || []; s = H.length ? H[id % H.length] : edgeSpot(id); }
    else if (place === 'street') s = w.spots[id % w.spots.length];
    else { const D = bldDoors(PLACE_B[place] || []); s = D.length ? D[id % D.length] : edgeSpot(id + place.length); }
    return (w.npcSpots[place] = s);
  }

  window.t3NpcSetup = function (city, season) {
    npcs = []; clock = C.START_HOUR; hudT = 0;
    if (!window.NPCDAY || !T3 || !T3.walkers) return;
    weather = gameWeather() || pickWeather(season | 0);
    if (typeof nowHour === 'function') { try { clock = nowHour() % 24; } catch (e) { } }
    NPCDAY.reset(); NPCDAY.setClock(clock); NPCDAY.setWeather(weather);
    let k = 0;
    for (const w of T3.walkers) { if (w.boat || !w.c) continue; w.npc = { id: k++, job: LOOK_JOB[w.look] || '' }; npcs.push(w.npc); w.npcW = w; }
    if (!hud && T3.hud) { hud = document.createElement('div'); hud.className = 't3-clock'; hud.style.cssText = 'position:absolute;right:12px;top:10px;color:#fff;font:600 14px sans-serif;text-shadow:0 1px 3px #000;pointer-events:none'; T3.hud.appendChild(hud); }
    applyPlan();
  };
  function applyPlan() {
    NPCDAY.tick(npcs.map(n => { const w = T3.walkers.find(x => x.npc === n); if (w) { n.x = w.c.position.x; n.z = w.c.position.z; } return n; }), (npc, place, act) => {
      const w = T3.walkers.find(x => x.npc === npc); if (!w) return;
      w.dest = spotFor(w, place); w.act = act; w.path = null; w.tg = null; w.wait = Math.random() * 2; // 출발 어긋나게
      if (!INDOOR_ACT.has(act)) w.c.visible = true;
    });
  }
  // 게임에 시각·날씨가 있으면 그것을 따른다 (world2.js nowHour·wxNow). 없을 때만 자체 시계.
  const WX_MAP = { clear: 'clear', cloud: 'clear', rain: 'rain', jang: 'rain', storm: 'storm', typhoon: 'storm', snow: 'snow', blizzard: 'storm' };
  function gameWeather() { try { return typeof wxNow === 'function' ? (WX_MAP[wxNow().k] || 'clear') : null; } catch (e) { return null; } }
  window.t3NpcTick = function (dt) {
    if (!window.NPCDAY || !npcs.length) return;
    const before = Math.floor(clock);
    if (typeof nowHour === 'function') { try { clock = nowHour() % 24; } catch (e) { clock = (clock + dt * C.MIN_PER_SEC / 60) % 24; } }
    else clock = (clock + dt * C.MIN_PER_SEC / 60) % 24;
    const gw = gameWeather(); if (gw && gw !== weather) { weather = gw; NPCDAY.setWeather(gw); applyPlan(); }
    NPCDAY.setClock(clock);
    if (Math.floor(clock) !== before) applyPlan(); // 정시마다만 일과 확인 (바뀐 NPC 만 움직임)
    hudT -= dt; if (hud && hudT <= 0) { hudT = C.HUD_EVERY; const h = Math.floor(clock), m = Math.floor((clock - h) * 60); hud.textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} · ${WX_TXT[weather] || ''}`; }
  };
  window.t3NpcSpot = function (w) {
    if (!w || !w.dest) return null;
    if (INDOOR_ACT.has(w.act) && !w.c.visible) return null; // 집 안: 안 움직임
    return [w.dest[0] + (Math.random() - 0.5) * C.SPOT_JIT, w.dest[1] + (Math.random() - 0.5) * C.SPOT_JIT];
  };
  window.t3NpcArrive = function (w) {
    if (!w || !w.dest) return;
    if (INDOOR_ACT.has(w.act) && Math.hypot(w.c.position.x - w.dest[0], w.c.position.z - w.dest[1]) < C.SPOT_JIT) { w.c.visible = false; w.wait = 1e9; } // 들어감 (다음 일과 때 applyPlan 이 wait 을 다시 정함)
  };
  window.t3NpcSetWeather = function (wx) { if (!window.NPCDAY || !WX_TXT[wx]) return; weather = wx; NPCDAY.setWeather(wx); applyPlan(); }; // 시험용
  window.t3NpcSetClock = function (h) { if (!window.NPCDAY || typeof h !== 'number') return; clock = ((h % 24) + 24) % 24; NPCDAY.setClock(clock); applyPlan(); }; // 시험용
})();
