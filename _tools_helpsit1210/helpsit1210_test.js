// helpsit1210.js 단위 시험: 발동 신호(jx:*) 모두 + 18줄이 모두 나올 길이 있는지 + 고르기 규칙.
// 돌리기: node _tools_helpsit1210/helpsit1210_test.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const ROOT = path.join(__dirname, '..');
const SRC_DATA = fs.readFileSync(path.join(ROOT, 'helpsit1210_data.js'), 'utf8');
const SRC = fs.readFileSync(path.join(ROOT, 'helpsit1210.js'), 'utf8');

// 게임 하나를 흉내 내는 깨끗한 판
function world(opt = {}) {
  const store = {}, events = [], intervals = [];
  const ctx = {
    console, Date, JSON, Object, String, Array, Promise,
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } },
    CustomEvent: function (n, o) { this.type = n; this.detail = o && o.detail; },
    setInterval: fn => { intervals.push(fn); return intervals.length; }, clearInterval: () => { },
  };
  ctx.window = ctx; ctx.dispatchEvent = e => { events.push(e); };
  vm.createContext(ctx);
  vm.runInContext(`Math.random = () => ${opt.rnd != null ? opt.rnd : 0};
    var G = { p: { money: 0 }, y: 1600, m: 3, d: 1, qs1209: { done: {} }, policies: [], wars: {}, revolts: [] };
    var UI = { mode: 'town' }; var calls = [];
    function rest(kind) { calls.push('rest:' + kind); } function work(label) { calls.push('work:' + label); }
    function openBuilding(id) { calls.push('ob:' + id); } function setMode(m) { UI.mode = m; calls.push('mode:' + m); }
    function toast(m) { calls.push('toast:' + m); } function vsBattle(opt) { calls.push('vs'); return Promise.resolve('win'); }
    var RAIN = false; function townRainy() { return RAIN; } var MARINE = 0; function army() { return { marine: MARINE }; }
    var QA = []; var Quest1209 = { active: () => QA };`, ctx);
  vm.runInContext(SRC_DATA, ctx); vm.runInContext(SRC, ctx);
  const H = ctx.HPSIT1210; H._t.install();
  const run = c => vm.runInContext(c, ctx);
  const names = () => events.map(e => e.type);
  const sig = () => H.signals();
  const cands = (place, who) => H._t.cands(place, who).map(x => x.id);
  const age = (f) => { const st = JSON.parse(store.hpsit1210); f(st); store.hpsit1210 = JSON.stringify(st); H.reset(); };
  return { ctx, H, run, events, names, sig, cands, store, age };
}
const eqJ = (a, b, m) => assert.strictEqual(JSON.stringify(a), JSON.stringify(b), m);   // vm 안 배열은 다른 realm
const tickle = () => new Promise(r => setImmediate(r));
let pass = 0, fail = 0;
async function t(name, fn) { try { await fn(); pass++; console.log('ok  ', name); } catch (e) { fail++; console.log('FAIL', name, '\n     ', e.message); } }

