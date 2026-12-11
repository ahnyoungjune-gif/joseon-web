// 웹(안드로이드판) 리플레이 3판 만들기 + 결과/1초 확인값 → unity_cmp/*.json (Unity·C# 대조용, 12/11 설계2)
const S = require('../labvs1211_sim.js'), fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, 'unity_cmp');
const PLAN = [[0.3,'form',5],[0.3,'order','adv'],[14,'rally',null],[22,'form',2],[27,'rally',null],[40,'form',1],[41,'rally',null],[55,'form',9],[56,'rally',null],[70,'rally',null],[72,'form',5],[84,'rally',null],[98,'rally',null]];
const MV = { pow: 1.3, job: 1.15, tong: 72, mu: 64, hpS: 1, kt: { horse: true, paper: true, shield: true, warcry: false, hbow: false, mounted: true, ram: false }, comp: [36,24,30,36,24] };
function cfgOf(mode, seed, speed, mv, meAi, opAi) {
  const comp = mv ? S.fillComp(mv.comp) : S.fillComp([30,30,30,30,30], S.SIDE_N, mode === 'collapse' ? null : S.CAV_MAX);
  const r = S.mulberry32(seed ^ 0x5bd1e995);
  const ex = mv ? { pow: mv.pow, job: mv.job, tong: mv.tong, mu: mv.mu, kt: mv.kt, hpS: mv.hpS } : {};
  const me = Object.assign({ comp, form: 0, name: 'me' }, ex); if (meAi != null) me.ai = meAi;
  const op = Object.assign({ comp: mv ? comp.slice() : S.aiComp(opAi, r), form: 0, ai: opAi, name: 'op' }, ex);
  return { seed, mode, speed, sides: [me, op] };
}
const games = [
  { id: 'g1_balance_121201', cfg: cfgOf('balance', 121201, 1, null, null, 2), plan: PLAN },
  { id: 'g2_collapse_121308', cfg: cfgOf('collapse', 121308, 0.7, MV, null, 2), plan: PLAN },
  { id: 'g3_aiai_121115', cfg: cfgOf('balance', 121115, 1, null, 1, 0), plan: [] }
];
const sum = [];
for (const g of games) {
  // 사람 입력 → 리플레이(cfg + inputs) 만들기
  const sim = S.create(g.cfg); const plan = g.plan.map(p => [Math.round(p[0] * 30), p[1], p[2]]); let k = 0;
  while (!sim.done) { while (k < plan.length && plan[k][0] === sim.step) { S.input(sim, 0, plan[k][1], plan[k][2]); k++; } S.stepOnce(sim); }
  const inputs = sim.inputs.filter(e => !sim.aiS[e.side]);
  const rp = S.replay(g.cfg, inputs);
  const res = rp.result;
  if (res.hash !== sim.result.hash) throw new Error('replay mismatch ' + g.id);
  fs.writeFileSync(path.join(OUT, g.id + '.json'), JSON.stringify({ ver: S.VER, id: g.id, cfg: g.cfg, inputs, result: res, marks: rp.marks }));
  sum.push([g.id, res.win, res.why, res.step, res.sec.toFixed(2), res.alive.join('/'), res.hash].join('\t'));
}
console.log(sum.join('\n'));
