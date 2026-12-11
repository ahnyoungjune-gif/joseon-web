/* ==== town3dx1207.js (12/07 설계4): 웹 3D 도시 덧붙임 — 아이디어 대기열 22·24
   22) 3D 도시에서 건물을 누르면 그 건물 소리(2D 도시 openBuilding 과 같은 BLD_AMB 표)를 바로 들려 준다 — 걸어가서 들어가기 전에 미리 한 번.
   24) 애완동물 순찰 동행: 자택에서 기르는 반려짐승(p.pets1126 [{id,y,m}])이 주인공 뒤를 따라 걷는다(최대 MAX_FOLLOW 마리, 서 있으면 서성임).
   town3d.js·town3d_npc.js 는 고치지 않고 t3GoEnter·t3NpcSetup·t3NpcTick 걸이를 감싼다. 3D 도시를 켠 설정(G.settings.view3d)일 때만 의미가 있다.
   체험판에는 넣지 않는다(3D 트로피코식·즉석 전투는 체험판 제외). */
(function () {
  'use strict';
  if (window.__T3X1207) return; window.__T3X1207 = true;

  /* ---- 상수 ---- */
  const SOUND_GAP_MS = 1200;          // 같은 건물 소리 사이 최소 간격
  const MAX_FOLLOW = 4;               // 따라다니는 최대 마리 수
  const TRAIL_STEP_S = 0.22;          // 주인공 발자취 기록 간격(초)
  const TRAIL_MAX = 60;               // 발자취 길이
  const TRAIL_LAG = 4;                // 한 마리당 뒤처지는 발자취 칸
  const FOLLOW_SPEED = 4.6;           // 따라가는 속도(m/s)
  const NEAR_STOP = 0.5;              // 이 안이면 서성임
  const WANDER_R = 0.7, WANDER_S = 0.8;   // 서성임 반경(m)·속도(m/s)
  const BOB_AMP = 0.06, BOB_HZ = 9;       // 걸을 때 위아래 흔들림
  const TELEPORT_DIST = 18;           // 너무 멀어지면(순간이동·고을 바뀜) 주인공 곁으로 옮김
  // 종류 → [모양, 색, 크기]
  const LOOK = {
    jindo: ['dog', 0xd9b36a, 1.0], sapsal: ['dog', 0xe8e0d0, 1.05], cat: ['cat', 0x77706a, 0.8], poponejo: ['rabbit', 0xf2efe8, 0.6],
    ogolgye: ['bird', 0x25201e, 0.7], crane: ['bird', 0xf6f6f2, 1.4], rockdove: ['bird', 0x9aa1a9, 0.55], mandarin: ['bird', 0xd2793a, 0.7], budgerigar: ['bird', 0x44cc55, 0.45],
    donggyeongi: ['dog', 0xc8a070, 0.95], pungsandog: ['dog', 0xf2efe6, 1.1], goshawk: ['bird', 0x6a6e74, 0.9], jejuhorse: ['horse', 0x6b4a2e, 1.5], eurasianmagpie: ['bird', 0x1c1c28, 0.55]   // 설계3 14종(1207 보강)
  };
  const SEP_DIST = 0.9, SEP_PUSH = 2.2;   // 서로 이만큼 가까우면 밀어내 겹치지 않게(m·m/s)
  const DEFAULT_LOOK = ['dog', 0xbbbbbb, 0.9];

  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
  const ready = () => typeof T3 !== 'undefined' && T3 && T3.scene && T3.hero && typeof THREE !== 'undefined';
  const heightAt = (x, z) => { try { return typeof t3Height === 'function' ? t3Height(x, z) : 0; } catch (e) { return 0; } };

  /* ---- 22) 건물 소리 ---- */
  const lastSnd = {};
  function buildingSound(B) {
    try {
      if (!B || !B.id || typeof sfx !== 'function') return;
      const now = performance.now(); if (lastSnd[B.id] && now - lastSnd[B.id] < SOUND_GAP_MS) return; lastSnd[B.id] = now;
      const amb = (typeof BLD_AMB !== 'undefined') ? BLD_AMB[B.id] : null; const k = typeof amb === 'function' ? amb() : amb;
      sfx(k || 'door');
    } catch (e) { console.warn('town3dx1207 sound', e); }
  }
  /* ---- 24) 애완동물 동행 ---- */
  let pets = [], trail = [], trailT = 0, lastHero = null;
  function makePet(kind) { const L = LOOK[kind] || DEFAULT_LOOK; return makeShape(L[0], L[1], L[2], kind); }
  function makeShape(shape, col, s, kind) {   // 다른 3D 모듈(붕괴층 짐승 등)도 쓰는 간단한 동물 모양
    const g = new THREE.Group();
    const mat = new THREE.MeshLambertMaterial({ color: col }), dark = new THREE.MeshLambertMaterial({ color: 0x2a2018 });
    const box = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
    if (shape === 'horse') { box(0.42, 0.5, 1.1, mat, 0, 0.85, 0); box(0.26, 0.5, 0.3, mat, 0, 1.15, 0.62); box(0.24, 0.26, 0.4, mat, 0, 1.4, 0.82); box(0.06, 0.1, 0.3, dark, 0, 1.04, -0.62); for (const x of [-0.14, 0.14]) for (const z of [-0.4, 0.4]) box(0.1, 0.68, 0.1, mat, x, 0.34, z); }
    else if (shape === 'bird') { box(0.28, 0.26, 0.42, mat, 0, 0.45, 0); box(0.16, 0.16, 0.16, mat, 0, 0.7, 0.2); box(0.06, 0.05, 0.12, dark, 0, 0.68, 0.33); box(0.03, 0.3, 0.03, dark, -0.06, 0.15, 0); box(0.03, 0.3, 0.03, dark, 0.06, 0.15, 0); }
    else if (shape === 'rabbit') { box(0.3, 0.26, 0.38, mat, 0, 0.2, 0); box(0.2, 0.2, 0.2, mat, 0, 0.32, 0.22); box(0.05, 0.2, 0.05, mat, -0.05, 0.52, 0.2); box(0.05, 0.2, 0.05, mat, 0.05, 0.52, 0.2); }
    else { const b = shape === 'cat' ? 0.9 : 1; box(0.3 * b, 0.28 * b, 0.62 * b, mat, 0, 0.42, 0); box(0.22 * b, 0.22 * b, 0.24 * b, mat, 0, 0.55, 0.38); box(0.04, 0.04, 0.3 * b, mat, 0, 0.5, -0.45); for (const x of [-0.1, 0.1]) for (const z of [-0.2, 0.2]) box(0.07, 0.3, 0.07, mat, x, 0.15, z * b); }
    g.scale.setScalar(s * 1.4); g.userData = { kind, bob: Math.random() * 6.28 }; return g;
  }
  function clearPets() { for (const p of pets) { try { if (p.parent) p.parent.remove(p); p.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material && o.material.dispose) o.material.dispose(); } }); } catch (e) { } } pets = []; trail = []; lastHero = null; }
  const ticks = [], setups = [];   // 다른 3D 덧붙임(town3dbuild1207 등)이 올라타는 걸이: ticks(dt)·setups()
  function spawnPets() {
    petKey = wantKey(); clearPets(); for (const f of setups) { try { f(); } catch (e) { console.warn('town3dx1207 setup', e); } } if (!ready() || typeof G === 'undefined' || !G || !G.p) return;
    const list = Array.isArray(G.p.pets1126) ? G.p.pets1126 : []; const h = T3.hero.position;
    const PF = window.PetsFollow1207, n = PF ? PF.cap() : MAX_FOLLOW;   // 성능 단계: 저사양 1 · 보통 3 · 고사양 가진 전부
    for (const it of list.slice(0, n)) {
      const m = makePet(it && it.id); m.position.set(h.x - 1, heightAt(h.x, h.z), h.z - 1); T3.scene.add(m); pets.push(m);
    }
  }
  let petKey = '';   // 도시|가진 수|상한 — 달라지면 다시 세운다(t3NpcSetup 이 주인공 생성보다 먼저 불려 거기선 못 세움)
  function wantKey() { try { const PF = window.PetsFollow1207; return (G.p.city || '') + '|' + (Array.isArray(G.p.pets1126) ? G.p.pets1126.length : 0) + '|' + (PF ? PF.cap() : MAX_FOLLOW); } catch (e) { return ''; } }
  function tickPets(dt) {
    if (ready() && typeof G !== 'undefined' && G && G.p) {
      const k = wantKey(); if (k !== petKey) { const [cy, cn, cp] = k.split('|'), [oy, on] = petKey.split('|'); const want = Math.min(+cn, +cp);
        if (cy !== oy || +cn !== +on || pets.length < want) spawnPets(); else petKey = k; }   // 도시·가진 수가 바뀌었거나 모자라면 다시 세움(상한만 줄었으면 아래에서 걷어냄)
    }
    for (const f of ticks) { try { f(dt); } catch (e) { console.warn('town3dx1207 tick', e); } }
    if (window.PetsFollow1207) { PetsFollow1207.observe(dt); while (pets.length > PetsFollow1207.cap() && pets.length > 0) { const m = pets.pop(); try { if (m.parent) m.parent.remove(m); } catch (e) { } } }   // 느리면 상한이 내려가 뒤쪽부터 걷어냄
    if (!ready() || !pets.length) return; const h = T3.hero.position, now = performance.now() / 1000;
    trailT += dt; if (trailT >= TRAIL_STEP_S) { trailT = 0; trail.unshift([h.x, h.z]); if (trail.length > TRAIL_MAX) trail.pop(); }
    const moving = lastHero ? Math.hypot(h.x - lastHero[0], h.z - lastHero[1]) > 0.002 : false; lastHero = [h.x, h.z];
    pets.forEach((m, i) => {
      const tgt = trail[Math.min(trail.length - 1, (i + 1) * TRAIL_LAG)] || [h.x - 1, h.z - 1]; const p = m.position;
      let dx = tgt[0] - p.x, dz = tgt[1] - p.z, d = Math.hypot(dx, dz);
      if (Math.hypot(h.x - p.x, h.z - p.z) > TELEPORT_DIST) { p.x = h.x - 1; p.z = h.z - 1 - i * 0.6; dx = dz = d = 0; }
      let step = 0;
      if (d > NEAR_STOP) { step = Math.min(d, FOLLOW_SPEED * dt); p.x += dx / d * step; p.z += dz / d * step; m.rotation.y = Math.atan2(dx, dz); }
      else if (!moving) { const a = now * WANDER_S + i * 2.1; p.x += Math.cos(a) * WANDER_R * dt * WANDER_S; p.z += Math.sin(a * 1.3) * WANDER_R * dt * WANDER_S; }
      m.userData.bob += dt * BOB_HZ; p.y = heightAt(p.x, p.z) + (step > 0 ? Math.abs(Math.sin(m.userData.bob)) * BOB_AMP : 0);
    });
    for (let i = 0; i < pets.length; i++) for (let j = i + 1; j < pets.length; j++) {   // 서로 겹치지 않게 살짝 밀어냄
      const a = pets[i].position, b = pets[j].position, dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
      if (d < SEP_DIST) { const ux = d > 1e-4 ? dx / d : 1, uz = d > 1e-4 ? dz / d : 0, f = (SEP_DIST - d) * SEP_PUSH * dt * 0.5; a.x -= ux * f; a.z -= uz * f; b.x += ux * f; b.z += uz * f; }
    }
  }
  /* 걸이 감싸기: town3d_npc.js 가 나중에 불려도(번들·순서 차이) 다시 감싸고, 끝까지 없으면(npc 없는 번들) 직접 걸이를 만든다. */
  function wrapHooks(final) {
    if (typeof window.t3NpcSetup === 'function' && !window.t3NpcSetup.__t3x) {
      const _s = window.t3NpcSetup; window.t3NpcSetup = function () { const r = _s.apply(this, arguments); try { spawnPets(); } catch (e) { console.warn('town3dx1207 pets', e); } return r; }; window.t3NpcSetup.__t3x = 1;
    } else if (final && typeof window.t3NpcSetup !== 'function') { window.t3NpcSetup = function () { try { spawnPets(); } catch (e) { console.warn('town3dx1207 pets', e); } }; window.t3NpcSetup.__t3x = 1; }
    if (typeof window.t3NpcTick === 'function' && !window.t3NpcTick.__t3x) {
      const _t = window.t3NpcTick; window.t3NpcTick = function (dt) { const r = _t.apply(this, arguments); try { tickPets(num(dt, 0.016)); } catch (e) { } return r; }; window.t3NpcTick.__t3x = 1;
    } else if (final && typeof window.t3NpcTick !== 'function') { window.t3NpcTick = function (dt) { try { tickPets(num(dt, 0.016)); } catch (e) { } }; window.t3NpcTick.__t3x = 1; }
    if (typeof t3GoEnter === 'function' && !t3GoEnter.__t3x) {
      const _go = t3GoEnter; const w = function (B) { try { if (typeof t3Free !== 'function' || t3Free()) buildingSound(B); } catch (e) { } return _go.apply(this, arguments); }; w.__t3x = 1; window.t3GoEnter = t3GoEnter = w;
    }
  }
  wrapHooks(false);
  const WRAP_RETRY_MS = 1500, WRAP_RETRY_MAX = 8; let tries = 0;
  const retry = setInterval(() => { tries++; wrapHooks(tries >= WRAP_RETRY_MAX); if (tries >= WRAP_RETRY_MAX) clearInterval(retry); }, WRAP_RETRY_MS);
  window.T3X1207 = { ticks, setups, makeShape, spawnPets, clearPets, buildingSound, MAX_FOLLOW, count: () => pets.length };
})();
