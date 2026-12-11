// 설계7 12/08: web/img/mg1208 폴더를 읽어 「있는 그림 목록」 web/mgart1208.js 를 만든다(같은 이름이면 .webp 먼저). 실행: node _tools_mg1208/scan_art.js
const fs = require('fs'), path = require('path');
const web = path.join(__dirname, '..'), dir = path.join(web, 'img', 'mg1208');
const files = {};
const pri = { '.webp': 0, '.png': 1, '.jpg': 2 };
for (const f of (fs.existsSync(dir) ? fs.readdirSync(dir) : []).sort()) {
  const ext = path.extname(f).toLowerCase(); if (!(ext in pri)) continue;
  const n = path.basename(f, path.extname(f));
  if (!files[n] || pri[ext] < pri[path.extname(files[n]).toLowerCase()]) files[n] = f;
}
const out = '/* mgart1208.js — 자동 생성(_tools_mg1208/scan_art.js). 미니게임 무대 그림 중 실제로 있는 파일 목록. 손으로 고치지 말 것. */\n'
  + 'window.MGART1208 = { files: ' + JSON.stringify(files) + ', at: ' + JSON.stringify(new Date().toISOString().slice(0, 16)) + ' };\n';
// 12/08: 미니게임 시작 안내 음성 목록 snd/mgvo1208/<lang>/vo_<키>.mp3 → window.MGVO1208 (mgscene1208.js 끝 mghelp1208 이 씀, 목록에 없으면 안 부름)
const vdir = path.join(web, 'snd', 'mgvo1208'), vo = {};
for (const l of (fs.existsSync(vdir) ? fs.readdirSync(vdir) : [])) { const d = path.join(vdir, l); if (!fs.statSync(d).isDirectory()) continue; const a = fs.readdirSync(d).filter(f => /^vo_.+\.mp3$/.test(f)).map(f => f.slice(0, -4)).sort(); if (a.length) vo[l] = a; }
const out2 = out + 'window.MGVO1208 = ' + JSON.stringify(vo) + ';\n';
fs.writeFileSync(path.join(web, 'mgart1208.js'), out2);
console.log('MGVO1208:', Object.keys(vo).map(l => l + ' ' + vo[l].length).join(', ') || '없음');
console.log('mgart1208.js:', Object.keys(files).length, 'files');
