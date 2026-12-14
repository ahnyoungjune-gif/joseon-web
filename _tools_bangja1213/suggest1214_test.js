// 흥미 유발(bangja_suggest1214.js) 시험 — 창 없이(headless)·소리 끔.
// 실행: node _tools_bangja1213/suggest1214_test.js [화면 찍어 둘 폴더]
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), SHOT = process.argv[2];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
let fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };

(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const port = srv.address().port;
  const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-gl=angle', '--use-angle=d3d11'] });
  const errs = [];
  const open = async (q, vp) => {
    const pg = await b.newPage({ viewport: vp || { width: 1100, height: 760 } });
    pg.on('pageerror', e => errs.push('page: ' + e.message));
    pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push('console: ' + m.text()); });   // 404 는 저장소에 없는 그림·소리
    await pg.addInitScript(() => { window.__skip = 0; const n = Date.now.bind(Date); Date.now = () => n() + window.__skip; window.__said = []; setInterval(() => { const h = document.getElementById('hp1209'); if (h && !window.__keepHp) h.hidden = true; }, 100); window.addEventListener('bangja:say', e => __said.push(e.detail.text)); });   // __skip: 시계를 앞으로
    await pg.goto(`http://127.0.0.1:${port}/index.html${q}`, { waitUntil: 'domcontentloaded', timeout: 90000 });
    await pg.waitForFunction(() => window.BangjaAgent && window.BangjaSuggest && typeof startGame === 'function', null, { timeout: 60000 });
    await pg.evaluate(() => { localStorage.clear(); initCC(); CC.prof = 'lender'; rollStats(); startGame(); });
    await settle(pg); return pg;
  };
  // 떠 있는 대화를 넘겨 한가한 상태로
  const settle = async pg => { let calm = 0; for (let t = 0; t < 200 && calm < 5; t++) { await pg.waitForTimeout(250); const s = await pg.evaluate(() => { document.querySelectorAll('.bangja-modal').forEach(x => x.remove()); const m = document.getElementById('msg'); if (m && !m.hidden) { const c = document.querySelector('#msgchoices .choice'); if (c) c.click(); else msgClick(); return 1; } return UI.busy ? 1 : 0; }); calm = s ? 0 : calm + 1; } await pg.evaluate(() => { try { closeWin(); } catch (e) { } }); };

  const KEY = 'bangjaLastSuggest1214';
  const sug = pg => pg.evaluate(() => __said.filter(t => ['sg_rest', 'sg_idle'].some(k => t.startsWith(BangjaAgent.label(k)))));
  const rest = async (pg, n) => { const out = await pg.evaluate(async n => { const r = []; for (let i = 0; i < n; i++) { let done = false, v; BangjaAgent.run('next_day').then(x => { v = x; done = true; }); while (!done) { const m = document.getElementById('msg'); if (m && !m.hidden) { const c = document.querySelector('#msgchoices .choice'); if (c) c.click(); else msgClick(); } await new Promise(z => setTimeout(z, 100)); } r.push(v.ok || v.why); await new Promise(z => setTimeout(z, 600)); } return r; }, n); return out; };
  const reset = (pg, f) => pg.evaluate(f => { try { closeWin(); } catch (e) { } BangjaAgent.run({ cmd: 'autoplay', args: { on: false }, _auto: true }); if (UI.mode !== 'town') setMode('town'); BangjaChat.toggle(false); document.querySelector('#bjchat input').value = ''; localStorage.removeItem('bangjaLastSuggest1214'); __said.length = 0; Math.random = window.__rnd || Math.random; if (f) (0, eval)(f); }, f || '');
  const wait = (pg, ms) => pg.waitForTimeout(ms);
  const st = pg => pg.evaluate(() => { const s = BangjaAgent.state(); return { win: s.win, auto: s.autoplay, goal: s.goal, mode: s.mode, chat: !document.querySelector('#bjchat form').hidden, text: document.querySelector('#bjchat input').value, k: BangjaSuggest.debug().lastKind }; });
  const quiet = async pg => { await pg.evaluate(() => { window.__q = 0; }); await pg.waitForFunction(() => { const t = document.getElementById('toast'); window.__q = t.hidden ? __q + 1 : 0; return __q > 12; }, null, { polling: 200, timeout: 60000 }); };   // 알림 줄이 빔
  const idle = pg => pg.evaluate(() => { __skip += 301e3; });

  const pg = await open('?test=bangja2'); let r;
  ok(await pg.evaluate(() => BangjaSuggest.version) === 'sg1214a', 'version sg1214a');
  const bad = await pg.evaluate(() => { const T = BangjaAgent._txt, K = Object.keys(T).filter(k => k.startsWith('sg_')), out = []; for (const k of K) if (T[k].length !== 26 || T[k].some(x => !x)) out.push(k); for (const a of ['sg_rest', 'sg_idle']) for (const k of K) if (!/rest|idle/.test(k)) T[k].forEach((x, i) => { const n = (T[a][i] + ' ' + x).length; if (n > 120) out.push(a + k + i + ':' + n); }); return out; });
  ok(!bad.length, '26 languages, every line within 120 characters ' + bad);
  await pg.evaluate(() => { lifeEvent = () => { }; G.p.money = 100; window.__rnd = Math.random; });

  // ---- ① 하루 쉬기 10번 ----
  r = await rest(pg, 9); await quiet(pg); ok(r.every(x => x === true) && !(await sug(pg)).length, '9 rests: no suggestion yet');
  await rest(pg, 1); await pg.waitForFunction(() => __said.some(t => t.startsWith('계속')), null, { timeout: 60000 }); await wait(pg, 600); let s = await sug(pg); ok(s.length === 1 && s[0].startsWith('계속 쉬기만 하십니까?'), '10 rests → ' + s);
  ok(await pg.evaluate(() => { const t = document.getElementById('toast'); return !t.hidden && t.textContent.includes('계속 쉬기만'); }), 'bubble is on screen before the action');
  if (SHOT) await pg.screenshot({ path: path.join(SHOT, 'suggest_say.png') });
  await wait(pg, 3000); r = await st(pg); ok(r.win != null || r.chat || r.mode === 'map', 'recommended action ran by itself 2 s later ' + JSON.stringify(r));
  if (SHOT) await pg.screenshot({ path: path.join(SHOT, 'suggest_act.png') });
  // ---- 쿨타임 ----
  const t0 = await pg.evaluate(k => +localStorage.getItem(k), KEY); await reset(pg); await settle(pg); await pg.evaluate(([k, t]) => localStorage.setItem(k, t), [KEY, String(t0)]);
  await rest(pg, 10); await quiet(pg); ok(!(await sug(pg)).length, 'cooldown: 10 more rests within 10 min → silent');
  await pg.evaluate(k => localStorage.setItem(k, String(Date.now() - 601e3)), KEY); await wait(pg, 1500); ok((await sug(pg)).length === 1, 'last suggestion moved 10 min back → speaks again'); await wait(pg, 2500);
  // ---- ② 5분 손 놓음 ----
  await reset(pg); await settle(pg); await pg.mouse.move(5, 5); await pg.keyboard.press('Shift'); await wait(pg, 1500); ok(!(await sug(pg)).length, 'just touched: no idle suggestion');
  await quiet(pg); await idle(pg); await wait(pg, 1600); s = await sug(pg); ok(s.length === 1 && s[0].startsWith('심심하신 것이오?'), '5 min idle → ' + s); await wait(pg, 2500);
  await reset(pg); await settle(pg); await pg.evaluate(() => { __skip += 700e3; }); await quiet(pg); ok(!(await sug(pg)).length, 'still away: does not repeat until the player moves');
  // ---- 2초 안에 주인이 움직이면 그만둠 ----
  await pg.keyboard.press('Shift'); await reset(pg); await idle(pg); await pg.waitForFunction(() => __said.length > 0, null, { timeout: 20000 }); await pg.keyboard.press('Shift'); await wait(pg, 3000); r = await st(pg); ok(r.win == null && !r.chat && !r.auto && r.mode === 'town', 'player acts within 2 s → nothing is run');
  // ---- 권하는 일 여섯 가지 ----
  const each = async (kind, setup, test) => {
    await reset(pg); await settle(pg); await pg.evaluate(setup); await wait(pg, 800); await pg.keyboard.press('Shift');   // 돈이 바뀐 것도 행동으로 세므로 먼저 지나가게 함
    const i = await pg.evaluate(k => { const L = BangjaSuggest.options(); const last = BangjaSuggest.debug().lastKind; if (last === k) return -2; const M = L.filter(x => x !== last), i = M.indexOf(k); if (i >= 0) Math.random = () => (i + 0.5) / M.length; __skip += 301e3; return i; }, kind);
    if (i === -2) { await idle(pg); await quiet(pg); await wait(pg, 1500); return each(kind, setup, test); }   // 같은 권유는 잇달아 안 나오므로 다른 것을 한 번 먼저
    if (i >= 0) await pg.waitForFunction(() => __said.length > 0, null, { timeout: 20000 }); await pg.evaluate(() => { Math.random = window.__rnd; });
    await wait(pg, 3200); const v = await st(pg); ok(i >= 0 && v.k === kind && test(v), kind + ' → ' + (await sug(pg)) + ' ' + JSON.stringify(v)); if (SHOT) await pg.screenshot({ path: path.join(SHOT, 'suggest_' + kind + '.png') });
  };
  await each('goal', () => { G.p.money = 100; }, v => v.chat && !v.text);
  await each('town', () => { }, v => v.chat && /로 가줘$/.test(v.text) || v.mode === 'map');
  await each('ret0', () => { G.ret = []; }, v => v.win != null);
  await each('tech', () => { }, v => /연구/.test(v.win || ''));
  await each('trade', () => { G.p.money = 900; }, v => v.win != null);
  await each('army', () => { G.ret = [1, 2, 3].map(i => ({ id: 'zz' + i, n: '가신' + i, job: '무사', loy: 80, st: { str: 50, int: 50, cha: 50, spe: 50, tac: 50 }, pay: 1 })); }, v => v.auto && v.goal === '군사 강화');
  await reset(pg); await settle(pg);
  // ---- 조용히 있어야 할 때 ----
  await reset(pg); await pg.evaluate(() => { G.ret = []; localStorage.setItem('bangjaStop1210', JSON.stringify({ muteUntil: Date.now() + 9e6 })); }); await pg.keyboard.press('Shift'); await quiet(pg); await idle(pg); await wait(pg, 1600); ok(!(await sug(pg)).length, 'after 「그만」: silent');
  await pg.evaluate(() => { localStorage.removeItem('bangjaStop1210'); G.nd1210 = {}; window.__keepHp = 1; const h = document.getElementById('hp1209'); h.hidden = false; }); r = await pg.evaluate(() => document.getElementById('hp1209').offsetParent !== null); await wait(pg, 1500); ok(!r || !(await sug(pg)).length, 'helper board open (' + r + '): silent');
  await pg.close();

  // ---- 1단계 ----
  const p1 = await open('?test=bangja1'); await wait(p1, 500);
  ok(await p1.evaluate(() => BangjaAgent.tier()) === 1, 'tier 1 page');
  await p1.evaluate(async () => { lifeEvent = () => { }; for (let i = 0; i < 10; i++) { let done = false; passDays(1).then(() => { done = true; }); while (!done) { const m = document.getElementById('msg'); if (m && !m.hidden) { const c = document.querySelector('#msgchoices .choice'); if (c) c.click(); else msgClick(); } await new Promise(z => setTimeout(z, 100)); } await new Promise(z => setTimeout(z, 600)); } });
  const d = await p1.evaluate(() => { __skip += 301e3; return BangjaSuggest.debug(); }); await quiet(p1); await wait(p1, 1500);
  ok(d.why === 'rest' && !(await sug(p1)).length && !(await p1.evaluate(k => localStorage.getItem(k), KEY)), 'tier 1: condition met (' + d.log.length + ' rests) but silent'); await p1.close();

  ok(!errs.length, 'no console errors ' + [...new Set(errs)].slice(0, 5).join(' | '));
  await b.close(); srv.close();
  console.log(fail ? `\n${fail} FAIL` : '\nall ok'); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
