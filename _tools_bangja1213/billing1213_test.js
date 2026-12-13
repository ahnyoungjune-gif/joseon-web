// bangja_billing1213.js 시험 — 가짜 서버(/billing/*)·가짜 PortOne SDK, 돈·네트워크 없음, 창 없음·소리 끔.
// 실행: node _tools_bangja1213/billing1213_test.js
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
let fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };

(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const port = srv.address().port;
  const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio'] });
  const pg = await b.newPage({ viewport: { width: 1100, height: 760 } });
  const errs = []; pg.on('pageerror', e => errs.push(String(e.message)));
  // 가짜 결제 서버
  const S = { t1: 0, t2: 0, calls: [] }; const DAY = 864e5;
  await pg.route('https://relay.test/**', async route => {
    const u = new URL(route.request().url()), body = JSON.parse(route.request().postData() || '{}'); S.calls.push(u.pathname + ':' + (body.tier || '') + ':' + (body.method || ''));
    const ents = () => ({ t1: S.t1 > Date.now() ? 'ENT1' : undefined, t2: S.t1 > Date.now() && S.t2 > Date.now() ? 'ENT2' : undefined });
    let st = 200, j = {};
    if (u.pathname === '/billing/config') j = { customerId: 'cust1', storeId: 'store-test', channels: { CARD: 'c1', KAKAOPAY: 'c2', NAVERPAY: 'c3', SAMSUNGPAY: 'c4', TOSSPAY: 'c5' }, methods: ['CARD', 'KAKAOPAY', 'NAVERPAY', 'SAMSUNGPAY', 'TOSSPAY'], prices: { 1: 3000, 2: 3000 }, mode: 'test' };
    else if (u.pathname === '/billing/subscribe') { if (body.tier === 2 && !(S.t1 > Date.now())) { st = 409; j = { error: 'need_tier1' }; } else { S['t' + body.tier] = Date.now() + 30 * DAY; j = { ok: true, tier: body.tier, paidUntil: S['t' + body.tier], ents: ents() }; } }
    else if (u.pathname === '/billing/status') j = { t1: S.t1 ? { status: 'active', paidUntil: S.t1 } : null, t2: S.t2 ? { status: 'active', paidUntil: S.t2 } : null, ents: ents() };
    else if (u.pathname === '/billing/cancel') { if (body.tier === 1) { S.t1 = Date.now() - 1; } j = { ok: true }; }
    await route.fulfill({ status: st, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(j) });
  });
  await pg.route('https://cdn.portone.io/**', route => route.fulfill({ contentType: 'text/javascript', body: "window.PortOne={requestIssueBillingKey:async r=>{window.__poReq=r;return {billingKey:'bk-'+r.issueId};}};" }));
  await pg.addInitScript(() => { window.BANGJA_BILLING_CONFIG = { server: 'https://relay.test' }; window.BANGJA_PLATFORM = 'pc'; });
  await pg.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await pg.waitForFunction(() => window.BangjaAgent && window.BangjaBilling, null, { timeout: 60000 });
  await pg.evaluate(() => { localStorage.removeItem('bangjaEnt1210'); localStorage.removeItem('bangjaEnt1213'); localStorage.setItem('bangjaTrial1213', JSON.stringify({ wk: '2999-01-01', used: 3600e3 })); });

  ok(await pg.evaluate(() => BangjaBilling.provider === 'portone'), 'BangjaBilling = PortOne when configured');
  const pick = async (m) => { await pg.waitForSelector('.bangja-modal button[data-k="' + m + '"]', { timeout: 5000 }); const labels = await pg.$$eval('.bangja-modal button', bs => bs.map(x => x.textContent)); await pg.click('.bangja-modal button[data-k="' + m + '"]'); return labels; };
  // 2단계 먼저 → 1단계 없으니 거절
  ok(await pg.evaluate(() => BangjaBilling.buy('bangja_ctrl_m')) === 'need_tier1', 'tier 2 without tier 1 → need_tier1');
  // 1단계: 카카오페이
  let p = pg.evaluate(() => BangjaBilling.buy('bangja')); const labels = await pick('KAKAOPAY'); const r1 = await p;
  ok(['카카오페이', '네이버페이', '토스페이', '삼성페이', '신용카드'].every(l => labels.includes(l)), 'method picker: ' + labels.filter(l => l !== '닫기').join('·'));
  const req1 = await pg.evaluate(() => window.__poReq);
  ok(req1.billingKeyMethod === 'EASY_PAY' && req1.easyPay.easyPayProvider === 'KAKAOPAY' && req1.channelKey === 'c2' && req1.storeId === 'store-test' && req1.customer.customerId === 'cust1', 'PortOne.requestIssueBillingKey with kakaopay channel');
  const e1 = await pg.evaluate(() => JSON.parse(localStorage.getItem('bangjaEnt1210') || 'null'));
  ok(r1 === 'ok' && e1 && e1.ent === 'ENT1' && e1.provider === 'portone' && Date.parse(e1.exp) > Date.now(), 'tier 1 subscribed → bangjaEnt1210 stored');
  ok(await pg.evaluate(() => BangjaAgent.paidTier()) === 1, 'BangjaAgent paid tier 1');
  // 2단계: 신용카드
  p = pg.evaluate(() => BangjaBilling.buy('bangja_ctrl_m')); await pick('CARD'); const r2 = await p;
  const req2 = await pg.evaluate(() => window.__poReq);
  ok(r2 === 'ok' && req2.billingKeyMethod === 'CARD' && !req2.easyPay, 'tier 2 by card');
  ok(await pg.evaluate(() => BangjaAgent.paidTier()) === 2, 'BangjaAgent paid tier 2');
  // 다른 수단도 알맞은 값으로
  for (const m of ['NAVERPAY', 'SAMSUNGPAY', 'TOSSPAY']) { await pg.evaluate(() => localStorage.removeItem('bangjaEnt1210')); const pp = pg.evaluate(() => BangjaBilling.buy('bangja')); await pick(m); await pp; const rq = await pg.evaluate(() => window.__poReq); ok(rq.easyPay && rq.easyPay.easyPayProvider === m, m + ' → easyPayProvider ' + (rq.easyPay && rq.easyPay.easyPayProvider)); }
  // 닫기 → cancel
  p = pg.evaluate(() => BangjaBilling.buy('bangja')); await pg.waitForSelector('.bangja-modal button[data-k=""]'); await pg.click('.bangja-modal button[data-k=""]');
  ok(await p === 'cancel', 'close picker → cancel');
  // 1단계 해지·만료 → 서버 상태 반영 시 2단계도 지움(번들)
  await pg.evaluate(() => BangjaBilling.cancel(1)); await pg.evaluate(() => BangjaBilling.refresh());
  const after = await pg.evaluate(() => ({ e1: localStorage.getItem('bangjaEnt1210'), e2: JSON.parse(localStorage.getItem('bangjaEnt1213') || '{}').t2, t: BangjaAgent.paidTier() }));
  ok(!after.e1 && !after.e2 && after.t === 0, 'tier 1 ended on server → both passes removed');
  ok(!errs.filter(e => /bangja|Billing/i.test(e)).length, 'no billing page errors ' + (errs[0] || ''));
  await b.close(); srv.close();
  console.log(fail ? `\n${fail} FAIL` : '\nall ok'); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
