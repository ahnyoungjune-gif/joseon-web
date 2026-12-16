/* item1212 시험: node _tools_item1212/item1212_test.js
   1) 26개 언어 글 키가 모두 있는지
   2) 장터 기본 물건 순서·값이 한국어판과 언어판 25개 모두에서 item1212.js 의 BASE_GOODS 와 같은지(갈래를 순서로 맞추므로)
   3) 파는 곳 기본 규칙: 새 물건 kind·발명품 기술 id·장터 갈래가 모두 정해진 값인지
   4) jsdom 이 있으면(JSDOM=경로 또는 설치돼 있으면) 장터 갈래 탭·약방 도구·빚기·일감 보상을 실제 창 HTML 로 돌려 본다 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const WEB = path.join(__dirname, '..');
const rd = f => fs.readFileSync(path.join(WEB, f), 'utf8');
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };

/* 1) 글 */
const LANGS = ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar', 'hi', 'ms', 'nl', 'sv', 'cs', 'hu', 'fil', 'ro'];
const W0 = {}; vm.runInNewContext(rd('item1212_txt.js'), { window: W0 });
const T = W0.ITEM1212_TX, KEYS = Object.keys(T.ko);
ok(LANGS.every(l => T[l] && KEYS.every(k => typeof T[l][k] === 'string' && T[l][k].trim())), `글 키 ${KEYS.length}개 × ${LANGS.length}개 언어 모두 있음`);

/* 2) 장터 물건 순서 */
const BASE = eval(rd('item1212.js').match(/const BASE_GOODS = (\[[\s\S]*?\]);/)[1]);
function goodsOf(src) { const out = []; const m = src.match(/const GOODS=(\{[^}]*\})/); if (m) out.push(...Object.entries(eval('(' + m[1] + ')'))); for (const mm of src.matchAll(/Object\.assign\(GOODS,(\{[^}]*\})\)/g)) out.push(...Object.entries(eval('(' + mm[1] + ')'))); return out; }
const ko = [...goodsOf(rd('data.js')), ...goodsOf(rd('explore.js')), ...goodsOf(rd('world.js'))];
ok(BASE.length === ko.length && BASE.every((b, i) => b[0] === ko[i][0] && b[1] === ko[i][1]), `한국어판 장터 물건 ${ko.length}개 순서·값 맞음`);
const bad = [];
for (const l of LANGS.slice(1)) { const g = goodsOf(rd(`game_${l}.js`)); if (g.length !== BASE.length || BASE.some((b, i) => g[i][1] !== b[1])) bad.push(l); }
ok(!bad.length, `언어판 25개 장터 물건 순서·값 맞음${bad.length ? ' — 어긋남: ' + bad.join(',') : ''}`);

