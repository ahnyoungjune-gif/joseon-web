/* ==== equip20_1209.js (12/09 설계2): 장비 20칸 + 가방 40칸 — 웹·체험판 같은 파일 ====
   칸(오너 12/09): 반지 10(손가락마다 1칸: ring, ring2…ring10) + 근거리 무기(weapon) + 원거리 무기(ranged) + 겉옷 coat·갑옷 armor·모자 hat·팔찌 brace·장갑 glove·신발 shoe·도포 robe·방패 shield = 20칸.
   키·이름은 웹 data.js EQUIP_SLOTS 그대로(ring 은 첫 손가락 칸). 옛 세이브: ring → 그대로 첫 칸, weapon 이 활·조총(cls:'bow')이면 ranged 칸으로 옮겨 읽음.
   가방: 전투실험실(web\전투실험실\index.html 2904줄~)의 BAG 구조를 그대로 — items 목록(id·slot·base·g·st·so·ru·name) · store(창고) · iid · gear · BAGCAP(24→40) · STN/GCOL/GNM(등급 빛깔) · stLine·itemAll·cmpHTML. 저장은 본게임 세이브(G.p.bag). 전투실험실 쪽은 건드리지 않는다.
   가방 칸에는 가진 장비(p.ownEq 중 안 입은 것)와 p.bag.items(전리품형)가 함께 보인다. 아이템 그림: img/item/<id>.webp (256 정사각 투명, 없으면 칸 모양 기본 그림), 등급은 테두리 빛깔.
   장비 창(myEqWin)을 이 창으로 바꿔 끼운다(끌어다 놓기 또는 눌러서 입기·벗기). 사기(가게 값과 같음)는 창 아래 「장비 사기」. */
