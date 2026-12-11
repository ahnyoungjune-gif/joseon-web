// 추가 대조 30판(AI 대 AI, 무작위 편성·진형·모드) → unity_cmp/extra/*.json
const S = require('../labvs1211_sim.js'), fs = require('fs'), path = require('path');
const r = S.mulberry32(20261211); const kts = ['warcry','horse','hbow','mounted','ram','shield','paper'];
for (let g = 0; g < 30; g++) {
  const mode = r() < 0.5 ? 'balance' : 'collapse', seed = (r() * 4294967296) >>> 0;
  const side = i => { const o = { comp: [0,1,2,3,4].map(() => Math.round(r() * 60)), form: Math.floor(r() * 10), ai: Math.floor(r() * 3), name: 's' + i };
    if (mode === 'collapse') { o.pow = 0.6 + r() * 1.6; o.job = 1 + r() * 0.2; o.tong = Math.round(r() * 100); o.mu = Math.round(r() * 100); o.hpS = 0.6 + r() * 1.4; o.kt = {}; for (const k of kts) o.kt[k] = r() < 0.5; }
    return o; };
  const cfg = { seed, mode, speed: r() < 0.5 ? 0.7 : 1, sides: [side(0), side(1)] };
  const rp = S.replay(cfg, []); const res = rp.result;
  fs.writeFileSync(path.join(__dirname, 'unity_cmp', 'extra', 'x' + String(g).padStart(2, '0') + '.json'), JSON.stringify({ ver: S.VER, cfg, inputs: [], result: res, marks: rp.marks }));
}
console.log('ok');
