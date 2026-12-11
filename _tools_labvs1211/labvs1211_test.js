/* 단위 시험(12/11 전투실험실 대전 1차): 같은 시드 + 같은 입력 = 같은 결과.
   실행: node "D:\ai game\web\_tools_labvs1211\labvs1211_test.js"   (소리 0, 브라우저 없음)
   1) labvs1211_sim.js(안드로이드 2D 대전): 같은 시드·같은 사람 입력 → 같은 결과·같은 1초 확인값. 녹화한 입력으로 다시 돌리면(replay) 같은 결과.
   2) 시드가 다르면 결과(확인값)가 달라짐(난수가 실제로 쓰이는지).
   3) 쪽별 테크: 종이갑옷을 한쪽에만 켜면 그 쪽만 화살 피해가 줄어듦(옛 실험실의 「내 쪽에만」 문제 재발 방지).
   4) seokjeon1211.js(석전): mkMatch(seed) + tick 고정 걸음 → 같은 시드 같은 결과, 다른 시드 다른 결과.
   5) fist1211.js(맨손 격투): 문법·시드 함수 존재만 여기서 확인(DOM 필요 — 브라우저 시험은 _tools_labvs1211/browser_check.py). */
'use strict';
const path = require('path'), fs = require('fs'), vm = require('vm');
const WEB = path.resolve(__dirname, '..');
const L = require(path.join(WEB, 'labvs1211_sim.js'));
let fail = 0, pass = 0;
const ok = (c, msg) => { if (c) { pass++; console.log('통과 ' + msg); } else { fail++; console.log('실패 ' + msg); } };

// ---- 1·2: 2D 대전 ----
function playScripted(seed, mode, script) {
  const r = L.mulberry32(seed);
  const cfg = { seed, mode, sides: [{ comp: [40, 30, 30, 30, 20], form: 0 }, { comp: L.aiComp(2, r), ai: 2, form: 0 }] };
  const S = L.create(cfg); const marks = [];
  while (!S.done) {
    for (const e of script) if (e.s === S.step) L.input(S, 0, e.k, e.v);
    L.stepOnce(S); if (S.step % L.HZ === 0) marks.push(L.stateHash(S));
  }
  return { cfg, S, marks };
}
const script = [{ s: 0, k: 'order', v: 'adv' }, { s: 90, k: 'form', v: 2 }, { s: 300, k: 'rally' }, { s: 420, k: 'form', v: 6 }, { s: 900, k: 'order', v: 'hold' }, { s: 1000, k: 'order', v: 'adv' }];
for (const mode of ['balance', 'collapse']) {
  const a = playScripted(20261211, mode, script), b = playScripted(20261211, mode, script);
  ok(a.S.result.hash === b.S.result.hash && a.marks.join() === b.marks.join() && a.S.result.win === b.S.result.win, `[${mode}] 같은 시드·같은 입력 → 같은 결과 (${a.S.result.why} ${a.S.result.sec.toFixed(1)}초, 확인값 ${a.marks.length}개)`);
  const humanIn = a.S.inputs.filter(e => e.side === 0);
  const rp = L.replay(a.cfg, humanIn);
  ok(rp.result.hash === a.S.result.hash && rp.marks.join() === a.marks.join(), `[${mode}] 녹화 입력 ${humanIn.length}개로 다시 돌리기(replay) → 같은 결과(AI 입력은 적지 않아도 같음)`);
  const c = playScripted(777, mode, script);
  ok(c.S.result.hash !== a.S.result.hash, `[${mode}] 다른 시드 → 다른 결과`);
  const d = playScripted(20261211, mode, script.slice(0, 3));
  ok(d.S.result.hash !== a.S.result.hash, `[${mode}] 같은 시드·다른 입력 → 다른 결과`);
}

