/* ==== helpsit1210.js (설계2 12/10): 보조 도우미(아전·책사·주모) 상황 대사 — 발동 신호 + 고르기 ====
   설계4 보조도우미_말투_보기_1210.md v3 의 18줄(helpsit1210_data.js) + 보조도우미_신호확인_1210.md 인계 메모 A~I.
   helper1209.js subAdvice() 가 window.HPSIT1210.pick(place, who) 를 불러 한 줄을 조언 아래에 붙인다.
   신호: 이벤트 jx:* 를 내보내고(window.dispatchEvent) 상태는 G.hpSig1210(저장에 함께 들어감)에 적는다. 무료판만(방자·방년이 이용권 사면 안 나옴).
   저장 밖(기기) 기록: localStorage hpsit1210 {lastAt, day:{ymd:n}, line:{id:ms}, 판당 1번은 G.hpSig1210.shown}. ==== */
(function () {
  'use strict';
  const LINES = window.HPSIT1210_LINES || {}, H = window.HPSIT1210 = {};
  const LS = 'hpsit1210', HOUR = 3600e3, DAY = 24 * HOUR;
  const RICH = 30000;   // 돈 넉넉 기준(제안, 오너 결정 전): 시장 3채 값쯤
  const hasG = () => { try { return typeof G !== 'undefined' && !!G.p; } catch (e) { return false; } };
  const S = () => { if (!G.hpSig1210) G.hpSig1210 = { shown: {}, tavern: 0, hunt: 0, battle: 0, built: {}, pol: -1, rest: 0, restDay: '', day: {}, q: 0, mapAt: 0, mapDone: 0 }; return G.hpSig1210; };
  const ld = () => { try { return JSON.parse(localStorage.getItem(LS) || '{}') || {}; } catch (e) { return {}; } };
  const sv = o => { try { localStorage.setItem(LS, JSON.stringify(o)); } catch (e) { } };
  const emit = (n, d) => { try { window.dispatchEvent(new CustomEvent('jx:' + n, { detail: d || {} })); } catch (e) { } };
  const dayKey = () => { try { return [G.y, G.m, G.d].join('-'); } catch (e) { return ''; } };
  const paid = () => { try { return !!(window.BANGJA1210 && BANGJA1210.paid()); } catch (e) { return false; } };
  const wrap = (name, f) => { try { const o = (0, eval)('typeof ' + name + "==='function'?" + name + ':null'); if (!o || o.__hs) return; const w = f(o); w.__hs = 1; (0, eval)(name + '=arguments[0]')  /* placeholder */; } catch (e) { } };
  // 전역 함수 감싸기(classic script 선언 교체)
  function over(name, make) { try { const o = window[name] || (0, eval)(name); if (typeof o !== 'function' || o.__hs) return; const w = make(o); w.__hs = 1; (0, eval)(name + ' = window.__hsTmp')   ; } catch (e) { } }
  const setGlobal = (name, fn) => { window.__hsTmp = fn; try { (0, eval)(name + ' = window.__hsTmp'); } catch (e) { } delete window.__hsTmp; };
  function hook(name, make) { try { const o = (0, eval)('typeof ' + name + "==='function'?" + name + ':null'); if (typeof o !== 'function' || o.__hs) return; const w = make(o); w.__hs = 1; setGlobal(name, w); } catch (e) { } }
  // ---- 신호 모으기 ----
  function install() {
    hook('rest', o => function (kind) { try { if (hasG()) { const s = S(), k = dayKey(); if (kind === 'tavern') s.tavern = 2; s.rest = (s.restAt && Date.now() - s.restAt < 600e3 ? s.rest || 0 : 0) + 1; s.restDay = k; s.restAt = Date.now(); if (s.rest >= 3) { s.longRest = 1; emit('longRest', { days: s.rest }); } emit('tavernDone', { kind: 'rest' }); } } catch (e) { } return o.apply(this, arguments); });
    hook('work', o => function (label) { try { if (hasG() && String(label || '').includes('주막')) { S().tavern = 2; emit('tavernDone', { kind: 'work' }); } if (hasG()) { S().rest = 0; } } catch (e) { } return o.apply(this, arguments); });
    hook('openBuilding', o => function (id) { try { if (hasG()) { const s = S(); if (id === 'hunt') { s.hunt = 1; emit('huntVisit'); } } } catch (e) { } return o.apply(this, arguments); });
    hook('vsBattle', o => function (opt) { try { S().coast = !!(opt && opt.bg === 'coast'); } catch (e) { } const p = o.apply(this, arguments); try { if (p && p.then) p.then(() => { try { const s = S(); s.battle = 1; s.coast = false; emit('battleEnd'); } catch (e) { } }); } catch (e) { } return p; });
    hook('setMode', o => function (m) { try { if (hasG()) { const s = S(); if (m === 'map') { s.mapAt = Date.now(); s.mapDone = 0; s.map1 = (s.map1 || 0) + 1; } else s.mapAt = 0; } } catch (e) { } return o.apply(this, arguments); });
    // 완공(시장 등): 완공 알림 글에서 건물 이름 읽기
    hook('toast', o => function (m) { try { const t = String(m || ''); if (hasG() && /완공/.test(t)) { const s = S(); s.built.any = 1; if (/시장/.test(t)) s.built.market = 1; emit('built', { text: t }); } } catch (e) { } return o.apply(this, arguments); });
    // 퀘스트 완료·정책 개수·퀘스트 기한: 1초마다 상태 비교
    setInterval(tick, 1000);
  }
  function tick() { try { if (!hasG()) return; const s = S(), q = G.qs1209; if (q) { const n = Object.values(q.done || {}).filter(v => v === 'ok').length; if (n > s.q) { if (s.q >= 0) { s.questNew = 1; emit('questDone', { n }); } } s.q = n; }
      const wn = dangerN(); if (s.warN != null && s.warN >= 0 && wn > s.warN) { s.danger = 1; emit('danger', { n: wn }); } s.warN = wn;
      const pn = (G.policies || []).length; if (s.pol >= 0 && pn > s.pol) { s.polNew = 1; emit('policyOn', { n: pn }); } s.pol = pn;
      if (s.mapAt && !s.mapDone && Date.now() - s.mapAt > 120e3 && typeof UI !== 'undefined' && UI.mode === 'map') { s.mapDone = 1; emit('mapIdle', { sec: 120 }); try { window.Helper1209 && Helper1209.openSub('map', true); } catch (e) { } } } catch (e) { } }
  // 진행 중인 전쟁(G.wars, 플레이어 자신 빼고) + 끝나지 않은 반란(G.revolts) 수
  function dangerN() { let n = 0; try { for (const k in (G.wars || {})) if (G.wars[k] && k !== 'player') n++; for (const r of (G.revolts || [])) if (r && !r.over) n++; } catch (e) { } return n; }
  // ---- 한 줄 고르기 ----
  const HEARD = () => FIRST_QUEST_DONE() || !!S().hunt;   // 사냥터 그 애 떡밥(rumor_01)을 꺼낼 때: 첫 일감 끝 또는 사냥터 다녀옴
  const FIRST_QUEST_DONE = () => { try { return Object.values((G.qs1209 && G.qs1209.done) || {}).some(v => v === 'ok'); } catch (e) { return false; } };
  const rainy = () => { try { return typeof townRainy === 'function' && townRainy(); } catch (e) { return false; } };
  const questSoon = () => { try { return window.Quest1209 && Quest1209.active && Quest1209.active().some(r => r.left != null && r.left <= 30); } catch (e) { return false; } };
  function cands(place, who) {
    const s = S(), c = [];     // [id, kind, 이번에쓰기 콜백]
    const add = (id, kind, once) => { if (LINES[id] && id.startsWith(who)) c.push({ id, kind, once }); };
    const gw = place === 'gwana' || place === 'policy' || place === 'politics';
    if (gw) {
      if (s.built.market && !s.shown.ajeon_tip_01) add('ajeon_tip_01', 'tip', () => { s.shown.ajeon_tip_01 = 1; s.built.market = 0; });
      if (questSoon()) add('ajeon_tip_02', 'tip');
      if (s.polNew) add('ajeon_rumor_02', 'rumor', () => { s.polNew = 0; });
      if (HEARD() && !s.shown.ajeon_rumor_01) add('ajeon_rumor_01', 'rumor', () => { s.shown.ajeon_rumor_01 = 1; });
      if (rainy()) add('ajeon_joke_01', 'joke');
      if (s.longRest) add('ajeon_joke_02', 'joke', () => { s.longRest = 0; });
    }
    if (place === 'map' || place === 'corps' || place === 'prep') {
      if (place === 'map' && HEARD() && !s.shown.chaeksa_rumor_01) add('chaeksa_rumor_01', 'rumor', () => { s.shown.chaeksa_rumor_01 = 1; });
      if (place === 'corps' && s.battle && FIRST_QUEST_DONE() && !s.shown.chaeksa_rumor_02) add('chaeksa_rumor_02', 'rumor', () => { s.shown.chaeksa_rumor_02 = 1; s.battle = 0; });
      try { if (place === 'prep' && s.coast && !s.shown.chaeksa_tip_01 && typeof army === 'function' && (army().marine || 0) > 0) add('chaeksa_tip_01', 'tip', () => { s.shown.chaeksa_tip_01 = 1; }); } catch (e) { }
      if (s.danger) add('chaeksa_tip_02', 'tip', () => { s.danger = 0; });   // 새 전쟁·반란이 일면 한 번
      if (s.mapDone === 1 && place === 'map') add('chaeksa_joke_01', 'joke', () => { s.mapDone = 2; });
      if (s.questNew) add('chaeksa_joke_02', 'joke', () => { s.questNew = 0; });
    }
    if (place === 'tavern') {
      if (!s.shown.jumo_tip_01) add('jumo_tip_01', 'tip', () => { s.shown.jumo_tip_01 = 1; });
      try { if (G.p.money >= RICH) add('jumo_tip_02', 'tip'); } catch (e) { }
      if (HEARD() && s.day.jumo !== dayKey()) add('jumo_rumor_01', 'rumor', () => { s.day.jumo = dayKey(); });
      if (s.tavern === 2) add('jumo_rumor_02', 'rumor', () => { s.tavern = 1; });
      if (rainy()) add('jumo_joke_01', 'joke');
      if (s.longRest) add('jumo_joke_02', 'joke', () => { s.longRest = 0; });
    }
    return c;
  }
  let lastP = null;   // 같은 자리에서 곧바로 또 부르면(창 열기 전 확인·그리기) 같은 결과를 돌려줌
  H.pick = function (place, who) {
    if (lastP && lastP.k === place + who && Date.now() - lastP.t < 5000) return lastP.v;
    const v = pick0(place, who); if (v.length) lastP = { k: place + who, t: Date.now(), v }; return v;
  };
  function pick0(place, who) {
    try {
      if (!hasG()) return []; const s = S(), st = ld(), now = Date.now(), c = cands(place, who).filter(x => !(st.line && now - (st.line[x.id] || 0) < (x.kind === 'tip' ? 6 * HOUR : 7 * DAY)));
      if (!c.length) return [];
      const rj = c.filter(x => x.kind !== 'tip'), tip = c.filter(x => x.kind === 'tip');
      let pool = tip.length ? tip : rj;
      if (!tip.length) {
        if (paid()) return [];                                                                                        // 떡밥·유머는 무료판만
        const k = new Date().toISOString().slice(0, 10); st.day = st.day || {}; if ((st.day[k] || 0) >= 2) return []; if (st.lastAt && now - st.lastAt < 2 * HOUR) return [];
        if (Math.random() > 0.6) return [];                                                                            // 조건이 맞아도 가끔만
        const rum = pool.filter(x => x.kind === 'rumor'); pool = rum.length ? rum : pool; st.day[k] = (st.day[k] || 0) + 1; st.lastAt = now;
      }
      const x = pool[Math.floor(Math.random() * pool.length)]; st.line = st.line || {}; st.line[x.id] = now; sv(st); if (x.once) x.once();
      return [{ text: LINES[x.id], sit: x.id }];
    } catch (e) { return []; }
  }
  H.reset = () => { lastP = null; };
  H._t = { cands, install, dangerN, tick: () => tick() };   // 시험용
  H.signals = () => { try { return JSON.parse(JSON.stringify(S())); } catch (e) { return null; } };
  const t = setInterval(() => { if (typeof G !== 'undefined' && typeof rest === 'function') { clearInterval(t); install(); } }, 500);
})();
