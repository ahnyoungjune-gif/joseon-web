// 방자·방년이 AI 하루 한도(npc_chat_count.js ncc1214b) 시험.
// 실행: node _tools_bangja1213/npc_chat_count1214_test.js        (브라우저 없이)
//       node _tools_bangja1213/npc_chat_count1214_test.js page [화면 찍어 둘 폴더]   (실제 게임 화면까지)
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..'), src = fs.readFileSync(path.join(ROOT, 'npc_chat_count.js'), 'utf8');
let fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };

// 시계와 저장소를 손에 쥔 가짜 환경
function env(cfg, mem, start) {
  const e = { mem: mem || {}, now: start || new Date(2026, 11, 14, 12, 0, 0).getTime() };
  const D = class extends Date { constructor(...a) { if (a.length) super(...a); else super(e.now); } static now() { return e.now; } };
  const ls = { getItem: k => k in e.mem ? e.mem[k] : null, setItem: (k, v) => { e.mem[k] = String(v); }, removeItem: k => { delete e.mem[k]; } };
  e.win = { NPC_CHAT_LIMIT: cfg };
  new Function('window', 'localStorage', 'location', 'Date', src)(e.win, ls, { search: '' }, D); e.N = e.win.NpcChatCount; return e;
}
const ent = ms => JSON.stringify({ ent: 'E', exp: new Date(ms).toISOString() });

{ // count
  const e = env(), N = e.N;
  ok(N.mode() === 'count' && N.remaining() === 5, 'default: count, 5 left');
  for (let i = 0; i < 5; i++) N.begin().mark();
  ok(N.remaining() === 0 && N.begin() === null && e.mem.npc_chat_count === '5', '6th call refused, stored count stays 5');
  e.mem.bangjaEnt1210 = ent(e.now + 1000); ok(N.remaining() === 15, 'paid: 20 a day, 5 already used');
  e.now += 2000; ok(N.remaining() === 0, 'expired pass: back to the free limit');
  ok(env(undefined, e.mem, e.now).N.remaining() === 0, 'survives reload');
  e.now = new Date(2026, 11, 14, 23, 59, 59).getTime(); ok(N.remaining() === 0, '23:59:59 still today');
  e.now += 1000; ok(N.remaining() === 5 && e.mem.npc_chat_reset_date === '2026-12-15', 'local midnight resets');
}
{ // 실패한 호출
  const e = env(), t = e.N.begin(); e.now += 3000; t.mark(); t.cancel(); t.cancel(); t.mark();
  ok(e.N.remaining() === 5 && e.mem.npc_chat_ms === '0', 'failed call is given back once');
  const u = e.N.begin(); e.now += 864e5; e.N.begin(); u.cancel(); u.mark(); ok(e.N.used() === 1, 'yesterday\'s call does not touch today');
}
{ // time
  const e = env({ mode: 'time' }), N = e.N; ok(N.mode() === 'time' && N.remaining() === 5, 'time: 5 minutes left');
  let t = N.begin(); e.now += 20e3; t.mark(); e.now += 10e3; t.mark(); ok(N.used() === 0.5, 'two marks = 30s, not 50s');
  t = N.begin(); e.now += 3600e3; t.mark(); ok(N.used() === 1.5, 'idle answer capped at 60s');
  for (let i = 0; i < 10; i++) { t = N.begin(); if (t) { e.now += 21e3; t.mark(); } } ok(N.begin() === null && N.remaining() === 0, 'refused after 5 minutes; calls over 5 allowed');
  ok(env({ mode: 'count' }, e.mem, e.now).N.remaining() === 0 && env({ mode: 'time' }, { npc_chat_reset_date: '2026-12-14', npc_chat_count: '5' }).N.remaining() === 5, 'one mode switch changes the rule on the same record');
  ok(N.texts().body === '5분 · ↻ 00:00' && env().N.texts().body === '5마디 · ↻ 00:00', 'notice text follows mode');
}
{ const e = env(); e.win.BANGJA_PAID = true; ok(e.N.limit() === 5, 'free weekly trial keeps the free limit'); }
ok(env({ mode: 'zzz' }).N.mode() === 'count', 'unknown mode = count');
{ const N = env().N; ok(N._langs.length === 26 && Object.values(N._txt).every(a => a.length === 26 && a.every(Boolean)), '26 languages filled');
  ok(['npc_chat_limit_count', 'npc_chat_limit_time'].every(k => N._txt[k].every(s => s.includes('{n}'))), '{n} in every language'); }
