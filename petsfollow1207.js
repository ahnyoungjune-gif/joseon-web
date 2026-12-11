/* ==== petsfollow1207.js (12/07 설계4): 반려짐승 동행 — 2D·3D 공통 (사용자: 「메모리가 허락하면 가진 반려짐승 모두」 데리고 다니게)
   ① 성능 단계로 따라올 수 있는 마릿수 상한을 정한다: 저사양 1 · 보통 3 · 고사양 가진 전부(최대 ABS_MAX).
      기준 = navigator.deviceMemory(GB, 없으면 무시)·navigator.hardwareConcurrency(코어). 거기에 실제 프레임 시간을 재서 느리면(평균이 SLOW_DT 초과) 상한을 한 마리씩 줄인다(다시 늘리진 않음).
   ② 2D: 지도 위 내 말(drawToken)을 감싸, 이동 길 뒤로 줄지어 따라오게 한다(길 위 일정 간격 → 서로 안 겹침, 서 있을 때는 뒤쪽에 줄 맞춰 늘어섬).
   ③ 3D: town3dx1207.js 가 PetsFollow1207.cap() 을 불러 따라올 마릿수를 정한다.
   반려짐승 목록 = G.p.pets1126 [{id,y,m}] (pets1126.js, 14종). 체험판 제외(펫 모듈 자체가 체험판 제외). */
