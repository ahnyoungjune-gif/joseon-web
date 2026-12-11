/* ==== tragedy1202.js (1202 사용자): 구국영웅전 「하늘의 부름」
   - 구국영웅마다 약 5분짜리 드라마(video/drama/<id>.mp4)를 시작할 때 보여 준다(있는 영웅만).
   - 비극의 왕족(단종·사도세자·소현세자)은 1894년이 아니라 자기 비극이 일어난 해·곳에서 시작하고,
     「비극을 겪는 데서 시작해 하늘의 도움으로 벗어나는」 사건 과제가 차례로 주어진다.
   - 과제 = 기한(해·달) + 조건(시작 때보다 재물·명성 늘리기, 고을 가지기, 가신 모으기 …). 도중에 「하늘의 도움」이 정해진 달에 내린다.
   - 넘기면 하늘의 도움 장면 글 + 상, 못 넘기면 역사대로 벌. 마지막 과제를 넘기면 하늘의 부름(엔딩 글). */
(function () {
'use strict';
const DRAMA = { danjong: 1 };   // 드라마 영상이 만들어진 영웅
const TRAGIC = {
  danjong: {
    y: 1457, m: 11, city: 'yeongwol', ttl: '단종 — 사약 이레 뒤, 한양으로',
    open: '천사백오십칠 년 시월 스무나흘, 그대는 사약을 받았다. 세상은 그대가 죽었다고 믿는다.\n그러나 하늘이 갈라진 그날 이후 이레, 영월 산속 움막에서 그대는 눈을 떴다. 곁에는 엄흥도와, 서강 가에 숨어 살던 선비 원호가 있다.\n하늘의 목소리가 아직 귓가에 남아 있다 — 「네 발로 한양까지 걸어가라.」\n죽은 줄 아는 몸으로, 숨어 사는 충신들(생육신)을 찾아 북쪽으로 나아가라. 그리고 이미 세상을 떠난 사육신의 넋이 누군가의 몸을 빌려 그대를 도우러 올 것이다.',
    help: [
      { y: 1457, m: 12, t: '사육신의 넋 — 성삼문', join: ['sss'], d: '서강을 건너려던 밤, 늙은 나룻배 사공이 노를 멈추고 그대를 바라보았다. 눈빛이 달라져 있었다.\n「전하, 신 삼문이옵니다. 이 사공의 몸을 잠시 빌렸나이다. 신들은 죽어서도 전하를 지키겠다 하지 않았사옵니까.」\n사공은 배삯 대신 엽전 꾸러미를 쥐여 주고, 새벽 안개 속으로 노를 저었다.', give: { money: 700 } },
      { y: 1458, m: 3, t: '사육신의 넋 — 유응부', join: ['yeb'], d: '원주로 가는 고갯길에서 산적들이 길을 막았다. 그때 무리 가운데 덩치 큰 사내 하나가 칼을 거꾸로 잡고 무릎을 꿇었다.\n「무인 유응부, 전하를 뵈옵니다. 이 몸이 끝까지 길을 열겠나이다.」\n산적들은 영문도 모른 채 길을 비켰고, 그대의 몸에는 다시 힘이 돌았다.', give: { sta: 30, money: 300 } },
      { y: 1458, m: 7, t: '사육신의 넋 — 박팽년', join: ['pph'], d: '원주 관아의 늙은 아전이 밤중에 찾아와 문서 한 장을 내밀었다. 그대를 찾는 수배의 글을 지운 문서였다.\n「신 팽년이옵니다. 이 아전의 붓을 빌렸사옵니다. 전하의 이름은 아직 이 땅에서 지워지지 않았나이다.」', give: { fame: 50 } },
      { y: 1459, m: 1, t: '사육신의 넋 — 하위지', join: ['hwj'], d: '여주 고을 서당의 젊은 훈장이 아이들 앞에서 갑자기 붓을 놓고 그대에게 절했다.\n「신 위지, 이 훈장의 입을 빌려 아이들에게 전하의 이야기를 들려주겠나이다.」\n그날부터 고을 아이들이 소년 왕의 노래를 부르기 시작했다.', give: { fame: 60 } },
      { y: 1459, m: 8, t: '사육신의 넋 — 이개', join: ['igae'], d: '장터에서 시를 읊던 떠돌이 시인이 그대 앞에 멈춰 섰다.\n「신 개이옵니다. 이 시인의 목을 빌려 노래하오니, 장사꾼들이 전하께 뜻을 모을 것이옵니다.」\n시인의 노래가 끝나자 장사꾼들이 몰래 전대를 풀었다.', give: { money: 1500 } },
      { y: 1460, m: 6, t: '사육신의 넋 — 유성원', join: ['ysw'], d: '한양 동대문을 지키던 늙은 군졸이 그대의 얼굴을 보고 창을 내렸다.\n「신 성원이옵니다. 마지막으로 이 몸을 빌려 문을 열어 드리옵니다. 이제 신들은 편히 쉬겠나이다.」\n성문이 소리 없이 열렸다.', give: { fame: 80, money: 800 } }
    ],
    q: [
      { id: 'dj1', join: ['wonho'], y: 1458, m: 2, t: '죽은 줄 아는 몸 — 영월을 떠날 밑천', d: '세상은 그대가 죽었다고 믿는다. 들키지 않게 숨어 지내며, 북쪽으로 떠날 밑천을 마련하라.\n(생육신 원호가 곁에서 길을 일러 준다.)', g: [{ s: 'dmoney', v: 500 }], ok: '원호가 낡은 도롱이를 건넸다. 「전하, 이제 떠나실 때이옵니다. 원주에는 신의 옛 벗들이 있사옵니다.」\n【생육신 원호를 만났다】', ng: '밑천을 마련하지 못했다. 겨울 산속에서 몸이 많이 상했다.', pen: 'weak' },
      { id: 'dj2', join: ['joryeo'], y: 1458, m: 8, t: '원주로 — 조려를 만나라', d: '한양으로 가는 첫 고을은 원주다. 원주에 닿아라. 함안 선비 조려가 그대를 만나러 먼 길을 올라오고 있다.', g: [{ s: 'at', v: 'wonju' }], ok: '원주 치악산 아래 작은 초가에서, 함안에서 올라온 선비 조려가 그대를 맞았다.\n「전하께서 살아 계시다는 꿈을 꾸고 강을 건너왔사옵니다. 호랑이가 길을 일러 주더이다.」\n【생육신 조려를 만났다】', ng: '원주에 닿지 못했다. 조려는 그대를 찾지 못한 채 함안으로 돌아갔다.', pen: 'fame' },
      { id: 'dj3', join: ['kimsiseup', 'imaengjeon'], y: 1459, m: 4, t: '여주로 — 김시습과 이맹전', d: '여주 신륵사에 설잠이라는 떠돌이 중이 머문다. 그는 그대가 왕위를 잃던 날 책을 불태우고 머리를 깎은 김시습이다. 여주에 닿고, 사람들 사이에 그대의 이름을 다시 세워라.', g: [{ s: 'visit', v: 'tp_silleuk' }, { s: 'dfame', v: 80 }], ok: '신륵사 강가에서 설잠, 김시습이 그대 앞에 엎드려 울었다. 「전하, 신은 그날 이후 미친 척 떠돌았나이다. 이제야 미칠 까닭이 사라졌사옵니다.」\n선산에서 눈먼 척 살던 이맹전도 아들을 시켜 글을 보내왔다 — 「신의 눈은 오늘에야 다시 떠졌나이다.」\n【생육신 김시습·이맹전을 만났다】', ng: '여주에 닿지 못하거나, 그대를 믿는 이가 모자랐다. 설잠은 다시 길을 떠났다.', pen: 'fame' },
      { id: 'dj4', join: ['seongdamsu'], y: 1460, m: 3, t: '양주로 — 성담수와 사람을 모아라', d: '한양 바로 위, 양주. 파주에 숨어 사는 성담수가 그대를 기다린다. 양주에 닿고, 그대를 따를 사람을 둘 이상 모아라.', g: [{ s: 'at', v: 'yangju' }, { s: 'ret', v: 2 }], ok: '성삼문의 집안 사람 성담수가 양주 들판에서 그대를 맞았다. 「형님들의 넋이 전하를 이곳까지 모셨다 들었사옵니다.」\n【생육신 성담수를 만났다】', ng: '양주에 닿지 못하거나 따르는 이가 모자랐다. 성담수는 파주로 돌아갔다.', pen: 'fame' },
      { id: 'dj5', join: ['namhyoon'], y: 1461, m: 6, t: '한양 — 살아 있음을 알려라', d: '드디어 한양이다. 한양에 들어가, 그대가 살아 있음을 백성들이 믿을 만큼 이름을 높여라.', g: [{ s: 'at', v: 'hanyang' }, { s: 'dfame', v: 250 }], ok: '종로 거리에서 한 아이가 그대의 소매를 잡았다. 여덟 살 남효온이었다.\n「저는 커서 전하와 여섯 충신의 이야기를 글로 남길 거예요.」\n아이의 말처럼, 그날부터 한양에 소문이 돌았다 — 소년 왕이 살아 돌아왔다고.\n【생육신 남효온을 만났다 — 여섯 사람을 모두 만났다】', ng: '한양에 들어가지 못하거나, 아무도 그대를 알아보지 못했다.', pen: 'fame' },
      { id: 'dj6', y: 1468, m: 9, t: '숙부의 시대를 넘어라', d: '1468년 구월, 세조가 세상을 떠난다. 그때까지 살아남아 그대의 힘을 길러라 — 명성과 재물이 그대를 증명하리라.', g: [{ s: 'dfame', v: 500 }, { s: 'dmoney', v: 8000 }], ok: '숙부의 시대가 저물었다. 역사가 지운 이름 「단종」이 백성들 사이에서 다시 불리기 시작했다.\n하늘의 목소리가 들렸다 — 「잘 걸어왔다. 이제 조선이 가장 큰 위기를 맞을 때, 너를 다시 부르리라.」', ng: '숙부의 시대를 넘을 힘을 기르지 못했다. 그래도 그대는 살아 있다 — 하늘은 아직 그대를 놓지 않았다.', pen: 'fame' }
    ]
  }
};
window.TRAGIC1202 = TRAGIC; window.DRAMA1202 = DRAMA;
/* 1202 사용자: 단종의 신하(생육신·사육신)는 모두 충성 99 — 가신(G.ret)으로 들어오고 충성은 다달이 99로 고정 */
const LOYAL = 99;
const DJ_MEN = {
  wonho:    { n: '원호',   job: '생육신 · 선비',   age: 60, st: { str: 20, tac: 45, int: 78, biz: 40, spe: 70, cra: 30, cha: 72 } },
  joryeo:   { n: '조려',   job: '생육신 · 선비',   age: 37, st: { str: 35, tac: 50, int: 80, biz: 45, spe: 68, cra: 30, cha: 70 } },
  kimsiseup:{ n: '김시습', job: '생육신 · 설잠 스님', age: 23, st: { str: 30, tac: 55, int: 95, biz: 25, spe: 80, cra: 40, cha: 66 } },
  imaengjeon:{ n: '이맹전', job: '생육신 · 선비',  age: 65, st: { str: 18, tac: 45, int: 82, biz: 50, spe: 60, cra: 25, cha: 64 } },
  seongdamsu:{ n: '성담수', job: '생육신 · 선비',  age: 40, st: { str: 30, tac: 52, int: 76, biz: 42, spe: 65, cra: 30, cha: 68 } },
  namhyoon: { n: '남효온', job: '생육신 · 어린 선비', age: 8, st: { str: 8, tac: 20, int: 70, biz: 10, spe: 40, cra: 10, cha: 60 } },
  sss:      { n: '성삼문의 넋', job: '사육신 · 빙의(나룻배 사공)', age: 39, st: { str: 40, tac: 70, int: 92, biz: 40, spe: 75, cra: 35, cha: 85 } },
  yeb:      { n: '유응부의 넋', job: '사육신 · 빙의(산적)',      age: 50, st: { str: 92, tac: 85, int: 55, biz: 20, spe: 70, cra: 30, cha: 72 } },
  pph:      { n: '박팽년의 넋', job: '사육신 · 빙의(아전)',      age: 40, st: { str: 30, tac: 60, int: 90, biz: 60, spe: 70, cra: 30, cha: 78 } },
  hwj:      { n: '하위지의 넋', job: '사육신 · 빙의(서당 훈장)', age: 45, st: { str: 25, tac: 55, int: 88, biz: 45, spe: 72, cra: 30, cha: 80 } },
  igae:     { n: '이개의 넋',   job: '사육신 · 빙의(떠돌이 시인)', age: 40, st: { str: 25, tac: 50, int: 86, biz: 50, spe: 70, cra: 40, cha: 84 } },
  ysw:      { n: '유성원의 넋', job: '사육신 · 빙의(동대문 군졸)', age: 45, st: { str: 55, tac: 60, int: 84, biz: 40, spe: 72, cra: 30, cha: 76 } }
};
function djJoin(k) {
  try {
    const m = DJ_MEN[k]; if (!m || !G) return; G.ret = G.ret || [];
    const id = 'DJ_' + k; if (G.ret.some(r => r.id === id)) return;
    G.ret.push({ id, n: m.n, job: m.job, st: Object.assign({}, m.st), loy: LOYAL, sal: 0, seed: 1457 + Object.keys(DJ_MEN).indexOf(k), sex: 'm', age: m.age, djLoyal: 1 });
    (G.news = G.news || []).push(`!${m.n}이(가) 그대의 사람이 되었다 (충성 ${LOYAL})`);
  } catch (e) { console.error('[trg] join', e); }
}

/* 1202 사용자: 가신을 놓치지 않게 — 과제를 못 넘기면 그 사람은 「소문」으로 사는 곳이 알려지고, 그 고을에 가면 만나 가신이 된다 */
const DJ_RUMOR = {
  wonho:      { city: 'yeongwol', t: '영월 서강 가 초막에 흰 옷 입은 늙은 선비가 산다더라. 밤마다 동쪽을 향해 운다고.', meet: '서강 가 초막에서 원호가 맨발로 뛰어나왔다. 「전하… 살아 계셨사옵니까.」' },
  joryeo:     { city: 'jinju',    t: '경상도 진주·함안 쪽에 벼슬을 버린 선비 조려가 숨어 산다더라. 영월 쪽 하늘만 보며 지낸다고.', meet: '함안 들판 끝 초가에서 조려가 그대를 알아보고 땅에 엎드렸다.' },
  kimsiseup:  { city: 'yeoju', bld: 'tp_silleuk',    t: '여주 신륵사에 미친 척하는 젊은 중 설잠이 머문다더라. 본디 이름난 신동 김시습이라던가.', meet: '신륵사 강가에서 설잠 김시습이 붓을 떨어뜨렸다. 「이제야 미칠 까닭이 사라졌사옵니다.」' },
  imaengjeon: { city: 'sangju',   t: '선산(상주 쪽)에 눈먼 척 귀먹은 척 사는 늙은 선비 이맹전이 있다더라.', meet: '이맹전이 감았던 눈을 번쩍 떴다. 「신의 눈은 오늘에야 다시 떠졌나이다.」' },
  seongdamsu: { city: 'yangju',   t: '파주·양주 쪽에 성삼문의 집안 사람 성담수가 숨어 산다더라.', meet: '양주 들판에서 성담수가 그대를 맞았다. 「형님들의 넋이 전하를 이곳까지 모셨다 들었사옵니다.」' },
  namhyoon:   { city: 'hanyang',  t: '한양 종로에 「소년 왕의 이야기를 글로 남기겠다」고 떠드는 아이가 있다더라. 남씨 집안 아이라던가.', meet: '종로에서 여덟 살 남효온이 그대의 소매를 붙잡았다.' }
};
function djRumorAdd(k) {
  const r = DJ_RUMOR[k]; if (!r || (G.ret || []).some(x => x.id === 'DJ_' + k)) return;
  G.trg.rumor = G.trg.rumor || {}; if (G.trg.rumor[k]) return;
  G.trg.rumor[k] = 1; (G.news = G.news || []).push('!소문: ' + r.t);
  PEND.push(() => sayT('【소문】\n\n' + r.t + '\n\n(그 고을에 가면 만날 수 있다)'));
}
function djRumorTick() {
  const R = G.trg.rumor || {};
  for (const k of Object.keys(R)) {
    const r = DJ_RUMOR[k]; if (!r) { delete R[k]; continue; }
    if ((G.ret || []).some(x => x.id === 'DJ_' + k)) { delete R[k]; continue; }
    if (G.p.city === r.city && (!r.bld || (G.visitBld && G.visitBld[r.bld]))) { delete R[k]; djJoin(k); PEND.push(() => sayT('【만남】\n\n' + r.meet + `\n\n${DJ_MEN[k].n}이(가) 그대의 사람이 되었다 (충성 ${LOYAL})`)); continue; }
    if ((G.m || 0) % 3 === 0) (G.news = G.news || []).push('!소문: ' + r.t);   // 석 달마다 다시 들려온다
  }
}
function djLock() { try { (G.ret || []).forEach(r => { if (r.djLoyal) r.loy = LOYAL; }); } catch (e) {} }

const LBL = { dmoney: '재물(시작보다)', dfame: '명성(시작보다)', ncity: '가진 고을', ret: '가신', sta: '체력', at: '갈 곳', visit: '들를 곳' };
const REWARD = { fame: 150, money: 3000 };
const mi = (y, m) => y * 12 + m;
const T = () => (typeof G !== 'undefined' && G && G.era === 'rift' && G.p && TRAGIC[G.p.heroId]) || null;
const myCities = () => Object.values(G.cities || {}).filter(c => c && (c.owner === 'player' || c.lord === 'player'));
function cur(g) {
  const b = G.trg.base;
  switch (g.s) {
    case 'dmoney': { const d = (G.p.money || 0) - b.money; return [d >= g.v, `${Math.round(d).toLocaleString()} / ${g.v.toLocaleString()}냥`]; }
    case 'dfame': { const d = (G.p.fame || 0) - b.fame; return [d >= g.v, `${d} / ${g.v}`]; }
    case 'ncity': { const n = myCities().length; return [n >= g.v, `${n} / ${g.v}곳`]; }
    case 'ret': { const n = (G.ret || []).length; return [n >= g.v, `${n} / ${g.v}명`]; }
    case 'sta': return [(G.p.sta || 0) >= g.v, `${G.p.sta || 0} / ${g.v}`];
    case 'visit': { const ok = !!(G.visitBld && G.visitBld[g.v]); const nm = (typeof BUILD !== 'undefined' && BUILD[g.v] && BUILD[g.v].n) || g.v; return [ok, ok ? nm + ' 다녀옴' : nm + '에 들르기']; }
    case 'at': { const here = G.p.city === g.v; const nm = (G.cities && G.cities[g.v] && G.cities[g.v].name) || g.v; return [here, here ? `${nm}에 있음` : `${nm}로 가야 함`]; }
  }
  return [true, ''];
}
const status = q => q.g.map(g => { const [ok, t] = cur(g); return { ok, t, l: LBL[g.s] || g.s }; });
function pen(q) {
  switch (q.pen) {
    case 'death': G.p.sta = Math.min(G.p.sta || 0, 10); G.p.life = Math.max(1, (G.p.life || 80) - 25); break;
    case 'weak': G.p.sta = Math.max(0, (G.p.sta || 0) - 30); break;
    default: G.p.fame = Math.max(0, (G.p.fame || 0) - 50);
  }
}
const sayT = t => (typeof say === 'function' ? say(t, '하늘의 부름') : Promise.resolve(alert(t)));
const PEND = []; let busy = false;
async function pump() {
  if (busy || !PEND.length) return;
  try { if (typeof UI !== 'undefined' && UI.busy) return; const m = document.getElementById('msg'); if (m && !m.hidden) return; if (document.getElementById('dr-film') || document.getElementById('film1123')) return; } catch (e) {}
  busy = true; const job = PEND.shift(); try { await job(); } catch (e) { console.error('[trg]', e); } busy = false;
}
setInterval(pump, 700);
function brief(t) { const R = Object.keys((G.trg && G.trg.rumor) || {}).map(k => DJ_RUMOR[k] && ('· 소문: ' + DJ_RUMOR[k].t)).filter(Boolean); return (R.length ? '【아직 만나지 못한 사람들】\n' + R.join('\n') + '\n\n' : '') + t.q.filter(q => !G.trg.done[q.id]).map(q => `【${q.y}년 ${q.m}월까지 — ${q.t}】\n${q.d}\n조건: ` + status(q).map(s => `${s.l} ${s.t}`).join(' · ')).join('\n\n'); }
function init() {
  const t = T(); if (!t) return null;
  if (!G.trg) G.trg = { base: { money: G.p.money || 0, fame: G.p.fame || 0 }, done: {}, helped: {}, shown: false };
  return t;
}
function tick() {
  const t = init(); if (!t) return;
  djLock(); djRumorTick();
  if (!G.trg.shown) { G.trg.shown = true; PEND.push(() => sayT(`【${t.ttl}】\n\n${t.open}\n\n` + brief(t))); }
  const now = mi(G.y, G.m);
  for (const h of t.help) {
    const k = h.y + '_' + h.m; if (G.trg.helped[k] || now < mi(h.y, h.m)) continue;
    G.trg.helped[k] = 1;
    (h.join || []).forEach(djJoin);
    const gv = h.give || {}; if (gv.money) G.p.money = (G.p.money || 0) + gv.money; if (gv.fame) G.p.fame = (G.p.fame || 0) + gv.fame; if (gv.sta) G.p.sta = Math.min(100, (G.p.sta || 0) + gv.sta);
    const gl = [gv.money ? `재물 +${gv.money}냥` : '', gv.fame ? `명성 +${gv.fame}` : '', gv.sta ? `체력 +${gv.sta}` : ''].filter(Boolean).join(' · ');
    PEND.push(() => sayT(`【${h.t}】\n\n${h.d}` + (gl ? `\n\n${gl}` : '')));
  }
  for (const q of t.q) {
    if (G.trg.done[q.id]) continue;
    const left = mi(q.y, q.m) - now;
    if (left === 1) { try { if (typeof toast === 'function') toast(`하늘의 과제 「${q.t}」 — 한 달 남았다`, 5000); } catch (e) {} }
    if (left <= 0) {
      const ok = status(q).every(s => s.ok); G.trg.done[q.id] = ok ? 'ok' : 'ng';
      if (ok) (q.join || []).forEach(djJoin);
      if (ok) { G.p.fame = (G.p.fame || 0) + REWARD.fame; G.p.money = (G.p.money || 0) + REWARD.money; PEND.push(() => sayT(`【${q.t}】 — 넘겼다\n\n${q.ok}\n\n명성 +${REWARD.fame} · 재물 +${REWARD.money}냥`)); }
      else { pen(q); PEND.push(() => sayT(`【${q.t}】 — 넘기지 못했다\n\n${q.ng}`)); (q.join || []).forEach(djRumorAdd); }
      const nx = t.q.find(x => !G.trg.done[x.id]);
      if (nx) PEND.push(() => sayT(`다음 하늘의 과제\n\n` + brief(t).split('\n\n')[0]));
      break;
    }
  }
}
/* ---- 드라마 재생 (시작 때) ---- */
function playDrama(id) {
  return new Promise(res => {
    const box = document.createElement('div'); box.id = 'dr-film';
    box.style.cssText = 'position:fixed;inset:0;z-index:99998;background:#000;display:flex;align-items:center;justify-content:center';
    box.innerHTML = '<video playsinline style="width:100%;height:100%;object-fit:contain"></video>'
      + '<button style="position:absolute;right:2.5%;bottom:4%;padding:.45em 1em;color:#f1e6cc;background:rgba(20,12,6,.55);border:1px solid rgba(241,230,204,.5);border-radius:6px;cursor:pointer">건너뛰기</button>';
    document.body.appendChild(box);
    const v = box.querySelector('video'); let done = false;
    const end = () => { if (done) return; done = true; try { v.pause(); } catch (e) {} box.remove(); try { if (typeof AUD !== 'undefined' && AUD.on && AUD.want) AUD.bgm(AUD.want, true); } catch (e) {} res(); };
    box.querySelector('button').onclick = end; v.onended = end; v.onerror = end;
    try { if (typeof AUD !== 'undefined' && AUD.cur) AUD.cur.pause(); } catch (e) {}
    const on = typeof AUD === 'undefined' || AUD.on !== false; v.muted = !on; v.volume = on ? 0.95 : 0;
    v.src = 'video/drama/' + id + '.mp4?v=1202'; const p = v.play(); if (p && p.catch) p.catch(() => { v.muted = true; v.play().catch(end); });
  });
}
window.DRAMA1202play = playDrama;
function hook() {
  if (typeof monthly !== 'function' || monthly.__trg) return typeof monthly === 'function';
  const _m = monthly; const w = function () { const r = _m.apply(this, arguments); try { tick(); } catch (e) { console.error('[trg]', e); } return r; };
  w.__trg = 1; window.monthly = w; try { monthly = w; } catch (e) {} return true;
}
setInterval(() => { try { if (T() && !(G.trg && G.trg.shown) && typeof UI !== 'undefined' && UI.mode === 'town') tick(); } catch (e) {} }, 1500);
let n = 0; const iv = setInterval(() => { if (hook() || ++n > 80) clearInterval(iv); }, 200);
window.TRG1202 = { tick, status, playDrama };
})();
