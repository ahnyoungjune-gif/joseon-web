/* npcday.js (1123e) — 고을 NPC 일과표·날씨·도둑질 반응. 아직 어느 화면에도 안 붙임(다른 채팅 game.js 와 겹치지 않게 따로 둠).
   참고: 유튜브 「Fable 5.2 … Hearthmoor」 — 주민이 시간대마다 일터→집, 밤엔 포졸만 거리에, 비 오면 실내로, 훔치면 포졸이 반응.
   쓰는 법:
     NPCDAY.setClock(hour)            // 게임 시각(0~24). 시간대가 바뀔 때만 목적지를 다시 정함 → 매 프레임 생각 안 함
     NPCDAY.setWeather('clear'|'rain'|'storm'|'snow')
     NPCDAY.tick(npcs, onMove)        // npcs: [{id, job, home?, x?, z?}], 바뀐 NPC 만 onMove(npc, place, act) 호출
     NPCDAY.onTheft(x, z, npcs, onGuard)  // 반경 안 가장 가까운 포졸 1명에게 onGuard(guard, 'warn'|'chase')
   NPC_JOBS(data.js 24종) 이름을 그대로 키로 씀. 없는 직업은 DEFAULT. */
(function () {
  'use strict';
  // ---- 숫자 (매직 넘버 대신 한곳에) ----
  const C = {
    SLOTS: [ // [시작 시, 이름] — 하루 6칸
      [0, 'night'], [5, 'dawn'], [8, 'morning'], [12, 'noon'], [17, 'evening'], [21, 'late'],
    ],
    THEFT_R: 18,          // 포졸이 도둑질을 알아채는 거리(m)
    THEFT_CHASE_R: 8,     // 이 안이면 바로 쫓음, 밖이면 경고
    RAIN_INDOOR: 0.8,     // 비 올 때 바깥 일꾼이 실내로 가는 비율
    STORM_INDOOR: 1.0,    // 폭풍이면 모두 실내
    JITTER_SEED: 7919,    // NPC 마다 출발을 조금씩 어긋나게(한꺼번에 움직이지 않게)
  };
  // 장소 키: home 집 · field 논밭 · market 장터 · office 관아 · inn 주막 · temple 절 · school 서당/향교 · forge 대장간
  //          shore 나루/포구 · hill 산 · street 거리(순찰) · gibang 기방 · clinic 약방 · workshop 공방 · shrine 당집
  // 칸 순서: night, dawn, morning, noon, evening, late — 각 칸 [장소, 행동]
  const H = (p, a) => [p, a];
  const SLEEP = H('home', 'sleep');
  const T = {
    '농부':   [SLEEP, H('field', 'work'), H('field', 'work'), H('field', 'work'), H('inn', 'drink'), SLEEP],
    '상인':   [SLEEP, H('home', 'prep'), H('market', 'sell'), H('market', 'sell'), H('inn', 'talk'), SLEEP],
    '선비':   [SLEEP, H('home', 'read'), H('school', 'study'), H('school', 'study'), H('home', 'read'), SLEEP],
    '주모':   [SLEEP, H('inn', 'prep'), H('inn', 'serve'), H('inn', 'serve'), H('inn', 'serve'), H('inn', 'serve')],
    '포졸':   [H('street', 'patrol'), H('office', 'guard'), H('street', 'patrol'), H('market', 'guard'), H('street', 'patrol'), H('street', 'patrol')],
    '기생':   [SLEEP, SLEEP, H('gibang', 'practice'), H('gibang', 'practice'), H('gibang', 'perform'), H('gibang', 'perform')],
    '승려':   [H('temple', 'sleep'), H('temple', 'pray'), H('temple', 'work'), H('market', 'alms'), H('temple', 'pray'), H('temple', 'sleep')],
    '백정':   [SLEEP, H('workshop', 'work'), H('workshop', 'work'), H('market', 'sell'), H('home', 'rest'), SLEEP],
    '역관':   [SLEEP, H('home', 'read'), H('office', 'work'), H('office', 'work'), H('inn', 'talk'), SLEEP],
    '대장장이': [SLEEP, H('forge', 'prep'), H('forge', 'work'), H('forge', 'work'), H('inn', 'drink'), SLEEP],
    '어부':   [SLEEP, H('shore', 'fish'), H('shore', 'fish'), H('market', 'sell'), H('home', 'rest'), SLEEP],
    '뱃사공': [SLEEP, H('shore', 'work'), H('shore', 'work'), H('shore', 'work'), H('inn', 'drink'), SLEEP],
    '머슴':   [SLEEP, H('field', 'work'), H('field', 'work'), H('field', 'work'), H('home', 'work'), SLEEP],
    '과부':   [SLEEP, H('home', 'work'), H('market', 'buy'), H('home', 'work'), H('home', 'rest'), SLEEP],
    '유생':   [SLEEP, H('school', 'study'), H('school', 'study'), H('school', 'study'), H('inn', 'talk'), SLEEP],
    '아전':   [SLEEP, H('home', 'prep'), H('office', 'work'), H('office', 'work'), H('inn', 'drink'), SLEEP],
    '의원':   [SLEEP, H('clinic', 'prep'), H('clinic', 'work'), H('clinic', 'work'), H('clinic', 'work'), SLEEP],
    '무당':   [SLEEP, H('shrine', 'pray'), H('home', 'rest'), H('market', 'talk'), H('shrine', 'rite'), H('shrine', 'rite')],
    '광대':   [SLEEP, SLEEP, H('market', 'perform'), H('market', 'perform'), H('inn', 'perform'), H('inn', 'drink')],
    '훈장':   [SLEEP, H('home', 'read'), H('school', 'teach'), H('school', 'teach'), H('home', 'read'), SLEEP],
    '사냥꾼': [SLEEP, H('hill', 'hunt'), H('hill', 'hunt'), H('market', 'sell'), H('inn', 'drink'), SLEEP],
    '보부상': [SLEEP, H('street', 'walk'), H('market', 'sell'), H('street', 'walk'), H('inn', 'sleep'), H('inn', 'sleep')],
    '도공':   [SLEEP, H('workshop', 'prep'), H('workshop', 'work'), H('workshop', 'work'), H('home', 'rest'), SLEEP],
    '목수':   [SLEEP, H('workshop', 'prep'), H('workshop', 'work'), H('street', 'build'), H('inn', 'drink'), SLEEP],
  };
  const DEFAULT = [SLEEP, H('home', 'work'), H('market', 'walk'), H('market', 'walk'), H('home', 'rest'), SLEEP];
  const OUTDOOR = new Set(['field', 'market', 'shore', 'hill', 'street']); // 비 오면 피하는 곳 (포졸 순찰은 예외)

  let hour = 8, weather = 'clear', lastSlot = -1;
  const lastKey = new Map(); // npc.id → 지난번 장소·행동 (바뀐 것만 알리기)

  function slotOf(h) { let s = 0; for (let i = 0; i < C.SLOTS.length; i++) if (h >= C.SLOTS[i][0]) s = i; return s; }
  function jitter(id) { return ((id * C.JITTER_SEED) % 100) / 100; } // 0~1, NPC 마다 고정

  function placeOf(npc, h, w) {
    const tab = T[npc.job] || DEFAULT;
    let [place, act] = tab[slotOf(h)];
    if (OUTDOOR.has(place) && npc.job !== '포졸') {
      const p = w === 'storm' ? C.STORM_INDOOR : (w === 'rain' || w === 'snow') ? C.RAIN_INDOOR : 0;
      if (p > 0 && jitter(npc.id) < p) { place = act === 'drink' || act === 'talk' ? 'inn' : 'home'; act = 'shelter'; }
    }
    return [place, act];
  }

  function tick(npcs, onMove) {
    if (!Array.isArray(npcs) || typeof onMove !== 'function') return 0;
    const s = slotOf(hour); if (s === lastSlot && !tick.dirty) return 0; // 시간대·날씨가 그대로면 아무것도 안 함
    lastSlot = s; tick.dirty = false; let n = 0;
    for (const npc of npcs) {
      if (!npc || npc.id == null) continue;
      const [place, act] = placeOf(npc, hour, weather), key = place + '|' + act;
      if (lastKey.get(npc.id) === key) continue;
      lastKey.set(npc.id, key); n++;
      try { onMove(npc, place, act, jitter(npc.id)); } catch (e) { console.warn('npcday onMove', e); }
    }
    return n;
  }

  function onTheft(x, z, npcs, onGuard) {
    if (!Array.isArray(npcs) || typeof onGuard !== 'function') return null;
    let best = null, bd = C.THEFT_R;
    for (const n of npcs) {
      if (!n || n.job !== '포졸' || n.x == null || n.z == null) continue;
      if (lastKey.get(n.id) === 'home|sleep') continue; // 자는 포졸은 못 봄
      const d = Math.hypot(n.x - x, n.z - z); if (d < bd) { bd = d; best = n; }
    }
    if (best) { try { onGuard(best, bd < C.THEFT_CHASE_R ? 'chase' : 'warn'); } catch (e) { console.warn('npcday onGuard', e); } }
    return best;
  }

  window.NPCDAY = {
    C, TABLE: T,
    setClock(h) { if (typeof h === 'number' && isFinite(h)) hour = ((h % 24) + 24) % 24; },
    setWeather(w) { if (w !== weather) { weather = w; tick.dirty = true; } },
    slotOf, placeOf, tick, onTheft,
    reset() { lastSlot = -1; lastKey.clear(); tick.dirty = true; },
  };
})();