(function () {
  'use strict';
  if (window.__PF1207) return; window.__PF1207 = true;

  /* ---- 상수 ---- */
  const ABS_MAX = 14;                              // 절대 상한(반려짐승 종류 수)
  const TIER_LOW = 1, TIER_MID = 3;                // 저사양·보통 상한. 고사양 = ABS_MAX
  const MEM_LOW_GB = 2, MEM_MID_GB = 4;            // deviceMemory 가 이 이하면 저사양·보통
  const CORES_LOW = 2, CORES_MID = 4;              // 코어가 이 이하면 저사양·보통
  const SAMPLE_S = 3, SLOW_DT = 0.034;             // 프레임 시간을 SAMPLE_S 초마다 평균, 0.034 초(약 30fps) 넘게 느리면 한 마리 줄임
  const TRAIL_MAX = 600, TRAIL_GAP_PX = 3;         // 2D 이동 길 기록 길이·기록 간격(px)
  const SPACING_PX = 26;                           // 2D: 펫 사이 길 간격(px, 줌 k 곱함)
  const IDLE_ROW = 5, IDLE_DX = 24, IDLE_DY = 16;  // 2D 서 있을 때: 한 줄 5마리, 칸 간격(px)
  const ICON_PX = 26;                              // 2D 펫 그림 크기(px, k 곱함)
  const BOB_PX = 2, BOB_HZ = 7;                    // 걸을 때 흔들림
  const imgOf = id => (id === 'cat' ? 'img/pet/cat.webp' : `img/spcard/${id}.webp`);

  /* ---- 성능 단계 ---- */
  function baseTier() {
    let mem = 0, cores = 0; try { mem = +navigator.deviceMemory || 0; cores = +navigator.hardwareConcurrency || 0; } catch (e) { }
    if ((mem && mem <= MEM_LOW_GB) || (cores && cores <= CORES_LOW)) return TIER_LOW;
    if ((mem && mem <= MEM_MID_GB) || (cores && cores <= CORES_MID) || (!mem && !cores)) return TIER_MID;   // 아무 정보가 없으면 보통
    return ABS_MAX;
  }
  let perfCap = baseTier(), acc = 0, accN = 0, accT = 0;
  const owned = () => { try { return Array.isArray(G.p.pets1126) ? G.p.pets1126 : []; } catch (e) { return []; } };
  /* 프레임마다 dt(초)를 알려 주면 느릴 때 상한을 줄인다 */
  function observe(dt) {
    if (!(dt > 0) || dt > 0.5) return;   // 탭 전환 등 튀는 값은 버림
    acc += dt; accN++; accT += dt;
    if (accT >= SAMPLE_S) { const avg = acc / accN; if (avg > SLOW_DT) { const eff = cap(); if (eff > 1) perfCap = Math.min(perfCap, eff - 1); /* 지금 따라오는 수에서 한 마리 줄임 */ } acc = 0; accN = 0; accT = 0; }
  }
  /** 지금 따라올 수 있는 마릿수 = min(가진 수, 성능 상한) */
  function cap() { return Math.max(0, Math.min(owned().length, perfCap, ABS_MAX)); }
  const ids = () => owned().slice(0, cap()).map(p => p && p.id).filter(Boolean);

  /* ---- 2D: 지도 위 내 말 뒤로 줄지어 ---- */
  const trail = [];            // [{x,y}] 최신이 앞
  let lastT = 0, lastX = null, lastY = null, moving = false, dirX = 1;
  const imgs = {};
  function img(id) { let e = imgs[id]; if (!e) { e = imgs[id] = { im: new Image(), ok: false }; e.im.onload = () => { e.ok = true; }; e.im.onerror = () => { e.ok = false; }; e.im.src = imgOf(id); } return e.ok ? e.im : null; }
  function record(x, y) {
    if (lastX === null || Math.hypot(x - lastX, y - lastY) > 60) { trail.length = 0; trail.push({ x, y }); lastX = x; lastY = y; return; }   // 처음·순간이동: 기록을 새로
    const d = Math.hypot(x - lastX, y - lastY); moving = d > 0.4; if (Math.abs(x - lastX) > 0.2) dirX = x > lastX ? 1 : -1;
    if (d >= TRAIL_GAP_PX) { trail.unshift({ x, y }); if (trail.length > TRAIL_MAX) trail.pop(); lastX = x; lastY = y; }
  }
  function along(distPx) {      // 이동 길 위에서 distPx 만큼 뒤 자리
    let rem = distPx; for (let i = 1; i < trail.length; i++) { const a = trail[i - 1], b = trail[i], seg = Math.hypot(a.x - b.x, a.y - b.y) || 1e-6; if (rem <= seg) { const f = rem / seg; return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f }; } rem -= seg; }
    const l = trail[trail.length - 1] || { x: lastX, y: lastY }; return { x: l.x, y: l.y };
  }
  function drawPets(g, x, y, k) {
    const list = ids(); if (!list.length) return;
    const now = performance.now(), dt = lastT ? (now - lastT) / 1000 : 0; lastT = now; observe(dt); record(x, y);
    const s = ICON_PX * k, spacing = SPACING_PX * k;
    // 뒤쪽 펫부터 그려 앞쪽이 위에 오게
    for (let i = list.length - 1; i >= 0; i--) {
      let px, py;
      if (moving && trail.length > 2) { const p = along((i + 1) * spacing); px = p.x; py = p.y; }
      else { const row = Math.floor(i / IDLE_ROW), col = i % IDLE_ROW; px = x - dirX * (IDLE_DX * k) * (col + 1); py = y + (row * IDLE_DY + (col % 2 ? 4 : 0)) * k; }   // 서 있을 때: 뒤쪽에 줄 맞춰(겹치지 않게)
      const bob = moving ? Math.abs(Math.sin(now / 1000 * BOB_HZ + i)) * BOB_PX * k : 0, im = img(list[i]);
      try {
        g.save(); g.fillStyle = 'rgba(20,12,6,.3)'; g.beginPath(); g.ellipse(px, py, s * 0.45, s * 0.16, 0, 0, 7); g.fill();
        g.beginPath(); g.arc(px, py - s * 0.5 - bob, s * 0.5, 0, 7); g.closePath(); g.save(); g.clip();
        if (im) g.drawImage(im, px - s * 0.5, py - s - bob, s, s); else { g.fillStyle = '#e7d3a1'; g.fillRect(px - s * 0.5, py - s - bob, s, s); }
        g.restore(); g.strokeStyle = 'rgba(244,211,107,.9)'; g.lineWidth = 1.2 * k; g.beginPath(); g.arc(px, py - s * 0.5 - bob, s * 0.5, 0, 7); g.stroke(); g.restore();
      } catch (e) { try { g.restore(); } catch (e2) { } }
    }
  }
  if (typeof drawToken === 'function') {
    const _dt = drawToken;
    window.drawToken = drawToken = function (g, x, y, k) { const r = _dt.apply(this, arguments); try { drawPets(g, x, y, k || 1); } catch (e) { } return r; };
  }

  window.PetsFollow1207 = { cap, observe, ids, baseTier, ABS_MAX, TIER_LOW, TIER_MID, perfCap: () => perfCap, drawPets, along, _trail: trail };
})();
