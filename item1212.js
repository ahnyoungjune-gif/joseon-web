/* item1212.js (2026-12-12) — 새 물건 등록소 · 약방 「도구·빚기」 · 장터 갈래 나누기
   1) 새 물건(약·도구)은 아래 ITEMS 표에 한 줄씩 넣는다. 이름은 item1212_txt.js 의 it_<id>.
      약(kind:'med')은 MEDS 에 붙어 소지품에서 먹을 수 있고, made:1 인 약은 약방에서 팔지 않고 빚어서만 얻는다.
      도구(kind:'tool')는 약방에서 한 번 사 두면 계속 쓴다(G.p.tools1212). req 는 먼저 끝내야 하는 기술 id.
   2) 약 빚기 방법은 RECIPES 표. 재료(약·장터 물건)와 도구가 있으면 약방에서 바로 빚는다.
   3) 일감 보상: 일감 선택지에 "give":{"<id>":개수} 를 넣으면 성공했을 때 그 물건을 준다(quest_sys1209 가 부른다).
      "tool":["<id>",...] 를 넣으면 그 도구를 가진 만큼 성공 확률이 오른다.
   4) 장터 갈래: 물건마다 GOODS_CAT[이름] = 갈래 키. 새 물건은 addGood1212(이름, 값, 갈래)로 넣으면 저절로 그 갈래 탭에 들어간다.
      갈래 키: food 먹거리 · herb 약재 · cloth 옷감 · ore 광물 · mat 자재 · gem 보물 · lux 기호품 · beast 가축(새 갈래는 CAT_ORDER 와 글 cat_<키>에 더한다).
      갈래가 없거나 모르는 키인 물건은 '기타' 탭으로 간다. 갈래 탭은 물건이 있는 것만 보인다. */
(function () {
'use strict';
if (typeof window === 'undefined') return;

/* ---- 숫자 ---- */
const TOOL_BONUS = 0.10;        // 일감에서 도구 하나를 가졌을 때 성공 확률 덧셈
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
const CAT_ORDER = ['food', 'herb', 'cloth', 'ore', 'mat', 'gem', 'lux', 'beast', 'etc'];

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
const techName = id => { try { return (typeof TECH !== 'undefined' && TECH[id] && TECH[id].n) || id; } catch (e) { return id; } };

/* 약을 MEDS 에 붙인다(언어별 이름). useMed·invWin 이 MEDS 로 찾으므로 그대로 먹을 수 있다 */
function addMeds() {
  if (typeof MEDS === 'undefined' || !Array.isArray(MEDS)) return;
  for (const [id, d] of Object.entries(ITEMS)) {
    if (d.kind !== 'med' || MEDS.some(m => m.id === id)) continue;
    MEDS.push({ id, n: nameOf(id), hp: d.hp, p: d.price, made1212: d.made ? 1 : 0 });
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
function redrawMed() { try { if (typeof refresh === 'function') refresh(); } catch (e) {} try { if (typeof medWin === 'function') medWin(); } catch (e) {} }

/* ---- 일감에서 쓰는 길 ---- */
const ITEM1212 = window.ITEM1212 = {
  items: ITEMS, recipes: RECIPES,
  name: nameOf, hasTool, catOf, make, buyTool, recipeShort, koGood: ko => KO2LOCAL[ko],
  /* 도구를 가진 만큼 성공 확률 덧셈 */
  toolBonus(list) { if (!Array.isArray(list)) return 0; return list.filter(hasTool).length * TOOL_BONUS; },
  /* {"<id>":개수} 를 주고 보상 글을 돌려준다 */
  give(spec) {
    const p = P(); if (!p || !spec || typeof spec !== 'object') return '';
    const out = [];
    for (const [id, n0] of Object.entries(spec)) {
      const d = ITEMS[id], n = Math.max(0, Math.floor(+n0 || 0)); if (!d || !n) continue;
      if (d.kind === 'med') { p.meds = p.meds || {}; p.meds[id] = (p.meds[id] || 0) + n; out.push(`${nameOf(id)} ×${n}`); }
      else if (d.kind === 'tool') { if (!hasTool(id)) { tools()[id] = 1; out.push(nameOf(id)); } }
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

/* 약방: 빚어서만 얻는 약은 사는 줄에서 빼고, 아래에 도구·빚기 표를 붙인다 */
function decorateMed(w) {
  const tbl = w.querySelector('.win-body > table.tbl:not(.trade)');
  if (!tbl || !tbl.querySelector('td > button[data-m]:not(.act)')) return;
  const p = P(); if (!p) return;
  tbl.querySelectorAll('td > button[data-m]').forEach(b => { const d = ITEMS[b.dataset.m]; if (d && d.made) { const tr = b.closest('tr'); if (tr) tr.remove(); } });
  const toolRows = Object.entries(ITEMS).filter(([, d]) => d.kind === 'tool').map(([id, d]) => {
    const own = hasTool(id), ok = knows(d.req);
    const right = own ? `<i class="tag lo">${esc(tx('ui_own'))}</i>`
      : ok ? `<button type="button" data-yt="${id}"${p.money < d.price ? ' disabled' : ''}>${esc(tx('ui_buy'))}</button>`
      : `<small>${esc(tx('ui_need'))}: ${esc(techName(d.req))}</small>`;
    return `<tr><td><b>${esc(nameOf(id))}</b></td><td>${typeof fmt === 'function' ? fmt(d.price) : d.price}</td><td>${right}</td></tr>`;
  }).join('');
  const recRows = RECIPES.map((r, i) => {
    const ins = [...Object.entries(r.meds || {}).map(([id, n]) => `${nameOf(id)} ${n}`), ...Object.entries(r.goods || {}).map(([ko, n]) => `${KO2LOCAL[ko] || ko} ${n}`)].join(' + ');
    const out = ITEMS[r.out];
    return `<tr><td>${esc(ins)} → <b>${esc(nameOf(r.out))} ${r.n}</b><small> ${esc(tx('ui_hp'))} +${out.hp}</small></td><td><small>${hasTool(r.tool) ? '✓' : '✗'} ${esc(nameOf(r.tool))}</small></td><td><button type="button" data-yk="${i}"${recipeShort(r) ? ' disabled' : ''}>${esc(tx('ui_make'))}</button></td></tr>`;
  }).join('');
  const box = document.createElement('div'); box.className = 'yb1212';
  box.innerHTML = `<h4>${esc(tx('ui_tools'))}</h4><table class="tbl">${toolRows}</table><h4>${esc(tx('ui_make'))}</h4><table class="tbl">${recRows}</table>`;
  tbl.parentNode.insertBefore(box, tbl.nextSibling);
  box.querySelectorAll('[data-yt]').forEach(b => b.addEventListener('click', () => { if (buyTool(b.dataset.yt)) redrawMed(); }));
  box.querySelectorAll('[data-yk]').forEach(b => b.addEventListener('click', () => { if (make(RECIPES[+b.dataset.yk])) redrawMed(); }));
}

function hookWin() {
  if (typeof openWin !== 'function' || openWin.__it1212) return;
  const _ow = openWin;
  const wrapped = function () {
    const r = _ow.apply(this, arguments);
    try { const w = document.getElementById('win'); if (w && !w.hidden) { css(); decorateTrade(w); decorateMed(w); } } catch (e) { try { console.warn('item1212', e); } catch (x) {} }
    return r;
  };
  wrapped.__it1212 = 1;
  openWin = wrapped; // eslint-disable-line no-global-assign
}

seedGoodsCat(); addMeds(); hookWin();
})();
