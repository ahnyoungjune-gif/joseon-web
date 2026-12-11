// memo1123.js 의 명소 목록(LM)을 유니티용 JSON 으로 뽑는다
const fs = require('fs');
const s = fs.readFileSync('C:\\ai game\\web\\memo1123.js', 'utf8');
const a = s.indexOf('const LM = ['); const b = s.indexOf('];', a);
const LM = eval(s.slice(a + 'const LM = '.length, b + 1));
const out = LM.map(x => ({ id: x[0], n: x[1], lat: x[2], lon: x[3], y: x[4] || 0 }));
fs.writeFileSync('C:\\game project\\JoseonArenaUnity\\Assets\\MallangPort\\Resources\\jmain\\landmarks.json', JSON.stringify(out));
console.log('landmarks', out.length);
