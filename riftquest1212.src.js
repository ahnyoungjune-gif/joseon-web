/* ==== riftquest1212.js (12/12 사용자 지시 · 글: Gemini 초안을 다듬음): 구국영웅전 「구국 과제」
   - 5회차 구국영웅전(G.era==='rift')에서 역사 영웅으로 시작하면, 1894년 뒤 나라가 겪은 큰 사건이 기한(해·달)과 함께 과제로 주어진다.
   - 조건은 플레이어 한 사람 기준(왕이 아니므로): 시작보다 늘린 재물·명성·이긴 싸움·익힌 기술, 동료(가신) 수, 체력, 그 달에 있을 고을, 다스리는 고을 수.
   - 넘기면 상(명성·재물) + 과제의 ev(events.js 역사 사건 id)가 일어나지 않는다 — 「역사가 바뀌었다」는 글과 실제 사건이 어긋나지 않게.
     (monthly() 안에서 hevMonthly 가 사건을 줄 세운 뒤 이 tick 이 돌고, 사건 실행 runEvents 는 passDays 끝이라 같은 달이어도 뺄 수 있다)
   - 못 넘기면 역사대로 사건이 일어나고 벌(명성·체력·민심).
   - 비극의 왕족(TRAGIC1202, 단종)은 자기 줄기(tragedy1202.js)가 있으니 여기서 뺀다. 왕(prof king)도 뺀다.
   - 데이터 원본: _tools_riftquest1212/rq_data.json → build.py 가 이 파일을 만든다. 다른 파일은 고치지 않는다. */