(function () {
'use strict';
if (window.Equip20) return;
const BAGCAP = 40;
const RING_KEYS = ['ring', 'ring2', 'ring3', 'ring4', 'ring5', 'ring6', 'ring7', 'ring8', 'ring9', 'ring10'];
const FINGER = ['왼손 엄지', '왼손 검지', '왼손 중지', '왼손 약지', '왼손 새끼', '오른손 엄지', '오른손 검지', '오른손 중지', '오른손 약지', '오른손 새끼'];
const BODY = ['coat', 'armor', 'hat', 'robe', 'brace', 'glove', 'shoe', 'shield', 'weapon', 'ranged'];
const ALL = BODY.slice(0, 8).concat(RING_KEYS, BODY.slice(8));
const LBL = { coat: '겉옷', armor: '갑옷', hat: '모자', robe: '도포', brace: '팔찌', glove: '장갑', shoe: '신발', shield: '방패', weapon: '근거리 무기', ranged: '원거리 무기', ring: '반지' };
const GLYPH = { coat: '👘', armor: '🛡', hat: '🎩', robe: '🥻', brace: '📿', glove: '🧤', shoe: '👞', shield: '🔰', weapon: '🗡', ranged: '🏹', ring: '💍' };
// 전투실험실 BAG 그대로: 등급 빛깔 · 능력 이름
const GCOL = { n: '#e8e8e8', m: '#6aa8ff', r: '#ffd700', s: '#b4b4b4', w: '#ff9a1a' }, GNM = { n: '일반', m: '마법', r: '레어', s: '구멍난', w: '글자새김' };
const STN = { dmg: ['공격력', '+', '%'], def: ['받는 피해', '-', '%'], mhp: ['최대 체력', '+', '%'], hpr: ['체력 재생', '+', '%/초'], mpr: ['마나 재생', '+', '/초'], ls: ['흡혈', '', '%'], crit: ['치명타(2배)', '', '%'], slay: ['귀신·악마에게 피해', '+', '%'], reach: ['무기 거리', '+', '%'], aspd: ['공격 속도', '+', '%'], spd: ['이동 속도', '+', '%'], burn: ['맞힌 적 불붙이기', '', '%'], frost: ['맞힌 적 얼려 느리게', '', '%'], fear: ['맞힌 적 겁주어 달아나게', '', '%'], weak: ['맞힌 적 힘 빼기(피해 절반)', '', '%'], thorns: ['맞은 피해 되돌려주기', '', '%'] };
const SNm = () => { try { return SN; } catch (e) { return {}; } }, CLSm = () => { try { return CLS; } catch (e) { return {}; } };
const r1 = v => Math.round(v * 10) / 10;
const stLine = st => Object.keys(st || {}).filter(k => st[k] && STN[k]).map(k => `${STN[k][0]} ${STN[k][1]}${st[k]}${STN[k][2]}`).join(' · ');
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ready = () => typeof G !== 'undefined' && G && G.p && typeof EQUIPS !== 'undefined' && typeof EQ !== 'undefined' && typeof EQUIP_SLOTS !== 'undefined';
const isRanged = e => !!e && e.s === 'weapon' && e.cls === 'bow';

/* ---------- 1. 칸 늘리기: EQUIP_SLOTS(const 배열)를 그 자리에서 고친다 / 활·조총은 ranged ---------- */
function initSlots() {
  if (typeof EQUIP_SLOTS === 'undefined' || EQUIP_SLOTS.__e20) return;
  const ring = EQUIP_SLOTS.find(x => x[0] === 'ring'), wp = EQUIP_SLOTS.find(x => x[0] === 'weapon');
  if (!ring || !wp) return;
  const ri = EQUIP_SLOTS.indexOf(ring), base = ring[1];
  for (let i = EQUIP_SLOTS.length - 1; i >= 0; i--) if (/^ring\d*$/.test(EQUIP_SLOTS[i][0])) EQUIP_SLOTS.splice(i, 1);   // 본게임에 이미 있던 ring2~ring5(반지 다섯 개)도 새 10칸으로 합친다
  EQUIP_SLOTS.splice(ri, 0, ...RING_KEYS.map((k, i) => [k, base + ' ' + (i + 1)]));
  const wi = EQUIP_SLOTS.indexOf(wp);
  const en = (window.LANG || 'ko') !== 'ko';
  wp[1] = en ? wp[1] : '근거리 무기';
  EQUIP_SLOTS.splice(wi + 1, 0, ['ranged', en ? 'Ranged' : '원거리 무기']);
  EQUIP_SLOTS.__e20 = true;
}
function initItems() {
  if (typeof EQUIPS === 'undefined' || EQUIPS.__e20) return;
  for (const e of EQUIPS) if (isRanged(e)) e.s = 'ranged';
  EQUIPS.__e20 = true;
}
/* 활·조총을 나중에 EQUIPS 에 더하는 코드(add)가 있어 창을 열 때마다 한 번 더 훑는다 */
function sweepItems() { try { for (const e of EQUIPS) if (isRanged(e)) e.s = 'ranged'; } catch (e) { } }

/* ---------- 2. 옛 세이브 읽기: ring → 첫 칸(그대로) · weapon(활·조총) → ranged · 같은 물건 겹쳐 입기 정리 ---------- */
function migrate(p) {
  if (!p) return;
  p.equip = p.equip || {}; p.ownEq = p.ownEq || [];
  const b = p.bag = p.bag || {}; b.items = b.items || []; b.store = b.store || []; b.gear = b.gear || {}; b.iid = b.iid || 1; b.cap = BAGCAP;
  try { sweepItems(); } catch (e) { }
  const w = p.equip.weapon && EQ[p.equip.weapon];
  if (w && w.s === 'ranged') { if (!p.equip.ranged) p.equip.ranged = p.equip.weapon; delete p.equip.weapon; }
  // 가진 개수보다 많이 입은 것(예: 반지 칸마다 같은 반지) 정리 — 앞 칸부터 남긴다
  const have = {}; for (const id of p.ownEq) have[id] = (have[id] || 0) + 1;
  const used = {};
  for (const s of ALL) { const id = p.equip[s]; if (!id) continue; used[id] = (used[id] || 0) + 1; if (used[id] > (have[id] || 0)) delete p.equip[s]; else if (!EQ[id]) delete p.equip[s]; }
}

/* ---------- 3. 가방: 가진 것(안 입은 장비 + 전리품형) ---------- */
function bagEntries(p) {
  const worn = {}; for (const s of ALL) if (p.equip[s]) worn[p.equip[s]] = (worn[p.equip[s]] || 0) + 1;
  const out = [], seen = {};
  for (const id of p.ownEq) { seen[id] = (seen[id] || 0) + 1; if (seen[id] <= (worn[id] || 0)) continue; if (id === 'modern') continue; if (EQ[id]) out.push({ k: 'eq', id, e: EQ[id] }); }
  for (const it of p.bag.items) if (!p.bag.store.includes(it.id)) out.push({ k: 'it', id: it.id, it });
  return out;
}
const gradeOf = e => (e.k === 'it') ? e.it.g : ((e.e.p || 0) >= 1500 ? 'r' : (e.e.p || 0) >= 300 ? 'm' : 'n');
const nameOf = e => e.k === 'it' ? e.it.name : e.e.n;
const slotOf = e => e.k === 'it' ? ({ wpn: 'weapon', helm: 'hat', armor: 'armor', glove: 'glove', boots: 'shoe', belt: 'coat', amu: 'brace' }[e.it.slot] || e.it.slot) : e.e.s;
const keyOf = e => e.k === 'it' ? (e.it.key || e.it.base || e.it.id) : e.id;
function sortBag(list) { const o = ['n', 'm', 'r', 's', 'w']; return list.slice().sort((a, b) => ALL.indexOf(slotOf(a)) - ALL.indexOf(slotOf(b)) || o.indexOf(gradeOf(b)) - o.indexOf(gradeOf(a)) || (b.e ? b.e.p || 0 : 0) - (a.e ? a.e.p || 0 : 0)); }

/* ---------- 4. 입기·벗기 ---------- */
function ringSlotFor(p, finger) {
  if (finger && RING_KEYS.includes(finger)) return finger;
  return RING_KEYS.find(k => !p.equip[k]) || 'ring';
}
function wear(p, id, slotKey) {
  const e = EQ[id]; if (!e) return false;
  let s = e.s; if (s === 'ring') s = ringSlotFor(p, slotKey);
  else if (slotKey && slotKey !== s) return false;
  p.equip[s] = id; return true;
}
function takeOff(p, slotKey) { if (!p.equip[slotKey]) return false; delete p.equip[slotKey]; return true; }

/* ---------- 5. 창 ---------- */
let sel = null, STYLE = false;
function css() {
  if (STYLE) return; STYLE = true; const s = document.createElement('style'); s.id = 'e20css';
  s.textContent = '.e20{display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap}.e20 h4{margin:4px 0 6px}.e20-doll{flex:1 1 540px;min-width:300px}.e20-bag{flex:0 0 auto;min-width:300px}' +
    '.e20-g{display:grid;gap:6px}.e20-body{grid-template-columns:repeat(5,64px)}.e20-rings{grid-template-columns:repeat(5,64px)}.e20-bagg{grid-template-columns:repeat(8,44px);gap:4px}' +
    '.e20-c{position:relative;width:64px;height:64px;border:2px solid #8a6d2f;border-radius:8px;background:rgba(40,28,14,.18) center/contain no-repeat;display:flex;align-items:center;justify-content:center;font-size:24px;cursor:pointer;box-sizing:border-box;overflow:hidden}' +
    '.e20-bagg .e20-c{width:44px;height:44px;font-size:17px}.e20-c img{width:100%;height:100%;object-fit:contain;display:block}.e20-c small{position:absolute;left:2px;bottom:1px;right:2px;font-size:9px;line-height:1;color:#3a2a14;text-align:center;opacity:.8;pointer-events:none;white-space:nowrap;overflow:hidden}' +
    '.e20-c.empty{opacity:.55}.e20-c.sel{outline:3px solid #1b2a44;outline-offset:1px}.e20-c.over{background-color:rgba(255,215,0,.28)}.e20-c .gl{opacity:.35}' +
    '.e20-info{margin-top:8px;padding:6px 8px;border:1px dashed #8a6d2f;border-radius:6px;min-height:58px;font-size:13px}.e20-info b{font-size:14px}' +
    '.e20-hand{display:flex;gap:6px;align-items:flex-end}.e20-hand .col{display:flex;flex-direction:column;align-items:center;gap:2px}.e20-hand .col i{font-style:normal;font-size:10px;opacity:.7}' +
    '.e20-hands{display:grid;grid-template-columns:auto auto;gap:14px;justify-content:start}.e20-hands .e20-c{width:46px;height:46px;font-size:16px}.e20-hd{font-size:12px;opacity:.8;text-align:center;margin-bottom:2px}' +
    '.e20-bar{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.e20-note{font-size:12px;opacity:.75;margin-top:4px}.e20-buy td{padding:2px 6px}';
  document.head.appendChild(s);
}
const ART_HAVE = new Set(["amu_norigae", "amu_oknorigae", "armor_dujeong", "armor_gyeongbeon", "belt_gwangdahoe", "boots_mituri", "boots_mokhwa", "brace_jade", "glove_iron", "glove_leather", "hat_gat", "hat_jeollip", "helm_cheomju", "helm_iron", "outer_kwaeja", "ranged_bow", "ranged_jochong", "ring_gold", "ring_jade", "ring_silver", "robe_dopo", "shield_joseon", "wpn_hwando", "wpn_saingeom", "wpn_woldo"]);   /* img/item 에 실제로 있는 그림 (없는 칸은 요청하지 않음: 콘솔 404 방지, 그림 추가 시 이 목록도 갱신) */
function artHTML(key, slot, e) {
  if (!ART_HAVE.has(key)) return '';
  const u = 'img/item/' + encodeURIComponent(key) + '.webp';
  return `<img alt="" src="${u}" onerror="this.remove()" draggable="false">` + `<span class="gl">${GLYPH[slot] || ''}</span>`;
}
function cellHTML(slotKey, p) {
  const id = p.equip[slotKey], e = id && EQ[id];
  const lbl = RING_KEYS.includes(slotKey) ? (FINGER[RING_KEYS.indexOf(slotKey)].replace(/(왼손|오른손) /, '')) : LBL[slotKey];
  if (!e) return `<div class="e20-c empty" data-slot="${slotKey}" title="${esc(RING_KEYS.includes(slotKey) ? FINGER[RING_KEYS.indexOf(slotKey)] + ' 반지' : LBL[slotKey])}: 비었다"><span class="gl">${GLYPH[RING_KEYS.includes(slotKey) ? 'ring' : slotKey] || ''}</span><small>${esc(lbl)}</small></div>`;
  const g = gradeOf({ k: 'eq', e });
  return `<div class="e20-c" data-slot="${slotKey}" data-eq="${esc(id)}" draggable="true" style="border-color:${GCOL[g]}" title="${esc(e.n)}">${artHTML(id, e.s, e)}<small>${esc(e.n)}</small></div>`;
}
function bagCellHTML(en, i) {
  const g = gradeOf(en), nm = nameOf(en);
  return `<div class="e20-c" data-bag="${i}" draggable="true" style="border-color:${GCOL[g]}" title="${esc(nm)}">${artHTML(keyOf(en), slotOf(en), en.e)}<small>${esc(nm)}</small></div>`;
}
function fxLine(e) { return ['str', 'tac', 'cha', 'int', 'biz', 'spe', 'cra'].filter(k => e[k]).map(k => `${SNm()[k] || k} ${e[k] > 0 ? '+' : ''}${e[k]}`).join(' ') }
function infoHTML(p, list) {
  if (!sel) return '<span style="opacity:.7">칸이나 가방의 물건을 누르면 설명이 나옵니다. 가방 물건을 해당 칸으로 끌어다 놓으면 입고, 입은 것을 가방으로 끌면 벗습니다.</span>';
  let e = null, en = null;
  if (sel.t === 'slot') { const id = p.equip[sel.v]; e = id && EQ[id]; if (!e) return `<b>${esc(LBL[sel.v] || FINGER[RING_KEYS.indexOf(sel.v)] + ' 반지')}</b> 칸이 비었다.`; en = { k: 'eq', id, e }; }
  else { en = list[sel.v]; if (!en) return ''; e = en.e; }
  if (en.k === 'it') {
    const it = en.it; return `<b style="color:${GCOL[it.g]}">${esc(it.name)}</b> <small>${GNM[it.g]} · ${esc(it.base || '')}</small><br><small>${esc(stLine(it.st))}</small>`;
  }
  const buttons = sel.t === 'slot' ? `<button class="mini-btn" data-act="off">벗기</button>` : `<button class="mini-btn" data-act="on">입기</button>`;
  return `<b style="color:${GCOL[gradeOf(en)]}">${esc(e.n)}</b> <small>${esc(LBL[e.s] || '반지')}${e.cls ? ` · ${CLSm()[e.cls] || e.cls} 싸움에 유리` : ''}</small><br><small>${esc(fxLine(e)) || '능력치 없음'}</small> ${buttons}`;
}
function buyHTML(p) {
  const rows = EQUIPS.filter(e => e.id !== 'modern' && e.p > 0 && (!e.req || (p.techs || []).includes(e.req))).sort((a, b) => ALL.indexOf(a.s === 'ring' ? 'ring' : a.s) - ALL.indexOf(b.s === 'ring' ? 'ring' : b.s) || a.p - b.p);
  if (!rows.length) return '';
  return `<details class="e20-buy"><summary><b>장비 사기</b> <small>(가게 값과 같다 · 사면 바로 가방에 들어온다)</small></summary><table class="tbl">${rows.map(e => `<tr><td>${esc(LBL[e.s] || '반지')}</td><td>${esc(e.n)}<small> ${esc(fxLine(e))}</small></td><td class="tb"><button data-buy="${esc(e.id)}"${p.money < e.p ? ' disabled' : ''}>${fmt(e.p)}냥</button></td></tr>`).join('')}</table></details>`;
}
function myEqWin20() {
  if (!ready()) return;
  initSlots(); initItems(); css();
  const p = G.p; migrate(p);
  const draw = () => {
    migrate(p);
    const list = sortBag(bagEntries(p));
    const shown = list.slice(0, BAGCAP);
    const over = list.length - shown.length;
    const cells = shown.map((en, i) => bagCellHTML(en, i)).join('') + Array.from({ length: Math.max(0, BAGCAP - shown.length) }, () => '<div class="e20-c empty" data-bag-empty="1"></div>').join('');
    const eff = typeof window.eff === 'function' ? ['str', 'tac', 'cha', 'int', 'biz', 'spe', 'cra'].map(k => `${SNm()[k] || k} <b>${window.eff(k)}</b>`).join(' · ') : '';
    const html = `<p class="sub">입은 장비는 20칸(반지 10 · 무기 2 · 몸 8), 가방은 ${BAGCAP}칸입니다. 끌어다 놓거나 눌러서 입고 벗습니다. 소지금 ${fmt(p.money)}냥</p><div class="rt-target">${eff}</div>
     <div class="e20"><div class="e20-doll"><h4>입은 장비</h4>
       <div class="e20-g e20-body">${BODY.map(s => cellHTML(s, p)).join('')}</div>
       <h4>반지 (손가락마다 1칸)</h4>
       <div class="e20-hands"><div><div class="e20-hd">왼손</div><div class="e20-g e20-rings" style="grid-template-columns:repeat(5,46px)">${RING_KEYS.slice(0, 5).map(s => cellHTML(s, p)).join('')}</div></div>
       <div><div class="e20-hd">오른손</div><div class="e20-g e20-rings" style="grid-template-columns:repeat(5,46px)">${RING_KEYS.slice(5).map(s => cellHTML(s, p)).join('')}</div></div></div></div>
     <div class="e20-bag"><h4>가방 <small>${shown.length}/${BAGCAP}${over > 0 ? ` · 넘친 ${over}개는 창고` : ''}</small></h4>
       <div class="e20-bar"><button class="mini-btn" id="e20-sort">정렬</button></div>
       <div class="e20-g e20-bagg" id="e20-bagarea">${cells}</div></div></div>
     <div class="e20-info" id="e20-info">${infoHTML(p, shown)}</div>${buyHTML(p)}`;
    openWin('내 장비', html, w => {
      try { const bx = w.closest ? (w.closest('.win,#win') || w) : w; bx.style.width = 'min(1000px,96vw)'; bx.style.maxWidth = '96vw'; } catch (e) { }
      const redraw = () => { draw(); try { refresh(); } catch (e) { } };
      const pick = (t, v) => { sel = { t, v }; w.querySelectorAll('.e20-c.sel').forEach(x => x.classList.remove('sel')); const c = t === 'slot' ? w.querySelector(`[data-slot="${v}"]`) : w.querySelector(`[data-bag="${v}"]`); if (c) c.classList.add('sel'); w.querySelector('#e20-info').innerHTML = infoHTML(p, shown); bindInfo(); };
      const doOn = en => { if (en.k !== 'eq') { toast('전리품형 물건은 아직 입을 수 없다 (보관만)'); return; } if (wear(p, en.id)) { sfx('click'); sel = null; redraw(); } };
      const doOff = s => { if (takeOff(p, s)) { sfx('click'); sel = null; redraw(); } };
      const bindInfo = () => {
        const on = w.querySelector('[data-act="on"]'), off = w.querySelector('[data-act="off"]');
        if (on) on.onclick = () => doOn(shown[sel.v]); if (off) off.onclick = () => doOff(sel.v);
      };
      w.querySelectorAll('[data-slot]').forEach(c => { c.onclick = () => pick('slot', c.dataset.slot); });
      w.querySelectorAll('[data-bag]').forEach(c => { c.onclick = () => pick('bag', +c.dataset.bag); c.ondblclick = () => doOn(shown[+c.dataset.bag]); });
      // 끌어다 놓기: 가방 → 칸(입기) / 칸 → 가방(벗기)
      let drag = null;
      w.querySelectorAll('[data-bag]').forEach(c => { c.ondragstart = ev => { drag = { t: 'bag', v: +c.dataset.bag }; try { ev.dataTransfer.setData('text/plain', 'b'); } catch (e) { } }; });
      w.querySelectorAll('[data-slot][data-eq]').forEach(c => { c.ondragstart = ev => { drag = { t: 'slot', v: c.dataset.slot }; try { ev.dataTransfer.setData('text/plain', 's'); } catch (e) { } }; c.ondblclick = () => doOff(c.dataset.slot); });
      w.querySelectorAll('[data-slot]').forEach(c => {
        c.ondragover = ev => { if (drag && drag.t === 'bag') { ev.preventDefault(); c.classList.add('over'); } }; c.ondragleave = () => c.classList.remove('over');
        c.ondrop = ev => { ev.preventDefault(); c.classList.remove('over'); if (!drag || drag.t !== 'bag') return; const en = shown[drag.v]; if (!en || en.k !== 'eq') return; const ok = wear(p, en.id, c.dataset.slot); if (ok) { sfx('click'); redraw(); } else toast('그 칸에는 끼울 수 없다'); drag = null; };
      });
      const area = w.querySelector('#e20-bagarea');
      if (area) { area.ondragover = ev => { if (drag && drag.t === 'slot') ev.preventDefault(); }; area.ondrop = ev => { ev.preventDefault(); if (drag && drag.t === 'slot') doOff(drag.v); drag = null; }; }
      const so = w.querySelector('#e20-sort'); if (so) so.onclick = () => { sfx('click'); redraw(); };
      w.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => {
        const e = EQ[b.dataset.buy]; if (!e || !(e.p > 0) || p.money < e.p) return; p.money -= e.p; p.ownEq.push(e.id);
        const placed = e.s === 'ring' ? RING_KEYS.some(k => !p.equip[k]) : !p.equip[e.s]; if (placed) wear(p, e.id);
        toast(`${typeof jo === 'function' ? jo(e.n, '을') : e.n} 샀다${placed ? ' — 바로 입었다' : ' — 가방에 넣었다'}`); sfx('coins'); redraw();
      });
      bindInfo();
    });
  };
  draw();
}

/* ---------- 6. 걸기 ---------- */
function install() {
  if (!ready()) return false;
  initSlots(); initItems();
  if (!window.myEqWin || !window.myEqWin.__e20) { const f = myEqWin20; f.__e20 = 1; window.myEqWin = f; }
  // 능력치 합산은 겹쳐 입은 것을 정리한 뒤에 (옛 loop: bestEqFor 가 칸마다 같은 반지를 입히는 것 막기)
  if (typeof window.eff === 'function' && !window.eff.__e20) { const _e = window.eff; const f = function () { try { migrate(G.p); } catch (e) { } return _e.apply(this, arguments); }; f.__e20 = 1; window.eff = f; }
  if (typeof window.openWin === 'function' && !window.openWin.__e20) { const _o = window.openWin; const f = function (t) { try { if (t !== '내 장비') { const w = document.getElementById('win'); if (w && w.style.width) { w.style.width = ''; w.style.maxWidth = ''; } } } catch (e) { } return _o.apply(this, arguments); }; f.__e20 = 1; window.openWin = f; }   // 장비 창만 넓게 — 다른 창은 원래 크기
  try { migrate(G.p); } catch (e) { }
  return true;
}
window.Equip20 = { SLOTS: ALL, RING_KEYS, BAGCAP, migrate, wear, takeOff, bagEntries, install, open: myEqWin20, LBL, FINGER };
let n = 0; const iv = setInterval(() => { try { if (install() && ++n > 40) clearInterval(iv); } catch (e) { console.error('[equip20]', e); } }, 1000);
})();
