/* 1123b 병사 성장(vet.js) — 웹 전투실험실·체험판 전투실험실 공용(체험판은 build_demo_lab.py 로 만듦). 본문 index.html 의 전역(ux·uhp·TD·TY·SVR…)을 읽고,
   damage·think·survive·shootArrow·updTags·setup·captureGen 을 감싸서 붙는다. 본문은 화살 45도·총 쏜 사람·탄약 문만 고친다.
   1) 계급: 병 = 이병(첫 전투)→일병→상병→병장(4번째부터), 병장이 Lv5 면 하사·Lv10 중사 / 초관 = 상사부터 2전투마다 소위·중위…대령 / 기수 = 하사부터
   2) 이번 전투 킬 수를 머리 위에 바로 · 3킬마다 1레벨(공격·체력 +5%/레벨) · 레벨마다 포션 +3 (새 병사 3개)
   3) 포션: 체력 35% 아래면 마셔 50% 회복(쿨 3초) · 쉬기: 5초 안 맞고 근접 적 없으면 초당 1.5% 회복
   4) 체력바 · 체력이 떨어져 물러난 병사(SVR)는 싸우지 않고 뒤에서 함성만
   5) 보급·치료대: 편마다 보병 3%(2~60명)가 뒤에 서서 7m 안 아군 체력 초당 5%·화살/탄 초당 4발 채움. 화살 40·탄 30·돌 30·투창 10, 다 쓰면 보급대로
   6) 화살·탄 궤적 선 · 죽인 자리에 병종 아이콘 1초(기병 돌격 = 말 🐎) · 레벨업·포션 글자
   7) 싸움이 끝난 뒤 병사를 누르면 그 부대(같은 편·같은 병종) 계급표
   8) 장수가 적장을 베거나 사로잡으면 장수열전(localStorage jw_yeoljeon)에 기록 · 「장수열전」 단추
   아군(PS) 병사 기록은 localStorage jw_vet_roster 에 병종별로 남아 다음 전투에 이어진다. 끄기: ?vet=0 */
