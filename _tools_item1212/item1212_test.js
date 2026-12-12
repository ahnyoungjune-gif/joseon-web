/* item1212 시험: node _tools_item1212/item1212_test.js
   1) 26개 언어 글 키가 모두 있는지
   2) 장터 기본 물건 순서·값이 한국어판과 언어판 25개 모두에서 item1212.js 의 BASE_GOODS 와 같은지(갈래를 순서로 맞추므로)
   3) jsdom 이 있으면(JSDOM=경로 또는 설치돼 있으면) 장터 갈래 탭·약방 도구·빚기·일감 보상을 실제 창 HTML 로 돌려 본다 */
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

/* 3) 창 시험 */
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
    var G={p:{money:1000,goods:{쌀:2},meds:{},techs:['med_1_1'],prods:{}}};
    ${fnLine('openWin')}
    ${fnLine('medWin')}`);
  w.toast = s => toasts.push(s);
  w.run(rd('item1212_txt.js')); w.run(rd('item1212.js'));
  return { w, toasts };
}
{ /* 장터 */
  const { w } = boot('ko');
  const rows = (w.run('window.__g=Object.keys(GOODS)'),w.__g).map(g => `<tr><td>${g}</td><td><button data-b="${g}" data-n="1">사기</button></td></tr>`).join('');
  w.run(`openWin('한성 장터', ${JSON.stringify(`<div class="tscroll"><table class="tbl trade"><tr><th>물품</th></tr>${rows}<tr class="prod"><td>환약<i>신상품</i></td><td><button data-ps="환약">팔기</button></td></tr></table></div>`)})`);
  const d = w.document, tabs = [...d.querySelectorAll('.mkcat1212 button')].map(b => b.dataset.cat1212);
  ok(tabs[0] === 'all' && tabs.includes('mine') && tabs.includes('ore') && tabs.includes('sell') && !tabs.includes('etc'), '장터 갈래 탭: ' + tabs.join(','));
  const vis = () => [...d.querySelectorAll('table.trade tr')].filter(tr => !tr.querySelector('th') && tr.style.display !== 'none').length;
  ok(vis() === 35, '전체 탭: 35줄 보임');
  d.querySelector('[data-cat1212="ore"]').click(); ok(vis() === 7, '광물 탭: 7줄(철·은·구리·금·석탄·유황·석유)');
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
  ok(!!d.querySelector('[data-yt="tab_mold"]') && !d.querySelector('[data-yt="w_still"]'), '약방 도구: 약초학 있으면 타정 틀 사기, 증류법 없으면 증류기는 필요 표시');
  d.querySelector('[data-yt="tab_mold"]').click();
  ok(I.hasTool('tab_mold') && p.money === 700, '타정 틀 사기: 300냥 빠짐');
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
  ok(toasts.length > 0, '알림 ' + toasts.length + '번');
}
{ /* 언어판 이름 */
  const { w } = boot('ja');
  ok(w.ITEM1212.name('w_still') === '西洋式蒸留器', '일본어판 이름: ' + w.ITEM1212.name('w_still'));
}
/* 일감 원고에 쓴 물건 id 가 등록소에 있는지 */
{
  const W = {}; vm.runInNewContext(rd('item1212_txt.js'), { window: W });
  const ids = new Set(); const items = rd('item1212.js').match(/const ITEMS = \{([\s\S]*?)\n\};/)[1]; for (const m of items.matchAll(/^\s*(\w+):\s*\{/gm)) ids.add(m[1]);
  const miss = [];
  for (const f of ['_tools_qsys1209/jobdraft_v2_extra/doctor.json']) { const d = JSON.parse(rd(f)); for (const t of d.templates) for (const o of t.scene.opts) for (const id of [...(o.tool || []), ...Object.keys(o.give || {})]) if (!ids.has(id)) miss.push(t.id + ':' + id); }
  ok(!miss.length, '일감 원고의 tool·give id 가 모두 등록소에 있음' + (miss.length ? ' — 없음: ' + miss.join(',') : ''));
}
console.log(fail ? `\n${fail}개 실패` : '\n모두 통과'); process.exit(fail ? 1 : 0);
