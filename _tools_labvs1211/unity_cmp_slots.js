// 진형 자리 비트값(웹) → unity_cmp/slots_web.txt (C# FormSlots 와 비트 대조)
const S = require('../labvs1211_sim.js'), fs = require('fs'), path = require('path');
const b = Buffer.alloc(8), hx = v => { b.writeDoubleLE(v); return b.readBigUInt64LE().toString(16); };
const L = [];
for (const f of S.FORMS) for (let n = 1; n <= 151; n++) L.push(f.k + ' ' + n + ' ' + S.formSlots(f.k, n).map(p => hx(p[0]) + ',' + hx(p[1])).join(' '));
// hypot·atan2·cos 표본(실제 쓰는 범위)
const r = S.mulberry32(777); const T = [];
for (let i = 0; i < 20000; i++) { const x = (r() - 0.5) * 340, y = (r() - 0.5) * 220; T.push([x, y, Math.hypot(x, y), Math.atan2(y, x), Math.cos(x / 25), Math.sin(y / 17)].map(hx).join(' ')); }
fs.writeFileSync(path.join(__dirname, 'unity_cmp', 'slots_web.txt'), L.join('\n'));
fs.writeFileSync(path.join(__dirname, 'unity_cmp', 'math_web.txt'), T.join('\n'));
console.log(L.length, T.length);
