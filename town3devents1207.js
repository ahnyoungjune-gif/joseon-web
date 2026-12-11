/* ==== town3devents1207.js (12/07 설계4): 웹 3D 도시가 받는 이벤트 — 설계1 요청
   1) `kpop-dance` (detail:{clip, kind:'group'|'solo'|'comic', seconds:30, town}): 그 고을(detail.town)을 보고 있으면 3D 인물들이 춤춘다. 사람마다 시작을 0~DANCE_JITTER_S 초 어긋나게(기계 같은 군무 방지),
      끝나면 원래 일과 걸음으로 복귀. 동작 파일(window.DANCE_CLIPS1207[kind])이 없거나 파일이 안 열리면 아무것도 안 한다.
      ※ 3D 인물은 뼈대 없는 도막 인물(t3Char)이라 GLB(mixamorig) 클립을 직접 재생하지 못한다 — 1차는 클립이 있을 때 팔·몸 흔들기 춤(종류별 모양)으로 대신하고, 뼈대 인물 도입 뒤 클립 재생으로 바꾼다.
   2) `town-battle` (detail:{city, siege}): 3D 고을(view3d)에서 전투가 시작될 때 이 모듈이 쏜다(hrBattle 감쌈) → 받아서 이름표·안내 숨김, 카메라를 성문 쪽으로 당김.
      결과 콜백 `window.TownBattleResult1207(city, win, oursLeftPct, foeLeftPct)`: 숨긴 것 복구, 졌으면 성문에 연기, 이겼으면 안내 글. 설계1 이 vsbattle/hrBattle 끝에서 이 함수를 부른다.
   체험판 제외. town3dx1207.js 의 걸이(T3X1207.ticks)에 올라탄다. */
