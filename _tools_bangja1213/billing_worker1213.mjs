/* ==== billing_worker1213.mjs (12/13) 방자·방년이 월 구독 결제 서버 — PortOne V2 REST ====
   게임 쪽 bangja_billing1213.js 가 부르는 /billing/* 를 받는 Cloudflare Worker (Node 18+ 에서도 makeBilling 으로 돌아감).
   PortOne V2: https://developers.portone.io/api/rest-v2  (인증 헤더 "Authorization: PortOne <API Secret>")
     - 빌링키 확인       GET    /billing-keys/{billingKey}?storeId=
     - 빌링키로 바로 결제 POST   /payments/{paymentId}/billing-key
     - 다음 달 결제 예약  POST   /payments/{paymentId}/schedule
     - 예약 지우기        DELETE /payment-schedules
     - 결제 한 건 확인    GET    /payments/{paymentId}?storeId=
     - 웹훅(Transaction.Paid / Transaction.Failed) → Standard Webhooks 서명(webhook-id·webhook-timestamp·webhook-signature) 확인
   요금: 1단계 AI 대화 월 3,000원 · 2단계 음성조작 등 월 3,000원 — 구독(빌링키·결제·예약·해지)은 단계마다 따로.
         다만 2단계 이용권은 1단계가 살아 있을 때만 나옴(오너 규칙: 번들). 1단계 해지 → 2단계 예약도 함께 지움.
   결제 수단: CARD · KAKAOPAY · NAVERPAY · SAMSUNGPAY · TOSSPAY — 채널 키가 있는 수단만 /billing/config 에 나감.

   비밀값은 코드·로그에 두지 않는다. 모두 환경변수(wrangler secret put …):
     PORTONE_API_SECRET   V2 API Secret (비밀)
     PORTONE_WEBHOOK_SECRET  웹훅 시크릿 whsec_… (비밀)
     ENT_SECRET           이용권 서명 키(아무 긴 무작위 글, 비밀) — AI 대화 중계가 같은 키로 확인
     PORTONE_STORE_ID     store-…
     PORTONE_CHANNEL_CARD / _KAKAOPAY / _NAVERPAY / _SAMSUNGPAY / _TOSSPAY   채널 키(정기결제용 채널)
     BILLING_MODE         'test'(PortOne 테스트 채널 — 돈 안 나감) | 'live'
     ALLOW_ORIGINS        쉼표로 나눈 허용 출처(비우면 *)
   저장소: KV 바인딩 BILLING_KV (없으면 메모리 — 시험용). */

const API = 'https://api.portone.io';
export const PRICE = { 1: 3000, 2: 3000 };
export const METHODS = ['CARD', 'KAKAOPAY', 'NAVERPAY', 'SAMSUNGPAY', 'TOSSPAY'];
const ORDER_NAME = { 1: '방자·방년이 AI 대화 월 구독', 2: '방자·방년이 음성조작 월 구독' };
const KST = 9 * 3600e3;

const enc = new TextEncoder();
const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
async function hmac(keyBytes, msg) { const k = await crypto.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return crypto.subtle.sign('HMAC', k, enc.encode(msg)); }
async function sha256hex(s) { const d = await crypto.subtle.digest('SHA-256', enc.encode(s)); return [...new Uint8Array(d)].map(x => x.toString(16).padStart(2, '0')).join(''); }
function eqConst(a, b) { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }

// 한 달 뒤(한국 달력 기준, 31일 → 다음 달 말일)
export function addMonthKst(ms) {
  const k = new Date(ms + KST), d = k.getUTCDate();
  k.setUTCDate(1); k.setUTCMonth(k.getUTCMonth() + 1);
  const last = new Date(Date.UTC(k.getUTCFullYear(), k.getUTCMonth() + 1, 0)).getUTCDate();
  k.setUTCDate(Math.min(d, last)); return k.getTime() - KST;
}

export function memKV() { const m = new Map(); return { async get(k) { return m.has(k) ? m.get(k) : null; }, async put(k, v) { m.set(k, String(v)); }, async delete(k) { m.delete(k); }, _m: m }; }

