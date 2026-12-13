// billing_worker1213.mjs 시험 — 가짜 PortOne REST(api.portone.io), 돈·네트워크 없음. 실행: node _tools_bangja1213/billing_worker1213_test.mjs
import { makeBilling, addMonthKst, memKV, METHODS } from './billing_worker1213.mjs';
import { createHmac } from 'node:crypto';

let fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const WH = 'whsec_' + Buffer.from('test-webhook-key-not-real').toString('base64');
const env = { PORTONE_API_SECRET: 'test-secret-placeholder', PORTONE_WEBHOOK_SECRET: WH, ENT_SECRET: 'ent-key-placeholder', PORTONE_STORE_ID: 'store-test', BILLING_MODE: 'test' };
METHODS.forEach(m => env['PORTONE_CHANNEL_' + m] = 'ch-' + m.toLowerCase());

let T = Date.UTC(2026, 11, 13, 3, 0, 0); const now = () => T;
const PO = { keys: {}, payments: {}, schedules: [], calls: [], declineNext: false };
const logs = [];
async function fakeFetch(url, init) {
  const u = new URL(url), m = init.method, body = init.body ? JSON.parse(init.body) : null;
  PO.calls.push(m + ' ' + u.pathname); PO.lastAuth = init.headers.authorization;
  const res = (st, j) => new Response(JSON.stringify(j), { status: st, headers: { 'content-type': 'application/json' } });
  let r;
  if ((r = u.pathname.match(/^\/billing-keys\/(.+)$/))) { const k = PO.keys[decodeURIComponent(r[1])]; if (m === 'DELETE') { if (k) k.status = 'DELETED'; return res(200, {}); } return k ? res(200, k) : res(404, { type: 'BILLING_KEY_NOT_FOUND' }); }
  if ((r = u.pathname.match(/^\/payments\/(.+)\/billing-key$/))) { if (PO.declineNext) { PO.declineNext = false; return res(400, { type: 'PG_PROVIDER', message: 'declined' }); } const id = decodeURIComponent(r[1]); PO.payments[id] = { status: 'PAID', amount: { total: body.amount.total }, body }; return res(200, { payment: { pgTxId: 'tx', paidAt: new Date(T).toISOString() } }); }
  if ((r = u.pathname.match(/^\/payments\/(.+)\/schedule$/))) { const id = decodeURIComponent(r[1]); PO.schedules.push({ id, key: body.payment.billingKey, at: body.timeToPay, amount: body.payment.amount.total, live: true }); return res(200, { schedule: { id: 's-' + id } }); }
  if (u.pathname === '/payment-schedules' && m === 'DELETE') { PO.schedules.forEach(s => { if (s.key === body.billingKey) s.live = false; }); return res(200, {}); }
  if ((r = u.pathname.match(/^\/payments\/(.+)$/))) { const p = PO.payments[decodeURIComponent(r[1])]; return p ? res(200, p) : res(404, { type: 'PAYMENT_NOT_FOUND' }); }
  return res(404, {});
}
const B = makeBilling(env, { fetch: fakeFetch, now, kv: memKV(), log: (...a) => logs.push(a.join(' ')) });
const call = async (path, body, headers = {}) => { const r = await B.handle(new Request('https://w.test' + path, { method: 'POST', headers: Object.assign({ 'content-type': 'application/json', origin: 'https://game.test' }, headers), body: typeof body === 'string' ? body : JSON.stringify(body) })); return { st: r.status, j: await r.json(), h: r.headers }; };
const DEV = { device: 'dtestdevice0001' };
const issue = async (m) => { const c = (await call('/billing/config', DEV)).j; const k = 'bk-' + m + '-' + Object.keys(PO.keys).length; PO.keys[k] = { status: 'ISSUED', customer: { id: c.customerId }, methods: [{ type: m }] }; return k; };
const sign = (id, ts, raw) => 'v1,' + createHmac('sha256', Buffer.from(WH.slice(6), 'base64')).update(id + '.' + ts + '.' + raw).digest('base64');
const hook = async (ev, bad) => { const raw = JSON.stringify(ev), ts = String(Math.floor(T / 1000)), id = 'msg_' + Math.random(); return call('/billing/webhook', raw, { 'webhook-id': id, 'webhook-timestamp': ts, 'webhook-signature': bad ? 'v1,AAAA' : sign(id, ts, raw) }); };

// 한 달 더하기(한국 달력)
ok(new Date(addMonthKst(Date.UTC(2027, 0, 30, 15)) + 9 * 3600e3).toISOString().slice(0, 10) === '2027-02-28', 'addMonthKst: 1/31 KST → 2/28');
ok(new Date(addMonthKst(Date.UTC(2026, 11, 13, 3)) + 9 * 3600e3).toISOString().slice(0, 10) === '2027-01-13', 'addMonthKst: 12/13 → 1/13');

const cfg = await call('/billing/config', DEV);
ok(cfg.st === 200 && cfg.j.storeId === 'store-test' && cfg.j.methods.length === 5 && cfg.j.channels.KAKAOPAY === 'ch-kakaopay' && cfg.j.mode === 'test' && /^bj_[0-9a-f]{32}$/.test(cfg.j.customerId), 'config: 5 methods, channels, test mode, customerId');
ok(!JSON.stringify(cfg.j).includes('placeholder'), 'config leaks no secret');
ok((await call('/billing/config', { device: 'x' })).st === 400, 'bad device id → 400');
ok((await call('/billing/subscribe', Object.assign({ tier: 2, method: 'CARD', billingKey: await issue('CARD') }, DEV))).st === 409, 'tier2 before tier1 → 409 need_tier1');

