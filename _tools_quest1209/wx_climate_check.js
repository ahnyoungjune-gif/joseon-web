// 설계15 12/09: 기후표 고증 점검 — 도시마다 양력 달별로 많이 나오는 날씨(30년×30일 표본). node wx_climate_check.js
global.window = { LANG: 'ko', addEventListener() {} };
global.document = { body: null, hidden: false, getElementById: () => null, addEventListener() {}, createElement: () => ({}) };
global.innerWidth = 1600; global.innerHeight = 900;
require('../weather1207.js');
const W = window.Weather1207;
const C = [['서울', 37.57, 126.98], ['회령', 42.44, 129.75], ['교토', 35.01, 135.77, 0], ['니가타', 37.9, 139.0, 1], ['베이징', 39.9, 116.4], ['선양', 41.8, 123.4], ['광저우', 23.1, 113.3, 1],
  ['방콕', 13.75, 100.5, 1], ['마닐라', 14.6, 121.0, 1], ['델리', 28.6, 77.2], ['뭄바이', 19.0, 72.8, 1], ['바그다드', 33.3, 44.4], ['로마', 41.9, 12.5], ['이스탄불', 41.0, 28.97, 1],
  ['런던', 51.5, -0.13, 1], ['모스크바', 55.75, 37.6], ['뉴욕', 40.7, -74.0, 1], ['시드니', -33.9, 151.2, 1], ['리우', -22.9, -43.2, 1]];
const SH = { rain: '비', storm: '큰비', jang: '장마', snow: '눈', blizzard: '폭설', typhoon: '태풍', fog: '안개', heat: '폭염', sandstorm: '모래' };
const out = ['| 도시 | 기후대 | ' + [1,2,3,4,5,6,7,8,9,10,11,12].map(m => m + '월').join(' | ') + ' |', '|---|---|' + '---|'.repeat(12)];
for (const [n, lat, lon, port] of C) {
  const c = { id: n, lat, lon, port: port ? 1 : 0 }; const cells = [];
  for (let sm = 1; sm <= 12; sm++) {
    const gm = sm === 1 ? 12 : sm - 1;   // 양력 sm월 = 게임 음력 sm-1 월
    const cnt = {}; let N = 0;
    for (let y = 1600; y < 1630; y++) for (let d = 1; d <= 30; d++) { const k = W.roll(c, y, gm, d); cnt[k] = (cnt[k] || 0) + 1; N++; }
    const top = Object.entries(cnt).filter(([k]) => SH[k]).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k, v]) => SH[k] + Math.round(v / N * 30)).join(' ');
    cells.push(top || '맑음');
  }
  out.push(`| ${n} | ${W.climateOf(c)} | ${cells.join(' | ')} |`);
}
console.log('숫자 = 한 달 30일 중 그 날씨 날 수(위 두 가지). 달은 양력.');
console.log(out.join('\n'));