/* 3) 파는 곳 기본 규칙(약 → 약방 · 기계·도구 → 공방 · 무기 → 대장간 · 나머지 → 장터) */
{
  const src = rd('item1212.js'), grab = re => eval('(' + src.match(re)[1] + ')');
  const SHOPS = grab(/const SHOPS = (\[[^\]]*\]);/), KIND = grab(/const KIND_SHOP = (\{[^}]*\});/), LANE = grab(/const LANE_SHOP = (\{[^}]*\});/), PS = grab(/const PROD_SHOP = (\{[\s\S]*?\n\});/);
  const CATS = grab(/const CAT_ORDER = (\[[^\]]*\]);/);
  const kinds = [...src.match(/const ITEMS = \{([\s\S]*?)\n\};/)[1].matchAll(/kind: '(\w+)'/g)].map(m => m[1]);
  const MW = {}; vm.runInNewContext(rd('item1212_more.js'), { window: MW }); const MORE = MW.ITEM1212_MORE;
  const sections = Object.keys(MORE).filter(k => Object.keys(MORE[k]).length);
  ok(sections.every(k => k === 'good' || KIND[k]), `item1212_more.js 표 이름이 good 또는 파는 곳이 정해진 종류: ${sections.join(',')}`);
  for (const k of sections) if (k !== 'good') for (const id of Object.keys(MORE[k])) kinds.push(k);
  const bad2 = Object.entries(MORE.good || {}).filter(([, d]) => !CATS.includes(d.cat) || d.cat === 'etc' || !(d.price > 0)).map(([id]) => id);
  ok(!bad2.length, `장터 새 물건 ${Object.keys(MORE.good || {}).length}개 모두 갈래·값 있음${bad2.length ? ' — 없음: ' + bad2.join(',') : ''}`);
  const allIds = [...Object.keys(MORE.good || {}), ...sections.filter(k => k !== 'good').flatMap(k => Object.keys(MORE[k]))];
  const noName = allIds.filter(id => !T.ko['it_' + id]);
  ok(!noName.length, `새 물건 ${allIds.length}개 모두 이름 글 있음${noName.length ? ' — 없음: ' + noName.join(',') : ''}`);
  const MORE_REQ = sections.filter(k => k !== 'good').flatMap(k => Object.values(MORE[k]).map(d => d.req).filter(Boolean));
  ok(kinds.length && kinds.every(k => SHOPS.includes(KIND[k])), `새 물건 ${kinds.length}개 모두 kind 로 파는 곳이 정해짐(${[...new Set(kinds)].join(',')})`);
  ok(Object.values(KIND).concat(Object.values(LANE), Object.values(PS)).every(v => SHOPS.includes(v)), '파는 곳 값은 약방·공방·대장간·장터 중 하나');
  ok(BASE.every(b => CATS.includes(b[2]) && b[2] !== 'etc'), `장터 기본 물건 ${BASE.length}개 모두 갈래가 있음`);
  /* 발명품 기술 id 목록(techs.js 의 갈래×시대 자동 id + 이름 붙은 기술) */
  const t = rd('techs.js'), TF = eval(t.slice(t.indexOf('const TFIELDS=') + 14, t.indexOf('];', t.indexOf('const TFIELDS=')) + 1));
  const gs = t.indexOf('const GEN_PROD='), GP = eval('(' + t.slice(gs + 15, t.indexOf('};', gs) + 1) + ')');
  const ids = new Set();
  for (const [f, , s] of TF) s.split('|').forEach((tier, ei) => tier.split(',').forEach((c, j) => { if (GP[c]) ids.add(`${f}_${ei + 1}_${j}`); }));
  for (const f of ['techs.js', 'data.js', 'arms.js', 'infra.js', 'navy.js']) { try { for (const m of rd(f).matchAll(/\bid:'(\w+)'[^{}]*?prod:\{n:/g)) ids.add(m[1]); } catch (e) {} }
  const allTech = new Set(ids); for (const [f, , s] of TF) s.split('|').forEach((tier, ei) => tier.split(',').forEach((c, j) => allTech.add(`${f}_${ei + 1}_${j}`)));
  for (const m of t.matchAll(/\bid:'(\w+)'/g)) allTech.add(m[1]);
  const badReq = MORE_REQ.filter(r => !allTech.has(r));
  ok(!badReq.length, `새 도구의 먼저 끝낼 기술 id 가 모두 있음${badReq.length ? ' — 없음: ' + badReq.join(',') : ''}`);
  const ghost = Object.keys(PS).filter(id => !ids.has(id));
  ok(!ghost.length, `PROD_SHOP 기술 id ${Object.keys(PS).length}개 모두 실제 발명품 기술${ghost.length ? ' — 없음: ' + ghost.join(',') : ''}`);
  const fields = TF.map(x => x[0]); ok(Object.keys(LANE).every(l => fields.includes(l)), 'LANE_SHOP 갈래가 모두 실제 기술 갈래: ' + Object.keys(LANE).join(','));
}

/* 4) 창 시험 */
let JSDOM = null; try { JSDOM = require(process.env.JSDOM || 'jsdom').JSDOM; } catch (e) {}
if (!JSDOM) { console.log('SKIP 창 시험(jsdom 없음: JSDOM=<jsdom 경로> 로 돌리면 함)'); process.exit(fail ? 1 : 0); }

