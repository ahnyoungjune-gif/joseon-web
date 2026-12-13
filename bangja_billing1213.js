/* ==== bangja_billing1213.js (12/13) 방자·방년이 월 구독 — PortOne v2 국내 결제(웹판) ====
   요금: 1단계 AI 대화 월 3,000원 · 2단계 음성조작·자동플레이·대화형·흥미유발 월 3,000원 추가(1단계 구독자만).
   결제 수단: 신용카드 · 카카오페이 · 네이버페이 · 삼성페이 · 토스페이 (서버 /billing/config 가 켜 둔 채널만 보임)
   흐름: 수단 고르기 → PortOne.requestIssueBillingKey(빌링키 발급창) → 서버 /billing/subscribe(첫 달 결제 + 다음 달 예약) → 이용권 저장
         1단계 = localStorage bangjaEnt1210 {ent, exp, provider:'portone'} · 2단계 = bangjaEnt1213.t2 {ent, exp}
   켜기: window.BANGJA_BILLING_CONFIG = { server: 'https://banja-relay.<계정>.workers.dev' } 를 이 파일보다 먼저 두거나 localStorage bangjaBillingCfg1213 에 같은 JSON.
         설정이 없으면 아무것도 바꾸지 않음(지금의 시험용 가짜 결제창 그대로).
   안드로이드(구글 플레이)판은 구글 플레이 결제 정책 때문에 기본으로 끔 — cfg.allowAndroid:true 일 때만.
   SDK: https://cdn.portone.io/v2/browser-sdk.js (결제를 누를 때 처음 불러옴) */
