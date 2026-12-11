// 설계15 12/09: 날씨 효과 시험(노드) — 수확 ± · 전투 보정 · 감싸기 표식 유지
const toasts = []; let lastPow = null, wxKey = 'clear';
global.window = { LANG: 'ko', addEventListener() {} };
global.document = { body: null, hidden: false, getElementById: () => null, addEventListener() {}, createElement: () => ({}) };
global.innerWidth = 1600; global.innerHeight = 900;
global.WX = { clear: { n: '맑음' }, blizzard: { n: '폭설' }, storm: { n: '큰비' } };
global.wxNow = () => ({ k: wxKey });
global.toast = t => toasts.push(t);
global.fight = async (p) => { lastPow = p; return true; }; fight.__po1207 = true;
global.monthly = () => 1; monthly.__po1207 = true;
global.POPK = 30;
require('../weather1207.js');
const W = window.Weather1207;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
(async () => {
  ok(fight.__po1207 && fight.__wx1209 && monthly.__po1207 && monthly.__wx1209, '다른 모듈 감싸기 표식 유지');
  wxKey = 'blizzard'; await fight(100); ok(lastPow === 110 && /폭설 속의 싸움/.test(toasts[0]), '폭설: 적 세기 ×1.10 + 알림');
  wxKey = 'fog'; await fight(100); ok(lastPow === 95 && /안개/.test(toasts[1]), '안개: ×0.95 기습');
  wxKey = 'clear'; await fight(100); ok(lastPow === 100 && toasts.length === 2, '맑음: 그대로·알림 없음');
  // 수확: 열대 우기·태풍대 도시(마닐라)와 사막(메카) 여러 달 돌려 손실·풍년 범위
  let loss = 0, gain = 0, months = 0, maxPct = 0;
  for (const [id, lat, lon] of [['manila', 14.6, 121, 1], ['mecca', 21.4, 39.8], ['beijing', 39.9, 116.4], ['london', 51.5, -0.1]]) {
    for (let y = 1600; y < 1610; y++) for (let m = 1; m <= 12; m++) {
      global.G = { y, m, d: 1, news: [], cities: { [id]: { id, lat, lon, port: 1, owner: 'player', pop: 300000, agri: 60 } }, p: { money: 100000 } };
      const agri = 300000 / 30 / 65 * (60 / 120);
      const r = W.harvestMonth(); months++; loss += r.lossM; gain += r.gainM; maxPct = Math.max(maxPct, r.lossM / agri);
    }
  }
  ok(maxPct <= 0.0801, '한 달 손실 최대 8% 이하: ' + (maxPct * 100).toFixed(1) + '%');
  ok(loss > 0 && gain > 0, '손실·풍년 둘 다 나옴 — 평균 손실 ' + (loss / months).toFixed(1) + '냥/달, 풍년 ' + (gain / months).toFixed(1));
  global.G = { y: 1600, m: 5, d: 1, news: [], cities: { x: { id: 'x', lat: 37, lon: 127, owner: 'joseon', pop: 1, agri: 1 } }, p: { money: 5 } };
  const r = W.harvestMonth(); ok(r.lossM === 0 && r.gainM === 0, '내 고을 없으면 아무 일 없음');
})();
