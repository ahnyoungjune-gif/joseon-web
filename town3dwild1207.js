/* ==== town3dwild1207.js (12/07 설계4): 웹 3D 도시 「관측붕괴층」 — 보일 때만 생기는 짐승 (검토_영상기법_관측붕괴_1207)
   숫자층(항상): 오늘 이 고을에 있는 짐승의 종류·수 = `WildHunt1207.seen(고을)` (2D 마을과 같은 그날 표본 → 2D·3D 가 같은 짐승, 맹수 1·멧돼지 2 상한 규칙도 같음. 숫자는 BioLayer1207 = 설계3).
   붕괴층(볼 때만): 표본마다 고정 시드(고을+날짜+번호)로 자리를 정해 두고, 주인공 시야(VIEW_R) 안에 들어온 것만 모양을 꺼내 세운다(최대 MAX_SHOWN). 멀어지면 모양을 걷어 풀로 돌려보낸다(같은 날 같은 곳엔 같은 짐승).
   눌러서 사냥: 3D 에서 짐승을 누르면 2D 와 같은 함수(`WildHunt1207.wildHunt`)로 사냥 창을 연다. 숫자층이 없으면(WildHunt1207 없음) 아무것도 안 한다.
   town3dx1207.js 의 걸이(T3X1207.ticks/setups)에 올라타고, t3Click 을 감싸 짐승 눌림을 먼저 받는다. 체험판 제외. 「기억할 것만 기억」(잡은 개체 -1)은 사냥 쪽(wildhunt1207)이 숫자를 줄이는 것으로 갈음. */
