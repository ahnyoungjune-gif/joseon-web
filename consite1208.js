/* ==== consite1208.js (12/08 설계4): 2D 종이공예 마을에 「공사 중 건물」 보이기 (3D 21 2차를 2D 로 옮김 — 3D 마을은 휴면)
   배경: 게임의 건물 공사(navy.js consTick)는 건물을 c.bld 에서 빼 c.cons(공사 목록: {b, done, fx})에 두고 공사일 뒤 효과와 함께 넣는다.
        그동안 2D 마을(assets.js drawTown)은 c.bld 로만 그려서 공사 중인 건물이 마을에 아무것도 안 보였다.
   하는 일: ① townLayout 을 감싸 공사 중 건물도 자리를 잡게 한다(c.bld 는 건드리지 않고 배치 때만 잠깐 끼워 넣음)
            ② 공사 중 건물을 papercraft1126.js 의 도면→접힘→채색 연출에 연결한다(city.bc = {d0, dur}; 이름표 「공사 중 n/m일」·들어갈 수 없음·완공 알림 그대로 쓴다)
            ③ 그 위에 진척 막대를 더하고, 완공 순간 짧은 빛 고리(1.2초, 저사양/줄이기 모드에선 고리만)
   3D 쪽(town3dbuild1207.js)의 일감 로직은 건드리지 않는다(휴면, 3D 마을을 켜면 같은 c.cons 에 붙음).
   로드 순서: navy.js · assets.js · papercraft1126.js 뒤. 저장 형식은 안 바꿈(c.bc 는 papercraft 가 이미 쓰던 필드). 체험판 같은 코드. */
