/* ==== sexjob1211.js (설계3 워커, 2026-12-11) — 인물 만들기: 성별에 맞지 않는 직업 막기 ====
   오너 규칙: 남성이면 여성형 직업을 고를 수 없다. 기준은 성별 값(CC.sex)이다. 새 6단계 화면에서는 초상을 고르면 CC.sex 가 그 초상 성별로 바뀐다.
   - 여성형 목록은 새 화면(title1126·evnote1126)의 S30_FEMJ 를 그대로 쓴다: 왕비·궁녀·해녀·술집여성. 없으면 같은 목록을 대신 쓴다.
   - 1211d 오너: 왕은 남성 전용(여자 화면에서 숨김), 침모는 여성 전용(남자 화면에서 숨김). 새 6단계 화면도 이 판정(jobSexBlock)을 따라 막힌 직업을 숨긴다.
   - 무속인은 성별 제한 없음. 설명(PROFS.d) 앞에 남자면 「박수」, 여자면 「무당」이 붙는다.
   - 옛 화면(#create)도 막는다. 그리기 전에 고른 직업이 막혔으면 같은 성별이 할 수 있는 첫 직업으로 바꾸고, 그린 뒤 막힌 직업 단추를 숨긴다.
     새 6단계 화면은 원래 막힌 카드(여성 전용)로 보이고 고를 수 없다.
   - 무작위·시작 때도 같은 규칙을 지킨다. 끄기: ?sexjob=0 (시험용) */
(function () {
  'use strict';
  try { if (/[?&]sexjob=0/.test(location.search)) return; } catch (e) { }
  if (window.SEXJOB1211) return;
  const FEM = new Set(['queen', 'courtlady', 'haenyeo', 'hostess', 'seamstress']);   // 1211d 오너: 침모도 여성 전용
  try { if (typeof S30_FEMJ !== 'undefined' && S30_FEMJ && S30_FEMJ.forEach) { S30_FEMJ.forEach(id => FEM.add(id)); S30_FEMJ.add('seamstress'); } } catch (e) { }
  const MALE = new Set(['king']);   // 1211d 오너: 왕은 남성 전용(왕비와 짝)
  const sexOf = () => { try { return CC && CC.sex === 'f' ? 'f' : 'm'; } catch (e) { return 'm'; } };
  const blocked = id => sexOf() === 'f' ? MALE.has(id) : FEM.has(id);
  const unl = id => { try { return typeof profUnlocked !== 'function' || profUnlocked(id); } catch (e) { return true; } };
  // 1211d 오너: 무속인은 성별 제한 없음. 카드 아래 설명 앞에 남자면 「박수」, 여자면 「무당」
  const SHAMAN = { ko: ["박수", "무당"], en: ["Baksu (male shaman)", "Mudang (female shaman)"], xx: ["Baksu", "Mudang"] };
  const lg = () => { try { return (window.LANG || (typeof lang === "function" ? lang() : "ko")) || "ko"; } catch (e) { return "ko"; } };
  function shamanLabel() { const t = SHAMAN[lg()] || SHAMAN.xx; return t[sexOf() === "f" ? 1 : 0]; }
  function hookShaman() {
    try {
      const p = PROFS.find(x => x.id === "shaman"); if (!p) return false;
      const ds = Object.getOwnPropertyDescriptor(p, "d"); if (ds && ds.get) return true;
      let base = p.d || "";
      Object.defineProperty(p, "d", { configurable: true, enumerable: true, get() { return shamanLabel() + (base ? " · " + base : ""); }, set(v) { base = v || ""; } });
      return true;
    } catch (e) { return false; }
  }
  function fix() {
    try {
      if (typeof CC === 'undefined' || !CC || !CC.prof || !blocked(CC.prof)) return false;
      const f = PROFS.find(p => !blocked(p.id) && unl(p.id) && p.id !== 'king'); if (!f) return false;
      CC.prof = f.id; CC.techsCustom = false; try { rollStats(); } catch (e) { } return true;
    } catch (e) { return false; }
  }
  function clean() {
    try {
      const el = document.getElementById('create'); if (!el) return;
      el.querySelectorAll('.pbtn[data-prof]').forEach(b => { const on = blocked(b.dataset.prof); b.style.display = on ? 'none' : ''; if (on) b.setAttribute('aria-hidden', 'true'); else b.removeAttribute('aria-hidden'); });
    } catch (e) { }
  }
  function hook(n) {
    try {
      if (typeof renderCreate !== 'function' || typeof startGame !== 'function') { if (n < 60) setTimeout(() => hook(n + 1), 250); return; }
      if (!hookShaman()) { let k = 0; const t = setInterval(() => { if (hookShaman() || ++k > 40) clearInterval(t); }, 250); }
      for (const nm of ['initCC', 'randomizeCC']) {
        try { const f0 = eval(nm); if (typeof f0 !== 'function' || f0.__sx) continue; const w = function () { const r = f0.apply(this, arguments); fix(); return r; }; w.__sx = 1; eval(nm + ' = w'); try { window[nm] = w; } catch (e) { } } catch (e) { }
      }
      const _rc = renderCreate; if (!_rc.__sx) { const w = function () { fix(); const r = _rc.apply(this, arguments); clean(); setTimeout(clean, 0); setTimeout(clean, 250); return r; }; w.__sx = 1; renderCreate = w; try { window.renderCreate = w; } catch (e) { } }
      const _sg = startGame; if (!_sg.__sx) { const w = function () { fix(); return _sg.apply(this, arguments); }; w.__sx = 1; startGame = w; try { window.startGame = w; } catch (e) { } }
    } catch (e) { console.error('[sexjob1211]', e); }
  }
  hook(0);
  window.SEXJOB1211 = { FEM, MALE, blocked, fix, clean, shamanLabel };
})();
