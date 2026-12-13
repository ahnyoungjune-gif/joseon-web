// bangja_agent1213.js 시험 — 창 없이(headless)·소리 끔. 실행: node _tools_bangja1213/agent1213_test.js
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
let fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };

(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const port = srv.address().port;
  const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-gl=angle', '--use-angle=d3d11'] });
  const run = async (q, fn) => { const pg = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; pg.on('pageerror', e => errs.push(String(e.message))); await pg.goto(`http://127.0.0.1:${port}/index.html${q}`, { waitUntil: 'domcontentloaded', timeout: 90000 }); await pg.waitForFunction(() => window.BangjaAgent && typeof startGame === 'function', null, { timeout: 60000 }); await fn(pg); const mine = errs.filter(e => /bangja|BangjaAgent|getNpcDisplayName/i.test(e)); ok(!mine.length, 'no agent page errors ' + (mine[0] || '')); await pg.close(); };
  const start = async pg => {
    await pg.evaluate(() => { localStorage.clear(); try { startGame(); } catch (e) { } });
    let st = '';
    for (let t = 0; t < 150; t++) { await pg.waitForTimeout(300); st = await pg.evaluate(() => { document.querySelectorAll('.bangja-modal').forEach(x => x.remove()); const m = document.getElementById('msg'); if (m && !m.hidden) { const c = document.querySelector('#msgchoices .choice'); if (c) c.click(); else msgClick(); return 'msg'; } return UI.busy ? 'busy' : 'free'; }); if (st === 'free' && t > 3) break; }
    if (st !== 'free') console.log('     (start: still ' + st + ')');
    await pg.evaluate(() => { try { closeWin(); } catch (e) { } });
  };

  // ---- 무료 체험(주 1시간) ----
  await run('', async pg => {
    await start(pg);
    const a = await pg.evaluate(async () => { const s0 = BangjaAgent.state(); const r = await BangjaAgent.run({ cmd: 'inventory' }); await new Promise(z => setTimeout(z, 2600)); const s1 = BangjaAgent.state(); return { t: s0.tier, paid: s0.paidTier, on: s0.trial.on, left: s0.trial.leftMin, inv: r.ok, used: JSON.parse(localStorage.getItem('bangjaTrial1213') || '{}').used, bp: window.BANGJA_PAID, buy2: (await BangjaAgent.buyTier2()).why }; });
    ok(a.t === 2 && a.paid === 0 && a.on && a.left === 60, 'free user: trial tier 2, 60 min left'); ok(a.inv, 'trial: command works'); ok(a.used >= 1000, 'trial: usage time counted (' + a.used + 'ms)'); ok(a.bp === true, 'trial: hut AI talk open (BANGJA_PAID on)'); ok(a.buy2 === 'need_tier1', 'trial is not tier 1: tier 2 purchase refused');
    const b = await pg.evaluate(async () => { closeWin(); const t = JSON.parse(localStorage.getItem('bangjaTrial1213')); t.used = 3600e3 - 500; localStorage.setItem('bangjaTrial1213', JSON.stringify(t)); await BangjaAgent.run({ cmd: 'status' }); await new Promise(z => setTimeout(z, 2600)); const box = !!document.querySelector('.bangja-modal button[data-k="buy"]'); document.querySelectorAll('.bangja-modal').forEach(x => x.remove()); closeWin(); const r = await BangjaAgent.run({ cmd: 'inventory' }); return { t: BangjaAgent.tier(), bp: window.BANGJA_PAID, box, why: r.why, over: JSON.parse(localStorage.getItem('bangjaTrial1213')).over }; });
    ok(b.t === 0 && b.bp === false && b.over, 'trial used up → tier 0, AI talk closed'); ok(b.box, 'trial over → subscribe prompt box'); ok(b.why === 'trial_over', 'command after trial → trial_over');
    const c = await pg.evaluate(() => { const t = JSON.parse(localStorage.getItem('bangjaTrial1213')); t.wk = '2000-01-03'; localStorage.setItem('bangjaTrial1213', JSON.stringify(t)); return BangjaAgent.state().trial; });
    ok(c.on && c.leftMin === 60, 'new week → 1 hour again');
  });
  // ---- 0단계: 체험 다 쓴 뒤 명령 막힘 ----
  await run('', async pg => {
    await start(pg);
    await pg.evaluate(() => { const d = new Date(Date.now() + 9 * 3600e3), dow = (d.getUTCDay() + 6) % 7; d.setUTCHours(0, 0, 0, 0); d.setUTCDate(d.getUTCDate() - dow); localStorage.setItem('bangjaTrial1213', JSON.stringify({ wk: d.toISOString().slice(0, 10), used: 3600e3, over: true })); });
    await pg.waitForTimeout(1500);
    const r = await pg.evaluate(async () => ({ t: BangjaAgent.tier(), inv: await BangjaAgent.run({ cmd: 'inventory' }), get: await BangjaAgent.run({ cmd: 'get', args: { path: 'money' } }) }));
    const hut = await pg.evaluate(async () => { openBuilding('bangja'); await new Promise(z => setTimeout(z, 300)); const pickBox = document.querySelector('.bangja-modal button[data-k="bangja"]'); if (!pickBox) return 'no pick box'; pickBox.click(); await new Promise(z => setTimeout(z, 300)); const nb = document.querySelector('.bangja-modal #bj-nm'); if (!nb) return 'no name box'; document.querySelector('.bangja-modal button[data-k="=돌쇠"]').click(); await new Promise(z => setTimeout(z, 300)); const n = getNpcDisplayName('bangja'); for (let i = 0; i < 40; i++) { document.querySelectorAll('.bangja-modal').forEach(x => x.remove()); if (!document.getElementById('msg').hidden) msgClick(); await new Promise(z => setTimeout(z, 50)); } return n + '|' + BANGJA1210.name.bangja; });
    ok(hut === '돌쇠|돌쇠', 'hut first meeting → name box → 돌쇠 (' + hut + ')');
    ok(r.t === 0, 'tier 0 without pass'); ok(r.inv.why === 'trial_over' && r.inv.need === 2, 'inventory refused at tier 0'); ok(r.get.why === 'trial_over', 'get refused at tier 0');
  });
  // ---- 1단계 ----
  await run('?test=bangja1', async pg => {
    await start(pg);
    const r = await pg.evaluate(async () => ({ t: BangjaAgent.tier(), get: await BangjaAgent.run({ cmd: 'get', args: { path: 'money' } }), inv: await BangjaAgent.run({ cmd: 'inventory' }), buy: await BangjaAgent.buyTier2() }));
    ok(r.t === 1, 'tier 1 with test=bangja1'); ok(r.get.ok && typeof r.get.value === 'number', 'get money at tier 1 = ' + r.get.value); ok(r.inv.why === 'tier', 'inventory refused at tier 1'); ok(r.buy.ok && r.buy.tier === 2, 'buy tier 2 on top of tier 1');
    // 번들 해지: 1단계 이용권이 만료되면 2단계도 지워짐
    const r2 = await pg.evaluate(() => { localStorage.setItem('bangjaEnt1213', JSON.stringify({ t2: { at: 1 } })); localStorage.setItem('bangjaEnt1210', JSON.stringify({ exp: '2000-01-01' })); window.BANGJA_PAID = false; const t = BangjaAgent.paidTier(); return { t, e2: JSON.parse(localStorage.getItem('bangjaEnt1213')), e1: localStorage.getItem('bangjaEnt1210') }; });
    ok(r2.t === 0 && !r2.e2.t2 && r2.e2.cancelled && r2.e2.cancelled.why === 'tier1_ended' && r2.e1 === null, 'tier 1 expiry cancels tier 2 (bundle)');
  });
  // ---- 2단계: 명령 전부 ----
  await run('?test=bangja2', async pg => {
    await start(pg);
    const s = await pg.evaluate(() => BangjaAgent.state());
    ok(s.tier === 2 && s.screen === 'game', 'tier 2 / in game'); ok(typeof s.money === 'number' && s.date && s.date.y && s.stats && typeof s.stats.int === 'number' && s.place && s.place.name, 'state: money ' + s.money + ' date ' + (s.date && s.date.y + '.' + s.date.m + '.' + s.date.d) + ' place ' + (s.place && s.place.name));
    const viaEvent = await pg.evaluate(() => new Promise(res => { window.addEventListener('bangja:result', e => res(e.detail), { once: true }); window.dispatchEvent(new CustomEvent('bangja:cmd', { detail: { id: 'ev1', cmd: 'inventory' } })); }));
    ok(viaEvent.ok && viaEvent.id === 'ev1' && viaEvent.state.win === '소지품', 'CustomEvent inventory → 소지품 window');
    const seqR = await pg.evaluate(async () => { const o = {}; for (const c of ['status', 'research', 'retainers', 'realm', 'settings']) { const r = await BangjaAgent.run({ cmd: c }); o[c] = r.ok ? r.state.win : 'x:' + r.why; await new Promise(z => setTimeout(z, 350)); } o.close = (await BangjaAgent.run({ cmd: 'close' })).state.win; await new Promise(z => setTimeout(z, 350)); o.map = (await BangjaAgent.run({ cmd: 'map' })).state.mode; await new Promise(z => setTimeout(z, 350)); o.town = (await BangjaAgent.run({ cmd: 'town' })).state.mode; return o; });
    ok(seqR.status === '인물' && seqR.realm && seqR.realm.startsWith('영지') && seqR.settings === '설정' && seqR.close === null && seqR.map === 'map' && seqR.town === 'town', 'menus ' + JSON.stringify(seqR));
    const day = await pg.evaluate(async () => { const d0 = G.d + G.m * 30; const r = await BangjaAgent.run({ cmd: 'next_day' }); for (let i = 0; i < 20 && !document.getElementById('msg').hidden; i++) msgClick(); return { ok: r.ok, adv: G.d + G.m * 30 - d0 }; });
    ok(day.ok && day.adv >= 1, 'next_day advances date (' + day.adv + ')');
    const sv = await pg.evaluate(async () => { await new Promise(z => setTimeout(z, 400)); const a = await BangjaAgent.run({ id: 's1', cmd: 'save', args: { slot: 7 } }); const has0 = !!localStorage.getItem('joseon-ipjijeon-7'); await new Promise(z => setTimeout(z, 400)); const b = await BangjaAgent.run({ id: 's1', cmd: 'save', args: { slot: 7 }, confirm: true }); return { a: a.why, ask: a.ask, has0, b: b.ok, has1: !!localStorage.getItem('joseon-ipjijeon-7') }; });
    ok(sv.a === 'confirm' && !sv.has0 && sv.b && sv.has1, 'save needs confirm then saves slot 7 (' + sv.ask + ')');
    const bad = await pg.evaluate(async () => (await BangjaAgent.run({ cmd: 'fly' })).why);
    ok(bad === 'unknown_cmd', 'unknown command refused');
    // 그만: 보통 1·2번은 능청, 3번째 멈춤 / 세게 말하면 바로
    const st = await pg.evaluate(async () => { localStorage.removeItem('bangjaStop1210'); const a = await BangjaAgent.run({ cmd: 'stop', args: { text: '그만해' } }), b = await BangjaAgent.run({ cmd: 'stop', args: { text: '그만해' } }), c = await BangjaAgent.run({ cmd: 'stop', args: { text: '그만해' } }); localStorage.removeItem('bangjaStop1210'); const d = await BangjaAgent.run({ cmd: 'stop', args: { text: '제발 그만!!' } }); return [a.stopped, b.stopped, c.stopped, d.stopped]; });
    ok(JSON.stringify(st) === '[false,false,true,true]', 'stop rule tease,tease,quit / strong quit ' + JSON.stringify(st));
    // 바쁠 때 줄 서기
    const qd = await pg.evaluate(async () => { UI.busy = true; const p = BangjaAgent.run({ cmd: 'inventory' }); setTimeout(() => { UI.busy = false; }, 600); const r = await p; return r.ok && r.state.win; });
    ok(qd === '소지품', 'command waits while busy then runs');
    // 이름: 방자 → 길동 (받침 있는 이름 토씨), 대사 자료·B.name 반영
    const nm = await pg.evaluate(async () => { const r = await BangjaAgent.run({ cmd: 'rename', args: { id: 'bangja', name: '길동' } }); return { r: r.ok, n: BANGJA1210.name.bangja, g: getNpcDisplayName('bangja'), greet: GREET1210.bangja_greet_001.t, sw: BangjaAgent.swapNames('방자가 왔슈. 방자는 방자를 방자랑 방자로'), sw2: BangjaAgent.swapNames('방년이라 합니다') , bad: BangjaAgent.rename('bangja', '<b>').why }; });
    ok(nm.r && nm.n === '길동' && nm.g === '길동', 'rename bangja → 길동 (B.name + getNpcDisplayName)');
    ok(/소인 길동이여유/.test(nm.greet), 'dialogue data uses new name with josa: ' + nm.greet);
    ok(nm.sw === '길동이 왔슈. 길동은 길동을 길동이랑 길동으로', 'josa swap: ' + nm.sw); ok(nm.sw2 === '방년이라 합니다', 'unnamed bangnyeon untouched'); ok(nm.bad === 'bad_name', 'bad name refused');
    const back = await pg.evaluate(() => { BangjaAgent.rename('bangja', ''); return [BANGJA1210.name.bangja, GREET1210.bangja_greet_001.t.includes('방자')]; });
    ok(back[0] === '방자' && back[1], 'reset to default name restores dialogue');
    // 가신 개명 · 역사 인물 잠김
    const rt = await pg.evaluate(() => { G.ret.push({ id: 9001, n: '김철수', job: '선비', st: { str: 1, int: 1, cha: 1, spe: 1, tac: 1, biz: 1, cra: 1, hp: 50 }, loy: 60, sal: 10, seed: 1, sex: 'm', age: 30 }); G.ret.push({ id: 'R9', rid: 'th_x', n: '이순신', job: '장수', st: { str: 90, int: 1, cha: 1, spe: 1, tac: 1, biz: 1, cra: 1, hp: 50 }, loy: 60, sal: 10, seed: 1, sex: 'm', age: 30 }); const a = BangjaAgent.rename('ret:9001', '돌이'), h = BangjaAgent.rename('R9', '아무개'); const L = BangjaAgent.renameList(); return { a: a.ok, n: G.ret.find(r => r.id === 9001).n, n0: G.ret.find(r => r.id === 9001).n0, disp: getNpcDisplayName('ret:9001'), h: h.why, hn: G.ret.find(r => r.id === 'R9').n, lockedInList: L.find(x => x.id === 'ret:R9').hist, map: JSON.parse(localStorage.getItem('npcName1213')) }; });
    ok(rt.a && rt.n === '돌이' && rt.n0 === '김철수' && rt.disp === '돌이', 'retainer renamed (n0 keeps original)'); ok(rt.h === 'historical' && rt.hn === '이순신' && rt.lockedInList, 'historical retainer locked'); ok(rt.map['ret:9001'] === '돌이', 'npcName1213 map saved');
    const menuR = await pg.evaluate(async () => { closeWin(); settingsWin(); const b = document.querySelector('#win [data-m="rename1213"]'); if (!b) return 'no button'; b.click(); await new Promise(z => setTimeout(z, 200)); return document.getElementById('win').dataset.title + '|' + document.querySelectorAll('#win [data-rn]').length; });
    ok(/^이름 바꾸기\|\d+$/.test(menuR) && +menuR.split('|')[1] >= 1, 'settings → rename menu ' + menuR);
    // 첫 만남 이름 짓기 상자
    const fm = await pg.evaluate(async () => { closeWin(); const m = JSON.parse(localStorage.getItem('npcName1213') || '{}'); delete m._asked; localStorage.setItem('npcName1213', JSON.stringify(m)); const p = BangjaAgent.firstMeetName('bangnyeon'); await new Promise(z => setTimeout(z, 100)); const box = document.querySelector('.bangja-modal'); const sug = box && [...box.querySelectorAll('button')].map(b => b.textContent); box.querySelector('button[data-k="=꽃분이"]').click(); await p; const again = BangjaAgent.firstMeetName('bangnyeon'); await new Promise(z => setTimeout(z, 100)); const box2 = !!document.querySelector('.bangja-modal'); await again; return { sug, n: getNpcDisplayName('bangnyeon'), box2 }; });
    ok(fm.n === '꽃분이' && !fm.box2, 'first-meet name pick → 꽃분이, asked once ' + JSON.stringify(fm.sug));
  });
  await b.close(); srv.close();
  console.log(fail ? `\n${fail} FAIL` : '\nall ok'); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
