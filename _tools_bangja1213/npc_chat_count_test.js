// npc_chat_count.js 시험. 실행: node _tools_bangja1213/npc_chat_count_test.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const root = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(root, f), 'utf8');
const T0 = Date.parse('2026-12-14T12:00:00+09:00');
function boot(cfg, o) {
  o = o || {}; const st = o.st || {}, c = { now: o.now || T0 };
  const D = class extends Date { constructor(...a) { super(...(a.length ? a : [c.now])); } static now() { return c.now; } };
  const w = { NPC_CHAT_LIMIT: cfg, LANG: o.lang, location: { search: '' }, Date: D, localStorage: o.blocked ? { getItem() { throw 1; }, setItem() { throw 1; } } : { getItem: k => k in st ? st[k] : null, setItem: (k, v) => { st[k] = String(v); } } };
  w.window = w; vm.runInNewContext(rd('npc_chat_count.js'), w); return { N: w.NpcChatCount, st, c, w };
}
const tests = {
  '횟수: 기본 5마디, 6번째 막힘, 막힌 것은 세지 않음'() { const { N } = boot(); for (let i = 0; i < 5; i++) assert(N.tryAI().ok); const r = N.tryAI(); assert(!r.ok); assert.equal(r.message, '오늘 대화 5/5 · 다시 채움 00:00'); assert.equal(N.used().count, 5); assert.equal(N.remaining(), 0); },
  '한국 시간 0시에 초기화'() { const { N, c } = boot({ count: 1 }, { now: Date.parse('2026-12-14T23:59:59+09:00') }); N.tryAI(); assert(!N.tryAI().ok); c.now += 1000; assert.equal(N.remaining(), 1); assert(N.tryAI().ok); },
  '새로 고침해도 남음'() { const a = boot({ count: 1 }); a.N.tryAI(); assert(!boot({ count: 1 }, { st: a.st }).N.tryAI().ok); },
  '시간: 값만 바꿔 전환, N분 뒤 막힘'() { const { N, c } = boot({ mode: 'time', minutes: 2 }); for (let i = 0; i < 4; i++) { assert(N.tryAI().ok, i); c.now += 30e3; } const r = N.tryAI(); assert(!r.ok); assert.equal(r.message, '오늘 대화 시간 2/2 분 · 다시 채움 00:00'); assert.equal(N.used().minutes, 2); },
  '시간: 자리 비움은 60초까지, 대화가 끝난 뒤는 세지 않음'() { const { N, c } = boot({ mode: 'time' }); N.tryAI(); c.now += 3600e3; N.end(); assert.equal(N.used().minutes, 1); c.now += 3600e3; N.tryAI(); N.end(); assert.equal(N.used().minutes, 1); },
  '실행 중 전환해도 오늘 쓴 양이 남음'() { const { N, c } = boot({ count: 1, minutes: 1 }); N.tryAI(); c.now += 60e3; N.end(); N.config.mode = 'time'; assert(!N.tryAI().ok); N.config.mode = 'count'; assert(!N.tryAI().ok); },
  '이용권: 막지 않지만 셈. 만료·시험 결제·paidUnlimited:false 는 한도'() {
    const run = (ent, cfg) => { const { N } = boot(Object.assign({ count: 1 }, cfg), { st: { bangjaEnt1210: JSON.stringify(ent) } }); N.tryAI(); return [N.tryAI().ok, N.used().count]; };
    assert.deepEqual(run({ ent: 1, exp: T0 + 1e6 }), [true, 2]); assert.deepEqual(run({ ent: 1, exp: T0 - 1 }), [false, 1]); assert.deepEqual(run({ test: true }), [false, 1]); assert.deepEqual(run({ ent: 1 }, { paidUnlimited: false }), [false, 1]);
  },
  '저장이 막혀도 셈'() { const { N } = boot({ count: 1 }, { blocked: true }); assert(N.tryAI().ok); assert(!N.tryAI().ok); },
  '26개 언어'() { const { N } = boot(); const L = 'ko en ja zh-CN zh-TW es pt de fr ru vi id tr pl it uk th ar hi ms nl sv cs hu fil ro'.split(' '); assert.deepEqual(Object.keys(N._txt).sort(), L.sort()); for (const l of L) assert(N._txt[l].length === 4 && N._txt[l].every(Boolean), l); assert(/\(KST\)$/.test(boot({}, { lang: 'en' }).N.message())); },
  // bangja1210.js 의 실제 reply/talkAI 를 떼어 돌림: FAQ 는 안 세고, AI 만 세고, 넘으면 AI 를 부르지 않음
  async '붙인 자리: bangja1210 reply()'() {
    const { N, w } = boot({ count: 2 }), src = rd('bangja1210.js'), a = src.indexOf('  async function reply('), b = src.indexOf('  async function offerFlow('); assert(a > 0 && b > a);
    const said = [], asks = ['faq', 'q1', 'faq', 'q2', 'q3', 'faq', null]; let ai = 0;
    Object.assign(w, { B: { name: { bangja: '방자' }, ask: async () => asks.shift() }, handleStop: async () => false, loadFaq: async () => { }, platform: () => 'android', voice() { }, say: async t => { said.push(t); }, speak: async () => { }, console,
      FaqMatch: { match: t => t === 'faq' ? { decision: 'faq', answer: 'F' } : null }, BANGJA_AI: async () => { ai++; return 'A'; } });
    vm.runInNewContext(src.slice(a, b) + ';window._t=talkAI;', w); await w._t({ companion: 'bangja' });
    assert.equal(ai, 2); assert.equal(N.used().count, 2); assert.deepEqual(said, ['방자: F', '방자: A', '방자: F', '방자: A', '오늘 대화 2/2 · 다시 채움 00:00', '방자: F']); assert.equal(w.localStorage.getItem('npc_chat_last'), '0');
  },
  '백성 대화(game.js talk)는 세지 않음'() { assert(!/NpcChatCount/.test(rd('game.js'))); }
};
(async () => { let bad = 0; for (const k in tests) { try { await tests[k](); console.log('ok  ', k); } catch (e) { bad++; console.log('FAIL', k, e); } } console.log(bad ? bad + ' 실패' : '모두 통과'); process.exit(bad ? 1 : 0); })();
