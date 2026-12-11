/* ==== town3dbuild1207.js (12/07 설계4): 웹 3D 도시 — 아이디어 대기열 21 「건물마다 재료 → 운송 → 건설자가 와서 지음」 (트로피코식) — 1차
   내 고을에 새 건물이 생기면(건설 단추) 공사 일감(job)을 만든다: 건물 종류마다 재료(나무·돌·기와·쇠)가 정해지고, 짐꾼이 재료를 날라 오고(날마다 배달), 건설자가 와서 짓는다(재료가 온 만큼만 진척).
   3D 도시에서는 짐꾼·건설자가 걸어 다니고, 건물은 진척만큼 올라가며 비계(뼈대)가 둘러진다. 라벨에 「(공사 40%)」.
   2차(12/08): 게임이 이미 공사 중 효과를 보류한다(c.cons: 공사일 뒤 효과 적용·c.bld 추가, navy.js) → 일감을 그 공사 목록에 이어 붙여 3D 비계·진척이 공사일과 맞고 끝나면 완료. 공사 목록 밖에서 c.bld 에 들어온 건물(치트 즉시 완공 등)은 1차 방식(새 건물 알아채기)으로 짧은 연출. 저장: G.p.build3d1207 (옛 저장에 없으면 기본값).
   town3dx1207.js 의 걸이(T3X1207.ticks/setups)에 올라타서 그린다. 체험판 제외(3D 트로피코식 건설은 체험판 X). */
