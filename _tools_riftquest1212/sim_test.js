// 사용: node _tools_riftquest1212/sim_test.js .   (저장소 맨 위에서)
// 구국 과제·운명 과제 동작 시험: 가짜 G·monthly·HEV_Q 로 달을 넘기며 본다
const path = process.argv[2];
const vm = require('vm');
const said = [];
const timers = [];
const ctx = {
  console, JSON, Math, Object, Array, Set, Promise, String, Number,
  setInterval: (f) => { timers.push(f); return timers.length; }, clearInterval: (i) => { timers[i - 1] = () => {}; }, setTimeout: () => 0,
  document: { getElementById: () => null, createElement: () => ({ style: {}, querySelector: () => ({}) }), body: { appendChild() {} } },
  say: (t, h) => { said.push(h + ' | ' + t.split('\n')[0]); return Promise.resolve(); },
  toast: () => {}, alert: () => {},
};
ctx.window = ctx;
vm.createContext(ctx);
vm.runInContext(`var HEV_Q = []; var UI = { mode: 'town' }; var G;
function monthly(){ /* hevMonthly 흉내: 그 달 사건 줄 세우기 */ for (const e of HEV) if (e.y===G.y && e.m===G.m && !G.hev[e.id]) { G.hev[e.id]=1; HEV_Q.push(e); } }
var HEV = [{id:'eulmi',y:1895,m:10},{id:'agwan',y:1896,m:2},{id:'ruso',y:1904,m:2},{id:'muo',y:1498,m:7}];`, ctx);
const fs = require('fs');
vm.runInContext(fs.readFileSync(path + '/tragedy1202.js', 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path + '/kingquest1201.js', 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path + '/riftquest1212.js', 'utf8'), ctx);
async function flush() { for (let i = 0; i < 40; i++) { for (const f of timers) try { f(); } catch (e) {} await new Promise(r => setImmediate(r)); } }
async function month(n) { for (let i = 0; i < n; i++) { const G = ctx.G; G.m++; if (G.m > 12) { G.m = 1; G.y++; } ctx.monthly(); await flush(); } }
(async () => {
  await flush();
  // --- 구국영웅전: 이순신, 1894년 1월
  vm.runInContext(`G = { era:'rift', y:1894, m:1, hev:{}, news:[], ret:[], cities:{hanyang:{name:'한양',owner:'joseon',mind:60}, pyeongyang:{name:'평양',owner:'joseon',mind:60}}, p:{heroId:'yisunsin', prof:'none', money:1000, fame:50, battles:0, techs:[], sta:80, city:'jinju'} };`, ctx);
  await flush();
  const G = ctx.G;
  G.ret = [1, 2, 3]; G.p.fame += 120;               // 1894년 6월 과제 채움
  await month(5);                                   // → 1894.6
  console.log('1894.6', JSON.stringify(G.rq.done), 'fame', G.p.fame);
  G.p.city = 'hanyang'; G.p.battles = 2;           // 을미사변 과제 채움
  await month(16);                                  // → 1895.10
  console.log('1895.10', JSON.stringify(G.rq.done), 'HEV_Q', HEV_Q_ids(), 'hev', JSON.stringify(G.hev));
  await month(4);                                   // → 1896.2 아관파천도 안 일어나야
  console.log('1896.2 HEV_Q', HEV_Q_ids());
  G.p.city = 'jinju';
  await month(96);                                  // → 1904.2 러일전쟁 과제 실패
  console.log('1904.2', JSON.stringify(G.rq.done), 'HEV_Q', HEV_Q_ids(), 'sta', G.p.sta);
  console.log(said.join('\n'));
  // --- 조선국왕전: 연산군 1495년 → 1498.7 무오사화
  said.length = 0; vm.runInContext('HEV_Q.length=0', ctx);
  vm.runInContext(`G = { era:'allstar', king:true, y:1495, m:1, hev:{}, news:[], ret:[], cities:{hanyang:{name:'한양',owner:'player',mind:60,edu:20,soldiers:1000}}, p:{heroId:'yeonsan', prof:'king', money:1000, fame:100, techs:[], sta:80, city:'hanyang'} };`, ctx);
  await flush();
  const K = ctx.G; K.cities.hanyang.edu = 40; K.p.fame = 400;
  await month(42);                                  // → 1498.7
  console.log('1498.7', JSON.stringify(K.kq.done), 'HEV_Q', HEV_Q_ids(), 'hev.muo', K.hev.muo);
  console.log(said.join('\n'));
  function HEV_Q_ids() { return JSON.stringify(vm.runInContext('HEV_Q.map(e=>e.id)', ctx)); }
})();
