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
const RQ = [{"id": "rq_1894", "y": 1894, "m": 6, "t": "깨어난 영웅들을 모으라", "d": "1894년 조선의 운명이 백척간두에 섰다. 시대를 건너 이 땅에 깨어난 영웅들을 찾아 동료로 삼고, 그대의 이름을 널리 알려 뜻을 모으라.", "g": [{"s": "ret", "v": 3}, {"s": "dfame", "v": 100}], "pen": "fame", "ng": "흩어진 영웅들을 미처 모으지 못한 채 귀한 세월이 흘러갔다. 그대의 이름마저 세상에 묻혀 간다.", "ok": "시대를 넘어 깨어난 영웅들이 그대의 깃발 아래 하나둘 모여들었다. 이제 혼자가 아니니, 기울어 가는 조선의 운명을 되돌릴 힘이 생겼다."}, {"id": "rq_1895", "y": 1895, "m": 10, "t": "을미사변을 막아내라", "d": "1895년 10월, 일본 낭인들이 경복궁에 난입해 명성황후를 시해하려 한다. 기한에 맞춰 한양에 머물며 싸움에 대비할 체력을 길러 궁궐을 지켜내라.", "g": [{"s": "at", "v": "hanyang"}, {"s": "sta", "v": 65}, {"s": "battles", "v": 2}], "pen": "mind", "ng": "경복궁의 새벽이 비명으로 물들고 국모가 참변을 당했다. 온 나라의 민심이 비통함에 무너져 내린다.", "ok": "한양 궁궐 담장을 넘던 낭인들을 그대가 앞장서 물리쳤다. 국모가 무사하니 임금이 러시아 공사관으로 피신할 일도 없었고, 조선의 조정은 제자리를 지켰다.", "ev": ["eulmi", "agwan"]}, {"id": "rq_1904", "y": 1904, "m": 2, "t": "러일전쟁의 전화를 막으라", "d": "1904년 2월, 러시아군이 의주로 내려오고 일본군이 평양으로 진격하며 대한제국이 남의 전쟁터가 되려 한다. 평양을 지키고 여러 싸움에서 이겨 외세의 발걸음을 돌려세우라.", "g": [{"s": "at", "v": "pyeongyang"}, {"s": "battles", "v": 4}, {"s": "dmoney", "v": 2000}], "pen": "weak", "ng": "평양과 의주가 남의 나라 군대에 짓밟히며 나라가 전란에 휩싸였다. 무리하게 버티던 그대의 몸도 크게 상하고 말았다.", "ok": "평양 성문 앞에서 그대가 외세의 진격을 단호히 막아섰다. 열강의 군대가 대한제국을 함부로 넘보지 못하니, 강토가 남의 전쟁터로 짓밟히는 비극은 일어나지 않았다.", "ev": ["ruso"]}, {"id": "rq_1905", "y": 1905, "m": 11, "t": "을사늑약을 저지하라", "d": "1905년 11월, 일본이 무력을 앞세워 대한제국의 외교권을 빼앗으려 한다. 한양에 자리 잡고 높은 명성과 든든한 동료들의 힘으로 망국의 조약을 막아내라.", "g": [{"s": "at", "v": "hanyang"}, {"s": "dfame", "v": 300}, {"s": "ret", "v": 4}], "pen": "fame", "ng": "끝내 을사늑약이 강제로 체결되어 대한제국의 외교권이 넘어가고 말았다. 나라를 지키지 못한 허탈함에 그대의 명성도 빛을 잃는다.", "ok": "한양의 거리와 조정에서 그대와 동료들이 당당히 맞서니, 일본은 끝내 조약서에 도장을 찍게 하지 못했다. 대한제국의 외교권은 온전히 남았고, 자주독립의 기치가 다시 솟아올랐다.", "ev": ["eulsa"]}, {"id": "rq_1907", "y": 1907, "m": 7, "t": "고종 퇴위와 군대 해산을 막으라", "d": "1907년 7월, 일본이 고종을 강제로 퇴위시키고 대한제국의 군대마저 해산하려 한다. 스스로 고을을 다스릴 기반을 갖추고 새 기술을 익혀 한양에서 나라의 기틀을 지켜내라.", "g": [{"s": "at", "v": "hanyang"}, {"s": "ncity", "v": 1}, {"s": "tech", "v": 3}], "pen": "mind", "ng": "황제가 강제로 물러나고 훈련원 마당에서 군대마저 해산당했다. 무기를 내려놓은 병사들의 통곡 속에 온 나라 민심이 얼어붙었다.", "ok": "그대가 다진 기반과 새 기술로 무장한 의병과 군대가 한양을 굳건히 지켰다. 고종은 황위를 보전하고 군대는 흩어지지 않았다. 망국으로 치닫던 물줄기 하나를 그대가 돌려세웠다.", "ev": ["haeijeok"]}];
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