(function () {
  'use strict';
  if (/[?&]vet=0/.test(location.search)) return;
  const VOFF = new Set(((/[?&]vetoff=([\w,]+)/.exec(location.search) || [0, ''])[1]).split(',')); const on = k => !VOFF.has(k); const VPM = +((/[?&]vpm=(\d)/.exec(location.search) || [0, '0'])[1]); // 포션 조건: 0 아무때나 · 1 물러나서 근접 적 없을 때(기본) · 2 근접 적 없을 때 // 시험: arc,pot,rest,med,ammo,shout,lv
  // ---- 숫자 (매직 넘버 대신 한곳에) ----
  const C = {
    KILLS_PER_LV: 3, FOE_POT: !/[?&]foepot=0/.test(location.search), FOE_POT_HEAL: (+(/[?&]fsol=([\d.]+)/.exec(location.search) || [0, 0.15])[1]), FOE_POT_START: (+(/[?&]fst=(\d+)/.exec(location.search) || [0, 1])[1]), FOE_POT_PER_LV: (+(/[?&]fplv=(\d+)/.exec(location.search) || [0, 0])[1]), /* 1124c 적 병사 포션 15% 1개 (planV9 E15_1 −7.4 vs 아군만 −11.1, V11·V12 확인) */ LV_BONUS: 0.05, POT_START: 3, POT_PER_LV: 3, POT_HP: 0.35, POT_HEAL: 0.5, POT_CD: 3,
    REST_AFTER: 5, REST_RATE: 0.015, STEP_EVERY: 0.25,
    MED_FR: 0.03, MED_MIN: 2, MED_MAX: 60, MED_R: 7, MED_HEAL: 0.05, MED_AMMO: 4, MED_BACK: 12, MED_ARRIVE: 2,
    AMMO: { bow: 40, gun: 30, sling: 30, jav: 10 }, AMMO_LOW_GO: 0,
    CAV_SKULL_V: 4, SKULL_T: 1.0, POP_T: 1.2, FX_MAX: 600, FX_DRAW_CAP: 200, FX_DRAW_CAP_HUGE: 60, // 1124i: 큰 판에서 해골·포션 글자 목록 상한(오래된 것부터 버림) · 한 프레임 그리는 수 상한
    DRAW_CAP: 500, DRAW_CAP_HUGE: 80, HUGE_NU: 8000, /* 1124i: 대군이면 머리 표시 상한 · 1124m 150→80 (유니티 시험: 큰 판 글자 비용) */ DRAW_R_MIN: 30, DRAW_R_K: 1.1, BAR_DIST: 140, RANK_DIST: 40, TRACER_CAP: 700,
    ROSTER_KEY: 'jw_vet_roster', YJ_KEY: 'jw_yeoljeon', ROSTER_CAP: 4000, YJ_CAP: 500,
    PROMO_SGT_LV: 5, PROMO_SSG_LV: 10, OFF_RANK_EVERY: 2,
  };
  const RANK_SOL = ['이병', '일병', '상병', '병장', '하사', '중사'];
  const RANK_OFF = ['상사', '소위', '중위', '대위', '소령', '중령', '대령'];
  const RANK_FLAG = ['하사', '중사', '상사', '원사'];
  // 본문 전역은 같은 전역 렉시컬 범위라 이름으로 바로 읽힌다 (const/let 포함)
  const N = MAX;
  const VK = new Int16Array(N), VLV = new Int16Array(N), VPOT = new Int16Array(N), VB = new Int16Array(N), VTK = new Int32Array(N);
  const VAMMO = new Int16Array(N).fill(-1), VMED = new Uint8Array(N), VSEEN = new Uint8Array(N), VREC = new Array(N).fill(null);
  const VHIT = new Float32Array(N), VPCD = new Float32Array(N); let VT = 0, acc = 0, battleOn = false, savedEnd = false, MEDL = [[], []];
  const FX = []; // {x,y,z,t0,txt,col}
  // 1127 오너 허락(표시만): 머리 위·쓰러진 자리 글자(무기 [창]·[칼]…, LEVEL UP, +포션)는 기본 안 띄움 — 성장 규칙·숫자는 그대로, 처치 내용은 오른쪽 처치 알림·전투 보고로. ?vetfx=1 예전처럼. 유니티 Vet.SHOWFX 와 같음
  const VETFX = /[?&]vetfx=1\b/.test(location.search);
  function addFx(f) { if (!VETFX) return; if (FX.length >= C.FX_MAX) FX.splice(0, FX.length - C.FX_MAX + 1); FX.push(f); }
  window.VET = { on, C, VK, VLV, VPOT, VMED, VAMMO, rank: i => rankOf(i), stat: () => vetStat() };

  // ---- 기록 저장 ----
  const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  let ROSTER = {}; // 병종이름 → [{b,k,p}] (b=지난 전투 수, k=총 킬, p=포션)
  const isMan = i => { const t = utype[i], d = TD[t]; return d && !d.veh && isHuman(t); };
  const isLeader = i => { const t = utype[i]; return t === TY.GEN || t === TY.HERO || t === TY.GBOW || t === TY.GGUN || (LEADN[i] && t !== TY.OFF && t !== TY.FLAGH); };
  const isSoldier = i => isMan(i) && !isLeader(i) && i !== heroIdx;
  const lvOf = k => Math.floor(k / C.KILLS_PER_LV);
  function rankOf(i) {
    const t = utype[i], b = VB[i]; // b = 이번이 몇 번째 전투인지 (1부터)
    if (isLeader(i)) return LEADN[i] ? '장수' : '장수';
    if (t === TY.OFF) return RANK_OFF[Math.min(RANK_OFF.length - 1, Math.floor((b - 1) / C.OFF_RANK_EVERY))];
    if (TY.FLAGH !== undefined && t === TY.FLAGH) return RANK_FLAG[Math.min(RANK_FLAG.length - 1, Math.floor((b - 1) / C.OFF_RANK_EVERY))];
    let r = Math.min(3, b - 1); if (r === 3) { if (VLV[i] >= C.PROMO_SSG_LV) r = 5; else if (VLV[i] >= C.PROMO_SGT_LV) r = 4; }
    return RANK_SOL[r];
  }
  function ammoFor(i) { const t = utype[i], d = TD[t]; if (!d) return -1; if (TY.SLING !== undefined && t === TY.SLING) return C.AMMO.sling; if (TY.JAV !== undefined && t === TY.JAV) return C.AMMO.jav; if (d.w === 'gun') return C.AMMO.gun; if (d.w === 'bow' || (typeof UHA !== 'undefined' && UHA[i])) return C.AMMO.bow; return -1; }

  // ---- 전투 시작: 기록 나눠 주기 ----
  function resetBattle() {
    VK.fill(0); VLV.fill(0); VPOT.fill(0); VB.fill(0); VTK.fill(0); VAMMO.fill(-1); VMED.fill(0); VSEEN.fill(0); VREC.fill(null); VHIT.fill(0); VPCD.fill(0);
    VT = 0; acc = 0; savedEnd = false; battleOn = true; FX.length = 0; MEDL = [[], []]; ROSTER = lsGet(C.ROSTER_KEY, {}); for (const k in ROSTER) ROSTER[k].sort((a, b) => b.b - a.b || b.k - a.k);
  }
  function seeUnit(i) {
    VSEEN[i] = 1; if (!isMan(i)) return; VAMMO[i] = ammoFor(i);
    if (isLeader(i)) { VB[i] = 1; return; }
    let rec = null; const key = TD[utype[i]].n;
    if (uside[i] === PS && ROSTER[key] && ROSTER[key].length) rec = ROSTER[key].shift();
    if (!rec) rec = uside[i] === PS ? { b: 0, k: 0, p: C.POT_START } : { b: (i * 7919) % 4, k: 0, p: C.FOE_POT_START };
    VREC[i] = rec; VB[i] = rec.b + 1; VTK[i] = rec.k; VLV[i] = lvOf(rec.k); VPOT[i] = uside[i] === PS || C.FOE_POT ? rec.p : 0; // 포션은 아군 지급품 (적에게 주면 아군 후퇴·회복 장점이 사라져 전투가 크게 나빠짐: 1123c 시험 +34~+47)
    if (VLV[i] > 0 && on('lv')) { const m = 1 + C.LV_BONUS * VLV[i]; umaxhp[i] *= m; uhp[i] *= m; }
  }
  function pickMedics() {
    for (const s of [0, 1]) {
      const L = []; for (let i = 0; i < NU; i++) if (uside[i] === s && ualive[i] && isSoldier(i) && utype[i] !== TY.OFF && !TD[utype[i]].range && !TD[utype[i]].mount) L.push(i);
      const want = Math.max(C.MED_MIN, Math.min(C.MED_MAX, Math.round(L.length * C.MED_FR))); if (L.length < want * 3) continue;
      const step = L.length / want; for (let q = 0; q < want; q++) { const i = L[Math.floor(q * step + step / 2)]; VMED[i] = 1; MEDL[s].push(i); }
    }
  }
  function saveRoster() {
    if (savedEnd) return; savedEnd = true; const R = lsGet(C.ROSTER_KEY, {});
    // 이번에 나간 병사는 뽑아 왔으니(R 은 남은 예비 기록), 살아 돌아온 병사만 되돌려 넣는다
    const back = {}; for (const k in ROSTER) back[k] = ROSTER[k].slice(); // 안 나간 기록
    for (let i = 0; i < NU; i++) {
      if (uside[i] !== PS || !VREC[i] || isLeader(i)) continue; if (!ualive[i] && !(typeof uesc !== 'undefined' && uesc[i])) continue;
      const key = TD[utype[i]].n; (back[key] = back[key] || []).push({ b: VB[i], k: VTK[i], p: VPOT[i] });
    }
    for (const k in back) { back[k].sort((a, b) => b.b - a.b || b.k - a.k); if (back[k].length > C.ROSTER_CAP) back[k].length = C.ROSTER_CAP; }
    lsSet(C.ROSTER_KEY, back); void R;
  }

  // ---- 킬·레벨·장수열전 ----
  function onKill(a, j) {
    if (a < 0 || a >= NU || uside[a] === uside[j] || uside[a] > 1) return;
    VK[a]++; VTK[a]++; const lv = lvOf(VTK[a]);
    if (lv > VLV[a] && isSoldier(a)) { const m = !on('lv') ? 1 : (1 + C.LV_BONUS * lv) / (1 + C.LV_BONUS * VLV[a]); umaxhp[a] *= m; uhp[a] = Math.min(umaxhp[a], uhp[a] * m); if (uside[a] === PS || C.FOE_POT) VPOT[a] += (uside[a] === PS ? C.POT_PER_LV : C.FOE_POT_PER_LV) * (lv - VLV[a]); VLV[a] = lv; pop(a, 'LEVEL UP Lv' + lv, '#ffd84a'); }
    else VLV[a] = Math.max(VLV[a], lv);
    addFx({ x: ux[j], y: 1.6, z: uz[j], t0: VT, txt: killIcon(a), col: '#fff', big: 1 }); // 1123b 사용자 22:41: 기병 돌격 킬 = 말, 그 밖은 병종 아이콘 1초
    if (isLeader(a) && isLeader(j)) yeol(a, j, '베었다');
  }
  function killIcon(a) {
    const t = utype[a], d = TD[t]; if (!d) return '✖';
    if (d.mount && Math.hypot(uvx[a], uvz[a]) > C.CAV_SKULL_V) return '🐎';
    if (TY.SLING !== undefined && t === TY.SLING) return '🪨'; if (TY.JAV !== undefined && t === TY.JAV) return '🎯';
    if (d.w === 'gun') return '💥'; if (d.w === 'bow' || (typeof UHA !== 'undefined' && UHA[a])) return '🏹';
    if (d.mount) return '🐴'; if (d.w === 'spear' || d.w === 'glaive') return '🔱'; if (isLeader(a)) return '👑'; return '⚔';
  }
  function nameOf(i) { return LEADN[i] || (i === heroIdx ? '총대장' : TD[utype[i]].n); }
  function yeol(a, j, how) {
    const L = lsGet(C.YJ_KEY, []); const where = (window.VET_PLACE || document.title || '').slice(0, 40);
    L.push({ d: new Date().toISOString().slice(0, 16).replace('T', ' '), k: nameOf(a), side: uside[a] === PS ? '아군' : '적군', v: nameOf(j), how, where });
    if (L.length > C.YJ_CAP) L.splice(0, L.length - C.YJ_CAP); lsSet(C.YJ_KEY, L);
    try { flash('장수열전: ' + nameOf(a) + ' — ' + nameOf(j) + ' 을(를) ' + how); } catch (e) { }
  }
  function pop(i, txt, col) { addFx({ x: ux[i], y: 2.4, z: uz[i], t0: VT, txt, col }); }

  // ---- 감싸기 ----
  const _dm = damage; damage = function (j, dmg) {
    const a = SRC >= 0 ? SRC : ATK >= 0 ? ATK : (window.VKA >= 0 ? window.VKA : -1);
    if (a >= 0 && a < NU && battleOn) {
      if (VMED[a] || (on('shout') && SVR[a] && isSoldier(a))) return; // 치료대·물러난 부상병은 싸우지 않는다
      if (VLV[a] > 0 && on('lv')) arguments[1] = dmg * (1 + C.LV_BONUS * VLV[a]);
    }
    const was = ualive[j]; VHIT[j] = VT; const r = _dm.apply(this, arguments);
    if (was && !ualive[j] && battleOn) onKill(a, j);
    return r;
  };
  if (typeof captureGen === 'function') { const _cg = captureGen; captureGen = function (j) { const a = SRC >= 0 ? SRC : ATK; const r = _cg.apply(this, arguments); try { if (a >= 0 && isLeader(a)) yeol(a, j, '사로잡았다'); } catch (e) { } return r; }; }
  window.vetAmmo = function (i) { if (!battleOn || VAMMO[i] < 0 || !on('ammo')) return true; if (VAMMO[i] === 0) return false; VAMMO[i]--; return true; };
  const SHOTS = []; window.vetShot = function (i, j) { if (SHOTS.length < 200) SHOTS.push({ x0: ux[i], z0: uz[i], x1: ux[j], z1: uz[j], t0: VT }); };
  const _sv = survive; survive = function (i, j, t, d, dt, wx, wz, want) {
    if (battleOn && VMED[i]) { // 치료대: 본대 뒤에 선다
      const s = uside[i], es = 1 - s, ocx = SCEN[s][0], ocz = SCEN[s][1]; let ax = SCEN[es][0] - ocx, az = SCEN[es][1] - ocz; const l = Math.hypot(ax, az) || 1; ax /= l; az /= l;
      const gx = ocx - ax * C.MED_BACK - ux[i], gz = ocz - az * C.MED_BACK - uz[i], gl = Math.hypot(gx, gz);
      if (gl > C.MED_ARRIVE) { SVO[0] = gx / gl; SVO[1] = gz / gl; SVO[2] = 1; } else SVO[2] = 0; return true;
    }
    if (battleOn && VAMMO[i] === 0 && MEDL[uside[i]].length) { // 탄약이 떨어지면 가까운 보급대로
      let b = -1, bd = 1e9; for (const m of MEDL[uside[i]]) { if (!ualive[m]) continue; const dd = (ux[m] - ux[i]) ** 2 + (uz[m] - uz[i]) ** 2; if (dd < bd) { bd = dd; b = m; } }
      if (b >= 0) { const gx = ux[b] - ux[i], gz = uz[b] - uz[i], gl = Math.hypot(gx, gz); if (gl > C.MED_R * 0.6) { SVO[0] = gx / gl; SVO[1] = gz / gl; SVO[2] = 1; return true; } SVO[2] = 0; return true; }
    }
    return _sv.apply(this, arguments);
  };
  const _th = think; think = function (dt) {
    const r = _th.apply(this, arguments); if (!battleOn || !running) return r; VT += dt; acc += dt;
    for (let i = 0; i < NU; i++) if (!VSEEN[i]) seeUnit(i);
    if (on('med') && VT > dt * 1.5 && !MEDL[0].length && !MEDL[1].length && VT < 1) pickMedics();
    if (acc >= C.STEP_EVERY) { vetStep(acc); acc = 0; }
    if (ended && !savedEnd) saveRoster();
    return r;
  };
  function vetStep(dt) {
    // 치료대 둘레: 체력·탄약 (치료대를 MED_R 크기 칸에 넣고 병사는 둘레 9칸만 본다)
    const cell = C.MED_R, MC = new Map(), key = (x, z) => ((Math.floor(x / cell) + 4096) * 8192 + (Math.floor(z / cell) + 4096));
    for (const s of [0, 1]) for (const m of MEDL[s]) if (ualive[m]) { const k = key(ux[m], uz[m]) * 2 + s; let a = MC.get(k); if (!a) MC.set(k, a = []); a.push(m); }
    if (MC.size) { const r2 = C.MED_R * C.MED_R;
      for (let i = 0; i < NU; i++) { if (!ualive[i] || uside[i] > 1 || VMED[i]) continue; const s = uside[i], cx = Math.floor(ux[i] / cell), cz = Math.floor(uz[i] / cell); let near = false;
        for (let b = -1; b <= 1 && !near; b++) for (let q = -1; q <= 1 && !near; q++) { const a = MC.get(((cx + q + 4096) * 8192 + (cz + b + 4096)) * 2 + s); if (!a) continue; for (const m of a) { const dx = ux[i] - ux[m], dz = uz[i] - uz[m]; if (dx * dx + dz * dz <= r2) { near = true; break; } } }
        if (!near) continue; if (uhp[i] < umaxhp[i]) uhp[i] = Math.min(umaxhp[i], uhp[i] + umaxhp[i] * C.MED_HEAL * dt);
        if (VAMMO[i] >= 0) VAMMO[i] = Math.min(ammoFor(i), VAMMO[i] + Math.ceil(C.MED_AMMO * dt)); } }
    for (let i = 0; i < NU; i++) {
      if (!ualive[i] || !isSoldier(i) || uside[i] > 1) continue; const mh = umaxhp[i]; if (mh <= 0) continue;
      if (VPCD[i] > 0) VPCD[i] -= dt;
      if (on('pot') && VPOT[i] > 0 && VPCD[i] <= 0 && uhp[i] < mh * C.POT_HP && (VPM === 0 || (!SVM[i] && (VPM === 2 || SVR[i])))) { uhp[i] = Math.min(mh, uhp[i] + mh * (uside[i] === PS ? C.POT_HEAL : C.FOE_POT_HEAL)); VPOT[i]--; VPCD[i] = C.POT_CD; pop(i, '+포션', '#7dff8a'); }
      else if (on('rest') && VT - VHIT[i] > C.REST_AFTER && !SVM[i] && uhp[i] < mh) uhp[i] = Math.min(mh, uhp[i] + mh * C.REST_RATE * dt);
    }
  }
  const _setup = setup; setup = function () { const r = _setup.apply(this, arguments); resetBattle(); closePanel(); return r; };

  // ---- 그리기 (화면 위 2D 판) ----
  const cvs = document.createElement('canvas'); cvs.id = 'vetcv'; cvs.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:5';
  const attach = () => { if (document.body && !cvs.parentNode) document.body.appendChild(cvs); }; attach(); document.addEventListener('DOMContentLoaded', attach);
  const g = cvs.getContext('2d'); let W = 0, H2 = 0;
  const _ut = updTags; updTags = function () { const r = _ut.apply(this, arguments); try { draw(); } catch (e) { } return r; };
  function draw() {
    if (!g || !g.clearRect) return; const w = innerWidth, h = innerHeight; if (w !== W || h !== H2) { W = cvs.width = w; H2 = cvs.height = h; }
    g.clearRect(0, 0, w, h); if (!battleOn || NU <= 0) return;
    const RR = Math.max(C.DRAW_R_MIN, camS.dist * C.DRAW_R_K), R2 = RR * RR, showBar = camS.dist < C.BAR_DIST, showRank = camS.dist < C.RANK_DIST;
    let n = 0; g.font = 'bold 11px sans-serif'; g.textAlign = 'center';
    // 화살·탄 궤적 선
    if (typeof alife !== 'undefined') {
      let c = 0; g.lineWidth = 1.4; g.strokeStyle = 'rgba(255,245,210,0.85)'; g.beginPath();
      for (let k = 0; k < alife.length && c < C.TRACER_CAP; k++) { if (alife[k] !== 1) continue; const o = k * 3, dx = ax[o] - camS.tx, dz = ax[o + 2] - camS.tz; if (dx * dx + dz * dz > R2 * 2) continue;
        const p1 = proj(ax[o], ax[o + 1], ax[o + 2]), p0 = proj(ax[o] - av[o] * 0.12, ax[o + 1] - av[o + 1] * 0.12, ax[o + 2] - av[o + 2] * 0.12); if (!p1 || !p0) continue; g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); c++; }
      g.stroke();
    }
    g.strokeStyle = 'rgba(255,220,120,0.95)'; g.lineWidth = 2; g.beginPath();
    for (let q = SHOTS.length - 1; q >= 0; q--) { const s = SHOTS[q], a = VT - s.t0; if (a > 0.15 || a < 0) { SHOTS.splice(q, 1); continue; } const p0 = proj(s.x0, 1.5, s.z0), p1 = proj(s.x1, 1.2, s.z1); if (p0 && p1) { g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); } }
    g.stroke();
    // 병사마다: 체력바·킬 수·계급·치료대 표시·부상병 함성
    const tnow = performance.now() / 1000;
    const cap = NU > C.HUGE_NU ? C.DRAW_CAP_HUGE : C.DRAW_CAP;
    for (let i = 0; i < NU && n < cap; i++) {
      if (!ualive[i] || !isMan(i) || i === heroIdx) continue; const dx = ux[i] - camS.tx, dz = uz[i] - camS.tz; if (dx * dx + dz * dz > R2) continue;
      const o = i * NP * 3; const p = proj(X[o], X[o + 1] + 0.55 * (TD[utype[i]].s || 1) + (TD[utype[i]].mount ? 0.2 : 0), X[o + 2]); if (!p) continue; n++;
      const x = p[0], y = p[1];
      if (showBar && !isLeader(i)) { const f = Math.max(0, Math.min(1, uhp[i] / umaxhp[i])); g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(x - 9, y - 4, 18, 3); g.fillStyle = uside[i] === PS ? (f > 0.5 ? '#4fdc5a' : f > 0.25 ? '#f0c030' : '#ff4a3a') : (f > 0.5 ? '#e05050' : '#ff9a40'); g.fillRect(x - 9, y - 4, 18 * f, 3); }
      if (VMED[i]) { g.fillStyle = '#ff3b3b'; g.fillText('✚', x, y - 7); continue; }
      if (VK[i] > 0) { g.fillStyle = '#ffe14a'; g.fillText('⚔' + VK[i], x, y - 7); }
      if (showRank && !isLeader(i)) { g.fillStyle = 'rgba(230,240,255,0.9)'; g.fillText(rankOf(i) + (VLV[i] ? ' Lv' + VLV[i] : ''), x, y - (VK[i] > 0 ? 19 : 7)); }
      if (SVR[i] && isSoldier(i) && ((Math.floor(tnow / 1.2 + i * 0.37)) % 3 === 0)) { g.fillStyle = '#fff'; g.fillText('와아아!', x, y - 30); }
      if (VAMMO[i] === 0) { g.fillStyle = '#9ad0ff'; g.fillText('화살 없음', x, y + 10); }
    }
    // 해골·레벨업·포션 글자
    { let w = 0; for (let q = 0; q < FX.length; q++) { const f = FX[q], a = VT - f.t0; if (a <= (f.big ? C.SKULL_T : C.POP_T) && a >= 0) FX[w++] = f; } FX.length = w; } // 다 된 글자는 한 번에 지움
    const fcap = NU > C.HUGE_NU ? C.FX_DRAW_CAP_HUGE : C.FX_DRAW_CAP; /* 1124m 대군은 FX 글자 60개까지 */ for (let q = FX.length - 1, nf = 0; q >= 0 && nf < fcap; q--) { const f = FX[q], a = VT - f.t0, life = f.big ? C.SKULL_T : C.POP_T; const fdx = f.x - camS.tx, fdz = f.z - camS.tz; if (fdx * fdx + fdz * fdz > R2) continue;
      const p = proj(f.x, f.y + (f.big ? 0 : a * 1.2), f.z); if (!p) continue; nf++; g.globalAlpha = 1 - a / life; g.font = f.big ? '14px sans-serif' : 'bold 12px sans-serif'; g.fillStyle = f.col; g.fillText(f.txt, p[0], p[1]); g.globalAlpha = 1; }
  }

  // ---- 싸움이 끝난 뒤 병사 누르기 → 부대 계급표 / 장수열전 단추 ----
  const css = document.createElement('style'); css.textContent = '#vetpan{position:fixed;right:14px;top:70px;width:330px;max-height:70vh;overflow:auto;background:rgba(18,16,12,.93);color:#eee;border:1px solid #a88c4a;border-radius:8px;padding:10px 12px;font:13px sans-serif;z-index:60;display:none}#vetpan h3{margin:0 0 6px;color:#ffd77a;font-size:15px}#vetpan table{width:100%;border-collapse:collapse}#vetpan td{padding:2px 4px;border-bottom:1px solid #333}#vetpan .x{float:right;cursor:pointer;color:#aaa}#vetyj{position:fixed;left:12px;bottom:56px;z-index:59;background:rgba(40,30,15,.85);color:#ffd77a;border:1px solid #a88c4a;border-radius:6px;padding:4px 9px;font:13px sans-serif;cursor:pointer}';
  const pan = document.createElement('div'); pan.id = 'vetpan'; const btn = document.createElement('div'); btn.id = 'vetyj'; btn.textContent = '📜 장수열전';
  const add = () => { if (document.body) { if (!css.parentNode) document.head.appendChild(css); if (!pan.parentNode) document.body.appendChild(pan); if (!btn.parentNode) document.body.appendChild(btn); } }; add(); document.addEventListener('DOMContentLoaded', add);
  function closePanel() { pan.style.display = 'none'; }
  pan.addEventListener('click', e => { if (e.target.classList && e.target.classList.contains('x')) closePanel(); });
  btn.addEventListener('click', e => { e.stopPropagation(); const L = lsGet(C.YJ_KEY, []); let h = '<span class="x">✕</span><h3>📜 장수열전</h3>';
    if (!L.length) h += '<div>아직 적장을 벤 장수가 없다.</div>'; else { h += '<table>'; for (let q = L.length - 1; q >= 0 && q > L.length - 101; q--) { const r = L[q]; h += `<tr><td>${esc(r.d)}</td><td><b>${esc(r.k)}</b>(${esc(r.side)}) — ${esc(r.v)} 을(를) ${esc(r.how)}${r.where ? ' · ' + esc(r.where) : ''}</td></tr>`; } h += '</table>'; }
    pan.innerHTML = h; pan.style.display = 'block'; });
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  window.addEventListener('click', e => {
    if (!battleOn || !ended || e.target === btn || pan.contains(e.target)) return;
    let b = -1, bd = 40 * 40; for (let i = 0; i < NU; i++) { if (!ualive[i] || !isMan(i)) continue; const o = i * NP * 3, p = proj(X[o], X[o + 1], X[o + 2]); if (!p) continue; const d = (p[0] - e.clientX) ** 2 + (p[1] - e.clientY) ** 2; if (d < bd) { bd = d; b = i; } }
    if (b >= 0) showUnit(b);
  }, true);
  function showUnit(b) {
    const s = uside[b], nm = TD[utype[b]].n, L = []; for (let i = 0; i < NU; i++) if (ualive[i] && uside[i] === s && TD[utype[i]].n === nm && isMan(i)) L.push(i);
    const cnt = {}; for (const i of L) { const r = VMED[i] ? '보급·치료대' : rankOf(i); cnt[r] = (cnt[r] || 0) + 1; }
    L.sort((p, q) => VK[q] - VK[p] || VTK[q] - VTK[p]);
    let h = `<span class="x">✕</span><h3>${s === PS ? '아군' : '적군'} ${esc(nm)} 부대 · ${L.length}명</h3><div>` + Object.entries(cnt).map(([k, v]) => `${esc(k)} ${v}`).join(' · ') + '</div><table><tr><td>계급</td><td>Lv</td><td>이번 킬</td><td>총 킬</td><td>포션</td></tr>';
    for (const i of L.slice(0, 30)) h += `<tr><td>${esc(VMED[i] ? '보급·치료대' : rankOf(i))}${i === b ? ' ◀' : ''}</td><td>${VLV[i]}</td><td>${VK[i]}</td><td>${VTK[i]}</td><td>${VPOT[i]}</td></tr>`;
    pan.innerHTML = h + '</table>'; pan.style.display = 'block';
  }
  function vetStat() { let k = 0, lv = 0, pot = 0, med = 0, dry = 0, mk = 0; for (let i = 0; i < NU; i++) { if (uside[i] > 1) continue; k += VK[i]; if (VLV[i] > lv) lv = VLV[i]; pot += VPOT[i]; med += VMED[i]; if (VAMMO[i] === 0) dry++; if (VK[i] > mk) mk = VK[i]; } return `vet kills=${k} maxKill=${mk} maxLv=${lv} pots=${pot} med=${med} dry=${dry} yj=${lsGet(C.YJ_KEY, []).length}`; }
  if (typeof running !== 'undefined' && NU > 0) resetBattle();
})();
