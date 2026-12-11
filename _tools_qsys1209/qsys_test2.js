// 행동 재기·직업 전용 틀·특기 수입 시험(노드)
const toasts = [];
global.window = { LANG: 'ko', Achv1207: { register: () => 0, unlock: () => 0 } };
global.setInterval = () => 0; global.setTimeout = () => 0; global.toast = t => toasts.push(t); global.POPK = 30; global.PROFS = [{ id: 'singer', n: '소리꾼' }, { id: 'doctor', n: '의사' }];
global.G = { era: 'mid', y: 1590, m: 3, d: 1, met: [], ret: [], p: { money: 100, fame: 0, techs: [], solved: 0, battles: 0, city: 'a', home: [], shops: {}, prof: 'singer', age: 28, life: 80 }, cities: { a: { id: 'a', name: '동래', owner: 'player', pop: 90000, agri: 50, biz: 50, san: 50, road: 50, safe: 50, wall: 50, edu: 50, mind: 50, bld: [], size: 2 } } };
window.talk = global.talk = async function () { return 1; };
window.work = global.work = async function () { G.p.money += 100; return 1; };
window.pAct = global.pAct = async function (fn) { G.p.money += 100; return 1; };
window.hunt = global.hunt = async function () { return 1; };
window.Helper1209 = { open: function () { return 1; } };
const _fs = require('fs'), _p = require('path'); const _qd = _p.join(__dirname, '..', 'qjobs', 'ko');
function loadQJ(w) { if (_fs.existsSync(_qd)) for (const f of _fs.readdirSync(_qd)) new Function('window', _fs.readFileSync(_p.join(_qd, f), 'utf8'))(w); }
loadQJ(window);
require('../quest_sys1209.js'); const L = window.LifeQuest1209;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
(async () => {
  L.tick(); const s = L.state();
  await window.talk(); await window.work(); await window.Helper1209.open(); await window.hunt();
  ok(s.cnt.talk === 1 && s.cnt.work === 1 && s.cnt.ask === 1 && s.cnt.hunt === 1, '행동 횟수 세기 ' + JSON.stringify(s.cnt));
  L.tick(); ok(s.kinds.intro >= 2, '첫걸음 행동 퀘스트 해결(동시 2개씩) ' + s.kinds.intro);
  // 특기 수입
  s.sp['singer5'] = 1; const m0 = G.p.money; await window.pAct(); ok(G.p.money - m0 === 125, '5장 특기 수입 +25퍼센트 ' + (G.p.money - m0));
  s.sp['singer10'] = 1; const m1 = G.p.money; await window.work(); ok(G.p.money - m1 === 150, '10장 특기 수입 +50퍼센트 ' + (G.p.money - m1));
  ok(s.cnt.pact === 1, '직업 전용 행동 pact 세기');
  // 직업 전용 틀 절반 이상
  for (const jb of ['singer', 'tiger', 'sailor']) { let sp = 0; const want = { singer: 'pact', tiger: 'hunt', sailor: 'voyage' }[jb]; for (let q = 0; q < 22; q++) if (L.jobQuest(jb, q).metric === want) sp++; ok(sp >= 8, jb + ' 1장 전용 틀 ' + sp + '/22'); }
  let sp2 = 0; for (let q = 0; q < 22; q++) if (['pact', 'hunt', 'voyage'].includes(L.jobQuest('doctor', q).metric)) sp2++; ok(sp2 === 0, '전용 행동 없는 직업은 기존 방식');
  const T = L.T(); const miss = []; for (const j of L.JOBS) { const k = 'jn_' + ({ singer: 'hostess', painter: 'craft', shaman: 'taoist', thief: 'conman', police: 'memory', monk: 'taoist', haenyeo: 'sailor', interp: 'memory', trainer: 'animal', cook: 'barowner', swordsman: 'sword' }[j] || j); if (!T.ko[k]) miss.push(k); }
  ok(miss.length === 0, '직업 43개 명사 글 있음 ' + L.JOBS.length);
  console.log(toasts.filter(t => t.includes('특기')).join('|'));
})();
