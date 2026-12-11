/* ==== labvs1211_sim.js — 병영 전투실험실 대전: 안드로이드 2D 전투 계산 (12/11 설계2 전투실험실대전_1211) ====
   설계: D:\조선입지전_새프로젝트\설계2\전투실험실대전_1211\설계서.md (3절 균형전 · 4절 붕괴전 · 6절 AI · 7절 승패)
         경기녹화_비석_공통.md 2-4절(같은 결과 조건: 시드 난수 · 고정 걸음 · 계산/그리기 분리)
   - 그리기 없음(DOM 없음). 노드에서도 돈다 → 단위 시험 _tools_labvs1211/labvs1211_test.js.
   - 고정 걸음 30Hz(DT = 1/30). 난수는 판 씨앗 mulberry32 하나(rng). 화면 dt·performance.now 를 계산에 쓰지 않는다.
   - 입력(명령) = { s: 걸음 번호, side: 0|1, k: 'form'|'order'|'rally', v } → 리플레이 = 머리말(cfg) + 입력 목록. 같은 cfg + 같은 입력 = 같은 결과.
   - 병과 값은 전투실험실 TD 표 그대로(창병 hp100·dmg20 · 검방패병 hp130·dmg22 · 궁병 hp70·사거리30 · 조총병 hp70·dmg36 · 기병 hp240·dmg30 · 총대장 hp3200·dmg75).
   - 테크(KTECH 7개)는 쪽마다 따로(side.kt). 체력 배율도 쪽마다(side.hpS). 실험실 3D 의 「한쪽에만 걸리던」 문제를 여기서는 처음부터 나눠 둠.
   - 진형 10개 = vsbattle.js VS_FORMS 와 같은 이름·같은 배율(atk·def·eng·spd·rng·hero). 2D 에는 전략(STRATS) 없음(설계서 5-2).
   - 승패(설계서 7-2): 상대 전멸 → 상대 총대장 전사 → 5분 끝 남은 병력 비율(2%포인트 이내 무승부). 포박은 2D 에 없음(확인 못 함). */
