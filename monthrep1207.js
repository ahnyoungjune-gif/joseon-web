/* ==== monthrep1207.js (12/07 설계2b · 오류 A-N34): 여러 달을 넘기는 장기 행동에서 월간 결산이 마지막 달에 합쳐지던 문제
   원인: passDays 가 날마다 돌며 달이 바뀔 때마다 monthly() 가 소식(G.news)을 쌓고, flushNews→recordReport 는 맨 끝에 한 번만 불려
         모든 달의 소식이 「마지막 달」 결산에 들어갔다(중간 달 결산 없음).
   고침: monthly 를 감싸 그 달에 새로 생긴 소식에 「몇 년 몇 월」 꼬리표를 붙여 두고, recordReport 가 꼬리표 달별로 나눠 기록한다.
   돈 정산은 건드리지 않는다(결산 표의 금액 필드는 기존 방식 그대로, 한 번만 계산 — 중복 없음).
   저장 키 없음(꼬리표 표는 메모리에만 있고 소식을 비우면 같이 비운다). 체험판도 같은 파일을 game_XX 끝에 붙인다. */
(function () {
  'use strict';
  if (window.__MONREP1207) return; window.__MONREP1207 = true;
  const PENDING_MAX = 800;          // 꼬리표 표 최대 길이(넘치면 오래된 것부터 버림)
  let pend = [];                    // [{l: 소식 글, y, m}]
  /* 12/08 설계3b(T-18): polish.js·evcard.js 가 flushNews 에서 큰 소식 맨 앞 「!」를 「※ 」로 바꾼 뒤 결산에 넘기므로(글이 달라져) 꼬리표를 못 찾아 마지막 달로 몰렸다 → 앞머리 「!」·「※ 」를 뗀 글로 견준다 */
  const nk = x => String(x).replace(/^(!|※ ?)/, '');
  let pendG = null;                 // 이 표가 속한 판(G) — 새 판·불러오기면 비운다

  /* G.news 에 소식이 들어오는 그 순간의 「년·월」 꼬리표를 붙인다(날마다 생기는 소식도 그 달 몫이 되도록) */
  function hook() {
    try {
      if (!G || !Array.isArray(G.news)) return;
      if (pendG !== G) { pend = []; pendG = G; }
      if (G.news.__mr) return;
      const orig = G.news.push;
      Object.defineProperty(G.news, '__mr', { value: 1, enumerable: false });   // 저장(JSON)에 안 들어가게
      Object.defineProperty(G.news, 'push', { value: function () {
        try { for (const a of arguments) if (typeof a === 'string') { pend.push({ l: a, y: G.y, m: G.m }); } if (pend.length > PENDING_MAX) pend = pend.slice(-PENDING_MAX); } catch (e) { /* 꼬리표 실패는 무시 */ }
        return orig.apply(this, arguments);
      }, enumerable: false, configurable: true });
    } catch (e) { console.error('[monrep1207]', e); }
  }
  if (typeof refresh === 'function') { const _r = refresh; refresh = function () { hook(); return _r.apply(this, arguments); }; }
  /* 12/08 설계3b(T-18): 꼬리표가 붙기 전부터 G.news 에 있던 소식(새 게임 시작 안내·명소 카드 등 100줄 넘게도)은 꼬리표가 없어 결산 때 「마지막 달」로 몰렸다.
     장기 행동(passDays)을 시작하는 순간 아직 꼬리표 없는 소식은 「시작한 그 달」 몫으로 표시한다. */
  function tagBacklog() {
    try {
      if (!G || !Array.isArray(G.news) || !G.news.length) return;
      const tmp = pend.slice(); const add = [];
      for (const l of G.news) { if (typeof l !== 'string') continue; const i = tmp.findIndex(x => nk(x.l) === nk(l)); if (i >= 0) tmp.splice(i, 1); else add.push({ l, y: G.y, m: G.m }); }
      if (add.length) { pend = add.concat(pend); if (pend.length > PENDING_MAX) pend = pend.slice(-PENDING_MAX); }
    } catch (e) { console.error('[monrep1207]', e); }
  }
  if (typeof passDays === 'function') { const _p = passDays; passDays = function () { hook(); tagBacklog(); return _p.apply(this, arguments); }; }

  /* 12/08 설계3b(T-18) — passDays(n) 한 번이 끝난 뒤 corps.js 의 threatTick 이 쌓인 침략·도적을 한꺼번에 처리해 「…를 물리쳤다」 100여 줄이 모두 마지막 달 결산에 들어갔다.
     threatHit 을 감싸, 그 침략이 실제로 닿은 날(출발일 + 거리/속도)로 날짜를 잠깐 되돌려 처리한다 → 소식·결산 모두 그 달 몫이 된다. */
  let realKey = null;   // 날짜를 되돌려 놓은 동안 「진짜 지금」의 년월(결산 순서 판단용)
  const keyNow = () => G.y * 100 + G.m;
  function arrivalBack(th) {
    try {
      const T = THREATS[th.k], c = G.cities[th.to]; if (!T || !c || !G.p) return 0;
      const d = Math.hypot(c.lon - th.lon0, c.lat - th.lat0) || 0.01;
      return Math.max(0, Math.min(400, Math.floor((G.p.days - th.t0) - d / T.speed)));
    } catch (e) { return 0; }
  }
  if (typeof threatHit === 'function') {
    const _th = threatHit;
    threatHit = function (th) {
      const back = arrivalBack(th);
      if (!back || realKey != null) return _th.apply(this, arguments);
      const y0 = G.y, m0 = G.m, d0 = G.d;
      try {
        const tot = G.y * 360 + (G.m - 1) * 30 + (G.d - 1) - back;
        realKey = y0 * 100 + m0; G.y = Math.floor(tot / 360); G.m = Math.floor((tot % 360) / 30) + 1; G.d = (tot % 30) + 1;
        return _th.apply(this, arguments);
      } finally { G.y = y0; G.m = m0; G.d = d0; realKey = null; }
    };
  }

  if (typeof recordReport === 'function') {
    const _rr = recordReport;
    const tOf = () => {   // 지금 G 날짜의 결산 제목(언어마다 형식이 달라도 원래 함수가 만든 그대로)
      const p = G.p, sv = p.reports, sm = p._repMoney; p.reports = []; let t = null;
      try { _rr.call(null, ['·']); t = p.reports[0] && p.reports[0].t; } catch (e) { /* 무시 */ } finally { p.reports = sv; p._repMoney = sm; }
      return t;
    };
    const keyOf = r => (r.__k != null ? r.__k : null);
    /* 지금 G 날짜(k)의 결산에 줄 넣기: 맨 뒤(같은 달·더 늦은 달)면 원래 방식, 이미 지나간 달이면 그 달 결산에 끼워 넣거나 순서에 맞춰 새로 만든다 */
    function put(k, lines) {
      const p = G.p; p.reports = p.reports || []; const rs = p.reports, last = rs[rs.length - 1];
      const nowK = realKey != null ? realKey : keyNow();
      const lastK = last ? (keyOf(last) != null ? keyOf(last) : nowK) : -1;
      if (!last || k >= lastK) { _rr.call(null, lines); const l2 = p.reports[p.reports.length - 1]; if (l2 && l2.__k == null) Object.defineProperty(l2, '__k', { value: k, enumerable: true, writable: true, configurable: true }); return; }
      const t = tOf(); let r = rs.find(x => x.t === t);
      if (!r) {
        r = { t, lines: [], money: p.money, prev: p.money }; Object.defineProperty(r, '__k', { value: k, enumerable: true, writable: true, configurable: true });
        let at = rs.findIndex(x => (keyOf(x) != null ? keyOf(x) : nowK) > k); if (at < 0) at = rs.length; rs.splice(at, 0, r); if (rs.length > 36) rs.shift();
      }
      for (const l of lines) r.lines.push(l);
    }
    recordReport = function (lines) {
      if (!G || !G.p || !Array.isArray(lines) || !lines.length) return _rr.apply(this, arguments);
      let groups = null;
      try {
        if (pendG !== G) { pend = []; pendG = G; }
        // 줄마다 꼬리표 찾기(같은 글이 여러 번이면 앞에서부터 하나씩 쓴다)
        const tmp = pend.slice(); groups = new Map(); const curK = keyNow();
        for (const l of lines) {
          const i = tmp.findIndex(x => nk(x.l) === nk(l));
          let k = curK;
          if (i >= 0) { k = tmp[i].y * 100 + tmp[i].m; tmp.splice(i, 1); const j = pend.findIndex(x => nk(x.l) === nk(l)); if (j >= 0) pend.splice(j, 1); }
          if (!groups.has(k)) groups.set(k, []);
          groups.get(k).push(l);
        }
      } catch (e) { console.error('[monrep1207]', e); return _rr.apply(this, arguments); }
      const y0 = G.y, m0 = G.m;
      try {
        for (const k of Array.from(groups.keys()).sort((a, b) => a - b)) {
          G.y = Math.floor(k / 100); G.m = k % 100;      // 그 달 이름표로 기록하기 위해 잠깐만 바꾼다
          put(k, groups.get(k));
        }
      } finally { G.y = y0; G.m = m0; }
    };
  }
  window.MonRep1207 = { pending: () => pend.length };
})();