(function () {
  'use strict';
  if (window.__T3E1207) return; window.__T3E1207 = true;

  /* ---- 상수 ---- */
  const DANCE_JITTER_S = 2;                // 시작 어긋남(0~2초)
  const DANCE_DEFAULT_S = 30;              // 춤 길이 기본(초)
  const DANCE_HZ = { group: 2.2, solo: 1.6, comic: 3.0 };   // 종류별 박자
  const DANCE_ARM = { group: 2.4, solo: 2.0, comic: 1.2 }; // 팔 올림 정도(라디안)
  const BATTLE_ZOOM = 0.55;                // 전투 때 카메라 거리 배율(작을수록 가까이)
  const BATTLE_ZOOM_MIN = 8;               // 최소 거리
  const SMOKE_N = 4, SMOKE_Y = 3;          // 졌을 때 성문 연기 수·높이
  const clipUrl = d => { try { return (window.DANCE_CLIPS1207 && (window.DANCE_CLIPS1207[d.kind] || d.clip)) || ''; } catch (e) { return ''; } };
  const ok3d = () => typeof T3 !== 'undefined' && T3 && T3.scene && Array.isArray(T3.walkers) && typeof THREE !== 'undefined';
  const active3d = () => { try { return typeof view3d === 'function' && view3d() && typeof t3Active === 'function' && t3Active(); } catch (e) { return false; } };

  /* ---- 1) kpop-dance ---- */
  let dancers = [];   // [{w, start, end, kind, t}]
  async function clipExists(url) { try { if (/^file:/i.test(location.protocol)) return true; const r = await fetch(url, { method: 'HEAD' }); return !!(r && r.ok); } catch (e) { return false; } }   // file:// 에서는 HEAD 가 늘 실패 → 확인 건너뜀(1차 춤은 팔·다리 흔들기라 파일을 직접 안 읽음)
  async function onDance(e) {
    try {
      const d = (e && e.detail) || {}; const url = clipUrl(d); if (!url || !ok3d() || !active3d()) return;
      if (d.town && typeof G !== 'undefined' && G && G.p && d.town !== G.p.city) return;
      if (!(await clipExists(url))) return;   // 동작 파일이 안 열리면 조용히 무시
      const now = performance.now() / 1000, secs = +d.seconds > 0 ? +d.seconds : DANCE_DEFAULT_S, kind = DANCE_HZ[d.kind] ? d.kind : 'group';
      // 대상: 걸어 다니는 인물 전부 + 씬 안의 나머지 t3Char(주인공 · 건설 일꾼/짐꾼 등 userData.parts 가 있는 모든 인물) — 12/08 빠진 인물 채움
      const seen = new Set(), targets = [];
      for (const w of T3.walkers) { if (!w || !w.c || !w.c.userData || !w.c.userData.parts) continue; seen.add(w.c); targets.push(w); }
      try { T3.scene.traverse(o => { if (o && o.userData && o.userData.parts && !seen.has(o)) { seen.add(o); targets.push({ c: o, wait: 0, tg: null, extra: o === T3.hero ? 'hero' : 'other' }); } }); } catch (e) { }
      for (const w of targets) { const st = now + Math.random() * DANCE_JITTER_S; dancers.push({ w, start: st, end: st + secs, kind, t: 0 }); if (!w.extra) { w.wait = secs + DANCE_JITTER_S; w.tg = null; } }
    } catch (er) { console.warn('town3devents1207 dance', er); }
  }
  function heroMoving() { try { const hp = T3.hp; if (hp && (hp.tg || hp.path || hp.enter)) return true; return !!(T3.keys && Object.keys(T3.keys).some(k => T3.keys[k])); } catch (e) { return false; } }
  window.__T3E1207_dancers = () => dancers.length;   // 시험용: 지금 춤추는 인물 수
  function tickDance(dt) {
    if (!dancers.length) return; const now = performance.now() / 1000;
    dancers = dancers.filter(o => {
      const P = o.w.c && o.w.c.userData && o.w.c.userData.parts; if (!P) return false;
      if (o.w.extra === 'hero' && heroMoving()) { try { P.armL.rotation.x = P.armR.rotation.x = P.legL.rotation.x = P.legR.rotation.x = 0; o.w.c.rotation.z = 0; } catch (e) { } return false; }   // 주인공은 플레이어가 움직이면 춤을 멈춘다
      if (now < o.start) return true;
      if (now >= o.end) { try { P.armL.rotation.x = P.armR.rotation.x = P.legL.rotation.x = P.legR.rotation.x = 0; o.w.c.rotation.z = 0; o.w.wait = 0; } catch (e) { } return false; }   // 끝: 원래 일과 걸음으로
      o.t += dt; const s = Math.sin(o.t * Math.PI * 2 * DANCE_HZ[o.kind]);
      try { const up = -DANCE_ARM[o.kind]; P.armL.rotation.x = up + s * 0.5; P.armR.rotation.x = up - s * 0.5; P.legL.rotation.x = s * 0.4; P.legR.rotation.x = -s * 0.4; o.w.c.rotation.z = s * 0.08; o.w.wait = 1; o.w.tg = null; } catch (e) { }
      return true;
    });
  }
  window.addEventListener('kpop-dance', onDance);

  /* ---- 2) town-battle ---- */
  let saved = null;
  function hideUi(on) { try { if (T3 && T3.lab) T3.lab.style.display = on ? 'none' : ''; const pr = document.getElementById('t3-prompt'); if (pr) pr.style.display = on ? 'none' : ''; } catch (e) { } }
  function gateOf() { try { return T3.blds.find(b => b.id === 'gwana') || null; } catch (e) { return null; } }
  function onBattle(e) {
    try {
      if (!ok3d() || !active3d()) return; const d = (e && e.detail) || {}; if (saved) return;
      saved = { dist: T3.dist }; hideUi(true);
      T3.dist = Math.max(BATTLE_ZOOM_MIN, (T3.dist || 20) * BATTLE_ZOOM);
      // 주인공 자리는 그대로, 카메라만 가까이(전투 화면 자체는 호출 쪽 vsbattle 이 담당)
      window.__t3Battle1207 = { city: d.city, siege: !!d.siege };
    } catch (er) { console.warn('town3devents1207 battle', er); }
  }
  window.addEventListener('town-battle', onBattle);
  /* 전투 결과를 3D 고을에 반영: 설계1 이 전투 끝에 부른다 */
  window.TownBattleResult1207 = function (city, win, oursLeftPct, foeLeftPct) {
    try {
      if (saved) { T3.dist = saved.dist; saved = null; } hideUi(false); window.__t3Battle1207 = null;
      if (!ok3d() || !active3d()) return;
      const g = gateOf();
      if (!win && g && Array.isArray(T3.smokes)) for (let i = 0; i < SMOKE_N; i++) T3.smokes.push({ x: g.grp.position.x + (Math.random() - 0.5) * 4, z: g.grp.position.z + (Math.random() - 0.5) * 4, y: g.grp.position.y + SMOKE_Y, t: Math.random() });   // 진 쪽: 성문 둘레 연기
      if (typeof toast === 'function') toast(win ? `승리 — 아군 ${Math.round(oursLeftPct || 0)}% 남음` : `패배 — 적 ${Math.round(foeLeftPct || 0)}% 남음`, 4500);
    } catch (er) { console.warn('town3devents1207 result', er); }
  };
  /* hrBattle 감싸: 3D 고을이면 시작 때 town-battle 을 쏜다 (옵션: city·bg). hrBattle 이 나중에 정의돼도 되게 hook 재시도에서도 부른다 */
  function wrapHr() {
    if (typeof hrBattle !== 'function' || hrBattle.__t3e) return;
    const _hb = hrBattle;
    const w = function (opt) {
      try { if (active3d()) window.dispatchEvent(new CustomEvent('town-battle', { detail: { city: (opt && opt.city) || (G && G.p && G.p.city), siege: !!(opt && opt.bg === 'siege') } })); } catch (e) { }
      return _hb.apply(this, arguments);
    }; w.__t3e = 1; window.hrBattle = hrBattle = w;
  }
  wrapHr();

  const hook = () => { wrapHr(); const X = window.T3X1207; if (X && Array.isArray(X.ticks) && !X.__t3e) { X.__t3e = 1; X.ticks.push(tickDance); } return !!(X && X.__t3e); };
  if (!hook()) { let n = 0; const iv = setInterval(() => { if (hook() || ++n > 10) clearInterval(iv); }, 1000); }
  window.T3Events1207 = { onDance, onBattle, tickDance, dancing: () => dancers.length };
})();