ok(!/NpcChatCount/.test(fs.readFileSync(path.join(ROOT, 'game.js'), 'utf8')), 'ordinary NPC talk is not limited (game.js)');

async function page(shot) {
  const { chromium } = require('playwright');
  const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (er, b) => { r.writeHead(er ? 404 : 200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(er ? '' : b); }); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-gl=angle', '--use-angle=d3d11'] }), errs = [];
  try {
    const pg = await b.newPage({ viewport: { width: 900, height: 640 } }); pg.on('pageerror', e => errs.push(e.message));
    await pg.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { waitUntil: 'domcontentloaded', timeout: 90000 });
    await pg.waitForFunction(() => window.NpcChatCount && window.BANGJA1210 && typeof startGame === 'function', null, { timeout: 60000 });
    // 말풍선은 바로 넘기고 글만 모음. AI 는 가짜
    await pg.evaluate(() => { localStorage.clear(); window.__said = []; window.__ai = 0; say = async t => { __said.push(String(t)); }; window.BANGJA_AI = async () => { __ai++; if (window.__boom) throw new Error('boom'); return 'AI답'; }; window.__s = { companion: 'bangja' }; });
    const send = t => pg.evaluate(async t => { __said.length = 0; let err = ''; try { await BANGJA1210._reply(__s, t); } catch (e) { err = e.message; } return { said: __said.slice(), ai: __ai, left: NpcChatCount.remaining(), err }; }, t);
    let r = await send('다른 사람으로 바꿔줘'); ok(r.ai === 0 && r.left === 5, 'page: canned answer not counted');
    const q = '쿵덕쿵 별빛 노래 지어 볼래'; r = await send('저장은 어떻게 해?'); const m = await pg.evaluate(() => BANGJA1210.lastMatch && BANGJA1210.lastMatch.decision); ok(m === 'faq' && r.ai === 0 && r.left === 5, 'page: FAQ answer not counted (' + m + ')');
    r = await send(q); ok(r.ai === 1 && r.left === 4 && r.said[0] === '방자: AI답', 'page: AI call counted: ' + r.said[0]);
    await pg.evaluate(() => { window.__boom = 1; }); r = await send(q); ok(r.ai === 2 && r.left === 4 && /끈이 끊긴/.test(r.said[0]), 'page: failed call not counted, says: ' + r.said[0]);
    await pg.evaluate(() => { window.__boom = 0; }); for (let i = 0; i < 4; i++) r = await send(q); ok(r.left === 0 && r.ai === 6, 'page: 5 used');
    const p = send(q); await pg.waitForSelector('.bangja-modal'); const t = await pg.evaluate(() => { const o = document.querySelector('.bangja-modal'); return [o.innerText.replace(/\s+/g, ' '), [...o.querySelectorAll('button')].map(x => x.dataset.k).join()]; });
    ok(/오늘 AI 대화 5마디 · ↻ 00:00/.test(t[0]) && t[1] === 'close,more', 'page: notice "' + t[0] + '", close on the left'); if (shot) await pg.screenshot({ path: path.join(shot, 'ncc_limit.png') });
    await pg.click('.bangja-modal [data-k="close"]'); r = await p; ok(r.ai === 6 && /오늘 수다는 여기까지/.test(r.said[0]), 'page: no AI call past the limit, says: ' + r.said[0]);
    const p2 = send(q); await pg.waitForSelector('.bangja-modal [data-k="more"]'); await pg.click('.bangja-modal [data-k="more"]'); await pg.waitForSelector('.bangja-modal [data-k="buy"]'); ok(true, 'page: 더 말하기 → pay window'); await pg.click('.bangja-modal [data-k="cancel"]'); await p2;
    ok(!errs.length, 'page: no page errors ' + errs.slice(0, 3).join(' / '));
  } finally { await b.close(); srv.close(); }
}
(async () => { if (process.argv[2] === 'page') await page(process.argv[3]); console.log(fail ? '\nFAILED ' + fail : '\nALL OK'); process.exit(fail ? 1 : 0); })().catch(e => { console.error(e); process.exit(1); });
