/* ==== seokjeon1211.js — 석전(돌싸움) 미니게임 (안드로이드판 2D) — 12/11 설계4 · master 확인 12/11 ====
   설계서: D:\조선입지전_새프로젝트\설계4\석전_1211\설계서.md (master 답 반영: 정월 따로 행사 · 단오는 5대5·10대10 마을 석전만 · 1910 이후 없음 · 등용 2명)
   - 누르고 있는 시간 = 힘 = 거리, 놓으면 던짐. 담·수레·장독대·바위·얕은 물 뒤에 숨는다.
   - 판 크기 5대5(한 명 직접 + 동료 명령) · 10대10(분대 3) · 50대50(부대 5, 일제 던지기). 지형 8: 고을 거리 A·B·C · 산비탈 · 들판 · 바닷가 · 냇가 · 논두렁.
   - 고을 대항 석전(정월): 예선 5대5 → 본선 10대10 → 결승 50대50 (왕 규모 16고을: 16강·8강 5대5). 결과 뒤 눈에 띈 선수 등용 제안(기존 G.met → 장수 등용 창).
   - 표현: 19금판 빌드(_adult19 폴더 석전 확장 + 성인 인증 계정)일 때만 19금판(이마·얼굴·팔 찢긴 상처 피가 배고 조금 흐름, 판 동안 쌓임 / 절단·뼈·피 웅덩이 없음), 아니면 청소년판(멍·휘청임·흙먼지만). fist1211.js 와 같은 자리.
   - 저장 G.p.seokjeon1211 (옛 저장에 없으면 기본값). 채비는 석전 전용 — G.p.equip·가신 r.eq 는 읽기만.
   - 성능: 50대50 은 30Hz 고정 걸음, 돌 동시 140 상한(넘으면 돌 무리), 화면 밖 부대는 묶어 계산·그리지 않음.
   - 그림: 지금은 단색 도형(코덱스 그림이 MGART1208 에 들어오면 바꿀 자리). 소리 없음.
   글: seokjeon1211_txt.js(window.SJ_TXT1211, 26개 언어) + 아래 EXTRA. 이 파일은 game.js·minigame1207.js 뒤에 불러야 한다(없어도 돈다). */
