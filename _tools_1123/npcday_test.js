// node npcday_test.js — npcday.js 혼자 돌려 보기
global.window = {}; require('../npcday.js'); const D = window.NPCDAY;
const npcs = ['농부', '포졸', '주모', '선비', '어부', '기생', '없는직업'].map((job, id) => ({ id, job, x: id * 3, z: 0 }));
const log = [];
for (const [h, w] of [[3, 'clear'], [9, 'clear'], [9, 'rain'], [13, 'storm'], [19, 'clear'], [23, 'clear']]) {
  D.setClock(h); D.setWeather(w);
  const n = D.tick(npcs, (p, place, act) => log.push(`${h}시 ${w} ${p.job} → ${place}/${act}`));
  log.push(`  (${h}시 바뀜 ${n}명)`);
}
D.setClock(23); const g = D.onTheft(2, 0, npcs, (gd, how) => log.push(`도둑질: ${gd.job} ${how}`));
console.log(log.join('\n')); if (!g) { console.log('FAIL 포졸 반응 없음'); process.exit(1); } console.log('OK');