(function () {
'use strict';
if (window.__RQ1212) return; window.__RQ1212 = true;
const RQ = __DATA__;
const REMIND = [3, 1];            // 기한 몇 달 전에 알림
const REWARD = { fame: 150, money: 3000 };
const PEN_FAME = 60, PEN_STA = 30, PEN_MIND = 10;
const LBL = { dmoney: '재물(시작보다)', dfame: '명성(시작보다)', ret: '동료', sta: '체력', at: '있을 곳', ncity: '다스리는 고을', battles: '이긴 싸움(시작보다)', tech: '익힌 기술(시작보다)' };
window.RIFT_QUESTS = RQ;

const mi = (y, m) => y * 12 + m;
const cname = id => (G.cities && G.cities[id] && G.cities[id].name) || id;
const myCities = () => Object.values(G.cities || {}).filter(c => c && (c.owner === 'player' || c.lord === 'player'));
function on() {
  if (typeof G === 'undefined' || !G || G.era !== 'rift' || !G.p || !G.p.heroId) return false;
  if (G.p.prof === 'king') return false;
  if (window.TRAGIC1202 && window.TRAGIC1202[G.p.heroId]) return false;
  return true;
}
function init() {
  if (!on()) return false;
  if (!G.rq) G.rq = { base: { money: +G.p.money || 0, fame: +G.p.fame || 0, battles: +G.p.battles || 0, tech: (G.p.techs || []).length }, done: {}, rem: {}, y0: G.y, m0: G.m, shown: false };
  return true;
}
function cur(g) {
  const b = G.rq.base, p = G.p;
  switch (g.s) {
    case 'dmoney': { const d = (+p.money || 0) - b.money; return [d >= g.v, `${Math.round(d).toLocaleString()} / ${g.v.toLocaleString()}냥`]; }
    case 'dfame': { const d = (+p.fame || 0) - b.fame; return [d >= g.v, `${d} / ${g.v}`]; }
    case 'ret': { const n = (G.ret || []).length; return [n >= g.v, `${n} / ${g.v}명`]; }
    case 'sta': return [(+p.sta || 0) >= g.v, `${+p.sta || 0} / ${g.v}`];
    case 'at': { const here = p.city === g.v; return [here, here ? `${cname(g.v)}에 있음` : `${cname(g.v)}에 가 있어야 함`]; }
    case 'ncity': { const n = myCities().length; return [n >= g.v, `${n} / ${g.v}곳`]; }
    case 'battles': { const d = (+p.battles || 0) - b.battles; return [d >= g.v, `${d} / ${g.v}번`]; }
    case 'tech': { const d = (p.techs || []).length - b.tech; return [d >= g.v, `${d} / ${g.v}`]; }
  }
  return [true, ''];
}
const status = q => q.g.map(g => { const [ok, t] = cur(g); return { ok, t, l: LBL[g.s] || g.s }; });
function myQuests() { if (!G.rq) return []; return RQ.filter(q => mi(q.y, q.m) >= mi(G.rq.y0, G.rq.m0)); }
function evCancel(q) {
  if (!q.ev) return;
  try {
    if (!G.hev) G.hev = {};
    [].concat(q.ev).forEach(id => {
      G.hev[id] = 1;
      try { if (typeof HEV_Q !== 'undefined') for (let i = HEV_Q.length - 1; i >= 0; i--) if (HEV_Q[i].id === id) HEV_Q.splice(i, 1); } catch (e) {}
    });
  } catch (e) { console.error('[rq] ev', e); }
}
function reward() { G.p.fame = (+G.p.fame || 0) + REWARD.fame; G.p.money = (+G.p.money || 0) + REWARD.money; }
function pen(q) {
  switch (q.pen) {
    case 'weak': G.p.sta = Math.max(0, (+G.p.sta || 0) - PEN_STA); break;
    case 'mind': Object.values(G.cities || {}).forEach(c => { if (c && c.owner === 'joseon') c.mind = Math.max(0, (+c.mind || 0) - PEN_MIND); }); break;
    default: G.p.fame = Math.max(0, (+G.p.fame || 0) - PEN_FAME);
  }
}
function brief(qs) {
  return qs.map(q => `【${q.y}년 ${q.m}월까지 · ${q.t}】\n${q.d}\n조건: ` + status(q).map(s => `${s.l} ${s.t}`).join(' · ')).join('\n\n');
}
/* ---- 차례대로 보여 주기 (UI 가 한가할 때) ---- */
const PEND = []; let busy = false;
async function pump() {
  if (busy || !PEND.length) return;
  try { if (typeof UI !== 'undefined' && UI.busy) return; const m = document.getElementById('msg'); if (m && !m.hidden) return; if (document.getElementById('dr-film') || document.getElementById('film1123')) return; } catch (e) {}
  busy = true; const job = PEND.shift(); try { await job(); } catch (e) { console.error('[rq]', e); } busy = false;
}
setInterval(pump, 700);
const sayR = t => (typeof say === 'function' ? say(t, '구국 과제') : Promise.resolve(alert(t)));
function tick() {
  if (!init()) return;
  const qs = myQuests(); if (!qs.length) return;
  if (!G.rq.shown) {
    G.rq.shown = true;
    const open = qs.filter(q => !G.rq.done[q.id]);
    PEND.push(() => sayR('나라가 기울어 간다. 그대가 깨어난 까닭은 이 나라가 겪을 큰 고비를 넘기기 위해서다. 기한 안에 채우면 역사가 바뀐다.\n\n' + brief(open.slice(0, 2))));
  }
  const now = mi(G.y, G.m);
  for (const q of qs) {
    if (G.rq.done[q.id]) continue;
    const left = mi(q.y, q.m) - now;
    if (REMIND.includes(left) && !G.rq.rem[q.id + left]) {
      G.rq.rem[q.id + left] = 1;
      try { if (typeof toast === 'function') toast(`구국 과제 「${q.t}」 — ${left}달 남았다`, 5000); } catch (e) {}
      try { G.news && G.news.push(`구국 과제 「${q.t}」 ${left}달 남음 · ` + status(q).map(s => `${s.ok ? '✔' : '✘'}${s.l} ${s.t}`).join(' · ')); } catch (e) {}
    }
    if (left <= 0) {
      const ok = status(q).every(s => s.ok);
      G.rq.done[q.id] = ok ? 'ok' : 'ng';
      if (ok) { reward(); evCancel(q); PEND.push(() => sayR(`【${q.t}】 — 넘겼다\n\n${q.ok}\n\n명성 +${REWARD.fame} · 재물 +${REWARD.money}냥`)); }
      else { pen(q); PEND.push(() => sayR(`【${q.t}】 — 넘기지 못했다\n\n${q.ng}`)); }
      const nx = qs.find(x => !G.rq.done[x.id]);
      if (nx) PEND.push(() => sayR('다음 구국 과제\n\n' + brief([nx])));
    }
  }
}
function hook() {
  if (typeof monthly !== 'function' || monthly.__rq) return typeof monthly === 'function';
  const _m = monthly; const w = function () { const r = _m.apply(this, arguments); try { tick(); } catch (e) { console.error('[rq]', e); } return r; };
  Object.keys(_m).forEach(k => { try { w[k] = _m[k]; } catch (e) {} });   // 다른 감싸기 표시(__kq 등) 유지
  w.__rq = 1; window.monthly = w; try { monthly = w; } catch (e) {} return true;
}
/* 첫 달을 기다리지 않고 시작하자마자 알림 */
setInterval(() => { try { if (on() && !(G.rq && G.rq.shown) && typeof UI !== 'undefined' && UI.mode === 'town') tick(); } catch (e) {} }, 1500);
let n = 0; const iv = setInterval(() => { if (hook() || ++n > 80) clearInterval(iv); }, 200);
window.RQ1212 = { status: q => status(q), tick, list: () => (on() && G.rq ? myQuests() : []) };
})();
