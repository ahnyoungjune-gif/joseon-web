// helper1209.js 의 RAW 에서 도우미 이름(앞 두 칸) 18개 언어를 뽑아 names.json 으로
const fs = require('fs'); const s = fs.readFileSync(__dirname + '/../helper1209.js', 'utf8');
const i = s.indexOf('const RAW = '); let d = 0, j = s.indexOf('{', i), k = j, q = null;
for (; k < s.length; k++) { const c = s[k]; if (q) { if (c === String.fromCharCode(92)) { k++; continue; } if (c === q) q = null; continue; } if (c === "'" || c === '"' || c === '`') { q = c; continue; } if (c === '{') d++; else if (c === '}') { d--; if (!d) break; } }
const R = Function('return (' + s.slice(j, k + 1) + ')')(); const out = {};
for (const l of Object.keys(R)) out[l] = { nm_bangja: R[l][0], nm_bang: R[l][1] };
fs.writeFileSync(__dirname + '/names.json', JSON.stringify(out, null, 0), 'utf8'); console.log(Object.keys(out).length, out.ja, out.ar);