export function makeBilling(env, deps = {}) {
  const fetchFn = deps.fetch || ((...a) => fetch(...a));
  const now = deps.now || Date.now;
  const kv = env.BILLING_KV || deps.kv || memKV();
  const log = deps.log || ((...a) => console.log(...a));   // 비밀값·빌링키는 넘기지 않는다
  const storeId = env.PORTONE_STORE_ID || '';
  const channels = {}; METHODS.forEach(m => { const c = env['PORTONE_CHANNEL_' + m]; if (c) channels[m] = c; });
  const mode = env.BILLING_MODE === 'live' ? 'live' : 'test';
  const origins = String(env.ALLOW_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);

  // ---- PortOne REST ----
  async function po(method, path, body) {
    if (!env.PORTONE_API_SECRET) return { status: 500, j: { type: 'NO_SECRET' } };
    const r = await fetchFn(API + path, { method, headers: { authorization: 'PortOne ' + env.PORTONE_API_SECRET, 'content-type': 'application/json' }, body: body == null ? undefined : JSON.stringify(body) });
    let j = {}; try { j = await r.json(); } catch (e) { }
    return { status: r.status, j };
  }
  const q = s => encodeURIComponent(s);
  const getBillingKey = key => po('GET', '/billing-keys/' + q(key) + '?storeId=' + q(storeId));
  const getPayment = id => po('GET', '/payments/' + q(id) + '?storeId=' + q(storeId));
  const payInput = (u, tier, sub) => ({ storeId, billingKey: sub.billingKey, channelKey: channels[sub.method], orderName: ORDER_NAME[tier], customer: { id: u.customerId }, amount: { total: PRICE[tier] }, currency: 'KRW' });
  const payNow = (id, u, tier, sub) => po('POST', '/payments/' + q(id) + '/billing-key', payInput(u, tier, sub));
  const schedule = (id, u, tier, sub, at) => po('POST', '/payments/' + q(id) + '/schedule', { payment: payInput(u, tier, sub), timeToPay: new Date(at).toISOString() });
  const unschedule = key => po('DELETE', '/payment-schedules', { storeId, billingKey: key });
  const dropKey = key => po('DELETE', '/billing-keys/' + q(key) + '?storeId=' + q(storeId));

  // ---- 저장 ----
  const uKey = uid => 'u:' + uid;
  async function loadUser(uid) { const v = await kv.get(uKey(uid)); if (v) return JSON.parse(v); return { uid, customerId: 'bj_' + (await sha256hex('bangja:' + uid)).slice(0, 32), t1: null, t2: null }; }
  const saveUser = u => kv.put(uKey(u.uid), JSON.stringify(u));
  const newPaymentId = (u, tier) => 'bj' + tier + '-' + u.customerId.slice(3, 15) + '-' + now().toString(36) + Math.random().toString(36).slice(2, 6);

  const live = (sub, t = now()) => !!sub && (sub.status === 'active' || sub.status === 'canceled' || sub.status === 'past_due') && sub.paidUntil > t;
  async function entToken(u, tier, exp) {
    if (!env.ENT_SECRET) return 'ENT' + tier;   // 서명 키가 없으면 시험용 표시만
    const body = tier + '.' + u.customerId + '.' + exp;
    return body + '.' + b64url(await hmac(enc.encode(env.ENT_SECRET), body));
  }
  async function view(u) {
    const t = now(), ents = {};
    if (live(u.t1, t)) ents.t1 = await entToken(u, 1, u.t1.paidUntil);
    if (ents.t1 && live(u.t2, t)) ents.t2 = await entToken(u, 2, Math.min(u.t2.paidUntil, u.t1.paidUntil));
    const pub = s => s ? { status: s.status, method: s.method, paidUntil: s.paidUntil, nextAt: s.status === 'active' ? s.paidUntil : null } : null;
    return { t1: pub(u.t1), t2: pub(u.t2), ents, t1Until: ents.t1 ? u.t1.paidUntil : null, t2Until: ents.t2 ? Math.min(u.t2.paidUntil, u.t1.paidUntil) : null, mode };
  }

  async function scheduleNext(u, tier) {
    const sub = u[tier === 2 ? 't2' : 't1'];
    const id = newPaymentId(u, tier);
    const r = await schedule(id, u, tier, sub, sub.paidUntil);
    if (r.status !== 200) { log('billing: schedule fail', tier, r.status, r.j && r.j.type); sub.nextPaymentId = null; return false; }
    sub.nextPaymentId = id; await kv.put('p:' + id, JSON.stringify({ uid: u.uid, tier }));
    return true;
  }

  // ---- 길 ----
  async function subscribe(uid, b) {
    const tier = b.tier === 2 ? 2 : 1, method = String(b.method || ''), billingKey = String(b.billingKey || '');
    if (!METHODS.includes(method) || !channels[method]) return [400, { error: 'method' }];
    if (!billingKey || billingKey.length > 200) return [400, { error: 'billingKey' }];
    const u = await loadUser(uid), t = now();
    if (tier === 2 && !live(u.t1, t)) return [409, { error: 'need_tier1' }];
    // 빌링키가 이 손님 것인지, 살아 있는지 PortOne 에서 확인
    const bk = await getBillingKey(billingKey);
    if (bk.status !== 200 || bk.j.status !== 'ISSUED' || (bk.j.customer && bk.j.customer.id && bk.j.customer.id !== u.customerId)) return [400, { error: 'billingKey_invalid' }];
    const key = tier === 2 ? 't2' : 't1', old = u[key];
    const sub = { method, billingKey, status: 'active', paidUntil: 0, since: old && old.since || t, nextPaymentId: null };
    if (live(old, t)) {
      // 이미 낸 기간이 남음: 돈은 안 받고 수단만 바꾸거나 해지 철회 → 남은 기간 끝에 새 수단으로 예약
      sub.paidUntil = old.paidUntil;
    } else {
      const id = newPaymentId(u, tier);
      await kv.put('p:' + id, JSON.stringify({ uid, tier, first: true }));
      const r = await payNow(id, u, tier, sub);
      if (r.status !== 200 || !r.j.payment) { log('billing: first pay fail', tier, method, r.status, r.j && r.j.type); return [402, { error: 'payment_failed', reason: (r.j && r.j.type) || String(r.status) }]; }
      sub.paidUntil = addMonthKst(t); sub.lastPaymentId = id;
    }
    if (old && old.billingKey && old.billingKey !== billingKey) { await unschedule(old.billingKey); await dropKey(old.billingKey); }
    else if (old && old.billingKey) await unschedule(old.billingKey);
    u[key] = sub; await scheduleNext(u, tier); await saveUser(u);
    return [200, Object.assign({ ok: true, tier, paidUntil: sub.paidUntil }, await view(u))];
  }

  async function cancel(uid, b) {
    const tier = b.tier === 2 ? 2 : 1, u = await loadUser(uid);
    const stop = async k => { const s = u[k]; if (!s) return; if (s.billingKey) await unschedule(s.billingKey); if (s.status === 'active' || s.status === 'past_due') s.status = 'canceled'; s.nextPaymentId = null; };
    await stop(tier === 2 ? 't2' : 't1'); if (tier === 1) await stop('t2');   // 1단계를 끊으면 2단계도(번들)
    await saveUser(u);
    return [200, Object.assign({ ok: true }, await view(u))];
  }

  // 웹훅: 서명 확인 → PortOne 에서 결제 다시 확인 → 이용 기간 늘리고 다음 달 예약
  async function verifyWebhook(req, raw) {
    const sec = env.PORTONE_WEBHOOK_SECRET; if (!sec) return false;
    const id = req.headers.get('webhook-id'), ts = req.headers.get('webhook-timestamp'), sig = req.headers.get('webhook-signature');
    if (!id || !ts || !sig) return false;
    if (Math.abs(now() / 1000 - Number(ts)) > 300) return false;
    const keyBytes = Uint8Array.from(atob(sec.replace(/^whsec_/, '')), c => c.charCodeAt(0));
    const want = b64(await hmac(keyBytes, id + '.' + ts + '.' + raw));
    return sig.split(' ').some(p => { const [v, s] = p.split(','); return v === 'v1' && s && eqConst(s, want); });
  }
  async function webhook(req) {
    const raw = await req.text();
    if (!(await verifyWebhook(req, raw))) return [401, { error: 'signature' }];
    let ev = {}; try { ev = JSON.parse(raw); } catch (e) { return [400, { error: 'json' }]; }
    const pid = ev.data && ev.data.paymentId; if (!pid) return [200, { ok: true, skip: 'no_payment' }];
    const map = await kv.get('p:' + pid); if (!map) return [200, { ok: true, skip: 'unknown' }];
    const { uid, tier, first } = JSON.parse(map); if (first) return [200, { ok: true, skip: 'first' }];   // 첫 달은 subscribe 에서 이미 처리
    if (await kv.get('done:' + pid)) return [200, { ok: true, skip: 'dup' }];
    const u = await loadUser(uid), key = tier === 2 ? 't2' : 't1', sub = u[key];
    if (!sub || sub.nextPaymentId !== pid) return [200, { ok: true, skip: 'stale' }];
    const p = await getPayment(pid);
    if (p.status !== 200) return [502, { error: 'lookup' }];
    if (p.j.status === 'PAID' && p.j.amount && p.j.amount.total === PRICE[tier]) {
      sub.paidUntil = addMonthKst(Math.max(sub.paidUntil, now() - 864e5)); sub.status = 'active'; sub.lastPaymentId = pid;
      await kv.put('done:' + pid, '1'); await scheduleNext(u, tier); await saveUser(u);
      return [200, { ok: true, extended: sub.paidUntil }];
    }
    if (p.j.status === 'FAILED') { sub.status = 'past_due'; sub.nextPaymentId = null; await kv.put('done:' + pid, '1'); await saveUser(u); log('billing: renewal failed', tier); return [200, { ok: true, past_due: true }]; }
    return [200, { ok: true, skip: p.j.status }];
  }

  const UID = /^[A-Za-z0-9_-]{8,96}$/;
  function cors(req) {
    const o = req.headers.get('origin') || '';
    const allow = !origins.length ? '*' : (origins.includes(o) ? o : origins[0]);
    return { 'access-control-allow-origin': allow, 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'content-type', vary: 'origin' };
  }
  async function handle(req) {
    const url = new URL(req.url), h = cors(req);
    const out = (st, j) => new Response(JSON.stringify(j), { status: st, headers: Object.assign({ 'content-type': 'application/json' }, h) });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
    if (req.method !== 'POST') return out(405, { error: 'method' });
    if (url.pathname === '/billing/webhook') { const [st, j] = await webhook(req); return out(st, j); }
    let b = {}; try { b = await req.json(); } catch (e) { return out(400, { error: 'json' }); }
    const uid = b.account ? 'a_' + String(b.account) : String(b.device || '');
    if (!UID.test(uid)) return out(400, { error: 'who' });
    if (!storeId) return out(503, { error: 'not_configured' });
    try {
      if (url.pathname === '/billing/config') { const u = await loadUser(uid); return out(200, { storeId, channels, methods: METHODS.filter(m => channels[m]), prices: PRICE, mode, customerId: u.customerId }); }
      if (url.pathname === '/billing/status') { const u = await loadUser(uid); return out(200, await view(u)); }
      if (url.pathname === '/billing/subscribe') { const [st, j] = await subscribe(uid, b); return out(st, j); }
      if (url.pathname === '/billing/cancel') { const [st, j] = await cancel(uid, b); return out(st, j); }
    } catch (e) { log('billing: error', url.pathname, String(e && e.message || e)); return out(500, { error: 'server' }); }
    return out(404, { error: 'path' });
  }
  return { handle, _kv: kv, _addMonthKst: addMonthKst };
}

export default { fetch: (req, env) => makeBilling(env).handle(req) };
