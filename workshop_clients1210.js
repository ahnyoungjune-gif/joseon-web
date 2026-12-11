/* 공방 고객 10곳 (1210). 고증: 조선 공방 물품의 주 수요처. 좋아하는 물건·품질·값·납기·신용은 [게임 가정] 수치. */
(function () {
  const CL = [
    { id: 'gwan', n: '관아', ic: '🏛️', era: [1392, 1910], like: { arms: 3, tool: 2, ride: 2, cloth: 1 }, gr: 1, pm: .95, due: 20, cr: 90, fq: 3, war: 1.6, fam: 1.2, memo: '값은 박하나 떼먹지 않는다' },
    { id: 'army', n: '병영 군문', ic: '⚔️', era: [1392, 1910], like: { arms: 4, ride: 3, tool: 1 }, gr: 1, pm: 1.0, due: 10, cr: 75, fq: 2, war: 2.5, fam: .8, memo: '전시엔 납기 촉박, 값은 후함' },
    { id: 'sijeon', n: '시전 상인', ic: '🏪', era: [1392, 1910], like: { cloth: 3, pot: 3, tool: 2, farm: 1 }, gr: 0, pm: 1.0, due: 15, cr: 70, fq: 4, war: .8, fam: 1.0, memo: '꾸준한 단골, 박리다매' },
    { id: 'gaekju', n: '객주·여각', ic: '⚓', era: [1500, 1910], like: { ride: 3, cloth: 2, pot: 2 }, gr: 0, pm: 1.05, due: 12, cr: 65, fq: 3, war: .6, fam: .9, memo: '포구 물류, 수레·짐 도구를 찾는다' },
    { id: 'yangban', n: '양반가', ic: '🏯', era: [1392, 1910], like: { pot: 3, cloth: 3, ride: 2, chem: 1 }, gr: 2, pm: 1.2, due: 30, cr: 60, fq: 2, war: .7, fam: 1.0, memo: '품질 까다롭고 값은 후하나 외상이 잦다' },
    { id: 'temple', n: '사찰', ic: '⛩️', era: [1392, 1910], like: { pot: 3, cloth: 2, chem: 2, tool: 1 }, gr: 1, pm: .9, due: 40, cr: 85, fq: 1, war: .7, fam: 1.5, memo: '느긋한 납기, 구휼 물자도 찾는다' },
    { id: 'school', n: '서원·향교', ic: '📚', era: [1392, 1910], like: { tool: 2, chem: 2, pot: 2, cloth: 1 }, gr: 1, pm: .9, due: 45, cr: 80, fq: 1, war: .6, fam: 1.0, memo: '주문 드물지만 믿을 만하다' },
    { id: 'sangdan', n: '상단 보부상', ic: '🎒', era: [1392, 1910], like: { ride: 3, tool: 2, cloth: 2, pot: 1 }, gr: 0, pm: .9, due: 10, cr: 60, fq: 4, war: .5, fam: .9, memo: '자주 사고 싸게 깎는다' },
    { id: 'palace', n: '궁방·왕실', ic: '👑', era: [1392, 1910], like: { pot: 3, cloth: 3, arms: 2, ride: 1 }, gr: 2, pm: 1.4, due: 35, cr: 95, fq: 1, war: 1.1, fam: .8, memo: '최고급만, 값은 가장 후하다' }
  ];
  const FOR = { id: 'foreign', n: '외국 상관', ic: '🚢', era: [1876, 1910], like: { pot: 3, cloth: 2, tool: 2, chem: 1 }, gr: 2, pm: 1.25, due: 25, cr: 80, fq: 2, war: .4, fam: 1.0, memo: '개항 뒤 들어온 상관, 서양 값으로 후하게 친다' };
  const ALT = { id: 'jangsi', n: '장시 백성', ic: '🧺', era: [1392, 1875], like: { farm: 3, tool: 2, pot: 2, cloth: 1 }, gr: 0, pm: .85, due: 10, cr: 55, fq: 5, war: .8, fam: 1.3, memo: '개항 전엔 장터 백성이 열 번째 단골' };
  const CAT = { arms: '병기·갑옷', ride: '수레·탈것', farm: '농기구', chem: '약재·구휼 물자', cloth: '옷감', pot: '그릇·자기', tool: '철물·살림' };
  const GR = ['기본', '중간', '고급'];
  const Y = () => (window.G && G.y) || 1700, M = () => (window.G && G.m) || 1;
  const list = (y) => CL.concat([(y || Y()) >= 1876 ? FOR : ALT]);
  const st = () => { const w = G.p.ws1210 = G.p.ws1210 || {}; const o = w.cli = w.cli || { rel: {}, last: {}, subs: [] }; o.rel = o.rel || {}; o.last = o.last || {}; o.subs = o.subs || []; return o; };
  const rel = c => { const o = st(); if (o.rel[c.id] == null) o.rel[c.id] = Math.round(c.cr / 2); return o.rel[c.id]; };
  const hash = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
  function ctx() {
    let war = false, fam = false;
    try { if (G.wars) for (const k in G.wars) if (G.wars[k] && k !== 'joseon') war = true; if (G.rebel) war = true; Object.values(G.cities || {}).forEach(c => (c.issues || []).forEach(i => { if (i && (i.type === 'famine' || i === 'famine')) fam = true; })); } catch (e) {}
    return { war, fam, open: Y() >= 1876 };
  }
  // 지금 이 고객이 찾는 물건(달마다 바뀜)
  function wish(c) {
    const x = ctx(), ks = Object.keys(c.like), h = hash(c.id + ':' + (Y() * 12 + M()));
    let tot = 0; const w = ks.map(k => { let v = c.like[k]; if (x.war && k === 'arms') v *= c.war * 2; if (x.fam && (k === 'farm' || k === 'chem')) v *= c.fam * 2; tot += v; return v; });
    let r = (h % 1000) / 1000 * tot, cat = ks[0]; for (let i = 0; i < ks.length; i++) { if ((r -= w[i]) <= 0) { cat = ks[i]; break; } }
    const gr = Math.min(2, Math.max(0, c.gr + ((h >> 5) % 3 === 0 ? 0 : 0))), qty = 2 + (h >>> 3) % 5;
    const due = Math.max(4, Math.round(c.due * (x.war ? (c.war > 1 ? .6 : 1) : 1)));
    return { cat, gr, qty, due, price: Math.round(c.pm * 100 * (x.war && c.war > 1 ? 1.1 : 1)) / 100 };
  }
  function freqOk(c) { return (hash(c.id + 'f' + (Y() * 12 + M())) % 5) < c.fq; }
  const API = {
    version: 1, CLIENTS: CL, list,
    wish,
    rival: { evil: null, good: null },
    setRivals(o) { this.rival.evil = o.evil || this.rival.evil; this.rival.good = o.good || this.rival.good; },
    // 경쟁자가 우리에게 하청 주문: {from:'good'|'evil', cat, qty, price}
    subcontract(o) { const s = st(); const r = this.rival[o.from]; s.subs.push({ from: o.from, name: (r && r.name) || (o.from === 'evil' ? '악한 라이벌' : '선의의 경쟁자'), cat: o.cat, qty: o.qty || 3, price: o.price || 1, y: Y(), m: M() }); if (s.subs.length > 6) s.subs.shift(); return s.subs[s.subs.length - 1]; },
    // 시장 수요 보정: 고객들이 찾는 물건이 많을수록 해당 분류 값 ↑
    apply(SIT) {
      const cnt = {}; list().forEach(c => { if (freqOk(c)) { const w = wish(c); cnt[w.cat] = (cnt[w.cat] || 0) + 1; } });
      SIT.cli = cnt; for (const k in cnt) { SIT.dm[k] = (SIT.dm[k] || 1) * (1 + Math.min(.3, .06 * cnt[k])); if (cnt[k] >= 2 && SIT.hot.indexOf(k) < 0) SIT.hot.push(k); }
    },
    // 납품: 가장 맞는 고객이 받는다. wins 0~3 = 품질 판정
    deliver(o) {
      const s = st(), L = list(); let best = null, bs = -1;
      const sub = s.subs.find(z => z.cat === o.cat && !z.done);
      L.forEach(c => { const w = wish(c); const sc = (w.cat === o.cat ? 10 : 0) + (c.like[o.cat] || 0) * 2 + rel(c) / 50; if (sc > bs) { bs = sc; best = c; } });
      if (!best || !(best.like[o.cat])) best = L.find(c => c.like[o.cat]) || L[0];
      const d = [-4, 0, 3, 6][Math.max(0, Math.min(3, o.wins | 0))] + (best.gr >= 2 && o.wins < 3 ? -2 : 0);
      s.rel[best.id] = Math.max(0, Math.min(100, rel(best) + d)); s.last[best.id] = { prod: o.prod, n: o.n, y: Y(), m: M(), wins: o.wins };
      if (sub) { sub.done = 1; const r = this.rival[sub.from]; s.rel['rival_' + sub.from] = Math.min(100, (s.rel['rival_' + sub.from] || 40) + (o.wins >= 2 ? 6 : 1)); }
      this.lastResult = { client: best.id, name: best.n, delta: d, sub: sub ? sub.name : null };
      return this.lastResult;
    },
    panel(host, SIT) {
      if (!host) return; const x = ctx(), L = list(), s = st();
      const row = c => { const w = wish(c), a = freqOk(c), r = rel(c), l = s.last[c.id], col = r >= 70 ? '#4a8f3e' : r >= 40 ? '#c9a24a' : '#b5523d';
        return `<tr><td>${c.ic} <b>${c.n}</b></td><td>${a ? `${CAT[w.cat]} ${w.qty}개 · ${GR[w.gr]}↑ · ${w.due}일` : '<span class="sm">이번 달 주문 없음</span>'}</td><td><div style="width:70px;height:8px;background:#ddd"><div style="width:${r}%;height:8px;background:${col}"></div></div></td><td class="sm">${l ? `${l.y}년 ${l.m}월 ${l.prod} ${l.n}개` : '아직 거래 없음'}</td></tr>`; };
      const subs = s.subs.filter(z => !z.done).map(z => `<tr><td>🤝 <b>${z.name}</b></td><td colspan="3">하청 주문 — ${CAT[z.cat] || z.cat} ${z.qty}개 · 값 ×${z.price}</td></tr>`).join('');
      const rv = ['evil', 'good'].map(k => API.rival[k] ? `<tr><td>${k === 'evil' ? '😈' : '🙂'} <b>${API.rival[k].name}</b></td><td colspan="3" class="sm">${k === 'evil' ? '악한 라이벌 — 방해를 노린다' : '선의의 경쟁자 — 하청을 주기도 한다'}</td></tr>` : '').join('');
      host.insertAdjacentHTML('beforeend', `<details id="cli" style="margin-top:8px" open><summary><b>단골 고객 10곳</b> <span class="sm">관계 · 이번 달 찾는 물건 · 최근 주문 [게임 가정: 수치]</span></summary><table style="width:100%;font-size:13px">${L.map(row).join('')}${subs}${rv}</table></details>`);
    },
    state: st
  };
  window.WSCLI1210 = API;
})();
