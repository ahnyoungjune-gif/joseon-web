// 설계7: mgscene1208·minigame1207 글 → 유니티 C# TX 줄(18개 언어 그대로). 실행: node tx_cs.js <출력> <키…>
const fs = require('fs'), vm = require('vm'), path = require('path');
const web = path.join(__dirname, '..'); let D = {};
const c = { window: { addEventListener() {}, Minigame1207: { addDict(d) { Object.assign(D, d); }, L: k => k } }, console, setTimeout, Promise };
vm.createContext(c); vm.runInContext(fs.readFileSync(path.join(web, 'mgscene1208.js'), 'utf8'), c);
const src = fs.readFileSync(path.join(web, 'minigame1207.js'), 'utf8');
for (const k of ['round', 'wind', 'calm', 'pts', 'timeup']) { const m = src.match(new RegExp('\\n ' + k + ":'([^']*)'")); if (!m) throw k; D[k] = m[1]; }
const BS = String.fromCharCode(92), QT = String.fromCharCode(34);
const keys = process.argv.slice(3);
let out = '';
for (const k of keys) {
  const v = D[k]; if (!v || v.split('|').length !== 18) throw new Error('bad ' + k);
  out += '            { ' + QT + k + QT + ', ' + QT + v.split(BS).join(BS + BS).split(QT).join(BS + QT) + QT + ' },\n';
}
fs.writeFileSync(process.argv[2], out); console.log(keys.length, 'rows');