const game = rd('game.js').split('\n');
const fnLine = name => game.find(l => l.startsWith(`function ${name}(`));
function boot(lang) {
  const { VirtualConsole } = require(process.env.JSDOM || 'jsdom'); const vc = new VirtualConsole();
  vc.on('jsdomError', e => { console.log('FAIL 스크립트 오류', e.message); fail++; });
  const dom = new JSDOM('<!doctype html><html><head></head><body><div id="win" hidden></div></body></html>', { runScripts: 'dangerously', virtualConsole: vc });
  const w = dom.window;
  /* 브라우저처럼 <script> 로 넣어야 const 가 다른 스크립트와 함께 보인다 */
  w.run = code => { const sc = w.document.createElement('script'); sc.textContent = code; w.document.body.appendChild(sc); };
  const toasts = [];
  w.run(`var LANG=${JSON.stringify(lang)};const $=s=>document.querySelector(s);function closeWin(){}function fmt(n){return String(n);}function refresh(){}function sfx(){}function grow(){}
    const GOODS={쌀:20,소금:15,인삼:150,비단:120,면포:30,한지:25,철:40,목재:15,건어물:25,모피:90,도자기:80,차:60,은:200,구리:70,약재:50,말:300,고기:45,달걀:6,꿀:70,담배:55,과일:30};
    Object.assign(GOODS,{금:600,석탄:30,유황:60,석유:120,진주:300});Object.assign(GOODS,{향신료:160,커피:80,설탕:50,모직:90,상아:350,보석:800,포도주:120});GOODS['장작']=6;window.GOODS_CAT={장작:'mat'};
    const MEDS=[{id:'ssang',n:'쌍화탕',hp:30,p:30}];const TECH={chem_1_2:{n:'증류법'},med_1_1:{n:'약초학'}};
    var G={p:{money:1000,goods:{쌀:2},meds:{},techs:['med_1_1'],prods:{},city:0,fame:0},cities:[{}]};
    const TECHS=[{id:'med_2_0',lane:'med',prod:{n:'환약'}},{id:'craft_6_0',lane:'craft',prod:{n:'톱니바퀴'}},{id:'mil_2_0',lane:'mil',prod:{n:'화차'}},{id:'cul_1_0',lane:'cul',prod:{n:'부채'}}];
    function prodPrice(c,t){return 100;}const _pr={};function press(c,k){return _pr[k]||0;}function addPress(c,k,n){_pr[k]=(_pr[k]||0)+n;}
    function craftWin(c,home){openWin(home?'자택 · 소규모 제작':'공방 · 제조','<table class="tbl"><tr><td><button data-c="x">만들기</button></td></tr></table>');}
    function shopWin(shop){openWin(shop==='smith'?'공방 · 무기·갑옷':'포목점','<table class="tbl"><tr><td>칼</td></tr></table>');}
    ${fnLine('openWin')}
    ${fnLine('medWin')}`);
  w.toast = s => toasts.push(s);
  w.run(rd('item1212_txt.js')); w.run(rd('item1212_more.js')); w.run(rd('item1212.js'));
  return { w, toasts };
}
{ /* 장터 */
  const { w } = boot('ko');
  const rows = (w.run('window.__g=Object.keys(GOODS)'),w.__g).map(g => `<tr><td>${g}</td><td><button data-b="${g}" data-n="1">사기</button></td></tr>`).join('');
  w.run(`openWin('한성 장터', ${JSON.stringify(`<div class="tscroll"><table class="tbl trade"><tr><th>물품</th></tr>${rows}${['환약', '톱니바퀴', '화차', '부채'].map(n => `<tr class="prod"><td>${n}<i>신상품</i></td><td><button data-ps="${n}">팔기</button></td></tr>`).join('')}</table></div>`)})`);
  const d = w.document, tabs = [...d.querySelectorAll('.mkcat1212 button')].map(b => b.dataset.cat1212);
  ok(tabs[0] === 'all' && tabs.includes('mine') && tabs.includes('ore') && tabs.includes('book') && tabs.includes('doc') && tabs.includes('sell') && !tabs.includes('etc'), '장터 갈래 탭: ' + tabs.join(','));
  const NG = Object.keys(w.ITEM1212.more.good).length, ALL = 34 + NG;
  const vis = () => [...d.querySelectorAll('table.trade tr')].filter(tr => !tr.querySelector('th') && tr.style.display !== 'none').length;
  const ps = [...d.querySelectorAll('[data-ps]')].map(b => b.dataset.ps);
  ok(ps.join() === '부채', '장터 팔기: 약(환약)·기계(톱니바퀴)·무기(화차) 발명품은 빠지고 부채만 남음 — ' + ps.join());
  ok(vis() === ALL + 1, `전체 탭: ${ALL + 1}줄 보임`);
  const NHERB = Object.values(w.ITEM1212.more.good).filter(d => d.cat === 'herb').length, NBOOK = Object.values(w.ITEM1212.more.good).filter(d => d.cat === 'book').length;
  d.querySelector('[data-cat1212="herb"]').click(); ok(vis() === 2 + NHERB, `약재 탭: 인삼·약재 + 새 약재 ${NHERB} = ${vis()}줄`);
  d.querySelector('[data-cat1212="book"]').click(); ok(vis() === NBOOK, `책 탭: ${vis()}줄`);
  const NDOC = Object.values(w.ITEM1212.more.good).filter(d => d.cat === 'doc').length;
  d.querySelector('[data-cat1212="doc"]').click(); ok(NDOC >= 10 && vis() === NDOC, `문서 탭(장면 속 기록): ${vis()}줄`);
  d.querySelector('[data-cat1212="ore"]').click(); { const NORE = Object.values(w.ITEM1212.more.good).filter(d => d.cat === 'ore').length; ok(vis() === 7 + NORE, `광물 탭: 기본 7줄(철·은·구리·금·석탄·유황·석유) + 새 ${NORE}`); }
  d.querySelector('[data-cat1212="mine"]').click(); ok(vis() === 2, '내 짐 탭: 쌀 + 팔 것 1줄');
  w.run(`openWin('한성 장터', ${JSON.stringify(`<div class="tscroll"><table class="tbl trade"><tr><th>x</th></tr>${rows}</table></div>`)})`);
  ok(d.querySelector('.mkcat1212 button.on').dataset.cat1212 === 'mine', '다시 그려도 고른 탭이 남음');
  w.run(`addGood1212('청진기',90,'herb');addGood1212('이상한 것',9,'nokey');GOODS['낯선 물건']=5`);
  const rows2 = (w.run('window.__g=Object.keys(GOODS)'),w.__g).map(g => `<tr><td>${g}</td><td><button data-b="${g}">사기</button></td></tr>`).join('');
  w.run(`openWin('한성 장터', ${JSON.stringify(`<div class="tscroll"><table class="tbl trade"><tr><th>x</th></tr>${rows2}</table></div>`)})`);
  const t2 = [...d.querySelectorAll('.mkcat1212 button')].map(b => b.dataset.cat1212);
  ok(t2.includes('etc'), '갈래 없는 새 물건은 기타 탭으로: ' + t2.join(','));
}
{ /* 약방 · 빚기 · 일감 보상 */
  const { w, toasts } = boot('ko'), d = w.document, I = w.ITEM1212, p = w.G.p;
  w.run('medWin()');
  const medIds = [...d.querySelectorAll('.win-body > table.tbl button[data-m]')].map(b => b.dataset.m);
  ok(medIds.includes('tang') && !medIds.includes('hwan_s') && !medIds.includes('jocheong'), '약방: 탕약은 팔고, 환약·조청 물약은 안 팖');
  ok(medIds.includes('gongjindan') && medIds.includes('yakcheop') && medIds.length === 2 + Object.keys(I.more.med).length, `약방: 글에 나온 약 ${Object.keys(I.more.med).length}개도 팖(모두 ${medIds.length}줄)`);
  ok(!d.querySelector('[data-yt]'), '약방에서는 도구를 팔지 않음');
  w.run('craftWin({},true)'); ok(!d.querySelector('.yb1212'), '자택 소규모 제작 창에는 가게 표 없음');
  w.run('craftWin({})');
  ok(!!d.querySelector('[data-yt="tab_mold"]') && !d.querySelector('[data-yt="w_still"]'), '공방 도구: 약초학 있으면 타정 틀 사기, 증류법 없으면 증류기는 필요 표시');
  ok(!!d.querySelector('[data-yt="jeoul"]') && !d.querySelector('[data-yt="cheongjingi"]') && d.querySelectorAll('.yb1212 > table tr').length === 2 + Object.keys(I.more.tool).length, `공방: 글에 나온 도구 ${Object.keys(I.more.tool).length}개도 있음(저울은 사기, 청진기는 기술 필요)`);
  const NP = Object.keys(I.more.prop).length;
  ok(d.querySelectorAll('.yb1212 details.yp1212 tr').length === NP && !!d.querySelector('[data-yt="bitjaru"]') && !!d.querySelector('[data-yt="hangari"]'), `공방 살림·소품: 배경 소품 ${NP}개(빗자루·항아리 등) 사기`);
  { const m0 = p.money; d.querySelector('[data-yt="bitjaru"]').click(); ok(I.hasTool('bitjaru') && p.money === m0 - 3, '공방에서 빗자루 사기: 3냥'); p.money = m0; w.run('craftWin({})'); }
  d.querySelector('[data-yt="tab_mold"]').click();
  ok(I.hasTool('tab_mold') && p.money === 700, '공방에서 타정 틀 사기: 300냥 빠짐');
  ok(d.querySelector('.win-title span').textContent === '공방 · 제조' && !!d.querySelector('.yb1212 .tag'), '사고 나면 공방 창이 다시 그려져 가진 것 표시');
  p.meds.tang = 1; w.run('medWin()');
  d.querySelector('[data-yk="0"]').click();
  ok(p.meds.tang === 0 && p.meds.hwan_s === 2, '빚기: 탕약 1 → 소형 환약 2');
  ok(I.make(I.recipes[1]) === false, '조청 물약: 증류기 없으면 못 빚음');
  p.techs.push('chem_1_2'); p.meds.tang = 1; I.buyTool('w_still');
  ok(I.make(I.recipes[1]) === true && p.meds.jocheong === 1 && (p.goods['쌀'] || 0) === 1, '조청 물약: 탕약 1 + 쌀 1 → 1');
  ok(Math.abs(I.toolBonus(['w_still', 'tab_mold']) - 0.2) < 1e-9, '일감 도구 덧셈: 둘 다 있으면 +0.2');
  const g = I.give({ hwan_s: 3, jocheong: 2, nope: 1 });
  ok(p.meds.hwan_s === 5 && p.meds.jocheong === 3 && /소형 환약 ×3/.test(g), '일감 보상 글: ' + g);
  const m = (w.run('window.__m=MEDS'),w.__m).find(x => x.id === 'jocheong');
  ok(m && m.hp === 40, '조청 물약은 MEDS 에 있어 소지품에서 먹을 수 있음');
  const g2 = I.give({ gamcho: 2, donguibogam: 1 });
  ok(p.goods['감초'] === 2 && p.goods['동의보감'] === 1 && /감초 ×2/.test(g2), '일감 보상으로 장터 물건도 줌: ' + g2);
  ok((I.find('약초 도감') || {}).id === 'boncho' && (I.find('인삼') || {}).kind === 'good' && I.find('없는 물건') === null, '한국어 이름·다른 이름으로 물건 찾기');
  /* 발명품은 종류별 가게에서 판다 */
  Object.assign(p.prods, { 환약: 3, 톱니바퀴: 2, 화차: 1, 부채: 1 });
  const sells = () => [...d.querySelectorAll('[data-ys]')].map(b => b.dataset.ys).filter((x, i, a) => a.indexOf(x) === i).join();
  w.run('medWin()'); ok(sells() === '환약', '약방 팔기: 환약만 — ' + sells());
  const m0 = p.money; d.querySelector('[data-ys="환약"][data-n="1"]').click();
  ok(p.prods['환약'] === 2 && p.money === m0 + 100 && p.fame === 1, '약방에서 환약 1개 팔기: +100냥 · 이름 +1');
  w.run('craftWin({})'); ok(sells() === '톱니바퀴', '공방 팔기: 톱니바퀴만 — ' + sells());
  w.run(`shopWin('smith')`); ok(!!d.querySelector('[data-yt="hwasal"]') && !d.querySelector('[data-yt="bitjaru"]'), '대장간: 화살 등 무기를 팔고 소품은 안 팖');
  ok(sells() === '화차' && d.querySelector('.win-title span').textContent === '대장간', '대장간 창 이름 · 팔기: 화차만 — ' + sells());
  w.run(`shopWin('cloth')`); ok(!d.querySelector('.yb1212'), '포목점에는 가게 표 없음');
  w.run('medWin()'); ok(!d.querySelector('[data-yt]') && sells() === '환약', '다른 창 갔다 와도 약방은 약방');
  ok(toasts.length > 0, '알림 ' + toasts.length + '번');
}
{ /* 언어판 이름 */
  const { w } = boot('ja');
  ok(w.ITEM1212.name('w_still') === '西洋式蒸留器', '일본어판 이름: ' + w.ITEM1212.name('w_still'));
  const G2 = (w.run('window.__g=GOODS'), w.__g);
  ok(G2['甘草'] === 30 && w.GOODS_CAT['甘草'] === 'herb' && w.ITEM1212.goodName('gamcho') === '甘草', '일본어판 장터에 甘草(감초)가 약재로 들어감');
}
/* 의사 일감 2차(dc101~dc210) 글에 나오는 물건이 모두 게임에 있는지 (dc_named.json: 장마다 이름) */
{
  const { w } = boot('ko'), I = w.ITEM1212;
  const meds = (w.run('window.__m=MEDS.map(m=>m.n)'), w.__m);
  const extra = new Set(JSON.parse(rd('_tools_item1212/dc_named.json')).already || []);
  const L = JSON.parse(rd('_tools_item1212/dc_named.json')).need, miss = [];
  for (const [ch, names] of Object.entries(L)) { const m = names.filter(n => !I.find(n) && !meds.includes(n) && !extra.has(n)); if (m.length) miss.push(ch + ': ' + m.join(',')); ok(!m.length, `${ch} 글에 나오는 물건 ${names.length}개 모두 게임에 있음${m.length ? ' — 없음: ' + m.join(',') : ''}`); }
}
/* 이순신 구국영웅전(yss1213) 100 퀘스트 글에 나오는 물건이 모두 게임에 있는지 (yss_named.json) */
{
  const { w } = boot('ko'), I = w.ITEM1212;
  const meds = (w.run('window.__m=MEDS.map(m=>m.n)'), w.__m), J = JSON.parse(rd('_tools_item1212/yss_named.json'));
  const tsrc = rd('techs.js') + rd('data.js') + rd('arms.js'), prods = [...tsrc.matchAll(/prod:\{n:'([^']+)'/g), ...tsrc.matchAll(/\bprod:'([^']+)'/g)].map(m => m[1]);
  for (const nm of ['GEN_PROD', 'CORE_PROD']) { const i = tsrc.indexOf('const ' + nm + '='); if (i >= 0) for (const m of tsrc.slice(i, tsrc.indexOf('};', i)).matchAll(/:\s*'([^']+)'/g)) prods.push(m[1]); }
  const eqs = [...rd('data.js').slice(rd('data.js').indexOf('const EQUIPS=')).split('];')[0].matchAll(/\bn:'([^']+)'/g)].map(m => m[1]);
  const extra = new Set([...(J.already || []), ...prods, ...eqs]), same = J.same || {};
  for (const [a, b] of Object.entries(same)) ok(!!I.find(b) || extra.has(b), `이순신 글 「${a}」 = 게임의 「${b}」 있음`);
  for (const [ch, names] of Object.entries(J.need)) { const m = names.map(n => same[n] || n).filter(n => !I.find(n) && !meds.includes(n) && !extra.has(n)); ok(!m.length, `이순신 ${ch} 글에 나오는 물건 ${names.length}개 모두 게임에 있음` + (m.length ? ' — 없음: ' + m.join(',') : '')); }
  const nameOf = id => (I.name ? I.name(id) : id);
  const shop = { hwapo: 'weapon', sochong: 'weapon', girwe: 'weapon', gokshik: 'good', yangbok: 'good', gigidoseol: 'good' };
  const MW3 = {}; vm.runInNewContext(rd('item1212_more.js'), { window: MW3 });
  ok(Object.entries(shop).every(([id, k]) => MW3.ITEM1212_MORE[k][id]), '이순신 물건: 무기는 대장간, 옷감·곡식·책은 장터 표에 있음');
}
/* 일감 원고에 쓴 물건 id 가 등록소에 있는지 */
{
  const W = {}; vm.runInNewContext(rd('item1212_txt.js'), { window: W });
  const ids = new Set(); const items = rd('item1212.js').match(/const ITEMS = \{([\s\S]*?)\n\};/)[1]; for (const m of items.matchAll(/^\s*(\w+):\s*\{/gm)) ids.add(m[1]);
  const MW2 = {}; vm.runInNewContext(rd('item1212_more.js'), { window: MW2 }); for (const tbl of Object.values(MW2.ITEM1212_MORE)) for (const id of Object.keys(tbl)) ids.add(id);
  const miss = [];
  for (const f of ['_tools_qsys1209/jobdraft_v2_extra/doctor.json']) { const d = JSON.parse(rd(f)); for (const t of d.templates) for (const o of t.scene.opts) for (const id of [...(o.tool || []), ...Object.keys(o.give || {})]) if (!ids.has(id)) miss.push(t.id + ':' + id); }
  ok(!miss.length, '일감 원고의 tool·give id 가 모두 등록소에 있음' + (miss.length ? ' — 없음: ' + miss.join(',') : ''));
}
console.log(fail ? `\n${fail}개 실패` : '\n모두 통과'); process.exit(fail ? 1 : 0);