(function () {
  'use strict';
  if (window.__T3W1207) return; window.__T3W1207 = true;

  /* ---- 상수 ---- */
  const MAX_SHOWN = 200;              // 한 번에 세우는 붕괴 개체 상한 (웹 3D)
  const MAX_SAMPLE = 400;             // 숫자층에서 받는 표본 상한(그 가운데 시야 안만 세움)
  const VIEW_R = 38;                  // 주인공에서 이 거리 안이면 붕괴(m)
  const HIDE_R = 46;                  // 이 거리 밖이면 풀로 반납(깜박임 방지로 VIEW_R 보다 큼)
  const RING_MIN = 0.40, RING_MAX = 0.92;   // 고을 반지름에 대한 짐승 자리 범위(가운데 시가지는 피함)
  const WANDER_S = 0.9, PAUSE_MIN = 1.2, PAUSE_MAX = 4.5, LEG_MAX = 7;   // 걷는 속도(m/s)·멈춤(초)·한 번에 걷는 거리(m)
  const ZONE_IN = 14, ZONE_OUT = 40, ZONE_SPAN = 0.8;   // 12/08 사용자: 짐승은 마을 안이 아니라 「사냥터」(성벽 밖 한 변, 시가지 변에서 14~40m)에서만 돌아다닌다
  const PICK_R = 2.2;                 // 눌렀을 때 짐승으로 치는 반경(m)
  const SCALE_BOOST = 1.0;
  // 짐승 id → [모양, 색, 크기]. 없는 id 는 개 모양 기본
  const LOOK = {
    /* 12/08 제미나이 검토 R-15: 생물 id 는 `an_` 없이 `tiger`·`pheasant` 꼴(WildHunt1207.seen 이 돌려주는 값)이라 옛 `an_` 키는 하나도 안 맞아 전부 회색 개로 그려졌다 */
    wildboar: ['dog', 0x5a4632, 1.5], tiger: ['dog', 0xd98a2b, 2.0], asiaticblackbear: ['dog', 0x222222, 1.9], fox: ['dog', 0xc86a2a, 0.9],
    waterdeer: ['dog', 0xb08a5a, 1.1], koreanhare: ['rabbit', 0xa89070, 0.8], pheasant: ['bird', 0x7a5a2a, 0.8]
  };
  const DEFAULT_LOOK = ['dog', 0x998877, 1.0];
  // 12/08: 표에 없는 짐승은 이름으로 가장 비슷한 모양(늑대·개과=개, 백조·두루미=흰 새, 따오기·저어새·홍학=분홍 새 …)
  function lookFor(id) {
    if (LOOK[id]) return LOOK[id]; const n = String(id || '');
    if (/wolf|jackal|dhole|coyote|dog/i.test(n)) return ['dog', 0x77777a, 1.2];
    if (/swan|goose|geese|duck|egret/i.test(n)) return ['bird', 0xf2f2ee, 1.5];
    if (/crane|stork/i.test(n)) return ['bird', 0xeeeeea, 1.8];
    if (/ibis|spoonbill|flamingo/i.test(n)) return ['bird', 0xe8a0b0, 1.3];
    if (/eagle|hawk|owl|falcon|kite|bird|crow|magpie|pigeon|dove/i.test(n)) return ['bird', 0x6a5238, 1.1];
    if (/rabbit|hare|squirrel|marmot/i.test(n)) return ['rabbit', 0xa89070, 0.8];
    if (/deer|elk|goral|antelope|boar|pig|bear|tiger|leopard|lynx|cat|fox|badger|raccoon|marten|sable|otter|weasel/i.test(n)) return ['dog', 0x8a6b45, 1.3];
    return DEFAULT_LOOK;
  }

  /* ---- 고정 시드 난수 (같은 날 같은 곳은 같은 짐승·같은 자리) ---- */
  function hash(str) { let h = 2166136261 >>> 0; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; }
  function mulberry(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const dayKey = () => { try { return `${G.y}|${G.m}|${G.d || 1}`; } catch (e) { return '0'; } };

  /* ---- 오늘 표본 → 배치 목록 (순수 계산: 시험 가능) ---- */
  // 사냥터 구역: 시가지 정사각형(변 half) 밖 한 변의 띠. 변은 고을+날짜와 무관하게 고을마다 고정(항구 바다쪽 +x 는 피함)
  function zoneOf(city, half) {
    const sides = [[1, 0], [-1, 0], [0, 1], [0, -1]], port = !!(typeof T3 !== 'undefined' && T3 && T3.cur && T3.cur.port);
    let k = hash('zone|' + city) % 4; if (port && k === 0) k = 1;
    const s = sides[k], ax = s[0] !== 0;   // ax: 변이 x 축 쪽(바깥으로 x 방향)
    return { nx: s[0], nz: s[1], ax, near: half + ZONE_IN, far: half + ZONE_OUT, span: half * ZONE_SPAN };
  }
  const inZone = (Z, x, z) => { const o = Z.ax ? x * Z.nx : z * Z.nz, a = Z.ax ? z : x; return o >= Z.near && o <= Z.far && Math.abs(a) <= Z.span; };
  function zonePoint(Z, r) { const o = Z.near + (Z.far - Z.near) * r(), a = (r() * 2 - 1) * Z.span; return Z.ax ? [o * Z.nx, a] : [a, o * Z.nz]; }
  function layout(city, list, half) {
    const key = `${city}|${dayKey()}`, out = [], Z = zoneOf(city, half); let idx = 0;
    for (const a of (list || [])) {
      const n = Math.max(0, Math.min(MAX_SAMPLE, Math.round(+a.n || 1)));   // 한 종류의 수
      for (let i = 0; i < n && out.length < MAX_SAMPLE; i++, idx++) {
        const r = mulberry(hash(key + '|' + a.id + '|' + i)), pt = zonePoint(Z, r);
        out.push({ id: a.id, x: pt[0], z: pt[1], ph: r() * 6.28, i: idx });
      }
    }
    return out;
  }
  /* ---- 3D 붕괴·반납 ---- */
  const ok = () => typeof T3 !== 'undefined' && T3 && T3.scene && T3.hero && typeof THREE !== 'undefined' && window.T3X1207 && typeof window.T3X1207.makeShape === 'function';
  let plan = [], shown = new Map(), pool = [], planKey = '', group = null;
  const heightAt = (x, z) => { try { return typeof t3Height === 'function' ? t3Height(x, z) : 0; } catch (e) { return 0; } };
  function reset() { for (const m of shown.values()) { try { if (m.parent) m.parent.remove(m); } catch (e) { } } shown.clear(); plan = []; planKey = ''; }
  function buildPlan() {
    reset(); if (!ok() || !window.WildHunt1207 || typeof WildHunt1207.seen !== 'function') return;
    let list = []; try { list = WildHunt1207.seen(G.p.city) || []; } catch (e) { list = []; }
    const half = (T3.cur && T3.cur.half) || 40; plan = layout(G.p.city, list, half); planKey = G.p.city + '|' + dayKey();
  }
  function takeMesh(id) {
    const pi = pool.findIndex(q => q.userData.id === id); if (pi >= 0) { const m = pool.splice(pi, 1)[0]; m.userData.tg = null; return m; }   // 12/08: 같은 짐승 모양만 재사용(옛 코드는 아무 모양이나 꺼내 회색 개로 보였음)
    const L = lookFor(id), g = window.T3X1207.makeShape(L[0], L[1], L[2] * SCALE_BOOST, id); g.userData.id = id; g.userData.wild = true; return g;
  }
  function tick(dt) {
    if (!ok() || !window.WildHunt1207) return;
    if (!T3.cur || !G || !G.p) return; if (planKey !== G.p.city + '|' + dayKey()) buildPlan();
    const h = T3.hero.position, now = performance.now() / 1000;
    for (const a of plan) {
      const d = Math.hypot(a.x - h.x, a.z - h.z), m = shown.get(a.i);
      if (!m && d < VIEW_R && shown.size < MAX_SHOWN) {   // 볼 때 붕괴: 풀에서 꺼내 세운다
        const mm = takeMesh(a.id); mm.position.set(a.x, heightAt(a.x, a.z), a.z); mm.userData.home = [a.x, a.z]; mm.userData.ph = a.ph; mm.userData.bob = a.ph;
        T3.scene.add(mm); shown.set(a.i, mm);
      } else if (m && d > HIDE_R) { try { T3.scene.remove(m); } catch (e) { } shown.delete(a.i); pool.push(m); }   // 안 보면 숫자로 되돌림
    }
    const Z = zoneOf(G.p.city, (T3.cur && T3.cur.half) || 40);
    for (const [i, m] of shown) {   // 사냥터 안에서 이리저리: 걷다가 가끔 멈추고 방향을 바꾼다
      const u = m.userData, p = m.position; if (!u.tg) { u.tg = null; u.wait = Math.random() * PAUSE_MAX; }
      if (u.wait > 0) { u.wait -= dt; }
      else {
        if (!u.tg) { const ang = Math.random() * Math.PI * 2, len = 2 + Math.random() * (LEG_MAX - 2); let tx = p.x + Math.cos(ang) * len, tz = p.z + Math.sin(ang) * len; if (!inZone(Z, tx, tz)) { const q = zonePoint(Z, Math.random); tx = (p.x + q[0]) / 2; tz = (p.z + q[1]) / 2; } u.tg = [tx, tz]; }
        const dx = u.tg[0] - p.x, dz = u.tg[1] - p.z, dd = Math.hypot(dx, dz);
        if (dd < 0.15) { u.tg = null; u.wait = PAUSE_MIN + Math.random() * (PAUSE_MAX - PAUSE_MIN); }
        else { const st = Math.min(dd, WANDER_S * dt), nx = p.x + dx / dd * st, nz = p.z + dz / dd * st; if (inZone(Z, nx, nz)) { p.x = nx; p.z = nz; m.rotation.y = Math.atan2(dx, dz); } else { u.tg = null; u.wait = 0.3; } }
      }
      p.y = heightAt(p.x, p.z);
    }
  }

  /* ---- 눌러서 사냥: 짐승을 눌렀으면 2D 와 같은 사냥 함수를 연다 ---- */
  function pickWild(e) {
    try {
      if (!ok() || !shown.size || !T3.cv || !T3.cam) return null;
      const r = T3.cv.getBoundingClientRect(), v = new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), ray = new THREE.Raycaster(); ray.setFromCamera(v, T3.cam);
      let best = null, bd = Infinity;
      for (const m of shown.values()) { const c = new THREE.Vector3(m.position.x, m.position.y + 0.6, m.position.z); const d = ray.ray.distanceToPoint(c); const t = ray.ray.origin.distanceTo(c); if (d < PICK_R && t < bd) { bd = t; best = m; } }
      return best;
    } catch (er) { return null; }
  }
  function wrapClick() {
    if (typeof t3Click !== 'function' || t3Click.__t3w) return;
    const _c = t3Click; const w = function (e) {
      const m = pickWild(e);
      if (m && window.WildHunt1207 && typeof WildHunt1207.wildHunt === 'function') { try { if (typeof t3Free === 'function' && !t3Free()) return; const pick = (WildHunt1207.seen(G.p.city) || []).find(x => x.id === (m.userData && m.userData.id)); WildHunt1207.wildHunt(pick || undefined); /* R-15: 누른 짐승을 넘겨 목록 선택창 없이 그 짐승 사냥 */ } catch (er) { console.warn('town3dwild1207 hunt', er); } return; }
      return _c.apply(this, arguments);
    }; w.__t3w = 1; window.t3Click = t3Click = w;
  }
  const hook = () => { wrapClick(); const X = window.T3X1207; if (X && Array.isArray(X.ticks) && !X.__t3w) { X.__t3w = 1; X.ticks.push(tick); X.setups.push(reset); } return !!(X && X.__t3w); };
  if (!hook()) { let n = 0; const iv = setInterval(() => { if (hook() || ++n > 10) clearInterval(iv); }, 1000); }

  window.T3Wild1207 = { layout, zoneOf, inZone, lookFor, hash, mulberry, MAX_SHOWN, VIEW_R, shown: () => shown.size, plan: () => plan.length };
})();
