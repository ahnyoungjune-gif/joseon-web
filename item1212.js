/* item1212.js (2026-12-12) — 새 물건 등록소 · 파는 곳 나누기 · 약방 빚기 · 장터 갈래
   ■ 기본 규칙(오너 12/12): 물건은 종류에 따라 파는 곳이 정해진다. 새 물건도 이 규칙을 따른다(시험 item1212_test.js 가 확인).
      약 → 약방 · 기계·도구 → 공방 · 무기 → 대장간 · 나머지 → 장터(갈래 탭).
      - 새 물건(ITEMS): kind 로 정한다. med=약방, tool=공방, weapon=대장간. 다른 kind 는 시험에서 실패.
      - 발명품(기술의 prod): 기술 갈래(lane)로 정하고(med=약방, mil=대장간, eng·phys=공방, 나머지=장터), 어긋나는 것은 PROD_SHOP 에 기술 id 로 적는다.
      - 장터 물건(GOODS): 모두 장터. GOODS_CAT[이름]=갈래 키로 탭이 정해진다. 인삼·약재 같은 날 약재는 고을마다 나는 교역품이라 장터에 둔다.
      - 무기·갑옷 장비(EQUIPS)는 원래대로 shop:'smith' → 대장간.
   1) 새 물건(약·도구)은 ITEMS 표에 한 줄씩. 이름은 item1212_txt.js 의 it_<id>.
      약은 MEDS 에 붙어 소지품에서 먹을 수 있고, made:1 인 약은 약방에서 팔지 않고 빚어서만 얻는다.
      도구는 공방에서 한 번 사 두면 계속 쓴다(G.p.tools1212). req 는 먼저 끝내야 하는 기술 id.
   2) 약 빚기는 RECIPES 표. 재료(약·장터 물건)와 도구가 있으면 약방에서 빚는다.
   3) 일감 보상: 선택지에 "give":{"<id>":개수} → 성공하면 그 물건. "tool":["<id>"] → 가진 도구만큼 성공 확률 +.
   4) 장터 갈래 키: food 먹거리 · herb 약재 · cloth 옷감 · ore 광물 · mat 자재 · gem 보물 · lux 기호품 · beast 가축.
      새 장터 물건은 addGood1212(이름, 값, 갈래). 갈래가 없거나 모르는 키면 '기타' 탭. 물건이 없는 탭은 안 보인다. */