(async () => {
  const LINES = (() => { const c = {}; c.window = c; vm.createContext(c); vm.runInContext(SRC_DATA, c); return c.HPSIT1210_LINES; })();

  await t('데이터 18줄, 사람마다 tip·rumor·joke 2줄씩', () => {
    assert.strictEqual(Object.keys(LINES).length, 18);
    for (const w of ['ajeon', 'chaeksa', 'jumo']) for (const k of ['tip', 'rumor', 'joke']) for (const n of ['01', '02']) assert.ok(LINES[`${w}_${k}_${n}`], `${w}_${k}_${n}`);
  });

  // ---- 신호 하나하나 ----
  await t('jx:tavernDone — 주막에서 쉬기', () => { const W = world(); W.run("rest('tavern')"); assert.ok(W.names().includes('jx:tavernDone')); assert.strictEqual(W.sig().tavern, 2); assert.ok(W.run('calls').includes('rest:tavern'), '원래 함수 불림'); });
  await t('jx:tavernDone — 주막 허드렛일', () => { const W = world(); W.run("work('주막 허드렛일')"); assert.ok(W.names().includes('jx:tavernDone')); assert.strictEqual(W.sig().tavern, 2); assert.ok(W.run('calls').includes('work:주막 허드렛일')); });
  await t('주막 아닌 일: tavernDone 없음, 쉰 횟수 0', () => { const W = world(); W.run("rest('inn'); work('나무하기')"); assert.strictEqual(W.names().filter(n => n === 'jx:tavernDone').length, 1); assert.strictEqual(W.sig().rest, 0); assert.notStrictEqual(W.sig().tavern, 2); });
  await t('jx:longRest — 연달아 3번 쉬기', () => { const W = world(); W.run("rest('inn'); rest('inn')"); assert.ok(!W.names().includes('jx:longRest')); W.run("rest('inn')"); assert.ok(W.names().includes('jx:longRest')); assert.strictEqual(W.sig().longRest, 1); });
  await t('jx:huntVisit — 사냥터 들어가기', () => { const W = world(); W.run("openBuilding('market')"); assert.ok(!W.names().includes('jx:huntVisit')); W.run("openBuilding('hunt')"); assert.ok(W.names().includes('jx:huntVisit')); assert.strictEqual(W.sig().hunt, 1); });
  await t('jx:battleEnd — 바닷가 표시는 싸움 동안만', async () => {
    const W = world(); const p = W.run("vsBattle({ bg: 'coast' })"); assert.strictEqual(W.sig().coast, true); assert.strictEqual(await p, 'win'); await tickle();
    assert.ok(W.names().includes('jx:battleEnd')); assert.strictEqual(W.sig().battle, 1); assert.strictEqual(W.sig().coast, false);
  });
  await t('setMode map — 연 시각·횟수, 떠나면 지움', () => { const W = world(); W.run("setMode('map')"); assert.ok(W.sig().mapAt > 0); assert.strictEqual(W.sig().map1, 1); W.run("setMode('town')"); assert.strictEqual(W.sig().mapAt, 0); });
  await t('jx:mapIdle — 지도 2분 넘게, 한 번', () => { const W = world(); W.run("setMode('map')"); W.run('G.hpSig1210.mapAt = Date.now() - 121e3'); W.H._t.tick(); assert.ok(W.names().includes('jx:mapIdle')); assert.strictEqual(W.sig().mapDone, 1); W.H._t.tick(); assert.strictEqual(W.names().filter(n => n === 'jx:mapIdle').length, 1); });
  await t('mapIdle 없음 — 지도 아닌 화면·2분 안', () => { const W = world(); W.run("setMode('map')"); W.H._t.tick(); assert.ok(!W.names().includes('jx:mapIdle')); W.run("UI.mode = 'town'; G.hpSig1210.mapAt = Date.now() - 121e3"); W.H._t.tick(); assert.ok(!W.names().includes('jx:mapIdle')); });
  await t('jx:built — 시장 완공', () => { const W = world(); W.run("toast('관아 수리')"); assert.ok(!W.names().includes('jx:built')); W.run("toast('시장 완공!')"); assert.ok(W.names().includes('jx:built')); assert.strictEqual(W.sig().built.market, 1); assert.strictEqual(W.sig().built.any, 1); });
  await t('jx:built — 시장 아닌 완공은 market 없음', () => { const W = world(); W.run("toast('성벽 완공')"); assert.ok(W.names().includes('jx:built')); assert.ok(!W.sig().built.market); });
  await t('jx:questDone — 끝난(ok) 일감 수가 늘면', () => { const W = world(); W.H._t.tick(); W.run("G.qs1209.done.a = 'fail'"); W.H._t.tick(); assert.ok(!W.names().includes('jx:questDone')); W.run("G.qs1209.done.b = 'ok'"); W.H._t.tick(); assert.ok(W.names().includes('jx:questDone')); assert.strictEqual(W.sig().questNew, 1); });
  await t('jx:policyOn — 정책 수가 늘면(불러온 첫 값은 아님)', () => { const W = world(); W.run("G.policies = ['x']"); W.H._t.tick(); assert.ok(!W.names().includes('jx:policyOn')); W.run("G.policies.push('y')"); W.H._t.tick(); assert.ok(W.names().includes('jx:policyOn')); assert.strictEqual(W.sig().polNew, 1); });
  await t('jx:danger — 새 전쟁(불러온 첫 값은 아님)', () => { const W = world(); W.run('G.wars.japan = true; G.wars.player = true'); W.H._t.tick(); assert.ok(!W.names().includes('jx:danger')); W.run('G.wars.qing = true'); W.H._t.tick(); assert.ok(W.names().includes('jx:danger')); assert.strictEqual(W.sig().danger, 1); });
  await t('jx:danger — 새 반란만, 끝난 반란·전쟁 끝은 아님', () => { const W = world(); W.run('G.wars.a = true'); W.H._t.tick(); W.run('G.wars.a = false; G.revolts.push({ over: true })'); W.H._t.tick(); assert.ok(!W.names().includes('jx:danger')); W.run('G.revolts.push({ over: false })'); W.H._t.tick(); assert.ok(W.names().includes('jx:danger')); });
  await t('jx:danger — 옛 저장(warN 없음)도 첫 값에선 안 나옴', () => { const W = world(); W.run('G.hpSig1210 = { shown: {}, built: {}, day: {}, q: 0, pol: -1 }; G.wars.a = true'); W.H._t.tick(); assert.ok(!W.names().includes('jx:danger')); });
  await t('dangerN — player 빼고 센다', () => { const W = world(); W.run('G.wars = { player: true, a: true, b: false }; G.revolts = [{}, { over: true }]'); assert.strictEqual(W.H._t.dangerN(), 2); });
  await t('hook 은 두 번 감싸지 않음', () => { const W = world(); W.H._t.install(); W.run("rest('tavern')"); assert.strictEqual(W.names().filter(n => n === 'jx:tavernDone').length, 1); });

  // ---- 18줄 모두 나올 길 ----
  await t('ajeon_tip_01 시장 완공 뒤 관아, 한 번', () => { const W = world(); W.run("toast('시장 완공')"); assert.ok(W.cands('gwana', 'ajeon').includes('ajeon_tip_01')); assert.strictEqual(W.H.pick('gwana', 'ajeon')[0].sit, 'ajeon_tip_01'); assert.ok(!W.cands('gwana', 'ajeon').includes('ajeon_tip_01')); });
  await t('ajeon_tip_02 일감 기한 30일 안', () => { const W = world(); W.run('QA = [{ left: 40 }]'); assert.ok(!W.cands('policy', 'ajeon').includes('ajeon_tip_02')); W.run('QA = [{ left: 20 }]'); assert.ok(W.cands('policy', 'ajeon').includes('ajeon_tip_02')); });
  await t('ajeon_rumor_01 첫 일감 끝', () => { const W = world(); assert.ok(!W.cands('gwana', 'ajeon').includes('ajeon_rumor_01')); W.run("G.qs1209.done.a = 'ok'"); assert.ok(W.cands('gwana', 'ajeon').includes('ajeon_rumor_01')); });
  await t('ajeon_rumor_01 사냥터 다녀옴(hunt 신호)', () => { const W = world(); W.run("openBuilding('hunt')"); assert.ok(W.cands('gwana', 'ajeon').includes('ajeon_rumor_01')); });
  await t('ajeon_rumor_02 새 정책', () => { const W = world(); W.H._t.tick(); W.run("G.policies.push('a')"); W.H._t.tick(); assert.ok(W.cands('politics', 'ajeon').includes('ajeon_rumor_02')); });
  await t('ajeon_joke_01 비', () => { const W = world(); W.run('RAIN = true'); assert.ok(W.cands('gwana', 'ajeon').includes('ajeon_joke_01')); });
  await t('ajeon_joke_02 오래 쉼', () => { const W = world(); W.run("rest('inn'); rest('inn'); rest('inn')"); assert.ok(W.cands('gwana', 'ajeon').includes('ajeon_joke_02')); });
  await t('chaeksa_tip_01 바닷가 싸움 준비 + 해병(첫 싸움에도)', () => {
    const W = world(); W.run("MARINE = 2; vsBattle({ bg: 'coast' })");
    assert.ok(W.cands('prep', 'chaeksa').includes('chaeksa_tip_01'));
    assert.ok(!W.cands('map', 'chaeksa').includes('chaeksa_tip_01'), '지도에선 안 나옴');
    assert.strictEqual(W.H.pick('prep', 'chaeksa')[0].sit, 'chaeksa_tip_01');
  });
  await t('chaeksa_tip_01 없음 — 해병 없음·뭍 싸움·싸움 끝', async () => {
    const W = world(); W.run("vsBattle({ bg: 'coast' })"); assert.ok(!W.cands('prep', 'chaeksa').includes('chaeksa_tip_01'));
    const W2 = world(); W2.run("MARINE = 2; vsBattle({ bg: 'field' })"); assert.ok(!W2.cands('prep', 'chaeksa').includes('chaeksa_tip_01'));
    const W3 = world(); await W3.run("MARINE = 2; vsBattle({ bg: 'coast' })"); await tickle(); assert.ok(!W3.cands('prep', 'chaeksa').includes('chaeksa_tip_01'));
  });
  await t('chaeksa_tip_02 새 전쟁·반란 뒤, 한 번', () => {
    const W = world(); W.H._t.tick(); assert.ok(!W.cands('corps', 'chaeksa').includes('chaeksa_tip_02'));
    W.run('G.wars.japan = true'); W.H._t.tick();
    for (const p of ['map', 'corps', 'prep']) assert.ok(W.cands(p, 'chaeksa').includes('chaeksa_tip_02'), p);
    assert.strictEqual(W.H.pick('corps', 'chaeksa')[0].sit, 'chaeksa_tip_02'); assert.ok(!W.sig().danger);
    assert.ok(!W.cands('corps', 'chaeksa').includes('chaeksa_tip_02'));
  });
  await t('chaeksa_rumor_01 지도 + 사냥터(또는 첫 일감)', () => { const W = world(); assert.ok(!W.cands('map', 'chaeksa').includes('chaeksa_rumor_01')); W.run("openBuilding('hunt')"); assert.ok(W.cands('map', 'chaeksa').includes('chaeksa_rumor_01')); assert.ok(!W.cands('corps', 'chaeksa').includes('chaeksa_rumor_01')); });
  await t('chaeksa_rumor_02 싸움 뒤 부대 창 + 첫 일감', async () => { const W = world(); W.run("G.qs1209.done.a = 'ok'"); await W.run('vsBattle({})'); await tickle(); assert.ok(W.cands('corps', 'chaeksa').includes('chaeksa_rumor_02')); });
  await t('chaeksa_joke_01 지도 2분', () => { const W = world(); W.run("setMode('map')"); W.run('G.hpSig1210.mapAt = Date.now() - 121e3'); W.H._t.tick(); assert.ok(W.cands('map', 'chaeksa').includes('chaeksa_joke_01')); });
  await t('chaeksa_joke_02 일감 끝', () => { const W = world(); W.H._t.tick(); W.run("G.qs1209.done.a = 'ok'"); W.H._t.tick(); assert.ok(W.cands('prep', 'chaeksa').includes('chaeksa_joke_02')); });
  await t('jumo_tip_01 주막 첫 방문, 한 번', () => { const W = world(); assert.ok(W.cands('tavern', 'jumo').includes('jumo_tip_01')); W.H.pick('tavern', 'jumo'); assert.ok(!W.cands('tavern', 'jumo').includes('jumo_tip_01')); });
  await t('jumo_tip_02 돈 넉넉', () => { const W = world(); assert.ok(!W.cands('tavern', 'jumo').includes('jumo_tip_02')); W.run('G.p.money = 30000'); assert.ok(W.cands('tavern', 'jumo').includes('jumo_tip_02')); });
  await t('jumo_rumor_01 사냥터 다녀옴, 하루 한 번', () => { const W = world(); assert.ok(!W.cands('tavern', 'jumo').includes('jumo_rumor_01')); W.run("openBuilding('hunt')"); const c = W.H._t.cands('tavern', 'jumo').find(x => x.id === 'jumo_rumor_01'); assert.ok(c); c.once(); assert.ok(!W.cands('tavern', 'jumo').includes('jumo_rumor_01')); W.run('G.d = 2'); assert.ok(W.cands('tavern', 'jumo').includes('jumo_rumor_01')); });
  await t('jumo_rumor_02 주막에서 쉼·일함', () => { const W = world(); W.run("rest('tavern')"); assert.ok(W.cands('tavern', 'jumo').includes('jumo_rumor_02')); });
  await t('jumo_joke_01 비', () => { const W = world(); W.run('RAIN = true'); assert.ok(W.cands('tavern', 'jumo').includes('jumo_joke_01')); });
  await t('jumo_joke_02 오래 쉼', () => { const W = world(); W.run("rest('inn'); rest('inn'); rest('inn')"); assert.ok(W.cands('tavern', 'jumo').includes('jumo_joke_02')); });
  await t('사람은 자기 줄만', () => { const W = world(); W.run('RAIN = true'); eqJ(W.cands('gwana', 'jumo'), []); eqJ(W.cands('tavern', 'ajeon'), []); });

  // ---- 고르기 규칙 ----
  await t('팁이 떡밥·유머보다 먼저, 글은 데이터 그대로', () => { const W = world(); W.run('RAIN = true'); const v = W.H.pick('tavern', 'jumo'); assert.strictEqual(v[0].sit, 'jumo_tip_01'); assert.strictEqual(v[0].text, LINES.jumo_tip_01); });
  await t('유료면 떡밥·유머 없음, 팁은 나옴', () => { const W = world(); W.run('BANGJA1210 = { paid: () => true }; RAIN = true'); eqJ(W.H.pick('gwana', 'ajeon'), []); W.run('QA = [{ left: 5 }]'); W.H.reset(); assert.strictEqual(W.H.pick('gwana', 'ajeon')[0].sit, 'ajeon_tip_02'); });
  await t('떡밥·유머는 무작위 0.6 넘으면 안 나옴', () => { const W = world({ rnd: 0.9 }); W.run('RAIN = true'); eqJ(W.H.pick('gwana', 'ajeon'), []); });
  await t('떡밥이 유머보다 먼저', () => { const W = world(); W.run("RAIN = true; openBuilding('hunt')"); assert.strictEqual(W.H.pick('gwana', 'ajeon')[0].sit, 'ajeon_rumor_01'); });
  await t('떡밥·유머 2시간 간격·하루 2번', () => {
    const W = world(); W.run('RAIN = true'); assert.strictEqual(W.H.pick('gwana', 'ajeon')[0].sit, 'ajeon_joke_01');
    W.H.reset(); eqJ(W.H.pick('tavern', 'jumo').map(x => x.sit), ['jumo_tip_01'], '팁은 간격 무시');
    W.H.reset(); eqJ(W.H.pick('tavern', 'jumo'), [], '2시간 안');
    W.age(st => { st.lastAt -= 3 * 3600e3; }); assert.strictEqual(W.H.pick('tavern', 'jumo')[0].sit, 'jumo_joke_01');
    W.age(st => { st.lastAt -= 3 * 3600e3; }); W.run("rest('inn'); rest('inn'); rest('inn')"); eqJ(W.H.pick('gwana', 'ajeon'), [], '하루 2번 넘음');
  });
  await t('같은 줄 다시: 팁 6시간 뒤', () => {
    const W = world(); W.run('QA = [{ left: 5 }]'); assert.strictEqual(W.H.pick('gwana', 'ajeon')[0].sit, 'ajeon_tip_02'); W.H.reset(); eqJ(W.H.pick('gwana', 'ajeon'), []);
    W.age(st => { st.line.ajeon_tip_02 -= 7 * 3600e3; }); assert.strictEqual(W.H.pick('gwana', 'ajeon')[0].sit, 'ajeon_tip_02');
  });
  await t('같은 줄 다시: 떡밥·유머 7일 뒤', () => {
    const W = world(); W.run('RAIN = true'); assert.strictEqual(W.H.pick('gwana', 'ajeon')[0].sit, 'ajeon_joke_01');
    W.age(st => { st.lastAt = 0; st.day = {}; st.line.ajeon_joke_01 -= 6 * 86400e3; }); eqJ(W.H.pick('gwana', 'ajeon'), []);
    W.age(st => { st.line.ajeon_joke_01 -= 2 * 86400e3; }); assert.strictEqual(W.H.pick('gwana', 'ajeon')[0].sit, 'ajeon_joke_01');
  });
  await t('5초 안 같은 자리 다시 부르면 같은 결과', () => { const W = world(); const a = W.H.pick('tavern', 'jumo'), b = W.H.pick('tavern', 'jumo'); assert.strictEqual(a, b); });
  await t('G 없으면 빈 결과', () => { const W = world(); W.run('G.p = null'); eqJ(W.H.pick('tavern', 'jumo'), []); });

  console.log(`\n${pass} 통과, ${fail} 실패`); process.exit(fail ? 1 : 0);
})();
