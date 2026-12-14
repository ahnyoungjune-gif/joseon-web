// chat 명령(bangja_agent1213.js 1213c)·입력창(bangja_chat1214.js) 시험 — 창 없이(headless)·소리 끔.
// 실행: node _tools_bangja1213/chat1214_test.js [화면 찍어 둘 폴더]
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
    await pg.goto(`http://127.0.0.1:${port}/index.html${q}`, { waitUntil: 'domcontentloaded', timeout: 90000 });
    await pg.waitForFunction(() => window.BangjaAgent && window.BangjaChat && typeof startGame === 'function', null, { timeout: 60000 });
    await pg.evaluate(() => { localStorage.clear(); initCC(); CC.prof = 'lender'; rollStats(); startGame(); });
    await settle(pg); return pg;
  };
  // 떠 있는 대화를 넘겨 한가한 상태로
  const settle = async pg => { let calm = 0; for (let t = 0; t < 200 && calm < 5; t++) { await pg.waitForTimeout(250); const s = await pg.evaluate(() => { document.querySelectorAll('.bangja-modal').forEach(x => x.remove()); const m = document.getElementById('msg'); if (m && !m.hidden) { const c = document.querySelector('#msgchoices .choice'); if (c) c.click(); else msgClick(); return 1; } return UI.busy ? 1 : 0; }); calm = s ? 0 : calm + 1; } await pg.evaluate(() => { try { closeWin(); } catch (e) { } }); };
  const chat = (pg, text) => pg.evaluate(async t => { await new Promise(z => setTimeout(z, 350)); const r = await BangjaAgent.run({ cmd: 'chat', args: { text: t } }); return { ok: r.ok, did: r.did, why: r.why, say: r.say, stopped: r.stopped, advice: r.advice, win: r.state && r.state.win, mode: r.state && r.state.mode }; }, text);
  // 길 떠나기·쉬기처럼 도중에 대화가 뜨는 것: 대화를 넘기면서 기다림
  const chatLong = async (pg, text) => { const p = chat(pg, text); let done = false; p.then(() => { done = true; }, () => { done = true; }); while (!done) { await pg.evaluate(() => { const m = document.getElementById('msg'); if (m && !m.hidden) { const c = document.querySelector('#msgchoices .choice'); if (c) c.click(); else msgClick(); } }); await pg.waitForTimeout(150); } return p; };

  const pg = await open('?test=bangja2'); let r;
  ok(await pg.evaluate(() => BangjaAgent.version) === '1213c', 'version 1213c');
  // ---- 입력창 ----
  await pg.waitForTimeout(500);
  ok(await pg.isVisible('#bjchat-open') && (await pg.textContent('#bjchat-open')) === '말 걸기', 'tier 2: chat button shown');
  if (SHOT) await pg.screenshot({ path: path.join(SHOT, 'chat_closed.png') });
  await pg.click('#bjchat-open'); ok(await pg.isVisible('#bjchat input'), 'button opens input');
  await pg.fill('#bjchat input', '현재 상황');
  await pg.evaluate(() => document.querySelector('#bjchat input').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true })));
  ok(await pg.inputValue('#bjchat input') === '현재 상황', 'Enter while composing Hangul does not send');
  await pg.press('#bjchat input', 'Enter'); await pg.waitForTimeout(600);
  const line = await pg.textContent('#bjchat-say'), toastT = await pg.evaluate(() => { const t = document.getElementById('toast'); return t.hidden ? '' : t.textContent; });
  ok(/^방자: .+ · 현재 돈 [\d,]+냥 · \d+일차$/.test(line), '"현재 상황" → ' + line); ok(toastT === line, 'same words in the speakT bubble');
  if (SHOT) await pg.screenshot({ path: path.join(SHOT, 'chat_open.png') });
  await pg.press('#bjchat input', 'Escape'); ok(!(await pg.isVisible('#bjchat input')) && await pg.isVisible('#bjchat-open'), 'Esc closes input');

  // ---- 명령 ----
  // 길에서 싸움이 나면 끝까지 손으로 싸워야 하므로, 시험에서는 길목의 위협과 산적·길 만남 확률을 없앤다
  await pg.evaluate(() => { threats = () => []; window.__rnd = Math.random; Math.random = () => 0.99; });
  r = await chatLong(pg, '개성으로 가줘'); ok(r.ok && r.did === 'travel' && r.say === '개성으로 가겠소.' && await pg.evaluate(() => G.p.city) === 'gaeseong', '"개성으로 가줘" → at ' + await pg.evaluate(() => G.p.city) + ' / ' + r.say); await settle(pg);
  r = await chatLong(pg, '한양으로 가줘'); ok(r.ok && r.did === 'travel' && await pg.evaluate(() => G.p.city) === 'hanyang', '"한양으로 가줘" → at ' + await pg.evaluate(() => G.p.city) + ' / ' + r.say); await settle(pg);
  await pg.evaluate(() => { Math.random = window.__rnd; });
  r = await chat(pg, '한양 가자'); ok(r.ok && r.say === '이미 한양에 있소.', 'already there: ' + r.say);
  r = await chat(pg, '아무데나 가자'); ok(r.why === 'no_city' && r.say === '어느 고을이오?', 'no town named: ' + r.say);
  r = await chat(pg, '연구하기'); ok(r.ok && r.did === 'research' && r.win, '"연구하기" opens research, not 하기(萩) travel'); await pg.evaluate(() => closeWin());
  r = await chat(pg, '지도 보여줘'); ok(r.ok && r.did === 'map' && r.mode === 'map', '"지도" → map'); if (SHOT) { await pg.waitForTimeout(6000); await pg.screenshot({ path: path.join(SHOT, 'chat_map.png') }); } await pg.evaluate(() => setMode('town'));
  r = await chat(pg, '부하들 보자'); ok(r.ok && r.did === 'retainers' && r.win, '"부하" → retainers window'); await pg.evaluate(() => closeWin());
  const day = () => pg.evaluate(() => G.p.days);
  let d0 = await day(); r = await chatLong(pg, '다음'); ok(r.ok && r.did === 'next_day' && await day() > d0, '"다음" → next_day, days ' + d0 + '→' + await day()); await settle(pg);
  d0 = await day();
  await pg.evaluate(() => { G.p.money = 50; }); r = await chat(pg, '다음에 뭐 해?'); ok(r.ok && r.advice === 'poor' && r.did === 'research' && r.win && await day() === d0, '"다음에 뭐 해?" (poor) → ' + r.say + ' + research, no day spent'); await pg.evaluate(() => closeWin());
  await pg.evaluate(() => { G.p.money = 5000; G.p.sta = 1; }); r = await chat(pg, '이제 뭐 할까'); ok(r.advice === 'tired', 'tired advice: ' + r.say);
  // ---- 저장: 빈 칸은 바로, 주인이 쓰던 칸은 되물음 ----
  r = await chat(pg, '저장해줘'); ok(r.ok && await pg.evaluate(() => !!localStorage.getItem(SKEY + 1)), 'save to empty slot: ' + r.say);
  await pg.evaluate(() => localStorage.setItem(SKEY + 5, 'old')); r = await chat(pg, '5번에 저장'); ok(r.why === 'confirm' && await pg.evaluate(() => localStorage.getItem(SKEY + 5)) === 'old', 'used slot asks first: ' + r.say);
  r = await chat(pg, '아니'); ok(await pg.evaluate(() => localStorage.getItem(SKEY + 5)) === 'old', '"아니" keeps old save');
  await chat(pg, '5번에 저장'); r = await chat(pg, '응'); ok(r.ok && await pg.evaluate(() => localStorage.getItem(SKEY + 5).length) > 100, '"응" overwrites: ' + r.say);
  // ---- 자동 ----
  r = await chat(pg, '자동으로 해줘'); ok(r.ok && await pg.evaluate(() => BangjaAgent.state().autoplay), '"자동으로 해줘" → autoplay on / ' + r.say);
  r = await chat(pg, '그만'); ok(r.ok && !(await pg.evaluate(() => BangjaAgent.state().autoplay)), '"그만" → autoplay off at once / ' + r.say); await settle(pg);
  r = await chat(pg, '장사로 알아서 해'); ok(await pg.evaluate(() => BangjaAgent.state().goal) === '상업 발전', '"장사로 알아서 해" → goal 상업 발전');
  r = await chat(pg, '자동 꺼줘'); ok(!(await pg.evaluate(() => BangjaAgent.state().autoplay)), '"자동 꺼줘" → off'); await settle(pg);
  await pg.evaluate(() => localStorage.removeItem('bangjaStop1210')); r = await chat(pg, '그만해'); ok(r.did === 'stop' && r.stopped === false && r.say, 'autoplay off + "그만해" → owner stop rule (tease) ' + JSON.stringify(r));
  // ---- 대화 상자가 떠 있을 때 ----
  await pg.evaluate(() => { window.__s = say('시험 대사'); }); r = await chat(pg, '다음'); ok(r.ok && r.did === 'msg.next', '"다음" while a message is open → msg.next'); await settle(pg);
  await pg.evaluate(() => { window.__s = say('시험 대사 둘'); }); await pg.waitForTimeout(500);
  const clear = await pg.evaluate(() => document.getElementById('bjchat').getBoundingClientRect().bottom <= document.getElementById('msg').getBoundingClientRect().top); ok(clear, 'chat box sits above the message box'); await settle(pg);
  const txt = await pg.evaluate(() => Object.entries(BangjaAgent._txt).filter(([, v]) => v.length !== 26 || v.some(x => !x)).map(x => x[0])); ok(!txt.length, 'all labels have 26 languages ' + txt);
  await pg.close();

  // ---- 1단계는 안 보이고 거절 ----
  const p1 = await open('?test=bangja1'); await p1.waitForTimeout(500);
  ok(!(await p1.isVisible('#bjchat')), 'tier 1: chat box hidden'); r = await chat(p1, '다음'); ok(r.why === 'tier', 'tier 1: chat refused'); await p1.close();
  // ---- 좁은 화면 ----
  const pm = await open('?test=bangja2', { width: 390, height: 780 }); await pm.waitForTimeout(500); await pm.click('#bjchat-open'); await pm.waitForTimeout(9000);
  const box = await pm.evaluate(() => { const r = document.getElementById('bjchat').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= document.getElementById('town-act-bar').getBoundingClientRect().top; }); ok(box, 'fits a 390px screen, above the town buttons'); if (SHOT) await pm.screenshot({ path: path.join(SHOT, 'chat_mobile.png') }); await pm.close();

  ok(!errs.length, 'no console errors ' + [...new Set(errs)].slice(0, 5).join(' | '));
  await b.close(); srv.close();
  console.log(fail ? `\n${fail} FAIL` : '\nall ok'); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