// ---- 3: 쪽별 테크(종이갑옷) ----
{
  const S = L.create({ seed: 5, mode: 'collapse', sides: [{ comp: [0, 0, 150, 0, 0], kt: { paper: false } }, { comp: [0, 0, 150, 0, 0], kt: { paper: true } }] });
  const took = [0, 0]; const hp0 = S.U.map(u => u.hp); L.input(S, 0, 'order', 'adv'); L.input(S, 1, 'order', 'adv');
  for (let i = 0; i < L.HZ * 12 && !S.done; i++) L.stepOnce(S);   // 붙기 전(활만)
  let shots = [0, 0]; for (const e of S.ev) if (e.k === 'arrow') shots[S.U[e.b].side]++;
  S.U.forEach((u, i) => { took[u.side] += hp0[i] - u.hp; });
  const per = [took[0] / Math.max(1, shots[0]), took[1] / Math.max(1, shots[1])];
  ok(per[1] < per[0] * 0.8, `쪽별 종이갑옷: 켠 쪽(1)만 화살 한 대 피해가 줄어듦 (0쪽 ${per[0].toFixed(1)} · 1쪽 ${per[1].toFixed(1)})`);
  const B = L.create({ seed: 5, mode: 'balance', sides: [{ comp: [30, 30, 30, 30, 30] }, { comp: [30, 30, 30, 30, 30] }] });
  ok(Object.values(B.sides[0].kt).every(Boolean) && Object.values(B.sides[1].kt).every(Boolean) && B.sides[0].pow === 1 && B.sides[1].hpS === 1, '균형전: 양쪽 테크 7개 모두 켬 · 배율 1');
}

// ---- 4: 석전 ----
{
  const ctx = { console, Math, JSON, Date, setTimeout, clearTimeout, performance: { now: () => 0 } }; ctx.window = ctx; ctx.globalThis = ctx; vm.createContext(ctx);
  // 12/12: 경기 엔진이 skirmish1212.js(전장 틀)로 옮겨졌으므로 그 파일을 먼저 불러야 Seokjeon1211 이 생긴다
  for (const f of ['skirmish1212.js', 'seokjeon1211.js']) vm.runInContext(fs.readFileSync(path.join(WEB, f), 'utf8'), ctx);
  if (!ctx.Seokjeon1211) throw new Error('seokjeon1211.js 를 불러오지 못함(skirmish1212.js 확인)');
  const SJ = ctx.Seokjeon1211;
  const team = (n, side) => Array.from({ length: n }, (_, i) => ({ name: 'u' + side + i, isMe: false, skill: 0.5, seed: 1000 + i + side * 100, town: null }));
  const run = (seed, size) => { const S = SJ._int.mkMatch({ seed, size, ter: 'field', teamA: team(size, 0), teamB: team(size, 1), auto: true, lv: 1 }); let n = 0; while (S.phase === 'play' && n < 60 * 400) { SJ._int.tick(S, 1 / S.SZ.hz); n++; } return n + '|' + S.units.map(u => u.x.toFixed(3) + ',' + u.y.toFixed(3) + ',' + u.hp.toFixed(3) + (u.alive ? 'a' : 'd')).join(';'); };
  const a = run(4242, 5), b = run(4242, 5), c = run(4243, 5);
  ok(a === b, '석전 5대5: 같은 시드 → 같은 결과');
  ok(a !== c, '석전 5대5: 다른 시드 → 다른 결과');
}

// ---- 5: 격투(문법·시드 자리) ----
{
  const src = fs.readFileSync(path.join(WEB, 'fist1211.js'), 'utf8');
  let parsed = true; try { new vm.Script(src); } catch (e) { parsed = false; }
  const rest = src.split('\n').filter(l => /Math\.random\(\)/.test(l) && !/mulberry32\(|vrnd|vpick|SEED|판마다/.test(l));
  ok(parsed && /_rng = mulberry32\(SEED\)/.test(src) && rest.length === 0, '격투: 문법 정상 · 계산 난수는 판 씨앗(mulberry32) · 남은 Math.random 은 화면 전용/씨앗 뽑기뿐');
}
console.log(`\n결과: 통과 ${pass} · 실패 ${fail}`);
process.exit(fail ? 1 : 0);