(function () {
  'use strict';
  if (window.__B3D1207) return; window.__B3D1207 = true;

  /* ---- 상수 ---- */
  const UNIT_COST = 250;                 // 재료 1단위 = 건설비 몇 냥어치
  const MIN_UNITS = 2;
  const BUILD_DAYS_MIN = 3, BUILD_DAYS_MAX = 12, UNITS_PER_BUILD_DAY = 4;   // 공사일 = 3 + 단위/4 (3~12)
  const PORTERS = 2, UNITS_PER_PORTER_DAY = 1.5;   // 하루 배달량 = 짐꾼 수 × 1.5단위
  const DAY_LOOP_MAX = 60;               // 한 번에 처리할 최대 일수
  const REPORT_MS = 4500;
  const SCALE_MIN = 0.25;                // 공사 시작 때 건물 높이 비율
  const WALK_SPEED = 3.2, HAMMER_HZ = 5; // 걸음 속도(m/s)·망치질 속도
  const MATS = ['wood', 'stone', 'tile', 'iron'];
  const SHARES = { wood: { wood: 0.7, tile: 0.3 }, stone: { stone: 0.6, wood: 0.2, tile: 0.2 }, iron: { iron: 0.5, stone: 0.3, wood: 0.2 } };
  const KIND = { gwana: 'stone', school: 'stone', academy: 'stone', hospital: 'stone', port: 'stone', prison: 'stone', factory: 'iron', station: 'iron', power: 'iron', workshop: 'iron' };   // 그 밖은 나무
  /* ---- 글 (18개 언어): start {b} {m} / done {b} {c} / lab {b} {p} / 재료 이름 4개 ---- */
  const K = ['start', 'done', 'lab', 'wood', 'stone', 'tile', 'iron'];
  const RAW = {
    ko: ['{b} 공사 시작 — 재료 {m}', '{b} 공사 끝 — {c}', '{b} (공사 {p}%)', '나무', '돌', '기와', '쇠'],
    en: ['{b}: construction begins — materials {m}', '{b}: construction finished — {c}', '{b} (building {p}%)', 'wood', 'stone', 'tile', 'iron'],
    ja: ['{b} 工事開始 — 資材 {m}', '{b} 工事完了 — {c}', '{b}（工事{p}%）', '木材', '石', '瓦', '鉄'],
    'zh-CN': ['{b} 开工 — 材料 {m}', '{b} 竣工 — {c}', '{b}（施工{p}%）', '木材', '石料', '瓦', '铁'],
    'zh-TW': ['{b} 開工 — 材料 {m}', '{b} 竣工 — {c}', '{b}（施工{p}%）', '木材', '石料', '瓦', '鐵'],
    es: ['{b}: comienza la obra — materiales {m}', '{b}: obra terminada — {c}', '{b} (obra {p}%)', 'madera', 'piedra', 'teja', 'hierro'],
    pt: ['{b}: início da obra — materiais {m}', '{b}: obra concluída — {c}', '{b} (obra {p}%)', 'madeira', 'pedra', 'telha', 'ferro'],
    de: ['{b}: Baubeginn — Material {m}', '{b}: Bau fertig — {c}', '{b} (Bau {p} %)', 'Holz', 'Stein', 'Ziegel', 'Eisen'],
    fr: ['{b} : début du chantier — matériaux {m}', '{b} : chantier terminé — {c}', '{b} (chantier {p} %)', 'bois', 'pierre', 'tuile', 'fer'],
    ru: ['{b}: начато строительство — материалы {m}', '{b}: строительство завершено — {c}', '{b} (стройка {p}%)', 'дерево', 'камень', 'черепица', 'железо'],
    vi: ['{b}: khởi công — vật liệu {m}', '{b}: hoàn thành — {c}', '{b} (thi công {p}%)', 'gỗ', 'đá', 'ngói', 'sắt'],
    id: ['{b}: mulai dibangun — bahan {m}', '{b}: selesai dibangun — {c}', '{b} (pembangunan {p}%)', 'kayu', 'batu', 'genteng', 'besi'],
    tr: ['{b}: inşaat başladı — malzeme {m}', '{b}: inşaat bitti — {c}', '{b} (inşaat %{p})', 'ahşap', 'taş', 'kiremit', 'demir'],
    pl: ['{b}: rozpoczęto budowę — materiały {m}', '{b}: budowa zakończona — {c}', '{b} (budowa {p}%)', 'drewno', 'kamień', 'dachówka', 'żelazo'],
    it: ['{b}: inizio lavori — materiali {m}', '{b}: lavori finiti — {c}', '{b} (lavori {p}%)', 'legno', 'pietra', 'tegole', 'ferro'],
    uk: ['{b}: розпочато будівництво — матеріали {m}', '{b}: будівництво завершено — {c}', '{b} (будівництво {p}%)', 'дерево', 'камінь', 'черепиця', 'залізо'],
    th: ['{b}: เริ่มก่อสร้าง — วัสดุ {m}', '{b}: ก่อสร้างเสร็จ — {c}', '{b} (ก่อสร้าง {p}%)', 'ไม้', 'หิน', 'กระเบื้อง', 'เหล็ก'],
    ar: ['{b}: بدء البناء — المواد {m}', '{b}: اكتمل البناء — {c}', '{b} (البناء {p}%)', 'خشب', 'حجر', 'قرميد', 'حديد']
  };
  const TX = {}; for (const l of Object.keys(RAW)) { const o = {}; K.forEach((k, i) => { o[k] = RAW[l][i]; }); TX[l] = o; }
  const lang = () => { let l = 'ko'; try { l = window.LANG || document.documentElement.lang || 'ko'; } catch (e) { } return TX[l] ? l : 'en'; };
  const tx = () => TX[lang()] || TX.en;
  const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => (o && o[k] != null ? o[k] : ''));
  const matName = k => tx()[k] || k;

  const toastMsg = m => { try { if (typeof toast === 'function') toast(m, REPORT_MS); } catch (e) { } };
  const costOf = id => { try { return (typeof BUILD_COST !== 'undefined' && BUILD_COST[id]) || 800; } catch (e) { return 800; } };
  const nameOf = id => { try { return (typeof BUILD !== 'undefined' && BUILD[id] && BUILD[id].n) || id; } catch (e) { return id; } };

  /* ---- 저장 기본값 (null 검사) ---- */
  function S() {
    if (typeof G === 'undefined' || !G || !G.p) return null;
    let s = G.p.build3d1207; if (!s || typeof s !== 'object') s = G.p.build3d1207 = {};
    if (!Array.isArray(s.jobs)) s.jobs = []; if (!s.seen || typeof s.seen !== 'object') s.seen = {};
    return s;
  }

  /* ---- 재료·공사일 표 ---- */
  function materialsFor(id) {
    const units = Math.max(MIN_UNITS, Math.round(costOf(id) / UNIT_COST)), sh = SHARES[KIND[id] || 'wood'], need = {}; let left = units;
    const keys = Object.keys(sh);
    keys.forEach((k, i) => { const n = i === keys.length - 1 ? left : Math.max(0, Math.round(units * sh[k])); need[k] = n; left -= n; });
    return { units, need };
  }
  const buildDaysFor = units => Math.max(BUILD_DAYS_MIN, Math.min(BUILD_DAYS_MAX, BUILD_DAYS_MIN + Math.ceil(units / UNITS_PER_BUILD_DAY)));

  /* ---- 2차: 게임 자체 공사 목록(c.cons — navy.js consTick: 공사일이 지나야 효과가 붙고 c.bld 에 들어감)과 이어 붙인다.
     공사 중인 건물이 3D 에 비계로 서고 공사일(done)에 맞춰 올라간다. 공사가 끝나(consTick 이 c.bld 에 넣음) c.cons 에서 사라지면 일감 완료. 효과 보류는 게임이 이미 한다 ---- */
  const MATS_ARRIVE = 0.7;               // 재료는 공사 기간의 70% 안에 다 도착
  function syncCons(s, c) {
    const days = G.p.days || 0, cons = Array.isArray(c.cons) ? c.cons : [], keys = new Set();
    for (const e of cons) {
      if (!e || !e.b || !isFinite(+e.done)) continue; const key = e.b + '@' + e.done; keys.add(key);
      if (s.jobs.some(j => j.consKey === key && j.city === c.id)) continue;
      const m = materialsFor(e.b), total = Math.max(1, (typeof buildDays === 'function' ? +buildDays(e.b, c) || 0 : 0) || (+e.done - days));
      s.jobs.push({ id: e.b, city: c.id, units: m.units, need: m.need, delivered: 0, progress: Math.min(0.99, Math.max(0, 1 - (+e.done - days) / total)), days: total, start: +e.done - total, doneAt: +e.done, consKey: key, done: false });
      toastMsg(fill(tx().start, { b: nameOf(e.b), m: Object.keys(m.need).filter(k => m.need[k]).map(k => matName(k) + ' ' + m.need[k]).join(' · ') }));
    }
    for (const j of s.jobs) if (j.consKey && !j.done && j.city === c.id && !keys.has(j.consKey)) {
      if ((c.bld || []).indexOf(j.id) >= 0) { j.progress = 1; j.done = true; if (s.seen[c.id].indexOf(j.id) < 0) s.seen[c.id].push(j.id); toastMsg(fill(tx().done, { b: nameOf(j.id), c: c.name || '' })); }
      else j.cancelled = true;           // 공사가 없어졌는데 건물도 없음(취소) → 일감만 지움
    }
    s.jobs = s.jobs.filter(j => !j.cancelled);
  }
  const consIds = c => { const s = S(); return s && c ? s.jobs.filter(j => j.consKey && !j.done && j.city === c.id).map(j => j.id) : []; };
  /* ---- 새 건물 알아채기: 내 고을을 볼 때 c.bld 와 지난번 목록을 비교 ---- */
  function scan() {
    const s = S(); if (!s || typeof G.cities === 'undefined') return;
    const c = G.cities[G.p.city]; if (!c || c.owner !== 'player' || !Array.isArray(c.bld)) return;
    if (!Array.isArray(s.seen[c.id])) s.seen[c.id] = c.bld.slice();   // 처음 보는 고을: 있는 건물은 이미 지은 것
    syncCons(s, c);                                                   // 2차: 게임 공사 목록(c.cons)과 이어 붙임
    const prev = s.seen[c.id];
    for (const id of c.bld) if (prev.indexOf(id) < 0) {
      const m = materialsFor(id); s.jobs.push({ id, city: c.id, units: m.units, need: m.need, delivered: 0, progress: 0, days: buildDaysFor(m.units), start: G.p.days || 0, done: false });
      toastMsg(fill(tx().start, { b: nameOf(id), m: Object.keys(m.need).filter(k => m.need[k]).map(k => matName(k) + ' ' + m.need[k]).join(' · ') }));
    }
    s.seen[c.id] = c.bld.slice();
    if (s.jobs.some(j => !j.done && j.city === c.id)) rebuild3d(c);   // 3D 장면에 새 건물이 나타나게 다시 짓는다
  }
  /* 이미 만들어진 3D 장면은 고을을 다시 지어야 새 건물이 보인다. 주인공 자리·카메라 거리는 유지 */
  let lastRebuild = '';
  function rebuild3d(c) {
    try {
      if (typeof T3 === 'undefined' || !T3 || !T3.hero || !T3.world || typeof t3Build !== 'function') return;   // 3D 장면이 이미 만들어져 있을 때만(보이는지는 상관없음)
      const key = c.id + '|' + (c.bld || []).length + '|' + consIds(c).length; if (key === lastRebuild) return; lastRebuild = key;
      const hp = T3.hero.position.clone(), dist = T3.dist; t3Build(c); if (T3.hero) { T3.hero.position.x = hp.x; T3.hero.position.z = hp.z; } if (dist) T3.dist = dist;
    } catch (e) { console.warn('town3dbuild1207 rebuild', e); }
  }

  /* ---- 하루씩: 재료 배달 → 건설자가 지음 ---- */
  function stepDay() {
    const s = S(); if (!s) return;
    for (const j of s.jobs) {
      if (j.done) continue;
      if (j.consKey) { const tf = Math.max(0, Math.min(1, ((G.p.days || 0) - j.start) / Math.max(1, j.doneAt - j.start))); j.delivered = Math.min(j.units, j.units * tf / MATS_ARRIVE); j.progress = Math.min(0.99, tf); continue; }   // 2차: 게임 공사일에 맞춤(끝은 syncCons)
      j.delivered = Math.min(j.units, j.delivered + PORTERS * UNITS_PER_PORTER_DAY);   // 짐꾼이 날라 온 양
      const cap = j.delivered / j.units;                                                // 재료가 온 만큼만 지을 수 있다
      j.progress = Math.min(cap, j.progress + 1 / j.days);
      if (j.progress >= 0.999) { j.progress = 1; j.done = true; const c = G.cities && G.cities[j.city]; toastMsg(fill(tx().done, { b: nameOf(j.id), c: c ? c.name : '' })); }
    }
    s.jobs = s.jobs.filter(j => !j.done || (G.p.days || 0) - (j.start || 0) < 400);   // 끝난 일감은 한참 뒤 지움
  }
  function advance(n) { scan(); for (let i = 0; i < Math.min(DAY_LOOP_MAX, Math.max(1, n | 0)); i++) stepDay(); }
  const active = () => { const s = S(); return s ? s.jobs.filter(j => !j.done) : []; };
  const activeHere = () => active().filter(j => G.p && j.city === G.p.city);
  const pct = j => Math.round(j.progress * 100);

  /* 공사 중인 건물은 c.bld 에 아직 없다 → 3D 고을을 지을 때만 잠깐 끼워 넣어 비계로 서게 한다(끝나면 되돌림) */
  if (typeof t3Build === 'function') { const _tb = t3Build; t3Build = function (c) { const add = consIds(c).filter(id => c && Array.isArray(c.bld) && c.bld.indexOf(id) < 0), orig = c && c.bld; if (add.length) c.bld = orig.concat(add); try { return _tb.apply(this, arguments); } finally { if (add.length) c.bld = orig; } }; window.t3Build = t3Build; }
  /* ---- 연결: refresh(새 건물 알아채기) · passDays(하루 지남) ---- */
  if (typeof refresh === 'function') { const _rf = refresh; window.refresh = refresh = function () { const r = _rf.apply(this, arguments); try { scan(); } catch (e) { } return r; }; }
  if (typeof passDays === 'function') { const _pd = passDays; passDays = async function (n) { const r = await _pd.apply(this, arguments); try { advance(n); } catch (e) { console.error('town3dbuild1207', e); } return r; }; }

  /* ---- 3D 연출 (town3dx1207 걸이에 올라탐) ---- */
  const ok3d = () => typeof T3 !== 'undefined' && T3 && T3.scene && T3.hero && Array.isArray(T3.blds) && typeof THREE !== 'undefined';
  let vis = {};   // job → {scaffold, builder, porters:[], t}
  function clearVis() { for (const k of Object.keys(vis)) { const v = vis[k]; try { if (v.scaffold && v.scaffold.parent) v.scaffold.parent.remove(v.scaffold); [v.builder].concat(v.porters || []).forEach(o => { if (o && o.parent) o.parent.remove(o); }); } catch (e) { } } vis = {}; }
  const lookKey = () => { try { return Object.keys(T3LOOK)[0]; } catch (e) { return null; } };
  function mkChar() { try { const k = lookKey(); return typeof t3Char === 'function' && k ? t3Char(T3LOOK[k]) : null; } catch (e) { return null; } }
  function siteOf(j) { return T3.blds.find(b => b.id === j.id); }
  function ensureVis(j, B) {
    const key = j.id + ':' + j.city; let v = vis[key]; if (v) return v; v = vis[key] = { porters: [], t: Math.random() * 6 };
    try {
      const w = 6; const g = new THREE.BoxGeometry(w, w * 0.8, w * 0.8), e = new THREE.EdgesGeometry(g); v.scaffold = new THREE.LineSegments(e, new THREE.LineBasicMaterial({ color: 0xb98a3a })); v.scaffold.position.y = w * 0.4; B.grp.add(v.scaffold);
      v.builder = mkChar(); if (v.builder) { v.builder.position.set(B.door[0], 0, B.door[1]); T3.scene.add(v.builder); }
      for (let i = 0; i < PORTERS; i++) { const p = mkChar(); if (p) { const crate = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 0.5), new THREE.MeshLambertMaterial({ color: 0x9a6b3a })); crate.position.set(0, 1.5, 0.35); p.add(crate); p.userData.ph = i / PORTERS; T3.scene.add(p); v.porters.push(p); } }
    } catch (e) { console.warn('town3dbuild1207 vis', e); }
    return v;
  }
  function walkTo(o, tx, tz, dt) { const dx = tx - o.position.x, dz = tz - o.position.z, d = Math.hypot(dx, dz); if (d < 0.05) return 0; const st = Math.min(d, WALK_SPEED * dt); o.position.x += dx / d * st; o.position.z += dz / d * st; o.rotation.y = Math.atan2(dx, dz); return st; }
  function tick3d(dt) {
    if (!ok3d()) return; const here = activeHere();
    const S0 = S(); if (S0) for (const j of S0.jobs) if (j.done && !j.restored && G.p && j.city === G.p.city) { const Bd = siteOf(j); if (Bd && Bd.grp) { Bd.grp.scale.y = 1; if (Bd.el) Bd.el.textContent = nameOf(j.id); j.restored = true; } }   // 끝난 공사: 높이·이름표 원래대로
    // 없어진·끝난 일감의 연출을 지움
    for (const key of Object.keys(vis)) if (!here.some(j => j.id + ':' + j.city === key)) { const v = vis[key]; try { if (v.scaffold && v.scaffold.parent) v.scaffold.parent.remove(v.scaffold); [v.builder].concat(v.porters).forEach(o => { if (o && o.parent) o.parent.remove(o); }); } catch (e) { } delete vis[key]; const Bd = null; }
    const market = T3.blds.find(b => b.id === 'market') || T3.blds[0];
    for (const j of here) {
      const B = siteOf(j); if (!B || !B.grp) continue; const v = ensureVis(j, B);
      B.grp.scale.y = SCALE_MIN + (1 - SCALE_MIN) * j.progress;                       // 진척만큼 올라감
      if (B.el) B.el.textContent = fill(tx().lab, { b: nameOf(j.id), p: pct(j) });
      v.t += dt;
      if (v.builder) { const st = walkTo(v.builder, B.door[0] - 1, B.door[1], dt); if (typeof t3Anim === 'function') t3Anim(v.builder, v.t * (st > 0 ? 8 : HAMMER_HZ), st > 0 ? 1 : 0.6); }
      v.porters.forEach((p, i) => { if (!market) return; p.userData.ph = (p.userData.ph + dt * 0.12) % 1; const f = p.userData.ph < 0.5 ? p.userData.ph * 2 : 2 - p.userData.ph * 2;   // 시장 문 ↔ 현장 왕복
        p.position.x = market.door[0] + (B.door[0] - market.door[0]) * f; p.position.z = market.door[1] + (B.door[1] - market.door[1]) * f; p.position.y = (typeof t3Height === 'function' ? t3Height(p.position.x, p.position.z) : 0);
        p.rotation.y = Math.atan2(B.door[0] - market.door[0], B.door[1] - market.door[1]) + (p.userData.ph < 0.5 ? 0 : Math.PI); if (typeof t3Anim === 'function') t3Anim(p, v.t * 8, 1); });
      if (v.builder) v.builder.position.y = (typeof t3Height === 'function' ? t3Height(v.builder.position.x, v.builder.position.z) : 0);
    }
  }
  function setup3d() { clearVis(); }
  const hook = () => { const X = window.T3X1207; if (X && Array.isArray(X.ticks) && !X.__b3d) { X.__b3d = 1; X.ticks.push(tick3d); X.setups.push(setup3d); return true; } return !!(X && X.__b3d); };
  if (!hook()) { let n = 0; const iv = setInterval(() => { if (hook() || ++n > 10) clearInterval(iv); }, 1000); }

  window.Build3D1207 = { scan, advance, stepDay, materialsFor, buildDaysFor, active, activeHere, MATS, TX };
})();