(function () {
'use strict';
if (typeof window === 'undefined') return;

/* ---- 숫자 ---- */
const TOOL_BONUS = 0.10;        // 일감에서 도구 하나를 가졌을 때 성공 확률 덧셈
const TOOL_BONUS_MAX = 0.20;    // 도구가 여럿이어도 이만큼까지
const CRA_GROW_MAKE = 0.2;      // 약 한 번 빚을 때 제조 능력치 오름

/* ---- 새 물건 표 ---- */
const ITEMS = {
  tang:     { kind: 'med', hp: 20, price: 15 },               // 쓰디쓴 탕약: 약방에서 사는 기본 달임약, 빚기의 재료
  hwan_s:   { kind: 'med', hp: 15, price: 12, made: 1 },      // 소형 환약: 탕약 1 → 2알 (모두 체력 30)
  jocheong: { kind: 'med', hp: 40, price: 35, made: 1 },      // 조청 물약: 탕약 1 + 쌀 1 → 1병
  w_still:  { kind: 'tool', price: 600, req: 'chem_1_2' },    // 서양식 증류기 (기술: 증류법)
  tab_mold: { kind: 'tool', price: 300, req: 'med_1_1' },     // 타정 틀 (기술: 약초학)
};
/* 빚기: meds = 소모하는 약, goods = 소모하는 장터 물건(한국어 이름, 장터 갈래 표로 언어별 이름을 찾는다) */
const RECIPES = [
  { out: 'hwan_s',   n: 2, tool: 'tab_mold', meds: { tang: 1 } },
  { out: 'jocheong', n: 1, tool: 'w_still',  meds: { tang: 1 }, goods: { '쌀': 1 } },
];

/* ---- 장터 기본 물건 갈래: GOODS 에 들어간 순서(data.js 21 · explore.js 5 · world.js 7) 그대로.
   언어판 game_xx.js 도 같은 순서로 이름만 바뀌어 있어(시험 item1212_test.js 가 확인), 순서로 이름을 맞춘다. 값으로 한 번 더 확인. ---- */
const BASE_GOODS = [
  ['쌀', 20, 'food'], ['소금', 15, 'food'], ['인삼', 150, 'herb'], ['비단', 120, 'cloth'], ['면포', 30, 'cloth'], ['한지', 25, 'mat'],
  ['철', 40, 'ore'], ['목재', 15, 'mat'], ['건어물', 25, 'food'], ['모피', 90, 'cloth'], ['도자기', 80, 'gem'], ['차', 60, 'lux'],
  ['은', 200, 'ore'], ['구리', 70, 'ore'], ['약재', 50, 'herb'], ['말', 300, 'beast'], ['고기', 45, 'food'], ['달걀', 6, 'food'],
  ['꿀', 70, 'food'], ['담배', 55, 'lux'], ['과일', 30, 'food'],
  ['금', 600, 'ore'], ['석탄', 30, 'ore'], ['유황', 60, 'ore'], ['석유', 120, 'ore'], ['진주', 300, 'gem'],
  ['향신료', 160, 'lux'], ['커피', 80, 'lux'], ['설탕', 50, 'food'], ['모직', 90, 'cloth'], ['상아', 350, 'gem'], ['보석', 800, 'gem'], ['포도주', 120, 'lux'],
];
/* 탭 순서. 'mine'(내 짐)·'sell'(팔 것: 신상품·사냥감)·'etc'(갈래 없는 물건)는 저절로 붙는다 */
const CAT_ORDER = ['food', 'herb', 'cloth', 'ore', 'mat', 'gem', 'lux', 'beast', 'book', 'doc', 'etc'];

/* ---- 파는 곳 (기본 규칙) ---- */
const SHOPS = ['pharmacy', 'workshop', 'smith', 'market'];
const KIND_SHOP = { med: 'pharmacy', tool: 'workshop', prop: 'workshop', weapon: 'smith' };   // prop = 배경 소품(살림·소품)
const LANE_SHOP = { med: 'pharmacy', mil: 'smith', eng: 'workshop', phys: 'workshop' };
/* 기술 갈래만으로 맞지 않는 발명품(기술 id → 파는 곳) */
const PROD_SHOP = {
  // 기계·도구 → 공방
  agri_5_1: 'workshop', agri_6_0: 'workshop', agri_7_0: 'workshop', agri_8_2: 'workshop',   // 개량 쟁기·탈곡기·트랙터·수경 재배기
  bio_2_0: 'workshop', craft_3_1: 'workshop', craft_4_0: 'workshop', craft_5_2: 'workshop', // 현미경·돋보기·태엽 인형·나사
  craft_6_0: 'workshop', craft_6_1: 'workshop', craft_6_2: 'workshop', craft_7_0: 'workshop', // 톱니바퀴·쌍안경·사진기·전자 부품
  craft_8_1: 'workshop', craft_8_2: 'workshop', sea_2_1: 'workshop', sea_7_1: 'workshop',   // 반도체 칩·3D 프린터·나침반·음파 탐지기
  arch_6_1: 'workshop', cul_5_2: 'workshop', cul_6_1: 'workshop',                           // 보일러·라디오·텔레비전
  glass: 'workshop', clock: 'workshop', smallengine: 'workshop',                            // 안경·시계·소형 엔진
  // 약 → 약방
  animal_5_1: 'pharmacy', bio_5_2: 'pharmacy', distill: 'pharmacy', penicillin: 'pharmacy',  // 가축 백신·영양제·소독주정·페니실린
  // 무기 → 대장간
  chem_3_2: 'smith', chem_6_0: 'smith', sea_6_0: 'smith', sea_6_1: 'smith',                 // 화약·다이너마이트·어뢰·잠수함
  spg: 'smith', marines: 'smith', drone: 'smith', netgun: 'smith', heli: 'smith', crossbow: 'smith',
  // 재료라서 장터
  furnace: 'market',                                                                         // 강철
};
function prodShop(t) { if (!t) return 'market'; return PROD_SHOP[t.id] || LANE_SHOP[t.lane] || 'market'; }
/* 글에 나오는 물건 표(item1212_more.js): 약·도구·무기는 ITEMS 로, 장터 물건(good)은 GOODS 로 들어간다 */
const MORE = window.ITEM1212_MORE || {};
for (const kind of Object.keys(KIND_SHOP)) for (const [id, d] of Object.entries(MORE[kind] || {})) if (!ITEMS[id]) ITEMS[id] = Object.assign({}, d, { kind });
const MORE_GOOD = MORE.good || {};
const itemShop = id => KIND_SHOP[(ITEMS[id] || {}).kind] || null;

/* ---- 글 ---- */
const lang = () => { try { return typeof TJ_LANG1210 === 'object' ? TJ_LANG1210.cur() : (window.LANG || 'ko'); } catch (e) { return 'ko'; } };
function tx(k) { const T = window.ITEM1212_TX || {}, L = T[lang()] || {}; return L[k] != null ? L[k] : (T.en && T.en[k] != null ? T.en[k] : ((T.ko && T.ko[k]) || k)); }
const nameOf = id => tx('it_' + id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---- 장터 물건 이름 맞추기 · 갈래 칸 ---- */
const GOODS_CAT = window.GOODS_CAT = window.GOODS_CAT || {};
const KO2LOCAL = {};   // 한국어 물건 이름 → 지금 언어의 GOODS 이름
function seedGoodsCat() {
  if (typeof GOODS === 'undefined') return;
  const keys = Object.keys(GOODS);
  BASE_GOODS.forEach(([ko, price, cat], i) => {
    const k = keys[i];
    if (k == null || GOODS[k] !== price) return;             // 순서나 값이 어긋나면 손대지 않는다(→ '기타')
    KO2LOCAL[ko] = k;
    if (!GOODS_CAT[k]) GOODS_CAT[k] = cat;
  });
}
/* 새 장터 물건을 넣는 길: 값과 갈래를 함께 */
/* 표에 있는 장터 물건을 이 언어 이름으로 GOODS 에 넣는다 */
const koOf = id => ((window.ITEM1212_TX || {}).ko || {})['it_' + id] || id;
const GOOD_LOCAL = {};   // id → 이 언어 이름
function seedMoreGoods() {
  if (typeof GOODS === 'undefined') return;
  for (const [id, d] of Object.entries(MORE_GOOD)) {
    const local = nameOf(id); GOOD_LOCAL[id] = local; KO2LOCAL[koOf(id)] = local;
    if (GOODS[local] == null) GOODS[local] = +d.price || 1;
    if (!GOODS_CAT[local]) GOODS_CAT[local] = d.cat;
  }
}
window.addGood1212 = function (name, price, cat) {
  if (typeof GOODS === 'undefined' || !name) return;
  if (GOODS[name] == null) GOODS[name] = +price || 1;
  if (cat) GOODS_CAT[name] = cat;
};
const catOf = name => (CAT_ORDER.includes(GOODS_CAT[name]) ? GOODS_CAT[name] : 'etc');   // 모르는 갈래 키는 '기타'로

/* ---- 플레이어 상태 ---- */
const P = () => (window.G && G.p) || null;
function tools() { const p = P(); if (!p) return {}; if (!p.tools1212 || typeof p.tools1212 !== 'object') p.tools1212 = {}; return p.tools1212; }
const hasTool = id => !!tools()[id];
const knows = tech => { const p = P(); return !tech || !!(p && Array.isArray(p.techs) && p.techs.includes(tech)); };
const city = () => { try { return G.cities[G.p.city]; } catch (e) { return null; } };
const prodTech = name => { try { return (typeof TECHS !== 'undefined' && TECHS.find(x => x.prod && x.prod.n === name)) || null; } catch (e) { return null; } };
const techName = id => { try { return (typeof TECH !== 'undefined' && TECH[id] && TECH[id].n) || id; } catch (e) { return id; } };

/* 약을 MEDS 에 붙인다(언어별 이름). useMed·invWin 이 MEDS 로 찾으므로 그대로 먹을 수 있다 */
function addMeds() {
  if (typeof MEDS === 'undefined' || !Array.isArray(MEDS)) return;
  for (const [id, d] of Object.entries(ITEMS)) {
    if (d.kind !== 'med' || MEDS.some(m => m.id === id)) continue;
    MEDS.push(Object.assign({ id, n: nameOf(id), hp: d.hp, p: d.price, made1212: d.made ? 1 : 0 }, d.max ? { max: d.max } : {}));
  }
}

/* ---- 빚기 ---- */
function recipeShort(r) {
  const p = P(); if (!p) return true;
  if (!hasTool(r.tool)) return true;
  for (const [id, n] of Object.entries(r.meds || {})) if (((p.meds || {})[id] || 0) < n) return true;
  for (const [ko, n] of Object.entries(r.goods || {})) { const g = KO2LOCAL[ko]; if (!g || ((p.goods || {})[g] || 0) < n) return true; }
  return false;
}
function make(r) {
  const p = P(); if (!p || recipeShort(r)) { toast1(tx('ui_short')); return false; }
  p.meds = p.meds || {};
  for (const [id, n] of Object.entries(r.meds || {})) p.meds[id] -= n;
  for (const [ko, n] of Object.entries(r.goods || {})) { const g = KO2LOCAL[ko]; p.goods[g] -= n; if (!p.goods[g]) delete p.goods[g]; }
  p.meds[r.out] = (p.meds[r.out] || 0) + r.n;
  try { if (typeof grow === 'function') grow('cra', CRA_GROW_MAKE); } catch (e) {}
  try { if (typeof sfx === 'function') sfx('craft'); } catch (e) {}
  toast1(`${nameOf(r.out)} +${r.n}`);
  return true;
}
function buyTool(id) {
  const p = P(), d = ITEMS[id]; if (!p || !d || hasTool(id) || !knows(d.req) || p.money < d.price) return false;
  p.money -= d.price; tools()[id] = 1;
  try { if (typeof sfx === 'function') sfx('coins'); } catch (e) {}
  toast1(`${nameOf(id)} ✓`);
  return true;
}
function toast1(s) { try { if (typeof toast === 'function') toast(s); } catch (e) {} }
function redraw() { try { if (typeof refresh === 'function') refresh(); } catch (e) {} try { if (cur && cur.again) cur.again(); } catch (e) {} }
/* 발명품 팔기: 장터 신상품 팔기와 같은 값 계산(10개 묶음마다 값이 내려감) */
function sellProd(name, want) {
  const p = P(), c = city(), t = prodTech(name); if (!p || !c || !t || !p.prods || !(p.prods[name] > 0)) return 0;
  if (typeof prodPrice !== 'function' || typeof press !== 'function' || typeof addPress !== 'function') return 0;
  const n = Math.min(want, p.prods[name]); let left = n; const m0 = p.money;
  while (left > 0) { const room = 10 - (press(c, '#' + name) % 10 + 10) % 10; const k = Math.min(left, room || 10); p.money += prodPrice(c, t) * k; p.prods[name] -= k; addPress(c, '#' + name, k); left -= k; }
  p.fame = (p.fame || 0) + Math.min(5, n);
  try { if (typeof sfx === 'function') sfx('coins'); } catch (e) {}
  toast1(`${name} ${n} · +${p.money - m0}`);
  return n;
}

/* ---- 일감에서 쓰는 길 ---- */
const ITEM1212 = window.ITEM1212 = {
  items: ITEMS, recipes: RECIPES,
  more: MORE, goodName: id => GOOD_LOCAL[id],
  /* 한국어 이름(또는 aka) → { id, kind }. 일감 글 이름이 게임에 있는지 찾을 때 쓴다 */
  find(ko) {
    if (!ko) return null;
    for (const [id, d] of Object.entries(ITEMS)) if (koOf(id) === ko || (d.aka || []).includes(ko)) return { id, kind: d.kind };
    for (const [id, d] of Object.entries(MORE_GOOD)) if (koOf(id) === ko || (d.aka || []).includes(ko)) return { id, kind: 'good' };
    if (BASE_GOODS.some(b => b[0] === ko)) return { id: ko, kind: 'good' };
    return null;
  },
  name: nameOf, hasTool, catOf, make, buyTool, recipeShort, sellProd, koGood: ko => KO2LOCAL[ko],
  /* 파는 곳 규칙 */
  SHOPS, KIND_SHOP, PROD_SHOP, prodShop, itemShop,
  /* 도구를 가진 만큼 성공 확률 덧셈 */
  toolBonus(list) { if (!Array.isArray(list)) return 0; return Math.min(TOOL_BONUS_MAX, list.filter(hasTool).length * TOOL_BONUS); },
  /* {"<id>":개수} 를 주고 보상 글을 돌려준다 */
  give(spec) {
    const p = P(); if (!p || !spec || typeof spec !== 'object') return '';
    const out = [];
    for (const [id, n0] of Object.entries(spec)) {
      const d = ITEMS[id] || (MORE_GOOD[id] && { kind: 'good' }), n = Math.max(0, Math.floor(+n0 || 0)); if (!d || !n) continue;
      if (d.kind === 'med') { p.meds = p.meds || {}; p.meds[id] = (p.meds[id] || 0) + n; out.push(`${nameOf(id)} ×${n}`); }
      else if (d.kind === 'tool' || d.kind === 'prop' || d.kind === 'weapon') { if (!hasTool(id)) { tools()[id] = 1; out.push(nameOf(id)); } }
      else if (GOOD_LOCAL[id]) { p.goods = p.goods || {}; p.goods[GOOD_LOCAL[id]] = (p.goods[GOOD_LOCAL[id]] || 0) + n; out.push(`${GOOD_LOCAL[id]} ×${n}`); }
    }
    return out.join(', ');
  },
};

/* ---- 화면 덧붙이기: openWin 을 감싸 약방·장터 창을 손본다 ---- */
function css() {
  if (document.getElementById('item1212css')) return;
  const st = document.createElement('style'); st.id = 'item1212css';
  st.textContent = '.mkcat1212{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0;position:sticky;top:-12px;z-index:2;padding:4px 0;background:var(--hanji,#f3ecd2)}'
    + '.mkcat1212 button{padding:3px 9px;border-radius:12px;font-size:12px;opacity:.75}'
    + '.mkcat1212 button.on{opacity:1;font-weight:700;outline:2px solid currentColor}'
    + '.mkcat1212 button small{margin-left:3px;opacity:.7}'
    + '.yb1212 h4{margin:10px 0 4px}';
  document.head.appendChild(st);
}

/* 장터: 갈래 탭 */
let curCat = 'all';
function decorateTrade(w) {
  const tbl = w.querySelector('table.tbl.trade'); if (!tbl || !tbl.querySelector('button[data-b]')) return;
  const p = P() || { goods: {} };
  /* 약·기계·무기 발명품은 장터에서 팔지 않는다(약방·공방·대장간에서 판다) */
  tbl.querySelectorAll('button[data-ps]').forEach(b => { const t = prodTech(b.dataset.ps); if (t && prodShop(t) !== 'market') { const tr = b.closest('tr'); if (tr) tr.remove(); } });
  const rows = [...tbl.querySelectorAll('tr')].filter(tr => !tr.querySelector('th'));
  const tagOf = tr => { const b = tr.querySelector('button[data-b]'); return b ? catOf(b.dataset.b) : 'sell'; };
  const mine = tr => { const b = tr.querySelector('button[data-b]'); return b ? ((p.goods || {})[b.dataset.b] || 0) > 0 : true; };
  const count = {}; rows.forEach(tr => { const c = tagOf(tr); count[c] = (count[c] || 0) + 1; });
  const nMine = rows.filter(mine).length;
  const tabs = [['all', rows.length]];
  if (nMine) tabs.push(['mine', nMine]);
  for (const c of CAT_ORDER) if (count[c]) tabs.push([c, count[c]]);
  if (count.sell) tabs.push(['sell', count.sell]);
  if (!tabs.some(t => t[0] === curCat)) curCat = 'all';
  const show = () => {
    rows.forEach(tr => { tr.style.display = (curCat === 'all' || (curCat === 'mine' ? mine(tr) : tagOf(tr) === curCat)) ? '' : 'none'; });
    bar.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.cat1212 === curCat));
  };
  const bar = document.createElement('div'); bar.className = 'mkcat1212';
  bar.innerHTML = tabs.map(([c, n]) => `<button type="button" data-cat1212="${c}">${esc(tx('cat_' + c))}<small>${n}</small></button>`).join('');
  bar.addEventListener('click', e => { const b = e.target.closest('button[data-cat1212]'); if (!b) return; curCat = b.dataset.cat1212; show(); });
  const host = tbl.closest('.tscroll') || tbl; host.parentNode.insertBefore(bar, host);
  show();
}

/* 가게 창에 붙이는 표: 그 가게에서 파는 새 물건(도구 등) · 그 가게에서 받는 발명품 팔기 */
const money = v => (typeof fmt === 'function' ? fmt(v) : String(v));
/* 가게 표 한 칸: kind 가 같은 물건만. 살림·소품은 많아서 접어 둔다 */
const TABLE_HEAD = { tool: 'ui_tools', prop: 'ui_props', weapon: 'ui_weapons' };
function itemTable(shop) {
  const p = P(); if (!p) return '';
  return ['tool', 'weapon', 'prop'].map(kind => {
    const rows = Object.entries(ITEMS).filter(([id, d]) => d.kind === kind && itemShop(id) === shop).map(([id, d]) => {
      const right = hasTool(id) ? `<i class="tag lo">${esc(tx('ui_own'))}</i>`
        : knows(d.req) ? `<button type="button" data-yt="${id}"${p.money < d.price ? ' disabled' : ''}>${esc(tx('ui_buy'))}</button>`
        : `<small>${esc(tx('ui_need'))}: ${esc(techName(d.req))}</small>`;
      return `<tr><td><b>${esc(nameOf(id))}</b></td><td>${money(d.price)}</td><td>${right}</td></tr>`;
    });
    if (!rows.length) return '';
    const tbl = `<table class="tbl">${rows.join('')}</table>`;
    return kind === 'prop' ? `<details class="yp1212"><summary><b>${esc(tx(TABLE_HEAD[kind]))}</b> <small>${rows.length}</small></summary>${tbl}</details>`
      : `<h4>${esc(tx(TABLE_HEAD[kind]))}</h4>${tbl}`;
  }).join('');
}
function sellTable(shop) {
  const p = P(), c = city(); if (!p || !c || typeof prodPrice !== 'function') return '';
  const list = Object.keys(p.prods || {}).filter(k => p.prods[k] > 0).map(k => [k, prodTech(k)]).filter(([, t]) => t && t.id !== 'cart' && prodShop(t) === shop);
  if (!list.length) return '';
  const rows = list.map(([n, t]) => `<tr><td><b>${esc(n)}</b></td><td>${money(prodPrice(c, t))}</td><td>${p.prods[n]}</td><td class="tb"><div class="tb-row"><button type="button" data-ys="${esc(n)}" data-n="1">1</button><button type="button" data-ys="${esc(n)}" data-n="10">10</button><button type="button" data-ys="${esc(n)}" data-n="999999">${esc(tx('cat_all'))}</button></div></td></tr>`).join('');
  return `<h4>${esc(tx('cat_sell'))}</h4><table class="tbl">${rows}</table>`;
}
function bindShopBox(box) {
  box.querySelectorAll('[data-yt]').forEach(b => b.addEventListener('click', () => { if (buyTool(b.dataset.yt)) redraw(); }));
  box.querySelectorAll('[data-yk]').forEach(b => b.addEventListener('click', () => { if (make(RECIPES[+b.dataset.yk])) redraw(); }));
  box.querySelectorAll('[data-ys]').forEach(b => b.addEventListener('click', () => { if (sellProd(b.dataset.ys, +b.dataset.n)) redraw(); }));
}
function appendBox(w, html) {
  if (!html) return null; const body = w.querySelector('.win-body'); if (!body) return null;
  const box = document.createElement('div'); box.className = 'yb1212'; box.innerHTML = html; body.appendChild(box); bindShopBox(box); return box;
}
/* 약방: 빚어서만 얻는 약은 사는 줄에서 빼고, 빚기 · 약 발명품 팔기 */
function decorateMed(w) {
  const tbl = w.querySelector('.win-body > table.tbl:not(.trade)');
  if (tbl) tbl.querySelectorAll('td > button[data-m]').forEach(b => { const d = ITEMS[b.dataset.m]; if (d && d.made) { const tr = b.closest('tr'); if (tr) tr.remove(); } });
  const recRows = RECIPES.map((r, i) => {
    const ins = [...Object.entries(r.meds || {}).map(([id, n]) => `${nameOf(id)} ${n}`), ...Object.entries(r.goods || {}).map(([ko, n]) => `${KO2LOCAL[ko] || ko} ${n}`)].join(' + ');
    const out = ITEMS[r.out];
    return `<tr><td>${esc(ins)} → <b>${esc(nameOf(r.out))} ${r.n}</b><small> ${esc(tx('ui_hp'))} +${out.hp}</small></td><td><small>${hasTool(r.tool) ? '✓' : '✗'} ${esc(nameOf(r.tool))}</small></td><td><button type="button" data-yk="${i}"${recipeShort(r) ? ' disabled' : ''}>${esc(tx('ui_make'))}</button></td></tr>`;
  }).join('');
  appendBox(w, `<h4>${esc(tx('ui_make'))}</h4><table class="tbl">${recRows}</table>` + itemTable('pharmacy') + sellTable('pharmacy'));
}
/* 공방: 도구 사기 · 기계 발명품 팔기 */
function decorateWorkshop(w) { appendBox(w, itemTable('workshop') + sellTable('workshop')); }
/* 대장간: 창 이름을 대장간으로 · 무기 발명품 팔기 */
function decorateSmith(w) {
  const sp = w.querySelector('.win-title span'); if (sp) sp.textContent = tx('shop_smith');
  appendBox(w, itemTable('smith') + sellTable('smith'));
}

/* 어느 가게 창인지: 가게 함수를 감싸 표시해 두고, 같은 제목으로 다시 그릴 때까지 이어 간다 */
let pend = null, cur = null;   // cur = { shop, title, again }
function wrapShopFn(name, pick) {
  const f = window[name]; if (typeof f !== 'function' || f.__it1212) return;
  const g = function () { const args = arguments, self = this; const shop = pick.apply(this, args); pend = shop ? { shop, again: () => g.apply(self, args) } : null; try { return f.apply(this, args); } finally { pend = null; } };
  g.__it1212 = 1; window[name] = g;
}
function hookWin() {
  if (typeof openWin !== 'function' || openWin.__it1212) return;
  const _ow = openWin;
  const wrapped = function (title) {
    if (pend) cur = { shop: pend.shop, title, again: pend.again }; else if (cur && cur.title !== title) cur = null;
    const r = _ow.apply(this, arguments);
    try {
      const w = document.getElementById('win');
      if (w && !w.hidden) {
        css(); decorateTrade(w);
        if (cur && cur.shop === 'pharmacy') decorateMed(w);
        else if (cur && cur.shop === 'workshop') decorateWorkshop(w);
        else if (cur && cur.shop === 'smith') decorateSmith(w);
      }
    } catch (e) { try { console.warn('item1212', e); } catch (x) {} }
    return r;
  };
  wrapped.__it1212 = 1;
  openWin = wrapped; // eslint-disable-line no-global-assign
  wrapShopFn('medWin', () => 'pharmacy');
  wrapShopFn('craftWin', (c, home) => (home ? null : 'workshop'));
  wrapShopFn('shopWin', shop => (shop === 'smith' ? 'smith' : null));
}

seedGoodsCat(); seedMoreGoods(); addMeds(); hookWin();
})();
