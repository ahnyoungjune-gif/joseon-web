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
  const pick = async (m) => { await pg.waitForSelector('.bangja-modal button[data-m="' + m + '"]', { timeout: 5000 }); const labels = await pg.$$eval('.bangja-modal button', bs => bs.map(x => x.textContent)); await pg.click('.bangja-modal button[data-m="' + m + '"]'); await pg.click('.bangja-modal button[data-k="pay"]'); return labels; };
  // 단추 자리: 닫기 왼쪽, 결제하기 오른쪽 · 고르기 전엔 결제하기 꺼짐 · 시험 결제 표시
  { const pp = pg.evaluate(() => BangjaBilling.buy('bangja')); await pg.waitForSelector('.bangja-pay-pick');
    const lay = await pg.evaluate(() => { const c = document.querySelector('.bangja-pay-pick [data-k=""]').getBoundingClientRect(), y = document.querySelector('.bangja-pay-pick [data-k="pay"]'); return { closeLeft: c.left < y.getBoundingClientRect().left, payOff: y.disabled, mode: !!document.querySelector('.bangja-pay-pick [data-mode]') }; });
    ok(lay.closeLeft && lay.payOff && lay.mode, 'picker layout: close left · pay right · pay disabled until chosen · test badge');
    await pg.click('.bangja-pay-pick [data-k=""]'); ok(await pp === 'cancel', 'close before choosing → cancel'); }
  // 2단계 먼저 → 1단계 없으니 거절
  ok(await pg.evaluate(() => BangjaBilling.buy('bangja_ctrl_m')) === 'need_tier1', 'tier 2 without tier 1 → need_tier1');
  // 1단계: 카카오페이
  let p = pg.evaluate(() => BangjaBilling.buy('bangja')); const labels = await pick('KAKAOPAY'); const r1 = await p;
  ok(['카카오페이', '네이버페이', '토스페이', '삼성페이', '신용카드'].every(l => labels.includes(l)), 'method picker: ' + labels.filter(l => l !== '닫기' && l !== '결제하기').join('·'));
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
  // 닫기 → cancel (수단을 고른 뒤라도)
  p = pg.evaluate(() => BangjaBilling.buy('bangja')); await pg.waitForSelector('.bangja-modal button[data-m="CARD"]'); await pg.click('.bangja-modal button[data-m="CARD"]'); await pg.click('.bangja-modal button[data-k=""]');
  ok(await p === 'cancel', 'close picker → cancel');
  // PortOne 결제창에서 사용자 취소 → cancel, 그 밖의 실패 → error
  await pg.evaluate(() => { window.PortOne.requestIssueBillingKey = async () => ({ code: 'FAILURE_TYPE_PG', message: 'USER_CANCEL' }); });
  p = pg.evaluate(() => BangjaBilling.buy('bangja')); await pick('TOSSPAY'); ok(await p === 'cancel', 'PortOne window cancelled → cancel');
  await pg.evaluate(() => { window.PortOne.requestIssueBillingKey = async r => ({ billingKey: 'bk-' + r.issueId }); });
  // 1단계 해지·만료 → 서버 상태 반영 시 2단계도 지움(번들)
  await pg.evaluate(() => BangjaBilling.cancel(1)); await pg.evaluate(() => BangjaBilling.refresh());
  const after = await pg.evaluate(() => ({ e1: localStorage.getItem('bangjaEnt1210'), e2: JSON.parse(localStorage.getItem('bangjaEnt1213') || '{}').t2, t: BangjaAgent.paidTier() }));
  ok(!after.e1 && !after.e2 && after.t === 0, 'tier 1 ended on server → both passes removed');
  ok(!errs.filter(e => /bangja|Billing/i.test(e)).length, 'no billing page errors ' + (errs[0] || ''));

  // ---- 모래상자(?billing=sandbox): 서버·SDK 없이 수단마다 흐름 ----
  const sb = await b.newPage({ viewport: { width: 1100, height: 760 } }); const sbErr = []; sb.on('pageerror', e => sbErr.push(String(e.message)));
  let net = 0; await sb.route(/portone|relay\.test/, r => { net++; r.abort(); });
  await sb.addInitScript(() => { window.BANGJA_PLATFORM = 'android'; });   // 안드로이드여도 모래상자는 켜짐
  await sb.goto(`http://127.0.0.1:${port}/index.html?billing=sandbox`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await sb.waitForFunction(() => window.BangjaAgent && window.BangjaBilling, null, { timeout: 60000 });
  await sb.evaluate(() => { ['bangjaEnt1210', 'bangjaEnt1213', 'bangjaBillSandbox1213'].forEach(k => localStorage.removeItem(k)); localStorage.setItem('bangjaTrial1213', JSON.stringify({ wk: '2999-01-01', used: 3600e3 })); });
  ok(await sb.evaluate(() => BangjaBilling.sandbox && BangjaBilling.provider === 'portone'), 'sandbox mode on');
  const sbBuy = async (prod, m, act, decline) => { const pp = sb.evaluate(x => BangjaBilling.buy(x), prod); await sb.click('.bangja-pay-pick [data-m="' + m + '"]'); await sb.click('.bangja-pay-pick [data-k="pay"]'); await sb.waitForSelector('.bangja-sandbox-pay');
    const pos = await sb.evaluate(() => document.querySelector('.bangja-sandbox-pay [data-k="cancel"]').getBoundingClientRect().left < document.querySelector('.bangja-sandbox-pay [data-k="ok"]').getBoundingClientRect().left);
    if (decline) await sb.check('.bangja-sandbox-pay [data-decline]'); await sb.click('.bangja-sandbox-pay [data-k="' + act + '"]'); return [await pp, pos]; };
  let [rr, pos] = await sbBuy('bangja', 'NAVERPAY', 'cancel'); ok(rr === 'cancel' && pos, 'sandbox pay window: 취소 left/승인 right · 취소 → cancel');
  [rr] = await sbBuy('bangja', 'SAMSUNGPAY', 'ok', true); ok(rr === 'declined', 'sandbox decline → declined');
  ok(await sb.evaluate(() => BangjaAgent.paidTier()) === 0, 'declined → no pass');
  for (const m of ['KAKAOPAY', 'NAVERPAY', 'SAMSUNGPAY', 'TOSSPAY', 'CARD']) {
    await sb.evaluate(() => { ['bangjaEnt1210', 'bangjaEnt1213', 'bangjaBillSandbox1213'].forEach(k => localStorage.removeItem(k)); });
    const [a] = await sbBuy('bangja', m, 'ok'); const [c] = await sbBuy('bangja_ctrl_m', m, 'ok');
    const st = await sb.evaluate(() => BangjaBilling.status());
    ok(a === 'ok' && c === 'ok' && st.t1.method === m && st.t2.method === m && st.ents.t1 && st.ents.t2 && await sb.evaluate(() => BangjaAgent.paidTier()) === 2, 'sandbox ' + m + ': tier1 + tier2 subscribed');
  }
  // 수단 바꾸기(남은 기간 중) → 다시 안 받음
  const ch0 = await sb.evaluate(() => JSON.parse(localStorage.getItem('bangjaBillSandbox1213')).t1.charged);
  await sbBuy('bangja', 'KAKAOPAY', 'ok'); const s1 = await sb.evaluate(() => JSON.parse(localStorage.getItem('bangjaBillSandbox1213')).t1);
  ok(s1.charged === ch0 && s1.method === 'KAKAOPAY', 'change method mid-period → no second charge');
  // 1단계 해지 → 2단계도 해지(남은 기간까진 씀)
  const cx = await sb.evaluate(() => BangjaBilling.cancel(1));
  ok(cx.t1.status === 'canceled' && cx.t2.status === 'canceled' && cx.ents.t1, 'sandbox cancel tier1 → tier2 canceled too, pass kept to period end');
  ok(net === 0 && !sbErr.filter(e => /bangja|Billing/i.test(e)).length, 'sandbox: no network to PortOne/server, no errors ' + (sbErr[0] || ''));
  await b.close(); srv.close();
  console.log(fail ? `\n${fail} FAIL` : '\nall ok'); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