// 1단계 카카오페이
PO.declineNext = true;
const dk = await call('/billing/subscribe', Object.assign({ tier: 1, method: 'KAKAOPAY', billingKey: await issue('KAKAOPAY') }, DEV));
ok(dk.st === 402 && dk.j.error === 'payment_failed', 'first payment declined → 402');
const k1 = await issue('KAKAOPAY');
const s1 = await call('/billing/subscribe', Object.assign({ tier: 1, method: 'KAKAOPAY', billingKey: k1 }, DEV));
const pay1 = Object.values(PO.payments).find(p => p.body.billingKey === k1);
ok(s1.st === 200 && s1.j.ok && s1.j.ents.t1 && !s1.j.ents.t2, 'tier1 subscribed, ent t1 issued');
ok(pay1 && pay1.body.amount.total === 3000 && pay1.body.currency === 'KRW' && pay1.body.channelKey === 'ch-kakaopay' && pay1.body.customer.id === cfg.j.customerId && pay1.body.storeId === 'store-test', 'PortOne pay: 3,000 KRW, kakaopay channel, customer');
ok(PO.lastAuth === 'PortOne test-secret-placeholder', 'auth header "PortOne <secret>"');
const sch1 = PO.schedules.find(s => s.key === k1 && s.live);
ok(sch1 && Date.parse(sch1.at) === s1.j.paidUntil && sch1.amount === 3000, 'next month scheduled at paidUntil');
ok(/^1\.bj_[0-9a-f]{32}\.\d+\.[A-Za-z0-9_-]+$/.test(s1.j.ents.t1), 'ent token signed (tier.customer.exp.sig)');

// 다른 사람 빌링키 → 거절
PO.keys['bk-other'] = { status: 'ISSUED', customer: { id: 'bj_someoneelse' } };
ok((await call('/billing/subscribe', Object.assign({ tier: 1, method: 'CARD', billingKey: 'bk-other' }, { device: 'dsecondperson01' }))).j.error === 'billingKey_invalid', "someone else's billing key → rejected");

// 2단계: 각 수단 (하나씩 바꿔 가며)
for (const m of ['NAVERPAY', 'SAMSUNGPAY', 'TOSSPAY', 'CARD']) {
  const k = await issue(m), n0 = Object.keys(PO.payments).length;
  const r = await call('/billing/subscribe', Object.assign({ tier: 2, method: m, billingKey: k }, DEV));
  const first = m === 'NAVERPAY';
  ok(r.st === 200 && r.j.ents.t2 && r.j.t2.method === m && Object.keys(PO.payments).length === n0 + (first ? 1 : 0) && PO.schedules.some(s => s.key === k && s.live), 'tier2 ' + m + (first ? ' (charged)' : ' (method swap, not charged, rescheduled)'));
}
ok(PO.schedules.filter(s => s.live).length === 2, 'only one live schedule per tier');

// 웹훅: 서명 틀림 → 401
ok((await hook({ type: 'Transaction.Paid', data: { paymentId: sch1.id } }, true)).st === 401, 'webhook bad signature → 401');
// 다음 달 자동 결제 성공
T = s1.j.paidUntil + 60e3; PO.payments[sch1.id] = { status: 'PAID', amount: { total: 3000 } };
const w1 = await hook({ type: 'Transaction.Paid', data: { paymentId: sch1.id, storeId: 'store-test' } });
const st2 = (await call('/billing/status', DEV)).j;
ok(w1.st === 200 && w1.j.extended && st2.t1.paidUntil === addMonthKst(s1.j.paidUntil) && st2.ents.t1, 'renewal webhook → +1 month, ent kept');
ok(PO.schedules.some(s => s.key === k1 && s.live && Date.parse(s.at) === st2.t1.paidUntil), 'renewal → next month scheduled');
ok((await hook({ type: 'Transaction.Paid', data: { paymentId: sch1.id } })).j.skip === 'dup', 'same webhook twice → ignored');

// 2단계 갱신 실패 → past_due, 기간 끝나면 이용권 없음
const sch2 = PO.schedules.find(s => s.live && s.key !== k1);
PO.payments[sch2.id] = { status: 'FAILED', amount: { total: 3000 } };
const w2 = await hook({ type: 'Transaction.Failed', data: { paymentId: sch2.id } });
const st3 = (await call('/billing/status', DEV)).j;
ok(w2.j.past_due && st3.t2.status === 'past_due' && !st3.ents.t2 && st3.ents.t1, 'tier2 renewal failed → past_due, t2 pass gone after period, t1 kept');

// 해지: 1단계 → 2단계 예약도 지움, 남은 기간은 씀
const cx = await call('/billing/cancel', Object.assign({ tier: 1 }, DEV));
ok(cx.j.t1.status === 'canceled' && cx.j.ents.t1 && !PO.schedules.some(s => s.key === k1 && s.live), 'cancel tier1 → schedule removed, pass kept to period end');
T = st2.t1.paidUntil + 1;
const st4 = (await call('/billing/status', DEV)).j;
ok(!st4.ents.t1 && !st4.ents.t2, 'after period end → no passes');

// CORS · 설정 없음 · 로그에 비밀 없음
const pre = await B.handle(new Request('https://w.test/billing/config', { method: 'OPTIONS' }));
ok(pre.status === 204 && pre.headers.get('access-control-allow-origin') === '*', 'CORS preflight');
const B2 = makeBilling({}, { fetch: fakeFetch, now, kv: memKV(), log: () => { } });
ok((await B2.handle(new Request('https://w.test/billing/config', { method: 'POST', body: JSON.stringify(DEV) }))).status === 503, 'no store configured → 503');
ok(!logs.some(l => /placeholder|bk-/.test(l)), 'logs carry no secret / billing key');

console.log(fail ? `\n${fail} FAIL` : '\nall ok'); process.exit(fail ? 1 : 0);