(function () {
'use strict';
if (window.Seokjeon1211) return;
const VER = '1212b';
// 12/12: 경기 엔진은 skirmish1212.js(전장 틀)로 옮김 — 이 파일은 석전 본편 흐름(준비·마을·대항전·등용·저장·고리)과 돌 무기 이름표
const SK = window.Skirmish1212;
if (!SK) { try { console.error('seokjeon1211: skirmish1212.js 가 먼저 불려야 한다'); } catch (e) {} return; }
const { L, calc, play, simulate, el, R01, rnd, clamp, clamp01, hyp, MG, hasG, TERRAINS, sizeName } = SK._lib;
const sizeD = n => L(n === 3 ? 'sk.size.three.d' : n === 50 ? 'sk.size.captain.d' : 'sj.size.' + n + '.d');   // 12/12: 3대3·5대5·대장전
const EXTRA = {   // 나중에 더한 글(18개 직접 + 새 8개 영어)
  'sj.rc.open': P(['장수 등용 창에서 「등용」을 누르면 설득한다.', 'Press “Recruit” in the commander window to persuade them.', '武将登用の画面で「登用」を押すと説得する。', '在武将录用窗口按「录用」即可说服。', '在武將錄用視窗按「錄用」即可說服。', 'Pulsa «Reclutar» en la ventana de comandantes para persuadirlos.', 'Toque em «Recrutar» na janela de comandantes para persuadi-los.', 'Drücke im Feldherrenfenster auf „Anwerben“, um zu überzeugen.', 'Appuyez sur « Recruter » dans la fenêtre des commandants pour les convaincre.', 'Нажмите «Нанять» в окне командиров, чтобы убедить.', 'Bấm «Chiêu mộ» trong cửa sổ tướng để thuyết phục.', 'Tekan «Rekrut» di jendela komandan untuk membujuk.', 'İkna etmek için komutan penceresinde «İşe al»a bas.', 'Naciśnij „Werbuj” w oknie dowódców, by przekonać.', 'Premi «Recluta» nella finestra dei comandanti per convincerli.', 'Натисніть «Найняти» у вікні командирів, щоб переконати.', 'กด «รับเข้า» ในหน้าต่างแม่ทัพเพื่อเกลี้ยกล่อม', 'اضغط «تجنيد» في نافذة القادة لإقناعهم.']),
  'sj.n.wound': P(['상처', 'Wound', '傷', '伤口', '傷口', 'Herida', 'Ferida', 'Wunde', 'Blessure', 'Рана', 'Vết thương', 'Luka', 'Yara', 'Rana', 'Ferita', 'Рана', 'บาดแผล', 'جرح']),
  'sj.lv.0': P(['입문', 'Novice', '入門', '入门', '入門', 'Novato', 'Iniciante', 'Anfänger', 'Novice', 'Новичок', 'Nhập môn', 'Pemula', 'Acemi', 'Nowicjusz', 'Principiante', 'Новачок', 'มือใหม่', 'مبتدئ']),
  'sj.lv.1': P(['숙련', 'Skilled', '熟練', '熟练', '熟練', 'Hábil', 'Hábil', 'Geübt', 'Aguerri', 'Опытный', 'Thành thạo', 'Terampil', 'Usta', 'Wprawny', 'Esperto', 'Досвідчений', 'ชำนาญ', 'متمرس']),
  'sj.lv.2': P(['명인', 'Master', '名人', '名人', '名人', 'Maestro', 'Mestre', 'Meister', 'Maître', 'Мастер', 'Danh nhân', 'Ahli', 'Üstat', 'Mistrz', 'Maestro', 'Майстер', 'ยอดฝีมือ', 'أستاذ']),
  'sj.side.up': P(['윗마을', 'Upper village', '上の村', '上村', '上村', 'Pueblo de arriba', 'Aldeia de cima', 'Oberdorf', 'Village du haut', 'Верхняя деревня', 'Làng trên', 'Desa atas', 'Yukarı köy', 'Górna wieś', 'Villaggio di sopra', 'Верхнє село', 'หมู่บ้านบน', 'القرية العليا']),
  'sj.side.down': P(['아랫마을', 'Lower village', '下の村', '下村', '下村', 'Pueblo de abajo', 'Aldeia de baixo', 'Unterdorf', 'Village du bas', 'Нижняя деревня', 'Làng dưới', 'Desa bawah', 'Aşağı köy', 'Dolna wieś', 'Villaggio di sotto', 'Нижнє село', 'หมู่บ้านล่าง', 'القرية السفلى']),
  'sj.diff.label': P(['상대 실력', 'Opponent skill', '相手の腕前', '对手实力', '對手實力', 'Nivel del rival', 'Nível do adversário', 'Gegnerstärke', 'Niveau adverse', 'Сила соперника', 'Sức đối thủ', 'Kemampuan lawan', 'Rakip düzeyi', 'Poziom rywala', 'Livello avversario', 'Сила суперника', 'ฝีมือคู่แข่ง', 'مستوى الخصم']),
  'sj.size.locked': P(['이 판 크기는 고를 수 없다', 'This size is not available', 'この規模は選べない', '无法选择此规模', '無法選擇此規模', 'Este tamaño no está disponible', 'Este tamanho não está disponível', 'Diese Größe ist nicht verfügbar', 'Cette taille n’est pas disponible', 'Этот размер недоступен', 'Không chọn được quy mô này', 'Ukuran ini tidak tersedia', 'Bu boyut seçilemez', 'Ten rozmiar jest niedostępny', 'Questa dimensione non è disponibile', 'Цей розмір недоступний', 'เลือกขนาดนี้ไม่ได้', 'هذا الحجم غير متاح'])
};
function P(a) { return a.concat(Array(8).fill(a[1])).join('|'); }
SK.addText(EXTRA);

/* ---------- 고을 지형 읽기(설계서 6-6) ---------- */
let ELEV_CUT = null;
function elevOf(c) { try { return typeof elevAt === 'function' ? (+elevAt(c.lon, c.lat) || 0) : 0; } catch (e) { return 0; } }
function elevCut() {
  if (ELEV_CUT !== null) return ELEV_CUT;
  try { const a = Object.values(G.cities || {}).map(elevOf).filter(v => v > 0).sort((x, y) => x - y); ELEV_CUT = a.length ? a[Math.floor(a.length * 0.7)] : Infinity; } catch (e) { ELEV_CUT = Infinity; }
  return ELEV_CUT;
}
function segDist(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy; const t = l ? clamp01(((px - ax) * dx + (py - ay) * dy) / l) : 0; return hyp(px - ax - t * dx, py - ay - t * dy); }
function nearRiver(c) {
  try { if (typeof RIVERS === 'undefined' || !Array.isArray(RIVERS)) return false; for (const r of RIVERS) for (let i = 1; i < r.length; i++) if (segDist(c.lon, c.lat, r[i - 1][0], r[i - 1][1], r[i][0], r[i][1]) < 0.15) return true; } catch (e) {}
  return false;
}
function terrOf(c) {
  const out = [];
  if (!c) return { main: 'field', second: 'field' };
  if (c.port || c.coast || (Array.isArray(c.bld) && c.bld.indexOf('port') >= 0)) out.push('coast');
  const e = elevOf(c); if (e > 0 && e >= elevCut()) out.push('mtn');
  if (nearRiver(c)) out.push('river');
  if ((+c.size || 0) >= 4) out.push('town');
  if ((+c.agri || 0) >= 50) out.push('paddy');
  out.push('field');
  return { main: out[0], second: out[1] || (out[0] === 'field' ? 'town' : 'field') };
}
const townVariant = c => (c && (+c.size || 0) >= 5 ? 'C' : ((c && c.seed) || 0) % 2 ? 'B' : 'A');

/* ---------- 저장(설계서 12절) ---------- */
const DEF = () => ({ v: 1, opt: { size: 5, terrain: 'auto', map: 'A', autoShake: false }, kit: { shield: 'none', head: 'none', body: 'none' }, village: {}, cup: null, loss: { year: 0, mind: 0 }, scouts: [], rec: { played: 0, won: 0, downs: 0, hits: 0, cupWins: 0 } });
function st() {
  if (!hasG()) return DEF();
  let s = G.p.seokjeon1211;
  if (!s || typeof s !== 'object' || Array.isArray(s)) s = G.p.seokjeon1211 = DEF();
  const d = DEF();
  for (const k of Object.keys(d)) if (!(k in s) || (d[k] !== null && typeof s[k] !== typeof d[k])) s[k] = d[k];
  for (const k of ['opt', 'kit', 'loss', 'rec']) for (const x of Object.keys(d[k])) if (!(x in s[k])) s[k][x] = d[k][x];
  if (!Array.isArray(s.scouts)) s.scouts = [];
  if (!(s.v >= 1)) s.v = 1;
  if ([3, 5, 50].indexOf(s.opt.size) < 0) s.opt.size = 5;   // 12/12: 10대10 없앰 — 옛 저장 10 → 5
  return s;
}
const mIdx = () => (hasG() ? (G.y || 0) * 12 + (G.m || 0) : 0);
/* ======================================================================
   준비 단계 · 마을 석전 · 고을 대항 석전 · 결과 · 등용 · 감싸기
   ====================================================================== */
const IS_DEMO = () => !!(window.DEMO && +window.DEMO.years <= 2);
const BTN_CSS = 'min-height:48px;padding:8px 14px;font-size:15px;font-weight:bold;font-family:inherit;border-radius:12px;border:2px solid #f3d27a;background:rgba(40,22,10,.9);color:#ffe9b0;cursor:pointer;touch-action:manipulation';
const CHIP_CSS = 'min-height:44px;padding:6px 12px;margin:3px;font-size:14px;font-family:inherit;border-radius:10px;border:2px solid #b89a5a;background:#f7ecd2;color:#2b1d10;cursor:pointer';
const CHIP_ON = 'background:#7a5214;color:#ffe9b0;border-color:#f3d27a';
function chip(label, on, fn, dis) { const b = el('button', CHIP_CSS + (on ? ';' + CHIP_ON : '') + (dis ? ';opacity:.45;cursor:default' : ''), label); b.type = 'button'; if (!dis) b.addEventListener('click', fn); else b.disabled = true; return b; }
function bottomRow(leftLabel, leftFn, rightLabel, rightFn, rightDis) {
  const r = el('div', 'display:flex;justify-content:space-between;gap:8px;margin-top:10px');
  const a = el('button', BTN_CSS, leftLabel || ''); a.type = 'button'; a.dataset.side = 'left'; if (leftLabel) a.addEventListener('click', leftFn); else a.style.visibility = 'hidden'; r.appendChild(a);
  const b = el('button', BTN_CSS, rightLabel || ''); b.type = 'button'; b.dataset.side = 'right'; if (rightLabel) b.addEventListener('click', () => { if (!b.disabled) rightFn(); }); else b.style.visibility = 'hidden'; if (rightDis) { b.disabled = true; b.style.opacity = '.45'; } r.appendChild(b);
  return r;
}
const cityOf = id => { try { return G.cities[id]; } catch (e) { return null; } };
const cityName = c => (c && c.name) || '';
function cityS(c) { return calc.strength(c); }
function npcFor(c, i) {
  try { if (typeof makeNpc === 'function' && c) { const n = makeNpc(c); return n; } } catch (e) {}
  return { id: (hasG() ? G.seq++ : i), n: L('sj.youth', { c: cityName(c) }) + ' ' + (i + 1), job: '', sex: 'm', age: 20, seed: Math.floor(R01() * 1e6), st: { str: 40, hp: 40, tac: 30 }, pride: 60, city: c && c.id };
}
function youthOf(c, n) {
  const S_ = cityS(c), out = [];
  for (let i = 0; i < n; i++) {
    const npc = npcFor(c, i), base = () => Math.round(clamp(25 + 25 * S_ + rnd(-8, 8), 10, 90));
    npc.st = Object.assign({}, npc.st || {}, { str: base(), hp: base(), tac: base() });
    out.push({ name: npc.n, npc, town: c && c.id, skill: npc.st.str / 100, st: npc.st, seed: npc.seed, sex: npc.sex, age: npc.age });
  }
  return out;
}
function meInfo() {
  let str = 50; try { str = typeof eff === 'function' ? eff('str') : G.p.st.str; } catch (e) {}
  let nm = L('sj.me'); try { nm = G.p.name || nm; } catch (e) {}
  return { name: nm, isMe: true, skill: clamp01(str / 100), town: hasG() ? G.p.city : null, st: hasG() ? G.p.st : null, leader: true };
}
function retInfo(r) { return { name: r.n, ret: r.id, skill: clamp01(((r.st && r.st.str) || 40) / 100), st: r.st, seed: r.seed, sex: r.sex, age: r.age, town: hasG() ? G.p.city : null }; }
const recScore = x => ((x.st && x.st.str) || 40) * 0.5 + ((x.st && x.st.hp) || 40) * 0.3 + ((x.st && x.st.tac) || 30) * 0.2;
function defaultKit() {
  const k = Object.assign({}, st().kit);
  try { const hat = G.p.equip && (G.p.equip.hat || G.p.equip.h); if (k.head === 'none' && (hat === 'h6' || hat === 'h9')) k.head = 'cap'; } catch (e) {}
  if (k.shield === 'deung' && !hasDeung()) k.shield = 'none';
  return k;
}
function hasDeung() { try { return !!(G.p.equip && Object.values(G.p.equip).indexOf('d1') >= 0); } catch (e) { return false; } }

/* 준비 4단계: ① 지형·판 크기 ② 대표 뽑기 ③ 채비 ④ 시작 — 이전 = 왼쪽 아래, 다음 = 오른쪽 아래 */
function prepSteps(s, P_) {
  return new Promise(resolve => {
    const sv = st(), steps = ['field', 'pick', 'kit', 'go'];
    let k = 0;
    const cfg = P_.cfg;   // { size, ter, variant, lv, kit, unitTypes, squadKit, picks:[info], autoShake }
    const pool = P_.pool;  // 후보(가신·장정)
    const offAbort = s.onAbort(() => { offAbort(); resolve(null); });
    function need() { return Math.min(cfg.size, 10) - 1; }
    function autoPick() { cfg.picks = pool.slice().sort((a, b) => recScore(b) - recScore(a)).slice(0, need()); }
    if (!cfg.picks || cfg.picks.length !== need()) autoPick();
    function draw() {
      s.clear();
      const st_ = steps[k];
      s.body.appendChild(el('div', 'font-size:13px;opacity:.8;margin:2px 0', L('sj.step', { a: k + 1, b: steps.length }) + ' · ' + steps.map(x => L('sj.step.' + x)).join(' → ')));
      s.body.appendChild(el('div', 'font-size:18px;font-weight:bold;margin:4px 0 8px', L('sj.step.' + st_)));
      const box_ = el('div', 'max-height:52vh;overflow:auto;padding:4px'); s.body.appendChild(box_);
      const line = (label) => { const d = el('div', 'margin:6px 0'); d.appendChild(el('div', 'font-weight:bold;margin:2px 0', label)); box_.appendChild(d); return d; };
      if (st_ === 'field') {
        const ds = line(L('sj.size.label'));
        for (const n of [3, 5, 50]) { const ok = P_.sizes.indexOf(n) >= 0; const b = chip(sizeName(n) + ' — ' + sizeD(n), cfg.size === n, () => { cfg.size = n; if (cfg.picks.length !== need()) autoPick(); if (n === 50 && cfg.ter === 'town' && cfg.variant === 'B') cfg.variant = 'A'; draw(); }, !ok || P_.fixed); if (!ok) b.title = L('sj.size.locked'); ds.appendChild(b); }
        const dt = line(L('sj.ter.label'));
        for (const t of TERRAINS) dt.appendChild(chip(L('sj.ter.' + t) + (t === P_.terAuto ? ' (' + L('sj.ter.auto') + ')' : ''), cfg.ter === t, () => { cfg.ter = t; draw(); }, P_.fixed));
        dt.appendChild(el('div', 'font-size:13px;opacity:.85;margin:4px 0', L('sj.ter.' + cfg.ter + '.d')));
        if (cfg.ter === 'town') { const dv = line(L('sj.ter.town')); for (const v of ['A', 'B', 'C']) dv.appendChild(chip(L('sj.ter.town' + v), cfg.variant === v, () => { cfg.variant = v; draw(); }, P_.fixed || (v === 'B' && cfg.size === 50))); }
        line(L('sj.diff.label')).appendChild(el('div', '', L('sj.lv.' + cfg.lv) + (window.AINpc1211 ? ' · ' + window.AINpc1211.name(cfg.lv) : '') + (P_.oppName ? ' · ' + P_.oppName : ''))   /* 12/11 공통시스템 E2: AI 세 사람 이름 */);
        const da = line(L('sj.opt.autoshake')); da.appendChild(chip(L('sj.opt.off'), !cfg.autoShake, () => { cfg.autoShake = false; sv.opt.autoShake = false; draw(); })); da.appendChild(chip(L('sj.opt.on'), cfg.autoShake, () => { cfg.autoShake = true; sv.opt.autoShake = true; draw(); }));
      } else if (st_ === 'pick') {
        if (cfg.size === 50) { box_.appendChild(el('div', 'margin:6px 0', L('sj.me') + ' + ' + L('sj.sel.need', { n: 9 }) + ' → ' + sizeD(50))); }
        const head = el('div', 'display:flex;gap:8px;align-items:center;flex-wrap:wrap'); head.appendChild(el('div', '', L('sj.sel.need', { n: need() }) + ' (' + cfg.picks.length + ')')); head.appendChild(chip(L('sj.sel.auto'), false, () => { autoPick(); draw(); })); box_.appendChild(head);
        const me = meInfo(); box_.appendChild(chip(me.name + ' · ' + L('sj.lead'), true, () => {}, true));
        const grp = (label, arr) => { if (!arr.length) return; const d = line(label); for (const x of arr) { const on = cfg.picks.indexOf(x) >= 0; d.appendChild(chip(x.name + ' · ' + Math.round(recScore(x)), on, () => { if (on) cfg.picks.splice(cfg.picks.indexOf(x), 1); else if (cfg.picks.length < need()) cfg.picks.push(x); draw(); })); } };
        grp(L('sj.sel.ret'), pool.filter(x => x.ret)); grp(L('sj.sel.youth'), pool.filter(x => !x.ret));
      } else if (st_ === 'kit') {
        if (cfg.size === 50) { box_.appendChild(el('div', 'font-size:15px;line-height:1.7;margin:6px 0', sizeD(50))); box_.appendChild(el('div', 'font-size:13px;opacity:.85', L('sk.help.mat'))); }
        else {
        box_.appendChild(el('div', 'font-size:13px;opacity:.85;margin:2px 0 6px', L('sj.kit.note')));
        const kit = cfg.kit;
        const shs = ['none', 'straw', 'wood', 'sling'].concat(hasDeung() ? ['deung'] : []);
        const r1 = line(L('sj.hand.label')); for (const x of shs) r1.appendChild(chip(L('sj.kit.' + x), kit.shield === x, () => { kit.shield = x; draw(); }));
        r1.appendChild(el('div', 'font-size:13px;opacity:.85', kit.shield === 'sling' ? L('sj.kit.sling.d') : kit.shield === 'deung' ? L('sj.kit.deung.d') : kit.shield !== 'none' ? L('sj.kit.shield.d') : ''));
        const r2 = line(L('sj.head.label')); for (const x of ['none', 'cap']) r2.appendChild(chip(L('sj.kit.' + x), kit.head === x, () => { kit.head = x; draw(); })); if (kit.head === 'cap') r2.appendChild(el('div', 'font-size:13px;opacity:.85', L('sj.kit.cap.d')));
        const r3 = line(L('sj.body.label')); for (const x of ['none', 'armor']) r3.appendChild(chip(L('sj.kit.' + x), kit.body === x, () => { kit.body = x; draw(); })); if (kit.body === 'armor') r3.appendChild(el('div', 'font-size:13px;opacity:.85', L('sj.kit.armor.d')));
        }
      } else {
        const sum = [sizeName(cfg.size), L(cfg.ter === 'town' ? 'sj.ter.town' + cfg.variant : 'sj.ter.' + cfg.ter), L('sj.lv.' + cfg.lv)].concat(cfg.size === 50 ? [] : [L('sj.kit.' + cfg.kit.shield) + ' · ' + L('sj.kit.' + cfg.kit.head) + ' · ' + L('sj.kit.' + cfg.kit.body)]);
        box_.appendChild(el('div', 'font-size:16px;line-height:1.8', sum.join('  ·  ')));
        if (P_.oppName) box_.appendChild(el('div', 'margin-top:6px', L('sj.br.vs', { a: P_.myName || L('sj.res.side.me'), b: P_.oppName })));
        box_.appendChild(el('div', 'font-size:13px;opacity:.8;margin-top:8px', L('sj.lore')));
      }
      const last = k === steps.length - 1;
      s.body.appendChild(bottomRow(k === 0 ? L('sj.cancel') : L('sj.prev'), () => { if (k === 0) { offAbort(); resolve(null); } else { k--; draw(); } },
        last ? L(P_.startKey || 'sj.br.start') : L('sj.next'), () => { if (last) { offAbort(); sv.kit = Object.assign({}, cfg.kit); sv.opt.size = cfg.size; resolve(cfg); } else { k++; draw(); } },
        steps[k] === 'pick' && cfg.picks.length !== need()));
    }
    draw();
  });
}
function teamFrom(cfg, pool50) {
  const me = meInfo(); me.kit = cfg.kit;
  const team = [me].concat(cfg.picks);
  if (cfg.size === 50) { const extra = pool50 || []; let i = 0; while (team.length < 50) team.push(extra[i++] || { name: L('sj.youth', { c: '' }).trim() + ' ' + team.length }); for (let q = 1; q < 5; q++) if (team[q * 10]) team[q * 10].leader = true; }
  return team.slice(0, cfg.size);
}
function teamSkillS(team) { const a = team.filter(Boolean).map(x => clamp01(x.skill != null ? x.skill : 0.4) * 100); const m = a.length ? a.reduce((x, y) => x + y, 0) / a.length : 45; return clamp01((m - 30) / 60); }
/* 건너뛰기(null) → 자동 판정: 이길 확률 = clamp(0.5 + 0.8×(S내편 − S상대), 0.1, 0.9), 기록은 그럴듯하게 만듦 */
function autoResult(o, Sme, Sopp) {
  const win = R01() < calc.autoWin(Sme, Sopp), units = [];
  [o.teamA, o.teamB].forEach((team, side) => (team || []).forEach(x => { const sk = x.skill != null ? x.skill : 0.4, th = Math.round(rnd(8, 24)), surv = clamp01(rnd(0.3, 1) * ((side === 0) === win ? 1 : 0.7));
    units.push({ name: x.name, side, isMe: !!x.isMe, ret: x.ret || null, town: x.town, leader: !!x.leader, seed: x.seed, sex: x.sex, age: x.age, st: x.st,
      rec: { throws: th, hits: Math.round(th * clamp(0.2 + 0.35 * sk + rnd(-0.08, 0.08), 0.05, 0.8)), downs: Math.round(rnd(0, 2.4) * (0.6 + sk)), walls: R01() < 0.3 ? 1 : 0, wallBlk: Math.round(rnd(0, 6)), blocked: Math.round(rnd(0, 5)), standT: 0, surv: +surv.toFixed(2) }, hp: 0, alive: surv > 0.9, wounds: 0 }); }));
  return { win, auto: true, size: o.size, ter: o.ter, units, alive: [0, 0], mor: [0, 0], mark: [0, 0] };
}
async function runMatch(s, o, Sme, Sopp) {
  const r = await play(s, o);
  return r || autoResult(o, Sme, Sopp);
}
function addLoss(c, v) {
  const sv = st(); if (sv.loss.year !== G.y) { sv.loss.year = G.y; sv.loss.mind = 0; }
  const take = Math.max(0, Math.min(v, 3 - sv.loss.mind));
  if (c) c.mind = clamp((c.mind || 0) - take, 0, 100); sv.loss.mind += take;
  return take < v;
}
const cap100 = v => clamp(Math.round(v), 0, 100);
function myRecOf(res) { return (res.units || []).find(u => u.isMe) || { rec: { downs: 0, hits: 0, throws: 0, surv: 0 } }; }
function resultScreen(s, head, lines, cands, maxPick) {
  return new Promise(resolve => {
    s.clear(); s.hideSkip();
    s.body.appendChild(el('div', 'font-size:22px;font-weight:bold;margin:6px 0', head));
    for (const t of lines) s.body.appendChild(el('div', 'font-size:15px;margin:3px 0', t));
    const picked = [];
    let rbtn = null;
    if (cands && cands.length) {
      s.body.appendChild(el('div', 'font-weight:bold;margin:10px 0 4px', L('sj.res.limit', { n: maxPick })));
      const cnt = el('div', 'font-size:13px;opacity:.85', L('sj.rc.picked', { a: 0, b: maxPick }));
      const grid = el('div', 'display:flex;flex-wrap:wrap;gap:8px');
      for (const c of cands) {
        const card = el('div', 'width:220px;padding:8px;border:2px solid #b89a5a;border-radius:10px;background:#f7ecd2;color:#2b1d10;cursor:pointer');
        card.appendChild(el('div', 'font-weight:bold', c.title + ' · ' + c.name));
        card.appendChild(el('div', 'font-size:13px', cityName(cityOf(c.city)) + ' · ' + L('sj.res.rec', { d: c.rec.downs, h: c.rec.hits, s: Math.round(c.rec.surv * 100) })));
        card.appendChild(el('div', 'font-size:13px', ['str', 'tac', 'hp'].map(k => ((typeof SN !== 'undefined' && SN[k]) || k) + ' ' + c.stats[k]).join(' · ')));
        card.appendChild(el('div', 'font-size:12px;opacity:.85', c.refuse ? L(c.refuse) : c.own ? L('sj.rc.easy') : c.relV != null && c.relV < 0 ? L('sj.rc.hard', { r: c.relV }) : ''));
        card.addEventListener('click', () => { const i = picked.indexOf(c); if (i >= 0) picked.splice(i, 1); else if (picked.length < maxPick) picked.push(c); card.style.cssText = card.style.cssText.replace(/background:[^;]+/, 'background:' + (picked.indexOf(c) >= 0 ? '#e8c878' : '#f7ecd2')); cnt.textContent = L('sj.rc.picked', { a: picked.length, b: maxPick }); if (rbtn) { rbtn.disabled = !picked.length; rbtn.style.opacity = picked.length ? '1' : '.45'; } });
        grid.appendChild(card);
      }
      s.body.appendChild(grid); s.body.appendChild(cnt);
    }
    const row = bottomRow(L('sj.close'), () => resolve({ picked: [] }), cands && cands.length ? L('sj.res.recruit') : '', () => resolve({ picked: picked.slice() }), true);
    rbtn = row.querySelector('[data-side=right]');
    s.body.appendChild(row);
  });
}

/* ---------- 마을 석전 ---------- */
function canOpenNow() {
  if (!hasG()) return 'x';
  if ((G.y || 0) >= 1910) return 'sj.after1910';
  if (G.m !== 1 && G.m !== 5) return 'sj.notyet';
  return null;
}
async function village() {
  const why = canOpenNow(); if (why) { if (why !== 'x' && typeof say === 'function') await say(L(why)); return null; }
  const c = cityOf(G.p.city); if (!c) return null;
  const sv = st();
  if (sv.village[c.id] === mIdx()) { if (typeof say === 'function') await say(L('sj.once')); return null; }
  if (typeof useDay === 'function' && !(await useDay(12))) return null;
  const M = MG(); if (!M) return null;
  const s = M.session({ title: L('sj.title') + ' · ' + L('sj.village') }); if (!s) return null;
  const dano = G.m === 5, demo = IS_DEMO();
  const sizes = demo ? [3] : dano ? [3, 5] : [3, 5, 50];   // 12/12: 체험판 = 3대3
  const ta = terrOf(c), S_ = cityS(c), lv = calc.grade(S_);
  const pool = (G.ret || []).map(retInfo).concat(youthOf(c, 14));
  const cfg = { size: sizes.indexOf(sv.opt.size) >= 0 ? sv.opt.size : sizes[0], ter: ta.main, variant: townVariant(c), lv, kit: defaultKit(), autoShake: !!sv.opt.autoShake, picks: null };
  const prep = await prepSteps(s, { cfg, pool, sizes, terAuto: ta.main, oppName: L('sj.side.down'), myName: L('sj.side.up'), startKey: 'sj.step.go' });
  if (!prep) { s.close(); return null; }
  const teamA = teamFrom(prep, prep.size === 50 ? youthOf(c, 41) : null), teamB = youthOf(c, prep.size);
  const o = { size: prep.size, ter: prep.ter, variant: prep.variant, lv: prep.lv, teamA, teamB, kitA: prep.kit, kitB: { shield: lv >= 1 && R01() < 0.5 ? 'straw' : 'none', head: 'none', body: 'none' }, squadKit: [null, null], unitTypes: [null, null], autoShake: prep.autoShake, sideName: [L('sj.side.up'), L('sj.side.down')] };
  const res = await runMatch(s, o, teamSkillS(teamA), S_);
  // 보상(설계서 3-2): 5 = 민심+1·명성+2·무력 / 10 = 민심+2·명성+4·무력·전술 / 50 = 민심+3·명성+6·전술 2 — 지면 10:민심−1, 50:−2 (한 해 −3 한도)
  const R_ = { 3: { mind: 1, fame: 1, grow: [['str', 1]], lose: 0 }, 5: { mind: 1, fame: 2, grow: [['str', 1]], lose: 0 }, 10: { mind: 2, fame: 4, grow: [['str', 1], ['tac', 1]], lose: 1 }, 50: { mind: 3, fame: 6, grow: [['tac', 2]], lose: 2 } }[prep.size];
  const lines = [];
  if (res.win) {
    c.mind = cap100((c.mind || 0) + R_.mind); G.p.fame = (G.p.fame || 0) + R_.fame;
    for (const [k, m] of R_.grow) try { if (typeof grow === 'function') grow(k, m); } catch (e) {}
    lines.push(L('sj.res.mind', { v: '+' + R_.mind }) + ' · ' + L('sj.res.fame', { v: '+' + R_.fame }));
    for (const x of teamA) if (x.ret) { const r = (G.ret || []).find(z => z.id === x.ret); if (r) r.loy = Math.min(100, (r.loy || 50) + 2); }
    G.news.push(L('sj.news.win', { c: c.name })); lines.push(L('sj.omen'));
  } else if (R_.lose) { const capped = addLoss(c, R_.lose); lines.push(L('sj.res.mind', { v: '-' + R_.lose })); if (capped) lines.push(L('sj.loss.cap')); }
  const mr = myRecOf(res).rec; lines.push(L('sj.me') + ': ' + L('sj.res.rec', { d: mr.downs, h: mr.hits, s: Math.round((mr.surv || 0) * 100) }));
  sv.village[c.id] = mIdx(); sv.rec.played++; if (res.win) sv.rec.won++; sv.rec.downs += mr.downs || 0; sv.rec.hits += mr.hits || 0;
  try { window.Achv1207 && Achv1207.event && Achv1207.event('seokjeon', { win: res.win, size: prep.size, ter: prep.ter }); } catch (e) {}
  await resultScreen(s, L(res.win ? 'sj.n.win' : 'sj.n.lose') + ' — ' + sizeName(prep.size) + ' · ' + L('sj.ter.' + prep.ter), lines, null, 0);
  s.close();
  if (typeof spend === 'function') await spend(1, 12);
  return res;
}

/* ---------- 고을 대항 석전(정월) ---------- */
function distC(a, b) { return hyp((a.lon || 0) - (b.lon || 0), (a.lat || 0) - (b.lat || 0)); }
function setupCup() {
  const my = cityOf(G.p.city), own = typeof owned === 'function' ? owned() : [];
  const hostByMe = own.length > 0, scale = own.length >= 10 ? 'king' : 'lord', N = scale === 'king' ? 16 : 8;
  let host;
  if (hostByMe) host = own.indexOf(my) >= 0 ? my : own[0];
  else { const cands = Object.values(G.cities).filter(c => c.prov === my.prov && c.owner !== 'player'); host = cands.sort((a, b) => (b.size || 0) - (a.size || 0) || distC(a, my) - distC(b, my))[0] || my; }
  const pool = Object.values(G.cities).filter(c => c !== host && c !== my && c.owner !== 'player');
  pool.sort((a, b) => ((a.prov === host.prov ? 0 : 1) - (b.prov === host.prov ? 0 : 1)) || distC(a, host) - distC(b, host));
  const towns = [my.id].concat(host !== my ? [host.id] : []).concat(pool.map(c => c.id)).slice(0, N);
  for (let i = towns.length - 1; i > 0; i--) { const j = Math.floor(R01() * (i + 1)); [towns[i], towns[j]] = [towns[j], towns[i]]; }
  const ta = terrOf(host);
  return { year: G.y, host: host.id, scale, hostByMe, terrain: ta, towns, round: 0, alive: towns.slice(), log: [], done: false, place: null, my: my.id };
}
function cupRounds(cup) { return cup.scale === 'king' ? [{ size: 5, key: 'sj.br.r16' }, { size: 5, key: 'sj.br.r8' }, { size: 5, key: 'sk.br.r4' }, { size: 50, key: 'sk.br.final' }] : [{ size: 5, key: 'sj.br.r8' }, { size: 5, key: 'sk.br.r4' }, { size: 50, key: 'sk.br.final' }]; }
function roundTer(cup, size, key) { const host = cityOf(cup.host); if (key === 'sk.br.r4' || key === 'sj.br.r4' || size === 10) return cup.terrain.second; if (size <= 5) return (host && (+host.agri || 0) >= 50) ? 'paddy' : 'field'; return cup.terrain.main; }   // 12/12: 4강(옛 10대10)은 5대5 로, 지형은 그대로 둘째 지형
function bracketScreen(s, cup, nextPair) {
  return new Promise(resolve => {
    s.clear();
    s.body.appendChild(el('div', 'font-size:20px;font-weight:bold;margin:4px 0', L('sj.br.title') + ' · ' + cityName(cityOf(cup.host))));
    const rounds = cupRounds(cup), wrap = el('div', 'display:flex;gap:14px;overflow:auto;padding:4px');
    let alive = cup.towns.slice();
    rounds.forEach((rd, ri) => {
      const col = el('div', 'min-width:170px'); col.appendChild(el('div', 'font-weight:bold;margin-bottom:4px', L(rd.key)));
      const logs = cup.log.filter(l => l.r === ri);
      for (let i = 0; i < alive.length; i += 2) {
        const a = alive[i], b = alive[i + 1], lg = logs.find(l => (l.a === a && l.b === b) || (l.a === b && l.b === a));
        const box_ = el('div', 'border:1px solid #b89a5a;border-radius:8px;padding:4px 6px;margin:4px 0;background:' + (a === cup.my || b === cup.my ? '#efdcae' : '#f7ecd2') + ';color:#2b1d10;font-size:13px');
        for (const t of [a, b]) { if (t == null) continue; const d = el('div', lg && lg.win === t ? 'font-weight:bold' : lg ? 'opacity:.5;text-decoration:line-through' : '', cityName(cityOf(t)) + '  ' + L('sj.br.str', { n: Math.round(cityS(cityOf(t)) * 100) })); box_.appendChild(d); }
        col.appendChild(box_);
      }
      wrap.appendChild(col);
      alive = logs.length ? alive.filter((t, i) => { const pairI = i - (i % 2), a = alive[pairI], b = alive[pairI + 1], lg = logs.find(l => (l.a === a && l.b === b) || (l.a === b && l.b === a)); return lg ? lg.win === t : b == null; }) : [];
    });
    s.body.appendChild(wrap);
    if (nextPair) { const rd = rounds[cup.round]; s.body.appendChild(el('div', 'font-weight:bold;margin:8px 0', L('sj.br.next', { r: L(rd.key), a: cityName(cityOf(nextPair[0])), b: cityName(cityOf(nextPair[1])), s: sizeName(rd.size), t: L('sj.ter.' + roundTer(cup, rd.size)) }))); }
    const confirmForfeit = () => { s.body.lastChild.remove(); s.body.appendChild(el('div', 'margin:8px 0', L('sj.br.forfeit.q'))); s.body.appendChild(bottomRow(L('sj.cancel'), () => { s.body.lastChild.remove(); s.body.lastChild.remove(); s.body.appendChild(mainRow); }, L('sj.br.forfeit'), () => resolve('forfeit'))); };
    const mainRow = nextPair ? bottomRow(L('sj.br.forfeit'), confirmForfeit, L('sj.br.start'), () => resolve('go')) : bottomRow('', null, L('sj.next'), () => resolve('go'));
    s.body.appendChild(mainRow);
  });
}
function scoutTrack(book, res, cityA, cityB, S_A, S_B) {
  for (const u of res.units || []) {
    if (u.isMe || u.ret) continue;
    const town = u.side === 0 ? cityA : cityB, key = u.name + '@' + town;
    const b = book[key] || (book[key] = { name: u.name, city: town, seed: u.seed, sex: u.sex, age: u.age, st: u.st, S: u.side === 0 ? S_A : S_B, leader: false, m: 0, rec: { throws: 0, hits: 0, downs: 0, walls: 0, wallBlk: 0, blocked: 0, surv: 0 } });
    b.m++; b.leader = b.leader || !!u.leader; for (const k of ['throws', 'hits', 'downs', 'walls', 'wallBlk', 'blocked']) b.rec[k] += u.rec[k] || 0; b.rec.surv += u.rec.surv || 0;
  }
}
function relOf(owner) { try { return typeof rel === 'function' && owner && owner !== 'player' ? (+rel(owner) || 0) : 0; } catch (e) { return 0; } }
function scoutList(book, champ, runner) {
  const all = Object.values(book).filter(b => b.m > 0);
  for (const b of all) { b.rec.surv = b.rec.surv / b.m; b.mvp = calc.mvp(b.rec) / b.m; }
  const out = [], used = new Set();
  const take = (title, arr, f) => { const x = arr.filter(b => !used.has(b)).sort((a, b) => f(b) - f(a))[0]; if (x) { used.add(x); out.push(Object.assign(x, { title: L(title) })); } };
  take('sj.res.mvp', all.filter(b => b.city === champ), b => b.mvp);
  take('sj.res.hits', all, b => b.rec.hits);
  take('sj.res.last', all, b => b.rec.surv * 100 + b.rec.blocked);
  take('sj.res.wall', all, b => b.rec.wallBlk);
  take('sj.res.ace', all.filter(b => b.city === runner), b => b.mvp);
  const fame = (G.p && G.p.fame) || 0;
  for (const c of out.slice(0, 5)) {
    const city = cityOf(c.city), own = !!city && city.owner === 'player', owner = city && (city.owner || city.nation), relV = relOf(owner);
    c.own = own || c.city === G.p.city; c.relV = own ? 0 : relV;
    c.stats = calc.recruitStats(c.rec, c.m, calc.grade(c.S), c.leader);
    c.pride = Math.round(calc.pride(c.S, c.own, relV, c.title === L('sj.res.mvp'), fame) + rnd(-5, 5));
    c.refuse = (!c.own && owner && G.wars && G.wars[owner]) ? 'sj.rc.no.war' : (!c.own && relV <= -60) ? 'sj.rc.no.rel' : (!c.own && fame < 30) ? 'sj.rc.no.fame' : null;
  }
  return out.slice(0, 5);
}
async function recruitPicked(picked) {
  const sv = st(), lines = [];
  for (const c of picked) {
    if (c.refuse) { lines.push(c.name + ' — ' + L(c.refuse)); continue; }
    const city = cityOf(c.city) || cityOf(G.p.city);
    const base = npcFor(city, 0);
    const n = Object.assign(base, { n: c.name, seed: c.seed != null ? c.seed : base.seed, sex: c.sex || base.sex, age: c.age || base.age, job: L('sj.rc.job'), pride: c.pride, city: c.city, sj: { y: G.y, city: c.city, title: c.title, until: mIdx() + 3 } });
    n.st = Object.assign({}, base.st || {}, c.st || {}, c.stats);
    G.met = G.met || [];
    G.met.push(n);
    while (G.met.length > 30) { const i = G.met.findIndex(x => !x.sj); G.met.splice(i >= 0 ? i : 0, 1); }
    sv.scouts.push({ id: n.id, n: n.n, city: c.city, until: mIdx() + 3, title: c.title });
    if (sv.scouts.length > 5) sv.scouts.shift();
  }
  return lines;
}
async function cup() {
  const why = canOpenNow(); if (why) { if (why !== 'x' && typeof say === 'function') await say(L(why)); return null; }
  if (G.m !== 1 || IS_DEMO()) { if (typeof say === 'function') await say(L(G.m === 5 ? 'sk.dano.only' : 'sj.notyet')); return null; }
  const sv = st();
  if (sv.cup && sv.cup.year === G.y && sv.cup.done) { if (typeof say === 'function') await say(L('sj.cup.done')); return null; }
  const cupS = setupCup();
  const cost = cupS.hostByMe ? (cupS.scale === 'king' ? 5000 : 2000) : 0;
  if (cost && (G.p.money || 0) < cost) { if (typeof say === 'function') await say(L('sj.cup.nomoney', { c: cost })); return null; }
  if (typeof useDay === 'function' && !(await useDay(12))) return null;
  const M = MG(); if (!M) return null;
  const s = M.session({ title: L('sj.title') + ' · ' + L('sj.cup') }); if (!s) return null;
  if (cost) G.p.money -= cost;
  sv.cup = cupS; const cupO = sv.cup, rounds = cupRounds(cupO), book = {}, my = cityOf(cupO.my);
  if (!cupO.hostByMe && typeof toast === 'function') toast(L('sj.cup.npc', { c: cityName(cityOf(cupO.host)), d: cityName(my) }));
  let out = false, firstLoss = false, lastRes = null, aborted = false;
  s.onAbort(() => { aborted = true; });
  const pool = (G.ret || []).map(retInfo).concat(youthOf(my, 14));
  let cfgKeep = { kit: defaultKit(), autoShake: !!sv.opt.autoShake, picks: null };
  for (let ri = 0; ri < rounds.length; ri++) {
    cupO.round = ri; const rd = rounds[ri], alive = cupO.alive, next = [];
    let myPair = null; for (let i = 0; i < alive.length; i += 2) if (alive[i] === cupO.my || alive[i + 1] === cupO.my) myPair = [cupO.my, alive[i] === cupO.my ? alive[i + 1] : alive[i]];
    let go = 'go';
    if (!aborted) go = await bracketScreen(s, cupO, out ? null : myPair);
    if (go === 'forfeit') { out = true; if (ri === 0) firstLoss = true; }
    for (let i = 0; i < alive.length; i += 2) {
      const a = alive[i], b = alive[i + 1]; if (b == null) { next.push(a); continue; }
      let win;
      if ((a === cupO.my || b === cupO.my) && !out) {
        const opp = cityOf(a === cupO.my ? b : a), So = cityS(opp), ter = roundTer(cupO, rd.size, rd.key);
        let res;
        if (aborted) res = autoResult({ size: rd.size, ter, teamA: [meInfo()].concat(pool.slice(0, rd.size - 1)), teamB: youthOf(opp, Math.min(10, rd.size)) }, teamSkillS([meInfo()].concat(pool.slice(0, 9))), So);
        else {
          const cfg = Object.assign({}, cfgKeep, { size: rd.size, ter, variant: townVariant(cityOf(cupO.host)), lv: calc.grade(So) });
          if (cfg.ter === 'town' && rd.size === 50 && cfg.variant === 'B') cfg.variant = 'A';
          const prep = await prepSteps(s, { cfg, pool, sizes: [rd.size], fixed: true, terAuto: ter, oppName: cityName(opp), myName: cityName(my) });
          if (!prep) { res = autoResult({ size: rd.size, ter, teamA: [meInfo()].concat(pool.slice(0, rd.size - 1)), teamB: youthOf(opp, Math.min(10, rd.size)) }, 0.4, So); }
          else {
            cfgKeep = { kit: prep.kit, autoShake: prep.autoShake, picks: rd.size === 50 ? cfgKeep.picks : prep.picks, squadKit: prep.squadKit, unitTypes: prep.unitTypes };
            const teamA = teamFrom(prep, rd.size === 50 ? youthOf(my, 41) : null), teamB = youthOf(opp, rd.size);
            res = await runMatch(s, { size: rd.size, ter, variant: prep.variant, lv: prep.lv, teamA, teamB, kitA: prep.kit, kitB: { shield: So > 0.5 ? 'straw' : 'none', head: So > 0.6 ? 'cap' : 'none', body: 'none' }, squadKit: [null, null], unitTypes: [null, null], autoShake: prep.autoShake, sideName: [cityName(my), cityName(opp)], label: L(rd.key) + ' · ' + L('sj.br.vs', { a: cityName(my), b: cityName(opp) }) }, teamSkillS(teamA), So);
          }
        }
        lastRes = res; scoutTrack(book, res, cupO.my, opp.id, teamSkillS(pool.slice(0, 9)), So);
        win = res.win ? cupO.my : opp.id;
        if (!res.win) { out = true; if (ri === 0) firstLoss = true; }
        sv.rec.played++; if (res.win) sv.rec.won++; const mr = myRecOf(res).rec; sv.rec.downs += mr.downs || 0; sv.rec.hits += mr.hits || 0;
      } else if (a === cupO.my || b === cupO.my) {   // 기권·탈락한 내 판
        win = a === cupO.my ? b : a;
      } else {
        const ca = cityOf(a), cb = cityOf(b), p = calc.autoWin(cityS(ca), cityS(cb)); win = R01() < p ? a : b;
        // 남의 판에서도 눈에 띈 선수가 나옴(이긴 고을 대표 몇 명 — 기록은 자동 판정 식)
        const r = autoResult({ size: rd.size, teamA: youthOf(ca, Math.min(5, rd.size)), teamB: youthOf(cb, Math.min(5, rd.size)) }, cityS(ca), cityS(cb)); r.win = win === a;
        scoutTrack(book, r, a, b, cityS(ca), cityS(cb));
      }
      cupO.log.push({ r: ri, a, b, win, size: rd.size, ter: roundTer(cupO, rd.size, rd.key) });
      next.push(win);
    }
    cupO.alive = next;
  }
  const champ = cupO.alive[0], finalLog = cupO.log.filter(l => l.r === rounds.length - 1)[0], runner = finalLog ? (finalLog.a === champ ? finalLog.b : finalLog.a) : null;
  const semis = cupO.log.filter(l => l.r === rounds.length - 2).map(l => (l.win === l.a ? l.b : l.a));
  const place = champ === cupO.my ? 1 : runner === cupO.my ? 2 : semis.indexOf(cupO.my) >= 0 ? 3 : firstLoss ? 9 : 5;
  cupO.place = place; cupO.done = true;
  const PR = cupO.scale === 'king' ? { 1: [3500, 28, 6], 2: [1700, 14, 3], 3: [700, 6, 1] } : { 1: [1500, 12, 4], 2: [700, 6, 2], 3: [300, 3, 1] };
  const lines = [], c = my;
  if (PR[place]) { const [m, f, md] = PR[place]; G.p.money += m; G.p.fame = (G.p.fame || 0) + f; c.mind = cap100((c.mind || 0) + md); lines.push(L('sj.res.prize', { m }) + ' · ' + L('sj.res.fame', { v: '+' + f }) + ' · ' + L('sj.res.mind', { v: '+' + md })); try { if (typeof grow === 'function') { grow('str', place === 1 ? 2 : 1); grow('tac', 1); } } catch (e) {} }
  else if (place === 9) { const capped = addLoss(c, 1); lines.push(L('sj.res.mind', { v: '-1' })); if (capped) lines.push(L('sj.loss.cap')); }
  if (cupO.hostByMe) { const h = cityOf(cupO.host), k = cupO.scale === 'king'; if (h) h.mind = cap100((h.mind || 0) + (k ? 6 : 3)); G.p.fame = (G.p.fame || 0) + (k ? 15 : 5); lines.push(cityName(h) + ' · ' + L('sj.res.mind', { v: '+' + (k ? 6 : 3) }) + ' · ' + L('sj.res.fame', { v: '+' + (k ? 15 : 5) })); }
  if (place === 1) sv.rec.cupWins++;
  G.news.push(L('sj.news.win', { c: cityName(cityOf(champ)) })); lines.push(L('sj.omen'));
  try { window.Achv1207 && Achv1207.event && Achv1207.event('seokjeon_cup', { place, scale: cupO.scale }); } catch (e) {}
  const head = L('sj.res.champ', { c: cityName(cityOf(champ)) }) + (place === 1 ? '' : ' — ' + cityName(my) + ' ' + (place === 2 ? L('sj.res.r2') : place === 3 ? L('sj.res.r3') : L('sj.res.out')));
  const cands = scoutList(book, champ, runner);
  const r = await resultScreen(s, head.trim(), lines, cands, 2);
  s.close();
  if (typeof spend === 'function') await spend(1, 12);
  if (r.picked.length) {
    const extra = await recruitPicked(r.picked);
    const ok = r.picked.filter(x => !x.refuse);
    if (extra.length && typeof toast === 'function') toast(extra.join('  ·  '), 6000);
    if (ok.length) { const here = cityOf(G.p.city); if (typeof toast === 'function') setTimeout(() => toast(L('sj.rc.open') + '  ' + L('sj.rc.later'), 6000), extra.length ? 6100 : 0); if (typeof commanderRecruitWin === 'function') commanderRecruitWin(here); else if (typeof recruitWin === 'function') recruitWin(here); }
  }
  return { place, champ, cup: cupO, cands, last: lastRes };
}
async function menu() {
  const why = canOpenNow(); if (why) { if (why !== 'x' && typeof say === 'function') await say(L(why)); return; }
  if (typeof ask !== 'function') return village();
  const demo = IS_DEMO(), sv = st();
  const opts = [{ l: L('sj.village') }];
  const cupOk = G.m === 1 && !demo;
  if (cupOk) { const own = typeof owned === 'function' ? owned() : []; opts.push({ l: L('sj.cup'), note: own.length ? L('sj.cup.host', { c: own.length >= 10 ? 5000 : 2000 }) : L('sj.cup.join', { c: cityName(cityOf(G.p.city)) }), dis: !!(sv.cup && sv.cup.year === G.y && sv.cup.done) }); }
  opts.push({ l: L('sj.cancel') });
  const i = await ask(L('sj.menu.q') + (G.m === 5 ? ' ' + L('sk.dano.only') : ''), opts);
  if (i === 0) return village();
  if (cupOk && i === 1) return cup();
}

/* ---------- 감싸기(contest1207 와 같은 꼴): 달마다 · 관아 · 월초 회의 ---------- */
function monthlySj() {
  if (!hasG()) return;
  const sv = st(), now = mIdx();
  // 등용 후보: 3개월 지나면 자기 고을로 돌아감
  for (let i = sv.scouts.length - 1; i >= 0; i--) { const sc = sv.scouts[i]; if (sc.until > now) continue; const k = (G.met || []).findIndex(n => n.id === sc.id && n.sj); if (k >= 0) { G.met.splice(k, 1); G.news.push(L('sj.rc.gone', { n: sc.n })); } sv.scouts.splice(i, 1); }
  if ((G.y || 0) >= 1910) return;
  if (G.m === 12 && G.y + 1 < 1910) G.news.push(L('sj.news.soon'));
  if (G.m === 1) { try { const my = cityOf(G.p.city); if (my) { const big = Object.values(G.cities).filter(c => c.prov === my.prov).sort((a, b) => (b.size || 0) - (a.size || 0))[0] || my; G.news.push(L('sj.news.open', { c: big.name })); } } catch (e) {} }
  if (G.m === 5) G.news.push(L('sj.news.dano'));
  if (sv.cup && sv.cup.year < G.y) sv.cup = null;
}
function install() {
  if (typeof monthly === 'function' && !monthly.__sj1211) {
    const _mo = monthly;
    const w = function () { const r = _mo.apply(this, arguments); const go = () => { try { monthlySj(); } catch (e) { console.error(e); } };
      if (r && typeof r.then === 'function') return r.then(v => { go(); return v; }); go(); return r; };
    Object.keys(_mo).forEach(k => { try { w[k] = _mo[k]; } catch (e) {} });
    w.__sj1211 = true; window.monthly = monthly = w;
  }
  if (typeof bActions === 'function' && !bActions.__sj1211) {
    const _ba = bActions;
    const w = function (id) { const A = _ba.apply(this, arguments); try { if (id === 'gwana' && Array.isArray(A) && hasG() && (G.m === 1 || G.m === 5) && (G.y || 0) < 1910 && !A.some(a => a && a.sj1211)) A.push({ l: L(G.m === 5 ? 'sj.btn.dano' : 'sj.btn.gwana'), fn: menu, sj1211: 1 }); } catch (e) {} return A; };   /* 다른 모듈이 뒤에 다시 감싸 install 이 두 번 걸려도 단추는 하나 */
    Object.keys(_ba).forEach(k => { try { w[k] = _ba[k]; } catch (e) {} });
    w.__sj1211 = true; window.bActions = bActions = w;
  }
  const CA = window.CouncilAgenda1207 = window.CouncilAgenda1207 || { providers: [], add(fn) { if (typeof fn === 'function' && this.providers.indexOf(fn) < 0) this.providers.push(fn); return this; } };
  if (!CA.__sj1211) {
    CA.__sj1211 = true;
    CA.add(() => {
      try {
        if (!hasG() || canOpenNow()) return [];
        const bt = [{ label: L('sj.village'), fn: () => { village(); } }];
        if (G.m === 1 && !IS_DEMO()) bt.push({ label: L('sj.cup'), fn: () => { cup(); } });
        return [{ id: 'sj1211', body: L('sj.council') + (G.m === 5 ? ' ' + L('sk.dano.only') : ''), buttons: bt }];
      } catch (e) { return []; }
    });
  }
}
try { const M = MG(); if (M && M.addDict && window.SJ_TXT1211) M.addDict(Object.assign({}, window.SJ_TXT1211, EXTRA)); } catch (e) {}
try { install(); } catch (e) { console.error(e); }
if (typeof window !== 'undefined' && typeof document !== 'undefined' && document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { try { install(); } catch (e) {} });

async function testMatch(o) {
  const M = MG(); const s = M && M.session({ title: L('sj.title') }); if (!s) return null;
  const team = (n, side) => Array.from({ length: n }, (_, i) => ({ name: (side ? L('sj.side.down') : L('sj.side.up')) + ' ' + (i + 1), isMe: !side && i === 0, skill: 0.5, seed: 1000 + i + side * 100, town: null }));
  const size = o.size || 5;
  const r = await play(s, Object.assign({ teamA: team(size, 0), teamB: team(size, 1), kitA: { shield: 'none', head: 'none', body: 'none' }, kitB: { shield: 'straw', head: 'none', body: 'none' }, sideName: [L('sj.side.up'), L('sj.side.down')] }, o));
  s.close(); return r;
}

window.Seokjeon1211 = { useExt(x) { SK.useExt(x); }, play, village, cup, menu, simulate, testMatch, blockRate: SK.blockRate, calc, terrOf, townVariant, st, monthlySj, install, L,
  consts: SK.consts, _int: Object.assign({}, SK._int, { scoutList, setupCup, cupRounds, recruitPicked }),
  get RATING() { return SK.RATING; }, version: VER };
})();