(function (root) {
'use strict';
const VER = '1211b';
const HZ = 30, DT = 1 / HZ, MAX_SEC = 300, MAX_STEP = MAX_SEC * HZ;
const FW = 170, FH = 110;                 // 들판(미터). 0쪽 = 아래(y 큼), 1쪽 = 위
const START_GAP = 70;                     // 두 진영 처음 간격(미터)
const SIDE_N = 150;                       // 안드로이드 한쪽 병력(임시값 — 설계서 3절, 성능 시험으로 확정)
const CAV_MAX = 0.2;                      // 균형전 기병 상한(한쪽의 20%) — 제안값: 기병이 몸값 없이 같은 머릿수면 모든 편성을 이김(시뮬 측정). 실험실 embed CAV_CAP(10%)와 같은 생각
/* 병과(전투실험실 TD 0~5). cls: 상성 계산용 */
const UT = [
  { k: 'spear', n: '창병', hp: 100, dmg: 20, reach: 2.1, spd: 3.3, cd: 1.1, cls: 'spear' },
  { k: 'shield', n: '검방패병', hp: 130, dmg: 22, reach: 1.5, spd: 3.1, cd: 0.9, cls: 'shield', shield: 1 },
  { k: 'bow', n: '궁병', hp: 70, dmg: 16, reach: 1.4, range: 30, spd: 3.0, cd: 2.4, cls: 'bow', arrow: 1 },
  { k: 'gun', n: '조총병', hp: 70, dmg: 36, reach: 1.4, range: 34, spd: 2.8, cd: 3.4, cls: 'gun' },
  { k: 'cav', n: '기병', hp: 240, dmg: 30, reach: 2.4, spd: 15.5, cd: 1.0, cls: 'cav', mount: 1 },
  { k: 'hero', n: '총대장', hp: 3200, dmg: 75, reach: 3.2, spd: 9, cd: 0.72, cls: 'hero', mount: 1, aoe: 1 }
];
const HERO = 5;
/* 상성(army.js UNITS 설명): 창병>기병 · 검방>궁병 · 궁병>창병·검방 · 기병>검방·궁병. 조총은 궁병 계열. */
const COUNTER = { spear: { cav: 2.0 }, shield: { bow: 1.3, gun: 1.3 }, bow: { spear: 1.2, shield: 1.15 }, gun: { spear: 1.2, shield: 1.15 }, cav: { shield: 1.3, bow: 1.4, gun: 1.4 } };
/* 진형 10개 — vsbattle.js VS_FORMS 와 같은 값. eng(화면 px) → 교전 반경 미터 = eng/6 */
const FORMS = [
  { k: 'bang', atk: 1.0, def: 0.85, eng: 150 }, { k: 'won', atk: 0.95, def: 0.8, eng: 120 },
  { k: 'chu', atk: 1.2, def: 1.1, eng: 230 }, { k: 'jang', atk: 1.0, def: 1.15, eng: 160, spd: 1.25 },
  { k: 'an', atk: 1.0, def: 1.0, eng: 150, rng: 1.25 }, { k: 'eo', atk: 1.15, def: 0.95, eng: 200 },
  { k: 'hak', atk: 1.1, def: 1.0, eng: 240, rng: 1.1 }, { k: 'il', atk: 1.05, def: 1.0, eng: 170 },
  { k: 'dia', atk: 0.95, def: 0.9, eng: 110, hero: 0.6 }, { k: 'eon', atk: 1.1, def: 0.95, eng: 190 }
];
const KT_ALL = { warcry: true, horse: true, hbow: true, mounted: true, ram: true, shield: true, paper: true };   // 균형전 = 7개 모두 켬(master 확정 12/11)
const SV_TONG_ARENA = 50;                 // 실험실 기본 부대 지능(균형전 양쪽 고정)
/* AI 3단계(설계서 6-2): 반응 늦음 2초·1초·0.4초, 무술 칸(여기서는 호령) 사용 여부 */
const AI_LV = [
  { n: 'novice', elo: 1100, react: 2.0, tong: 30, rally: false, adapt: false, pickForm: false },
  { n: 'skilled', elo: 1400, react: 1.0, tong: SV_TONG_ARENA, rally: true, adapt: false, pickForm: true },
  { n: 'master', elo: 1700, react: 0.4, tong: 80, rally: true, adapt: true, pickForm: true }
];
let FORM_HW = 20, FORM_D = 26, CROWD_M = 2.5;
const ANCHOR_STOP = 28, HERO_TGT_K = 1.7;   // 총대장은 호위 속에 있어 겨누기 어려움(거리 1.7배로 침)
const RALLY_CD = 20, RALLY_CD_CRY = 12, RALLY_DUR = 6, RALLY_R = 22, RALLY_K = 1.2, RALLY_K_CRY = 1.34;

function mulberry32(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function hashStr(s) { let h = 2166136261 >>> 0; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; }

/* 편성: 5병과 머릿수 합 = SIDE_N. 모자라면 비율대로 채움(설계서 5-3) */
function fillComp(c, n, cavMax) {
  n = n || SIDE_N; const a = [0, 1, 2, 3, 4].map(i => Math.max(0, Math.round(+((c || [])[i]) || 0)));
  let t = a.reduce((x, y) => x + y, 0);
  if (t <= 0) return [30, 30, 30, 30, 30].map(v => Math.round(v * n / 150));
  if (t !== n) { const k = n / t; for (let i = 0; i < 5; i++) a[i] = Math.floor(a[i] * k); t = a.reduce((x, y) => x + y, 0); let i = 0; while (t < n) { a[i % 5]++; t++; i++; } }
  if (cavMax != null && a[4] > Math.floor(n * cavMax)) { let over = a[4] - Math.floor(n * cavMax); a[4] -= over; for (let i = 0; over > 0; i = (i + 1) % 4) { a[i]++; over--; } }
  return a;
}
/* 진형 자리(앞 = +f, 옆 = s). 대략 vsbattle vsFormPos 모양을 미터로 */
function formSlots(k, n) {
  const P = [], sp = 1.6;
  if (k === 'bang') { const c = Math.ceil(Math.sqrt(n * 1.6)); for (let i = 0; P.length < n; i++) P.push([-(Math.floor(i / c)) * sp, (i % c - (c - 1) / 2) * sp]); }
  else if (k === 'won') { for (let r = 1; P.length < n; r++) { const c = Math.max(6, Math.floor(2 * Math.PI * r * 1.05)); for (let i = 0; i < c && P.length < n; i++) { const a = i / c * Math.PI * 2 + r * 0.3; P.push([Math.cos(a) * r * sp * 1.1, Math.sin(a) * r * sp * 1.1]); } } }
  else if (k === 'chu' || k === 'eo') { const st = k === 'eo' ? 1.35 : 1; for (let j = 0; P.length < n; j++) { const c = j + 1; for (let i = 0; i < c && P.length < n; i++) P.push([-j * sp * (k === 'eo' ? 0.85 : 1), ((i - (c - 1) / 2) * st + (k === 'eo' && j % 2 ? 0.35 : 0)) * sp]); } }
  else if (k === 'jang') { for (let i = 0; P.length < n; i++) P.push([-Math.floor(i / 2) * sp, (i % 2 ? 0.55 : -0.55) * sp]); }
  else if (k === 'an') { for (let i = 0; P.length < n; i++) { const L = i % 3, m = Math.floor(i / 3); const s = (m - n / 6) * sp; P.push([-Math.abs(s) * 0.5 + (1 - L) * sp, s]); } }
  else if (k === 'hak') { for (let layer = 0; P.length < n; layer++) { const R = 6 + layer * 1.6; const c = Math.floor(R * 2.2); for (let i = 0; i < c && P.length < n; i++) { const th = -1.95 + i / Math.max(1, c - 1) * 3.9; P.push([Math.cos(th) * R - R * 0.8, Math.sin(th) * R * 1.4]); } } }
  else if (k === 'il') { for (let i = 0; P.length < n; i++) { const row = i % 2, m = Math.floor(i / 2); P.push([row ? -sp : 0, (m % 2 ? 1 : -1) * Math.ceil(m / 2) * sp * 0.95]); } }
  else if (k === 'dia') { for (let r = 1; P.length < n; r++) for (let i = -r; i <= r && P.length < n; i++) { const j = r - Math.abs(i); P.push([i * sp * 0.9, j * sp * 0.9]); if (j && P.length < n) P.push([i * sp * 0.9, -j * sp * 0.9]); } }
  else { for (let layer = 0; P.length < n; layer++) { const R = 7 + layer * 1.6; const c = Math.floor(R * 1.8); for (let i = 0; i < c && P.length < n; i++) { const th = -1.25 + i / Math.max(1, c - 1) * 2.5; P.push([Math.cos(th) * R - R * 0.75, Math.sin(th) * R * 1.3]); } } }
  // 무게중심을 0 으로
  // 폭·깊이 상한(반폭 FORM_HW · 깊이 FORM_D 미터) — 2D 에서 진형 모양만으로 한쪽이 늘 이기지 않게 크기를 맞춤(모양은 유지)
  { let f0 = 1e9, f1 = -1e9, s1 = 0; for (const p of P) { f0 = Math.min(f0, p[0]); f1 = Math.max(f1, p[0]); s1 = Math.max(s1, Math.abs(p[1])); }
    const kf = f1 - f0 > FORM_D ? FORM_D / (f1 - f0) : 1, ks = s1 > FORM_HW ? FORM_HW / s1 : 1; for (const p of P) { p[0] *= kf; p[1] *= ks; } }
  let mf = 0, ms = 0; for (const p of P) { mf += p[0]; ms += p[1]; } mf /= P.length || 1; ms /= P.length || 1;
  // 앞쪽 자리부터(같은 줄은 가운데부터) → 앞줄 창·검방, 뒷줄 궁·조총이 어느 진형에서나 지켜짐
  return P.map(p => [p[0] - mf, p[1] - ms]).sort((p, q) => (q[0] - p[0]) || (Math.abs(p[1]) - Math.abs(q[1])));
}
/* 쪽 값 만들기(설계서 3절 균형전 · 4-1 붕괴전). raw = { mode, comp, form, pow, job, tong, mu, kt, hpS, ai } */
function sideOf(raw, mode) {
  const bal = mode !== 'collapse';
  const r = raw || {};
  return {
    comp: fillComp(r.comp, r.n || SIDE_N, bal ? CAV_MAX : null), form: clamp((r.form | 0), 0, 9), name: String(r.name || ''),
    pow: bal ? 1 : clamp(+r.pow || 1, 0.5, 2.5),          // 병력 배율(armyMult·무장) — 균형전 1
    job: bal ? 1 : clamp(+r.job || 1, 1, 1.2),            // 직업 배율(hasProf 1.1·1.15·1.2) — 균형전 1
    tong: bal ? (r.ai != null ? AI_LV[r.ai].tong : SV_TONG_ARENA) : clamp(r.tong == null || r.tong < 0 ? SV_TONG_ARENA : +r.tong, 0, 100),
    mu: bal ? -1 : (r.mu == null ? -1 : clamp(+r.mu, -1, 100)),
    kt: bal ? Object.assign({}, KT_ALL) : Object.assign({ warcry: false, horse: false, hbow: false, mounted: false, ram: false, shield: false, paper: false }, r.kt || {}),
    hpS: bal ? 1 : clamp(+r.hpS || 1, 0.5, 2.2),
    ai: r.ai == null ? -1 : clamp(r.ai | 0, 0, 2)
  };
}

/* ---------- 판 만들기 ---------- */
function create(cfg) {
  const seed = (cfg.seed >>> 0) || 1, rng = mulberry32(seed);
  const mode = cfg.mode === 'collapse' ? 'collapse' : 'balance';
  const S = { ver: VER, seed, mode, rng, step: 0, done: false, result: null, sides: [sideOf(cfg.sides[0], mode), sideOf(cfg.sides[1], mode)],
    U: [], order: ['hold', 'hold'], form: [0, 0], anchor: [[FW / 2, FH / 2 + START_GAP / 2], [FW / 2, FH / 2 - START_GAP / 2]],
    rallyCd: [0, 0], rallyT: [0, 0], dq: [], hero: [-1, -1], start: [0, 0], ev: [], inputs: [], aiS: [null, null], lastLead: -1 };
  for (let side = 0; side < 2; side++) {
    const sd = S.sides[side]; S.form[side] = sd.form;
    const ids = []; sd.comp.forEach((c, t) => { for (let i = 0; i < c; i++) ids.push(t); });
    // 같은 병과끼리 붙여 세우되(앞줄 창·검방, 뒷줄 궁·조총, 날개 기병), 순서는 진형 자리 순서
    const ord = [1, 0, 4, 2, 3]; ids.sort((a, b) => ord.indexOf(a) - ord.indexOf(b));
    const slots = formSlots(FORMS[sd.form].k, ids.length);
    const dir = side === 0 ? -1 : 1;     // 앞(+f) 방향 y: 0쪽은 위(-y)로 나아감
    ids.forEach((t, i) => addUnit(S, side, t, slots[i], dir));
    const back = Math.min(-8, slots.reduce((m, q) => Math.min(m, q[0]), 0)) - 4;   // 총대장은 진 맨 뒤(앞장서지 않음). 얇은 진형에서도 앞줄에서 12m 넘게 뒤
    S.hero[side] = addUnit(S, side, HERO, [back, 0], dir);
    S.start[side] = ids.length + 1;
    if (sd.ai >= 0) S.aiS[side] = { lv: AI_LV[sd.ai], next: 0, decided: false };
  }
  return S;
}
function addUnit(S, side, t, slot, dir) {
  const d = UT[t], sd = S.sides[side];
  let hp = d.hp * sd.hpS; if (t === HERO) hp *= 1.3;            // 실험실과 같이 총대장 체력 ×1.3
  const x = S.anchor[side][0] + slot[1], y = S.anchor[side][1] + dir * slot[0];   // 앞(+f) = 적 쪽
  S.U.push({ id: S.U.length, side, t, x, y, vx: 0, vy: 0, hp, hpMax: hp, cd: S.rng() * d.cd, alive: true, tgt: -1, re: S.rng() * 0.5, slot: slot.slice(), face: dir < 0 ? -Math.PI / 2 : Math.PI / 2, hitT: 0, atkT: 0 });
  return S.U.length - 1;
}

/* ---------- 입력 ---------- */
function input(S, side, k, v) { const e = { s: S.step, side, k, v }; S.inputs.push(e); applyInput(S, e); return e; }
function applyInput(S, e) {
  if (e.k === 'form') { const f = clamp(e.v | 0, 0, 9); if (f !== S.form[e.side]) { S.form[e.side] = f; reslot(S, e.side); S.ev.push({ s: S.step, k: 'form', side: e.side, v: f }); } }
  else if (e.k === 'order') { if (['adv', 'hold', 'back'].indexOf(e.v) >= 0) S.order[e.side] = e.v; }
  else if (e.k === 'rally') rally(S, e.side);
}
function reslot(S, side) {
  const mine = S.U.filter(u => u.side === side && u.alive && u.t !== HERO);
  const ord = [1, 0, 4, 2, 3]; mine.sort((a, b) => ord.indexOf(a.t) - ord.indexOf(b.t) || a.id - b.id);
  const sl = formSlots(FORMS[S.form[side]].k, mine.length); mine.forEach((u, i) => { u.slot = sl[i]; });
}
function rally(S, side) {
  if (S.rallyCd[side] > 0) return false; const h = S.U[S.hero[side]]; if (!h || !h.alive) return false;
  const cry = S.sides[side].kt.warcry; S.rallyCd[side] = cry ? RALLY_CD_CRY : RALLY_CD; S.rallyT[side] = RALLY_DUR;
  S.ev.push({ s: S.step, k: 'rally', side }); return true;
}

/* ---------- 한 걸음 ---------- */
function stepOnce(S) {
  if (S.done) return;
  const U = S.U, rng = S.rng;
  for (let side = 0; side < 2; side++) { if (S.aiS[side]) aiThink(S, side); S.rallyCd[side] = Math.max(0, S.rallyCd[side] - DT); S.rallyT[side] = Math.max(0, S.rallyT[side] - DT); }
  // 진영 중심(anchor) 이동. 우리 병사 10% 넘게 싸우는 중이면 적 중심 앞 ANCHOR_STOP 에서 멈추고, 아니면 끝까지 다가감(교착 방지)
  const busy = [0, 1].map(sd => { let n = 0, e = 0; for (const u of U) if (u.alive && u.side === sd && u.t !== HERO) { n++; if (u.tgt >= 0) e++; } return n > 0 && e >= 3; });
  for (let side = 0; side < 2; side++) {
    const dir = side === 0 ? -1 : 1, o = S.order[side], F = FORMS[S.form[side]];
    const sp = 2.6 * (F.spd || 1);
    if (o === 'adv') { const en = centroid(S, 1 - side); const a = S.anchor[side]; const dy = en ? en[1] - a[1] : dir * 50, dx = en ? en[0] - a[0] : 0; const l = Math.hypot(dx, dy) || 1; if (l > (busy[side] ? ANCHOR_STOP : 6)) { a[0] += dx / l * sp * DT; a[1] += dy / l * sp * DT; } }   // 진 중심은 적 중심 앞에서 멈춤(병사가 나가 싸우고 총대장은 뒤에 남음)
    else if (o === 'back') { const a = S.anchor[side]; a[1] = clamp(a[1] - dir * sp * 0.8 * DT, 8, FH - 8); }
  }
  // 겨눔 수(적 하나에 몇이 붙었나)
  if (!S.tc || S.tc.length !== U.length) S.tc = new Int16Array(U.length); else S.tc.fill(0);
  for (const u of U) if (u.alive && u.tgt >= 0) S.tc[u.tgt]++;
  // 유닛
  for (let i = 0; i < U.length; i++) {
    const u = U[i]; if (!u.alive) continue; const d = UT[u.t], sd = S.sides[u.side], F = FORMS[S.form[u.side]], dir = u.side === 0 ? -1 : 1;
    u.cd -= DT; u.re -= DT; u.hitT = Math.max(0, u.hitT - DT); u.atkT = Math.max(0, u.atkT - DT);
    let eng = u.t === HERO ? 7 : F.eng / 10 * (0.85 + sd.tong / 330);   // 총대장은 붙은 적만(자기 방어)
    if (busy[u.side] && u.t !== HERO) eng = Math.max(eng, 200);   // 싸움이 붙으면 놀던 병사도 가세(진형 모양만으로 승패가 갈리지 않게)
    const rng0 = d.range ? d.range * (F.rng || 1) : 0;
    if (u.re <= 0) { u.re = 0.25 + (1 - sd.tong / 100) * 0.55; u.tgt = nearestEnemy(S, u, Math.max(eng, rng0 + 4)); }
    let tg = u.tgt >= 0 ? U[u.tgt] : null; if (tg && !tg.alive) { tg = null; u.tgt = -1; }
    let mx = 0, my = 0, spd = d.spd * (d.mount && sd.kt.horse ? 1.15 : 1) * (F.spd || 1);
    if (u.t === HERO) spd = Math.min(spd, 6.5);
    if (S.order[u.side] === 'back' && !tg) spd *= 0.8;
    if (u.t === HERO && tg && u.hp < u.hpMax * 0.6) {   // 다친 총대장은 붙은 적에게서 물러남
      const dx = u.x - tg.x, dy = u.y - tg.y, l = Math.hypot(dx, dy) || 1; u.vx = dx / l * spd * 0.7; u.vy = (dy / l + (u.side === 0 ? 0.6 : -0.6)) * spd * 0.7; if (u.cd <= 0 && l < d.reach + 0.6) attack(S, u, tg, l); continue;
    }
    if (tg) {
      const dx = tg.x - u.x, dy = tg.y - u.y, dist = Math.hypot(dx, dy) || 1e-6;
      u.face = Math.atan2(dy, dx);
      const reach = d.range ? rng0 : (d.reach + 0.6) * (u.t === HERO && sd.kt.mounted ? 1.25 : 1);
      if (dist > reach) { mx = dx / dist; my = dy / dist; }
      else if (u.cd <= 0) attack(S, u, tg, dist);
      if (d.range && dist < 5 && u.cd > 0.3) { mx = -dx / dist * 0.6; my = -dy / dist * 0.6; }   // 활·총은 붙으면 조금 물러남
    } else {
      const a = S.anchor[u.side];
      const gx = a[0] + u.slot[1], gy = a[1] + dir * u.slot[0];
      const dx = gx - u.x, dy = gy - u.y, dist = Math.hypot(dx, dy);
      if (dist > 0.4) { mx = dx / dist; my = dy / dist; if (dist < 3) { mx *= dist / 3; my *= dist / 3; } spd = Math.max(spd * (dist < 8 ? 0.7 : 1), 2.6); }
    }
    u.vx = mx * spd; u.vy = my * spd;
  }
  // 피해는 모두 계산한 뒤 한꺼번에(먼저 도는 쪽이 이득을 보지 않게 — 쪽 순서 치우침 없음)
  for (const q of S.dq) hit(S, S.U[q[0]], q[1], S.U[q[2]]); S.dq.length = 0;
  // 밀어내기(가까운 것끼리) — 격자
  separate(S);
  for (const u of U) { if (!u.alive) continue; u.x = clamp(u.x + u.vx * DT, 1, FW - 1); u.y = clamp(u.y + u.vy * DT, 1, FH - 1); }
  S.step++;
  checkEnd(S);
}
function centroid(S, side) { let x = 0, y = 0, n = 0; for (const u of S.U) if (u.alive && u.side === side) { x += u.x; y += u.y; n++; } return n ? [x / n, y / n] : null; }
function nearestEnemy(S, u, maxR) {
  // 총대장은 호위가 있을 때만 겨누기 어려움(거리 1.7배). 근처에 다른 적이 없으면 총대장을 그대로 겨눔
  let best = -1, bd = maxR * maxR, hb = -1, hd = maxR * maxR;
  for (let j = 0; j < S.U.length; j++) { const v = S.U[j]; if (!v.alive || v.side === u.side) continue; const dx = v.x - u.x, dy = v.y - u.y, d2 = dx * dx + dy * dy;
    if (v.t === HERO) { if (d2 < hd) { hd = d2; hb = j; } continue; }
    const c = S.tc ? S.tc[j] : 0, e2 = c ? (Math.sqrt(d2) + CROWD_M * c) ** 2 : d2;   // 이미 여럿이 겨눈 적은 덜 고름(한 놈에 몰리지 않고 퍼져 싸움)
    if (e2 < bd) { bd = e2; best = j; } }
  if (hb >= 0 && (best < 0 || hd * HERO_TGT_K * HERO_TGT_K < bd)) return hb;
  return best;
}
function separate(S) {
  const G = new Map(), C = 2.2, U = S.U;
  for (let i = 0; i < U.length; i++) { const u = U[i]; if (!u.alive) continue; const k = ((u.x / C) | 0) * 1000 + ((u.y / C) | 0); let a = G.get(k); if (!a) G.set(k, a = []); a.push(i); }
  for (let i = 0; i < U.length; i++) {
    const u = U[i]; if (!u.alive) continue; const cx = (u.x / C) | 0, cy = (u.y / C) | 0; const R = u.t === HERO ? 1.6 : u.t === 4 ? 1.2 : 0.9;
    for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) { const a = G.get((cx + ox) * 1000 + cy + oy); if (!a) continue;
      for (const j of a) { if (j <= i) continue; const v = U[j]; const dx = v.x - u.x, dy = v.y - u.y, d2 = dx * dx + dy * dy, rr = R + (v.t === HERO ? 1.6 : v.t === 4 ? 1.2 : 0.9); if (d2 > 0 && d2 < rr * rr) { const d = Math.sqrt(d2), p = (rr - d) / d * 0.5 * HZ * 0.5; u.vx -= dx * p; u.vy -= dy * p; v.vx += dx * p; v.vy += dy * p; } } }
  }
}
function attack(S, u, tg, dist) {
  const d = UT[u.t], sd = S.sides[u.side], tsd = S.sides[tg.side], rng = S.rng;
  const F = FORMS[S.form[u.side]], TF = FORMS[S.form[tg.side]];
  u.cd = d.cd * (d.mount && sd.kt.hbow ? 0.7 : 1) * (0.9 + rng() * 0.2); u.atkT = 0.25;
  let dm = d.dmg * F.atk * sd.pow * sd.job * (0.85 + rng() * 0.3);
  if (u.t === HERO) { if (sd.mu >= 0) dm *= 1 + sd.mu / 200; if (sd.kt.mounted) dm *= 1.4; }
  if (S.rallyT[u.side] > 0 && rallyNear(S, u)) dm *= sd.kt.warcry ? RALLY_K_CRY : RALLY_K;
  dm *= (COUNTER[d.cls] && COUNTER[d.cls][UT[tg.t].cls]) || 1;
  dm *= TF.def; if (tg.t === HERO && TF.hero) dm *= TF.hero;
  if (d.range) {
    if (dist < 3) dm *= 0.4;   // 붙으면 활·총 대신 맨몸·개머리로 — 약함
    else if (rng() > (u.t === 3 ? 0.5 : 0.72) - Math.max(0, dist - 12) * 0.015) { S.ev.push({ s: S.step, k: 'miss', a: u.id, b: tg.id }); return; }
    if (dist >= 3 && d.arrow && tsd.kt.paper) dm *= 0.7;                                     // 종이갑옷: 맞는 쪽 테크(쪽별)
    if (dist >= 3 && UT[tg.t].shield) { const face = Math.cos(tg.face - Math.atan2(u.y - tg.y, u.x - tg.x)); if (face > 0.3 && rng() < 0.35 * (tsd.kt.shield ? 1.15 : 1)) { S.ev.push({ s: S.step, k: 'block', a: u.id, b: tg.id }); return; } }   // 방패술: 막는 쪽 테크
    if (dist >= 3) S.ev.push({ s: S.step, k: u.t === 3 ? 'shot' : 'arrow', a: u.id, b: tg.id });
  }
  S.dq.push([tg.id, dm, u.id]);
  if (d.aoe) for (const v of S.U) { if (!v.alive || v.side === u.side || v === tg) continue; const dx = v.x - tg.x, dy = v.y - tg.y; if (dx * dx + dy * dy < 4) S.dq.push([v.id, dm * 0.5, u.id]); }
}
function rallyNear(S, u) { const h = S.U[S.hero[u.side]]; if (!h || !h.alive) return false; const dx = h.x - u.x, dy = h.y - u.y; return dx * dx + dy * dy < RALLY_R * RALLY_R; }
function hit(S, v, dm, by) {
  v.hp -= dm; v.hitT = 0.2;
  if (v.hp <= 0 && v.alive) { v.alive = false; v.hp = 0; S.ev.push({ s: S.step, k: v.t === HERO ? 'heroDown' : 'down', side: v.side, by: by ? by.id : -1, id: v.id }); }
}
function counts(S) { const n = [0, 0]; for (const u of S.U) if (u.alive) n[u.side]++; return n; }
function checkEnd(S) {
  const n = counts(S);
  // 남은 인원 역전 사건(편집 영상 결정적 순간용)
  const lead = n[0] === n[1] ? S.lastLead : n[0] > n[1] ? 0 : 1; if (S.lastLead >= 0 && lead !== S.lastLead) S.ev.push({ s: S.step, k: 'lead', side: lead }); S.lastLead = lead;
  let win = null, why = '';
  const m = [n[0] - (S.U[S.hero[0]].alive ? 1 : 0), n[1] - (S.U[S.hero[1]].alive ? 1 : 0)];   // 총대장 뺀 병사 수. 병사가 다 죽으면 총대장이 남아도 전멸로 침(혼자 남은 총대장은 물러남)
  if (m[0] === 0 || m[1] === 0) { win = m[0] === 0 && m[1] === 0 ? -1 : m[0] === 0 ? 1 : 0; why = 'wipe'; }
  else if (!S.U[S.hero[0]].alive || !S.U[S.hero[1]].alive) { const a = S.U[S.hero[0]].alive, b = S.U[S.hero[1]].alive; win = !a && !b ? -1 : !a ? 1 : 0; why = 'hero'; }
  else if (S.step >= MAX_STEP) { const f0 = n[0] / S.start[0], f1 = n[1] / S.start[1]; win = Math.abs(f0 - f1) <= 0.02 ? -1 : f0 > f1 ? 0 : 1; why = 'time'; }
  if (win !== null) { S.done = true; const f = [n[0] / S.start[0], n[1] / S.start[1]]; S.result = { win, why, step: S.step, sec: S.step / HZ, alive: n, f, hash: stateHash(S) }; S.ev.push({ s: S.step, k: 'end', win, why }); }
}

/* ---------- AI(설계서 6-2) — 판단만 다르고 능력치 덤 없음. 시드 난수라 리플레이에 AI 행동을 적지 않아도 같게 나옴 ---------- */
function aiThink(S, side) {
  const A = S.aiS[side], L = A.lv; if (S.step < A.next) return;
  A.next = S.step + Math.max(1, Math.round(L.react * HZ * (0.8 + S.rng() * 0.4)));
  const en = S.sides[1 - side].comp, me = counts(S), myC = centroid(S, side), enC = centroid(S, 1 - side);
  const dist = myC && enC ? Math.hypot(myC[0] - enC[0], myC[1] - enC[1]) : 99;
  if (!A.decided) {
    A.decided = true;
    if (L.pickForm) {   // 상대 편성·진형은 시작 뒤에야 보임 → 이때 진형 고름. 12/11 시뮬 진형표(같은 편성 10×10): 어린진 > 원진 > 방진 > 추형진 > 나머지
      const ef = S.sides[1 - side].form;   // 처음 진형(먼저 생각한 쪽이 바꾼 값을 보지 않게 — 쪽 순서 치우침 없음)
      const f = L.adapt ? (ef === 5 ? 1 : 5) : 1;   // 고수: 어린진(상대가 어린진이면 원진) · 중수: 원진
      input(S, side, 'form', f);
    }
    input(S, side, 'order', L.adapt && (S.sides[side].comp[2] + S.sides[side].comp[3]) > (en[2] + en[3]) + 10 ? 'hold' : 'adv');
    return;
  }
  if (S.order[side] === 'hold' && (dist < 45 || S.step > HZ * 25)) input(S, side, 'order', 'adv');
  if (L.rally && dist < 30 && S.rallyCd[side] <= 0) input(S, side, 'rally');
  if (L.adapt && S.step % (HZ * 6) < Math.round(L.react * HZ)) {     // 고수: 전투 중 상황 따라 진형 바꿈
    const h = S.U[S.hero[side]]; if (h && h.alive && h.hp < h.hpMax * 0.35 && S.form[side] !== 1) input(S, side, 'form', 1);   // 총대장이 위험하면 원진(받는 피해 0.8)
  }
}

/* AI 편성(설계서 6-2): 하수 = 「처음 편성」 5병과 같은 비율 · 중수 = 상성 본 편성 · 고수 = 상성 + (2D 에는 지형 없음 → 상대 일반 경향 대비) */
function aiComp(lv, rng, n) {
  n = n || SIDE_N;
  if (lv <= 0) return fillComp([30, 30, 30, 30, 30], n);
  if (lv === 1) return fillComp([30, 30, 34, 26, 30], n);            // 시뮬로 고른 값(12/11): 하수 상대 승률 높음
  const r = rng ? rng() : 0.5; return fillComp(r < 0.5 ? [32, 32, 28, 28, 30] : [30, 32, 28, 30, 30], n);   // 중수 상대 우세(시뮬)
}

/* 상태 확인값(1초 확인값·리플레이 검증용) */
function stateHash(S) {
  let s = S.step + '|';
  for (const u of S.U) s += u.alive ? (Math.round(u.x * 100) + ',' + Math.round(u.y * 100) + ',' + Math.round(u.hp * 100) + ';') : 'x;';
  return hashStr(s);
}
/* 리플레이 다시 돌리기: cfg + inputs → result. AI 쪽 입력은 AI 가 스스로 다시 냄(적지 않음) */
function replay(cfg, inputs, opt) {
  const S = create(cfg); const ins = (inputs || []).filter(e => !S.aiS[e.side]).slice().sort((a, b) => a.s - b.s); let k = 0;
  const marks = []; const every = (opt && opt.checkEvery) || HZ;
  while (!S.done) { while (k < ins.length && ins[k].s === S.step) { input(S, ins[k].side, ins[k].k, ins[k].v); k++; } stepOnce(S); if (S.step % every === 0) marks.push(stateHash(S)); }
  return { result: S.result, marks, S };
}
function run(S, n) { for (let i = 0; i < n && !S.done; i++) stepOnce(S); return S.done; }

const API = { VER, HZ, DT, MAX_SEC, MAX_STEP, FW, FH, SIDE_N, CAV_MAX, UT, FORMS, KT_ALL, AI_LV, SV_TONG_ARENA, HERO,
  mulberry32, hashStr, fillComp, formSlots, create, input, stepOnce, run, counts, centroid, stateHash, replay, aiComp, sideOf };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.LabVsSim1211 = API;
})(typeof window !== 'undefined' ? window : this);
