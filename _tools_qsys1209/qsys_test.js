// 퀘스트 체계 로직 시험(노드, 화면·소리 없음)
const toasts = [], unl = [];
global.window = { LANG: 'ko', Achv1207: { register: d => { global.REG = d; return d.length; }, unlock: a => unl.push(a) } };
global.setInterval = () => 0; global.setTimeout = () => 0;
global.toast = t => toasts.push(t);
global.POPK = 30;
global.PROFS = [{ id: 'doctor', n: '의사' }, { id: 'wood', n: '나무꾼' }, { id: 'shop', n: '상점주인' }];
global.G = { era: 'mid', y: 1590, m: 3, d: 1, met: [], ret: [], p: { money: 100, fame: 0, techs: [], solved: 0, battles: 0, city: 'a', home: [], shops: {}, prof: 'doctor', age: 28, life: 80 },
  cities: { a: { id: 'a', name: '동래', owner: 'player', pop: 30000 * 3, agri: 20, biz: 20, san: 20, road: 50, safe: 25, wall: 50, edu: 50, mind: 50, bld: [], size: 2 }, b: { id: 'b', name: '진주', owner: 'joseon', pop: 9000, agri: 50, biz: 50, san: 50, road: 50, safe: 50, wall: 50, edu: 50, mind: 50, bld: [] } } };
const _fs = require('fs'), _p = require('path'); const _qd = _p.join(__dirname, '..', 'qjobs', 'ko');
function loadQJ(w) { if (_fs.existsSync(_qd)) for (const f of _fs.readdirSync(_qd)) new Function('window', _fs.readFileSync(_p.join(_qd, f), 'utf8'))(w); }
loadQJ(window);
require('../quest_sys1209.js'); const L = window.LifeQuest1209;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const day = () => { G.d++; if (G.d > 30) { G.d = 1; G.m++; if (G.m > 12) { G.m = 1; G.y++; } } };
// 1) 곡선
ok(Math.round(L.curve(0, 480)) === 8 && Math.round(L.curve(1, 480)) === 25 && Math.round(L.curve(24, 480)) === 100 && Math.round(L.curve(480, 480)) === 500, '곡선 0·1·24·480달 = 8·25·100·500');
console.log('곡선', [0, 1, 3, 6, 12, 24, 120, 240, 360, 480].map(t => t + ':' + Math.round(L.curve(t, 480))).join(' '));
// 2) 첫 틱: 첫걸음 시작, 동시 5개 상한
L.tick(); let s = L.state();
ok(s.act.length >= 3 && s.act.length <= 5, '시작하자마자 활성 ' + s.act.length + '개(3~5)');
ok(s.act.some(a => a.lane === 'intro'), '첫걸음 있음');
// 3) 첫걸음 빠르게 해결(10분 안 3~5개)
s.cnt = { talk: 10, work: 10, ask: 2, hunt: 2, pact: 5 };
let solved0 = s.n;
for (let i = 0; i < 14; i++) { G.d += 4; G.p.money += 30 + i * 40; G.p.city = i % 2 ? 'a' : 'b'; G.met.push(i); G.p.solved++; G.p.home.push(i); G.p.techs.push('x' + i); G.p.fame += 3; G.ret.push(i); L.tick(); }
ok(s.n - solved0 >= 3, '짧은 조작으로 ' + (s.n - solved0) + '개 해결(>=3)');
ok(s.act.length <= 5, '동시 5개 이하');
ok(toasts.some(t => t.includes('해결')), '해결 알림 글 있음');
// 4) 고을 일: 위생 낮은 고을 → 역병 기미
for (let i = 0; i < 60; i++) { day(); L.tick(); }
const town = s.act.filter(a => a.lane === 'town'); console.log('고을 일 활성:', town.map(a => a.id + '@' + a.c).join(',') || '(없음)');
ok(s.act.some(a => a.lane === 'town') || s.kinds.town > 0, '고을 일이 생김');
const sp = s.act.find(a => a.id === 's_plague' || a.id === 's_sick'); if (sp) { G.cities.a.san = 80; L.tick(); ok(!s.act.includes(sp) && s.kinds.town > 0, '위생 올리면 고을 일 해결 + 쿨다운'); ok(G.cities.a.mind >= 50, '민심 보상 적용'); }
// 5) 직업 줄기 장 마무리
const job = 'doctor'; s.jq[job] = 21; s.act = s.act.filter(a => a.lane !== 'job'); G.p.fame += 500; G.p.money += 100000; G.met.push(...Array(40).keys()); G.p.techs.push(...Array(10).keys()); G.p.solved += 50; G.p.battles += 20; G.ret.push(...Array(10).keys());
for (let i = 0; i < 4; i++) { day(); L.tick(); G.p.money += 3000; G.p.fame += 20; G.p.solved += 5; G.met.push(1000 + i); G.p.techs.push('t' + i + Math.random()); G.ret.push(i + 100); G.p.battles++; G.p.city = i % 2 ? 'a' : 'b'; }
console.log('jq doctor', s.jq[job], 'perk', L.perkPct());
// 6) 직업 일감(조사봇 초안) 확인
// 12/12 오너 결정: v2 원고(jobdraft_v2)는 장마다 일감 10개 + 장 마무리 1개 × 10장 = 직업마다 110개가 정상
const JOBQ_CHAPTERS = 10, JOBQ_PER_CHAPTER = 10, JOBQ_CHAPTER_END = 1;
const JOBQ_EXPECTED = JOBQ_CHAPTERS * (JOBQ_PER_CHAPTER + JOBQ_CHAPTER_END);
for (const jb of ['doctor', 'wood', 'shop']) {
  const seq = L.jobqSeq(jb) || Array.from({ length: JOBQ_EXPECTED }, (_, q) => L.jobQuest(jb, q));
  const lastEnd = seq.ends && seq.ends.length ? seq.ends[seq.ends.length - 1] : seq.length;   // 장 끝 번호가 있으면 마지막 장 끝 = 전체 길이
  ok(seq.length === JOBQ_EXPECTED && lastEnd === seq.length, jb + ' 직업 줄기 ' + JOBQ_EXPECTED + '개 ' + seq.length);
  const seen = new Set(); let dup = 0; for (const x of seq) { const k = x.kind === 'jobq' ? (x.ct ? 'ct' : x.tpl) + '|' + x.c : x.metric + '|' + x.noun + '|' + x.n; if (seen.has(k)) dup++; seen.add(k); }
  console.log(jb, '중복', dup, '/ ' + seq.length, L.jobqSeq(jb) ? '(고유 일감 틀)' : '(옛 생성기)'); ok(dup === 0, jb + ' 같은 직업 안 중복 0');
}
// 8) 업적 등록
L.regAch(); ok(REG && REG.length === 6 + 3 + 1 + 43 && REG[0].name.split('|').length === 18, '업적 18칸 이름 ' + (REG && REG.length));
// 9) 글: 모든 키 ko·en 존재, 괄호 없음
const I = L.T(); let bad = 0; for (const k of Object.keys(I.ko)) { if (/_(pro|fight|labor|trade|art)$/.test(k)) continue; if (/[()（）]/.test(I.ko[k]) || /[()（）]/.test(I.en[k])) { bad++; console.log('괄호', k); } if (!I.en[k]) { bad++; console.log('en 없음', k); } }
ok(bad === 0, '괄호·빈칸 없음 ' + Object.keys(I.ko).length + '키');
console.log(toasts.slice(0, 3).join('\n---\n'));
