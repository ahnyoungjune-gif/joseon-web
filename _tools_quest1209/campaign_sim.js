// 설계15 12/09: 원정 12달 동안 수도 사건 수 — 옛 규칙 vs 새 규칙(불안 게이지). node campaign_sim.js
global.window = { LANG: 'ko' };
global.document = { getElementById: () => null, addEventListener() {}, createElement: () => ({}), querySelectorAll: () => [] };
global.setInterval = () => 0; global.setTimeout = () => 0;
require('../politics1207.js');
const P = window.Politics1207, N = 4000, MONTHS = 12;
function newG(o) {
  global.G = { y: 1600, m: 1, d: 1, king: true, cities: { hanyang: { id: 'hanyang', mind: 60 } }, news: [], ret: [], dynasty: null,
    p: { city: 'far', money: 10000, fame: 500, hope: 20, fear: 0, techs: [] } };
  if (o.ret) G.ret.push({ id: 7, n: '김유수', loy: o.ret.loy, st: { int: o.ret.ab, tac: o.ret.ab, cha: o.ret.ab } });
  if (o.heir) G.dynasty = { heir: 1, children: [{ id: 1, name: '세자', by: 1600 - o.heir }] };
  if (o.tech) G.p.techs = ['mil_1_2', 'adm_yeokcham'];
  global.findPath = (a, b) => ({ days: o.dist == null ? 30 : o.dist });
  const s = P.state(); s.away = 0; s.unrest = 0; s.cool = 0; s.maj = 0; s.campM = 0; s.events = 0; s.coups = 0;
  s.regent = o.ret ? { k: 'ret', id: 7, n: '김유수' } : o.heir ? { k: 'heir', id: 1, n: '세자' } : { none: 1 };
  return s;
}
function runNew(o) {
  let ev = 0, coup = 0, coupBad = 0, spyLoss = 0;
  for (let i = 0; i < N; i++) {
    const s = newG(o);
    for (let m = 0; m < MONTHS; m++) {
      s.away += 30; if (o.winsPerMonth) P.addMaj(o.winsPerMonth * 3);
      const n0 = G.news.length, m0 = G.p.money; P.capitalMonth(s);
      for (const t of G.news.slice(n0)) { ev++; if (/역모/.test(t)) { coup++; if (/일어났다!/.test(t)) coupBad++; } }
      if (G.p.money < m0) spyLoss++;
    }
  }
  return { ev: ev / N, coup: coup / N, coupBad: coupBad / N, spyLoss: spyLoss / N };
}
function runOld() {
  let ev = 0, coup = 0;
  for (let i = 0; i < N; i++) { let away = 0; for (let m = 0; m < MONTHS; m++) { away += 30; const r = P.oldMonthSim(away); if (r) { ev++; if (r === 'coup') coup++; } } }
  return { ev: ev / N, coup: coup / N };
}
const f = x => x.toFixed(2);
const rows = [['옛 규칙', runOld()],
  ['새 · 아무도 안 남김 · 먼 원정', runNew({})],
  ['새 · 세자 감국 18세', runNew({ heir: 18 })],
  ['새 · 가신 믿음 70 능력 60', runNew({ ret: { loy: 70, ab: 60 } })],
  ['새 · 가신 믿음 90 능력 80', runNew({ ret: { loy: 90, ab: 80 } })],
  ['새 · 가신 70/60 + 봉수·역참', runNew({ ret: { loy: 70, ab: 60 }, tech: 1 })],
  ['새 · 가신 70/60 + 다달이 승전', runNew({ ret: { loy: 70, ab: 60 }, winsPerMonth: 1 })],
  ['새 · 아무도 안 남김 + 가까운 원정 5일', runNew({ dist: 5 })]];
console.log('| 경우 | 12달 사건 수 | 역모 | 역모 성공 | 간첩 돈 손실 |');
console.log('|---|---|---|---|---|');
for (const [k, r] of rows) console.log(`| ${k} | ${f(r.ev)} | ${f(r.coup)} | ${r.coupBad == null ? '-' : f(r.coupBad)} | ${r.spyLoss == null ? '-' : f(r.spyLoss)} |`);