(function () {
  'use strict';
  const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  const jget = (k, d) => { try { const v = JSON.parse(ls.get(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } };
  const cfg = () => Object.assign({}, jget('bangjaBillingCfg1213', {}), window.BANGJA_BILLING_CONFIG || {});
  const C0 = cfg(); if (!C0.server) return;
  if ((window.BANGJA_PLATFORM || 'android') === 'android' && !C0.allowAndroid && !/[?&]billing=portone\b/.test(location.search)) return;

  const SDK = 'https://cdn.portone.io/v2/browser-sdk.js';
  const LABEL = { CARD: '신용카드', KAKAOPAY: '카카오페이', NAVERPAY: '네이버페이', SAMSUNGPAY: '삼성페이', TOSSPAY: '토스페이' };
  const ORDER = ['KAKAOPAY', 'NAVERPAY', 'TOSSPAY', 'SAMSUNGPAY', 'CARD'];
  const METHOD = { CARD: { billingKeyMethod: 'CARD' }, KAKAOPAY: { billingKeyMethod: 'EASY_PAY', easyPayProvider: 'KAKAOPAY' }, NAVERPAY: { billingKeyMethod: 'EASY_PAY', easyPayProvider: 'NAVERPAY' }, SAMSUNGPAY: { billingKeyMethod: 'EASY_PAY', easyPayProvider: 'SAMSUNGPAY' }, TOSSPAY: { billingKeyMethod: 'EASY_PAY', easyPayProvider: 'TOSSPAY' } };
  const device = () => { let d = ls.get('bangjaDevice1213'); if (!d) { d = 'd' + (crypto.randomUUID ? crypto.randomUUID().replace(/-/g, '') : Date.now().toString(36) + Math.random().toString(36).slice(2)); ls.set('bangjaDevice1213', d); } return d; };
  const who = () => { const c = cfg(); return c.account ? { account: String(c.account) } : { device: device() }; };
  async function post(path, body) {
    const r = await fetch(cfg().server.replace(/\/$/, '') + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.assign(who(), { edition: 'web' }, body || {})) });
    let j = {}; try { j = await r.json(); } catch (e) { } return { status: r.status, j };
  }
  let sdkP = null;
  const loadSdk = () => sdkP || (sdkP = new Promise((ok, no) => { if (window.PortOne) return ok(window.PortOne); const s = document.createElement('script'); s.src = SDK; s.onload = () => window.PortOne ? ok(window.PortOne) : no(new Error('sdk')); s.onerror = () => { sdkP = null; no(new Error('sdk')); }; document.head.appendChild(s); }));
  let conf = null; const getConf = async () => { if (conf) return conf; const r = await post('/billing/config'); if (r.status !== 200) throw new Error('config ' + r.status); return (conf = r.j); };

  // 받은 이용권을 게임이 보는 자리에 저장(bangja1210 isPaid · bangja_agent1213 tier 가 그대로 읽음)
  function store(r) {
    const e = r.ents || {}, now = Date.now();
    if (e.t1) ls.set('bangjaEnt1210', JSON.stringify({ ent: e.t1, exp: new Date(r.t1Until || r.paidUntil || now + 30 * 864e5).toISOString(), provider: 'portone' }));
    const e2 = jget('bangjaEnt1213', {}) || {};
    if (e.t2) { e2.t2 = { ent: e.t2, exp: new Date(r.t2Until || r.paidUntil || now + 30 * 864e5).toISOString(), provider: 'portone' }; ls.set('bangjaEnt1213', JSON.stringify(e2)); }
  }
  // 수단 고르기(bangja1210 상자 모양). 값은 이미 앞 결제창에서 보였으므로 여기선 수단만
  function pickMethod(tier, methods) {
    return new Promise(res => {
      const o = document.createElement('div'); o.className = 'bangja-modal';
      o.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(10,6,3,.62);display:flex;align-items:center;justify-content:center;font-family:"Gowun Batang",serif';
      const list = ORDER.filter(m => methods.includes(m));
      o.innerHTML = '<div style="width:min(400px,90vw);background:#2a1a10;border:2px solid #c9a24a;border-radius:10px;padding:18px;color:#f3e7c9;text-align:center">'
        + '<div style="font-size:18px;font-weight:700;margin-bottom:4px">' + (tier === 2 ? '음성조작 · 월 구독' : 'AI 대화 · 월 구독') + '</div>'
        + '<div style="font-size:13px;opacity:.8;margin-bottom:12px">' + (tier === 2 ? '한 달에 3,000원 추가 (AI 대화 구독 중일 때만)' : '한 달에 3,000원') + ' · 매달 자동 결제 · 언제든 해지</div>'
        + '<div style="display:flex;flex-direction:column;gap:8px">' + list.map(m => '<button data-k="' + m + '" style="padding:11px;background:#3b2a1d;color:#f3e7c9;border:1px solid #8a6a3a;border-radius:6px;font-size:16px;cursor:pointer">' + LABEL[m] + '</button>').join('') + '</div>'
        + '<button data-k="" style="margin-top:12px;width:100%;padding:9px;background:none;color:#f3e7c9;border:1px solid #8a6a3a;border-radius:6px;font-size:14px;cursor:pointer">닫기</button></div>';
      document.body.appendChild(o);
      o.querySelectorAll('button').forEach(b => b.onclick = () => { o.remove(); res(b.dataset.k || null); });
    });
  }
  const tierOf = p => (p === 2 || p === 'bangja_ctrl_m' || p === 'tier2') ? 2 : 1;
  async function finish(tier, method, billingKey) {
    const r = await post('/billing/subscribe', { tier, method, billingKey });
    if (r.status === 200 && r.j.ok) { store(r.j); try { await refresh(); } catch (e) { } return 'ok'; }
    if (r.status === 409) return 'need_tier1';
    return 'error';
  }
  // buy(product): bangja1210 은 buy(<방자|방년>)= 1단계, bangja_agent1213 은 buy('bangja_ctrl_m') = 2단계. 돌려줌: 'ok'|'cancel'|'pending'|'error'|'need_tier1'
  async function buy(product) {
    const tier = tierOf(product);
    let c; try { c = await getConf(); } catch (e) { return 'error'; }
    if (!c.storeId || !c.methods || !c.methods.length) return 'error';
    if (tier === 2 && !(window.BangjaAgent && (BangjaAgent.paidTier ? BangjaAgent.paidTier() : BangjaAgent.tier()) >= 1)) return 'need_tier1';
    const method = await pickMethod(tier, c.methods); if (!method) return 'cancel';
    let PortOne; try { PortOne = await loadSdk(); } catch (e) { return 'error'; }
    const issueId = 'bk' + tier + '-' + Date.now().toString(36);
    try { sessionStorage.setItem('bangjaBillPending1213', JSON.stringify({ tier, method, issueId, at: Date.now() })); } catch (e) { }
    const req = Object.assign({ storeId: c.storeId, channelKey: c.channels[method], issueId, issueName: tier === 2 ? '방자·방년이 음성조작 월 구독' : '방자·방년이 AI 대화 월 구독', customer: { customerId: c.customerId }, redirectUrl: location.href.split('#')[0] }, { billingKeyMethod: METHOD[method].billingKeyMethod }, METHOD[method].easyPayProvider ? { easyPay: { easyPayProvider: METHOD[method].easyPayProvider } } : {});
    let resp; try { resp = await PortOne.requestIssueBillingKey(req); } catch (e) { return 'error'; }
    if (!resp) return 'pending';   // 모바일: 결제창이 다른 쪽으로 넘어감 → redirectUrl 로 돌아와 아래 resume 이 마무리
    if (resp.code != null) return /CANCEL|STOP|USER/i.test(String(resp.code) + String(resp.message || '')) ? 'cancel' : 'error';
    try { sessionStorage.removeItem('bangjaBillPending1213'); } catch (e) { }
    return resp.billingKey ? finish(tier, method, resp.billingKey) : 'error';
  }
  // 모바일 되돌아옴: 주소에 billingKey(또는 code) 가 붙어 옴
  (async function resume() {
    const q = new URLSearchParams(location.search); let p = null; try { p = JSON.parse(sessionStorage.getItem('bangjaBillPending1213') || 'null'); } catch (e) { }
    if (!p || (!q.get('billingKey') && !q.get('code'))) return;
    try { sessionStorage.removeItem('bangjaBillPending1213'); } catch (e) { }
    const clean = () => { ['billingKey', 'code', 'message', 'transactionType', 'issueId', 'pgCode', 'pgMessage'].forEach(k => q.delete(k)); history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash); };
    if (q.get('code') || !q.get('billingKey')) { clean(); return; }
    const r = await finish(p.tier, p.method, q.get('billingKey')); clean();
    try { if (typeof toast === 'function') toast(r === 'ok' ? (p.tier === 2 ? '음성조작 구독 시작' : 'AI 대화 구독 시작') : '결제를 마치지 못했다'); } catch (e) { }
  })();
  // 상태 다시 받기(다른 기기에서 해지·만료·다음 달 결제 반영). 1단계 끝 → 2단계 이용권도 지움(번들)
  async function refresh() {
    const r = await post('/billing/status'); if (r.status !== 200) return null;
    const e = r.j.ents || {};
    if (!e.t1) { const cur = jget('bangjaEnt1210', null); if (cur && cur.provider === 'portone') try { localStorage.removeItem('bangjaEnt1210'); } catch (er) { } }
    if (!e.t2) { const e2 = jget('bangjaEnt1213', {}) || {}; if (e2.t2 && e2.t2.provider === 'portone') { delete e2.t2; ls.set('bangjaEnt1213', JSON.stringify(e2)); } }
    store({ ents: e, t1Until: r.j.t1 && r.j.t1.paidUntil, t2Until: r.j.t2 && r.j.t2.paidUntil });
    return r.j;
  }
  async function cancel(tier) { const r = await post('/billing/cancel', { tier: tier === 2 ? 2 : 1 }); return r.status === 200 ? r.j : null; }

  window.BangjaBilling = { provider: 'portone', buy, refresh, cancel, methods: async () => (await getConf()).methods, _store: store };
  try { const H = window.HIRE1210; if (H && H.ui && H.ui.billing && H.ui.billing.buy_label) H.ui.billing.buy_label.portone = '결제하기'; } catch (e) { }
  setTimeout(() => { refresh().catch(() => { }); }, 3000);
})();