(function () {
  'use strict';
  if (window.__CONSITE1208) return; window.__CONSITE1208 = true;
  /* ---- 상수 ---- */
  const DEFAULT_DAYS = 20;              // buildDays 가 없을 때 공사일
  const FLASH_MS = 1200;                // 완공 빛 고리 시간
  const BAR_W = 0.9, BAR_H = 5;         // 진척 막대: 건물 폭 비율 · 높이(px)
  const FLASH_MAX = 12;                 // 동시에 기억할 완공 연출 수(저사양 상한)
  const BSPAN_DEF = 2.5;
  const today = () => (typeof G !== 'undefined' && G && G.p && G.p.days) || 0;
  const consOf = c => (c && Array.isArray(c.cons) ? c.cons.filter(e => e && e.b && isFinite(+e.done)) : []);
  const durOf = (e, c) => { let d = 0; try { d = typeof buildDays === 'function' ? +buildDays(e.b, c) || 0 : 0; } catch (x) { } return Math.max(1, d || (+e.done - today()) || DEFAULT_DAYS); };
  const totals = new WeakMap();          // 공사 항목 → 전체 공사일(처음 본 값을 고정)
  const totalOf = (e, c) => { let t = totals.get(e); if (!t) { t = Math.max(durOf(e, c), +e.done - today()); totals.set(e, t); } return t; };
  const flashes = {};                    // 건물 id → 완공 시각(ms)
  const lastCons = {};                   // 고을 id → 지난 프레임의 공사 중 건물 id 목록

  /* ---- ① 배치: 공사 중 건물도 자리를 잡게 ---- */
  if (typeof townLayout === 'function') {
    const _tl = townLayout;
    townLayout = function (city) {
      let add = [];
      try { add = consOf(city).map(e => e.b).filter(b => city.bld && city.bld.indexOf(b) < 0); } catch (e) { }
      if (!add.length) return _tl.apply(this, arguments);
      const orig = city.bld; city.bld = orig.concat(add);
      try { return _tl.apply(this, arguments); } finally { city.bld = orig; }   // c.bld 는 되돌림(효과 계산에 안 섞임)
    };
  }

  /* town3d1127.js 가 마을 화면에 3D 고을 iframe 을 띄워 둔 때(큰 도시·3D 가능한 브라우저)인지 */
  const bigCityView = () => { try { const T = window.Town3D1127; return !!(T && T.ifr && T.ifr.style.display !== 'none' && T.ready); } catch (e) { return false; } };

  /* ---- ② 매 프레임(마을 화면): 공사 목록 → papercraft 공사 기록(bc), 목록 바뀌면 배치 다시, 완공 감지 ---- */
  function sync(city, UIST) {
    if (!city || !Array.isArray(city.bld)) return;
    if (bigCityView()) return;                                         // 큰 도시(3D iframe) 화면은 자기 공사 표시를 씀 → bc·완공 알림 이중 방지
    const list = consOf(city), ids = list.map(e => e.b), prev = lastCons[city.id] || [], sig = ids.join();
    if (sig !== prev.join()) {
      if (UIST) UIST.layoutFor = null;                                 // 배치를 다시 만들게(c.bld 만으로는 키가 안 바뀜)
      for (const b of prev) if (ids.indexOf(b) < 0 && city.bld.indexOf(b) >= 0) {     // 공사 목록에서 사라지고 c.bld 에 들어옴 = 완공
        const keys = Object.keys(flashes); if (keys.length >= FLASH_MAX) delete flashes[keys[0]];
        flashes[b] = performance.now();
      }
      lastCons[city.id] = ids;
    }
    for (const e of list) {
      const dur = totalOf(e, city), d0 = +e.done - dur;
      if (today() >= +e.done) continue;                                 // 공사일이 찼으면 기록을 만들지 않음(papercraft 가 완공 알림 중복)
      city.bc = city.bc || {};
      if (!city.bc[e.b]) city.bc[e.b] = { d0, dur };
    }
  }
  if (typeof drawTown === 'function') {
    const _dt = drawTown;
    drawTown = function (cv, G2, UIST, t) { try { const c = G2 && G2.cities && G2.cities[G2.p.city]; sync(c, UIST); } catch (e) { console.warn('consite1208', e); } return _dt.apply(this, arguments); };
  }

  /* ---- ③ 진척 막대 + 완공 빛 고리 (papercraft 가 그린 뒤 그 위에) ---- */
  if (typeof sprB === 'function') {
    const _sb = sprB;
    sprB = function (g, o, x, y, hw, hh, UIST, city, t) {
      const r = _sb.apply(this, arguments);
      try {
        const sk = (typeof BUILD !== 'undefined' && BUILD[o.id] && BUILD[o.id].spr) || o.id;
        const span = (typeof BSPAN !== 'undefined' && BSPAN[sk]) || BSPAN_DEF, sy = y + span * hh * 0.92, w = span * 2 * hw * BAR_W;
        const e = city && consOf(city).find(q => q.b === o.id);
        if (e && city.bc && city.bc[o.id]) {                              // 공사 중: 진척 막대
          const pr = Math.max(0, Math.min(1, (today() - city.bc[o.id].d0) / city.bc[o.id].dur));
          g.save(); g.fillStyle = 'rgba(30,22,12,0.7)'; g.fillRect(x - w / 2, sy + 3, w, BAR_H); g.fillStyle = pr < 0.999 ? '#d9a441' : '#7fc06a'; g.fillRect(x - w / 2 + 1, sy + 4, Math.max(0, (w - 2) * pr), BAR_H - 2); g.restore();
        }
        const f = flashes[o.id];
        if (f) {                                                           // 완공: 빛 고리
          const k = (performance.now() - f) / FLASH_MS;
          if (k >= 1) delete flashes[o.id];
          else {
            const rr = hw * span * (0.6 + 1.2 * k);
            g.save(); g.globalAlpha = 1 - k; g.strokeStyle = '#ffe9a8'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, sy - hh * 0.3, rr, rr * 0.5, 0, 0, Math.PI * 2); g.stroke();
            if (!(UIST && UIST.reduce)) { g.fillStyle = '#fff3c4'; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + k * 2; g.beginPath(); g.arc(x + Math.cos(a) * rr * 0.9, sy - hh * 0.3 + Math.sin(a) * rr * 0.45 - k * 14, 2.2, 0, Math.PI * 2); g.fill(); } }
            g.restore();
          }
        }
      } catch (e) { console.warn('consite1208 draw', e); }
      return r;
    };
  }
  window.ConSite1208 = { sync, consOf, flashes };
})();
